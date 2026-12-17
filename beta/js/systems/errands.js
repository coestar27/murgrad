/* Пункт 26: «Поручения» — дешёвые миссии на готовых системах.
   1) Фотоохота: снимки в фото-ателье по заданию (место, фильтр, рамка, позы, видимый облик котов в кадре).
   2) Заказы на кухню: жители просят блюдо из рецептов кухни. Кот-гурман (видимая причуда «обожает рыбу» или «ест только из красивой миски») готовит шедевр.
   3) Реставрация в музее: обломки находятся в экспедициях, из них собирается старинная вещь (повернуть кусочки как надо).
   Всё по желанию, без сроков и штрафов. Награды — в BALANCE.missions.errands. Необязательное поле S.errands = { photo:{id:t}, cook:{id:t}, frag, museum:{id:t} }. */
const PHOTO_TASKS = [
  { id:'ph_beach', name:Tr('Рыжий кот на пляже'), from:Tr('Альбатрос-капитан'), test:P => P.place === 'beach' && P.cats.some(c => c.ph.color === 'orange') },
  { id:'ph_sleepy', name:Tr('Сонный кот в саду'), from:Tr('Лягушонок Лопушок'), test:P => P.place === 'garden' && P.cats.some(c => c.mood === 3) },
  { id:'ph_trio', name:Tr('Трое на площади'), from:Tr('Морж Усатик'), test:P => P.place === 'town' && P.cats.length === 3 },
  { id:'ph_love', name:Tr('Влюблённая парочка'), from:Tr('Ласточка Чирик'), test:P => P.cats.length === 2 && P.cats.every(c => c.mood === 1) },
  { id:'ph_night', name:Tr('Чёрный кот ночью'), from:Tr('Тюлень Бульк'), test:P => P.filter === 'night' && P.cats.some(c => c.ph.color === 'black') },
  { id:'ph_jump', name:Tr('Прыжок у моря'), from:Tr('Выдра Плюх'), test:P => P.place === 'beach' && P.cats.some(c => c.pose === 3) },
  { id:'ph_gold', name:Tr('Пушистый портрет в золоте'), from:Tr('Болонка Чёлка'), test:P => P.frame === 'gold' && P.cats.some(c => c.pose === 4 && c.ph.fur === 'long') },
  { id:'ph_retro', name:Tr('Полосатый ретро-снимок дома'), from:Tr('Медведь Медок'), test:P => P.place === 'room' && P.filter === 'retro' && P.cats.some(c => c.ph.pattern === 'tabby') },
];
const COOK_ORDERS = [
  { id:'co_tea', r:'tea', from:Tr('Сова Ухоух'), text:Tr('Ромашковый чай к вечернему чтению. Без чая буквы разбегаются.') },
  { id:'co_cookies', r:'cookies', from:Tr('Белка Юла'), text:Tr('Мятное печенье для детей на карусели — самое хрустящее.') },
  { id:'co_salad', r:'salad', from:Tr('Зайчиха Пилюлька'), text:Tr('Салат из кошачьей травы для выздоравливающего котёнка.') },
  { id:'co_pie', r:'pie', from:Tr('Пингвин Окунёк'), text:Tr('Клубничный пирог с рыбкой — рыбаки празднуют улов.') },
  { id:'co_pumpkin', r:'pumpkinpie', from:Tr('Морж Усатик'), text:Tr('Тыквенный пирог на праздник города. Чем румянее, тем лучше.') },
  { id:'co_tea2', r:'tea', from:Tr('Ёжиха Иголочка'), text:Tr('Чай с мятой — к ней внуки приехали.') },
];
const GOURMET_QUIRKS = [Tr('обожает рыбу'), Tr('ест только из красивой миски')];
const MUSEUM_ITEMS = [
  { id:'mu_vase', name:Tr('Расписная ваза'), need:2, text:Tr('Ваза с котами-рыболовами — ей лет триста.') },
  { id:'mu_sun', name:Tr('Мозаика «Солнце»'), need:3, text:Tr('Мозаика с городской площади: солнце с усами.') },
  { id:'mu_map', name:Tr('Старая карта Мурграда'), need:3, text:Tr('Карта времён, когда Мурград был деревней из трёх домов.') },
  { id:'mu_clock', name:Tr('Часы с башни'), need:3, text:Tr('Циферблат, на котором вместо цифр — рыбки.') },
  { id:'mu_vane', name:Tr('Флюгер-рыбка'), need:4, text:Tr('Медная рыбка показывала ветер рыбакам.') },
  { id:'mu_teapot', name:Tr('Чайник основателя'), need:4, text:Tr('Из него пил чай первый мэр. Говорят, чай был очень крепкий.') },
];
const Errands = {
  B(){ return BALANCE.missions.errands; },
  st(){ if (!isObj(S.errands)) S.errands = {}; const e = S.errands; for (const k of ['photo', 'cook', 'museum']) if (!isObj(e[k])) e[k] = {}; if (!isInt(e.frag, 0, 999)) e.frag = 0; return e; },
  got(k, id){ return !!(S && isObj(S.errands) && isObj(S.errands[k]) && S.errands[k][id]); },
  /* ---- фотоохота ---- */
  /** Кадр фото-ателье → то, что видно: место, фильтр, рамка и для каждого кота — поза, настроение, видимый облик. */
  view(P){ return { place: P.place, filter: P.filter, frame: P.frame, cats: (P.cats || []).map(c => { const cat = Cats.get(c.id); return cat ? { pose: c.pose, mood: c.mood, ph: playerView(cat).pheno } : null; }).filter(Boolean) }; },
  photoMatches(P){ const v = this.view(P); return PHOTO_TASKS.filter(t => !this.got('photo', t.id) && t.test(v)); },
  photoSubmit(P, now = Date.now()){ const m = this.photoMatches(P); if (!m.length) return { error: Tr('Этот кадр не подходит ни к одному заданию.') };
    const e = this.st(), coins = m.length * this.B().photo; m.forEach(t => { e.photo[t.id] = now; }); S.coins += coins; Save.schedule(); return { ok: true, coins, tasks: m }; },
  /* ---- кухня ---- */
  gourmet(cat){ return !!cat && GOURMET_QUIRKS.includes(QUIRKS[playerView(cat).quirk]); }, // причуда видна в карточке кота
  cookWait(o, now = Date.now()){ const t = (this.got('cook', o.id) && S.errands.cook[o.id]) || 0; return Math.max(0, t + this.B().cookCooldownH * 36e5 - now); },
  cookOrders(now = Date.now()){ return COOK_ORDERS.filter(o => !this.cookWait(o, now)); },
  cookPay(o){ return this.B().cook[o.r] || 0; },
  /** Отдать блюдо: тратит продукты рецепта; повар-гурман — шедевр (×masterMul и угощение). */
  cookGive(id, catId, now = Date.now()){ const o = COOK_ORDERS.find(x => x.id === id), R = o && RECIPES[o.r]; if (!o || !R) return { error: Tr('Нет такого заказа.') };
    if (this.cookWait(o, now)) return { error: Tr('Этот заказ уже выполнен — загляни позже.') }; if (!Garden.canCook(o.r)) return { error: Tr(`Не хватает продуктов для блюда «{name}».`, { name: R.name }) };
    const cat = catId ? Cats.get(catId) : null; if (cat && Cats.busy(cat)) return Cats.busyError(cat);
    this.consume(o.r); const master = this.gourmet(cat), coins = Math.round(this.cookPay(o) * (master ? this.B().masterMul : 1));
    S.coins += coins; if (master) Items.add('treat', 1); this.st().cook[id] = now; Save.schedule(); return { ok: true, coins, master, dish: R.name }; },
  /** Потратить продукты рецепта (рыба — самая дешёвая из ведёрка). Общая для заказов кухни и цепочек (пункт 27). */
  consume(r){ const R = RECIPES[r]; if (!R || !Garden.canCook(r)) return false;
    for (const [k, n] of Object.entries(R.need)){ if (k === 'fish'){ for (let j = 0; j < n; j++){ const f = Object.keys(S.fish.bag).filter(x => S.fish.bag[x] > 0).sort((a, b) => FISH[a].price - FISH[b].price)[0]; S.fish.bag[f]--; if (!S.fish.bag[f]) delete S.fish.bag[f]; } }
      else Garden.bagAdd(k, -n); } return true; },
  /* ---- музей ---- */
  frag(){ return (S && isObj(S.errands) && isInt(S.errands.frag, 0, 999)) ? S.errands.frag : 0; },
  museumNext(){ return MUSEUM_ITEMS.find(m => !this.got('museum', m.id)) || null; },
  /** Перемешанные кусочки 3×3: повороты 0–3 (хотя бы один не на месте). */
  shuffle(R = Math.random){ const t = Array.from({ length: 9 }, () => (R() * 4) | 0); if (t.every(x => !x)) t[4] = 1; return t; },
  /** Собрать вещь: нужны обломки и все кусочки повёрнуты правильно. */
  restore(id, tiles, now = Date.now()){ const m = MUSEUM_ITEMS.find(x => x.id === id); if (!m || this.got('museum', id)) return { error: Tr('Эта вещь уже в музее.') };
    if (this.museumNext() !== m) return { error: Tr('Сначала — предыдущая вещь.') }; if (this.frag() < m.need) return { error: Tr(`Нужно обломков: {need}.`, { need: m.need }) };
    if (!Array.isArray(tiles) || tiles.length !== 9 || tiles.some(x => x % 4)) return { error: Tr('Кусочки ещё не на месте.') };
    const e = this.st(); e.frag -= m.need; e.museum[id] = now; S.coins += this.B().museum; Album.add && Album.add('trip', null, Tr(`В музее Мурграда — новая вещь: {name}.`, { name: m.name })); Save.schedule(); return { ok: true, coins: this.B().museum, m }; },
  valid(v){ if (v == null) return true; if (!isObj(v) || Object.keys(v).some(k => !['photo', 'cook', 'museum', 'frag'].includes(k))) return false;
    const ids = { photo: PHOTO_TASKS, cook: COOK_ORDERS, museum: MUSEUM_ITEMS }, tOk = x => isInt(x, 0, Date.now() + 864e5);
    return Object.entries(ids).every(([k, L]) => v[k] == null || (isObj(v[k]) && Object.entries(v[k]).every(([id, t]) => L.some(x => x.id === id) && tOk(t)))) && (v.frag == null || isInt(v.frag, 0, 999)); },
};
// обломки для музея находятся в экспедициях (чаще при удаче)
(function(){ const f = W3.finish.bind(W3);
  W3.finish = function(tripId, opt, rng = Math.random){ const out = f(tripId, opt, rng); if (out && !out.error && Errands.museumNext() && rng() < (out.ok ? Errands.B().fragOk : Errands.B().fragNo)){ Errands.st().frag++; out.frag = true; Save.schedule(); } return out; };
})();
BOARD_SECTIONS.splice(1, 0, ['tasks', Tr('Поручения'), '🧺']);
Board.add('tasks', { intro: Tr('Небольшие поручения жителей: снимок для фотоохоты, блюдо с кухни, реставрация в музее. Всё — по желанию.'),
  empty: Tr('Поручений пока нет. Загляни позже.'),
  items(now){ const out = [], ph = PHOTO_TASKS.filter(t => !Errands.got('photo', t.id)).slice(0, 2), m = Errands.museumNext();
    ph.forEach(t => out.push({ key: 'ph:' + t.id, photo: t })); Errands.cookOrders(now).slice(0, 2).forEach(o => out.push({ key: 'co:' + o.id + ':' + ((Errands.got('cook', o.id) && S.errands.cook[o.id]) || 0), cook: o }));
    if (m && Errands.frag() >= m.need) out.push({ key: 'mu:' + m.id, museum: m }); return out; },
  render(it, ctx){ return UI.errandCard(it, ctx); },
  footer(ctx){ return UI.errandsFooter ? UI.errandsFooter(ctx) : null; } });
