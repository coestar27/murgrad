/* Декор питомника (этап 6). use: sleep — спят, play — играют, hide — прячутся. foot — куда встаёт кот в клетке, sc — его масштаб.
   Цены — в монетах; чтобы поменять цену или подпись, просто правьте строку. */
const DECOR = {
  box:    { name:'Коробка', price:BALANCE.spend.decor.box, use:'hide', foot:[30,33], sc:.8, desc:'Самая дешёвая и самая любимая вещь в доме.' },
  yarn:   { name:'Корзинка клубков', price:BALANCE.spend.decor.yarn, use:'play', foot:[22,46], sc:.85, desc:'Клубки распутываются сами. С помощью котов.' },
  plant:  { name:'Фикус', price:BALANCE.spend.decor.plant, use:'hide', foot:[40,42], sc:.78, desc:'За ним совсем не видно. Ну, почти.' },
  pillow: { name:'Пуфик', price:BALANCE.spend.decor.pillow, use:'sleep', foot:[30,34], sc:.88, desc:'Спят на нём по очереди. Очередь соблюдается редко.' },
  rug:    { name:'Круглый ковёр', price:BALANCE.spend.decor.rug, use:'sleep', foot:[30,40], sc:.92, desc:'Лучшее место, чтобы растянуться посреди дороги.' },
  scratch:{ name:'Когтеточка', price:BALANCE.spend.decor.scratch, use:'play', foot:[30,8], sc:.78, desc:'Чтобы диван дожил до весны.' },
  basket: { name:'Корзина с пледом', price:BALANCE.spend.decor.basket, use:'sleep', foot:[30,38], sc:.85, desc:'Пахнет бабушкиным пирогом и немножко сеном.' },
  bed:    { name:'Лежанка', price:BALANCE.spend.decor.bed, use:'sleep', foot:[30,40], sc:.88, desc:'Мягкая, круглая, тёплая. Всегда занята.' },
  house:  { name:'Домик', price:BALANCE.spend.decor.house, use:'hide', foot:[30,47], sc:.56, desc:'Своя крыша над ушами.' },
  tower:  { name:'Кошачья башня', price:BALANCE.spend.decor.tower, use:'play', foot:[22,-12], sc:.76, desc:'Отсюда удобно смотреть на всех свысока.' },
  // ---- дополнение 1: ещё 28 предметов. use: sleep — спальное место (+1 место в комнате), play, hide, beauty — просто для уюта ----
  hammock:{ name:'Гамак', price:BALANCE.spend.decor.hammock, use:'sleep', foot:[30,30], sc:.8, room:'bedroom', desc:'Качается сам. Кот делает вид, что это он раскачивает.' },
  cushions:{ name:'Стопка подушек', price:BALANCE.spend.decor.cushions, use:'sleep', foot:[30,26], sc:.84, room:'bedroom', desc:'Принцесса на горошине одобрила бы. Кот — уже одобрил.' },
  suitcase:{ name:'Старый чемодан', price:BALANCE.spend.decor.suitcase, use:'sleep', foot:[30,30], sc:.82, room:'attic', desc:'Внутри пахнет поездами. Кот никуда не едет, но готов.' },
  laundry:{ name:'Корзина с бельём', price:BALANCE.spend.decor.laundry, use:'sleep', foot:[30,34], sc:.84, room:'kitchen', desc:'Свежее, тёплое, только что выстиранное. Было.' },
  stovebed:{ name:'Лежанка у плиты', price:BALANCE.spend.decor.stovebed, use:'sleep', foot:[30,38], sc:.86, room:'kitchen', desc:'Самое тёплое место в доме. Очередь — с утра.' },
  flowerbed:{ name:'Лежанка-ромашка', price:BALANCE.spend.decor.flowerbed, use:'sleep', foot:[30,38], sc:.86, room:'garden', desc:'Кот в середине ромашки. Лепесток «любит» выпадает всегда.' },
  dollbed:{ name:'Кукольная кроватка', price:BALANCE.spend.decor.dollbed, use:'sleep', foot:[30,36], sc:.78, room:'playroom', desc:'Куклы возражали. Их не спросили.' },
  sunspot:{ name:'Коврик-солнышко', price:BALANCE.spend.decor.sunspot, use:'sleep', foot:[30,40], sc:.9, room:'garden', desc:'Солнце теперь всегда в одном и том же месте. Удобно.' },
  mouse:{ name:'Заводная мышка', price:BALANCE.spend.decor.mouse, use:'play', foot:[8,44], sc:.84, room:'playroom', desc:'Жжжж — и мышки нет. Жжжж — и кот под диваном.' },
  ball:{ name:'Мячик с бубенчиком', price:BALANCE.spend.decor.ball, use:'play', foot:[8,44], sc:.86, room:'playroom', desc:'Звенит в 3 часа ночи. По расписанию.' },
  feather:{ name:'Удочка с пёрышком', price:BALANCE.spend.decor.feather, use:'play', foot:[6,44], sc:.86, room:'living', desc:'Пёрышко ловится только тогда, когда никто не смотрит.' },
  tunnel:{ name:'Шуршащий тоннель', price:BALANCE.spend.decor.tunnel, use:'play', foot:[30,44], sc:.8, room:'playroom', desc:'Зашёл один кот — вышло три. Математика тоннелей.' },
  ladder:{ name:'Лесенка-полочки', price:BALANCE.spend.decor.ladder, use:'play', foot:[34,-2], sc:.72, room:'playroom', desc:'Выше, выше, ещё выше — а слезать будешь ты.' },
  butterfly:{ name:'Бабочка на пружинке', price:BALANCE.spend.decor.butterfly, use:'play', foot:[8,44], sc:.86, room:'garden', desc:'Летает, но никуда не улетает. Идеальная добыча.' },
  piano:{ name:'Игрушечное пианино', price:BALANCE.spend.decor.piano, use:'play', foot:[30,46], sc:.8, room:'playroom', desc:'Кот играет «Собачий вальс». Из вредности.' },
  yarnbig:{ name:'Огромный клубок', price:BALANCE.spend.decor.yarnbig, use:'play', foot:[10,44], sc:.86, room:'bedroom', desc:'Из него можно связать свитер. Или три кота.' },
  bag:{ name:'Шуршащий пакет', price:BALANCE.spend.decor.bag, use:'hide', foot:[30,44], sc:.78, room:'kitchen', desc:'Лучшая игрушка в мире стоит три монеты.' },
  drawer:{ name:'Комод', price:BALANCE.spend.decor.drawer, use:'hide', foot:[30,26], sc:.72, room:'bedroom', desc:'Нижний ящик почему-то всегда приоткрыт. Почему бы это?' },
  wardrobe:{ name:'Шкаф', price:BALANCE.spend.decor.wardrobe, use:'hide', foot:[30,46], sc:.6, room:'attic', desc:'Ведёт не в волшебную страну, а к старым свитерам. Тоже хорошо.' },
  potbig:{ name:'Большой горшок', price:BALANCE.spend.decor.potbig, use:'hide', foot:[30,22], sc:.72, room:'garden', desc:'Цветок переехал. Кот въехал.' },
  barrel:{ name:'Бочонок', price:BALANCE.spend.decor.barrel, use:'hide', foot:[30,20], sc:.72, room:'kitchen', desc:'Раньше в нём были огурцы. Кот об этом старается не думать.' },
  chest:{ name:'Сундук', price:BALANCE.spend.decor.chest, use:'hide', foot:[30,30], sc:.72, room:'attic', desc:'Внутри — бабушкины шляпы. И иногда кот в шляпе.' },
  lamp:{ name:'Торшер', price:BALANCE.spend.decor.lamp, use:'beauty', room:'living', desc:'Тёплый свет по вечерам. Коты под ним выглядят как на картине.' },
  bookshelf:{ name:'Книжная полка', price:BALANCE.spend.decor.bookshelf, use:'beauty', room:'living', desc:'Книги про котов. Коты про них не знают.' },
  aquarium:{ name:'Аквариум', price:BALANCE.spend.decor.aquarium, use:'beauty', room:'kitchen', desc:'Рыбки и коты смотрят друг на друга часами. Все довольны.' },
  cactus:{ name:'Кактус в шапочке', price:BALANCE.spend.decor.cactus, use:'beauty', room:'garden', desc:'В шапочке он совсем не колючий. Почти.' },
  globe:{ name:'Глобус', price:BALANCE.spend.decor.globe, use:'beauty', room:'attic', desc:'Кот ищет на нём страну, где много рыбы. Находит каждый раз новую.' },
  gramophone:{ name:'Граммофон', price:BALANCE.spend.decor.gramophone, use:'beauty', room:'bedroom', desc:'Играет колыбельные. Кот засыпает на втором такте.' },
  // ---- дополнение 3: новогодний декор (ny). Продаётся только в праздники, купленное остаётся навсегда. Спальных мест не даёт ----
  nytree:{ name:'Ёлочка', price:BALANCE.spend.decor.nytree, use:'beauty', ny:true, desc:'Маленькая, но настоящая. Нижние игрушки коты уже пересчитали лапой.' },
  nygarland:{ name:'Гирлянда на окно', price:BALANCE.spend.decor.nygarland, use:'beauty', ny:true, desc:'Вешается над окном комнаты. Вечером мигает, коты пытаются её поймать.' },
  stocking:{ name:'Носок для подарков', price:BALANCE.spend.decor.stocking, use:'beauty', ny:true, desc:'Огромный, полосатый. Подозрительно похож на тот, что пропал в прошлом году.' },
  candles:{ name:'Свечи', price:BALANCE.spend.decor.candles, use:'beauty', ny:true, desc:'Тёплый огонёк в праздничный вечер. Электрические, хвосты в безопасности.' },
  gifts:{ name:'Горка подарков', price:BALANCE.spend.decor.gifts, use:'hide', ny:true, foot:[30,30], sc:.74, desc:'Самая интересная коробка — та, где уже сидит кот.' },
  snowman:{ name:'Плюшевый снеговик', price:BALANCE.spend.decor.snowman, use:'play', ny:true, foot:[7,44], sc:.84, desc:'Не тает, даже если его очень крепко обнять.' },
  sled:{ name:'Санки', price:BALANCE.spend.decor.sled, use:'play', ny:true, foot:[30,34], sc:.82, desc:'Ехать никуда не надо: главное — сидеть с важным видом.' },
  // ---- волна 1: ещё 48 предметов. fit — размер для расстановки (place:'wall' — вешается на стену, 'rug' — лежит под всем); set — тематический набор (DECOR_SETS); glow — свет вечером [dx, dy, r, яркость] ----
  // «Розовая мечта»
  heartbed:{ name:'Лежанка-сердечко', price:BALANCE.spend.decor.heartbed, use:'sleep', foot:[30,38], sc:.86, set:'pink', fit:{ w:54, d:18 }, desc:'Спать в сердечке — значит спать с любовью. Так считает кот.' },
  pinkpouf:{ name:'Розовый пуф', price:BALANCE.spend.decor.pinkpouf, use:'sleep', foot:[30,28], sc:.84, set:'pink', fit:{ w:42, d:16 }, desc:'Мягкий, как зефир. Кот проверял — не съедобный.' },
  cloudrug:{ name:'Ковёр-облачко', price:BALANCE.spend.decor.cloudrug, use:'sleep', foot:[30,40], sc:.9, set:'pink', fit:{ w:58, d:22, place:'rug' }, desc:'Лежишь на облаке и смотришь розовые сны.' },
  vanity:{ name:'Зеркальце с лампочками', price:BALANCE.spend.decor.vanity, use:'beauty', set:'pink', fit:{ w:40, h:44, place:'wall' }, glow:[0, -22, 34, .5], desc:'Кот смотрит в зеркало и видит самого красивого кота. Не ошибается.' },
  starlamp:{ name:'Ночник-звёздочка', price:BALANCE.spend.decor.starlamp, use:'beauty', set:'pink', fit:{ w:24, d:12 }, glow:[0, -22, 36, .7], desc:'Светит ровно настолько, чтобы котята не боялись темноты.' },
  // «Старый чердак»
  cuckoo:{ name:'Часы с кукушкой', price:BALANCE.spend.decor.cuckoo, use:'beauty', set:'attic', fit:{ w:36, h:48, place:'wall' }, desc:'Кукушка выглядывает раз в час. Кот ждёт её уже сорок лет. Ну, ему так кажется.' },
  rocker:{ name:'Кресло-качалка', price:BALANCE.spend.decor.rocker, use:'sleep', foot:[30,26], sc:.8, set:'attic', fit:{ w:52, d:18 }, desc:'Качается от одного мурчания. Проверено.' },
  oillamp:{ name:'Керосиновая лампа', price:BALANCE.spend.decor.oillamp, use:'beauty', set:'attic', fit:{ w:22, d:10 }, glow:[0, -22, 38, .8], desc:'Не коптит и не греет: внутри светлячок по контракту.' },
  // «Игровая комната»
  blocks:{ name:'Кубики', price:BALANCE.spend.decor.blocks, use:'play', foot:[8,44], sc:.84, set:'play', fit:{ w:32, d:12 }, desc:'Башню строишь ты, роняет кот. Командная работа.' },
  slide:{ name:'Горка', price:BALANCE.spend.decor.slide, use:'play', foot:[20,10], sc:.74, set:'play', fit:{ w:56, d:18 }, desc:'Вверх — по лесенке, вниз — на пузе. Повторить сто раз.' },
  ballpit:{ name:'Сухой бассейн', price:BALANCE.spend.decor.ballpit, use:'hide', foot:[30,34], sc:.8, set:'play', fit:{ w:54, d:18 }, desc:'Среди шариков видно только уши. И то не всегда.' },
  stepshelf:{ name:'Полочки-ступеньки', price:BALANCE.spend.decor.stepshelf, use:'play', foot:[30,26], sc:.7, set:'play', fit:{ w:56, h:40, place:'wall' }, desc:'Лестница под потолок. Кот поднимается, ты переживаешь.' },
  // «Зелёный уголок»
  monstera:{ name:'Монстера', price:BALANCE.spend.decor.monstera, use:'hide', foot:[38,44], sc:.78, set:'green', fit:{ w:46, d:16 }, desc:'Листья с дырочками: кот подглядывает через них.' },
  hangpot:{ name:'Кашпо на стену', price:BALANCE.spend.decor.hangpot, use:'beauty', set:'green', fit:{ w:32, h:44, place:'wall' }, desc:'Висит высоко — значит, цветок проживёт долго.' },
  grassbed:{ name:'Лежанка-травка', price:BALANCE.spend.decor.grassbed, use:'sleep', foot:[30,38], sc:.86, set:'green', fit:{ w:54, d:18 }, desc:'Как полянка летом, только без муравьёв.' },
  catgrass:{ name:'Кошачья травка', price:BALANCE.spend.decor.catgrass, use:'play', foot:[8,44], sc:.84, set:'green', fit:{ w:24, d:12 }, desc:'Самый вкусный салат в доме. Для котов.' },
  // «Морская комната»
  porthole:{ name:'Иллюминатор', price:BALANCE.spend.decor.porthole, use:'beauty', set:'sea', fit:{ w:42, h:42, place:'wall' }, desc:'За ним всегда море. Даже если за стеной кухня.' },
  lifering:{ name:'Спасательный круг', price:BALANCE.spend.decor.lifering, use:'beauty', set:'sea', fit:{ w:36, h:36, place:'wall' }, desc:'На случай, если кот упадёт в миску с водой.' },
  boatbed:{ name:'Лежанка-лодочка', price:BALANCE.spend.decor.boatbed, use:'sleep', foot:[30,36], sc:.84, set:'sea', fit:{ w:56, d:18 }, desc:'Капитан спит. Корабль стоит. Все довольны.' },
  shellrug:{ name:'Ковёр-ракушка', price:BALANCE.spend.decor.shellrug, use:'sleep', foot:[30,40], sc:.9, set:'sea', fit:{ w:56, d:20, place:'rug' }, desc:'Приложи ухо — услышишь, как кто-то мурчит.' },
  lighthouse:{ name:'Маяк-ночник', price:BALANCE.spend.decor.lighthouse, use:'beauty', set:'sea', fit:{ w:24, d:12 }, glow:[0, -40, 34, .8], desc:'Показывает котам дорогу к миске в темноте.' },
  // «Лесная комната»
  stump:{ name:'Пенёк', price:BALANCE.spend.decor.stump, use:'play', foot:[30,22], sc:.78, set:'forest', fit:{ w:38, d:14 }, desc:'Сядешь на пенёк — съешь пирожок. Кот так и делает.' },
  hollow:{ name:'Домик-дупло', price:BALANCE.spend.decor.hollow, use:'hide', foot:[30,46], sc:.56, set:'forest', fit:{ w:46, d:16 }, desc:'Здесь жила белка. Теперь живёт кот, а белка приходит в гости.' },
  mushlamp:{ name:'Ночник-грибок', price:BALANCE.spend.decor.mushlamp, use:'beauty', set:'forest', fit:{ w:24, d:12 }, glow:[0, -20, 34, .7], desc:'Растёт в темноте и светится. Съедобный только для глаз.' },
  birdhouse:{ name:'Скворечник', price:BALANCE.spend.decor.birdhouse, use:'beauty', set:'forest', fit:{ w:30, h:42, place:'wall' }, desc:'Птичка в нём не живёт, но кот всё равно проверяет каждое утро.' },
  leafrug:{ name:'Ковёр-листок', price:BALANCE.spend.decor.leafrug, use:'sleep', foot:[30,40], sc:.9, set:'forest', fit:{ w:56, d:20, place:'rug' }, desc:'Опал с огромного дерева. Очень удачно.' },
  pinecone:{ name:'Шишка-игрушка', price:BALANCE.spend.decor.pinecone, use:'play', foot:[10,44], sc:.84, set:'forest', fit:{ w:18, d:10 }, desc:'Катится криво, поэтому её особенно интересно ловить.' },
  // обычные (без набора)
  painting:{ name:'Картина с рыбкой', price:BALANCE.spend.decor.painting, use:'beauty', fit:{ w:42, h:36, place:'wall' }, desc:'Натюрморт «Рыбка, которая не убежала». Любимая картина котов.' },
  wallshelf:{ name:'Настенная полка', price:BALANCE.spend.decor.wallshelf, use:'play', foot:[30,36], sc:.7, fit:{ w:50, h:26, place:'wall' }, desc:'Полка для книг. Книги переехали — их место занято.' },
  catclock:{ name:'Часы-кот', price:BALANCE.spend.decor.catclock, use:'beauty', fit:{ w:28, h:46, place:'wall' }, desc:'Глазки бегают туда-сюда, хвостик качается. Настоящие коты недоверчивы.' },
  flags:{ name:'Флажки', price:BALANCE.spend.decor.flags, use:'beauty', fit:{ w:56, h:22, place:'wall' }, desc:'Праздник каждый день. Повод найдётся.' },
  photos:{ name:'Фото в рамках', price:BALANCE.spend.decor.photos, use:'beauty', fit:{ w:48, h:32, place:'wall' }, desc:'Семейный альбом на стене: прабабушка, дедушка и кот в шапке.' },
  bridge:{ name:'Настенный мостик', price:BALANCE.spend.decor.bridge, use:'play', foot:[30,36], sc:.7, fit:{ w:58, h:22, place:'wall' }, desc:'Канатный мостик под потолком. Кот ходит по нему, как по канату, только смелее.' },
  sofa:{ name:'Диванчик', price:BALANCE.spend.decor.sofa, use:'sleep', foot:[30,26], sc:.8, fit:{ w:58, d:20 }, desc:'Твой диван. Был.' },
  armchair:{ name:'Кресло', price:BALANCE.spend.decor.armchair, use:'sleep', foot:[30,26], sc:.8, fit:{ w:48, d:18 }, desc:'Самое тёплое место — то, с которого ты только что встал.' },
  stool:{ name:'Табуретка', price:BALANCE.spend.decor.stool, use:'play', foot:[30,20], sc:.76, fit:{ w:30, d:12 }, desc:'С неё видно всё, что лежит на столе. Удобно.' },
  fountain:{ name:'Фонтанчик-поилка', price:BALANCE.spend.decor.fountain, use:'beauty', fit:{ w:32, d:12 }, desc:'Вода журчит и бежит. Коты считают, что так вкуснее.' },
  bowls:{ name:'Миски', price:BALANCE.spend.decor.bowls, use:'beauty', fit:{ w:38, d:12 }, desc:'Одна для еды, другая для воды. Обе для внимания.' },
  kicker:{ name:'Рыбка-кикер', price:BALANCE.spend.decor.kicker, use:'play', foot:[8,44], sc:.84, fit:{ w:30, d:10 }, desc:'Рыбку можно обнять и пинать задними лапами. Ей не больно.' },
  scratchboard:{ name:'Когтеточка-горка', price:BALANCE.spend.decor.scratchboard, use:'play', foot:[30,30], sc:.8, fit:{ w:52, d:16 }, desc:'Наклонная, шершавая, неотразимая.' },
  tent:{ name:'Вигвам', price:BALANCE.spend.decor.tent, use:'hide', foot:[30,46], sc:.6, fit:{ w:50, d:18 }, desc:'Тайное убежище вождя Мягкая Лапа.' },
  bigbox:{ name:'Большая коробка', price:BALANCE.spend.decor.bigbox, use:'hide', foot:[30,32], sc:.82, fit:{ w:54, d:18 }, desc:'В ней приехал холодильник. Холодильник — на кухне, коробка — главнее.' },
  blanket:{ name:'Плед', price:BALANCE.spend.decor.blanket, use:'sleep', foot:[30,40], sc:.9, fit:{ w:54, d:20, place:'rug' }, desc:'Клетчатый, тёплый, немного в шерсти.' },
  radio:{ name:'Радиоприёмник', price:BALANCE.spend.decor.radio, use:'beauty', fit:{ w:36, d:12 }, desc:'Ловит только одну станцию: «Мурчание FM».' },
  books:{ name:'Стопка книг', price:BALANCE.spend.decor.books, use:'play', foot:[30,28], sc:.78, fit:{ w:32, d:12 }, desc:'Кот прочитал их все. Сидя сверху.' },
  drum:{ name:'Барабан', price:BALANCE.spend.decor.drum, use:'play', foot:[8,44], sc:.84, fit:{ w:30, d:12 }, desc:'Бум! Бум! Соседи в восторге. Наверное.' },
  beanbag:{ name:'Мешок-кресло', price:BALANCE.spend.decor.beanbag, use:'sleep', foot:[30,32], sc:.86, fit:{ w:50, d:18 }, desc:'Принимает форму кота. Любого.' },
  hearth:{ name:'Камин', price:BALANCE.spend.decor.hearth, use:'beauty', fit:{ w:58, d:18 }, glow:[0, -14, 46, .9], desc:'Огонь нарисованный, а тепло — настоящее. Ну, почти.' },
};
/* Волна 1: тематические наборы. Полный набор в одной комнате — небольшой бонус уюта (+1% монет за заказы, см. BALANCE.decorSets) и лёгкий эффект комнаты. */
const DECOR_SETS = {
  pink:  { name:'Розовая мечта', items:['heartbed', 'pinkpouf', 'cloudrug', 'vanity', 'starlamp', 'dollbed'], fx:'hearts', color:'#E86A86', desc:'В комнате парят сердечки.' },
  attic: { name:'Старый чердак', items:['cuckoo', 'rocker', 'oillamp', 'suitcase', 'chest', 'globe'], fx:'dust', color:'#C98A4B', desc:'В луче света танцуют пылинки.' },
  play:  { name:'Игровая комната', items:['blocks', 'slide', 'ballpit', 'stepshelf', 'tunnel', 'piano'], fx:'bubbles', color:'#5B4BC4', desc:'По комнате летают мыльные пузыри.' },
  green: { name:'Зелёный уголок', items:['monstera', 'hangpot', 'grassbed', 'catgrass', 'plant', 'cactus'], fx:'leaves', color:'#3FA885', desc:'Тихо падают листики.' },
  sea:   { name:'Морская комната', items:['porthole', 'lifering', 'boatbed', 'shellrug', 'lighthouse', 'aquarium'], fx:'waves', color:'#3A8FC4', desc:'Внизу плещутся волны, вверх бегут пузырьки.' },
  forest:{ name:'Лесная комната', items:['stump', 'hollow', 'mushlamp', 'birdhouse', 'leafrug', 'pinecone'], fx:'fireflies', color:'#2E8A6C', desc:'Мерцают светлячки.' },
};
/* Комнаты питомника (дополнение 1; дополнение 2: +2 места в каждой комнате, минимум 5). beds — базовые спальные места комнаты (плюс декор с use:'sleep').
   price — цена в монетах, orders — сколько выполненных заказов нужно, чтобы комнату можно было открыть. */
