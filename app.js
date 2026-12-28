/* =====================================================================
   CentroDiaEvo — Registro e exportação de evoluções diárias
   Vanilla JS, offline-first (localStorage + Service Worker)
   ===================================================================== */
'use strict';

/* ---------------------------- Constantes ---------------------------- */
const STORE_KEY = 'centrodiaevo:v1';
const SYNC_KEY = 'centrodiaevo:sync';
const APP_VERSION = '1.3.1';

const DIAS = [
  { v: 1, s: 'Seg', l: 'Segunda' },
  { v: 2, s: 'Ter', l: 'Terça' },
  { v: 3, s: 'Qua', l: 'Quarta' },
  { v: 4, s: 'Qui', l: 'Quinta' },
  { v: 5, s: 'Sex', l: 'Sexta' },
];
const DIA_NOMES = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const TURNOS = { manha: 'Manhã', tarde: 'Tarde' };
const HORARIOS = { manha: '8h às 11h30', tarde: '13h às 16h30' };
const STATUS = {
  pendente: 'Pendente',
  presente: 'Presente',
  falta: 'Falta',
  justificada: 'Falta justificada',
};
const NIVEIS = { participou: 'Participou', engajou: 'Engajou' };

const DEFAULT_ATIVIDADES = ['Musicoterapia', 'PERA', 'Atividade Pedagógica', 'Atividade de Relaxamento', 'Educação Física', 'Capoeira'];
const DEFAULT_MARCADORES = ['Agitação excessiva', 'Letargia', 'Sonolência', 'Bom humor', 'Comportamento colaborativo'];

