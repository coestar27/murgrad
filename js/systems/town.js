/* Редкие гости: порядок мутаций, которые они приносят (по кругу). */
/** Вкладки Котопедии (дополнение 2: «Рыбы»; позже — путеводитель). */
const CODEX_TABS = [['breeds', Tr('Породы и мутации')], ['genes', Tr('Книга генов')], ['fish', Tr('Рыбы')], ['myth', Tr('Мифические')], ['guide', Tr('Путеводитель')]];
/** Фильтры коллекции по редкости (дополнение 2: окрашены в цвета уровней). */
const RARITY_FILTERS = [['common', Tr('Любая редкость')], ['uncommon', Tr('Необычные+')], ['rare', Tr('Редкие+')], ['legendary', Tr('Легендарные+')], ['mythic', Tr('Мифические')]];
const RARE_GUESTS = [['ears','tufted'], ['color','lilac'], ['tail','spring'], ['mouth','fang'], ['pattern','swirl'], ['eyes','odd'],
  ['fur','rex'], ['pattern','moon'], ['ears','fold'], ['paws','beans'], ['color','mint'], ['fluffy','toasty'], ['mouth','moustache'], ['eyes','third'], ['tail','twin'],
  ['color','golden'], ['fur','star']];
/* Бродячие коты: раз в CONFIG.strays.hours в город приходит новая компания. Один из них всегда несёт (и показывает)
   признак, нужный для открытого заказа на разведение, — недостающие гены всегда можно найти. Приютить — бесплатно. */
const Strays = {
  /** Обновить компанию, если подошло время. Отсутствие игрока ничего не стоит: просто новые гости. */
  refresh(force = false){
    if (S.flags.tutorial < TUTORIAL.done) return false;
    const now = Date.now(), due = now - S.strays.at >= CONFIG.strays.hours * 3600e3;
    if (!force && !due) return false;
    const R = mulberry32(randSeed()), list = [], n = S.strays.n || 0;
    const needs = Orders.visible().filter(o => o.type === 'breed').map(o => o.need);
    const SC = CONFIG.strays.count, cnt = Array.isArray(SC) ? SC[0] + Math.floor(R() * (SC[1] - SC[0] + 1)) : SC; // дополнение 2: 1–2 кота
    for (let i = 0; i < cnt; i++){
      let fix = null;
      if (i === 0 && needs.length){ const need = needs[(R() * needs.length) | 0], keys = Object.keys(need), gid = keys[(R() * keys.length) | 0], v = need[gid];
        const combo = (GENES[gid].combos || []).find(c => c.id === v); fix = g => { g[gid] = combo ? [combo.a, combo.b] : [v, v]; }; }
      // редкий гость: в каждой rareEvery-й компании последний бродяга показывает мутацию; мутации идут по кругу (без FOMO)
      if (i === cnt - 1 && n % CONFIG.strays.rareEvery === CONFIG.strays.rareEvery - 1){
        const pool = RARE_GUESTS, [gid, a] = pool[Math.floor(n / CONFIG.strays.rareEvery) % pool.length], f0 = fix; fix = g => { if (f0) f0(g); g[gid] = [a, a]; }; }
      const c = Cats.make({ g: Genetics.wildGenotype(R, fix), name: Cats.freeName(), origin: 'stray' }); c.home = 'town'; list.push(c); }
    S.strays = { at: now, list, n: n + 1 }; Save.schedule(); return true; },
  /** Дополнение 2: редкий бродячий гость «в гости» (приз колеса): приходит в город с видимой мутацией, не в собственность —
      приютить его можно, как любого бродягу, если дома есть место. Мутации — по кругу, как у редких гостей. */
  rareGuest(R = mulberry32(randSeed())){ const k = (S.casino.guests = (S.casino.guests || 0) + 1), [gid, a] = RARE_GUESTS[(k * 5) % RARE_GUESTS.length];
    const c = Cats.make({ g: Genetics.wildGenotype(R, g => { g[gid] = [a, a]; }), name: Cats.freeName(), origin: 'stray' }); c.home = 'town';
    S.strays.list.push(c); if (S.strays.list.length > 6) S.strays.list.shift(); Save.schedule(); return c; },
  /** Редкий гость — по видимой мутации (только фенотип). */
  isRare(c){ const ph = Cats.pheno(c); return GENE_IDS.some(gid => Genetics.isVisibleMutation(gid, ph[gid])); },
  hoursLeft(){ return Math.max(1, Math.ceil((S.strays.at + CONFIG.strays.hours * 3600e3 - Date.now()) / 3600e3)); },
  /** Приютить: кот переезжает в питомник — нужно свободное спальное место (дополнение 1). */
  adopt(id){ const c = S.strays.list.find(x => x.id === id); if (!c) return null; if (Places.free() < 1) return { error: Places.noRoomText };
    S.strays.list = S.strays.list.filter(x => x !== c); c.home = 'house'; c.born = Date.now();
    Cats.add(c); Codex.observe(c); Album.add('home', c, Tr(`{name} {a} с улицы и остался жить в кошатнике.`, { name: c.name, a: catG(c, 'пришёл', 'пришла') })); Orders.checkBreed([c], 900); Save.schedule(); return c; },
};

