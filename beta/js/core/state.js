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
function plural(n, one, few, many){ const a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? many : b === 1 ? one : b >= 2 && b <= 4 ? few : many; }
function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function randSeed(){ return (Math.random() * 4294967296) >>> 0; }
