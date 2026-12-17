const Cats = {
  make({ g, name, seed, char, quirk, parents = null, origin = 'start', owner = null, gen = 0, grownAt = 0 }){
    const r = Math.random;
    return { id: uid(), name: sanitizeText(name || CAT_NAMES[(r() * CAT_NAMES.length) | 0], CONFIG.limits.name),
      seed: seed == null ? randSeed() : seed >>> 0, g,
      char: char || pickWeighted(Object.fromEntries(CHARACTERS.map(c => [c.id, c.w])), r),
      quirk: quirk == null ? (r() * QUIRKS.length) | 0 : quirk,
      born: Date.now(), grownAt, parents, gen, origin, owner, home: 'house', know: {}, tags: [] };
  },
  add(cat){ if (Dev.on() && cat.home !== 'guest') cat.dev = 1; // дополнение 2: коты, полученные в режиме разработчика, помечены 🛠
    if (cat.home === 'house' && !(cat.room && Places.openRooms().includes(cat.room))) cat.room = Places.pickRoom();
    S.cats[cat.id] = cat; Save.schedule(); return cat; },
  /** Пенсия (по желанию игрока): кот живёт в кресле у окна или на чердаке, не занимает спального места,
      не скрещивается и не ходит на заказы, иногда даёт советы. Вернуть можно в любой момент, если есть место. */
  retire(cat){ if (!cat || !(cat.home === 'house' || cat.home === 'town')) return { error:Tr('Этого кота нельзя отправить на пенсию.') }; const bz = this.busyError(cat); if (bz) return bz;
    if (cat.home === 'town') Town.collect(); cat.home = 'retired'; cat.job = null; Album.add('retire', cat); Save.schedule(); return { ok:true }; },
  unretire(cat){ if (!cat || cat.home !== 'retired') return { error:Tr('Кот не на пенсии.') };
    if (Places.free() < 1) return { error:Tr('Дома нет свободного спального места.') };
    cat.home = 'house'; cat.room = Places.pickRoom(); Save.schedule(); return { ok:true }; },
  /** Перенести кота в другую комнату (нужно свободное место в комнате). */
  moveRoom(cat, r){ if (!cat || cat.home !== 'house' || !Places.openRooms().includes(r)) return { error:Tr('Сюда нельзя.') }; const bz = this.busyError(cat); if (bz) return bz;
    if (Places.roomOf(cat) === r) return { ok:true }; if (Places.roomFree(r) < 1) return { error:Tr(`В комнате «{a}» нет свободного спального места.`, { a: ROOMS[r].name }) };
    cat.room = r; Save.schedule(); return { ok:true }; },
  groomed(cat){ return !!(cat.groomed && cat.groomed > Date.now()); },
  /** Дополнение 2: возраст в «кошачьих годах». Не идёт в реальном времени — только от событий:
      lt — помёты, od — выполненные заказы, dy — игровые дни, в которые игрок заходил. Мифические коты не стареют (null = «Вечный»). */
  age(cat){ if (!cat || cat.myth) return null; if (!this.isGrown(cat)) return 0; const A = CONFIG.age;
    return Math.floor(A.adult + (cat.lt || 0) * A.litter + (cat.od || 0) * A.order + (cat.dy || 0) * A.day); },
  ageText(cat){ const a = this.age(cat); if (a === null) return Tr('Вечный'); return a + ' ' + plural(a, 'год', 'года', 'лет'); },
  /** Мягкая подсказка о пенсии — без наказаний: кот работает и разводится сколько угодно. */
  lifeText(cat){ if (!cat) return ''; if (cat.myth) return Tr('Мифический кот не стареет'); if (cat.home === 'retired') return Tr('На пенсии: греет кресло и даёт советы');
    const a = this.age(cat); if (!a) return Tr('Котёнок — вся жизнь впереди'); let t = CONFIG.age.stages[0].text; for (const s of CONFIG.age.stages) if (a >= s.min) t = s.text; return t; },
  /** Событие взросления: 'lt' — помёт, 'od' — заказ. */
  grow(cat, k){ if (!cat || cat.myth || !S.cats[cat.id]) return; cat[k] = Math.min(9999, (cat[k] || 0) + 1); },
  /** Новый игровой день (игрок зашёл): взрослые коты дома и в городе становятся чуть опытнее. Отсутствие ничего не стоит. */
  dayTick(today = Casino.today()){ if (S.ageDay === today) return false; S.ageDay = today;
    for (const c of this.list()) if ((c.home === 'house' || c.home === 'town') && this.isGrown(c)) this.grow(c, 'dy'); Save.schedule(); return true; },
  /** Пенсионеры поднимают настроение дома: небольшой бонус к монетам за заказы. */
  retiredMood(){ const n = S ? this.list().filter(c => c.home === 'retired').length : 0; return Math.min(CONFIG.retiredMood.max, n * CONFIG.retiredMood.each); },
  /* Правки по проверке 1.1: одна общая проверка «кот занят». Каждый модуль сам регистрирует свою причину через Cats.addBusy(fn),
     fn(cat) → '' (свободен) или короткая причина («в экспедиции», «в гостях у жителя»…). Чужие функции не перехватываются. */
  _busy: [],
  addBusy(fn){ if (typeof fn === 'function') this._busy.push(fn); },
  busy(cat){ if (!cat || !S) return ''; for (const f of this._busy){ let r = ''; try { r = f(cat) || ''; } catch (e) { r = ''; } if (r) return String(r); } return ''; },
  /** Вежливый отказ для занятого кота: { error } или null, если кот свободен. */
  busyError(cat){ const r = this.busy(cat); return r ? { error: Tr(`{name} сейчас {r}. Подожди, пока вернётся.`, { name: cat.name, r }) } : null; },
  get(id){ return S.cats[id] || null; },
  list(){ return Object.values(S.cats); },
  pheno(cat){ return Genetics.phenotypeOf(cat.g); },
  /** Факты об аллелях гена: раскрытые ветеринаром и отмеченное носительство. */
  facts(cat, gid){ return (cat.know[gid] && cat.know[gid].a) || []; },
  hypo(cat, gid){ const n = S && S.notebook[cat.id]; return (n && n[gid]) || null; },
  isGrown(cat){ return !cat.grownAt || cat.grownAt <= Date.now(); },
  minutesToGrow(cat){ return Math.max(0, Math.ceil((cat.grownAt - Date.now()) / 60000)); },
  /** Взрослые коты дома и в городе (можно скрещивать и отправлять на заказы: коты из Мурграда остаются доступны). */
  adults(){ return this.list().filter(c => (c.home === 'house' || c.home === 'guest' || c.home === 'town') && this.isGrown(c)); },
  /** Коты, которые живут в питомнике (свои и гости). */
  atHome(){ return this.list().filter(c => c.home === 'house' || c.home === 'guest'); },
  /** Новый «дикий» кот (подарок за заказ, бродяга, приз): минимум одна черта-действие. */
  wild(origin, rng = mulberry32(randSeed()), fix){ return this.make({ g: Genetics.wildGenotype(rng, fix), name: this.freeName(), origin }); },
  freeName(){ const used = new Set(this.list().map(c => c.name)); const free = CAT_NAMES.filter(n => !used.has(n));
    if (free.length) return free[(Math.random() * free.length) | 0];
    return CAT_NAMES[(Math.random() * CAT_NAMES.length) | 0] + ' ' + (2 + ((Math.random() * 98) | 0)); },
};

