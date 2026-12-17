/* Пункт 27: «Долгая игра» — то, что тянется неделями, но без давления.
   1) Цепочки дружбы: у шести жителей по четыре просьбы подряд. Просьбы: зайти в гости котом с видимым признаком, принести блюдо, показать успехи в миссиях.
   2) Сезонные цепочки: по пять заданий на каждый сезон; каждый год сезон возвращается — и цепочка начинается заново.
   3) «Котик в гости»: житель просит одолжить кота на 1–2 реальных дня; пока кот в гостях, он занят (как в экспедиции), потом возвращается с подарком.
   Сроков и штрафов нет: просьбы ждут, забрать кота можно раньше (просто без подарка).
   Необязательные поля: S.friend = { цепочка: шаг }, S.seasonq = { key: 'год-сезон', done: [номера] }, S.lend = { cat, host, start, until }. */
const STAT_SRC = {
  team: { name: Tr('звёзд в «Кошачьей команде»'), get: () => typeof Team !== 'undefined' ? Team.total() : 0 },
  guest: { name: Tr('устроенных гостей'), get: () => S && isObj(S.guest) && isObj(S.guest.best) ? Object.keys(S.guest.best).length : 0 },
  trace: { name: Tr('раскрытых дел'), get: () => S && isObj(S.trace) && isObj(S.trace.best) ? Object.keys(S.trace.best).length : 0 },
  incident: { name: Tr('решённых происшествий'), get: () => S && isObj(S.incident) ? (S.incident.n || 0) : 0 },
  photo: { name: Tr('снимков для фотоохоты'), get: () => S && isObj(S.errands) && isObj(S.errands.photo) ? Object.keys(S.errands.photo).length : 0 },
  museum: { name: Tr('вещей в музее'), get: () => S && isObj(S.errands) && isObj(S.errands.museum) ? Object.keys(S.errands.museum).length : 0 },
  night: { name: Tr('сделанных ночных дел'), get: () => S && isObj(S.night) && isObj(S.night.last) ? Object.keys(S.night.last).length : 0 },
};
const FRIEND_CHAINS = [
  { id:'fr_owl', who:Tr('Сова Ухоух'), steps:[
    { k:'visit', need:{ quiet:'quiet' }, t:Tr('Зайди в гости тихим котом — у меня читают.') }, { k:'dish', r:'tea', t:Tr('Принеси ромашковый чай к вечернему чтению.') },
    { k:'stat', s:'trace', n:1, t:Tr('Раскрой хотя бы одно дело «Тайных следов» — люблю загадки.') }, { k:'visit', need:{ curious:'curious' }, t:Tr('Приведи любопытного кота — покажу ему редкую книгу.') } ] },
  { id:'fr_bear', who:Tr('Мишка Крендель'), steps:[
    { k:'visit', need:{ fluffy:'fluffy' }, t:Tr('Пушистый кот согреет тесто — приходи!') }, { k:'dish', r:'cookies', t:Tr('Испеки мятное печенье — хочу рецепт сравнить.') },
    { k:'stat', s:'night', n:2, t:Tr('Помоги городу с двумя ночными делами — пекари встают рано.') }, { k:'dish', r:'pie', t:Tr('Последнее: клубничный пирог с рыбкой. Я научу тебя секрету.') } ] },
  { id:'fr_seal', who:Tr('Тюлень Бульк'), steps:[
    { k:'visit', need:{ swim:'swim' }, t:Tr('Водоплавающий кот поплавает со мной у маяка.') }, { k:'stat', s:'photo', n:1, t:Tr('Сделай снимок для фотоохоты — повешу у маяка.') },
    { k:'visit', need:{ size:'big' }, t:Tr('Большой кот поможет удержать канат.') }, { k:'stat', s:'museum', n:1, t:Tr('Отреставрируй вещь для музея — я сам когда-то нырял за обломками.') } ] },
  { id:'fr_squirrel', who:Tr('Белка Юла'), steps:[
    { k:'visit', need:{ agile:'agile' }, t:Tr('Ловкий кот — на карусель!') }, { k:'stat', s:'team', n:3, t:Tr('Набери три звезды в «Кошачьей команде» — люблю командную игру.') },
    { k:'dish', r:'salad', t:Tr('Салатик из кошачьей травы — для моего котика.') }, { k:'visit', need:{ size:'small' }, t:Tr('Маленький кот поместится в моё дупло — устроим чаепитие.') } ] },
  { id:'fr_raccoon', who:Tr('Енот Шнырь'), steps:[
    { k:'visit', need:{ pattern:'spots' }, t:Tr('Мне бы пятнистого натурщика для картины.') }, { k:'stat', s:'guest', n:2, t:Tr('Обставь две гостевые комнаты — хочу посмотреть на твой вкус.') },
    { k:'visit', need:{ fur:'long' }, t:Tr('Длинношёрстный кот — для кисточек вдохновения.') }, { k:'stat', s:'incident', n:3, t:Tr('Помоги городу в трёх происшествиях — напишу об этом картину.') } ] },
  { id:'fr_walrus', who:Tr('Морж Усатик'), steps:[
    { k:'visit', need:{ loud:'loud' }, t:Tr('Громкий кот объявит начало праздника.') }, { k:'stat', s:'incident', n:1, t:Tr('Помоги городу хоть в одном происшествии.') },
    { k:'dish', r:'pumpkinpie', t:Tr('Тыквенный пирог — к празднику города.') }, { k:'stat', s:'trace', n:2, t:Tr('Раскрой два дела — нужен городу хороший сыщик.') } ] },
];
// сезонные цепочки: по пять заданий; виды — визит котом с признаком, блюдо, урожай, рыба
const SEASON_CHAINS = {
  winter: { name:Tr('Зимние хлопоты'), steps:[ { k:'visit', need:{ fur:'long' }, t:Tr('Длинношёрстный кот пройдётся по снегу — протопчет дорожку.') }, { k:'dish', r:'tea', t:Tr('Горячий чай для тех, кто лепит снеговиков.') },
    { k:'fish', n:2, t:Tr('Две рыбки для зимнего пирога у проруби.') }, { k:'visit', need:{ color:'white' }, t:Tr('Белый кот спрячется в сугробе — игра в прятки!') }, { k:'dish', r:'cookies', t:Tr('Мятное печенье для новогоднего стола.') } ] },
  spring: { name:Tr('Весенний сад'), steps:[ { k:'harvest', p:'catgrass', n:2, t:Tr('Две охапки кошачьей травы — первые весенние.') }, { k:'visit', need:{ curious:'curious' }, t:Tr('Любопытный кот найдёт первые подснежники.') },
    { k:'harvest', p:'mint', n:2, t:Tr('Мята для весеннего лимонада.') }, { k:'dish', r:'salad', t:Tr('Весенний салат для всех соседей.') }, { k:'visit', need:{ agile:'agile' }, t:Tr('Ловкий кот повесит скворечник.') } ] },
  summer: { name:Tr('Летний фестиваль'), steps:[ { k:'visit', need:{ swim:'swim' }, t:Tr('Водоплавающий кот откроет сезон плавания.') }, { k:'harvest', p:'strawberry', n:2, t:Tr('Клубника для фестивального торта.') },
    { k:'fish', n:2, t:Tr('Две рыбки для фестивальной ухи.') }, { k:'dish', r:'pie', t:Tr('Клубничный пирог с рыбкой — гвоздь фестиваля.') }, { k:'visit', need:{ loud:'loud' }, t:Tr('Громкий кот объявит фейерверк.') } ] },
  autumn: { name:Tr('Осенний урожай'), steps:[ { k:'harvest', p:'pumpkin', n:1, t:Tr('Тыква для осенней ярмарки.') }, { k:'visit', need:{ color:'orange' }, t:Tr('Рыжий кот — живая осень на ярмарке!') },
    { k:'harvest', p:'sunflower', n:2, t:Tr('Подсолнухи для осеннего букета.') }, { k:'dish', r:'pumpkinpie', t:Tr('Тыквенный пирог — праздник урожая.') }, { k:'visit', need:{ fluffy:'fluffy' }, t:Tr('Пушистый кот укроет грядки на зиму.') } ] },
};
// «Котик в гости»: кто просит и какого кота (видимые признаки); days — множитель гостинца, срок — LEND_HOURS реальных часов за «день» (игра 4.1: было 24 ч)
const LEND_HOSTS = [
  { id:'ln_goose', who:Tr('Гусыня Гагуша'), need:{}, days:1, t:Tr('Гусятам скучно без кота. Одолжишь любого до вечера?') },
  { id:'ln_hedgehog', who:Tr('Ёжиха Иголочка'), need:{ fluffy:'fluffy' }, days:2, t:Tr('Внуки приехали — им бы пушистого кота до завтра.') },
  { id:'ln_mole', who:Tr('Медведь Медок'), need:{ quiet:'quiet' }, days:1, t:Tr('Мне нужен тихий кот — посидеть рядом, пока я пишу историю города.') },
  { id:'ln_otter', who:Tr('Выдра Плюх'), need:{ swim:'swim' }, days:2, t:Tr('Водоплавающий кот составит мне компанию у пруда.') },
  { id:'ln_mayor', who:Tr('Морж Усатик'), need:{ loud:'loud' }, days:1, t:Tr('Громкий кот поможет на собрании — без него никто не слышит.') },
  { id:'ln_bunny', who:Tr('Кролик Кабачок'), need:{ strong:'strong' }, days:2, t:Tr('Сильный кот поможет на огороде. Кормлю морковкой! Ну, рыбкой.') },
];
const LEND_HOURS = 8;
const Longplay = {
  B(){ return BALANCE.missions.long; },
  /* ---- общие проверки шага ---- */
  stepState(s){ if (s.k === 'visit') return { ok: Cats.adults().some(c => c.home !== 'guest' && !Cats.busy(c) && Orders.matches(c, s.need)), need: Orders.needText(s.need) || Tr('любой') };
    if (s.k === 'dish') return { ok: Garden.canCook(s.r), need: RECIPES[s.r].name };
    if (s.k === 'stat'){ const v = STAT_SRC[s.s].get(); return { ok: v >= s.n, need: Tr(`{a}: {b} из {n}`, { a: STAT_SRC[s.s].name, b: Math.min(v, s.n), n: s.n }) }; }
    if (s.k === 'harvest') return { ok: Garden.have(s.p) >= s.n, need: Tr(`{a}: {b} из {n}`, { a: PLANTS[s.p].name.toLowerCase(), b: Math.min(Garden.have(s.p), s.n), n: s.n }) };
    if (s.k === 'fish') return { ok: Garden.have('fish') >= s.n, need: Tr(`рыба: {a} из {n}`, { a: Math.min(Garden.have('fish'), s.n), n: s.n }) };
    return { ok: false, need: '' }; },
  /** Выполнить шаг: визит — выбранным котом; блюдо, урожай, рыба — тратятся; достижения — только проверяются. */
  doStep(s, catId){ const st = this.stepState(s); if (!st.ok) return { error: Tr('Пока не получается: ') + st.need + '.' };
    if (s.k === 'visit'){ const c = Cats.get(catId); if (c && Cats.busy(c)) return Cats.busyError(c); if (!c || c.home === 'guest' || !Orders.matches(c, s.need)) return { error: Tr('Этот кот не подходит.') }; Cats.grow(c, 'od'); }
    if (s.k === 'dish' && !Errands.consume(s.r)) return { error: Tr('Не хватает продуктов.') };
    if (s.k === 'harvest') Garden.bagAdd(s.p, -s.n);
    if (s.k === 'fish') for (let j = 0; j < s.n; j++){ const f = Object.keys(S.fish.bag).filter(x => S.fish.bag[x] > 0).sort((a, b) => FISH[a].price - FISH[b].price)[0]; S.fish.bag[f]--; if (!S.fish.bag[f]) delete S.fish.bag[f]; }
    return { ok: true }; },
  /* ---- дружба ---- */
  fstep(id){ return (S && isObj(S.friend) && isInt(S.friend[id], 0, 99)) ? S.friend[id] : 0; },
  friendDo(id, catId){ const ch = FRIEND_CHAINS.find(c => c.id === id); if (!ch) return { error: Tr('Нет такого жителя.') }; const i = this.fstep(id); if (i >= ch.steps.length) return { error: Tr('Вы уже лучшие друзья!') };
    const r = this.doStep(ch.steps[i], catId); if (r.error) return r; if (!isObj(S.friend)) S.friend = {}; S.friend[id] = i + 1;
    const fin = i + 1 >= ch.steps.length, coins = this.B().step + (fin ? this.B().chain : 0); S.coins += coins;
    if (fin && Album.add) Album.add('work', null, Tr(`{who} теперь лучший друг династии.`, { who: ch.who })); Save.schedule(); return { ok: true, coins, fin, hearts: i + 1 }; },
  /* ---- сезон ---- */
  skey(d = new Date()){ const s = Season.id(d), y = d.getFullYear() - (s === 'winter' && d.getMonth() < 2 ? 1 : 0); return y + '-' + s; },
  sdone(d = new Date()){ return (S && isObj(S.seasonq) && S.seasonq.key === this.skey(d) && Array.isArray(S.seasonq.done)) ? S.seasonq.done : []; },
  seasonDo(i, catId, d = new Date()){ const ch = SEASON_CHAINS[Season.id(d)], s = ch && ch.steps[i]; if (!s) return { error: Tr('Нет такого задания.') };
    const done = this.sdone(d); if (done.includes(i)) return { error: Tr('Уже сделано в этом сезоне.') }; const r = this.doStep(s, catId); if (r.error) return r;
    S.seasonq = { key: this.skey(d), done: [...done, i] }; const fin = S.seasonq.done.length >= ch.steps.length, coins = this.B().step + (fin ? this.B().season : 0); S.coins += coins;
    if (fin && Album.add) Album.add('work', null, Tr(`{name}: все сезонные дела сделаны!`, { name: ch.name })); Save.schedule(); return { ok: true, coins, fin }; },
  /* ---- котик в гости ---- */
  lendHost(now = Date.now()){ return LEND_HOSTS[Math.floor(now / 864e5) % LEND_HOSTS.length]; },
  lent(){ return S && isObj(S.lend) && S.lend.cat ? S.lend : null; },
  lendCats(h){ return Cats.adults().filter(c => c.home !== 'guest' && !Cats.busy(c) && Orders.matches(c, h.need)); },
  lendStart(hostId, catId, now = Date.now()){ const h = LEND_HOSTS.find(x => x.id === hostId); if (!h) return { error: Tr('Нет такой просьбы.') }; if (this.lent()) return { error: Tr('Один кот уже в гостях.') };
    if (!this.lendCats(h).some(c => c.id === catId)) return { error: Tr('Этот кот не подходит.') };
    S.lend = { cat: catId, host: h.id, start: now, until: now + h.days * LEND_HOURS * 36e5 }; Save.schedule(); return { ok: true, until: S.lend.until }; },
  /** Вернуть кота: после срока — с подарком; раньше — просто домой, без подарка и без штрафа. */
  lendBack(now = Date.now()){ const L = this.lent(); if (!L) return { error: Tr('Никто не в гостях.') }; const h = LEND_HOSTS.find(x => x.id === L.host), full = now >= L.until, cat = Cats.get(L.cat);
    const coins = full && h ? this.B().lendDay * h.days : 0; S.coins += coins; delete S.lend; if (full && cat){ Cats.grow(cat, 'od'); Album.add && Album.add('trip', cat, Tr(`{name} {a} у жителя: {who}. Вернулся довольный и с гостинцем.`, { name: cat.name, a: catG(cat, 'погостил', 'погостила'), who: h.who })); }
    Save.schedule(); return { ok: true, coins, full }; },
  valid(s){ const f = s.friend, q = s.seasonq, l = s.lend;
    const fOk = f == null || (isObj(f) && Object.entries(f).every(([k, v]) => FRIEND_CHAINS.some(c => c.id === k && isInt(v, 0, c.steps.length))));
    const qOk = q == null || (isObj(q) && Object.keys(q).every(k => k === 'key' || k === 'done') && typeof q.key === 'string' && /^\d{4}-(winter|spring|summer|autumn)$/.test(q.key) && Array.isArray(q.done) && q.done.length <= 5 && q.done.every(i => isInt(i, 0, 4)));
    const lOk = l == null || (isObj(l) && Object.keys(l).every(k => ['cat', 'host', 'start', 'until'].includes(k)) && typeof l.cat === 'string' && l.cat.length <= 40 && LEND_HOSTS.some(h => h.id === l.host) && isInt(l.start, 0, Date.now() + 864e5) && isInt(l.until, 0, Date.now() + 4 * 864e5));
    return fOk && qOk && lOk; },
};
// кот в гостях занят — как в экспедиции: его не выбрать для других дел
// правки 1.1: вместо перехвата W3.onTrip — своя причина в общей проверке Cats.busy
Cats.addBusy(c => isObj(S.lend) && S.lend.cat === c.id ? Tr('в гостях у жителя') : '');
Board.add('friend', { intro: Tr('Дружба с жителями: у каждого несколько просьб по очереди. Сроков нет — просьбы ждут. Тут же — просьба одолжить кота в гости.'),
  empty: Tr('Со всеми жителями вы уже лучшие друзья!'),
  items(now){ const out = []; const L = Longplay.lent(); if (L) out.push({ key: 'lend:' + L.cat + ':' + (now >= L.until ? 'back' : 'away'), lend: L });
    else { const h = Longplay.lendHost(now); out.push({ key: 'ask:' + h.id + ':' + Math.floor(now / 864e5), ask: h }); }
    FRIEND_CHAINS.filter(c => Longplay.fstep(c.id) < c.steps.length).slice(0, 3).forEach(c => out.push({ key: 'fr:' + c.id + ':' + Longplay.fstep(c.id), fr: c })); return out; },
  render(it, ctx){ return UI.friendCard(it, ctx); } });
Board.add('season', { intro: Tr('Пять дел на каждый сезон. Каждый год сезон возвращается — и дела начинаются заново.'),
  empty: Tr('Все дела этого сезона сделаны. До встречи в следующем!'),
  items(){ const id = Season.id(), done = Longplay.sdone(); return SEASON_CHAINS[id].steps.map((s, i) => ({ key: 'sq:' + Longplay.skey() + ':' + i, i, s })).filter(x => !done.includes(x.i)); },
  render(it, ctx){ return UI.seasonCard(it, ctx); } });