/* ------------------------------ Ícones ------------------------------ */
const P = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h6M9 9h1"/>',
  settings: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
  share: '<path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v13"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  printer: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  trash: '<path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
  chevR: '<path d="m9 18 6-6-6-6"/>',
  chevL: '<path d="m15 18-6-6 6-6"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  sunset: '<path d="M12 10V2M4.2 10.2l1.4 1.4M2 18h2M20 18h2M18.4 11.6l1.4-1.4M22 22H2M16 18a4 4 0 0 0-8 0"/><path d="m8 6 4 4 4-4"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  minus: '<path d="M5 12h14"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
  spark: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  cloud: '<path d="M17.5 19H7a5 5 0 1 1 1.2-9.86A6 6 0 0 1 19.5 11a4 4 0 0 1-2 8z"/>',
  cloudOff: '<path d="m2 2 20 20"/><path d="M5.8 9.6A5 5 0 0 0 7 19h10.5c.4 0 .8-.06 1.17-.17"/><path d="M21.3 16.3A4 4 0 0 0 19.5 11a6 6 0 0 0-8.9-4.6"/>',
  refresh: '<path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5M3 21v-5h5"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  pill: '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7z"/><path d="m8.5 8.5 7 7"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
};
function ic(name, size = 20, sw = 2) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name]}</svg>`;
}

/* ----------------------------- Utilidades ----------------------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const clone = (o) => JSON.parse(JSON.stringify(o));
const pad = (n) => String(n).padStart(2, '0');

function toISO(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function fromISO(iso) { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); }
/* Data e hora oficiais de Brasília, independentemente do fuso configurado no aparelho */
const FUSO = 'America/Sao_Paulo';
const fmtBR = new Intl.DateTimeFormat('en-CA', { timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
function agoraBrasilia() {
  const p = {};
  for (const x of fmtBR.formatToParts(new Date())) p[x.type] = x.value;
  return { iso: `${p.year}-${p.month}-${p.day}`, h: Number(p.hour) % 24, m: Number(p.minute) };
}
function todayISO() { return agoraBrasilia().iso; }
function addDays(iso, n) { const d = fromISO(iso); d.setDate(d.getDate() + n); return toISO(d); }
function weekday(iso) { return fromISO(iso).getDay(); }
function formatBR(iso) { const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; }
function formatLong(iso) { const d = fromISO(iso); return `${DIA_NOMES[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`; }
function formatShort(iso) { const d = fromISO(iso); return `${DIA_NOMES[d.getDay()].slice(0, 3)}, ${pad(d.getDate())}/${pad(d.getMonth() + 1)}`; }
/** Até 11h59 (Brasília) → Manhã; a partir de 12h00 → Tarde. */
function turnoAgora() { return agoraBrasilia().h < 12 ? 'manha' : 'tarde'; }

function idade(nasc) {
  if (!nasc) return null;
  const n = fromISO(nasc), h = new Date();
  let a = h.getFullYear() - n.getFullYear();
  const m = h.getMonth() - n.getMonth();
  if (m < 0 || (m === 0 && h.getDate() < n.getDate())) a--;
  return a >= 0 && a < 130 ? a : null;
}

function iniciais(nome) {
  const partes = String(nome || '').trim().split(/\s+/).filter((p) => p.length > 2 || /^[A-ZÀ-Ú]/.test(p));
  if (!partes.length) return '?';
  const first = partes[0][0];
  const last = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return (first + last).toUpperCase();
}
function hue(str) { let h = 0; for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; }
function avatarHTML(a, cls = '') {
  if (a && a.foto) return `<div class="avatar ${cls}" style="background-image:url('${a.foto}')" role="img" aria-label="Foto de ${esc(a.nome)}"></div>`;
  const h = hue(a ? a.nome : '');
  return `<div class="avatar ${cls}" style="background:hsl(${h} 55% 93%);color:hsl(${h} 45% 32%)" aria-hidden="true">${esc(iniciais(a ? a.nome : ''))}</div>`;
}

/** Junta lista em português: "a, b e c" */
function listaPt(arr) {
  if (arr.length <= 1) return arr.join('');
  return arr.slice(0, -1).join(', ') + ' e ' + arr[arr.length - 1];
}
/** Primeira letra minúscula, preservando siglas (PERA, TEA...) */
function lowerFirst(s) {
  if (!s) return s;
  if (s.length > 1 && s[1] === s[1].toUpperCase() && /[A-ZÀ-Ú]/.test(s[1])) return s;
  return s[0].toLowerCase() + s.slice(1);
}
function finalizaFrase(s) { s = s.trim(); return /[.!?…]$/.test(s) ? s : s + '.'; }
function normaliza(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}

/* ---------------------------- Persistência ---------------------------- */
const agoraISO = () => new Date().toISOString();

function defaults() {
  return {
    version: 2,
    assistidos: [],
    config: { atividades: [...DEFAULT_ATIVIDADES], marcadores: [...DEFAULT_MARCADORES], updatedAt: '' },
    evolucoes: {},
    removidos: {}, // "a:<id>" / "e:<chave>" → data da exclusão (para sincronizar exclusões)
  };
}
/** Normaliza qualquer versão dos dados (local, backup ou nuvem) para o formato atual. */
function normalizaDB(d) {
  const base = defaults();
  const out = {
    ...base,
    config: { ...base.config, ...((d && d.config) || {}) },
    assistidos: Array.isArray(d && d.assistidos) ? d.assistidos : [],
    evolucoes: d && d.evolucoes && typeof d.evolucoes === 'object' ? d.evolucoes : {},
    removidos: d && d.removidos && typeof d.removidos === 'object' ? d.removidos : {},
  };
  out.assistidos = out.assistidos.map((a) => {
    const x = { ...a };
    if (!Array.isArray(x.cids)) x.cids = [];
    if (!Array.isArray(x.medicacoes)) x.medicacoes = [];
    if (!Array.isArray(x.dias)) x.dias = [];
    // O serviço não oferece período integral: migra para Manhã e sinaliza para revisão
    if (x.turno !== 'manha' && x.turno !== 'tarde') { x.turno = 'manha'; x.revisarTurno = true; }
    if (!x.updatedAt) x.updatedAt = x.criadoEm || '';
    return x;
  });
  return out;
}
function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return normalizaDB(JSON.parse(raw));
  } catch (e) { console.warn('Falha ao carregar dados', e); }
  return defaults();
}
let db = load();
function persist() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(db));
    return true;
  } catch (e) {
    toast('Não foi possível salvar: armazenamento do dispositivo cheio.');
    return false;
  }
}
/** Salva localmente e agenda o envio para a nuvem (se a sincronização estiver ativa). */
function save() {
  const ok = persist();
  if (ok) Sync.agendar();
  return ok;
}
function marcaRemovido(chave) { db.removidos[chave] = agoraISO(); }
function tocaConfig() { db.config.updatedAt = agoraISO(); }
// Pede ao navegador armazenamento persistente (evita limpeza automática)
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

const evoKey = (date, turno, id) => `${date}|${turno}|${id}`;
const getEvo = (date, turno, id) => db.evolucoes[evoKey(date, turno, id)] || null;
const getAssistido = (id) => db.assistidos.find((a) => a.id === id);
const sortNome = (a, b) => a.nome.localeCompare(b.nome, 'pt-BR');

function assistidosDoTurno(date, turno) {
  const w = weekday(date);
  return db.assistidos
    .filter((a) => (a.dias || []).includes(w) && a.turno === turno)
    .sort(sortNome);
}

/* ------------------------------- Estado ------------------------------- */
const state = {
  tab: sessionStorage.getItem('cde:tab') || 'home',
  date: todayISO(),
  turno: turnoAgora(),
  manual: false,     // true quando o profissional escolheu outro dia/turno
  manualRef: '',     // turno "oficial" no momento da escolha manual
  busca: '',
  rep: { de: todayISO(), ate: todayISO(), turno: 'ambos', freq: 'todos', modo: 'completo', sel: null, texto: '' },
};
/** Marca escolha manual; ela vale até o próximo turno oficial começar (ex.: 12h). */
function setManual() { state.manual = true; state.manualRef = todayISO() + '|' + turnoAgora(); }

/* ============================ Navegação ============================ */
const TABS = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'assistidos', label: 'Assistidos', icon: 'users' },
  { id: 'evolucoes', label: 'Evoluções', icon: 'file' },
  { id: 'config', label: 'Ajustes', icon: 'settings' },
];
function renderTabbar() {
  $$('.tab').forEach((b) => {
    const t = TABS.find((x) => x.id === b.dataset.tab);
    b.innerHTML = `<span class="tab-ico">${ic(t.icon, 22, 2)}</span><span>${t.label}</span>`;
    if (state.tab === t.id) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
}
function go(tab) {
  state.tab = tab;
  sessionStorage.setItem('cde:tab', tab);
  render();
  window.scrollTo(0, 0);
}
function render() {
  renderTabbar();
  const v = $('#view');
  if (state.tab === 'home') v.innerHTML = viewHome();
  else if (state.tab === 'assistidos') v.innerHTML = viewAssistidos();
  else if (state.tab === 'evolucoes') v.innerHTML = viewEvolucoes();
  else v.innerHTML = viewConfig();
  $('.fab')?.remove();
  if (state.tab === 'assistidos') {
    document.body.insertAdjacentHTML('beforeend', `<button class="fab" data-act="novo-assistido" aria-label="Cadastrar novo assistido">${ic('plus', 26, 2.4)}</button>`);
  }
}

/* ================================ HOME ================================ */
function viewHome() {
  const h = agoraBrasilia().h;
  const saud = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  const lista = assistidosDoTurno(state.date, state.turno);
  const w = weekday(state.date);
  const fimDeSemana = w === 0 || w === 6;
  const isHoje = state.date === todayISO();

  const cont = { presente: 0, falta: 0, justificada: 0, pendente: 0 };
  lista.forEach((a) => { const e = getEvo(state.date, state.turno, a.id); cont[e ? e.status : 'pendente']++; });
  const feitos = lista.length - cont.pendente;
  const pct = lista.length ? feitos / lista.length : 0;
  const C = 2 * Math.PI * 20;

  const ehAgora = isHoje && state.turno === turnoAgora();

  let corpo;
  if (!db.assistidos.length) {
    corpo = emptyState('users', 'Nenhum assistido cadastrado', 'Cadastre os assistidos com seus dias e turnos para que apareçam aqui automaticamente.', '<button class="btn btn-primary" data-act="ir" data-tab="assistidos">' + ic('plus', 18) + 'Cadastrar assistido</button>');
  } else if (fimDeSemana && !lista.length) {
    corpo = emptyState('calendar', 'Sem atendimentos neste dia', 'O Centro Dia funciona de segunda a sexta. Altere a data no seletor acima para registrar outro dia.', '');
  } else if (!lista.length) {
    corpo = emptyState('calendar', `Ninguém agendado para ${TURNOS[state.turno].toLowerCase()}`, `Não há assistidos cadastrados para ${DIA_NOMES[w].toLowerCase()} neste turno.`, '');
  } else {
    corpo = `
      <div class="card summary">
        <svg class="ring" viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="20" fill="none" stroke="#E2E8F0" stroke-width="5"/>
          <circle cx="24" cy="24" r="20" fill="none" stroke="var(--accent)" stroke-width="5" stroke-linecap="round"
            stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}" transform="rotate(-90 24 24)" style="transition:stroke-dashoffset .4s"/>
        </svg>
        <div class="summary-txt"><b>${feitos} de ${lista.length}</b><span>${feitos === lista.length ? 'Todos registrados ✓' : 'registros concluídos'}</span></div>
        <div class="legend">
          ${cont.presente ? `<i style="color:var(--ok)">${cont.presente}</i>` : ''}
          ${cont.justificada ? `<i style="color:var(--warn)">${cont.justificada}</i>` : ''}
          ${cont.falta ? `<i style="color:var(--bad)">${cont.falta}</i>` : ''}
          ${cont.pendente ? `<i style="color:var(--pend)">${cont.pendente}</i>` : ''}
        </div>
      </div>
      <div class="grid">${lista.map(cardAssistido).join('')}</div>`;
  }

  return `
    <header class="page-head">
      <div>
        <p class="eyebrow">${saud}</p>
        <h1 class="h1">Atendimentos</h1>
        <p class="sub">${esc(formatLong(state.date))}${isHoje ? ' · hoje' : ''}</p>
      </div>
      ${syncPillHTML()}
    </header>
    <div class="controls">
      <div class="date-pill">
        <button class="nav" data-act="dia" data-d="-1" aria-label="Dia anterior">${ic('chevL', 18)}</button>
        <label class="date-label">${ic('calendar', 16)}<span>${esc(formatShort(state.date))}</span>
          <input type="date" id="home-date" value="${state.date}" aria-label="Escolher data" />
        </label>
        <button class="nav" data-act="dia" data-d="1" aria-label="Próximo dia">${ic('chevR', 18)}</button>
      </div>
      <div class="seg" role="group" aria-label="Turno">
        <button data-act="turno" data-t="manha" aria-pressed="${state.turno === 'manha'}">${ic('sun', 16)}Manhã</button>
        <button data-act="turno" data-t="tarde" aria-pressed="${state.turno === 'tarde'}">${ic('sunset', 16)}Tarde</button>
      </div>
      ${!ehAgora ? `<button class="now-btn" data-act="agora">Agora</button>` : ''}
    </div>
    <p class="turno-hint">${ic(state.turno === 'manha' ? 'sun' : 'sunset', 14)}Turno da ${TURNOS[state.turno].toLowerCase()} · ${HORARIOS[state.turno]}</p>
    ${corpo}`;
}

function cardAssistido(a) {
  const e = getEvo(state.date, state.turno, a.id);
  const st = e ? e.status : 'pendente';
  const cornerIco = st === 'presente' ? 'check' : st === 'falta' ? 'x' : st === 'justificada' ? 'minus' : null;
  const id = idade(a.nascimento);
  return `
    <button class="p-card st-${st}" data-act="evoluir" data-id="${a.id}" aria-label="${esc(a.nome)}, ${STATUS[st]}">
      ${cornerIco ? `<span class="corner">${ic(cornerIco, 14, 3)}</span>` : ''}
      ${avatarHTML(a, 'md')}
      <div class="name" title="${esc(a.nome)}">${esc(nomeCurto(a.nome))}</div>
      ${id !== null || (a.cids && a.cids.length) ? `<div class="meta">${[id !== null ? `${id} anos` : '', (a.cids || []).slice(0, 2).map((c) => esc(c.c)).join(', ')].filter(Boolean).join(' · ')}</div>` : ''}
      <span class="pill st-${st}">${STATUS_CURTO[st]}</span>
    </button>`;
}
const STATUS_CURTO = { pendente: 'Pendente', presente: 'Presente', falta: 'Falta', justificada: 'Justificada' };
/** "Maria Aparecida Souza" → "Maria Souza" (cards compactos); o nome completo fica no title/aria. */
function nomeCurto(nome) {
  const p = String(nome || '').trim().split(/\s+/);
  return p.length > 2 ? `${p[0]} ${p[p.length - 1]}` : p.join(' ');
}

function emptyState(icon, title, text, action) {
  return `<div class="card empty"><div class="em-ico">${ic(icon, 30, 1.8)}</div><h3>${esc(title)}</h3><p>${esc(text)}</p>${action}</div>`;
}

/* ------------------------ Modal de Evolução ------------------------ */
let draft = null;

function abrirEvolucao(id) {
  const a = getAssistido(id);
  if (!a) return;
  const e = getEvo(state.date, state.turno, id);
  draft = e
    ? { ...clone(e) }
    : { status: null, justificativa: '', marcadores: [], atividades: {}, medicacoes: [], obs: '' };
  if (!Array.isArray(draft.medicacoes)) draft.medicacoes = [];
  draft.assistidoId = id;
  if (Array.isArray(draft.atividades)) {
    // compatibilidade: array de {nome,nivel}
    const m = {}; draft.atividades.forEach((x) => (m[x.nome] = x.nivel)); draft.atividades = m;
  }
  draft._existe = !!e;

  openSheet(`
    <div class="sheet-grab"></div>
    <div class="sheet-head">
      ${avatarHTML(a, 'sm')}
      <div class="t"><h2>${esc(a.nome)}</h2><p>${esc(formatLong(state.date))} · ${TURNOS[state.turno]}</p></div>
      <button class="icon-btn" data-act="fechar" aria-label="Fechar">${ic('x', 20)}</button>
    </div>
    <div class="sheet-body" id="evo-body"></div>
    <div class="sheet-foot">
      ${draft._existe ? `<button class="btn btn-ghost" data-act="evo-limpar" aria-label="Apagar registro">${ic('trash', 18)}</button>` : ''}
      <button class="btn btn-primary" data-act="evo-salvar" id="evo-salvar">${ic('check', 18, 2.4)}Salvar evolução</button>
    </div>`);
  renderEvoBody();
}

function renderEvoBody() {
  const body = $('#evo-body');
  if (!body) return;
  const st = draft.status;
  const cfg = db.config;
  // Inclui itens salvos que foram removidos das configurações, para não perder dados ao editar
  const marcadores = [...cfg.marcadores, ...draft.marcadores.filter((m) => !cfg.marcadores.includes(m))];
  const atividades = [...cfg.atividades, ...Object.keys(draft.atividades).filter((x) => !cfg.atividades.includes(x))];
  const a = getAssistido(draft.assistidoId);
  const medsEvo = [...((a && a.medicacoes) || []).map((m) => m.nome), ...draft.medicacoes.filter((m) => !((a && a.medicacoes) || []).some((x) => x.nome === m))];

  body.innerHTML = `
    ${a && ((a.cids && a.cids.length) || (a.medicacoes && a.medicacoes.length) || a.obs) ? `<div class="note">${ic('alert', 16)}<span>${[
      (a.cids || []).map((c) => `<b>${esc(c.c)}</b> ${esc(c.d)}`).join(' · '),
      (a.medicacoes || []).length ? `<b>Medicações:</b> ${a.medicacoes.map((m) => esc(m.nome) + (m.posologia ? ` (${esc(m.posologia)})` : '')).join('; ')}` : '',
      esc(a.obs || ''),
    ].filter(Boolean).join('<br>')}</span></div>` : ''}
    <h3 class="section-title">Frequência</h3>
    <div class="seg seg-lg" role="group" aria-label="Frequência">
      <button class="s-presente" data-act="evo-status" data-s="presente" aria-pressed="${st === 'presente'}">${ic('check', 16, 2.6)}Presente</button>
      <button class="s-falta" data-act="evo-status" data-s="falta" aria-pressed="${st === 'falta'}">${ic('x', 16, 2.6)}Falta</button>
      <button class="s-justificada" data-act="evo-status" data-s="justificada" aria-pressed="${st === 'justificada'}">Justificada</button>
    </div>

    ${st === 'justificada' ? `
      <div class="field reveal" style="margin-top:14px">
        <label class="label" for="evo-just">Justificativa <span class="req">*</span></label>
        <textarea class="textarea" id="evo-just" data-bind="justificativa" placeholder="Ex.: Consulta médica agendada, informado pela família.">${esc(draft.justificativa)}</textarea>
      </div>` : ''}

    ${st === 'presente' ? `
      <div class="reveal">
        <h3 class="section-title">Checklist clínico e comportamental</h3>
        ${marcadores.length ? `<div class="chips">${marcadores.map((m) => `
          <button class="chip" data-act="evo-marc" data-v="${esc(m)}" aria-pressed="${draft.marcadores.includes(m)}">${ic('check', 14, 3).replace('<svg', '<svg class="chk"')}${esc(m)}</button>`).join('')}</div>`
          : `<p class="small muted">Nenhum marcador configurado. Adicione em Ajustes.</p>`}

        <h3 class="section-title">Engajamento nas atividades</h3>
        ${atividades.length ? `<div class="card list">${atividades.map((x) => {
          const lv = draft.atividades[x] || '';
          return `<div class="act-row">
            <span class="act-name">${esc(x)}</span>
            <div class="seg" role="group" aria-label="${esc(x)}">
              <button data-act="evo-ativ" data-v="${esc(x)}" data-l="" aria-pressed="${!lv}">Não</button>
              <button class="lv-participou" data-act="evo-ativ" data-v="${esc(x)}" data-l="participou" aria-pressed="${lv === 'participou'}">Participou</button>
              <button class="lv-engajou" data-act="evo-ativ" data-v="${esc(x)}" data-l="engajou" aria-pressed="${lv === 'engajou'}">Engajou</button>
            </div>
          </div>`;
        }).join('')}</div>` : `<p class="small muted">Nenhuma atividade configurada. Adicione em Ajustes.</p>`}
        ${medsEvo.length ? `
        <h3 class="section-title">Medicação administrada no atendimento</h3>
        <div class="chips">${medsEvo.map((m) => `
          <button class="chip" data-act="evo-med" data-v="${esc(m)}" aria-pressed="${draft.medicacoes.includes(m)}">${ic('check', 14, 3).replace('<svg', '<svg class="chk"')}${esc(m)}</button>`).join('')}</div>
        <p class="hint">Marque apenas o que foi administrado durante este atendimento.</p>` : ''}
      </div>` : ''}

    ${st ? `
      <div class="field reveal">
        <h3 class="section-title">Observação</h3>
        <textarea class="textarea" id="evo-obs" data-bind="obs" placeholder="Complemente a evolução com observações livres (opcional).">${esc(draft.obs)}</textarea>
      </div>` : `<p class="hint" style="margin-top:12px">Selecione a frequência para continuar o registro.</p>`}
  `;
  atualizaBotaoSalvar();
}

function atualizaBotaoSalvar() {
  const b = $('#evo-salvar');
  if (!b) return;
  const ok = draft.status && (draft.status !== 'justificada' || draft.justificativa.trim());
  b.disabled = !ok;
}

function salvarEvolucao() {
  if (!draft || !draft.status) return;
  if (draft.status === 'justificada' && !draft.justificativa.trim()) {
    $('#evo-just')?.classList.add('invalid');
    $('#evo-just')?.focus();
    toast('Informe a justificativa da falta.');
    return;
  }
  const a = getAssistido(draft.assistidoId);
  const presente = draft.status === 'presente';
  const reg = {
    assistidoId: draft.assistidoId,
    nome: a ? a.nome : '',
    date: state.date,
    turno: state.turno,
    status: draft.status,
    justificativa: draft.status === 'justificada' ? draft.justificativa.trim() : '',
    marcadores: presente ? draft.marcadores.slice() : [],
    atividades: presente ? Object.entries(draft.atividades).filter(([, l]) => l).map(([nome, nivel]) => ({ nome, nivel })) : [],
    medicacoes: presente ? draft.medicacoes.slice() : [],
    obs: draft.obs.trim(),
    updatedAt: agoraISO(),
  };
  const chave = evoKey(state.date, state.turno, draft.assistidoId);
  db.evolucoes[chave] = reg;
  delete db.removidos['e:' + chave];
  if (!save()) return;
  closeSheet();
  render();
  if (navigator.vibrate) navigator.vibrate(12);
  toast(`Evolução de ${(a ? a.nome : '').split(' ')[0]} salva`);
}

/* ============================ ASSISTIDOS ============================ */
function filtraAssistidos(busca) {
  const q = normaliza(busca.trim());
  return db.assistidos.filter((a) => !q || normaliza(a.nome).includes(q) || normaliza(a.obs || '').includes(q) ||
    (a.cids || []).some((c) => normaliza(c.c).includes(q) || normaliza(c.d).includes(q))).sort(sortNome);
}
function viewAssistidos() {
  const lista = filtraAssistidos(state.busca);
  return `
    <header class="page-head">
      <div><p class="eyebrow">Cadastro e gestão</p><h1 class="h1">Assistidos</h1>
      <p class="sub">${db.assistidos.length} ${db.assistidos.length === 1 ? 'cadastrado' : 'cadastrados'}</p></div>
    </header>
    ${db.assistidos.length ? `
      <div class="search">${ic('search', 18)}
        <input class="input" id="busca" type="search" placeholder="Buscar por nome, CID ou observação" value="${esc(state.busca)}" autocomplete="off" />
      </div>
      <div id="lista-assistidos">${listaAssistidosHTML(lista)}</div>`
    : emptyState('users', 'Comece cadastrando', 'Toque no botão + para adicionar o primeiro assistido do Centro Dia.', '<button class="btn btn-primary" data-act="novo-assistido">' + ic('plus', 18) + 'Novo assistido</button>')}`;
}
function listaAssistidosHTML(lista) {
  if (!lista.length) return `<p class="muted small" style="text-align:center;padding:24px">Nenhum resultado para a busca.</p>`;
  return `<div class="card list">${lista.map((a) => {
    const id = idade(a.nascimento);
    return `<button class="row" data-act="perfil-assistido" data-id="${a.id}">
      ${avatarHTML(a, 'sm')}
      <div class="row-main">
        <div class="row-title">${esc(a.nome)}</div>
        <div class="row-sub">
          <span class="mini-days">${DIAS.map((d) => `<span class="${(a.dias || []).includes(d.v) ? 'on' : ''}">${d.s[0]}</span>`).join('')}</span>
          <span>${TURNOS[a.turno] || ''}</span>${id !== null ? `<span>· ${id} anos</span>` : ''}
          ${(a.cids || []).length ? `<span>· ${a.cids.map((c) => esc(c.c)).join(', ')}</span>` : ''}
          ${a.revisarTurno ? `<span class="badge-warn">Revisar turno</span>` : ''}
        </div>
      </div>
      <span class="chev">${ic('chevR', 18)}</span>
    </button>`;
  }).join('')}</div>`;
}

/* ---------- Perfil do assistido: histórico de atendimentos (somente leitura) ---------- */
let perfil = null;
const PERFIL_FILTROS = { todos: 'Todos', presente: 'Presenças', falta: 'Ausências', justificada: 'Justificadas' };
const STATUS_DOC = { presente: 'Presença', falta: 'Ausência', justificada: 'Justificada' };

function registrosDoAssistido(id) {
  return Object.values(db.evolucoes).filter((x) => x.assistidoId === id).sort((a, b) => ordemRegistro(b, a));
}
function abrirPerfil(id) {
  if (!getAssistido(id)) return;
  perfil = { id, filtro: 'todos', chave: null, modo: 'resumido', texto: '' };
  openSheet(`
    <div class="sheet-grab"></div>
    <div class="sheet-head" id="perfil-head"></div>
    <div class="sheet-body" id="perfil-body"></div>
    <div class="sheet-foot" id="perfil-foot"></div>`);
  renderPerfil();
}
function textoPerfil(r) { return perfil.modo === 'resumido' ? textoResumido(r) : blocoDetalhado([r]); }
function renderPerfil() {
  const body = $('#perfil-body');
  if (!perfil || !body) return;
  const a = getAssistido(perfil.id);
  if (!a) { closeSheet(); return; }
  const head = $('#perfil-head'), foot = $('#perfil-foot');
  const fechar = `<button class="icon-btn" data-act="fechar" aria-label="Fechar">${ic('x', 20)}</button>`;
  const r = perfil.chave ? db.evolucoes[perfil.chave] : null;
  if (perfil.chave && !r) perfil.chave = null;

  if (r) {
    head.innerHTML = `<button class="icon-btn" data-act="perfil-voltar" aria-label="Voltar ao histórico">${ic('chevL', 20)}</button>
      <div class="t"><h2>${esc(formatLong(r.date))}</h2><p>${esc(nomeCurto(a.nome))} · ${TURNOS[r.turno]} · <span class="tx-${r.status === 'presente' ? 'ok' : r.status === 'falta' ? 'bad' : 'warn'}">${STATUS[r.status]}</span></p></div>${fechar}`;
    body.innerHTML = `
      <div class="field"><span class="label">Tipo de evolução</span>
        <div class="seg" role="group">${Object.entries({ resumido: 'Resumida', completo: 'Detalhada' }).map(([k, l]) =>
          `<button data-act="perfil-modo" data-v="${k}" aria-pressed="${perfil.modo === k}">${l}</button>`).join('')}</div>
        <p class="hint">${perfil.modo === 'resumido' ? 'Só atividades e comportamento, sem nome, data ou horário.' : 'Texto extenso, com data e comparação com os últimos 30 dias.'}</p></div>
      <textarea class="textarea report-out${perfil.modo === 'resumido' ? ' report-short' : ''}" id="perfil-texto" aria-label="Texto da evolução (editável)">${esc(perfil.texto)}</textarea>
      <p class="hint">Você pode ajustar o texto antes de copiar. Isso não altera o registro salvo.</p>`;
    foot.innerHTML = `<button class="btn btn-soft" data-act="perfil-share">${ic('share', 18)}Compartilhar</button>
      <button class="btn btn-primary" data-act="perfil-copiar" id="perfil-copiar">${ic('copy', 16)}Copiar</button>`;
    return;
  }

  const regs = registrosDoAssistido(a.id);
  const cont = { todos: regs.length, presente: 0, falta: 0, justificada: 0 };
  regs.forEach((x) => { if (cont[x.status] !== undefined) cont[x.status]++; });
  const lista = perfil.filtro === 'todos' ? regs : regs.filter((x) => x.status === perfil.filtro);
  const id = idade(a.nascimento);
  head.innerHTML = `${avatarHTML(a, 'sm')}<div class="t"><h2>${esc(a.nome)}</h2>
    <p>${[id !== null ? `${id} anos` : '', `${TURNOS[a.turno] || ''} (${HORARIOS[a.turno] || ''})`].filter(Boolean).join(' · ')}</p></div>${fechar}`;

  const meses = [];
  for (const x of lista) {
    const k = x.date.slice(0, 7);
    if (!meses.length || meses[meses.length - 1].k !== k) meses.push({ k, itens: [] });
    meses[meses.length - 1].itens.push(x);
  }
  body.innerHTML = `
    ${(a.cids || []).length ? `<p class="perfil-cid">${a.cids.map((c) => `<span class="cid-chip"><b>${esc(c.c)}</b> ${esc(c.d)}</span>`).join('')}</p>` : ''}
    <div class="seg seg-2l perfil-filtros" role="group" aria-label="Filtrar atendimentos">${Object.entries(PERFIL_FILTROS).map(([k, l]) =>
      `<button class="pf-${k}" data-act="perfil-filtro" data-v="${k}" aria-pressed="${perfil.filtro === k}"><b>${cont[k]}</b><small>${l}</small></button>`).join('')}</div>
    <p class="hint">Toque em um documento para gerar a evolução daquele dia.</p>
    ${lista.length ? meses.map((m) => {
      const [y, mm] = m.k.split('-').map(Number);
      return `<h4 class="doc-mes">${MESES[mm - 1]} de ${y}</h4>
      <div class="doc-grid">${m.itens.map((x) => `
        <button class="doc doc-${x.status}" data-act="perfil-doc" data-k="${esc(evoKey(x.date, x.turno, x.assistidoId))}"
          aria-label="${esc(`${STATUS_DOC[x.status] || ''} em ${formatBR(x.date)}, ${TURNOS[x.turno]}`)}">
          <span class="doc-ic">${ic('file', 20)}</span>
          <span class="d1">${formatBR(x.date).slice(0, 5)}</span>
          <span class="d2">${DIA_NOMES[weekday(x.date)].slice(0, 3)} · ${x.turno === 'manha' ? 'Manhã' : 'Tarde'}</span>
          <span class="d3">${STATUS_DOC[x.status] || ''}</span>
        </button>`).join('')}</div>`;
    }).join('') : `<p class="muted small" style="text-align:center;padding:28px 12px">${regs.length ? 'Nenhum atendimento com esse filtro.' : 'Ainda não há atendimentos registrados para este assistido.'}</p>`}`;
  foot.innerHTML = `<button class="btn btn-soft btn-block" data-act="editar-assistido" data-id="${a.id}">${ic('settings', 18)}Editar cadastro</button>`;
}

let form = null;
function abrirFormAssistido(id) {
  const a = id ? getAssistido(id) : null;
  form = a ? clone(a) : { id: null, nome: '', nascimento: '', obs: '', cids: [], medicacoes: [], dias: [], turno: 'manha', foto: '' };
  if (!Array.isArray(form.cids)) form.cids = [];
  if (!Array.isArray(form.medicacoes)) form.medicacoes = [];
  Cid.carregar(); // pré-carrega a tabela CID-10 em segundo plano
  openSheet(`
    <div class="sheet-grab"></div>
    <div class="sheet-head">
      <div class="t"><h2>${a ? 'Editar assistido' : 'Novo assistido'}</h2><p>${a ? 'Atualize os dados cadastrais' : 'Preencha os dados de frequência'}</p></div>
      <button class="icon-btn" data-act="fechar" aria-label="Fechar">${ic('x', 20)}</button>
    </div>
    <div class="sheet-body" id="form-body">${formAssistidoHTML()}</div>
    <div class="sheet-foot">
      ${a ? `<button class="btn btn-danger" data-act="excluir-assistido" aria-label="Excluir assistido">${ic('trash', 18)}</button>` : ''}
      <button class="btn btn-primary" data-act="salvar-assistido">${ic('check', 18, 2.4)}${a ? 'Salvar alterações' : 'Cadastrar'}</button>
    </div>`);
  setTimeout(() => { if (!a) $('#f-nome')?.focus(); }, 300);
}
function formAssistidoHTML() {
  const id = idade(form.nascimento);
  return `
    <div class="photo-pick">
      <div id="f-avatar">${avatarHTML(form.nome || form.foto ? form : { nome: '' }, 'lg')}</div>
      <div>
        <label class="btn btn-soft btn-sm" style="position:relative;overflow:hidden">${ic('camera', 16)}${form.foto ? 'Trocar foto' : 'Adicionar foto'}
          <input type="file" accept="image/*" id="f-foto" style="position:absolute;inset:0;opacity:0" />
        </label>
        ${form.foto ? `<button class="link-btn small" data-act="remover-foto" style="display:block;margin:8px 4px 0">Remover foto</button>` : `<p class="hint">Opcional · sem foto, exibimos as iniciais.</p>`}
      </div>
    </div>
    <div class="field" style="margin-top:14px">
      <label class="label" for="f-nome">Nome completo <span class="req">*</span></label>
      <input class="input" id="f-nome" data-fbind="nome" value="${esc(form.nome)}" placeholder="Ex.: Maria Aparecida Souza" autocomplete="off" autocapitalize="words" />
    </div>
    <div class="field">
      <label class="label" for="f-nasc">Data de nascimento</label>
      <input class="input" id="f-nasc" type="date" data-fbind="nascimento" value="${esc(form.nascimento)}" max="${todayISO()}" />
      <p class="hint" id="f-idade">${id !== null ? `${id} anos` : 'Opcional'}</p>
    </div>
    <div class="field">
      <label class="label" for="f-cid">Diagnóstico (CID-10)</label>
      <div id="f-cids">${cidChipsHTML()}</div>
      <div class="cid-search">
        ${ic('search', 18)}
        <input class="input" id="f-cid" type="search" placeholder="Buscar por código (F84) ou nome (autismo)" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="f-cid-hint" />
        <div class="cid-results" id="f-cid-res" role="listbox" hidden></div>
      </div>
      <p class="hint" id="f-cid-hint">Tabela oficial CID-10 (DATASUS) disponível offline. Códigos do DSM-5-TR ou CID-11 podem ser incluídos como texto livre.</p>
    </div>
    <div class="field">
      <label class="label" for="f-med-nome">Medicações em uso</label>
      <div id="f-meds">${medChipsHTML()}</div>
      <div class="med-add">
        <input class="input" id="f-med-nome" placeholder="Medicamento (ex.: Risperidona 1 mg)" autocomplete="off" maxlength="80" />
        <input class="input" id="f-med-pos" placeholder="Horário/posologia (ex.: 1 cp às 8h)" autocomplete="off" maxlength="80" />
        <button type="button" class="btn btn-soft btn-sm" data-act="med-add">${ic('plus', 16, 2.4)}Adicionar medicação</button>
      </div>
      <p class="hint">Usadas na evolução detalhada e para marcar a medicação administrada no atendimento.</p>
    </div>
    <div class="field">
      <label class="label" for="f-obs">Observações gerais</label>
      <textarea class="textarea" id="f-obs" data-fbind="obs" placeholder="Opcional. Ex.: nível de suporte, alergias, cuidados específicos.">${esc(form.obs)}</textarea>
    </div>
    <div class="field">
      <span class="label">Dias que frequenta <span class="req">*</span></span>
      <div class="chips" id="f-dias">${DIAS.map((d) => `<button class="chip" data-act="f-dia" data-v="${d.v}" aria-pressed="${form.dias.includes(d.v)}">${ic('check', 14, 3).replace('<svg', '<svg class="chk"')}${d.s}</button>`).join('')}
        <button class="chip" data-act="f-dia-todos" style="border-style:dashed">Seg–Sex</button>
      </div>
    </div>
    <div class="field">
      <span class="label">Turno <span class="req">*</span></span>
      <div class="seg seg-lg seg-2l" role="group" aria-label="Turno" id="f-turno">
        ${Object.entries(TURNOS).map(([k, l]) => `<button data-act="f-turno" data-v="${k}" aria-pressed="${form.turno === k}"><span>${l}</span><small>${HORARIOS[k]}</small></button>`).join('')}
      </div>
      ${form.revisarTurno ? `<p class="hint" style="color:var(--warn)">Este cadastro estava como "Integral", opção que não é mais oferecida. Confirme o turno correto e salve.</p>` : ''}
    </div>
    <div class="spacer"></div>`;
}
function salvarAssistido() {
  const nome = form.nome.trim().replace(/\s+/g, ' ');
  if (!nome) { $('#f-nome').classList.add('invalid'); $('#f-nome').focus(); toast('Informe o nome completo.'); return; }
  if (!form.dias.length) { toast('Selecione ao menos um dia da semana.'); return; }
  const dup = db.assistidos.find((a) => a.id !== form.id && normaliza(a.nome) === normaliza(nome));
  if (dup && !confirm(`Já existe um assistido chamado "${dup.nome}". Deseja cadastrar mesmo assim?`)) return;
  const reg = { ...form, nome, obs: form.obs.trim(), dias: form.dias.slice().sort(), updatedAt: agoraISO() };
  delete reg.revisarTurno;
  if (form.id) {
    const i = db.assistidos.findIndex((a) => a.id === form.id);
    db.assistidos[i] = reg;
  } else {
    reg.id = uid();
    reg.criadoEm = new Date().toISOString();
    db.assistidos.push(reg);
  }
  if (!save()) return;
  const editando = !!form.id;
  closeSheet();
  render();
  toast(editando ? 'Cadastro atualizado' : 'Assistido cadastrado');
}
function excluirAssistido() {
  const a = getAssistido(form.id);
  if (!a) return;
  if (!confirm(`Excluir "${a.nome}"?\n\nO histórico de evoluções já registrado será mantido para relatórios.`)) return;
  db.assistidos = db.assistidos.filter((x) => x.id !== a.id);
  marcaRemovido('a:' + a.id);
  save();
  closeSheet();
  render();
  toast('Assistido excluído');
}
async function processarFoto(file) {
  if (!file) return;
  try {
    const url = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const S = 192, c = document.createElement('canvas');
    c.width = c.height = S;
    const min = Math.min(img.width, img.height);
    c.getContext('2d').drawImage(img, (img.width - min) / 2, (img.height - min) / 2, min, min, 0, 0, S, S);
    form.foto = c.toDataURL('image/jpeg', 0.82);
    refreshForm();
  } catch (e) { toast('Não foi possível carregar a imagem.'); }
}
function refreshForm() {
  const body = $('#form-body');
  if (!body) return;
  const st = body.scrollTop;
  body.innerHTML = formAssistidoHTML();
  body.scrollTop = st;
}

/* ============================ EVOLUÇÕES ============================ */
const FREQ = { todos: 'Todos', presentes: 'Presentes', ausentes: 'Ausentes' };
function passaFreq(r, f) { return f === 'todos' || (f === 'presentes' ? r.status === 'presente' : r.status !== 'presente'); }
function intervaloRep() { const { de, ate } = state.rep; return de <= ate ? [de, ate] : [ate, de]; }

function registrosFiltrados() {
  const { turno, freq } = state.rep;
  const [ini, fim] = intervaloRep();
  return Object.values(db.evolucoes).filter((r) => r.date >= ini && r.date <= fim &&
    (turno === 'ambos' || r.turno === turno) && passaFreq(r, freq));
}
function nomeDoRegistro(r) { const a = getAssistido(r.assistidoId); return a ? a.nome : r.nome || 'Assistido removido'; }

function pessoasDoFiltro() {
  const m = new Map();
  registrosFiltrados().forEach((r) => {
    const p = m.get(r.assistidoId) || { id: r.assistidoId, nome: nomeDoRegistro(r), pres: 0, aus: 0 };
    r.status === 'presente' ? p.pres++ : p.aus++;
    m.set(r.assistidoId, p);
  });
  return [...m.values()].sort(sortNome);
}
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

function viewEvolucoes() {
  const r = state.rep;
  const pessoas = pessoasDoFiltro();
  if (r.sel === null) r.sel = new Set(pessoas.map((p) => p.id));
  const todos = pessoas.length > 0 && pessoas.every((p) => r.sel.has(p.id));
  const nSel = pessoas.filter((p) => r.sel.has(p.id)).length;
  const seg = (act, key, opts) => `<div class="seg" role="group">${Object.entries(opts).map(([k, l]) =>
    `<button data-act="${act}" data-v="${k}" aria-pressed="${r[key] === k}">${l}</button>`).join('')}</div>`;

  return `
    <header class="page-head">
      <div><p class="eyebrow">Relatórios</p><h1 class="h1">Evoluções</h1>
      <p class="sub">Gere o texto clínico e compartilhe</p></div>
    </header>

    <div class="card card-pad">
      <span class="label">Período</span>
      <div class="date-range">
        <label class="date-box">
          <span class="date-box-k">De</span>
          <span class="date-box-v">${ic('calendar', 16)}${formatBR(r.de)}</span>
          <input type="date" id="rep-de" value="${r.de}" aria-label="Data inicial" />
        </label>
        <label class="date-box">
          <span class="date-box-k">Até</span>
          <span class="date-box-v">${ic('calendar', 16)}${formatBR(r.ate)}</span>
          <input type="date" id="rep-ate" value="${r.ate}" aria-label="Data final" />
        </label>
      </div>
      <div class="quick-periods">
        <button class="btn btn-ghost btn-sm" data-act="rep-periodo" data-p="hoje">Hoje</button>
        <button class="btn btn-ghost btn-sm" data-act="rep-periodo" data-p="ontem">Ontem</button>
        <button class="btn btn-ghost btn-sm" data-act="rep-periodo" data-p="semana">Esta semana</button>
        <button class="btn btn-ghost btn-sm" data-act="rep-periodo" data-p="mes">Este mês</button>
      </div>
      <div class="field"><span class="label">Turno</span>${seg('rep-turno', 'turno', { ambos: 'Todos', manha: 'Manhã', tarde: 'Tarde' })}</div>
      <div class="field"><span class="label">Frequência</span>${seg('rep-freq', 'freq', FREQ)}</div>
      <div class="field"><span class="label">Tipo de evolução</span>${seg('rep-modo', 'modo', { completo: 'Detalhada', resumido: 'Resumida' })}
        <p class="hint">${r.modo === 'completo'
          ? 'Texto extenso com data, descrevendo o atendimento, as atividades, o comportamento e a comparação com os últimos 30 dias.'
          : 'Texto enxuto, só atividades e comportamento — sem nome, data ou horário, pronto para colar no prontuário.'}</p></div>
    </div>

    <h3 class="section-title">Assistidos com registro no período</h3>
    ${pessoas.length ? `
      <div class="card list">
        <div class="sel-head">
          <button class="link-btn" data-act="rep-todos">${todos ? 'Desmarcar todos' : 'Selecionar todos'}</button>
          <span class="count-badge">${nSel} de ${pessoas.length}</span>
        </div>
        ${pessoas.map((p) => `
          <button class="row" data-act="rep-sel" data-id="${p.id}" aria-pressed="${r.sel.has(p.id)}">
            <span class="check ${r.sel.has(p.id) ? 'on' : ''}">${ic('check', 14, 3)}</span>
            ${avatarHTML(getAssistido(p.id) || { nome: p.nome }, 'sm')}
            <div class="row-main"><div class="row-title">${esc(p.nome)}</div>
            <div class="row-sub">${[p.pres ? `<span class="tx-ok">${plural(p.pres, 'presença', 'presenças')}</span>` : '', p.aus ? `<span class="tx-bad">${plural(p.aus, 'ausência', 'ausências')}</span>` : ''].filter(Boolean).join(' · ')}</div></div>
          </button>`).join('')}
      </div>
      <div style="margin-top:14px">
        <button class="btn btn-primary btn-block" data-act="rep-gerar" ${nSel ? '' : 'disabled'}>${ic('spark', 18)}Gerar evolução</button>
      </div>`
    : emptyState('file', 'Nenhum registro encontrado', `Não há evoluções ${r.freq === 'presentes' ? 'de presença ' : r.freq === 'ausentes' ? 'de ausência ' : ''}para o período e turno selecionados.`, '')}

    ${r.texto ? `
      <h3 class="section-title">Texto gerado</h3>
      ${r.itens && r.itens.length > 1 ? `<div class="res-list">${r.itens.map((it, i) => `
        <div class="card card-pad res-item">
          <div class="res-head"><span class="res-rot">${esc(it.rotulo)}</span>
            <button class="btn btn-soft btn-sm" data-act="rep-copiar-item" data-i="${i}">${ic('copy', 16)}Copiar</button></div>
          <textarea class="textarea res-texto" data-item="${i}" aria-label="Evolução de ${esc(it.rotulo)}">${esc(it.texto)}</textarea>
        </div>`).join('')}
        <p class="hint">O nome e a data acima aparecem só aqui para você se orientar — não entram no texto copiado.</p>
      </div>` : ''}
      <div class="card card-pad" id="rep-out-card">
        ${r.itens && r.itens.length > 1 ? '' : `<textarea class="textarea report-out${r.itens ? ' report-short' : ''}" id="rep-texto" aria-label="Texto da evolução (editável)">${esc(r.texto)}</textarea>
        <p class="hint">Você pode ajustar o texto antes de copiar ou exportar. O texto gerado não altera os registros salvos.</p>`}
        <div class="actions">
          <button class="btn btn-primary" data-act="rep-copiar" id="btn-copiar">${ic('copy', 18)}${r.itens && r.itens.length > 1 ? 'Copiar todos' : 'Copiar texto'}</button>
          <button class="btn btn-soft" data-act="rep-share">${ic('share', 18)}Compartilhar</button>
          <button class="btn btn-ghost" data-act="rep-txt">${ic('download', 18)}Baixar TXT</button>
          <button class="btn btn-ghost" data-act="rep-pdf">${ic('printer', 18)}Gerar PDF</button>
        </div>
      </div>` : ''}`;
}

const ORDEM_TURNO = { manha: 0, tarde: 1 };
const ordemRegistro = (a, b) => a.date.localeCompare(b.date) || ORDEM_TURNO[a.turno] - ORDEM_TURNO[b.turno];
const capitaliza = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);

/* ---------- Evolução resumida: enxuta, sem nome, data ou horário ---------- */
function frasesAtividades(r) {
  const part = (r.atividades || []).map((a) => a.nome);
  const eng = (r.atividades || []).filter((a) => a.nivel === 'engajou').map((a) => a.nome);
  if (!part.length) return 'Não participou das atividades propostas.';
  if (eng.length === part.length) return `Participou ${part.length > 1 ? 'das atividades' : 'da atividade'} de ${listaPt(part)}, com engajamento ativo.`;
  if (eng.length) return `Participou das atividades de ${listaPt(part)}, com engajamento ativo em ${listaPt(eng)}.`;
  return `Participou ${part.length > 1 ? 'das atividades' : 'da atividade'} de ${listaPt(part)}.`;
}
function textoResumido(r) {
  const f = [];
  if (r.status === 'presente') {
    f.push(frasesAtividades(r));
    f.push((r.marcadores || []).length
      ? `Apresentou ${listaPt(r.marcadores.map(lowerFirst))}.`
      : 'Sem alterações de comportamento.');
  } else if (r.status === 'justificada') {
    f.push(`Não compareceu. Falta justificada: ${finalizaFrase(lowerFirst(r.justificativa))}`);
  } else {
    f.push('Não compareceu ao atendimento.');
  }
  if (r.obs) f.push(finalizaFrase(capitaliza(r.obs.trim())));
  return f.join(' ');
}

/* ---------- Evolução detalhada: narrativa extensa do atendimento ---------- */
const JANELA_DIAS = 30;

/** Atendimentos do mesmo assistido nos 30 dias ANTERIORES ao registro (somente leitura). */
function historicoAnterior(r) {
  const lim = addDays(r.date, -JANELA_DIAS);
  return Object.values(db.evolucoes)
    .filter((x) => x.assistidoId === r.assistidoId && x.date >= lim && ordemRegistro(x, r) < 0)
    .sort(ordemRegistro);
}
function estatisticas(regs) {
  const st = { total: regs.length, pres: 0, falta: 0, just: 0, marc: new Map(), ativ: new Map(), medRegs: 0, medAdm: 0 };
  for (const x of regs) {
    if (x.status === 'presente') {
      st.pres++;
      (x.marcadores || []).forEach((m) => st.marc.set(m, (st.marc.get(m) || 0) + 1));
      (x.atividades || []).forEach((a) => {
        const v = st.ativ.get(a.nome) || { part: 0, eng: 0 };
        a.nivel === 'engajou' ? v.eng++ : v.part++;
        st.ativ.set(a.nome, v);
      });
      if (Array.isArray(x.medicacoes)) { st.medRegs++; if (x.medicacoes.length) st.medAdm++; }
    } else if (x.status === 'justificada') st.just++;
    else st.falta++;
  }
  return st;
}
const nDe = (n, total) => `${n} de ${plural(total, 'atendimento', 'atendimentos')}`;
const ordenaContagem = (map) => [...map.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'pt-BR'));

function narrativaDetalhada(r) {
  const turno = TURNOS[r.turno].toLowerCase();
  const hist = historicoAnterior(r);
  const h = estatisticas(hist);
  const par = [];

  if (r.status === 'presente') {
    // Atividades
    const ativ = r.atividades || [];
    const eng = ativ.filter((a) => a.nivel === 'engajou').map((a) => a.nome);
    const part = ativ.filter((a) => a.nivel !== 'engajou').map((a) => a.nome);
    const fa = [`Compareceu ao atendimento no turno da ${turno}.`];
    if (!ativ.length) {
      fa.push('Durante o turno, não participou das atividades propostas pela equipe.');
      if (h.ativ.size) fa.push('Nos atendimentos anteriores havia participação em atividades, o que torna esta recusa uma diferença em relação ao seu padrão recente.');
    } else {
      fa.push(`Ao longo do turno, participou ${ativ.length > 1 ? `de ${ativ.length} atividades` : 'de uma atividade'}.`);
      if (eng.length) fa.push(`${eng.length > 1 ? `Nas atividades de ${listaPt(eng)}` : `Na atividade de ${eng[0]}`}, demonstrou engajamento ativo, envolvendo-se e interagindo com ${eng.length > 1 ? 'as propostas' : 'a proposta'} apresentada${eng.length > 1 ? 's' : ''}.`);
      if (part.length) fa.push(`${part.length > 1 ? `Nas atividades de ${listaPt(part)}` : `Em ${part[0]}`}, participou ${part.length > 1 ? 'das propostas' : 'da proposta'}, sem registro de engajamento ativo.`);
      const engNovo = eng.filter((a) => !(h.ativ.get(a) && h.ativ.get(a).eng));
      if (hist.length && engNovo.length) fa.push(`O engajamento ativo em ${listaPt(engNovo)} não havia sido registrado nos atendimentos dos 30 dias anteriores.`);
      const engAnt = ordenaContagem(new Map([...h.ativ].map(([k, v]) => [k, v.eng]))).filter(([k, n]) => n >= 2 && !eng.includes(k));
      if (engAnt.length) fa.push(`Costuma apresentar engajamento ativo em ${listaPt(engAnt.slice(0, 3).map(([a]) => a))}, ${engAnt.length > 1 ? 'atividades em que' : 'atividade em que'} neste dia não houve engajamento registrado.`);
    }
    par.push(fa.join(' '));

    // Comportamento
    const hoje = r.marcadores || [];
    const fc = [];
    if (hoje.length) {
      fc.push(`Quanto ao comportamento, apresentou ${listaPt(hoje.map(lowerFirst))} durante o atendimento.`);
      if (h.pres) {
        const rec = hoje.filter((m) => h.marc.get(m));
        const novos = hoje.filter((m) => !h.marc.get(m));
        rec.forEach((m) => fc.push(`Há registro de ${lowerFirst(m)} em ${h.marc.get(m)} dos ${plural(h.pres, 'atendimento anterior', 'atendimentos anteriores')} com presença nos últimos 30 dias, o que indica um padrão recorrente.`));
        if (novos.length) fc.push(`Não havia registro de ${listaPt(novos.map(lowerFirst))} nos atendimentos dos 30 dias anteriores, o que representa uma alteração em relação ao padrão observado.`);
      }
    } else {
      fc.push('Quanto ao comportamento, não apresentou alterações entre os marcadores avaliados ao longo do atendimento.');
    }
    if (h.pres) {
      const sumidos = ordenaContagem(h.marc).filter(([m, n]) => !hoje.includes(m) && n >= 2 && n / h.pres >= 0.3);
      if (sumidos.length) fc.push(`Neste dia não houve registro de ${listaPt(sumidos.map(([m]) => lowerFirst(m)))}, observado${sumidos.length > 1 ? 's' : ''} com frequência nos atendimentos recentes.`);
    }
    par.push(fc.join(' '));

    const fm = [];
    if ((r.medicacoes || []).length) fm.push(`Recebeu no Centro Dia a medicação prescrita: ${listaPt(r.medicacoes)}.`);
    if (r.obs) fm.push(`Observações da equipe: ${finalizaFrase(r.obs.trim())}`);
    if (fm.length) par.push(fm.join(' '));
  } else {
    const f = [r.status === 'justificada'
      ? `Não compareceu ao atendimento no turno da ${turno}. Falta justificada; motivo informado: ${finalizaFrase(lowerFirst(r.justificativa))}`
      : `Não compareceu ao atendimento no turno da ${turno}, sem justificativa registrada.`];
    const n = h.falta + h.just + 1;
    if (n > 1) f.push(`Trata-se da ${n}ª ausência nos últimos 30 dias.`);
    if (n >= 3) f.push('Sugere-se contato com a família/responsáveis para acompanhamento da frequência.');
    if (r.obs) f.push(`Observações da equipe: ${finalizaFrase(r.obs.trim())}`);
    par.push(f.join(' '));
  }

  if (hist.length && r.status === 'presente') {
    const aus = h.falta + h.just;
    par.push(h.pres
      ? `Nos últimos 30 dias, esteve presente em ${nDe(h.pres, h.total)} registrados${aus ? ` (${plural(aus, 'ausência', 'ausências')})` : ', sem ausências'}.`
      : `Nos 30 dias anteriores, não havia comparecido a nenhum dos ${plural(h.total, 'atendimento registrado', 'atendimentos registrados')}.`);
  }
  return par.join('\n');
}

function cabecalhoData(r) {
  return `${formatBR(r.date)} (${DIA_NOMES[weekday(r.date)].toLowerCase()}) – Turno da ${TURNOS[r.turno].toLowerCase()}`;
}

function blocoDetalhado(lista) {
  const r0 = lista[0];
  const a = getAssistido(r0.assistidoId);
  const id = a ? idade(a.nascimento) : null;
  const cab = [nomeDoRegistro(r0).toUpperCase() + (id !== null ? ` — ${id} anos` : '')];
  if (a && a.cids && a.cids.length) cab.push(`Diagnóstico: ${a.cids.map((c) => `${c.c} (${c.d})`).join('; ')}`);
  if (a && a.medicacoes && a.medicacoes.length) cab.push(`Medicações em uso: ${a.medicacoes.map((m) => m.nome + (m.posologia ? ` – ${m.posologia}` : '')).join('; ')}`);

  const partes = [cab.join('\n')];
  for (const r of lista) partes.push(`${cabecalhoData(r)}\n${narrativaDetalhada(r)}`);

  if (lista.length > 1) {
    const st = estatisticas(lista);
    const aus = st.falta + st.just;
    const s = [`No período, foram registrados ${plural(st.total, 'atendimento', 'atendimentos')}, com ${plural(st.pres, 'presença', 'presenças')}${aus ? ` e ${plural(aus, 'ausência', 'ausências')}${st.just ? ` (${st.just} justificada${st.just > 1 ? 's' : ''})` : ''}` : ''}.`];
    const mf = ordenaContagem(st.marc);
    if (mf.length) s.push(`Os comportamentos mais observados foram ${listaPt(mf.slice(0, 4).map(([m, n]) => `${lowerFirst(m)} (${n}x)`))}.`);
    else if (st.pres) s.push('Não houve alterações entre os marcadores comportamentais avaliados.');
    const af = [...st.ativ].sort((x, y) => (y[1].part + y[1].eng) - (x[1].part + x[1].eng));
    if (af.length) s.push(`Teve maior participação em ${listaPt(af.slice(0, 4).map(([n, v]) => `${n} (${v.part + v.eng}x${v.eng ? `, ${v.eng} com engajamento ativo` : ''})`))}.`);
    partes.push(`Síntese do período: ${s.join(' ')}`);
  }
  return partes.join('\n\n');
}

function gerarRelatorio() {
  const r = state.rep;
  const regs = registrosFiltrados().filter((x) => r.sel.has(x.assistidoId));
  if (!regs.length) { toast('Selecione ao menos um assistido.'); return; }
  const grupos = new Map();
  regs.forEach((x) => { const k = x.assistidoId; if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(x); });
  const listas = [...grupos.values()]
    .sort((a, b) => nomeDoRegistro(a[0]).localeCompare(nomeDoRegistro(b[0]), 'pt-BR'))
    .map((lst) => lst.sort(ordemRegistro));

  if (r.modo === 'resumido') {
    // Um texto curto por atendimento. O rótulo aparece só na tela, nunca no texto copiado.
    r.itens = listas.flat().map((x) => ({ rotulo: `${nomeDoRegistro(x)} · ${formatShort(x.date)} · ${TURNOS[x.turno]}`, texto: textoResumido(x) }));
    r.texto = r.itens.map((i) => i.texto).join('\n\n');
  } else {
    r.itens = null;
    const [ini, fim] = intervaloRep();
    const periodo = ini === fim ? formatBR(ini) : `${formatBR(ini)} a ${formatBR(fim)}`;
    r.texto = `EVOLUÇÕES — CENTRO DIA\nPeríodo: ${periodo}\n\n${listas.map(blocoDetalhado).join('\n\n' + '─'.repeat(32) + '\n\n')}\n`;
  }
  render();
  setTimeout(() => $('#rep-out-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
}
function textoAtual() {
  const t = $('#rep-texto');
  if (t) return t.value;
  if (state.rep.itens && state.rep.itens.length > 1) return state.rep.itens.map((i) => i.texto.trim()).join('\n\n');
  return state.rep.texto;
}
async function copiarTexto(txt, btn, rotulo) {
  let ok = false;
  try { await navigator.clipboard.writeText(txt); ok = true; } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta);
    ta.select(); try { ok = document.execCommand('copy'); } catch (_) {} ta.remove();
  }
  if (ok && btn) {
    btn.classList.add('is-done');
    btn.innerHTML = `${ic('check', 16, 2.6)}Copiado!`;
    setTimeout(() => { if (btn.isConnected) { btn.classList.remove('is-done'); btn.innerHTML = `${ic('copy', 16)}${rotulo}`; } }, 2000);
  } else if (!ok) toast('Não foi possível copiar automaticamente.');
  return ok;
}
function nomeArquivo(ext) {
  const r = state.rep;
  const ini = r.de <= r.ate ? r.de : r.ate, fim = r.de <= r.ate ? r.ate : r.de;
  return `evolucoes_${ini}${ini !== fim ? '_a_' + fim : ''}${r.turno !== 'ambos' ? '_' + r.turno : ''}.${ext}`;
}

async function copiar() {
  const multi = state.rep.itens && state.rep.itens.length > 1;
  return copiarTexto(textoAtual(), $('#btn-copiar'), multi ? 'Copiar todos' : 'Copiar texto');
}
async function compartilhar() {
  const txt = textoAtual();
  if (navigator.share) {
    try { await navigator.share({ title: 'Evoluções — Centro Dia', text: txt }); }
    catch (e) { if (e.name !== 'AbortError') toast('Não foi possível compartilhar.'); }
  } else {
    await copiar();
    toast('Compartilhamento indisponível neste navegador — texto copiado.');
  }
}
function baixar(conteudo, nome, tipo) {
  const blob = new Blob([conteudo], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = nome;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
function exportarTXT() { baixar('﻿' + textoAtual(), nomeArquivo('txt'), 'text/plain;charset=utf-8'); toast('Arquivo TXT gerado'); }
function exportarPDF() {
  const txt = textoAtual();
  const linhas = txt.split('\n');
  const comCab = /^EVOLUÇÕES/.test(linhas[0] || '');
  const [titulo, sub] = comCab ? [linhas[0], linhas[1] || ''] : ['Evoluções — Centro Dia', ''];
  const corpo = (comCab ? linhas.slice(2) : linhas).join('\n').trim();
  // Formata uma linha: cabeçalho do formato resumido, data/turno ou "Rótulo:" em negrito
  const linhaHTML = (l) => {
    let m = l.match(/^(.+? - \d{2}\/\d{2}\/\d{4} \([^)]+\)):\s?(.*)$/);
    if (m) return `<strong>${esc(m[1])}:</strong> ${esc(m[2])}`;
    if (/^\d{2}\/\d{2}\/\d{4} \(/.test(l)) return `<span class="dt">${esc(l)}</span>`;
    m = l.match(/^([A-ZÀ-Úa-zà-ú][^:]{1,34}):\s(.*)$/);
    if (m) return `<strong>${esc(m[1])}:</strong> ${esc(m[2])}`;
    return esc(l);
  };
  const paras = corpo.split(/\n{2,}/).map((p) => {
    const t = p.trim();
    if (/^─+$/.test(t)) return '<hr>';
    const ls = t.split('\n');
    const nomeL = ls[0].split(' — ')[0];
    if (nomeL === nomeL.toUpperCase() && /[A-ZÀ-Ú]/.test(nomeL) && !/[:·]/.test(ls[0])) {
      return `<h2>${esc(ls[0])}</h2>${ls.length > 1 ? `<p class="cad">${ls.slice(1).map(linhaHTML).join('<br>')}</p>` : ''}`;
    }
    return `<p>${ls.map(linhaHTML).join('<br>')}</p>`;
  }).join('');
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(nomeArquivo('pdf').replace('.pdf', ''))}</title>
  <style>
    @page { size: A4; margin: 18mm 16mm; }
    body { font-family: -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: #0F172A; font-size: 11.5pt; line-height: 1.55; }
    header { border-bottom: 2px solid #0F766E; padding-bottom: 8px; margin-bottom: 16px; }
    h1 { font-size: 15pt; margin: 0; color: #0F766E; letter-spacing: .02em; }
    .sub { color: #475569; font-size: 10pt; margin-top: 3px; }
    p { margin: 0 0 10px; text-align: justify; page-break-inside: avoid; }
    hr { border: 0; border-top: 1px solid #E2E8F0; margin: 14px 0; }
    h2 { font-size: 12.5pt; margin: 6px 0 4px; color: #0F172A; letter-spacing: .02em; page-break-after: avoid; }
    p.cad { background: #F1F5F9; padding: 8px 10px; border-radius: 6px; font-size: 10.5pt; text-align: left; }
    .dt { font-weight: 700; color: #0F766E; }
    footer { margin-top: 36px; font-size: 9pt; color: #64748B; }
    .ass { margin-top: 48px; width: 260px; border-top: 1px solid #334155; padding-top: 4px; font-size: 9.5pt; color: #334155; }
  </style></head><body>
  <header><h1>${esc(titulo)}</h1><div class="sub">${esc(sub)}</div></header>
  ${paras}
  <div class="ass">Profissional responsável</div>
  <footer>Gerado em ${formatBR(todayISO())} às ${pad(agoraBrasilia().h)}:${pad(agoraBrasilia().m)} (horário de Brasília) · CentroDiaEvo</footer>
  </body></html>`;

  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
  document.body.appendChild(f);
  const doc = f.contentWindow.document;
  doc.open(); doc.write(html); doc.close();
  setTimeout(() => {
    try { f.contentWindow.focus(); f.contentWindow.print(); }
    catch (e) { baixar(html, nomeArquivo('html'), 'text/html;charset=utf-8'); }
    setTimeout(() => f.remove(), 60000);
  }, 250);
  toast('Escolha "Salvar como PDF" na janela de impressão');
}
function setPeriodo(p) {
  const hoje = todayISO();
  const r = state.rep;
  if (p === 'hoje') { r.de = r.ate = hoje; }
  else if (p === 'ontem') { let d = addDays(hoje, -1); r.de = r.ate = d; }
  else if (p === 'semana') { const w = weekday(hoje); r.de = addDays(hoje, -((w + 6) % 7)); r.ate = hoje; }
  else if (p === 'mes') { r.de = hoje.slice(0, 8) + '01'; r.ate = hoje; }
  r.sel = null; r.texto = '';
}

