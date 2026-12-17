/* =====================================================================
   4. СОХРАНЕНИЯ, ВЕРСИИ, МИГРАЦИИ, КОДЫ, БЕЗОПАСНЫЙ ИМПОРТ
   ===================================================================== */
class CodeError extends Error {}
function sanitizeText(s, max){ return String(s == null ? '' : s).replace(/[\u0000-\u001F\u007F\u2028\u2029]/g, ' ').trim().slice(0, max); }
function fnv16(u8){ let h = 0x811c9dc5; for (const b of u8){ h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return (h ^ (h >>> 16)) & 0xffff; }
function bytesToB64u(u8){ let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function b64uToBytes(str){ if (!/^[A-Za-z0-9_-]*$/.test(str)) throw new CodeError(Tr('В коде есть лишние символы. Скопируй его целиком ещё раз.'));
  str = str.replace(/-/g, '+').replace(/_/g, '/'); while (str.length % 4) str += '=';
  let bin; try { bin = atob(str); } catch { throw new CodeError(Tr('Код повреждён.')); }
  const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return u8; }
/* Запутывание (не шифрование): разворот байтов + XOR с сидированным потоком + контрольная сумма. */
function obfBytes(src, key){ const n = src.length, out = new Uint8Array(n + 2), r = mulberry32(key ^ n);
  for (let i = 0; i < n; i++) out[i] = src[n - 1 - i] ^ ((r() * 256) | 0);
  const h = fnv16(src); out[n] = h >> 8; out[n + 1] = h & 255; return bytesToB64u(out); }
function deobfBytes(code, key){ const b = b64uToBytes(code); if (b.length < 3) throw new CodeError(Tr('Код слишком короткий.'));
  const n = b.length - 2, r = mulberry32(key ^ n), src = new Uint8Array(n);
  for (let i = 0; i < n; i++) src[n - 1 - i] = b[i] ^ ((r() * 256) | 0);
  if (fnv16(src) !== ((b[n] << 8) | b[n + 1])) throw new CodeError(Tr('Код повреждён — проверь, что он скопирован целиком.'));
  return src; }
function utf8(src){ try { return new TextDecoder('utf-8', { fatal:true }).decode(src); } catch { throw new CodeError(Tr('Код повреждён.')); } }
function obfuscate(str, key){ return obfBytes(new TextEncoder().encode(str), key); }
function deobfuscate(code, key){ return utf8(deobfBytes(code, key)); }
/* Правки 4.2: сжатие кода сохранения (MURSAVE2) — встроенные CompressionStream / DecompressionStream браузера, без библиотек. */
const Pack = {
  ok(){ return typeof CompressionStream === 'function' && typeof DecompressionStream === 'function' && typeof Response === 'function' && typeof Blob === 'function'; },
  async deflate(u8){ const s = new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate-raw')); return new Uint8Array(await new Response(s).arrayBuffer()); },
  /** Распаковка с пределом размера: «бомба» из маленького кода не раздует память. */
  async inflate(u8, max = 30e6){ const rd = new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), parts = []; let n = 0;
    try { for (;;){ const { done, value } = await rd.read(); if (done) break; n += value.length; if (n > max){ try { rd.cancel(); } catch {} throw new CodeError(Tr('Код слишком большой.')); } parts.push(value); } }
    catch (e) { throw e instanceof CodeError ? e : new CodeError(Tr('Код повреждён — проверь, что он скопирован целиком.')); }
    const out = new Uint8Array(n); let o = 0; for (const p of parts){ out.set(p, o); o += p.length; } return out; },
};
const CAT_KEY = 0x4D555231, SAVE_KEY = 0x53415645;

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const isNum = (v, lo, hi) => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi;

/** Проверка генотипа по таблицам: все гены на месте, все аллели существуют, лишних генов нет. */
function validateGenotype(g){
  if (!isObj(g)) return Tr('нет генома');
  for (const k of Object.keys(g)) if (!GENES[k]) return Tr(`неизвестный ген «{a}»`, { a: String(k).slice(0, 20) });
  for (const gid of GENE_IDS){ const p = g[gid];
    if (!Array.isArray(p) || p.length !== 2) return Tr(`ген {gid}: нужны две ячейки`, { gid });
    if (!Genetics.isAllele(gid, p[0]) || !Genetics.isAllele(gid, p[1])) return Tr(`ген {gid}: неизвестный аллель`, { gid }); }
  return null;
}
function validateCatRecord(c){
  if (!isObj(c)) return Tr('кот — не объект');
  if (typeof c.id !== 'string' || !/^[a-z0-9_-]{1,32}$/i.test(c.id)) return Tr('плохой id кота');
  if (typeof c.name !== 'string' || !c.name || c.name.length > CONFIG.limits.name) return Tr('плохое имя');
  if (!isInt(c.seed, 0, 4294967295)) return Tr('плохой seed');
  const ge = validateGenotype(c.g); if (ge) return ge;
  if (!CHARACTERS.some(x => x.id === c.char)) return Tr('неизвестный характер');
  if (!isInt(c.quirk, 0, QUIRKS.length - 1)) return Tr('неизвестная причуда');
  if (!isNum(c.born, 0, 1e14) || !isNum(c.grownAt, 0, 1e14) || !isInt(c.gen, 0, 9999)) return Tr('плохие числа');
  if (c.parents !== null && !(Array.isArray(c.parents) && c.parents.length === 2 && c.parents.every(p => p === null || typeof p === 'string'))) return Tr('плохие родители');
  if (c.owner !== null && (typeof c.owner !== 'string' || c.owner.length > CONFIG.limits.owner)) return Tr('плохой хозяин');
  if (!['house', 'town', 'retired', 'guest'].includes(c.home)) return Tr('плохое место жительства');
  if (!isObj(c.know)) return Tr('плохие знания');
  for (const gid of Object.keys(c.know)){ const k = c.know[gid];
    if (!GENES[gid] || !isObj(k) || !Array.isArray(k.a) || k.a.length > 2 || !k.a.every(a => Genetics.isAllele(gid, a))) return Tr('плохие знания');
    if (!containsMultiset(c.g[gid], k.a)) return Tr('знания противоречат генам'); }
  if (c.job != null && !BUILDINGS[c.job]) return Tr('плохая работа');
  if (c.brd != null && (typeof MyBreeds === 'undefined' || !isObj(c.brd) || typeof c.brd.n !== 'string' || !c.brd.n || c.brd.n.length > 24 || !MyBreeds.validT(c.brd.t))) return Tr('плохая порода друга'); // Ядро 8
  if (!Array.isArray(c.tags) || c.tags.length > 20 || !c.tags.every(t => typeof t === 'string' && t.length <= 20)) return Tr('плохие теги');
  // этап 7: родословная гостя (имена из кода), линия от кота друга, шутка
  const nm = x => x === null || (isObj(x) && typeof x.n === 'string' && x.n.length <= CONFIG.limits.name && typeof x.o === 'string' && x.o.length <= CONFIG.limits.owner);
  if (c.ped != null && !(Array.isArray(c.ped) && c.ped.length === 2 && c.ped.every(nm))) return Tr('плохая родословная гостя');
  if (c.fa != null && !(isObj(c.fa) && nm(c.fa) && isInt(c.fa.d, 1, 99))) return Tr('плохая линия друга');
  if (c.joke != null && (typeof c.joke !== 'string' || c.joke.length > CONFIG.limits.note)) return Tr('плохая подпись');
  if (c.wait != null && !['gift', 'casino', 'stray'].includes(c.wait)) return Tr('плохое ожидание');
  if (c.room != null && !ROOMS[c.room]) return Tr('плохая комната');
  if (c.groomed != null && !isNum(c.groomed, 0, 1e14)) return Tr('плохой уход');
  if (c.acc != null && !(GROOM.acc[c.acc] && c.acc !== 'none')) return Tr('плохое украшение');
  if (c.hol != null && !Holiday.HATS[c.hol]) return Tr('плохой праздничный наряд');
  // дополнение 2: возраст (счётчики событий), пометка режима разработчика, мифический кот и его потомки
  for (const k of ['lt', 'od', 'dy']) if (c[k] != null && !isInt(c[k], 0, 9999)) return Tr('плохой возраст');
  if (c.dev != null && c.dev !== 1) return Tr('плохая пометка');
  if (c.myth != null && !(typeof MYTHS !== 'undefined' && MYTHS[c.myth])) return Tr('плохой мифический кот');
  if (c.mythOf != null && !(typeof c.mythOf === 'string' && /^[a-z]{1,12}$/.test(c.mythOf))) return Tr('плохая отметка предка');
  if (c.sex != null && c.sex !== 'm' && c.sex !== 'f') return Tr('плохой пол'); // этап 6
  return null;
}
/** Проверка заказа из генератора: только известные гены, варианты, поля и жители. */
function validateGenOrder(o){
  if (!isObj(o) || typeof o.id !== 'string' || !/^gen_\d{1,7}$/.test(o.id)) return 'id';
  if (o.type !== 'breed' && o.type !== 'puzzle') return Tr('тип');
  if (!isObj(o.need) || !Object.keys(o.need).length || Object.keys(o.need).length > 4) return Tr('признаки');
  for (const [g, v] of Object.entries(o.need)) if (!GENES[g] || !Genetics.phenoIds(g).includes(v)) return Tr('признак');
  if (o.type === 'puzzle' && (!LEVELS[o.level] || LEVELS[o.level].pair || LEVELS[o.level].rule)) return Tr('поле');
  if (!isInt(o.who, 0, RESIDENTS.length - 1) || !isInt(o.reward, 0, 1000)) return Tr('числа');
  if (o.gift != null && !['cat', 'stray'].includes(o.gift)) return Tr('подарок');
  return null;
}
const ALBUM_KINDS = ['birth', 'home', 'work', 'groom', 'retire', 'guest', 'casino', 'fish', 'match', 'myth', 'level', 'show', 'trip', 'dream', 'project']; // этап 3: выставки и экспедиции; правки 6: открытка «Проект готов»
const ALBUM_LABELS = { dream:Tr('Мечта заводчика'), birth:Tr('Рождение'), home:Tr('Заселение'), work:Tr('Работа в городе'), groom:Tr('Уход'), retire:Tr('Пенсия'), guest:Tr('Гость'), casino:Tr('Казино'),
  fish:Tr('Рыбалка'), match:Tr('«Кошачьи сокровища»'), myth:Tr('Мифический кот'), level:Tr('Династия'), show:Tr('Выставка'), trip:Tr('Экспедиция'), project:Tr('Городской проект') };
function validAlbumEntry(e){
  if (!isObj(e) || !ALBUM_KINDS.includes(e.k) || !isNum(e.at, 0, 1e14) || typeof e.id !== 'string' || e.id.length > 32) return false;
  if (typeof e.n !== 'string' || e.n.length > CONFIG.limits.name || !isInt(e.s, 0, 4294967295) || !CHARACTERS.some(x => x.id === e.c)) return false;
  if (e.m != null && !MYTHS[e.m]) return false;
  if (!(RARITY.tiers.some(t => t.id === e.t) || e.t === 'mythic') || typeof e.note !== 'string' || e.note.length > 160 || !isObj(e.ph)) return false;
  if (e.nk != null && !(typeof e.nk === 'string' && e.nk.length <= 200 && isObj(e.np) && Object.keys(e.np).length <= 8 && Object.entries(e.np).every(([x, y]) => /^\w{1,12}$/.test(x) && !['__proto__', 'constructor', 'prototype'].includes(x) && (typeof y === 'string' && y.length <= 80 || typeof y === 'number' && Number.isFinite(y))))) return false; // перевод: ключ фразы и параметры
  if (e.nk == null && e.np != null) return false;
  return GENE_IDS.every(g => typeof e.ph[g] === 'string' && Genetics.phenoIds(g).includes(e.ph[g])) && Object.keys(e.ph).length === GENE_IDS.length;
}
function validateSave(s){
  const errs = [];
  if (!isObj(s)) return [/*ru*/'сохранение — не объект'];
  if (s.saveVersion !== SAVE_VERSION) errs.push(/*ru*/'версия сохранения');
  if (s.genomeVersion !== GENOME_VERSION) errs.push(/*ru*/'версия генома');
  if (!isNum(s.coins, 0, 1e9)) errs.push(/*ru*/'монеты');
  if (!isInt(s.day, 1, 1e6)) errs.push(/*ru*/'день');
  if (!isObj(s.cats) || Object.keys(s.cats).length > CONFIG.limits.cats) errs.push(/*ru*/'коты');
  else for (const [id, c] of Object.entries(s.cats)){ const e = validateCatRecord(c); if (e || c.id !== id){ errs.push(/*ru*/`кот ${String(id).slice(0, 12)}: ${e || 'id'}`); if (errs.length > 5) break; } }
  if (!isObj(s.notebook)) errs.push(/*ru*/'блокнот');
  else for (const [cid, n] of Object.entries(s.notebook)){ if (!isObj(n)){ errs.push(/*ru*/'блокнот'); break; }
    for (const [gid, h] of Object.entries(n)) if (!GENES[gid] || !isObj(h) || !Genetics.isAllele(gid, h.a) || (h.note != null && (typeof h.note !== 'string' || h.note.length > CONFIG.limits.note)) || (h.c != null && h.c !== 1) || (h.p != null && !isNum(h.p, 0, 1))){ errs.push(/*ru*/'гипотеза'); break; } }
  if (!isObj(s.codex) || !isObj(s.settings) || !isObj(s.flags)) errs.push(/*ru*/'разделы');
  else for (const k of ['music', 'sfx']) if (!isNum(s.settings[k], 0, 1)) errs.push(/*ru*/'громкость');
  if (typeof s.playerName !== 'string' || s.playerName.length > CONFIG.limits.owner) errs.push(/*ru*/'имя игрока');
  if (!isObj(s.puzzles) || !Object.entries(s.puzzles).every(([k, v]) => LEVELS[k] && isObj(v) && isInt(v.stars, 0, 3))) errs.push(/*ru*/'головоломки');
  if (!isObj(s.orders) || !Object.entries(s.orders).every(([k, v]) => (ORDERS.some(o => o.id === k) || Holiday.ORDERS.some(o => o.id === k) || /^(gen_\d{1,7}|cus_[a-z0-9]{1,8})$/.test(k)) && isObj(v) && isNum(v.at, 0, 1e14))) errs.push(/*ru*/'заказы');
  if (!isObj(s.strays) || !isNum(s.strays.at, 0, 1e14) || !Array.isArray(s.strays.list) || s.strays.list.length > 6 || !isInt(s.strays.n || 0, 0, 1e7) || s.strays.list.some(c => validateCatRecord(c))) errs.push(/*ru*/'бродячие коты');
  if (!Array.isArray(s.album) || s.album.length > CONFIG.albumMax || !s.album.every(validAlbumEntry)) errs.push(/*ru*/'альбом');
  if (!Array.isArray(s.wait) || s.wait.length > CONFIG.waitMax || s.wait.some(c => validateCatRecord(c) || (s.cats && s.cats[c.id]))) errs.push(/*ru*/'коты у порога');
  if (!isObj(s.rooms) || !Array.isArray(s.rooms.open) || !s.rooms.open.length || s.rooms.open.length > 20 || !s.rooms.open.every(r => ROOMS[r]) || new Set(s.rooms.open).size !== s.rooms.open.length) errs.push(/*ru*/'комнаты');
  if (!isObj(s.gen) || !isInt(s.gen.n, 0, 1e7) || !Array.isArray(s.gen.list) || s.gen.list.length > 10 || s.gen.list.some(o => validateGenOrder(o))) errs.push(/*ru*/'генератор заказов');
  if (!isObj(s.weekly) || !isInt(s.weekly.w, 0, 1e7) || !isInt(s.weekly.done, 0, 1)) errs.push(/*ru*/'заказ недели');
  if (isObj(s.flags) && (!isInt(s.flags.tutorial, 0, 99) || !isInt(s.flags.expert || 0, 0, 1e6))) errs.push(/*ru*/'флаги');
  // волна 1: свободная расстановка — точка опоры x, y в пределах комнаты 360×270, f — отражён (необязательно)
  const D = s.decor;
  if (!isObj(D) || !isObj(D.owned) || !Array.isArray(D.placed) || D.placed.length > CONFIG.room.maxPlaced * Object.keys(ROOMS).length
    || !Object.entries(D.owned).every(([k, v]) => DECOR[k] && isInt(v, 0, CONFIG.room.maxEach))
    || !D.placed.every(x => isObj(x) && DECOR[x.i] && isInt(x.x, 0, 360) && isInt(x.y, 0, 270) && ROOMS[x.r] && (!('f' in x) || x.f === 1) && !('c' in x))
    || Object.keys(ROOMS).some(r => D.placed.filter(x => x.r === r).length > CONFIG.room.maxPlaced)
    || !Object.keys(DECOR).every(k => D.placed.filter(x => x.i === k).length <= (D.owned[k] || 0))) errs.push(/*ru*/'декор');
  if (!isObj(s.rel) || Object.keys(s.rel).length > 20000 || !Object.entries(s.rel).every(([k, v]) => /^[a-z0-9_-]{1,32}\|[a-z0-9_-]{1,32}$/i.test(k) && isInt(v, -20, 20))) errs.push(/*ru*/'отношения');
  if (!isObj(s.casino) || typeof s.casino.free !== 'string' || s.casino.free.length > 12 || !isInt(s.casino.spins || 0, 0, 1e9)) errs.push(/*ru*/'казино');
  if (!isObj(s.town) || !isNum(s.town.at, 0, 1e14) || (s.town.open != null && (!Array.isArray(s.town.open) || !s.town.open.every(b => BUILDING_SLOTS[b])))) errs.push(/*ru*/'город');
  if (!isNum(s.lastExport, 0, 1e14) || !isNum(s.lastBackupReminder || 0, 0, 1e14)) errs.push(/*ru*/'резервный код');
  if (!isObj(s.items) || Object.keys(s.items).length > 50 || !Object.entries(s.items).every(([k, v]) => ITEMS[k] && isInt(v, 0, 9999))) errs.push(/*ru*/'кладовка');
  if (typeof s.ageDay !== 'string' || s.ageDay.length > 12) errs.push(/*ru*/'день возраста');
  if (!isObj(s.fish) || !isObj(s.fish.bag) || !isObj(s.fish.seen) || !isInt(s.fish.n || 0, 0, 1e7) || !Object.entries(s.fish.bag).every(([k, v]) => FISH[k] && isInt(v, 0, 9999))
    || !Object.entries(s.fish.seen).every(([k, v]) => FISH[k] && isNum(v, 0, 1e14))) errs.push(/*ru*/'рыбалка');
  if (!isObj(s.guide) || !isObj(s.guide.seen) || !isObj(s.guide.read) || !Object.entries(s.guide.seen).every(([k, v]) => GUIDE_BUILDINGS[k] && isInt(v, 0, 1e14))
    || !Object.entries(s.guide.read).every(([k, v]) => GUIDE_IDS.includes(k) && isInt(v, 0, 1e14))) errs.push(/*ru*/'путеводитель');
  if (!isObj(s.dyn) || !isInt(s.dyn.xp, 0, 1e7) || !isObj(s.dyn.got) || !Object.entries(s.dyn.got).every(([k, v]) => MYTHS[k] && typeof v === 'string' && v.length <= 32) || ('rw' in s.dyn && !isInt(s.dyn.rw, 0, 99))) errs.push(/*ru*/'династия');
  if (isObj(s.cats) && Object.values(s.cats).filter(c => isObj(c) && c.myth).length > MYTH_IDS.length) errs.push(/*ru*/'мифические коты');
  if (!isObj(s.match) || !isInt(s.match.best, 0, 1e9) || !isInt(s.match.games || 0, 0, 1e7) || !isObj(s.match.lv) || !Object.entries(s.match.lv).every(([k, v]) => /^\d{1,2}$/.test(k) && +k < MATCH.levels.length && isInt(v, 0, 1e9))) errs.push(/*ru*/'три в ряд');
  if (isObj(s.flags) && s.flags.dev != null && !isInt(s.flags.dev, 0, 1)) errs.push(/*ru*/'режим разработчика');
  if (isObj(s.casino) && (!isInt(s.casino.again || 0, 0, 999) || !isInt(s.casino.slotFree || 0, 0, 999) || !isInt(s.casino.guests || 0, 0, 1e7))) errs.push(/*ru*/'казино');
  if (isObj(s.casino) && s.casino.legAt != null && !isInt(s.casino.legAt, 0, Date.now() + 864e5)) errs.push(/*ru*/'казино: время легендарного кота'); // правки 2.1: необязательное поле
  if (isObj(s.casino) && s.casino.jackTip != null && s.casino.jackTip !== 1) errs.push(/*ru*/'казино: подсказка мурджека'); // игра 1.5: необязательное поле (подсказка показана)
  if (s.w3 != null && !(typeof W3 !== 'undefined' && W3.valid(s.w3))) errs.push(/*ru*/'выставки и экспедиции');
  if (typeof Garden !== 'undefined' && !Garden.valid(s.garden)) errs.push(/*ru*/'сад'); // этап 5
  if (typeof TownDecor !== 'undefined' && !TownDecor.valid(s.tdeco)) errs.push(/*ru*/'украшения города');
  if (typeof Ach !== 'undefined' && !Ach.valid(s.ach)) errs.push(/*ru*/'достижения'); // этап 6
  if (typeof Feed !== 'undefined' && !Feed.valid(s.feed)) errs.push(/*ru*/'лента «Что готово»'); // Ядро 2
  if (typeof Dream !== 'undefined' && !Dream.valid(s.dream)) errs.push(/*ru*/'мечта заводчика'); // Ядро 6 (строка была склеена с комментарием — исправлено в пункте 20)
  if (typeof Detective !== 'undefined' && !Detective.valid(s.det)) errs.push(/*ru*/'детектив генов'); // Ядро 7
  if (typeof Board !== 'undefined' && !Board.valid(s.board)) errs.push(/*ru*/'доска заданий'); // пункт 20
  if (typeof Night !== 'undefined' && !Night.valid(s.night)) errs.push(/*ru*/'ночные дела'); // пункт 22
  if (typeof Incident !== 'undefined' && !Incident.valid(s.incident)) errs.push(/*ru*/'происшествия'); // пункт 23
  if (typeof Guest !== 'undefined' && !Guest.valid(s.guest)) errs.push(/*ru*/'комнаты для гостей'); // пункт 24
  if (typeof Trace !== 'undefined' && !Trace.valid(s.trace)) errs.push(/*ru*/'тайные следы'); // пункт 25
  if (typeof Errands !== 'undefined' && !Errands.valid(s.errands)) errs.push(/*ru*/'поручения'); // пункт 26
  if (typeof Longplay !== 'undefined' && !Longplay.valid(s)) errs.push(/*ru*/'дружба, сезон и котик в гостях'); // пункт 27
  if (typeof MyBreeds !== 'undefined' && !MyBreeds.valid(s.mybreeds)) errs.push(/*ru*/'свои породы'); // Ядро 8
  if (typeof CityGate !== 'undefined' && !CityGate.valid(s.cg)) errs.push(/*ru*/'открытие города'); // Ядро 9
  if (typeof Lab !== 'undefined' && !Lab.valid(s.lab)) errs.push(/*ru*/'лаборатория'); // Ядро 10
  // правки 6: долгие траты — необязательные поля, строго по схеме (js/systems/projects.js)
  if (typeof Projects !== 'undefined' && !Projects.valid(s.proj)) errs.push(/*ru*/'городские проекты');
  if (typeof Finish !== 'undefined' && !Finish.valid(s.finish)) errs.push(/*ru*/'отделка комнат');
  if (typeof AccShop !== 'undefined' && !AccShop.valid(s.accOwn)) errs.push(/*ru*/'украшения салона');
  if (typeof RoomLight !== 'undefined' && !RoomLight.valid(s.lights)) errs.push(/*ru*/'свет в комнатах'); // игра 3.2: необязательное поле
  if (s.dynName != null && (typeof s.dynName !== 'string' || !s.dynName || s.dynName.length > 24)) errs.push(/*ru*/'название династии'); // пункт 1
  if (isObj(s.dyn) && ((s.dyn.pr != null && !isInt(s.dyn.pr, 0, 99)) || (s.dyn.prAt != null && !isNum(s.dyn.prAt, 0, 1e14)))) errs.push(/*ru*/'новая династия'); if (isObj(s.dyn) && typeof LevelChoice !== 'undefined' && !LevelChoice.valid(s.dyn.pk)) errs.push(/*ru*/'выбор наград'); // Ядро 5
  if (isObj(s.settings) && s.settings.advGen != null && s.settings.advGen !== true) errs.push(/*ru*/'режим генетики'); if (isObj(s.settings) && s.settings.fastBirth != null && s.settings.fastBirth !== true) errs.push(/*ru*/'быстрое рождение'); // Ядро 3
  if (s.daycap != null && !(typeof DayCap !== 'undefined' && DayCap.valid(s.daycap))) errs.push(/*ru*/'дневной предел монет'); // правки 2.2: необязательное поле
  if (s.play != null && !(typeof Play !== 'undefined' && Play.valid(s.play))) errs.push(/*ru*/'игровой дворик'); // этап 4 // этап 3: необязательное поле, строгая проверка
  // этап 2: незаконченные партии «Мурджека» и «Кота на шкафу», история падений — необязательные поля, строго по схеме
  if (isObj(s.casino) && ((s.casino.jack != null && !(isObj(s.casino.jack) && isInt(s.casino.jack.bet, 1, 1000) && Array.isArray(s.casino.jack.p) && Array.isArray(s.casino.jack.d) && s.casino.jack.p.length <= 12 && s.casino.jack.d.length <= 12 && s.casino.jack.p.concat(s.casino.jack.d).every(c => Jack.valid(c))))
    || (s.casino.crash != null && !(isObj(s.casino.crash) && isInt(s.casino.crash.bet, 1, 1000) && isNum(s.casino.crash.at, 1, 50)))
    || (s.casino.crashHist != null && !(Array.isArray(s.casino.crashHist) && s.casino.crashHist.length <= 10 && s.casino.crashHist.every(x => isNum(x, 1, 50)))))) errs.push(/*ru*/'казино');
  // «Новые игры»: незаконченная партия «Мокрых лапок» — необязательное поле, строго по схеме (ставка из списка, сложность, прыжков меньше, чем камушков)
  if (isObj(s.casino) && s.casino.brook != null && !(isObj(s.casino.brook) && CONFIG.casino.brook.bets.includes(s.casino.brook.bet) && isInt(s.casino.brook.d, 0, CONFIG.casino.brook.modes.length - 1)
    && isInt(s.casino.brook.k, 0, CONFIG.casino.brook.modes[s.casino.brook.d].n - 1))) errs.push(/*ru*/'казино: ручей');
  if (s.hol != null && !(isObj(s.hol) && (s.hol.gift == null || (typeof s.hol.gift === 'string' && s.hol.gift.length <= 12))
    && (s.hol.season == null || (typeof s.hol.season === 'string' && /^\d{4}$/.test(s.hol.season))) && (s.hol.n == null || isInt(s.hol.n, 0, 99)))) errs.push(/*ru*/'праздник');
  // волна 2: жизнь районов (необязательное поле): сутки, купленный сегодня товар ярмарки, награды за сценки
  if (s.city != null && !(isObj(s.city) && isInt(s.city.d, 0, 1e7) && Array.isArray(s.city.fair) && s.city.fair.length <= 3 && s.city.fair.every(k => isInt(k, 0, 2)) && isInt(s.city.n, 0, 99))) errs.push(/*ru*/'районы города');
  if (isObj(s.settings) && s.settings.holiday != null && s.settings.holiday !== false) errs.push(/*ru*/'праздничное оформление');
  if (isObj(s.settings) && s.settings.dayMode != null && !isPhase(s.settings.dayMode)) errs.push(/*ru*/'время суток');
  if (isObj(s.settings) && s.settings.gfx != null && s.settings.gfx !== 'nice' && s.settings.gfx !== 'eco') errs.push(/*ru*/'качество графики');
  if (isObj(s.settings) && s.settings.bigText != null && s.settings.bigText !== true) errs.push(/*ru*/'крупный текст'); // пункт 13 (необязательное поле)
  if (isObj(s.settings) && s.settings.lang != null && s.settings.lang !== 'uk' && s.settings.lang !== 'ru') errs.push(/*ru*/'язык'); // перевод (необязательное поле)
  if (!isObj(s.custom) || !Array.isArray(s.custom.got) || s.custom.got.length > 500 || !s.custom.got.every(x => typeof x === 'string' && x.length <= 60)) errs.push(/*ru*/'свои коты');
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
      const f = p.home === 'guest' ? { n: String(p.name), o: String(p.owner || Tr('друг')), d: 1 } : (x => x && { ...x, d: x.d + 1 })(line(p, seen));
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
  while (v < SAVE_VERSION){ const f = SAVE_MIGRATIONS[v]; if (!f) throw new Error(Tr('нет миграции с версии ') + v); s = f(s); v++; s.saveVersion = v; }
  let gv = isInt(s.genomeVersion, 1, 999) ? s.genomeVersion : 1;
  while (gv < GENOME_VERSION){ const f = GENOME_MIGRATIONS[gv]; if (!f) throw new Error(Tr('нет миграции генома с версии ') + gv);
    // все коты в сохранении: дома и в городе, бродяги, ждущие места
    const all = [...Object.values(s.cats || {}), ...((s.strays && Array.isArray(s.strays.list)) ? s.strays.list : []), ...(Array.isArray(s.wait) ? s.wait : [])];
    for (const c of all) if (isObj(c) && isObj(c.g)) c.g = f(c.g, c.id || c.seed); gv++; }
  s.genomeVersion = gv;
  return s;
}

/* Правки 4.1: мягкая починка сохранения (после миграции, до полной проверки). Чинит только то, что можно без потерь смысла:
   обрезает длинные тексты (sanitizeText), убирает сломанные необязательные поля и сломанных котов. Котов убирает, только если
   хотя бы один остаётся и сломано не больше половины — иначе ничего не трогает (дальше — экран восстановления).
   Возвращает { n: исправлений, m: убрано котов }. Исходник сохраняет вызывающий (резервная копия «перед починкой»). */
const REPAIR_OPT = { 'выставки и экспедиции':'w3', 'сад':'garden', 'украшения города':'tdeco', 'достижения':'ach', 'лента «Что готово»':'feed', 'мечта заводчика':'dream',
  'детектив генов':'det', 'доска заданий':'board', 'ночные дела':'night', 'происшествия':'incident', 'комнаты для гостей':'guest', 'тайные следы':'trace', 'поручения':'errands',
  'свои породы':'mybreeds', 'открытие города':'cg', 'лаборатория':'lab', 'название династии':'dynName', 'дневной предел монет':'daycap', 'игровой дворик':'play', 'праздник':'hol',
  'районы города':'city', 'праздничное оформление':'settings.holiday', 'время суток':'settings.dayMode', 'качество графики':'settings.gfx', 'крупный текст':'settings.bigText', 'язык':'settings.lang',
  'режим генетики':'settings.advGen', 'быстрое рождение':'settings.fastBirth', 'казино: время легендарного кота':'casino.legAt', 'казино: подсказка мурджека':'casino.jackTip', 'казино: ручей':'casino.brook',
  'городские проекты':'proj', 'отделка комнат':'finish', 'украшения салона':'accOwn', 'свет в комнатах':'lights' }; // правки 6; игра 3.2
function repairSave(s){
  const out = { n: 0, m: 0 }; if (!isObj(s)) return out; const L = CONFIG.limits;
  // текст чинится, только если он сломан: не строка, длиннее предела или пустое имя (исправные сохранения не меняются)
  const txt = (o, k, max, fallback) => { if (!isObj(o) || o[k] == null) return; const v = o[k]; if (typeof v === 'string' && v.length <= max && (v || k !== 'name')) return;
    const nv = (typeof v === 'string' ? sanitizeText(v, max) : '') || fallback; if (nv === undefined) delete o[k]; else o[k] = nv; out.n++; };
  const fixCat = c => { if (!isObj(c)) return; txt(c, 'name', L.name, Tr('Котик')); if (c.owner !== null) txt(c, 'owner', L.owner, null); txt(c, 'joke', L.note, undefined);
    if (isObj(c.brd)) txt(c.brd, 'n', 24, Tr('Своя порода')); };
  if (typeof s.playerName !== 'string' || s.playerName.length > L.owner){ s.playerName = typeof s.playerName === 'string' ? sanitizeText(s.playerName, L.owner) : ''; out.n++; }
  if (typeof s.dynName === 'string' && s.dynName.length > 24){ s.dynName = sanitizeText(s.dynName, 24); out.n++; }
  if (isObj(s.notebook)) for (const n of Object.values(s.notebook)) if (isObj(n)) for (const h of Object.values(n)) if (isObj(h) && typeof h.note === 'string' && h.note.length > L.note){ h.note = sanitizeText(h.note, L.note); out.n++; }
  // коты: сначала тексты, потом — кого не спасти
  if (isObj(s.cats)){ const ids = Object.keys(s.cats); ids.forEach(id => fixCat(s.cats[id]));
    const bad = ids.filter(id => !isObj(s.cats[id]) || validateCatRecord(s.cats[id]) || s.cats[id].id !== id);
    if (bad.length && bad.length < ids.length && bad.length <= Math.max(1, Math.floor(ids.length / 2))){
      for (const id of bad){ delete s.cats[id]; if (isObj(s.notebook)) delete s.notebook[id]; } out.m += bad.length; } }
  if (Array.isArray(s.wait)){ s.wait.forEach(fixCat); const keep = s.wait.filter(c => !validateCatRecord(c) && !(isObj(s.cats) && s.cats[c.id])); if (keep.length !== s.wait.length){ out.m += s.wait.length - keep.length; s.wait = keep; } }
  if (isObj(s.strays) && Array.isArray(s.strays.list)){ s.strays.list.forEach(fixCat); const keep = s.strays.list.filter(c => !validateCatRecord(c)).slice(0, 6); if (keep.length !== s.strays.list.length){ out.n++; s.strays.list = keep; } }
  if (Array.isArray(s.album)){ const keep = s.album.filter(validAlbumEntry).slice(-CONFIG.albumMax); if (keep.length !== s.album.length){ out.n++; s.album = keep; } }
  // сломанные необязательные поля — убрать (проверка сама скажет, какие)
  const errs = validateSave(s);
  for (const [label, path] of Object.entries(REPAIR_OPT)) if (errs.includes(label)){ const [a, b] = path.split('.');
    if (b){ if (isObj(s[a]) && b in s[a]){ delete s[a][b]; out.n++; } } else if (a in s){ delete s[a]; out.n++; } }
  return out;
}
const Save = {
  _t: 0, broken: false, repaired: null,
  readBackups(){ return [KEYS.backup1, KEYS.backup2].map(k => { try { const b = JSON.parse(localStorage.getItem(k)); return isObj(b) && typeof b.raw === 'string' ? b : null; } catch { return null; } }).filter(Boolean); },
  pushBackup(raw, reason){ if (!raw) return; try {
      const b1 = localStorage.getItem(KEYS.backup1); if (b1) localStorage.setItem(KEYS.backup2, b1);
      localStorage.setItem(KEYS.backup1, JSON.stringify({ at: Date.now(), reason: I18N.key(reason), raw })); /* перевод: причина — русским ключом, показывается на языке игры */ } catch (e) { console.warn('backup failed', e); } },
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
    try { if (needs) s = migrate(safe(raw)); } catch (e) { return { error: Tr('Не получилось обновить сохранение: ') + e.message }; }
    // правки 4.1: мягкая починка — только если полная проверка что-то нашла (исправное сохранение не трогаем)
    let rep = null, errs = validateSave(s); if (errs.length){ try { rep = repairSave(s); } catch (e) { rep = null; } errs = validateSave(s); }
    if (errs.length) return { error: TEXTS.saveBroken + ' (' + errs.slice(0, 3).map(e => Tr(e)).join('; ') + ')' };
    return { state: s, migrated: needs, repaired: rep && (rep.n || rep.m) ? rep : null };
  },
  /** Правки 4.1: текст для игрока после починки. */
  repairText(r){ return Tr(`Сохранение починено: {n} {a}, убрано котов с ошибками: {m}. Исходник — в резервных копиях.`, { n: r.n, a: plural(r.n, 'исправление', 'исправления', 'исправлений'), m: r.m }); },
  /** Загрузка при старте. Никогда не создаёт молча пустое сохранение поверх нечитаемого. */
  load(){
    let raw = null; try { raw = localStorage.getItem(KEYS.save); } catch {}
    if (raw === null){
      if (this.readBackups().length) return { recover: true, reason: Tr('Основное сохранение не найдено, но есть резервные копии.') };
      return { state: newState(), fresh: true };
    }
    const r = this.parseRaw(raw);
    if (r.error) return { recover: true, reason: r.error, newer: r.newer };
    const seen = r.state.updated; // когда игрок был в последний раз — для экрана «Пока тебя не было»
    if (r.migrated || r.repaired){ this.pushBackup(raw, r.repaired ? Tr('перед починкой') : Tr('перед обновлением формата')); this.writeState(r.state); }
    this.repaired = r.repaired || null; // правки 4.1: boot покажет тост о починке
    return { state: r.state, seen };
  },
  writeState(st){ st.updated = Date.now(); localStorage.setItem(KEYS.save, JSON.stringify(st)); },
  write(){ if (!S || this.broken) return; try { this.writeState(S); } catch (e) { UI.toast(Tr('Не удалось сохранить: в браузере мало места')); } },
  schedule(){ clearTimeout(this._t); this._t = setTimeout(() => this.write(), 400); },
  /** Сброс («Начать сначала»): резервная копия текущей игры, затем чистое состояние (настройки и имя остаются). */
  reset(){ let cur = null; try { cur = localStorage.getItem(KEYS.save); } catch {}
    this.write(); try { cur = localStorage.getItem(KEYS.save) || cur; } catch {}
    this.pushBackup(cur, Tr('перед «Начать сначала»')); const ns = newState(); ns.settings = { ...S.settings }; ns.playerName = S.playerName;
    S = ns; this.writeState(ns); this.broken = true; /* до перезагрузки ничего не перезапишет новое состояние */ return ns; },
  exportCode(){ return 'MURSAVE1.' + obfuscate(JSON.stringify(S), SAVE_KEY); },
  /** Восстановить резервную копию: сначала проверка, потом текущее сохранение уходит в резерв, потом запись. */
  restoreBackup(b){ const r = this.parseRaw(b.raw); if (r.error) throw new CodeError(Tr('Эта копия не читается: ') + r.error);
    let cur = null; try { cur = localStorage.getItem(KEYS.save); } catch {}
    if (cur !== b.raw) this.pushBackup(cur, Tr('перед восстановлением')); this.writeState(r.state);
    clearTimeout(this._t); this.broken = true; // до перезагрузки ничего не перезапишет загруженное
    return r.state; },
  /** Импорт кода сохранения: проверка целиком, затем резервная копия текущего, затем запись. (Синхронный — только MURSAVE1.) */
  importCode(code){
    code = this.cleanCode(code);
    if (code.startsWith('MURSAVE2.')) throw new CodeError(Tr('Это сжатый код — его загружает кнопка «Загрузить».'));
    if (!code.startsWith('MURSAVE1.')) throw new CodeError(Tr('Это не код сохранения Мурграда.'));
    return this.importRaw(deobfuscate(code.slice(9), SAVE_KEY));
  },
  cleanCode(code){ code = String(code || '').replace(/\s+/g, ''); if (code.length > CONFIG.limits.saveCode) throw new CodeError(Tr('Код слишком длинный.')); return code; },
  /** Сырая строка сохранения → проверка, починка, резервные копии, запись. */
  importRaw(raw){ const r = this.parseRaw(raw); if (r.error) throw new CodeError(r.error);
    let cur = null; try { cur = localStorage.getItem(KEYS.save); } catch {}
    this.pushBackup(cur, Tr('перед импортом')); if (r.repaired) this.pushBackup(raw, Tr('перед починкой')); // правки 4.1
    this.repaired = r.repaired || null; this.writeState(r.state);
    clearTimeout(this._t); this.broken = true; // до перезагрузки ничего не перезапишет загруженное
    return r.state; },
  /** Правки 4.2: код → JSON-строка. Понимает оба формата: MURSAVE1 (старый) и MURSAVE2 (сжатый). */
  async decodeCode(code){ code = this.cleanCode(code);
    if (code.startsWith('MURSAVE1.')) return deobfuscate(code.slice(9), SAVE_KEY);
    if (code.startsWith('MURSAVE2.')){ if (!Pack.ok()) throw new CodeError(Tr('Этот браузер не умеет читать сжатый код. Обнови браузер или сделай код на старом устройстве ещё раз.'));
      return utf8(await Pack.inflate(deobfBytes(code.slice(9), SAVE_KEY))); }
    throw new CodeError(code.startsWith('MUR1.') ? Tr('Это код кота, а не сохранения. Его принимают в Коллекции: «Принять кота от друга».') : Tr('Это не код сохранения Мурграда.')); },
  /** Правки 4.2: импорт любого кода (асинхронно). */
  async importAny(code){ return this.importRaw(await this.decodeCode(code)); },
  /** Правки 4.2: короткий код: JSON → deflate-raw → то же запутывание → base64url. Нет сжатия в браузере — старый MURSAVE1. */
  async exportCode2(st = S){ const json = JSON.stringify(st);
    if (Pack.ok()){ try { return 'MURSAVE2.' + obfBytes(await Pack.deflate(new TextEncoder().encode(json)), SAVE_KEY); } catch (e) { /* ниже — старый формат */ } }
    return 'MURSAVE1.' + obfuscate(json, SAVE_KEY); },
};

/* Код кота: только то, что нужно другу. Знания игрока НЕ передаются. */
const CatCode = {
  encode(cat){
    const ped = p => { const c = p && Cats.get(p); return c ? { n: c.name, o: c.owner || '' } : null; };
    const payload = { v: CODE_VERSION, gv: GENOME_VERSION, n: cat.name, s: cat.seed, g: cat.g, c: cat.char, q: cat.quirk,
      o: cat.owner || S.playerName || Tr('друг'), p: cat.parents ? [ped(cat.parents[0]), ped(cat.parents[1])] : (cat.ped || null) };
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
    if (code.length > CONFIG.limits.catCode) throw new CodeError(Tr('Код слишком длинный для кота.'));
    if (!code.startsWith('MUR1.')) throw new CodeError(Tr('Это не код кота из Мурграда.'));
    let p; try { p = JSON.parse(deobfuscate(code.slice(5), CAT_KEY)); } catch (e) { throw e instanceof CodeError ? e : new CodeError(Tr('Код повреждён.')); }
    if (!isObj(p) || !isInt(p.v, 1, CODE_VERSION)) throw new CodeError(Tr('Этот код из более новой версии игры.'));
    if (!isInt(p.gv, 1, GENOME_VERSION)) throw new CodeError(Tr('Кот из более новой версии игры — обнови страницу.'));
    let g = p.g;
    try { for (let gv = p.gv; gv < GENOME_VERSION; gv++) g = GENOME_MIGRATIONS[gv](isObj(g) ? g : {}, 'code:' + p.s); } catch { throw new CodeError(Tr('Не получилось обновить кота до новой версии.')); }
    const ge = validateGenotype(g); if (ge) throw new CodeError(Tr('В коде странный кот: ') + ge + '.');
    if (!isInt(p.s, 0, 4294967295)) throw new CodeError(Tr('Код повреждён.'));
    if (!CHARACTERS.some(x => x.id === p.c) || !isInt(p.q, 0, QUIRKS.length - 1)) throw new CodeError(Tr('Код повреждён.'));
    const name = sanitizeText(p.n, CONFIG.limits.name); if (!name) throw new CodeError(Tr('У кота нет имени.'));
    const ped = x => isObj(x) ? { n: sanitizeText(x.n, CONFIG.limits.name), o: sanitizeText(x.o, CONFIG.limits.owner) } : null;
    const fa = isObj(p.f) && isInt(p.f.d, 1, 98) ? { n: sanitizeText(p.f.n, CONFIG.limits.name) || Tr('кот'), o: sanitizeText(p.f.o, CONFIG.limits.owner) || Tr('друг'), d: p.f.d } : null;
    return { name, seed: p.s, g: { ...g }, char: p.c, quirk: p.q, owner: sanitizeText(p.o, CONFIG.limits.owner) || Tr('друг'),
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
