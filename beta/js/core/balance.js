/* ===================== ТАБЛИЦА БАЛАНСА (волна 0) =====================
   Все числа экономики — здесь и только здесь: доходы и расходы монет, опыт династии, цены декора, комнат и зданий,
   награды мини-игр, казино, шансы редких котов. Остальной код берёт числа отсюда (через CONFIG и данные игры).
   Чтобы поменять цену или награду — правь строку здесь. Проверки: Debug.runTests() и Debug.balanceSim().
   Ориентир уюта: ни одно занятие не должно быть настолько выгоднее других, чтобы остальные теряли смысл. */
const BALANCE = {
  // ---- монеты: откуда приходят ----
  income: {
    start: 50,                                                     // монет у новой игры
    orders: { stars:{ 1:15, 2:25, 3:40 }, improve:5, breedOrder:10 }, // головоломки по звёздам; +за новую звезду при перепрохождении; заказ на разведение
    more: { weird:30, genBreed:12, genFeature:4, genPuzzle:20, discovery:10 }, // странный заказ недели, генератор заказов, открытие в Котопедии
    holidayOrder: 25,                                              // новогодний заказ «котик в варежках»
    holidayGift: { coinChance:.55, min:8, max:14 },                // подарок под ёлкой: монеты (иначе — угощение)
    town: { coinsPerHour:2, maxHours:12 },                         // кот-работник в городе; копится не дольше maxHours
    retiredMood: { each:.05, max:.15 },                            // пенсионеры дома: +5% к монетам за заказы каждый, не больше +15%
    fish: { sprat:2, perch:3, carp:3, herring:3, catfish:7, trout:8, puffer:8, gold:16, moonfish:18, kingfish:40 }, // продажа рыбы
    match: [15, 18, 22, 25, 28, 32, 38, 45],                       // «три в ряд»: монеты за уровни 1–8
    // волна 2: новые районы. district — разовые заказы жителей районов (как обычный заказ на разведение, чуть выше за два признака);
    // life — сценки в городе: 1–3 монеты (иногда угощение), не больше perDay наград в сутки — это улыбка, а не заработок
    district: { order:14, order2:18 },
    life: { coins:[1, 3], perDay:5, treatChance:.15 },
  },
  // ---- монеты: на что тратятся ----
  spend: {
    // волна 2: ярмарка — сменный товар (меняется раз в сутки по реальному времени): угощение и два предмета декора со скидкой
    fair: { treat:12, discount:.1, decorMax:30 },
    vet: 15,                                                       // ветеринар: узнать скрытый ген
    peace: 5,                                                      // помирить двух котов
    rooms: { living:0, bedroom:60, kitchen:80, attic:100, playroom:120, garden:150 },
    buildings: { post:60, park:80, salon:150, cafe:120, fish:100, casino:200, townhall:300 }, // открыть здание (плюс нужные заказы)
    decor: {
      box:5, yarn:10, plant:10, pillow:12, rug:12, scratch:15, basket:18, bed:20, house:25, tower:30,
      hammock:22, cushions:16, suitcase:18, laundry:14, stovebed:24, flowerbed:20, dollbed:18, sunspot:12,
      mouse:6, ball:6, feather:9, tunnel:16, ladder:20, butterfly:8, piano:26, yarnbig:12,
      bag:3, drawer:24, wardrobe:28, potbig:14, barrel:15, chest:20,
      lamp:16, bookshelf:22, aquarium:30, cactus:8, globe:18, gramophone:28,
      nytree:25, nygarland:12, stocking:8, candles:10, gifts:15, snowman:10, sled:18,
      // волна 1: мелкие 5–10, средние 12–20, крупные 22–34 (как у прежних предметов того же размера)
      heartbed:22, pinkpouf:14, cloudrug:14, vanity:18, starlamp:10,
      cuckoo:20, rocker:26, oillamp:12,
      blocks:7, slide:24, ballpit:20, stepshelf:16,
      monstera:14, hangpot:9, grassbed:18, catgrass:6,
      porthole:16, lifering:9, boatbed:24, shellrug:14, lighthouse:12,
      stump:10, hollow:22, mushlamp:10, birdhouse:10, leafrug:14, pinecone:5,
      painting:12, wallshelf:14, catclock:12, flags:6, photos:10, bridge:18,
      sofa:32, armchair:24, stool:8, fountain:14, bowls:5, kicker:5, scratchboard:12, tent:22, bigbox:8, blanket:10,
      radio:16, books:8, drum:10, beanbag:20, hearth:34 },
    // волна 1: полный тематический набор в одной комнате — +1% монет за заказы (все 6 наборов вместе — +6%, меньше одного мифического кота)
    decorSets: { bonus: 0.01 },
  },
  // ---- казино «Мурлюкс»: только игровые монеты; w — настоящий шанс сектора в % (сумма 100), vw — ширина на экране ----
  // Ориентир: средний возврат за прокрут ≈ 75–80% цены + 3% на легенду (проверка — Debug.casinoSim).
  casino: { wheelPrice:40, freePerDay:1, slotPrice:15, maxTries:60000, decorMaxPrice:40, decorFallback:25, treatValue:12,
    wheel:[ { id:'legendary', kind:'cat', tier:'legendary', w:3, vw:10, name:'Легенда', c:'#F5C04A' },
      { id:'back', kind:'coins', n:40, w:19, vw:13, name:'Возврат 40', c:'#FFF1C9' }, { id:'coins', kind:'coins', n:20, w:20, vw:13, name:'20 монет', c:'#F8D77A' },
      { id:'treat', kind:'treat', n:1, w:12, vw:11, name:'Угощение', c:'#F2A3B5' }, { id:'decor', kind:'decor', w:16, vw:12, name:'Декор', c:'#8FC9E8' },
      { id:'again', kind:'again', w:10, vw:11, name:'Ещё раз!', c:'#BFE3A8' }, { id:'mid', kind:'coins', n:60, w:10, vw:11, name:'60 монет', c:'#F08A4B' },
      { id:'guest', kind:'guest', w:6, vw:9, name:'Редкий гость', c:'#C9B8F0' }, { id:'big', kind:'coins', n:150, w:4, vw:10, name:'150 монет!', c:'#E86A86' } ],
    // Слот 3×3: средний возврат монетами ≈ 88% (с бесплатными прокрутами), джекпот (три короны) ≈ 3%
    reel:{ fish:.49, yarn:.15, paw:.125, bowl:.05, crown:.185 }, // сумма = 1
    lines:[[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 4, 8], [6, 4, 2]],
    line:{ fish:{ coins:20 }, yarn:{ coins:60 }, paw:{ free:3 }, bowl:{ decor:true }, crown:{ cat:'legendary' } } },
  // ---- опыт династии ----
  xp: {
    per: { order:30, star:10, birth:6, discovery:25, gene:3, fish:20, match:15, matchLevel:20, guide:10 }, // за что сколько опыта
    // levels[L-1] — сколько всего опыта нужно для уровня L. Волна 0: 50 уровней, подобраны симуляцией трёх стилей игры (Debug.balanceSim):
    // ур. 5 ≈ 1 ч игры, ур. 10 ≈ 3 ч, ур. 25 ≈ 10–11 ч, ур. 40 ≈ 20–22 ч, ур. 50 ≈ 30–33 ч. Цена уровня не убывает: 80 … 195 … 335.
    // Старые сохранения (25 уровней) переводятся миграцией 8 → 9: уровень и доля полоски сохраняются (DYN_LEVELS_V8 в save.js).
    levels:[0, 80, 190, 320, 460, 630, 810, 1005, 1200, 1395, 1590, 1785, 1980, 2175, 2370, 2565, 2760, 2955, 3150, 3345, 3540, 3735, 3930, 4125, 4320,
      4515, 4710, 4905, 5100, 5295, 5490, 5685, 5880, 6075, 6270, 6465, 6660, 6860, 7065, 7275, 7490, 7710, 7940, 8185, 8445, 8720, 9010, 9315, 9635, 9970],
  },
  // ---- волна 1: награды за уровни династии 26–50 (мифические коты здесь не выдаются — они будут в волне 6) ----
  // coins — монеты, treat — угощения, decor — предмет в инвентарь (если такого уже maxEach — decorCoins монет), card — открытка в альбом.
  // Сумма за все 25 уровней: 530 монет + 14 угощений + 6 предметов + 6 открыток — примерно 2 часа обычного дохода за ~20 часов игры.
  levelRewards: {
    26:{ coins:25 }, 27:{ treat:1 }, 28:{ decor:'cushions' }, 29:{ card:'«Двадцать девятый уровень! Весь Мурград передаёт привет вашей династии». — Почтальон Усачёв' },
    30:{ coins:40, treat:1 }, 31:{ coins:25 }, 32:{ decor:'lamp' }, 33:{ treat:2 }, 34:{ card:'«Ваши коты — лучшие соседи. Пекарня дарит запах свежих булочек». — Пекарь Пышкин' },
    35:{ coins:45 }, 36:{ decor:'gramophone' }, 37:{ treat:1, coins:20 }, 38:{ coins:30 }, 39:{ card:'«Говорят, в вашем доме самые мягкие подушки в городе. Проверим!» — Бабушка Ёжикова' },
    40:{ coins:60, treat:2 }, 41:{ decor:'aquarium' }, 42:{ coins:35 }, 43:{ treat:2 }, 44:{ card:'«Сорок четыре уровня — как сорок четыре кошачьих жизни. Почти». — Сова Петровна' },
    45:{ coins:60, decor:'bookshelf' }, 46:{ coins:40 }, 47:{ treat:2, card:'«Мурград гордится вашей династией». — Мэр Котофей' }, 48:{ decor:'piano' },
    49:{ coins:50 }, 50:{ coins:100, treat:3, card:'«Пятидесятый уровень! Весь город пришёл под окна мурлыкать серенаду». — Жители Мурграда' },
  },
  levelRewardDecorCoins: 20,
  // ---- шансы редкого ----
  chances: {
    mutation: 0.18,       // мутация на котёнка (дополнение 2)
    mutantFreq: 0.002,    // «условная» частота мутантного аллеля для честного прогноза
    strays: { hours:16, count:[1, 2], rareEvery:3 }, // бродячие коты: раз в 16 часов по 1–2; каждая 3-я компания — с редким гостем
    genGiftEvery: 5,      // каждый 5-й заказ генератора приводит бродячего кота
  },
};