/* Дополнение 1: места в доме и рабочие места в городе.
   У каждого кота в питомнике — своё спальное место: базовые места комнат + декор с use:'sleep'.
   Гости друзей спят на гостевом диване и мест не занимают. Скрещивание — только если свободно ≥ CONFIG.places.breedNeed мест
   (в обучении — без ограничений). Никого не выселяем: если котов больше, чем мест, все остаются, просто ждём места. */
const Places = {
  roomOf(c){ return c.room && ROOMS[c.room] && this.openRooms().includes(c.room) ? c.room : 'living'; },
  roomUsed(r){ return Cats.list().filter(c => c.home === 'house' && !c.myth && this.roomOf(c) === r).length; },
  roomFree(r){ return Math.max(0, this.roomBeds(r) - this.roomUsed(r)); },
  /** Комната для нового жильца: где больше всего свободных мест. */
  pickRoom(){ return this.openRooms().slice().sort((a, b) => this.roomFree(b) - this.roomFree(a))[0] || 'living'; },
  roomBeds(r){ const R = ROOMS[r]; if (!R) return 0;
    return R.beds + S.decor.placed.filter(p => (p.r || 'living') === r && DECOR[p.i] && DECOR[p.i].use === 'sleep').length; },
  openRooms(){ return S.rooms && Array.isArray(S.rooms.open) ? S.rooms.open.filter(r => ROOMS[r]) : ['living']; },
  total(){ return this.openRooms().reduce((n, r) => n + this.roomBeds(r), 0); },
  used(){ return Cats.list().filter(c => c.home === 'house' && !c.myth).length; }, // мифический кот сидит на своём троне и места не занимает
  free(){ return Math.max(0, this.total() - this.used()); },
  canBreed(){ return Breeding.tutorialActive() || this.free() >= CONFIG.places.breedNeed; },
  noRoomText: Tr('Котятам негде спать — купи лежанку, открой новую комнату, пересели кого-нибудь в Мурград или отправь на пенсию.'),
  // ---- город ----
  slots(b){ return (BUILDING_SLOTS[b] || 0); },
  workersAt(b){ return Cats.list().filter(c => c.home === 'town' && c.job === b).length; },
  freeAt(b){ return Math.max(0, this.slots(b) - this.workersAt(b)); },
  townTotal(){ return Town.openBuildings().reduce((n, b) => n + this.slots(b), 0); },
  townFree(){ return Town.openBuildings().reduce((n, b) => n + this.freeAt(b), 0); },
  /** Здание со свободным рабочим местом (сначала самое свободное). */
  pickBuilding(prefer){ if (prefer && Town.isOpen(prefer) && this.freeAt(prefer) > 0) return prefer;
    return Town.openBuildings().filter(b => this.freeAt(b) > 0).sort((a, b) => this.freeAt(b) - this.freeAt(a))[0] || null; },
};
/* Комнаты питомника: открываются за монеты, когда выполнено достаточно заказов. */
const Rooms = {
  isOpen(r){ return Places.openRooms().includes(r); },
  doneOrders(){ return Object.keys(S.orders).length; },
  open(r){ const R = ROOMS[r]; if (!R) return { error:Tr('Такой комнаты нет.') }; if (this.isOpen(r)) return { error:Tr('Уже открыта.') };
    if (this.doneOrders() < R.orders) return { error:Tr(`Нужно выполнить заказов: {orders} (сейчас {a}).`, { orders: R.orders, a: this.doneOrders() }) };
    if (S.coins < R.price) return { error:Tr(`Нужно {a}.`, { a: nw(R.price, 'монета', 'монеты', 'монет') }) };
    Economy.addCoins(-R.price); S.rooms.open.push(r); Save.schedule(); return { ok:true }; },
};
/* Игра 3.2: выключатель света в комнате (вечером и ночью). Необязательное поле S.lights = { комната: false } — хранятся только выключенные;
   строгая проверка в validateSave. Без поля свет везде горит, как раньше. */