/* ============================ CONFIGURAÇÕES ============================ */
let installEvt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; if (state.tab === 'config') render(); });

function viewConfig() {
  const lista = (tipo, titulo, desc, ph) => {
    const itens = db.config[tipo];
    return `
      <h3 class="section-title">${titulo}</h3>
      <div class="card list">
        ${itens.length ? itens.map((x, i) => `
          <div class="row">
            <div class="row-main"><div class="row-title" style="white-space:normal">${esc(x)}</div></div>
            <button class="x" data-act="cfg-rem" data-tipo="${tipo}" data-i="${i}" aria-label="Remover ${esc(x)}">${ic('trash', 17)}</button>
          </div>`).join('') : `<div class="row"><span class="muted small">${desc}</span></div>`}
        <form class="add-row" data-form="cfg-add" data-tipo="${tipo}">
          <input class="input" name="v" placeholder="${ph}" autocomplete="off" maxlength="60" aria-label="${ph}" />
          <button class="btn btn-primary btn-sm" type="submit" aria-label="Adicionar" style="height:44px">${ic('plus', 18, 2.4)}</button>
        </form>
      </div>`;
  };
  const nEvo = Object.keys(db.evolucoes).length;
  return `
    <header class="page-head">
      <div><p class="eyebrow">Personalização</p><h1 class="h1">Configurações</h1>
      <p class="sub">Sincronização, atividades e dados</p></div>
      ${syncPillHTML()}
    </header>
    ${syncSectionHTML()}
    ${lista('atividades', 'Atividades do Centro Dia', 'Nenhuma atividade cadastrada.', 'Nova atividade')}
    ${lista('marcadores', 'Marcadores comportamentais', 'Nenhum marcador cadastrado.', 'Novo marcador')}

    <h3 class="section-title">Dados e backup</h3>
    <div class="card list">
      <div class="row"><div class="row-main"><div class="row-title">Dados neste aparelho</div>
        <div class="row-sub">${db.assistidos.length} assistidos · ${nEvo} evoluções · funciona offline</div></div></div>
      <button class="row" data-act="backup-exportar">${ic('download', 20)}<div class="row-main"><div class="row-title">Exportar backup</div><div class="row-sub">Arquivo .json com todos os dados</div></div><span class="chev">${ic('chevR', 18)}</span></button>
      <label class="row" style="cursor:pointer;position:relative">${ic('upload', 20)}<div class="row-main"><div class="row-title">Importar backup</div><div class="row-sub">Restaurar a partir de um arquivo .json</div></div><span class="chev">${ic('chevR', 18)}</span>
        <input type="file" accept="application/json,.json" id="backup-file" style="position:absolute;inset:0;opacity:0;cursor:pointer" /></label>
      ${installEvt ? `<button class="row" data-act="instalar">${ic('phone', 20)}<div class="row-main"><div class="row-title">Instalar aplicativo</div><div class="row-sub">Adicionar à tela inicial</div></div><span class="chev">${ic('chevR', 18)}</span></button>` : ''}
      <button class="row" data-act="restaurar-padrao">${ic('settings', 20)}<div class="row-main"><div class="row-title">Restaurar listas padrão</div><div class="row-sub">Atividades e marcadores iniciais</div></div></button>
      <button class="row" data-act="apagar-tudo" style="color:var(--bad)">${ic('trash', 20)}<div class="row-main"><div class="row-title">Apagar dados deste aparelho</div><div class="row-sub">${Sync.ativo() ? 'Desconecta da equipe e limpa este aparelho (a nuvem é mantida)' : 'Remove assistidos e evoluções deste aparelho'}</div></div></button>
    </div>
    <p class="hint" style="text-align:center;margin-top:20px">CentroDiaEvo v${APP_VERSION} · ${Sync.ativo() ? 'Dados criptografados e sincronizados entre os aparelhos da equipe.' : 'Sem sincronização, os dados ficam apenas neste aparelho.'} Faça backups regularmente.</p>`;
}
function cfgAdd(tipo, valor) {
  const v = valor.trim().replace(/\s+/g, ' ');
  if (!v) return false;
  if (db.config[tipo].some((x) => normaliza(x) === normaliza(v))) { toast('Este item já existe.'); return false; }
  db.config[tipo].push(v);
  tocaConfig(); save(); render();
  setTimeout(() => $(`form[data-tipo="${tipo}"] input`)?.focus(), 0);
  toast(`"${v}" adicionado`);
  return true;
}
function cfgRem(tipo, i) {
  const v = db.config[tipo][i];
  if (!confirm(`Remover "${v}"?\n\nRegistros anteriores que já usam este item não serão alterados.`)) return;
  db.config[tipo].splice(i, 1);
  tocaConfig(); save(); render();
}
function exportarBackup() {
  const nome = `centrodiaevo_backup_${todayISO()}.json`;
  baixar(JSON.stringify({ ...db, exportadoEm: new Date().toISOString(), app: 'CentroDiaEvo' }, null, 2), nome, 'application/json');
  toast('Backup exportado');
}
async function importarBackup(file) {
  if (!file) return;
  try {
    const d = JSON.parse(await file.text());
    if (!d || !Array.isArray(d.assistidos) || typeof d.evolucoes !== 'object') throw new Error('formato');
    const msg = 'Os registros do arquivo serão ADICIONADOS aos dados deste aparelho. Nada do que já existe será apagado' +
      (Sync.ativo() ? ', e o resultado será enviado à nuvem da equipe.' : '.');
    if (!confirm(`Importar arquivo com ${d.assistidos.length} assistidos e ${Object.keys(d.evolucoes).length} evoluções?\n\n${msg}`)) return;
    // Sempre combina (nunca substitui): o mais recente de cada registro prevalece
    db = mesclaDB(db, normalizaDB(d));
    save(); state.rep.sel = null; render();
    toast('Backup restaurado');
  } catch (e) { toast('Arquivo de backup inválido.'); }
}

