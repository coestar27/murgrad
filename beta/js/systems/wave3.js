/* Этап 3 (ночь 16.12): волна 3 — выставки, экспедиции, сюжет «Тайна старого Мурграда», старая башня с музеем.
   Всё состояние — в необязательном поле S.w3 (старые сохранения открываются без миграции: поле создаётся при первом обращении).
   Таймеры экспедиций — реальное время. Коты в экспедициях никогда не страдают и не теряются: худший исход — меньше добычи и смешная история. */

/* ---------- Выставки ---------- */
// Темы недели: key — видимый признак, ids — подходящие фенотипы (проверяются по генам при загрузке). Тема меняется в понедельник.
const SHOW_THEMES = [
  { id:'sun', name:'Рыжее солнце', key:'color', ids:['orange', 'cream', 'golden', 'cinnamon', 'red'], text:'Рыжие, кремовые и золотистые коты — все оттенки солнышка.' },
  { id:'fluff', name:'Пушистый парад', key:'fur', ids:['long', 'star', 'rex'], text:'Длинная, кудрявая и самая необычная шерсть.' },
  { id:'night', name:'Ночные тени', key:'color', ids:['black', 'smoke', 'chocolate', 'lilac'], text:'Тёмные и дымчатые коты, таинственные, как ночь.' },
  { id:'stripes', name:'Полосатый вечер', key:'pattern', ids:['tabby', 'ticked', 'marble', 'mackerel', 'swirl', 'spotted'], text:'Полоски, мрамор и пятнышки.' },
  { id:'snow', name:'Снежная королева', key:'color', ids:['white', 'silver', 'smoke'], text:'Белые и серебристые, как иней на окне.' },
  { id:'eyes', name:'Зоркие глаза', key:'eyes', ids:['blue', 'odd', 'third', 'green'], text:'Голубые, разноцветные и очень внимательные глаза.' },
  { id:'small', name:'Маленькие чудеса', key:'size', ids:['small'], text:'Маленькие коты с большим характером.' },
  { id:'ears', name:'Ушки на макушке', key:'ears', ids:['tufted', 'fold', 'pointy'], text:'Кисточки, складочки и острые ушки.' },
];
const SHOW_CATS = { theme:{ name:'Тема недели', text:'Главное — подходит ли кот к теме. Даже самый обычный кот может победить!' },
  charm:{ name:'Обаяние', text:'Характер, умения и ухоженность.' }, look:{ name:'Редкий облик', text:'Необычная внешность. Тема тоже немного помогает.' } };
const SHOW_RIVALS = ['Барсик из Подмурья', 'Мурка тётушки Гусевой', 'Пушок с Флюгерной', 'Тиша от Совы Петровны', 'Кекс пекаря Пышкина', 'Боцман капитана Чайкина',
  'Зефирка Зефировой', 'Граф Усатов-младший', 'Сметанка с рынка', 'Луковка Кабачкова', 'Рыжик Окунькова', 'Ириска из кафе'];