/* ---------- Этап 6: отношения котов ----------
   Отношение пары = основа (родство, характеры, чуть-чуть случая по id) + история (S.rel: совместные дела, примирения).
   Генов не касается: зависит только от характеров, родства и того, что коты делали вместе. */
const Rel = {
  key(a, b){ return a.id < b.id ? a.id + '|' + b.id : b.id + '|' + a.id; },
  kin(a, b){ const pa = a.parents || [], pb = b.parents || [];
    return pa.includes(b.id) || pb.includes(a.id) || pa.some(p => p && pb.includes(p)); },
  base(a, b){ if (this.kin(a, b)) return CONFIG.rel.friend;
    let h = 0; for (const ch of this.key(a, b)) h = (Math.imul(h, 31) + ch.charCodeAt(0)) | 0;
    return (a.char === b.char ? 1 : 0) + (CHAR_AFFINITY[[a.char, b.char].sort().join('|')] || 0) + ((h >>> 0) % 3) - 1; },
  value(a, b){ return Math.max(-5, Math.min(5, this.base(a, b) + (S.rel[this.key(a, b)] || 0))); },
  kind(a, b){ if (!a || !b || a === b) return null; if ((a.myth === 'sakura' || b.myth === 'sakura')) return 'friends'; const v = this.value(a, b);
    return v >= CONFIG.rel.friend ? 'friends' : v <= CONFIG.rel.rival ? 'rivals' : null; },
  add(a, b, n){ const k = this.key(a, b); S.rel[k] = Math.max(-20, Math.min(20, (S.rel[k] || 0) + n)); Save.schedule(); },
  /** Помирить соперников: угощение за монеты, отношение становится ровным. */
  makePeace(a, b){
    if (this.kind(a, b) !== 'rivals') return { error:Tr('Они и так не ссорятся.') };
    if (S.coins < CONFIG.rel.peacePrice) return { error:Tr(`Нужно {a} на угощение.`, { a: nw(CONFIG.rel.peacePrice, 'монета', 'монеты', 'монет') }) };
    Economy.addCoins(-CONFIG.rel.peacePrice); S.rel[this.key(a, b)] = Math.max(-20, Math.min(20, -this.base(a, b))); Save.schedule(); return { ok:true }; },
  /** Друзья и соперники кота среди своих котов (дома и в городе). */
  of(cat){ const out = { friends:[], rivals:[] };
    for (const c of Cats.list()) if (c !== cat && c.home !== 'guest'){ const k = this.kind(cat, c); if (k) out[k].push(c); }
    return out; },
};

/* ---------- Этап 6: город ----------
   Время суток — по часам игрока; дождь — иногда, по номеру часа (одинаково весь час).
   Коты-работники копят монеты в кассе города; отсутствие игрока ничего не стоит (копится до CONFIG.town.maxHours). */