const RoomLight = {
  on(r){ return !(S && S.lights && Object.prototype.hasOwnProperty.call(S.lights, r) && S.lights[r] === false); },
  /** Темно ли в комнате сейчас: вечер или ночь и свет выключен. */
  dark(r, phase){ return (phase === 'night' || phase === 'sunset') && !this.on(r); },
  toggle(r){ if (!ROOMS[r]) return null; const off = this.on(r); if (off) (S.lights = S.lights || {})[r] = false; else if (S.lights){ delete S.lights[r]; if (!Object.keys(S.lights).length) delete S.lights; }
    Save.schedule(); return !off; },
  valid(v){ return v == null || (isObj(v) && Object.keys(v).length <= 20 && Object.entries(v).every(([k, x]) => Object.prototype.hasOwnProperty.call(ROOMS, k) && x === false)); },
};
/* Уход (дополнение 1): по желанию, никаких наказаний. Даёт блеск «Ухоженный», бонус монет за заказ и запись в альбоме. */
const Groom = {
  finish(cat, done, acc){ if (!cat || done.length < GROOM.need) return { error:Tr(`Сделай хотя бы {need} процедуры.`, { need: GROOM.need }) };
    cat.groomed = Date.now() + GROOM.hours * 3600e3; if (acc && GROOM.acc[acc] && (typeof AccShop === 'undefined' || AccShop.owned(acc))){ if (acc === 'none') delete cat.acc; else cat.acc = acc; } // правки 6: некупленное украшение не надевается
    Album.add('groom', cat, done.map(t => GROOM.tools[t].name.toLowerCase()).join(', ')); Save.schedule(); return { ok:true }; },
  bonus(cats){ return (cats.some(c => c && Cats.groomed(c)) ? GROOM.bonus : 0) + Cats.retiredMood() + Dynasty.care() + (typeof Decor !== 'undefined' && Decor.setCare ? Decor.setCare() : 0); }, // волна 1: + собранные наборы декора
};
/* Дополнение 2: кладовка мелочей (угощения из казино, позже — рыба). Угостить кота — по желанию, без наказаний:
   кот сияет «Ухоженный» CONFIG.treat.hours часов (бонус к монетам за заказы, как после ухода). */