const ROOMS = {
  living:  { name:'Гостиная',   beds:7, price:BALANCE.spend.rooms.living,   orders:0,  wall:'#F6E7D8', stripe:'#EFD9C6', floor:'#E8C9A0', line:'#D9B68A', desc:'Здесь всё начиналось.' },
  bedroom: { name:'Спальня',    beds:6, price:BALANCE.spend.rooms.bedroom,  orders:3,  wall:'#E7DDF6', stripe:'#DCCFEF', floor:'#D9C2E8', line:'#C6AEDB', desc:'Тихо, мягко, пахнет сном. Котята растут здесь особенно довольными.' },
  kitchen: { name:'Кухня',      beds:5, price:BALANCE.spend.rooms.kitchen,  orders:5,  wall:'#FFF3DC', stripe:'#F7E3BC', floor:'#E9D3B2', line:'#D4BA94', desc:'Ближе к холодильнику — ближе к счастью.' },
  attic:   { name:'Чердак',     beds:6, price:BALANCE.spend.rooms.attic, orders:8,  wall:'#E9CFA9', stripe:'#DDBD92', floor:'#CFA77A', line:'#B98F62', desc:'Старые сундуки, круглое окошко и тайны. Пенсионеры любят тут дремать.' },
  playroom:{ name:'Игровая',    beds:5, price:BALANCE.spend.rooms.playroom, orders:10, wall:'#DDF3E8', stripe:'#CBEBDB', floor:'#F3E6CC', line:'#E3D0AA', desc:'Мячики, тоннели и никакой тишины.' },
  garden:  { name:'Зимний сад', beds:6, price:BALANCE.spend.rooms.garden, orders:14, wall:'#E6F6EE', stripe:'#CDEBD9', floor:'#D7E9C4', line:'#BFD7A8', desc:'Стеклянная крыша, цветы и солнце круглый год.' },
  // пункт 11: новые комнаты. У старых игроков закрыты — открываются как остальные (монеты + число выполненных заказов)
  study:   { name:'Кабинет',    beds:5, price:BALANCE.spend.rooms.study, orders:17, wall:'#DCE8DF', stripe:'#C9DCCF', floor:'#B9875A', line:'#9E6F45', desc:'Книги до потолка, зелёная лампа и тишина. Здесь удобно думать о генах.' },
  spa:     { name:'Купальня',   beds:5, price:BALANCE.spend.rooms.spa, orders:20, wall:'#DDF1F4', stripe:'#C6E6EB', floor:'#EAF4F6', line:'#C9DDE2', desc:'Тёплая вода, мягкие полотенца и пар. Коты делают вид, что пришли не мыться.' },
  workshop:{ name:'Мастерская', beds:5, price:BALANCE.spend.rooms.workshop, orders:24, wall:'#F0DCC8', stripe:'#E4C9AE', floor:'#C9A27A', line:'#AE8760', desc:'Верстак, стружка и клубки. Здесь мастерят лежанки и чинят игрушки.' },
  observatory:{ name:'Обсерватория', beds:5, price:BALANCE.spend.rooms.observatory, orders:28, wall:'#2F3A6B', stripe:'#3A4780', floor:'#6B4A7A', line:'#573C66', desc:'Купол на крыше и большой телескоп. Ночью отсюда видно все звёзды Мурграда.' },
};
const ROOM_IDS = Object.keys(ROOMS);
/* Уход за котами (по желанию, без наказаний): блеск «Ухоженный» на hours часов, бонус к монетам за заказ. */
const GROOM = { hours:6, bonus:.2, need:2, tools:{
  wash:{ name:'Помыть', icon:'🧽', how:'Води губкой по коту', dist:900 }, comb:{ name:'Расчесать', icon:'🪮', how:'Води расчёской по шерсти', dist:900 },
  claws:{ name:'Подстричь когти', icon:'✂️', how:'Нажми на каждую лапку', taps:4 }, style:{ name:'Бантик', icon:'🎀', how:'Выбери украшение' } },
  acc:{ bow_pink:{ name:'Розовый бантик', c:'#E86A86' }, bow_violet:{ name:'Фиолетовый бантик', c:'#5B4BC4' }, collar_mint:{ name:'Мятный ошейник', c:'#3FA885' },
        collar_gold:{ name:'Ошейник с колокольчиком', c:'#F5C04A' },
        // правки 6: украшения салона — покупаются один раз (price), надеть можно на любого кота. Только шея и место у основания уха:
        // уши, глаза, хвост и узор (и «М» на лбу) не закрываются, кот не перекрашивается. kind — как рисовать (draw-cat.js)
        scarf_red:{ name:'Вязаный шарфик', c:'#E2453C', c2:'#FFFFFF', kind:'scarf' }, scarf_stripe:{ name:'Шарфик в полоску', c:'#8FC9E8', c2:'#F5C04A', kind:'scarf' },
        band_mint:{ name:'Мятная бандана', c:'#3FA885', c2:'#FFFFFF', kind:'bandana' }, band_dots:{ name:'Бандана в горошек', c:'#E86A86', c2:'#FFFFFF', kind:'bandana' },
        tie_red:{ name:'Бабочка', c:'#E2453C', kind:'tie' }, tie_velvet:{ name:'Бархатная бабочка', c:'#5B4BC4', kind:'tie' },
        bell_ribbon:{ name:'Колокольчик на ленте', c:'#E86A86', kind:'bell' }, medal_heart:{ name:'Медальон-сердечко', c:'#E86A86', kind:'medal' },
        medal_star:{ name:'Медальон-звёздочка', c:'#F5C04A', kind:'medal' }, wreath:{ name:'Венок между ушами', c:'#F5C04A', c2:'#E86A86', kind:'wreath' },
        clip_star:{ name:'Заколка-звёздочка', c:'#F5C04A', kind:'clip' }, clip_berry:{ name:'Заколка-ягодка', c:'#E2453C', kind:'clip' },
        pearls:{ name:'Жемчужное ожерелье', c:'#FFFDF6', kind:'pearls' }, daisy:{ name:'Ошейник с ромашкой', c:'#8C7FE0', kind:'daisy' },
        none:{ name:'Без украшений', c:'' } } };
