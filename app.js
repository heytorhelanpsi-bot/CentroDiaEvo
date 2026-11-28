/* =====================================================================
   CentroDiaEvo — Registro e exportação de evoluções diárias
   Vanilla JS, offline-first (localStorage + Service Worker)
   ===================================================================== */
'use strict';

/* ---------------------------- Constantes ---------------------------- */
const STORE_KEY = 'centrodiaevo:v1';
const APP_VERSION = '1.0.0';

const DIAS = [
  { v: 1, s: 'Seg', l: 'Segunda' },
  { v: 2, s: 'Ter', l: 'Terça' },
  { v: 3, s: 'Qua', l: 'Quarta' },
  { v: 4, s: 'Qui', l: 'Quinta' },
  { v: 5, s: 'Sex', l: 'Sexta' },
];
const DIA_NOMES = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const TURNOS = { manha: 'Manhã', tarde: 'Tarde', integral: 'Integral' };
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
function todayISO() { return toISO(new Date()); }
function addDays(iso, n) { const d = fromISO(iso); d.setDate(d.getDate() + n); return toISO(d); }
function weekday(iso) { return fromISO(iso).getDay(); }
function formatBR(iso) { const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; }
function formatLong(iso) { const d = fromISO(iso); return `${DIA_NOMES[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`; }
function formatShort(iso) { const d = fromISO(iso); return `${DIA_NOMES[d.getDay()].slice(0, 3)}, ${pad(d.getDate())}/${pad(d.getMonth() + 1)}`; }
function turnoAgora() { return new Date().getHours() < 12 ? 'manha' : 'tarde'; }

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
function defaults() {
  return {
    version: 1,
    assistidos: [],
    config: { atividades: [...DEFAULT_ATIVIDADES], marcadores: [...DEFAULT_MARCADORES] },
    evolucoes: {},
  };
}
function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      const base = defaults();
      return {
        ...base,
        ...d,
        config: { ...base.config, ...(d.config || {}) },
        assistidos: Array.isArray(d.assistidos) ? d.assistidos : [],
        evolucoes: d.evolucoes && typeof d.evolucoes === 'object' ? d.evolucoes : {},
      };
    }
  } catch (e) { console.warn('Falha ao carregar dados', e); }
  return defaults();
}
let db = load();
function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(db));
    return true;
  } catch (e) {
    toast('Não foi possível salvar: armazenamento do dispositivo cheio.');
    return false;
  }
}
// Pede ao navegador armazenamento persistente (evita limpeza automática)
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

const evoKey = (date, turno, id) => `${date}|${turno}|${id}`;
const getEvo = (date, turno, id) => db.evolucoes[evoKey(date, turno, id)] || null;
const getAssistido = (id) => db.assistidos.find((a) => a.id === id);
const sortNome = (a, b) => a.nome.localeCompare(b.nome, 'pt-BR');

function assistidosDoTurno(date, turno) {
  const w = weekday(date);
  return db.assistidos
    .filter((a) => (a.dias || []).includes(w) && (a.turno === turno || a.turno === 'integral'))
    .sort(sortNome);
}

/* ------------------------------- Estado ------------------------------- */
const state = {
  tab: sessionStorage.getItem('cde:tab') || 'home',
  date: todayISO(),
  turno: turnoAgora(),
  manual: false,
  busca: '',
  rep: { de: todayISO(), ate: todayISO(), turno: 'ambos', sel: null, texto: '' },
};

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
  const h = new Date().getHours();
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
      ${avatarHTML(a)}
      <div class="name">${esc(a.nome)}</div>
      ${id !== null ? `<div class="meta">${id} anos${a.turno === 'integral' ? ' · Integral' : ''}</div>` : a.turno === 'integral' ? '<div class="meta">Integral</div>' : ''}
      <span class="pill st-${st}">${STATUS[st]}</span>
    </button>`;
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
    : { status: null, justificativa: '', marcadores: [], atividades: {}, obs: '' };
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

  body.innerHTML = `
    ${a && a.obs ? `<div class="note">${ic('alert', 16)}<span>${esc(a.obs)}</span></div>` : ''}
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
    obs: draft.obs.trim(),
    updatedAt: new Date().toISOString(),
  };
  db.evolucoes[evoKey(state.date, state.turno, draft.assistidoId)] = reg;
  if (!save()) return;
  closeSheet();
  render();
  if (navigator.vibrate) navigator.vibrate(12);
  toast(`Evolução de ${(a ? a.nome : '').split(' ')[0]} salva`);
}

