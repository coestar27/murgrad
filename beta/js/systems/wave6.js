/* Этап 6 (ночь 16.12): волна 6 «Глубина и долгая игра».
   - Adv: режим «Продвинутая генетика» (по желанию): пол котов, рыжий окрас сцеплен с полом, трёхцветные — почти только кошки.
   - Ach: достижения по 7 категориям и титулы рядом с именем.
   - Prestige: «Новая династия» после 50-го уровня — коты, монеты и всё нажитое остаются.
   Необязательные поля: cat.sex ('m'/'f'), S.settings.advGen (true), S.ach = { got:{id:время}, title }, S.dyn.pr (число новых династий). */
const Adv = {
  OG: ['orange', 'cream'], // «рыжая» группа окраса — сцеплена с полом (в обычном режиме ведёт себя как раньше)
  on(){ return !!(typeof S !== 'undefined' && S && S.settings && S.settings.advGen === true); },
  set(v){ if (v) S.settings.advGen = true; else delete S.settings.advGen; Save.schedule(); },
  /** Пол кота: записанный (котята, родившиеся в продвинутом режиме) или постоянный по id. Черепаховые без записи — кошки. */
  sex(cat){ if (!cat) return 'f'; if (cat.sex === 'm' || cat.sex === 'f') return cat.sex;
    const c = cat.g && cat.g.color, tort = c && c[0] !== c[1] && (this.OG.includes(c[0]) !== this.OG.includes(c[1]));
    if (tort) return 'f'; return W3.hash(String(cat.id)) % 2 ? 'm' : 'f'; },
  sign(cat){ return this.on() && cat && !cat.myth ? (this.sex(cat) === 'm' ? ' ♂' : ' ♀') : ''; },
  word(cat){ return this.sex(cat) === 'm' ? 'кот' : 'кошка'; },
  pairError(A, B){ if (!this.on() || !A || !B) return null; if (A.myth || B.myth) return null; return this.sex(A) === this.sex(B) ? 'В продвинутой генетике нужны кот и кошка.' : null; },
  /** Котик-сын получает ген окраса только от мамы (одна X): если в паре аллелей есть «рыжий» и не рыжий — остаётся мамин.
      Редкое исключение (1 из 300) — рыжий кот-черепаховый, как в жизни. */
  fixSon(g, mi, R){ const c = g.color; if (c[0] === c[1]) return; if (this.OG.includes(c[0]) === this.OG.includes(c[1])) return; if (R() < 1 / 300) return; g.color = [c[mi], c[mi]]; },
  /** Распределение фенотипа окраса котят: половина дочерей (как обычно), половина сыновей (мамин аллель). ma — аллели мамы. */
  exactColor(ma, pa){ const d = {};
    for (const a of ma) for (const b of pa){ const dau = Genetics.phenoOf('color', a, b); d[dau] = (d[dau] || 0) + .125;
      const son = a !== b && (this.OG.includes(a) !== this.OG.includes(b)) ? Genetics.phenoOf('color', a, a) : dau; d[son] = (d[son] || 0) + .125; }
    return d; },
  _pair: null,
};
// Котята: пол и сцепленный с полом окрас — только в продвинутом режиме и только внутри Breeding.breed
(function(){ const mk = Genetics.makeKittenGenotype.bind(Genetics), ex = Genetics.exactGene.bind(Genetics), br = Breeding.breed.bind(Breeding);
  Genetics.makeKittenGenotype = function(ga, gb, rng, chance){ const P = Adv._pair; if (!P) return mk(ga, gb, rng, chance);
    const g = this.inheritGenotype(ga, gb, rng), sex = rng() < .5 ? 'm' : 'f'; if (sex === 'm') Adv.fixSon(g, P.mi, rng); P.sexes.push(sex);
    return { g, mutation: this.applyMutation(g, rng, chance) }; };
  Genetics.exactGene = function(gid, pa, pb){ const P = Adv._prev; if (gid === 'color' && P) return P.motherA ? Adv.exactColor(pa, pb) : Adv.exactColor(pb, pa); return ex(gid, pa, pb); };
  Breeding.breed = function(aId, bId){ const A = Cats.get(aId), B = Cats.get(bId), err = Adv.pairError(A, B); if (err) return { error: err };
    if (!Adv.on() || !A || !B || A.myth || B.myth) return br(aId, bId);
    Adv._pair = { mi: Adv.sex(A) === 'f' ? 0 : 1, sexes: [] }; let r;
    try { r = br(aId, bId); if (r && r.kittens) r.kittens.forEach((k, i) => { k.sex = Adv._pair.sexes[i] || 'f'; }); } finally { Adv._pair = null; }
    if (r && r.kittens) Save.schedule(); return r; };
  const pp = Genetics.previewPair.bind(Genetics);
  Genetics.previewPair = function(va, vb){ const A = va && Cats.get(va.id), B = vb && Cats.get(vb.id);
    if (!Adv.on() || !A || !B || A.myth || B.myth || Adv.sex(A) === Adv.sex(B)) return pp(va, vb);
    Adv._prev = { motherA: Adv.sex(A) === 'f' }; try { const r = pp(va, vb); r.sexLinked = true; return r; } finally { Adv._prev = null; } };
})();