for (const [k, p] of Object.entries(BALANCE.spend.long.acc)) if (GROOM.acc[k]) GROOM.acc[k].price = p; // правки 6: цены украшений — в balance.js
/* Причуды, которые видны в поведении (индексы в QUIRKS). */
const QUIRK_FX = { water:0, fish:1, socks:2, boxes:3, dog:4, laces:5, thinks:6, chin:7 };
/* Котики на пенсии иногда дают советы. */
const RETIRED_TIPS = ['Если у котёнка проявился рецессив — оба родителя точно носители. Запиши это в блокнот.',
  'Не знаешь, что прячет кот? Скрести его с тем, у кого признак проявлен, — котята расскажут.',
  'Бродяги приходят раз в шестнадцать часов. У них бывают гены, которых нет ни у кого в доме.',
  'Лежанка — это не мебель. Это ещё одно место для котёнка.',
  'Котята растут, а ты пока сходи в город: там всегда кто-нибудь что-нибудь потерял.',
  'Друзья чаще приносят двойню. Помирить соперников можно угощением.',
  'Ветеринар не обязателен. Но иногда очень ускоряет дело.',
  'Легендарные породы выводятся без всяких мутаций. Нужно только терпение и хороший блокнот.',
  'В моё время котята вырастали за два часа. А сейчас — за четверть часа! Молодёжь…',
  'Ухоженный кот приносит с заказа чуть больше монет. И выглядит, конечно, шикарно.',
  'Я своё отработал. Теперь моя работа — сидеть у окна и всё видеть.',
  'Если в заказе нужен редкий признак — загляни к бродягам. Один из них всегда что-то несёт.',
  // дополнение 1
  'Сложный уровень — это не наказание. Это повод взять двух котов вместо одного.',
  'Ключ на уровне один на всех. Кто взял — неважно, открыть может любой.',
  'Сторож ходит по кругу. Я тоже ходил по кругу, когда был молодой. За хвостом.',
  'Казино — для веселья. Главные коты рождаются дома.',
  'Открой новую комнату — и котятам будет где спать. А мне будет где дремать.',
  'Рынок любит сильных: они носят по два товара.',
  'Голуби в парке — не враги. Просто очень громкие соседи.',
  'Я видел три поколения котят. Все были лучшими.'];