/* ============================ ASSISTIDOS ============================ */
function viewAssistidos() {
  const q = normaliza(state.busca.trim());
  const lista = db.assistidos.filter((a) => !q || normaliza(a.nome).includes(q) || normaliza(a.obs || '').includes(q)).sort(sortNome);
  return `
    <header class="page-head">
      <div><p class="eyebrow">Cadastro e gestão</p><h1 class="h1">Assistidos</h1>
      <p class="sub">${db.assistidos.length} ${db.assistidos.length === 1 ? 'cadastrado' : 'cadastrados'}</p></div>
    </header>
    ${db.assistidos.length ? `
      <div class="search">${ic('search', 18)}
        <input class="input" id="busca" type="search" placeholder="Buscar por nome ou observação" value="${esc(state.busca)}" autocomplete="off" />
      </div>
      <div id="lista-assistidos">${listaAssistidosHTML(lista)}</div>`
    : emptyState('users', 'Comece cadastrando', 'Toque no botão + para adicionar o primeiro assistido do Centro Dia.', '<button class="btn btn-primary" data-act="novo-assistido">' + ic('plus', 18) + 'Novo assistido</button>')}`;
}
function listaAssistidosHTML(lista) {
  if (!lista.length) return `<p class="muted small" style="text-align:center;padding:24px">Nenhum resultado para a busca.</p>`;
  return `<div class="card list">${lista.map((a) => {
    const id = idade(a.nascimento);
    return `<button class="row" data-act="editar-assistido" data-id="${a.id}">
      ${avatarHTML(a, 'sm')}
      <div class="row-main">
        <div class="row-title">${esc(a.nome)}</div>
        <div class="row-sub">
          <span class="mini-days">${DIAS.map((d) => `<span class="${(a.dias || []).includes(d.v) ? 'on' : ''}">${d.s[0]}</span>`).join('')}</span>
          <span>${TURNOS[a.turno] || ''}</span>${id !== null ? `<span>· ${id} anos</span>` : ''}
        </div>
      </div>
      <span class="chev">${ic('chevR', 18)}</span>
    </button>`;
  }).join('')}</div>`;
}