/* ============================== Sheet ============================== */
let lastFocus = null;
function openSheet(inner) {
  const jaAberto = !!$('#sheet-root').innerHTML;
  if (!jaAberto) lastFocus = document.activeElement;
  $('#sheet-root').innerHTML = `<div class="sheet-backdrop" data-act="backdrop"><div class="sheet" role="dialog" aria-modal="true">${inner}</div></div>`;
  document.body.style.overflow = 'hidden';
  if (!jaAberto) history.pushState({ sheet: true }, '');
}
function closeSheet(fromPop) {
  if (!$('#sheet-root').innerHTML) return;
  $('#sheet-root').innerHTML = '';
  document.body.style.overflow = '';
  draft = null; form = null; perfil = null;
  if (!fromPop && history.state && history.state.sheet) history.back();
  lastFocus?.focus?.({ preventScroll: true });
}
// Botão "voltar" do Android fecha o modal
window.addEventListener('popstate', () => closeSheet(true));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

/* ========================== Eventos (delegação) ========================== */
document.addEventListener('click', (e) => {
  const tab = e.target.closest('.tab');
  if (tab) { go(tab.dataset.tab); return; }

  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;

  switch (act) {
    /* Navegação */
    case 'ir': go(el.dataset.tab); break;
    case 'fechar': closeSheet(); break;
    case 'backdrop': if (e.target === el) closeSheet(); break;

    /* Home */
    case 'turno': state.turno = el.dataset.t; setManual(); render(); break;
    case 'dia': state.date = addDays(state.date, Number(el.dataset.d)); setManual(); render(); break;
    case 'agora': state.date = todayISO(); state.turno = turnoAgora(); state.manual = false; render(); break;
    case 'evoluir': abrirEvolucao(el.dataset.id); break;

    /* Evolução individual */
    case 'evo-status':
      draft.status = el.dataset.s;
      renderEvoBody();
      if (draft.status === 'justificada') setTimeout(() => $('#evo-just')?.focus(), 60);
      break;
    case 'evo-marc': {
      const v = el.dataset.v;
      const i = draft.marcadores.indexOf(v);
      if (i >= 0) draft.marcadores.splice(i, 1); else draft.marcadores.push(v);
      el.setAttribute('aria-pressed', i < 0);
      break;
    }
    case 'evo-ativ': {
      const v = el.dataset.v, l = el.dataset.l;
      if (l) draft.atividades[v] = l; else delete draft.atividades[v];
      $$('button', el.parentElement).forEach((b) => b.setAttribute('aria-pressed', b.dataset.l === l));
      break;
    }
    case 'evo-salvar': salvarEvolucao(); break;
    case 'evo-limpar':
      if (confirm('Apagar este registro de evolução? O card voltará a ficar pendente.')) {
        const chave = evoKey(state.date, state.turno, draft.assistidoId);
        delete db.evolucoes[chave];
        marcaRemovido('e:' + chave);
        save(); closeSheet(); render(); toast('Registro apagado');
      }
      break;

    /* Assistidos */
    case 'novo-assistido': abrirFormAssistido(null); break;
    case 'editar-assistido': abrirFormAssistido(el.dataset.id); break;
    case 'perfil-assistido': abrirPerfil(el.dataset.id); break;
    case 'perfil-filtro': perfil.filtro = el.dataset.v; renderPerfil(); break;
    case 'perfil-doc': {
      const r = db.evolucoes[el.dataset.k];
      if (!r) break;
      perfil.chave = el.dataset.k; perfil.texto = textoPerfil(r); renderPerfil();
      $('#perfil-body').scrollTop = 0;
      break;
    }
    case 'perfil-voltar': perfil.chave = null; renderPerfil(); break;
    case 'perfil-modo': {
      perfil.modo = el.dataset.v;
      const r = db.evolucoes[perfil.chave];
      if (r) perfil.texto = textoPerfil(r);
      renderPerfil();
      break;
    }
    case 'perfil-copiar': copiarTexto(($('#perfil-texto')?.value || perfil.texto).trim(), el, 'Copiar'); break;
    case 'perfil-share': {
      const txt = ($('#perfil-texto')?.value || perfil.texto).trim();
      if (navigator.share) navigator.share({ title: 'Evolução — Centro Dia', text: txt }).catch((e) => { if (e.name !== 'AbortError') toast('Não foi possível compartilhar.'); });
      else copiarTexto(txt, $('#perfil-copiar'), 'Copiar').then((ok) => ok && toast('Compartilhamento indisponível — texto copiado.'));
      break;
    }
    case 'f-dia': {
      const v = Number(el.dataset.v);
      form.dias = form.dias.includes(v) ? form.dias.filter((x) => x !== v) : [...form.dias, v];
      el.setAttribute('aria-pressed', form.dias.includes(v));
      break;
    }
    case 'f-dia-todos':
      form.dias = form.dias.length === 5 ? [] : [1, 2, 3, 4, 5];
      $$('#f-dias [data-act="f-dia"]').forEach((b) => b.setAttribute('aria-pressed', form.dias.includes(Number(b.dataset.v))));
      break;
    case 'f-turno':
      form.turno = el.dataset.v;
      $$('#f-turno button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === form.turno));
      break;
    case 'remover-foto': form.foto = ''; refreshForm(); break;
    case 'cid-add': {
      const c = el.dataset.c, d = el.dataset.d, f = el.dataset.f;
      if (!form.cids.some((x) => x.c === c)) form.cids.push({ c, d, f });
      $('#f-cids').innerHTML = cidChipsHTML();
      const inp = $('#f-cid'); inp.value = ''; $('#f-cid-res').hidden = true; inp.focus();
      break;
    }
    case 'med-add': adicionarMedicacao(); break;
    case 'med-rem':
      form.medicacoes.splice(Number(el.dataset.i), 1);
      $('#f-meds').innerHTML = medChipsHTML();
      break;
    case 'evo-med': {
      const v = el.dataset.v;
      const i = draft.medicacoes.indexOf(v);
      if (i >= 0) draft.medicacoes.splice(i, 1); else draft.medicacoes.push(v);
      el.setAttribute('aria-pressed', i < 0);
      break;
    }
    case 'cid-rem':
      form.cids = form.cids.filter((x) => x.c !== el.dataset.c);
      $('#f-cids').innerHTML = cidChipsHTML();
      break;

    /* Sincronização */
    case 'sync-agora': Sync.sincronizar({ manual: true }); break;
    case 'sync-sair':
      if (confirm('Desconectar este aparelho da equipe?\n\nOs dados continuam salvos neste aparelho e na nuvem, mas este aparelho deixa de receber e enviar atualizações.')) {
        Sync.desconectar(); render(); toast('Aparelho desconectado');
      }
      break;
    case 'sync-mostrar': {
      const i = $('#sync-code'); if (i) i.type = i.type === 'password' ? 'text' : 'password';
      break;
    }
    case 'ir-sync': go('config'); setTimeout(() => $('#sync-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); break;
    case 'salvar-assistido': salvarAssistido(); break;
    case 'excluir-assistido': excluirAssistido(); break;

    /* Evoluções */
    case 'rep-turno': state.rep.turno = el.dataset.v; state.rep.sel = null; state.rep.texto = ''; render(); break;
    case 'rep-freq': state.rep.freq = el.dataset.v; state.rep.sel = null; state.rep.texto = ''; render(); break;
    case 'rep-modo': state.rep.modo = el.dataset.v; state.rep.texto = ''; render(); break;
    case 'rep-periodo': setPeriodo(el.dataset.p); render(); break;
    case 'rep-sel': {
      const id = el.dataset.id;
      state.rep.sel.has(id) ? state.rep.sel.delete(id) : state.rep.sel.add(id);
      render();
      break;
    }
    case 'rep-todos': {
      const ps = pessoasDoFiltro();
      const todos = ps.every((p) => state.rep.sel.has(p.id));
      state.rep.sel = new Set(todos ? [] : ps.map((p) => p.id));
      render();
      break;
    }
    case 'rep-gerar': gerarRelatorio(); break;
    case 'rep-copiar': copiar(); break;
    case 'rep-copiar-item': { const it = state.rep.itens[Number(el.dataset.i)]; if (it) copiarTexto(it.texto.trim(), el, 'Copiar'); break; }
    case 'rep-share': compartilhar(); break;
    case 'rep-txt': exportarTXT(); break;
    case 'rep-pdf': exportarPDF(); break;

    /* Configurações */
    case 'cfg-rem': cfgRem(el.dataset.tipo, Number(el.dataset.i)); break;
    case 'backup-exportar': exportarBackup(); break;
    case 'instalar':
      if (installEvt) { installEvt.prompt(); installEvt.userChoice.finally(() => { installEvt = null; render(); }); }
      break;
    case 'restaurar-padrao':
      if (confirm('Restaurar atividades e marcadores para a lista padrão? Itens personalizados serão removidos.')) {
        db.config = { atividades: [...DEFAULT_ATIVIDADES], marcadores: [...DEFAULT_MARCADORES], updatedAt: agoraISO() };
        save(); render(); toast('Listas restauradas');
      }
      break;
    case 'apagar-tudo':
      if (confirm(Sync.ativo()
            ? 'Apagar os dados DESTE aparelho e desconectá-lo da equipe?\n\nOs dados da equipe na nuvem NÃO são apagados e voltam ao reconectar.'
            : 'Apagar TODOS os assistidos, evoluções e configurações deste aparelho?') &&
          confirm('Esta ação não pode ser desfeita neste aparelho. Recomendamos exportar um backup antes. Confirmar?')) {
        Sync.desconectar();
        db = defaults(); persist(); state.rep = { de: todayISO(), ate: todayISO(), turno: 'ambos', freq: 'todos', modo: 'completo', sel: null, texto: '' };
        render(); toast('Dados apagados');
      }
      break;
  }
});

document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.dataset.bind && draft) {
    draft[t.dataset.bind] = t.value;
    t.classList.remove('invalid');
    atualizaBotaoSalvar();
  } else if (t.dataset.fbind && form) {
    form[t.dataset.fbind] = t.value;
    t.classList.remove('invalid');
    if (t.dataset.fbind === 'nome' && !form.foto) $('#f-avatar').innerHTML = avatarHTML({ nome: form.nome }, 'lg');
    if (t.dataset.fbind === 'nascimento') { const id = idade(form.nascimento); $('#f-idade').textContent = id !== null ? `${id} anos` : 'Opcional'; }
  } else if (t.id === 'busca') {
    state.busca = t.value;
    $('#lista-assistidos').innerHTML = listaAssistidosHTML(filtraAssistidos(t.value));
  } else if (t.id === 'f-cid') {
    cidBuscar(t.value);
  } else if (t.id === 'rep-texto') {
    state.rep.texto = t.value;
  } else if (t.dataset.item !== undefined && state.rep.itens) {
    state.rep.itens[Number(t.dataset.item)].texto = t.value;
  } else if (t.id === 'perfil-texto' && perfil) {
    perfil.texto = t.value;
  }
});

