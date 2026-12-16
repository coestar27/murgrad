/* Волна «Ядро» (по разбору docs/analiz-i-idei.md). Логика отдельно от экранов. Главный принцип: подсказки, прогнозы и награды
   опираются только на знания игрока (видимые признаки, отметки носителей, ветеринар, потомство) — скрытые гены не утекают. */

/* ===== Ядро 1: что откроется на уровнях династии =====
   Реестр: каждый источник — функция L → [{ icon, text }] (что появляется ровно на уровне L). Следующие этапы дописывают сюда свои строки.
   Мифические коты — только силуэтом («мифический кот»), без имени и облика. */
const Unlocks = {
  list: [],
  add(fn){ this.list.push(fn); return fn; },
  at(L){ const out = []; for (const f of this.list){ try { const r = f(L); if (Array.isArray(r)) out.push(...r); } catch (e) {} } return out; },
  /** Ближайшие уровни (выше from), на которых что-то откроется: [{ lv, items }]. */
  next(from = Dynasty.level(), n = 1){ const out = [], max = Dynasty.maxLevel();
    for (let L = from + 1; L <= max && out.length < n; L++){ const a = this.at(L); if (a.length) out.push({ lv: L, items: a }); } return out; },
  /** Короткая строка для шапки: «8: 🎁 25 монет» или пусто, если всё уже открыто. */
  short(from = Dynasty.level()){ const n = this.next(from, 1)[0]; if (!n) return ''; const it = n.items[0];
    return `${n.lv} ур.: ${it.icon} ${it.text}` + (n.items.length > 1 ? ` и ещё ${n.items.length - 1}` : ''); },
  rewardText(r){ const t = []; if (r.coins) t.push(`${r.coins} монет`); if (r.treat) t.push(`угощение ×${r.treat}`);
    if (r.decor && typeof DECOR !== 'undefined' && DECOR[r.decor]) t.push(`«${DECOR[r.decor].name}»`); if (r.card) t.push('открытка'); return t.join(', '); },
};
Unlocks.add(L => DYN_MYTH_IDS.filter(id => MYTHS[id].level === L).map(() => ({ icon: '✨', text: 'мифический кот', myth: 1 })));
Unlocks.add(L => BALANCE.levelRewards[L] ? [{ icon: '🎁', text: Unlocks.rewardText(BALANCE.levelRewards[L]) }] : []);
Unlocks.add(L => { const i = typeof STORY_LV !== 'undefined' ? STORY_LV.indexOf(L) : -1; return i > 0 ? [{ icon: '📜', text: `глава ${i + 1} сюжета` }] : []; });

/* ===== Ядро 2: лента «Что сейчас готово» =====
   Только то, что игрок и так может увидеть в игре (подросшие котята, вернувшиеся экспедиции, грядки, награды, заказы, гости).
   Без таймеров «успей», без штрафов: карточка просто ждёт. Состояние — необязательное поле S.feed = { g, s, o } (что уже показано). */
const Feed = {
  src: [],
  add(fn){ this.src.push(fn); return fn; },
  st(){ if (!S) return null; if (!isObj(S.feed)) S.feed = { g: Date.now(), s: S.strays && S.strays.at || 0, o: [] }; const f = S.feed;
    if (!isNum(f.g, 0, 1e15)) f.g = Date.now(); if (!isNum(f.s, 0, 1e15)) f.s = 0; if (!Array.isArray(f.o)) f.o = []; return f; },
  /** Карточки: [{ key, icon, title, text, tab, go }]. tab — вкладка, на которой стоит точка. */
  items(now = Date.now()){ if (!S || !S.flags || S.flags.tutorial < TUTORIAL.done) return []; this.st(); const out = [];
    for (const f of this.src){ try { const r = f(now); if (r) out.push(...(Array.isArray(r) ? r : [r])); } catch (e) {} } return out; },
  tabs(now = Date.now()){ const t = {}; for (const it of this.items(now)) t[it.tab] = (t[it.tab] || 0) + 1; return t; },
  ack(k, v){ const f = this.st(); if (k === 'g') f.g = v || Date.now(); else if (k === 's') f.s = v || Date.now();
    else if (k === 'o'){ f.o = [...new Set([...(v || []), ...f.o])].slice(0, 24); } Save.schedule(); },
  valid(f){ if (f == null) return true; return isObj(f) && Object.keys(f).every(k => ['g', 's', 'o'].includes(k)) && (f.g == null || isNum(f.g, 0, 1e15)) && (f.s == null || isNum(f.s, 0, 1e15))
    && (f.o == null || (Array.isArray(f.o) && f.o.length <= 24 && f.o.every(x => typeof x === 'string' && x.length <= 60))); },
};
const feedNames = list => list.slice(0, 2).map(c => c.name).join(', ') + (list.length > 2 ? ` и ещё ${list.length - 2}` : '');
// подросшие котята (рождённые дома), с прошлого показа
Feed.add(now => { const f = Feed.st(), g = Cats.list().filter(c => c.home !== 'guest' && !c.myth && c.grownAt > f.g && c.grownAt <= now);
  return g.length ? { key: 'grown', icon: '🐱', title: g.length === 1 ? `${g[0].name} подрос` : 'Котята подросли', text: (g.length > 1 ? feedNames(g) + '. ' : '') + 'Можно скрещивать и брать на заказы.', tab: 'breed',
    go: () => { Feed.ack('g', now); UI.openCat ? UI.openCat(g[0].id) : UI.show('breed'); } } : null; });
// вернувшиеся экспедиции
Feed.add(now => { const w = S.w3 && isObj(S.w3.trips) ? S.w3.trips.active : []; const d = (w || []).filter(t => t.end <= now);
  return d.length ? { key: 'trip', icon: '🧭', title: d.length === 1 ? 'Экспедиция вернулась' : `Вернулись экспедиции: ${d.length}`, text: 'Команда ждёт тебя с находками.', tab: 'town', go: () => UI.openTrips() } : null; });