/* ---------- Экспедиции ---------- */
// min — минут в пути (реальное время), coins — база добычи, art — артефакты для музея (у каждого места свои, каждый находится один раз).
const TRIP_LOCS = {
  forest:{ name:'Шепчущий лес', min:30, coins:22, icon:'🌲', text:'Тропинки, грибы и шёпот листвы. Недалеко и спокойно.',
    art:{ acorn:'Золотой жёлудь', owlfeather:'Перо старой совы', mushroom:'Светящийся гриб' } },
  lake:{ name:'Туманное озеро', min:60, coins:36, icon:'🌫️', text:'Утренний туман, кувшинки и старая лодочная станция.',
    art:{ shell:'Поющая ракушка', bottle:'Письмо в бутылке', lily:'Хрустальная кувшинка' } },
  mountains:{ name:'Грозовые горы', min:120, coins:60, icon:'⛰️', text:'Высоко, ветрено, иногда гремит. Говорят, в грозу там видно чудеса.',
    art:{ crystal:'Горный кристалл', bell:'Колокольчик пастуха', fossil:'Окаменелый отпечаток лапы' } },
  ruins:{ name:'Старые катакомбы', min:90, coins:46, icon:'🕯️', need:3, text:'Под городом — ходы первых жителей Мурграда. Темно, но очень интересно.',
    art:{ coin:'Монета основателей', lamp:'Масляная лампа', mosaic:'Осколок кошачьей мозаики' } },
};
/* События в пути: у каждого места свои. Выбор игрока + черты команды решают исход. need — умения (actions) или характеры (char:...). */
const TRIP_EVENTS = {
  forest:[
    { text:'Тропинка раздвоилась: налево — заросли малины, направо — старый пень с дуплом.', opts:[
      { t:'Обследовать дупло', need:['search', 'see', 'read'], ok:'В дупле нашлась шкатулка с бусинами! Кто-то любопытный просто знал, где искать.', no:'В дупле жила белка. Она очень строго посмотрела на котов и бросила в них шишкой. Шишку взяли на память.' },
      { t:'Пробраться через малинник', need:['shove', 'jump', 'jump2'], ok:'Сильные лапы раздвинули кусты — а за ними полянка с земляникой и чьей-то потерянной брошкой.', no:'Коты вернулись в малиновом варенье с ушей до хвоста. Очень довольные.' } ] },
    { text:'На поляне спит огромный ёж. Он храпит, как маленький паровоз.', opts:[
      { t:'Прокрасться мимо', need:['sneak', 'read'], ok:'Тихо-тихо прошли мимо — и нашли за ежом тайник лесника.', no:'Ёж проснулся, чихнул и укатился. Коты час искали, куда — и нашли только его носок.' },
      { t:'Вежливо разбудить', need:['char:calm', 'char:proud', 'meow'], ok:'Ёж оказался добрым и показал короткую дорогу. И подарил яблоко.', no:'Ёж сонно буркнул «ещё пять минут» и проспал до вечера. Коты тоже прилегли рядом.' } ] } ],
  lake:[
    { text:'У берега качается пустая лодочка. В тумане что-то поблёскивает.', opts:[
      { t:'Сплавать посмотреть', need:['swim'], ok:'Водоплавающий кот добрался до блеска: это старинный фонарик на буйке!', no:'Лодочка отплыла на полметра и вернулась. Коты решили, что это и было путешествие.' },
      { t:'Подождать, пока туман рассеется', need:['char:sleepy', 'char:dreamer', 'char:calm'], ok:'Терпение вознаграждено: туман ушёл, и на мелководье блеснули ракушки.', no:'Коты так хорошо подождали, что уснули. Туман ушёл без них.' } ] },
    { text:'Цапля стоит на одной ноге и сторожит гнездо с чем-то круглым и блестящим.', opts:[
      { t:'Отвлечь цаплю', need:['meow', 'command', 'knock'], ok:'Громкое «МЯУ» — и цапля улетела смотреть, что случилось. Блестящее оказалось пуговицей с якорем.', no:'Цапля посмотрела на котов так выразительно, что коты извинились и ушли.' },
      { t:'Ловко подпрыгнуть', need:['jump', 'jump2'], ok:'Прыжок — и коты на кочке рядом с гнездом. Цапля даже похлопала крыльями.', no:'Прыжок получился в воду. Мокро, смешно, никто не пострадал, кроме гордости.' } ] } ],
  mountains:[
    { text:'Узкий карниз над ущельем. Ветер свистит, внизу шумит речка.', opts:[
      { t:'Перепрыгнуть расщелину', need:['jump', 'jump2'], ok:'Ловкий кот перемахнул и протянул лапу остальным. А на той стороне — пещера с кристаллами!', no:'Коты посмотрели вниз, посмотрели друг на друга и пошли в обход. Обход был красивый.' },
      { t:'Сдвинуть валун', need:['shove'], ok:'Сильный кот откатил валун — за ним была тропа пастухов и забытый колокольчик.', no:'Валун не сдвинулся. Коты сели на него и любовались видом.' } ] },
    { text:'Вдали собирается гроза. Над вершиной кружатся искорки.', opts:[
      { t:'Укрыться и наблюдать', need:['char:calm', 'char:dreamer', 'see'], ok:'Из укрытия коты увидели, как молния осветила старую надпись на скале — и запомнили её.', no:'Коты так испугались грома, что забились под рюкзак. Гроза прошла мимо, а рюкзак стал тёплым.' },
      { t:'Идти навстречу искрам', need:['char:proud', 'char:goof', 'meow'], ok:'Смелая команда подобралась к искрам — они тёплые и щекотные!', no:'Искры оказались светлячками. Очень вежливыми. Светлячки проводили котов назад.' } ] } ],
  ruins:[
    { text:'Коридор перегорожен решёткой, за ней — комната с мозаикой.', opts:[
      { t:'Протиснуться между прутьями', need:['char:sly', 'sneak', 'small'], ok:'Хитрый кот проскользнул и открыл засов изнутри.', no:'Протиснулась только голова. Голову вытащили, решили не повторять.' },
      { t:'Поискать другой проход', need:['search', 'see', 'read'], ok:'За гобеленом нашёлся потайной ход прямо в зал мозаики!', no:'Другой проход вёл в кладовку с паутиной. Паутину коты принесли домой — вдруг пригодится.' } ] },
    { text:'Темно. Где-то капает вода и шуршит... мышь? Или старинная карта?', opts:[
      { t:'Идти на шорох', need:['char:sly', 'sneak', 'search'], ok:'Это была карта! Её шуршал сквозняк. Карту аккуратно свернули.', no:'Это была мышь. Мышь оказалась экскурсоводом и рассказала про катакомбы всё.' },
      { t:'Зажечь свет и петь', need:['warm', 'meow', 'char:goof'], ok:'Тёплый свет и громкая песня — и эхо показало, где пустоты в стене. Там клад!', no:'Песню услышал весь Мурград. Говорят, было красиво.' } ] } ],
};
/* Сюжет «Тайна старого Мурграда»: каждая глава — находка в определённом месте (на первой же экспедиции туда она находится наверняка). */
const STORY = [
  { id:'map', item:'Обрывок старой карты', loc:'any', who:'Сова Петровна', title:'Старая табличка',
    intro:'Сова Петровна поправляет очки: «Надпись на башне — "Тайна старого Мурграда". Город строили коты, и они спрятали ключ. Говорят, кусочки карты до сих пор находят в экспедициях. Отправь котов куда-нибудь — вдруг повезёт?»',
    found:'Коты принесли обрывок карты! Сова Петровна узнала почерк: «Это рука первого мэра. Смотри — озеро отмечено лунным знаком».' },
  { id:'moonstone', item:'Лунный камень', loc:'lake', who:'Капитан Чайкин', title:'Лунный знак',
    intro:'Капитан Чайкин: «Лунный знак? На Туманном озере есть камень, что светится в тумане. Мой дед говорил — это фонарь для тех, кто ищет башню».',
    found:'Лунный камень светится мягким светом. Внутри — крошечная гравировка шестерёнки. «Это к Боброву», — говорит капитан.' },
  { id:'gear', item:'Медная шестерёнка', loc:'mountains', who:'Изобретатель Бобров', title:'Механизм в горах',
    intro:'Изобретатель Бобров вертит камень: «Шестерёнка! В Грозовых горах есть старая часовня пастухов. Механизм башни собирали там — по частям».',
    found:'В горах нашлась медная шестерёнка с кошачьими лапками на зубцах. Бобров в восторге: «Подходит! Но без чертежа не собрать... Чертежи — в катакомбах!»' },
  { id:'diary', item:'Дневник основателя', loc:'ruins', who:'Мэр Усатов', title:'Ходы под городом',
    intro:'Мэр Усатов открывает тяжёлую дверь под ратушей: «Катакомбы. Сюда сто лет никто не ходил. Если дневник основателя существует — он там».',
    found:'Дневник основателя! Последняя страница: «Ключ я отдал лесу. Лес вернёт его тому, кто придёт с друзьями». Мэр снимает шляпу.' },
  { id:'key', item:'Ключ-коготь', loc:'forest', who:'Садовник Липкин', title:'Лес вернёт ключ',
    intro:'Садовник Липкин кивает: «В Шепчущем лесу есть дуб, под которым никогда не растёт трава. Сходите туда командой — одному лес ключ не отдаст».',
    found:'Под старым дубом лежал ключ в форме кошачьего когтя. Он тёплый. Пора к башне!' },
];
/* Этап 6: главы открываются по уровню династии — финал примерно на 22–26 ч игры (по симуляции трёх стилей) */
const STORY_LV = [1, 12, 22, 32, 42];
const STORY_FINALE = 'Ключ-коготь повернулся, механизм Бобров вставил шестерёнку, лунный камень засветился в окне — и старая башня открылась. Внутри — залы для находок, фото и наград. Мэр Усатов торжественно объявляет: «Отныне здесь музей Мурграда!» А над городом вспыхивает северное сияние...';