let form = null;
function abrirFormAssistido(id) {
  const a = id ? getAssistido(id) : null;
  form = a ? clone(a) : { id: null, nome: '', nascimento: '', obs: '', dias: [], turno: 'manha', foto: '' };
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
      <label class="label" for="f-obs">Observações gerais / diagnóstico</label>
      <textarea class="textarea" id="f-obs" data-fbind="obs" placeholder="Opcional. Ex.: TEA nível 2, alergia a lactose.">${esc(form.obs)}</textarea>
    </div>
    <div class="field">
      <span class="label">Dias que frequenta <span class="req">*</span></span>
      <div class="chips" id="f-dias">${DIAS.map((d) => `<button class="chip" data-act="f-dia" data-v="${d.v}" aria-pressed="${form.dias.includes(d.v)}">${ic('check', 14, 3).replace('<svg', '<svg class="chk"')}${d.s}</button>`).join('')}
        <button class="chip" data-act="f-dia-todos" style="border-style:dashed">Seg–Sex</button>
      </div>
    </div>
    <div class="field">
      <span class="label">Turno <span class="req">*</span></span>
      <div class="seg" role="group" aria-label="Turno" id="f-turno">
        ${Object.entries(TURNOS).map(([k, l]) => `<button data-act="f-turno" data-v="${k}" aria-pressed="${form.turno === k}">${l}</button>`).join('')}
      </div>
    </div>
    <div class="spacer"></div>`;
}
function salvarAssistido() {
  const nome = form.nome.trim().replace(/\s+/g, ' ');
  if (!nome) { $('#f-nome').classList.add('invalid'); $('#f-nome').focus(); toast('Informe o nome completo.'); return; }
  if (!form.dias.length) { toast('Selecione ao menos um dia da semana.'); return; }
  const dup = db.assistidos.find((a) => a.id !== form.id && normaliza(a.nome) === normaliza(nome));
  if (dup && !confirm(`Já existe um assistido chamado "${dup.nome}". Deseja cadastrar mesmo assim?`)) return;
  const reg = { ...form, nome, obs: form.obs.trim(), dias: form.dias.slice().sort() };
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
function registrosFiltrados() {
  const { de, ate, turno } = state.rep;
  const ini = de <= ate ? de : ate, fim = de <= ate ? ate : de;
  return Object.values(db.evolucoes).filter((r) => r.date >= ini && r.date <= fim && (turno === 'ambos' || r.turno === turno));
}
function nomeDoRegistro(r) { const a = getAssistido(r.assistidoId); return a ? a.nome : r.nome || 'Assistido removido'; }

function pessoasDoFiltro() {
  const m = new Map();
  registrosFiltrados().forEach((r) => {
    const p = m.get(r.assistidoId) || { id: r.assistidoId, nome: nomeDoRegistro(r), n: 0 };
    p.n++; m.set(r.assistidoId, p);
  });
  return [...m.values()].sort(sortNome);
}

function viewEvolucoes() {
  const r = state.rep;
  const pessoas = pessoasDoFiltro();
  if (r.sel === null) r.sel = new Set(pessoas.map((p) => p.id));
  const todos = pessoas.length > 0 && pessoas.every((p) => r.sel.has(p.id));
  const nSel = pessoas.filter((p) => r.sel.has(p.id)).length;

  return `
    <header class="page-head">
      <div><p class="eyebrow">Relatórios</p><h1 class="h1">Evoluções</h1>
      <p class="sub">Gere o texto clínico e compartilhe</p></div>
    </header>

    <div class="card card-pad">
      <div class="date-range">
        <div class="field"><label class="label" for="rep-de">De</label><input class="input" type="date" id="rep-de" value="${r.de}" /></div>
        <div class="field mt-0" style="margin-top:0"><label class="label" for="rep-ate">Até</label><input class="input" type="date" id="rep-ate" value="${r.ate}" /></div>
      </div>
      <div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">
        <button class="btn btn-ghost btn-sm" data-act="rep-periodo" data-p="hoje">Hoje</button>
        <button class="btn btn-ghost btn-sm" data-act="rep-periodo" data-p="ontem">Ontem</button>
        <button class="btn btn-ghost btn-sm" data-act="rep-periodo" data-p="semana">Esta semana</button>
        <button class="btn btn-ghost btn-sm" data-act="rep-periodo" data-p="mes">Este mês</button>
      </div>
      <div class="field">
        <span class="label">Turno</span>
        <div class="seg" role="group" aria-label="Turno do relatório">
          <button data-act="rep-turno" data-t="ambos" aria-pressed="${r.turno === 'ambos'}">Ambos</button>
          <button data-act="rep-turno" data-t="manha" aria-pressed="${r.turno === 'manha'}">Manhã</button>
          <button data-act="rep-turno" data-t="tarde" aria-pressed="${r.turno === 'tarde'}">Tarde</button>
        </div>
      </div>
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
            <div class="row-sub">${p.n} ${p.n === 1 ? 'registro' : 'registros'}</div></div>
          </button>`).join('')}
      </div>
      <div style="margin-top:14px">
        <button class="btn btn-primary btn-block" data-act="rep-gerar" ${nSel ? '' : 'disabled'}>${ic('spark', 18)}Gerar evolução</button>
      </div>`
    : emptyState('file', 'Nenhum registro encontrado', 'Não há evoluções salvas para o período e turno selecionados. Registre atendimentos na Home.', '')}

    ${r.texto ? `
      <h3 class="section-title">Texto gerado</h3>
      <div class="card card-pad" id="rep-out-card">
        <textarea class="textarea report-out" id="rep-texto" aria-label="Texto da evolução (editável)">${esc(r.texto)}</textarea>
        <p class="hint">Você pode ajustar o texto antes de copiar ou exportar.</p>
        <div class="actions">
          <button class="btn btn-primary" data-act="rep-copiar" id="btn-copiar">${ic('copy', 18)}Copiar texto</button>
          <button class="btn btn-soft" data-act="rep-share">${ic('share', 18)}Compartilhar</button>
          <button class="btn btn-ghost" data-act="rep-txt">${ic('download', 18)}Baixar TXT</button>
          <button class="btn btn-ghost" data-act="rep-pdf">${ic('printer', 18)}Gerar PDF</button>
        </div>
      </div>` : ''}`;
}

const ORDEM_TURNO = { manha: 0, tarde: 1 };
function gerarTextoRegistro(r) {
  const cab = `${nomeDoRegistro(r)} - ${formatBR(r.date)} (${TURNOS[r.turno]})`;
  const partes = [];
  if (r.status === 'presente') {
    partes.push('Compareceu ao atendimento.');
    if (r.marcadores.length) partes.push(`Apresentou ${listaPt(r.marcadores.map(lowerFirst))}.`);
    if (r.atividades.length) {
      const nomes = r.atividades.map((x) => (x.nivel === 'engajou' ? `${x.nome} (engajamento ativo)` : x.nome));
      partes.push(`Participou/engajou nas seguintes atividades: ${listaPt(nomes)}.`);
    } else {
      partes.push('Não participou das atividades propostas.');
    }
  } else if (r.status === 'justificada') {
    partes.push(`Falta justificada. Motivo: ${finalizaFrase(r.justificativa)}`);
  } else {
    partes.push('Não compareceu ao atendimento (falta não justificada).');
  }
  if (r.obs) partes.push(`Observações: ${finalizaFrase(r.obs)}`);
  return `${cab}: ${partes.join(' ')}`;
}
function gerarRelatorio() {
  const r = state.rep;
  const regs = registrosFiltrados().filter((x) => r.sel.has(x.assistidoId));
  if (!regs.length) { toast('Selecione ao menos um assistido.'); return; }
  const grupos = new Map();
  regs.forEach((x) => { const k = x.assistidoId; if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(x); });
  const blocos = [...grupos.values()]
    .sort((a, b) => nomeDoRegistro(a[0]).localeCompare(nomeDoRegistro(b[0]), 'pt-BR'))
    .map((lst) => lst
      .sort((a, b) => a.date.localeCompare(b.date) || ORDEM_TURNO[a.turno] - ORDEM_TURNO[b.turno])
      .map(gerarTextoRegistro).join('\n\n'));

  const ini = r.de <= r.ate ? r.de : r.ate, fim = r.de <= r.ate ? r.ate : r.de;
  const periodo = ini === fim ? formatBR(ini) : `${formatBR(ini)} a ${formatBR(fim)}`;
  const turnoTxt = r.turno === 'ambos' ? 'Manhã e Tarde' : TURNOS[r.turno];
  const cab = `EVOLUÇÕES DIÁRIAS — CENTRO DIA\nPeríodo: ${periodo} · Turno: ${turnoTxt}\n${'─'.repeat(32)}`;
  r.texto = `${cab}\n\n${blocos.join('\n\n' + '─'.repeat(32) + '\n\n')}\n`;
  render();
  setTimeout(() => $('#rep-out-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
}
function textoAtual() { const t = $('#rep-texto'); return t ? t.value : state.rep.texto; }
function nomeArquivo(ext) {
  const r = state.rep;
  const ini = r.de <= r.ate ? r.de : r.ate, fim = r.de <= r.ate ? r.ate : r.de;
  return `evolucoes_${ini}${ini !== fim ? '_a_' + fim : ''}${r.turno !== 'ambos' ? '_' + r.turno : ''}.${ext}`;
}

async function copiar() {
  const txt = textoAtual();
  let ok = false;
  try { await navigator.clipboard.writeText(txt); ok = true; } catch (e) {
    const ta = $('#rep-texto');
    if (ta) { ta.select(); ok = document.execCommand('copy'); ta.setSelectionRange(0, 0); }
  }
  const b = $('#btn-copiar');
  if (ok && b) {
    b.classList.add('is-done');
    b.innerHTML = `${ic('check', 18, 2.6)}Copiado!`;
    setTimeout(() => { if (b.isConnected) { b.classList.remove('is-done'); b.innerHTML = `${ic('copy', 18)}Copiar texto`; } }, 2000);
  } else if (!ok) toast('Não foi possível copiar automaticamente.');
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
  const [titulo, sub] = [linhas[0] || '', linhas[1] || ''];
  const corpo = linhas.slice(3).join('\n').trim();
  const paras = corpo.split(/\n{2,}/).map((p) => {
    if (/^─+$/.test(p.trim())) return '<hr>';
    const m = p.match(/^(.+? - \d{2}\/\d{2}\/\d{4} \([^)]+\)):\s?([\s\S]*)$/);
    return m ? `<p><strong>${esc(m[1])}:</strong> ${esc(m[2])}</p>` : `<p>${esc(p).replace(/\n/g, '<br>')}</p>`;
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
    footer { margin-top: 36px; font-size: 9pt; color: #64748B; }
    .ass { margin-top: 48px; width: 260px; border-top: 1px solid #334155; padding-top: 4px; font-size: 9.5pt; color: #334155; }
  </style></head><body>
  <header><h1>${esc(titulo)}</h1><div class="sub">${esc(sub)}</div></header>
  ${paras}
  <div class="ass">Profissional responsável</div>
  <footer>Gerado em ${formatBR(todayISO())} às ${pad(new Date().getHours())}:${pad(new Date().getMinutes())} · CentroDiaEvo</footer>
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
      <p class="sub">Atividades, marcadores e dados</p></div>
    </header>
    ${lista('atividades', 'Atividades do Centro Dia', 'Nenhuma atividade cadastrada.', 'Nova atividade')}
    ${lista('marcadores', 'Marcadores comportamentais', 'Nenhum marcador cadastrado.', 'Novo marcador')}

    <h3 class="section-title">Dados e backup</h3>
    <div class="card list">
      <div class="row"><div class="row-main"><div class="row-title">Armazenamento local</div>
        <div class="row-sub">${db.assistidos.length} assistidos · ${nEvo} evoluções · funciona offline</div></div></div>
      <button class="row" data-act="backup-exportar">${ic('download', 20)}<div class="row-main"><div class="row-title">Exportar backup</div><div class="row-sub">Arquivo .json com todos os dados</div></div><span class="chev">${ic('chevR', 18)}</span></button>
      <label class="row" style="cursor:pointer;position:relative">${ic('upload', 20)}<div class="row-main"><div class="row-title">Importar backup</div><div class="row-sub">Restaurar a partir de um arquivo .json</div></div><span class="chev">${ic('chevR', 18)}</span>
        <input type="file" accept="application/json,.json" id="backup-file" style="position:absolute;inset:0;opacity:0;cursor:pointer" /></label>
      ${installEvt ? `<button class="row" data-act="instalar">${ic('phone', 20)}<div class="row-main"><div class="row-title">Instalar aplicativo</div><div class="row-sub">Adicionar à tela inicial</div></div><span class="chev">${ic('chevR', 18)}</span></button>` : ''}
      <button class="row" data-act="restaurar-padrao">${ic('settings', 20)}<div class="row-main"><div class="row-title">Restaurar listas padrão</div><div class="row-sub">Atividades e marcadores iniciais</div></div></button>
      <button class="row" data-act="apagar-tudo" style="color:var(--bad)">${ic('trash', 20)}<div class="row-main"><div class="row-title">Apagar todos os dados</div><div class="row-sub">Remove assistidos e evoluções deste dispositivo</div></div></button>
    </div>
    <p class="hint" style="text-align:center;margin-top:20px">CentroDiaEvo v${APP_VERSION} · Os dados ficam apenas neste dispositivo. Faça backups regularmente.</p>`;
}
function cfgAdd(tipo, valor) {
  const v = valor.trim().replace(/\s+/g, ' ');
  if (!v) return false;
  if (db.config[tipo].some((x) => normaliza(x) === normaliza(v))) { toast('Este item já existe.'); return false; }
  db.config[tipo].push(v);
  save(); render();
  setTimeout(() => $(`form[data-tipo="${tipo}"] input`)?.focus(), 0);
  toast(`"${v}" adicionado`);
  return true;
}
function cfgRem(tipo, i) {
  const v = db.config[tipo][i];
  if (!confirm(`Remover "${v}"?\n\nRegistros anteriores que já usam este item não serão alterados.`)) return;
  db.config[tipo].splice(i, 1);
  save(); render();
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
    if (!confirm(`Importar backup com ${d.assistidos.length} assistidos e ${Object.keys(d.evolucoes).length} evoluções?\n\nOs dados atuais deste dispositivo serão substituídos.`)) return;
    const base = defaults();
    db = { ...base, assistidos: d.assistidos, evolucoes: d.evolucoes, config: { ...base.config, ...(d.config || {}) } };
    save(); state.rep.sel = null; render();
    toast('Backup restaurado');
  } catch (e) { toast('Arquivo de backup inválido.'); }
}

