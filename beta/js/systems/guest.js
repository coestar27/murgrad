/* Пункт 24: «Комната для гостя» — житель просит обставить гостевую комнату. Предметы берутся из гостиничной кладовой (покупать не надо),
   расставляются свободно. Каждое пожелание — отдельная строка, проверяется честно по тому, что видно в комнате (какой предмет, где стоит),
   и отмечается сразу. Звёзды: все пожелания — ★★★, все без одного — ★★, иначе ★. Можно переделывать сколько угодно.
   Необязательное поле S.guest = { best: { клиент: звёзды } }. Координаты комнаты: x 0…320, y 30…200 (чем больше y, тем ближе к зрителю). */
const GUEST_ROOM = { W: 360, H: 240, floorY: 110, max: 8, window: [26, 34, 96, 72] };
const GUEST_GROUPS = {
  sleep: k => DECOR[k].use === 'sleep', play: k => DECOR[k].use === 'play', beauty: k => DECOR[k].use === 'beauty', hide: k => DECOR[k].use === 'hide',
  light: k => !!DECOR[k].glow || k === 'lamp', plant: k => ['plant', 'monstera', 'hangpot', 'cactus', 'catgrass', 'potbig'].includes(k),
  rug: k => ['rug', 'cloudrug', 'shellrug', 'leafrug', 'sunspot', 'blanket'].includes(k), seat: k => ['armchair', 'sofa', 'rocker', 'beanbag', 'pinkpouf', 'pillow', 'stool'].includes(k),
  books: k => ['bookshelf', 'books', 'globe'].includes(k), noisy: k => ['drum', 'piano', 'gramophone', 'radio', 'ball', 'kicker'].includes(k),
  sea: k => DECOR[k].set === 'sea' || k === 'aquarium', forest: k => DECOR[k].set === 'forest', pink: k => DECOR[k].set === 'pink', wall: k => ['painting', 'porthole', 'hangpot', 'catclock', 'photos', 'flags', 'cuckoo', 'lifering', 'birdhouse'].includes(k),
};
// Кладовая: что можно поставить (всё из обычного декора, без праздничного)
const GUEST_STOCK = ['bed', 'sofa', 'armchair', 'rocker', 'beanbag', 'pinkpouf', 'heartbed', 'boatbed', 'grassbed', 'rug', 'cloudrug', 'shellrug', 'leafrug', 'blanket',
  'lamp', 'starlamp', 'oillamp', 'mushlamp', 'lighthouse', 'hearth', 'plant', 'monstera', 'cactus', 'hangpot', 'bookshelf', 'books', 'globe', 'aquarium', 'painting', 'porthole', 'lifering', 'photos', 'catclock', 'birdhouse',
  'drum', 'piano', 'gramophone', 'radio', 'ball', 'yarn', 'tower', 'scratch', 'house', 'stump', 'drawer', 'wardrobe', 'chest', 'stool'];
/* Пожелание: { t: текст, k: вид проверки, ... }. Виды: count (группа, сколько), none (без группы), near (две группы ближе d), window (группа у окна),
   center (группа в середине комнаты), wallUp (группа на стене — высоко), max (не больше n предметов). */
