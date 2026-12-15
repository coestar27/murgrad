const CONFIG = {
  startCoins: BALANCE.income.start,
  mutationChance: BALANCE.chances.mutation,     // шанс мутации на котёнка (дополнение 2: 18%; дополнение 1: 12%; исходно 5%)
  mutantFreq: BALANCE.chances.mutantFreq,        // «условная» частота мутантного аллеля для честного прогноза
  litter: { min:1, max:2, weights:{1:0.45, 2:0.55}, friendWeights:{1:0.3, 2:0.7}, tutorial:3 }, // friendWeights — помёт у котов-друзей; tutorial — помёт в обучении (места там не нужны)
  growMinutes: { min:30, max:60 },
  places: { breedNeed:2 },  // скрещивание доступно, если дома есть свободные спальные места хотя бы для 2 котят
  wildMinTraits: 1,         // у стартовых, бродячих, наградных и казино-котов — минимум одна черта-действие
  waitMax: 8,               // сколько котов может ждать места «у порога» (подарки за заказы, призы казино)
  albumMax: 600,            // записей в альбоме «Летопись династии»
  vetPrice: BALANCE.spend.vet,
  previewMinWeight: 0.05,   // варианты генотипа реже 5% не расширяют диапазон прогноза
  previewSamples: 1500,     // выборка для оценки шанса редкого котёнка
  rewards: BALANCE.income.orders, // монеты за заказы; improve — за каждую новую звезду при перепрохождении
  rewardsMore: BALANCE.income.more, // странный заказ недели (раз в неделю), генератор, открытия в Котопедии
  genGiftEvery: BALANCE.chances.genGiftEvery,          // каждый 5-й заказ генератора приглашает бродячего кота (дополнение 2: было 3)
  casino: BALANCE.casino,  // казино: цены, колесо, слот — в таблице баланса (js/core/balance.js)
  ordersVisible: { puzzle:2, breed:2 }, // сколько заказов каждого типа открыто одновременно
  strays: BALANCE.chances.strays, // бродячие коты (дополнение 2): новая компания раз в 16 часов, по 1–2 кота; в каждой rareEvery-й — редкий гость
  limits: { name:24, owner:24, note:140, catCode:4000, saveCode:500000, cats:2000 },
  // этап 6
  /* Дополнение 3: игровые сутки — только вид мира. Длина цикла в минутах, доли фаз по порядку, плавный переход (сек).
     Экономика (работа в городе, рост котят, подарки, праздничные даты) считает реальное время. Дождь — шанс на каждый игровой день. */
  dayCycle: { minutes:24, parts:[['morning', .2], ['day', .4], ['sunset', .15], ['night', .25]], fadeSec:25 },
  town: { coinsPerHour:BALANCE.income.town.coinsPerHour, maxHours:BALANCE.income.town.maxHours, awayMinutes:20, rainChance:.18, postcardHours:2 }, // работник приносит coinsPerHour; копится не больше maxHours
  rel: { friend:3, rival:-3, peacePrice:BALANCE.spend.peace, breed:1, pairPuzzle:2 }, // отношения: порог дружбы/ссоры, цена «помирить», +за совместное дело
  // этап 7
  social: { backupDays:3, guestWalkChance:.6, guestWalkers:2, signChance:.5 }, // напоминание о резервном коде раз в N дней; гости друзей на прогулке в городе
  room: { cols:6, rows:3, maxCats:9, shuffleMinutes:3, maxEach:9, maxPlaced:40 }, // волна 1: cols×rows — старые клетки (для миграции); maxPlaced — предметов в одной комнате // комната питомника: клетки пола, сколько котов видно, как часто меняют места
  // ---- дополнение 2 ----
  // Возраст в «кошачьих годах» НЕ идёт в реальном времени: кот взрослеет от событий (помёт, выполненный заказ, игровой день,
  // в который игрок заходил). Котёнок — 0 лет, взрослый — от adult. Ориентир «пора на пенсию» ≈ 10–12 лет: ~7 помётов или ~28 заказов.
  age: { adult:1, litter:1.3, order:.33, day:.2, retireHint:10,
    stages:[ { min:0, text:'Расцвет сил' }, { min:5, text:'Опытный кот' }, { min:8, text:'Скоро можно на заслуженный отдых' },
      { min:10, text:'Пора на пенсию — будет давать советы и греть кресло' } ] },
  retiredMood: BALANCE.income.retiredMood, // пенсионеры поднимают настроение дома: +5% монет за заказы за каждого (не больше 15%)
  treat: { hours:6 },                 // угощение: кот сияет «Ухоженный» столько часов (как после ухода)
  // Режим разработчика: в файле хранится только SHA-256 кода (код — в отчёте). Это удобство, а не защита.
  // Уровень династии (Б3): опыт за заказы (больше за звёзды), котят, открытия, рыб, рекорды «три в ряд», статьи путеводителя.
  // Таблица опыта (50 уровней) — в js/core/balance.js (BALANCE.xp).
  dynasty: { xp: BALANCE.xp.per, // опыт и кривая уровней — в таблице баланса
    levels: BALANCE.xp.levels },
  dev: { hash:'aa054172639eec13f2b0897f40dc1c79f02a9c7f59761da9fc7d7fa62849445d', coins:10000 },
};