document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.id === 'home-date' && t.value) { state.date = t.value; setManual(); render(); }
  else if (t.id === 'rep-de' && t.value) { state.rep.de = t.value; state.rep.sel = null; state.rep.texto = ''; render(); }
  else if (t.id === 'rep-ate' && t.value) { state.rep.ate = t.value; state.rep.sel = null; state.rep.texto = ''; render(); }
  else if (t.id === 'f-foto') processarFoto(t.files[0]);
  else if (t.id === 'backup-file') { importarBackup(t.files[0]); t.value = ''; }
});

document.addEventListener('submit', (e) => {
  const f = e.target.closest('[data-form]');
  if (!f) return;
  e.preventDefault();
  if (f.dataset.form === 'cfg-add') cfgAdd(f.dataset.tipo, f.elements.v.value);
  else if (f.dataset.form === 'sync') Sync.conectarDoFormulario();
});

// Enter no campo de CID adiciona o primeiro resultado
document.addEventListener('keydown', (e) => {
  if ((e.target.id === 'f-med-nome' || e.target.id === 'f-med-pos') && e.key === 'Enter') {
    e.preventDefault();
    adicionarMedicacao();
  }
  if (e.target.id === 'f-cid' && e.key === 'Enter') {
    e.preventDefault();
    $('#f-cid-res [data-act="cid-add"]')?.click();
  }
});

