/* =====================================================================
   4. СОХРАНЕНИЯ, ВЕРСИИ, МИГРАЦИИ, КОДЫ, БЕЗОПАСНЫЙ ИМПОРТ
   ===================================================================== */
class CodeError extends Error {}
function sanitizeText(s, max){ return String(s == null ? '' : s).replace(/[\u0000-\u001F\u007F\u2028\u2029]/g, ' ').trim().slice(0, max); }
function fnv16(u8){ let h = 0x811c9dc5; for (const b of u8){ h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return (h ^ (h >>> 16)) & 0xffff; }
function bytesToB64u(u8){ let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function b64uToBytes(str){ if (!/^[A-Za-z0-9_-]*$/.test(str)) throw new CodeError('В коде есть лишние символы. Скопируй его целиком ещё раз.');
  str = str.replace(/-/g, '+').replace(/_/g, '/'); while (str.length % 4) str += '=';
  let bin; try { bin = atob(str); } catch { throw new CodeError('Код повреждён.'); }
  const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return u8; }
/* Запутывание (не шифрование): разворот байтов + XOR с сидированным потоком + контрольная сумма. */
function obfuscate(str, key){ const src = new TextEncoder().encode(str), n = src.length, out = new Uint8Array(n + 2), r = mulberry32(key ^ n);
  for (let i = 0; i < n; i++) out[i] = src[n - 1 - i] ^ ((r() * 256) | 0);
  const h = fnv16(src); out[n] = h >> 8; out[n + 1] = h & 255; return bytesToB64u(out); }
function deobfuscate(code, key){ const b = b64uToBytes(code); if (b.length < 3) throw new CodeError('Код слишком короткий.');
  const n = b.length - 2, r = mulberry32(key ^ n), src = new Uint8Array(n);
  for (let i = 0; i < n; i++) src[n - 1 - i] = b[i] ^ ((r() * 256) | 0);
  if (fnv16(src) !== ((b[n] << 8) | b[n + 1])) throw new CodeError('Код повреждён — проверь, что он скопирован целиком.');
  try { return new TextDecoder('utf-8', { fatal:true }).decode(src); } catch { throw new CodeError('Код повреждён.'); } }
const CAT_KEY = 0x4D555231, SAVE_KEY = 0x53415645;

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const isNum = (v, lo, hi) => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi;

/** Проверка генотипа по таблицам: все гены на месте, все аллели существуют, лишних генов нет. */
function validateGenotype(g){
  if (!isObj(g)) return 'нет генома';
  for (const k of Object.keys(g)) if (!GENES[k]) return `неизвестный ген «${String(k).slice(0, 20)}»`;
  for (const gid of GENE_IDS){ const p = g[gid];
    if (!Array.isArray(p) || p.length !== 2) return `ген ${gid}: нужны две ячейки`;
    if (!Genetics.isAllele(gid, p[0]) || !Genetics.isAllele(gid, p[1])) return `ген ${gid}: неизвестный аллель`; }
  return null;
}
function validateCatRecord(c){
  if (!isObj(c)) return 'кот — не объект';
  if (typeof c.id !== 'string' || !/^[a-z0-9_-]{1,32}$/i.test(c.id)) return 'плохой id кота';
  if (typeof c.name !== 'string' || !c.name || c.name.length > CONFIG.limits.name) return 'плохое имя';
  if (!isInt(c.seed, 0, 4294967295)) return 'плохой seed';
  const ge = validateGenotype(c.g); if (ge) return ge;
  if (!CHARACTERS.some(x => x.id === c.char)) return 'неизвестный характер';
  if (!isInt(c.quirk, 0, QUIRKS.length - 1)) return 'неизвестная причуда';
  if (!isNum(c.born, 0, 1e14) || !isNum(c.grownAt, 0, 1e14) || !isInt(c.gen, 0, 9999)) return 'плохие числа';
  if (c.parents !== null && !(Array.isArray(c.parents) && c.parents.length === 2 && c.parents.every(p => p === null || typeof p === 'string'))) return 'плохие родители';
  if (c.owner !== null && (typeof c.owner !== 'string' || c.owner.length > CONFIG.limits.owner)) return 'плохой хозяин';
  if (!['house', 'town', 'retired', 'guest'].includes(c.home)) return 'плохое место жительства';
  if (!isObj(c.know)) return 'плохие знания';
  for (const gid of Object.keys(c.know)){ const k = c.know[gid];
    if (!GENES[gid] || !isObj(k) || !Array.isArray(k.a) || k.a.length > 2 || !k.a.every(a => Genetics.isAllele(gid, a))) return 'плохие знания';
    if (!containsMultiset(c.g[gid], k.a)) return 'знания противоречат генам'; }
  if (c.job != null && !BUILDINGS[c.job]) return 'плохая работа';
  if (c.brd != null && (typeof MyBreeds === 'undefined' || !isObj(c.brd) || typeof c.brd.n !== 'string' || !c.brd.n || c.brd.n.length > 24 || !MyBreeds.validT(c.brd.t))) return 'плохая порода друга'; // Ядро 8
  if (!Array.isArray(c.tags) || c.tags.length > 20 || !c.tags.every(t => typeof t === 'string' && t.length <= 20)) return 'плохие теги';
  // этап 7: родословная гостя (имена из кода), линия от кота друга, шутка
  const nm = x => x === null || (isObj(x) && typeof x.n === 'string' && x.n.length <= CONFIG.limits.name && typeof x.o === 'string' && x.o.length <= CONFIG.limits.owner);
  if (c.ped != null && !(Array.isArray(c.ped) && c.ped.length === 2 && c.ped.every(nm))) return 'плохая родословная гостя';
  if (c.fa != null && !(isObj(c.fa) && nm(c.fa) && isInt(c.fa.d, 1, 99))) return 'плохая линия друга';
  if (c.joke != null && (typeof c.joke !== 'string' || c.joke.length > CONFIG.limits.note)) return 'плохая подпись';
  if (c.wait != null && !['gift', 'casino', 'stray'].includes(c.wait)) return 'плохое ожидание';
  if (c.room != null && !ROOMS[c.room]) return 'плохая комната';
  if (c.groomed != null && !isNum(c.groomed, 0, 1e14)) return 'плохой уход';
  if (c.acc != null && !(GROOM.acc[c.acc] && c.acc !== 'none')) return 'плохое украшение';
  if (c.hol != null && !Holiday.HATS[c.hol]) return 'плохой праздничный наряд';
  // дополнение 2: возраст (счётчики событий), пометка режима разработчика, мифический кот и его потомки
  for (const k of ['lt', 'od', 'dy']) if (c[k] != null && !isInt(c[k], 0, 9999)) return 'плохой возраст';
  if (c.dev != null && c.dev !== 1) return 'плохая пометка';
  if (c.myth != null && !(typeof MYTHS !== 'undefined' && MYTHS[c.myth])) return 'плохой мифический кот';
  if (c.mythOf != null && !(typeof c.mythOf === 'string' && /^[a-z]{1,12}$/.test(c.mythOf))) return 'плохая отметка предка';
  if (c.sex != null && c.sex !== 'm' && c.sex !== 'f') return 'плохой пол'; // этап 6
  return null;
}
/** Проверка заказа из генератора: только известные гены, варианты, поля и жители. */
function validateGenOrder(o){
  if (!isObj(o) || typeof o.id !== 'string' || !/^gen_\d{1,7}$/.test(o.id)) return 'id';
  if (o.type !== 'breed' && o.type !== 'puzzle') return 'тип';
  if (!isObj(o.need) || !Object.keys(o.need).length || Object.keys(o.need).length > 4) return 'признаки';
  for (const [g, v] of Object.entries(o.need)) if (!GENES[g] || !Genetics.phenoIds(g).includes(v)) return 'признак';
  if (o.type === 'puzzle' && (!LEVELS[o.level] || LEVELS[o.level].pair || LEVELS[o.level].rule)) return 'поле';
  if (!isInt(o.who, 0, RESIDENTS.length - 1) || !isInt(o.reward, 0, 1000)) return 'числа';
  if (o.gift != null && !['cat', 'stray'].includes(o.gift)) return 'подарок';
  return null;
}
const ALBUM_KINDS = ['birth', 'home', 'work', 'groom', 'retire', 'guest', 'casino', 'fish', 'match', 'myth', 'level', 'show', 'trip', 'dream']; // этап 3: выставки и экспедиции
const ALBUM_LABELS = { dream:'Мечта заводчика', birth:'Рождение', home:'Заселение', work:'Работа в городе', groom:'Уход', retire:'Пенсия', guest:'Гость', casino:'Казино',
  fish:'Рыбалка', match:'«Кошачьи сокровища»', myth:'Мифический кот', level:'Династия', show:'Выставка', trip:'Экспедиция' };
function validAlbumEntry(e){
  if (!isObj(e) || !ALBUM_KINDS.includes(e.k) || !isNum(e.at, 0, 1e14) || typeof e.id !== 'string' || e.id.length > 32) return false;
  if (typeof e.n !== 'string' || e.n.length > CONFIG.limits.name || !isInt(e.s, 0, 4294967295) || !CHARACTERS.some(x => x.id === e.c)) return false;
  if (e.m != null && !MYTHS[e.m]) return false;
  if (!(RARITY.tiers.some(t => t.id === e.t) || e.t === 'mythic') || typeof e.note !== 'string' || e.note.length > 160 || !isObj(e.ph)) return false;
  return GENE_IDS.every(g => typeof e.ph[g] === 'string' && Genetics.phenoIds(g).includes(e.ph[g])) && Object.keys(e.ph).length === GENE_IDS.length;
}
function validateSave(s){
  const errs = [];
  if (!isObj(s)) return ['сохранение — не объект'];
  if (s.saveVersion !== SAVE_VERSION) errs.push('версия сохранения');
  if (s.genomeVersion !== GENOME_VERSION) errs.push('версия генома');
  if (!isNum(s.coins, 0, 1e9)) errs.push('монеты');
  if (!isInt(s.day, 1, 1e6)) errs.push('день');
  if (!isObj(s.cats) || Object.keys(s.cats).length > CONFIG.limits.cats) errs.push('коты');
  else for (const [id, c] of Object.entries(s.cats)){ const e = validateCatRecord(c); if (e || c.id !== id){ errs.push(`кот ${String(id).slice(0, 12)}: ${e || 'id'}`); if (errs.length > 5) break; } }
  if (!isObj(s.notebook)) errs.push('блокнот');
  else for (const [cid, n] of Object.entries(s.notebook)){ if (!isObj(n)){ errs.push('блокнот'); break; }
    for (const [gid, h] of Object.entries(n)) if (!GENES[gid] || !isObj(h) || !Genetics.isAllele(gid, h.a) || (h.note != null && (typeof h.note !== 'string' || h.note.length > CONFIG.limits.note)) || (h.c != null && h.c !== 1) || (h.p != null && !isNum(h.p, 0, 1))){ errs.push('гипотеза'); break; } }
  if (!isObj(s.codex) || !isObj(s.settings) || !isObj(s.flags)) errs.push('разделы');
  else for (const k of ['music', 'sfx']) if (!isNum(s.settings[k], 0, 1)) errs.push('громкость');
  if (typeof s.playerName !== 'string' || s.playerName.length > CONFIG.limits.owner) errs.push('имя игрока');
  if (!isObj(s.puzzles) || !Object.entries(s.puzzles).every(([k, v]) => LEVELS[k] && isObj(v) && isInt(v.stars, 0, 3))) errs.push('головоломки');
  if (!isObj(s.orders) || !Object.entries(s.orders).every(([k, v]) => (ORDERS.some(o => o.id === k) || Holiday.ORDERS.some(o => o.id === k) || /^(gen_\d{1,7}|cus_[a-z0-9]{1,8})$/.test(k)) && isObj(v) && isNum(v.at, 0, 1e14))) errs.push('заказы');
  if (!isObj(s.strays) || !isNum(s.strays.at, 0, 1e14) || !Array.isArray(s.strays.list) || s.strays.list.length > 6 || !isInt(s.strays.n || 0, 0, 1e7) || s.strays.list.some(c => validateCatRecord(c))) errs.push('бродячие коты');
  if (!Array.isArray(s.album) || s.album.length > CONFIG.albumMax || !s.album.every(validAlbumEntry)) errs.push('альбом');
  if (!Array.isArray(s.wait) || s.wait.length > CONFIG.waitMax || s.wait.some(c => validateCatRecord(c) || (s.cats && s.cats[c.id]))) errs.push('коты у порога');
  if (!isObj(s.rooms) || !Array.isArray(s.rooms.open) || !s.rooms.open.length || s.rooms.open.length > 20 || !s.rooms.open.every(r => ROOMS[r]) || new Set(s.rooms.open).size !== s.rooms.open.length) errs.push('комнаты');
  if (!isObj(s.gen) || !isInt(s.gen.n, 0, 1e7) || !Array.isArray(s.gen.list) || s.gen.list.length > 10 || s.gen.list.some(o => validateGenOrder(o))) errs.push('генератор заказов');
  if (!isObj(s.weekly) || !isInt(s.weekly.w, 0, 1e7) || !isInt(s.weekly.done, 0, 1)) errs.push('заказ недели');
  if (isObj(s.flags) && (!isInt(s.flags.tutorial, 0, 99) || !isInt(s.flags.expert || 0, 0, 1e6))) errs.push('флаги');
  // волна 1: свободная расстановка — точка опоры x, y в пределах комнаты 360×270, f — отражён (необязательно)
  const D = s.decor;
  if (!isObj(D) || !isObj(D.owned) || !Array.isArray(D.placed) || D.placed.length > CONFIG.room.maxPlaced * Object.keys(ROOMS).length
    || !Object.entries(D.owned).every(([k, v]) => DECOR[k] && isInt(v, 0, CONFIG.room.maxEach))
    || !D.placed.every(x => isObj(x) && DECOR[x.i] && isInt(x.x, 0, 360) && isInt(x.y, 0, 270) && ROOMS[x.r] && (!('f' in x) || x.f === 1) && !('c' in x))
    || Object.keys(ROOMS).some(r => D.placed.filter(x => x.r === r).length > CONFIG.room.maxPlaced)
    || !Object.keys(DECOR).every(k => D.placed.filter(x => x.i === k).length <= (D.owned[k] || 0))) errs.push('декор');
  if (!isObj(s.rel) || Object.keys(s.rel).length > 20000 || !Object.entries(s.rel).every(([k, v]) => /^[a-z0-9_-]{1,32}\|[a-z0-9_-]{1,32}$/i.test(k) && isInt(v, -20, 20))) errs.push('отношения');
  if (!isObj(s.casino) || typeof s.casino.free !== 'string' || s.casino.free.length > 12 || !isInt(s.casino.spins || 0, 0, 1e9)) errs.push('казино');
  if (!isObj(s.town) || !isNum(s.town.at, 0, 1e14) || (s.town.open != null && (!Array.isArray(s.town.open) || !s.town.open.every(b => BUILDING_SLOTS[b])))) errs.push('город');
  if (!isNum(s.lastExport, 0, 1e14) || !isNum(s.lastBackupReminder || 0, 0, 1e14)) errs.push('резервный код');
  if (!isObj(s.items) || Object.keys(s.items).length > 50 || !Object.entries(s.items).every(([k, v]) => ITEMS[k] && isInt(v, 0, 9999))) errs.push('кладовка');
  if (typeof s.ageDay !== 'string' || s.ageDay.length > 12) errs.push('день возраста');
  if (!isObj(s.fish) || !isObj(s.fish.bag) || !isObj(s.fish.seen) || !isInt(s.fish.n || 0, 0, 1e7) || !Object.entries(s.fish.bag).every(([k, v]) => FISH[k] && isInt(v, 0, 9999))
    || !Object.entries(s.fish.seen).every(([k, v]) => FISH[k] && isNum(v, 0, 1e14))) errs.push('рыбалка');
  if (!isObj(s.guide) || !isObj(s.guide.seen) || !isObj(s.guide.read) || !Object.entries(s.guide.seen).every(([k, v]) => GUIDE_BUILDINGS[k] && isInt(v, 0, 1e14))
    || !Object.entries(s.guide.read).every(([k, v]) => GUIDE_IDS.includes(k) && isInt(v, 0, 1e14))) errs.push('путеводитель');
  if (!isObj(s.dyn) || !isInt(s.dyn.xp, 0, 1e7) || !isObj(s.dyn.got) || !Object.entries(s.dyn.got).every(([k, v]) => MYTHS[k] && typeof v === 'string' && v.length <= 32) || ('rw' in s.dyn && !isInt(s.dyn.rw, 0, 99))) errs.push('династия');
  if (isObj(s.cats) && Object.values(s.cats).filter(c => isObj(c) && c.myth).length > MYTH_IDS.length) errs.push('мифические коты');
  if (!isObj(s.match) || !isInt(s.match.best, 0, 1e9) || !isInt(s.match.games || 0, 0, 1e7) || !isObj(s.match.lv) || !Object.entries(s.match.lv).every(([k, v]) => /^\d{1,2}$/.test(k) && +k < MATCH.levels.length && isInt(v, 0, 1e9))) errs.push('три в ряд');
  if (isObj(s.flags) && s.flags.dev != null && !isInt(s.flags.dev, 0, 1)) errs.push('режим разработчика');
  if (isObj(s.casino) && (!isInt(s.casino.again || 0, 0, 999) || !isInt(s.casino.slotFree || 0, 0, 999) || !isInt(s.casino.guests || 0, 0, 1e7))) errs.push('казино');
  if (s.w3 != null && !(typeof W3 !== 'undefined' && W3.valid(s.w3))) errs.push('выставки и экспедиции');
  if (typeof Garden !== 'undefined' && !Garden.valid(s.garden)) errs.push('сад'); // этап 5
  if (typeof TownDecor !== 'undefined' && !TownDecor.valid(s.tdeco)) errs.push('украшения города');
  if (typeof Ach !== 'undefined' && !Ach.valid(s.ach)) errs.push('достижения'); // этап 6
    if (typeof Feed !== 'undefined' && !Feed.valid(s.feed)) errs.push('лента «Что готово»'); // Ядро 2 if (typeof Dream !== 'undefined' && !Dream.valid(s.dream)) errs.push('мечта заводчика'); // Ядро 6 if (typeof Detective !== 'undefined' && !Detective.valid(s.det)) errs.push('детектив генов'); // Ядро 7 
  if (typeof MyBreeds !== 'undefined' && !MyBreeds.valid(s.mybreeds)) errs.push('свои породы'); // Ядро 8 if (typeof CityGate !== 'undefined' && !CityGate.valid(s.cg)) errs.push('открытие города'); // Ядро 9 if (typeof Lab !== 'undefined' && !Lab.valid(s.lab)) errs.push('лаборатория'); // Ядро 10
  if (isObj(s.dyn) && ((s.dyn.pr != null && !isInt(s.dyn.pr, 0, 99)) || (s.dyn.prAt != null && !isNum(s.dyn.prAt, 0, 1e14)))) errs.push('новая династия'); if (isObj(s.dyn) && typeof LevelChoice !== 'undefined' && !LevelChoice.valid(s.dyn.pk)) errs.push('выбор наград'); // Ядро 5
  if (isObj(s.settings) && s.settings.advGen != null && s.settings.advGen !== true) errs.push('режим генетики'); if (isObj(s.settings) && s.settings.fastBirth != null && s.settings.fastBirth !== true) errs.push('быстрое рождение'); // Ядро 3
  if (s.play != null && !(typeof Play !== 'undefined' && Play.valid(s.play))) errs.push('игровой дворик'); // этап 4 // этап 3: необязательное поле, строгая проверка
  // этап 2: незаконченные партии «Мурджека» и «Кота на шкафу», история падений — необязательные поля, строго по схеме
  if (isObj(s.casino) && ((s.casino.jack != null && !(isObj(s.casino.jack) && isInt(s.casino.jack.bet, 1, 1000) && Array.isArray(s.casino.jack.p) && Array.isArray(s.casino.jack.d) && s.casino.jack.p.length <= 12 && s.casino.jack.d.length <= 12 && s.casino.jack.p.concat(s.casino.jack.d).every(c => Jack.valid(c))))
    || (s.casino.crash != null && !(isObj(s.casino.crash) && isInt(s.casino.crash.bet, 1, 1000) && isNum(s.casino.crash.at, 1, 50)))
    || (s.casino.crashHist != null && !(Array.isArray(s.casino.crashHist) && s.casino.crashHist.length <= 10 && s.casino.crashHist.every(x => isNum(x, 1, 50)))))) errs.push('казино');
  if (s.hol != null && !(isObj(s.hol) && (s.hol.gift == null || (typeof s.hol.gift === 'string' && s.hol.gift.length <= 12))
    && (s.hol.season == null || (typeof s.hol.season === 'string' && /^\d{4}$/.test(s.hol.season))) && (s.hol.n == null || isInt(s.hol.n, 0, 99)))) errs.push('праздник');
  // волна 2: жизнь районов (необязательное поле): сутки, купленный сегодня товар ярмарки, награды за сценки
  if (s.city != null && !(isObj(s.city) && isInt(s.city.d, 0, 1e7) && Array.isArray(s.city.fair) && s.city.fair.length <= 3 && s.city.fair.every(k => isInt(k, 0, 2)) && isInt(s.city.n, 0, 99))) errs.push('районы города');
  if (isObj(s.settings) && s.settings.holiday != null && s.settings.holiday !== false) errs.push('праздничное оформление');
  if (isObj(s.settings) && s.settings.dayMode != null && !isPhase(s.settings.dayMode)) errs.push('время суток');
  if (isObj(s.settings) && s.settings.gfx != null && s.settings.gfx !== 'nice' && s.settings.gfx !== 'eco') errs.push('качество графики');
  if (!isObj(s.custom) || !Array.isArray(s.custom.got) || s.custom.got.length > 500 || !s.custom.got.every(x => typeof x === 'string' && x.length <= 60)) errs.push('свои коты');
  return errs;
}

/* Миграции общего сохранения: SAVE_MIGRATIONS[v] переводит версию v → v+1.
   Миграции генома: GENOME_MIGRATIONS[v] переводит генотип кота v → v+1 (переименования/новые гены). */
const SAVE_MIGRATIONS = {
  // v0 — формат прототипа без поля saveVersion (cats — массивом). Нужен и как пример цепочки.
  0: s => { const n = newState(); n.coins = isNum(s.coins, 0, 1e9) ? s.coins : n.coins;
    n.created = isNum(s.created, 0, 1e14) ? s.created : n.created;
    for (const c of (Array.isArray(s.cats) ? s.cats : [])){
      const cat = Cats.make({ g: c.genes, name: c.name, seed: c.seed }); n.cats[cat.id] = cat; }
    n.saveVersion = 0; n.genomeVersion = isInt(s.genomeVersion, 1, 99) ? s.genomeVersion : 1; return n; },
};
SAVE_MIGRATIONS[1] = s => { s.puzzles = {}; s.orders = {}; if (!isObj(s.flags)) s.flags = {}; s.flags.tutorial = 0; s.flags.expert = 0; return s; };
// v2 → v3 (этап 4): бродячие коты, генератор заказов, странный заказ недели. Старые коты, звёзды и заказы не трогаем.
SAVE_MIGRATIONS[2] = s => { s.strays = { at:0, list:[] }; s.gen = { n:0, list:[] }; s.weekly = { w:0, done:0 }; return s; };
// v3 → v4 (этап 5): счётчик компаний бродяг для редких гостей. Коты, звёзды и заказы не меняются.
SAVE_MIGRATIONS[3] = s => { if (isObj(s.strays)) s.strays.n = 0; return s; };
// v4 → v5 (этап 6): декор питомника, отношения котов, касса города. Коты, работа в городе, звёзды и заказы не меняются.
SAVE_MIGRATIONS[4] = s => { s.decor = { owned:{}, placed:[] }; s.rel = {}; s.town = { at: Date.now() }; return s; };
// v5 → v6 (этап 7): дата последнего резервного кода, учёт приехавших «своих котов», линия от котов друзей у потомков гостей.
SAVE_MIGRATIONS[5] = s => { s.lastExport = 0; s.lastBackupReminder = isNum(s.lastBackupReminder, 0, 1e14) ? s.lastBackupReminder : 0; s.custom = { got:[] };
  const cats = isObj(s.cats) ? s.cats : {}, line = (c, seen) => { if (!c || !Array.isArray(c.parents) || seen.has(c.id)) return null; seen.add(c.id); let best = null;
    for (const pid of c.parents){ const p = cats[pid]; if (!p) continue;
      const f = p.home === 'guest' ? { n: String(p.name), o: String(p.owner || 'друг'), d: 1 } : (x => x && { ...x, d: x.d + 1 })(line(p, seen));
      if (f && (!best || f.d < best.d)) best = f; }
    return best; };
  for (const c of Object.values(cats)){ const f = line(c, new Set()); if (f && f.d <= 99) c.fa = { n: f.n.slice(0, CONFIG.limits.name), o: f.o.slice(0, CONFIG.limits.owner), d: f.d }; }
  return s; };
// v6 → v7 (дополнение 1): места в доме, комнаты, «у порога». Никого не выселяем и ничего не удаляем.
//   Старый декор — в первую комнату (Гостиная). Котов, которые гуляли по городу без работы, распределяем по свободным
//   рабочим местам; кому места не хватило — остаётся гулять, как раньше («старожилы»).
SAVE_MIGRATIONS[6] = s => {
  const D = isObj(s.decor) ? s.decor : (s.decor = { owned:{}, placed:[] });
  if (Array.isArray(D.placed)) D.placed = D.placed.map(p => isObj(p) ? { ...p, r: 'living' } : p);
  s.wait = []; s.rooms = { open:['living'] }; s.album = []; if (isObj(s.town)) s.town.open = []; s.casino = { free:'', spins:0 };
  const cats = isObj(s.cats) ? Object.values(s.cats) : [], busy = b => cats.filter(c => c.home === 'town' && c.job === b).length;
  for (const c of cats) if (c && c.home === 'town' && !c.job){
    const b = Object.keys(BUILDING_SLOTS).filter(b => !BUILDING_LOCKS[b] && busy(b) < BUILDING_SLOTS[b]).sort((x, y) => (busy(x) - BUILDING_SLOTS[x]) - (busy(y) - BUILDING_SLOTS[y]))[0];
    if (b) c.job = b; }
  if (isNum(s.created, 0, 1e14)) s.day = Math.max(1, Math.min(1e6, Math.floor((Date.now() - s.created) / 864e5) + 1));
  return s; };
// v7 → v8 (дополнение 2): новые поля без потерь. Возраст старых котов — задним числом по их помётам и заказам
//   (помёт = группа котят одной пары, родившихся в одну минуту; заказы — по записям S.orders с именем кота и по работе в городе).
SAVE_MIGRATIONS[7] = s => {
  s.items = {}; s.ageDay = ''; s.fish = { bag:{}, seen:{}, n:0 }; s.match = { best:0, lv:{}, games:0 }; s.dyn = { xp: Dynasty.retro(s), got:{} }; s.guide = { seen: Guide.retroSeen(s), read:{} }; if (isObj(s.flags)) s.flags.dev = 0; if (isObj(s.casino)){ s.casino.again = 0; s.casino.guests = 0; }
  const cats = isObj(s.cats) ? s.cats : {}, litters = {};
  for (const k of Object.values(cats)) if (isObj(k) && Array.isArray(k.parents) && k.parents.length === 2){
    const key = k.parents.slice().sort().join('|') + '@' + Math.floor((Number(k.born) || 0) / 60000); litters[key] = k.parents; }
  const lt = {}; for (const ps of Object.values(litters)) for (const p of ps) if (p) lt[p] = (lt[p] || 0) + 1;
  const byName = {}; for (const v of Object.values(isObj(s.orders) ? s.orders : {})) if (isObj(v) && typeof v.cat === 'string') byName[v.cat] = (byName[v.cat] || 0) + 1;
  for (const c of Object.values(cats)) if (isObj(c)){
    const l = Math.min(9999, lt[c.id] || 0); let o = Math.min(9999, byName[c.name] || 0); if (!o && c.home === 'town' && c.job) o = 1;
    if (l) c.lt = l; if (o) c.od = o; }
  return s; };
// v8 → v9 (волна 0): таблица опыта стала длиннее (25 → 50 уровней). Опыт пересчитывается так, чтобы уровень
//   и заполненность полоски остались прежними: игрок ничего не теряет и не перепрыгивает уровни.
const DYN_LEVELS_V8 = [0, 110, 223, 339, 458, 580, 705, 833, 964, 1098, 1235, 1375, 1518, 1664, 1813, 1965, 2120, 2278, 2439, 2603, 2770, 2940, 3113, 3289, 3468];
function dynXpV9(xp){ const O = DYN_LEVELS_V8, N = CONFIG.dynasty.levels; xp = isNum(xp, 0, 1e7) ? xp : 0;
  let L = 1; for (let i = 0; i < O.length; i++) if (xp >= O[i]) L = i + 1;
  if (L >= O.length) return Math.min(N[L] - 1, N[L - 1] + (xp - O[L - 1])); // сверх старого максимума — внутри того же уровня
  return Math.floor(N[L - 1] + (xp - O[L - 1]) / (O[L] - O[L - 1]) * (N[L] - N[L - 1])); }
// v9 → v10 (волна 1): декор из клеток 6×3 — в свободные координаты на те же места. Порядок и комнаты сохраняются.
SAVE_MIGRATIONS[9] = s => { const D = s.decor; if (isObj(D) && Array.isArray(D.placed)) D.placed = D.placed.map(p => { if (!isObj(p) || !isInt(p.c, 0, CONFIG.room.cols * CONFIG.room.rows - 1) || !DECOR[p.i]) return null; // испорченная запись — предмет просто остаётся в кладовке
    const q = Decor.cellPos(p.c, p.i); return { i: p.i, r: ROOMS[p.r] ? p.r : 'living', x: q.x, y: q.y }; }).filter(Boolean); return s; };
SAVE_MIGRATIONS[8] = s => { if (isObj(s.dyn)) s.dyn.xp = Math.min(1e7, Math.max(0, Math.floor(dynXpV9(s.dyn.xp)))); return s; };
/** Детерминированный генератор для миграции генома: зависит только от id (или seed) кота — повторная миграция даёт тот же результат. */
function keyRng(key){ const u8 = new TextEncoder().encode(String(key)); return mulberry32((fnv16(u8) * 65536 + fnv16(u8.reverse())) >>> 0); }
/** Добавить коту недостающие гены: аллели по частотам популяции, случайность — от id кота. Существующие гены не трогаем. */
function addMissingGenes(g, key){ const R = keyRng(key), out = { ...g };
  for (const gid of GENE_IDS) if (!Array.isArray(out[gid])){ const w = {};
    for (const a of Genetics.alleleIds(gid)) if (!GENES[gid].alleles[a].mutant) w[a] = GENES[gid].alleles[a].freq;
    out[gid] = [pickWeighted(w, R), pickWeighted(w, R)]; }
  return out; }
const GENOME_MIGRATIONS = {
  // 1 → 2 (этап 5): в таблицы добавлены новые мутантные аллели; старые генотипы остаются как есть.
  1: g => g,
  // 2 → 3 (дополнение 1): новые гены («Сильный», «Водоплавающий»). Старым котам — по частотам популяции, детерминированно от id.
  2: (g, key) => addMissingGenes(g, key),
};
function migrate(s){
  let v = isInt(s.saveVersion, 0, 999) ? s.saveVersion : 0;
  while (v < SAVE_VERSION){ const f = SAVE_MIGRATIONS[v]; if (!f) throw new Error('нет миграции с версии ' + v); s = f(s); v++; s.saveVersion = v; }
  let gv = isInt(s.genomeVersion, 1, 999) ? s.genomeVersion : 1;
  while (gv < GENOME_VERSION){ const f = GENOME_MIGRATIONS[gv]; if (!f) throw new Error('нет миграции генома с версии ' + gv);
    // все коты в сохранении: дома и в городе, бродяги, ждущие места
    const all = [...Object.values(s.cats || {}), ...((s.strays && Array.isArray(s.strays.list)) ? s.strays.list : []), ...(Array.isArray(s.wait) ? s.wait : [])];
    for (const c of all) if (isObj(c) && isObj(c.g)) c.g = f(c.g, c.id || c.seed); gv++; }
  s.genomeVersion = gv;
  return s;
}

const Save = {
  _t: 0, broken: false,
  readBackups(){ return [KEYS.backup1, KEYS.backup2].map(k => { try { const b = JSON.parse(localStorage.getItem(k)); return isObj(b) && typeof b.raw === 'string' ? b : null; } catch { return null; } }).filter(Boolean); },
  pushBackup(raw, reason){ if (!raw) return; try {
      const b1 = localStorage.getItem(KEYS.backup1); if (b1) localStorage.setItem(KEYS.backup2, b1);
      localStorage.setItem(KEYS.backup1, JSON.stringify({ at: Date.now(), reason, raw })); } catch (e) { console.warn('backup failed', e); } },
  /** Разобрать сырую строку сохранения: parse → проверка версии → миграции на копии → проверка целостности. */
  parseRaw(raw){
    // ключи __proto__ / constructor / prototype из чужих данных отбрасываются на любой глубине
    const safe = txt => JSON.parse(txt, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
    let s; try { s = safe(raw); } catch { return { error: TEXTS.saveBroken }; }
    if (!isObj(s) || !('cats' in s)) return { error: TEXTS.saveBroken }; // без котов это не сохранение — не подменяем им прогресс
    // без номера версии принимается только настоящий старый формат (v0: коты списком) — иначе это мусор, а не сохранение
    if (!('saveVersion' in s) ? !Array.isArray(s.cats) : !isInt(s.saveVersion, 0, 9999)) return { error: TEXTS.saveBroken };
    if (isInt(s.saveVersion, 0, 9999) && s.saveVersion > SAVE_VERSION) return { error: TEXTS.saveNewer, newer: true };
    if (isInt(s.genomeVersion, 0, 9999) && s.genomeVersion > GENOME_VERSION) return { error: TEXTS.saveNewer, newer: true };
    const needs = s.saveVersion !== SAVE_VERSION || s.genomeVersion !== GENOME_VERSION;
    try { if (needs) s = migrate(safe(raw)); } catch (e) { return { error: 'Не получилось обновить сохранение: ' + e.message }; }
    const errs = validateSave(s); if (errs.length) return { error: TEXTS.saveBroken + ' (' + errs.slice(0, 3).join('; ') + ')' };
    return { state: s, migrated: needs };
  },
  /** Загрузка при старте. Никогда не создаёт молча пустое сохранение поверх нечитаемого. */
  load(){
    let raw = null; try { raw = localStorage.getItem(KEYS.save); } catch {}
    if (raw === null){
      if (this.readBackups().length) return { recover: true, reason: 'Основное сохранение не найдено, но есть резервные копии.' };
      return { state: newState(), fresh: true };
    }
    const r = this.parseRaw(raw);
    if (r.error) return { recover: true, reason: r.error, newer: r.newer };
    const seen = r.state.updated; // когда игрок был в последний раз — для экрана «Пока тебя не было»
    if (r.migrated){ this.pushBackup(raw, 'перед обновлением формата'); this.writeState(r.state); }
    return { state: r.state, seen };
  },
  writeState(st){ st.updated = Date.now(); localStorage.setItem(KEYS.save, JSON.stringify(st)); },
  write(){ if (!S || this.broken) return; try { this.writeState(S); } catch (e) { UI.toast('Не удалось сохранить: в браузере мало места'); } },
  schedule(){ clearTimeout(this._t); this._t = setTimeout(() => this.write(), 400); },
  /** Сброс («Начать сначала»): резервная копия текущей игры, затем чистое состояние (настройки и имя остаются). */
  reset(){ let cur = null; try { cur = localStorage.getItem(KEYS.save); } catch {}
    this.write(); try { cur = localStorage.getItem(KEYS.save) || cur; } catch {}
    this.pushBackup(cur, 'перед «Начать сначала»'); const ns = newState(); ns.settings = { ...S.settings }; ns.playerName = S.playerName;
    S = ns; this.writeState(ns); this.broken = true; /* до перезагрузки ничего не перезапишет новое состояние */ return ns; },
  exportCode(){ return 'MURSAVE1.' + obfuscate(JSON.stringify(S), SAVE_KEY); },
  /** Восстановить резервную копию: сначала проверка, потом текущее сохранение уходит в резерв, потом запись. */
  restoreBackup(b){ const r = this.parseRaw(b.raw); if (r.error) throw new CodeError('Эта копия не читается: ' + r.error);
    let cur = null; try { cur = localStorage.getItem(KEYS.save); } catch {}
    if (cur !== b.raw) this.pushBackup(cur, 'перед восстановлением'); this.writeState(r.state); return r.state; },
  /** Импорт кода сохранения: проверка целиком, затем резервная копия текущего, затем запись. */
  importCode(code){
    code = String(code || '').replace(/\s+/g, '');
    if (code.length > CONFIG.limits.saveCode) throw new CodeError('Код слишком длинный.');
    if (!code.startsWith('MURSAVE1.')) throw new CodeError('Это не код сохранения Мурграда.');
    const r = this.parseRaw(deobfuscate(code.slice(9), SAVE_KEY));
    if (r.error) throw new CodeError(r.error);
    let cur = null; try { cur = localStorage.getItem(KEYS.save); } catch {}
    this.pushBackup(cur, 'перед импортом');
    this.writeState(r.state); return r.state;
  },
};

/* Код кота: только то, что нужно другу. Знания игрока НЕ передаются. */
const CatCode = {
  encode(cat){
    const ped = p => { const c = p && Cats.get(p); return c ? { n: c.name, o: c.owner || '' } : null; };
    const payload = { v: CODE_VERSION, gv: GENOME_VERSION, n: cat.name, s: cat.seed, g: cat.g, c: cat.char, q: cat.quirk,
      o: cat.owner || S.playerName || 'друг', p: cat.parents ? [ped(cat.parents[0]), ped(cat.parents[1])] : (cat.ped || null) };
    if (cat.fa) payload.f = { n: cat.fa.n, o: cat.fa.o, d: cat.fa.d };
    if (cat.joke) payload.j = cat.joke;
    if (cat.dev) payload.d = 1; // дополнение 2: тестовый кот из режима разработчика — друзья видят 🛠
    if (cat.myth) payload.m = cat.myth;
    { const mb = typeof MyBreeds !== 'undefined' ? MyBreeds.ofCat(cat) : null; if (mb) payload.b = { n: mb.n, t: mb.t }; } // Ядро 8: своя порода — только название и видимые признаки // мифический кот уезжает в гости обычным производителем (облик остаётся у владельца)
    return 'MUR1.' + obfuscate(JSON.stringify(payload), CAT_KEY);
  },
  /** Возвращает проверенный payload или бросает CodeError с вежливым текстом. */
  decode(code){
    code = String(code || '').replace(/\s+/g, '');
    if (code.length > CONFIG.limits.catCode) throw new CodeError('Код слишком длинный для кота.');
    if (!code.startsWith('MUR1.')) throw new CodeError('Это не код кота из Мурграда.');
    let p; try { p = JSON.parse(deobfuscate(code.slice(5), CAT_KEY)); } catch (e) { throw e instanceof CodeError ? e : new CodeError('Код повреждён.'); }
    if (!isObj(p) || !isInt(p.v, 1, CODE_VERSION)) throw new CodeError('Этот код из более новой версии игры.');
    if (!isInt(p.gv, 1, GENOME_VERSION)) throw new CodeError('Кот из более новой версии игры — обнови страницу.');
    let g = p.g;
    try { for (let gv = p.gv; gv < GENOME_VERSION; gv++) g = GENOME_MIGRATIONS[gv](isObj(g) ? g : {}, 'code:' + p.s); } catch { throw new CodeError('Не получилось обновить кота до новой версии.'); }
    const ge = validateGenotype(g); if (ge) throw new CodeError('В коде странный кот: ' + ge + '.');
    if (!isInt(p.s, 0, 4294967295)) throw new CodeError('Код повреждён.');
    if (!CHARACTERS.some(x => x.id === p.c) || !isInt(p.q, 0, QUIRKS.length - 1)) throw new CodeError('Код повреждён.');
    const name = sanitizeText(p.n, CONFIG.limits.name); if (!name) throw new CodeError('У кота нет имени.');
    const ped = x => isObj(x) ? { n: sanitizeText(x.n, CONFIG.limits.name), o: sanitizeText(x.o, CONFIG.limits.owner) } : null;
    const fa = isObj(p.f) && isInt(p.f.d, 1, 98) ? { n: sanitizeText(p.f.n, CONFIG.limits.name) || 'кот', o: sanitizeText(p.f.o, CONFIG.limits.owner) || 'друг', d: p.f.d } : null;
    return { name, seed: p.s, g: { ...g }, char: p.c, quirk: p.q, owner: sanitizeText(p.o, CONFIG.limits.owner) || 'друг',
      pedigree: Array.isArray(p.p) ? [ped(p.p[0]), ped(p.p[1])] : null, fa, joke: sanitizeText(p.j, CONFIG.limits.note) || null,
      breed: isObj(p.b) ? { n: sanitizeText(p.b.n, 24), t: isObj(p.b.t) ? Object.fromEntries(Object.entries(p.b.t).slice(0, 5).filter(([g, v]) => Object.prototype.hasOwnProperty.call(GENES, g) && typeof v === 'string' && Genetics.phenoIds(g).includes(v))) : {} } : null,
      dev: p.d === 1, myth: typeof p.m === 'string' && /^[a-z]{1,12}$/.test(p.m) ? p.m : null };
  },
};

/* =====================================================================
   5. ГЕНЕРАТОР КОТОВ SVG (drawCat)
   Вход: ФЕНОТИП (не генотип) + seed + характер. Одинаковый вход → одинаковая картинка.
   Строит строку SVG только из чисел и цветов из таблиц (никакого пользовательского текста).
   ===================================================================== */
let _catUid = 0;
