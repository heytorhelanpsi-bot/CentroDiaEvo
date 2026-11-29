/* =====================================================================
   CentroDiaEvo — API de sincronização
   ---------------------------------------------------------------------
   Guarda UM documento por equipe no Vercel Blob (armazenamento privado).
   O documento chega JÁ CRIPTOGRAFADO pelo navegador (AES-GCM com chave
   derivada do código da equipe): este servidor nunca vê nomes,
   diagnósticos ou evoluções — apenas texto cifrado.

   GET  /api/sync   (header X-Team)              → { etag, payload }
   PUT  /api/sync   (header X-Team) { payload, etag } → { etag }
        - etag ausente: cria o documento (falha com 409 se já existir)
        - etag presente: só grava se ninguém alterou antes (409 se mudou)
   ===================================================================== */
import { get, head, put, BlobNotFoundError, BlobPreconditionFailedError } from '@vercel/blob';

const TEAM_RE = /^[a-f0-9]{64}$/;
const B64_RE = /^[A-Za-z0-9+/=]+$/;
const MAX_BYTES = 4 * 1024 * 1024;

async function existe(pathname) {
  try { await head(pathname); return true; }
  catch (e) { if (e instanceof BlobNotFoundError) return false; throw e; }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const team = String(req.headers['x-team'] || '');
  if (!TEAM_RE.test(team)) return res.status(400).json({ error: 'equipe_invalida' });
  const pathname = `teams/${team}/data.json`;

  try {
    if (req.method === 'GET') {
      let r = null;
      try { r = await get(pathname, { access: 'private', useCache: false }); }
      catch (e) { if (!(e instanceof BlobNotFoundError)) throw e; }
      if (!r || r.statusCode !== 200) return res.status(404).json({ etag: null, payload: null });
      const payload = JSON.parse(await new Response(r.stream).text());
      return res.status(200).json({ etag: r.blob.etag, payload });
    }

    if (req.method === 'PUT') {
      const { payload, etag } = req.body || {};
      if (!payload || typeof payload.iv !== 'string' || typeof payload.ct !== 'string' ||
          !B64_RE.test(payload.iv) || !B64_RE.test(payload.ct)) {
        return res.status(400).json({ error: 'payload_invalido' });
      }
      const body = JSON.stringify({ v: 1, iv: payload.iv, ct: payload.ct, z: payload.z === true });
      if (body.length > MAX_BYTES) return res.status(413).json({ error: 'muito_grande' });

      try {
        const out = await put(pathname, body, {
          access: 'private',
          contentType: 'application/json',
          addRandomSuffix: false,
          allowOverwrite: Boolean(etag),
          ...(etag ? { ifMatch: String(etag) } : {}),
        });
        return res.status(200).json({ etag: out.etag });
      } catch (e) {
        if (e instanceof BlobPreconditionFailedError) return res.status(409).json({ error: 'conflito' });
        if (!etag && (await existe(pathname))) return res.status(409).json({ error: 'conflito' });
        throw e;
      }
    }

    res.setHeader('Allow', 'GET, PUT');
    return res.status(405).json({ error: 'metodo_nao_permitido' });
  } catch (e) {
    console.error('sync error', e && e.name, e && e.message);
    return res.status(500).json({ error: 'falha_armazenamento' });
  }
}
