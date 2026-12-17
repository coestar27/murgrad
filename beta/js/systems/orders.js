/* Заказы: ручные (ORDERS, по порядку), генератор (когда ручные кончились) и странный заказ недели. */
const Orders = {
  done(id){ return !!S.orders[id]; },
  manual(type){ return ORDERS.filter(o => o.type === type && !this.done(o.id) && this.bOpen(o.building) && (!o.level || this.levelOpen(o.level))); },
  /** Сложный уровень открывается, когда пройдены все обычные уровни его здания. */
  levelOpen(id){ const L = LEVELS[id]; if (!L || !L.hard || Dev.on()) return true;
    return Object.keys(LEVELS).filter(k => LEVELS[k].building === L.building && !LEVELS[k].hard && !LEVELS[k].rule && !LEVELS[k].team).every(k => S.puzzles[k]); },
  /** Заказ от закрытого здания ждёт, пока здание не откроется. */
  bOpen(name){ const b = Object.keys(BUILDINGS).find(k => BUILDINGS[k] === name); return !b || Town.isOpen(b); },
  /** Открытые заказы: по CONFIG.ordersVisible каждого типа; пустые места занимает генератор. В обучении — только первые два. */
  visible(){
    if (S.flags.tutorial < TUTORIAL.done) return ORDERS.slice(0, 2).filter(o => !this.done(o.id));
    this.fillGen();
    const out = [];
    for (const type of ['puzzle', 'breed']) out.push(...this.manual(type).slice(0, CONFIG.ordersVisible[type]), ...S.gen.list.filter(o => o.type === type));
    out.push(...this.special().slice(0, 1)); // особый заказ от знакомых из «Свои коты и пасхалки» — по одному
    out.push(...Holiday.orders()); // дополнение 3: новогодние заказы
    return out; },
  special(){ return Social.custom().orders.filter(o => !this.done(o.id)); },
  active(){ return this.visible(); },
  get(id){ return ORDERS.find(o => o.id === id) || Holiday.ORDERS.find(o => o.id === id) || S.gen.list.find(o => o.id === id) || Social.custom().orders.find(o => o.id === id) || null; },
  matches(cat, need){ const ph = Cats.pheno(cat); return Object.entries(need).every(([g, v]) => ph[g] === v); },
  /** Свои коты (не гости) — для проверки целей разведения. */
  own(){ return Cats.list().filter(c => c.home !== 'guest'); },
  /** Текст признаков заказа: «тихий, окрас: рыжий». */
  needText(need){ return Object.entries(need).map(([g, v]) => GENES[g].kind === 'trait' ? GENES[g].alleles[v].name.toLowerCase()
    : `${GENES[g].name.toLowerCase()}: ${phenoLabel(g, v).toLowerCase()}`).join(', '); },
  /** Как заказ выглядит в интерфейсе (ручной или сгенерированный). */
  card(o){ if (!o.id.startsWith('gen_')) return o;
    const R = RESIDENTS[o.who], T = GEN_TEXTS[o.type], t = T[Number(o.id.slice(4)) % T.length];
    return { ...o, from: R.name, building: BUILDINGS[R.b] || (DISTRICTS[R.b] || {}).name || '', text: t.replace('{need}', this.needText(o.need)).replace('{level}', o.level ? LEVELS[o.level].name : '') }; },
  /** Новая цель для генератора: случайное сочетание черты и внешности из «диких» вариантов (их всегда приносят бродячие коты). */
  generate(type){
    const R = Math.random, pick = a => a[(R() * a.length) | 0];
    const wild = g => Genetics.phenoIds(g).filter(v => { const i = Genetics.phenoInfo(g, v); return !i.mutant && v !== 'none'; });
    const levels = Object.keys(S.puzzles).filter(id => LEVELS[id] && !LEVELS[id].pair && !LEVELS[id].rule);
    if (type === 'puzzle' && !levels.length) type = 'breed';
    let need = {};
    for (let t = 0; t < 12; t++){ need = {};
      const looks = LOOK_GENES.slice().sort(() => R() - .5), nLook = type === 'breed' ? 1 + (R() < .5 ? 1 : 0) : 1;
      if (type === 'breed' || R() < .5){ const tg = pick(TRAIT_GENES); need[tg] = pick(wild(tg)); }
      for (let i = 0; i < nLook; i++) need[looks[i]] = pick(wild(looks[i]));
      if (!this.own().some(c => this.matches(c, need))) break; }
    const level = type === 'puzzle' ? pick(levels) : undefined, b = level ? LEVELS[level].building : null;
    const whoList = RESIDENTS.map((r, i) => i).filter(i => b ? RESIDENTS[i].b === b : Town.isOpen(RESIDENTS[i].b) || !!DISTRICTS[RESIDENTS[i].b]); // волна 2: жители районов тоже заказывают
    const extra = Object.keys(need).length - 1;
    const n = ++S.gen.n, o = { id: 'gen_' + n, type, need, level, who: pick(whoList),
      reward: type === 'puzzle' ? CONFIG.rewardsMore.genPuzzle : CONFIG.rewardsMore.genBreed + extra * CONFIG.rewardsMore.genFeature };
    if (n % CONFIG.genGiftEvery === 0) o.gift = 'stray'; // каждый N-й заказ генератора приглашает бродячего кота
    return o; },
  fillGen(){ let changed = false;
    for (const type of ['puzzle', 'breed']){ const want = Math.max(0, CONFIG.ordersVisible[type] - this.manual(type).length);
      if (type === 'puzzle' && !Object.keys(S.puzzles).some(id => LEVELS[id] && !LEVELS[id].pair && !LEVELS[id].rule)) continue;
      while (S.gen.list.filter(o => o.type === type).length < want){ S.gen.list.push(this.generate(type)); changed = true; } }
    if (changed) Save.schedule(); },
  complete(o, reward, catName){ S.orders[o.id] = { at: Date.now(), cat: catName }; Dynasty.add('order');
    if (o.id.startsWith('gen_')) S.gen.list = S.gen.list.filter(x => x.id !== o.id);
    if (reward) Economy.addCoins(reward); Save.schedule(); },
  /** Цель разведения выполняется сама, как только у игрока появился подходящий кот (родился, приютили или уже был). */
  checkBreed(cats, delay = 2600){ const out = [];
    for (const o of this.visible().filter(o => o.type === 'breed')){
      const k = cats.find(c => c.home !== 'guest' && this.matches(c, o.need)); if (!k) continue;
      const reward = o.reward != null ? o.reward : CONFIG.rewards.breedOrder;
      this.complete(o, reward, k.name); Cats.grow(k, 'od'); const gift = o.gift ? this.giveGift(o.gift) : null; out.push({ o, k, reward, gift }); }
    // правки 5: несколько заказов сразу — один тост «Выполнено заказов: 3, +75 монет»
    const msg = this.breedToast(out); if (msg) setTimeout(() => UI.toast(msg), delay);
    return out; },
  breedToast(out){ if (!out.length) return ''; const gifts = out.filter(x => x.gift).map(x => this.giftText(x.gift)).join('. ');
    if (out.length === 1){ const { k, reward } = out[0]; return Tr(`Заказ выполнен: {name} — то, что нужно! +{reward}{a}`, { name: k.name, reward, a: gifts ? '. ' + gifts : '' }); }
    const sum = out.reduce((a, x) => a + x.reward, 0); return Tr(`Выполнено заказов: {n}, +{sum} {a}{b}`, { n: out.length, sum, a: plural(sum, 'монета', 'монеты', 'монет'), b: gifts ? '. ' + gifts : '' }); },
  /** Итог головоломки. ctx: { levelId, catIds, orderId?, weekly? }.
      Ручной заказ — монеты за звёзды и переезд котов на работу; генератор — фиксированная награда; заказ недели — раз в неделю. */
  finishPuzzle(ctx, stars){
    if (typeof ctx === 'string') ctx = { levelId: ctx, catIds: [arguments[1]] }, stars = arguments[2]; // старый вызов (отладка)
    const { levelId, catIds } = ctx, L = LEVELS[levelId], prev = (S.puzzles[levelId] && S.puzzles[levelId].stars) || 0;
    let order = ctx.orderId ? this.get(ctx.orderId) : null;
    if (!order && !ctx.weekly) order = ORDERS.find(o => o.level === levelId && !this.done(o.id)) || null;
    let coins = 0, moved = [], kind = 'replay', gift = null;
    if (order && !this.done(order.id)){
      if (order.id.startsWith('gen_')){ coins = order.reward; kind = 'gen'; this.complete(order, 0, (Cats.get(catIds[0]) || {}).name); }
      else { coins = CONFIG.rewards.stars[stars]; kind = 'order'; this.complete(order, 0); Town.collect(); // касса города — до прихода новых работников
        // кот остаётся работать в здании, если там есть свободное рабочее место (дополнение 1)
        for (const id of catIds){ const cat = Cats.get(id); if (cat && !Cats.busy(cat) && (cat.home === 'house' || (cat.home === 'town' && !cat.job)) && Places.freeAt(L.building) > 0){ cat.home = 'town'; cat.job = L.building; moved.push(cat);
          Album.add('work', cat, Tr(`{name} {a} заказ и остался работать: {b}.`, { name: cat.name, a: catG(cat, 'выполнил', 'выполнила'), b: BUILDINGS[L.building] })); } } }
      if (order.gift) gift = this.giveGift(order.gift); }
    else if (ctx.weekly && Weekly.current() === levelId && !Weekly.done()){ coins = CONFIG.rewardsMore.weird; kind = 'weekly'; S.weekly = { w: Weekly.week(), done: 1 }; }
    else if (stars > prev) coins = (stars - prev) * CONFIG.rewards.improve;
    S.puzzles[levelId] = { stars: Math.max(prev, stars) };
    if (kind !== 'replay') catIds.forEach(id => Cats.grow(Cats.get(id), 'od'));
    if (stars > prev) Dynasty.add('star', stars - prev); // опыт династии: больше за звёзды // дополнение 2: выполненный заказ — шаг взросления
    if (catIds.length === 2){ const [a, b] = catIds.map(id => Cats.get(id)); if (a && b) Rel.add(a, b, CONFIG.rel.pairPuzzle); }
    const bonus = (kind === 'order' || kind === 'gen' || kind === 'weekly') ? Groom.bonus(catIds.map(id => Cats.get(id))) : 0;
    if (bonus && coins) coins = Math.round(coins * (1 + bonus));
    if (coins) Economy.addCoins(coins);
    if (levelId === 'library1' && S.flags.tutorial < TUTORIAL.done){ S.flags.tutorial = TUTORIAL.done; Tutorial.strays(); }
    Save.schedule();
    return { coins, moved, kind, best: S.puzzles[levelId].stars, gift };
  },
  /** Подарок за заказ (дополнение 1): новый кот (ждёт у порога, если нет места) или приглашение бродячего кота в город. */
  giveGift(kind){
    if (kind === 'cat'){ const c = Cats.wild('gift'), where = Wait.add(c, 'gift'); return { kind, cat: c, where }; }
    if (kind === 'stray'){ const c = Cats.wild('stray'); c.home = 'town'; S.strays.list.push(c); if (S.strays.list.length > 6) S.strays.list.shift(); Save.schedule(); return { kind, cat: c }; }
    return null; },
  giftText(g){ if (!g) return '';
    return g.kind === 'stray' ? Tr(`В город пришёл приглашённый бродяга {name} — загляни в «Город».`, { name: g.cat.name })
      : g.where === 'home' ? Tr(`Подарок: {name} теперь живёт в кошатнике!`, { name: g.cat.name }) : Tr(`Подарок: {name} ждёт у порога, пока дома не появится свободное место.`, { name: g.cat.name }); },
};
/* Странный заказ недели: пул WEIRD по кругу, неделя считается от понедельника. Награда — один раз за неделю. */
const Weekly = {
  week(now = Date.now()){ return Math.floor((now / 864e5 + 3) / 7); },
  current(){ return WEIRD[this.week() % WEIRD.length]; },
  done(){ return S.weekly.w === this.week() && !!S.weekly.done; },
  /** Через сколько дней сменится странный заказ. */
  daysLeft(){ return Math.max(1, Math.ceil((this.week() + 1) * 7 - 3 - Date.now() / 864e5)); },
};

/* =====================================================================
   8. ГОРОД, ЗДАНИЯ И ЭКОНОМИКА — этап 6
   ===================================================================== */
const Economy = {
  addCoins(n){ S.coins = Math.max(0, Math.round(S.coins + n)); UI.updateCoins(); Save.schedule(); },
};