const Town = {
  /** Дополнение 3: фаза суток — единственный источник для всего, что зависит от времени суток (свет, окна, фонари, ночные коты).
      Ручной выбор игрока (S.settings.dayMode) держит фазу; «Авто» — игровой цикл от Date.now() по модулю CONFIG.dayCycle. */
  phase(now = Date.now()){ const m = S && S.settings && S.settings.dayMode; return isPhase(m) ? m : this.cyclePhase(now); },
  cycleMs(){ const m = Number(CONFIG.dayCycle.minutes); return Math.max(1, isFinite(m) ? m : 24) * 60000; },
  /** Фаза игрового цикла и сколько секунд до следующей: { phase, left, x }. Одинаково на всех экранах, ничего не сохраняет. */
  cycleAt(now = Date.now()){ const L = this.cycleMs(), x = ((+now % L) + L) % L / L, P = CONFIG.dayCycle.parts, tot = P.reduce((n, p) => n + p[1], 0);
    let acc = 0; for (const [ph, w] of P){ const end = acc + w / tot; if (x < end || ph === P[P.length - 1][0]) return { phase: ph, x, left: Math.max(0, (end - x) * L / 1000) }; acc = end; } },
  cyclePhase(now = Date.now()){ return this.cycleAt(now).phase; },
  /** Номер игрового дня (для дождя). */
  gameDay(now = Date.now()){ return Math.floor(+now / this.cycleMs()); },
  raining(now = Date.now()){ const x = Math.imul(this.gameDay(now) ^ 0x5bd1e995, 0x27d4eb2d) >>> 0; return (x % 1000) / 1000 < CONFIG.town.rainChance; },
  workers(){ return Cats.list().filter(c => c.home === 'town' && c.job); },
  rate(){ return this.workers().length * CONFIG.town.coinsPerHour; },
  /** Забрать монеты из кассы. Дробные остатки не теряются: время сдвигается ровно на оплаченное. */
  collect(now = Date.now()){
    const r = this.rate(), cap = CONFIG.town.maxHours * 3600e3;
    if (!r){ S.town.at = now; return 0; }
    if (now - S.town.at > cap) S.town.at = now - cap;
    const n = Math.floor((now - S.town.at) / 3600e3 * r);
    if (n > 0){ S.town.at += n / r * 3600e3; Economy.addCoins(n); }
    Save.schedule(); return n; },
  /** Открытые здания с рабочими местами (дополнение 1: новые здания открываются по ходу игры — этап 7г). */
  openBuildings(){ return Object.keys(BUILDING_SLOTS).filter(b => this.isOpen(b)); },
  isOpen(b){ const L = BUILDING_LOCKS[b]; if (!BUILDING_SLOTS[b]) return false; if (!L) return true;
    return (S.town.open || []).includes(b) || (!L.coins && Rooms.doneOrders() >= (L.orders || 0)); },
  /** Что нужно, чтобы открыть здание (для экрана): { coins, orders, left } */
  lockOf(b){ const L = BUILDING_LOCKS[b] || {}; return { coins: L.coins || 0, orders: L.orders || 0, left: Math.max(0, (L.orders || 0) - Rooms.doneOrders()) }; },
  /** Открыть здание за монеты (если выполнено нужное число заказов). */
  unlock(b){ if (!BUILDING_SLOTS[b]) return { error:Tr('Такого здания нет.') }; if (this.isOpen(b)) return { error:Tr('Уже открыто.') };
    const L = this.lockOf(b); if (L.left) return { error:Tr(`Нужно выполнить ещё заказов: {left}.`, { left: L.left }) };
    if (S.coins < L.coins) return { error:Tr(`Нужно {a}.`, { a: nw(L.coins, 'монета', 'монеты', 'монет') }) };
    Economy.addCoins(-L.coins); S.town.open = [...(S.town.open || []), b]; Save.schedule(); return { ok:true }; },
  /** Переселить в Мурград: кот получает рабочее место в здании (если есть свободное) и иногда присылает открытки; его можно позвать домой. */
  moveToTown(cat, prefer){ if (!cat || cat.home !== 'house') return { error:Tr('Этот кот и так не дома.') }; const bz = Cats.busyError(cat); if (bz) return bz;
    const b = Places.pickBuilding(prefer); if (!b) return { error:Tr('В городе нет свободных рабочих мест. Открой новое здание или выполни заказ.') };
    Town.collect(); cat.home = 'town'; cat.job = b; Album.add('work', cat, Tr(`{name} {a} в Мурград и работает: {b}.`, { name: cat.name, a: catG(cat, 'переехал', 'переехала'), b: BUILDINGS[b] })); Save.schedule(); return { ok:true, job:b }; },
  callHome(cat){ if (!cat || cat.home !== 'town') return { error:Tr('Кот и так дома.') }; const bz = Cats.busyError(cat); if (bz) return bz;
    if (Places.free() < 1) return { error:Tr('Дома нет свободного спального места. Купи лежанку или открой новую комнату.') };
    Town.collect(); cat.home = 'house'; cat.job = null; cat.room = Places.pickRoom(); Save.schedule(); return { ok:true }; },
};
/* ---- Волна 2: жизнь новых районов ----
   S.city (необязательное поле, без миграции): { d — номер реальных суток, fair — купленные сегодня места ярмарки, n — награды за сценки сегодня }.
   Товар ярмарки и лимит сценок меняются по реальному времени (как все таймеры экономики), игровые сутки их не трогают. */