/** Только свои ключи таблицы (никаких __proto__, constructor и т. п. из чужих данных). */
const w3own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const W3 = {
  /** Состояние волны 3 (создаётся при первом обращении — старые сохранения не ломаются). */
  st(){ if (!S) return null; if (!isObj(S.w3)) S.w3 = {}; const w = S.w3;
    if (!isObj(w.shows)) w.shows = { day:'', hist:[], wins:0, n:0, friends:[] };
    if (!isObj(w.trips)) w.trips = { active:[], done:0, by:{}, sparks:0, art:{} };
    if (!isObj(w.story)) w.story = { ch:0, items:{}, done:0 };
    return w; },
  B(){ return BALANCE.w3; },

  /* ======== Выставки ======== */
  theme(t = Date.now()){ const T = SHOW_THEMES.filter(x => this.themeIds(x).length); return T[Weekly.week(t) % T.length]; },
  themeIds(th){ return th.ids.filter(id => Genetics.phenoIds(th.key).includes(id)); },
  /** Вне конкурса: мифические коты и гости. Котята тоже не выставляются. */
  canEnter(c){ return !!c && !c.myth && (c.home === 'house' || c.home === 'town') && Cats.isGrown(c) && !this.onTrip(c.id); },
  fits(c, th = this.theme()){ const v = playerView(c); return this.themeIds(th).includes(v.pheno[th.key]); },
  /** Детерминированный «день» кота на выставке: одинаково при перезаходе (честно и без перебора). */
  luck(c, day, cat){ let h = 2166136261; for (const ch of `${c.id}|${day}|${cat}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return mulberry32(h >>> 0)(); },
  /** Очки кота в категории. Редкость не решает всё: подходящий к теме обычный кот может победить. */
  score(c, cat, day = Casino.today(), th = this.theme()){ const v = playerView(c), B = this.B().shows, tier = v.rarity.tier, fit = this.fits(c, th) ? 1 : 0;
    const acts = Math.min(6, (v.actions || []).length), care = Cats.groomed(c) ? 1 : 0, luck = this.luck(c, day, cat), rar = B.rarity[tier] || 0;
    if (cat === 'theme') return Math.round(fit * B.fit + acts * 2 + care * B.care + rar * .35 + luck * B.luck);
    if (cat === 'charm') return Math.round(18 + acts * 5 + care * B.care * 1.6 + (B.charm[th.id] === c.char ? 12 : 0) + fit * 6 + luck * B.luck * 1.2);
    return Math.round(rar + fit * 12 + acts + care * B.care * .6 + luck * B.luck); },
  /** Соперники дня (одни и те же весь день) + коды друзей этой недели. */
  rivals(cat, day = Casino.today()){ const R = mulberry32(this.hash(day + cat)), B = this.B().shows, out = [], names = SHOW_RIVALS.slice();
    for (let i = 0; i < B.rivals; i++){ const k = (R() * names.length) | 0, n = names.splice(k, 1)[0]; out.push({ name: n, score: Math.round(B.rivalBase + R() * B.rivalSpread + (i === 0 ? B.rivalTop * R() : 0)) }); }
    const w = Weekly.week(); for (const f of this.st().shows.friends) if (f.w === w && isInt(f.sc[cat], 0, 200)) out.push({ name: f.name + ' (друг)', score: f.sc[cat], friend: true });
    return out; },
  hash(s){ let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; },
  entered(cat, day = Casino.today()){ return this.st().shows.hist.find(h => h.d === day && h.cat === cat) || null; },
  /** Выставить кота в категории (раз в день на категорию, по желанию). Награда по месту. */
  enter(catId, cat){ const c = Cats.get(catId), w = this.st(), day = Casino.today(), B = this.B().shows;
    if (!w3own(SHOW_CATS, cat)) return { error:'Нет такой категории.' }; if (!c) return { error:'Кот не найден.' };
    if (c.myth) return { error:`${c.name} — мифический кот: на выставках он вне конкурса (почётный гость).` };
    if (!this.canEnter(c)) return { error:'Этот кот сейчас не может участвовать.' }; if (this.entered(cat, day)) return { error:'В этой категории ты уже участвовал сегодня. Завтра — новая выставка!' };
    const th = this.theme(), my = this.score(c, cat, day, th), table = [...this.rivals(cat, day), { name: c.name, score: my, me: true }].sort((a, b) => b.score - a.score || (a.me ? -1 : 1));
    const place = table.findIndex(x => x.me) + 1, coins = B.prize[place - 1] != null ? B.prize[place - 1] : B.prize[B.prize.length - 1];
    Economy.addCoins(coins); Dynasty.add('show', place === 1 ? 2 : 1);
    w.shows.hist.unshift({ d: day, cat, id: c.id, n: c.name, p: place, s: my, th: th.id }); w.shows.hist.length = Math.min(w.shows.hist.length, B.hist); w.shows.n++;
    let myth = null; if (place === 1){ w.shows.wins++; Album.add('show', c, `${c.name} победил на выставке «${th.name}» (${SHOW_CATS[cat].name})!`);
      if (w.shows.wins >= B.forestWins) myth = Dynasty.special('forest', 'Хранитель Леса пришёл посмотреть на победителей выставок — и остался!'); }
    Save.schedule(); return { place, coins, table, score: my, theme: th, myth }; },
  /** Код выставки для друга: только имя, неделя и очки (никаких генов). */
  showCode(){ const w = this.st(), week = Weekly.week(), sc = {}; for (const h of w.shows.hist) if (h.d && this.weekOfDay(h.d) === week) sc[h.cat] = Math.max(sc[h.cat] || 0, h.s);
    if (!Object.keys(sc).length) return null; const name = sanitizeText(S.playerName || (Cats.list().find(c => c.home === 'house') || {}).name || 'Друг', 24);
    return 'MGS1-' + this.b64(JSON.stringify({ w: week, n: name, sc })); },
  weekOfDay(d){ const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(d); return m ? Weekly.week(new Date(+m[1], +m[2] - 1, +m[3], 12).getTime()) : -1; },
  /** Принять код выставки друга — строгая проверка (недоверенные данные). */
  addFriend(code){ code = String(code || '').trim(); if (code.length > 400 || !/^MGS1-[A-Za-z0-9+/=_-]+$/.test(code)) return { error:'Это не код выставки.' };
    let o; try { o = JSON.parse(this.unb64(code.slice(5))); } catch (e) { return { error:'Код повреждён.' }; }
    if (!isObj(o) || Object.keys(o).some(k => !['w', 'n', 'sc'].includes(k)) || !isInt(o.w, 0, 1e7) || typeof o.n !== 'string' || !isObj(o.sc)) return { error:'Код повреждён.' };
    const sc = {}; for (const [k, v] of Object.entries(o.sc)){ if (!w3own(SHOW_CATS, k) || !isNum(v, 0, 1e6)) return { error:'Код повреждён.' }; sc[k] = Math.max(0, Math.min(200, Math.round(v))); }
    if (o.w !== Weekly.week()) return { error:'Этот код с прошлой недели — выставки уже сменились.' };
    const name = sanitizeText(o.n, 24) || 'Друг', F = this.st().shows.friends.filter(f => f.w === o.w && f.name !== name); F.unshift({ w: o.w, name, sc }); this.st().shows.friends = F.slice(0, 8); Save.schedule();
    return { name, sc }; },
  b64(s){ return btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_'); },
  unb64(s){ const b = atob(s.replace(/-/g, '+').replace(/_/g, '/')); return new TextDecoder().decode(Uint8Array.from(b, ch => ch.charCodeAt(0))); },

  /* ======== Экспедиции ======== */
  onTrip(id){ const w = S && isObj(S.w3) && isObj(S.w3.trips) ? S.w3.trips : null; return !!w && w.active.some(t => t.cats.includes(id)); },
  locOpen(loc){ const L = TRIP_LOCS[loc]; return !!L && (!L.need || this.st().story.ch >= L.need); },
  canGo(c){ return !!c && (c.home === 'house' || c.home === 'town') && Cats.isGrown(c) && !this.onTrip(c.id); },
  /** Отправить команду 2–3 кота. Возврат через реальное время. Исход (событие) выбирается сразу и хранится — перезаход не меняет историю. */
  start(loc, ids){ const w = this.st(), B = this.B().trips, L = TRIP_LOCS[loc];
    if (!L || !this.locOpen(loc)) return { error:'Это место пока закрыто.' }; if (w.trips.active.length >= B.max) return { error:`Одновременно — не больше ${B.max} экспедиций.` };
    ids = [...new Set(ids)]; if (ids.length < 2 || ids.length > 3) return { error:'В команде 2 или 3 кота.' };
    const cats = ids.map(id => Cats.get(id)); if (cats.some(c => !this.canGo(c))) return { error:'Кто-то из котов сейчас занят.' };
    const now = Date.now(), ev = (Math.random() * TRIP_EVENTS[loc].length) | 0;
    const t = { id: uid(), loc, cats: ids, start: now, end: now + L.min * 60e3, ev, pick: -1 }; w.trips.active.push(t); Save.schedule(); return { trip: t }; },
  left(t, now = Date.now()){ return Math.max(0, t.end - now); },
  /** Умения и характеры команды (для проверки событий). */
  teamHas(t, need){ const cats = t.cats.map(id => Cats.get(id)).filter(Boolean);
    return need.some(n => n === 'small' ? cats.some(c => playerView(c).pheno.size === 'small') : n.startsWith('char:') ? cats.some(c => c.char === n.slice(5)) : cats.some(c => (playerView(c).actions || []).includes(n))); },
  /** Вернуть экспедицию: выбор opt (0/1) решает, какая проверка; черты команды — успех. Возвращает рассказ и добычу. */
  finish(tripId, opt, rng = Math.random){ const w = this.st(), B = this.B().trips, i = w.trips.active.findIndex(t => t.id === tripId); if (i < 0) return { error:'Экспедиция не найдена.' };
    const t = w.trips.active[i]; if (this.left(t) > 0) return { error:'Коты ещё в пути.' }; const L = TRIP_LOCS[t.loc], E = TRIP_EVENTS[t.loc][t.ev] || TRIP_EVENTS[t.loc][0], O = E.opts[opt ? 1 : 0];
    const ok = this.teamHas(t, O.need), cats = t.cats.map(id => Cats.get(id)).filter(Boolean), myth = cats.map(c => c.myth && MYTHS[c.myth] && MYTHS[c.myth].trip).filter(Boolean);
    let mul = (ok ? 1 : B.failMul) * (cats.length >= 3 ? B.team3 : 1); for (const m of myth) if (m.loot && (!m.loc || m.loc === t.loc)) mul += m.loot;
    const coins = Math.round(L.coins * mul * (.9 + rng() * .2)), out = { ok, text: ok ? O.ok : O.no, coins, art: null, card: null, story: null, sparks: 0, myth: null, loc: t.loc, cats: cats.map(c => c.name) };
    Economy.addCoins(coins); Dynasty.add('trip'); w.trips.done++; w.trips.by[t.loc] = (w.trips.by[t.loc] || 0) + 1;
    // артефакт для музея: при успехе чаще; каждый находится один раз
    const free = Object.keys(L.art).filter(a => !w.trips.art[a]); if (free.length && rng() < (ok ? B.artOk : B.artNo)){ const a = free[(rng() * free.length) | 0]; w.trips.art[a] = Date.now(); out.art = L.art[a]; }
    // открытка — запись в летописи
    const cardP = B.card + myth.reduce((n, m) => n + (m.card || 0), 0); if (rng() < cardP){ out.card = `Открытка: ${L.name}`; Album.add('trip', cats[0] || null, `${out.card}. ${cats.map(c => c.name).join(', ')} — ${ok ? 'удачная' : 'весёлая'} экспедиция.`); }
    // сюжет: находка главы — на первой подходящей экспедиции наверняка
    const S2 = STORY[w.story.ch]; if (S2 && !w.story.done && this.chapterReady() && (S2.loc === 'any' || S2.loc === t.loc) && (S2.id !== 'key' || cats.length >= 2)){ w.story.items[S2.id] = Date.now(); w.story.ch++; out.story = S2; Dynasty.add('story');
      if (w.story.ch >= STORY.length){ w.story.done = Date.now(); out.finale = true; out.myth = Dynasty.special('aurora', 'Над открытой башней вспыхнуло северное сияние — и в Мурград пришёл его хранитель.'); } }
    // горы: грозовые искры — не чистая удача: каждая горная экспедиция даёт искру, ловкая команда — две
    if (t.loc === 'mountains' && !S.dyn.got.storm){ out.sparks = 1 + (this.teamHas(t, ['jump', 'jump2']) ? 1 : 0); w.trips.sparks = Math.min(B.sparks, w.trips.sparks + out.sparks);
      if (w.trips.sparks >= B.sparks) out.myth = Dynasty.special('storm', 'Грозовые искры сложились в одну — и с гор спустился Грозовой Дух.') || out.myth; }
    w.trips.active.splice(i, 1); Save.schedule(); return out; },

  /* ======== Сюжет и башня ======== */
  towerOpen(){ return !!(S && isObj(S.w3) && isObj(S.w3.story) && S.w3.story.done); },
  chapter(){ const s = this.st().story; return s.done ? null : STORY[s.ch]; },
  /** Этап 6: с какого уровня династии открыта текущая глава и открыта ли она уже. */
  chapterLevel(){ const s = this.st().story; return s.done ? 0 : (STORY_LV[s.ch] || 1); },
  chapterReady(){ return Dynasty.level() >= this.chapterLevel(); },
  /** Подсказка для Котопедии: сколько осталось до мифического кота волны 3. */
  mythHint(id){ const w = this.st(), B = this.B();
    if (id === 'storm') return `Собирай грозовые искры в горных экспедициях: ${w.trips.sparks} из ${B.trips.sparks}. Ловкая команда находит больше.`;
    if (id === 'forest') return `Побед на выставках: ${Math.min(w.shows.wins, B.shows.forestWins)} из ${B.shows.forestWins}.`;
    if (id === 'aurora') return `Разгадай «Тайну старого Мурграда»: глав пройдено ${w.story.ch} из ${STORY.length}.`;
    return MYTHS[id] ? MYTHS[id].how : ''; },
  /** Экспонаты музея: артефакты экспедиций, находки сюжета, мифические коты, награды. */
  museum(){ const w = this.st(), arts = [];
    for (const [loc, L] of Object.entries(TRIP_LOCS)) for (const [a, name] of Object.entries(L.art)) arts.push({ id: a, name, loc: L.name, got: w.trips.art[a] || 0 });
    return { arts, story: STORY.map(s => ({ name: s.item, got: w.story.items[s.id] || 0 })), myths: MYTH_IDS.filter(id => S.dyn.got[id] && Cats.get(S.dyn.got[id])).map(id => Cats.get(S.dyn.got[id])),
      wins: w.shows.wins, shows: w.shows.n, trips: w.trips.done, fish: typeof Fishing !== 'undefined' ? Fishing.collected() : 0 }; },
  /** Проверка поля S.w3 в сохранении (строго: числа в пределах, только известные ключи). */
  valid(w){ if (w == null) return true; if (!isObj(w)) return false;
    const sh = w.shows, tr = w.trips, st = w.story;
    if (sh != null && !(isObj(sh) && typeof sh.day === 'string' && sh.day.length <= 12 && Array.isArray(sh.hist) && sh.hist.length <= 60 && isInt(sh.wins, 0, 1e6) && isInt(sh.n, 0, 1e7) && Array.isArray(sh.friends) && sh.friends.length <= 8
      && sh.hist.every(h => isObj(h) && typeof h.d === 'string' && h.d.length <= 12 && w3own(SHOW_CATS, h.cat) && typeof h.id === 'string' && h.id.length <= 32 && typeof h.n === 'string' && h.n.length <= CONFIG.limits.name && isInt(h.p, 1, 99) && isInt(h.s, 0, 1000) && typeof h.th === 'string' && h.th.length <= 16)
      && sh.friends.every(f => isObj(f) && isInt(f.w, 0, 1e7) && typeof f.name === 'string' && f.name.length <= 24 && isObj(f.sc) && Object.entries(f.sc).every(([k, v]) => w3own(SHOW_CATS, k) && isInt(v, 0, 200))))) return false;
    if (tr != null && !(isObj(tr) && Array.isArray(tr.active) && tr.active.length <= 3 && isInt(tr.done, 0, 1e7) && isObj(tr.by) && isInt(tr.sparks, 0, 99) && isObj(tr.art)
      && Object.entries(tr.by).every(([k, v]) => w3own(TRIP_LOCS, k) && isInt(v, 0, 1e7)) && Object.entries(tr.art).every(([k, v]) => Object.values(TRIP_LOCS).some(L => w3own(L.art, k)) && isNum(v, 0, 1e14))
      && tr.active.every(t => isObj(t) && typeof t.id === 'string' && t.id.length <= 32 && w3own(TRIP_LOCS, t.loc) && Array.isArray(t.cats) && t.cats.length >= 1 && t.cats.length <= 3 && t.cats.every(id => typeof id === 'string' && id.length <= 32)
        && isNum(t.start, 0, 1e14) && isNum(t.end, 0, 1e14) && isInt(t.ev, 0, 9) && isInt(t.pick, -1, 1)))) return false;
    if (st != null && !(isObj(st) && isInt(st.ch, 0, STORY.length) && isObj(st.items) && Object.entries(st.items).every(([k, v]) => STORY.some(s => s.id === k) && isNum(v, 0, 1e14)) && isNum(st.done, 0, 1e14))) return false;
    return Object.keys(w).every(k => ['shows', 'trips', 'story'].includes(k)); },
};
