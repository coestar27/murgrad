/* Пункт 27: «Долгая игра» — то, что тянется неделями, но без давления.
   1) Цепочки дружбы: у шести жителей по четыре просьбы подряд. Просьбы: зайти в гости котом с видимым признаком, принести блюдо, показать успехи в миссиях.
   2) Сезонные цепочки: по пять заданий на каждый сезон; каждый год сезон возвращается — и цепочка начинается заново.
   3) «Котик в гости»: житель просит одолжить кота на 1–2 реальных дня; пока кот в гостях, он занят (как в экспедиции), потом возвращается с подарком.
   Сроков и штрафов нет: просьбы ждут, забрать кота можно раньше (просто без подарка).
   Необязательные поля: S.friend = { цепочка: шаг }, S.seasonq = { key: 'год-сезон', done: [номера] }, S.lend = { cat, host, start, until }. */
const STAT_SRC = {
  team: { name: 'звёзд в «Кошачьей команде»', get: () => typeof Team !== 'undefined' ? Team.total() : 0 },
  guest: { name: 'устроенных гостей', get: () => S && isObj(S.guest) && isObj(S.guest.best) ? Object.keys(S.guest.best).length : 0 },
  trace: { name: 'раскрытых дел', get: () => S && isObj(S.trace) && isObj(S.trace.best) ? Object.keys(S.trace.best).length : 0 },
  incident: { name: 'решённых происшествий', get: () => S && isObj(S.incident) ? (S.incident.n || 0) : 0 },
  photo: { name: 'снимков для фотоохоты', get: () => S && isObj(S.errands) && isObj(S.errands.photo) ? Object.keys(S.errands.photo).length : 0 },
  museum: { name: 'вещей в музее', get: () => S && isObj(S.errands) && isObj(S.errands.museum) ? Object.keys(S.errands.museum).length : 0 },
  night: { name: 'сделанных ночных дел', get: () => S && isObj(S.night) && isObj(S.night.last) ? Object.keys(S.night.last).length : 0 },
};
const FRIEND_CHAINS = [
  { id:'fr_owl', who:'Сова Ухоух', steps:[
    { k:'visit', need:{ quiet:'quiet' }, t:'Зайди в гости тихим котом — у меня читают.' }, { k:'dish', r:'tea', t:'Принеси ромашковый чай к вечернему чтению.' },
    { k:'stat', s:'trace', n:1, t:'Раскрой хотя бы одно дело «Тайных следов» — люблю загадки.' }, { k:'visit', need:{ curious:'curious' }, t:'Приведи любопытного кота — покажу ему редкую книгу.' } ] },
  { id:'fr_bear', who:'Мишка Крендель', steps:[
    { k:'visit', need:{ fluffy:'fluffy' }, t:'Пушистый кот согреет тесто — приходи!' }, { k:'dish', r:'cookies', t:'Испеки мятное печенье — хочу рецепт сравнить.' },
    { k:'stat', s:'night', n:2, t:'Помоги городу с двумя ночными делами — пекари встают рано.' }, { k:'dish', r:'pie', t:'Последнее: клубничный пирог с рыбкой. Я научу тебя секрету.' } ] },
  { id:'fr_seal', who:'Тюлень Бульк', steps:[
    { k:'visit', need:{ swim:'swim' }, t:'Водоплавающий кот поплавает со мной у маяка.' }, { k:'stat', s:'photo', n:1, t:'Сделай снимок для фотоохоты — повешу у маяка.' },
    { k:'visit', need:{ size:'big' }, t:'Большой кот поможет удержать канат.' }, { k:'stat', s:'museum', n:1, t:'Отреставрируй вещь для музея — я сам когда-то нырял за обломками.' } ] },
  { id:'fr_squirrel', who:'Белка Юла', steps:[
    { k:'visit', need:{ agile:'agile' }, t:'Ловкий кот — на карусель!' }, { k:'stat', s:'team', n:3, t:'Набери три звезды в «Кошачьей команде» — люблю командную игру.' },
    { k:'dish', r:'salad', t:'Салатик из кошачьей травы — для моего котика.' }, { k:'visit', need:{ size:'small' }, t:'Маленький кот поместится в моё дупло — устроим чаепитие.' } ] },
  { id:'fr_raccoon', who:'Енот Шнырь', steps:[
    { k:'visit', need:{ pattern:'spots' }, t:'Мне бы пятнистого натурщика для картины.' }, { k:'stat', s:'guest', n:2, t:'Обставь две гостевые комнаты — хочу посмотреть на твой вкус.' },
    { k:'visit', need:{ fur:'long' }, t:'Длинношёрстный кот — для кисточек вдохновения.' }, { k:'stat', s:'incident', n:3, t:'Помоги городу в трёх происшествиях — напишу об этом картину.' } ] },
  { id:'fr_walrus', who:'Морж Усатик', steps:[
    { k:'visit', need:{ loud:'loud' }, t:'Громкий кот объявит начало праздника.' }, { k:'stat', s:'incident', n:1, t:'Помоги городу хоть в одном происшествии.' },
    { k:'dish', r:'pumpkinpie', t:'Тыквенный пирог — к празднику города.' }, { k:'stat', s:'trace', n:2, t:'Раскрой два дела — нужен городу хороший сыщик.' } ] },
];
// сезонные цепочки: по пять заданий; виды — визит котом с признаком, блюдо, урожай, рыба
const SEASON_CHAINS = {
  winter: { name:'Зимние хлопоты', steps:[ { k:'visit', need:{ fur:'long' }, t:'Длинношёрстный кот пройдётся по снегу — протопчет дорожку.' }, { k:'dish', r:'tea', t:'Горячий чай для тех, кто лепит снеговиков.' },
    { k:'fish', n:2, t:'Две рыбки для зимнего пирога у проруби.' }, { k:'visit', need:{ color:'white' }, t:'Белый кот спрячется в сугробе — игра в прятки!' }, { k:'dish', r:'cookies', t:'Мятное печенье для новогоднего стола.' } ] },
  spring: { name:'Весенний сад', steps:[ { k:'harvest', p:'catgrass', n:2, t:'Две охапки кошачьей травы — первые весенние.' }, { k:'visit', need:{ curious:'curious' }, t:'Любопытный кот найдёт первые подснежники.' },
    { k:'harvest', p:'mint', n:2, t:'Мята для весеннего лимонада.' }, { k:'dish', r:'salad', t:'Весенний салат для всех соседей.' }, { k:'visit', need:{ agile:'agile' }, t:'Ловкий кот повесит скворечник.' } ] },
  summer: { name:'Летний фестиваль', steps:[ { k:'visit', need:{ swim:'swim' }, t:'Водоплавающий кот откроет купальный сезон.' }, { k:'harvest', p:'strawberry', n:2, t:'Клубника для фестивального торта.' },
    { k:'fish', n:2, t:'Две рыбки для фестивальной ухи.' }, { k:'dish', r:'pie', t:'Клубничный пирог с рыбкой — гвоздь фестиваля.' }, { k:'visit', need:{ loud:'loud' }, t:'Громкий кот объявит фейерверк.' } ] },
  autumn: { name:'Осенний урожай', steps:[ { k:'harvest', p:'pumpkin', n:1, t:'Тыква для осенней ярмарки.' }, { k:'visit', need:{ color:'orange' }, t:'Рыжий кот — живая осень на ярмарке!' },
    { k:'harvest', p:'sunflower', n:2, t:'Подсолнухи для осеннего букета.' }, { k:'dish', r:'pumpkinpie', t:'Тыквенный пирог — праздник урожая.' }, { k:'visit', need:{ fluffy:'fluffy' }, t:'Пушистый кот укроет грядки на зиму.' } ] },
};
// «Котик в гости»: кто просит и какого кота (видимые признаки); days — множитель гостинца, срок — LEND_HOURS реальных часов за «день» (игра 4.1: было 24 ч)
const LEND_HOSTS = [
  { id:'ln_goose', who:'Гусыня Гагуша', need:{}, days:1, t:'Гусятам скучно без кота. Одолжишь любого до вечера?' },
  { id:'ln_hedgehog', who:'Ёжиха Иголочка', need:{ fluffy:'fluffy' }, days:2, t:'Внуки приехали — им бы пушистого кота до завтра.' },
  { id:'ln_mole', who:'Крот Копуша', need:{ quiet:'quiet' }, days:1, t:'Мне нужен тихий кот — посидеть рядом, пока я пишу историю города.' },
  { id:'ln_otter', who:'Выдра Плюх', need:{ swim:'swim' }, days:2, t:'Водоплавающий кот составит мне компанию у пруда.' },
  { id:'ln_mayor', who:'Морж Усатик', need:{ loud:'loud' }, days:1, t:'Громкий кот поможет на собрании — без него никто не слышит.' },
  { id:'ln_bunny', who:'Кролик Кабачок', need:{ strong:'strong' }, days:2, t:'Сильный кот поможет на огороде. Кормлю морковкой! Ну, рыбкой.' },
];
const LEND_HOURS = 8;
const Longplay = {
  B(){ return BALANCE.missions.long; },
  /* ---- общие проверки шага ---- */
  stepState(s){ if (s.k === 'visit') return { ok: Cats.adults().some(c => c.home !== 'guest' && !Cats.busy(c) && Orders.matches(c, s.need)), need: Orders.needText(s.need) || 'любой' };
    if (s.k === 'dish') return { ok: Garden.canCook(s.r), need: RECIPES[s.r].name };
    if (s.k === 'stat'){ const v = STAT_SRC[s.s].get(); return { ok: v >= s.n, need: `${STAT_SRC[s.s].name}: ${Math.min(v, s.n)} из ${s.n}` }; }
    if (s.k === 'harvest') return { ok: Garden.have(s.p) >= s.n, need: `${PLANTS[s.p].name.toLowerCase()}: ${Math.min(Garden.have(s.p), s.n)} из ${s.n}` };
    if (s.k === 'fish') return { ok: Garden.have('fish') >= s.n, need: `рыба: ${Math.min(Garden.have('fish'), s.n)} из ${s.n}` };
    return { ok: false, need: '' }; },
  /** Выполнить шаг: визит — выбранным котом; блюдо, урожай, рыба — тратятся; достижения — только проверяются. */
  doStep(s, catId){ const st = this.stepState(s); if (!st.ok) return { error: 'Пока не получается: ' + st.need + '.' };
    if (s.k === 'visit'){ const c = Cats.get(catId); if (c && Cats.busy(c)) return Cats.busyError(c); if (!c || c.home === 'guest' || !Orders.matches(c, s.need)) return { error: 'Этот кот не подходит.' }; Cats.grow(c, 'od'); }
    if (s.k === 'dish' && !Errands.consume(s.r)) return { error: 'Не хватает продуктов.' };
    if (s.k === 'harvest') Garden.bagAdd(s.p, -s.n);
    if (s.k === 'fish') for (let j = 0; j < s.n; j++){ const f = Object.keys(S.fish.bag).filter(x => S.fish.bag[x] > 0).sort((a, b) => FISH[a].price - FISH[b].price)[0]; S.fish.bag[f]--; if (!S.fish.bag[f]) delete S.fish.bag[f]; }
    return { ok: true }; },
  /* ---- дружба ---- */
  fstep(id){ return (S && isObj(S.friend) && isInt(S.friend[id], 0, 99)) ? S.friend[id] : 0; },
  friendDo(id, catId){ const ch = FRIEND_CHAINS.find(c => c.id === id); if (!ch) return { error: 'Нет такого жителя.' }; const i = this.fstep(id); if (i >= ch.steps.length) return { error: 'Вы уже лучшие друзья!' };
    const r = this.doStep(ch.steps[i], catId); if (r.error) return r; if (!isObj(S.friend)) S.friend = {}; S.friend[id] = i + 1;
    const fin = i + 1 >= ch.steps.length, coins = this.B().step + (fin ? this.B().chain : 0); S.coins += coins;
    if (fin && Album.add) Album.add('work', null, `${ch.who} теперь лучший друг династии.`); Save.schedule(); return { ok: true, coins, fin, hearts: i + 1 }; },
  /* ---- сезон ---- */
  skey(d = new Date()){ const s = Season.id(d), y = d.getFullYear() - (s === 'winter' && d.getMonth() < 2 ? 1 : 0); return y + '-' + s; },
  sdone(d = new Date()){ return (S && isObj(S.seasonq) && S.seasonq.key === this.skey(d) && Array.isArray(S.seasonq.done)) ? S.seasonq.done : []; },
  seasonDo(i, catId, d = new Date()){ const ch = SEASON_CHAINS[Season.id(d)], s = ch && ch.steps[i]; if (!s) return { error: 'Нет такого задания.' };
    const done = this.sdone(d); if (done.includes(i)) return { error: 'Уже сделано в этом сезоне.' }; const r = this.doStep(s, catId); if (r.error) return r;
    S.seasonq = { key: this.skey(d), done: [...done, i] }; const fin = S.seasonq.done.length >= ch.steps.length, coins = this.B().step + (fin ? this.B().season : 0); S.coins += coins;
    if (fin && Album.add) Album.add('work', null, `${ch.name}: все сезонные дела сделаны!`); Save.schedule(); return { ok: true, coins, fin }; },
  /* ---- котик в гости ---- */
  lendHost(now = Date.now()){ return LEND_HOSTS[Math.floor(now / 864e5) % LEND_HOSTS.length]; },
  lent(){ return S && isObj(S.lend) && S.lend.cat ? S.lend : null; },
  lendCats(h){ return Cats.adults().filter(c => c.home !== 'guest' && !Cats.busy(c) && Orders.matches(c, h.need)); },
  lendStart(hostId, catId, now = Date.now()){ const h = LEND_HOSTS.find(x => x.id === hostId); if (!h) return { error: 'Нет такой просьбы.' }; if (this.lent()) return { error: 'Один кот уже в гостях.' };
    if (!this.lendCats(h).some(c => c.id === catId)) return { error: 'Этот кот не подходит.' };
    S.lend = { cat: catId, host: h.id, start: now, until: now + h.days * LEND_HOURS * 36e5 }; Save.schedule(); return { ok: true, until: S.lend.until }; },
  /** Вернуть кота: после срока — с подарком; раньше — просто домой, без подарка и без штрафа. */
  lendBack(now = Date.now()){ const L = this.lent(); if (!L) return { error: 'Никто не в гостях.' }; const h = LEND_HOSTS.find(x => x.id === L.host), full = now >= L.until, cat = Cats.get(L.cat);
    const coins = full && h ? this.B().lendDay * h.days : 0; S.coins += coins; delete S.lend; if (full && cat){ Cats.grow(cat, 'od'); Album.add && Album.add('trip', cat, `${cat.name} погостил у жителя: ${h.who}. Вернулся довольный и с гостинцем.`); }
    Save.schedule(); return { ok: true, coins, full }; },
  valid(s){ const f = s.friend, q = s.seasonq, l = s.lend;
    const fOk = f == null || (isObj(f) && Object.entries(f).every(([k, v]) => FRIEND_CHAINS.some(c => c.id === k && isInt(v, 0, c.steps.length))));
    const qOk = q == null || (isObj(q) && Object.keys(q).every(k => k === 'key' || k === 'done') && typeof q.key === 'string' && /^\d{4}-(winter|spring|summer|autumn)$/.test(q.key) && Array.isArray(q.done) && q.done.length <= 5 && q.done.every(i => isInt(i, 0, 4)));
    const lOk = l == null || (isObj(l) && Object.keys(l).every(k => ['cat', 'host', 'start', 'until'].includes(k)) && typeof l.cat === 'string' && l.cat.length <= 40 && LEND_HOSTS.some(h => h.id === l.host) && isInt(l.start, 0, Date.now() + 864e5) && isInt(l.until, 0, Date.now() + 4 * 864e5));
    return fOk && qOk && lOk; },
};
// кот в гостях занят — как в экспедиции: его не выбрать для других дел
// правки 1.1: вместо перехвата W3.onTrip — своя причина в общей проверке Cats.busy
Cats.addBusy(c => isObj(S.lend) && S.lend.cat === c.id ? 'в гостях у жителя' : '');
Board.add('friend', { intro: 'Дружба с жителями: у каждого несколько просьб по очереди. Сроков нет — просьбы ждут. Тут же — просьба одолжить кота в гости.',
  empty: 'Со всеми жителями вы уже лучшие друзья!',
  items(now){ const out = []; const L = Longplay.lent(); if (L) out.push({ key: 'lend:' + L.cat + ':' + (now >= L.until ? 'back' : 'away'), lend: L });
    else { const h = Longplay.lendHost(now); out.push({ key: 'ask:' + h.id + ':' + Math.floor(now / 864e5), ask: h }); }
    FRIEND_CHAINS.filter(c => Longplay.fstep(c.id) < c.steps.length).slice(0, 3).forEach(c => out.push({ key: 'fr:' + c.id + ':' + Longplay.fstep(c.id), fr: c })); return out; },
  render(it, ctx){ return UI.friendCard(it, ctx); } });
Board.add('season', { intro: 'Пять дел на каждый сезон. Каждый год сезон возвращается — и дела начинаются заново.',
  empty: 'Все дела этого сезона сделаны. До встречи в следующем!',
  items(){ const id = Season.id(), done = Longplay.sdone(); return SEASON_CHAINS[id].steps.map((s, i) => ({ key: 'sq:' + Longplay.skey() + ':' + i, i, s })).filter(x => !done.includes(x.i)); },
  render(it, ctx){ return UI.seasonCard(it, ctx); } });