const City = {
  today(now = Date.now()){ return Math.floor(now / 864e5); },
  st(now = Date.now()){ const d = this.today(now); if (!isObj(S.city) || S.city.d !== d) S.city = { d, fair: [], n: 0 }; return S.city; },
  /** Товар ярмарки на сегодня: угощение и два предмета декора (не праздничных, не дороже decorMax) со скидкой. Одинаков весь день. */
  fairStock(now = Date.now()){ const F = BALANCE.spend.fair, R = mulberry32((this.today(now) * 7919) >>> 0), st = this.st(now);
    const pool = Object.keys(DECOR).filter(id => !DECOR[id].ny && DECOR[id].price > 0 && DECOR[id].price <= F.decorMax), out = [{ k: 0, kind: 'treat', price: F.treat }];
    for (let k = 1; out.length < 3 && pool.length; k++){ const id = pool.splice((R() * pool.length) | 0, 1)[0]; out.push({ k, kind: 'decor', id, price: Math.max(1, Math.round(DECOR[id].price * (1 - F.discount) * (typeof Season !== 'undefined' && Season.festival() ? .85 : 1))) }); } // этап 5: летний фестиваль — ещё −15%
    return out.map(x => ({ ...x, sold: st.fair.includes(x.k) })); },
  buyFair(k, now = Date.now()){ const it = this.fairStock(now).find(x => x.k === k); if (!it) return { error:Tr('Такого товара нет.') };
    if (it.sold) return { error:Tr('Сегодня это уже купили. Завтра привезут новое!') };
    if (it.kind === 'decor' && (S.decor.owned[it.id] || 0) >= CONFIG.room.maxEach) return { error:Tr('Хватит и этих!') };
    if (S.coins < it.price) return { error:Tr(`Нужно {a}.`, { a: nw(it.price, 'монета', 'монеты', 'монет') }) };
    Economy.addCoins(-it.price); if (it.kind === 'treat') Items.add('treat', 1); else S.decor.owned[it.id] = (S.decor.owned[it.id] || 0) + 1;
    this.st(now).fair.push(k); Save.schedule(); return { ok: true, it }; },
  /** Награда за сценку: 1–3 монеты (иногда угощение), не больше perDay раз в сутки. Потом — просто улыбка. */
  sceneReward(rng = Math.random, now = Date.now()){ const L = BALANCE.income.life, st = this.st(now);
    if (st.n >= L.perDay) return { smile: true };
    st.n++; Save.schedule();
    if (rng() < L.treatChance){ Items.add('treat', 1); return { treat: 1 }; }
    const c = L.coins[0] + Math.floor(rng() * (L.coins[1] - L.coins[0] + 1)); Economy.addCoins(c); return { coins: c }; },
  /** Жители района (для облачков и сценок). */
  residents(d){ return RESIDENTS.filter(r => r.b === d); },
  say(r, R = Math.random){ const list = R() < .5 ? CITY_TALK.hi : (CITY_TALK[r.b] || CITY_TALK.hi); return list[(R() * list.length) | 0]; },
};