// Abre o calendário nativo ao tocar no seletor de data (quando suportado)
document.addEventListener('click', (e) => {
  if (['home-date', 'rep-de', 'rep-ate'].includes(e.target.id) && e.target.showPicker) { try { e.target.showPicker(); } catch (_) {} }
});

/* ============================ CID-10 ============================ */
/** Tabela CID-10 oficial (DATASUS), carregada sob demanda e guardada offline pelo Service Worker. */
const Cid = {
  itens: null, idx: null, promessa: null, fonte: '',
  carregar() {
    if (this.promessa) return this.promessa;
    this.promessa = fetch('data/cid10.json')
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then((d) => {
        this.fonte = d.fonte;
        this.itens = d.itens;
        this.idx = d.itens.map(([c, desc]) => normaliza(c.replace('.', '') + ' ' + c + ' ' + desc));
        return this.itens;
      })
      .catch((e) => { this.promessa = null; throw e; });
    return this.promessa;
  },
  buscar(q, max = 30) {
    const n = normaliza(q.trim());
    if (!n || !this.itens) return [];
    const codigo = n.replace(/[\s.,]/g, '').toUpperCase();
    const ehCodigo = /^[A-Z]\d{0,3}$/.test(codigo);
    const termos = n.split(/\s+/).filter(Boolean);
    const out = [];
    if (ehCodigo) {
      for (const it of this.itens) {
        if (it[0].replace('.', '').startsWith(codigo)) { out.push(it); if (out.length >= max) break; }
      }
      if (out.length) return out;
    }
    const inicio = [], meio = [];
    for (let i = 0; i < this.itens.length; i++) {
      const s = this.idx[i];
      if (termos.every((t) => s.includes(t))) {
        const desc = normaliza(this.itens[i][1]);
        (desc.startsWith(termos[0]) ? inicio : meio).push(this.itens[i]);
        if (inicio.length >= max) break;
      }
    }
    return inicio.concat(meio).slice(0, max);
  },
};