/* Рабочие места котов в зданиях Мурграда: сколько котов-работников помещается в здании. */
const BUILDING_SLOTS = { library:3, port:4, bakery:3, vet:2, market:4, post:2, park:2, cafe:3, salon:2, fish:2, casino:2, townhall:2 };
/* Какие здания закрыты в начале и как их открыть (дополнение 1): монеты и/или выполненные заказы.
   Без монет здание открывается само, когда выполнено нужное число заказов. Остальные открыты сразу. */
const BUILDING_LOCKS = { market:{ orders:3 }, post:{ coins:BALANCE.spend.buildings.post, orders:2 }, park:{ coins:BALANCE.spend.buildings.park, orders:3 }, salon:{ coins:BALANCE.spend.buildings.salon, orders:4 },
  cafe:{ coins:BALANCE.spend.buildings.cafe, orders:5 }, fish:{ coins:BALANCE.spend.buildings.fish, orders:6 }, casino:{ coins:BALANCE.spend.buildings.casino, orders:7 }, townhall:{ coins:BALANCE.spend.buildings.townhall, orders:12 } };
/* Отношения: совместимость характеров (ключ — два id характера по алфавиту). Родственники всегда дружат.
   Друзья (≥ CONFIG.rel.friend) чаще приносят большой помёт; соперники (≤ CONFIG.rel.rival) не хотят работать в паре. */