const ITEMS = { treat:{ name:Tr('Угощение'), icon:'🍗', desc:Tr('Хрустящие подушечки «Мур-мур». Кот сияет и мурчит громче обычного.') } };
const Items = {
  count(id){ return (S.items && S.items[id]) || 0; },
  add(id, n = 1){ if (!S.items) S.items = {}; S.items[id] = Math.max(0, Math.min(9999, this.count(id) + n)); Save.schedule(); },
  /** Угостить кота: тратит одно угощение. */
  feed(cat, id = 'treat'){ if (!cat || cat.home === 'guest' && !S.cats[cat.id]) return { error:Tr('Этого кота нельзя угостить.') };
    if (this.count(id) < 1) return { error:Tr('Угощений нет. Их можно выиграть в казино.') };
    const now = Date.now(); this.add(id, -1); cat.groomed = Math.min(now + 24 * 3600e3, Math.max(cat.groomed || 0, now) + CONFIG.treat.hours * 3600e3); Save.schedule(); return { ok:true }; },
};
/* Альбом «Летопись династии» (дополнение 1): только данные (фенотип, seed, характер), картинка перерисовывается drawCat.
   Ничего скрытого: фенотип и то, что видит игрок. */
const Album = {
  /** Короткая заметка о рождении (только видимое: имена родителей, проявившийся признак). */
  birthNote(k, A, B, rv){ const r = rv && rv.find(x => x.allele !== 'none') || rv && rv[0];
    const s = r ? Genetics.phenoInfo(r.gid, r.allele).name : ''; // одна фраза целиком — в альбоме хранится её ключ (перевод при смене языка)
    // имена котов не склоняются — родители в именительном («Родители — Тень и Пирожок»); старые записи альбома хранят прежние фразы
    const a = catG(k, 'родился', 'родилась'), ga = A.name, gb = B.name;
    return r ? Tr('{name} {a}. Родители — {ga} и {gb}. Проявилась семейная тайна: «{s}»!', { name: k.name, a, ga, gb, s })
      : Tr('{name} {a}. Родители — {ga} и {gb}.', { name: k.name, a, ga, gb }); },
  /** Текст записи: новые хранят ключ фразы и параметры (переводятся на текущий язык), старые — готовый текст. */
  text(e){ if (!(e && typeof e.nk === 'string' && isObj(e.np))) return (e && e.note) || ''; const p = {}; for (const [k, v] of Object.entries(e.np)) p[k] = I18N.param(v); return sanitizeText(Tr(e.nk, p), 200); },
  add(k, cat, note = ''){ const kp = typeof note === 'string' && note ? Tr.k(note) : null; // фраза из Tr с параметрами — храним ключ (до других вызовов Tr)
    if (!S || !Array.isArray(S.album) || !cat) return;
    const v = playerView(cat);
    const e = { k, at: Date.now(), id: cat.id, n: cat.name, ph: v.pheno, s: v.seed, c: v.char, t: v.rarity.tier, note: sanitizeText(note, 160) }; if (cat.myth) e.m = cat.myth;
    if (kp && kp.k.length <= 200){ const np = {}; let ok = true; for (const [x, y] of Object.entries(kp.p)){ if (!/^\w{1,12}$/.test(x) || Object.keys(np).length >= 8) { ok = false; break; } np[x] = typeof y === 'number' && Number.isFinite(y) ? y : sanitizeText(String(y), 80); } if (ok){ e.nk = kp.k; e.np = np; } }
    S.album.push(e);
    if (S.album.length > CONFIG.albumMax) S.album.splice(0, S.album.length - CONFIG.albumMax); Save.schedule(); },
};