function medChipsHTML() {
  if (!form || !form.medicacoes.length) return '';
  return `<div class="cid-chips">${form.medicacoes.map((m, i) => `
    <span class="cid-chip med-chip">${ic('pill', 16)}<span><b>${esc(m.nome)}</b>${m.posologia ? ` · ${esc(m.posologia)}` : ''}</span>
      <button type="button" data-act="med-rem" data-i="${i}" aria-label="Remover ${esc(m.nome)}">${ic('x', 14, 2.6)}</button></span>`).join('')}</div>`;
}
function adicionarMedicacao() {
  const n = $('#f-med-nome'), p = $('#f-med-pos');
  const nome = n.value.trim().replace(/\s+/g, ' ');
  if (!nome) { n.classList.add('invalid'); n.focus(); return; }
  if (form.medicacoes.some((m) => normaliza(m.nome) === normaliza(nome))) { toast('Medicação já adicionada.'); return; }
  form.medicacoes.push({ nome, posologia: p.value.trim().replace(/\s+/g, ' ') });
  n.value = ''; p.value = ''; n.classList.remove('invalid');
  $('#f-meds').innerHTML = medChipsHTML();
  n.focus();
}

function cidChipsHTML() {
  if (!form || !form.cids.length) return '';
  return `<div class="cid-chips">${form.cids.map((x) => `
    <span class="cid-chip"><b>${esc(x.c)}</b><span>${esc(x.d)}</span>${x.f && x.f !== 'CID-10' ? `<i>${esc(x.f)}</i>` : ''}
      <button type="button" data-act="cid-rem" data-c="${esc(x.c)}" aria-label="Remover ${esc(x.c)}">${ic('x', 14, 2.6)}</button></span>`).join('')}</div>`;
}

let cidTimer;
function cidBuscar(q) {
  clearTimeout(cidTimer);
  const box = $('#f-cid-res');
  if (!box) return;
  if (!q.trim()) { box.hidden = true; box.innerHTML = ''; return; }
  cidTimer = setTimeout(async () => {
    try { await Cid.carregar(); }
    catch (e) {
      box.hidden = false;
      box.innerHTML = `<div class="cid-empty">Não foi possível carregar a tabela CID-10. Conecte-se à internet uma vez para baixá-la.</div>${livreHTML(q)}`;
      return;
    }
    if ($('#f-cid')?.value !== q) return;
    const res = Cid.buscar(q).filter((it) => !form.cids.some((x) => x.c === it[0]));
    box.hidden = false;
    box.innerHTML = (res.length
      ? res.map(([c, d]) => `<button type="button" class="cid-opt" role="option" data-act="cid-add" data-c="${esc(c)}" data-d="${esc(d)}" data-f="CID-10"><b>${esc(c)}</b><span>${esc(d)}</span></button>`).join('')
      : `<div class="cid-empty">Nenhum código CID-10 encontrado.</div>`) + livreHTML(q);
  }, 120);
}
/** Permite registrar códigos fora da CID-10 (ex.: DSM-5-TR, CID-11) como texto livre. */
function livreHTML(q) {
  const t = q.trim().replace(/\s+/g, ' ').slice(0, 120);
  if (t.length < 2) return '';
  const m = t.match(/^([A-Za-z0-9][A-Za-z0-9.]{1,9})\s*[-–:]?\s+(.+)$/);
  const c = m ? m[1].toUpperCase() : t.slice(0, 12);
  const d = m ? m[2] : t;
  return `<button type="button" class="cid-opt cid-livre" data-act="cid-add" data-c="${esc(c)}" data-d="${esc(d)}" data-f="Livre">${ic('tag', 16)}<span>Adicionar como texto livre: <b>${esc(t)}</b><small>Use para DSM-5-TR, CID-11 ou outro sistema — ex.: "6A02.0 Autismo sem DI"</small></span></button>`;
}

/* ========================= Sincronização ========================= */
/**
 * Sincroniza os dados entre aparelhos usando um CÓDIGO DA EQUIPE.
 * - Do código derivamos (PBKDF2-SHA256, 310 mil iterações) uma chave AES-GCM de 256 bits
 *   e um identificador da equipe. O código nunca sai do aparelho.
 * - Os dados são criptografados no navegador antes do envio (criptografia ponta a ponta):
 *   o servidor e o armazenamento só veem texto cifrado.
 * - Conflitos: cada registro guarda a data da última alteração; vale o mais recente.
 *   O servidor só aceita a gravação se ninguém tiver gravado antes (controle por ETag).
 */
function mesclaDB(local, remoto) {
  const removidos = { ...remoto.removidos };
  for (const [k, v] of Object.entries(local.removidos || {})) if (!removidos[k] || v > removidos[k]) removidos[k] = v;
  const vence = (a, b) => ((a.updatedAt || '') > (b.updatedAt || '') ? a : b); // empate → b (remoto)

  const ass = new Map();
  for (const a of remoto.assistidos) ass.set(a.id, a);
  for (const a of local.assistidos) ass.set(a.id, ass.has(a.id) ? vence(a, ass.get(a.id)) : a);
  const assistidos = [...ass.values()].filter((a) => !(removidos['a:' + a.id] && removidos['a:' + a.id] >= (a.updatedAt || '')));

  const evolucoes = { ...remoto.evolucoes };
  for (const [k, e] of Object.entries(local.evolucoes)) evolucoes[k] = evolucoes[k] ? vence(e, evolucoes[k]) : e;
  for (const k of Object.keys(evolucoes)) {
    const r = removidos['e:' + k];
    if (r && r >= (evolucoes[k].updatedAt || '')) delete evolucoes[k];
  }
  // Limpa marcas de exclusão com mais de 180 dias
  const limite = new Date(Date.now() - 180 * 864e5).toISOString();
  for (const k of Object.keys(removidos)) if (removidos[k] < limite) delete removidos[k];

  const config = (local.config.updatedAt || '') > (remoto.config.updatedAt || '') ? local.config : remoto.config;
  return { ...defaults(), assistidos, evolucoes, config, removidos };
}
function assinaturaDB(d) {
  const ev = {};
  Object.keys(d.evolucoes).sort().forEach((k) => (ev[k] = d.evolucoes[k]));
  const rm = {};
  Object.keys(d.removidos).sort().forEach((k) => (rm[k] = d.removidos[k]));
  return JSON.stringify([d.assistidos.slice().sort((a, b) => (a.id < b.id ? -1 : 1)), ev, d.config, rm]);
}