/* ---------- Достижения: 7 категорий × 3 ступени. Считаются по уже накопленному (ничего не теряется, ничего не сгорает). ---------- */
const ACH_CATS = {
  breed:{ name:'Разведение', icon:'💞', val: () => Object.values(S.cats).filter(c => c.origin === 'born').length, steps:[5, 25, 100], unit:'котят', titles:['Сваха', 'Заводчик', 'Мастер родословных'] },
  collect:{ name:'Коллекция', icon:'📖', val: () => Object.keys(S.codex && S.codex.genes || {}).length, steps:[15, 35, 55], unit:'признаков в Котопедии', titles:['Собиратель', 'Знаток', 'Хранитель Котопедии'] },
  show:{ name:'Выставки', icon:'🏆', val: () => (S.w3 && S.w3.shows && S.w3.shows.wins) || 0, steps:[1, 5, 15], unit:'побед', titles:['Дебютант', 'Призёр', 'Звезда выставок'] },
  trip:{ name:'Экспедиции', icon:'🧭', val: () => (S.w3 && S.w3.trips && S.w3.trips.done) || 0, steps:[3, 15, 40], unit:'экспедиций', titles:['Путник', 'Следопыт', 'Великий путешественник'] },
  town:{ name:'Город', icon:'🏘️', val: () => (S.town && Array.isArray(S.town.open) ? S.town.open.length : 0) + (S.tdeco && S.tdeco.at ? Object.keys(S.tdeco.at).length : 0), steps:[4, 10, 18], unit:'зданий и украшений', titles:['Новосёл', 'Градостроитель', 'Мэр Мурграда'] },
  game:{ name:'Мини-игры', icon:'🎲', val: () => { const p = S.play || {}, n = isObj(p.n) ? Object.values(p.n).reduce((a, b) => a + (+b || 0), 0) : (+p.n || 0); return n + (+p.sortLv || 0) + ((S.match && S.match.games) || 0); }, steps:[10, 50, 150], unit:'партий', titles:['Игрун', 'Чемпион дворика', 'Великий игрок'] },
  dyn:{ name:'Династия', icon:'👑', val: () => Dynasty.level() + 50 * ((S.dyn && S.dyn.pr) || 0), steps:[10, 30, 50], unit:'уровень', titles:['Наследник', 'Глава рода', 'Легенда Мурграда'] },
};
const ACH_COINS = [15, 40, 100];
/* Титулы за «Новую династию» — только у тех, кто прошёл все 50 уровней хотя бы раз */
const PRESTIGE_TITLES = ['Основатель новой династии', 'Хранитель двух династий', 'Вечный род'];
const Ach = {
  st(){ if (!isObj(S.ach)) S.ach = { got: {} }; if (!isObj(S.ach.got)) S.ach.got = {}; return S.ach; },
  list(){ const out = []; for (const [k, C] of Object.entries(ACH_CATS)){ let v = 0; try { v = C.val() || 0; } catch (e) { v = 0; }
      C.steps.forEach((need, i) => out.push({ id: k + i, cat: k, step: i, need, val: v, done: v >= need, title: C.titles[i], coins: ACH_COINS[i] })); } return out; },
  /** Выдать монеты за новые выполненные достижения (по одному разу). Возвращает список новых. */
  claim(){ const st = this.st(), fresh = this.list().filter(a => a.done && !st.got[a.id]); for (const a of fresh){ st.got[a.id] = Date.now(); Economy.addCoins(a.coins); } if (fresh.length) Save.schedule(); return fresh; },
  titles(){ const st = this.st(), t = this.list().filter(a => st.got[a.id]).map(a => a.title), pr = (S.dyn && S.dyn.pr) || 0; return [...t, ...PRESTIGE_TITLES.slice(0, Math.min(pr, 3))]; },
  setTitle(t){ const st = this.st(); if (t && !this.titles().includes(t)) return false; if (t) st.title = t; else delete st.title; Save.schedule(); return true; },
  title(){ const st = S && isObj(S.ach) ? S.ach : null; return st && typeof st.title === 'string' && this.titles().includes(st.title) ? st.title : ''; },
  valid(a){ if (a == null) return true; const ids = new Set(Object.keys(ACH_CATS).flatMap(k => [0, 1, 2].map(i => k + i)));
    return isObj(a) && Object.keys(a).every(k => k === 'got' || k === 'title') && isObj(a.got) && Object.entries(a.got).every(([k, v]) => ids.has(k) && isNum(v, 0, 1e14))
      && (a.title == null || (typeof a.title === 'string' && a.title.length <= 40 && [...Object.values(ACH_CATS).flatMap(C => C.titles), ...PRESTIGE_TITLES].includes(a.title))); },
};