const CHAR_AFFINITY = { 'goof|proud':-2, 'busy|sleepy':-2, 'proud|sly':-1, 'busy|klutz':-1, 'dreamer|proud':-1,
  'dreamer|goof':2, 'calm|sleepy':1, 'goof|sly':1, 'busy|calm':1, 'klutz|sleepy':1 };
/* Открытки от котов, живущих в Мурграде ({name} — имя кота). */
const POSTCARDS = ['{name} пишет: «Нашёл в порту коробку. Теперь это мой дом. Приезжай в гости».',
  '{name} пишет: «В пекарне дают обрезки. Я тут надолго».', '{name} пишет: «Сова Ухоух читала мне вслух. Я притворялся, что не сплю».',
  '{name} пишет: «Видел чайку. Чайка видела меня. Ничья».', '{name} пишет: «Шёл дождь. Я переждал его на чужом подоконнике. Очень уютно».',
  '{name} пишет: «Тут все говорят, что я похож на тебя. Это комплимент?»', '{name} пишет: «Спал на солнышке у фонтана. Рекомендую».',
  '{name} пишет: «Барсук Топотун опять перепутал адрес. Зато я получил чужую рыбку».',
  // дополнение 1
  '{name} пишет: «На рынке взвесили. Оказалось — ровно один кот. Не больше и не меньше».',
  '{name} пишет: «Ослик Латте налил мне сливок с пенкой. Пенку я ношу на усах как медаль».',
  '{name} пишет: «В салоне груминга мне повязали бантик. Делаю вид, что недоволен. Очень доволен».',
  '{name} пишет: «Голуби в парке опять обсуждали меня. Я сделал вид, что не слышу. Всё слышал».',
  '{name} пишет: «Морж Усатик спал в кресле. Я спал на мэре. Город в надёжных лапах».',
  '{name} пишет: «В рыбной лавке рыба подмигнула. Я подмигнул в ответ. Теперь мы друзья».',
  '{name} пишет: «Фонтан в парке брызнул. Я отошёл с достоинством. Хвост мокрый, гордость — нет».',
  '{name} пишет: «Ночью маяк светит прямо на мой ящик. Как будто знает, где я живу».',
  '{name} пишет: «На почте меня чуть не отправили посылкой. Я был не против: там тепло».',
  '{name} пишет: «В казино лампочки мигают. Я смотрел на них час. Лучшее кино в моей жизни».',
  '{name} пишет: «Лягушонок Лопушок просил не копать клумбу. Я не копал. Я только проверил».',
  '{name} пишет: «В библиотеке нашёл книгу про котов. Там всё про меня, но неправильно».',
  '{name} пишет: «Альбатрос-капитан взял меня в рейс до соседнего причала. Моряк!»',
  '{name} пишет: «Мишка Крендель назвал меня в честь булочки. Или булочку в честь меня. Не уточнил».',
  '{name} пишет: «Сегодня шёл дождь. Я сидел под навесом и думал о тебе. И о рыбе. В основном о тебе».'];