const b64 = {
  de: (buf) => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); },
  para: (str) => Uint8Array.from(atob(str), (c) => c.charCodeAt(0)),
};
async function comprime(bytes, modo) {
  const S = modo === 'c' ? window.CompressionStream : window.DecompressionStream;
  const stream = new Blob([bytes]).stream().pipeThrough(new S('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

const Sync = {
  cfg: null,       // { equipe, chave (base64), nome?, ultimo?, etag? }
  key: null,       // CryptoKey AES-GCM
  status: 'off',   // off | ok | sincronizando | offline | erro | pendente
  erro: '',
  timer: null,
  emCurso: null,
  repetir: false,

  ativo() { return !!(this.cfg && this.cfg.equipe); },
  carregarCfg() {
    try { this.cfg = JSON.parse(localStorage.getItem(SYNC_KEY) || 'null'); } catch (e) { this.cfg = null; }
    this.status = this.ativo() ? (this.cfg.pendente ? 'pendente' : 'ok') : 'off';
  },
  salvarCfg() { try { localStorage.setItem(SYNC_KEY, JSON.stringify(this.cfg)); } catch (e) {} },

  async derivar(codigo) {
    const enc = new TextEncoder();
    const base = await crypto.subtle.importKey('raw', enc.encode(codigo.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
    const bits = new Uint8Array(await crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('centrodiaevo/equipe/v1'), iterations: 310000 }, base, 512));
    const equipe = [...bits.slice(32)].map((b) => b.toString(16).padStart(2, '0')).join('');
    return { equipe, chave: b64.de(bits.slice(0, 32)) };
  },
  async obterChave() {
    if (!this.key) this.key = await crypto.subtle.importKey('raw', b64.para(this.cfg.chave), 'AES-GCM', false, ['encrypt', 'decrypt']);
    return this.key;
  },
  async cifrar(obj) {
    let bytes = new TextEncoder().encode(JSON.stringify(obj));
    const z = !!window.CompressionStream;
    if (z) bytes = await comprime(bytes, 'c');
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await this.obterChave(), bytes);
    return { v: 1, iv: b64.de(iv), ct: b64.de(ct), z };
  },
  async decifrar(p) {
    let bytes = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64.para(p.iv) }, await this.obterChave(), b64.para(p.ct)));
    if (p.z) bytes = await comprime(bytes, 'd');
    return JSON.parse(new TextDecoder().decode(bytes));
  },
  async api(method, body) {
    const r = await fetch('api/sync', {
      method,
      headers: { 'X-Team': this.cfg.equipe, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    });
    const data = await r.json().catch(() => ({}));
    return { status: r.status, data };
  },

  setStatus(s, erro = '') {
    this.status = s; this.erro = erro;
    $$('[data-sync-pill]').forEach((el) => (el.outerHTML = syncPillHTML()));
    const st = $('#sync-status'); if (st) st.innerHTML = syncStatusLinha();
  },

  /** Agenda envio após uma alteração local (agrupa alterações próximas). */
  agendar() {
    if (!this.ativo()) return;
    this.cfg.pendente = true; this.salvarCfg();
    if (this.status !== 'sincronizando') this.setStatus(navigator.onLine === false ? 'offline' : 'pendente');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.sincronizar(), 1200);
  },

  async sincronizar({ manual = false } = {}) {
    if (!this.ativo()) return;
    if (this.emCurso) { this.repetir = true; return this.emCurso; }
    if (navigator.onLine === false) { this.setStatus('offline'); if (manual) toast('Sem conexão. Os dados serão enviados quando a internet voltar.'); return; }
    this.emCurso = (async () => {
      this.setStatus('sincronizando');
      try {
        for (let tentativa = 0; tentativa < 4; tentativa++) {
          const g = await this.api('GET');
          let remoto = null, etag = null;
          if (g.status === 200) {
            etag = g.data.etag;
            try { remoto = normalizaDB(await this.decifrar(g.data.payload)); }
            catch (e) { throw new Error('codigo'); }
          } else if (g.status !== 404) throw new Error('servidor');

          const antes = assinaturaDB(db);
          const mesclado = remoto ? mesclaDB(db, remoto) : db;
          const mudouLocal = assinaturaDB(mesclado) !== antes;
          const precisaEnviar = !remoto || assinaturaDB(mesclado) !== assinaturaDB(remoto);

          if (precisaEnviar) {
            const payload = await this.cifrar(mesclado);
            const p = await this.api('PUT', { payload, etag });
            if (p.status === 409) continue; // outro aparelho gravou antes: busca de novo e mescla
            if (p.status === 413) throw new Error('grande');
            if (p.status !== 200) throw new Error('servidor');
            this.cfg.etag = p.data.etag;
          } else {
            this.cfg.etag = etag;
          }
          if (mudouLocal) { db = mesclado; persist(); aplicarDadosRemotos(); }
          this.cfg.pendente = false;
          this.cfg.ultimo = agoraISO();
          this.salvarCfg();
          this.setStatus('ok');
          if (manual) toast('Dados sincronizados');
          return;
        }
        throw new Error('conflito');
      } catch (e) {
        const msg = {
          codigo: 'Não foi possível abrir os dados da equipe. Verifique o código da equipe.',
          grande: 'Os dados ficaram grandes demais para sincronizar (muitas fotos?).',
          conflito: 'Muitas alterações simultâneas. Tentaremos novamente em instantes.',
        }[e.message] || (navigator.onLine === false ? 'Sem conexão com a internet.' : 'Falha ao comunicar com o servidor.');
        this.setStatus(navigator.onLine === false ? 'offline' : 'erro', msg);
        if (manual) toast(msg);
      } finally {
        this.emCurso = null;
        if (this.repetir) { this.repetir = false; setTimeout(() => this.sincronizar(), 300); }
      }
    })();
    return this.emCurso;
  },

  async conectarDoFormulario() {
    const inp = $('#sync-code');
    const codigo = (inp?.value || '').trim();
    if (codigo.length < 10) { inp?.classList.add('invalid'); inp?.focus(); toast('Use um código com pelo menos 10 caracteres.'); return; }
    if (!window.crypto || !crypto.subtle) { toast('Este navegador não suporta criptografia (abra pelo endereço https).'); return; }
    const btn = $('#sync-btn');
    if (btn) { btn.disabled = true; btn.textContent = 'Conectando…'; }
    try {
      const { equipe, chave } = await this.derivar(codigo);
      this.cfg = { equipe, chave, pendente: true };
      this.key = null;
      // Verifica o código antes de mesclar: se já existe equipe com dados, eles precisam abrir com esta chave
      const g = await this.api('GET');
      if (g.status === 200) {
        try { await this.decifrar(g.data.payload); }
        catch (e) { this.cfg = null; this.key = null; throw new Error('Código incorreto para os dados encontrados.'); }
      } else if (g.status !== 404) {
        this.cfg = null; this.key = null; throw new Error('Servidor indisponível. Tente novamente.');
      }
      const nova = g.status === 404;
      this.salvarCfg();
      await this.sincronizar();
      if (this.status === 'ok') toast(nova ? 'Equipe criada! Use o mesmo código nos outros aparelhos.' : 'Conectado! Dados da equipe sincronizados.');
      render();
    } catch (e) {
      toast(e.message || 'Não foi possível conectar.');
      if (btn) { btn.disabled = false; btn.textContent = 'Conectar'; }
    }
  },

  desconectar() {
    clearTimeout(this.timer);
    this.cfg = null; this.key = null;
    try { localStorage.removeItem(SYNC_KEY); } catch (e) {}
    this.setStatus('off');
  },
};

/** Atualiza a tela depois de receber dados de outro aparelho, sem atrapalhar quem está digitando. */
function aplicarDadosRemotos() {
  const foco = document.activeElement;
  const digitando = foco && $('#view').contains(foco) && /^(INPUT|TEXTAREA)$/.test(foco.tagName);
  if (digitando) { foco.addEventListener('blur', () => render(), { once: true }); return; }
  render();
  if (perfil && !perfil.chave) renderPerfil();
}

function tempoRelativo(iso) {
  if (!iso) return 'nunca';
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'agora mesmo';
  if (s < 3600) return `há ${Math.round(s / 60)} min`;
  if (s < 86400) return `há ${Math.round(s / 3600)} h`;
  const d = new Date(iso);
  return `em ${pad(d.getDate())}/${pad(d.getMonth() + 1)} às ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
const SYNC_TXT = {
  off: ['Somente neste aparelho', 'cloudOff'],
  ok: ['Sincronizado', 'cloud'],
  sincronizando: ['Sincronizando…', 'refresh'],
  pendente: ['Alterações a enviar', 'refresh'],
  offline: ['Offline · envio pendente', 'cloudOff'],
  erro: ['Erro ao sincronizar', 'alert'],
};
function syncPillHTML() {
  const [txt, icon] = SYNC_TXT[Sync.status] || SYNC_TXT.off;
  return `<button class="sync-pill sp-${Sync.status}" data-sync-pill data-act="ir-sync" title="${esc(Sync.erro || txt)}" aria-label="Sincronização: ${esc(txt)}">${ic(icon, 15, 2.2)}<span>${Sync.status === 'ok' ? 'Sincronizado' : Sync.status === 'off' ? 'Local' : txt.split(' ·')[0]}</span></button>`;
}
function syncStatusLinha() {
  const [txt, icon] = SYNC_TXT[Sync.status] || SYNC_TXT.off;
  return `<span class="sp-${Sync.status} sync-line">${ic(icon, 16, 2.2)}<b>${esc(txt)}</b></span>
    <span class="muted small">${Sync.erro ? esc(Sync.erro) : `Última sincronização: ${tempoRelativo(Sync.cfg && Sync.cfg.ultimo)}`}</span>`;
}
function syncSectionHTML() {
  if (Sync.ativo()) {
    return `
      <h3 class="section-title">Sincronização entre aparelhos</h3>
      <div class="card card-pad" id="sync-card">
        <div class="sync-head">${ic('lock', 20)}<div><b>Conectado à equipe</b><p class="muted small">Dados criptografados de ponta a ponta. Qualquer aparelho com o mesmo código vê as mesmas informações.</p></div></div>
        <div class="sync-status" id="sync-status">${syncStatusLinha()}</div>
        <div class="actions">
          <button class="btn btn-soft" data-act="sync-agora">${ic('refresh', 18)}Sincronizar agora</button>
          <button class="btn btn-ghost" data-act="sync-sair">${ic('cloudOff', 18)}Desconectar</button>
        </div>
      </div>`;
  }
  return `
    <h3 class="section-title">Sincronização entre aparelhos</h3>
    <form class="card card-pad" id="sync-card" data-form="sync" autocomplete="off">
      <div class="sync-head">${ic('cloud', 20)}<div><b>Use o app em vários aparelhos</b>
        <p class="muted small">Crie um <b>código da equipe</b> e digite o mesmo código em cada celular, tablet ou computador. Os dados são criptografados no aparelho antes de ir para a nuvem — sem o código, ninguém consegue lê-los.</p></div></div>
      <label class="label" for="sync-code" style="margin-top:14px">Código da equipe</label>
      <div class="code-row">
        <input class="input" id="sync-code" type="password" minlength="10" placeholder="Ex.: centrodia-esperanca-2026" autocapitalize="off" spellcheck="false" />
        <button type="button" class="icon-btn" data-act="sync-mostrar" aria-label="Mostrar ou ocultar código">${ic('eye', 18)}</button>
      </div>
      <p class="hint">Mínimo de 10 caracteres. Guarde-o com segurança: ele <b>não pode ser recuperado</b>. Os dados deste aparelho serão combinados com os da equipe.</p>
      <button class="btn btn-primary btn-block" type="submit" id="sync-btn" style="margin-top:12px">${ic('lock', 18)}Conectar</button>
    </form>`;
}

// Gatilhos de sincronização: ao abrir, ao voltar para o app, ao reconectar e a cada minuto
window.addEventListener('online', () => Sync.sincronizar());
window.addEventListener('offline', () => Sync.ativo() && Sync.setStatus('offline'));
document.addEventListener('visibilitychange', () => { if (!document.hidden) Sync.sincronizar(); });
setInterval(() => { if (!document.hidden) Sync.sincronizar(); }, 60000);

/* ===================== Detecção automática de turno ===================== */
function tickTurno() {
  const d = todayISO(), t = turnoAgora();
  // Uma escolha manual vale só dentro do turno em que foi feita: ao virar o turno
  // oficial (12h) ou o dia, a Home volta a acompanhar o horário de Brasília.
  if (state.manual) {
    if (state.manualRef === d + '|' + t) return;
    state.manual = false;
  }
  if (d !== state.date || t !== state.turno) {
    state.date = d; state.turno = t;
    if (state.tab === 'home' && !$('#sheet-root').innerHTML) render();
  }
}
setInterval(tickTurno, 20000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tickTurno(); });

// Sincroniza alterações feitas em outra aba
window.addEventListener('storage', (e) => {
  if (e.key === STORE_KEY) { db = load(); if (!$('#sheet-root').innerHTML) render(); }
  if (e.key === SYNC_KEY) { Sync.carregarCfg(); Sync.key = null; render(); }
});

/* ============================== Init ============================== */
Sync.carregarCfg();
render();
Sync.sincronizar();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch((e) => console.warn('SW', e)));
}
