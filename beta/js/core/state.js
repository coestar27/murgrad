/* =====================================================================
   3. ИГРОВЫЕ СУЩНОСТИ И СОСТОЯНИЕ
   S — единственный объект сохранения. Меняется только функциями секций.
   cat.g — генотип (тайна), cat.know — факты, известные игроку, S.notebook — гипотезы.
   ===================================================================== */
let S = null;
function newState(){
  return { saveVersion: SAVE_VERSION, genomeVersion: GENOME_VERSION, created: Date.now(), updated: Date.now(),
    coins: CONFIG.startCoins, day: 1, playerName: '', cats: {}, notebook: {}, codex: { genes:{}, breeds:{} },
    settings: { music:.5, sfx:.7, muted:false, useHypo:false }, flags: { tutorial:0, expert:0 }, lastSeen: Date.now(), lastBackupReminder: 0,
    puzzles: {}, orders: {}, strays: { at:0, list:[], n:0 }, gen: { n:0, list:[] }, weekly: { w:0, done:0 },
    decor: { owned:{}, placed:[] }, rel: {}, town: { at: Date.now(), open: [] }, casino: { free:'', spins:0 }, lastExport: 0, custom: { got:[] },
    wait: [], rooms: { open:['living'] }, album: [], items: {}, ageDay: '', fish: { bag:{}, seen:{}, n:0 }, match: { best:0, lv:{}, games:0 }, dyn: { xp:0, got:{} }, guide: { seen:{}, read:{} } };
}
/** День игры: считается от даты начала (отсутствие игрока ничего не стоит — день просто идёт). */
function gameDay(now = Date.now()){ return Math.max(1, Math.floor((now - S.created) / 864e5) + 1); }
/** «1 год», «2 года», «5 лет». */
/** Тексты 2026-12: число со словом в нужной форме — «1 монета», «3 монеты», «5 монет». */
function nw(n, one, few, many){ return n + ' ' + plural(n, one, few, many); }
/** Тексты 2026-12: слово по полу кота — «переехал» / «переехала». Пол знает продвинутая генетика; без неё — по имени (Мурка, Соня → она), иначе «он». */
function catG(cat, m, f){ const D = typeof I18N !== 'undefined' && I18N.dict, v = D && typeof m === 'string' && D[m + '|' + f]; // перевод пары «родился|родилась»
  if (typeof v === 'string'){ const p = v.split('|'); if (p.length === 2){ m = p[0]; f = p[1]; } }
  if (!cat) return m; if (typeof Adv !== 'undefined' && Adv.on && Adv.on() && !cat.myth && cat.id) return Adv.sex(cat) === 'f' ? f : m; // пол виден (♂/♀) — текст с ним согласован
  const n = String(cat.name || '').trim().toLowerCase(); return /[ая]$/.test(n) && !/(ша|жа|ка-кот)$/.test(n) ? f : m; }
function plural(n, one, few, many){ const a = Math.abs(n) % 100, b = a % 10, i = a > 10 && a < 20 ? 2 : b === 1 ? 0 : b >= 2 && b <= 4 ? 1 : 2; // 1 / 2–4 / 5+ — одинаково в русском и украинском
  const D = typeof I18N !== 'undefined' && I18N.dict, v = D && typeof one === 'string' && D[one + '|' + few + '|' + many]; // перевод тройки форм: «монета|монеты|монет»
  if (typeof v === 'string'){ const f = v.split('|'); if (f.length === 3) return f[i]; }
  return i === 0 ? one : i === 1 ? few : many; }
function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function randSeed(){ return (Math.random() * 4294967296) >>> 0; }