/* Совы-подсказчицы (дополнение 1): советы на главном экране, когда рядом нет пенсионеров. */
const OWL_TIPS = ['Сова Ухоух: «Кот без черт для здания всё равно пройдёт уровень. Просто дольше. Звёзды не главное».',
  'Сова Ухоух: «Котята похожи на родителей не во всём. Записывай догадки в блокнот — пригодится».',
  'Сова Ухоух: «Сложные уровни открываются, когда пройдены обычные в этом здании».',
  'Сова Ухоух: «Ключ один на всех котов: один берёт, другой открывает дверь».',
  'Сова Ухоух: «Сторож-обходчик шагает после каждого твоего хода. Следи, где он».',
  'Сова Ухоух: «На рынке сильный кот носит два товара сразу».',
  'Сова Ухоух: «Новые комнаты — это новые спальные места. Котятам нужно где-то спать».',
  'Сова Ухоух: «В казино играют на игровые монеты. Коты оттуда честные, как бродяги».',
  'Сова Ухоух: «Ухоженный кот приносит больше монет. Но и неухоженный — прекрасен».',
  'Сова Ухоух: «Устал кот работать? Отправь его на пенсию — место освободится».'];
/* Факты Котопедии (дополнение 1): смешные подписи, показываются по одному. */
const CODEX_FACTS = ['Коты спят до 16 часов в сутки. Остальное время они думают, где бы поспать.',
  'Кот, который смотрит в стену, видит там что-то важное. Не мешайте.',
  'Мурчание лечит плохое настроение. Научно не доказано, но все проверяли.',
  'Если кот сел на твою книгу — значит, книга интересная.',
  'Коробка размером меньше кота — всё равно коробка для кота.',
  'Кот, уронивший чашку, проверял гравитацию. Гравитация работает.',
  'Рыжие коты — самые разговорчивые. Так говорят рыжие коты.',
  'Хвост трубой — хорошее настроение. Хвост вопросом — тоже, но с вопросами.',
  'Котята рождаются с голубыми глазами. Потом передумывают.',
  'Кот моргнул тебе медленно — это «я тебя люблю» по-кошачьи.',
  'Вислоухие коты слышат так же хорошо. Просто делают вид, что нет.',
  'У каждого кота есть любимое место. Обычно это твоё место.'];
const TIME_NAMES = { morning:'Утро', day:'День', sunset:'Закат', night:'Ночь' };
const PHASE_IDS = Object.keys(TIME_NAMES);
const isPhase = p => typeof p === 'string' && Object.prototype.hasOwnProperty.call(TIME_NAMES, p);
/* Теги коллекции: игрок ставит их в карточке кота. */
const CAT_TAGS = { fav:'♥ Любимчик', breed:'Для разведения', work:'Для заказов' };

