/* Экспедиции. Пункт 19: вынесено из systems/wave3.js без изменений поведения. */
/* ---------- Экспедиции ---------- */
// min — минут в пути (реальное время), coins — база добычи, art — артефакты для музея (у каждого места свои, каждый находится один раз).
const TRIP_LOCS = {
  forest:{ name:Tr('Шепчущий лес'), min:10, coins:22, icon:'🌲', text:Tr('Тропинки, грибы и шёпот листвы. Недалеко и спокойно.'),
    art:{ acorn:Tr('Золотой жёлудь'), owlfeather:Tr('Перо старой совы'), mushroom:Tr('Светящийся гриб') } },
  lake:{ name:Tr('Туманное озеро'), min:20, coins:36, icon:'🌫️', text:Tr('Утренний туман, кувшинки и старая лодочная станция.'),
    art:{ shell:Tr('Поющая ракушка'), bottle:Tr('Письмо в бутылке'), lily:Tr('Хрустальная кувшинка') } },
  mountains:{ name:Tr('Грозовые горы'), min:40, coins:60, icon:'⛰️', text:Tr('Высоко, ветрено, иногда гремит. Говорят, в грозу там видно чудеса.'),
    art:{ crystal:Tr('Горный кристалл'), bell:Tr('Колокольчик пастуха'), fossil:Tr('Окаменелый отпечаток лапы') } },
  ruins:{ name:Tr('Старые катакомбы'), min:30, coins:46, icon:'🕯️', need:3, text:Tr('Под городом — ходы первых жителей Мурграда. Темно, но очень интересно.'),
    art:{ coin:Tr('Монета основателей'), lamp:Tr('Масляная лампа'), mosaic:Tr('Осколок кошачьей мозаики') } },
};
/* События в пути: у каждого места свои. Выбор игрока + черты команды решают исход. need — умения (actions) или характеры (char:...). */
const TRIP_EVENTS = {
  forest:[
    { text:Tr('Тропинка раздвоилась: налево — заросли малины, направо — старый пень с дуплом.'), opts:[
      { t:Tr('Обследовать дупло'), need:['search', 'see', 'read'], ok:Tr('В дупле нашлась шкатулка с бусинами! Кто-то любопытный просто знал, где искать.'), no:Tr('В дупле жила белка. Она очень строго посмотрела на котов и бросила в них шишкой. Шишку взяли на память.') },
      { t:Tr('Пробраться через малинник'), need:['shove', 'jump', 'jump2'], ok:Tr('Сильные лапы раздвинули кусты — а за ними полянка с земляникой и чьей-то потерянной брошкой.'), no:Tr('Коты вернулись в малиновом варенье с ушей до хвоста. Очень довольные.') } ] },
    { text:Tr('На поляне спит огромный ёж. Он храпит, как маленький паровоз.'), opts:[
      { t:Tr('Прокрасться мимо'), need:['sneak', 'read'], ok:Tr('Тихо-тихо прошли мимо — и нашли за ежом тайник лесника.'), no:Tr('Ёж проснулся, чихнул и укатился. Коты час искали, куда — и нашли только его носок.') },
      { t:Tr('Вежливо разбудить'), need:['char:calm', 'char:proud', 'meow'], ok:Tr('Ёж оказался добрым и показал короткую дорогу. И подарил яблоко.'), no:Tr('Ёж сонно буркнул «ещё пять минут» и проспал до вечера. Коты тоже прилегли рядом.') } ] } ],
  lake:[
    { text:Tr('У берега качается пустая лодочка. В тумане что-то поблёскивает.'), opts:[
      { t:Tr('Сплавать посмотреть'), need:['swim'], ok:Tr('Водоплавающий кот добрался до блеска: это старинный фонарик на буйке!'), no:Tr('Лодочка отплыла на полметра и вернулась. Коты решили, что это и было путешествие.') },
      { t:Tr('Подождать, пока туман рассеется'), need:['char:sleepy', 'char:dreamer', 'char:calm'], ok:Tr('Терпение вознаграждено: туман ушёл, и на мелководье блеснули ракушки.'), no:Tr('Коты так хорошо подождали, что уснули. Туман ушёл без них.') } ] },
    { text:Tr('Цапля стоит на одной ноге и сторожит гнездо с чем-то круглым и блестящим.'), opts:[
      { t:Tr('Отвлечь цаплю'), need:['meow', 'command', 'knock'], ok:Tr('Громкое «МЯУ» — и цапля улетела смотреть, что случилось. Блестящее оказалось пуговицей с якорем.'), no:Tr('Цапля посмотрела на котов так выразительно, что коты извинились и ушли.') },
      { t:Tr('Ловко подпрыгнуть'), need:['jump', 'jump2'], ok:Tr('Прыжок — и коты на кочке рядом с гнездом. Цапля даже похлопала крыльями.'), no:Tr('Прыжок получился в воду. Мокро, смешно, никто не пострадал, кроме гордости.') } ] } ],
  mountains:[
    { text:Tr('Узкий карниз над ущельем. Ветер свистит, внизу шумит речка.'), opts:[
      { t:Tr('Перепрыгнуть расщелину'), need:['jump', 'jump2'], ok:Tr('Ловкий кот перемахнул и протянул лапу остальным. А на той стороне — пещера с кристаллами!'), no:Tr('Коты посмотрели вниз, посмотрели друг на друга и пошли в обход. Обход был красивый.') },
      { t:Tr('Сдвинуть валун'), need:['shove'], ok:Tr('Сильный кот откатил валун — за ним была тропа пастухов и забытый колокольчик.'), no:Tr('Валун не сдвинулся. Коты сели на него и любовались видом.') } ] },
    { text:Tr('Вдали собирается гроза. Над вершиной кружатся искорки.'), opts:[
      { t:Tr('Укрыться и наблюдать'), need:['char:calm', 'char:dreamer', 'see'], ok:Tr('Из укрытия коты увидели, как молния осветила старую надпись на скале — и запомнили её.'), no:Tr('Коты так испугались грома, что забились под рюкзак. Гроза прошла мимо, а рюкзак стал тёплым.') },
      { t:Tr('Идти навстречу искрам'), need:['char:proud', 'char:goof', 'meow'], ok:Tr('Смелая команда подобралась к искрам — они тёплые и щекотные!'), no:Tr('Искры оказались светлячками. Очень вежливыми. Светлячки проводили котов назад.') } ] } ],
  ruins:[
    { text:Tr('Коридор перегорожен решёткой, за ней — комната с мозаикой.'), opts:[
      { t:Tr('Протиснуться между прутьями'), need:['char:sly', 'sneak', 'small'], ok:Tr('Хитрый кот проскользнул и открыл засов изнутри.'), no:Tr('Протиснулась только голова. Голову вытащили, решили не повторять.') },
      { t:Tr('Поискать другой проход'), need:['search', 'see', 'read'], ok:Tr('За гобеленом нашёлся потайной ход прямо в зал мозаики!'), no:Tr('Другой проход вёл в кладовку с паутиной. Паутину коты принесли домой — вдруг пригодится.') } ] },
    { text:Tr('Темно. Где-то капает вода и шуршит… мышь? Или старинная карта?'), opts:[
      { t:Tr('Идти на шорох'), need:['char:sly', 'sneak', 'search'], ok:Tr('Это была карта! Её шуршал сквозняк. Карту аккуратно свернули.'), no:Tr('Это была мышь. Мышь оказалась экскурсоводом и рассказала про катакомбы всё.') },
      { t:Tr('Зажечь свет и петь'), need:['warm', 'meow', 'char:goof'], ok:Tr('Тёплый свет и громкая песня — и эхо показало, где пустоты в стене. Там клад!'), no:Tr('Песню услышал весь Мурград. Говорят, было красиво.') } ] } ],
};
Object.assign(W3, {
  /* ======== Экспедиции ======== */
  onTrip(id){ const w = S && isObj(S.w3) && isObj(S.w3.trips) ? S.w3.trips : null; return !!w && w.active.some(t => t.cats.includes(id)); },
  locOpen(loc){ const L = TRIP_LOCS[loc]; return !!L && (!L.need || this.st().story.ch >= L.need); },
  canGo(c){ return !!c && (c.home === 'house' || c.home === 'town') && Cats.isGrown(c) && !Cats.busy(c); },
  /** Отправить команду 2–3 кота. Возврат через реальное время. Исход (событие) выбирается сразу и хранится — перезаход не меняет историю. */
  start(loc, ids){ const w = this.st(), B = this.B().trips, L = TRIP_LOCS[loc];
    if (!L || !this.locOpen(loc)) return { error:Tr('Это место пока закрыто.') }; if (w.trips.active.length >= B.max) return { error:Tr(`Одновременно — не больше {max} экспедиций.`, { max: B.max }) };
    ids = [...new Set(ids)]; if (ids.length < 2 || ids.length > 3) return { error:Tr('В команде 2 или 3 кота.') };
    const cats = ids.map(id => Cats.get(id)); if (cats.some(c => !this.canGo(c))) return { error:Tr('Кто-то из котов сейчас занят.') };
    const now = Date.now(), ev = (Math.random() * TRIP_EVENTS[loc].length) | 0;
    const t = { id: uid(), loc, cats: ids, start: now, end: now + L.min * 60e3, ev, pick: -1 }; w.trips.active.push(t); Save.schedule(); return { trip: t }; },
  left(t, now = Date.now()){ return Math.max(0, t.end - now); },
  /** Умения и характеры команды (для проверки событий). */
  teamHas(t, need){ const cats = t.cats.map(id => Cats.get(id)).filter(Boolean);
    return need.some(n => n === 'small' ? cats.some(c => playerView(c).pheno.size === 'small') : n.startsWith('char:') ? cats.some(c => c.char === n.slice(5)) : cats.some(c => (playerView(c).actions || []).includes(n))); },
  /** Вернуть экспедицию: выбор opt (0/1) решает, какая проверка; черты команды — успех. Возвращает рассказ и добычу. */
  finish(tripId, opt, rng = Math.random){ const w = this.st(), B = this.B().trips, i = w.trips.active.findIndex(t => t.id === tripId); if (i < 0) return { error:Tr('Экспедиция не найдена.') };
    const t = w.trips.active[i]; if (this.left(t) > 0) return { error:Tr('Коты ещё в пути.') }; const L = TRIP_LOCS[t.loc], E = TRIP_EVENTS[t.loc][t.ev] || TRIP_EVENTS[t.loc][0], O = E.opts[opt ? 1 : 0];
    const ok = this.teamHas(t, O.need), cats = t.cats.map(id => Cats.get(id)).filter(Boolean), myth = cats.map(c => c.myth && MYTHS[c.myth] && MYTHS[c.myth].trip).filter(Boolean);
    let mul = (ok ? 1 : B.failMul) * (cats.length >= 3 ? B.team3 : 1); for (const m of myth) if (m.loot && (!m.loc || m.loc === t.loc)) mul += m.loot;
    const coins = Math.round(L.coins * mul * (.9 + rng() * .2)), out = { ok, text: ok ? O.ok : O.no, coins, art: null, card: null, story: null, sparks: 0, myth: null, loc: t.loc, cats: cats.map(c => c.name) };
    Economy.addCoins(coins); Dynasty.add('trip'); w.trips.done++; w.trips.by[t.loc] = (w.trips.by[t.loc] || 0) + 1;
    // артефакт для музея: при успехе чаще; каждый находится один раз
    const free = Object.keys(L.art).filter(a => !w.trips.art[a]); if (free.length && rng() < (ok ? B.artOk : B.artNo)){ const a = free[(rng() * free.length) | 0]; w.trips.art[a] = Date.now(); out.art = L.art[a]; }
    // открытка — запись в летописи
    const cardP = B.card + myth.reduce((n, m) => n + (m.card || 0), 0); if (rng() < cardP){ out.card = Tr(`Открытка: {name}`, { name: L.name }); Album.add('trip', cats[0] || null, Tr(`{card}. {a} — {b} экспедиция.`, { card: out.card, a: cats.map(c => c.name).join(', '), b: ok ? Tr('удачная') : Tr('весёлая') })); }
    // сюжет: находка главы — на первой подходящей экспедиции наверняка
    const S2 = STORY[w.story.ch]; if (S2 && !w.story.done && this.chapterReady() && (S2.loc === 'any' || S2.loc === t.loc) && (S2.id !== 'key' || cats.length >= 2)){ w.story.items[S2.id] = Date.now(); w.story.ch++; out.story = S2; Dynasty.add('story');
      if (w.story.ch >= STORY.length){ w.story.done = Date.now(); out.finale = true; out.myth = Dynasty.special('aurora', Tr('Над открытой башней вспыхнуло северное сияние — и в Мурград пришёл его хранитель.')); } }
    // горы: грозовые искры — не чистая удача: каждая горная экспедиция даёт искру, ловкая команда — две
    if (t.loc === 'mountains' && !S.dyn.got.storm){ out.sparks = 1 + (this.teamHas(t, ['jump', 'jump2']) ? 1 : 0); w.trips.sparks = Math.min(B.sparks, w.trips.sparks + out.sparks);
      if (w.trips.sparks >= B.sparks) out.myth = Dynasty.special('storm', Tr('Грозовые искры сложились в одну — и с гор спустился Грозовой Дух.')) || out.myth; }
    w.trips.active.splice(i, 1); Save.schedule(); return out; },

});
// правки 1.1: кот в экспедиции занят — общая проверка Cats.busy
Cats.addBusy(c => W3.onTrip(c.id) ? Tr('в экспедиции') : '');