const GUEST_CLIENTS = [
  { id:'g_owl', from:Tr('Сова Ухоух'), name:Tr('Тихий уголок для чтения'), wall:'#E9E2F7', stripe:'#D9CFF0', wish:[
    { t:Tr('Где почитать: книжная полка или стопка книг'), k:'count', g:'books', n:1 }, { t:Tr('Лампа рядом с креслом'), k:'near', a:'light', b:'seat', d:90 }, { t:Tr('Ничего шумного'), k:'none', g:'noisy' } ] },
  { id:'g_seal', from:Tr('Тюлень Бульк'), name:Tr('Морская каюта'), wall:'#DDEFF7', stripe:'#C8E3F0', wish:[
    { t:Tr('Две морские вещи'), k:'count', g:'sea', n:2 }, { t:Tr('Что-нибудь на стене, повыше'), k:'wallUp', g:'wall' }, { t:Tr('Место, чтобы выспаться'), k:'count', g:'sleep', n:1 } ] },
  { id:'g_frog', from:Tr('Лягушонок Лопушок'), name:Tr('Зелёная комната'), wall:'#E3F2DC', stripe:'#D0E8C6', wish:[
    { t:Tr('Растение у окна'), k:'window', g:'plant' }, { t:Tr('Ещё хотя бы два растения или лесные вещи'), k:'countAny', gs:['plant', 'forest'], n:3 }, { t:Tr('Ковёр посередине'), k:'center', g:'rug' } ] },
  { id:'g_bear', from:Tr('Мишка Крендель'), name:Tr('Тёплая спальня'), wall:'#F7E6D2', stripe:'#EED6BC', wish:[
    { t:Tr('Камин или лампа — чтобы было светло и тепло'), k:'count', g:'light', n:1 }, { t:Tr('Два спальных места'), k:'count', g:'sleep', n:2 }, { t:Tr('Плед или ковёр'), k:'count', g:'rug', n:1 }, { t:Tr('Не больше шести вещей — без тесноты'), k:'max', n:6 } ] },
  { id:'g_squirrel', from:Tr('Белка Юла'), name:Tr('Комната для игр'), wall:'#FFF0C9', stripe:'#F7E2A6', wish:[
    { t:Tr('Три игрушки или игровые вещи'), k:'count', g:'play', n:3 }, { t:Tr('Что-нибудь музыкальное'), k:'countAny', gs:['noisy'], n:1 }, { t:Tr('Где отдохнуть после игры'), k:'count', g:'seat', n:1 } ] },
  { id:'g_rabbit', from:Tr('Зайчиха Пилюлька'), name:Tr('Спокойная палата'), wall:'#F2F4F7', stripe:'#E2E7EE', wish:[
    { t:Tr('Ничего шумного'), k:'none', g:'noisy' }, { t:Tr('Растение — для свежего воздуха'), k:'count', g:'plant', n:1 }, { t:Tr('Кровать у окна, к солнышку'), k:'window', g:'sleep' }, { t:Tr('Не больше пяти вещей'), k:'max', n:5 } ] },
  { id:'g_mouse', from:Tr('Мышка Безе'), name:Tr('Розовая мечта'), wall:'#FBE3EC', stripe:'#F4CDDB', wish:[
    { t:Tr('Две розовые вещи'), k:'count', g:'pink', n:2 }, { t:Tr('Ночник'), k:'count', g:'light', n:1 }, { t:Tr('Картина или фото на стене'), k:'wallUp', g:'wall' } ] },
  { id:'g_mole', from:Tr('Медведь Медок'), name:Tr('Кабинет историка'), wall:'#EFE6D8', stripe:'#E2D5BF', wish:[
    { t:Tr('Глобус, полка или книги — две вещи'), k:'count', g:'books', n:2 }, { t:Tr('Лампа возле книг'), k:'near', a:'light', b:'books', d:100 }, { t:Tr('Сундук, комод или шкаф'), k:'countAny', gs:['hide'], n:1 } ] },
  { id:'g_raccoon', from:Tr('Енот Шнырь'), name:Tr('Мастерская художника'), wall:'#E4EEF4', stripe:'#D2E2EC', wish:[
    { t:Tr('Свет от окна: у окна ничего громоздкого'), k:'windowFree' }, { t:Tr('Две вещи на стенах'), k:'wallUpN', g:'wall', n:2 }, { t:Tr('Кресло для раздумий'), k:'count', g:'seat', n:1 } ] },
];
const Guest = {
  B(){ return BALANCE.missions.guest; },
  get(id){ return GUEST_CLIENTS.find(c => c.id === id) || null; },
  in(g, k){ return !!(DECOR[k] && GUEST_GROUPS[g] && GUEST_GROUPS[g](k)); },
  best(id){ return (S && isObj(S.guest) && isObj(S.guest.best) && S.guest.best[id]) || 0; },
  /** Открыт: первые два — сразу после обучения, дальше — по одному за каждого обслуженного гостя. */
  open(id){ const i = GUEST_CLIENTS.findIndex(c => c.id === id); if (i < 0 || !S || S.flags.tutorial < TUTORIAL.done) return false;
    return i < 2 + GUEST_CLIENTS.filter(c => this.best(c.id) > 0).length; },
  /** Проверка одной строки по расстановке [{ i, x, y }]. Только видимое: какой предмет и где он стоит. */
  check(w, P){ const has = g => P.filter(p => this.in(g, p.i)), R = GUEST_ROOM.window, nearWin = p => p.x < R[0] + R[2] + 30 && p.y < GUEST_ROOM.floorY + 40;
    switch (w.k){
      case 'count': return has(w.g).length >= w.n;
      case 'countAny': return P.filter(p => w.gs.some(g => this.in(g, p.i))).length >= w.n;
      case 'none': return P.length > 0 && !has(w.g).length;
      case 'max': return P.length > 0 && P.length <= w.n;
      case 'near': return has(w.a).some(a => has(w.b).some(b => a !== b && Math.hypot(a.x - b.x, a.y - b.y) <= w.d));
      case 'window': return has(w.g).some(nearWin);
      case 'windowFree': return P.length > 0 && !P.some(p => nearWin(p) && !this.in('plant', p.i) && !this.in('rug', p.i) && !this.in('light', p.i));
      case 'center': return has(w.g).some(p => p.x > 110 && p.x < 230 && p.y > GUEST_ROOM.floorY + 20);
      case 'wallUp': return has(w.g).some(p => p.y < GUEST_ROOM.floorY);
      case 'wallUpN': return has(w.g).filter(p => p.y < GUEST_ROOM.floorY).length >= w.n;
    } return false; },
  lines(id, P){ const c = this.get(id); return c.wish.map(w => ({ t: w.t, ok: this.check(w, P) })); },
  stars(id, P){ if (!P.length) return 0; const L = this.lines(id, P), miss = L.filter(l => !l.ok).length; return miss === 0 ? 3 : miss === 1 ? 2 : 1; },
  /** Сдать комнату: награда за первую сдачу по звёздам, потом — только за улучшение. */
  finish(id, P){ const c = this.get(id); if (!c || !this.open(id)) return { error: Tr('Этот гость пока не приехал.') };
    const clean = this.clean(P); if (!clean.length) return { error: Tr('Комната пустая — поставь хоть что-нибудь.') };
    const st = this.stars(id, clean), prev = this.best(id), B = this.B(), coins = prev ? Math.max(0, st - prev) * B.improve : B.first[st];
    if (!isObj(S.guest)) S.guest = { best: {} }; if (!isObj(S.guest.best)) S.guest.best = {}; S.guest.best[id] = Math.max(prev, st); S.coins += coins; Save.schedule();
    return { ok: true, stars: st, coins, first: !prev }; },
  /** Только предметы из кладовой, в пределах комнаты, не больше GUEST_ROOM.max. */
  clean(P){ return (Array.isArray(P) ? P : []).filter(p => p && GUEST_STOCK.includes(p.i) && Number.isFinite(p.x) && Number.isFinite(p.y))
    .slice(0, GUEST_ROOM.max).map(p => ({ i: p.i, x: Math.max(0, Math.min(320, p.x)), y: Math.max(30, Math.min(200, p.y)) })); },
  next(){ return GUEST_CLIENTS.filter(c => this.open(c.id) && this.best(c.id) < 3); },
  valid(v){ if (v == null) return true; if (!isObj(v) || Object.keys(v).some(k => k !== 'best') || !isObj(v.best)) return false;
    return Object.entries(v.best).every(([k, s]) => GUEST_CLIENTS.some(c => c.id === k) && isInt(s, 1, 3)); },
};
Board.add('guest', { intro: Tr('Жители ждут гостей и просят обставить комнату. Мебель — из гостиничной кладовой, покупать ничего не нужно. Каждое пожелание отмечается сразу, как только оно выполнено.'),
  empty: Tr('Все гости устроены на три звезды. Спасибо!'),
  items(){ return Guest.next().slice(0, 3).map(c => ({ key: 'guest:' + c.id + ':' + Guest.best(c.id), c })); },
  render(it, ctx){ return UI.guestCard(it.c, ctx); } });