/* ============================== Sheet ============================== */
let lastFocus = null;
function openSheet(inner) {
  lastFocus = document.activeElement;
  $('#sheet-root').innerHTML = `<div class="sheet-backdrop" data-act="backdrop"><div class="sheet" role="dialog" aria-modal="true">${inner}</div></div>`;
  document.body.style.overflow = 'hidden';
  history.pushState({ sheet: true }, '');
}
function closeSheet(fromPop) {
  if (!$('#sheet-root').innerHTML) return;
  $('#sheet-root').innerHTML = '';
  document.body.style.overflow = '';
  draft = null; form = null;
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
    case 'turno': state.turno = el.dataset.t; state.manual = true; render(); break;
    case 'dia': state.date = addDays(state.date, Number(el.dataset.d)); state.manual = true; render(); break;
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
        delete db.evolucoes[evoKey(state.date, state.turno, draft.assistidoId)];
        save(); closeSheet(); render(); toast('Registro apagado');
      }
      break;

    /* Assistidos */
    case 'novo-assistido': abrirFormAssistido(null); break;
    case 'editar-assistido': abrirFormAssistido(el.dataset.id); break;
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
    case 'salvar-assistido': salvarAssistido(); break;
    case 'excluir-assistido': excluirAssistido(); break;

    /* Evoluções */
    case 'rep-turno': state.rep.turno = el.dataset.t; state.rep.sel = null; state.rep.texto = ''; render(); break;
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
        db.config = { atividades: [...DEFAULT_ATIVIDADES], marcadores: [...DEFAULT_MARCADORES] };
        save(); render(); toast('Listas restauradas');
      }
      break;
    case 'apagar-tudo':
      if (confirm('Apagar TODOS os assistidos, evoluções e configurações deste dispositivo?') &&
          confirm('Esta ação não pode ser desfeita. Recomendamos exportar um backup antes. Confirmar exclusão?')) {
        db = defaults(); save(); state.rep = { de: todayISO(), ate: todayISO(), turno: 'ambos', sel: null, texto: '' };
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
    const q = normaliza(t.value.trim());
    $('#lista-assistidos').innerHTML = listaAssistidosHTML(db.assistidos.filter((a) => !q || normaliza(a.nome).includes(q) || normaliza(a.obs || '').includes(q)).sort(sortNome));
  } else if (t.id === 'rep-texto') {
    state.rep.texto = t.value;
  }
});

