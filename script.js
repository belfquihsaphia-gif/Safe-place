/* =========================================================
   SAFE PLACE — Bloc 2 / JavaScript (noyau + dashboard)
   Les blocs suivants se collent EN DESSOUS de celui-ci.
   ========================================================= */

/* ---------- 1. Petits outils ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const isoOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => isoOf(new Date());
const toDate = iso => new Date(iso + 'T12:00:00');
const addDays = (iso, n) => { const d = toDate(iso); d.setDate(d.getDate() + n); return isoOf(d); };
const monthKey = (iso = today()) => iso.slice(0, 7);
const diffDays = (a, b) => Math.round((toDate(b) - toDate(a)) / 86400000);
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const pct = (a, b) => (b > 0 ? Math.round((a / b) * 100) : 0);
const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const capitalize = s => (s ? s[0].toUpperCase() + s.slice(1) : s);
const byDateDesc = (a, b) => (b.date || '').localeCompare(a.date || '') || (b.created || '').localeCompare(a.created || '');
const byDateAsc = (a, b) => (a.date || '').localeCompare(b.date || '') || (a.start || '').localeCompare(b.start || '');

function fmtDate(iso, o = { day: 'numeric', month: 'long', year: 'numeric' }) {
  if (!iso) return '';
  try { return toDate(iso).toLocaleDateString('fr-FR', o); } catch (e) { return iso; }
}
const fmtShort = iso => fmtDate(iso, { day: 'numeric', month: 'short' });
function fmtMinutes(m) {
  m = Math.round(Number(m) || 0);
  const h = Math.floor(m / 60), r = m % 60;
  return h ? `${h}h${r ? pad(r) : ''}` : `${r} min`;
}
function hijriDate(d = new Date()) {
  try { return new Intl.DateTimeFormat('fr-FR-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(d); }
  catch (e) { return ''; }
}
function startOfWeek(iso) { const d = toDate(iso); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return isoOf(d); }
function toHex(v) { return /^#[0-9a-f]{6}$/i.test(v || '') ? v : '#c98d98'; }

/* ---------- 2. Icônes ---------- */
const ICONS = {
  home: 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z',
  chart: 'M5 20V11M12 20V4M19 20v-7',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  book: 'M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5v13',
  heart: 'M12 20s-7.5-4.5-7.5-10.2A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.5 2.4C19.5 15.5 12 20 12 20z',
  refresh: 'M20 11a8 8 0 0 0-14.6-4.4L4 8M4 4v4h4M4 13a8 8 0 0 0 14.6 4.4L20 16M20 20v-4h-4',
  cap: 'M2 9.5L12 5l10 4.5L12 14zM6 11.5v4.5c0 1.6 2.7 3 6 3s6-1.4 6-3v-4.5M22 9.5v5',
  quill: 'M20 3C12 4 6.5 9.5 5.5 18.5L4 21M5.5 18.5c5.5-1 9.5-4 11.5-8.5h-4c2-1.2 3.6-3.2 4.6-5.6',
  sparkle: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.1V16h5v-.1c0-.8.4-1.5 1.1-2.1A6 6 0 0 0 12 3z',
  star: 'M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z',
  moon: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5z',
  moonStars: '<path d="M15 3.5a8.5 8.5 0 1 0 5.6 13.2A7 7 0 0 1 15 3.5z"/><path d="M19 3.5l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6zM7 4l.4 1 1 .4-1 .4L7 6.8l-.4-1-1-.4 1-.4z"/>',
  beads: '<circle cx="12" cy="4.5" r="2"/><circle cx="6.5" cy="8" r="2"/><circle cx="17.5" cy="8" r="2"/><circle cx="6.5" cy="14" r="2"/><circle cx="17.5" cy="14" r="2"/><circle cx="12" cy="17.5" r="2"/><path d="M12 19.5V22"/>',
  hands: 'M7 21v-6l-3-4V6a1.5 1.5 0 0 1 3 0v4l3 3v8M17 21v-6l3-4V6a1.5 1.5 0 0 0-3 0v4l-3 3v8',
  folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  books: 'M5 4h4v16H5zM10 4h4v16h-4zM15.5 5.2l3.7-1 3.3 15.4-3.7 1z',
  play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5.5 3.5-5.5 3.5z"/>',
  flag: 'M5 21V4M5 4h12l-2.5 4.5L17 13H5',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  pen: 'M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16zM13.5 6.5l4 4',
  lantern: 'M12 2v2M9 4h6M8 7h8l1.5 2.5v7L16 19H8l-1.5-2.5v-7zM10 21.5h4M12 10.5v5',
  clipboard: '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V2.8h6V4M9 10h6M9 14h6M9 18h3"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1 0 1.6-.7 1.6-1.5 0-.4-.2-.8-.4-1.1-.3-.3-.4-.6-.4-1 0-.8.7-1.5 1.5-1.5H16a5 5 0 0 0 5-5C21 6.5 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
  database: '<ellipse cx="12" cy="5.5" rx="7" ry="2.5"/><path d="M5 5.5v13c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-13M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>',
  download: 'M12 3v12M7 10l5 5 5-5M5 20h14',
  upload: 'M12 20V8M7 13l5-5 5 5M5 4h14',
  shield: 'M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6z',
  plus: 'M12 5v14M5 12h14',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  x: 'M6 6l12 12M18 6L6 18',
  chevL: 'M15 5l-7 7 7 7',
  chevR: 'M9 5l7 7-7 7',
  up: 'M6 15l6-6 6 6',
  down: 'M6 9l6 6 6-6',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  fire: 'M12 21c-3.9 0-7-2.8-7-6.6 0-3.1 2-5.2 3.6-7 .5 2 1.6 3 2.6 3.4C11 7.5 12.5 4.6 15 3c-.4 2.9 1 4.7 2.3 6.4 1 1.4 1.7 2.8 1.7 4.9C19 18.2 15.9 21 12 21z',
  menu: 'M4 7h16M4 12h16M4 17h16',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  flower: '<circle cx="12" cy="12" r="2.5"/><path d="M12 9.5C10 6 10 3.5 12 2.5c2 1 2 3.5 0 7zM14.5 12c3.5-2 6-2 7 0-1 2-3.5 2-7 0zM12 14.5c2 3.5 2 6 0 7-2-1-2-3.5 0-7zM9.5 12C6 14 3.5 14 2.5 12c1-2 3.5-2 7 0z"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: 'M3 3l18 18M10.6 6.1A9.6 9.6 0 0 1 12 6c6 0 9.5 6 9.5 6a16 16 0 0 1-2.6 3.3M6.6 6.6C4 8.3 2.5 12 2.5 12S6 18 12 18c1.6 0 3-.4 4.3-1M9.9 9.9a3 3 0 0 0 4.2 4.2',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.3-3.8 4.2-5.5 7.5-5.5s6.2 1.7 7.5 5.5"/>'
};
function ic(name, cls = '') {
  const d = ICONS[name] || ICONS.sparkle;
  return `<svg viewBox="0 0 24 24" class="${cls}">${d.startsWith('<') ? d : `<path d="${d}"/>`}</svg>`;
}

/* ---------- 3. Couleurs & listes de référence ---------- */
const COLORS = [
  { n: 'Rose poudré', v: '#E8B4BC' }, { n: 'Vieux rose', v: '#C98D98' },
  { n: 'Lavande', v: '#C3B1E1' }, { n: 'Violet doux', v: '#A58BC9' },
  { n: 'Bleu pastel', v: '#A7C7E7' }, { n: 'Beige', v: '#E2CDB5' },
  { n: 'Crème', v: '#EADBC4' }, { n: 'Marron clair', v: '#B48C70' },
  { n: 'Pêche', v: '#F2C1A7' }, { n: 'Sauge', v: '#AFC8B3' }
];

/* Les 114 sourates : nom | nombre de versets (lecture Hafs) */
const SURAHS = `Al-Fatiha|7,Al-Baqara|286,Al-Imran|200,An-Nisa|176,Al-Ma’ida|120,Al-An’am|165,Al-A’raf|206,Al-Anfal|75,At-Tawba|129,Yunus|109,Hud|123,Yusuf|111,Ar-Ra’d|43,Ibrahim|52,Al-Hijr|99,An-Nahl|128,Al-Isra|111,Al-Kahf|110,Maryam|98,Ta-Ha|135,Al-Anbiya|112,Al-Hajj|78,Al-Mu’minun|118,An-Nur|64,Al-Furqan|77,Ash-Shu’ara|227,An-Naml|93,Al-Qasas|88,Al-Ankabut|69,Ar-Rum|60,Luqman|34,As-Sajda|30,Al-Ahzab|73,Saba|54,Fatir|45,Ya-Sin|83,As-Saffat|182,Sad|88,Az-Zumar|75,Ghafir|85,Fussilat|54,Ash-Shura|53,Az-Zukhruf|89,Ad-Dukhan|59,Al-Jathiya|37,Al-Ahqaf|35,Muhammad|38,Al-Fath|29,Al-Hujurat|18,Qaf|45,Adh-Dhariyat|60,At-Tur|49,An-Najm|62,Al-Qamar|55,Ar-Rahman|78,Al-Waqi’a|96,Al-Hadid|29,Al-Mujadila|22,Al-Hashr|24,Al-Mumtahana|13,As-Saff|14,Al-Jumu’a|11,Al-Munafiqun|11,At-Taghabun|18,At-Talaq|12,At-Tahrim|12,Al-Mulk|30,Al-Qalam|52,Al-Haqqa|52,Al-Ma’arij|44,Nuh|28,Al-Jinn|28,Al-Muzzammil|20,Al-Muddaththir|56,Al-Qiyama|40,Al-Insan|31,Al-Mursalat|50,An-Naba|40,An-Nazi’at|46,Abasa|42,At-Takwir|29,Al-Infitar|19,Al-Mutaffifin|36,Al-Inshiqaq|25,Al-Buruj|22,At-Tariq|17,Al-A’la|19,Al-Ghashiya|26,Al-Fajr|30,Al-Balad|20,Ash-Shams|15,Al-Layl|21,Ad-Duha|11,Ash-Sharh|8,At-Tin|8,Al-Alaq|19,Al-Qadr|5,Al-Bayyina|8,Az-Zalzala|8,Al-Adiyat|11,Al-Qari’a|11,At-Takathur|8,Al-Asr|3,Al-Humaza|9,Al-Fil|5,Quraysh|4,Al-Ma’un|7,Al-Kawthar|3,Al-Kafirun|6,An-Nasr|3,Al-Masad|5,Al-Ikhlas|4,Al-Falaq|5,An-Nas|6`
  .split(',').map((s, i) => { const [name, a] = s.split('|'); return { n: i + 1, name, ayahs: Number(a) }; });
const surah = n => SURAHS[Number(n) - 1];
const surahName = n => surah(n)?.name || '—';
const surahOptions = () => SURAHS.map(s => [s.n, `${s.n}. ${s.name} (${s.ayahs} v.)`]);

const PRAYERS = [
  { id: 'fajr', name: 'Fajr', ar: 'الفجر' }, { id: 'dohr', name: 'Dohr', ar: 'الظهر' },
  { id: 'asr', name: 'Asr', ar: 'العصر' }, { id: 'maghrib', name: 'Maghrib', ar: 'المغرب' },
  { id: 'isha', name: 'Isha', ar: 'العشاء' }
];
const PRAYER_STATES = {
  ontime: { label: 'À l’heure', color: '#A58BC9' },
  late: { label: 'En retard', color: '#D9B48F' },
  missed: { label: 'Pas cette fois', color: '#CDBFC3' }
};
const LESSON_STATUS = [
  { id: 'none', label: 'Non commencée', color: '#CFC4C6' },
  { id: 'todo', label: 'À suivre', color: '#A7C7E7' },
  { id: 'done', label: 'Suivie', color: '#C3B1E1' },
  { id: 'review', label: 'À réviser', color: '#E8B4BC' },
  { id: 'memo', label: 'En mémorisation', color: '#D9B48F' },
  { id: 'mastered', label: 'Maîtrisée', color: '#A58BC9' }
];
const GOAL_CATS = ['Coran', 'Mémorisation', 'Sciences religieuses', 'Tafsir', 'Prière', 'Adhkar & douas', 'Noms d’Allah', 'Lecture', 'Journaling', 'Personnel'];
const GOAL_FREQ = [['daily', 'Quotidienne'], ['weekly', 'Hebdomadaire'], ['monthly', 'Mensuelle'], ['custom', 'Jours choisis']];
const GOAL_STATUS = [['active', 'En cours'], ['done', 'Terminé'], ['paused', 'À reprendre']];
const PRIORITIES = [['low', 'Douce'], ['mid', 'Moyenne'], ['high', 'Importante']];
const STUDY_CATS = ['Coran', 'Mémorisation', 'Sciences religieuses', 'Tafsir', 'Lecture', 'Adhkar & douas', 'Autre'];

/* ---------- 4. Données & sauvegarde automatique ---------- */
const DB_KEY = 'safeplace.v1';
function defaultData() {
  return {
    version: 1,
    profile: { name: '', welcome: '' },
    settings: {
      appName: 'Safe Place',
      palette: { primary: '#C98D98', accent: '#A58BC9', bg: '#FBF6F1', surface: '#FFFFFF', text: '#5B434A' },
      cards: 'soft', bars: 'smooth', density: 'comfy', anim: 'on',
      nav: {}, navOrder: {}, groupOrder: null, groupTitles: {},
      quranGoal: 1,
      intervals: [2, 7, 15, 30],
      dashboard: ['today', 'prayers', 'quran', 'stats', 'courses', 'revisions', 'tafsir', 'agenda'].map(id => ({ id, on: true }))
    },
    c: {},          // toutes les collections (lectures, objectifs, leçons…)
    prayers: {},    // { '2026-12-02': { fajr:'ontime', … } }
    names: {},      // suivi des 99 noms
    meta: { created: new Date().toISOString(), saved: null, onboarded: false }
  };
}
function mergeDeep(base, saved) {
  if (base === null || typeof base !== 'object' || Array.isArray(base)) return saved === undefined ? base : saved;
  const out = { ...base };
  if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
    for (const k in saved) out[k] = k in base ? mergeDeep(base[k], saved[k]) : saved[k];
  }
  return out;
}

let S = defaultData();
const Hooks = {
  map: {},
  on(ev, fn) { (this.map[ev] = this.map[ev] || []).push(fn); },
  emit(ev, data) { (this.map[ev] || []).forEach(fn => { try { fn(data); } catch (e) { console.error(e); } }); }
};

function loadData() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) S = mergeDeep(defaultData(), JSON.parse(raw));
  } catch (e) { console.error(e); setTimeout(() => toast('Impossible de lire tes données 😢'), 500); }
}
let saveTimer = null;
function save() { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 250); }
function saveNow() {
  clearTimeout(saveTimer);
  try {
    S.meta.saved = new Date().toISOString();
    localStorage.setItem(DB_KEY, JSON.stringify(S));
    updateSaveInfo();
    Hooks.emit('saved');
  } catch (e) { console.error(e); toast('⚠️ Espace plein : exporte une sauvegarde'); }
}
window.addEventListener('pagehide', saveNow);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });

const DB = {
  all(n) { return S.c[n] || (S.c[n] = []); },
  get(n, id) { return DB.all(n).find(x => x.id === id); },
  add(n, obj) { const it = { ...obj, id: uid(), created: new Date().toISOString() }; DB.all(n).push(it); save(); Hooks.emit('change', { n, it }); return it; },
  update(n, id, patch) { const it = DB.get(n, id); if (it) { Object.assign(it, patch, { updated: new Date().toISOString() }); save(); Hooks.emit('change', { n, it }); } return it; },
  remove(n, id) { S.c[n] = DB.all(n).filter(x => x.id !== id); save(); Hooks.emit('change', { n, id }); },
  where(n, fn) { return DB.all(n).filter(fn); }
};

/* ---------- 5. Calculs automatiques ---------- */
const Stats = {
  pages: r => Math.max(1, Number(r.pages) || 1),
  readingsOn: d => DB.all('quranReadings').filter(r => r.date === d),
  pagesOn: d => Stats.readingsOn(d).reduce((s, r) => s + Stats.pages(r), 0),
  readDays: () => new Set(DB.all('quranReadings').map(r => r.date)),
  streak() {
    const days = Stats.readDays(); let d = today();
    if (!days.has(d)) d = addDays(d, -1);
    let n = 0; while (days.has(d)) { n++; d = addDays(d, -1); }
    return n;
  },
  bestStreak() {
    const ds = [...Stats.readDays()].sort(); let best = 0, cur = 0, prev = null;
    ds.forEach(d => { cur = prev && diffDays(prev, d) === 1 ? cur + 1 : 1; best = Math.max(best, cur); prev = d; });
    return best;
  },
  pagesInMonth: (m = monthKey()) => DB.all('quranReadings').filter(r => (r.date || '').startsWith(m)).reduce((s, r) => s + Stats.pages(r), 0),
  readPages() {
    const set = new Set();
    DB.all('quranReadings').forEach(r => {
      const p = Number(r.page); if (!p) return;
      for (let i = 0; i < Stats.pages(r); i++) { const x = p + i; if (x >= 1 && x <= 604) set.add(x); }
    });
    return set;
  },
  lessonDone: l => ['done', 'review', 'memo', 'mastered'].includes(l.status),
  lessonsDone: () => DB.all('lessons').filter(Stats.lessonDone).length,
  chaptersStudied() {
    return DB.all('chapters').filter(ch => {
      const ls = DB.all('lessons').filter(l => l.chapterId === ch.id);
      return ls.length && ls.every(Stats.lessonDone);
    }).length;
  },
  prayersOn(d) { const day = S.prayers[d] || {}; return PRAYERS.filter(p => ['ontime', 'late'].includes(day[p.id])).length; },
  prayersIn(m = monthKey()) { let n = 0; for (const d in S.prayers) if (d.startsWith(m)) n += Stats.prayersOn(d); return n; },
  minutesIn(m = monthKey()) {
    let t = 0;
    for (const n in S.c) S.c[n].forEach(it => { if (it.minutes && String(it.date || '').startsWith(m)) t += Number(it.minutes) || 0; });
    return t;
  },
  dueReviews: (d = today()) => DB.all('reviews').filter(r => !r.done && r.due && r.due <= d)
};

const Course = {
  lessonsOfChapter: id => DB.all('lessons').filter(l => l.chapterId === id),
  chaptersOfModule: id => DB.all('chapters').filter(c => c.moduleId === id),
  lessonsOfModule(id) { const ch = new Set(Course.chaptersOfModule(id).map(c => c.id)); return DB.all('lessons').filter(l => ch.has(l.chapterId)); },
  progress: ls => pct(ls.filter(l => l.status === 'mastered').length, ls.length)
};

const Goals = {
  activeOn: (g, d) => g.status !== 'done' && g.status !== 'paused' && (!g.start || g.start <= d) && (!g.end || g.end >= d),
  period(g, d) {
    if (g.freq === 'weekly') { const a = startOfWeek(d); return [a, addDays(a, 6)]; }
    if (g.freq === 'monthly') return [d.slice(0, 7) + '-01', d.slice(0, 7) + '-31'];
    return [d, d];
  },
  doneFor(g, d) { const [a, b] = Goals.period(g, d); return Object.keys(g.log || {}).some(k => g.log[k] && k >= a && k <= b); },
  dueOn(g, d) {
    if (!Goals.activeOn(g, d)) return false;
    if (g.freq === 'custom') return (g.days || []).includes(toDate(d).getDay());
    return true;
  },
  forDay: (d = today()) => DB.all('goals').filter(g => Goals.dueOn(g, d)),
  toggle(g, d = today()) {
    g.log = g.log || {};
    if (Goals.doneFor(g, d)) { const [a, b] = Goals.period(g, d); Object.keys(g.log).forEach(k => { if (k >= a && k <= b) delete g.log[k]; }); }
    else g.log[d] = true;
    save(); Hooks.emit('goal', g);
  },
  doneCount: g => Object.values(g.log || {}).filter(Boolean).length
};

function todayData(d = today()) {
  const goal = Number(S.settings.quranGoal) || 1;
  const read = Stats.pagesOn(d);
  const prayers = Stats.prayersOn(d);
  const goals = Goals.forDay(d);
  const goalsDone = goals.filter(g => Goals.doneFor(g, d)).length;
  const due = Stats.dueReviews(d);
  const revDoneToday = DB.all('reviews').filter(r => (r.history || []).some(h => h.date === d)).length;
  const total = 1 + 5 + goals.length + due.length + revDoneToday;
  const done = (read >= goal ? 1 : 0) + prayers + goalsDone + revDoneToday;
  return { goal, read, prayers, goals, goalsDone, due, total, done, pct: pct(done, total) };
}

/* ---------- 6. Briques d'interface ---------- */
function bar(p, color = '', cls = '') {
  p = clamp(Math.round(Number(p) || 0), 0, 100);
  return `<div class="progress ${cls}" ${color ? `style="--c:${color}"` : ''}><span data-w="${p}"></span></div>`;
}
function ringHTML(p, label, sub = '', color = '', size = 110) {
  return `<div class="ring" data-ring="${clamp(Number(p) || 0, 0, 100)}" style="--p:0;--size:${size}px;${color ? `--c:${color};` : ''}"><div class="ring-label">${label}${sub ? `<small>${sub}</small>` : ''}</div></div>`;
}
function fmtPct(p) { return p > 0 && p < 10 ? p.toFixed(1).replace('.', ',') + '%' : Math.round(p) + '%'; }
function animate(root = document) {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    $$('.progress>span[data-w]', root).forEach(s => { s.style.width = s.dataset.w + '%'; });
    $$('[data-ring]', root).forEach(animateRing);
  }));
}
function animateRing(r) {
  const t = Number(r.dataset.ring) || 0;
  if (document.body.dataset.anim === 'off') { r.style.setProperty('--p', t); return; }
  let s0 = null;
  const step = ts => {
    s0 = s0 ?? ts;
    const k = Math.min(1, (ts - s0) / 900), e = 1 - Math.pow(1 - k, 3);
    r.style.setProperty('--p', (t * e).toFixed(2));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function statHTML(icon, value, label, color) {
  return `<div class="stat" style="--c:${color}"><div class="stat-ico">${ic(icon)}</div><div class="stat-value">${value}</div><div class="stat-label">${label}</div></div>`;
}
function emptyHTML(icon, title, text = '', btn = '') {
  return `<div class="empty"><div class="empty-ill">${ic(icon)}</div><h3>${title}</h3>${text ? `<p>${text}</p>` : ''}${btn}</div>`;
}
function badge(text, color) { return `<span class="badge" style="--c:${color}">${text}</span>`; }

/* ---------- 7. Notifications, fenêtres, confirmations ---------- */
function toast(msg) {
  const root = $('#toastRoot'); if (!root) return;
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  root.appendChild(t);
  setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; }, 2300);
  setTimeout(() => t.remove(), 2700);
}
function openModal({ title = '', body = '', foot = '', wide = false, onClose } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'modal-wrap';
  wrap.innerHTML = `<div class="modal ${wide ? 'wide' : ''}" role="dialog"><div class="modal-head"><h3>${title}</h3><button type="button" class="icon-btn" data-close aria-label="Fermer">${ic('x')}</button></div><div class="modal-body">${body}</div>${foot ? `<div class="modal-foot">${foot}</div>` : ''}</div>`;
  $('#modalRoot').appendChild(wrap);
  document.body.style.overflow = 'hidden';
  let closed = false;
  const close = () => {
    if (closed) return; closed = true;
    wrap.remove();
    if (!$('#modalRoot').children.length) document.body.style.overflow = '';
    onClose && onClose();
  };
  wrap._close = close;
  wrap.addEventListener('click', e => { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
  animate(wrap);
  return { el: wrap, body: wrap.querySelector('.modal-body'), close };
}
function confirmBox(msg, { ok = 'Supprimer', danger = true } = {}) {
  return new Promise(res => {
    const m = openModal({
      title: 'Confirmation', body: `<p>${msg}</p>`,
      foot: `<button type="button" class="btn btn-ghost" data-close>Annuler</button><button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-ok>${ok}</button>`,
      onClose: () => res(false)
    });
    m.el.querySelector('[data-ok]').onclick = () => { res(true); m.close(); };
  });
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { const last = $('#modalRoot').lastElementChild; if (last && last._close) last._close(); }
});

/* ---------- 8. Formulaires ---------- */
function colorPicker(name, value) {
  value = value || COLORS[0].v;
  return `<div class="swatches" data-color-for="${name}">${COLORS.map(c => `<button type="button" class="swatch ${c.v.toLowerCase() === String(value).toLowerCase() ? 'active' : ''}" style="--c:${c.v}" title="${c.n}" data-act="pickColor" data-val="${c.v}"></button>`).join('')}<input type="color" class="color-input" value="${toHex(value)}" data-change="pickColorCustom" title="Couleur personnalisée"><input type="hidden" name="${name}" value="${esc(value)}"></div>`;
}
const DAYS = [[1, 'Lun'], [2, 'Mar'], [3, 'Mer'], [4, 'Jeu'], [5, 'Ven'], [6, 'Sam'], [0, 'Dim']];
function fieldHTML(f, vals) {
  if (f.row) return `<div class="field-row">${f.row.map(x => fieldHTML(x, vals)).join('')}</div>`;
  if (f.type === 'html') return f.html;
  const v = vals[f.key] ?? f.value ?? '';
  const id = 'f_' + f.key;
  const lab = f.label ? `<label for="${id}">${esc(f.label)}${f.required ? ' *' : ''}</label>` : '';
  const hint = f.hint ? `<div class="hint">${esc(f.hint)}</div>` : '';
  const ph = f.placeholder ? ` placeholder="${esc(f.placeholder)}"` : '';
  let input;
  switch (f.type) {
    case 'textarea':
      input = `<textarea id="${id}" name="${f.key}"${ph}${f.rows ? ` rows="${f.rows}"` : ''}${f.dir ? ` dir="${f.dir}" class="${f.dir === 'rtl' ? 'arabic' : ''}"` : ''}>${esc(v)}</textarea>`; break;
    case 'select':
      input = `<select id="${id}" name="${f.key}">${f.options.map(o => { const [ov, ol] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(ov)}" ${String(ov) === String(v) ? 'selected' : ''}>${esc(ol)}</option>`; }).join('')}</select>`; break;
    case 'color':
      input = colorPicker(f.key, v || f.default); break;
    case 'switch':
      input = `<div class="row"><button type="button" class="switch ${v ? 'on' : ''}" data-act="toggleSwitch" data-name="${f.key}"></button><span class="small muted">${esc(f.text || '')}</span></div>`; break;
    case 'days':
      input = `<div class="chips">${DAYS.map(([n, l]) => `<button type="button" class="chip ${(v || []).includes(n) ? 'active' : ''}" data-act="toggleChip" data-name="${f.key}" data-val="${n}">${l}</button>`).join('')}</div>`; break;
    default:
      input = `<input id="${id}" name="${f.key}" type="${f.type || 'text'}" value="${esc(v)}"${ph}${f.min != null ? ` min="${f.min}"` : ''}${f.max != null ? ` max="${f.max}"` : ''}${f.step ? ` step="${f.step}"` : ''}${f.type === 'number' ? ' inputmode="numeric"' : ''}${f.list ? ` list="${id}_list"` : ''}>`;
      if (f.list) input += `<datalist id="${id}_list">${f.list.map(o => `<option value="${esc(o)}">`).join('')}</datalist>`;
  }
  return `<div class="field" ${f.showIf ? `data-showif="${f.showIf}"` : ''}>${lab}${input}${hint}</div>`;
}
const flatFields = fields => fields.flatMap(f => (f.row ? flatFields(f.row) : [f]));
function readForm(root, fields) {
  const out = {};
  flatFields(fields).forEach(f => {
    if (!f.key || f.type === 'html') return;
    if (f.type === 'switch') { out[f.key] = !!root.querySelector(`[data-name="${f.key}"].on`); return; }
    if (f.type === 'days') { out[f.key] = $$(`[data-name="${f.key}"].active`, root).map(b => Number(b.dataset.val)); return; }
    const el = root.querySelector(`[name="${f.key}"]`); if (!el) return;
    let v = el.value;
    if (f.type === 'number') v = v === '' ? '' : Number(v);
    else if (typeof v === 'string' && f.type !== 'textarea') v = v.trim();
    out[f.key] = v;
  });
  return out;
}
function formModal({ title, fields, values = {}, onSave, onDelete, wide, saveLabel = 'Enregistrer', intro = '' }) {
  const m = openModal({
    title, wide,
    body: `${intro}<form class="sp-form" autocomplete="off">${fields.map(f => fieldHTML(f, values)).join('')}</form>`,
    foot: `${onDelete ? `<button type="button" class="btn btn-danger left" data-del>${ic('trash')} Supprimer</button>` : ''}<button type="button" class="btn btn-ghost" data-close>Annuler</button><button type="button" class="btn btn-primary" data-save>${ic('check')} ${saveLabel}</button>`
  });
  m.el.querySelector('form').addEventListener('submit', e => e.preventDefault());
  m.el.querySelector('[data-save]').onclick = () => {
    const v = readForm(m.el, fields);
    const miss = flatFields(fields).find(f => f.required && (v[f.key] === '' || v[f.key] == null));
    if (miss) { toast(`Il manque : ${miss.label}`); return; }
    if (onSave(v, m) !== false) m.close();
  };
  if (onDelete) m.el.querySelector('[data-del]').onclick = async () => {
    if (await confirmBox('Tu veux vraiment supprimer cet élément ?')) { onDelete(); m.close(); }
  };
  return m;
}

/* ---------- 9. Actions (boutons data-act="…") ---------- */
const Acts = {};
Acts.toggleSwitch = el => el.classList.toggle('on');
Acts.toggleChip = el => el.classList.toggle('active');
Acts.pickColor = el => {
  const w = el.closest('.swatches');
  $$('.swatch', w).forEach(s => s.classList.toggle('active', s === el));
  w.querySelector('input[type=hidden]').value = el.dataset.val;
  w.querySelector('input[type=color]').value = toHex(el.dataset.val);
  w.dispatchEvent(new CustomEvent('colorpick', { bubbles: true, detail: el.dataset.val }));
};
Acts.pickColorCustom = el => {
  const w = el.closest('.swatches');
  $$('.swatch', w).forEach(s => s.classList.remove('active'));
  w.querySelector('input[type=hidden]').value = el.value;
  w.dispatchEvent(new CustomEvent('colorpick', { bubbles: true, detail: el.value }));
};

document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]');
  if (g) {
    e.preventDefault();
    const r = g.dataset.go;
    const mw = g.closest('.modal-wrap'); if (mw && mw._close) mw._close();
    if (r === '__menu') toggleMenu(); else go(r);
    return;
  }
  const a = e.target.closest('[data-act]');
  if (a && Acts[a.dataset.act]) { e.preventDefault(); Acts[a.dataset.act](a, e); }
});
document.addEventListener('change', e => { const a = e.target.closest('[data-change]'); if (a && Acts[a.dataset.change]) Acts[a.dataset.change](a, e); });
document.addEventListener('input', e => { const a = e.target.closest('[data-input]'); if (a && Acts[a.dataset.input]) Acts[a.dataset.input](a, e); });

/* ---------- 10. Menu & navigation ---------- */
const NAV = [
  { id: 'home', title: 'Accueil', items: [
    { id: 'dashboard', label: 'Dashboard', icon: 'home', color: '#C98D98' },
    { id: 'stats', label: 'Statistiques', icon: 'chart', color: '#A58BC9' },
    { id: 'today', label: 'Objectifs du jour', icon: 'target', color: '#E8B4BC' }] },
  { id: 'quran', title: 'Mon Coran', items: [
    { id: 'coran', label: 'Suivi de lecture', icon: 'book', color: '#B48C70' },
    { id: 'hifdh', label: 'Mémorisation du Coran', icon: 'heart', color: '#C98D98' },
    { id: 'coranrev', label: 'Mes révisions du Coran', icon: 'refresh', color: '#A7C7E7' }] },
  { id: 'learn', title: 'Mes apprentissages', items: [
    { id: 'cours', label: 'Sciences religieuses', icon: 'cap', color: '#A7C7E7' },
    { id: 'tafsir', label: 'Tafsir', icon: 'quill', color: '#B48C70' },
    { id: 'revisions', label: 'Révisions intelligentes', icon: 'sparkle', color: '#C3B1E1' },
    { id: 'learned', label: 'Apprentissages quotidiens', icon: 'bulb', color: '#F2C1A7' },
    { id: 'names', label: 'Les 99 noms d’Allah', icon: 'star', color: '#A58BC9' }] },
  { id: 'practice', title: 'Ma pratique religieuse', items: [
    { id: 'prayers', label: 'Mes prières', icon: 'moon', color: '#A58BC9' },
    { id: 'adhkar', label: 'Mes adhkar', icon: 'beads', color: '#AFC8B3' },
    { id: 'douas', label: 'Mes douas', icon: 'hands', color: '#E8B4BC' }] },
  { id: 'resources', title: 'Mes ressources', items: [
    { id: 'library', label: 'Bibliothèque', icon: 'folder', color: '#E2CDB5' },
    { id: 'books', label: 'Mes livres', icon: 'books', color: '#B48C70' },
    { id: 'media', label: 'Audio & vidéo', icon: 'play', color: '#A7C7E7' }] },
  { id: 'orga', title: 'Mon organisation', items: [
    { id: 'goals', label: 'Mes objectifs', icon: 'flag', color: '#C98D98' },
    { id: 'agenda', label: 'Mon agenda', icon: 'calendar', color: '#A7C7E7' },
    { id: 'journal', label: 'Mon journal', icon: 'pen', color: '#E8B4BC' },
    { id: 'ramadan', label: 'Ramadan Planner', icon: 'lantern', color: '#D9B48F' },
    { id: 'bilans', label: 'Mes bilans mensuels', icon: 'clipboard', color: '#A58BC9' }] },
  { id: 'params', title: 'Paramètres', items: [
    { id: 'settings', label: 'Personnalisation', icon: 'palette', color: '#C98D98' },
    { id: 'data', label: 'Gestion des données', icon: 'database', color: '#A7C7E7' },
    { id: 'backup', label: 'Sauvegarde', icon: 'download', color: '#AFC8B3' },
    { id: 'privacy', label: 'Confidentialité', icon: 'shield', color: '#C3B1E1' }] }
];
const NavCounts = {
  revisions: () => Stats.dueReviews().length,
  today: () => { const t = todayData(); return Math.max(0, t.total - t.done); }
};
const idxIn = (arr, v) => { const i = (arr || []).indexOf(v); return i < 0 ? 999 : i; };
function navCfg(it) { return { ...it, ...(S.settings.nav[it.id] || {}) }; }
function navGroups() {
  const order = S.settings.groupOrder || NAV.map(g => g.id);
  return [...NAV].sort((a, b) => idxIn(order, a.id) - idxIn(order, b.id)).map(g => {
    const o = S.settings.navOrder[g.id] || [];
    return { ...g, title: S.settings.groupTitles[g.id] || g.title, items: g.items.map(navCfg).sort((a, b) => idxIn(o, a.id) - idxIn(o, b.id)) };
  });
}
function navItem(id) { for (const g of NAV) { const it = g.items.find(i => i.id === id); if (it) return navCfg(it); } return null; }

function renderNav() {
  $('#nav').innerHTML = navGroups().map(g => {
    const items = g.items.filter(i => !i.hidden || g.id === 'params');
    if (!items.length) return '';
    return `<div class="nav-group"><div class="nav-group-title">${esc(g.title)}</div>${items.map(i => {
      let n = 0; try { n = NavCounts[i.id] ? NavCounts[i.id]() : 0; } catch (e) { n = 0; }
      return `<button class="nav-item ${current.id === i.id ? 'active' : ''}" style="--c:${i.color}" data-go="${i.id}"><span class="nav-ico">${ic(i.icon)}</span><span class="ellipsis">${esc(i.label)}</span>${n ? `<span class="nav-count">${n}</span>` : ''}</button>`;
    }).join('')}</div>`;
  }).join('');
  const tabs = [['dashboard', 'home', 'Accueil'], ['coran', 'book', 'Coran'], ['agenda', 'calendar', 'Agenda'], ['journal', 'pen', 'Journal'], ['__menu', 'menu', 'Menu']];
  $('#tabbar').innerHTML = tabs.map(([id, icon, l]) => `<button class="tab-item ${current.id === id ? 'active' : ''}" data-go="${id}">${ic(icon)}<span>${l}</span></button>`).join('');
}
function updateSaveInfo() {
  const f = $('#sidebarFoot'); if (!f) return;
  const t = S.meta.saved ? new Date(S.meta.saved).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '—';
  f.innerHTML = `<div class="row" style="gap:6px">${ic('check')} Sauvegarde auto · ${t}</div><div class="mt-s">Tes données restent sur cet appareil 🔒</div>`;
}
function toggleMenu(force) { document.body.classList.toggle('menu-open', force); }

/* ---------- 11. Routeur (pages) ---------- */
const Pages = {};
let current = { id: 'dashboard', param: null };
function go(r) {
  const h = '#/' + r;
  if (location.hash === h) route(); else location.hash = h;
}
function parseHash() {
  const h = location.hash.replace(/^#\/?/, '');
  const [id, ...rest] = h.split('/');
  return { id: id || 'dashboard', param: rest.length ? decodeURIComponent(rest.join('/')) : null };
}
function route() { current = parseHash(); render(); window.scrollTo(0, 0); }
function render() {
  const view = $('#view');
  const item = navItem(current.id);
  const page = Pages[current.id];
  $('#pageTitle').textContent = page && page.title ? page.title(current.param) : (item ? item.label : 'Safe Place');
  try {
    view.innerHTML = `<div class="page">${page ? page.render(current.param) : placeholderPage(current.id)}</div>`;
    page && page.mount && page.mount(view, current.param);
  } catch (e) {
    console.error(e);
    view.innerHTML = emptyHTML('x', 'Oups, petite erreur', esc(e.message));
  }
  animate(view);
  renderNav();
  document.body.classList.remove('menu-open');
}
function refresh() { const y = window.scrollY; render(); window.scrollTo(0, y); }
window.addEventListener('hashchange', route);

const COMING = { coran: 3, hifdh: 3, coranrev: 3, cours: 4, tafsir: 4, revisions: 4, learned: 4, names: 4, prayers: 5, adhkar: 5, douas: 5, library: 5, books: 5, media: 5, goals: 6, agenda: 6, journal: 6, ramadan: 6, bilans: 6, settings: 6, data: 6, privacy: 6 };
function placeholderPage(id) {
  const it = navItem(id);
  return `<div class="card tinted" style="--c:${it ? it.color : 'var(--primary)'}">${emptyHTML(it ? it.icon : 'sparkle', it ? esc(it.label) : 'Page introuvable', COMING[id] ? `Cette rubrique arrive avec le bloc ${COMING[id]} ✨ Tes données déjà saisies seront bien gardées.` : 'Cette page n’existe pas.', `<button class="btn btn-primary" data-go="dashboard">${ic('home')} Retour au dashboard</button>`)}</div>`;
}

/* ---------- 12. Formulaires partagés (lecture, objectif, temps, profil) ---------- */
function readingForm(r = {}) {
  const isNew = !r.id;
  let defaults = { date: today(), pages: 1 };
  if (isNew) {
    const last = [...DB.all('quranReadings')].sort(byDateDesc)[0];
    if (last) {
      const s = surah(last.surah);
      const nextAyah = Number(last.ayahEnd) && s && Number(last.ayahEnd) < s.ayahs ? Number(last.ayahEnd) + 1 : '';
      defaults = { ...defaults, surah: nextAyah ? last.surah : Math.min(114, Number(last.surah) + (s && Number(last.ayahEnd) >= s.ayahs ? 1 : 0)), page: last.page ? Math.min(604, Number(last.page) + Stats.pages(last)) : '', ayahStart: nextAyah || 1 };
    }
  }
  formModal({
    title: isNew ? 'Nouvelle lecture 📖' : 'Modifier la lecture',
    values: { ...defaults, ...r },
    fields: [
      { row: [{ key: 'date', label: 'Date', type: 'date', required: true }, { key: 'minutes', label: 'Durée (min)', type: 'number', min: 0, placeholder: 'ex : 15' }] },
      { key: 'surah', label: 'Sourate', type: 'select', options: surahOptions(), required: true },
      { row: [{ key: 'page', label: 'Page de début', type: 'number', min: 1, max: 604, placeholder: '1 à 604' }, { key: 'pages', label: 'Pages lues', type: 'number', min: 1, max: 604 }] },
      { row: [{ key: 'ayahStart', label: 'Verset de début', type: 'number', min: 1 }, { key: 'ayahEnd', label: 'Verset de fin', type: 'number', min: 1 }] },
      { key: 'notes', label: 'Remarques personnelles', type: 'textarea', placeholder: 'Ce qui m’a touchée, une intention…' }
    ],
    onSave: v => {
      v.surah = Number(v.surah);
      const max = surah(v.surah).ayahs;
      if ((v.ayahStart && v.ayahStart > max) || (v.ayahEnd && v.ayahEnd > max)) { toast(`Cette sourate compte ${max} versets`); return false; }
      if (v.ayahStart && v.ayahEnd && v.ayahEnd < v.ayahStart) { toast('Le verset de fin doit venir après le début'); return false; }
      if (v.page && (v.page < 1 || v.page > 604)) { toast('La page doit être entre 1 et 604'); return false; }
      if (isNew) DB.add('quranReadings', v); else DB.update('quranReadings', r.id, v);
      toast(isNew ? 'Lecture enregistrée 🤍' : 'Lecture modifiée ✨');
      refresh();
    },
    onDelete: isNew ? null : () => { DB.remove('quranReadings', r.id); toast('Lecture supprimée'); refresh(); }
  });
}
function goalForm(g = {}) {
  const isNew = !g.id;
  formModal({
    title: isNew ? 'Nouvel objectif 🌷' : 'Modifier l’objectif',
    values: { freq: 'daily', status: 'active', priority: 'mid', start: today(), category: 'Coran', color: '#C98D98', days: [], ...g },
    fields: [
      { key: 'title', label: 'Titre', required: true, placeholder: 'ex : Lire une page du Coran' },
      { key: 'desc', label: 'Description', type: 'textarea', rows: 2 },
      { row: [{ key: 'category', label: 'Catégorie', list: GOAL_CATS }, { key: 'priority', label: 'Priorité', type: 'select', options: PRIORITIES }] },
      { row: [{ key: 'freq', label: 'Fréquence', type: 'select', options: GOAL_FREQ }, { key: 'status', label: 'Statut', type: 'select', options: GOAL_STATUS }] },
      { key: 'days', label: 'Jours (si « Jours choisis »)', type: 'days' },
      { row: [{ key: 'start', label: 'Début', type: 'date' }, { key: 'end', label: 'Fin', type: 'date' }] },
      { key: 'color', label: 'Couleur', type: 'color' }
    ],
    onSave: v => {
      if (v.freq === 'custom' && !v.days.length) { toast('Choisis au moins un jour'); return false; }
      if (isNew) DB.add('goals', { ...v, log: {} }); else DB.update('goals', g.id, v);
      toast(isNew ? 'Objectif ajouté 🌷' : 'Objectif modifié ✨'); refresh();
    },
    onDelete: isNew ? null : () => { DB.remove('goals', g.id); toast('Objectif supprimé'); refresh(); }
  });
}
function sessionForm(s = {}) {
  const isNew = !s.id;
  formModal({
    title: isNew ? 'Temps d’étude ⏳' : 'Modifier le temps d’étude',
    values: { date: today(), minutes: 30, category: 'Sciences religieuses', ...s },
    fields: [
      { row: [{ key: 'date', label: 'Date', type: 'date', required: true }, { key: 'minutes', label: 'Durée (min)', type: 'number', min: 1, required: true }] },
      { key: 'category', label: 'Catégorie', type: 'select', options: STUDY_CATS },
      { key: 'note', label: 'Note', placeholder: 'ex : chapitre 2 du module Aqida' }
    ],
    onSave: v => {
      if (!(v.minutes > 0)) { toast('Indique une durée'); return false; }
      if (isNew) DB.add('sessions', v); else DB.update('sessions', s.id, v);
      toast('Temps d’étude enregistré ✨'); refresh();
    },
    onDelete: isNew ? null : () => { DB.remove('sessions', s.id); refresh(); }
  });
}
function profileForm() {
  formModal({
    title: 'Mon espace 🤍',
    values: { name: S.profile.name, welcome: S.profile.welcome, quranGoal: S.settings.quranGoal },
    fields: [
      { key: 'name', label: 'Ton prénom (ou surnom)', placeholder: 'ex : Inès' },
      { key: 'welcome', label: 'Ton petit message de bienvenue', type: 'textarea', rows: 2, placeholder: 'Un pas après l’autre, avec douceur et régularité.' },
      { key: 'quranGoal', label: 'Objectif quotidien de lecture (pages)', type: 'number', min: 1, max: 604 }
    ],
    onSave: v => {
      S.profile.name = v.name; S.profile.welcome = v.welcome;
      S.settings.quranGoal = Math.max(1, Number(v.quranGoal) || 1);
      S.meta.onboarded = true; save(); toast('C’est noté 🌸'); refresh();
    }
  });
}

Acts.addReading = () => readingForm();
Acts.editReading = el => readingForm(DB.get('quranReadings', el.dataset.id));
Acts.addGoal = () => goalForm();
Acts.editGoal = el => goalForm(DB.get('goals', el.dataset.id));
Acts.toggleGoal = el => {
  const g = DB.get('goals', el.dataset.id); if (!g) return;
  Goals.toggle(g, el.dataset.d || today());
  if (Goals.doneFor(g, el.dataset.d || today())) toast('Bravo ma belle ✨');
  refresh();
};
Acts.addSession = () => sessionForm();
Acts.editSession = el => sessionForm(DB.get('sessions', el.dataset.id));
Acts.editProfile = () => profileForm();
Acts.cyclePrayer = el => {
  const d = el.dataset.d || today(), p = el.dataset.p;
  const order = ['', 'ontime', 'late', 'missed'];
  const day = S.prayers[d] || (S.prayers[d] = {});
  const next = order[(order.indexOf(day[p] || '') + 1) % order.length];
  if (next) day[p] = next; else delete day[p];
  if (!Object.keys(day).length) delete S.prayers[d];
  save(); refresh();
};

/* ---------- 13. Widgets du dashboard ---------- */
function todayListHTML(d = today()) {
  const t = todayData(d);
  const goalLbl = `${t.goal} page${t.goal > 1 ? 's' : ''}`;
  const freqLbl = Object.fromEntries(GOAL_FREQ);
  let html = `<div class="list">
    <div class="list-item" style="--c:#B48C70"><button class="tick ${t.read >= t.goal ? 'on' : ''}" style="--c:#B48C70" data-act="addReading">${ic('check')}</button>
    <div class="li-main"><div class="li-title">Lire ${goalLbl} du Coran</div><div class="li-sub">${t.read} / ${goalLbl} ${d === today() ? 'aujourd’hui' : ''}</div></div></div>`;
  t.goals.forEach(g => {
    const done = Goals.doneFor(g, d);
    html += `<div class="list-item" style="--c:${g.color || '#C98D98'}"><button class="tick ${done ? 'on' : ''}" style="--c:${g.color || '#C98D98'}" data-act="toggleGoal" data-id="${g.id}" data-d="${d}">${ic('check')}</button>
    <div class="li-main clickable" data-act="editGoal" data-id="${g.id}"><div class="li-title" ${done ? 'style="opacity:.6"' : ''}>${esc(g.title)}</div><div class="li-sub">${esc(g.category || '')} · ${freqLbl[g.freq] || ''}</div></div></div>`;
  });
  if (t.due.length) html += `<div class="list-item clickable" style="--c:#C3B1E1" data-go="revisions"><span class="card-ico" style="--c:#C3B1E1;width:30px;height:30px">${ic('sparkle')}</span><div class="li-main"><div class="li-title">${t.due.length} révision${t.due.length > 1 ? 's' : ''} à faire</div><div class="li-sub">Révisions intelligentes</div></div>${ic('chevR')}</div>`;
  html += `</div><button class="btn btn-sm btn-ghost mt-s" data-act="addGoal">${ic('plus')} Ajouter un objectif</button>`;
  return html;
}
function prayersWidgetHTML(d = today()) {
  const day = S.prayers[d] || {};
  return `<div class="grid" style="grid-template-columns:repeat(5,minmax(0,1fr));gap:8px">${PRAYERS.map(p => {
    const st = day[p.id] || '', s = PRAYER_STATES[st];
    return `<button class="p-btn ${st ? 'on' : ''}" style="--sc:${s ? s.color : 'var(--primary)'};padding:10px 4px" data-act="cyclePrayer" data-p="${p.id}" data-d="${d}"><div class="arabic" style="font-size:1rem;line-height:1.4">${p.ar}</div><b>${p.name}</b><div class="tiny">${s ? s.label : '—'}</div></button>`;
  }).join('')}</div><p class="tiny muted mt-s">Touche une prière pour changer son état · ${Stats.prayersOn(d)}/5 ${d === today() ? 'aujourd’hui' : ''} 🤍</p>`;
}
function quranWidgetHTML() {
  const read = Stats.readPages().size, p = (read / 604) * 100;
  const last = [...DB.all('quranReadings')].sort(byDateDesc)[0];
  return `<div class="row" style="gap:18px;align-items:center">${ringHTML(p, fmtPct(p), `${read}/604 p.`, '#B48C70', 104)}
  <div class="grow stack" style="gap:8px"><div class="row wrap" style="gap:6px">${badge(ic('fire') + ' ' + Stats.streak() + ' j d’affilée', '#E8B4BC')}${badge(Stats.pagesInMonth() + ' p. ce mois', '#B48C70')}</div>
  <div class="small">${last ? `Dernière lecture : <b>${esc(surahName(last.surah))}</b>${last.page ? ` · p. ${last.page}` : ''}${last.ayahStart ? ` · v. ${last.ayahStart}${last.ayahEnd ? '–' + last.ayahEnd : ''}` : ''}<br><span class="muted">${fmtDate(last.date)}</span>` : '<span class="muted">Aucune lecture enregistrée pour l’instant.</span>'}</div>
  <div><button class="btn btn-sm btn-soft" style="--c:#B48C70" data-act="addReading">${ic('plus')} J’ai lu aujourd’hui</button></div></div></div>`;
}
function statsGridHTML() {
  const s = [
    ['fire', Stats.streak(), 'jours de lecture d’affilée', '#E8B4BC'],
    ['book', Stats.pagesInMonth(), 'pages lues ce mois-ci', '#B48C70'],
    ['cap', Stats.chaptersStudied(), 'chapitres étudiés', '#A7C7E7'],
    ['check', Stats.lessonsDone(), 'leçons terminées', '#A58BC9'],
    ['moon', Stats.prayersIn(), 'prières suivies ce mois-ci', '#C3B1E1'],
    ['clock', fmtMinutes(Stats.minutesIn()), 'd’apprentissage ce mois-ci', '#C98D98']
  ];
  return `<div class="grid grid-auto-s">${s.map(x => statHTML(...x)).join('')}</div>`;
}
function coursesWidgetHTML() {
  const mods = DB.all('modules');
  if (!mods.length) return emptyHTML('cap', 'Aucun module', 'Crée tes modules, chapitres et leçons dans « Sciences religieuses ».', `<button class="btn btn-sm btn-soft" data-go="cours">Commencer</button>`);
  const toRev = DB.all('lessons').filter(l => l.status === 'review').length;
  return `<div class="stack">${mods.map(m => { const p = Course.progress(Course.lessonsOfModule(m.id)); return `<div class="clickable" data-go="cours/${m.id}"><div class="progress-label"><span class="ellipsis">${esc(m.name)}</span><span>${p}%</span></div>${bar(p, m.color)}</div>`; }).join('')}</div><div class="small muted mt">${toRev} leçon${toRev > 1 ? 's' : ''} à réviser</div>`;
}
function revisionsWidgetHTML() {
  const due = Stats.dueReviews().sort((a, b) => a.due.localeCompare(b.due));
  const next = DB.all('reviews').filter(r => !r.done && r.due > today()).sort((a, b) => a.due.localeCompare(b.due))[0];
  if (!due.length) return emptyHTML('sparkle', 'Rien à réviser aujourd’hui', next ? `Prochaine révision le ${fmtDate(next.due)}.` : 'Tes révisions apparaîtront ici automatiquement.');
  return `<div class="list">${due.slice(0, 4).map(r => `<div class="list-item clickable" style="--c:#C3B1E1" data-go="revisions"><div class="li-main"><div class="li-title">${esc(r.title)}</div><div class="li-sub">${r.due < today() ? 'En retard · ' : ''}prévue le ${fmtShort(r.due)}</div></div>${ic('chevR')}</div>`).join('')}</div>${due.length > 4 ? `<p class="small muted mt-s">+ ${due.length - 4} autre(s)</p>` : ''}`;
}
function tafsirWidgetHTML() {
  const list = DB.all('tafsir').filter(t => t.status !== 'done');
  const doneN = DB.all('tafsir').filter(t => t.status === 'done').length;
  if (!DB.all('tafsir').length) return emptyHTML('quill', 'Aucune sourate étudiée', 'Crée une fiche pour chaque sourate que tu étudies.', `<button class="btn btn-sm btn-soft" data-go="tafsir">Commencer</button>`);
  return `<div class="stack">${list.slice(0, 4).map(t => {
    const s = surah(t.surah), set = new Set();
    DB.all('tafsirParts').filter(p => p.tafsirId === t.id).forEach(p => { for (let i = Number(p.ayahStart) || 0; i <= (Number(p.ayahEnd) || Number(p.ayahStart) || 0); i++) if (i > 0) set.add(i); });
    const p = s ? pct(set.size, s.ayahs) : 0;
    return `<div class="clickable" data-go="tafsir/${t.id}"><div class="progress-label"><span>${esc(surahName(t.surah))}</span><span>${set.size}/${s ? s.ayahs : '?'} v.</span></div>${bar(p, t.color || '#B48C70')}</div>`;
  }).join('') || '<p class="small muted">Aucune étude en cours.</p>'}</div><p class="small muted mt">${doneN} sourate${doneN > 1 ? 's' : ''} terminée${doneN > 1 ? 's' : ''}</p>`;
}
function agendaWidgetHTML() {
  const t = today(), now = new Date().toTimeString().slice(0, 5);
  const ev = DB.all('events').filter(e => e.date > t || (e.date === t && (e.end || e.start || '23:59') >= now)).sort(byDateAsc).slice(0, 5);
  if (!ev.length) return emptyHTML('calendar', 'Rien de prévu', 'Planifie tes cours, révisions et lectures dans ton agenda.', `<button class="btn btn-sm btn-soft" data-go="agenda">Ouvrir l’agenda</button>`);
  return `<div class="list">${ev.map(e => `<div class="list-item clickable" style="--c:${e.color || '#A7C7E7'}" data-go="agenda"><div class="li-main"><div class="li-title">${esc(e.title)}</div><div class="li-sub">${e.date === t ? 'Aujourd’hui' : capitalize(fmtDate(e.date, { weekday: 'short', day: 'numeric', month: 'short' }))}${e.start ? ' · ' + e.start : ''}${e.end ? '–' + e.end : ''}</div></div></div>`).join('')}</div>`;
}
const Widgets = {
  today: { title: 'Mes objectifs du jour', icon: 'target', color: '#E8B4BC', route: 'today', render: () => todayListHTML() },
  prayers: { title: 'Mes prières du jour', icon: 'moon', color: '#A58BC9', route: 'prayers', render: () => prayersWidgetHTML() },
  quran: { title: 'Mon Coran', icon: 'book', color: '#B48C70', route: 'coran', render: quranWidgetHTML },
  stats: { title: 'Mes statistiques', icon: 'chart', color: '#C98D98', route: 'stats', full: true, render: statsGridHTML },
  courses: { title: 'Sciences religieuses', icon: 'cap', color: '#A7C7E7', route: 'cours', render: coursesWidgetHTML },
  revisions: { title: 'Mes révisions', icon: 'sparkle', color: '#C3B1E1', route: 'revisions', render: revisionsWidgetHTML },
  tafsir: { title: 'Mon tafsir', icon: 'quill', color: '#B48C70', route: 'tafsir', render: tafsirWidgetHTML },
  agenda: { title: 'Prochaines activités', icon: 'calendar', color: '#A7C7E7', route: 'agenda', render: agendaWidgetHTML }
};
function dashList() {
  const saved = (S.settings.dashboard || []).filter(x => Widgets[x.id]);
  Object.keys(Widgets).forEach(id => { if (!saved.find(x => x.id === id)) saved.push({ id, on: true }); });
  return saved;
}
function widgetCard(id) {
  const w = Widgets[id];
  let body; try { body = w.render(); } catch (e) { console.error(e); body = '<p class="small muted">Erreur d’affichage</p>'; }
  return `<div class="card accent-top" style="--c:${w.color};${w.full ? 'grid-column:1/-1' : ''}"><div class="card-head"><div class="card-ico">${ic(w.icon)}</div><div class="card-title">${w.title}</div>${w.route ? `<button class="btn btn-sm btn-ghost" data-go="${w.route}">Voir ${ic('chevR')}</button>` : ''}</div>${body}</div>`;
}
function heroHTML() {
  const n = S.profile.name, h = new Date().getHours();
  const greet = h < 5 ? 'Douce nuit' : h < 12 ? 'Belle matinée' : h < 18 ? 'Bel après-midi' : 'Belle soirée';
  const hj = hijriDate(), t = todayData();
  return `<div class="hero"><div class="hero-deco">${ic('moonStars')}</div>
  <div class="row wrap between" style="gap:20px;position:relative">
    <div class="grow" style="min-width:220px">
      <div class="hero-date">${capitalize(fmtDate(today(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}${hj ? ` · ${esc(hj)}` : ''}</div>
      <h2>Salam${n ? ' ' + esc(n) : ''} 🤍</h2>
      <p>${greet} ! ${esc(S.profile.welcome || 'Bienvenue dans ta Safe Place. Un pas après l’autre, avec douceur et régularité.')}</p>
      <div class="row wrap mt"><button class="btn btn-primary" data-act="addReading">${ic('book')} Noter une lecture</button><button class="btn" data-act="addSession">${ic('clock')} Temps d’étude</button><button class="btn btn-ghost btn-icon" data-act="editProfile" title="Mon espace">${ic('user')}</button></div>
    </div>
    ${ringHTML(t.pct, t.pct + '%', 'aujourd’hui', '', 124)}
  </div></div>`;
}

/* ---------- 14. Pages : Dashboard, Objectifs du jour, Statistiques ---------- */
Pages.dashboard = {
  title: () => 'Dashboard',
  render() {
    return heroHTML() + `<div class="row between" style="margin:4px 0 14px"><h3 class="section-title" style="margin:0">${ic('flower')} Mon espace</h3><button class="btn btn-sm btn-ghost" data-act="organizeDash">${ic('grid')} Organiser</button></div>
    <div class="grid grid-2">${dashList().filter(w => w.on).map(w => widgetCard(w.id)).join('')}</div>`;
  },
  mount() { if (!S.meta.onboarded) { S.meta.onboarded = true; save(); setTimeout(profileForm, 400); } }
};
function dashOrgHTML() {
  const list = dashList();
  return `<p class="small muted mb">Change l’ordre des cartes et choisis celles que tu veux voir.</p><div class="list">${list.map((w, i) => `<div class="list-item" style="--c:${Widgets[w.id].color}"><span class="card-ico" style="--c:${Widgets[w.id].color};width:34px;height:34px">${ic(Widgets[w.id].icon)}</span><div class="li-main"><div class="li-title">${Widgets[w.id].title}</div></div><div class="li-actions"><button class="btn btn-icon btn-ghost" data-act="dashMove" data-i="${i}" data-dir="-1" ${i === 0 ? 'disabled' : ''}>${ic('up')}</button><button class="btn btn-icon btn-ghost" data-act="dashMove" data-i="${i}" data-dir="1" ${i === list.length - 1 ? 'disabled' : ''}>${ic('down')}</button><button class="switch ${w.on ? 'on' : ''}" data-act="dashToggle" data-i="${i}"></button></div></div>`).join('')}</div>`;
}
Acts.organizeDash = () => openModal({ title: 'Organiser mon dashboard', body: `<div id="dashOrg">${dashOrgHTML()}</div>`, onClose: refresh });
Acts.dashMove = el => {
  const list = dashList(), i = Number(el.dataset.i), j = i + Number(el.dataset.dir);
  if (j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  S.settings.dashboard = list; save(); $('#dashOrg').innerHTML = dashOrgHTML();
};
Acts.dashToggle = el => {
  const list = dashList(), i = Number(el.dataset.i);
  list[i].on = !list[i].on; S.settings.dashboard = list; save(); $('#dashOrg').innerHTML = dashOrgHTML();
};

Pages.today = {
  render() {
    const t = todayData();
    return `<div class="page-head"><div><h2 class="page-title">Objectifs du jour</h2><p class="page-sub">${capitalize(fmtDate(today(), { weekday: 'long', day: 'numeric', month: 'long' }))}</p></div><button class="btn btn-primary" data-act="addGoal">${ic('plus')} Objectif</button></div>
    <div class="card tinted mb" style="--c:#E8B4BC"><div class="row wrap" style="gap:22px">${ringHTML(t.pct, t.pct + '%', 'accompli', '#C98D98', 120)}
      <div class="grow stack" style="gap:10px;min-width:200px">
        <div><div class="progress-label"><span>Coran</span><span>${t.read}/${t.goal} p.</span></div>${bar(pct(t.read, t.goal), '#B48C70')}</div>
        <div><div class="progress-label"><span>Prières</span><span>${t.prayers}/5</span></div>${bar(pct(t.prayers, 5), '#A58BC9')}</div>
        <div><div class="progress-label"><span>Objectifs</span><span>${t.goalsDone}/${t.goals.length}</span></div>${bar(pct(t.goalsDone, t.goals.length), '#E8B4BC')}</div>
      </div></div></div>
    <div class="grid grid-2"><div class="card accent-top" style="--c:#E8B4BC"><div class="card-head"><div class="card-ico">${ic('target')}</div><div class="card-title">Ma liste</div></div>${todayListHTML()}</div>
    <div class="card accent-top" style="--c:#A58BC9"><div class="card-head"><div class="card-ico">${ic('moon')}</div><div class="card-title">Mes prières</div></div>${prayersWidgetHTML()}</div></div>`;
  }
};

function barsHTML(data, color) {
  const max = Math.max(1, ...data.map(d => d.v));
  return `<div class="bars">${data.map(d => `<div class="bar-col"><div class="bar-val">${d.v || ''}</div><div class="bar" style="--c:${color};height:calc((100% - 36px) * ${(d.v / max).toFixed(3)})"></div><div class="bar-lbl">${d.l}</div></div>`).join('')}</div>`;
}
function heatHTML(weeks, valueOf, color, titleOf) {
  const start = startOfWeek(addDays(today(), -7 * (weeks - 1))), t = today();
  let cells = '';
  for (let i = 0; i < weeks * 7; i++) {
    const d = addDays(start, i);
    if (d > t) { cells += `<div class="heat-cell" style="opacity:0"></div>`; continue; }
    const lvl = valueOf(d);
    cells += `<div class="heat-cell ${lvl ? 'lvl' + lvl : ''}" style="--c:${color}" title="${fmtDate(d)} · ${titleOf(d)}"></div>`;
  }
  return `<div class="heat">${cells}</div>`;
}
Pages.stats = {
  render() {
    const last14 = Array.from({ length: 14 }, (_, i) => addDays(today(), i - 13));
    const pagesData = last14.map(d => ({ l: toDate(d).getDate(), v: Stats.pagesOn(d) }));
    const months = Array.from({ length: 6 }, (_, i) => { const d = toDate(today()); d.setDate(1); d.setMonth(d.getMonth() - 5 + i); return isoOf(d).slice(0, 7); });
    const monthData = months.map(m => ({ l: capitalize(toDate(m + '-01').toLocaleDateString('fr-FR', { month: 'short' })), v: Stats.pagesInMonth(m) }));
    const byCat = {};
    DB.all('sessions').filter(s => (s.date || '').startsWith(monthKey())).forEach(s => { byCat[s.category] = (byCat[s.category] || 0) + (Number(s.minutes) || 0); });
    const readMin = DB.all('quranReadings').filter(r => (r.date || '').startsWith(monthKey())).reduce((a, r) => a + (Number(r.minutes) || 0), 0);
    if (readMin) byCat['Lecture du Coran'] = (byCat['Lecture du Coran'] || 0) + readMin;
    const maxCat = Math.max(1, ...Object.values(byCat));
    const sessions = [...DB.all('sessions')].sort(byDateDesc).slice(0, 8);
    return `<div class="page-head"><div><h2 class="page-title">Mes statistiques</h2><p class="page-sub">Calculées automatiquement à partir de tes activités</p></div><button class="btn btn-primary" data-act="addSession">${ic('clock')} Temps d’étude</button></div>
    ${statsGridHTML()}
    <div class="grid grid-2 mt">
      <div class="card accent-top" style="--c:#B48C70"><div class="card-head"><div class="card-ico">${ic('book')}</div><div class="card-title">Pages lues · 14 jours</div></div>${barsHTML(pagesData, '#B48C70')}</div>
      <div class="card accent-top" style="--c:#C98D98"><div class="card-head"><div class="card-ico">${ic('chart')}</div><div class="card-title">Pages par mois</div></div>${barsHTML(monthData, '#C98D98')}</div>
      <div class="card accent-top" style="--c:#E8B4BC"><div class="card-head"><div class="card-ico">${ic('fire')}</div><div class="card-title">Régularité de lecture</div></div>
        ${heatHTML(18, d => { const p = Stats.pagesOn(d); return p >= 5 ? 4 : p >= 3 ? 3 : p >= 2 ? 2 : p >= 1 ? 1 : 0; }, '#C98D98', d => Stats.pagesOn(d) + ' p.')}
        <p class="small muted mt-s">Série actuelle : <b>${Stats.streak()} j</b> · Record : <b>${Stats.bestStreak()} j</b></p></div>
      <div class="card accent-top" style="--c:#A58BC9"><div class="card-head"><div class="card-ico">${ic('moon')}</div><div class="card-title">Régularité des prières</div></div>
        ${heatHTML(18, d => { const n = Stats.prayersOn(d); return n === 5 ? 4 : n >= 3 ? 3 : n >= 2 ? 2 : n >= 1 ? 1 : 0; }, '#A58BC9', d => Stats.prayersOn(d) + '/5')}
        <p class="small muted mt-s">${Stats.prayersIn()} prières suivies ce mois-ci 🤍</p></div>
      <div class="card accent-top" style="--c:#A7C7E7"><div class="card-head"><div class="card-ico">${ic('clock')}</div><div class="card-title">Temps d’étude ce mois-ci</div></div>
        ${Object.keys(byCat).length ? `<div class="stack">${Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div><div class="progress-label"><span>${esc(k)}</span><span>${fmtMinutes(v)}</span></div>${bar((v / maxCat) * 100, '#A7C7E7')}</div>`).join('')}</div>` : emptyHTML('clock', 'Pas encore de temps noté', 'Ajoute ton temps d’étude ou une durée à tes lectures.')}</div>
      <div class="card accent-top" style="--c:#C3B1E1"><div class="card-head"><div class="card-ico">${ic('pen')}</div><div class="card-title">Dernières séances</div></div>
        ${sessions.length ? `<div class="list">${sessions.map(s => `<div class="list-item clickable" style="--c:#C3B1E1" data-act="editSession" data-id="${s.id}"><div class="li-main"><div class="li-title">${fmtMinutes(s.minutes)} · ${esc(s.category)}</div><div class="li-sub">${fmtDate(s.date)}${s.note ? ' · ' + esc(s.note) : ''}</div></div>${ic('pen')}</div>`).join('')}</div>` : emptyHTML('sparkle', 'Aucune séance', '')}</div>
    </div>`;
  }
};

/* ---------- 15. Page Sauvegarde (export / import) ---------- */
function dataSize() { try { return (new Blob([JSON.stringify(S)]).size / 1024).toFixed(1); } catch (e) { return '?'; } }
Pages.backup = {
  render() {
    const counts = Object.entries(S.c).filter(([, a]) => a.length).map(([k, a]) => `${a.length} ${k}`).join(' · ');
    return `<div class="page-head"><div><h2 class="page-title">Sauvegarde</h2><p class="page-sub">Pour ne jamais perdre ton travail 🤍</p></div></div>
    <div class="grid grid-2">
      <div class="card tinted" style="--c:#AFC8B3"><div class="card-head"><div class="card-ico">${ic('check')}</div><div class="card-title">Sauvegarde automatique</div></div>
        <p class="small">Chaque modification est enregistrée toute seule sur cet appareil.</p>
        <p class="small muted mt-s">Dernier enregistrement : <b>${S.meta.saved ? new Date(S.meta.saved).toLocaleString('fr-FR') : '—'}</b><br>Taille : ${dataSize()} Ko${S.meta.lastExport ? `<br>Dernier export : ${new Date(S.meta.lastExport).toLocaleDateString('fr-FR')}` : ''}</p>
        ${counts ? `<p class="tiny muted mt-s">${esc(counts)}</p>` : ''}</div>
      <div class="card accent-top" style="--c:#C98D98"><div class="card-head"><div class="card-ico">${ic('download')}</div><div class="card-title">Exporter mes données</div></div>
        <p class="small muted mb">Télécharge un fichier de sauvegarde (à ranger dans l’app Fichiers ou iCloud), ou copie tes données.</p>
        <div class="row wrap"><button class="btn btn-primary" data-act="exportData">${ic('download')} Télécharger</button><button class="btn" data-act="copyData">${ic('copy')} Copier</button></div></div>
      <div class="card accent-top" style="--c:#A58BC9;grid-column:1/-1"><div class="card-head"><div class="card-ico">${ic('upload')}</div><div class="card-title">Restaurer une sauvegarde</div></div>
        <p class="small muted mb">⚠️ La restauration remplace les données actuelles de cet appareil.</p>
        <div class="field"><label>Depuis un fichier .json</label><input type="file" accept=".json,application/json" class="input" data-change="importFile"></div>
        <div class="field"><label>Ou colle tes données ici</label><textarea class="input" id="importText" rows="4" placeholder='{"version":1, …}'></textarea></div>
        <button class="btn btn-soft" data-act="importPaste">${ic('upload')} Restaurer</button></div>
    </div>`;
  }
};
Acts.exportData = () => {
  try {
    const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `safe-place-${today()}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    S.meta.lastExport = new Date().toISOString(); save();
    toast('Sauvegarde téléchargée 💾');
  } catch (e) { Acts.copyData(); }
};
Acts.copyData = async () => {
  const txt = JSON.stringify(S);
  try { await navigator.clipboard.writeText(txt); S.meta.lastExport = new Date().toISOString(); save(); toast('Données copiées 📋 Colle-les dans Notes ou un mail'); }
  catch (e) {
    const m = openModal({ title: 'Copier mes données', body: `<p class="small muted mb">Sélectionne tout le texte puis copie-le.</p><textarea class="input" rows="10" readonly>${esc(txt)}</textarea>` });
    const ta = m.el.querySelector('textarea'); ta.focus(); ta.select();
  }
};
async function importJSON(text) {
  let obj;
  try { obj = JSON.parse(text); } catch (e) { toast('Ce texte n’est pas une sauvegarde valide'); return; }
  if (!obj || typeof obj !== 'object' || !obj.settings || !obj.c) { toast('Sauvegarde Safe Place introuvable dans ce fichier'); return; }
  if (!(await confirmBox('Remplacer toutes les données de cet appareil par cette sauvegarde ?', { ok: 'Restaurer', danger: false }))) return;
  S = mergeDeep(defaultData(), obj); S.meta.onboarded = true;
  saveNow(); applyTheme(); toast('Sauvegarde restaurée ✨'); go('dashboard');
}
Acts.importFile = el => {
  const f = el.files && el.files[0]; if (!f) return;
  const rd = new FileReader();
  rd.onload = () => importJSON(rd.result);
  rd.readAsText(f);
  el.value = '';
};
Acts.importPaste = () => { const t = $('#importText').value.trim(); if (t) importJSON(t); else toast('Colle d’abord tes données'); };

/* ---------- 16. Recherche globale ---------- */
const SEARCH = {
  quranReadings: { label: 'Lecture du Coran', icon: 'book', route: () => 'coran', title: r => `${surahName(r.surah)}${r.page ? ' · p. ' + r.page : ''} · ${fmtShort(r.date)}`, extra: r => surahName(r.surah) },
  goals: { label: 'Objectif', icon: 'flag', route: () => 'goals', title: g => g.title },
  sessions: { label: 'Temps d’étude', icon: 'clock', route: () => 'stats', title: s => `${fmtMinutes(s.minutes)} · ${s.category}` },
  events: { label: 'Agenda', icon: 'calendar', route: () => 'agenda', title: e => e.title }
};
function openSearch() {
  const m = openModal({ title: 'Rechercher', wide: true, body: `<div class="search mb">${ic('search')}<input class="input" id="gsearch" placeholder="Une sourate, une leçon, une doua, une note…" autocomplete="off"></div><div class="list" id="gresults"><p class="small muted center">Tape au moins 2 lettres ✨</p></div>` });
  const inp = m.el.querySelector('#gsearch');
  setTimeout(() => inp.focus(), 80);
  inp.addEventListener('input', () => {
    const q = norm(inp.value.trim()), box = m.el.querySelector('#gresults');
    if (q.length < 2) { box.innerHTML = '<p class="small muted center">Tape au moins 2 lettres ✨</p>'; return; }
    const res = [];
    NAV.forEach(g => g.items.forEach(i => { const it = navCfg(i); if (norm(it.label).includes(q)) res.push(`<div class="list-item clickable" style="--c:${it.color}" data-go="${it.id}"><span class="res-thumb" style="--c:${it.color};width:36px;height:36px">${ic(it.icon)}</span><div class="li-main"><div class="li-title">${esc(it.label)}</div><div class="li-sub">Rubrique</div></div></div>`); }));
    for (const n in S.c) {
      const meta = SEARCH[n] || { label: n, icon: 'sparkle', route: () => null, title: x => x.title || x.name || x.text || 'Élément' };
      S.c[n].forEach(it => {
        const hay = norm(Object.values(it).filter(v => typeof v === 'string' || typeof v === 'number').join(' ') + ' ' + (meta.extra ? meta.extra(it) : ''));
        if (hay.includes(q) && res.length < 60) {
          const r = meta.route(it);
          res.push(`<div class="list-item ${r ? 'clickable' : ''}" style="--c:var(--primary)" ${r ? `data-go="${r}"` : ''}><span class="res-thumb" style="width:36px;height:36px">${ic(meta.icon)}</span><div class="li-main"><div class="li-title">${esc(meta.title(it))}</div><div class="li-sub">${esc(meta.label)}${it.date ? ' · ' + fmtShort(it.date) : ''}</div></div></div>`);
        }
      });
    }
    box.innerHTML = res.length ? res.join('') : '<p class="small muted center">Aucun résultat 🌙</p>';
  });
}

/* ---------- 17. Thème & démarrage ---------- */
function applyTheme() {
  const p = S.settings.palette, r = document.documentElement.style;
  r.setProperty('--primary', p.primary); r.setProperty('--accent', p.accent);
  r.setProperty('--bg', p.bg); r.setProperty('--surface', p.surface); r.setProperty('--text', p.text);
  const b = document.body.dataset;
  b.cards = S.settings.cards; b.bars = S.settings.bars; b.density = S.settings.density; b.anim = S.settings.anim;
  $('#brandName').textContent = S.settings.appName || 'Safe Place';
  document.title = S.settings.appName || 'Safe Place';
}
const App = {
  started: false,
  start() {
    if (App.started) return; App.started = true;
    loadData(); applyTheme();
    $('#menuBtn').onclick = () => toggleMenu();
    $('#backdrop').onclick = () => toggleMenu(false);
    $('#searchBtn').onclick = openSearch;
    Hooks.emit('start');
    route(); updateSaveInfo();
    setInterval(() => { if (current.id === 'dashboard' && !$('#modalRoot').children.length && today() !== App.day) { App.day = today(); refresh(); } }, 60000);
    App.day = today();
  }
};
/* Démarre après le chargement de TOUS les blocs JS */
setTimeout(App.start, 0);

/* ===================== FIN DU BLOC 2 ===================== */
/* =========================================================
   SAFE PLACE — Bloc 3 / Mon Coran (lecture, Hifdh, révisions)
   À coller SOUS le bloc 2.
   ========================================================= */

/* ---------- 1. Moteur de révisions espacées (partagé) ---------- */
const REV_RESULTS = [
  ['fail', 'Non maîtrisé', '#E8B4BC'],
  ['hard', 'Quelques difficultés', '#D9B48F'],
  ['good', 'Bien compris', '#A7C7E7'],
  ['perfect', 'Parfaitement maîtrisé', '#A58BC9']
];
const revResult = id => REV_RESULTS.find(r => r[0] === id) || REV_RESULTS[2];
const Reviews = {
  intervals() {
    const iv = (S.settings.intervals || [2, 7, 15, 30]).map(Number).filter(n => n > 0);
    return iv.length ? iv : [2, 7, 15, 30];
  },
  forRef: (type, refId) => DB.all('reviews').find(r => r.type === type && r.refId === refId && !r.done),
  schedule({ type, refId, title, color = '#C3B1E1', from = today(), note = '' }) {
    const ex = Reviews.forRef(type, refId);
    if (ex) return ex;
    const iv = Reviews.intervals();
    return DB.add('reviews', { type, refId, title, color, note, learned: from, step: 0, due: addDays(from, iv[0]), done: false, history: [] });
  },
  rate(r, result, d = today()) {
    const iv = Reviews.intervals();
    r.history = r.history || [];
    r.history.push({ date: d, result, step: r.step || 0 });
    let step = r.step || 0;
    if (result === 'fail') { r.step = 0; r.due = addDays(d, 1); }
    else if (result === 'hard') { r.due = addDays(d, Math.max(1, Math.round((iv[step] || 2) / 2))); }
    else {
      step += result === 'perfect' ? 2 : 1;
      if (step >= iv.length) { r.done = true; r.doneDate = d; r.step = iv.length; }
      else { r.step = step; r.due = addDays(d, Math.max(1, iv[step] - (iv[step - 1] || 0))); }
    }
    r.last = d; r.lastResult = result;
    save();
    Hooks.emit('review', { r, result });
  },
  restart(r) {
    const iv = Reviews.intervals();
    Object.assign(r, { done: false, doneDate: null, step: 0, learned: today(), due: addDays(today(), iv[0]) });
    save();
  }
};

function reviewItemHTML(r) {
  const t = today(), late = !r.done && r.due < t;
  const iv = Reviews.intervals();
  const sub = r.done
    ? `Terminée le ${fmtDate(r.doneDate)} · ${r.history ? r.history.length : 0} révision(s)`
    : `${late ? 'En retard · ' : r.due === t ? 'Aujourd’hui · ' : ''}prévue le ${fmtShort(r.due)} · étape ${Math.min((r.step || 0) + 1, iv.length)}/${iv.length}`;
  const last = r.lastResult ? badge(revResult(r.lastResult)[1], revResult(r.lastResult)[2]) : '';
  return `<div class="list-item" style="--c:${late ? '#E8B4BC' : r.color || '#C3B1E1'}">
    <div class="li-main clickable" data-act="openReview" data-id="${r.id}"><div class="li-title">${esc(r.title)}</div><div class="li-sub">${sub}</div></div>
    ${last}
    ${r.done
      ? `<button class="btn btn-sm btn-soft" data-act="restartReview" data-id="${r.id}">${ic('refresh')} Relancer</button>`
      : `<button class="btn btn-sm btn-primary" data-act="openReview" data-id="${r.id}">Réviser</button>`}
  </div>`;
}
function reviewModal(r) {
  const iv = Reviews.intervals();
  const hist = (r.history || []).slice().reverse();
  openModal({
    title: 'Révision ✨',
    body: `<h3 style="font-size:1.4rem">${esc(r.title)}</h3>
      <p class="small muted">${r.done ? 'Révisions terminées 🤍' : `Révision ${Math.min((r.step || 0) + 1, iv.length)} sur ${iv.length} · prévue le ${fmtDate(r.due)}`}</p>
      ${r.note ? `<p class="small mt-s">${esc(r.note)}</p>` : ''}
      ${r.done ? '' : `<p class="label mt">Comment ça s’est passé ?</p>
      <div class="grid grid-2 mt-s" style="gap:10px">${REV_RESULTS.map(([id, l, c]) => `<button class="btn btn-soft" style="--c:${c}" data-act="rateReview" data-id="${r.id}" data-res="${id}">${l}</button>`).join('')}</div>
      <p class="tiny muted mt-s">Si c’est difficile, la prochaine révision arrive plus vite. Pas de pression 🌸</p>`}
      ${hist.length ? `<div class="divider"></div><p class="label mb">Historique</p><div class="stack" style="gap:6px">${hist.map(h => `<div class="row between small"><span>${fmtDate(h.date)}</span>${badge(revResult(h.result)[1], revResult(h.result)[2])}</div>`).join('')}</div>` : ''}`,
    foot: `<button class="btn btn-danger left" data-act="deleteReview" data-id="${r.id}">${ic('trash')}</button><button class="btn btn-ghost" data-close>Fermer</button>`
  });
}
function closeParentModal(el) { const mw = el.closest('.modal-wrap'); if (mw && mw._close) mw._close(); }
Acts.openReview = el => { const r = DB.get('reviews', el.dataset.id); if (r) reviewModal(r); };
Acts.rateReview = el => {
  const r = DB.get('reviews', el.dataset.id); if (!r) return;
  Reviews.rate(r, el.dataset.res);
  closeParentModal(el);
  toast(r.done ? 'Révisions terminées, machaa Allah 🤍' : el.dataset.res === 'fail' ? 'On la revoit demain, tout doux 🌸' : `Prochaine révision le ${fmtShort(r.due)} ✨`);
  refresh();
};
Acts.restartReview = el => { const r = DB.get('reviews', el.dataset.id); if (r) { Reviews.restart(r); toast('Révisions relancées 🔁'); refresh(); } };
Acts.deleteReview = async el => {
  const id = el.dataset.id;
  closeParentModal(el);
  if (await confirmBox('Supprimer ce cycle de révisions ?')) { DB.remove('reviews', id); toast('Révision supprimée'); refresh(); }
};

/* ---------- 2. Calculs du Coran ---------- */
function quranDone() { return S.quranDone || (S.quranDone = {}); }
function surahCoverage() {
  const map = {};
  DB.all('quranReadings').forEach(r => {
    const n = Number(r.surah), s = surah(n); if (!s) return;
    const m = map[n] || (map[n] = { set: new Set(), count: 0, last: '', pages: 0 });
    m.count++; m.pages += Stats.pages(r);
    if ((r.date || '') > m.last) m.last = r.date || '';
    const a = Number(r.ayahStart), b = Number(r.ayahEnd) || a;
    if (a) for (let i = a; i <= Math.min(b, s.ayahs); i++) m.set.add(i);
  });
  return map;
}
function surahState(n, cov) {
  const s = surah(n), m = cov[n];
  if (quranDone()[n] || (m && m.set.size >= s.ayahs)) return 'done';
  return m ? 'started' : 'none';
}
const SURAH_STATES = { none: ['Pas encore lue', '#CFC4C6'], started: ['Commencée', '#E8B4BC'], done: ['Terminée', '#A58BC9'] };
const QUI = { tab: 'overview', month: monthKey(), surah: '', sf: 'all' };

/* ---------- 3. Petites briques ---------- */
function readingItemHTML(r) {
  const hay = norm(`${surahName(r.surah)} ${r.notes || ''} ${r.page || ''} ${fmtDate(r.date)}`);
  return `<div class="list-item clickable" style="--c:#B48C70" data-act="editReading" data-id="${r.id}" data-hay="${esc(hay)}">
    <span class="res-thumb" style="--c:#B48C70;width:44px;height:44px;font-weight:800;font-size:.78rem">${r.page ? 'p.' + r.page : ic('book')}</span>
    <div class="li-main"><div class="li-title">${esc(surahName(r.surah))}${r.ayahStart ? ` · v. ${r.ayahStart}${r.ayahEnd ? '–' + r.ayahEnd : ''}` : ''}</div>
    <div class="li-sub">${fmtDate(r.date)} · ${Stats.pages(r)} p.${r.minutes ? ' · ' + fmtMinutes(r.minutes) : ''}${r.notes ? ' · ' + esc(String(r.notes).slice(0, 60)) : ''}</div></div>${ic('pen')}</div>`;
}
const _editReadingBase = Acts.editReading;
Acts.editReading = el => { closeParentModal(el); _editReadingBase(el); };
Acts.addReadingOn = el => { closeParentModal(el); readingForm({ date: el.dataset.d }); };
Acts.addReadingSurah = el => { closeParentModal(el); readingForm({ surah: Number(el.dataset.n), ayahStart: 1, ayahEnd: '', page: '' }); };
Acts.coranTab = el => { QUI.tab = el.dataset.tab; refresh(); };
Acts.editQuranGoal = () => formModal({
  title: 'Mon objectif de lecture 🎯',
  values: { quranGoal: S.settings.quranGoal },
  fields: [{ key: 'quranGoal', label: 'Pages par jour', type: 'number', min: 1, max: 604, hint: 'Tu peux le changer quand tu veux, sans culpabiliser 🤍' }],
  onSave: v => { S.settings.quranGoal = Math.max(1, Number(v.quranGoal) || 1); save(); toast('Objectif mis à jour ✨'); refresh(); }
});

function dayModal(d) {
  const rs = Stats.readingsOn(d);
  openModal({
    title: capitalize(fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long' })),
    body: rs.length ? `<p class="small muted mb">${Stats.pagesOn(d)} page(s) lue(s) 🤍</p><div class="list">${rs.map(readingItemHTML).join('')}</div>` : emptyHTML('book', 'Pas de lecture ce jour', 'Tu peux en ajouter une si tu as oublié de la noter.'),
    foot: `<button class="btn btn-ghost" data-close>Fermer</button><button class="btn btn-primary" data-act="addReadingOn" data-d="${d}">${ic('plus')} Ajouter une lecture</button>`
  });
}
Acts.openDay = el => dayModal(el.dataset.d);
Acts.tickDay = el => { const d = el.dataset.d; if (Stats.readingsOn(d).length) dayModal(d); else readingForm({ date: d }); };

/* ---------- 4. Les vues du suivi de lecture ---------- */
const CoranViews = {
  overview() {
    const read = Stats.readPages().size, p = (read / 604) * 100;
    const cov = surahCoverage();
    const started = SURAHS.filter(s => surahState(s.n, cov) === 'started');
    const done = SURAHS.filter(s => surahState(s.n, cov) === 'done');
    const m = monthKey();
    const daysMonth = [...Stats.readDays()].filter(d => d.startsWith(m)).length;
    const week = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6));
    const recent = [...DB.all('quranReadings')].sort(byDateDesc).slice(0, 5);
    const goal = Number(S.settings.quranGoal) || 1;
    return `<div class="card tinted mb" style="--c:#B48C70"><div class="row wrap" style="gap:22px">
        ${ringHTML(p, fmtPct(p), 'du Coran', '#B48C70', 124)}
        <div class="grow" style="min-width:200px">
          <h3 style="font-size:1.5rem">Ma progression globale</h3>
          <p class="small muted mb">${read} page${read > 1 ? 's' : ''} lue${read > 1 ? 's' : ''} sur 604 (mushaf de Médine)</p>
          ${bar(p, '#B48C70', 'thick')}
          <div class="row wrap mt" style="gap:6px">${badge(ic('fire') + ' ' + Stats.streak() + ' j d’affilée', '#E8B4BC')}${badge('Record : ' + Stats.bestStreak() + ' j', '#C3B1E1')}${badge(done.length + ' sourate' + (done.length > 1 ? 's' : '') + ' terminée' + (done.length > 1 ? 's' : ''), '#A58BC9')}</div>
        </div></div></div>
      <div class="grid grid-auto-s mb">
        ${statHTML('book', Stats.pagesInMonth(), 'pages ce mois-ci', '#B48C70')}
        ${statHTML('calendar', daysMonth, 'jours de lecture ce mois', '#A7C7E7')}
        ${statHTML('flower', started.length, 'sourates en cours', '#E8B4BC')}
        ${statHTML('star', done.length, 'sourates terminées', '#A58BC9')}
      </div>
      <div class="grid grid-2">
        <div class="card accent-top" style="--c:#E8B4BC"><div class="card-head"><div class="card-ico">${ic('check')}</div><div class="card-title">Ma semaine</div></div>
          <div class="grid" style="grid-template-columns:repeat(7,minmax(0,1fr));gap:6px">${week.map(d => {
            const pg = Stats.pagesOn(d);
            return `<div class="stack center" style="gap:4px;align-items:center"><span class="tiny muted bold">${capitalize(toDate(d).toLocaleDateString('fr-FR', { weekday: 'short' }).slice(0, 3))}</span>
              <button class="tick ${pg ? 'on' : ''}" style="--c:${pg >= goal ? '#B48C70' : '#E8B4BC'}" data-act="tickDay" data-d="${d}">${ic('check')}</button>
              <span class="tiny muted">${toDate(d).getDate()}</span></div>`;
          }).join('')}</div>
          <p class="tiny muted mt">Touche un jour pour le cocher ou voir tes lectures 🤍</p></div>
        <div class="card accent-top" style="--c:#C98D98"><div class="card-head"><div class="card-ico">${ic('flower')}</div><div class="card-title">Sourates en cours</div></div>
          ${started.length ? `<div class="stack">${started.sort((a, b) => (cov[b.n].last || '').localeCompare(cov[a.n].last || '')).slice(0, 5).map(s => {
            const sz = cov[s.n].set.size, pp = pct(sz, s.ayahs);
            return `<div class="clickable" data-act="openSurah" data-n="${s.n}"><div class="progress-label"><span>${s.n}. ${esc(s.name)}</span><span>${sz}/${s.ayahs} v.</span></div>${bar(pp, '#C98D98')}</div>`;
          }).join('')}</div>` : emptyHTML('flower', 'Aucune sourate en cours', 'Note une lecture avec ses versets pour suivre ta progression.')}</div>
      </div>
      <h3 class="section-title">${ic('clock')} Dernières lectures</h3>
      ${recent.length ? `<div class="list">${recent.map(readingItemHTML).join('')}</div>` : `<div class="card">${emptyHTML('book', 'Aucune lecture', 'Ta première lecture t’attend 🌙', `<button class="btn btn-primary" data-act="addReading">${ic('plus')} Noter une lecture</button>`)}</div>`}`;
  },

  history() {
    let list = [...DB.all('quranReadings')].sort(byDateDesc);
    if (QUI.surah) list = list.filter(r => String(r.surah) === String(QUI.surah));
    const groups = {};
    list.forEach(r => { const k = (r.date || '').slice(0, 7); (groups[k] = groups[k] || []).push(r); });
    return `<div class="card mb"><div class="field-row">
        <div class="field"><label>Rechercher</label><div class="search">${ic('search')}<input class="input" placeholder="Sourate, note, page…" data-input="filterHistory"></div></div>
        <div class="field"><label>Sourate</label><select class="input" data-change="histSurah"><option value="">Toutes les sourates</option>${surahOptions().map(([v, l]) => `<option value="${v}" ${String(QUI.surah) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>
      </div><p class="tiny muted">${list.length} lecture${list.length > 1 ? 's' : ''} · touche une lecture pour la modifier ou la supprimer</p></div>
      <div id="histList">${Object.keys(groups).length ? Object.entries(groups).map(([k, rs]) => `
        <h3 class="section-title" style="text-transform:capitalize">${ic('calendar')} ${k ? toDate(k + '-01').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }) : 'Sans date'} <span class="tag">${rs.reduce((a, r) => a + Stats.pages(r), 0)} p.</span></h3>
        <div class="list">${rs.map(readingItemHTML).join('')}</div>`).join('') : `<div class="card">${emptyHTML('book', 'Aucune lecture trouvée', '')}</div>`}</div>`;
  },

  calendar() {
    const mk = QUI.month, first = mk + '-01', start = startOfWeek(first), t = today();
    const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i));
    const days = [...Stats.readDays()].filter(d => d.startsWith(mk)).length;
    return `<div class="card">
      <div class="cal-head"><button class="icon-btn" data-act="coranMonth" data-dir="-1">${ic('chevL')}</button>
        <h3>${toDate(first).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</h3>
        <button class="icon-btn" data-act="coranMonth" data-dir="1">${ic('chevR')}</button></div>
      <div class="row wrap mb" style="gap:6px">${badge(Stats.pagesInMonth(mk) + ' pages', '#B48C70')}${badge(days + ' jour' + (days > 1 ? 's' : '') + ' de lecture', '#E8B4BC')}</div>
      <div class="cal-grid">${['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(d => `<div class="cal-dow">${d}</div>`).join('')}
      ${cells.map(d => {
        const pg = Stats.pagesOn(d), lvl = pg >= 5 ? 4 : pg >= 3 ? 3 : pg >= 2 ? 2 : pg >= 1 ? 1 : 0;
        return `<div class="cal-day ${d.slice(0, 7) !== mk ? 'out' : ''} ${d === t ? 'today' : ''} ${lvl ? 'lvl' + lvl : ''}" style="--c:#C98D98" data-act="openDay" data-d="${d}"><span>${toDate(d).getDate()}</span>${pg ? `<span class="tiny">${pg} p.</span>` : ''}</div>`;
      }).join('')}</div>
      <p class="tiny muted mt">Plus la couleur est foncée, plus tu as lu ce jour-là 🌸</p></div>`;
  },

  surahs() {
    const cov = surahCoverage();
    const hif = {}; DB.all('hifdh').forEach(h => { hif[h.surah] = h; });
    const taf = {}; DB.all('tafsir').forEach(x => { taf[x.surah] = x; });
    const counts = { all: 114, none: 0, started: 0, done: 0 };
    SURAHS.forEach(s => counts[surahState(s.n, cov)]++);
    const list = SURAHS.filter(s => QUI.sf === 'all' || surahState(s.n, cov) === QUI.sf);
    const chips = [['all', 'Toutes'], ['started', 'Commencées'], ['done', 'Terminées'], ['none', 'Pas encore lues']];
    return `<div class="card mb"><div class="search mb">${ic('search')}<input class="input" placeholder="Chercher une sourate…" data-input="filterSurahs"></div>
      <div class="chips">${chips.map(([id, l]) => `<button class="chip ${QUI.sf === id ? 'active' : ''}" data-act="surahFilter" data-f="${id}">${l} · ${counts[id]}</button>`).join('')}</div></div>
      <div class="list" id="surahList">${list.map(s => {
        const st = surahState(s.n, cov), m = cov[s.n], sz = st === 'done' ? s.ayahs : m ? m.set.size : 0;
        return `<div class="list-item clickable" style="--c:${SURAH_STATES[st][1]}" data-act="openSurah" data-n="${s.n}" data-hay="${esc(norm(s.n + ' ' + s.name))}">
          <span class="res-thumb" style="--c:${SURAH_STATES[st][1]};width:40px;height:40px;font-weight:800">${s.n}</span>
          <div class="li-main"><div class="li-title">${esc(s.name)}</div>
          <div class="li-sub">${s.ayahs} versets${m ? ` · ${m.count} lecture${m.count > 1 ? 's' : ''}` : ''}${hif[s.n] ? ' · 💗 Hifdh' : ''}${taf[s.n] ? ' · ✒️ Tafsir' : ''}</div>
          ${st !== 'none' ? `<div class="mt-s">${bar(pct(sz, s.ayahs), SURAH_STATES[st][1], 'thin')}</div>` : ''}</div>
          ${badge(SURAH_STATES[st][0], SURAH_STATES[st][1])}</div>`;
      }).join('') || `<div class="card">${emptyHTML('book', 'Aucune sourate ici', '')}</div>`}</div>`;
  },

  pages() {
    const set = Stats.readPages(), p = (set.size / 604) * 100;
    let html = '';
    for (let i = 1; i <= 604; i++) html += `<div class="mini ${set.has(i) ? 'on' : ''}" style="--c:#B48C70" title="Page ${i}"></div>`;
    return `<div class="card"><div class="card-head"><div class="card-ico" style="--c:#B48C70">${ic('grid')}</div><div class="card-title">Mes 604 pages</div>${badge(set.size + '/604', '#B48C70')}</div>
      ${bar(p, '#B48C70')}<p class="tiny muted mt-s mb">Chaque case est une page. Elles se colorient quand tu notes une lecture avec son numéro de page 🤍</p>
      <div class="mini-grid">${html}</div></div>`;
  }
};
Acts.coranMonth = el => { const d = toDate(QUI.month + '-01'); d.setMonth(d.getMonth() + Number(el.dataset.dir)); QUI.month = isoOf(d).slice(0, 7); refresh(); };
Acts.histSurah = el => { QUI.surah = el.value; refresh(); };
Acts.surahFilter = el => { QUI.sf = el.dataset.f; refresh(); };
function filterByHay(container, value) {
  const q = norm(value.trim());
  if (!container) return;
  $$('[data-hay]', container).forEach(x => { x.style.display = !q || x.dataset.hay.includes(q) ? '' : 'none'; });
}
Acts.filterHistory = el => filterByHay($('#histList'), el.value);
Acts.filterSurahs = el => filterByHay($('#surahList'), el.value);

/* Fiche d'une sourate (lecture + liens Hifdh & Tafsir) */
Acts.openSurah = el => {
  const n = Number(el.dataset.n), s = surah(n); if (!s) return;
  closeParentModal(el);
  const cov = surahCoverage(), m = cov[n], st = surahState(n, cov);
  const rs = DB.all('quranReadings').filter(r => Number(r.surah) === n).sort(byDateDesc);
  const h = DB.all('hifdh').find(x => Number(x.surah) === n);
  const t = DB.all('tafsir').find(x => Number(x.surah) === n);
  let verses = '';
  for (let i = 1; i <= s.ayahs; i++) verses += `<div class="verse ${(m && m.set.has(i)) || quranDone()[n] ? 'mem' : ''}" style="--c:#B48C70;display:grid;place-items:center">${i}</div>`;
  openModal({
    title: `${s.n}. ${esc(s.name)}`, wide: true,
    body: `<div class="row wrap mb" style="gap:6px">${badge(SURAH_STATES[st][0], SURAH_STATES[st][1])}${badge(s.ayahs + ' versets', '#A7C7E7')}${m ? badge(m.pages + ' p. lues', '#B48C70') : ''}</div>
      <div class="row wrap mb">
        ${h ? `<button class="btn btn-sm btn-soft" style="--c:#C98D98" data-go="hifdh/${h.id}">${ic('heart')} Ma mémorisation</button>` : `<button class="btn btn-sm btn-soft" style="--c:#C98D98" data-act="hifdhFromSurah" data-n="${n}">${ic('heart')} Ajouter à ma mémorisation</button>`}
        ${t ? `<button class="btn btn-sm btn-soft" style="--c:#B48C70" data-go="tafsir/${t.id}">${ic('quill')} Ma fiche tafsir</button>` : ''}
        <button class="btn btn-sm btn-ghost" data-act="toggleSurahDone" data-n="${n}">${ic('check')} ${quranDone()[n] ? 'Retirer « terminée »' : 'Marquer comme terminée'}</button>
      </div>
      <p class="label mb">Versets lus</p><div class="verse-grid mb">${verses}</div>
      <p class="label mb">Mes lectures (${rs.length})</p>
      ${rs.length ? `<div class="list">${rs.map(readingItemHTML).join('')}</div>` : '<p class="small muted">Aucune lecture pour cette sourate.</p>'}`,
    foot: `<button class="btn btn-ghost" data-close>Fermer</button><button class="btn btn-primary" data-act="addReadingSurah" data-n="${n}">${ic('plus')} Noter une lecture</button>`
  });
};
Acts.toggleSurahDone = el => {
  const n = el.dataset.n, d = quranDone();
  if (d[n]) delete d[n]; else d[n] = today();
  save(); closeParentModal(el); toast(d[n] ? 'Sourate terminée 🤍' : 'Modifié'); refresh();
};

Pages.coran = {
  title: () => 'Suivi de lecture',
  render() {
    const tabs = [['overview', 'Aperçu'], ['history', 'Historique'], ['calendar', 'Calendrier'], ['surahs', 'Sourates'], ['pages', 'Pages']];
    const g = S.settings.quranGoal;
    return `<div class="page-head"><div><h2 class="page-title">Mon Coran</h2><p class="page-sub">Mon objectif : ${g} page${g > 1 ? 's' : ''} par jour · aujourd’hui ${Stats.pagesOn(today())} p.</p></div>
      <div class="row wrap"><button class="btn" data-act="editQuranGoal">${ic('target')} Objectif</button><button class="btn btn-primary" data-act="addReading">${ic('plus')} Lecture</button></div></div>
      <div class="tabs mb">${tabs.map(([id, l]) => `<button class="tab ${QUI.tab === id ? 'active' : ''}" data-act="coranTab" data-tab="${id}">${l}</button>`).join('')}</div>
      ${(CoranViews[QUI.tab] || CoranViews.overview)()}`;
  }
};

/* ---------- 5. Mémorisation (Hifdh) ---------- */
const HIFDH_STATUS = [['todo', 'À apprendre', '#A7C7E7'], ['learning', 'En cours de mémorisation', '#C98D98'], ['memorized', 'Mémorisé · à consolider', '#A58BC9']];
const LEVELS = [['beginner', 'Débutant', '#CFC4C6'], ['learning', 'En cours d’apprentissage', '#A7C7E7'], ['almost', 'Presque maîtrisé', '#C3B1E1'], ['mastered', 'Maîtrisé', '#A58BC9'], ['review', 'À revoir', '#E8B4BC']];
const hStatus = id => HIFDH_STATUS.find(x => x[0] === id) || HIFDH_STATUS[0];
const level = id => LEVELS.find(x => x[0] === id) || LEVELS[0];
const HUI = { mode: 'mem', filter: 'all' };
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

function hTarget(h) { const s = surah(h.surah); return h.target && h.target.length ? h.target : range(1, s ? s.ayahs : 0); }
function hMemCount(h) { const t = new Set(hTarget(h)); return (h.mem || []).filter(v => t.has(v)).length; }
function memVersesTotal() { return DB.all('hifdh').reduce((a, h) => a + (h.mem || []).length, 0); }
function partTitle(h, p) { return `${surahName(h.surah)} · v. ${p.ayahStart}${p.ayahEnd && p.ayahEnd !== p.ayahStart ? '–' + p.ayahEnd : ''}`; }
function hifdhAuto(h) {
  const t = hTarget(h), mem = new Set(h.mem || []);
  const all = t.length > 0 && t.every(v => mem.has(v));
  let st = h.status || 'todo';
  if (all) st = 'memorized';
  else if (st === 'memorized') st = 'learning';
  else if (mem.size && st === 'todo') st = 'learning';
  if (st !== h.status) { h.status = st; if (st === 'memorized') toast('Machaa Allah, sourate mémorisée 🤍'); }
  if (mem.size && !h.start) h.start = today();
}
function setMem(h, arr) { h.mem = [...new Set(arr.map(Number))].sort((a, b) => a - b); hifdhAuto(h); h.updated = new Date().toISOString(); save(); }

function hifdhForm(h = {}) {
  const isNew = !h.id;
  formModal({
    title: isNew ? 'Nouvelle sourate à mémoriser 💗' : 'Modifier',
    values: { surah: 1, status: 'todo', start: today(), color: '#C98D98', ...h },
    fields: [
      ...(isNew ? [{ key: 'surah', label: 'Sourate', type: 'select', options: surahOptions(), required: true }] : []),
      { row: [{ key: 'status', label: 'Statut', type: 'select', options: HIFDH_STATUS.map(x => [x[0], x[1]]) }, { key: 'start', label: 'Début de mémorisation', type: 'date' }] },
      { key: 'notes', label: 'Notes personnelles', type: 'textarea', rows: 3, placeholder: 'Ma méthode, mon récitateur de référence…' },
      { key: 'color', label: 'Couleur', type: 'color' }
    ],
    onSave: v => {
      if (isNew) {
        v.surah = Number(v.surah);
        const ex = DB.all('hifdh').find(x => Number(x.surah) === v.surah);
        if (ex) { toast('Cette sourate est déjà dans ta mémorisation'); setTimeout(() => go('hifdh/' + ex.id), 50); return; }
        const it = DB.add('hifdh', { ...v, target: [], mem: [] });
        toast('Sourate ajoutée 💗'); setTimeout(() => go('hifdh/' + it.id), 50);
      } else { DB.update('hifdh', h.id, v); toast('Modifié ✨'); refresh(); }
    },
    onDelete: isNew ? null : () => {
      DB.all('hifdhParts').filter(p => p.hifdhId === h.id).forEach(p => { DB.all('reviews').filter(r => r.refId === p.id).forEach(r => DB.remove('reviews', r.id)); DB.remove('hifdhParts', p.id); });
      DB.all('reviews').filter(r => r.refId === h.id).forEach(r => DB.remove('reviews', r.id));
      DB.remove('hifdh', h.id); toast('Supprimée'); go('hifdh');
    }
  });
}
Acts.addHifdh = () => hifdhForm();
Acts.editHifdh = el => hifdhForm(DB.get('hifdh', el.dataset.id));
Acts.hifdhFromSurah = el => {
  const n = Number(el.dataset.n);
  closeParentModal(el);
  const ex = DB.all('hifdh').find(x => Number(x.surah) === n);
  if (ex) { go('hifdh/' + ex.id); return; }
  const it = DB.add('hifdh', { surah: n, status: 'todo', start: today(), color: '#C98D98', target: [], mem: [], notes: '' });
  toast('Ajoutée à ta mémorisation 💗'); go('hifdh/' + it.id);
};
Acts.hifdhFilter = el => { HUI.filter = el.dataset.f; refresh(); };
Acts.hifdhMode = el => { HUI.mode = el.dataset.mode; refresh(); };
Acts.toggleVerse = el => {
  const h = DB.get('hifdh', el.dataset.id); if (!h) return;
  const v = Number(el.dataset.v);
  if (HUI.mode === 'mem') {
    const s = new Set(h.mem || []); s.has(v) ? s.delete(v) : s.add(v); setMem(h, [...s]);
  } else {
    const s = new Set(h.target || []); s.has(v) ? s.delete(v) : s.add(v);
    h.target = [...s].sort((a, b) => a - b); hifdhAuto(h); save();
  }
  refresh();
};
Acts.hifdhAll = el => {
  const h = DB.get('hifdh', el.dataset.id); if (!h) return;
  const all = el.dataset.what === 'all';
  if (HUI.mode === 'mem') setMem(h, all ? hTarget(h) : []);
  else { h.target = all ? range(1, surah(h.surah).ayahs) : []; hifdhAuto(h); save(); }
  refresh();
};

function partForm(h, p = {}) {
  const isNew = !p.id, max = surah(h.surah).ayahs;
  formModal({
    title: isNew ? 'Nouveau passage' : 'Modifier le passage',
    values: { ayahStart: 1, ayahEnd: Math.min(max, 5), level: 'beginner', start: today(), markMem: false, schedule: true, ...p },
    fields: [
      { row: [{ key: 'ayahStart', label: 'Du verset', type: 'number', min: 1, max, required: true }, { key: 'ayahEnd', label: 'Au verset', type: 'number', min: 1, max, required: true }] },
      { row: [{ key: 'level', label: 'Niveau de maîtrise', type: 'select', options: LEVELS.map(l => [l[0], l[1]]) }, { key: 'start', label: 'Date de début', type: 'date' }] },
      { key: 'notes', label: 'Notes', type: 'textarea', rows: 2, placeholder: 'Passages qui se ressemblent, astuces…' },
      ...(isNew ? [
        { key: 'markMem', label: 'Mémorisation', type: 'switch', text: 'Marquer ces versets comme mémorisés' },
        { key: 'schedule', label: 'Révisions', type: 'switch', text: `Programmer les révisions (J+${Reviews.intervals().join(', J+')})` }
      ] : [])
    ],
    onSave: v => {
      const a = Number(v.ayahStart), b = Number(v.ayahEnd);
      if (!a || !b || a > b || b > max) { toast(`Choisis des versets entre 1 et ${max}`); return false; }
      const data = { ayahStart: a, ayahEnd: b, level: v.level, start: v.start, notes: v.notes };
      if (isNew) {
        const part = DB.add('hifdhParts', { ...data, hifdhId: h.id });
        if (v.markMem) setMem(h, [...(h.mem || []), ...range(a, b)]);
        if (v.schedule) Reviews.schedule({ type: 'hifdh', refId: part.id, title: partTitle(h, part), color: h.color || '#C98D98', from: v.start || today() });
        toast('Passage ajouté 💗');
      } else {
        DB.update('hifdhParts', p.id, data);
        const r = Reviews.forRef('hifdh', p.id); if (r) { r.title = partTitle(h, { ...p, ...data }); save(); }
        toast('Modifié ✨');
      }
      refresh();
    },
    onDelete: isNew ? null : () => {
      DB.all('reviews').filter(r => r.refId === p.id).forEach(r => DB.remove('reviews', r.id));
      DB.remove('hifdhParts', p.id); toast('Passage supprimé'); refresh();
    }
  });
}
Acts.addPart = el => { const h = DB.get('hifdh', el.dataset.id); if (h) partForm(h); };
Acts.editPart = el => { const p = DB.get('hifdhParts', el.dataset.id); const h = p && DB.get('hifdh', p.hifdhId); if (h) partForm(h, p); };
Acts.schedulePart = el => {
  const p = DB.get('hifdhParts', el.dataset.id), h = p && DB.get('hifdh', p.hifdhId); if (!h) return;
  const r = Reviews.schedule({ type: 'hifdh', refId: p.id, title: partTitle(h, p), color: h.color || '#C98D98' });
  toast(`Première révision le ${fmtShort(r.due)} ✨`); refresh();
};
Acts.scheduleSurah = el => {
  const h = DB.get('hifdh', el.dataset.id); if (!h) return;
  const r = Reviews.schedule({ type: 'hifdh', refId: h.id, title: `${surahName(h.surah)} (sourate entière)`, color: h.color || '#C98D98' });
  toast(`Première révision le ${fmtShort(r.due)} ✨`); refresh();
};
Acts.setPartLevel = el => { DB.update('hifdhParts', el.dataset.id, { level: el.value }); toast('Niveau mis à jour'); refresh(); };

/* Quand on note une révision du Coran, le niveau du passage s’actualise */
Hooks.on('review', ({ r, result }) => {
  if (r.type !== 'hifdh') return;
  const p = DB.get('hifdhParts', r.refId); if (!p) return;
  const map = { fail: 'review', hard: 'learning', good: p.level === 'mastered' ? 'mastered' : 'almost', perfect: 'mastered' };
  p.level = map[result] || p.level; p.lastReview = today(); save();
});

function hifdhCardHTML(h) {
  const s = surah(h.surah), t = hTarget(h), mem = hMemCount(h), p = pct(mem, t.length), st = hStatus(h.status);
  const parts = DB.all('hifdhParts').filter(x => x.hifdhId === h.id).length;
  return `<div class="card clickable accent-top" style="--c:${h.color || '#C98D98'}" data-go="hifdh/${h.id}">
    <div class="card-head"><div class="card-ico">${ic('heart')}</div><div class="card-title">${s.n}. ${esc(s.name)}</div></div>
    <div class="row wrap mb" style="gap:6px">${badge(st[1], st[2])}${parts ? badge(parts + ' passage' + (parts > 1 ? 's' : ''), '#C3B1E1') : ''}</div>
    <div class="progress-label"><span>${mem}/${t.length} versets</span><span>${p}%</span></div>${bar(p, h.color || '#C98D98')}
    ${h.start ? `<p class="tiny muted mt-s">Depuis le ${fmtDate(h.start)}</p>` : ''}</div>`;
}

Pages.hifdh = {
  title: p => (p && DB.get('hifdh', p) ? surahName(DB.get('hifdh', p).surah) : 'Mémorisation du Coran'),
  render(param) { return param ? hifdhDetail(param) : hifdhList(); }
};
function hifdhList() {
  const all = DB.all('hifdh'), total = memVersesTotal(), p = (total / 6236) * 100;
  const parts = DB.all('hifdhParts');
  const by = id => all.filter(h => (h.status || 'todo') === id).sort((a, b) => a.surah - b.surah);
  const chips = [['all', 'Tout'], ...HIFDH_STATUS.map(x => [x[0], x[1]])];
  const sections = (HUI.filter === 'all' ? HIFDH_STATUS : HIFDH_STATUS.filter(x => x[0] === HUI.filter)).map(([id, l, c]) => {
    const list = by(id);
    return `<h3 class="section-title"><span class="dot" style="--c:${c}"></span> ${l} <span class="tag">${list.length}</span></h3>
      ${list.length ? `<div class="grid grid-auto">${list.map(hifdhCardHTML).join('')}</div>` : '<p class="small muted">Rien ici pour l’instant 🌙</p>'}`;
  }).join('');
  return `<div class="page-head"><div><h2 class="page-title">Mémorisation</h2><p class="page-sub">Mon Hifdh, verset après verset 💗</p></div>
    <button class="btn btn-primary" data-act="addHifdh">${ic('plus')} Sourate</button></div>
    <div class="card tinted mb" style="--c:#C98D98"><div class="row wrap" style="gap:22px">
      ${ringHTML(p, fmtPct(p), `${total} versets`, '#C98D98', 120)}
      <div class="grow" style="min-width:200px"><h3 style="font-size:1.5rem">Ma progression globale</h3>
        <p class="small muted mb">${total} verset${total > 1 ? 's' : ''} mémorisé${total > 1 ? 's' : ''} sur 6236</p>${bar(p, '#C98D98', 'thick')}
        <div class="row wrap mt" style="gap:6px">${HIFDH_STATUS.map(([id, l, c]) => badge(`${by(id).length} · ${l}`, c)).join('')}</div></div></div></div>
    <div class="grid grid-auto-s mb">
      ${statHTML('heart', all.length, 'sourates suivies', '#C98D98')}
      ${statHTML('star', parts.filter(x => x.level === 'mastered').length, 'passages maîtrisés', '#A58BC9')}
      ${statHTML('refresh', parts.filter(x => x.level === 'review').length, 'passages à revoir', '#E8B4BC')}
      ${statHTML('sparkle', Stats.dueReviews().filter(r => r.type === 'hifdh').length, 'révisions à faire', '#C3B1E1')}
    </div>
    <div class="chips">${chips.map(([id, l]) => `<button class="chip ${HUI.filter === id ? 'active' : ''}" data-act="hifdhFilter" data-f="${id}">${l}</button>`).join('')}</div>
    ${all.length ? sections : `<div class="card mt">${emptyHTML('heart', 'Commence ta mémorisation', 'Ajoute une sourate, choisis les versets à apprendre et suis ta progression.', `<button class="btn btn-primary" data-act="addHifdh">${ic('plus')} Ajouter une sourate</button>`)}</div>`}`;
}
function hifdhDetail(id) {
  const h = DB.get('hifdh', id);
  if (!h) return emptyHTML('heart', 'Sourate introuvable', '', `<button class="btn btn-primary" data-go="hifdh">Retour</button>`);
  const s = surah(h.surah), col = h.color || '#C98D98';
  const t = hTarget(h), mem = new Set(h.mem || []), explicit = new Set(h.target || []);
  const memN = hMemCount(h), p = pct(memN, t.length), st = hStatus(h.status);
  const parts = DB.all('hifdhParts').filter(x => x.hifdhId === h.id).sort((a, b) => a.ayahStart - b.ayahStart);
  const surahRev = Reviews.forRef('hifdh', h.id);
  const taf = DB.all('tafsir').find(x => Number(x.surah) === Number(h.surah));
  let verses = '';
  for (let i = 1; i <= s.ayahs; i++) verses += `<button class="verse ${mem.has(i) ? 'mem' : explicit.has(i) ? 'sel' : ''}" style="--c:${col}" data-act="toggleVerse" data-id="${h.id}" data-v="${i}">${i}</button>`;
  return `<div class="row wrap mb"><button class="btn btn-sm btn-ghost" data-go="hifdh">${ic('chevL')} Mémorisation</button></div>
    <div class="card tinted mb" style="--c:${col}"><div class="row wrap" style="gap:22px">
      ${ringHTML(p, p + '%', `${memN}/${t.length} v.`, col, 116)}
      <div class="grow" style="min-width:200px">
        <h2 class="page-title">${s.n}. ${esc(s.name)}</h2>
        <div class="row wrap mt-s" style="gap:6px">${badge(st[1], st[2])}${badge(s.ayahs + ' versets', '#A7C7E7')}${h.start ? badge('Depuis le ' + fmtShort(h.start), '#E2CDB5') : ''}</div>
        <div class="row wrap mt">
          <button class="btn btn-sm" data-act="editHifdh" data-id="${h.id}">${ic('pen')} Modifier</button>
          <button class="btn btn-sm btn-soft" style="--c:#B48C70" data-act="openSurah" data-n="${s.n}">${ic('book')} Mes lectures</button>
          ${taf ? `<button class="btn btn-sm btn-soft" style="--c:#B48C70" data-go="tafsir/${taf.id}">${ic('quill')} Tafsir</button>` : ''}
          ${surahRev ? `<button class="btn btn-sm btn-soft" style="--c:#C3B1E1" data-act="openReview" data-id="${surahRev.id}">${ic('sparkle')} Révision le ${fmtShort(surahRev.due)}</button>` : `<button class="btn btn-sm btn-soft" style="--c:#C3B1E1" data-act="scheduleSurah" data-id="${h.id}">${ic('sparkle')} Programmer les révisions</button>`}
        </div></div></div></div>

    <div class="card mb"><div class="card-head"><div class="card-ico" style="--c:${col}">${ic('grid')}</div><div class="card-title">Mes versets</div></div>
      <div class="tabs mb"><button class="tab ${HUI.mode === 'mem' ? 'active' : ''}" data-act="hifdhMode" data-mode="mem">Je marque : mémorisés</button><button class="tab ${HUI.mode === 'sel' ? 'active' : ''}" data-act="hifdhMode" data-mode="sel">Je marque : à apprendre</button></div>
      <p class="tiny muted mb">${HUI.mode === 'mem' ? 'Touche un verset pour le marquer comme mémorisé.' : 'Choisis les versets que tu veux apprendre. Si tu n’en choisis aucun, c’est toute la sourate.'} · <span class="dot" style="--c:${col}"></span> mémorisé · <span class="dot" style="--c:color-mix(in srgb,${col} 35%,white)"></span> à apprendre</p>
      <div class="verse-grid">${verses}</div>
      <div class="row wrap mt"><button class="btn btn-sm btn-soft" style="--c:${col}" data-act="hifdhAll" data-id="${h.id}" data-what="all">Tout cocher</button><button class="btn btn-sm btn-ghost" data-act="hifdhAll" data-id="${h.id}" data-what="none">Tout effacer</button></div></div>

    <div class="row between"><h3 class="section-title">${ic('flower')} Mes passages</h3><button class="btn btn-sm btn-primary" data-act="addPart" data-id="${h.id}">${ic('plus')} Passage</button></div>
    ${parts.length ? `<div class="list">${parts.map(x => {
      const lv = level(x.level), r = Reviews.forRef('hifdh', x.id);
      return `<div class="list-item wrap" style="--c:${lv[2]}">
        <div class="li-main clickable" data-act="editPart" data-id="${x.id}"><div class="li-title">Versets ${x.ayahStart}${x.ayahEnd !== x.ayahStart ? '–' + x.ayahEnd : ''}</div>
        <div class="li-sub">${x.start ? 'Commencé le ' + fmtShort(x.start) : ''}${x.lastReview ? ' · révisé le ' + fmtShort(x.lastReview) : ''}${x.notes ? ' · ' + esc(String(x.notes).slice(0, 50)) : ''}</div></div>
        <select class="input" style="width:auto;padding:7px 34px 7px 10px;font-size:.8rem" data-change="setPartLevel" data-id="${x.id}">${LEVELS.map(l => `<option value="${l[0]}" ${l[0] === x.level ? 'selected' : ''}>${l[1]}</option>`).join('')}</select>
        ${r ? `<button class="btn btn-sm btn-soft" style="--c:#C3B1E1" data-act="openReview" data-id="${r.id}">${r.due <= today() ? 'Réviser' : fmtShort(r.due)}</button>` : `<button class="btn btn-sm btn-ghost" data-act="schedulePart" data-id="${x.id}">${ic('sparkle')} Révisions</button>`}
      </div>`;
    }).join('')}</div>` : `<div class="card">${emptyHTML('flower', 'Aucun passage', 'Découpe ta sourate en petits passages pour suivre ton niveau sur chacun.')}</div>`}

    ${h.notes ? `<h3 class="section-title">${ic('pen')} Mes notes</h3><div class="card"><p style="white-space:pre-wrap">${esc(h.notes)}</p></div>` : ''}`;
}

/* ---------- 6. Mes révisions du Coran ---------- */
const RUI = { tab: 'today' };
Acts.revTab = el => { RUI.tab = el.dataset.tab; refresh(); };

function coranSessionForm(ev = {}) {
  const isNew = !ev.id;
  formModal({
    title: isNew ? 'Planifier une séance 🔁' : 'Modifier la séance',
    values: { title: 'Révision du Coran', date: today(), start: '18:00', end: '18:30', color: '#A7C7E7', hifdhId: '', ...ev },
    fields: [
      { key: 'title', label: 'Titre', required: true },
      { row: [{ key: 'date', label: 'Date', type: 'date', required: true }, { key: 'start', label: 'Début', type: 'time' }, { key: 'end', label: 'Fin', type: 'time' }] },
      { key: 'hifdhId', label: 'Sourate concernée', type: 'select', options: [['', '— Aucune en particulier —'], ...DB.all('hifdh').sort((a, b) => a.surah - b.surah).map(h => [h.id, `${h.surah}. ${surahName(h.surah)}`])] },
      { key: 'desc', label: 'Description', type: 'textarea', rows: 2 },
      { key: 'color', label: 'Couleur', type: 'color' }
    ],
    onSave: v => {
      if (v.start && v.end && v.end < v.start) { toast('L’heure de fin doit venir après le début'); return false; }
      const data = { ...v, category: 'Révision du Coran', kind: 'coranrev' };
      if (isNew) DB.add('events', { ...data, done: false }); else DB.update('events', ev.id, data);
      toast(isNew ? 'Séance ajoutée à ton agenda 📅' : 'Séance modifiée ✨'); refresh();
    },
    onDelete: isNew ? null : () => { DB.remove('events', ev.id); toast('Séance supprimée'); refresh(); }
  });
}
Acts.addCoranSession = () => coranSessionForm();
Acts.editCoranSession = el => coranSessionForm(DB.get('events', el.dataset.id));
Acts.toggleEventDone = el => { const e = DB.get('events', el.dataset.id); if (e) { DB.update('events', e.id, { done: !e.done }); if (!e.done) toast('Séance faite, bravo 🤍'); refresh(); } };

Pages.coranrev = {
  title: () => 'Mes révisions du Coran',
  render() {
    const t = today();
    const all = DB.all('reviews').filter(r => r.type === 'hifdh');
    const late = all.filter(r => !r.done && r.due < t).sort((a, b) => a.due.localeCompare(b.due));
    const dueT = all.filter(r => !r.done && r.due === t);
    const upcoming = all.filter(r => !r.done && r.due > t).sort((a, b) => a.due.localeCompare(b.due));
    const done = all.filter(r => r.done).sort((a, b) => (b.doneDate || '').localeCompare(a.doneDate || ''));
    const sessions = DB.all('events').filter(e => e.kind === 'coranrev').sort(byDateAsc);
    const nextSessions = sessions.filter(e => e.date >= t).slice(0, 6);
    const unscheduled = DB.all('hifdhParts').filter(p => !DB.all('reviews').some(r => r.refId === p.id) && ['almost', 'mastered', 'review'].includes(p.level));
    const tabs = [['today', `À faire · ${late.length + dueT.length}`], ['upcoming', `À venir · ${upcoming.length}`], ['done', `Terminées · ${done.length}`]];
    let listHTML;
    if (RUI.tab === 'upcoming') listHTML = upcoming.length ? upcoming.map(reviewItemHTML).join('') : emptyHTML('calendar', 'Rien de prévu', 'Programme des révisions depuis tes passages mémorisés.');
    else if (RUI.tab === 'done') listHTML = done.length ? done.map(reviewItemHTML).join('') : emptyHTML('star', 'Pas encore de cycle terminé', 'Ça viendra in cha Allah 🤍');
    else listHTML = late.length + dueT.length ? [...late, ...dueT].map(reviewItemHTML).join('') : emptyHTML('sparkle', 'Tout est à jour 🌸', upcoming[0] ? `Prochaine révision le ${fmtDate(upcoming[0].due)}.` : 'Aucune révision prévue pour le moment.');
    return `<div class="page-head"><div><h2 class="page-title">Révisions du Coran</h2><p class="page-sub">Consolider ce que j’ai appris, en douceur</p></div>
      <div class="row wrap"><button class="btn" data-go="hifdh">${ic('heart')} Mémorisation</button><button class="btn btn-primary" data-act="addCoranSession">${ic('calendar')} Planifier une séance</button></div></div>
      <div class="grid grid-auto-s mb">
        ${statHTML('fire', late.length, 'en retard', '#E8B4BC')}
        ${statHTML('sparkle', dueT.length, 'aujourd’hui', '#C3B1E1')}
        ${statHTML('calendar', upcoming.length, 'à venir', '#A7C7E7')}
        ${statHTML('star', done.length, 'cycles terminés', '#A58BC9')}
      </div>
      <div class="tabs mb">${tabs.map(([id, l]) => `<button class="tab ${RUI.tab === id ? 'active' : ''}" data-act="revTab" data-tab="${id}">${l}</button>`).join('')}</div>
      <div class="list">${listHTML}</div>

      ${unscheduled.length ? `<h3 class="section-title">${ic('heart')} Passages sans révisions programmées</h3>
      <div class="list">${unscheduled.map(p => { const h = DB.get('hifdh', p.hifdhId); if (!h) return ''; const lv = level(p.level);
        return `<div class="list-item" style="--c:${lv[2]}"><div class="li-main clickable" data-go="hifdh/${h.id}"><div class="li-title">${esc(partTitle(h, p))}</div><div class="li-sub">${lv[1]}</div></div><button class="btn btn-sm btn-soft" data-act="schedulePart" data-id="${p.id}">${ic('sparkle')} Programmer</button></div>`; }).join('')}</div>` : ''}

      <h3 class="section-title">${ic('calendar')} Mes prochaines séances</h3>
      ${nextSessions.length ? `<div class="list">${nextSessions.map(e => `<div class="list-item" style="--c:${e.color || '#A7C7E7'}">
        <button class="tick ${e.done ? 'on' : ''}" style="--c:${e.color || '#A7C7E7'}" data-act="toggleEventDone" data-id="${e.id}">${ic('check')}</button>
        <div class="li-main clickable" data-act="editCoranSession" data-id="${e.id}"><div class="li-title">${esc(e.title)}${e.hifdhId && DB.get('hifdh', e.hifdhId) ? ' · ' + esc(surahName(DB.get('hifdh', e.hifdhId).surah)) : ''}</div>
        <div class="li-sub">${e.date === t ? 'Aujourd’hui' : capitalize(fmtDate(e.date, { weekday: 'long', day: 'numeric', month: 'short' }))}${e.start ? ' · ' + e.start : ''}${e.end ? '–' + e.end : ''}</div></div>${ic('pen')}</div>`).join('')}</div>`
        : `<div class="card">${emptyHTML('calendar', 'Aucune séance planifiée', 'Les séances apparaissent aussi dans ton agenda.', `<button class="btn btn-soft" data-act="addCoranSession">${ic('plus')} Planifier</button>`)}</div>`}`;
  }
};

/* ---------- 7. Intégrations : menu, recherche, dashboard ---------- */
NavCounts.coranrev = () => Stats.dueReviews().filter(r => r.type === 'hifdh').length;
SEARCH.hifdh = { label: 'Mémorisation', icon: 'heart', route: h => 'hifdh/' + h.id, title: h => `${surahName(h.surah)} · mémorisation`, extra: h => surahName(h.surah) };
SEARCH.hifdhParts = { label: 'Passage mémorisé', icon: 'heart', route: p => 'hifdh/' + p.hifdhId, title: p => { const h = DB.get('hifdh', p.hifdhId); return h ? partTitle(h, p) : 'Passage'; }, extra: p => { const h = DB.get('hifdh', p.hifdhId); return h ? surahName(h.surah) : ''; } };
SEARCH.reviews = { label: 'Révision', icon: 'sparkle', route: r => (r.type === 'hifdh' ? 'coranrev' : 'revisions'), title: r => r.title };

Widgets.hifdh = {
  title: 'Ma mémorisation', icon: 'heart', color: '#C98D98', route: 'hifdh',
  render() {
    const cur = DB.all('hifdh').filter(h => h.status === 'learning');
    const total = memVersesTotal(), due = Stats.dueReviews().filter(r => r.type === 'hifdh').length;
    if (!DB.all('hifdh').length) return emptyHTML('heart', 'Pas encore de sourate', 'Commence ton Hifdh verset après verset.', `<button class="btn btn-sm btn-soft" data-go="hifdh">Commencer</button>`);
    return `<div class="row wrap mb" style="gap:6px">${badge(total + ' versets mémorisés', '#C98D98')}${due ? badge(due + ' révision' + (due > 1 ? 's' : '') + ' à faire', '#C3B1E1') : ''}</div>
      <div class="stack">${cur.slice(0, 4).map(h => { const t = hTarget(h), m = hMemCount(h); return `<div class="clickable" data-go="hifdh/${h.id}"><div class="progress-label"><span>${esc(surahName(h.surah))}</span><span>${m}/${t.length} v.</span></div>${bar(pct(m, t.length), h.color || '#C98D98')}</div>`; }).join('') || '<p class="small muted">Aucune sourate en cours de mémorisation.</p>'}</div>`;
  }
};

/* ===================== FIN DU BLOC 3 ===================== */
/* =========================================================
   SAFE PLACE — Bloc 4 / Mes apprentissages
   (sciences religieuses, tafsir, révisions intelligentes,
    apprentissages quotidiens, 99 noms d’Allah)
   À coller SOUS le bloc 3.
   ========================================================= */

/* ---------- 1. Documents (stockés sur l’appareil) & liens ---------- */
const Files = {
  _db: null,
  open() {
    if (!this._db) this._db = new Promise((res, rej) => {
      const rq = indexedDB.open('safeplace-files', 1);
      rq.onupgradeneeded = () => rq.result.createObjectStore('files');
      rq.onsuccess = () => res(rq.result);
      rq.onerror = () => rej(rq.error);
    });
    return this._db;
  },
  async tx(mode, fn) {
    const db = await this.open();
    return new Promise((res, rej) => {
      const t = db.transaction('files', mode);
      const rq = fn(t.objectStore('files'));
      t.oncomplete = () => res(rq ? rq.result : undefined);
      t.onerror = () => rej(t.error);
    });
  },
  put(id, blob) { return this.tx('readwrite', st => st.put(blob, id)); },
  get(id) { return this.tx('readonly', st => st.get(id)); },
  del(id) { return this.tx('readwrite', st => st.delete(id)); }
};
const safeUrl = u => {
  u = String(u || '').trim();
  if (/^https?:\/\//i.test(u)) return u;
  if (u && !/^[a-z]+:/i.test(u)) return 'https://' + u;
  return '#';
};
const linksToText = ls => (ls || []).map(l => (l.title && l.title !== l.url ? `${l.title} | ${l.url}` : l.url)).join('\n');
const textToLinks = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean).map(line => {
  const i = line.lastIndexOf('|');
  return i > 0 ? { title: line.slice(0, i).trim(), url: line.slice(i + 1).trim() } : { title: '', url: line };
});
const linkIcon = u => (/youtu|vimeo|video|dailymotion/i.test(u) ? 'play' : /\.pdf/i.test(u) ? 'folder' : 'sparkle');
function dropFiles(it) { (it && it.files || []).forEach(f => Files.del(f.id).catch(() => {})); }

function resourcesHTML(coll, it) {
  const links = (it.links || []).map(l => `<a class="file-chip" href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener">${ic(linkIcon(l.url))}<span>${esc(l.title || l.url)}</span></a>`).join('');
  const files = (it.files || []).map(f => `<span class="file-chip"><button type="button" class="row" style="gap:8px;min-width:0" data-act="openFile" data-fid="${f.id}" data-name="${esc(f.name)}" data-type="${esc(f.type || '')}">${ic('folder')}<span>${esc(f.name)}</span></button><button type="button" class="muted" data-act="removeFile" data-coll="${coll}" data-id="${it.id}" data-fid="${f.id}" title="Retirer">${ic('x')}</button></span>`).join('');
  return `<div class="row wrap" style="gap:8px">${links}${files}<button type="button" class="btn btn-sm btn-soft" data-act="attachFile" data-coll="${coll}" data-id="${it.id}">${ic('upload')} Document</button></div>`;
}
const Reopen = {};
function reopenAfter(inModal, el, coll, id) {
  if (inModal) { closeParentModal(el); refresh(); if (Reopen[coll]) Reopen[coll](id); }
  else refresh();
}
Acts.attachFile = el => {
  const coll = el.dataset.coll, id = el.dataset.id, inModal = !!el.closest('.modal-wrap');
  const inp = document.createElement('input');
  inp.type = 'file'; inp.multiple = true;
  inp.accept = '.pdf,.doc,.docx,.txt,.ppt,.pptx,.odt,image/*,audio/*,video/*,application/pdf';
  inp.style.cssText = 'position:fixed;left:-9999px;opacity:0';
  document.body.appendChild(inp);
  inp.onchange = async () => {
    const files = [...(inp.files || [])]; inp.remove();
    const it = DB.get(coll, id); if (!it || !files.length) return;
    toast('Ajout en cours…');
    try {
      for (const f of files) {
        if (f.size > 50 * 1024 * 1024) { toast(`${f.name} est trop lourd (50 Mo max)`); continue; }
        const fid = uid();
        await Files.put(fid, f);
        (it.files = it.files || []).push({ id: fid, name: f.name, type: f.type, size: f.size, date: today() });
      }
      save(); toast('Document ajouté 📎');
      reopenAfter(inModal, el, coll, id);
    } catch (e) { console.error(e); toast('Impossible d’enregistrer ce fichier 😢'); }
  };
  inp.click();
};
Acts.openFile = async el => {
  let blob = null;
  try { blob = await Files.get(el.dataset.fid); } catch (e) { blob = null; }
  if (!blob) { toast('Fichier introuvable sur cet appareil'); return; }
  const url = URL.createObjectURL(blob), name = el.dataset.name || 'document', type = blob.type || el.dataset.type || '';
  let prev;
  if (type.startsWith('image/')) prev = `<img src="${url}" alt="" style="border-radius:14px">`;
  else if (type.startsWith('audio/')) prev = `<audio controls src="${url}" style="width:100%"></audio>`;
  else if (type.startsWith('video/')) prev = `<video controls playsinline src="${url}" style="width:100%;border-radius:14px"></video>`;
  else if (type === 'application/pdf') prev = `<iframe src="${url}" style="width:100%;height:60vh;border:none;border-radius:14px;background:#fff"></iframe><p class="tiny muted mt-s">Si le PDF ne s’affiche pas en entier, touche « Ouvrir ».</p>`;
  else prev = emptyHTML('folder', esc(name), 'Aperçu indisponible pour ce type de fichier. Utilise « Ouvrir » ou « Télécharger ».');
  openModal({
    title: esc(name), wide: true, body: prev,
    foot: `<a class="btn" href="${url}" download="${esc(name)}">${ic('download')} Télécharger</a><a class="btn btn-primary" href="${url}" target="_blank" rel="noopener">Ouvrir</a>`,
    onClose: () => setTimeout(() => URL.revokeObjectURL(url), 60000)
  });
};
Acts.removeFile = async el => {
  const coll = el.dataset.coll, id = el.dataset.id, fid = el.dataset.fid, inModal = !!el.closest('.modal-wrap');
  if (!(await confirmBox('Retirer ce document ?'))) return;
  const it = DB.get(coll, id); if (!it) return;
  it.files = (it.files || []).filter(f => f.id !== fid);
  Files.del(fid).catch(() => {});
  save(); toast('Document retiré');
  reopenAfter(inModal, el, coll, id);
};

/* Mémorise les volets ouverts (chapitres, parties de tafsir) */
const FOLD = new Set();
document.addEventListener('toggle', e => {
  const d = e.target;
  if (!d || !d.dataset || !d.dataset.fold) return;
  if (d.open) FOLD.add(d.dataset.fold); else FOLD.delete(d.dataset.fold);
}, true);

/* Ordre personnalisable (modules, chapitres, leçons) */
function sortByOrder(a, b) { return (a.order ?? 1e9) - (b.order ?? 1e9) || (a.created || '').localeCompare(b.created || ''); }
const ORDER_GROUPS = {
  modules: () => true,
  chapters: (x, it) => x.moduleId === it.moduleId,
  lessons: (x, it) => x.chapterId === it.chapterId
};
Acts.moveItem = el => {
  const coll = el.dataset.coll, it = DB.get(coll, el.dataset.id), same = ORDER_GROUPS[coll];
  if (!it || !same) return;
  const sibs = DB.all(coll).filter(x => same(x, it)).sort(sortByOrder);
  sibs.forEach((x, i) => { x.order = i; });
  const i = sibs.indexOf(it), j = i + Number(el.dataset.dir);
  if (j < 0 || j >= sibs.length) return;
  sibs[i].order = j; sibs[j].order = i;
  save(); refresh();
};

/* ---------- 2. Sciences religieuses : modules, chapitres, leçons ---------- */
const lessonStatus = id => LESSON_STATUS.find(s => s.id === id) || LESSON_STATUS[0];
const CUI = { tab: 'modules', st: 'all' };
const chapterOptions = () => DB.all('modules').sort(sortByOrder)
  .flatMap(m => Course.chaptersOfModule(m.id).sort(sortByOrder).map(c => [c.id, `${m.name} › ${c.name}`]));

function deleteLessonDeep(l) {
  DB.all('reviews').filter(r => r.refId === l.id).forEach(r => DB.remove('reviews', r.id));
  dropFiles(l); DB.remove('lessons', l.id);
}
function deleteChapterDeep(ch) {
  Course.lessonsOfChapter(ch.id).forEach(deleteLessonDeep);
  DB.all('reviews').filter(r => r.refId === ch.id).forEach(r => DB.remove('reviews', r.id));
  DB.remove('chapters', ch.id);
}
function scheduleLessonReview(l) {
  const ch = DB.get('chapters', l.chapterId), m = ch && DB.get('modules', ch.moduleId);
  return Reviews.schedule({
    type: 'lesson', refId: l.id, title: 'Leçon · ' + l.title,
    color: (ch && ch.color) || (m && m.color) || '#A7C7E7',
    note: [m && m.name, ch && ch.name].filter(Boolean).join(' › ')
  });
}
async function changeLessonStatus(l, s) {
  const was = Stats.lessonDone(l);
  const patch = { status: s };
  if (Stats.lessonDone({ status: s }) && !l.date) patch.date = today();
  DB.update('lessons', l.id, patch);
  if (s === 'mastered') toast('Machaa Allah, leçon maîtrisée 🤍');
  if (!was && Stats.lessonDone(l) && !DB.all('reviews').some(r => r.refId === l.id)) {
    const ok = await confirmBox(`Leçon suivie 🤍 Tu veux programmer ses révisions (J+${Reviews.intervals().join(', J+')}) ?`, { ok: 'Programmer', danger: false });
    if (ok) { const r = scheduleLessonReview(l); toast(`Première révision le ${fmtShort(r.due)} ✨`); }
  }
}

function moduleForm(m = {}) {
  const isNew = !m.id;
  formModal({
    title: isNew ? 'Nouveau module 🎓' : 'Modifier le module',
    values: { color: '#A7C7E7', ...m },
    fields: [
      { key: 'name', label: 'Nom du module', required: true, placeholder: 'ex : Aqida' },
      { key: 'desc', label: 'Description', type: 'textarea', rows: 3 },
      { key: 'teacher', label: 'Enseignant / institut', placeholder: 'Facultatif' },
      { key: 'color', label: 'Couleur', type: 'color' }
    ],
    onSave: v => {
      if (isNew) {
        const it = DB.add('modules', { ...v, order: DB.all('modules').length });
        toast('Module créé 🎓'); setTimeout(() => go('cours/' + it.id), 50);
      } else { DB.update('modules', m.id, v); toast('Module modifié ✨'); refresh(); }
    },
    onDelete: isNew ? null : () => {
      Course.chaptersOfModule(m.id).forEach(deleteChapterDeep);
      DB.remove('modules', m.id); toast('Module supprimé'); go('cours');
    }
  });
}
function chapterForm(ch = {}, moduleId) {
  const isNew = !ch.id, mod = DB.get('modules', ch.moduleId || moduleId);
  formModal({
    title: isNew ? 'Nouveau chapitre 📚' : 'Modifier le chapitre',
    values: { color: (mod && mod.color) || '#C3B1E1', moduleId: ch.moduleId || moduleId, ...ch },
    fields: [
      { key: 'name', label: 'Nom du chapitre', required: true, placeholder: 'ex : Chapitre 1 · Les piliers de la foi' },
      { key: 'desc', label: 'Description', type: 'textarea', rows: 2 },
      { key: 'moduleId', label: 'Module', type: 'select', options: DB.all('modules').sort(sortByOrder).map(x => [x.id, x.name]) },
      { key: 'color', label: 'Couleur', type: 'color' }
    ],
    onSave: v => {
      if (isNew) {
        const it = DB.add('chapters', { ...v, order: DB.all('chapters').filter(x => x.moduleId === v.moduleId).length });
        FOLD.add(it.id); toast('Chapitre ajouté 📚');
      } else {
        if (v.moduleId !== ch.moduleId) v.order = DB.all('chapters').filter(x => x.moduleId === v.moduleId).length;
        DB.update('chapters', ch.id, v); toast('Chapitre modifié ✨');
      }
      refresh();
    },
    onDelete: isNew ? null : () => { deleteChapterDeep(ch); toast('Chapitre supprimé'); refresh(); }
  });
}
function bulkLessonsForm(ch) {
  const n = Course.lessonsOfChapter(ch.id).length;
  formModal({
    title: 'Ajouter plusieurs leçons',
    values: { count: 10, prefix: 'Leçon', from: n + 1 },
    fields: [
      { row: [{ key: 'count', label: 'Nombre de leçons', type: 'number', min: 1, max: 50 }, { key: 'from', label: 'Numéroter à partir de', type: 'number', min: 1 }] },
      { key: 'prefix', label: 'Nom', hint: 'Elles s’appelleront « Leçon 1 », « Leçon 2 »… Tu pourras les renommer.' }
    ],
    onSave: v => {
      const c = clamp(Number(v.count) || 0, 0, 50), f = Number(v.from) || 1;
      if (!c) { toast('Indique un nombre'); return false; }
      for (let i = 0; i < c; i++) DB.add('lessons', { chapterId: ch.id, title: `${v.prefix || 'Leçon'} ${f + i}`, status: 'none', order: n + i });
      FOLD.add(ch.id); toast(`${c} leçons ajoutées 🌸`); refresh();
    }
  });
}
function lessonForm(l = {}, chapterId) {
  const isNew = !l.id, hasRev = !isNew && DB.all('reviews').some(r => r.refId === l.id);
  const opts = chapterOptions();
  if (!opts.length) { toast('Crée d’abord un module et un chapitre'); return; }
  formModal({
    title: isNew ? 'Nouvelle leçon ✏️' : 'Modifier la leçon', wide: true,
    values: { status: 'none', chapterId: chapterId || l.chapterId || opts[0][0], schedule: false, ...l, linksText: linksToText(l.links) },
    fields: [
      { key: 'title', label: 'Titre de la leçon', required: true },
      { key: 'chapterId', label: 'Chapitre', type: 'select', options: opts },
      { row: [{ key: 'status', label: 'Statut', type: 'select', options: LESSON_STATUS.map(s => [s.id, s.label]) }, { key: 'date', label: 'Suivie le', type: 'date' }, { key: 'minutes', label: 'Durée (min)', type: 'number', min: 0 }] },
      { key: 'desc', label: 'Description', type: 'textarea', rows: 2 },
      { key: 'notes', label: 'Mes notes personnelles', type: 'textarea', rows: 4 },
      { key: 'key', label: 'Notions importantes', type: 'textarea', rows: 3 },
      { key: 'difficulties', label: 'Difficultés rencontrées', type: 'textarea', rows: 2 },
      { key: 'deepen', label: 'Points à approfondir', type: 'textarea', rows: 2 },
      { key: 'linksText', label: 'Liens (cours, vidéos…)', type: 'textarea', rows: 2, placeholder: 'Titre | https://…', hint: 'Un lien par ligne. Les PDF s’ajoutent depuis la fiche de la leçon 📎' },
      ...(hasRev ? [] : [{ key: 'schedule', label: 'Révisions intelligentes', type: 'switch', text: `Programmer les révisions (J+${Reviews.intervals().join(', J+')})` }])
    ],
    onSave: v => {
      v.links = textToLinks(v.linksText); delete v.linksText;
      const sched = v.schedule; delete v.schedule;
      if (Stats.lessonDone(v) && !v.date) v.date = today();
      let it;
      if (isNew) it = DB.add('lessons', { ...v, order: DB.all('lessons').filter(x => x.chapterId === v.chapterId).length });
      else {
        if (v.chapterId !== l.chapterId) v.order = DB.all('lessons').filter(x => x.chapterId === v.chapterId).length;
        it = DB.update('lessons', l.id, v);
        const r = Reviews.forRef('lesson', l.id); if (r) { r.title = 'Leçon · ' + v.title; save(); }
      }
      if (sched && it) { const r = scheduleLessonReview(it); toast(`Révision prévue le ${fmtShort(r.due)} ✨`); }
      else toast(isNew ? 'Leçon ajoutée ✏️' : 'Leçon modifiée ✨');
      FOLD.add(v.chapterId); refresh();
    },
    onDelete: isNew ? null : () => { deleteLessonDeep(l); toast('Leçon supprimée'); refresh(); }
  });
}
function quickStructureForm() {
  formModal({
    title: 'Créer ma structure en 1 fois ✨',
    intro: '<p class="small muted mb">Je crée des modules, des chapitres et des leçons « vides ». Tu pourras ensuite tout renommer, déplacer ou supprimer.</p>',
    values: { mods: 4, chs: 3, les: 10 },
    fields: [{ row: [
      { key: 'mods', label: 'Modules', type: 'number', min: 1, max: 20 },
      { key: 'chs', label: 'Chapitres / module', type: 'number', min: 1, max: 30 },
      { key: 'les', label: 'Leçons / chapitre', type: 'number', min: 0, max: 50 }] }],
    onSave: v => {
      const M = clamp(Number(v.mods) || 0, 1, 20), C = clamp(Number(v.chs) || 0, 1, 30), L = clamp(Number(v.les) || 0, 0, 50);
      const start = DB.all('modules').length;
      for (let i = 0; i < M; i++) {
        const col = COLORS[(start + i) % COLORS.length].v;
        const m = DB.add('modules', { name: `Module ${start + i + 1}`, desc: '', color: col, order: start + i });
        for (let j = 0; j < C; j++) {
          const ch = DB.add('chapters', { moduleId: m.id, name: `Chapitre ${j + 1}`, color: col, order: j });
          for (let k = 0; k < L; k++) DB.add('lessons', { chapterId: ch.id, title: `Leçon ${k + 1}`, status: 'none', order: k });
        }
      }
      toast('Ta structure est prête 🎓'); refresh();
    }
  });
}

function openLessonView(id) {
  const l = DB.get('lessons', id); if (!l) return;
  const ch = DB.get('chapters', l.chapterId), m = ch && DB.get('modules', ch.moduleId);
  const r = Reviews.forRef('lesson', l.id);
  const sec = (t, v) => (v ? `<p class="label mt">${t}</p><p style="white-space:pre-wrap">${esc(v)}</p>` : '');
  const empty = !l.desc && !l.notes && !l.key && !l.difficulties && !l.deepen;
  openModal({
    title: esc(l.title), wide: true,
    body: `<div class="row wrap mb" style="gap:6px">${m ? badge(esc(m.name), m.color || '#A7C7E7') : ''}${ch ? badge(esc(ch.name), ch.color || '#C3B1E1') : ''}${l.date ? badge('Suivie le ' + fmtShort(l.date), '#E2CDB5') : ''}${l.minutes ? badge(fmtMinutes(l.minutes), '#AFC8B3') : ''}</div>
      <p class="label">Statut</p>
      <div class="chips mt-s">${LESSON_STATUS.map(s => `<button class="chip ${(l.status || 'none') === s.id ? 'active' : ''}" style="--c:${s.color}" data-act="lessonStatusChip" data-id="${l.id}" data-s="${s.id}">${s.label}</button>`).join('')}</div>
      ${sec('Description', l.desc)}${sec('Mes notes', l.notes)}${sec('Notions importantes', l.key)}${sec('Difficultés rencontrées', l.difficulties)}${sec('Points à approfondir', l.deepen)}
      ${empty ? '<p class="small muted mt">Aucune note pour l’instant. Touche « Modifier » pour en ajouter 🌸</p>' : ''}
      <p class="label mt mb">Documents & ressources</p>${resourcesHTML('lessons', l)}
      <div class="divider"></div>
      ${r ? `<div class="row wrap between"><span class="small">Révision ${Math.min((r.step || 0) + 1, Reviews.intervals().length)}/${Reviews.intervals().length} prévue le <b>${fmtDate(r.due)}</b></span><button class="btn btn-sm btn-soft" style="--c:#C3B1E1" data-act="openReview" data-id="${r.id}">${ic('sparkle')} Réviser</button></div>`
        : `<button class="btn btn-sm btn-soft" style="--c:#C3B1E1" data-act="scheduleLesson" data-id="${l.id}">${ic('sparkle')} Programmer les révisions</button>`}`,
    foot: `<button class="btn btn-ghost" data-close>Fermer</button><button class="btn btn-primary" data-act="editLesson" data-id="${l.id}">${ic('pen')} Modifier</button>`
  });
}
Reopen.lessons = openLessonView;

function lessonItemHTML(l, { path = false, move = false } = {}) {
  const st = lessonStatus(l.status);
  const ch = DB.get('chapters', l.chapterId), m = ch && DB.get('modules', ch.moduleId);
  const r = Reviews.forRef('lesson', l.id);
  const hay = norm(`${l.title} ${l.desc || ''} ${l.notes || ''} ${l.key || ''} ${ch ? ch.name : ''} ${m ? m.name : ''}`);
  const res = (l.files || []).length + (l.links || []).length;
  return `<div class="list-item wrap" style="--c:${st.color}" data-hay="${esc(hay)}" data-st="${l.status || 'none'}">
    <div class="li-main clickable" data-act="openLesson" data-id="${l.id}" style="min-width:150px">
      <div class="li-title">${esc(l.title)}</div>
      <div class="li-sub">${path && ch ? esc((m ? m.name + ' › ' : '') + ch.name) + ' · ' : ''}${l.date ? 'le ' + fmtShort(l.date) : st.label}${r ? ` · révision ${r.due <= today() ? 'à faire' : 'le ' + fmtShort(r.due)}` : ''}${res ? ' · 📎 ' + res : ''}</div>
    </div>
    <select class="input" style="width:auto;padding:7px 34px 7px 10px;font-size:.8rem" data-change="setLessonStatus" data-id="${l.id}">${LESSON_STATUS.map(s => `<option value="${s.id}" ${s.id === (l.status || 'none') ? 'selected' : ''}>${s.label}</option>`).join('')}</select>
    ${move ? `<div class="li-actions"><button class="btn btn-icon btn-ghost" data-act="moveItem" data-coll="lessons" data-id="${l.id}" data-dir="-1">${ic('up')}</button><button class="btn btn-icon btn-ghost" data-act="moveItem" data-coll="lessons" data-id="${l.id}" data-dir="1">${ic('down')}</button></div>` : ''}
  </div>`;
}

Acts.addModule = () => moduleForm();
Acts.editModule = el => moduleForm(DB.get('modules', el.dataset.id));
Acts.addChapter = el => chapterForm({}, el.dataset.module);
Acts.editChapter = el => chapterForm(DB.get('chapters', el.dataset.id));
Acts.bulkLessons = el => { const ch = DB.get('chapters', el.dataset.id); if (ch) bulkLessonsForm(ch); };
Acts.addLesson = el => lessonForm({}, el.dataset.chapter);
Acts.editLesson = el => { closeParentModal(el); lessonForm(DB.get('lessons', el.dataset.id)); };
Acts.openLesson = el => openLessonView(el.dataset.id);
Acts.setLessonStatus = async el => { const l = DB.get('lessons', el.dataset.id); if (!l) return; await changeLessonStatus(l, el.value); refresh(); };
Acts.lessonStatusChip = async el => {
  const l = DB.get('lessons', el.dataset.id); if (!l) return;
  closeParentModal(el);
  await changeLessonStatus(l, el.dataset.s);
  refresh(); openLessonView(l.id);
};
Acts.scheduleLesson = el => {
  const l = DB.get('lessons', el.dataset.id); if (!l) return;
  const r = scheduleLessonReview(l);
  toast(`Première révision le ${fmtShort(r.due)} ✨`);
  if (el.closest('.modal-wrap')) { closeParentModal(el); refresh(); openLessonView(l.id); } else refresh();
};
Acts.scheduleChapter = el => {
  const ch = DB.get('chapters', el.dataset.id); if (!ch) return;
  const m = DB.get('modules', ch.moduleId);
  const r = Reviews.schedule({ type: 'chapter', refId: ch.id, title: 'Chapitre · ' + ch.name, color: ch.color || (m && m.color) || '#C3B1E1', note: m ? m.name : '' });
  toast(`Première révision le ${fmtShort(r.due)} ✨`); refresh();
};
Acts.coursTab = el => { CUI.tab = el.dataset.tab; refresh(); };
Acts.lessonFilter = el => { CUI.st = el.dataset.f; refresh(); };
Acts.filterLessons = el => filterByHay($('#lessonList'), el.value);
Acts.quickStructure = () => quickStructureForm();

function moduleCardHTML(m) {
  const col = m.color || '#A7C7E7';
  const chs = Course.chaptersOfModule(m.id).length, ls = Course.lessonsOfModule(m.id);
  const p = Course.progress(ls), f = pct(ls.filter(Stats.lessonDone).length, ls.length);
  return `<div class="card accent-top" style="--c:${col}">
    <div class="card-head" data-go="cours/${m.id}" style="cursor:pointer"><div class="card-ico">${ic('cap')}</div><div class="card-title">${esc(m.name)}</div>${ic('chevR')}</div>
    ${m.desc ? `<p class="small muted mb" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(m.desc)}</p>` : ''}
    <div class="progress-label"><span>Maîtrisé</span><span>${p}%</span></div>${bar(p, col)}
    <div class="progress-label mt-s"><span class="muted">Suivi</span><span class="muted">${f}%</span></div>${bar(f, col, 'thin')}
    <div class="row between mt"><span class="tiny muted">${chs} chapitre${chs > 1 ? 's' : ''} · ${ls.length} leçon${ls.length > 1 ? 's' : ''}</span>
      <div class="row" style="gap:2px"><button class="btn btn-icon btn-ghost" data-act="moveItem" data-coll="modules" data-id="${m.id}" data-dir="-1">${ic('up')}</button><button class="btn btn-icon btn-ghost" data-act="moveItem" data-coll="modules" data-id="${m.id}" data-dir="1">${ic('down')}</button></div></div>
  </div>`;
}
function chapterFoldHTML(ch, m) {
  const ls = Course.lessonsOfChapter(ch.id).sort(sortByOrder);
  const mas = ls.filter(l => l.status === 'mastered').length, fol = ls.filter(Stats.lessonDone).length, p = pct(mas, ls.length);
  const col = ch.color || m.color || '#A7C7E7';
  const r = Reviews.forRef('chapter', ch.id);
  return `<details class="fold" data-fold="${ch.id}" ${FOLD.has(ch.id) ? 'open' : ''} style="border-left:5px solid ${col}">
    <summary><span class="grow ellipsis">${esc(ch.name)}</span><span class="tag">${mas}/${ls.length}</span><span style="color:${col}">${p}%</span></summary>
    <div class="stack" style="padding-bottom:14px">
      ${bar(p, col)}
      <p class="tiny muted">${fol} suivie${fol > 1 ? 's' : ''} · ${mas} maîtrisée${mas > 1 ? 's' : ''}${ch.desc ? ' · ' + esc(ch.desc) : ''}</p>
      <div class="row wrap" style="gap:6px">
        <button class="btn btn-sm btn-primary" data-act="addLesson" data-chapter="${ch.id}">${ic('plus')} Leçon</button>
        <button class="btn btn-sm btn-soft" style="--c:${col}" data-act="bulkLessons" data-id="${ch.id}">${ic('grid')} Plusieurs</button>
        ${r ? `<button class="btn btn-sm btn-soft" style="--c:#C3B1E1" data-act="openReview" data-id="${r.id}">${ic('sparkle')} Révision ${r.due <= today() ? 'à faire' : 'le ' + fmtShort(r.due)}</button>`
          : `<button class="btn btn-sm btn-ghost" data-act="scheduleChapter" data-id="${ch.id}">${ic('sparkle')} Réviser le chapitre</button>`}
        <button class="btn btn-sm btn-ghost" data-act="editChapter" data-id="${ch.id}">${ic('pen')}</button>
        <button class="btn btn-sm btn-ghost" data-act="moveItem" data-coll="chapters" data-id="${ch.id}" data-dir="-1">${ic('up')}</button>
        <button class="btn btn-sm btn-ghost" data-act="moveItem" data-coll="chapters" data-id="${ch.id}" data-dir="1">${ic('down')}</button>
      </div>
      ${ls.length ? `<div class="list">${ls.map(l => lessonItemHTML(l, { move: true })).join('')}</div>` : '<p class="small muted">Aucune leçon. Ajoute-les une par une ou d’un coup 🌸</p>'}
    </div></details>`;
}
function moduleDetail(id) {
  const m = DB.get('modules', id);
  if (!m) return emptyHTML('cap', 'Module introuvable', '', `<button class="btn btn-primary" data-go="cours">Retour</button>`);
  const col = m.color || '#A7C7E7';
  const chs = Course.chaptersOfModule(id).sort(sortByOrder), ls = Course.lessonsOfModule(id);
  const p = Course.progress(ls), fol = pct(ls.filter(Stats.lessonDone).length, ls.length);
  if (chs.length === 1) FOLD.add(chs[0].id);
  return `<div class="row wrap mb"><button class="btn btn-sm btn-ghost" data-go="cours">${ic('chevL')} Sciences religieuses</button></div>
    <div class="card tinted mb" style="--c:${col}"><div class="row wrap" style="gap:22px">
      ${ringHTML(p, p + '%', 'maîtrisé', col, 116)}
      <div class="grow" style="min-width:200px">
        <h2 class="page-title">${esc(m.name)}</h2>
        ${m.teacher ? `<p class="small muted">${esc(m.teacher)}</p>` : ''}
        ${m.desc ? `<p class="small mt-s" style="white-space:pre-wrap">${esc(m.desc)}</p>` : ''}
        <div class="mt"><div class="progress-label"><span>Leçons suivies</span><span>${fol}%</span></div>${bar(fol, col)}</div>
        <div class="row wrap mt" style="gap:6px">${LESSON_STATUS.map(s => [s, ls.filter(l => (l.status || 'none') === s.id).length]).filter(x => x[1]).map(([s, n]) => badge(`${n} · ${s.label}`, s.color)).join('')}</div>
        <div class="row wrap mt"><button class="btn btn-sm" data-act="editModule" data-id="${m.id}">${ic('pen')} Modifier</button><button class="btn btn-sm btn-primary" data-act="addChapter" data-module="${m.id}">${ic('plus')} Chapitre</button></div>
      </div></div></div>
    <h3 class="section-title">${ic('books')} Chapitres <span class="tag">${chs.length}</span></h3>
    ${chs.length ? chs.map(c => chapterFoldHTML(c, m)).join('') : `<div class="card">${emptyHTML('books', 'Aucun chapitre', 'Ajoute les chapitres de ce module.', `<button class="btn btn-primary" data-act="addChapter" data-module="${m.id}">${ic('plus')} Chapitre</button>`)}</div>`}`;
}
function coursMain() {
  const mods = DB.all('modules').sort(sortByOrder), ls = DB.all('lessons');
  const mas = ls.filter(l => l.status === 'mastered').length, p = pct(mas, ls.length);
  const toRev = ls.filter(l => ['review', 'memo'].includes(l.status));
  const dueRev = Stats.dueReviews().filter(r => r.type === 'lesson' || r.type === 'chapter');
  const tabs = [['modules', 'Mes modules'], ['review', `À réviser · ${toRev.length + dueRev.length}`], ['all', 'Toutes les leçons']];
  let body;
  if (CUI.tab === 'review') {
    body = `${dueRev.length ? `<h3 class="section-title">${ic('sparkle')} Révisions prévues à faire</h3><div class="list">${dueRev.map(reviewItemHTML).join('')}</div>` : ''}
      <h3 class="section-title">${ic('refresh')} Leçons « à réviser » ou en mémorisation</h3>
      ${toRev.length ? `<div class="list">${toRev.map(l => lessonItemHTML(l, { path: true })).join('')}</div>` : `<div class="card">${emptyHTML('sparkle', 'Rien à réviser 🌸', 'Les leçons marquées « À réviser » ou « En mémorisation » apparaîtront ici.')}</div>`}`;
  } else if (CUI.tab === 'all') {
    const list = ls.filter(l => CUI.st === 'all' || (l.status || 'none') === CUI.st)
      .sort((a, b) => sortByOrder(DB.get('chapters', a.chapterId) || {}, DB.get('chapters', b.chapterId) || {}) || sortByOrder(a, b));
    body = `<div class="card mb"><div class="search mb">${ic('search')}<input class="input" placeholder="Chercher une leçon, une notion…" data-input="filterLessons"></div>
      <div class="chips"><button class="chip ${CUI.st === 'all' ? 'active' : ''}" data-act="lessonFilter" data-f="all">Toutes · ${ls.length}</button>${LESSON_STATUS.map(s => `<button class="chip ${CUI.st === s.id ? 'active' : ''}" style="--c:${s.color}" data-act="lessonFilter" data-f="${s.id}">${s.label} · ${ls.filter(l => (l.status || 'none') === s.id).length}</button>`).join('')}</div></div>
      <div class="list" id="lessonList">${list.map(l => lessonItemHTML(l, { path: true })).join('') || `<div class="card">${emptyHTML('cap', 'Aucune leçon ici', '')}</div>`}</div>`;
  } else {
    body = mods.length ? `<div class="grid grid-2">${mods.map(m => moduleCardHTML(m)).join('')}</div>`
      : `<div class="card">${emptyHTML('cap', 'Crée ton programme', 'Par exemple : 4 modules, plusieurs chapitres, environ 10 leçons par chapitre.', `<div class="row wrap" style="justify-content:center"><button class="btn btn-primary" data-act="quickStructure">${ic('sparkle')} Créer ma structure</button><button class="btn" data-act="addModule">${ic('plus')} Un module</button></div>`)}</div>`;
  }
  return `<div class="page-head"><div><h2 class="page-title">Sciences religieuses</h2><p class="page-sub">Mes modules, chapitres et leçons</p></div>
    <div class="row wrap"><button class="btn" data-act="quickStructure">${ic('grid')} Structure rapide</button><button class="btn btn-primary" data-act="addModule">${ic('plus')} Module</button></div></div>
    <div class="card tinted mb" style="--c:#A7C7E7"><div class="row wrap" style="gap:22px">
      ${ringHTML(p, p + '%', 'maîtrisé', '#A7C7E7', 116)}
      <div class="grow" style="min-width:200px"><div class="grid grid-auto-s">
        ${statHTML('cap', mods.length, 'modules', '#A7C7E7')}
        ${statHTML('books', DB.all('chapters').length, 'chapitres', '#C3B1E1')}
        ${statHTML('check', Stats.lessonsDone(), 'leçons suivies', '#E8B4BC')}
        ${statHTML('star', mas, 'leçons maîtrisées', '#A58BC9')}
      </div></div></div></div>
    <div class="tabs mb">${tabs.map(([id, l]) => `<button class="tab ${CUI.tab === id ? 'active' : ''}" data-act="coursTab" data-tab="${id}">${l}</button>`).join('')}</div>
    ${body}`;
}
Pages.cours = {
  title: p => (p && DB.get('modules', p) ? DB.get('modules', p).name : 'Sciences religieuses'),
  render: p => (p ? moduleDetail(p) : coursMain())
};

/* ---------- 3. Tafsir ---------- */
const TAFSIR_STATUS = [['none', 'Non commencée', '#CFC4C6'], ['progress', 'En cours', '#E8B4BC'], ['done', 'Terminée', '#A58BC9']];
const tStatus = id => TAFSIR_STATUS.find(x => x[0] === id) || TAFSIR_STATUS[0];
const TUI = { tab: 'fiches', f: 'all' };
function tafsirCovered(t) {
  const set = new Set(), max = surah(t.surah) ? surah(t.surah).ayahs : 0;
  DB.all('tafsirParts').filter(p => p.tafsirId === t.id).forEach(p => {
    const a = Number(p.ayahStart) || 0, b = Number(p.ayahEnd) || a;
    for (let i = a; i <= Math.min(b, max); i++) if (i > 0) set.add(i);
  });
  return set;
}
function tafsirForm(t = {}) {
  const isNew = !t.id;
  formModal({
    title: isNew ? 'Nouvelle fiche tafsir ✒️' : 'Modifier la fiche', wide: true,
    values: { surah: 1, status: 'progress', start: today(), color: '#B48C70', ...t, linksText: linksToText(t.links) },
    fields: [
      ...(isNew ? [{ key: 'surah', label: 'Sourate', type: 'select', options: surahOptions(), required: true }] : []),
      { row: [{ key: 'status', label: 'Statut', type: 'select', options: TAFSIR_STATUS.map(s => [s[0], s[1]]) }, { key: 'start', label: 'Début de l’étude', type: 'date' }, { key: 'end', label: 'Fin', type: 'date' }] },
      { key: 'sources', label: 'Sources utilisées', type: 'textarea', rows: 3, placeholder: 'Un ouvrage ou un enseignant par ligne' },
      { key: 'courses', label: 'Cours consultés', type: 'textarea', rows: 2 },
      { key: 'notes', label: 'Mes notes personnelles', type: 'textarea', rows: 4 },
      { key: 'linksText', label: 'Liens (cours, vidéos…)', type: 'textarea', rows: 2, placeholder: 'Titre | https://…', hint: 'Un lien par ligne. Les PDF et documents s’ajoutent depuis la fiche 📎' },
      { key: 'color', label: 'Couleur', type: 'color' }
    ],
    onSave: v => {
      v.links = textToLinks(v.linksText); delete v.linksText;
      if (v.status === 'done' && !v.end) v.end = today();
      if (isNew) {
        v.surah = Number(v.surah);
        const ex = DB.all('tafsir').find(x => Number(x.surah) === v.surah);
        if (ex) { toast('Tu as déjà une fiche pour cette sourate'); setTimeout(() => go('tafsir/' + ex.id), 50); return; }
        const it = DB.add('tafsir', v);
        toast('Fiche créée ✒️'); setTimeout(() => go('tafsir/' + it.id), 50);
      } else { DB.update('tafsir', t.id, v); toast('Fiche modifiée ✨'); refresh(); }
    },
    onDelete: isNew ? null : () => {
      DB.all('tafsirParts').filter(p => p.tafsirId === t.id).forEach(p => {
        DB.all('reviews').filter(r => r.refId === p.id).forEach(r => DB.remove('reviews', r.id));
        DB.remove('tafsirParts', p.id);
      });
      dropFiles(t); DB.remove('tafsir', t.id); toast('Fiche supprimée'); go('tafsir');
    }
  });
}
function tafsirPartForm(t, p = {}) {
  const isNew = !p.id, max = surah(t.surah).ayahs;
  formModal({
    title: isNew ? 'Nouvelle partie étudiée' : 'Modifier la partie', wide: true,
    values: { ayahStart: 1, ayahEnd: Math.min(max, 5), date: today(), ...p },
    fields: [
      { row: [{ key: 'ayahStart', label: 'Du verset', type: 'number', min: 1, max, required: true }, { key: 'ayahEnd', label: 'Au verset', type: 'number', min: 1, max, required: true }, { key: 'date', label: 'Étudiée le', type: 'date' }, { key: 'minutes', label: 'Durée (min)', type: 'number', min: 0 }] },
      { key: 'explanation', label: 'Explications (d’après mes sources)', type: 'textarea', rows: 4 },
      { key: 'lessons', label: 'Enseignements que je retiens', type: 'textarea', rows: 3 },
      { key: 'context', label: 'Contexte de révélation', type: 'textarea', rows: 2, hint: 'Uniquement s’il est mentionné dans tes sources.' },
      { key: 'notions', label: 'Notions importantes', type: 'textarea', rows: 2 },
      { key: 'reflections', label: 'Mes réflexions personnelles', type: 'textarea', rows: 3 },
      { key: 'questions', label: 'Mes questions', type: 'textarea', rows: 2 },
      { key: 'source', label: 'Source de cette partie', placeholder: 'Ouvrage, tome, page, enseignant, lien…' }
    ],
    onSave: v => {
      const a = Number(v.ayahStart), b = Number(v.ayahEnd);
      if (!a || !b || a > b || b > max) { toast(`Choisis des versets entre 1 et ${max}`); return false; }
      v.ayahStart = a; v.ayahEnd = b;
      if (isNew) { const it = DB.add('tafsirParts', { ...v, tafsirId: t.id }); FOLD.add(it.id); }
      else DB.update('tafsirParts', p.id, v);
      if (!t.status || t.status === 'none') DB.update('tafsir', t.id, { status: 'progress', start: t.start || today() });
      const cov = tafsirCovered(t).size;
      if (cov >= max && t.status !== 'done') toast('Tous les versets sont étudiés 🤍 Tu peux marquer la sourate comme terminée');
      else toast(isNew ? 'Partie ajoutée ✒️' : 'Partie modifiée ✨');
      refresh();
    },
    onDelete: isNew ? null : () => {
      DB.all('reviews').filter(r => r.refId === p.id).forEach(r => DB.remove('reviews', r.id));
      DB.remove('tafsirParts', p.id); toast('Partie supprimée'); refresh();
    }
  });
}
Acts.addTafsir = () => tafsirForm();
Acts.editTafsir = el => tafsirForm(DB.get('tafsir', el.dataset.id));
Acts.addTafsirPart = el => { const t = DB.get('tafsir', el.dataset.id); if (t) tafsirPartForm(t); };
Acts.editTafsirPart = el => { const p = DB.get('tafsirParts', el.dataset.id), t = p && DB.get('tafsir', p.tafsirId); if (t) tafsirPartForm(t, p); };
Acts.scheduleTafsirPart = el => {
  const p = DB.get('tafsirParts', el.dataset.id), t = p && DB.get('tafsir', p.tafsirId); if (!t) return;
  const r = Reviews.schedule({ type: 'tafsir', refId: p.id, title: `Tafsir · ${surahName(t.surah)} v. ${p.ayahStart}–${p.ayahEnd}`, color: t.color || '#B48C70' });
  toast(`Première révision le ${fmtShort(r.due)} ✨`); refresh();
};
Acts.tafsirDone = el => {
  const t = DB.get('tafsir', el.dataset.id); if (!t) return;
  const done = t.status !== 'done';
  DB.update('tafsir', t.id, done ? { status: 'done', end: t.end || today() } : { status: 'progress' });
  toast(done ? 'Sourate terminée, machaa Allah 🤍' : 'Remise en cours'); refresh();
};
Acts.tafsirTab = el => { TUI.tab = el.dataset.tab; refresh(); };
Acts.tafsirFilter = el => { TUI.f = el.dataset.f; refresh(); };

function tafsirCardHTML(t) {
  const s = surah(t.surah), col = t.color || '#B48C70', cov = tafsirCovered(t).size, st = tStatus(t.status);
  const n = DB.all('tafsirParts').filter(p => p.tafsirId === t.id).length;
  return `<div class="card clickable accent-top" style="--c:${col}" data-go="tafsir/${t.id}">
    <div class="card-head"><div class="card-ico">${ic('quill')}</div><div class="card-title">${s.n}. ${esc(s.name)}</div></div>
    <div class="row wrap mb" style="gap:6px">${badge(st[1], st[2])}${n ? badge(n + ' partie' + (n > 1 ? 's' : ''), '#C3B1E1') : ''}</div>
    <div class="progress-label"><span>${cov}/${s.ayahs} versets</span><span>${pct(cov, s.ayahs)}%</span></div>${bar(pct(cov, s.ayahs), col)}
    <p class="tiny muted mt-s">${t.start ? 'Depuis le ' + fmtShort(t.start) : ''}${t.end ? ' · fin le ' + fmtShort(t.end) : ''}</p></div>`;
}
function tafsirPartHTML(p, col) {
  const sec = (l, v) => (v ? `<div><p class="label">${l}</p><p style="white-space:pre-wrap">${esc(v)}</p></div>` : '');
  const r = Reviews.forRef('tafsir', p.id);
  const body = sec('Explications (d’après mes sources)', p.explanation) + sec('Enseignements que je retiens', p.lessons) + sec('Contexte de révélation', p.context) + sec('Notions importantes', p.notions) + sec('Mes réflexions', p.reflections) + sec('Mes questions', p.questions) + sec('Source', p.source);
  return `<details class="fold" data-fold="${p.id}" ${FOLD.has(p.id) ? 'open' : ''} style="border-left:5px solid ${col}">
    <summary><span class="grow">Versets ${p.ayahStart}${Number(p.ayahEnd) !== Number(p.ayahStart) ? '–' + p.ayahEnd : ''}</span>${p.date ? `<span class="tag">${fmtShort(p.date)}</span>` : ''}</summary>
    <div class="stack" style="padding-bottom:14px">${body || '<p class="small muted">Rien de noté pour l’instant.</p>'}
      <div class="row wrap" style="gap:6px"><button class="btn btn-sm" data-act="editTafsirPart" data-id="${p.id}">${ic('pen')} Modifier</button>
      ${r ? `<button class="btn btn-sm btn-soft" style="--c:#C3B1E1" data-act="openReview" data-id="${r.id}">${ic('sparkle')} Révision ${r.due <= today() ? 'à faire' : 'le ' + fmtShort(r.due)}</button>` : `<button class="btn btn-sm btn-ghost" data-act="scheduleTafsirPart" data-id="${p.id}">${ic('sparkle')} Ajouter aux révisions</button>`}</div>
    </div></details>`;
}
function tafsirResHTML() {
  const withRes = DB.all('tafsir').filter(t => (t.links || []).length || (t.files || []).length).sort((a, b) => a.surah - b.surah);
  const lib = DB.all('library').filter(x => norm(x.category) === 'tafsir');
  const src = new Set();
  DB.all('tafsir').forEach(t => String(t.sources || '').split('\n').forEach(l => { l = l.trim(); if (l) src.add(l); }));
  DB.all('tafsirParts').forEach(p => { const l = String(p.source || '').trim(); if (l) src.add(l); });
  return `<div class="card tinted mb" style="--c:#B48C70"><p class="small">Ici, tu retrouves tous les documents, liens et sources de tes fiches. Ajoute-les depuis chaque fiche 📎</p></div>
    ${withRes.length ? `<div class="grid grid-2">${withRes.map(t => `<div class="card accent-top" style="--c:${t.color || '#B48C70'}"><div class="card-head" data-go="tafsir/${t.id}" style="cursor:pointer"><div class="card-ico">${ic('quill')}</div><div class="card-title">${esc(surahName(t.surah))}</div>${ic('chevR')}</div>${resourcesHTML('tafsir', t)}</div>`).join('')}</div>`
      : `<div class="card">${emptyHTML('folder', 'Aucun document pour l’instant', 'Ouvre une fiche et ajoute tes PDF, liens ou vidéos.')}</div>`}
    ${src.size ? `<h3 class="section-title">${ic('books')} Mes sources citées</h3><div class="card"><div class="stack" style="gap:8px">${[...src].sort().map(s => `<div class="row small"><span class="dot"></span>${esc(s)}</div>`).join('')}</div></div>` : ''}
    ${lib.length ? `<h3 class="section-title">${ic('folder')} Dans ma bibliothèque</h3><div class="list">${lib.map(x => `<div class="list-item clickable" style="--c:#B48C70" data-go="library"><div class="li-main"><div class="li-title">${esc(x.title || 'Ressource')}</div><div class="li-sub">${esc(x.author || x.type || '')}</div></div>${ic('chevR')}</div>`).join('')}</div>` : ''}`;
}
function tafsirList() {
  const all = DB.all('tafsir').sort((a, b) => a.surah - b.surah), parts = DB.all('tafsirParts');
  const verses = all.reduce((a, t) => a + tafsirCovered(t).size, 0);
  const tabs = [['fiches', 'Mes fiches'], ['res', 'Bibliothèque tafsir']];
  const chips = [['all', 'Toutes'], ...TAFSIR_STATUS.map(s => [s[0], s[1]])];
  const list = all.filter(t => TUI.f === 'all' || (t.status || 'none') === TUI.f);
  return `<div class="page-head"><div><h2 class="page-title">Mon tafsir</h2><p class="page-sub">Étudier et comprendre, avec mes propres sources</p></div>
    <button class="btn btn-primary" data-act="addTafsir">${ic('plus')} Sourate</button></div>
    <div class="card tinted mb" style="--c:#B48C70"><p class="small">✒️ Safe Place n’écrit aucune interprétation : tout ce que tu notes vient de toi, de tes cours et des ouvrages que tu cites.</p></div>
    <div class="grid grid-auto-s mb">
      ${statHTML('quill', all.length, 'sourates étudiées', '#B48C70')}
      ${statHTML('flower', all.filter(t => t.status === 'progress').length, 'en cours', '#E8B4BC')}
      ${statHTML('star', all.filter(t => t.status === 'done').length, 'terminées', '#A58BC9')}
      ${statHTML('book', verses, 'versets étudiés', '#A7C7E7')}
      ${statHTML('bulb', parts.filter(p => p.lessons).length, 'enseignements notés', '#F2C1A7')}
    </div>
    <div class="tabs mb">${tabs.map(([id, l]) => `<button class="tab ${TUI.tab === id ? 'active' : ''}" data-act="tafsirTab" data-tab="${id}">${l}</button>`).join('')}</div>
    ${TUI.tab === 'res' ? tafsirResHTML() : `<div class="chips mb">${chips.map(([id, l]) => `<button class="chip ${TUI.f === id ? 'active' : ''}" data-act="tafsirFilter" data-f="${id}">${l}</button>`).join('')}</div>
      ${list.length ? `<div class="grid grid-auto">${list.map(tafsirCardHTML).join('')}</div>` : `<div class="card">${emptyHTML('quill', all.length ? 'Aucune fiche ici' : 'Commence ton étude', 'Crée une fiche pour chaque sourate que tu étudies.', all.length ? '' : `<button class="btn btn-primary" data-act="addTafsir">${ic('plus')} Nouvelle fiche</button>`)}</div>`}`}`;
}
function tafsirDetail(id) {
  const t = DB.get('tafsir', id);
  if (!t) return emptyHTML('quill', 'Fiche introuvable', '', `<button class="btn btn-primary" data-go="tafsir">Retour</button>`);
  const s = surah(t.surah), col = t.color || '#B48C70', cov = tafsirCovered(t), st = tStatus(t.status), p = pct(cov.size, s.ayahs);
  const parts = DB.all('tafsirParts').filter(x => x.tafsirId === t.id).sort((a, b) => (Number(a.ayahStart) || 0) - (Number(b.ayahStart) || 0));
  const h = DB.all('hifdh').find(x => Number(x.surah) === Number(t.surah));
  let verses = '';
  for (let i = 1; i <= s.ayahs; i++) verses += `<div class="verse ${cov.has(i) ? 'mem' : ''}" style="--c:${col};display:grid;place-items:center">${i}</div>`;
  const info = (l, v) => (v ? `<div><p class="label">${l}</p><p class="small" style="white-space:pre-wrap">${esc(v)}</p></div>` : '');
  return `<div class="row wrap mb"><button class="btn btn-sm btn-ghost" data-go="tafsir">${ic('chevL')} Mon tafsir</button></div>
    <div class="card tinted mb" style="--c:${col}"><div class="row wrap" style="gap:22px">
      ${ringHTML(p, p + '%', `${cov.size}/${s.ayahs} v.`, col, 116)}
      <div class="grow" style="min-width:200px">
        <h2 class="page-title">${s.n}. ${esc(s.name)}</h2>
        <div class="row wrap mt-s" style="gap:6px">${badge(st[1], st[2])}${badge(s.ayahs + ' versets', '#A7C7E7')}${t.start ? badge('Début : ' + fmtShort(t.start), '#E2CDB5') : ''}${t.end ? badge('Fin : ' + fmtShort(t.end), '#C3B1E1') : ''}</div>
        <div class="row wrap mt">
          <button class="btn btn-sm" data-act="editTafsir" data-id="${t.id}">${ic('pen')} Modifier</button>
          <button class="btn btn-sm btn-soft" style="--c:${col}" data-act="tafsirDone" data-id="${t.id}">${ic('check')} ${t.status === 'done' ? 'Remettre en cours' : 'Terminée'}</button>
          <button class="btn btn-sm btn-soft" style="--c:#B48C70" data-act="openSurah" data-n="${s.n}">${ic('book')} Mes lectures</button>
          ${h ? `<button class="btn btn-sm btn-soft" style="--c:#C98D98" data-go="hifdh/${h.id}">${ic('heart')} Mémorisation</button>` : `<button class="btn btn-sm btn-ghost" data-act="hifdhFromSurah" data-n="${s.n}">${ic('heart')} Mémoriser</button>`}
        </div></div></div></div>
    <div class="card mb"><div class="card-head"><div class="card-ico" style="--c:${col}">${ic('grid')}</div><div class="card-title">Versets étudiés</div></div>
      <div class="verse-grid">${verses}</div><p class="tiny muted mt-s">Les versets se colorient quand tu ajoutes une partie étudiée 🤍</p></div>
    <div class="row between"><h3 class="section-title">${ic('flower')} Mon étude, partie par partie</h3><button class="btn btn-sm btn-primary" data-act="addTafsirPart" data-id="${t.id}">${ic('plus')} Partie</button></div>
    ${parts.length ? parts.map(x => tafsirPartHTML(x, col)).join('') : `<div class="card">${emptyHTML('quill', 'Aucune partie étudiée', 'Ajoute un verset ou un groupe de versets avec tes explications et tes sources.')}</div>`}
    <div class="grid grid-2 mt">
      <div class="card accent-top" style="--c:${col}"><div class="card-head"><div class="card-ico">${ic('books')}</div><div class="card-title">Sources & cours</div></div>
        <div class="stack">${info('Sources utilisées', t.sources) + info('Cours consultés', t.courses) || '<p class="small muted">Ajoute tes ouvrages et enseignants avec « Modifier ».</p>'}</div></div>
      <div class="card accent-top" style="--c:#C3B1E1"><div class="card-head"><div class="card-ico">${ic('pen')}</div><div class="card-title">Mes notes</div></div>
        ${t.notes ? `<p class="small" style="white-space:pre-wrap">${esc(t.notes)}</p>` : '<p class="small muted">Pas encore de notes.</p>'}</div>
      <div class="card accent-top" style="--c:#A7C7E7;grid-column:1/-1"><div class="card-head"><div class="card-ico">${ic('folder')}</div><div class="card-title">Documents & liens</div></div>${resourcesHTML('tafsir', t)}</div>
    </div>`;
}
Pages.tafsir = {
  title: p => (p && DB.get('tafsir', p) ? 'Tafsir · ' + surahName(DB.get('tafsir', p).surah) : 'Mon tafsir'),
  render: p => (p ? tafsirDetail(p) : tafsirList())
};

/* ---------- 4. Révisions intelligentes ---------- */
const REV_TYPES = {
  lesson: ['Leçons', '#A7C7E7'], chapter: ['Chapitres', '#C3B1E1'], hifdh: ['Coran', '#C98D98'],
  tafsir: ['Tafsir', '#B48C70'], learned: ['Apprentissages', '#F2C1A7'], name: ['Noms d’Allah', '#A58BC9'], free: ['Notions', '#AFC8B3']
};
const VUI = { tab: 'today', type: 'all' };
Acts.srTab = el => { VUI.tab = el.dataset.tab; refresh(); };
Acts.srType = el => { VUI.type = el.dataset.t; refresh(); };
Acts.editIntervals = () => formModal({
  title: 'Mes intervalles de révision ⏳',
  values: { iv: Reviews.intervals().join(', ') },
  fields: [{ key: 'iv', label: 'Jours après l’apprentissage', placeholder: '2, 7, 15, 30', hint: 'Sépare les nombres par des virgules. Ex : 2, 7, 15, 30. Les révisions déjà prévues gardent leur date.' }],
  onSave: v => {
    const arr = String(v.iv).split(/[,;\s]+/).map(Number).filter(n => Number.isFinite(n) && n > 0).map(Math.round);
    const uniq = [...new Set(arr)].sort((a, b) => a - b);
    if (!uniq.length) { toast('Indique au moins un nombre'); return false; }
    S.settings.intervals = uniq; save(); toast('Intervalles enregistrés ✨'); refresh();
  }
});
Acts.addFreeReview = () => formModal({
  title: 'Une notion à réviser 🌱',
  values: { from: today(), color: '#AFC8B3' },
  fields: [
    { key: 'title', label: 'Quoi réviser ?', required: true, placeholder: 'ex : Les conditions de la prière' },
    { key: 'note', label: 'Détails', type: 'textarea', rows: 2 },
    { key: 'from', label: 'Appris le', type: 'date' },
    { key: 'color', label: 'Couleur', type: 'color' }
  ],
  onSave: v => {
    const r = Reviews.schedule({ type: 'free', refId: 'free-' + uid(), title: v.title, note: v.note, color: v.color, from: v.from || today() });
    toast(`Première révision le ${fmtShort(r.due)} ✨`); refresh();
  }
});

Pages.revisions = {
  title: () => 'Révisions intelligentes',
  render() {
    const t = today(), m = monthKey();
    const every = DB.all('reviews');
    const present = Object.keys(REV_TYPES).filter(k => every.some(r => r.type === k));
    const all = VUI.type === 'all' ? every : every.filter(r => r.type === VUI.type);
    const late = all.filter(r => !r.done && r.due < t).sort((a, b) => a.due.localeCompare(b.due));
    const dueT = all.filter(r => !r.done && r.due === t);
    const upcoming = all.filter(r => !r.done && r.due > t).sort((a, b) => a.due.localeCompare(b.due));
    const done = all.filter(r => r.done).sort((a, b) => (b.doneDate || '').localeCompare(a.doneDate || ''));
    const mastered = DB.all('lessons').filter(l => l.status === 'mastered');
    const doneMonth = every.reduce((a, r) => a + (r.history || []).filter(h => (h.date || '').startsWith(m)).length, 0);
    const suggest = DB.all('lessons').filter(l => Stats.lessonDone(l) && l.status !== 'mastered' && !every.some(r => r.refId === l.id)).slice(0, 6);
    const tabs = [['today', `Révisions du jour · ${late.length + dueT.length}`], ['upcoming', `À venir · ${upcoming.length}`], ['done', `Terminées · ${done.length}`], ['mastered', `Leçons maîtrisées · ${mastered.length}`]];
    let body;
    if (VUI.tab === 'upcoming') body = upcoming.length ? `<div class="list">${upcoming.map(reviewItemHTML).join('')}</div>` : `<div class="card">${emptyHTML('calendar', 'Rien de prévu', 'Termine une leçon ou ajoute une notion à réviser.')}</div>`;
    else if (VUI.tab === 'done') body = done.length ? `<div class="list">${done.map(reviewItemHTML).join('')}</div>` : `<div class="card">${emptyHTML('star', 'Pas encore de cycle terminé', 'Ça viendra in cha Allah 🤍')}</div>`;
    else if (VUI.tab === 'mastered') body = mastered.length ? `<div class="list">${mastered.map(l => lessonItemHTML(l, { path: true })).join('')}</div>` : `<div class="card">${emptyHTML('star', 'Aucune leçon maîtrisée pour l’instant', 'Elles apparaîtront ici quand tu les marqueras « Maîtrisée ».')}</div>`;
    else body = (late.length ? `<h3 class="section-title"><span class="dot" style="--c:#E8B4BC"></span> En retard <span class="tag">${late.length}</span></h3><div class="list">${late.map(reviewItemHTML).join('')}</div>` : '')
      + (dueT.length ? `<h3 class="section-title"><span class="dot" style="--c:#C3B1E1"></span> Aujourd’hui <span class="tag">${dueT.length}</span></h3><div class="list">${dueT.map(reviewItemHTML).join('')}</div>` : '')
      + (!late.length && !dueT.length ? `<div class="card">${emptyHTML('sparkle', 'Tout est à jour 🌸', upcoming[0] ? `Prochaine révision le ${fmtDate(upcoming[0].due)}.` : 'Aucune révision prévue pour le moment.')}</div>` : '');
    return `<div class="page-head"><div><h2 class="page-title">Révisions intelligentes</h2><p class="page-sub">Pour ne pas oublier ce que j’apprends · J+${Reviews.intervals().join(', J+')}</p></div>
      <div class="row wrap"><button class="btn" data-act="editIntervals">${ic('clock')} Intervalles</button><button class="btn btn-primary" data-act="addFreeReview">${ic('plus')} Notion</button></div></div>
      <div class="grid grid-auto-s mb">
        ${statHTML('fire', late.length, 'en retard', '#E8B4BC')}
        ${statHTML('sparkle', dueT.length, 'aujourd’hui', '#C3B1E1')}
        ${statHTML('calendar', upcoming.filter(r => r.due <= addDays(t, 7)).length, 'dans les 7 jours', '#A7C7E7')}
        ${statHTML('check', doneMonth, 'révisions ce mois-ci', '#AFC8B3')}
        ${statHTML('star', mastered.length, 'leçons maîtrisées', '#A58BC9')}
      </div>
      ${present.length > 1 ? `<div class="chips mb"><button class="chip ${VUI.type === 'all' ? 'active' : ''}" data-act="srType" data-t="all">Tout</button>${present.map(k => `<button class="chip ${VUI.type === k ? 'active' : ''}" style="--c:${REV_TYPES[k][1]}" data-act="srType" data-t="${k}">${REV_TYPES[k][0]}</button>`).join('')}</div>` : ''}
      <div class="tabs mb">${tabs.map(([id, l]) => `<button class="tab ${VUI.tab === id ? 'active' : ''}" data-act="srTab" data-tab="${id}">${l}</button>`).join('')}</div>
      ${body}
      ${suggest.length ? `<h3 class="section-title">${ic('bulb')} Leçons suivies sans révisions</h3><div class="list">${suggest.map(l => `<div class="list-item" style="--c:${lessonStatus(l.status).color}"><div class="li-main clickable" data-act="openLesson" data-id="${l.id}"><div class="li-title">${esc(l.title)}</div><div class="li-sub">${lessonStatus(l.status).label}${l.date ? ' · le ' + fmtShort(l.date) : ''}</div></div><button class="btn btn-sm btn-soft" style="--c:#C3B1E1" data-act="scheduleLesson" data-id="${l.id}">${ic('sparkle')} Programmer</button></div>`).join('')}</div>` : ''}`;
  }
};

/* ---------- 5. Ce que j’ai appris aujourd’hui ---------- */
const LEARN_TYPES = [
  ['notion', 'Notion religieuse', '#C3B1E1', 'sparkle'], ['lesson', 'Enseignement d’un cours', '#A7C7E7', 'cap'],
  ['hadith', 'Hadith étudié', '#E8B4BC', 'quill'], ['verse', 'Verset marquant', '#B48C70', 'book'],
  ['explain', 'Explication découverte', '#AFC8B3', 'bulb'], ['reflect', 'Réflexion personnelle', '#F2C1A7', 'heart'],
  ['question', 'Question à approfondir', '#A58BC9', 'search']
];
const learnType = id => LEARN_TYPES.find(x => x[0] === id) || LEARN_TYPES[0];
const LEARN_CATS = ['Aqida', 'Fiqh', 'Hadith', 'Tafsir', 'Coran', 'Sira', 'Spiritualité', 'Comportement', 'Autre'];
const LUI = { type: 'all', cat: '' };
function learnedForm(x = {}) {
  const isNew = !x.id, hasRev = !isNew && DB.all('reviews').some(r => r.refId === x.id);
  formModal({
    title: isNew ? 'Ce que j’ai appris 💡' : 'Modifier', wide: true,
    values: { date: today(), type: 'notion', resolved: false, toReview: false, ...x },
    fields: [
      { row: [{ key: 'date', label: 'Date', type: 'date', required: true }, { key: 'type', label: 'Type', type: 'select', options: LEARN_TYPES.map(t => [t[0], t[1]]) }] },
      { key: 'title', label: 'En quelques mots', required: true, placeholder: 'ex : Les conditions de validité de la prière' },
      { key: 'text', label: 'Ce que j’ai appris', type: 'textarea', rows: 5 },
      { row: [{ key: 'category', label: 'Catégorie', list: LEARN_CATS, placeholder: 'ex : Fiqh' }, { key: 'source', label: 'Source / référence', placeholder: 'Cours, livre, enseignant, recueil…' }] },
      { key: 'resolved', label: 'Pour les questions', type: 'switch', text: 'J’ai trouvé la réponse' },
      ...(hasRev ? [] : [{ key: 'toReview', label: 'Révisions', type: 'switch', text: 'Ajouter à mes révisions intelligentes' }])
    ],
    onSave: v => {
      const rv = v.toReview; delete v.toReview;
      const it = isNew ? DB.add('learned', v) : DB.update('learned', x.id, v);
      if (rv && it) Reviews.schedule({ type: 'learned', refId: it.id, title: v.title, color: learnType(v.type)[2], from: v.date || today() });
      toast(isNew ? 'Bien noté 💡' : 'Modifié ✨'); refresh();
    },
    onDelete: isNew ? null : () => {
      DB.all('reviews').filter(r => r.refId === x.id).forEach(r => DB.remove('reviews', r.id));
      DB.remove('learned', x.id); toast('Supprimé'); refresh();
    }
  });
}
function learnedItemHTML(x) {
  const t = learnType(x.type);
  const hay = norm(`${x.title} ${x.text || ''} ${x.source || ''} ${x.category || ''} ${t[1]}`);
  return `<div class="list-item clickable" style="--c:${t[2]}" data-act="editLearned" data-id="${x.id}" data-hay="${esc(hay)}">
    <span class="res-thumb" style="--c:${t[2]};width:40px;height:40px">${ic(t[3])}</span>
    <div class="li-main"><div class="li-title">${esc(x.title)}</div>
      <div class="li-sub">${t[1]}${x.category ? ' · ' + esc(x.category) : ''}${x.source ? ' · ' + esc(x.source) : ''}</div>
      ${x.text ? `<div class="small mt-s" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(x.text)}</div>` : ''}</div>
    ${x.type === 'question' ? badge(x.resolved ? 'Résolue' : 'À approfondir', x.resolved ? '#A58BC9' : '#E8B4BC') : ''}</div>`;
}
Acts.addLearned = () => learnedForm();
Acts.editLearned = el => learnedForm(DB.get('learned', el.dataset.id));
Acts.learnType = el => { LUI.type = el.dataset.t; refresh(); };
Acts.learnCat = el => { LUI.cat = el.value; refresh(); };
Acts.filterLearned = el => {
  const box = $('#learnList'); filterByHay(box, el.value);
  $$('.learn-day', box).forEach(g => { g.style.display = $$('[data-hay]', g).some(x => x.style.display !== 'none') ? '' : 'none'; });
};
Pages.learned = {
  title: () => 'Ce que j’ai appris',
  render() {
    const all = DB.all('learned'), m = monthKey();
    let list = [...all].sort(byDateDesc);
    if (LUI.type !== 'all') list = list.filter(x => x.type === LUI.type);
    if (LUI.cat) list = list.filter(x => (x.category || '') === LUI.cat);
    const cats = [...new Set(all.map(x => x.category).filter(Boolean))].sort();
    const groups = {};
    list.forEach(x => { (groups[x.date || ''] = groups[x.date || ''] || []).push(x); });
    return `<div class="page-head"><div><h2 class="page-title">Ce que j’ai appris</h2><p class="page-sub">Une trace de chaque petite chose apprise 🌱</p></div>
      <button class="btn btn-primary" data-act="addLearned">${ic('plus')} J’ai appris…</button></div>
      <div class="grid grid-auto-s mb">
        ${statHTML('bulb', all.filter(x => x.date === today()).length, 'aujourd’hui', '#F2C1A7')}
        ${statHTML('calendar', all.filter(x => (x.date || '').startsWith(m)).length, 'ce mois-ci', '#A7C7E7')}
        ${statHTML('sparkle', all.length, 'au total', '#C3B1E1')}
        ${statHTML('search', all.filter(x => x.type === 'question' && !x.resolved).length, 'questions ouvertes', '#A58BC9')}
      </div>
      <div class="card mb"><div class="field-row">
        <div class="field"><label>Rechercher</label><div class="search">${ic('search')}<input class="input" placeholder="Un mot, une source…" data-input="filterLearned"></div></div>
        <div class="field"><label>Catégorie</label><select class="input" data-change="learnCat"><option value="">Toutes</option>${cats.map(c => `<option ${LUI.cat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div></div>
        <div class="chips"><button class="chip ${LUI.type === 'all' ? 'active' : ''}" data-act="learnType" data-t="all">Tout</button>${LEARN_TYPES.map(t => `<button class="chip ${LUI.type === t[0] ? 'active' : ''}" style="--c:${t[2]}" data-act="learnType" data-t="${t[0]}">${t[1]}</button>`).join('')}</div></div>
      <div id="learnList">${Object.keys(groups).length ? Object.entries(groups).map(([d, xs]) => `<div class="learn-day"><h3 class="section-title">${ic('calendar')} ${d ? capitalize(fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })) : 'Sans date'}</h3><div class="list">${xs.map(learnedItemHTML).join('')}</div></div>`).join('')
        : `<div class="card">${emptyHTML('bulb', all.length ? 'Rien ne correspond' : 'Ton carnet est vide', 'Une notion, un hadith, un verset, une question… tout compte 🤍', all.length ? '' : `<button class="btn btn-primary" data-act="addLearned">${ic('plus')} Ajouter</button>`)}</div>`}</div>`;
  }
};

/* ---------- 6. Les 99 noms d’Allah ---------- */
/* Liste la plus répandue (rapportée par at-Tirmidhî). Traductions indicatives :
   la signification détaillée est à compléter avec TES sources. */
const NAMES = `الرحمن|Ar-Rahmân|Le Tout Miséricordieux;الرحيم|Ar-Rahîm|Le Très Miséricordieux;الملك|Al-Malik|Le Roi, le Souverain;القدوس|Al-Quddûs|Le Pur, le Saint;السلام|As-Salâm|La Paix, Source de paix;المؤمن|Al-Mu’min|Celui qui accorde la sécurité;المهيمن|Al-Muhaymin|Celui qui veille sur tout;العزيز|Al-‘Azîz|Le Tout-Puissant, l’Invincible;الجبار|Al-Jabbâr|Le Contraignant;المتكبر|Al-Mutakabbir|Le Suprêmement Grand;
الخالق|Al-Khâliq|Le Créateur;البارئ|Al-Bâri’|Celui qui donne l’existence;المصور|Al-Musawwir|Celui qui donne forme;الغفار|Al-Ghaffâr|Celui qui pardonne sans cesse;القهار|Al-Qahhâr|Le Dominateur suprême;الوهاب|Al-Wahhâb|Le Donateur généreux;الرزاق|Ar-Razzâq|Le Pourvoyeur;الفتاح|Al-Fattâh|Celui qui ouvre, le Juge;العليم|Al-‘Alîm|L’Omniscient;القابض|Al-Qâbid|Celui qui restreint;
الباسط|Al-Bâsit|Celui qui étend ses dons;الخافض|Al-Khâfid|Celui qui abaisse;الرافع|Ar-Râfi‘|Celui qui élève;المعز|Al-Mu‘izz|Celui qui honore;المذل|Al-Mudhill|Celui qui humilie;السميع|As-Samî‘|Celui qui entend tout;البصير|Al-Basîr|Celui qui voit tout;الحكم|Al-Hakam|L’Arbitre, le Juge;العدل|Al-‘Adl|Le Juste;اللطيف|Al-Latîf|Le Subtil, le Bienveillant;
الخبير|Al-Khabîr|Le Parfaitement Informé;الحليم|Al-Halîm|Le Longanime;العظيم|Al-‘Azîm|L’Immense;الغفور|Al-Ghafûr|Le Pardonneur;الشكور|Ash-Shakûr|Le Reconnaissant;العلي|Al-‘Aliyy|Le Très-Haut;الكبير|Al-Kabîr|Le Très-Grand;الحفيظ|Al-Hafîz|Le Préservateur;المقيت|Al-Muqît|Celui qui nourrit et maintient;الحسيب|Al-Hasîb|Celui qui suffit, qui tient compte;
الجليل|Al-Jalîl|Le Majestueux;الكريم|Al-Karîm|Le Généreux;الرقيب|Ar-Raqîb|L’Observateur;المجيب|Al-Mujîb|Celui qui exauce;الواسع|Al-Wâsi‘|Le Vaste;الحكيم|Al-Hakîm|Le Sage;الودود|Al-Wadûd|Le Bien-Aimant;المجيد|Al-Majîd|Le Glorieux;الباعث|Al-Bâ‘ith|Celui qui ressuscite;الشهيد|Ash-Shahîd|Le Témoin;
الحق|Al-Haqq|La Vérité;الوكيل|Al-Wakîl|Le Garant, Celui à qui l’on s’en remet;القوي|Al-Qawiyy|Le Fort;المتين|Al-Matîn|L’Inébranlable;الولي|Al-Waliyy|Le Protecteur, l’Allié;الحميد|Al-Hamîd|Le Digne de louange;المحصي|Al-Muhsî|Celui qui dénombre tout;المبدئ|Al-Mubdi’|Celui qui commence la création;المعيد|Al-Mu‘îd|Celui qui la fait revenir;المحيي|Al-Muhyî|Celui qui donne la vie;
المميت|Al-Mumît|Celui qui donne la mort;الحي|Al-Hayy|Le Vivant;القيوم|Al-Qayyûm|Celui qui subsiste par Lui-même;الواجد|Al-Wâjid|Celui qui ne manque de rien;الماجد|Al-Mâjid|Le Noble;الواحد|Al-Wâhid|L’Unique;الأحد|Al-Ahad|L’Un;الصمد|As-Samad|Celui vers qui l’on se tourne en tout besoin;القادر|Al-Qâdir|Le Capable;المقتدر|Al-Muqtadir|Le Détenteur du pouvoir absolu;
المقدم|Al-Muqaddim|Celui qui fait avancer;المؤخر|Al-Mu’akhkhir|Celui qui fait reculer;الأول|Al-Awwal|Le Premier;الآخر|Al-Âkhir|Le Dernier;الظاهر|Az-Zâhir|L’Apparent;الباطن|Al-Bâtin|Le Caché;الوالي|Al-Wâlî|Le Maître de toute chose;المتعالي|Al-Muta‘âlî|Le Sublime;البر|Al-Barr|Le Bienfaisant;التواب|At-Tawwâb|Celui qui accueille le repentir;
المنتقم|Al-Muntaqim|Celui qui punit les injustes;العفو|Al-‘Afuww|Celui qui efface les fautes;الرؤوف|Ar-Ra’ûf|Le Très Compatissant;مالك الملك|Mâlik al-Mulk|Le Possesseur du Royaume;ذو الجلال والإكرام|Dhû al-Jalâli wa al-Ikrâm|Le Détenteur de la Majesté et de la Générosité;المقسط|Al-Muqsit|L’Équitable;الجامع|Al-Jâmi‘|Celui qui rassemble;الغني|Al-Ghaniyy|Celui qui se suffit à Lui-même;المغني|Al-Mughnî|Celui qui enrichit;المانع|Al-Mâni‘|Celui qui empêche, qui protège;
الضار|Ad-Dârr|Celui qui décrète l’épreuve;النافع|An-Nâfi‘|Celui qui accorde le bienfait;النور|An-Nûr|La Lumière;الهادي|Al-Hâdî|Le Guide;البديع|Al-Badî‘|Le Créateur sans modèle;الباقي|Al-Bâqî|Celui qui demeure;الوارث|Al-Wârith|L’Héritier;الرشيد|Ar-Rashîd|Celui qui guide vers la droiture;الصبور|As-Sabûr|Le Patient`
  .split(';').map(s => s.trim()).filter(Boolean).map((s, i) => { const [ar, tr, fr] = s.split('|'); return { n: i + 1, ar, tr, fr }; });
const NAME_STATES = [['none', 'Pas encore découvert', '#CFC4C6'], ['discovered', 'Découvert', '#A7C7E7'], ['learning', 'En apprentissage', '#E8B4BC'], ['memorized', 'Mémorisé', '#A58BC9']];
const nameState = id => NAME_STATES.find(x => x[0] === id) || NAME_STATES[0];
const nameData = n => (S.names && S.names[n]) || {};
function nameSet(n, patch) { S.names = S.names || {}; S.names[n] = { ...nameData(n), ...patch }; save(); }
const NUI = { f: 'all' };

function nameModal(n) {
  const x = NAMES[n - 1]; if (!x) return;
  const d = nameData(n), st = nameState(d.state), r = Reviews.forRef('name', 'name-' + n);
  const sec = (l, v) => (v ? `<p class="label mt">${l}</p><p style="white-space:pre-wrap">${esc(v)}</p>` : '');
  openModal({
    title: `${n}. ${esc(x.tr)}`,
    body: `<div class="card tinted center" style="--c:${d.color || st[2]}"><div class="arabic" style="font-size:2.6rem;direction:rtl">${x.ar}</div><div class="bold">${esc(x.tr)}</div><div class="muted">${esc(d.fr || x.fr)}</div></div>
      <p class="label mt">Où j’en suis</p>
      <div class="chips mt-s">${NAME_STATES.map(s => `<button class="chip ${(d.state || 'none') === s[0] ? 'active' : ''}" style="--c:${s[2]}" data-act="setNameState" data-n="${n}" data-s="${s[0]}">${s[1]}</button>`).join('')}</div>
      ${sec('Signification (d’après mes sources)', d.meaning)}${sec('Mes notes', d.notes)}${sec('Références & sources', d.sources)}
      ${!d.meaning && !d.notes ? '<p class="small muted mt">Ajoute la signification et tes notes à partir de tes cours, livres ou enseignants 🤍</p>' : ''}
      <div class="divider"></div>
      ${r ? `<div class="row wrap between"><span class="small">Révision prévue le <b>${fmtDate(r.due)}</b></span><button class="btn btn-sm btn-soft" style="--c:#C3B1E1" data-act="openReview" data-id="${r.id}">${ic('sparkle')} Réviser</button></div>`
        : `<button class="btn btn-sm btn-soft" style="--c:#C3B1E1" data-act="scheduleName" data-n="${n}">${ic('sparkle')} Ajouter aux révisions</button>`}`,
    foot: `<button class="btn btn-ghost" data-close>Fermer</button><button class="btn btn-primary" data-act="editName" data-n="${n}">${ic('pen')} Mes notes</button>`
  });
}
Acts.openName = el => nameModal(Number(el.dataset.n));
Acts.setNameState = el => {
  const n = Number(el.dataset.n), s = el.dataset.s;
  nameSet(n, { state: s, stateDate: today(), ...(s === 'memorized' && !nameData(n).memDate ? { memDate: today() } : {}) });
  if (s === 'memorized') toast('Machaa Allah 🤍');
  closeParentModal(el); refresh(); nameModal(n);
};
Acts.scheduleName = el => {
  const n = Number(el.dataset.n), x = NAMES[n - 1];
  const r = Reviews.schedule({ type: 'name', refId: 'name-' + n, title: `${x.tr} · ${x.ar}`, color: nameData(n).color || '#A58BC9' });
  if (!nameData(n).state || nameData(n).state === 'none') nameSet(n, { state: 'learning', stateDate: today() });
  toast(`Première révision le ${fmtShort(r.due)} ✨`);
  closeParentModal(el); refresh(); nameModal(n);
};
Acts.editName = el => {
  const n = Number(el.dataset.n), x = NAMES[n - 1], d = nameData(n);
  closeParentModal(el);
  formModal({
    title: `${x.tr} · mes notes`,
    values: { fr: d.fr || '', meaning: d.meaning || '', notes: d.notes || '', sources: d.sources || '', color: d.color || nameState(d.state)[2] },
    fields: [
      { key: 'fr', label: 'Ma traduction', placeholder: x.fr, hint: 'Laisse vide pour garder la traduction indicative.' },
      { key: 'meaning', label: 'Signification (d’après mes sources)', type: 'textarea', rows: 4 },
      { key: 'notes', label: 'Mes notes personnelles', type: 'textarea', rows: 3 },
      { key: 'sources', label: 'Références & sources', type: 'textarea', rows: 2, placeholder: 'Livre, cours, enseignant…' },
      { key: 'color', label: 'Couleur de la carte', type: 'color' }
    ],
    onSave: v => {
      nameSet(n, v);
      if (!nameData(n).state || nameData(n).state === 'none') nameSet(n, { state: 'discovered', stateDate: today() });
      toast('Enregistré ✨'); refresh(); setTimeout(() => nameModal(n), 60);
    }
  });
};
Acts.nameFilter = el => { NUI.f = el.dataset.f; refresh(); };
Acts.filterNames = el => filterByHay($('#namesGrid'), el.value);

Pages.names = {
  title: () => 'Les 99 noms d’Allah',
  render() {
    const counts = { none: 0, discovered: 0, learning: 0, memorized: 0 };
    NAMES.forEach(x => { counts[nameData(x.n).state || 'none']++; });
    const p = pct(counts.memorized, 99), seen = 99 - counts.none;
    const list = NAMES.filter(x => NUI.f === 'all' || (nameData(x.n).state || 'none') === NUI.f);
    return `<div class="page-head"><div><h2 class="page-title">Asma ul-Husna</h2><p class="page-sub">Les plus beaux noms, un à un 🤍</p></div></div>
      <div class="card tinted mb" style="--c:#A58BC9"><div class="row wrap" style="gap:22px">
        ${ringHTML(p, p + '%', `${counts.memorized}/99`, '#A58BC9', 116)}
        <div class="grow" style="min-width:200px"><h3 style="font-size:1.5rem">Mon apprentissage</h3>
          <p class="small muted mb">${counts.memorized} mémorisé${counts.memorized > 1 ? 's' : ''} · ${seen} découvert${seen > 1 ? 's' : ''} sur 99</p>
          ${bar(pct(seen, 99), '#C3B1E1', 'thin')}<div class="mt-s">${bar(p, '#A58BC9', 'thick')}</div>
          <div class="row wrap mt" style="gap:6px">${NAME_STATES.slice(1).map(s => badge(`${counts[s[0]]} · ${s[1]}`, s[2])).join('')}</div></div></div>
        <p class="tiny muted mt">Liste la plus répandue, rapportée par at-Tirmidhî (les savants ont discuté de cette énumération). Les traductions sont indicatives : vérifie et complète avec tes sources.</p></div>
      <div class="card mb"><div class="search mb">${ic('search')}<input class="input" placeholder="Chercher un nom (arabe, translittération, français)…" data-input="filterNames"></div>
        <div class="chips"><button class="chip ${NUI.f === 'all' ? 'active' : ''}" data-act="nameFilter" data-f="all">Tous · 99</button>${NAME_STATES.map(s => `<button class="chip ${NUI.f === s[0] ? 'active' : ''}" style="--c:${s[2]}" data-act="nameFilter" data-f="${s[0]}">${s[1]} · ${counts[s[0]]}</button>`).join('')}</div></div>
      <div class="grid grid-auto-s" id="namesGrid">${list.map(x => {
        const d = nameData(x.n), st = nameState(d.state);
        return `<div class="name-card" style="--c:${d.color || st[2]}" data-act="openName" data-n="${x.n}" data-hay="${esc(norm(`${x.n} ${x.ar} ${x.tr} ${d.fr || x.fr}`))}">
          <span class="num">${x.n}</span><span class="state"><span class="dot" style="--c:${st[2]}"></span></span>
          <div class="arabic" style="direction:rtl">${x.ar}</div><div class="translit">${esc(x.tr)}</div><div class="fr">${esc(d.fr || x.fr)}</div></div>`;
      }).join('') || `<div class="card" style="grid-column:1/-1">${emptyHTML('star', 'Aucun nom ici', '')}</div>`}</div>`;
  }
};

/* ---------- 7. Intégrations entre rubriques ---------- */
Hooks.on('review', ({ r, result }) => {
  if (r.type === 'lesson') {
    const l = DB.get('lessons', r.refId); if (!l) return;
    if (result === 'fail' || result === 'hard') l.status = 'review';
    else if (r.done) l.status = 'mastered';
    else if (l.status === 'review') l.status = 'done';
    save();
  } else if (r.type === 'name') {
    const n = Number(String(r.refId).replace('name-', '')); if (!n) return;
    if (r.done) nameSet(n, { state: 'memorized', memDate: nameData(n).memDate || today() });
    else if (result === 'fail') nameSet(n, { state: 'learning' });
  }
});

NavCounts.revisions = () => Stats.dueReviews().length;
SEARCH.modules = { label: 'Module', icon: 'cap', route: m => 'cours/' + m.id, title: m => m.name };
SEARCH.chapters = { label: 'Chapitre', icon: 'books', route: c => 'cours/' + c.moduleId, title: c => c.name };
SEARCH.lessons = { label: 'Leçon', icon: 'cap', route: l => { const c = DB.get('chapters', l.chapterId); return c ? 'cours/' + c.moduleId : 'cours'; }, title: l => l.title };
SEARCH.tafsir = { label: 'Tafsir', icon: 'quill', route: t => 'tafsir/' + t.id, title: t => 'Tafsir · ' + surahName(t.surah), extra: t => surahName(t.surah) };
SEARCH.tafsirParts = { label: 'Partie de tafsir', icon: 'quill', route: p => 'tafsir/' + p.tafsirId, title: p => { const t = DB.get('tafsir', p.tafsirId); return `${t ? surahName(t.surah) : 'Tafsir'} · v. ${p.ayahStart}–${p.ayahEnd}`; }, extra: p => { const t = DB.get('tafsir', p.tafsirId); return t ? surahName(t.surah) : ''; } };
SEARCH.learned = { label: 'Apprentissage', icon: 'bulb', route: () => 'learned', title: x => x.title };

Widgets.learned = {
  title: 'Ce que j’ai appris', icon: 'bulb', color: '#F2C1A7', route: 'learned',
  render() {
    const list = [...DB.all('learned')].sort(byDateDesc).slice(0, 3);
    if (!list.length) return emptyHTML('bulb', 'Rien noté pour l’instant', 'Garde une trace de chaque petite chose apprise 🌱', `<button class="btn btn-sm btn-soft" data-act="addLearned">${ic('plus')} Ajouter</button>`);
    return `<div class="list">${list.map(learnedItemHTML).join('')}</div><button class="btn btn-sm btn-ghost mt-s" data-act="addLearned">${ic('plus')} Ajouter</button>`;
  }
};
Widgets.names = {
  title: 'Les 99 noms', icon: 'star', color: '#A58BC9', route: 'names',
  render() {
    const mem = NAMES.filter(x => nameData(x.n).state === 'memorized').length;
    const next = NAMES.find(x => nameData(x.n).state === 'learning') || NAMES.find(x => !nameData(x.n).state || nameData(x.n).state === 'none');
    return `<div class="progress-label"><span>${mem}/99 mémorisés</span><span>${pct(mem, 99)}%</span></div>${bar(pct(mem, 99), '#A58BC9')}
      ${next ? `<p class="tiny muted mt">${nameData(next.n).state === 'learning' ? 'En cours d’apprentissage' : 'Prochain nom à découvrir'}</p><div class="name-card mt-s" style="--c:${nameData(next.n).color || '#C3B1E1'}" data-act="openName" data-n="${next.n}"><span class="num">${next.n}</span><div class="arabic" style="direction:rtl">${next.ar}</div><div class="translit">${esc(next.tr)}</div><div class="fr">${esc(nameData(next.n).fr || next.fr)}</div></div>` : '<p class="small mt">Les 99 noms sont mémorisés, machaa Allah 🤍</p>'}`;
  }
};

/* ===================== FIN DU BLOC 4 ===================== */
/* =========================================================
   SAFE PLACE — Bloc 5 / Ma pratique & mes ressources
   (prières, adhkar, douas, bibliothèque, livres, audio/vidéo)
   À coller SOUS le bloc 4.
   ========================================================= */

/* ---------- 0. Associations partagées (sourate, chapitre, sujet) ---------- */
const surahAssocOptions = () => [['', '— Aucune —'], ...surahOptions()];
const assocFields = () => [
  { row: [
    { key: 'surah', label: 'Sourate associée', type: 'select', options: surahAssocOptions() },
    { key: 'chapterId', label: 'Chapitre de cours associé', type: 'select', options: [['', '— Aucun —'], ...chapterOptions()] }
  ] },
  { key: 'topic', label: 'Sujet', placeholder: 'ex : la patience, la prière…' }
];
function normAssoc(v) { v.surah = v.surah ? Number(v.surah) : ''; return v; }
function assocLabel(x) {
  const out = [];
  if (x.surah) out.push('📖 ' + surahName(x.surah));
  if (x.chapterId) { const c = DB.get('chapters', x.chapterId); if (c) out.push('🎓 ' + c.name); }
  if (x.topic) out.push('# ' + x.topic);
  return out.join(' · ');
}
const lastDays = n => Array.from({ length: n }, (_, i) => addDays(today(), i - n + 1));

/* ---------- 1. Mes prières ---------- */
const PUI = { tab: 'day', date: today(), month: monthKey() };
const PRAYER_MSG = [
  'Chaque prière est un nouveau rendez-vous 🤍',
  'Pas de pression : on avance doucement, jour après jour 🌸',
  'Ce suivi est pour toi seule, avec bienveillance ✨',
  'Un petit pas aujourd’hui compte déjà beaucoup 🌙'
];
function prayerCounts(days) {
  const c = { ontime: 0, late: 0, missed: 0, none: 0 };
  days.forEach(d => { const day = S.prayers[d] || {}; PRAYERS.forEach(p => { c[day[p.id] || 'none']++; }); });
  return c;
}
function daysOfMonth(mk) {
  const out = []; let d = mk + '-01';
  while (d.startsWith(mk) && d <= today()) { out.push(d); d = addDays(d, 1); }
  return out;
}
Acts.prTab = el => { PUI.tab = el.dataset.tab; refresh(); };
Acts.prDay = el => { const d = addDays(PUI.date, Number(el.dataset.dir)); if (d <= today()) { PUI.date = d; refresh(); } };
Acts.prToday = () => { PUI.date = today(); refresh(); };
Acts.prWeek = el => { const d = addDays(PUI.date, 7 * Number(el.dataset.dir)); PUI.date = d > today() ? today() : d; refresh(); };
Acts.prMonth = el => { const d = toDate(PUI.month + '-01'); d.setMonth(d.getMonth() + Number(el.dataset.dir)); PUI.month = isoOf(d).slice(0, 7); refresh(); };
Acts.prOpenDay = el => { if (el.dataset.d > today()) return; PUI.date = el.dataset.d; PUI.tab = 'day'; refresh(); };
Acts.setPrayer = el => {
  const d = el.dataset.d, p = el.dataset.p, s = el.dataset.s;
  const day = S.prayers[d] || (S.prayers[d] = {});
  if (day[p] === s) delete day[p]; else day[p] = s;
  if (!Object.keys(day).length) delete S.prayers[d];
  save();
  if (Stats.prayersOn(d) === 5 && s !== 'missed') toast('Tes 5 prières, machaa Allah 🤍');
  refresh();
};

function prayerDayView() {
  const d = PUI.date, day = S.prayers[d] || {}, n = Stats.prayersOn(d);
  const msg = PRAYER_MSG[toDate(d).getDate() % PRAYER_MSG.length];
  return `<div class="card mb">
    <div class="cal-head"><button class="icon-btn" data-act="prDay" data-dir="-1">${ic('chevL')}</button>
      <h3>${capitalize(fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long' }))}</h3>
      <button class="icon-btn" data-act="prDay" data-dir="1" ${d >= today() ? 'style="opacity:.3"' : ''}>${ic('chevR')}</button></div>
    ${d !== today() ? `<button class="btn btn-sm btn-ghost mb" data-act="prToday">${ic('chevL')} Revenir à aujourd’hui</button>` : ''}
    <div class="row wrap mb" style="gap:18px">${ringHTML(pct(n, 5), n + '/5', 'prières', '#A58BC9', 100)}<p class="grow small muted" style="min-width:180px">${msg}</p></div>
    <div class="stack">${PRAYERS.map(p => {
      const st = day[p.id] || '', c = st ? PRAYER_STATES[st].color : '#E2CDB5';
      return `<div class="prayer-row" style="--c:${c}"><div class="prayer-name">${p.name}<span class="arabic">${p.ar}</span></div>
        <div class="p-states">${Object.entries(PRAYER_STATES).map(([k, s]) => `<button class="p-btn ${st === k ? 'on' : ''}" style="--sc:${s.color}" data-act="setPrayer" data-d="${d}" data-p="${p.id}" data-s="${k}">${s.label}</button>`).join('')}</div></div>`;
    }).join('')}</div>
    <p class="tiny muted mt">Touche à nouveau un état pour l’effacer.</p></div>`;
}
function prayerWeekView() {
  const ws = startOfWeek(PUI.date), days = Array.from({ length: 7 }, (_, i) => addDays(ws, i)), t = today();
  const c = prayerCounts(days.filter(d => d <= t));
  const cell = (d, p) => {
    if (d > t) return `<div style="aspect-ratio:1;border-radius:10px;background:color-mix(in srgb,var(--line) 50%,transparent);opacity:.4"></div>`;
    const st = (S.prayers[d] || {})[p.id], col = st ? PRAYER_STATES[st].color : '';
    return `<button title="${p.name} · ${fmtShort(d)}" data-act="cyclePrayer" data-d="${d}" data-p="${p.id}" style="aspect-ratio:1;border-radius:10px;display:grid;place-items:center;color:#fff;background:${col || 'color-mix(in srgb,#A58BC9 8%,var(--surface))'};border:1.5px solid ${col || 'var(--line)'}">${st === 'ontime' ? ic('check') : st === 'late' ? ic('clock') : ''}</button>`;
  };
  return `<div class="card mb">
    <div class="cal-head"><button class="icon-btn" data-act="prWeek" data-dir="-1">${ic('chevL')}</button>
      <h3>Semaine du ${fmtDate(ws, { day: 'numeric', month: 'long' })}</h3>
      <button class="icon-btn" data-act="prWeek" data-dir="1">${ic('chevR')}</button></div>
    <div class="row wrap mb" style="gap:6px">${badge(c.ontime + ' à l’heure', PRAYER_STATES.ontime.color)}${badge(c.late + ' en retard', PRAYER_STATES.late.color)}</div>
    <div style="display:grid;grid-template-columns:64px repeat(7,minmax(0,1fr));gap:6px;align-items:center">
      <div></div>${days.map(d => `<div class="tiny bold center ${d === t ? '' : 'muted'}" style="${d === t ? 'color:var(--primary)' : ''}">${capitalize(toDate(d).toLocaleDateString('fr-FR', { weekday: 'short' }).slice(0, 3))}<br>${toDate(d).getDate()}</div>`).join('')}
      ${PRAYERS.map(p => `<div class="small bold">${p.name}</div>${days.map(d => cell(d, p)).join('')}`).join('')}
    </div>
    <p class="tiny muted mt">Touche une case pour changer l’état : à l’heure → en retard → pas cette fois → vide.</p></div>`;
}
function prayerMonthView() {
  const mk = PUI.month, first = mk + '-01', start = startOfWeek(first), t = today();
  const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const c = prayerCounts(daysOfMonth(mk));
  const full = daysOfMonth(mk).filter(d => Stats.prayersOn(d) === 5).length;
  return `<div class="card mb">
    <div class="cal-head"><button class="icon-btn" data-act="prMonth" data-dir="-1">${ic('chevL')}</button>
      <h3>${toDate(first).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</h3>
      <button class="icon-btn" data-act="prMonth" data-dir="1">${ic('chevR')}</button></div>
    <div class="row wrap mb" style="gap:6px">${badge(c.ontime + c.late + ' prières suivies', '#A58BC9')}${badge(full + ' jour' + (full > 1 ? 's' : '') + ' complet' + (full > 1 ? 's' : ''), '#C3B1E1')}</div>
    <div class="cal-grid">${['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(d => `<div class="cal-dow">${d}</div>`).join('')}
    ${cells.map(d => {
      const n = Stats.prayersOn(d), lvl = n === 5 ? 4 : n >= 3 ? 3 : n >= 2 ? 2 : n >= 1 ? 1 : 0;
      return `<div class="cal-day ${d.slice(0, 7) !== mk ? 'out' : ''} ${d === t ? 'today' : ''} ${lvl ? 'lvl' + lvl : ''}" style="--c:#A58BC9" data-act="prOpenDay" data-d="${d}"><span>${toDate(d).getDate()}</span>${n ? `<span class="tiny">${n}/5</span>` : ''}</div>`;
    }).join('')}</div>
    <p class="tiny muted mt">Touche un jour pour le voir ou le compléter 🌙</p></div>`;
}
function prayerStatsView() {
  const d30 = lastDays(30), c = prayerCounts(d30);
  const per = PRAYERS.map(p => {
    let on = 0, late = 0;
    d30.forEach(d => { const s = (S.prayers[d] || {})[p.id]; if (s === 'ontime') on++; else if (s === 'late') late++; });
    return { p, on, late };
  });
  const weeks = Array.from({ length: 8 }, (_, i) => startOfWeek(addDays(today(), -7 * (7 - i))));
  const wdata = weeks.map(w => ({ l: `${toDate(w).getDate()}/${toDate(w).getMonth() + 1}`, v: Array.from({ length: 7 }, (_, k) => addDays(w, k)).filter(d => d <= today()).reduce((a, d) => a + Stats.prayersOn(d), 0) }));
  return `<div class="grid grid-auto-s mb">
      ${statHTML('check', c.ontime, 'à l’heure · 30 j', PRAYER_STATES.ontime.color)}
      ${statHTML('clock', c.late, 'en retard · 30 j', PRAYER_STATES.late.color)}
      ${statHTML('moon', pct(c.ontime + c.late, 150) + '%', 'régularité · 30 j', '#C3B1E1')}
      ${statHTML('star', d30.filter(d => Stats.prayersOn(d) === 5).length, 'jours complets · 30 j', '#E8B4BC')}
    </div>
    <div class="grid grid-2">
      <div class="card accent-top" style="--c:#A58BC9"><div class="card-head"><div class="card-ico">${ic('moon')}</div><div class="card-title">Par prière · 30 jours</div></div>
        <div class="stack">${per.map(x => `<div><div class="progress-label"><span>${x.p.name}</span><span>${x.on + x.late}/30</span></div>${bar(pct(x.on + x.late, 30), '#A58BC9')}<p class="tiny muted mt-s">${x.on} à l’heure · ${x.late} en retard</p></div>`).join('')}</div></div>
      <div class="card accent-top" style="--c:#C3B1E1"><div class="card-head"><div class="card-ico">${ic('chart')}</div><div class="card-title">Prières par semaine</div></div>
        ${barsHTML(wdata, '#C3B1E1')}<p class="tiny muted mt-s">Sur 35 prières par semaine</p></div>
      <div class="card accent-top" style="--c:#E8B4BC;grid-column:1/-1"><div class="card-head"><div class="card-ico">${ic('fire')}</div><div class="card-title">Ma régularité</div></div>
        ${heatHTML(26, d => { const n = Stats.prayersOn(d); return n === 5 ? 4 : n >= 3 ? 3 : n >= 2 ? 2 : n >= 1 ? 1 : 0; }, '#A58BC9', d => Stats.prayersOn(d) + '/5')}
        <p class="tiny muted mt-s">Ce n’est pas une note : juste un miroir doux pour t’aider à avancer 🤍</p></div>
    </div>`;
}
Pages.prayers = {
  title: () => 'Mes prières',
  render() {
    const tabs = [['day', 'Jour'], ['week', 'Semaine'], ['month', 'Mois'], ['stats', 'Statistiques']];
    const views = { day: prayerDayView, week: prayerWeekView, month: prayerMonthView, stats: prayerStatsView };
    return `<div class="page-head"><div><h2 class="page-title">Mes prières</h2><p class="page-sub">Mon suivi personnel, discret et bienveillant</p></div></div>
      <div class="tabs mb">${tabs.map(([id, l]) => `<button class="tab ${PUI.tab === id ? 'active' : ''}" data-act="prTab" data-tab="${id}">${l}</button>`).join('')}</div>
      ${(views[PUI.tab] || prayerDayView)()}`;
  }
};

/* ---------- 2. Mes adhkar (+ compteur) ---------- */
const AUI = { list: null };
function adhkarLog() { return S.adhkarLog || (S.adhkarLog = {}); }
const dhikrReps = x => Math.max(1, Number(x.reps) || 1);
const dhikrCount = (d, id) => (adhkarLog()[d] || {})[id] || 0;
const dhikrDone = (d, x) => dhikrCount(d, x.id) >= dhikrReps(x);
function setDhikrCount(d, id, n) {
  const log = adhkarLog(), day = log[d] || (log[d] = {});
  if (n <= 0) delete day[id]; else day[id] = n;
  if (!Object.keys(day).length) delete log[d];
  save();
}
function ensureAdhkarLists() {
  if (S.meta.adhkarInit) return;
  S.meta.adhkarInit = true;
  [['Adhkar du matin', '#F2C1A7'], ['Adhkar du soir', '#A58BC9'], ['Après la prière', '#A7C7E7'], ['Avant de dormir', '#C3B1E1']]
    .forEach(([name, color], i) => DB.add('adhkarLists', { name, color, order: i }));
}
const adhkarLists = () => DB.all('adhkarLists').sort(sortByOrder);
const listItems = id => DB.all('adhkar').filter(x => (x.lists || []).includes(id)).sort(sortByOrder);
function listPct(id, d = today()) { const it = listItems(id); return pct(it.filter(x => dhikrDone(d, x)).length, it.length); }

function adhkarListForm(l = {}) {
  const isNew = !l.id;
  formModal({
    title: isNew ? 'Nouvelle liste 📿' : 'Modifier la liste',
    values: { color: '#AFC8B3', ...l },
    fields: [{ key: 'name', label: 'Nom de la liste', required: true, placeholder: 'ex : Mes adhkar du vendredi' }, { key: 'desc', label: 'Description', type: 'textarea', rows: 2 }, { key: 'color', label: 'Couleur', type: 'color' }],
    onSave: v => {
      if (isNew) { const it = DB.add('adhkarLists', { ...v, order: DB.all('adhkarLists').length }); AUI.list = it.id; }
      else DB.update('adhkarLists', l.id, v);
      toast('Liste enregistrée 📿'); refresh();
    },
    onDelete: isNew ? null : () => {
      DB.all('adhkar').forEach(x => { if ((x.lists || []).includes(l.id)) x.lists = x.lists.filter(i => i !== l.id); });
      DB.remove('adhkarLists', l.id); AUI.list = null; toast('Liste supprimée'); refresh();
    }
  });
}
function dhikrForm(x = {}, listId) {
  const isNew = !x.id, lists = adhkarLists();
  const sel = new Set(x.lists || (listId ? [listId] : []));
  formModal({
    title: isNew ? 'Nouveau dhikr 📿' : 'Modifier le dhikr', wide: true,
    intro: '<p class="small muted mb">Recopie le texte depuis une source fiable (livre ou enseignant), avec sa référence 🤍</p>',
    values: { reps: 1, color: '#AFC8B3', ...x },
    fields: [
      { key: 'title', label: 'Titre (pour t’y retrouver)', required: true, placeholder: 'ex : Dhikr n°1 du matin' },
      { key: 'ar', label: 'Texte arabe', type: 'textarea', rows: 3, dir: 'rtl' },
      { key: 'translit', label: 'Translittération', type: 'textarea', rows: 2 },
      { key: 'fr', label: 'Traduction', type: 'textarea', rows: 3 },
      { row: [{ key: 'source', label: 'Source / référence', placeholder: 'Recueil, numéro, ouvrage…' }, { key: 'reps', label: 'Répétitions (selon ta référence)', type: 'number', min: 1 }] },
      { type: 'html', html: `<div class="field"><label>Dans mes listes</label><div class="chips">${lists.map(l => `<button type="button" class="chip ${sel.has(l.id) ? 'active' : ''}" style="--c:${l.color}" data-act="toggleChip" data-name="lists" data-val="${l.id}">${esc(l.name)}</button>`).join('')}</div></div>` },
      { key: 'notes', label: 'Mes notes', type: 'textarea', rows: 2 },
      { key: 'color', label: 'Couleur', type: 'color' }
    ],
    onSave: (v, m) => {
      v.lists = $$('[data-name="lists"].active', m.el).map(b => b.dataset.val);
      v.reps = dhikrReps(v);
      if (isNew) DB.add('adhkar', { ...v, order: DB.all('adhkar').length }); else DB.update('adhkar', x.id, v);
      toast(isNew ? 'Dhikr ajouté 📿' : 'Modifié ✨'); refresh();
    },
    onDelete: isNew ? null : () => { DB.remove('adhkar', x.id); toast('Supprimé'); refresh(); }
  });
}
function counterModal(id) {
  const x = DB.get('adhkar', id); if (!x) return;
  const d = today(), r = dhikrReps(x), col = x.color || '#AFC8B3';
  const m = openModal({
    title: esc(x.title || 'Dhikr'),
    body: `${x.ar ? `<div class="arabic center" style="direction:rtl;font-size:1.6rem">${esc(x.ar)}</div>` : ''}
      ${x.translit ? `<p class="small muted center mt-s" style="font-style:italic;white-space:pre-wrap">${esc(x.translit)}</p>` : ''}
      ${x.fr ? `<p class="center mt-s" style="white-space:pre-wrap">${esc(x.fr)}</p>` : ''}
      ${x.source ? `<p class="tiny muted center mt-s">Source : ${esc(x.source)}</p>` : ''}
      <div class="counter mt"><button type="button" class="counter-btn ${dhikrCount(d, id) >= r ? 'done' : ''}" style="--c:${col}" id="cntBtn"><div><span id="cntVal">${dhikrCount(d, id)}</span><small>sur ${r}</small></div></button>
      <div class="row"><button type="button" class="btn btn-sm btn-ghost" id="cntMinus">−1</button><button type="button" class="btn btn-sm btn-ghost" id="cntReset">${ic('refresh')} Remettre à zéro</button></div></div>`,
    onClose: refresh
  });
  const btn = m.el.querySelector('#cntBtn'), val = m.el.querySelector('#cntVal');
  const show = n => {
    val.textContent = n;
    btn.classList.toggle('done', n >= r);
    btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump');
  };
  btn.onclick = () => {
    const n = dhikrCount(d, id) + 1;
    setDhikrCount(d, id, n); show(n);
    if (navigator.vibrate) navigator.vibrate(n === r ? [40, 60, 40] : 15);
    if (n === r) toast('Terminé, machaa Allah 🤍');
  };
  m.el.querySelector('#cntMinus').onclick = () => { const n = Math.max(0, dhikrCount(d, id) - 1); setDhikrCount(d, id, n); show(n); };
  m.el.querySelector('#cntReset').onclick = () => { setDhikrCount(d, id, 0); show(0); };
}
Acts.addAdhkarList = () => adhkarListForm();
Acts.editAdhkarList = el => adhkarListForm(DB.get('adhkarLists', el.dataset.id));
Acts.pickAdhkarList = el => { AUI.list = el.dataset.id; refresh(); };
Acts.addDhikr = el => dhikrForm({}, el.dataset.list);
Acts.editDhikr = el => dhikrForm(DB.get('adhkar', el.dataset.id));
Acts.openCounter = el => counterModal(el.dataset.id);
Acts.tickDhikr = el => {
  const x = DB.get('adhkar', el.dataset.id); if (!x) return;
  setDhikrCount(today(), x.id, dhikrDone(today(), x) ? 0 : dhikrReps(x));
  refresh();
};
Acts.moveDhikr = el => {
  const it = DB.get('adhkar', el.dataset.id); if (!it) return;
  const sibs = listItems(el.dataset.list); sibs.forEach((x, i) => { x.order = i; });
  const i = sibs.indexOf(it), j = i + Number(el.dataset.dir);
  if (j < 0 || j >= sibs.length) return;
  sibs[i].order = j; sibs[j].order = i; save(); refresh();
};

Pages.adhkar = {
  title: () => 'Mes adhkar',
  render() {
    ensureAdhkarLists();
    const lists = adhkarLists();
    if (!AUI.list || !DB.get('adhkarLists', AUI.list)) AUI.list = lists[0] ? lists[0].id : null;
    const L = AUI.list && DB.get('adhkarLists', AUI.list);
    const items = L ? listItems(L.id) : [], t = today();
    const doneN = items.filter(x => dhikrDone(t, x)).length, p = pct(doneN, items.length);
    const orphans = DB.all('adhkar').filter(x => !(x.lists || []).length);
    const d14 = lastDays(14).map(d => ({ l: toDate(d).getDate(), v: L ? listPct(L.id, d) : 0 }));
    const lvlDay = d => { const n = lists.filter(l => listItems(l.id).length && listPct(l.id, d) === 100).length; return n >= 3 ? 4 : n; };
    const itemHTML = x => {
      const n = dhikrCount(t, x.id), r = dhikrReps(x), done = n >= r, col = x.color || (L && L.color) || '#AFC8B3';
      return `<div class="list-item" style="--c:${col}">
        <button class="tick ${done ? 'on' : ''}" style="--c:${col}" data-act="tickDhikr" data-id="${x.id}">${ic('check')}</button>
        <div class="li-main clickable" data-act="openCounter" data-id="${x.id}"><div class="li-title" ${done ? 'style="opacity:.6"' : ''}>${esc(x.title)}</div>
          <div class="li-sub">${n}/${r} répétition${r > 1 ? 's' : ''}${x.source ? ' · ' + esc(x.source) : ''}</div></div>
        <div class="li-actions">
          <button class="btn btn-sm btn-soft" style="--c:${col}" data-act="openCounter" data-id="${x.id}">${ic('beads')}</button>
          ${L ? `<button class="btn btn-icon btn-ghost" data-act="moveDhikr" data-list="${L.id}" data-id="${x.id}" data-dir="-1">${ic('up')}</button>` : ''}
          <button class="btn btn-icon btn-ghost" data-act="editDhikr" data-id="${x.id}">${ic('pen')}</button></div></div>`;
    };
    return `<div class="page-head"><div><h2 class="page-title">Mes adhkar</h2><p class="page-sub">Mes rappels du matin, du soir et de chaque jour</p></div>
      <div class="row wrap"><button class="btn" data-act="addAdhkarList">${ic('plus')} Liste</button><button class="btn btn-primary" data-act="addDhikr" data-list="${L ? L.id : ''}">${ic('plus')} Dhikr</button></div></div>
      <div class="card tinted mb" style="--c:#AFC8B3"><p class="small">📿 Safe Place ne contient aucun texte pré-rempli. Ajoute tes adhkar depuis ta source de référence, avec la référence et le nombre de répétitions qu’elle indique.</p></div>
      <div class="chips mb">${lists.map(l => `<button class="chip ${AUI.list === l.id ? 'active' : ''}" style="--c:${l.color}" data-act="pickAdhkarList" data-id="${l.id}">${esc(l.name)} · ${listPct(l.id)}%</button>`).join('')}</div>
      ${L ? `<div class="card accent-top mb" style="--c:${L.color}">
        <div class="row wrap mb" style="gap:18px">${ringHTML(p, p + '%', `${doneN}/${items.length}`, L.color, 100)}
          <div class="grow" style="min-width:180px"><h3 style="font-size:1.5rem">${esc(L.name)}</h3>${L.desc ? `<p class="small muted">${esc(L.desc)}</p>` : ''}
          <button class="btn btn-sm btn-ghost mt-s" data-act="editAdhkarList" data-id="${L.id}">${ic('pen')} Modifier la liste</button></div></div>
        ${items.length ? `<div class="list">${items.map(itemHTML).join('')}</div>` : emptyHTML('beads', 'Liste vide', 'Ajoute les adhkar de cette liste depuis ta source de référence.', `<button class="btn btn-primary" data-act="addDhikr" data-list="${L.id}">${ic('plus')} Ajouter un dhikr</button>`)}
      </div>` : ''}
      ${orphans.length ? `<h3 class="section-title">${ic('beads')} Sans liste</h3><div class="list">${orphans.map(itemHTML).join('')}</div>` : ''}
      <div class="grid grid-2 mt">
        <div class="card accent-top" style="--c:${L ? L.color : '#AFC8B3'}"><div class="card-head"><div class="card-ico">${ic('chart')}</div><div class="card-title">${L ? esc(L.name) : 'Liste'} · 14 jours (%)</div></div>${barsHTML(d14, L ? L.color : '#AFC8B3')}</div>
        <div class="card accent-top" style="--c:#AFC8B3"><div class="card-head"><div class="card-ico">${ic('fire')}</div><div class="card-title">Mon historique</div></div>
          ${heatHTML(18, lvlDay, '#AFC8B3', d => lists.filter(l => listItems(l.id).length && listPct(l.id, d) === 100).length + ' liste(s) complète(s)')}
          <p class="tiny muted mt-s">Chaque case foncée = des listes terminées ce jour-là 🌿</p></div>
      </div>`;
  }
};

/* ---------- 3. Mes douas ---------- */
const DOUA_CATS = [['Protection', '#A7C7E7'], ['Pardon', '#C3B1E1'], ['Guidance', '#A58BC9'], ['Santé', '#AFC8B3'], ['Famille', '#E8B4BC'], ['Réussite', '#F2C1A7'], ['Apaisement', '#BFD7EA'], ['Autres', '#E2CDB5']];
const douaCatColor = c => (DOUA_CATS.find(x => x[0] === c) || DOUA_CATS[7])[1];
const DOUA_LEARN = [['none', 'Pas à apprendre', '#CFC4C6'], ['tolearn', 'À apprendre', '#A7C7E7'], ['learning', 'En apprentissage', '#E8B4BC'], ['memorized', 'Mémorisée', '#A58BC9']];
const douaLearn = id => DOUA_LEARN.find(x => x[0] === id) || DOUA_LEARN[0];
const DUI = { cat: 'all', fav: false, learn: false };

function douaForm(x = {}) {
  const isNew = !x.id;
  formModal({
    title: isNew ? 'Nouvelle doua 🤲' : 'Modifier la doua', wide: true,
    values: { category: 'Autres', learn: 'none', fav: false, ...x },
    fields: [
      { key: 'title', label: 'Titre', required: true, placeholder: 'ex : Doua pour la sérénité' },
      { key: 'ar', label: 'Texte arabe', type: 'textarea', rows: 3, dir: 'rtl' },
      { key: 'translit', label: 'Translittération', type: 'textarea', rows: 2 },
      { key: 'fr', label: 'Traduction française', type: 'textarea', rows: 3 },
      { key: 'source', label: 'Source', placeholder: 'Sourate et verset, recueil de hadith, ouvrage…', hint: 'Indique toujours d’où vient la doua 🤍' },
      { key: 'meaning', label: 'Signification (d’après mes sources)', type: 'textarea', rows: 2 },
      { row: [{ key: 'category', label: 'Catégorie', type: 'select', options: DOUA_CATS.map(c => c[0]) }, { key: 'learn', label: 'Apprentissage', type: 'select', options: DOUA_LEARN.map(l => [l[0], l[1]]) }] },
      { key: 'notes', label: 'Mes notes personnelles', type: 'textarea', rows: 2 },
      { key: 'fav', label: 'Favori', type: 'switch', text: 'Ajouter à mes favoris' },
      { key: 'color', label: 'Couleur (facultatif)', type: 'color' }
    ],
    onSave: v => { if (isNew) DB.add('douas', v); else DB.update('douas', x.id, v); toast(isNew ? 'Doua ajoutée 🤲' : 'Modifiée ✨'); refresh(); },
    onDelete: isNew ? null : () => { DB.all('reviews').filter(r => r.refId === x.id).forEach(r => DB.remove('reviews', r.id)); DB.remove('douas', x.id); toast('Supprimée'); refresh(); }
  });
}
function douaView(id) {
  const x = DB.get('douas', id); if (!x) return;
  const col = x.color || douaCatColor(x.category), r = Reviews.forRef('doua', x.id);
  const sec = (l, v) => (v ? `<p class="label mt">${l}</p><p style="white-space:pre-wrap">${esc(v)}</p>` : '');
  openModal({
    title: esc(x.title), wide: true,
    body: `<div class="row wrap mb" style="gap:6px">${badge(esc(x.category || 'Autres'), col)}${badge(douaLearn(x.learn)[1], douaLearn(x.learn)[2])}${x.fav ? badge('♥ Favori', '#E8B4BC') : ''}</div>
      ${x.ar ? `<div class="card tinted" style="--c:${col}"><div class="arabic" style="direction:rtl;text-align:right;font-size:1.7rem">${esc(x.ar)}</div></div>` : ''}
      ${x.translit ? `<p class="mt" style="font-style:italic;white-space:pre-wrap">${esc(x.translit)}</p>` : ''}
      ${sec('Traduction', x.fr)}${sec('Source', x.source)}${sec('Signification', x.meaning)}${sec('Mes notes', x.notes)}
      <p class="label mt">Apprentissage</p>
      <div class="chips mt-s">${DOUA_LEARN.map(l => `<button class="chip ${(x.learn || 'none') === l[0] ? 'active' : ''}" style="--c:${l[2]}" data-act="douaLearnSet" data-id="${x.id}" data-l="${l[0]}">${l[1]}</button>`).join('')}</div>
      <div class="divider"></div>
      ${r ? `<div class="row wrap between"><span class="small">Révision prévue le <b>${fmtDate(r.due)}</b></span><button class="btn btn-sm btn-soft" style="--c:#C3B1E1" data-act="openReview" data-id="${r.id}">${ic('sparkle')} Réviser</button></div>`
        : `<button class="btn btn-sm btn-soft" style="--c:#C3B1E1" data-act="scheduleDoua" data-id="${x.id}">${ic('sparkle')} Ajouter aux révisions</button>`}`,
    foot: `<button class="btn btn-ghost left" data-act="favDoua" data-id="${x.id}">${ic('heart')} ${x.fav ? 'Retirer des favoris' : 'Favori'}</button><button class="btn btn-ghost" data-close>Fermer</button><button class="btn btn-primary" data-act="editDoua" data-id="${x.id}">${ic('pen')} Modifier</button>`
  });
}
Acts.addDoua = () => douaForm();
Acts.editDoua = el => { closeParentModal(el); douaForm(DB.get('douas', el.dataset.id)); };
Acts.openDoua = el => douaView(el.dataset.id);
Acts.favDoua = el => {
  const x = DB.get('douas', el.dataset.id); if (!x) return;
  DB.update('douas', x.id, { fav: !x.fav }); toast(x.fav ? 'Ajoutée aux favoris ♥' : 'Retirée des favoris');
  if (el.closest('.modal-wrap')) { closeParentModal(el); refresh(); douaView(x.id); } else refresh();
};
Acts.douaLearnSet = el => {
  const x = DB.get('douas', el.dataset.id); if (!x) return;
  DB.update('douas', x.id, { learn: el.dataset.l, ...(el.dataset.l === 'memorized' ? { memDate: x.memDate || today() } : {}) });
  if (el.dataset.l === 'memorized') toast('Machaa Allah 🤍');
  closeParentModal(el); refresh(); douaView(x.id);
};
Acts.scheduleDoua = el => {
  const x = DB.get('douas', el.dataset.id); if (!x) return;
  const r = Reviews.schedule({ type: 'doua', refId: x.id, title: 'Doua · ' + x.title, color: x.color || douaCatColor(x.category) });
  if (!x.learn || x.learn === 'none' || x.learn === 'tolearn') DB.update('douas', x.id, { learn: 'learning' });
  toast(`Première révision le ${fmtShort(r.due)} ✨`); closeParentModal(el); refresh(); douaView(x.id);
};
Acts.douaCat = el => { DUI.cat = el.dataset.c; refresh(); };
Acts.douaFavFilter = () => { DUI.fav = !DUI.fav; refresh(); };
Acts.douaLearnFilter = () => { DUI.learn = !DUI.learn; refresh(); };
Acts.filterDouas = el => filterByHay($('#douaGrid'), el.value);

Pages.douas = {
  title: () => 'Mes douas',
  render() {
    const all = DB.all('douas');
    let list = [...all].sort((a, b) => (b.fav ? 1 : 0) - (a.fav ? 1 : 0) || (a.title || '').localeCompare(b.title || ''));
    if (DUI.cat !== 'all') list = list.filter(x => (x.category || 'Autres') === DUI.cat);
    if (DUI.fav) list = list.filter(x => x.fav);
    if (DUI.learn) list = list.filter(x => ['tolearn', 'learning'].includes(x.learn));
    const mem = all.filter(x => x.learn === 'memorized').length;
    return `<div class="page-head"><div><h2 class="page-title">Mes douas</h2><p class="page-sub">Ma bibliothèque personnelle d’invocations 🤲</p></div>
      <button class="btn btn-primary" data-act="addDoua">${ic('plus')} Doua</button></div>
      <div class="grid grid-auto-s mb">
        ${statHTML('hands', all.length, 'douas enregistrées', '#E8B4BC')}
        ${statHTML('heart', all.filter(x => x.fav).length, 'favorites', '#C98D98')}
        ${statHTML('flower', all.filter(x => ['tolearn', 'learning'].includes(x.learn)).length, 'à apprendre', '#A7C7E7')}
        ${statHTML('star', mem, 'mémorisées', '#A58BC9')}
      </div>
      <div class="card mb"><div class="search mb">${ic('search')}<input class="input" placeholder="Chercher une doua, une source…" data-input="filterDouas"></div>
        <div class="chips mb"><button class="chip ${DUI.cat === 'all' ? 'active' : ''}" data-act="douaCat" data-c="all">Toutes</button>${DOUA_CATS.map(([c, col]) => `<button class="chip ${DUI.cat === c ? 'active' : ''}" style="--c:${col}" data-act="douaCat" data-c="${c}">${c} · ${all.filter(x => (x.category || 'Autres') === c).length}</button>`).join('')}</div>
        <div class="chips"><button class="chip ${DUI.fav ? 'active' : ''}" style="--c:#E8B4BC" data-act="douaFavFilter">♥ Favoris</button><button class="chip ${DUI.learn ? 'active' : ''}" style="--c:#A7C7E7" data-act="douaLearnFilter">À apprendre par cœur</button></div></div>
      <div class="grid grid-auto" id="douaGrid">${list.map(x => {
        const col = x.color || douaCatColor(x.category);
        return `<div class="card clickable accent-top" style="--c:${col}" data-act="openDoua" data-id="${x.id}" data-hay="${esc(norm(`${x.title} ${x.fr || ''} ${x.translit || ''} ${x.source || ''} ${x.category || ''} ${x.ar || ''}`))}">
          <div class="card-head"><div class="card-ico">${ic('hands')}</div><div class="card-title">${esc(x.title)}</div>${x.fav ? `<span style="color:#C98D98">${ic('heart')}</span>` : ''}</div>
          ${x.ar ? `<div class="arabic" style="direction:rtl;text-align:right;font-size:1.25rem;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(x.ar)}</div>` : ''}
          ${x.fr ? `<p class="small muted mt-s" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(x.fr)}</p>` : ''}
          <div class="row wrap mt" style="gap:6px">${badge(esc(x.category || 'Autres'), col)}${x.learn && x.learn !== 'none' ? badge(douaLearn(x.learn)[1], douaLearn(x.learn)[2]) : ''}</div></div>`;
      }).join('') || `<div class="card" style="grid-column:1/-1">${emptyHTML('hands', all.length ? 'Aucune doua ici' : 'Ta bibliothèque de douas est vide', 'Ajoute tes douas avec leur texte, leur traduction et leur source.', all.length ? '' : `<button class="btn btn-primary" data-act="addDoua">${ic('plus')} Ajouter une doua</button>`)}</div>`}</div>`;
  }
};

/* ---------- 4. Bibliothèque de documents ---------- */
const LIB_CATS = ['Coran', 'Tafsir', 'Aqida', 'Fiqh', 'Hadith', 'Sciences religieuses', 'Autres'];
const LIB_COLORS = { Coran: '#B48C70', Tafsir: '#C98D98', Aqida: '#A58BC9', Fiqh: '#A7C7E7', Hadith: '#E8B4BC', 'Sciences religieuses': '#C3B1E1', Autres: '#E2CDB5' };
const LIB_TYPES = [['pdf', 'PDF', 'folder'], ['doc', 'Document', 'clipboard'], ['link', 'Lien', 'sparkle'], ['video', 'Vidéo', 'play'], ['course', 'Cours', 'cap'], ['book', 'Livre', 'books'], ['note', 'Note', 'pen']];
const libType = id => LIB_TYPES.find(t => t[0] === id) || LIB_TYPES[1];
const LBUI = { cat: 'all', type: '', assoc: '' };

function libForm(x = {}) {
  const isNew = !x.id;
  formModal({
    title: isNew ? 'Nouvelle ressource 📁' : 'Modifier la ressource', wide: true,
    intro: isNew ? '<p class="small muted mb">Les PDF et fichiers s’ajoutent juste après, depuis la fiche de la ressource 📎</p>' : '',
    values: { type: 'pdf', category: 'Autres', ...x, linksText: linksToText(x.links) },
    fields: [
      { key: 'title', label: 'Titre', required: true },
      { row: [{ key: 'type', label: 'Type', type: 'select', options: LIB_TYPES.map(t => [t[0], t[1]]) }, { key: 'category', label: 'Catégorie', type: 'select', options: LIB_CATS }] },
      { row: [{ key: 'author', label: 'Auteur / enseignant' }, { key: 'url', label: 'Lien principal', type: 'url', placeholder: 'https://…' }] },
      { key: 'desc', label: 'Description', type: 'textarea', rows: 2 },
      { key: 'notes', label: 'Mes notes', type: 'textarea', rows: 3 },
      { key: 'linksText', label: 'Autres liens', type: 'textarea', rows: 2, placeholder: 'Titre | https://…', hint: 'Un lien par ligne.' },
      ...assocFields(),
      { key: 'color', label: 'Couleur (facultatif)', type: 'color' }
    ],
    onSave: v => {
      v.links = textToLinks(v.linksText); delete v.linksText; normAssoc(v);
      if (isNew) { const it = DB.add('library', v); toast('Ressource ajoutée 📁'); refresh(); setTimeout(() => openLibView(it.id), 80); }
      else { DB.update('library', x.id, v); toast('Modifiée ✨'); refresh(); }
    },
    onDelete: isNew ? null : () => { dropFiles(x); DB.remove('library', x.id); toast('Supprimée'); refresh(); }
  });
}
function libItemHTML(x) {
  const t = libType(x.type), col = x.color || LIB_COLORS[x.category] || '#E2CDB5';
  const nRes = (x.files || []).length + (x.links || []).length + (x.url ? 1 : 0), as = assocLabel(x);
  const hay = norm(`${x.title} ${x.author || ''} ${x.desc || ''} ${x.notes || ''} ${x.category || ''} ${t[1]} ${as} ${(x.files || []).map(f => f.name).join(' ')}`);
  return `<div class="list-item clickable" style="--c:${col}" data-act="openLib" data-id="${x.id}" data-hay="${esc(hay)}">
    <span class="res-thumb" style="--c:${col}">${ic(t[2])}</span>
    <div class="li-main"><div class="li-title">${esc(x.title)}</div><div class="li-sub">${t[1]} · ${esc(x.category || 'Autres')}${x.author ? ' · ' + esc(x.author) : ''}${as ? ' · ' + esc(as) : ''}${nRes ? ' · 📎 ' + nRes : ''}</div></div>${ic('chevR')}</div>`;
}
function openLibView(id) {
  const x = DB.get('library', id); if (!x) return;
  const t = libType(x.type), col = x.color || LIB_COLORS[x.category] || '#E2CDB5';
  openModal({
    title: esc(x.title), wide: true,
    body: `<div class="row wrap mb" style="gap:6px">${badge(t[1], col)}${badge(esc(x.category || 'Autres'), '#C3B1E1')}${x.author ? badge(esc(x.author), '#A7C7E7') : ''}</div>
      ${assocLabel(x) ? `<p class="small mb">${esc(assocLabel(x))}</p>` : ''}
      ${x.desc ? `<p class="label">Description</p><p class="mb" style="white-space:pre-wrap">${esc(x.desc)}</p>` : ''}
      ${x.notes ? `<p class="label">Mes notes</p><p class="mb" style="white-space:pre-wrap">${esc(x.notes)}</p>` : ''}
      ${x.url ? `<a class="btn btn-soft mb" style="--c:${col}" href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener">${ic(linkIcon(x.url))} Ouvrir le lien</a>` : ''}
      <p class="label mb">Documents & liens</p>${resourcesHTML('library', x)}`,
    foot: `<button class="btn btn-ghost" data-close>Fermer</button><button class="btn btn-primary" data-act="editLib" data-id="${x.id}">${ic('pen')} Modifier</button>`
  });
}
Reopen.library = openLibView;
Acts.addLib = () => libForm();
Acts.editLib = el => { closeParentModal(el); libForm(DB.get('library', el.dataset.id)); };
Acts.openLib = el => openLibView(el.dataset.id);
Acts.libCat = el => { LBUI.cat = el.dataset.c; refresh(); };
Acts.libType = el => { LBUI.type = el.value; refresh(); };
Acts.libAssoc = el => { LBUI.assoc = el.value; refresh(); };
Acts.filterLib = el => filterByHay($('#libList'), el.value);
function assocFilterOptions(items) {
  const s = [...new Set(items.map(x => x.surah).filter(Boolean))].sort((a, b) => a - b);
  const c = [...new Set(items.map(x => x.chapterId).filter(id => id && DB.get('chapters', id)))];
  return [['', 'Toutes les associations'], ...s.map(n => ['s:' + n, '📖 ' + surahName(n)]), ...c.map(id => ['c:' + id, '🎓 ' + DB.get('chapters', id).name])];
}
const matchAssoc = (x, a) => !a || (a.startsWith('s:') ? String(x.surah) === a.slice(2) : x.chapterId === a.slice(2));

Pages.library = {
  title: () => 'Bibliothèque',
  render() {
    const all = DB.all('library');
    const list = all.filter(x => (LBUI.cat === 'all' || (x.category || 'Autres') === LBUI.cat) && (!LBUI.type || x.type === LBUI.type) && matchAssoc(x, LBUI.assoc))
      .sort((a, b) => (b.created || '').localeCompare(a.created || ''));
    const files = all.reduce((a, x) => a + (x.files || []).length, 0);
    return `<div class="page-head"><div><h2 class="page-title">Ma bibliothèque</h2><p class="page-sub">Tous mes documents religieux au même endroit</p></div>
      <button class="btn btn-primary" data-act="addLib">${ic('plus')} Ressource</button></div>
      <div class="grid grid-auto-s mb">
        ${statHTML('folder', all.length, 'ressources', '#E2CDB5')}
        ${statHTML('download', files, 'fichiers enregistrés', '#A7C7E7')}
        ${statHTML('book', all.filter(x => x.surah).length, 'liées à une sourate', '#B48C70')}
        ${statHTML('cap', all.filter(x => x.chapterId).length, 'liées à un cours', '#C3B1E1')}
      </div>
      <div class="card mb"><div class="search mb">${ic('search')}<input class="input" placeholder="Titre, auteur, nom de fichier, note…" data-input="filterLib"></div>
        <div class="chips mb"><button class="chip ${LBUI.cat === 'all' ? 'active' : ''}" data-act="libCat" data-c="all">Toutes · ${all.length}</button>${LIB_CATS.map(c => `<button class="chip ${LBUI.cat === c ? 'active' : ''}" style="--c:${LIB_COLORS[c]}" data-act="libCat" data-c="${c}">${c} · ${all.filter(x => (x.category || 'Autres') === c).length}</button>`).join('')}</div>
        <div class="field-row">
          <div class="field"><label>Type</label><select class="input" data-change="libType"><option value="">Tous les types</option>${LIB_TYPES.map(t => `<option value="${t[0]}" ${LBUI.type === t[0] ? 'selected' : ''}>${t[1]}</option>`).join('')}</select></div>
          <div class="field"><label>Associée à</label><select class="input" data-change="libAssoc">${assocFilterOptions(all).map(([v, l]) => `<option value="${esc(v)}" ${LBUI.assoc === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>
        </div></div>
      <div class="list" id="libList">${list.map(libItemHTML).join('') || `<div class="card">${emptyHTML('folder', all.length ? 'Aucune ressource ici' : 'Ta bibliothèque est vide', 'PDF, documents, liens, cours, livres, notes… centralise tout ici.', all.length ? '' : `<button class="btn btn-primary" data-act="addLib">${ic('plus')} Ajouter</button>`)}</div>`}</div>`;
  }
};

/* ---------- 5. Mes livres ---------- */
const BOOK_STATUS = [['toread', 'À lire', '#A7C7E7'], ['reading', 'En cours', '#E8B4BC'], ['done', 'Terminé', '#A58BC9']];
const bookStatus = id => BOOK_STATUS.find(s => s[0] === id) || BOOK_STATUS[0];
const BOOK_CATS = ['Aqida', 'Fiqh', 'Hadith', 'Sira', 'Tafsir', 'Spiritualité', 'Langue arabe', 'Histoire', 'Autre'];
const NOTE_KINDS = [['quote', 'Citation', '#C3B1E1'], ['passage', 'Passage important', '#A7C7E7'], ['reflection', 'Réflexion personnelle', '#E8B4BC']];
const noteKind = id => NOTE_KINDS.find(k => k[0] === id) || NOTE_KINDS[0];
const BKUI = { st: 'all' };
const bookPct = b => pct(Math.min(Number(b.current) || 0, Number(b.pages) || 0), Number(b.pages) || 0);

function bookAuto(v, old = {}) {
  const pages = Number(v.pages) || 0, cur = Number(v.current) || 0;
  if (pages && cur >= pages && v.status !== 'done') { v.status = 'done'; if (old.status !== 'done') toast('Livre terminé, machaa Allah 📚'); }
  if (v.status === 'done' && !v.end) v.end = today();
  if (v.status === 'reading' && !v.start) v.start = today();
  if (v.status === 'done' && pages && !cur) v.current = pages;
  return v;
}
function bookForm(b = {}) {
  const isNew = !b.id;
  formModal({
    title: isNew ? 'Nouveau livre 📚' : 'Modifier le livre', wide: true,
    values: { status: 'toread', color: '#B48C70', ...b },
    fields: [
      { key: 'title', label: 'Titre', required: true },
      { row: [{ key: 'author', label: 'Auteur' }, { key: 'category', label: 'Catégorie', list: BOOK_CATS }] },
      { key: 'desc', label: 'Description', type: 'textarea', rows: 2 },
      { row: [{ key: 'status', label: 'Statut', type: 'select', options: BOOK_STATUS.map(s => [s[0], s[1]]) }, { key: 'pages', label: 'Nombre de pages', type: 'number', min: 1 }, { key: 'current', label: 'Page actuelle', type: 'number', min: 0 }] },
      { row: [{ key: 'start', label: 'Début de lecture', type: 'date' }, { key: 'end', label: 'Fin', type: 'date' }] },
      { key: 'color', label: 'Couleur', type: 'color' }
    ],
    onSave: v => {
      if (v.pages && v.current > v.pages) { toast('La page actuelle dépasse le nombre de pages'); return false; }
      bookAuto(v, b);
      if (isNew) { const it = DB.add('books', v); toast('Livre ajouté 📚'); setTimeout(() => go('books/' + it.id), 50); }
      else { DB.update('books', b.id, v); toast('Modifié ✨'); refresh(); }
    },
    onDelete: isNew ? null : () => { DB.all('bookNotes').filter(n => n.bookId === b.id).forEach(n => DB.remove('bookNotes', n.id)); DB.remove('books', b.id); toast('Livre supprimé'); go('books'); }
  });
}
function bookNoteForm(b, n = {}) {
  const isNew = !n.id;
  formModal({
    title: isNew ? 'Nouvelle note de lecture' : 'Modifier la note',
    values: { kind: 'quote', date: today(), page: b.current || '', ...n },
    fields: [
      { row: [{ key: 'kind', label: 'Type', type: 'select', options: NOTE_KINDS.map(k => [k[0], k[1]]) }, { key: 'page', label: 'Page', type: 'number', min: 1 }, { key: 'date', label: 'Date', type: 'date' }] },
      { key: 'text', label: 'Texte', type: 'textarea', rows: 5, required: true }
    ],
    onSave: v => { if (isNew) DB.add('bookNotes', { ...v, bookId: b.id }); else DB.update('bookNotes', n.id, v); toast('Note enregistrée ✨'); refresh(); },
    onDelete: isNew ? null : () => { DB.remove('bookNotes', n.id); toast('Note supprimée'); refresh(); }
  });
}
Acts.addBook = () => bookForm();
Acts.editBook = el => bookForm(DB.get('books', el.dataset.id));
Acts.bookTab = el => { BKUI.st = el.dataset.s; refresh(); };
Acts.addBookNote = el => { const b = DB.get('books', el.dataset.id); if (b) bookNoteForm(b); };
Acts.editBookNote = el => { const n = DB.get('bookNotes', el.dataset.id), b = n && DB.get('books', n.bookId); if (b) bookNoteForm(b, n); };
Acts.updateBookPage = el => {
  const b = DB.get('books', el.dataset.id), inp = $('#curPage'); if (!b || !inp) return;
  const cur = Number(inp.value);
  if (!(cur >= 0)) { toast('Indique un numéro de page'); return; }
  if (b.pages && cur > b.pages) { toast(`Ce livre compte ${b.pages} pages`); return; }
  const v = bookAuto({ ...b, current: cur, status: b.status === 'toread' && cur > 0 ? 'reading' : b.status }, b);
  DB.update('books', b.id, { current: v.current, status: v.status, start: v.start, end: v.end });
  toast('Progression mise à jour 📖'); refresh();
};
function bookCardHTML(b) {
  const st = bookStatus(b.status), col = b.color || '#B48C70', p = bookPct(b);
  return `<div class="card clickable accent-top" style="--c:${col}" data-go="books/${b.id}">
    <div class="card-head"><div class="card-ico">${ic('books')}</div><div class="card-title">${esc(b.title)}</div></div>
    ${b.author ? `<p class="small muted mb">${esc(b.author)}</p>` : ''}
    <div class="row wrap mb" style="gap:6px">${badge(st[1], st[2])}${b.category ? badge(esc(b.category), '#E2CDB5') : ''}</div>
    ${b.pages ? `<div class="progress-label"><span>p. ${b.current || 0}/${b.pages}</span><span>${p}%</span></div>${bar(p, col)}` : '<p class="tiny muted">Ajoute le nombre de pages pour suivre ta progression</p>'}</div>`;
}
function bookDetail(id) {
  const b = DB.get('books', id);
  if (!b) return emptyHTML('books', 'Livre introuvable', '', `<button class="btn btn-primary" data-go="books">Retour</button>`);
  const col = b.color || '#B48C70', st = bookStatus(b.status), p = bookPct(b);
  const notes = DB.all('bookNotes').filter(n => n.bookId === b.id).sort((a, c) => (Number(a.page) || 0) - (Number(c.page) || 0));
  return `<div class="row wrap mb"><button class="btn btn-sm btn-ghost" data-go="books">${ic('chevL')} Mes livres</button></div>
    <div class="card tinted mb" style="--c:${col}"><div class="row wrap" style="gap:22px">
      ${ringHTML(p, p + '%', b.pages ? `p. ${b.current || 0}/${b.pages}` : 'lu', col, 116)}
      <div class="grow" style="min-width:200px">
        <h2 class="page-title">${esc(b.title)}</h2>${b.author ? `<p class="muted">${esc(b.author)}</p>` : ''}
        <div class="row wrap mt-s" style="gap:6px">${badge(st[1], st[2])}${b.category ? badge(esc(b.category), '#E2CDB5') : ''}${b.start ? badge('Début : ' + fmtShort(b.start), '#A7C7E7') : ''}${b.end ? badge('Fin : ' + fmtShort(b.end), '#C3B1E1') : ''}</div>
        ${b.desc ? `<p class="small mt-s" style="white-space:pre-wrap">${esc(b.desc)}</p>` : ''}
        <div class="row wrap mt"><input class="input" id="curPage" type="number" inputmode="numeric" min="0" ${b.pages ? `max="${b.pages}"` : ''} value="${b.current || ''}" placeholder="Page actuelle" style="width:150px">
          <button class="btn btn-primary" data-act="updateBookPage" data-id="${b.id}">${ic('check')} Mettre à jour</button>
          <button class="btn" data-act="editBook" data-id="${b.id}">${ic('pen')} Modifier</button></div>
      </div></div></div>
    <div class="row between"><h3 class="section-title">${ic('quill')} Citations, passages & réflexions <span class="tag">${notes.length}</span></h3><button class="btn btn-sm btn-primary" data-act="addBookNote" data-id="${b.id}">${ic('plus')} Note</button></div>
    ${notes.length ? `<div class="stack">${notes.map(n => {
      const k = noteKind(n.kind);
      return n.kind === 'quote'
        ? `<div class="quote clickable" style="--c:${k[2]};cursor:pointer" data-act="editBookNote" data-id="${n.id}"><span style="white-space:pre-wrap">${esc(n.text)}</span><cite>${n.page ? 'p. ' + n.page + ' · ' : ''}${fmtShort(n.date)}</cite></div>`
        : `<div class="list-item clickable" style="--c:${k[2]}" data-act="editBookNote" data-id="${n.id}"><div class="li-main"><div class="li-sub">${k[1]}${n.page ? ' · p. ' + n.page : ''} · ${fmtShort(n.date)}</div><p class="small mt-s" style="white-space:pre-wrap">${esc(n.text)}</p></div></div>`;
    }).join('')}</div>` : `<div class="card">${emptyHTML('quill', 'Aucune note', 'Garde ici les citations et passages qui te marquent.')}</div>`}`;
}
function booksMain() {
  const all = DB.all('books');
  const list = all.filter(b => BKUI.st === 'all' || (b.status || 'toread') === BKUI.st).sort((a, b) => (b.updated || b.created || '').localeCompare(a.updated || a.created || ''));
  const yr = String(new Date().getFullYear());
  const tabs = [['all', `Tous · ${all.length}`], ...BOOK_STATUS.map(s => [s[0], `${s[1]} · ${all.filter(b => (b.status || 'toread') === s[0]).length}`])];
  return `<div class="page-head"><div><h2 class="page-title">Mes livres</h2><p class="page-sub">Mes lectures religieuses, page après page 📚</p></div>
    <button class="btn btn-primary" data-act="addBook">${ic('plus')} Livre</button></div>
    <div class="grid grid-auto-s mb">
      ${statHTML('books', all.filter(b => b.status === 'reading').length, 'en cours', '#E8B4BC')}
      ${statHTML('star', all.filter(b => b.status === 'done' && (b.end || '').startsWith(yr)).length, 'terminés cette année', '#A58BC9')}
      ${statHTML('book', all.reduce((a, b) => a + (Number(b.current) || 0), 0), 'pages lues au total', '#B48C70')}
      ${statHTML('quill', DB.all('bookNotes').length, 'citations & notes', '#C3B1E1')}
    </div>
    <div class="tabs mb">${tabs.map(([id, l]) => `<button class="tab ${BKUI.st === id ? 'active' : ''}" data-act="bookTab" data-s="${id}">${l}</button>`).join('')}</div>
    ${list.length ? `<div class="grid grid-auto">${list.map(bookCardHTML).join('')}</div>` : `<div class="card">${emptyHTML('books', all.length ? 'Aucun livre ici' : 'Ta bibliothèque de livres est vide', 'Ajoute les livres que tu lis ou que tu veux lire.', all.length ? '' : `<button class="btn btn-primary" data-act="addBook">${ic('plus')} Ajouter un livre</button>`)}</div>`}`;
}
Pages.books = {
  title: p => (p && DB.get('books', p) ? DB.get('books', p).title : 'Mes livres'),
  render: p => (p ? bookDetail(p) : booksMain())
};

/* ---------- 6. Audio & vidéo ---------- */
const MEDIA_TYPES = [['recitation', 'Récitation du Coran', 'book'], ['audio', 'Cours audio', 'cap'], ['conf', 'Conférence', 'sparkle'], ['video', 'Vidéo éducative', 'play'], ['playlist', 'Playlist', 'grid'], ['podcast', 'Podcast', 'play']];
const mediaType = id => MEDIA_TYPES.find(t => t[0] === id) || MEDIA_TYPES[3];
const MEDIA_STATUS = [['tolisten', 'À écouter', '#A7C7E7'], ['listening', 'En cours d’écoute', '#E8B4BC'], ['listened', 'Écouté', '#A58BC9'], ['relisten', 'À réécouter', '#F2C1A7']];
const mediaStatus = id => MEDIA_STATUS.find(s => s[0] === id) || MEDIA_STATUS[0];
const MUI = { st: 'all', type: '', assoc: '' };
function ytId(u) { const m = String(u || '').match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : null; }

function mediaForm(x = {}) {
  const isNew = !x.id;
  formModal({
    title: isNew ? 'Nouvelle ressource audio/vidéo 🎧' : 'Modifier', wide: true,
    values: { type: 'video', status: 'tolisten', category: 'Autres', color: '#A7C7E7', ...x },
    fields: [
      { key: 'title', label: 'Titre', required: true },
      { key: 'url', label: 'Lien', type: 'url', placeholder: 'https://…' },
      { row: [{ key: 'type', label: 'Type', type: 'select', options: MEDIA_TYPES.map(t => [t[0], t[1]]) }, { key: 'category', label: 'Catégorie', type: 'select', options: LIB_CATS }, { key: 'status', label: 'Statut', type: 'select', options: MEDIA_STATUS.map(s => [s[0], s[1]]) }] },
      { row: [{ key: 'teacher', label: 'Enseignant / récitateur / source' }, { key: 'minutes', label: 'Durée (min)', type: 'number', min: 0 }] },
      { key: 'desc', label: 'Description', type: 'textarea', rows: 2 },
      { key: 'notes', label: 'Mes notes', type: 'textarea', rows: 3 },
      ...assocFields(),
      { key: 'color', label: 'Couleur', type: 'color' }
    ],
    onSave: v => {
      normAssoc(v);
      if (v.status === 'listened' && x.status !== 'listened') v.date = today();
      if (isNew) DB.add('media', v); else DB.update('media', x.id, v);
      toast(isNew ? 'Ressource ajoutée 🎧' : 'Modifiée ✨'); refresh();
    },
    onDelete: isNew ? null : () => { dropFiles(x); DB.remove('media', x.id); toast('Supprimée'); refresh(); }
  });
}
function mediaItemHTML(x) {
  const t = mediaType(x.type), st = mediaStatus(x.status), col = x.color || '#A7C7E7', as = assocLabel(x);
  const hay = norm(`${x.title} ${x.teacher || ''} ${x.desc || ''} ${x.notes || ''} ${t[1]} ${x.category || ''} ${as}`);
  return `<div class="list-item clickable" style="--c:${col}" data-act="openMedia" data-id="${x.id}" data-hay="${esc(hay)}">
    <span class="res-thumb" style="--c:${col}">${ic(t[2])}</span>
    <div class="li-main"><div class="li-title">${esc(x.title)}</div><div class="li-sub">${t[1]}${x.teacher ? ' · ' + esc(x.teacher) : ''}${as ? ' · ' + esc(as) : ''}</div></div>
    ${badge(st[1], st[2])}</div>`;
}
function openMediaView(id) {
  const x = DB.get('media', id); if (!x) return;
  const t = mediaType(x.type), col = x.color || '#A7C7E7', yt = ytId(x.url);
  openModal({
    title: esc(x.title), wide: true,
    body: `${yt ? `<div style="position:relative;padding-top:56.25%;border-radius:16px;overflow:hidden;margin-bottom:14px"><iframe src="https://www.youtube-nocookie.com/embed/${yt}" style="position:absolute;inset:0;width:100%;height:100%;border:0" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>` : ''}
      <div class="row wrap mb" style="gap:6px">${badge(t[1], col)}${badge(esc(x.category || 'Autres'), '#C3B1E1')}${x.teacher ? badge(esc(x.teacher), '#E2CDB5') : ''}${x.minutes ? badge(fmtMinutes(x.minutes), '#AFC8B3') : ''}</div>
      ${assocLabel(x) ? `<p class="small mb">${esc(assocLabel(x))}</p>` : ''}
      <p class="label">Statut</p>
      <div class="chips mt-s mb">${MEDIA_STATUS.map(s => `<button class="chip ${(x.status || 'tolisten') === s[0] ? 'active' : ''}" style="--c:${s[2]}" data-act="mediaStatusSet" data-id="${x.id}" data-s="${s[0]}">${s[1]}</button>`).join('')}</div>
      ${x.desc ? `<p class="label">Description</p><p class="mb" style="white-space:pre-wrap">${esc(x.desc)}</p>` : ''}
      ${x.notes ? `<p class="label">Mes notes</p><p class="mb" style="white-space:pre-wrap">${esc(x.notes)}</p>` : ''}
      ${x.url ? `<a class="btn btn-soft mb" style="--c:${col}" href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener">${ic('play')} Ouvrir le lien</a>` : ''}
      <p class="label mb">Fichiers (audio, vidéo, PDF…)</p>${resourcesHTML('media', x)}`,
    foot: `<button class="btn btn-ghost" data-close>Fermer</button><button class="btn btn-primary" data-act="editMedia" data-id="${x.id}">${ic('pen')} Modifier</button>`
  });
}
Reopen.media = openMediaView;
Acts.addMedia = () => mediaForm();
Acts.editMedia = el => { closeParentModal(el); mediaForm(DB.get('media', el.dataset.id)); };
Acts.openMedia = el => openMediaView(el.dataset.id);
Acts.mediaStatusSet = el => {
  const x = DB.get('media', el.dataset.id); if (!x) return;
  DB.update('media', x.id, { status: el.dataset.s, ...(el.dataset.s === 'listened' ? { date: today() } : {}) });
  toast('Statut mis à jour 🎧'); closeParentModal(el); refresh(); openMediaView(x.id);
};
Acts.mediaTab = el => { MUI.st = el.dataset.s; refresh(); };
Acts.mediaType = el => { MUI.type = el.value; refresh(); };
Acts.mediaAssoc = el => { MUI.assoc = el.value; refresh(); };
Acts.filterMedia = el => filterByHay($('#mediaList'), el.value);

Pages.media = {
  title: () => 'Audio & vidéo',
  render() {
    const all = DB.all('media');
    const list = all.filter(x => (MUI.st === 'all' || (x.status || 'tolisten') === MUI.st) && (!MUI.type || x.type === MUI.type) && matchAssoc(x, MUI.assoc))
      .sort((a, b) => (b.updated || b.created || '').localeCompare(a.updated || a.created || ''));
    const tabs = [['all', `Tout · ${all.length}`], ...MEDIA_STATUS.map(s => [s[0], `${s[1]} · ${all.filter(x => (x.status || 'tolisten') === s[0]).length}`])];
    return `<div class="page-head"><div><h2 class="page-title">Audio & vidéo</h2><p class="page-sub">Récitations, cours, conférences, podcasts…</p></div>
      <button class="btn btn-primary" data-act="addMedia">${ic('plus')} Ressource</button></div>
      <div class="card mb"><div class="search mb">${ic('search')}<input class="input" placeholder="Titre, enseignant, sujet…" data-input="filterMedia"></div>
        <div class="field-row">
          <div class="field"><label>Type</label><select class="input" data-change="mediaType"><option value="">Tous les types</option>${MEDIA_TYPES.map(t => `<option value="${t[0]}" ${MUI.type === t[0] ? 'selected' : ''}>${t[1]}</option>`).join('')}</select></div>
          <div class="field"><label>Associée à</label><select class="input" data-change="mediaAssoc">${assocFilterOptions(all).map(([v, l]) => `<option value="${esc(v)}" ${MUI.assoc === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>
        </div></div>
      <div class="tabs mb">${tabs.map(([id, l]) => `<button class="tab ${MUI.st === id ? 'active' : ''}" data-act="mediaTab" data-s="${id}">${l}</button>`).join('')}</div>
      <div class="list" id="mediaList">${list.map(mediaItemHTML).join('') || `<div class="card">${emptyHTML('play', all.length ? 'Rien ici' : 'Aucune ressource pour l’instant', 'Ajoute tes récitations, cours audio, vidéos et podcasts préférés.', all.length ? '' : `<button class="btn btn-primary" data-act="addMedia">${ic('plus')} Ajouter</button>`)}</div>`}</div>`;
  }
};

/* ---------- 7. Intégrations entre rubriques ---------- */
function linkedResHTML(pred, title) {
  const lib = DB.all('library').filter(pred), med = DB.all('media').filter(pred);
  if (!lib.length && !med.length) return '';
  return `<h3 class="section-title">${ic('folder')} ${title} <span class="tag">${lib.length + med.length}</span></h3><div class="list">${lib.map(libItemHTML).join('')}${med.map(mediaItemHTML).join('')}</div>`;
}
const _tafsirRender5 = Pages.tafsir.render;
Pages.tafsir.render = p => {
  let h = _tafsirRender5(p);
  const t = p && DB.get('tafsir', p);
  if (t) h += linkedResHTML(x => Number(x.surah) === Number(t.surah), 'Ressources liées à cette sourate');
  return h;
};
const _coursRender5 = Pages.cours.render;
Pages.cours.render = p => {
  let h = _coursRender5(p);
  if (p && DB.get('modules', p)) {
    const ids = new Set(Course.chaptersOfModule(p).map(c => c.id));
    h += linkedResHTML(x => ids.has(x.chapterId), 'Ressources liées à ce module');
  }
  return h;
};

REV_TYPES.doua = ['Douas', '#E8B4BC'];
Hooks.on('review', ({ r, result }) => {
  if (r.type !== 'doua') return;
  const x = DB.get('douas', r.refId); if (!x) return;
  if (r.done) { x.learn = 'memorized'; x.memDate = x.memDate || today(); }
  else if (result === 'fail') x.learn = 'learning';
  save();
});

SEARCH.adhkar = { label: 'Dhikr', icon: 'beads', route: () => 'adhkar', title: x => x.title };
SEARCH.adhkarLists = { label: 'Liste d’adhkar', icon: 'beads', route: () => 'adhkar', title: x => x.name };
SEARCH.douas = { label: 'Doua', icon: 'hands', route: () => 'douas', title: x => x.title };
SEARCH.library = { label: 'Bibliothèque', icon: 'folder', route: () => 'library', title: x => x.title, extra: x => assocLabel(x) + ' ' + (x.files || []).map(f => f.name).join(' ') };
SEARCH.books = { label: 'Livre', icon: 'books', route: b => 'books/' + b.id, title: b => b.title + (b.author ? ' · ' + b.author : '') };
SEARCH.bookNotes = { label: 'Note de lecture', icon: 'quill', route: n => 'books/' + n.bookId, title: n => String(n.text || '').slice(0, 70) };
SEARCH.media = { label: 'Audio & vidéo', icon: 'play', route: () => 'media', title: x => x.title, extra: x => assocLabel(x) };

Widgets.adhkar = {
  title: 'Mes adhkar du jour', icon: 'beads', color: '#AFC8B3', route: 'adhkar',
  render() {
    const lists = adhkarLists().filter(l => listItems(l.id).length);
    if (!lists.length) return emptyHTML('beads', 'Aucun dhikr enregistré', 'Ajoute tes adhkar depuis ta source de référence.', `<button class="btn btn-sm btn-soft" data-go="adhkar">Commencer</button>`);
    return `<div class="stack">${lists.slice(0, 4).map(l => `<div class="clickable" data-act="pickAdhkarList" data-id="${l.id}" data-go="adhkar"><div class="progress-label"><span>${esc(l.name)}</span><span>${listPct(l.id)}%</span></div>${bar(listPct(l.id), l.color)}</div>`).join('')}</div>`;
  }
};
Widgets.books = {
  title: 'Mes lectures en cours', icon: 'books', color: '#B48C70', route: 'books',
  render() {
    const list = DB.all('books').filter(b => b.status === 'reading');
    if (!list.length) return emptyHTML('books', 'Aucun livre en cours', 'Ajoute le livre que tu lis en ce moment 📚', `<button class="btn btn-sm btn-soft" data-go="books">Mes livres</button>`);
    return `<div class="stack">${list.slice(0, 4).map(b => `<div class="clickable" data-go="books/${b.id}"><div class="progress-label"><span class="ellipsis">${esc(b.title)}</span><span>${bookPct(b)}%</span></div>${bar(bookPct(b), b.color || '#B48C70')}</div>`).join('')}</div>`;
  }
};

/* ===================== FIN DU BLOC 5 ===================== */
/* =========================================================
   SAFE PLACE — Bloc 6A / Mon organisation
   (objectifs, agenda, journal & rappels, recherche améliorée)
   À coller SOUS le bloc 5.
   ========================================================= */

/* ---------- 1. Objectifs : calculs & coches automatiques ---------- */
const GOAL_AUTO = [
  ['', 'Je coche moi-même'],
  ['quran', 'Quand je note une lecture du Coran'],
  ['lesson', 'Quand je suis une leçon'],
  ['review', 'Quand je fais une révision'],
  ['tafsir', 'Quand j’ajoute une partie de tafsir'],
  ['hifdh', 'Quand je mémorise des versets'],
  ['name', 'Quand j’avance dans les 99 noms'],
  ['prayers5', 'Quand je note mes 5 prières'],
  ['journal', 'Quand j’écris dans mon journal'],
  ['learned', 'Quand je note un apprentissage'],
  ['study', 'Quand je note du temps d’étude']
];
const PRIO_COLORS = { low: '#AFC8B3', mid: '#A7C7E7', high: '#C98D98' };
const prioLabel = id => (PRIORITIES.find(p => p[0] === id) || PRIORITIES[1])[1];
const freqLabel = id => (GOAL_FREQ.find(f => f[0] === id) || GOAL_FREQ[0])[1];
const goalStart = g => g.start || (g.created || '').slice(0, 10) || today();
const goalDoneAt = (g, d) => (g.freq === 'weekly' || g.freq === 'monthly') ? Goals.doneFor(g, d) : !!(g.log && g.log[d]);

const GoalStats = {
  periods(g, upto = today()) {
    const start = goalStart(g), end = g.end && g.end < upto ? g.end : upto, out = [];
    if (start > end) return out;
    if (g.freq === 'weekly') {
      let d = startOfWeek(start);
      while (d <= end) { out.push(d); d = addDays(d, 7); }
    } else if (g.freq === 'monthly') {
      let m = start.slice(0, 7);
      while (m <= end.slice(0, 7)) { out.push(m + '-01'); const x = toDate(m + '-01'); x.setMonth(x.getMonth() + 1); m = isoOf(x).slice(0, 7); }
    } else {
      let d = start, guard = 0;
      while (d <= end && guard++ < 4000) {
        if (g.freq !== 'custom' || (g.days || []).includes(toDate(d).getDay())) out.push(d);
        d = addDays(d, 1);
      }
    }
    return out;
  },
  rate(g) { const ps = GoalStats.periods(g); return ps.length ? pct(ps.filter(d => goalDoneAt(g, d)).length, ps.length) : 0; },
  streak(g) {
    const ps = GoalStats.periods(g).reverse(); let n = 0;
    for (let i = 0; i < ps.length; i++) {
      if (goalDoneAt(g, ps[i])) n++;
      else if (i === 0) continue;
      else break;
    }
    return n;
  },
  progress(g) { const t = Number(g.target) || 0; return t ? pct(Math.min(Goals.doneCount(g), t), t) : GoalStats.rate(g); }
};
function checkGoalTarget(g) {
  const t = Number(g.target) || 0;
  if (t && Goals.doneCount(g) >= t && g.status !== 'done') {
    g.status = 'done'; g.doneDate = today(); save();
    toast(`Objectif « ${g.title} » accompli, machaa Allah 🎉`);
  }
}
function logGoal(g, d = today(), silent = false) {
  if (!g || goalDoneAt(g, d)) return false;
  g.log = g.log || {}; g.log[d] = true;
  checkGoalTarget(g); save();
  if (!silent) toast(`« ${g.title} » coché ✨`);
  return true;
}
function autoGoal(kind, d = today()) {
  if (!d || d > today()) return 0;
  let n = 0;
  DB.all('goals').forEach(g => { if (g.auto === kind && Goals.dueOn(g, d) && logGoal(g, d, true)) n++; });
  if (n) toast(n > 1 ? `${n} objectifs cochés automatiquement ✨` : 'Objectif coché automatiquement ✨');
  return n;
}

/* ---------- 2. Objectifs : formulaires & fiche ---------- */
const GOAL_PRESETS = [
  { title: 'Lire une page du Coran chaque jour', category: 'Coran', freq: 'daily', auto: 'quran', color: '#B48C70' },
  { title: 'Étudier une leçon de sciences religieuses', category: 'Sciences religieuses', freq: 'weekly', auto: 'lesson', color: '#A7C7E7' },
  { title: 'Réviser un chapitre', category: 'Sciences religieuses', freq: 'weekly', auto: 'review', color: '#C3B1E1' },
  { title: 'Étudier le tafsir d’un passage', category: 'Tafsir', freq: 'weekly', auto: 'tafsir', color: '#C98D98' },
  { title: 'Apprendre un nom d’Allah', category: 'Noms d’Allah', freq: 'weekly', auto: 'name', color: '#A58BC9' },
  { title: 'Consacrer du temps à la mémorisation', category: 'Mémorisation', freq: 'daily', auto: 'hifdh', color: '#E8B4BC' }
];
function goalFormFull(g = {}) {
  const isNew = !g.id;
  formModal({
    title: isNew ? 'Nouvel objectif 🌷' : 'Modifier l’objectif', wide: true,
    values: { freq: 'daily', status: 'active', priority: 'mid', start: today(), category: 'Coran', color: '#C98D98', days: [], auto: '', ...g },
    fields: [
      { key: 'title', label: 'Titre', required: true, placeholder: 'ex : Lire une page du Coran chaque jour' },
      { key: 'desc', label: 'Description', type: 'textarea', rows: 2 },
      { row: [{ key: 'category', label: 'Catégorie', list: GOAL_CATS }, { key: 'priority', label: 'Priorité', type: 'select', options: PRIORITIES }] },
      { row: [{ key: 'freq', label: 'Fréquence', type: 'select', options: GOAL_FREQ }, { key: 'status', label: 'Statut', type: 'select', options: GOAL_STATUS }] },
      { key: 'days', label: 'Jours (si « Jours choisis »)', type: 'days' },
      { row: [{ key: 'start', label: 'Début', type: 'date' }, { key: 'end', label: 'Fin', type: 'date' }, { key: 'target', label: 'Nombre de fois visé', type: 'number', min: 1, placeholder: 'Facultatif' }] },
      { key: 'auto', label: 'Cocher automatiquement', type: 'select', options: GOAL_AUTO, hint: 'L’objectif se coche tout seul quand tu fais l’activité dans l’appli 🤍' },
      { key: 'color', label: 'Couleur', type: 'color' }
    ],
    onSave: v => {
      if (v.freq === 'custom' && !v.days.length) { toast('Choisis au moins un jour'); return false; }
      if (v.start && v.end && v.end < v.start) { toast('La fin doit venir après le début'); return false; }
      if (v.status === 'done' && g.status !== 'done') v.doneDate = today();
      const it = isNew ? DB.add('goals', { ...v, log: {} }) : DB.update('goals', g.id, v);
      if (it) checkGoalTarget(it);
      toast(isNew ? 'Objectif ajouté 🌷' : 'Objectif modifié ✨'); refresh();
    },
    onDelete: isNew ? null : () => {
      DB.all('events').forEach(e => { if (e.goalId === g.id) e.goalId = ''; });
      DB.remove('goals', g.id); toast('Objectif supprimé'); refresh();
    }
  });
}
Acts.addGoal = () => goalFormFull();
Acts.editGoal = el => { closeParentModal(el); goalFormFull(DB.get('goals', el.dataset.id)); };
Acts.goalPreset = el => goalFormFull({ ...GOAL_PRESETS[Number(el.dataset.i)], priority: 'mid', status: 'active', start: today() });

function goalView(id) {
  const g = DB.get('goals', id); if (!g) return;
  const col = g.color || '#C98D98', t = Number(g.target) || 0, cnt = Goals.doneCount(g), p = GoalStats.progress(g);
  const st = g.status || 'active', stLabel = (GOAL_STATUS.find(s => s[0] === st) || GOAL_STATUS[0])[1];
  const dueToday = Goals.dueOn(g, today()), doneToday = goalDoneAt(g, today());
  const evs = DB.all('events').filter(e => e.goalId === g.id).sort(byDateAsc);
  const recent = Object.keys(g.log || {}).filter(k => g.log[k]).sort().reverse().slice(0, 8);
  const daysTxt = g.freq === 'custom' ? ' · ' + DAYS.filter(([n]) => (g.days || []).includes(n)).map(x => x[1]).join(', ') : '';
  openModal({
    title: esc(g.title), wide: true,
    body: `<div class="row wrap mb" style="gap:6px">${badge(esc(g.category || 'Personnel'), col)}${badge(freqLabel(g.freq) + daysTxt, '#E2CDB5')}${badge('Priorité ' + prioLabel(g.priority).toLowerCase(), PRIO_COLORS[g.priority] || '#A7C7E7')}${badge(stLabel, '#C3B1E1')}</div>
      ${g.desc ? `<p class="mb" style="white-space:pre-wrap">${esc(g.desc)}</p>` : ''}
      <div class="row wrap mb" style="gap:20px">${ringHTML(p, p + '%', t ? `${Math.min(cnt, t)}/${t}` : 'régularité', col, 104)}
        <div class="grow stack" style="gap:6px;min-width:180px">
          <div class="small"><b>${cnt}</b> fois accompli</div>
          <div class="small">Régularité : <b>${GoalStats.rate(g)}%</b> · Série : <b>${GoalStats.streak(g)}</b></div>
          <div class="small muted">Depuis le ${fmtDate(goalStart(g))}${g.end ? ' · jusqu’au ' + fmtDate(g.end) : ''}</div>
          ${g.auto ? `<div class="small">⚡ ${esc((GOAL_AUTO.find(a => a[0] === g.auto) || ['', ''])[1])}</div>` : ''}
          ${dueToday ? `<div><button class="btn btn-sm ${doneToday ? 'btn-soft' : 'btn-primary'}" style="--c:${col}" data-act="tickGoalModal" data-id="${g.id}">${ic('check')} ${doneToday ? 'Fait aujourd’hui ✓' : 'Je l’ai fait aujourd’hui'}</button></div>` : ''}
        </div></div>
      <p class="label mb">Historique</p>${heatHTML(20, d => (g.log && g.log[d] ? 4 : 0), col, d => (g.log && g.log[d] ? 'accompli ✓' : '—'))}
      ${recent.length ? `<p class="tiny muted mt-s">Dernières fois : ${recent.map(fmtShort).join(' · ')}</p>` : ''}
      <div class="divider"></div>
      <div class="row between"><p class="label">Dans mon agenda</p><button class="btn btn-sm btn-soft" data-act="eventForGoal" data-id="${g.id}">${ic('calendar')} Planifier</button></div>
      ${evs.length ? `<div class="list mt-s">${evs.slice(-6).map(e => `<div class="list-item clickable" style="--c:${evColor(e)}" data-act="openEvent" data-id="${e.id}"><div class="li-main"><div class="li-title">${esc(e.title)}${e.done ? ' ✓' : ''}</div><div class="li-sub">${fmtDate(e.date)}${e.start ? ' · ' + e.start : ''}</div></div></div>`).join('')}</div>` : '<p class="small muted mt-s">Aucun événement associé. Quand un événement lié est marqué « fait », l’objectif se coche tout seul ✨</p>'}`,
    foot: `${st === 'active'
      ? `<button class="btn btn-ghost left" data-act="setGoalStatus" data-id="${g.id}" data-s="paused">Mettre en pause</button><button class="btn btn-soft" style="--c:#A58BC9" data-act="setGoalStatus" data-id="${g.id}" data-s="done">${ic('star')} Terminé</button>`
      : `<button class="btn btn-soft left" data-act="setGoalStatus" data-id="${g.id}" data-s="active">${ic('refresh')} Reprendre</button>`}
      <button class="btn btn-primary" data-act="editGoal" data-id="${g.id}">${ic('pen')} Modifier</button>`
  });
}
Acts.openGoal = el => { closeParentModal(el); goalView(el.dataset.id); };
Acts.tickGoalModal = el => {
  const g = DB.get('goals', el.dataset.id); if (!g) return;
  Goals.toggle(g, today());
  if (goalDoneAt(g, today())) toast('Bravo ma belle ✨');
  closeParentModal(el); refresh(); goalView(g.id);
};
Acts.setGoalStatus = el => {
  const g = DB.get('goals', el.dataset.id); if (!g) return;
  const s = el.dataset.s;
  DB.update('goals', g.id, { status: s, ...(s === 'done' ? { doneDate: today() } : {}) });
  toast(s === 'done' ? 'Objectif terminé, machaa Allah 🎉' : s === 'paused' ? 'Objectif en pause, tu le reprendras quand tu veux 🌸' : 'C’est reparti ✨');
  closeParentModal(el); refresh(); goalView(g.id);
};

/* ---------- 3. Page Mes objectifs ---------- */
const GUI = { tab: 'active', cat: '' };
Acts.goalTab = el => { GUI.tab = el.dataset.tab; refresh(); };
Acts.goalCat = el => { GUI.cat = el.dataset.c; refresh(); };
function goalCardHTML(g) {
  const col = g.color || '#C98D98', t = Number(g.target) || 0, cnt = Goals.doneCount(g), p = GoalStats.progress(g);
  const due = Goals.dueOn(g, today()), done = goalDoneAt(g, today());
  return `<div class="card accent-top" style="--c:${col}">
    <div class="card-head">${due ? `<button class="tick ${done ? 'on' : ''}" style="--c:${col}" data-act="toggleGoal" data-id="${g.id}">${ic('check')}</button>` : `<div class="card-ico">${ic('flag')}</div>`}
      <div class="card-title" data-act="openGoal" data-id="${g.id}" style="cursor:pointer">${esc(g.title)}</div>
      <button class="btn btn-icon btn-ghost" data-act="openGoal" data-id="${g.id}">${ic('chevR')}</button></div>
    ${g.desc ? `<p class="small muted mb" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(g.desc)}</p>` : ''}
    <div class="row wrap mb" style="gap:6px">${badge(esc(g.category || 'Personnel'), col)}${badge(freqLabel(g.freq), '#E2CDB5')}${badge(prioLabel(g.priority), PRIO_COLORS[g.priority] || '#A7C7E7')}${g.auto ? badge('⚡ auto', '#C3B1E1') : ''}</div>
    <div class="progress-label"><span>${t ? `${Math.min(cnt, t)}/${t} fois` : 'Régularité'}</span><span>${p}%</span></div>${bar(p, col)}
    <p class="tiny muted mt-s">${cnt} fois accompli · série ${GoalStats.streak(g)}${g.end ? ' · jusqu’au ' + fmtShort(g.end) : ''}</p>
  </div>`;
}
Pages.goals = {
  title: () => 'Mes objectifs',
  render() {
    const all = DB.all('goals');
    const by = s => all.filter(g => (g.status || 'active') === s);
    const cats = [...new Set(all.map(g => g.category).filter(Boolean))].sort();
    const rank = { high: 0, mid: 1, low: 2 };
    const list = by(GUI.tab).filter(g => !GUI.cat || g.category === GUI.cat)
      .sort((a, b) => (rank[a.priority] ?? 1) - (rank[b.priority] ?? 1) || (a.title || '').localeCompare(b.title || ''));
    const act = by('active');
    const avg = act.length ? Math.round(act.reduce((a, g) => a + GoalStats.rate(g), 0) / act.length) : 0;
    const td = todayData();
    const tabs = [['active', `En cours · ${act.length}`], ['done', `Terminés · ${by('done').length}`], ['paused', `À reprendre · ${by('paused').length}`]];
    return `<div class="page-head"><div><h2 class="page-title">Mes objectifs</h2><p class="page-sub">Avancer avec intention, un pas après l’autre 🌷</p></div>
      <button class="btn btn-primary" data-act="addGoal">${ic('plus')} Objectif</button></div>
      <div class="grid grid-auto-s mb">
        ${statHTML('flag', act.length, 'en cours', '#C98D98')}
        ${statHTML('target', `${td.goalsDone}/${td.goals.length}`, 'aujourd’hui', '#E8B4BC')}
        ${statHTML('chart', avg + '%', 'régularité moyenne', '#A7C7E7')}
        ${statHTML('star', by('done').length, 'terminés', '#A58BC9')}
        ${statHTML('refresh', by('paused').length, 'à reprendre', '#F2C1A7')}
      </div>
      <div class="tabs mb">${tabs.map(([id, l]) => `<button class="tab ${GUI.tab === id ? 'active' : ''}" data-act="goalTab" data-tab="${id}">${l}</button>`).join('')}</div>
      ${cats.length > 1 ? `<div class="chips mb"><button class="chip ${!GUI.cat ? 'active' : ''}" data-act="goalCat" data-c="">Toutes</button>${cats.map(c => `<button class="chip ${GUI.cat === c ? 'active' : ''}" data-act="goalCat" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}
      ${list.length ? `<div class="grid grid-auto">${list.map(goalCardHTML).join('')}</div>` : `<div class="card">${emptyHTML('flag', all.length ? 'Rien ici pour l’instant' : 'Aucun objectif', all.length ? '' : 'Crée ton premier objectif ou pars d’une idée ci-dessous 🌸')}</div>`}
      <details class="fold mt" ${all.length ? '' : 'open'}><summary>${ic('bulb')} Idées pour commencer</summary>
        <div class="list" style="padding-bottom:14px">${GOAL_PRESETS.map((p, i) => `<div class="list-item clickable" style="--c:${p.color}" data-act="goalPreset" data-i="${i}"><div class="li-main"><div class="li-title">${esc(p.title)}</div><div class="li-sub">${freqLabel(p.freq)} · ⚡ se coche automatiquement</div></div>${ic('plus')}</div>`).join('')}</div></details>`;
  }
};

/* Coches automatiques depuis les autres rubriques */
Hooks.on('goal', g => checkGoalTarget(g));
Hooks.on('review', () => autoGoal('review'));
Hooks.on('change', ({ n, it }) => {
  if (!it) return;
  const t = today();
  if (n === 'quranReadings') autoGoal('quran', it.date || t);
  else if (n === 'lessons' && Stats.lessonDone(it) && (it.date || t) === t) autoGoal('lesson', t);
  else if (n === 'tafsirParts') autoGoal('tafsir', it.date || t);
  else if (n === 'journal') autoGoal('journal', it.date || t);
  else if (n === 'learned') autoGoal('learned', it.date || t);
  else if (n === 'sessions') autoGoal('study', it.date || t);
});
['cyclePrayer', 'setPrayer'].forEach(k => {
  const base = Acts[k];
  Acts[k] = (el, e) => { base(el, e); const d = el.dataset.d || today(); if (Stats.prayersOn(d) === 5 && autoGoal('prayers5', d)) refresh(); };
});
['toggleVerse', 'hifdhAll'].forEach(k => {
  const base = Acts[k];
  Acts[k] = (el, e) => { const before = memVersesTotal(); base(el, e); if (memVersesTotal() > before && autoGoal('hifdh')) refresh(); };
});
const _setNameState6 = Acts.setNameState;
Acts.setNameState = el => { _setNameState6(el); if (el.dataset.s !== 'none') autoGoal('name'); };

/* ---------- 4. Agenda : catégories & événements ---------- */
const AGENDA_CATS = [
  ['Cours de sciences religieuses', '#A7C7E7'], ['Révision', '#C3B1E1'], ['Lecture du Coran', '#B48C70'],
  ['Révision du Coran', '#BFD7EA'], ['Tafsir', '#C98D98'], ['Mémorisation', '#E8B4BC'],
  ['Objectif personnel', '#F2C1A7'], ['Journaling', '#E2CDB5'], ['Autre', '#AFC8B3']
];
function agendaCats() {
  const custom = S.settings.agendaCats || {};
  return AGENDA_CATS.map(([n, c]) => [n, custom[n] || c])
    .concat(Object.keys(custom).filter(k => !AGENDA_CATS.some(x => x[0] === k)).map(k => [k, custom[k]]));
}
const catColor = n => (agendaCats().find(x => x[0] === n) || [0, '#A7C7E7'])[1];
const evColor = e => e.color || catColor(e.category);
const GOAL_TO_CAT = { 'Coran': 'Lecture du Coran', 'Mémorisation': 'Mémorisation', 'Sciences religieuses': 'Cours de sciences religieuses', 'Tafsir': 'Tafsir', 'Journaling': 'Journaling' };
const AGUI = { view: 'month', date: today(), cat: '', param: null };
const H_PX = 48;
const toMin = t => { const [h, m] = String(t || '').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
const agEvents = d => DB.all('events').filter(e => e.date === d && (!AGUI.cat || e.category === AGUI.cat)).sort((a, b) => (a.start || '').localeCompare(b.start || ''));

function eventForm(e = {}) {
  const isNew = !e.id;
  const cat0 = e.category || 'Cours de sciences religieuses';
  const goals = DB.all('goals').filter(g => (g.status || 'active') !== 'done' || g.id === e.goalId);
  formModal({
    title: isNew ? 'Nouvel événement 📅' : 'Modifier l’événement', wide: true,
    values: { date: AGUI.date || today(), start: '18:00', end: '19:00', repeat: 'none', count: 4, goalId: '', ...e, category: cat0, ownColor: !!e.color, color: e.color || catColor(cat0) },
    fields: [
      { key: 'title', label: 'Titre', required: true, placeholder: 'ex : Cours d’Aqida · chapitre 2' },
      { row: [{ key: 'date', label: 'Date', type: 'date', required: true }, { key: 'start', label: 'Début', type: 'time' }, { key: 'end', label: 'Fin', type: 'time' }] },
      { row: [{ key: 'category', label: 'Catégorie', type: 'select', options: agendaCats().map(c => c[0]) }, { key: 'goalId', label: 'Objectif associé', type: 'select', options: [['', '— Aucun —'], ...goals.map(g => [g.id, g.title])] }] },
      { key: 'desc', label: 'Description', type: 'textarea', rows: 2 },
      { key: 'ownColor', label: 'Couleur', type: 'switch', text: 'Couleur personnalisée (sinon celle de la catégorie)' },
      { key: 'color', label: '', type: 'color' },
      ...(isNew ? [{ row: [{ key: 'repeat', label: 'Répéter', type: 'select', options: [['none', 'Une seule fois'], ['daily', 'Chaque jour'], ['weekly', 'Chaque semaine'], ['monthly', 'Chaque mois']] }, { key: 'count', label: 'Nombre de fois', type: 'number', min: 1, max: 60 }] }] : [])
    ],
    onSave: v => {
      if (v.start && v.end && v.end < v.start) { toast('L’heure de fin doit venir après le début'); return false; }
      if (!v.start) v.end = '';
      if (!v.ownColor) v.color = '';
      delete v.ownColor;
      const rep = v.repeat || 'none', cnt = clamp(Number(v.count) || 1, 1, 60);
      delete v.repeat; delete v.count;
      if (isNew) {
        const sid = rep !== 'none' ? uid() : '', n = rep === 'none' ? 1 : cnt;
        for (let i = 0; i < n; i++) {
          let d = v.date;
          if (rep === 'daily') d = addDays(v.date, i);
          else if (rep === 'weekly') d = addDays(v.date, 7 * i);
          else if (rep === 'monthly') { const x = toDate(v.date); x.setMonth(x.getMonth() + i); d = isoOf(x); }
          DB.add('events', { ...v, date: d, done: false, ...(sid ? { seriesId: sid } : {}) });
        }
        toast(n > 1 ? `${n} événements ajoutés 📅` : 'Événement ajouté 📅');
      } else { DB.update('events', e.id, v); toast('Événement modifié ✨'); }
      AGUI.date = v.date; refresh();
    },
    onDelete: isNew ? null : () => { DB.remove('events', e.id); toast('Événement supprimé'); refresh(); }
  });
}
function eventView(id) {
  const e = DB.get('events', id); if (!e) return;
  const col = evColor(e), g = e.goalId && DB.get('goals', e.goalId), h = e.hifdhId && DB.get('hifdh', e.hifdhId);
  openModal({
    title: esc(e.title),
    body: `<div class="row wrap mb" style="gap:6px">${badge(esc(e.category || 'Autre'), col)}${e.done ? badge('Fait ✓', '#A58BC9') : ''}${e.seriesId ? badge('Répété', '#E2CDB5') : ''}</div>
      <p class="bold">${capitalize(fmtDate(e.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</p>
      <p class="muted">${e.start ? e.start + (e.end ? ' – ' + e.end : '') : 'Toute la journée'}</p>
      ${e.desc ? `<p class="mt" style="white-space:pre-wrap">${esc(e.desc)}</p>` : ''}
      ${g ? `<div class="list-item clickable mt" style="--c:${g.color || '#C98D98'}" data-act="openGoal" data-id="${g.id}"><span class="res-thumb" style="--c:${g.color || '#C98D98'};width:36px;height:36px">${ic('flag')}</span><div class="li-main"><div class="li-title">${esc(g.title)}</div><div class="li-sub">Objectif associé · se coche quand l’événement est fait</div></div></div>` : ''}
      ${h ? `<button class="btn btn-sm btn-soft mt" style="--c:#C98D98" data-go="hifdh/${h.id}">${ic('heart')} ${esc(surahName(h.surah))}</button>` : ''}
      <p class="label mt">Déplacer</p>
      <div class="row wrap mt-s"><button class="btn btn-sm" data-act="shiftEvent" data-id="${e.id}" data-n="-1">−1 jour</button><button class="btn btn-sm" data-act="shiftEvent" data-id="${e.id}" data-n="1">+1 jour</button><button class="btn btn-sm" data-act="shiftEvent" data-id="${e.id}" data-n="7">+1 semaine</button><button class="btn btn-sm btn-ghost" data-act="dupEvent" data-id="${e.id}">${ic('copy')} Dupliquer</button></div>
      <p class="tiny muted mt-s">Pour changer l’heure ou une date précise, touche « Modifier ».</p>`,
    foot: `<button class="btn btn-danger left" data-act="delEvent" data-id="${e.id}">${ic('trash')}</button><button class="btn" data-act="toggleEventDone" data-id="${e.id}">${ic('check')} ${e.done ? 'Pas fait' : 'Fait'}</button><button class="btn btn-primary" data-act="editEvent" data-id="${e.id}">${ic('pen')} Modifier</button>`
  });
}
Acts.addEvent = () => eventForm({ date: AGUI.date });
Acts.openEvent = el => eventView(el.dataset.id);
Acts.editEvent = el => { closeParentModal(el); eventForm(DB.get('events', el.dataset.id)); };
Acts.newEventAt = el => {
  const h = Number(el.dataset.h);
  eventForm({ date: el.dataset.d, start: pad(h) + ':00', end: h < 23 ? pad(h + 1) + ':00' : '23:59' });
};
Acts.eventForGoal = el => {
  const g = DB.get('goals', el.dataset.id); if (!g) return;
  closeParentModal(el);
  eventForm({ goalId: g.id, title: g.title, category: GOAL_TO_CAT[g.category] || 'Objectif personnel', date: today() });
};
Acts.shiftEvent = el => {
  const e = DB.get('events', el.dataset.id); if (!e) return;
  const d = addDays(e.date, Number(el.dataset.n));
  DB.update('events', e.id, { date: d }); AGUI.date = d;
  toast(`Déplacé au ${fmtShort(d)} ✨`);
  closeParentModal(el); refresh(); eventView(e.id);
};
Acts.dupEvent = el => {
  const e = DB.get('events', el.dataset.id); if (!e) return;
  const { id, created, updated, seriesId, ...rest } = e;
  const c = DB.add('events', { ...rest, done: false });
  closeParentModal(el); refresh(); toast('Copie créée, ajuste-la si besoin ✨'); eventForm(c);
};
Acts.delEvent = async el => {
  const e = DB.get('events', el.dataset.id); if (!e) return;
  closeParentModal(el);
  if (!(await confirmBox('Supprimer cet événement ?'))) return;
  if (e.seriesId && DB.all('events').filter(x => x.seriesId === e.seriesId).length > 1
    && await confirmBox('Supprimer aussi toutes les autres dates de cette série ?', { ok: 'Toute la série' })) {
    DB.all('events').filter(x => x.seriesId === e.seriesId).forEach(x => DB.remove('events', x.id));
    toast('Série supprimée');
  } else { DB.remove('events', e.id); toast('Événement supprimé'); }
  refresh();
};
Acts.toggleEventDone = el => {
  const e = DB.get('events', el.dataset.id); if (!e) return;
  const done = !e.done;
  DB.update('events', e.id, { done });
  if (done) {
    toast('Fait, bravo 🤍');
    const g = e.goalId && DB.get('goals', e.goalId);
    if (g && e.date <= today()) logGoal(g, e.date);
  }
  if (el.closest('.modal-wrap')) { closeParentModal(el); refresh(); eventView(e.id); } else refresh();
};

/* Catégories de l’agenda (couleurs personnalisables) */
function catsModalBody() {
  return `<p class="small muted mb">Choisis la couleur de chaque catégorie. Les événements sans couleur personnalisée prennent celle de leur catégorie.</p>
    <div class="list">${agendaCats().map(([n, c]) => `<div class="list-item" style="--c:${c}"><div class="li-main"><div class="li-title">${esc(n)}</div></div>
      <input type="color" class="color-input" value="${toHex(c)}" data-change="setCatColor" data-cat="${esc(n)}">
      ${AGENDA_CATS.some(x => x[0] === n) ? '' : `<button class="btn btn-icon btn-ghost" data-act="delAgendaCat" data-cat="${esc(n)}">${ic('trash')}</button>`}</div>`).join('')}</div>
    <div class="row mt"><input class="input" id="newCat" placeholder="Nouvelle catégorie…"><button class="btn btn-primary" data-act="addAgendaCat">${ic('plus')}</button></div>`;
}
Acts.agendaCatsOpen = () => openModal({ title: 'Mes catégories 🎨', body: `<div id="catsBox">${catsModalBody()}</div>`, onClose: refresh });
Acts.setCatColor = el => { S.settings.agendaCats = { ...(S.settings.agendaCats || {}), [el.dataset.cat]: el.value }; save(); $('#catsBox').innerHTML = catsModalBody(); };
Acts.addAgendaCat = () => {
  const inp = $('#newCat'), n = (inp && inp.value || '').trim();
  if (!n) { toast('Écris un nom de catégorie'); return; }
  if (agendaCats().some(c => norm(c[0]) === norm(n))) { toast('Cette catégorie existe déjà'); return; }
  S.settings.agendaCats = { ...(S.settings.agendaCats || {}), [n]: COLORS[agendaCats().length % COLORS.length].v };
  save(); $('#catsBox').innerHTML = catsModalBody(); toast('Catégorie ajoutée 🎨');
};
Acts.delAgendaCat = el => {
  const c = { ...(S.settings.agendaCats || {}) }; delete c[el.dataset.cat];
  S.settings.agendaCats = c; save(); $('#catsBox').innerHTML = catsModalBody();
};

/* ---------- 5. Agenda : vues mois, semaine, jour ---------- */
Acts.agView = el => { AGUI.view = el.dataset.v; refresh(); };
Acts.agNav = el => {
  const dir = Number(el.dataset.dir);
  if (AGUI.view === 'month') { const x = toDate(AGUI.date.slice(0, 7) + '-01'); x.setMonth(x.getMonth() + dir); AGUI.date = isoOf(x); }
  else AGUI.date = addDays(AGUI.date, (AGUI.view === 'week' ? 7 : 1) * dir);
  refresh();
};
Acts.agToday = () => { AGUI.date = today(); refresh(); };
Acts.agDay = el => { AGUI.date = el.dataset.d; AGUI.view = 'day'; refresh(); };
Acts.agCat = el => { AGUI.cat = el.dataset.c; refresh(); };

function agMonthHTML() {
  const mk = AGUI.date.slice(0, 7), start = startOfWeek(mk + '-01'), t = today();
  const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  return `<div class="card"><div class="cal-grid cal-big">${['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(d => `<div class="cal-dow">${d}</div>`).join('')}
    ${cells.map(d => {
      const evs = agEvents(d);
      return `<div class="cal-day ${d.slice(0, 7) !== mk ? 'out' : ''} ${d === t ? 'today' : ''}" data-act="agDay" data-d="${d}">
        <div class="cal-num">${toDate(d).getDate()}</div>
        ${evs.slice(0, 3).map(e => `<span class="cal-ev" style="--c:${evColor(e)};${e.done ? 'opacity:.55;text-decoration:line-through' : ''}" data-act="openEvent" data-id="${e.id}">${e.start ? e.start + ' ' : ''}${esc(e.title)}</span>`).join('')}
        ${evs.length > 3 ? `<span class="tiny muted">+${evs.length - 3}</span>` : ''}</div>`;
    }).join('')}</div>
    <p class="tiny muted mt">Touche un jour pour l’ouvrir, ou un événement pour le voir 🌸</p></div>`;
}
function agTimelineHTML(days) {
  const t = today(), now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes();
  const all = days.map(agEvents);
  const timed = all.flat().filter(e => e.start);
  const H0 = Math.min(6, ...timed.map(e => Math.floor(toMin(e.start) / 60)));
  const hours = Array.from({ length: 24 - H0 }, (_, i) => H0 + i);
  const heads = days.map((d, i) => `<div class="week-colhead ${d === t ? 'today' : ''}">
      <div data-act="agDay" data-d="${d}" style="cursor:pointer">${capitalize(toDate(d).toLocaleDateString('fr-FR', { weekday: 'short' }))} ${toDate(d).getDate()}</div>
      ${all[i].filter(e => !e.start).map(e => `<span class="cal-ev mt-s" style="--c:${evColor(e)}" data-act="openEvent" data-id="${e.id}">${esc(e.title)}</span>`).join('')}</div>`).join('');
  const cols = days.map((d, i) => {
    const evs = all[i].filter(e => e.start).map(e => {
      const s = toMin(e.start); let en = e.end ? toMin(e.end) : s + 60;
      if (en <= s) en = s + 30;
      return { e, s, en };
    }).sort((a, b) => a.s - b.s);
    const lanes = [];
    evs.forEach(x => {
      let l = lanes.findIndex(end => end <= x.s);
      if (l < 0) { l = lanes.length; lanes.push(0); }
      lanes[l] = x.en; x.lane = l;
    });
    const n = Math.max(1, lanes.length);
    const slots = hours.map(h => `<div class="slot" data-act="newEventAt" data-d="${d}" data-h="${h}"></div>`).join('');
    const blocks = evs.map(x => {
      const top = (x.s - H0 * 60) / 60 * H_PX, height = Math.max(22, (x.en - x.s) / 60 * H_PX - 2);
      return `<div class="tl-ev" style="--c:${evColor(x.e)};top:${top}px;height:${height}px;left:calc(${x.lane} * 100% / ${n} + 2px);width:calc(100% / ${n} - 4px);right:auto;${x.e.done ? 'opacity:.55' : ''}" data-act="openEvent" data-id="${x.e.id}">${esc(x.e.title)}<small>${x.e.start}${x.e.end ? '–' + x.e.end : ''}</small></div>`;
    }).join('');
    const nowL = d === t && nowMin >= H0 * 60 ? `<div class="now-line" style="top:${(nowMin - H0 * 60) / 60 * H_PX}px"></div>` : '';
    return `<div class="week-col">${slots}${blocks}${nowL}</div>`;
  }).join('');
  return `<div class="week-wrap"><div class="week-cols" style="--days:${days.length}"><div class="week-colhead"></div>${heads}
    <div class="week-hours">${hours.map(h => `<div class="hour">${pad(h)}h</div>`).join('')}</div>${cols}</div></div>
    <p class="tiny muted mt-s">Touche un créneau vide pour ajouter un événement à cette heure-là ✨</p>`;
}
function agDayCardHTML(d) {
  const goals = Goals.forDay(d), t = today();
  const revs = d === t ? Stats.dueReviews() : DB.all('reviews').filter(r => !r.done && r.due === d);
  const evs = agEvents(d);
  return `<div class="card accent-top" style="--c:#E8B4BC"><div class="card-head"><div class="card-ico">${ic('target')}</div><div class="card-title">Ma journée</div></div>
    ${evs.length ? `<div class="list mb">${evs.map(e => `<div class="list-item" style="--c:${evColor(e)}"><button class="tick ${e.done ? 'on' : ''}" style="--c:${evColor(e)}" data-act="toggleEventDone" data-id="${e.id}">${ic('check')}</button>
      <div class="li-main clickable" data-act="openEvent" data-id="${e.id}"><div class="li-title">${esc(e.title)}</div><div class="li-sub">${e.start ? e.start + (e.end ? '–' + e.end : '') : 'Toute la journée'} · ${esc(e.category || '')}</div></div></div>`).join('')}</div>` : '<p class="small muted mb">Aucun événement ce jour-là.</p>'}
    ${goals.length ? `<p class="label mb">Objectifs</p><div class="list mb">${goals.map(g => { const done = Goals.doneFor(g, d), c = g.color || '#C98D98';
      return `<div class="list-item" style="--c:${c}">${d <= t ? `<button class="tick ${done ? 'on' : ''}" style="--c:${c}" data-act="toggleGoal" data-id="${g.id}" data-d="${d}">${ic('check')}</button>` : ''}<div class="li-main clickable" data-act="openGoal" data-id="${g.id}"><div class="li-title">${esc(g.title)}</div></div></div>`; }).join('')}</div>` : ''}
    ${revs.length ? `<p class="label mb">Révisions prévues</p><div class="list">${revs.slice(0, 6).map(reviewItemHTML).join('')}</div>` : ''}
    <button class="btn btn-sm btn-primary mt" data-act="addEvent">${ic('plus')} Ajouter à cette journée</button></div>`;
}
Pages.agenda = {
  title: () => 'Mon agenda',
  render(param) {
    if (param && param !== AGUI.param && /^\d{4}-\d{2}-\d{2}$/.test(param)) { AGUI.param = param; AGUI.date = param; AGUI.view = 'day'; }
    const d = AGUI.date, cats = agendaCats(), t = today();
    const ws = startOfWeek(d);
    const head = AGUI.view === 'month' ? toDate(d.slice(0, 7) + '-01').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
      : AGUI.view === 'week' ? `Semaine du ${fmtDate(ws, { day: 'numeric', month: 'long' })}`
      : capitalize(fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long' }));
    let body;
    if (AGUI.view === 'week') body = agTimelineHTML(Array.from({ length: 7 }, (_, i) => addDays(ws, i)));
    else if (AGUI.view === 'day') body = `<div class="grid grid-2"><div>${agTimelineHTML([d])}</div>${agDayCardHTML(d)}</div>`;
    else body = agMonthHTML();
    const upcoming = DB.all('events').filter(e => e.date >= t && !e.done && (!AGUI.cat || e.category === AGUI.cat)).sort(byDateAsc).slice(0, 6);
    const views = [['month', 'Mois'], ['week', 'Semaine'], ['day', 'Jour']];
    return `<div class="page-head"><div><h2 class="page-title">Mon agenda</h2><p class="page-sub">Organiser mes journées, mes semaines et mes mois</p></div>
      <div class="row wrap"><button class="btn" data-act="agendaCatsOpen">${ic('palette')} Catégories</button><button class="btn btn-primary" data-act="addEvent">${ic('plus')} Événement</button></div></div>
      <div class="tabs mb">${views.map(([id, l]) => `<button class="tab ${AGUI.view === id ? 'active' : ''}" data-act="agView" data-v="${id}">${l}</button>`).join('')}</div>
      <div class="cal-head"><button class="icon-btn" data-act="agNav" data-dir="-1">${ic('chevL')}</button><h3>${head}</h3>
        <button class="btn btn-sm btn-ghost" data-act="agToday">Aujourd’hui</button><button class="icon-btn" data-act="agNav" data-dir="1">${ic('chevR')}</button></div>
      <div class="chips mb"><button class="chip ${!AGUI.cat ? 'active' : ''}" data-act="agCat" data-c="">Toutes</button>${cats.map(([n, c]) => `<button class="chip ${AGUI.cat === n ? 'active' : ''}" style="--c:${c}" data-act="agCat" data-c="${esc(n)}"><span class="dot" style="--c:${c}"></span> ${esc(n)}</button>`).join('')}</div>
      ${body}
      ${AGUI.view !== 'day' ? `<h3 class="section-title">${ic('clock')} À venir</h3>
        ${upcoming.length ? `<div class="list">${upcoming.map(e => `<div class="list-item" style="--c:${evColor(e)}"><button class="tick ${e.done ? 'on' : ''}" style="--c:${evColor(e)}" data-act="toggleEventDone" data-id="${e.id}">${ic('check')}</button>
          <div class="li-main clickable" data-act="openEvent" data-id="${e.id}"><div class="li-title">${esc(e.title)}</div><div class="li-sub">${e.date === t ? 'Aujourd’hui' : capitalize(fmtDate(e.date, { weekday: 'long', day: 'numeric', month: 'short' }))}${e.start ? ' · ' + e.start : ''}${e.end ? '–' + e.end : ''} · ${esc(e.category || '')}</div></div></div>`).join('')}</div>`
          : `<div class="card">${emptyHTML('calendar', 'Rien de prévu', 'Planifie tes cours, révisions, lectures et moments de journaling.', `<button class="btn btn-primary" data-act="addEvent">${ic('plus')} Ajouter</button>`)}</div>`}` : ''}`;
  }
};

/* ---------- 6. Journal : éditeur de texte ---------- */
const MOODS = [['serene', '🤍', 'Sereine'], ['grateful', '🌸', 'Reconnaissante'], ['happy', '😊', 'Joyeuse'], ['motivated', '✨', 'Motivée'], ['thoughtful', '💭', 'Pensive'], ['tired', '🌙', 'Fatiguée'], ['sad', '🌧️', 'Triste'], ['anxious', '🍃', 'Inquiète']];
const mood = id => MOODS.find(m => m[0] === id);
const JOURNAL_GUIDE = [['feelings', 'Mes ressentis'], ['reflections', 'Mes réflexions religieuses'], ['learned', 'Ce que j’ai appris aujourd’hui'], ['keep', 'Les enseignements que je veux retenir'], ['difficulties', 'Mes difficultés'], ['nextGoals', 'Mes objectifs pour les prochains jours'], ['douas', 'Mes douas personnelles']];
const RICH_TAGS = new Set(['P', 'DIV', 'BR', 'B', 'STRONG', 'I', 'EM', 'U', 'H2', 'H3', 'UL', 'OL', 'LI', 'SPAN', 'FONT', 'IMG', 'BLOCKQUOTE']);
const RICH_CSS = ['color', 'background-color', 'font-weight', 'font-style', 'text-decoration', 'text-align'];
function cleanHTML(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = String(html || '');
  const walk = node => {
    [...node.childNodes].forEach(ch => {
      if (ch.nodeType === 3) return;
      if (ch.nodeType !== 1) { ch.remove(); return; }
      walk(ch);
      if (!RICH_TAGS.has(ch.tagName)) {
        if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED'].includes(ch.tagName)) ch.remove();
        else ch.replaceWith(...[...ch.childNodes]);
        return;
      }
      const src = ch.getAttribute('src') || '', fc = ch.getAttribute('color') || '';
      const css = RICH_CSS.map(p => [p, ch.style ? ch.style.getPropertyValue(p) : ''])
        .filter(([, v]) => v && !/url\(|expression/i.test(v)).map(([p, v]) => `${p}:${v}`).join(';');
      [...ch.attributes].forEach(a => ch.removeAttribute(a.name));
      if (ch.tagName === 'IMG') {
        if (!/^data:image\/(png|jpe?g|gif|webp);/i.test(src)) { ch.remove(); return; }
        ch.setAttribute('src', src); ch.setAttribute('alt', '');
      }
      if (ch.tagName === 'FONT' && /^[#\w(),.\s%]+$/.test(fc)) ch.setAttribute('color', fc);
      if (css) ch.setAttribute('style', css);
    });
  };
  walk(tpl.content);
  return tpl.innerHTML;
}
function htmlText(html) { const t = document.createElement('template'); t.innerHTML = String(html || ''); return (t.content.textContent || '').replace(/\s+/g, ' ').trim(); }

let edRange = null;
document.addEventListener('selectionchange', () => {
  const sel = window.getSelection(), ed = $('#jEditor');
  if (ed && sel && sel.rangeCount && ed.contains(sel.anchorNode)) edRange = sel.getRangeAt(0).cloneRange();
});
document.addEventListener('mousedown', e => { if (e.target.closest && e.target.closest('.editor-toolbar')) e.preventDefault(); });
function edCmd(cmd, val = null) {
  const ed = $('#jEditor'); if (!ed) return;
  ed.focus();
  if (edRange) { const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(edRange); }
  try { document.execCommand('styleWithCSS', false, cmd === 'foreColor' || cmd === 'hiliteColor'); } catch (e) {}
  document.execCommand(cmd, false, val);
}
const ED_COLORS = ['#5B434A', '#C98D98', '#A58BC9', '#7FA7CF', '#B48C70', '#8DAF93'];
const ED_HL = ['#F6DDE1', '#E7DDF5', '#DCEAF6', '#F3E6D6'];
function editorHTML(html) {
  return `<div class="editor-toolbar">
    <button type="button" data-act="ed" data-cmd="bold"><b>B</b></button>
    <button type="button" data-act="ed" data-cmd="italic"><i>I</i></button>
    <button type="button" data-act="ed" data-cmd="underline"><u>U</u></button>
    <button type="button" data-act="ed" data-cmd="formatBlock" data-val="h2">Titre</button>
    <button type="button" data-act="ed" data-cmd="formatBlock" data-val="h3">Sous-titre</button>
    <button type="button" data-act="ed" data-cmd="formatBlock" data-val="p">Texte</button>
    <button type="button" data-act="ed" data-cmd="insertUnorderedList">• Liste</button>
    ${ED_COLORS.map(c => `<button type="button" class="tb-color" style="background:${c}" data-act="ed" data-cmd="foreColor" data-val="${c}" title="Couleur du texte"></button>`).join('')}
    ${ED_HL.map(c => `<button type="button" class="tb-color" style="background:${c};border-radius:6px" data-act="ed" data-cmd="hiliteColor" data-val="${c}" title="Surligner"></button>`).join('')}
    <button type="button" data-act="edImage">${ic('upload')} Image</button>
    <button type="button" data-act="ed" data-cmd="removeFormat" title="Effacer la mise en forme">${ic('x')}</button>
  </div><div class="editor" id="jEditor" contenteditable="true" data-placeholder="Écris librement, comme dans ton journal intime…">${html || ''}</div>`;
}
Acts.ed = el => { const c = el.dataset.cmd, v = el.dataset.val; edCmd(c, c === 'formatBlock' ? `<${v}>` : (v || null)); };
Acts.edImage = () => {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = 'image/*'; inp.style.cssText = 'position:fixed;left:-9999px;opacity:0';
  document.body.appendChild(inp);
  inp.onchange = () => {
    const f = inp.files && inp.files[0]; inp.remove(); if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, 900 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        edCmd('insertHTML', `<img src="${c.toDataURL('image/jpeg', 0.72)}" alt="">`);
        toast('Image ajoutée 🖼️');
      };
      img.onerror = () => toast('Image illisible 😢');
      img.src = rd.result;
    };
    rd.readAsDataURL(f);
  };
  inp.click();
};
Acts.pickMood = el => {
  const box = el.closest('.chips'), was = el.classList.contains('active');
  $$('.chip', box).forEach(c => c.classList.remove('active'));
  if (!was) el.classList.add('active');
};

/* ---------- 7. Journal : pages ---------- */
function journalExcerpt(j) { return htmlText(j.content) || (JOURNAL_GUIDE.map(([k]) => j[k]).find(Boolean) || ''); }
function journalForm(j = {}) {
  const isNew = !j.id;
  const v0 = { date: today(), color: '#E8B4BC', ...j, toLearned: !!j.learnedId };
  const simple = [{ row: [{ key: 'date', label: 'Date', type: 'date', required: true }, { key: 'title', label: 'Titre', placeholder: 'Un mot pour cette journée…' }] }];
  const guide = JOURNAL_GUIDE.map(([k, l]) => ({ key: k, label: l, type: 'textarea', rows: 2 }));
  const extra = [
    { key: 'toLearned', label: '', type: 'switch', text: 'Ajouter « ce que j’ai appris » à mon carnet d’apprentissages' },
    { key: 'color', label: 'Couleur de la page', type: 'color' }
  ];
  const allFields = [...simple, ...guide, ...extra];
  const m = openModal({
    title: isNew ? 'Nouvelle page de journal 🌸' : 'Modifier ma page', wide: true,
    body: `<form class="sp-form" autocomplete="off">${simple.map(f => fieldHTML(f, v0)).join('')}
      <div class="field"><label>Mon état d’esprit</label><div class="chips" id="moodChips">${MOODS.map(([id, e, l]) => `<button type="button" class="chip ${v0.mood === id ? 'active' : ''}" data-act="pickMood" data-mood="${id}">${e} ${l}</button>`).join('')}</div></div>
      <div class="field"><label>Mon journal libre</label>${editorHTML(cleanHTML(v0.content))}</div>
      <details class="fold" ${JOURNAL_GUIDE.some(([k]) => v0[k]) ? 'open' : ''}><summary>${ic('flower')} Rubriques guidées</summary>${guide.map(f => fieldHTML(f, v0)).join('')}</details>
      ${extra.map(f => fieldHTML(f, v0)).join('')}</form>`,
    foot: `${isNew ? '' : `<button type="button" class="btn btn-danger left" data-del>${ic('trash')}</button>`}<button type="button" class="btn btn-ghost" data-close>Annuler</button><button type="button" class="btn btn-primary" data-save>${ic('check')} Enregistrer</button>`
  });
  m.el.querySelector('form').addEventListener('submit', e => e.preventDefault());
  m.el.querySelector('[data-save]').onclick = () => {
    const v = readForm(m.el, allFields);
    if (!v.date) { toast('Choisis une date'); return; }
    const mb = m.el.querySelector('#moodChips .chip.active'); v.mood = mb ? mb.dataset.mood : '';
    v.content = cleanHTML(m.el.querySelector('#jEditor').innerHTML);
    if (!htmlText(v.content) && !/<img/i.test(v.content)) v.content = '';
    const toL = v.toLearned; delete v.toLearned;
    if (!v.title && !v.content && !JOURNAL_GUIDE.some(([k]) => String(v[k] || '').trim())) { toast('Ta page est encore vide 🌸'); return; }
    const it = isNew ? DB.add('journal', v) : DB.update('journal', j.id, v);
    const L = String(v.learned || '').trim();
    if (toL && L && it) {
      const data = { date: v.date, type: 'notion', title: L.split('\n')[0].slice(0, 80), text: L, source: 'Mon journal' };
      if (it.learnedId && DB.get('learned', it.learnedId)) DB.update('learned', it.learnedId, data);
      else { const x = DB.add('learned', data); it.learnedId = x.id; save(); }
    }
    toast(isNew ? 'Page enregistrée 🌸' : 'Page modifiée ✨');
    m.close(); refresh();
  };
  if (!isNew) m.el.querySelector('[data-del]').onclick = async () => {
    if (await confirmBox('Supprimer cette page de journal ?')) { DB.remove('journal', j.id); m.close(); toast('Page supprimée'); refresh(); }
  };
}
function journalView(id) {
  const j = DB.get('journal', id); if (!j) return;
  const md = mood(j.mood), col = j.color || '#E8B4BC';
  openModal({
    title: esc(j.title || capitalize(fmtDate(j.date, { weekday: 'long', day: 'numeric', month: 'long' }))), wide: true,
    body: `<div class="row wrap mb" style="gap:6px">${badge(capitalize(fmtDate(j.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })), col)}${md ? badge(md[1] + ' ' + md[2], '#C3B1E1') : ''}</div>
      ${j.content ? `<div class="rich">${cleanHTML(j.content)}</div>` : ''}
      ${JOURNAL_GUIDE.filter(([k]) => j[k]).map(([k, l]) => `<div class="card tinted mt" style="--c:${col};padding:14px"><p class="label">${l}</p><p style="white-space:pre-wrap">${esc(j[k])}</p></div>`).join('')}`,
    foot: `<button class="btn btn-ghost" data-close>Fermer</button><button class="btn btn-primary" data-act="editJournal" data-id="${j.id}">${ic('pen')} Modifier</button>`
  });
}
Acts.addJournal = () => journalForm();
Acts.openJournal = el => journalView(el.dataset.id);
Acts.editJournal = el => { closeParentModal(el); journalForm(DB.get('journal', el.dataset.id)); };

/* ---------- 8. Mes rappels ---------- */
const REMINDER_KINDS = [['quote', 'Citation', '#C3B1E1'], ['lesson', 'Enseignement', '#A7C7E7'], ['passage', 'Passage marquant', '#E8B4BC'], ['verse', 'Verset', '#B48C70'], ['hadith', 'Hadith', '#F2C1A7'], ['other', 'Autre', '#AFC8B3']];
const reminderKind = id => REMINDER_KINDS.find(k => k[0] === id) || REMINDER_KINDS[0];
const RMUI = { kind: '', fav: false };
function reminderForm(r = {}) {
  const isNew = !r.id;
  formModal({
    title: isNew ? 'Nouveau rappel ✨' : 'Modifier le rappel', wide: true,
    values: { kind: 'quote', fav: false, ...r, color: r.color || reminderKind(r.kind || 'quote')[2] },
    fields: [
      { key: 'kind', label: 'Type', type: 'select', options: REMINDER_KINDS.map(k => [k[0], k[1]]) },
      { key: 'text', label: 'Le texte', type: 'textarea', rows: 5, required: true },
      { key: 'source', label: 'Source / référence', placeholder: 'Ouvrage, enseignant, référence précise…', hint: 'Pour un verset ou un hadith, note toujours la référence exacte 🤍' },
      { key: 'notes', label: 'Pourquoi il me touche', type: 'textarea', rows: 2 },
      { key: 'fav', label: 'Favori', type: 'switch', text: 'Mettre en favori (il apparaîtra plus souvent en « rappel du jour »)' },
      { key: 'color', label: 'Couleur', type: 'color' }
    ],
    onSave: v => { if (isNew) DB.add('reminders', v); else DB.update('reminders', r.id, v); toast(isNew ? 'Rappel enregistré ✨' : 'Modifié ✨'); refresh(); },
    onDelete: isNew ? null : () => { DB.remove('reminders', r.id); toast('Rappel supprimé'); refresh(); }
  });
}
function dailyReminder() {
  const all = [...DB.all('reminders')].sort((a, b) => (a.created || '').localeCompare(b.created || ''));
  if (!all.length) return null;
  const favs = all.filter(r => r.fav), pool = favs.length >= 3 ? favs : all;
  return pool[Math.abs(diffDays('2025-01-01', today())) % pool.length];
}
function quoteHTML(r) {
  const k = reminderKind(r.kind), col = r.color || k[2];
  return `<div class="quote" style="--c:${col};cursor:pointer" data-act="editReminder" data-id="${r.id}" data-hay="${esc(norm(`${r.text} ${r.source || ''} ${r.notes || ''} ${k[1]}`))}"><span style="white-space:pre-wrap">${esc(r.text)}</span><cite>${r.fav ? '♥ ' : ''}${esc(k[1])}${r.source ? ' · ' + esc(r.source) : ''}</cite></div>`;
}
Acts.addReminder = () => reminderForm();
Acts.editReminder = el => reminderForm(DB.get('reminders', el.dataset.id));
Acts.rmKind = el => { RMUI.kind = el.dataset.k; refresh(); };
Acts.rmFav = () => { RMUI.fav = !RMUI.fav; refresh(); };
Acts.filterReminders = el => filterByHay($('#remList'), el.value);
function remindersHTML() {
  const all = DB.all('reminders');
  const list = [...all].filter(r => (!RMUI.kind || r.kind === RMUI.kind) && (!RMUI.fav || r.fav))
    .sort((a, b) => (b.fav ? 1 : 0) - (a.fav ? 1 : 0) || (b.created || '').localeCompare(a.created || ''));
  const daily = dailyReminder();
  return `${daily ? `<div class="card tinted mb" style="--c:#C3B1E1"><p class="label mb">✨ Mon rappel du jour</p>${quoteHTML(daily)}</div>` : ''}
    <div class="card mb"><div class="search mb">${ic('search')}<input class="input" placeholder="Chercher un rappel, une source…" data-input="filterReminders"></div>
      <div class="chips"><button class="chip ${!RMUI.kind ? 'active' : ''}" data-act="rmKind" data-k="">Tous · ${all.length}</button>${REMINDER_KINDS.map(k => `<button class="chip ${RMUI.kind === k[0] ? 'active' : ''}" style="--c:${k[2]}" data-act="rmKind" data-k="${k[0]}">${k[1]}</button>`).join('')}<button class="chip ${RMUI.fav ? 'active' : ''}" style="--c:#E8B4BC" data-act="rmFav">♥ Favoris</button></div></div>
    <div class="stack" id="remList">${list.map(quoteHTML).join('') || `<div class="card">${emptyHTML('sparkle', all.length ? 'Aucun rappel ici' : 'Aucun rappel pour l’instant', 'Garde ici les citations, enseignements et passages qui te marquent, avec leur source.', all.length ? '' : `<button class="btn btn-primary" data-act="addReminder">${ic('plus')} Ajouter</button>`)}</div>`}</div>`;
}

/* ---------- 9. Page Mon journal ---------- */
const JUI = { tab: 'entries', mood: '' };
Acts.journalTab = el => { JUI.tab = el.dataset.tab; refresh(); };
Acts.journalMood = el => { JUI.mood = el.dataset.m; refresh(); };
Acts.filterJournal = el => {
  const box = $('#journalList'); filterByHay(box, el.value);
  $$('.j-month', box).forEach(g => { g.style.display = $$('[data-hay]', g).some(x => x.style.display !== 'none') ? '' : 'none'; });
};
function journalEntriesHTML() {
  const all = DB.all('journal'), m = monthKey();
  const days = new Set(all.map(j => j.date));
  let list = [...all].sort(byDateDesc);
  if (JUI.mood) list = list.filter(j => j.mood === JUI.mood);
  const moodCount = {};
  all.filter(j => (j.date || '').startsWith(m) && j.mood).forEach(j => { moodCount[j.mood] = (moodCount[j.mood] || 0) + 1; });
  const top = Object.entries(moodCount).sort((a, b) => b[1] - a[1])[0];
  const groups = {};
  list.forEach(j => { const k = (j.date || '').slice(0, 7); (groups[k] = groups[k] || []).push(j); });
  return `<div class="grid grid-auto-s mb">
      ${statHTML('pen', all.length, 'pages écrites', '#E8B4BC')}
      ${statHTML('calendar', [...days].filter(d => d.startsWith(m)).length, 'jours d’écriture ce mois', '#A7C7E7')}
      ${statHTML('heart', top ? mood(top[0])[1] : '—', top ? 'humeur du mois : ' + mood(top[0])[2].toLowerCase() : 'humeur du mois', '#C3B1E1')}
      ${statHTML('sparkle', DB.all('reminders').length, 'rappels', '#A58BC9')}
    </div>
    <div class="card mb"><div class="search mb">${ic('search')}<input class="input" placeholder="Chercher dans mon journal…" data-input="filterJournal"></div>
      <div class="chips"><button class="chip ${!JUI.mood ? 'active' : ''}" data-act="journalMood" data-m="">Toutes</button>${MOODS.map(([id, e, l]) => `<button class="chip ${JUI.mood === id ? 'active' : ''}" data-act="journalMood" data-m="${id}">${e} ${l}</button>`).join('')}</div></div>
    <div id="journalList">${Object.keys(groups).length ? Object.entries(groups).map(([k, js]) => `<div class="j-month">
      <h3 class="section-title" style="text-transform:capitalize">${ic('calendar')} ${k ? toDate(k + '-01').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }) : 'Sans date'} <span class="tag">${js.length}</span></h3>
      <div class="grid grid-auto">${js.map(j => {
        const md = mood(j.mood), col = j.color || '#E8B4BC', ex = journalExcerpt(j);
        return `<div class="card clickable accent-top" style="--c:${col}" data-act="openJournal" data-id="${j.id}" data-hay="${esc(norm(`${j.title || ''} ${ex} ${JOURNAL_GUIDE.map(([x]) => j[x] || '').join(' ')} ${md ? md[2] : ''}`))}">
          <div class="row between"><span class="tiny bold muted">${capitalize(fmtDate(j.date, { weekday: 'short', day: 'numeric', month: 'short' }))}</span><span style="font-size:1.3rem">${md ? md[1] : ''}</span></div>
          <h3 style="font-size:1.3rem;margin:6px 0">${esc(j.title || 'Sans titre')}</h3>
          <p class="small muted" style="display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${esc(ex)}</p>
          ${/<img/i.test(j.content || '') ? '<p class="tiny muted mt-s">🖼️ avec image</p>' : ''}</div>`;
      }).join('')}</div></div>`).join('')
      : `<div class="card">${emptyHTML('pen', all.length ? 'Aucune page ici' : 'Ton journal t’attend', 'Écris librement : ressentis, réflexions, douas, ce que tu as appris…', all.length ? '' : `<button class="btn btn-primary" data-act="addJournal">${ic('pen')} Écrire ma première page</button>`)}</div>`}</div>
    <div class="card accent-top mt" style="--c:#E8B4BC"><div class="card-head"><div class="card-ico">${ic('fire')}</div><div class="card-title">Mes jours d’écriture</div></div>
      ${heatHTML(18, d => (days.has(d) ? 3 : 0), '#E8B4BC', d => (days.has(d) ? 'page écrite 🌸' : '—'))}</div>`;
}
Pages.journal = {
  title: () => 'Mon journal',
  render() {
    const tabs = [['entries', 'Mes pages'], ['reminders', 'Mes rappels']];
    return `<div class="page-head"><div><h2 class="page-title">Mon journal</h2><p class="page-sub">Mon espace intime, rien que pour moi 🌸</p></div>
      ${JUI.tab === 'reminders' ? `<button class="btn btn-primary" data-act="addReminder">${ic('plus')} Rappel</button>` : `<button class="btn btn-primary" data-act="addJournal">${ic('pen')} Écrire</button>`}</div>
      <div class="tabs mb">${tabs.map(([id, l]) => `<button class="tab ${JUI.tab === id ? 'active' : ''}" data-act="journalTab" data-tab="${id}">${l}</button>`).join('')}</div>
      ${JUI.tab === 'reminders' ? remindersHTML() : journalEntriesHTML()}`;
  }
};

/* ---------- 10. Recherche améliorée ---------- */
function openSearch2() {
  const m = openModal({ title: 'Rechercher', wide: true, body: `<div class="search mb">${ic('search')}<input class="input" id="gsearch" placeholder="Une sourate, une leçon, une doua, une note…" autocomplete="off"></div><div class="list" id="gresults"><p class="small muted center">Tape au moins 2 lettres ✨</p></div>` });
  const inp = m.el.querySelector('#gsearch'), box = m.el.querySelector('#gresults');
  setTimeout(() => inp.focus(), 80);
  const SKIP = /^(id|created|updated|color|log|files|links)$|Id$/;
  const row = (icon, color, title, sub, to) => `<div class="list-item ${to ? 'clickable' : ''}" style="--c:${color}" ${to ? `data-go="${to}"` : ''}><span class="res-thumb" style="--c:${color};width:36px;height:36px">${ic(icon)}</span><div class="li-main"><div class="li-title">${esc(title)}</div><div class="li-sub">${esc(sub)}</div></div></div>`;
  const run = () => {
    const q = norm(inp.value.trim());
    if (q.length < 2) { box.innerHTML = '<p class="small muted center">Tape au moins 2 lettres ✨</p>'; return; }
    const res = [];
    NAV.forEach(g => g.items.forEach(i => { const it = navCfg(i); if (norm(it.label).includes(q)) res.push(row(it.icon, it.color, it.label, 'Rubrique', it.id)); }));
    NAMES.forEach(x => { const d = nameData(x.n); if (norm(`${x.ar} ${x.tr} ${d.fr || x.fr} ${d.meaning || ''} ${d.notes || ''}`).includes(q)) res.push(row('star', '#A58BC9', `${x.n}. ${x.tr}`, `Les 99 noms · ${d.fr || x.fr}`, 'names')); });
    for (const n in S.c) {
      const meta = SEARCH[n]; if (!meta) continue;
      S.c[n].forEach(it => {
        if (res.length >= 80) return;
        const parts = [];
        for (const k in it) {
          const v = it[k];
          if (SKIP.test(k) || (typeof v !== 'string' && typeof v !== 'number')) continue;
          const s = String(v); if (s.startsWith('data:')) continue;
          parts.push(k === 'content' ? htmlText(s) : s);
        }
        try { if (meta.extra) parts.push(meta.extra(it)); } catch (e) {}
        if (!norm(parts.join(' ')).includes(q)) return;
        let title = 'Élément', to = null;
        try { title = meta.title(it) || 'Élément'; to = meta.route(it); } catch (e) {}
        res.push(row(meta.icon, 'var(--primary)', title, meta.label + (it.date ? ' · ' + fmtShort(it.date) : ''), to));
      });
    }
    box.innerHTML = res.length ? res.join('') : '<p class="small muted center">Aucun résultat 🌙</p>';
  };
  let timer;
  inp.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 120); });
}
Hooks.on('start', () => { const b = $('#searchBtn'); if (b) b.onclick = openSearch2; });

/* ---------- 11. Intégrations : menu, recherche, dashboard ---------- */
SEARCH.events = { label: 'Agenda', icon: 'calendar', route: e => 'agenda/' + e.date, title: e => e.title + (e.start ? ' · ' + e.start : '') };
SEARCH.goals = { label: 'Objectif', icon: 'flag', route: () => 'goals', title: g => g.title };
SEARCH.journal = { label: 'Journal', icon: 'pen', route: () => 'journal', title: j => j.title || 'Page du ' + fmtShort(j.date) };
SEARCH.reminders = { label: 'Rappel', icon: 'sparkle', route: () => 'journal', title: r => String(r.text || '').slice(0, 70) };
NavCounts.agenda = () => DB.all('events').filter(e => e.date === today() && !e.done).length;
Object.assign(COMING, { ramadan: '6B', bilans: '6B', settings: '6B', data: '6B', privacy: '6B' });

Widgets.journal = {
  title: 'Mon journal', icon: 'pen', color: '#E8B4BC', route: 'journal',
  render() {
    const last = [...DB.all('journal')].sort(byDateDesc)[0];
    const wrote = DB.all('journal').some(j => j.date === today());
    return `${last ? `<div class="clickable" data-act="openJournal" data-id="${last.id}" style="cursor:pointer"><p class="tiny muted bold">${capitalize(fmtDate(last.date, { weekday: 'long', day: 'numeric', month: 'long' }))} ${mood(last.mood) ? mood(last.mood)[1] : ''}</p>
      <p class="bold mt-s">${esc(last.title || 'Sans titre')}</p><p class="small muted" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(journalExcerpt(last))}</p></div>` : '<p class="small muted">Ton journal t’attend 🌸</p>'}
      <button class="btn btn-sm ${wrote ? 'btn-ghost' : 'btn-soft'} mt" style="--c:#E8B4BC" data-act="addJournal">${ic('pen')} ${wrote ? 'Écrire encore' : 'Écrire aujourd’hui'}</button>`;
  }
};
Widgets.reminder = {
  title: 'Mon rappel du jour', icon: 'sparkle', color: '#C3B1E1', route: 'journal',
  render() {
    const r = dailyReminder();
    return r ? quoteHTML(r) : emptyHTML('sparkle', 'Aucun rappel', 'Enregistre les citations et enseignements qui te marquent.', `<button class="btn btn-sm btn-soft" data-act="addReminder">${ic('plus')} Ajouter</button>`);
  }
};
Widgets.goals = {
  title: 'Mes objectifs', icon: 'flag', color: '#C98D98', route: 'goals',
  render() {
    const act = DB.all('goals').filter(g => (g.status || 'active') === 'active');
    if (!act.length) return emptyHTML('flag', 'Aucun objectif en cours', 'Crée tes objectifs religieux 🌷', `<button class="btn btn-sm btn-soft" data-act="addGoal">${ic('plus')} Objectif</button>`);
    return `<div class="stack">${act.slice(0, 4).map(g => { const p = GoalStats.progress(g); return `<div class="clickable" data-act="openGoal" data-id="${g.id}" style="cursor:pointer"><div class="progress-label"><span class="ellipsis">${esc(g.title)}</span><span>${p}%</span></div>${bar(p, g.color || '#C98D98')}</div>`; }).join('')}</div>`;
  }
};

/* ===================== FIN DU BLOC 6A ===================== */
/* =========================================================
   SAFE PLACE — Bloc 6B / Ramadan, bilans, paramètres,
   confidentialité (code PIN) & synchronisation
   À coller SOUS le bloc 6A. C’est le DERNIER bloc 🎉
   ========================================================= */

/* ---------- 0. Petits outils ---------- */
const prevMonth = mk => { const x = toDate(mk + '-01'); x.setMonth(x.getMonth() - 1); return isoOf(x).slice(0, 7); };
const nextMonth = mk => { const x = toDate(mk + '-01'); x.setMonth(x.getMonth() + 1); return isoOf(x).slice(0, 7); };
const monthLabel = mk => capitalize(toDate(mk + '-01').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }));
const BILAN_FIELDS = [['proud', 'Ce dont je suis fière', '🌟'], ['learned', 'Ce que j’ai appris', '💡'], ['difficulties', 'Mes difficultés', '🌧️'], ['improve', 'Ce que je souhaite améliorer', '🌱'], ['nextGoals', 'Mes objectifs pour le mois suivant', '🎯']];
function downloadText(name, text, type = 'text/plain') {
  try {
    const blob = new Blob([text], { type }), url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    toast('Fichier téléchargé 💾');
  } catch (e) { toast('Téléchargement impossible ici 😢'); }
}
function allFileRefs() { const out = []; for (const n in S.c) (S.c[n] || []).forEach(it => (it.files || []).forEach(f => out.push(f))); return out; }

/* ---------- 1. Calendrier hégirien (estimation Umm al-Qura) ---------- */
let _islFmt = null;
function islamicParts(d) {
  try {
    _islFmt = _islFmt || new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' });
    const parts = _islFmt.formatToParts(d);
    const g = t => parseInt((parts.find(x => x.type === t) || {}).value, 10);
    const r = { d: g('day'), m: g('month'), y: g('year') };
    return Number.isFinite(r.m) ? r : null;
  } catch (e) { return null; }
}
function guessRamadan(from = today()) {
  let d = addDays(from, -35);
  for (let i = 0; i < 420; i++, d = addDays(d, 1)) {
    const p = islamicParts(toDate(d));
    if (!p) return null;
    if (p.m !== 9) continue;
    let n = 0, x = d;
    while (n < 31) { const q = islamicParts(toDate(x)); if (!q || q.m !== 9) break; n++; x = addDays(x, 1); }
    const end = addDays(d, n - 1);
    if (end < from) { d = end; continue; }
    return { start: d, days: n, year: p.y };
  }
  return null;
}
let _gr = null;
function guessRamadanCached() { if (!_gr || _gr.d !== today()) _gr = { d: today(), v: guessRamadan() }; return _gr.v; }

/* ---------- 2. Ramadan Planner ---------- */
const RMD = { id: null };
const R_CHECKS = [['fast', 'Jeûne', '#F2C1A7'], ['doua', 'Mes douas', '#E8B4BC'], ['hifdh', 'Séance de mémorisation', '#C98D98'], ['revision', 'Révisions religieuses', '#C3B1E1']];
const rDates = r => Array.from({ length: Number(r.days) || 30 }, (_, i) => addDays(r.start, i));
const rDailyPages = r => (Number(r.khatma) > 0 ? Math.max(1, Math.ceil(604 * Number(r.khatma) / (Number(r.days) || 30))) : Math.max(1, Number(S.settings.quranGoal) || 1));
const rDay = (r, d) => (r.log && r.log[d]) || {};
function rActive(d = today()) { return DB.all('ramadans').find(r => r.start <= d && addDays(r.start, (Number(r.days) || 30) - 1) >= d); }
function adhkarDayPct(d) {
  const ls = adhkarLists().filter(l => listItems(l.id).length);
  return ls.length ? Math.round(ls.reduce((a, l) => a + listPct(l.id, d), 0) / ls.length) : null;
}
function revisionsOn(d) { return DB.all('reviews').reduce((a, r) => a + (r.history || []).filter(h => h.date === d).length, 0); }
function rDayScore(r, d) {
  if (!d || d > today()) return 0;
  const L = rDay(r, d), parts = [Math.min(1, Stats.pagesOn(d) / rDailyPages(r)), Stats.prayersOn(d) / 5];
  const a = adhkarDayPct(d); if (a !== null) parts.push(a / 100);
  R_CHECKS.forEach(([k]) => parts.push(L[k] || (k === 'revision' && revisionsOn(d)) ? 1 : 0));
  (r.goals || []).forEach(g => parts.push((L.goals || {})[g.id] ? 1 : 0));
  return Math.round(parts.reduce((x, y) => x + y, 0) / parts.length * 100);
}
function rSummary(r) {
  const ds = rDates(r).filter(d => d <= today());
  const pages = ds.reduce((a, d) => a + Stats.pagesOn(d), 0);
  const k = Number(r.khatma) || 0;
  return {
    ds, pages, khatmas: pages / 604, khatmaPct: k ? clamp(pct(pages, 604 * k), 0, 100) : null,
    prayers: ds.reduce((a, d) => a + Stats.prayersOn(d), 0),
    fast: ds.filter(d => rDay(r, d).fast).length,
    adhkar: ds.filter(d => { const x = adhkarDayPct(d); return x !== null && x >= 100; }).length,
    revs: ds.reduce((a, d) => a + revisionsOn(d), 0),
    score: ds.length ? Math.round(ds.reduce((a, d) => a + rDayScore(r, d), 0) / ds.length) : 0,
    goals: (r.goals || []).map(g => ({ g, n: ds.filter(d => (rDay(r, d).goals || {})[g.id]).length }))
  };
}
function ramadanForm(r = {}) {
  const isNew = !r.id, g = isNew ? guessRamadanCached() : null;
  formModal({
    title: isNew ? 'Mon Ramadan 🌙' : 'Modifier mon Ramadan', wide: true,
    intro: isNew && g ? '<p class="small muted mb">📅 Dates proposées d’après le calendrier Umm al-Qura : ajuste-les selon l’annonce que suit ta mosquée.</p>' : '',
    values: { title: g ? `Ramadan ${g.year}` : 'Mon Ramadan', start: g ? g.start : today(), days: g ? g.days : 30, khatma: 1, color: '#D9B48F', ...r, goalsText: (r.goals || []).map(x => x.title).join('\n') },
    fields: [
      { key: 'title', label: 'Nom', required: true },
      { row: [{ key: 'start', label: 'Premier jour', type: 'date', required: true }, { key: 'days', label: 'Durée', type: 'select', options: [['29', '29 jours'], ['30', '30 jours']] }, { key: 'khatma', label: 'Lectures complètes du Coran visées', type: 'number', min: 0, max: 10 }] },
      { key: 'goalsText', label: 'Mes objectifs personnels du Ramadan', type: 'textarea', rows: 4, placeholder: 'Un objectif par ligne…' },
      { key: 'intention', label: 'Mon intention pour ce mois', type: 'textarea', rows: 2 },
      { key: 'color', label: 'Couleur', type: 'color' }
    ],
    onSave: v => {
      v.days = Number(v.days) || 30; v.khatma = Number(v.khatma) || 0;
      const old = r.goals || [];
      v.goals = String(v.goalsText || '').split('\n').map(s => s.trim()).filter(Boolean)
        .map((t, i) => old.find(o => o.title === t) || { id: uid(), title: t, color: COLORS[i % COLORS.length].v });
      delete v.goalsText;
      if (isNew) { const it = DB.add('ramadans', { ...v, log: {}, bilan: {} }); RMD.id = it.id; toast('Ramadan Moubarak 🌙'); }
      else { DB.update('ramadans', r.id, v); toast('Modifié ✨'); }
      refresh();
    },
    onDelete: isNew ? null : () => { DB.remove('ramadans', r.id); RMD.id = null; toast('Ramadan supprimé'); refresh(); }
  });
}
function ramadanDayModal(id, d) {
  const r = DB.get('ramadans', id); if (!r) return;
  const L = rDay(r, d), col = r.color || '#D9B48F', idx = diffDays(r.start, d) + 1;
  const dp = rDailyPages(r), pg = Stats.pagesOn(d), pr = Stats.prayersOn(d), ad = adhkarDayPct(d), rv = revisionsOn(d), sc = rDayScore(r, d);
  const m = openModal({
    title: `Jour ${idx} · ${capitalize(fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long' }))}`, wide: true,
    body: `${d > today() ? '<p class="small muted mb">Ce jour n’est pas encore arrivé : tu peux déjà préparer tes intentions 🌙</p>' : ''}
      <div class="row wrap mb" style="gap:18px">${ringHTML(sc, sc + '%', 'du jour', col, 96)}
        <div class="grow stack" style="gap:8px;min-width:200px">
          <div><div class="progress-label"><span>📖 Coran</span><span>${pg}/${dp} p.</span></div>${bar(pct(pg, dp), '#B48C70')}</div>
          <div><div class="progress-label"><span>🌙 Prières</span><span>${pr}/5</span></div>${bar(pct(pr, 5), '#A58BC9')}</div>
          ${ad !== null ? `<div><div class="progress-label"><span>📿 Adhkar</span><span>${ad}%</span></div>${bar(ad, '#AFC8B3')}</div>` : ''}
        </div></div>
      <div class="row wrap mb"><button class="btn btn-sm btn-soft" style="--c:#B48C70" data-act="addReadingOn" data-d="${d}">${ic('book')} Noter une lecture</button>
        <button class="btn btn-sm btn-soft" style="--c:#A58BC9" data-act="rGoPrayers" data-d="${d}">${ic('moon')} Mes prières</button>
        <button class="btn btn-sm btn-soft" style="--c:#AFC8B3" data-go="adhkar">${ic('beads')} Mes adhkar</button></div>
      <p class="label mb">Ma journée</p>
      <div class="list mb">${R_CHECKS.map(([k, l, c]) => {
        const auto = k === 'revision' && rv;
        return `<div class="list-item" style="--c:${c}"><button type="button" class="tick ${L[k] || auto ? 'on' : ''}" style="--c:${c}" data-rk="${k}">${ic('check')}</button><div class="li-main"><div class="li-title">${l}</div>${auto ? `<div class="li-sub">${rv} révision(s) notée(s) ce jour ✨</div>` : ''}</div></div>`;
      }).join('')}
      ${(r.goals || []).map(g => `<div class="list-item" style="--c:${g.color}"><button type="button" class="tick ${(L.goals || {})[g.id] ? 'on' : ''}" style="--c:${g.color}" data-rg="${g.id}">${ic('check')}</button><div class="li-main"><div class="li-title">${esc(g.title)}</div><div class="li-sub">Objectif du Ramadan</div></div></div>`).join('')}</div>
      <div class="field"><label>Mon état d’esprit</label><div class="chips" id="rMood">${MOODS.map(([mid, e, l]) => `<button type="button" class="chip ${L.mood === mid ? 'active' : ''}" data-act="pickMood" data-mood="${mid}">${e} ${l}</button>`).join('')}</div></div>
      <div class="field"><label>Mon bilan du jour</label><textarea class="input" id="rNote" rows="4" placeholder="Ce que j’ai vécu, ressenti, appris aujourd’hui…">${esc(L.note || '')}</textarea></div>`,
    foot: `<button type="button" class="btn btn-ghost" data-close>Fermer</button><button type="button" class="btn btn-primary" data-rsave>${ic('check')} Enregistrer</button>`
  });
  $$('[data-rk],[data-rg]', m.el).forEach(b => { b.onclick = () => b.classList.toggle('on'); });
  m.el.querySelector('[data-rsave]').onclick = () => {
    const N = { ...L, goals: {} };
    $$('[data-rk]', m.el).forEach(b => { N[b.dataset.rk] = b.classList.contains('on'); });
    $$('[data-rg]', m.el).forEach(b => { if (b.classList.contains('on')) N.goals[b.dataset.rg] = true; });
    const mb = $('#rMood .chip.active', m.el); N.mood = mb ? mb.dataset.mood : '';
    N.note = $('#rNote', m.el).value;
    r.log = r.log || {}; r.log[d] = N; r.updated = new Date().toISOString(); save();
    toast('Journée enregistrée 🌙'); m.close(); refresh();
  };
}
Acts.addRamadan = () => ramadanForm();
Acts.editRamadan = el => ramadanForm(DB.get('ramadans', el.dataset.id));
Acts.pickRamadan = el => { RMD.id = el.dataset.id; refresh(); };
Acts.openRDay = el => ramadanDayModal(el.dataset.id, el.dataset.d);
Acts.rGoPrayers = el => { closeParentModal(el); PUI.date = el.dataset.d > today() ? today() : el.dataset.d; PUI.tab = 'day'; go('prayers'); };
Acts.ramadanBilan = el => {
  const r = DB.get('ramadans', el.dataset.id); if (!r) return;
  formModal({
    title: 'Mon bilan du Ramadan 🌙', wide: true, values: r.bilan || {},
    fields: BILAN_FIELDS.map(([k, l]) => ({ key: k, label: l, type: 'textarea', rows: 3 })),
    onSave: v => { DB.update('ramadans', r.id, { bilan: v }); toast('Bilan enregistré 🤍'); refresh(); }
  });
};

Pages.ramadan = {
  title: () => 'Ramadan Planner',
  render() {
    const all = DB.all('ramadans').sort((a, b) => b.start.localeCompare(a.start)), t = today();
    const head = `<div class="page-head"><div><h2 class="page-title">Ramadan Planner</h2><p class="page-sub">Mon mois béni, jour après jour 🌙</p></div><button class="btn btn-primary" data-act="addRamadan">${ic('plus')} Nouveau Ramadan</button></div>`;
    if (!all.length) {
      const g = guessRamadanCached();
      return head + `<div class="card tinted" style="--c:#D9B48F">${emptyHTML('lantern', 'Prépare ton Ramadan', g ? `D’après le calendrier Umm al-Qura, le ${g.start <= t ? 'Ramadan a commencé' : 'prochain Ramadan commencerait'} vers le ${fmtDate(g.start)} (à confirmer selon l’annonce que tu suis).` : 'Crée ton planner avec les dates de ton Ramadan.', `<button class="btn btn-primary" data-act="addRamadan">${ic('lantern')} Créer mon Ramadan</button>`)}</div>`;
    }
    if (!RMD.id || !DB.get('ramadans', RMD.id)) RMD.id = (rActive() || all[0]).id;
    const r = DB.get('ramadans', RMD.id), col = r.color || '#D9B48F', s = rSummary(r);
    const dates = rDates(r), last = dates[dates.length - 1], dp = rDailyPages(r);
    const status = t < r.start ? `Commence dans ${diffDays(t, r.start)} jour(s)` : t > last ? 'Terminé · machaa Allah 🤍' : `Jour ${diffDays(r.start, t) + 1} sur ${dates.length}`;
    const fin = BILAN_FIELDS.filter(([k]) => (r.bilan || {})[k]);
    const notes = dates.filter(d => rDay(r, d).note).reverse();
    return head + `
      ${all.length > 1 ? `<div class="chips mb">${all.map(x => `<button class="chip ${x.id === r.id ? 'active' : ''}" style="--c:${x.color || '#D9B48F'}" data-act="pickRamadan" data-id="${x.id}">${esc(x.title)}</button>`).join('')}</div>` : ''}
      <div class="card tinted mb" style="--c:${col}"><div class="row wrap" style="gap:22px">
        ${ringHTML(s.score, s.score + '%', 'en moyenne', col, 120)}
        <div class="grow" style="min-width:200px"><h3 style="font-size:1.7rem">${esc(r.title)}</h3>
          <p class="small muted">${fmtDate(r.start)} → ${fmtDate(last)} · ${status}</p>
          ${r.intention ? `<p class="small mt-s" style="font-style:italic">« ${esc(r.intention)} »</p>` : ''}
          ${s.khatmaPct !== null ? `<div class="mt"><div class="progress-label"><span>Objectif : ${r.khatma} lecture(s) complète(s) · ${dp} p./jour</span><span>${s.khatmaPct}%</span></div>${bar(s.khatmaPct, '#B48C70', 'thick')}</div>` : `<p class="small mt">Objectif de lecture : ${dp} page(s) par jour</p>`}
          <div class="row wrap mt">${rActive() && rActive().id === r.id ? `<button class="btn btn-sm btn-primary" data-act="openRDay" data-id="${r.id}" data-d="${t}">${ic('pen')} Mon bilan du jour</button>` : ''}<button class="btn btn-sm" data-act="editRamadan" data-id="${r.id}">${ic('pen')} Modifier</button></div>
        </div></div></div>
      <div class="grid grid-auto-s mb">
        ${statHTML('book', s.pages, 'pages lues', '#B48C70')}
        ${statHTML('moon', s.prayers, 'prières suivies', '#A58BC9')}
        ${statHTML('lantern', s.fast, 'jours de jeûne notés', '#F2C1A7')}
        ${statHTML('beads', s.adhkar, 'jours d’adhkar complets', '#AFC8B3')}
        ${statHTML('sparkle', s.revs, 'révisions', '#C3B1E1')}
      </div>
      <div class="card mb"><div class="card-head"><div class="card-ico" style="--c:${col}">${ic('calendar')}</div><div class="card-title">Mon calendrier du Ramadan</div></div>
        <div class="cal-grid" style="grid-template-columns:repeat(auto-fill,minmax(64px,1fr))">${dates.map((d, i) => {
          const fut = d > t, sc = fut ? 0 : rDayScore(r, d), lvl = sc >= 90 ? 4 : sc >= 60 ? 3 : sc >= 30 ? 2 : sc > 0 ? 1 : 0;
          return `<div class="cal-day ${d === t ? 'today' : ''} ${lvl ? 'lvl' + lvl : ''}" style="--c:${col};aspect-ratio:auto;min-height:72px;${fut ? 'opacity:.5' : ''}" data-act="openRDay" data-id="${r.id}" data-d="${d}"><span class="tiny">J${i + 1}</span><span>${toDate(d).getDate()}/${toDate(d).getMonth() + 1}</span>${fut ? '' : `<span class="tiny">${sc}%</span>`}</div>`;
        }).join('')}</div>
        <p class="tiny muted mt">Touche un jour pour cocher ta journée et écrire ton bilan quotidien 🌙</p></div>
      <div class="grid grid-2">
        <div class="card accent-top" style="--c:#F2C1A7"><div class="card-head"><div class="card-ico">${ic('flag')}</div><div class="card-title">Mes objectifs du Ramadan</div></div>
          ${s.goals.length ? `<div class="stack">${s.goals.map(({ g, n }) => `<div><div class="progress-label"><span>${esc(g.title)}</span><span>${n}/${s.ds.length} j</span></div>${bar(pct(n, s.ds.length), g.color)}</div>`).join('')}</div>` : '<p class="small muted">Ajoute tes objectifs personnels avec « Modifier ».</p>'}</div>
        <div class="card accent-top" style="--c:#E8B4BC"><div class="card-head"><div class="card-ico">${ic('pen')}</div><div class="card-title">Mes bilans quotidiens</div></div>
          ${notes.length ? `<div class="list">${notes.slice(0, 6).map(d => `<div class="list-item clickable" style="--c:#E8B4BC" data-act="openRDay" data-id="${r.id}" data-d="${d}"><div class="li-main"><div class="li-title">Jour ${diffDays(r.start, d) + 1} ${mood(rDay(r, d).mood) ? mood(rDay(r, d).mood)[1] : ''}</div><div class="li-sub ellipsis">${esc(rDay(r, d).note)}</div></div></div>`).join('')}</div>` : '<p class="small muted">Tes bilans du jour apparaîtront ici.</p>'}</div>
      </div>
      <div class="card accent-top mt" style="--c:${col}"><div class="card-head"><div class="card-ico">${ic('clipboard')}</div><div class="card-title">Mon bilan du Ramadan</div><button class="btn btn-sm btn-soft" style="--c:${col}" data-act="ramadanBilan" data-id="${r.id}">${ic('pen')} ${fin.length ? 'Modifier' : 'Écrire'}</button></div>
        <p class="small mb">Tu as lu l’équivalent de <b>${s.khatmas.toFixed(1).replace('.', ',')}</b> Coran(s) complet(s) et suivi <b>${s.prayers}</b> prières. Ta régularité moyenne est de <b>${s.score}%</b>.</p>
        ${fin.length ? fin.map(([k, l, e]) => `<div class="card tinted mt-s" style="--c:${col};padding:14px"><p class="label">${e} ${l}</p><p style="white-space:pre-wrap">${esc(r.bilan[k])}</p></div>`).join('') : '<p class="small muted">À la fin du mois, prends un moment pour écrire ton bilan 🤍</p>'}</div>
      ${all.length > 1 ? `<h3 class="section-title">${ic('chart')} Mes Ramadans d’année en année</h3><div class="list">${all.map(x => { const y = rSummary(x); return `<div class="list-item clickable" style="--c:${x.color || '#D9B48F'}" data-act="pickRamadan" data-id="${x.id}"><div class="li-main"><div class="li-title">${esc(x.title)}</div><div class="li-sub">${y.pages} pages · ${y.prayers} prières · ${y.fast} jours de jeûne · régularité ${y.score}%</div></div>${ic('chevR')}</div>`; }).join('')}</div>` : ''}`;
  }
};
Widgets.ramadan = {
  title: 'Ramadan', icon: 'lantern', color: '#D9B48F', route: 'ramadan',
  render() {
    const r = rActive(), t = today();
    if (r) {
      const sc = rDayScore(r, t), dp = rDailyPages(r), pg = Stats.pagesOn(t);
      return `<div class="row wrap" style="gap:16px">${ringHTML(sc, sc + '%', 'Jour ' + (diffDays(r.start, t) + 1), r.color || '#D9B48F', 96)}<div class="grow stack" style="gap:8px;min-width:160px"><div><div class="progress-label"><span>Coran</span><span>${pg}/${dp} p.</span></div>${bar(pct(pg, dp), '#B48C70')}</div><div><button class="btn btn-sm btn-soft" style="--c:#D9B48F" data-act="openRDay" data-id="${r.id}" data-d="${t}">${ic('pen')} Mon bilan du jour</button></div></div></div>`;
    }
    const g = guessRamadanCached();
    return g ? `<p class="small">🌙 ${g.start <= t ? 'Ramadan a commencé (estimation) le' : 'Prochain Ramadan estimé :'} <b>${fmtDate(g.start)}</b>${g.start > t ? ` · dans ${diffDays(t, g.start)} jours` : ''}</p><p class="tiny muted mt-s">Estimation Umm al-Qura, à confirmer.</p><button class="btn btn-sm btn-soft mt" style="--c:#D9B48F" data-go="ramadan">${ic('lantern')} Préparer mon planner</button>`
      : emptyHTML('lantern', 'Ramadan Planner', 'Prépare ton prochain Ramadan.', `<button class="btn btn-sm btn-soft" data-go="ramadan">Ouvrir</button>`);
  }
};

/* ---------- 3. Bilans mensuels ---------- */
function snapshotNow() {
  const parts = DB.all('hifdhParts');
  return {
    memVerses: memVersesTotal(),
    hifdhLearning: DB.all('hifdh').filter(h => h.status === 'learning').length,
    hifdhMemorized: DB.all('hifdh').filter(h => h.status === 'memorized').length,
    partsMastered: parts.filter(p => p.level === 'mastered').length,
    partsReview: parts.filter(p => p.level === 'review').length,
    lessonsMastered: DB.all('lessons').filter(l => l.status === 'mastered').length
  };
}
function updateSnapshot() {
  S.snapshots = S.snapshots || {};
  const mk = monthKey(), s = snapshotNow(), old = S.snapshots[mk];
  if (old && JSON.stringify(old) === JSON.stringify(s)) return false;
  S.snapshots[mk] = s; return true;
}
Hooks.on('start', updateSnapshot);
Hooks.on('saved', () => { if (updateSnapshot()) { try { localStorage.setItem(DB_KEY, JSON.stringify(S)); } catch (e) {} } });

function surahMilestones() {
  const out = {}, cov = {};
  [...DB.all('quranReadings')].sort(byDateAsc).forEach(r => {
    const n = Number(r.surah), s = surah(n); if (!s) return;
    const o = out[n] || (out[n] = { first: r.date, done: '' });
    const set = cov[n] || (cov[n] = new Set());
    const a = Number(r.ayahStart), b = Number(r.ayahEnd) || a;
    if (a) for (let i = a; i <= Math.min(b, s.ayahs); i++) set.add(i);
    if (!o.done && set.size >= s.ayahs) o.done = r.date;
  });
  Object.entries(quranDone()).forEach(([n, d]) => { const o = out[n] || (out[n] = { first: d, done: '' }); if (!o.done || d < o.done) o.done = d; });
  return out;
}
function monthStats(mk) {
  const inM = d => String(d || '').startsWith(mk), end = mk + '-31';
  const reads = DB.all('quranReadings'), ms = Object.values(surahMilestones());
  const set = new Set();
  reads.filter(r => (r.date || '') <= end).forEach(r => { const p = Number(r.page); if (!p) return; for (let i = 0; i < Stats.pages(r); i++) { const x = p + i; if (x >= 1 && x <= 604) set.add(x); } });
  const snaps = S.snapshots || {}, sn = snaps[mk], ps = snaps[prevMonth(mk)];
  const lessons = DB.all('lessons');
  const tParts = DB.all('tafsirParts').filter(p => inM(p.date));
  const aLog = adhkarLog();
  let adhkar = 0, adhkarDays = 0;
  Object.keys(aLog).filter(inM).forEach(d => {
    const n = Object.keys(aLog[d]).filter(id => { const x = DB.get('adhkar', id); return x && aLog[d][id] >= dhikrReps(x); }).length;
    adhkar += n; if (n) adhkarDays++;
  });
  let prayerFull = 0; Object.keys(S.prayers || {}).filter(inM).forEach(d => { if (Stats.prayersOn(d) === 5) prayerFull++; });
  return {
    pages: Stats.pagesInMonth(mk), readDays: new Set(reads.filter(r => inM(r.date)).map(r => r.date)).size,
    surStarted: ms.filter(x => inM(x.first)).length, surDone: ms.filter(x => inM(x.done)).length,
    quranPct: Math.round(set.size / 604 * 1000) / 10,
    memTotal: sn ? sn.memVerses : null, memNew: sn && ps ? sn.memVerses - ps.memVerses : null,
    hifdhLearning: sn ? sn.hifdhLearning : null, partsMastered: sn ? sn.partsMastered : null,
    partsReview: sn ? sn.partsReview + sn.hifdhMemorized : null,
    lessonsFollowed: lessons.filter(l => Stats.lessonDone(l) && inM(l.date)).length,
    chaptersDone: DB.all('chapters').filter(ch => { const ls = lessons.filter(l => l.chapterId === ch.id); return ls.length && ls.every(Stats.lessonDone) && inM(ls.map(l => l.date || '').sort().pop()); }).length,
    lessonsMastered: sn ? sn.lessonsMastered : null,
    revisions: DB.all('reviews').reduce((a, r) => a + (r.history || []).filter(h => inM(h.date)).length, 0),
    tSurahs: new Set(tParts.map(p => p.tafsirId)).size,
    tVerses: tParts.reduce((a, p) => a + Math.max(0, (Number(p.ayahEnd) || Number(p.ayahStart) || 0) - (Number(p.ayahStart) || 0) + 1), 0),
    tNotes: tParts.length,
    names: NAMES.filter(x => inM(nameData(x.n).memDate)).length,
    douas: DB.all('douas').filter(x => x.learn === 'memorized' && inM(x.memDate)).length,
    books: DB.all('books').filter(b => b.status === 'done' && inM(b.end)).length,
    adhkar, adhkarDays, prayers: Stats.prayersIn(mk), prayerFull, minutes: Stats.minutesIn(mk),
    journal: DB.all('journal').filter(j => inM(j.date)).length,
    learned: DB.all('learned').filter(x => inM(x.date)).length,
    goalsDone: DB.all('goals').reduce((a, g) => a + Object.keys(g.log || {}).filter(k => g.log[k] && inM(k)).length, 0)
  };
}
const BLUI = { month: null };
const bilanRec = mk => DB.all('bilans').find(b => b.month === mk);
function bilanStats(mk) { const rec = bilanRec(mk); return rec && rec.stats && mk < monthKey() ? rec.stats : monthStats(mk); }
function deltaHTML(cur, prev, f = x => x) {
  if (typeof cur !== 'number' || typeof prev !== 'number') return '';
  const d = Math.round((cur - prev) * 10) / 10;
  if (!d) return '<span class="tiny muted">=</span>';
  return `<span class="tiny bold" style="color:${d > 0 ? '#8DAF93' : '#C98D98'}">${d > 0 ? '▲ +' : '▼ −'}${f(Math.abs(d))}</span>`;
}
const bl = (label, cur, prev, f = x => x) => `<div class="row between small" style="padding:7px 0;border-bottom:1px dashed var(--line)"><span>${label}</span><span class="row" style="gap:8px"><b>${cur == null ? '—' : f(cur)}</b>${deltaHTML(cur, prev, f)}</span></div>`;
const bcard = (icon, title, color, inner) => `<div class="card accent-top" style="--c:${color}"><div class="card-head"><div class="card-ico">${ic(icon)}</div><div class="card-title">${title}</div></div>${inner}</div>`;

Acts.bilanMonth = el => { const mk = el.dataset.dir === '1' ? nextMonth(BLUI.month) : prevMonth(BLUI.month); if (mk <= monthKey()) { BLUI.month = mk; refresh(); } };
Acts.bilanGoto = el => { BLUI.month = el.dataset.m; refresh(); window.scrollTo(0, 0); };
Acts.bilanPrint = () => { try { window.print(); } catch (e) { toast('Impression indisponible ici'); } };
Acts.bilanRecalc = () => { const rec = bilanRec(BLUI.month); if (rec) { DB.update('bilans', rec.id, { stats: monthStats(BLUI.month) }); toast('Chiffres recalculés ✨'); refresh(); } };
Acts.bilanWrite = () => {
  const mk = BLUI.month, rec = bilanRec(mk) || {};
  formModal({
    title: `Mon bilan · ${monthLabel(mk)}`, wide: true, values: rec,
    fields: BILAN_FIELDS.map(([k, l]) => ({ key: k, label: l, type: 'textarea', rows: 3 })),
    onSave: v => {
      const data = { ...v, ...(mk < monthKey() && !rec.stats ? { stats: monthStats(mk) } : {}) };
      if (rec.id) DB.update('bilans', rec.id, data); else DB.add('bilans', { month: mk, ...data });
      toast('Bilan enregistré 🤍'); refresh();
    }
  });
};
Acts.bilanToGoals = async () => {
  const mk = BLUI.month, rec = bilanRec(mk);
  const lines = String((rec && rec.nextGoals) || '').split('\n').map(s => s.replace(/^[-•*\d.)\s]+/, '').trim()).filter(Boolean);
  if (!lines.length) { toast('Écris d’abord tes objectifs du mois suivant'); return; }
  if (!(await confirmBox(`Créer ${lines.length} objectif(s) mensuel(s) dans « Mes objectifs » ?`, { ok: 'Créer', danger: false }))) return;
  const start = nextMonth(mk) + '-01';
  lines.forEach((t, i) => DB.add('goals', { title: t, desc: `Depuis mon bilan de ${monthLabel(mk).toLowerCase()}`, category: 'Personnel', freq: 'monthly', status: 'active', priority: 'mid', start: start > today() ? start : today(), color: COLORS[i % COLORS.length].v, log: {} }));
  toast('Objectifs créés 🌷'); refresh();
};

Pages.bilans = {
  title: () => 'Mes bilans mensuels',
  render() {
    const cur = monthKey();
    if (!BLUI.month || BLUI.month > cur) BLUI.month = cur;
    const mk = BLUI.month, s = bilanStats(mk), p = bilanStats(prevMonth(mk)), rec = bilanRec(mk) || {};
    const y = Number(mk.slice(0, 4)), mo = Number(mk.slice(5, 7));
    const dim = mk === cur ? toDate(today()).getDate() : new Date(y, mo, 0).getDate();
    const reg = pct(s.readDays, dim);
    const m12 = Array.from({ length: 12 }, (_, i) => { const x = toDate(mk + '-01'); x.setMonth(x.getMonth() - 11 + i); return isoOf(x).slice(0, 7); });
    const lbl = m => capitalize(toDate(m + '-01').toLocaleDateString('fr-FR', { month: 'short' })).replace('.', '');
    const ly = (y - 1) + mk.slice(4), lyS = monthStats(ly), lyAny = lyS.pages || lyS.prayers || lyS.lessonsFollowed || lyS.journal;
    const personal = BILAN_FIELDS.filter(([k]) => rec[k]);
    const past = DB.all('bilans').filter(b => BILAN_FIELDS.some(([k]) => b[k])).sort((a, b) => b.month.localeCompare(a.month));
    const fm = x => fmtMinutes(x), fp = x => x + '%';
    return `<div class="page-head"><div><h2 class="page-title">Mes bilans</h2><p class="page-sub">Visualiser mon évolution, mois après mois 📋</p></div>
      <div class="row wrap no-print"><button class="btn" data-act="bilanPrint">${ic('download')} Imprimer / PDF</button><button class="btn btn-primary" data-act="bilanWrite">${ic('pen')} Mon bilan personnel</button></div></div>
      <div class="cal-head no-print"><button class="icon-btn" data-act="bilanMonth" data-dir="-1">${ic('chevL')}</button><h3>${monthLabel(mk)}</h3><button class="icon-btn" data-act="bilanMonth" data-dir="1" ${mk >= cur ? 'style="opacity:.3"' : ''}>${ic('chevR')}</button></div>
      <div class="hero"><div class="hero-deco">${ic('moonStars')}</div><div class="row wrap" style="gap:20px;position:relative">
        ${ringHTML(reg, reg + '%', 'jours de lecture', '', 118)}
        <div class="grow" style="min-width:200px"><div class="hero-date">${mk === cur ? 'Mois en cours' : 'Bilan du mois'}</div><h2>${monthLabel(mk)}</h2>
          <p>${s.pages} pages du Coran · ${s.prayers} prières suivies · ${s.lessonsFollowed} leçon(s) · ${s.revisions} révision(s) · ${fmtMinutes(s.minutes)} d’apprentissage 🤍</p>
          ${rec.stats && mk < cur ? `<button class="btn btn-sm btn-ghost mt-s no-print" data-act="bilanRecalc">${ic('refresh')} Recalculer les chiffres</button>` : ''}</div></div></div>
      <p class="tiny muted mb">▲▼ : comparaison avec ${monthLabel(prevMonth(mk)).toLowerCase()}</p>
      <div class="grid grid-2">
        ${bcard('book', 'Coran', '#B48C70', bl('Pages lues', s.pages, p.pages) + bl('Jours de lecture', s.readDays, p.readDays) + bl('Sourates commencées', s.surStarted, p.surStarted) + bl('Sourates terminées', s.surDone, p.surDone) + bl('Progression globale (fin de mois)', s.quranPct, p.quranPct, fp))}
        ${bcard('heart', 'Mémorisation', '#C98D98', bl('Versets appris ce mois', s.memNew, p.memNew) + bl('Versets mémorisés au total', s.memTotal, p.memTotal) + bl('Sourates en cours', s.hifdhLearning, p.hifdhLearning) + bl('Passages maîtrisés', s.partsMastered, p.partsMastered) + bl('À consolider', s.partsReview, p.partsReview) + (s.memTotal == null ? '<p class="tiny muted mt-s">Suivi enregistré à partir de ta première utilisation de ce bloc.</p>' : ''))}
        ${bcard('cap', 'Sciences religieuses', '#A7C7E7', bl('Leçons suivies', s.lessonsFollowed, p.lessonsFollowed) + bl('Chapitres terminés', s.chaptersDone, p.chaptersDone) + bl('Leçons maîtrisées (total)', s.lessonsMastered, p.lessonsMastered) + bl('Révisions effectuées', s.revisions, p.revisions))}
        ${bcard('quill', 'Tafsir', '#C98D98', bl('Sourates étudiées', s.tSurahs, p.tSurahs) + bl('Versets étudiés', s.tVerses, p.tVerses) + bl('Parties notées (enseignements)', s.tNotes, p.tNotes))}
        ${bcard('star', 'Autres apprentissages', '#A58BC9', bl('Noms d’Allah appris', s.names, p.names) + bl('Douas mémorisées', s.douas, p.douas) + bl('Livres terminés', s.books, p.books) + bl('Adhkar effectués', s.adhkar, p.adhkar) + bl('Jours d’adhkar', s.adhkarDays, p.adhkarDays))}
        ${bcard('moon', 'Pratique & organisation', '#C3B1E1', bl('Prières suivies', s.prayers, p.prayers) + bl('Jours avec les 5 prières', s.prayerFull, p.prayerFull) + bl('Temps d’apprentissage', s.minutes, p.minutes, fm) + bl('Pages de journal', s.journal, p.journal) + bl('Apprentissages notés', s.learned, p.learned) + bl('Objectifs accomplis', s.goalsDone, p.goalsDone))}
      </div>
      <div class="grid grid-2 mt">
        ${bcard('chart', 'Pages lues · 12 mois', '#B48C70', barsHTML(m12.map(m => ({ l: lbl(m), v: Stats.pagesInMonth(m) })), '#B48C70'))}
        ${bcard('moon', 'Prières · 12 mois', '#A58BC9', barsHTML(m12.map(m => ({ l: lbl(m), v: Stats.prayersIn(m) })), '#A58BC9'))}
        ${bcard('cap', 'Leçons suivies · 12 mois', '#A7C7E7', barsHTML(m12.map(m => ({ l: lbl(m), v: DB.all('lessons').filter(l => Stats.lessonDone(l) && (l.date || '').startsWith(m)).length })), '#A7C7E7'))}
        ${lyAny ? bcard('calendar', `Il y a un an · ${monthLabel(ly)}`, '#F2C1A7', bl('Pages lues', s.pages, lyS.pages) + bl('Prières suivies', s.prayers, lyS.prayers) + bl('Leçons suivies', s.lessonsFollowed, lyS.lessonsFollowed) + bl('Pages de journal', s.journal, lyS.journal) + '<p class="tiny muted mt-s">▲▼ : ce mois-ci comparé à l’an dernier 🌱</p>') : ''}
      </div>
      <div class="row between mt"><h3 class="section-title">${ic('pen')} Mon bilan personnel</h3><button class="btn btn-sm btn-soft no-print" data-act="bilanWrite">${ic('pen')} ${personal.length ? 'Modifier' : 'Écrire'}</button></div>
      ${personal.length ? `<div class="grid grid-2">${personal.map(([k, l, e]) => `<div class="card tinted" style="--c:#E8B4BC"><p class="label">${e} ${l}</p><p class="mt-s" style="white-space:pre-wrap">${esc(rec[k])}</p></div>`).join('')}</div>
        ${rec.nextGoals ? `<button class="btn btn-sm btn-soft mt no-print" style="--c:#C98D98" data-act="bilanToGoals">${ic('flag')} Transformer mes objectifs en vrais objectifs</button>` : ''}`
        : `<div class="card">${emptyHTML('clipboard', 'Pas encore de bilan personnel', 'Ce dont tu es fière, ce que tu as appris, tes difficultés, ce que tu veux améliorer et tes objectifs 🤍', `<button class="btn btn-primary" data-act="bilanWrite">${ic('pen')} Écrire mon bilan</button>`)}</div>`}
      ${past.length ? `<h3 class="section-title no-print">${ic('books')} Mes anciens bilans</h3><div class="list no-print">${past.map(b => `<div class="list-item clickable" style="--c:#A58BC9" data-act="bilanGoto" data-m="${b.month}"><div class="li-main"><div class="li-title">${monthLabel(b.month)}</div><div class="li-sub ellipsis">${esc(b.proud || b.learned || b.improve || '')}</div></div>${ic('chevR')}</div>`).join('')}</div>` : ''}`;
  }
};
Hooks.on('start', () => {
  const pm = prevMonth(monthKey());
  if (S.meta.bilanToast === pm) return;
  const st = monthStats(pm);
  if (!(st.pages || st.prayers || st.lessonsFollowed || st.journal || st.learned || st.revisions)) return;
  S.meta.bilanToast = pm; save();
  setTimeout(() => toast(`📋 Ton bilan de ${monthLabel(pm).toLowerCase()} est prêt`), 3200);
});

/* ---------- 4. Thème : palettes & polices ---------- */
const PALETTES = [
  { n: 'Rose poudré', primary: '#C98D98', accent: '#A58BC9', bg: '#FBF6F1', surface: '#FFFFFF', text: '#5B434A', rose: '#EBC3C6', lavande: '#D7C8EA', bleu: '#BFD7EA' },
  { n: 'Lavande', primary: '#A58BC9', accent: '#C98D98', bg: '#F8F5FC', surface: '#FFFFFF', text: '#4F4560', rose: '#E8D5EE', lavande: '#D7C8EA', bleu: '#C9D8F0' },
  { n: 'Bleu pastel', primary: '#7FA7CF', accent: '#A58BC9', bg: '#F4F8FB', surface: '#FFFFFF', text: '#3F4E5E', rose: '#D6E4F2', lavande: '#DCD3F0', bleu: '#BFD7EA' },
  { n: 'Beige & café', primary: '#B48C70', accent: '#C98D98', bg: '#FAF5EE', surface: '#FFFDF9', text: '#5A4637', rose: '#EEDFCF', lavande: '#E7D6C6', bleu: '#E9E1D3' },
  { n: 'Vieux rose', primary: '#B5707F', accent: '#B48C70', bg: '#FBF3F2', surface: '#FFFFFF', text: '#5B3F46', rose: '#E8B4BC', lavande: '#E6CFD8', bleu: '#F0DCD5' },
  { n: 'Crème & sauge', primary: '#8DAF93', accent: '#C98D98', bg: '#FAF7F0', surface: '#FFFFFF', text: '#4A5249', rose: '#EADBC4', lavande: '#DCE8DA', bleu: '#E2ECE4' }
];
const _applyTheme6 = applyTheme;
applyTheme = function () {
  _applyTheme6();
  const p = S.settings.palette, r = document.documentElement.style;
  ['rose', 'lavande', 'bleu'].forEach(k => { if (p[k]) r.setProperty('--' + k, p[k]); else r.removeProperty('--' + k); });
  r.setProperty('--line', `color-mix(in srgb, ${p.text} 11%, ${p.surface})`);
  r.setProperty('--muted', `color-mix(in srgb, ${p.text} 58%, ${p.surface})`);
  r.setProperty('--font-title', S.settings.fontTitle === 'round' ? "'Nunito',system-ui,sans-serif" : "'Cormorant Garamond',Georgia,serif");
  const meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.setAttribute('content', p.bg);
};

/* Titres personnalisés des rubriques (menu, barre du haut, titre de page) */
const _render6 = render;
render = function () {
  _render6();
  const cus = S.settings.nav[current.id];
  if (cus && cus.label && !current.param) {
    $('#pageTitle').textContent = cus.label;
    const h = $('#view .page-head .page-title'); if (h) h.textContent = cus.label;
  }
};

/* ---------- 5. Personnalisation ---------- */
const STYLE_DEF = { cards: 'soft', bars: 'smooth', density: 'comfy', fontTitle: 'elegant' };
const styleOf = k => S.settings[k] || STYLE_DEF[k];
function setNav(id, patch) {
  const c = { ...(S.settings.nav[id] || {}) };
  for (const k in patch) { if (patch[k] === undefined || patch[k] === '') delete c[k]; else c[k] = patch[k]; }
  S.settings.nav[id] = c; save();
}
function navOrgHTML() {
  const gs = navGroups();
  return gs.map((g, gi) => `<div class="card mb" style="padding:14px">
    <div class="row mb"><b class="grow">${esc(g.title)}</b>
      <button class="btn btn-icon btn-ghost" data-act="navGroupMove" data-g="${g.id}" data-dir="-1" ${gi === 0 ? 'disabled' : ''}>${ic('up')}</button>
      <button class="btn btn-icon btn-ghost" data-act="navGroupMove" data-g="${g.id}" data-dir="1" ${gi === gs.length - 1 ? 'disabled' : ''}>${ic('down')}</button>
      <button class="btn btn-icon btn-ghost" data-act="navGroupRename" data-g="${g.id}">${ic('pen')}</button></div>
    <div class="list">${g.items.map((it, ii) => `<div class="list-item wrap" style="--c:${it.color}">
      <span class="nav-ico" style="--c:${it.color}">${ic(it.icon)}</span>
      <div class="li-main"><div class="li-title" ${it.hidden ? 'style="opacity:.45"' : ''}>${esc(it.label)}</div>${it.hidden ? '<div class="li-sub">Masquée</div>' : ''}</div>
      <div class="li-actions" style="align-items:center">
        <button class="btn btn-icon btn-ghost" data-act="navItemMove" data-g="${g.id}" data-id="${it.id}" data-dir="-1" ${ii === 0 ? 'disabled' : ''}>${ic('up')}</button>
        <button class="btn btn-icon btn-ghost" data-act="navItemMove" data-g="${g.id}" data-id="${it.id}" data-dir="1" ${ii === g.items.length - 1 ? 'disabled' : ''}>${ic('down')}</button>
        <button class="btn btn-icon btn-ghost" data-act="navItemRename" data-id="${it.id}">${ic('pen')}</button>
        <input type="color" class="color-input" value="${toHex(it.color)}" data-change="navItemColor" data-id="${it.id}">
        ${g.id === 'params' ? '' : `<button class="switch ${it.hidden ? '' : 'on'}" data-act="navItemToggle" data-id="${it.id}" title="Afficher / masquer"></button>`}
      </div></div>`).join('')}</div></div>`).join('')
    + `<button class="btn btn-ghost" data-act="navReset">${ic('refresh')} Revenir au menu d’origine</button>`;
}
function navOrgRefresh() { const b = $('#navOrg'); if (b) b.innerHTML = navOrgHTML(); renderNav(); }
Acts.organizeNav = () => openModal({ title: 'Organiser mon menu', wide: true, body: `<p class="small muted mb">Change l’ordre, les noms et les couleurs, et masque les rubriques dont tu n’as pas besoin.</p><div id="navOrg">${navOrgHTML()}</div>`, onClose: refresh });
Acts.navGroupMove = el => {
  const order = navGroups().map(g => g.id), i = order.indexOf(el.dataset.g), j = i + Number(el.dataset.dir);
  if (j < 0 || j >= order.length) return;
  [order[i], order[j]] = [order[j], order[i]];
  S.settings.groupOrder = order; save(); navOrgRefresh();
};
Acts.navItemMove = el => {
  const g = navGroups().find(x => x.id === el.dataset.g); if (!g) return;
  const ids = g.items.map(i => i.id), i = ids.indexOf(el.dataset.id), j = i + Number(el.dataset.dir);
  if (j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  S.settings.navOrder[g.id] = ids; save(); navOrgRefresh();
};
Acts.navItemColor = el => { setNav(el.dataset.id, { color: el.value }); navOrgRefresh(); };
Acts.navItemToggle = el => { const it = navItem(el.dataset.id); setNav(el.dataset.id, { hidden: !it.hidden }); navOrgRefresh(); };
Acts.navGroupRename = el => {
  const g = NAV.find(x => x.id === el.dataset.g); if (!g) return;
  formModal({ title: 'Renommer la catégorie', values: { t: S.settings.groupTitles[g.id] || g.title }, fields: [{ key: 't', label: 'Nom', required: true, hint: `Nom d’origine : ${g.title}` }],
    onSave: v => { if (v.t === g.title) delete S.settings.groupTitles[g.id]; else S.settings.groupTitles[g.id] = v.t; save(); navOrgRefresh(); } });
};
Acts.navItemRename = el => {
  const it = navItem(el.dataset.id), orig = NAV.flatMap(g => g.items).find(i => i.id === el.dataset.id); if (!orig) return;
  formModal({ title: 'Renommer la rubrique', values: { t: it.label }, fields: [{ key: 't', label: 'Nom', required: true, hint: `Nom d’origine : ${orig.label}` }],
    onSave: v => { setNav(it.id, { label: v.t === orig.label ? undefined : v.t }); navOrgRefresh(); } });
};
Acts.navReset = async () => {
  if (!(await confirmBox('Revenir au menu d’origine (ordre, noms, couleurs) ?', { ok: 'Réinitialiser', danger: false }))) return;
  Object.assign(S.settings, { nav: {}, navOrder: {}, groupOrder: null, groupTitles: {} }); save(); navOrgRefresh();
};
Acts.setStyle = el => { S.settings[el.dataset.k] = el.dataset.v; save(); applyTheme(); refresh(); };
Acts.toggleAnim = () => { S.settings.anim = S.settings.anim === 'off' ? 'on' : 'off'; save(); applyTheme(); refresh(); };
Acts.applyPalette = el => {
  const { n, ...pal } = PALETTES[Number(el.dataset.i)];
  S.settings.palette = { ...pal }; save(); applyTheme(); refresh(); toast(`Palette « ${n} » appliquée 🎨`);
};
Acts.setPal = el => { S.settings.palette[el.dataset.k] = el.value; save(); applyTheme(); };
Acts.editSpace = () => formModal({
  title: 'Mon espace 🤍',
  values: { appName: S.settings.appName || 'Safe Place', name: S.profile.name, welcome: S.profile.welcome, quranGoal: S.settings.quranGoal },
  fields: [
    { key: 'appName', label: 'Nom de l’application', required: true },
    { key: 'name', label: 'Mon prénom (ou surnom)' },
    { key: 'welcome', label: 'Mon message de bienvenue', type: 'textarea', rows: 2 },
    { key: 'quranGoal', label: 'Objectif quotidien de lecture (pages)', type: 'number', min: 1, max: 604 }
  ],
  onSave: v => { S.settings.appName = v.appName || 'Safe Place'; S.profile.name = v.name; S.profile.welcome = v.welcome; S.settings.quranGoal = Math.max(1, Number(v.quranGoal) || 1); save(); applyTheme(); toast('Enregistré ✨'); refresh(); }
});
Acts.resetLook = async () => {
  if (!(await confirmBox('Revenir à l’apparence d’origine ? Tes données ne changent pas.', { ok: 'Réinitialiser', danger: false }))) return;
  const d = defaultData().settings;
  Object.assign(S.settings, { palette: d.palette, cards: d.cards, bars: d.bars, density: d.density, anim: d.anim, fontTitle: 'elegant' });
  save(); applyTheme(); refresh(); toast('Apparence d’origine 🌸');
};
Pages.settings = {
  title: () => 'Personnalisation',
  render() {
    const st = S.settings, p = st.palette;
    const chip = (k, v, l) => `<button class="chip ${styleOf(k) === v ? 'active' : ''}" data-act="setStyle" data-k="${k}" data-v="${v}">${l}</button>`;
    return `<div class="page-head"><div><h2 class="page-title">Personnalisation</h2><p class="page-sub">Mon planner, à mon image 🎀</p></div></div>
      <div class="grid grid-2">
        <div class="card accent-top" style="--c:#C98D98"><div class="card-head"><div class="card-ico">${ic('user')}</div><div class="card-title">Mon espace</div></div>
          <p class="small"><b>${esc(st.appName || 'Safe Place')}</b>${S.profile.name ? ` · ${esc(S.profile.name)}` : ''}</p>
          <p class="small muted mt-s">${esc(S.profile.welcome || 'Message de bienvenue par défaut')}</p>
          <p class="small muted mt-s">Lecture : ${st.quranGoal} page(s) par jour · Révisions : J+${Reviews.intervals().join(', J+')}</p>
          <div class="row wrap mt"><button class="btn btn-sm btn-primary" data-act="editSpace">${ic('pen')} Modifier</button><button class="btn btn-sm" data-act="editIntervals">${ic('clock')} Intervalles</button></div></div>
        <div class="card accent-top" style="--c:#A58BC9"><div class="card-head"><div class="card-ico">${ic('grid')}</div><div class="card-title">Organisation</div></div>
          <div class="stack">
            <button class="btn btn-soft" style="--c:#A58BC9" data-act="organizeNav">${ic('menu')} Mon menu : ordre, noms, couleurs, rubriques</button>
            <button class="btn btn-soft" style="--c:#C98D98" data-act="organizeDash">${ic('home')} Mon dashboard : ordre et cartes</button>
            <button class="btn btn-soft" style="--c:#A7C7E7" data-act="agendaCatsOpen">${ic('calendar')} Couleurs des catégories de l’agenda</button>
          </div></div>
        <div class="card accent-top" style="--c:#E8B4BC;grid-column:1/-1"><div class="card-head"><div class="card-ico">${ic('palette')}</div><div class="card-title">Ma palette</div></div>
          <div class="grid grid-auto-s mb">${PALETTES.map((x, i) => `<button class="card clickable" style="--c:${x.primary};padding:12px;text-align:left;background:${x.bg};${p.primary === x.primary && p.bg === x.bg ? `box-shadow:0 0 0 2.5px ${x.primary}` : ''}" data-act="applyPalette" data-i="${i}"><div class="row" style="gap:4px">${[x.primary, x.accent, x.rose, x.lavande, x.bleu].map(c => `<span class="dot" style="--c:${c};width:16px;height:16px"></span>`).join('')}</div><div class="small bold mt-s" style="color:${x.text}">${x.n}</div></button>`).join('')}</div>
          <p class="label mb">Mes couleurs sur mesure</p>
          <div class="grid grid-auto-s">${[['primary', 'Principale'], ['accent', 'Secondaire'], ['bg', 'Fond'], ['surface', 'Cartes'], ['text', 'Texte']].map(([k, l]) => `<div class="row between" style="padding:8px 12px;border-radius:14px;background:color-mix(in srgb,var(--bg) 60%,var(--surface))"><span class="small bold">${l}</span><input type="color" class="color-input" value="${toHex(p[k])}" data-change="setPal" data-k="${k}"></div>`).join('')}</div></div>
        <div class="card accent-top" style="--c:#A7C7E7;grid-column:1/-1"><div class="card-head"><div class="card-ico">${ic('sparkle')}</div><div class="card-title">Mon style</div></div>
          <p class="label mb">Cartes</p><div class="chips mb">${chip('cards', 'soft', 'Douces')}${chip('cards', 'outline', 'Contour')}${chip('cards', 'glass', 'Effet verre')}${chip('cards', 'flat', 'Pastel')}</div>
          <p class="label mb">Barres de progression</p><div class="chips mb">${chip('bars', 'smooth', 'Lisses')}${chip('bars', 'striped', 'Rayées')}${chip('bars', 'glow', 'Lumineuses')}${chip('bars', 'square', 'Carrées')}</div>
          <p class="label mb">Titres</p><div class="chips mb">${chip('fontTitle', 'elegant', 'Élégants')}${chip('fontTitle', 'round', 'Arrondis')}</div>
          <p class="label mb">Densité</p><div class="chips mb">${chip('density', 'comfy', 'Aérée')}${chip('density', 'compact', 'Compacte')}</div>
          <div class="row mb"><button class="switch ${st.anim === 'off' ? '' : 'on'}" data-act="toggleAnim"></button><span class="small">Animations douces</span></div>
          <p class="label mb">Aperçu</p><div class="row wrap" style="gap:16px">${ringHTML(68, '68%', 'aperçu', '', 90)}<div class="grow" style="min-width:180px"><div class="progress-label"><span>Ma progression</span><span>68%</span></div>${bar(68)}</div></div>
          <button class="btn btn-ghost mt" data-act="resetLook">${ic('refresh')} Revenir à l’apparence d’origine</button></div>
      </div>`;
  }
};

/* ---------- 6. Gestion des données ---------- */
const COLL_LABELS = { quranReadings: 'Lectures du Coran', hifdh: 'Sourates en mémorisation', hifdhParts: 'Passages mémorisés', reviews: 'Cycles de révision', sessions: 'Temps d’étude', modules: 'Modules', chapters: 'Chapitres', lessons: 'Leçons', tafsir: 'Fiches tafsir', tafsirParts: 'Parties de tafsir', learned: 'Apprentissages', adhkarLists: 'Listes d’adhkar', adhkar: 'Adhkar', douas: 'Douas', library: 'Ressources', books: 'Livres', bookNotes: 'Notes de lecture', media: 'Audio & vidéo', goals: 'Objectifs', events: 'Événements', journal: 'Pages de journal', reminders: 'Rappels', ramadans: 'Ramadans', bilans: 'Bilans écrits' };
Acts.persistStorage = async () => {
  try { const ok = navigator.storage && navigator.storage.persist ? await navigator.storage.persist() : false; toast(ok ? 'Stockage protégé ✅' : 'Ton navigateur n’a pas accepté cette demande'); refresh(); }
  catch (e) { toast('Non disponible sur ce navigateur'); }
};
Acts.cleanFiles = async () => {
  try {
    const keys = await Files.tx('readonly', st => st.getAllKeys()), used = new Set(allFileRefs().map(f => f.id));
    const orphan = (keys || []).filter(k => !used.has(k));
    if (!orphan.length) { toast('Rien à nettoyer ✨'); return; }
    if (!(await confirmBox(`${orphan.length} fichier(s) ne sont plus utilisés. Les supprimer ?`))) return;
    for (const k of orphan) await Files.del(k);
    toast('Nettoyage terminé 🧹'); refresh();
  } catch (e) { toast('Impossible de lire les fichiers'); }
};
Acts.exportReadingsCSV = () => {
  const rows = [['Date', 'Sourate', 'Page', 'Pages lues', 'Verset début', 'Verset fin', 'Durée (min)', 'Remarques']];
  [...DB.all('quranReadings')].sort(byDateAsc).forEach(r => rows.push([r.date, surahName(r.surah), r.page || '', Stats.pages(r), r.ayahStart || '', r.ayahEnd || '', r.minutes || '', r.notes || '']));
  downloadText(`lectures-coran-${today()}.csv`, '\ufeff' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n'), 'text/csv');
};
Acts.exportJournalTxt = () => {
  const txt = [...DB.all('journal')].sort(byDateAsc).map(j => [
    `=== ${fmtDate(j.date)}${j.title ? ' · ' + j.title : ''} ===`, mood(j.mood) ? 'Humeur : ' + mood(j.mood)[2] : '', htmlText(j.content),
    ...JOURNAL_GUIDE.filter(([k]) => j[k]).map(([k, l]) => `${l} :\n${j[k]}`)
  ].filter(Boolean).join('\n\n')).join('\n\n\n');
  downloadText(`mon-journal-${today()}.txt`, txt || 'Journal vide');
};
async function eraseDevice() {
  if (typeof Sync !== 'undefined') Sync.signOut();
  try { localStorage.removeItem(DB_KEY); } catch (e) {}
  try { if (Files._db) { const db = await Files._db; db.close(); } Files._db = null; indexedDB.deleteDatabase('safeplace-files'); } catch (e) {}
  S = defaultData(); saveNow(); applyTheme(); toast('Données de cet appareil effacées'); go('dashboard');
}
Acts.eraseAll = () => formModal({
  title: 'Tout effacer ⚠️', saveLabel: 'Tout effacer',
  intro: '<p class="small mb">Toutes les données de <b>cet appareil</b> seront supprimées : lectures, cours, journal, fichiers… <b>Exporte une sauvegarde avant !</b> Ton compte synchronisé n’est pas touché (tu seras juste déconnectée).</p>',
  fields: [{ key: 'word', label: 'Écris EFFACER pour confirmer' }],
  onSave: v => { if (v.word !== 'EFFACER') { toast('Écris EFFACER en majuscules'); return false; } eraseDevice(); }
});
Pages.data = {
  title: () => 'Gestion des données',
  render() {
    const counts = Object.entries(COLL_LABELS).map(([k, l]) => [l, (S.c[k] || []).length]).filter(x => x[1]);
    const extra = [['Jours de prières suivis', Object.keys(S.prayers || {}).length], ['Noms d’Allah suivis', Object.keys(S.names || {}).length], ['Jours d’adhkar', Object.keys(S.adhkarLog || {}).length]].filter(x => x[1]);
    const all = counts.concat(extra);
    return `<div class="page-head"><div><h2 class="page-title">Gestion des données</h2><p class="page-sub">Garder, exporter, nettoyer 🗂️</p></div></div>
      <div class="grid grid-2">
        <div class="card accent-top" style="--c:#A7C7E7"><div class="card-head"><div class="card-ico">${ic('database')}</div><div class="card-title">Mon stockage</div></div>
          <p class="small">Données : <b>${dataSize()} Ko</b></p><p class="small muted mt-s" id="storeInfo">Calcul en cours…</p>
          <div class="row wrap mt"><button class="btn btn-sm btn-soft" data-act="persistStorage">${ic('shield')} Protéger mon stockage</button><button class="btn btn-sm btn-ghost" data-act="cleanFiles">${ic('trash')} Nettoyer les fichiers inutilisés</button></div>
          <p class="tiny muted mt-s">« Protéger » demande au navigateur de ne pas effacer tes données quand l’espace manque (il peut refuser).</p></div>
        <div class="card accent-top" style="--c:#C98D98"><div class="card-head"><div class="card-ico">${ic('download')}</div><div class="card-title">Exports pratiques</div></div>
          <div class="stack"><button class="btn btn-soft" data-act="exportReadingsCSV">${ic('book')} Mes lectures du Coran (tableur CSV)</button><button class="btn btn-soft" data-act="exportJournalTxt">${ic('pen')} Mon journal (texte)</button><button class="btn btn-soft" data-go="backup">${ic('database')} Sauvegarde complète…</button></div></div>
        <div class="card accent-top" style="--c:#C3B1E1;grid-column:1/-1"><div class="card-head"><div class="card-ico">${ic('chart')}</div><div class="card-title">Ce que contient mon espace</div></div>
          ${all.length ? `<div class="grid grid-auto-s">${all.map(([l, n]) => `<div class="row between small" style="padding:8px 12px;border-radius:12px;background:color-mix(in srgb,var(--bg) 60%,var(--surface))"><span>${esc(l)}</span><b>${n}</b></div>`).join('')}</div>` : '<p class="small muted">Ton espace est encore vide 🌸</p>'}</div>
        <div class="card" style="--c:#B5555F;grid-column:1/-1;border:1.5px dashed #E8B4BC"><div class="card-head"><div class="card-ico">${ic('trash')}</div><div class="card-title">Zone sensible</div></div>
          <p class="small muted mb">Efface toutes les données de cet appareil. Irréversible sans sauvegarde.</p><button class="btn btn-danger" data-act="eraseAll">${ic('trash')} Tout effacer sur cet appareil</button></div>
      </div>`;
  },
  mount() {
    const box = $('#storeInfo'); if (!box) return;
    (async () => {
      const out = [];
      try { if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); out.push(`Espace utilisé : ${(e.usage / 1048576).toFixed(1)} Mo sur environ ${(e.quota / 1048576).toFixed(0)} Mo`); } } catch (e) {}
      try { if (navigator.storage && navigator.storage.persisted) out.push((await navigator.storage.persisted()) ? 'stockage protégé ✅' : 'stockage non protégé'); } catch (e) {}
      try { const k = await Files.tx('readonly', st => st.getAllKeys()); out.push(`${(k || []).length} fichier(s)`); } catch (e) {}
      if ($('#storeInfo')) $('#storeInfo').textContent = out.join(' · ') || 'Informations indisponibles sur ce navigateur.';
    })();
  }
};

/* ---------- 7. Sauvegarde complète (avec fichiers) & rappels ---------- */
function blobToDataURL(b) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); }); }
Acts.exportFull = async () => {
  toast('Préparation de la sauvegarde…');
  const files = {};
  for (const f of allFileRefs()) {
    try { const b = await Files.get(f.id); if (b) files[f.id] = { name: f.name, type: b.type || f.type || '', data: await blobToDataURL(b) }; } catch (e) {}
  }
  downloadText(`safe-place-complet-${today()}.json`, JSON.stringify({ ...S, __files: files }), 'application/json');
  S.meta.lastExport = new Date().toISOString(); save();
};
const _importJSON6 = importJSON;
importJSON = async function (text) {
  let obj; try { obj = JSON.parse(text); } catch (e) { return _importJSON6(text); }
  if (obj && obj.__files) {
    const files = obj.__files; delete obj.__files; let n = 0;
    for (const id in files) { try { const r = await fetch(files[id].data); await Files.put(id, await r.blob()); n++; } catch (e) {} }
    if (n) toast(`${n} fichier(s) restauré(s) 📎`);
    return _importJSON6(JSON.stringify(obj));
  }
  return _importJSON6(text);
};
Acts.setExportEvery = el => { S.settings.exportEvery = Number(el.value); save(); toast('Enregistré ✨'); };
Hooks.on('start', () => {
  setTimeout(() => {
    const every = S.settings.exportEvery ?? 14;
    if (!every || !Object.values(S.c).some(a => a && a.length)) return;
    const last = (S.meta.lastExport || S.meta.created || '').slice(0, 10);
    if (last && diffDays(last, today()) >= every) toast('💾 Pense à exporter une sauvegarde (Paramètres › Sauvegarde)');
  }, 2600);
});

/* ---------- 8. Synchronisation entre appareils (Supabase) ---------- */
const SYNC_KEY = 'safeplace.sync';
const SYNC_SQL = `create table if not exists public.safeplace (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.safeplace enable row level security;
create policy "safeplace_select" on public.safeplace for select using (auth.uid() = user_id);
create policy "safeplace_insert" on public.safeplace for insert with check (auth.uid() = user_id);
create policy "safeplace_update" on public.safeplace for update using (auth.uid() = user_id);
create policy "safeplace_delete" on public.safeplace for delete using (auth.uid() = user_id);`;
const Sync = {
  cfg: (() => { try { return JSON.parse(localStorage.getItem(SYNC_KEY)) || {}; } catch (e) { return {}; } })(),
  busy: false, paused: false,
  store() { try { localStorage.setItem(SYNC_KEY, JSON.stringify(this.cfg)); } catch (e) {} },
  ready() { return !!(this.cfg.url && this.cfg.key); },
  logged() { return !!(this.cfg.session && this.cfg.session.access_token && this.cfg.session.user); },
  base() { return String(this.cfg.url || '').replace(/\/+$/, ''); },
  async req(path, opt = {}, auth = true) {
    const h = { apikey: this.cfg.key, 'Content-Type': 'application/json', ...(opt.headers || {}) };
    if (auth && this.logged()) h.Authorization = 'Bearer ' + this.cfg.session.access_token;
    const res = await fetch(this.base() + path, { ...opt, headers: h });
    const txt = await res.text(); let data = null;
    try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
    if (!res.ok) { const err = new Error((data && (data.msg || data.message || data.error_description || data.error)) || ('Erreur ' + res.status)); err.status = res.status; throw err; }
    return data;
  },
  setSession(d) {
    this.cfg.session = { access_token: d.access_token, refresh_token: d.refresh_token, expires_at: Date.now() + (Number(d.expires_in) || 3600) * 1000, user: d.user ? { id: d.user.id, email: d.user.email } : (this.cfg.session || {}).user };
    this.store();
  },
  async refreshIfNeeded() {
    const s = this.cfg.session; if (!s) return;
    if (s.expires_at && Date.now() < s.expires_at - 60000) return;
    try { this.setSession(await this.req('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: s.refresh_token }) }, false)); }
    catch (e) { if (e.status === 400 || e.status === 401) { this.signOut(); throw new Error('Session expirée, reconnecte-toi'); } throw e; }
  },
  async signUp(email, password) { const d = await this.req('/auth/v1/signup', { method: 'POST', body: JSON.stringify({ email, password }) }, false); if (d && d.access_token) { this.setSession(d); return true; } return false; },
  async signIn(email, password) { this.setSession(await this.req('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email, password }) }, false)); },
  signOut() { delete this.cfg.session; this.store(); },
  async pull() { await this.refreshIfNeeded(); const rows = await this.req(`/rest/v1/safeplace?select=data,updated_at&user_id=eq.${this.cfg.session.user.id}`); return (rows && rows[0]) || null; },
  async push(key) {
    await this.refreshIfNeeded();
    await this.req('/rest/v1/safeplace?on_conflict=user_id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ user_id: this.cfg.session.user.id, data: S, updated_at: new Date().toISOString() }) });
    this.cfg.lastHash = key || contentKey(S); this.cfg.lastSync = new Date().toISOString(); this.store();
  }
};
const isEmptyVal = v => v == null || (Array.isArray(v) ? !v.length : typeof v === 'object' && !Object.keys(v).length);
function stable(v) {
  if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).sort().filter(k => !isEmptyVal(v[k])).map(k => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}';
  return JSON.stringify(v === undefined ? null : v);
}
function contentKey(o) {
  const { meta, snapshots, ...rest } = o || {};
  const s = stable(rest); let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36) + '.' + s.length;
}
function isEmptyLocal() { return !Object.values(S.c).some(a => a && a.length) && !Object.keys(S.prayers || {}).length && !Object.keys(S.names || {}).length; }
function applyRemote(row) {
  S = mergeDeep(defaultData(), row.data || {}); S.meta.onboarded = true;
  saveNow(); applyTheme();
  Sync.cfg.lastHash = contentKey(S); Sync.cfg.lastSync = new Date().toISOString(); Sync.store();
  refresh();
}
function syncChoice(row, conflict) {
  return new Promise(res => {
    const m = openModal({
      title: conflict ? 'Deux versions différentes ☁️' : 'Ton compte contient déjà des données ☁️',
      body: `<p class="small">${conflict ? 'Cet appareil et ton compte ont été modifiés chacun de leur côté.' : 'Cet appareil et ton compte n’ont pas les mêmes données.'} Choisis la version à garder :</p>
        <p class="small muted mt-s">☁️ Compte : enregistré le ${row.updated_at ? new Date(row.updated_at).toLocaleString('fr-FR') : '—'}<br>📱 Cet appareil : modifié le ${S.meta.saved ? new Date(S.meta.saved).toLocaleString('fr-FR') : '—'}</p>
        <p class="tiny muted mt-s">Si tu as un doute, ferme cette fenêtre et exporte d’abord une sauvegarde 💾</p>`,
      foot: `<button type="button" class="btn" data-ch="local">${ic('upload')} Garder cet appareil</button><button type="button" class="btn btn-primary" data-ch="remote">${ic('download')} Charger mon compte</button>`,
      onClose: () => res(null)
    });
    $$('[data-ch]', m.el).forEach(b => { b.onclick = () => { res(b.dataset.ch); m.close(); }; });
  });
}
async function syncRun(manual = false) {
  if (!Sync.ready() || !Sync.logged() || Sync.busy) return;
  Sync.busy = true;
  const c = Sync.cfg;
  try {
    const me = c.session.user.id, row = await Sync.pull(), lk = contentKey(S);
    if (!row) await Sync.push(lk);
    else {
      const rk = contentKey(mergeDeep(defaultData(), row.data || {}));
      let choice;
      if (rk === lk) choice = 'same';
      else if (c.linked !== me) choice = isEmptyLocal() ? 'remote' : await syncChoice(row, false);
      else { const lc = lk !== c.lastHash, rc = rk !== c.lastHash; choice = lc && rc ? await syncChoice(row, true) : rc ? 'remote' : 'local'; }
      if (choice === 'remote') { applyRemote(row); toast('Données récupérées depuis ton compte ☁️'); }
      else if (choice === 'local') await Sync.push(lk);
      else if (choice === 'same') { c.lastHash = lk; c.lastSync = new Date().toISOString(); }
      else { Sync.paused = true; toast('Synchro en pause pour cette session ⏸️'); }
    }
    if (!Sync.paused) { c.linked = me; delete c.lastError; if (manual) toast('Synchronisation à jour ☁️'); }
    Sync.store();
  } catch (e) { console.error(e); c.lastError = e.message; Sync.store(); if (manual) toast('Synchro impossible : ' + e.message); }
  Sync.busy = false;
  if (current.id === 'backup' && !$('#modalRoot').children.length) refresh();
}
let syncTimer = null;
Hooks.on('saved', () => {
  if (!Sync.ready() || !Sync.logged() || Sync.paused || Sync.cfg.auto === false) return;
  clearTimeout(syncTimer); syncTimer = setTimeout(() => syncRun(), 6000);
});
Hooks.on('start', () => { if (Sync.ready() && Sync.logged()) setTimeout(() => syncRun(), 1500); });
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && Sync.ready() && Sync.logged() && !Sync.paused && Sync.cfg.auto !== false) setTimeout(() => syncRun(), 800);
});
function authVals() {
  const email = (($('#spEmail') || {}).value || '').trim(), pass = ($('#spPass') || {}).value || '';
  if (!/^\S+@\S+\.\S+$/.test(email)) { toast('Email invalide'); return null; }
  if (pass.length < 8) { toast('8 caractères minimum pour le mot de passe'); return null; }
  return { email, pass };
}
Acts.copySql = async () => { try { await navigator.clipboard.writeText(SYNC_SQL); toast('Code copié 📋'); } catch (e) { toast('Sélectionne le texte et copie-le'); } };
Acts.syncSaveCfg = () => {
  const url = (($('#spUrl') || {}).value || '').trim(), key = (($('#spKey') || {}).value || '').trim();
  if (!/^https:\/\/\S+/.test(url) || key.length < 20) { toast('Vérifie l’URL et la clé'); return; }
  Sync.cfg.url = url; Sync.cfg.key = key; Sync.store(); toast('Projet enregistré ✨'); refresh();
};
Acts.syncResetCfg = async () => { if (!(await confirmBox('Oublier ce projet sur cet appareil ?', { ok: 'Oublier', danger: false }))) return; Sync.cfg = {}; Sync.store(); refresh(); };
Acts.syncLogin = async () => {
  const v = authVals(); if (!v) return;
  try { toast('Connexion…'); await Sync.signIn(v.email, v.pass); Sync.paused = false; toast('Connectée 🤍'); refresh(); syncRun(true); }
  catch (e) { toast('Connexion impossible : ' + e.message); }
};
Acts.syncSignup = async () => {
  const v = authVals(); if (!v) return;
  try {
    const ok = await Sync.signUp(v.email, v.pass);
    if (ok) { toast('Compte créé 🎉'); refresh(); syncRun(true); }
    else toast('Compte créé ! Confirme le mail reçu, puis connecte-toi 📩');
  } catch (e) { toast('Inscription impossible : ' + e.message); }
};
Acts.syncNow = () => { Sync.paused = false; syncRun(true); };
Acts.syncAuto = () => { Sync.cfg.auto = Sync.cfg.auto === false; Sync.store(); refresh(); };
Acts.syncLogout = async () => { if (!(await confirmBox('Te déconnecter sur cet appareil ? Tes données restent ici et sur ton compte.', { ok: 'Me déconnecter', danger: false }))) return; Sync.signOut(); toast('Déconnectée'); refresh(); };
function syncCardHTML() {
  const c = Sync.cfg;
  if (!Sync.ready()) return `<p class="small mb">Pour retrouver tes données sur ton iPad, ton téléphone et ton ordi, relie Safe Place à un compte <b>Supabase</b> (gratuit) : une vraie base de données, avec un compte personnel protégé par mot de passe.</p>
    <details class="fold"><summary>${ic('bulb')} Comment faire (environ 5 minutes)</summary><div class="small stack" style="padding-bottom:14px">
      <p>1. Crée un compte gratuit sur <b>supabase.com</b>, puis un nouveau projet.</p>
      <p>2. Ouvre <b>SQL Editor</b>, colle ce code et appuie sur <b>Run</b> :</p>
      <textarea class="input" rows="7" readonly style="font-family:monospace;font-size:12px">${esc(SYNC_SQL)}</textarea>
      <div><button type="button" class="btn btn-sm" data-act="copySql">${ic('copy')} Copier le code</button></div>
      <p>3. Dans <b>Authentication</b>, réglages Email : tu peux désactiver « Confirm email » pour aller plus vite (sinon, confirme le mail reçu).</p>
      <p>4. Dans les réglages <b>API</b> du projet, copie l’<b>URL du projet</b> et la clé publique (<b>anon</b> ou <b>publishable</b>), puis colle-les ci-dessous.</p>
      <p class="tiny muted">Les noms des menus Supabase peuvent varier un peu selon les versions.</p></div></details>
    <div class="field mt"><label>URL du projet</label><input class="input" id="spUrl" placeholder="https://xxxx.supabase.co" value="${esc(c.url || '')}" autocomplete="off"></div>
    <div class="field"><label>Clé publique (anon / publishable)</label><input class="input" id="spKey" placeholder="eyJ… ou sb_publishable_…" value="${esc(c.key || '')}" autocomplete="off"></div>
    <button class="btn btn-primary" data-act="syncSaveCfg">${ic('check')} Enregistrer</button>`;
  if (!Sync.logged()) return `<p class="small muted mb">Projet : ${esc(c.url)}</p>
    <div class="field"><label>Email</label><input class="input" id="spEmail" type="email" autocomplete="username"></div>
    <div class="field"><label>Mot de passe (8 caractères minimum)</label><input class="input" id="spPass" type="password" autocomplete="current-password"></div>
    <div class="row wrap"><button class="btn btn-primary" data-act="syncLogin">${ic('user')} Se connecter</button><button class="btn" data-act="syncSignup">${ic('plus')} Créer mon compte</button><button class="btn btn-ghost" data-act="syncResetCfg">Changer de projet</button></div>
    <p class="tiny muted mt">Ton mot de passe n’est jamais enregistré dans l’appli 🔒</p>`;
  return `<div class="row wrap mb" style="gap:6px">${badge('☁️ ' + esc(c.session.user.email || 'Connectée'), '#AFC8B3')}${c.lastSync ? badge('Dernière synchro : ' + new Date(c.lastSync).toLocaleString('fr-FR'), '#A7C7E7') : ''}${Sync.paused ? badge('En pause', '#E8B4BC') : ''}</div>
    ${c.lastError ? `<p class="tiny mb" style="color:#B5555F">Dernière erreur : ${esc(c.lastError)}</p>` : ''}
    <div class="row mb"><button class="switch ${c.auto !== false ? 'on' : ''}" data-act="syncAuto"></button><span class="small">Synchronisation automatique</span></div>
    <div class="row wrap"><button class="btn btn-primary" data-act="syncNow">${ic('refresh')} Synchroniser maintenant</button><button class="btn btn-ghost" data-act="syncLogout">Se déconnecter</button></div>
    <p class="tiny muted mt">Les PDF, images et fichiers audio ajoutés en pièce jointe restent sur chaque appareil : pour les transférer, utilise la sauvegarde complète. Les images du journal, elles, sont bien synchronisées.</p>`;
}
const _backupRender6 = Pages.backup.render;
Pages.backup.render = () => _backupRender6() + `
  <div class="grid grid-2 mt">
    <div class="card accent-top" style="--c:#A7C7E7"><div class="card-head"><div class="card-ico">${ic('folder')}</div><div class="card-title">Sauvegarde complète</div></div>
      <p class="small muted mb">Inclut aussi tes PDF, images et fichiers audio. Le fichier peut être lourd.</p>
      <button class="btn btn-soft" style="--c:#A7C7E7" data-act="exportFull">${ic('download')} Télécharger avec mes fichiers</button></div>
    <div class="card accent-top" style="--c:#F2C1A7"><div class="card-head"><div class="card-ico">${ic('clock')}</div><div class="card-title">Rappel de sauvegarde</div></div>
      <div class="field"><label>Me rappeler d’exporter</label><select class="input" data-change="setExportEvery">${[[7, 'Chaque semaine'], [14, 'Toutes les 2 semaines'], [30, 'Chaque mois'], [0, 'Jamais']].map(([v, l]) => `<option value="${v}" ${Number(S.settings.exportEvery ?? 14) === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <p class="tiny muted">Si le téléchargement ne marche pas dans l’aperçu CodePen, utilise « Copier », puis colle le texte dans Notes.</p></div>
  </div>
  <h3 class="section-title">${ic('database')} Synchronisation entre mes appareils</h3>
  <div class="card accent-top" style="--c:#A58BC9">${syncCardHTML()}</div>`;

/* ---------- 9. Confidentialité : code PIN & discrétion ---------- */
async function hashPin(pin) {
  const s = (S.settings.pinSalt || '') + ':' + pin;
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  } catch (e) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return 'x' + (h >>> 0).toString(16); }
}
const LOCK = { open: false, hiddenAt: 0 };
function unlockScreen() {
  const el = $('#lockScreen'); if (el) el.remove();
  LOCK.open = false;
  document.body.style.overflow = $('#modalRoot').children.length ? 'hidden' : '';
}
function showLock() {
  if (!S.settings.pin || LOCK.open) return;
  LOCK.open = true;
  const len = Number(S.settings.pinLen) || 4;
  const el = document.createElement('div');
  el.className = 'lock'; el.id = 'lockScreen';
  document.body.appendChild(el);
  document.body.style.overflow = 'hidden';
  let code = '';
  const dots = () => Array.from({ length: len }, (_, i) => `<span class="${i < code.length ? 'on' : ''}"></span>`).join('');
  const main = () => {
    code = '';
    el.innerHTML = `<div class="brand-logo" style="width:64px;height:64px">${ic('moonStars')}</div>
      <h2>${esc(S.settings.appName || 'Safe Place')}</h2><p class="small">Entre ton code pour ouvrir ton espace 🤍</p>
      <div class="pin-dots" id="pinDots">${dots()}</div>
      <div class="pin-pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-k="${n}">${n}</button>`).join('')}<button type="button" data-k="forgot" style="font-size:.72rem;font-weight:800">Oublié ?</button><button type="button" data-k="0">0</button><button type="button" data-k="del">⌫</button></div>`;
  };
  const forgot = () => {
    el.innerHTML = `<h2>Code oublié ?</h2>${S.settings.pinRecovery
      ? `<p class="small">Écris ta phrase de secours :</p><input class="input" id="recIn" style="max-width:320px" autocomplete="off"><p class="small" id="recMsg"></p><div class="row"><button type="button" class="btn" data-k="back">Retour</button><button type="button" class="btn btn-primary" data-k="recover">Valider</button></div>`
      : `<p class="small" style="max-width:360px">Tu n’as pas défini de phrase de secours. La seule solution est d’effacer les données de cet appareil, puis de restaurer une sauvegarde ou ton compte synchronisé.</p><div class="row"><button type="button" class="btn" data-k="back">Retour</button><button type="button" class="btn btn-danger" data-k="erase">Effacer cet appareil</button></div>`}`;
  };
  main();
  el.addEventListener('click', async e => {
    const b = e.target.closest('[data-k]'); if (!b) return;
    const k = b.dataset.k;
    if (k === 'forgot') { forgot(); return; }
    if (k === 'back') { main(); return; }
    if (k === 'erase') { if (window.confirm('Effacer toutes les données de cet appareil ?')) { unlockScreen(); eraseDevice(); } return; }
    if (k === 'recover') {
      const v = norm((($('#recIn', el) || {}).value || '').trim());
      if (v && (await hashPin('rec:' + v)) === S.settings.pinRecovery) {
        S.settings.pin = ''; S.settings.pinRecovery = ''; save(); unlockScreen();
        toast('Code supprimé : crée-en un nouveau dans Confidentialité 🔒');
      } else { const msg = $('#recMsg', el); if (msg) msg.textContent = 'Phrase incorrecte 🌧️'; }
      return;
    }
    if (k === 'del') code = code.slice(0, -1);
    else if (/^\d$/.test(k) && code.length < len) code += k;
    const d = $('#pinDots', el); if (d) d.innerHTML = dots();
    if (code.length === len) {
      const tried = code;
      if ((await hashPin(tried)) === S.settings.pin) unlockScreen();
      else { code = ''; if (d) { d.classList.remove('shake'); void d.offsetWidth; d.classList.add('shake'); setTimeout(() => { d.innerHTML = dots(); }, 400); } }
    }
  });
}
Hooks.on('start', showLock);
document.addEventListener('visibilitychange', () => {
  if (!S.settings.pin) return;
  if (document.hidden) { LOCK.hiddenAt = Date.now(); return; }
  const al = S.settings.autoLock ?? 5;
  if (al >= 0 && LOCK.hiddenAt && Date.now() - LOCK.hiddenAt >= al * 60000) showLock();
});
Acts.setPin = () => formModal({
  title: S.settings.pin ? 'Changer mon code 🔒' : 'Créer mon code 🔒',
  values: { autoLock: S.settings.autoLock ?? 5 },
  fields: [
    { row: [{ key: 'pin', label: 'Code (4 à 6 chiffres)', type: 'password', required: true }, { key: 'pin2', label: 'Confirme le code', type: 'password', required: true }] },
    { key: 'recovery', label: 'Phrase de secours (conseillé)', placeholder: 'ex : le prénom de ma grand-mère', hint: 'Elle te permettra de retirer le code si tu l’oublies.' },
    { key: 'autoLock', label: 'Verrouiller quand je reviens après…', type: 'select', options: [['0', 'Immédiatement'], ['1', '1 minute'], ['5', '5 minutes'], ['15', '15 minutes'], ['-1', 'Seulement à l’ouverture']] }
  ],
  onSave: v => {
    if (!/^\d{4,6}$/.test(v.pin)) { toast('Le code doit faire 4 à 6 chiffres'); return false; }
    if (v.pin !== v.pin2) { toast('Les deux codes sont différents'); return false; }
    (async () => {
      S.settings.pinSalt = uid(); S.settings.pinLen = v.pin.length;
      S.settings.pin = await hashPin(v.pin);
      S.settings.pinRecovery = v.recovery ? await hashPin('rec:' + norm(v.recovery.trim())) : '';
      S.settings.autoLock = Number(v.autoLock);
      save(); toast('Code activé 🔒'); refresh();
    })();
  }
});
Acts.removePin = async () => {
  if (!(await confirmBox('Retirer le code secret ?', { ok: 'Retirer', danger: false }))) return;
  S.settings.pin = ''; S.settings.pinRecovery = ''; save(); toast('Code retiré'); refresh();
};
Acts.lockNow = () => { if (S.settings.pin) showLock(); else toast('Crée d’abord un code 🔒'); };
Acts.setAutoLock = el => { S.settings.autoLock = Number(el.value); save(); toast('Enregistré 🔒'); };
Acts.toggleHideJournal = () => { S.settings.hideJournal = !S.settings.hideJournal; save(); refresh(); };
const _journalWidget6 = Widgets.journal.render;
Widgets.journal.render = () => (S.settings.hideJournal
  ? `<p class="small muted">🔒 Aperçu masqué pour plus de discrétion.</p><button class="btn btn-sm btn-soft mt" style="--c:#E8B4BC" data-go="journal">${ic('pen')} Ouvrir mon journal</button>`
  : _journalWidget6());

Pages.privacy = {
  title: () => 'Confidentialité',
  render() {
    const st = S.settings, on = !!st.pin, al = String(st.autoLock ?? 5);
    return `<div class="page-head"><div><h2 class="page-title">Confidentialité</h2><p class="page-sub">Mon espace reste le mien 🔒</p></div></div>
      <div class="grid grid-2">
        <div class="card accent-top" style="--c:#C3B1E1;grid-column:1/-1"><div class="card-head"><div class="card-ico">${ic('shield')}</div><div class="card-title">Où sont mes données ?</div></div>
          <div class="stack small">
            <p>📱 Tout est enregistré <b>dans ce navigateur, sur cet appareil</b>. Rien n’est envoyé ailleurs, sauf si tu actives la synchronisation.</p>
            <p>👀 Sur CodePen, le <b>code</b> de ton Pen peut être public, mais <b>tes données n’y sont pas</b> : quelqu’un qui ouvre ton Pen voit une appli vide.</p>
            <p>☁️ Avec la synchronisation, tes données vont sur <b>ton propre</b> projet Supabase. Elles sont protégées par ton mot de passe et par des règles qui n’autorisent que toi à les lire.</p>
            <p class="muted">⚠️ Le code PIN est un « rideau » qui empêche de regarder par-dessus ton épaule. Il ne chiffre pas tes données. Garde aussi ton iPad verrouillé 🤍</p>
          </div></div>
        <div class="card accent-top" style="--c:#C98D98"><div class="card-head"><div class="card-ico">${ic('shield')}</div><div class="card-title">Mon code secret</div>${badge(on ? 'Activé' : 'Désactivé', on ? '#A58BC9' : '#CFC4C6')}</div>
          <p class="small muted mb">${on ? `Code à ${st.pinLen || 4} chiffres${st.pinRecovery ? ' · phrase de secours définie' : ' · pas de phrase de secours'}` : 'Demande un code à chaque ouverture de ton espace.'}</p>
          ${on ? `<div class="field"><label>Verrouiller quand je reviens après…</label><select class="input" data-change="setAutoLock">${[['0', 'Immédiatement'], ['1', '1 minute'], ['5', '5 minutes'], ['15', '15 minutes'], ['-1', 'Seulement à l’ouverture']].map(([v, l]) => `<option value="${v}" ${al === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>` : ''}
          <div class="row wrap"><button class="btn btn-primary" data-act="setPin">${ic('shield')} ${on ? 'Changer le code' : 'Créer mon code'}</button>${on ? `<button class="btn" data-act="lockNow">Verrouiller maintenant</button><button class="btn btn-ghost" data-act="removePin">Retirer</button>` : ''}</div></div>
        <div class="card accent-top" style="--c:#E8B4BC"><div class="card-head"><div class="card-ico">${ic('eyeOff')}</div><div class="card-title">Discrétion</div></div>
          <div class="row"><button class="switch ${st.hideJournal ? 'on' : ''}" data-act="toggleHideJournal"></button><span class="small">Masquer l’aperçu de mon journal sur le dashboard</span></div>
          <p class="tiny muted mt">Pratique si quelqu’un regarde ton écran 🌸</p></div>
        <div class="card accent-top" style="--c:#A7C7E7;grid-column:1/-1"><div class="card-head"><div class="card-ico">${ic('database')}</div><div class="card-title">Synchronisation</div></div>
          <p class="small">${Sync.logged() ? `☁️ Connectée : <b>${esc(Sync.cfg.session.user.email || '')}</b>` : 'Non activée : tes données restent uniquement sur cet appareil.'}</p>
          <button class="btn btn-soft mt" data-go="backup">${ic('database')} Gérer la sauvegarde et la synchro</button></div>
      </div>`;
  }
};

/* ---------- 10. Intégrations finales ---------- */
['ramadan', 'bilans', 'settings', 'data', 'privacy'].forEach(k => { delete COMING[k]; });
SEARCH.ramadans = { label: 'Ramadan', icon: 'lantern', route: () => 'ramadan', title: r => r.title };
SEARCH.bilans = { label: 'Bilan mensuel', icon: 'clipboard', route: () => 'bilans', title: b => 'Bilan · ' + monthLabel(b.month) };

/* ===================== FIN DU BLOC 6B — Safe Place est complète 🎉 ===================== */