/* ---------- Престиж «Новая династия» ---------- */
const Prestige = {
  can(){ return Dynasty.level() >= Dynasty.maxLevel(); },
  count(){ return (S && S.dyn && isInt(S.dyn.pr, 0, 99)) ? S.dyn.pr : 0; },
  /** Начать новую династию: опыт → 0 (уровень 1), награды за уровни можно получить снова. Коты, монеты, предметы, мифические коты,
      знания, город и достижения остаются. Перед этим — резервная копия. Летопись получает запись о смене поколения. */
  start(){ if (!this.can()) return { error:'Новая династия открывается на 50-м уровне.' };
    try { Save.pushBackup(JSON.stringify(S), 'перед «Новой династией»'); } catch (e) {}
    S.dyn.pr = this.count() + 1; S.dyn.xp = 0; S.dyn.rw = 0; S.dyn.prAt = Date.now();
    const head = Cats.list().filter(c => c.home !== 'guest' && !c.myth).sort((a, b) => (b.gen || 0) - (a.gen || 0))[0] || Cats.list()[0];
    if (head && typeof Album !== 'undefined') Album.add('level', head, `Началась новая династия №${S.dyn.pr + 1}. Старшее поколение передаёт питомник младшим — все коты остаются дома.`);
    Save.schedule(); return { ok: true, n: S.dyn.pr }; },
  /** Герб династии: SVG, растёт с каждой новой династией (лучи, звёзды, корона). */
  crest(n = this.count(), size = 64){ const O = THEME.outline, cols = ['#8FC9E8', '#C9B8F0', '#F5C04A', '#E86A86'], c = cols[Math.min(n, 3)];
    return `<svg viewBox="0 0 64 72" width="${size}" height="${size * 72 / 64}" xmlns="http://www.w3.org/2000/svg">` +
      (n >= 2 ? Array.from({ length: 10 }, (_, k) => `<path d="M32 34 L${(32 + Math.cos(k * .628) * 31).toFixed(1)} ${(34 + Math.sin(k * .628) * 31).toFixed(1)}" stroke="#F5C04A" stroke-width="3" opacity=".5"/>`).join('') : '') +
      `<path d="M10 10 H54 V36 Q54 58 32 68 Q10 58 10 36 Z" fill="${c}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M14 14 H50 V36 Q50 54 32 63" fill="none" stroke="#fff" stroke-width="2" opacity=".4"/>` +
      `<path d="M22 46 q-2 -10 4 -16 l-2 -8 6 5 h4 l6 -5 -2 8 q6 6 4 16 q-10 6 -20 0z" fill="#FFF6E0" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="28" cy="36" r="1.8" fill="${O}"/><circle cx="36" cy="36" r="1.8" fill="${O}"/><path d="M30 41 h4 l-2 2z" fill="#E86A86"/>` +
      (n >= 1 ? `<path d="M20 10 L22 2 L28 7 L32 0 L36 7 L42 2 L44 10 Z" fill="#F5C04A" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` : '') +
      (n >= 3 ? `<path d="M8 22 l2 -4 2 4 -2 4z M52 22 l2 -4 2 4 -2 4z" fill="#FFF3B0" stroke="${O}" stroke-width="1.2"/>` : '') + '</svg>'; },
};