document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.id === 'home-date' && t.value) { state.date = t.value; state.manual = true; render(); }
  else if (t.id === 'rep-de' && t.value) { state.rep.de = t.value; state.rep.sel = null; state.rep.texto = ''; render(); }
  else if (t.id === 'rep-ate' && t.value) { state.rep.ate = t.value; state.rep.sel = null; state.rep.texto = ''; render(); }
  else if (t.id === 'f-foto') processarFoto(t.files[0]);
  else if (t.id === 'backup-file') { importarBackup(t.files[0]); t.value = ''; }
});

document.addEventListener('submit', (e) => {
  const f = e.target.closest('[data-form="cfg-add"]');
  if (!f) return;
  e.preventDefault();
  cfgAdd(f.dataset.tipo, f.elements.v.value);
});

// Abre o calendário nativo ao tocar no seletor de data (quando suportado)
document.addEventListener('click', (e) => {
  if (e.target.id === 'home-date' && e.target.showPicker) { try { e.target.showPicker(); } catch (_) {} }
});

/* ===================== Detecção automática de turno ===================== */
function tickTurno() {
  if (state.manual) return;
  const d = todayISO(), t = turnoAgora();
  if (d !== state.date || t !== state.turno) {
    state.date = d; state.turno = t;
    if (state.tab === 'home' && !$('#sheet-root').innerHTML) render();
  }
}
setInterval(tickTurno, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tickTurno(); });

// Sincroniza alterações feitas em outra aba
window.addEventListener('storage', (e) => { if (e.key === STORE_KEY) { db = load(); if (!$('#sheet-root').innerHTML) render(); } });

/* ============================== Init ============================== */
render();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch((e) => console.warn('SW', e)));
}