// созревшие грядки
Feed.add(now => { if (typeof Garden === 'undefined' || !isObj(S.garden)) return null; const n = Garden.st().beds.filter(b => b && Garden.ready(b, now)).length;
  return n ? { key: 'garden', icon: '🌱', title: n === 1 ? 'Грядка созрела' : `Созрели грядки: ${n}`, text: 'Урожай можно собрать.', tab: 'town', go: () => UI.openGarden() } : null; });
// выполненные достижения, за которые ещё не забраны монеты
Feed.add(() => { if (typeof Ach === 'undefined') return null; const st = Ach.st(), n = Ach.list().filter(a => a.done && !st.got[a.id]).length;
  return n ? { key: 'ach', icon: '🏆', title: n === 1 ? 'Достижение выполнено' : `Достижений выполнено: ${n}`, text: 'Награда ждёт — загляни в список.', tab: 'home', go: () => UI.openAch() } : null; });
// новые заказы (которые ещё не показывались в ленте)
Feed.add(() => { const f = Feed.st(), fresh = Orders.visible().filter(o => !f.o.includes(o.id));
  return fresh.length ? { key: 'order', icon: '📜', title: fresh.length === 1 ? 'Новый заказ' : `Новые заказы: ${fresh.length}`, text: (fresh[0].from || 'Жители Мурграда') + (fresh.length > 1 ? ' и другие' : '') + ' ждут помощи.', tab: 'home',
    go: () => { Feed.ack('o', fresh.map(o => o.id)); UI.show('home'); setTimeout(() => { const h = [...document.querySelectorAll('#scr-home h2')].find(x => x.textContent === 'Заказы'); if (h) h.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60); } } : null; });
// кот ждёт у порога (подарок за заказ, приз)
Feed.add(() => S.wait && S.wait.length ? { key: 'wait', icon: '🎁', title: S.wait.length === 1 ? `${S.wait[0].name} ждёт у порога` : `У порога ждут котов: ${S.wait.length}`, text: 'Подарок — нужно свободное место.', tab: 'home',
  go: () => { UI.show('home'); setTimeout(() => { const b = document.querySelector('#scr-home .waitbox'); if (b) b.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 60); } } : null);
// подарок под ёлкой
Feed.add(() => typeof Holiday !== 'undefined' && Holiday.giftReady() ? { key: 'gift', icon: '🎄', title: 'Подарок под ёлкой', text: 'В парке у фонтана что-то лежит.', tab: 'town', go: () => UI.show('town') } : null);
// касса города
Feed.add(now => { const r = Town.rate(); if (!r) return null; const n = Math.floor(Math.min(now - S.town.at, CONFIG.town.maxHours * 3600e3) / 3600e3 * r);
  return n >= 5 ? { key: 'cash', icon: '🪙', title: `Касса города: ${n} монет`, text: 'Коты-работники постарались.', tab: 'town', go: () => UI.show('town') } : null; });
// новые бродячие коты
Feed.add(() => { const f = Feed.st(); return S.strays && S.strays.list.length && S.strays.at > f.s ? { key: 'strays', icon: '🐾', title: 'В городе новые бродячие коты', text: 'Может, среди них тот, кто нужен?', tab: 'town', go: () => { Feed.ack('s', S.strays.at); UI.show('town'); } } : null; });

/* ===== Ядро 3: рождение как открытие =====
   Порядок раскрытия признаков котёнка — только по фенотипу (то, что и так видно на карточке). Скрытые аллели сюда не попадают.
   Обычные — первыми и быстро, затем необычные, редкие и мутации — последними. Шансы рождения анимация не трогает. */
const RARITY_STEP = { common: 0, uncommon: 1, rare: 2, legendary: 3 };
const Reveal = {
  chips(k){ const ph = Cats.pheno(k), out = [];
    for (const gid of GENE_IDS){ const G = GENES[gid]; if (!G || (G.kind !== 'look' && G.kind !== 'trait')) continue; const pid = ph[gid];
      if (G.kind === 'trait' && (pid === 'none' || pid == null)) continue; const info = Genetics.phenoInfo(gid, pid); if (!info) continue;
      const mut = !!info.mutant, r = RARITY_STEP[info.rarity] || 0; out.push({ gid, label: G.name, name: info.name, step: mut ? 4 : r, mut, rare: mut || r >= 2 }); }
    return out.map((c, i) => ({ ...c, i })).sort((a, b) => a.step - b.step || a.i - b.i); },
  /** Пауза перед раскрытием признака (мс): обычный — быстро, редкий — с замиранием. */
  delay(c){ return [160, 260, 700, 900, 1000][c.step] || 200; },
  fast(){ return !!(S && S.settings && S.settings.fastBirth); },
};

/* ===== Ядро 5: выбор награды на каждом 5-м уровне, звания династии =====
   S.dyn.pk — уровни (кратные 5), за которые награда уже выбрана в этой династии (необязательное поле).
   Задним числом: у тех, кто уже прошёл 5-е, 10-е… уровни, выбор просто ждёт в ленте — один раз за каждый уровень, ничего не сгорает. */
ITEMS.vet = { name: 'Талон к ветеринару', icon: '🩺', desc: 'Один бесплатный осмотр: ветеринар узнаёт оба аллеля одного гена.' };
const LevelChoice = {
  B(){ return BALANCE.core; },
  st(){ if (!S || !S.dyn) return []; if (!Array.isArray(S.dyn.pk)) S.dyn.pk = []; return S.dyn.pk; },
  /** Уровни, за которые выбор ещё не сделан (по возрастанию). */
  pending(){ const L = Dynasty.level(), e = this.B().choiceEvery, pk = this.st(), out = []; for (let x = e; x <= L; x += e) if (!pk.includes(x)) out.push(x); return out; },
  options(L){ const C = this.B().choice, coins = { id: 'coins', icon: '🪙', name: `${C.coinsPerLevel * L} монет`, coins: C.coinsPerLevel * L };
    const treat = { id: 'treat', icon: '🍗', name: `Угощение ×${C.treatBase + Math.floor(L / C.treatPer)}`, treat: C.treatBase + Math.floor(L / C.treatPer) };
    const dId = C.decorPool[(L / this.B().choiceEvery - 1) % C.decorPool.length], dec = DECOR[dId] ? { id: 'decor', icon: '🛋', name: `«${DECOR[dId].name}»`, decor: dId } : coins;
    const vn = C.vet + Math.floor(L / C.vetPer), vet = { id: 'vet', icon: '🩺', name: `Талон к ветеринару ×${vn}`, vet: vn, hint: 'бесплатно узнать оба аллеля гена' };
    return (L / this.B().choiceEvery) % 2 ? [dec, treat, vet] : [coins, dec, vet]; },
  pick(L, id){ if (!this.pending().includes(L)) return { error: 'Эта награда уже выбрана.' }; const o = this.options(L).find(x => x.id === id); if (!o) return { error: 'Нет такой награды.' };
    let text = o.name;
    if (o.coins) Economy.addCoins(o.coins);
    if (o.treat) Items.add('treat', o.treat);
    if (o.vet) Items.add('vet', o.vet);
    if (o.decor){ if ((S.decor.owned[o.decor] || 0) < CONFIG.room.maxEach) S.decor.owned[o.decor] = (S.decor.owned[o.decor] || 0) + 1; else { Economy.addCoins(BALANCE.levelRewardDecorCoins); text = `+${BALANCE.levelRewardDecorCoins} монет (такой предмет уже есть)`; } }
    this.st().push(L); this.st().sort((a, b) => a - b); Save.schedule(); return { ok: true, text }; },
  valid(pk){ return pk == null || (Array.isArray(pk) && pk.length <= 10 && pk.every(x => isInt(x, 5, 50) && x % 5 === 0)); },
};
const Rank = {
  of(L = Dynasty.level()){ let r = BALANCE.core.ranks[0][1]; for (const [lv, n] of BALANCE.core.ranks) if (L >= lv) r = n; return r; },
  next(L = Dynasty.level()){ return BALANCE.core.ranks.find(([lv]) => lv > L) || null; },
};
Unlocks.add(L => L % BALANCE.core.choiceEvery === 0 ? [{ icon: '🎁', text: 'выбор награды из трёх' }] : []);
Unlocks.add(L => BALANCE.core.ranks.filter(([lv]) => lv === L && lv > 1).map(([, n]) => ({ icon: '🎖', text: `звание «${n}»` })));
Feed.add(() => { const p = LevelChoice.pending(); return p.length ? { key: 'choice', icon: '🎁', title: p.length === 1 ? `Награда за ${p[0]}-й уровень` : `Награды за уровни: ${p.length}`, text: 'Выбери одну из трёх.', tab: 'home', go: () => UI.levelChoice(p[0]) } : null; });
// новая династия — выбор наград снова доступен
(function(){ if (typeof Prestige === 'undefined') return; const ps = Prestige.start.bind(Prestige); Prestige.start = function(...a){ const r = ps(...a); if (r && !r.error && S.dyn) S.dyn.pk = []; return r; }; })();
// талон к ветеринару: сначала тратится талон, монеты — только если талонов нет
(function(){ const kv = Know.vet.bind(Know); Know.vet = function(cat, gid){ if (Items.count('vet') > 0 && cat && cat.g && cat.g[gid]){ if (this.fullyKnown(cat, gid)) return { error: 'Тут и так всё известно.' };
    Items.add('vet', -1); cat.know[gid] = { a: cat.g[gid].slice() }; const r = Notebook.verify(cat, gid); Save.schedule(); return { ok: true, hypo: r, voucher: true }; } return kv(cat, gid); }; })();

/* ===== Ядро 6: «Мечта заводчика» =====
   Игрок выбирает 1–5 признаков (только уже встреченные в Котопедии). Всё считается ТОЛЬКО через playerView (облик + факты + по желанию догадки):
   одинаковые сведения → одинаковый ответ при любом скрытом генотипе. Состояние — необязательное поле S.dream = { t: {ген: признак}, at, n }. */
DYN_LABELS.dream = 'исполненная мечта заводчика';
const Dream = {
  st(){ if (!S) return null; if (!isObj(S.dream)) S.dream = { n: 0 }; return S.dream; },
  target(){ const d = S && isObj(S.dream) ? S.dream : null; return d && isObj(d.t) && Object.keys(d.t).length ? d.t : null; },
  /** Какие признаки можно загадать: виденные в Котопедии (у черт — только сама черта, не «без черты»). */
  choices(gid){ const G = GENES[gid]; if (!G || (G.kind !== 'look' && G.kind !== 'trait')) return [];
    return Genetics.phenoIds(gid).filter(p => !(G.kind === 'trait' && p === 'none') && S.codex && S.codex.genes[gid + ':' + p]); },
  set(t){ if (!isObj(t)) return { error: 'Пустая мечта.' }; const clean = {};
    for (const [g, p] of Object.entries(t)){ if (!Object.prototype.hasOwnProperty.call(GENES, g) || !this.choices(g).includes(p)) continue; clean[g] = p; }
    const n = Object.keys(clean).length; if (!n) return { error: 'Выбери хотя бы один признак.' }; if (n > BALANCE.core.dream.max) return { error: `Не больше ${BALANCE.core.dream.max} признаков.` };
    const d = this.st(); d.t = clean; d.at = Date.now(); Save.schedule(); return { ok: true }; },
  clear(){ const d = this.st(); delete d.t; delete d.at; Save.schedule(); },
  /** Совпадение кота с мечтой — только по облику. */
  match(cat, t = this.target()){ if (!cat || !t) return 0; const ph = Cats.pheno(cat); return Object.entries(t).filter(([g, p]) => ph[g] === p).length; },
  mine(){ return Cats.list().filter(c => (c.home === 'house' || c.home === 'town') && !c.myth); },
  /** Лучший свой кот (по числу совпавших признаков); fulfilled — кот, у которого есть всё. */
  progress(t = this.target()){ if (!t) return null; const need = Object.keys(t).length; let best = null, bn = -1;
    for (const c of this.mine()){ const m = this.match(c, t); if (m > bn){ bn = m; best = c; } } return { need, have: Math.max(0, bn), best, done: bn === need ? best : null }; },
  /** Шанс, что котёнок пары получит признак p гена g — по вариантам генотипов из playerView. */
  geneChance(va, vb, g, p, A, B){ const a = va.genes[g], b = vb.genes[g]; if (a.contradiction || b.contradiction) return { p: 0, lo: 0, hi: 0, sure: false };
    let prev = null; if (g === 'color' && typeof Adv !== 'undefined' && Adv.on() && A && B && !A.myth && !B.myth){ prev = Adv._prev; Adv._prev = { motherA: Adv.sex(A) === 'f' }; }
    try { const L = Genetics.previewGene(g, a.options, b.options), x = L.find(e => e.pheno === p); return { p: x ? x.p : 0, lo: x ? x.lo : 0, hi: x ? x.hi : 0, sure: a.precise && b.precise }; }
    finally { if (prev !== null || (g === 'color' && typeof Adv !== 'undefined' && Adv.on())) Adv._prev = prev; } },
  pairChance(A, B, t = this.target(), cache = {}){ const v = c => cache[c.id] || (cache[c.id] = playerView(c, { useHypo: !!(S.settings && S.settings.useHypo) }));
    const va = v(A), vb = v(B); let p = 1, lo = 1, hi = 1; const genes = {};
    for (const [g, ph] of Object.entries(t)){ const r = this.geneChance(va, vb, g, ph, A, B); genes[g] = r; p *= r.p; lo *= r.lo; hi *= r.hi; }
    return { p, lo, hi, genes }; },
  /** Пары для мечты: все взрослые свои коты (и гости), кто может скрещиваться; лучшие — по шансу. */
  pairs(t = this.target(), top = 3){ if (!t) return []; const cats = Cats.list().filter(c => Breeding.canBreed(c) && !(typeof W3 !== 'undefined' && W3.onTrip(c.id))), cache = {}, out = [];
    for (let i = 0; i < cats.length; i++) for (let j = i + 1; j < cats.length; j++){ const A = cats[i], B = cats[j];
      if (typeof Adv !== 'undefined' && Adv.pairError(A, B)) continue; const r = this.pairChance(A, B, t, cache); if (r.hi > 0) out.push({ A, B, ...r }); }
    return out.sort((x, y) => y.p - x.p || y.hi - x.hi || (x.A.name + x.B.name).localeCompare(y.A.name + y.B.name)).slice(0, top); },
  /** Что узнать, чтобы прогноз стал точнее: неточные гены мечты у котов лучшей пары. Подсказка — как узнать (без раскрытия ответа). */
  advice(pair, t = this.target()){ if (!pair) return []; const out = [];
    for (const c of [pair.A, pair.B]){ const v = playerView(c), may = [], vague = [];
      for (const g of Object.keys(t)){ const x = v.genes[g]; if (x.precise || x.contradiction) continue;
        if (GENES[g].alleles[t[g]] && x.options.some(o => o.a === t[g] || o.b === t[g]) && v.pheno[g] !== t[g]) may.push('«' + Genetics.phenoInfo(g, t[g]).name + '»'); else vague.push('«' + GENES[g].name + '»'); }
      if (may.length) out.push({ cat: c, text: `${c.name} может носить скрыто: ${may.join(', ')}.` });
      if (vague.length) out.push({ cat: c, text: `${c.name}: ${vague.join(', ')} — известно не до конца.` }); }
    if (out.length) out.push({ cat: null, text: 'Как узнать: скрести кота с тем, у кого признак виден, и посмотри на котят — или сходи к ветеринару (талон или монеты).' });
    return out; },  /** План на несколько поколений — только по видимому и известному. */
  plan(t = this.target()){ if (!t) return []; const cats = this.mine(), steps = [];
    const shows = g => cats.filter(c => Cats.pheno(c)[g] === t[g]), carries = g => cats.filter(c => GENES[g].alleles[t[g]] && Know.certain(c, g).includes(t[g]) && Cats.pheno(c)[g] !== t[g]);
    const missing = Object.keys(t).filter(g => !shows(g).length && !carries(g).length);
    if (missing.length) steps.push(`Найти кота с признаками: ${missing.map(g => Genetics.phenoInfo(g, t[g]).name.toLowerCase()).join(', ')}. Загляни к бродячим котам в городе, в заказы и к друзьям — или скрещивай котов, которые могут быть носителями.`);
    const recessive = Object.keys(t).filter(g => carries(g).length && !shows(g).length);
    if (recessive.length) steps.push(`Признаки ${recessive.map(g => '«' + Genetics.phenoInfo(g, t[g]).name + '»').join(', ')} пока только у носителей: скрести двух носителей (или носителя с котом, у которого признак виден) — признак проявится у части котят.`);
    if (Object.keys(t).length > 1) steps.push('Собирай признаки по частям: оставляй котят, у которых видно больше признаков мечты, и скрещивай их между собой.');
    steps.push('Когда в одном коте соберутся все признаки — мечта исполнится.'); return steps; },
  /** Сколько помётов в среднем до первого нужного котёнка (помёт ≈ 1,55 котёнка). */
  litters(p){ if (!(p > 0)) return Infinity; const k = 1 + CONFIG.litter.weights[2]; return Math.max(1, Math.round(1 / (1 - Math.pow(1 - p, k)))); },
  /** Награда за исполненную мечту: опыт и монеты; мечта очищается, можно ставить новую. */
  claim(){ const pr = this.progress(); if (!pr || !pr.done) return { error: 'Мечта ещё не исполнилась.' }; const d = this.st(), n = Object.keys(d.t).length, coins = BALANCE.core.dream.coins + BALANCE.core.dream.perTrait * n;
    Economy.addCoins(coins); Dynasty.add('dream'); d.n = (d.n || 0) + 1; const cat = pr.done; Album.add('dream', cat, `Мечта заводчика исполнилась: ${cat.name}!`); this.clear(); return { ok: true, coins, cat }; },
  valid(d){ if (d == null) return true; if (!isObj(d) || Object.keys(d).some(k => !['t', 'at', 'n'].includes(k))) return false;
    if (d.n != null && !isInt(d.n, 0, 99999)) return false; if (d.at != null && !isNum(d.at, 0, 1e15)) return false;
    if (d.t != null){ if (!isObj(d.t) || Object.keys(d.t).length > BALANCE.core.dream.max) return false;
      for (const [g, p] of Object.entries(d.t)) if (!Object.prototype.hasOwnProperty.call(GENES, g) || typeof p !== 'string' || !Genetics.phenoIds(g).includes(p)) return false; }
    return true; },
};
Feed.add(() => { const pr = Dream.progress(); return pr && pr.done ? { key: 'dream', icon: '🌟', title: 'Мечта исполнилась!', text: `${pr.done.name} — тот самый кот. Забери награду.`, tab: 'breed', go: () => UI.show('breed') } : null; });

/* ===== Ядро 7: детектив генов =====
   Догадка в блокноте может стать «делом» (не больше BALANCE.core.detective.slots одновременно). Награда — только когда догадку подтвердили
   котята (полная) или ветеринар (малая). В момент записи догадки игра ничего не сообщает по настоящему генотипу (перебором не вычислить):
   «дело» и его цена (шанс по сведениям игрока) считаются только из playerView. Опровергнутая пара «кот+ген» второй раз делом не станет. */
DYN_LABELS.detective = 'раскрытое дело детектива'; DYN_LABELS.detectiveVet = 'дело, подтверждённое ветеринаром';
const Detective = {
  _src: null,
  st(){ if (!isObj(S.det)) S.det = { no: [], n: 0 }; if (!Array.isArray(S.det.no)) S.det.no = []; return S.det; },
  key(cat, gid){ return String(cat.id).slice(0, 60) + ':' + gid; },
  open(){ let n = 0; for (const e of Object.values(S.notebook || {})) for (const h of Object.values(e)) if (h && h.c === 1) n++; return n; },
  free(){ return Math.max(0, BALANCE.core.detective.slots - this.open()); },
  /** Шанс по сведениям игрока, что у кота есть аллель a (сумма вариантов генотипа, где он встречается). */
  prior(cat, gid, a){ const o = playerView(cat).genes[gid].options; let p = 0; for (const x of o) if (x.a === a || x.b === a) p += x.p; return Math.max(0, Math.min(1, p)); },
  canCase(cat, gid){ return this.free() > 0 && !this.st().no.includes(this.key(cat, gid)) && Notebook.choices(cat, gid).length >= 2; },
  reward(h, src){ const D = BALANCE.core.detective, kitten = src === 'kitten', share = kitten && h.p > D.easy ? D.easyShare : 1;
    return Math.round((kitten ? BALANCE.xp.per.detective : BALANCE.xp.per.detectiveVet) * share); },
  valid(d){ if (d == null) return true; if (!isObj(d) || Object.keys(d).some(k => !['no', 'n'].includes(k))) return false;
    if (d.n != null && !isInt(d.n, 0, 1e6)) return false; return d.no == null || (Array.isArray(d.no) && d.no.length <= 300 && d.no.every(x => typeof x === 'string' && x.length <= 80)); },
};
(function(){ const set = Notebook.set.bind(Notebook), ver = Notebook.verify.bind(Notebook), af = Know.addFact.bind(Know);
  Notebook.set = function(cat, gid, a, sure, note){ const old = Cats.hypo(cat, gid), wasCase = !!(old && old.c === 1), isCase = wasCase || Detective.canCase(cat, gid), p = isCase ? Detective.prior(cat, gid, a) : null;
    set(cat, gid, a, sure, note); const h = Cats.hypo(cat, gid); if (h && isCase){ h.c = 1; h.p = Math.round(p * 1000) / 1000; Save.schedule(); } };
  Notebook.verify = function(cat, gid){ const h = Cats.hypo(cat, gid), hc = h && h.c === 1 ? { ...h } : null, r = ver(cat, gid);
    if (hc && r === 'confirmed'){ const xp = Detective.reward(hc, Detective._src), D = Detective.st(); D.n++;
      Dynasty.add(Detective._src === 'kitten' ? 'detective' : 'detectiveVet', xp / ((Detective._src === 'kitten' ? BALANCE.xp.per.detective : BALANCE.xp.per.detectiveVet) || 1));
      if (typeof UI !== 'undefined' && UI.toast) UI.toast(`🔍 Дело раскрыто: ${cat.name}! +${xp} опыта династии`); }
    if (hc && r === 'refuted'){ const D = Detective.st(), k = Detective.key(cat, gid); if (!D.no.includes(k)){ D.no.push(k); if (D.no.length > 300) D.no.shift(); } }
    return r; };
  Know.addFact = function(cat, gid, a){ const prev = Detective._src; Detective._src = 'kitten'; try { return af(cat, gid, a); } finally { Detective._src = prev; } };
})();

/* ===== Ядро 8: свои породы =====
   Только по облику (фенотипу): никаких скрытых генов. S.mybreeds = [{ id, n, t: {ген: признак}, at, by }] — необязательное поле. */
DYN_LABELS.mybreed = 'своя порода';
const MyBreeds = {
  B(){ return BALANCE.core.breed; },
  list(){ return S && Array.isArray(S.mybreeds) ? S.mybreeds : []; },
  genes(){ return GENE_IDS.filter(g => GENES[g].kind === 'look' || GENES[g].kind === 'trait'); },
  /** Признаки, общие для кота, родителя и деда/бабушки (лучшая линия). */
  lineTraits(cat){ if (!cat || cat.myth || !Array.isArray(cat.parents)) return {}; const ph = Cats.pheno(cat); let best = {};
    for (const pid of cat.parents){ const P = pid && Cats.get(pid); if (!P || P.myth || !Array.isArray(P.parents)) continue; const pp = Cats.pheno(P);
      for (const gid of P.parents){ const G = gid && Cats.get(gid); if (!G || G.myth) continue; const gp = Cats.pheno(G), t = {};
        for (const g of this.genes()){ if (GENES[g].kind === 'trait' && ph[g] === 'none') continue; if (ph[g] === pp[g] && ph[g] === gp[g]) t[g] = ph[g]; }
        if (Object.keys(t).length > Object.keys(best).length) best = t; } }
    return best; },
  same(a, b){ const ka = Object.keys(a), kb = Object.keys(b); return ka.length === kb.length && ka.every(k => a[k] === b[k]); },
  taken(t){ return this.list().some(b => this.same(b.t, t)) || BREEDS.some(b => this.same(b.need, t)); },
  canRegister(cat){ if (!cat || cat.home === 'guest') return false; const t = this.lineTraits(cat); return Object.keys(t).length >= this.B().min && this.list().length < this.B().limit; },
  register(cat, name, traits){ if (!cat || cat.home === 'guest') return { error: 'Порода регистрируется по своему коту.' };
    const n = sanitizeText(name, this.B().nameMax); if (!n || n.length < 2) return { error: 'Придумай название (от 2 букв).' };
    if (this.list().some(b => b.n.toLowerCase() === n.toLowerCase()) || BREEDS.some(b => b.name.toLowerCase() === n.toLowerCase())) return { error: 'Такое название уже есть.' };
    if (this.list().length >= this.B().limit) return { error: `Не больше ${this.B().limit} своих пород.` };
    const line = this.lineTraits(cat), t = {}; for (const g of (Array.isArray(traits) ? traits : Object.keys(line))) if (Object.prototype.hasOwnProperty.call(line, g)) t[g] = line[g];
    const k = Object.keys(t).length; if (k < this.B().min) return { error: `Нужно не меньше ${this.B().min} признаков, которые держатся три поколения.` }; if (k > this.B().max) return { error: `Не больше ${this.B().max} признаков.` };
    if (this.taken(t)) return { error: 'Порода с таким набором признаков уже есть.' };
    if (!Array.isArray(S.mybreeds)) S.mybreeds = []; const b = { id: 'mb' + Date.now().toString(36) + S.mybreeds.length, n, t, at: Date.now(), by: cat.id };
    S.mybreeds.push(b); Dynasty.add('discovery', this.B().xp); Album.add('level', cat, `Зарегистрирована порода «${n}»: ${cat.name} — её основатель.`); Save.schedule(); return { ok: true, breed: b }; },
  matches(cat, t){ const ph = Cats.pheno(cat); return Object.entries(t).every(([g, p]) => ph[g] === p); },
  /** Своя порода кота (самая подробная из подходящих); у гостя — порода друга из кода. */
  ofCat(cat){ if (!cat || cat.myth) return null; let best = null; for (const b of this.list()) if (this.matches(cat, b.t) && (!best || Object.keys(b.t).length > Object.keys(best.t).length)) best = b;
    if (best) return best; return cat.brd && isObj(cat.brd) && isObj(cat.brd.t) && this.matches(cat, cat.brd.t) ? { n: cat.brd.n, t: cat.brd.t, friend: true } : null; },
  traitsText(t){ return Object.entries(t).map(([g, p]) => Genetics.phenoInfo(g, p).name.toLowerCase()).join(', '); },
  validT(t){ if (!isObj(t)) return false; const k = Object.keys(t); return k.length >= 1 && k.length <= 5 && k.every(g => Object.prototype.hasOwnProperty.call(GENES, g) && typeof t[g] === 'string' && Genetics.phenoIds(g).includes(t[g])); },
  valid(a){ if (a == null) return true; if (!Array.isArray(a) || a.length > 20) return false;
    return a.every(b => isObj(b) && typeof b.id === 'string' && b.id.length <= 32 && typeof b.n === 'string' && b.n.length >= 1 && b.n.length <= 24 && this.validT(b.t) && isNum(b.at, 0, 1e15) && (b.by == null || (typeof b.by === 'string' && b.by.length <= 32))); },
  /** Порода из кода друга: только название и видимые признаки; принимается, только если кот правда так выглядит. */
  fromCode(x, cat){ if (!isObj(x)) return null; const n = sanitizeText(x.n, 24); if (!n || !this.validT(x.t)) return null; const t = {};
    for (const [g, p] of Object.entries(x.t)) if (g !== '__proto__' && g !== 'constructor' && g !== 'prototype') t[g] = p; return cat && !this.matches(cat, t) ? null : { n, t }; },
};
/* Выставки: категория «Лучший представитель породы» (своя порода или порода из Котопедии). */
SHOW_CATS.breed = { name: 'Лучший представитель породы', text: 'Только для котов породы — своей или из Котопедии. Чем больше признаков породы, тем выше оценка.' };
(function(){ const sc = W3.score.bind(W3), en = W3.enter.bind(W3);
  const info = c => { const own = MyBreeds.ofCat(c); if (own && !own.friend) return { n: Object.keys(own.t).length, own: true }; const b = Genetics.breedOf(Cats.pheno(c)); return b ? { n: Object.keys(b.need).length, own: false } : null; };
  W3.score = function(c, cat, day = Casino.today(), th = this.theme()){ if (cat !== 'breed') return sc(c, cat, day, th); const i = info(c); if (!i) return 0;
    const B = this.B().shows, K = MyBreeds.B().show, acts = Math.min(6, (playerView(c).actions || []).length), care = Cats.groomed(c) ? 1 : 0;
    return Math.round(K.base + i.n * K.perTrait + (i.own ? K.own : 0) + acts + care * B.care * .6 + this.luck(c, day, cat) * B.luck); };
  W3.enter = function(catId, cat){ if (cat === 'breed'){ const c = Cats.get(catId); if (c && !c.myth && !info(c)) return { error: 'В этой категории — только коты породы (своей или из Котопедии).' }; } return en(catId, cat); };
  const ac = Social.acceptCat.bind(Social);
  Social.acceptCat = function(code){ const r = ac(code); if (r && r.id && !r.error){ try { const p = CatCode.decode(code), b = p.breed && MyBreeds.fromCode(p.breed, r); if (b){ r.brd = b; Save.schedule(); } } catch (e) {} } return r; };
})();

/* ===== Ядро 9: постепенное открытие города =====
   S.cg = { s: [объявленные], n: [новые, ещё не посещённые] } есть только у новых игроков (создаётся в newState).
   Нет поля (старое сохранение) или «Новая династия» → всё открыто: у играющих ничего не закрывается. */
const CityGate = {
  NAMES: { garden: '🌻 Сад и кухня', photo: '📸 Фото-ателье', shows: '🏆 Выставка котов', decor: '🏮 Украсить город', playground: '🎲 Игровой дворик', trips: '🧭 Экспедиции', casino: '🎰 Казино «Мурлюкс»' },
  ICONS: { '🌻': 'garden', '📸': 'photo', '🏆': 'shows', '🏮': 'decor', '🎲': 'playground', '🧭': 'trips' },
  on(){ return !!(S && isObj(S.cg)); },
  level(id){ return BALANCE.core.city[id] || 1; },
  open(id){ return !this.on() || !BALANCE.core.city[id] || Dynasty.level() >= this.level(id); },
  locked(){ return Object.keys(BALANCE.core.city).filter(id => !this.open(id)); },
  /** Что открылось к уровню L и ещё не объявлено. */
  fresh(){ if (!this.on()) return []; const s = S.cg.s; return Object.keys(BALANCE.core.city).filter(id => this.open(id) && !s.includes(id)); },
  announce(){ const f = this.fresh(); if (!f.length) return []; S.cg.s.push(...f); S.cg.n = [...new Set([...(S.cg.n || []), ...f])]; Save.schedule(); return f; },
  seen(id){ if (this.on() && Array.isArray(S.cg.n)){ S.cg.n = S.cg.n.filter(x => x !== id); Save.schedule(); } },
  valid(c){ if (c == null) return true; if (!isObj(c) || Object.keys(c).some(k => !['s', 'n'].includes(k))) return false; const ok = a => a == null || (Array.isArray(a) && a.length <= 20 && a.every(x => typeof x === 'string' && Object.prototype.hasOwnProperty.call(BALANCE.core.city, x)));
    return ok(c.s) && ok(c.n); },
};
(function(){ const ns = newState, ps = Prestige.start.bind(Prestige);
  newState = function(){ const s = ns.apply(this, arguments); s.cg = { s: [], n: [] }; return s; };
  Prestige.start = function(){ const r = ps.apply(this, arguments); if (r && !r.error && S) delete S.cg; return r; };
})();
Unlocks.add(L => CityGate.on() ? Object.keys(BALANCE.core.city).filter(id => CityGate.level(id) === L && Dynasty.level() < L).map(id => ({ icon: CityGate.NAMES[id].split(' ')[0], text: CityGate.NAMES[id].replace(/^\S+\s/, '').toLowerCase() })) : []);
Feed.add(() => { if (!CityGate.on() || !(S.cg.n || []).length) return null; const n = S.cg.n; return { key: 'city', icon: '🗺', title: n.length > 1 ? `Новые места в городе: ${n.length}` : 'Новое место в городе!',
  text: n.map(id => CityGate.NAMES[id].replace(/^\S+\s/, '')).join(', '), tab: 'town', go: () => { UI.show('town'); setTimeout(() => { const a = document.querySelector('#scr-town .w3list'); if (a) a.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 200); } }; });

/* ===== Ядро 10: траты на генетику — «Генетическая лаборатория» =====
   S.lab = { b: [книги], u: [улучшения], map: 1 } — необязательное поле. Всё показывает только знания игрока (playerView / Know). */
const LAB_BOOKS = {
  abc: { name: 'Азбука наследования', icon: '📗', text: 'Каждый родитель отдаёт котёнку один из двух своих аллелей — пятьдесят на пятьдесят. Скрытый (рецессивный) признак виден, только когда оба аллеля одинаковые. Два носителя дают такого котёнка примерно в каждом четвёртом случае; носитель и кот с видимым признаком — в каждом втором.' },
  carriers: { name: 'Как искать носителей', icon: '📘', text: 'Если у двух котов без признака родился котёнок с признаком — оба родителя носители. Чтобы проверить кота, скрести его с котом, у которого признак виден: если среди котят есть с признаком — он носитель. После прочтения в карточке кота видны шансы носительства по твоим сведениям.' },
  mutations: { name: 'Тайны мутаций', icon: '📙', text: 'Мутация — это новый аллель. Она случается редко и меняет один аллель одного гена. Мутантный аллель наследуется как обычный: если он рецессивный, сначала появятся скрытые носители. Береги котят от мутантных родителей — даже если признак не виден.' },
  lines: { name: 'Чистые линии', icon: '📕', text: 'Чтобы закрепить признак, скрещивай котов, у которых он виден, и оставляй котят с ним. Через три поколения такие коты — основа своей породы. Проверенные у ветеринара гены делают прогноз точным, и помёты перестают удивлять.' },
};
DYN_LABELS.book = 'прочитанная книга';
const Lab = {
  B(){ return BALANCE.core.lab; },
  st(){ if (!isObj(S.lab)) S.lab = { b: [], u: [] }; if (!Array.isArray(S.lab.b)) S.lab.b = []; if (!Array.isArray(S.lab.u)) S.lab.u = []; return S.lab; },
  has(kind, id){ const l = S && isObj(S.lab) ? S.lab : null; if (!l) return false; if (kind === 'map') return l.map === 1; return Array.isArray(l[kind]) && l[kind].includes(id); },
  pay(n){ if (S.coins < n) return { error: `Нужно ${n} монет.` }; Economy.addCoins(-n); return null; },
  vetPrice(){ return Math.max(1, Math.round(CONFIG.vetPrice * (this.has('u', 'cabinet') ? 1 - this.B().cabinetCut : 1))); },
  /** Полный осмотр: все ещё не известные гены кота за раз, со скидкой. */
  unknown(cat){ return GENE_IDS.filter(g => !Know.fullyKnown(cat, g)); },
  examPrice(cat){ return Math.ceil(this.unknown(cat).length * this.vetPrice() * this.B().exam); },
  exam(cat){ if (!cat || cat.myth) return { error: 'Этого кота осмотреть нельзя.' }; const U = this.unknown(cat); if (!U.length) return { error: 'Тут и так всё известно.' };
    const e = this.pay(this.examPrice(cat)); if (e) return e; for (const g of U){ cat.know[g] = { a: cat.g[g].slice() }; Notebook.verify(cat, g); } Save.schedule(); return { ok: true, n: U.length }; },
  buyMap(){ if (this.has('map')) return { error: 'Карта уже есть.' }; const e = this.pay(this.B().map); if (e) return e; this.st().map = 1; Save.schedule(); return { ok: true }; },
  /** Карта рода по гену: кот, родители, бабушки и дедушки — только то, что знает игрок (ячейки playerView). */
  map(cat, gid){ const row = (c, who) => { if (!c) return { who, name: '—', slots: null }; const v = playerView(c).genes[gid]; return { who, name: c.name, slots: v.slots.map(s => s.state === 'unknown' || s.state === 'hypo' ? null : s.allele) }; };
    const P = (cat.parents || []).map(id => id && Cats.get(id)), G = P.flatMap(p => p && p.parents ? p.parents.map(id => id && Cats.get(id)) : [null, null]);
    return [row(cat, 'кот'), row(P[0], 'родитель'), row(P[1], 'родитель'), ...G.slice(0, 4).map(g => row(g, 'дед/бабушка'))]; },
  growing(){ return Cats.list().filter(c => !c.myth && c.home !== 'guest' && !Cats.isGrown(c)); },
  cornerPrice(){ return this.growing().length * this.B().corner; },
  corner(){ const K = this.growing(); if (!K.length) return { error: 'Сейчас никто не растёт.' }; const e = this.pay(this.cornerPrice()); if (e) return e; const now = Date.now();
    for (const k of K) k.grownAt = Math.round(now + Math.max(0, k.grownAt - now) / 2); Save.schedule(); return { ok: true, n: K.length }; },
  buyBook(id){ if (!LAB_BOOKS[id]) return { error: 'Нет такой книги.' }; if (this.has('b', id)) return { error: 'Эта книга уже на полке.' }; const e = this.pay(this.B().books[id]); if (e) return e; this.st().b.push(id); Save.schedule(); return { ok: true }; },
  buyUpgrade(id){ if (!this.B().upgrades[id]) return { error: 'Нет такого улучшения.' }; if (this.has('u', id)) return { error: 'Уже есть.' }; const e = this.pay(this.B().upgrades[id]); if (e) return e; this.st().u.push(id); Save.schedule(); return { ok: true }; },
  /** «Как искать носителей»: шанс по сведениям игрока, что кот скрыто несёт аллель (5–95%). */
  carrierChances(cat){ const v = playerView(cat), out = []; for (const g of GENE_IDS){ const x = v.genes[g]; if (x.precise || x.contradiction) continue;
      const shown = new Set(x.slots.filter(s => s.state === 'shown' || s.state === 'known').map(s => s.allele)), P = {};
      for (const o of x.options) for (const a of new Set([o.a, o.b])) if (!shown.has(a)) P[a] = (P[a] || 0) + o.p;
      for (const [a, p] of Object.entries(P)) if (p >= .05 && p <= .95) out.push({ gid: g, a, p }); }
    return out.sort((a, b) => b.p - a.p).slice(0, 6); },
  valid(l){ if (l == null) return true; if (!isObj(l) || Object.keys(l).some(k => !['b', 'u', 'map'].includes(k))) return false; if (l.map != null && l.map !== 1) return false;
    const ok = (a, src) => a == null || (Array.isArray(a) && a.length <= 10 && a.every(x => typeof x === 'string' && Object.prototype.hasOwnProperty.call(src, x)));
    return ok(l.b, LAB_BOOKS) && ok(l.u, BALANCE.core.lab.upgrades); },
};
(function(){ const kv = Know.vet.bind(Know), br = Breeding.breed.bind(Breeding);
  // кабинет ветеринара: проверка дешевле (цена на время вызова)
  Know.vet = function(cat, gid){ if (!Lab.has('u', 'cabinet')) return kv(cat, gid); const p = CONFIG.vetPrice; CONFIG.vetPrice = Lab.vetPrice(); try { return kv(cat, gid); } finally { CONFIG.vetPrice = p; } };
  // тёплая детская: котята растут быстрее
  Breeding.breed = function(){ const r = br.apply(this, arguments); if (r && r.kittens && Lab.has('u', 'nursery')){ const now = Date.now(), k = 1 - Lab.B().nurseryCut;
      for (const c of r.kittens) if (c.grownAt > now) c.grownAt = Math.round(now + (c.grownAt - now) * k); } return r; };
})();

/* ===== Ядро 11: повторяемые траты на генетику (монеты не копятся без дела) ===== */
Object.assign(Lab, {
  /** Объявление в газете: признаки, которые можно заказать — уже встреченные, не мутации и не легендарные. */
  advertChoices(){ const out = []; for (const g of GENE_IDS){ if (GENES[g].kind !== 'look' && GENES[g].kind !== 'trait') continue;
      for (const p of Genetics.phenoIds(g)){ if (GENES[g].kind === 'trait' && p === 'none') continue; const i = Genetics.phenoInfo(g, p); if (!i || i.mutant || !this.B().advert[i.rarity]) continue;
        if (S.codex && S.codex.genes[g + ':' + p]) out.push({ gid: g, pid: p, name: i.name, rarity: i.rarity, price: this.B().advert[i.rarity] }); } }
    return out; },
  advert(gid, pid){ const c = this.advertChoices().find(x => x.gid === gid && x.pid === pid); if (!c) return { error: 'Такое объявление дать нельзя.' };
    if (S.flags.tutorial < TUTORIAL.done) return { error: 'Сначала закончи знакомство с городом.' };
    const combo = (GENES[gid].combos || []).find(x => x.id === pid), R = mulberry32(randSeed());
    let pair = combo ? [combo.a, combo.b] : null; if (!pair){ const C = Genetics.candidates(gid, pid, []); let r = R(), k = C[C.length - 1]; for (const x of C){ r -= x.w; if (r < 0){ k = x; break; } } pair = k ? [k.a, k.b] : [pid, pid]; }
    const e = this.pay(c.price); if (e) return e; const cat = Cats.wild('stray', R, g => { g[gid] = pair.slice(); }); cat.home = 'town';
    S.strays.list.push(cat); if (S.strays.list.length > 6) S.strays.list.shift(); Save.schedule(); return { ok: true, cat, price: c.price }; },
  callStrays(){ if (S.flags.tutorial < TUTORIAL.done) return { error: 'Сначала закончи знакомство с городом.' }; const e = this.pay(this.B().strays); if (e) return e; Strays.refresh(true); Save.schedule(); return { ok: true }; },
});
