/* Гены. Доминирование = ранг аллеля: проявляется аллель с бо́льшим рангом.
   combos — особые сочетания пар (имеют приоритет над рангами).
   freq — базовая частота аллеля в популяции (у мутантов 0: они появляются только мутацией).
   rarity — редкость варианта для расчёта редкости кота. grants — действия, которые даёт вариант.
   discover — условие открытия в Котопедии. Чтобы добавить ген или вариант — просто допишите сюда. */
const GENES = {
  // ---- внешность ----
  // дополнение 1: новые окрасы и узоры. Ранги старых вариантов сдвинуты, но их порядок не изменился — старые коты выглядят как раньше.
  color: { name:'Окрас', kind:'look', discover:'Увидеть кота такого окраса', alleles:{
    white:{ name:'Белый',    rank:10, freq:.05, rarity:'uncommon', desc:'Белый, как свежий снег. Первым узнаёт, где на диване пыль.' },
    smoke:{ name:'Дымчато-серебристый', rank:9, freq:.06, rarity:'uncommon', desc:'Снаружи тёмный, а внутри серебряный. Как туча с хорошим характером.' },
    black:{ name:'Угольный', rank:8, freq:.16, rarity:'common', desc:'Чёрный, как кофе без молока. Ночью виден только по наглости.' },
    chocolate:{ name:'Шоколадный', rank:7, freq:.08, rarity:'uncommon', desc:'Тёмный шоколад, 70% какао, 30% мурчания. Не кусать.' },
    gray: { name:'Дымчатый', rank:6, freq:.18, rarity:'common', desc:'Цвет облака, которое что-то задумало.' },
    blue: { name:'Голубой',  rank:5, freq:.09, rarity:'common', desc:'Серо-голубой, как небо перед дождём. Дождь, кстати, он не любит.' },
    silver:{ name:'Серебристый', rank:4, freq:.08, rarity:'uncommon', desc:'Блестит, как новая ложка. И так же звенит, если уронить. Не роняйте.' },
    orange:{name:'Рыжий',    rank:3, freq:.14, rarity:'common', desc:'Один рыжий мозг на всех рыжих котов. Сегодня его очередь не у этого.' },
    cinnamon:{ name:'Циннамон', rank:2, freq:.06, rarity:'uncommon', desc:'Цвет корицы. Пахнет булочками, хотя честно не ел.' },
    cream:{ name:'Кремовый', rank:1, freq:.10, rarity:'uncommon', desc:'Как будто рыжего постирали на 90 градусах.' },
    lilac:{ name:'Сиреневый',rank:0, freq:0, mutant:true, rarity:'rare', desc:'Мутация! Пахнет лавандой и немного — вареньем.' },
    mint:{  name:'Мятный',   rank:-1, freq:0, mutant:true, rarity:'rare', desc:'Мутация! Освежает комнату одним своим видом. Чай не заваривать.' },
    golden:{ name:'Золотистый подшёрсток', rank:-2, freq:0, mutant:true, rarity:'rare', desc:'Мутация! Под шерстью — тёплое золото. На солнце кот светится, как пирожок.' },
  }, combos:[
    { a:'black', b:'orange', id:'tortie', name:'Черепаховый', rarity:'uncommon', desc:'Два окраса сразу: художник не смог выбрать.' },
    { a:'blue', b:'cream', id:'bluecream', name:'Голубой крем', rarity:'uncommon', desc:'Черепаховый, но пастельный. Как черепаха в отпуске.' },
    { a:'chocolate', b:'orange', id:'choctortie', name:'Шоколадная черепашка', rarity:'rare', desc:'Шоколад с апельсином. Десерт, который мурчит.' },
  ]},
  pattern: { name:'Узор', kind:'look', discover:'Увидеть кота с таким узором', alleles:{
    moon:{   name:'Лунное пятно', rank:9, freq:0, mutant:true, rarity:'rare', desc:'Мутация! На лбу полумесяц. Ночью кот уверен, что это он светит.' },
    ticked:{ name:'Тикированный', rank:8, freq:.08, rarity:'uncommon', desc:'Каждая шерстинка в полоску. Кот-песочек, кот-пустыня, кот-абиссинец.' },
    tabby:{  name:'Полоски', rank:7, freq:.25, rarity:'common', desc:'Буква «М» на лбу означает «Мне положено».' },
    marble:{ name:'Мраморный', rank:6, freq:.10, rarity:'uncommon', desc:'Разводы, как на мраморном торте. Торт не трогать — это кот.' },
    spots:{  name:'Пятна',   rank:5, freq:.15, rarity:'common', desc:'Леопард, но с ипотекой.' },
    bicolor:{ name:'Биколор', rank:4, freq:.12, rarity:'common', desc:'Белая манишка и белые щёки. Всегда одет к ужину.' },
    patches:{name:'Трёхцветный', rank:3, freq:.10, rarity:'uncommon', desc:'Собран из трёх котов, и все довольны.' },
    point:{  name:'Маска', rank:2, freq:.08, rarity:'uncommon', desc:'Светлое тело, тёмные ушки, лапки, хвост и маска. Сиамский шпион на задании.' },
    solid:{  name:'Однотонный', rank:1, freq:.12, rarity:'common', desc:'Минимализм. Ничего лишнего, кроме кота.' },
    swirl:{  name:'Завитки', rank:-1, freq:0, mutant:true, rarity:'rare', desc:'Мутация! Кот закручен, как булочка с корицей.' },
  }},
  ears: { name:'Уши', kind:'look', discover:'Увидеть кота с такими ушами', alleles:{
    tufted:{name:'С кисточками', rank:3, freq:0, mutant:true, rarity:'rare', desc:'Мутация! Антенны для приёма сигналов из холодильника.' },
    pointy:{name:'Острые',  rank:2, freq:.55, rarity:'common', desc:'Классика. Слышат открывание пакета за три комнаты.' },
    round:{ name:'Круглые', rank:1, freq:.30, rarity:'common', desc:'Мягкие, как пельмешки.' },
    long:{  name:'Длинные', rank:0, freq:.15, rarity:'uncommon', desc:'Слышат даже, о чём думает книга.' },
    fold:{  name:'Вислоухий', rank:-1, freq:0, mutant:true, rarity:'rare', desc:'Мутация! Уши сложены, как конвертик. Внутри — секретное письмо «дай поесть».' },
  }},
  eyes: { name:'Глаза', kind:'look', discover:'Увидеть кота с такими глазами', alleles:{
    third:{name:'Третий глаз', rank:3, freq:0, mutant:true, rarity:'legendary', grants:['see'], desc:'Мутация! Видит невидимое. И вас насквозь.' },
    amber:{name:'Янтарные', rank:2, freq:.45, rarity:'common', desc:'Два маленьких солнца, которые хотят есть.' },
    green:{name:'Зелёные',  rank:1, freq:.35, rarity:'common', desc:'Цвет крыжовника и коварных планов.' },
    blue:{ name:'Голубые',  rank:0, freq:.20, rarity:'uncommon', desc:'Как небо, в котором летает сосиска.' },
    odd:{  name:'Разные',   rank:-1, freq:0, mutant:true, rarity:'rare', desc:'Мутация! Один глаз для работы, другой для красоты.' },
  }},
  mouth: { name:'Мордочка', kind:'look', discover:'Увидеть кота с такой мордочкой', alleles:{
    w:{       name:'Улыбка «w»', rank:2, freq:.55, rarity:'common', desc:'Стандартная кошачья улыбка. Ничего не обещает.' },
    puffy:{   name:'Щёки',       rank:1, freq:.30, rarity:'common', desc:'В щеках хранится стратегический запас мурчания.' },
    whiskers:{name:'Длинные усы',rank:0, freq:.15, rarity:'uncommon', desc:'Усы как у профессора. Измеряют ширину коробок.' },
    moustache:{name:'Усы-подкова',rank:-1, freq:0, mutant:true, rarity:'rare', desc:'Мутация! Джентльмен с 1887 года.' },
    fang:{    name:'Клычок',      rank:3, freq:0, mutant:true, rarity:'rare', desc:'Мутация! Один клычок наружу. Выглядит грозно ровно полсекунды.' },
  }},
  paws: { name:'Лапы', kind:'look', discover:'Увидеть кота с такими лапами', alleles:{
    beans:{  name:'Лишний пальчик', rank:3, freq:0, mutant:true, rarity:'rare', desc:'Мутация! Больше бобов — больше счастья.' },
    socks:{  name:'Носочки', rank:2, freq:.25, rarity:'common', desc:'Носочки, которые невозможно потерять.' },
    plain:{  name:'Обычные', rank:1, freq:.60, rarity:'common', desc:'Четыре лапы, ноль угрызений совести.' },
    mittens:{name:'Варежки', rank:0, freq:.15, rarity:'uncommon', desc:'Большие пушистые лапы. Тапочки в комплекте.' },
  }},
  tail: { name:'Хвост', kind:'look', discover:'Увидеть кота с таким хвостом', alleles:{
    long:{  name:'Длинный', rank:2, freq:.50, rarity:'common', desc:'Отдельная личность с собственным мнением.' },
    bob:{   name:'Короткий',rank:1, freq:.30, rarity:'common', desc:'Хвост-пуговка. Экономия на виляниях.' },
    curly:{ name:'Колечком',rank:0, freq:.20, rarity:'uncommon', desc:'Свернулся бубликом и доволен.' },
    spring:{name:'Пружинка',rank:-1, freq:0, mutant:true, rarity:'rare', grants:['jump2'], desc:'Мутация! Двойной прыжок. Боинг-боинг.' },
    twin:{  name:'Два хвоста', rank:-2, freq:0, mutant:true, rarity:'legendary', desc:'Мутация! Один хвост для радости, второй — про запас. Машет обоими.' },
  }},
  fur: { name:'Шерсть', kind:'look', discover:'Увидеть кота с такой шерстью', alleles:{
    short:{name:'Короткая', rank:1, freq:.60, rarity:'common', desc:'Практично. Почти не остаётся на чёрных штанах.' },
    long:{ name:'Длинная',  rank:0, freq:.40, rarity:'common', desc:'Кот на 40% состоит из пуха.' },
    rex:{  name:'Кудрявая', rank:-1, freq:0, mutant:true, rarity:'rare', desc:'Мутация! Кот после химзавивки и очень этим горд.' },
    star:{ name:'Звёздный мех', rank:-2, freq:0, mutant:true, rarity:'legendary', desc:'Мутация! В шерсти мерцают крошечные звёзды. Ночью кот — небо, днём — кот.' },
  }},
  size: { name:'Размер', kind:'look', discover:'Увидеть кота такого размера', alleles:{
    normal:{name:'Средний',  rank:2, freq:.60, rarity:'common', desc:'Ровно один кот.' },
    small:{ name:'Маленький',rank:1, freq:.25, rarity:'uncommon', desc:'Карманный формат. В карман не помещается из принципа.' },
    big:{   name:'Большой',  rank:0, freq:.15, rarity:'uncommon', desc:'Кот-диван. На нём можно сидеть, если он разрешит.' },
  }},
  // ---- черты-действия (у кота нет способностей по умолчанию) ----
  // дополнение 1: частоты черт подняты до 0,45–0,5, чтобы котов совсем без способностей было мало
  quiet: { name:'Тихий', kind:'trait', discover:'Вывести тихого кота', alleles:{
    none:{ name:'—', rank:1, freq:.50, rarity:'common', desc:'Ходит как обычный кот: топ-топ.' },
    quiet:{name:'Тихий', rank:0, freq:.50, rarity:'common', grants:['sneak'], desc:'Крадётся так тихо, что сам себя не слышит.' },
  }},
  agile: { name:'Ловкий', kind:'trait', discover:'Вывести ловкого кота', alleles:{
    agile:{name:'Ловкий', rank:1, freq:.45, rarity:'common', grants:['jump','knock'], desc:'Прыгает на шкаф и роняет оттуда всё. Специально.' },
    none:{ name:'—', rank:0, freq:.55, rarity:'common', desc:'Прыгает, но с предварительным совещанием.' },
  }},
  fluffy: { name:'Пушистый', kind:'trait', discover:'Вывести пушистого кота', alleles:{
    none:{  name:'—', rank:1, freq:.50, rarity:'common', desc:'Пух в пределах нормы.' },
    fluffy:{name:'Пушистый', rank:0, freq:.50, rarity:'common', grants:['smother'], desc:'Садится на свечу — и свеча гаснет от смущения.' },
    toasty:{name:'Тёплый', rank:-1, freq:0, mutant:true, rarity:'rare', grants:['smother','warm'], desc:'Мутация! Греет как батарея. Тесто поднимается рядом с ним.' },
  }},
  curious: { name:'Любопытный', kind:'trait', discover:'Вывести любопытного кота', alleles:{
    curious:{name:'Любопытный', rank:1, freq:.45, rarity:'common', grants:['search'], desc:'Найдёт потайной ход, коробку и вашу заначку.' },
    none:{   name:'—', rank:0, freq:.55, rarity:'common', desc:'Ему и так всё понятно.' },
  }},
  loud: { name:'Громкий', kind:'trait', discover:'Вывести громкого кота', alleles:{
    loud:{name:'Громкий', rank:1, freq:.45, rarity:'common', grants:['meow'], desc:'МЯУ. Просто МЯУ. В 5 утра.' },
    none:{name:'—', rank:0, freq:.55, rarity:'common', desc:'Мяукает по делу.' },
  }},
  // дополнение 1: новые черты для новых и сложных головоломок
  strong: { name:'Сильный', kind:'trait', discover:'Вывести сильного кота', alleles:{
    strong:{name:'Сильный', rank:1, freq:.45, rarity:'common', grants:['shove'], desc:'Двигает ящики, бочки и диван. Диван — когда никто не видит.' },
    none:{  name:'—', rank:0, freq:.55, rarity:'common', desc:'Сила в нежности. И в умении попросить.' },
  }},
  swim: { name:'Водоплавающий', kind:'trait', discover:'Вывести водоплавающего кота', alleles:{
    none:{ name:'—', rank:1, freq:.50, rarity:'common', desc:'Вода — для рыбы. Кот — для дивана.' },
    swim:{ name:'Водоплавающий', rank:0, freq:.50, rarity:'uncommon', grants:['swim'], desc:'Переплывает лужи и бухту. Выходит мокрым и очень гордым.' },
  }},
};
const LOOK_GENES  = Object.keys(GENES).filter(g => GENES[g].kind === 'look');
const TRAIT_GENES = Object.keys(GENES).filter(g => GENES[g].kind === 'trait');
const GENE_IDS = Object.keys(GENES);

/* Таблица мутаций: какой ген может мутировать (вес) и в какие мутантные аллели (веса). */
const MUTATIONS = {
  color:  { weight:1, to:{ lilac:1, mint:1, golden:1 } },
  pattern:{ weight:1, to:{ swirl:1, moon:1 } },
  ears:   { weight:1, to:{ tufted:1, fold:1 } },
  eyes:   { weight:1, to:{ third:1, odd:2 } },
  mouth:  { weight:1, to:{ moustache:1, fang:1 } },
  paws:   { weight:1, to:{ beans:1 } },
  tail:   { weight:1, to:{ spring:2, twin:1 } },
  fur:    { weight:1, to:{ rex:2, star:1 } },
  fluffy: { weight:1, to:{ toasty:1 } },
};

/* Действия, которые дают черты и мутации (механики — этапы 2 и 4). */
const ACTIONS = {
  sneak:{ name:'Красться' }, jump:{ name:'Прыгнуть' }, knock:{ name:'Столкнуть' },
  smother:{ name:'Накрыть пухом' }, search:{ name:'Искать' }, meow:{ name:'Мяукнуть' },
  see:{ name:'Видеть невидимое' }, jump2:{ name:'Двойной прыжок' }, warm:{ name:'Греть' },
  shove:{ name:'Толкать ящики' }, swim:{ name:'Плавать' },
};

/* Именные породы: условия — по фенотипу. */
const BREEDS = [
  { id:'whisperer', name:'Библиотечный шептун', need:{ quiet:'quiet', curious:'curious', ears:'long' }, grants:['read'],
    hint:'Тихий, любопытный и с длинными ушами.', desc:'Читает книги, пока библиотекарь спит. Иногда вслух.' },
  { id:'bun', name:'Пекарская плюшка', need:{ fluffy:'fluffy', size:'small', fur:'long' }, grants:['warm'],
    hint:'Маленький, пушистый, длинношёрстный.', desc:'Если положить на противень, можно перепутать с булочкой.' },
  { id:'boatswain', name:'Портовый боцман', need:{ loud:'loud', agile:'agile', tail:'bob', paws:'socks' }, grants:['command'],
    hint:'Громкий, ловкий, хвост коротким и в носочках (как в тельняшке).', desc:'Командует чайками. Чайки не слушаются, но уважают.' },
  { id:'watchman', name:'Ночной дозорный', need:{ color:'black', eyes:'amber', quiet:'quiet' }, grants:['see'],
    hint:'Угольный, с янтарными глазами и тихий.', desc:'Видит в темноте всё. Особенно то, что плохо лежит.' },
  { id:'acrobat', name:'Рыжий акробат', need:{ color:'orange', agile:'agile', tail:'long', size:'small' }, grants:['jump2'],
    hint:'Рыжий, ловкий, маленький и с длинным хвостом.', desc:'Делает сальто без всякой причины. Причина — зрители.' },
  { id:'slipper', name:'Тёплый тапочек', need:{ paws:'mittens', fluffy:'fluffy', ears:'round' }, grants:['warm'],
    hint:'Пушистый, в варежках и с круглыми ушами.', desc:'Если сунуть в него ногу — мурчит. Если не сунуть — обижается.' },
  // ---- дополнение 1: новые породы (pts — очки редкости породы; у легендарных пород их много) ----
  { id:'seal', name:'Морской котик', need:{ swim:'swim', fur:'short', ears:'round' }, grants:['swim'],
    hint:'Водоплавающий, короткошёрстный, с круглыми ушами.', desc:'Ныряет за рыбкой и выныривает с двумя. Вторая — для вас.' },
  { id:'porter', name:'Рыночный грузчик', need:{ strong:'strong', size:'big', paws:'mittens' }, grants:['shove'],
    hint:'Сильный, большой и в варежках.', desc:'Носит ящики с рынка. По одному. Очень медленно. Зато с достоинством.' },
  { id:'cloud', name:'Облачный пуфик', need:{ fluffy:'fluffy', color:'cream', eyes:'blue' }, grants:['warm'],
    hint:'Пушистый, кремовый, с голубыми глазами.', desc:'Если лечь на него, можно увидеть сны про облака.' },
  { id:'scout', name:'Чердачный разведчик', need:{ curious:'curious', agile:'agile', tail:'curly' }, grants:['see'],
    hint:'Любопытный, ловкий, хвост колечком.', desc:'Знает каждый угол чердака. Некоторые углы знает его.' },
  { id:'tenor', name:'Хоровой тенор', need:{ loud:'loud', mouth:'whiskers', eyes:'green' }, grants:['command'],
    hint:'Громкий, с длинными усами и зелёными глазами.', desc:'Поёт под окнами ровно в полночь. Аплодисменты — тапком.' },
  { id:'wanderer', name:'Лунный странник', legendary:true, pts:12, need:{ quiet:'quiet', swim:'swim', color:'black', eyes:'blue', tail:'curly' }, grants:['see', 'swim'],
    hint:'Легендарная порода: тихий, водоплавающий, угольный, с голубыми глазами и хвостом колечком.', desc:'Гуляет по лунной дорожке на воде. Говорят, видел край карты.' },
  { id:'king', name:'Рыжий король', legendary:true, pts:12, need:{ color:'orange', pattern:'solid', fur:'long', size:'big', strong:'strong' }, grants:['command', 'shove'],
    hint:'Легендарная порода: рыжий однотонный, длинношёрстный, большой и сильный.', desc:'Не правит. Царствует. Особенно на диване.' },
  { id:'keeper', name:'Хранитель очага', legendary:true, pts:12, need:{ fluffy:'fluffy', curious:'curious', color:'cream', paws:'mittens', tail:'curly' }, grants:['warm', 'see'],
    hint:'Легендарная порода: пушистый, любопытный, кремовый, в варежках и с хвостом колечком.', desc:'Пока он дома, в доме всегда пахнет пирогами. Даже если пирогов нет.' },
  // ---- дополнение 2: ещё породы ----
  { id:'snowball', name:'Снежный комочек', need:{ color:'white', fur:'long', size:'small' }, grants:['warm'],
    hint:'Белый, маленький и длинношёрстный.', desc:'Зимой его теряют в сугробе. Находят по мурчанию.' },
  { id:'tiger', name:'Мурградский тигр', need:{ color:'orange', pattern:'tabby', size:'big', agile:'agile' }, grants:['jump'],
    hint:'Рыжий полосатый, большой и ловкий.', desc:'Рычит «мяу». Охотится на тапки. Тапки боятся.' },
  { id:'stardust', name:'Звёздная пыль', legendary:true, pts:12, need:{ color:'silver', pattern:'ticked', eyes:'green', curious:'curious' }, grants:['search', 'see'],
    hint:'Легендарная порода: серебристый тикированный, с зелёными глазами и любопытный.', desc:'Говорят, упал с неба вместе с метеоритом. Сам кот это не опровергает.' },
];
/* Подсказки Котопедии для мутаций, пока они не открыты. */
const MUT_HINTS = {
  'color:lilac':'Мутация окраса, рецессивная. Скрещивай побольше — однажды кто-то родится цвета лаванды.',
  'pattern:swirl':'Мутация узора, рецессивная. Ищи котёнка, похожего на выпечку.',
  'ears:tufted':'Мутация ушей, доминантная: если появилась — видно сразу.',
  'eyes:third':'Самая редкая мутация глаз, доминантная. Такой кот находит потайные ходы без всякого любопытства.',
  'eyes:odd':'Мутация глаз, рецессивная: может прятаться несколько поколений.',
  'mouth:moustache':'Мутация мордочки, рецессивная. Загляни к внукам.',
  'paws:beans':'Мутация лап, доминантная. Посчитай пальчики у новорождённых.',
  'tail:spring':'Мутация хвоста, рецессивная. Даёт двойной прыжок.',
  'fur:rex':'Мутация шерсти, рецессивная. Два тайных носителя — и кудри обеспечены.',
  'fluffy:toasty':'Мутация пушистости, рецессивная. С таким котом тесто поднимается само.',
  'color:mint':'Мутация окраса, рецессивная. Свежий цвет может годами прятаться в семье.',
  'pattern:moon':'Мутация узора, доминантная: если досталась — полумесяц виден сразу.',
  'ears:fold':'Мутация ушей, рецессивная. Нужны два тайных носителя — и уши сложатся конвертиком.',
  'mouth:fang':'Мутация мордочки, доминантная. Загляни новорождённым в улыбку.',
  'tail:twin':'Легендарная мутация хвоста, рецессивная. Очень редкая — но наследуется, как любая другая.',
  'color:golden':'Мутация окраса, рецессивная. Золото прячется под шерстью — нужны два тайных носителя.',
  'fur:star':'Легендарная мутация шерсти, рецессивная. Звёзды в шерсти появляются у котёнка двух тайных носителей.',
};
ACTIONS.read = { name:'Читать' }; ACTIONS.command = { name:'Командовать' };

/* Редкость: считается только по фенотипу (видимым признакам). */
const RARITY = {
  points: { common:0, uncommon:1, rare:3, legendary:6 },
  visibleMutation: 3,  // бонус за каждую проявленную мутацию (дополнение 2: 3 вместо 2)
  breed: 3,            // бонус за именную породу
  /* Особые сочетания видимых признаков (только фенотип!): name — подпись в карточке кота. */
  combos: [
    { need:{ color:'black', eyes:'blue' },   pts:2, name:'Ночное небо' },
    { need:{ color:'cream', fur:'long' },    pts:2, name:'Сливочное облако' },
    { need:{ color:'orange', pattern:'solid' }, pts:1, name:'Чистый апельсин' },
    { need:{ size:'small', ears:'long' },    pts:2, name:'Зайчик' },
    { need:{ paws:'mittens', size:'big' },   pts:1, name:'Медвежонок' },
    { need:{ eyes:'third', pattern:'moon' }, pts:3, name:'Звездочёт' },
    // дополнение 1
    { need:{ color:'gray', eyes:'green', pattern:'tabby' }, pts:1, name:'Лесной разбойник' },
    { need:{ color:'orange', eyes:'blue' }, pts:2, name:'Закат над морем' },
    { need:{ fur:'long', size:'big' }, pts:1, name:'Пушистый шкаф' },
    { need:{ tail:'curly', ears:'round' }, pts:1, name:'Бублик с ушками' },
    { need:{ paws:'socks', color:'black', pattern:'solid' }, pts:2, name:'Смокинг' },
    { need:{ quiet:'quiet', loud:'loud' }, pts:2, name:'Шёпот-крик' },
    { need:{ swim:'swim', strong:'strong' }, pts:1, name:'Морской волк' },
    { need:{ size:'small', paws:'mittens' }, pts:1, name:'Варежка' },
    { need:{ curious:'curious', mouth:'puffy', ears:'long' }, pts:2, name:'Любопытная булка' },
    { need:{ fur:'rex', ears:'fold' }, pts:3, name:'Плюшевый барашек' },
    { need:{ pattern:'point', eyes:'blue' }, pts:2, name:'Сиамский принц' },
    { need:{ color:'white', eyes:'odd' }, pts:2, name:'Снежный оракул' },
    { need:{ color:'silver', pattern:'tabby' }, pts:1, name:'Серебряная ложечка' },
    // дополнение 2
    { need:{ color:'white', eyes:'blue' }, pts:2, name:'Снежная королева' },
    { need:{ color:'smoke', fur:'long' }, pts:2, name:'Грозовая туча' },
    { need:{ color:'chocolate', eyes:'green' }, pts:2, name:'Мятный шоколад' },
    { need:{ pattern:'ticked', ears:'long' }, pts:2, name:'Пустынный лис' },
    { need:{ color:'cinnamon', pattern:'spots' }, pts:1, name:'Булочка с корицей' },
    { need:{ pattern:'bicolor', paws:'socks' }, pts:1, name:'Фрачник' },
    { need:{ eyes:'green', mouth:'whiskers' }, pts:1, name:'Профессор' },
    { need:{ size:'small', tail:'bob' }, pts:1, name:'Пуговка' },
  ],
  // дополнение 2: порог необычного снижен (4 → 3), мутации дают больше очков, шанс мутации 18%, новые сочетания и породы.
  // Цель по симуляции (Debug.raritySim, 6000 котят): необычные ≈ 35%, редкие ≈ 15%, легендарные ≈ 4–5%.
  tiers: [ { id:'common', min:0, name:'Обычный' }, { id:'uncommon', min:3, name:'Необычный' },
           { id:'rare', min:7, name:'Редкий' }, { id:'legendary', min:11, name:'Легендарный' } ],
};

/* Окрасы в HSL: генератор варьирует оттенок внутри узкого диапазона по seed. */
const COATS = {
  black:{ h:258, s:16, l:30, shade:[258,24,17] }, gray:{ h:232, s:13, l:68 },
  orange:{ h:22, s:84, l:62 }, cream:{ h:36, s:72, l:83 }, lilac:{ h:272, s:32, l:76 },
  tortie:{ h:258, s:16, l:30, shade:[22,84,60] }, mint:{ h:158, s:36, l:74 },
  // дополнение 1
  white:{ h:40, s:30, l:95, shade:[250,14,80], light:[40,40,98] }, smoke:{ h:252, s:10, l:38, shade:[252,12,24], light:[240,10,84] },
  chocolate:{ h:20, s:38, l:38, shade:[18,40,25] }, blue:{ h:212, s:20, l:63 }, silver:{ h:228, s:10, l:85, shade:[232,10,50] },
  cinnamon:{ h:22, s:50, l:55 }, golden:{ h:40, s:80, l:68, shade:[34,72,50] },
  bluecream:{ h:212, s:20, l:63, shade:[34,72,82] }, choctortie:{ h:20, s:38, l:38, shade:[24,80,60] },
};
const EYE_COLORS = { amber:'#F5C04A', green:'#8CCB66', blue:'#8FC9E8', third:'#F5C04A', odd:'#8FC9E8' };

/* Характеры: выражение мордочки зависит от характера (и чуть-чуть от seed), не от генов.
   Примерно каждый четвёртый — обаятельно-придурковатый. */
const CHARACTERS = [
  { id:'calm',   name:'Спокойный', expr:'calm',   w:15 },
  { id:'proud',  name:'Гордый',    expr:'proud',  w:15 },
  { id:'sly',    name:'Хитрый',    expr:'sly',    w:15 },
  { id:'sleepy', name:'Сонный',    expr:'sleepy', w:15 },
  { id:'busy',   name:'Деловой',   expr:'busy',   w:15 },
  { id:'dreamer',name:'Мечтатель', expr:'cross',  w:8.3 },
  { id:'goof',   name:'Балбес',    expr:'tongue', w:8.3 },
  { id:'klutz',  name:'Растяпа',   expr:'flop',   w:8.4 },
];
const QUIRKS = ['боится воды','обожает рыбу','ворует носки','спит только в коробках','считает себя собакой',
  'охотится на шнурки','громко думает','любит, когда чешут подбородок','не доверяет огурцам','коллекционирует крышечки',
  // дополнение 1: ещё 20 причуд (индексы старых не меняются)
  'спит на клавиатуре','боится пылесоса и гордится этим','разговаривает с голубями','прячет игрушки в тапки','мурчит басом',
  'ест только из красивой миски','охраняет холодильник','приносит фантики','сидит в каждой коробке ровно минуту','любит слушать дождь',
  'чихает от одуванчиков','ходит на цыпочках по пианино','дружит с метлой','считает до трёх и прыгает','обожает шуршащие пакеты',
  'спит, свернувшись бубликом','охотится на солнечных зайчиков','умывается перед гостями','любит сидеть в раковине','встречает у двери каждого'];
const CAT_NAMES = ['Тень','Пирожок','Барсик','Муся','Сухарик','Плюшка','Котлета','Шпрот','Зефир','Ириска','Фунтик',
  'Боцман','Пуговка','Кекс','Тефтель','Маркиз','Ватрушка','Дымок','Лучик','Носок','Бублик','Сырник','Клякса','Мармелад',
  // дополнение 1
  'Мурзик','Кнопка','Пломбир','Уголёк','Корица','Пончик','Тыковка','Сметанка','Пряник','Фасолька',
  'Бусинка','Тимоша','Персик','Ластик','Барон','Снежок','Вафля','Крошка','Финик','Ромашка'];
/* Родительный падеж («у кого?») для имён из списка (дополнение 1). Для своих имён — простые правила в nameGen. */
const NAME_GEN = { 'Тень':'Тени', 'Пирожок':'Пирожка', 'Барсик':'Барсика', 'Муся':'Муси', 'Сухарик':'Сухарика', 'Плюшка':'Плюшки', 'Котлета':'Котлеты',
  'Шпрот':'Шпрота', 'Зефир':'Зефира', 'Ириска':'Ириски', 'Фунтик':'Фунтика', 'Боцман':'Боцмана', 'Пуговка':'Пуговки', 'Кекс':'Кекса', 'Тефтель':'Тефтеля',
  'Маркиз':'Маркиза', 'Ватрушка':'Ватрушки', 'Дымок':'Дымка', 'Лучик':'Лучика', 'Носок':'Носка', 'Бублик':'Бублика', 'Сырник':'Сырника', 'Клякса':'Кляксы',
  'Мармелад':'Мармелада', 'Мурзик':'Мурзика', 'Кнопка':'Кнопки', 'Пломбир':'Пломбира', 'Уголёк':'Уголька', 'Корица':'Корицы', 'Пончик':'Пончика',
  'Тыковка':'Тыковки', 'Сметанка':'Сметанки', 'Пряник':'Пряника', 'Фасолька':'Фасольки', 'Бусинка':'Бусинки', 'Тимоша':'Тимоши', 'Персик':'Персика',
  'Ластик':'Ластика', 'Барон':'Барона', 'Снежок':'Снежка', 'Вафля':'Вафли', 'Крошка':'Крошки', 'Финик':'Финика', 'Ромашка':'Ромашки' };
/** Родительный падеж имени или null, если правило не уверено (тогда фраза строится без склонения).
    Правила: таблица; -а → -ы (после г, к, х, ж, ш, щ, ч — -и); -я → -и; -ий → -ия; -й → -я; -ок/-ёк (длинные) → -ка; твёрдая согласная → +а. */
function nameGen(name){ const n = String(name || '').trim(); if (NAME_GEN[n]) return NAME_GEN[n];
  if (!/^[А-ЯЁ][а-яё]{1,14}$/.test(n)) return null; // несколько слов, латиница, цифры — не склоняем
  const last = n.slice(-1), pre = n.slice(-2, -1);
  if (last === 'а') return n.slice(0, -1) + ('гкхжшщч'.includes(pre) ? 'и' : 'ы');
  if (last === 'я') return n.slice(0, -1) + 'и';
  if (n.endsWith('ий')) return n.slice(0, -2) + 'ия';
  if (last === 'й') return n.slice(0, -1) + 'я';
  if (/(ок|ёк)$/.test(n) && n.length >= 5) return n.slice(0, -2) + (n.endsWith('ёк') && 'лн'.includes(n.slice(-3, -2)) ? 'ька' : 'ка');
  if ('бвгдзклмнпрстфхжшщч'.includes(last) && !/(ец|ек)$/.test(n)) return n + 'а';
  return null; }
/* Смешная подпись по видимым признакам (дополнение 1): только фенотип, характер и причуда — без скрытых генов. */
const CAPTION = {
  adj:{ white:'Белоснежный', smoke:'Дымчато-серебристый', black:'Угольный', chocolate:'Шоколадный', gray:'Дымчатый', blue:'Голубой', silver:'Серебристый',
    orange:'Рыжий', cinnamon:'Коричный', cream:'Кремовый', lilac:'Сиреневый', mint:'Мятный', golden:'Золотистый', tortie:'Черепаховый', bluecream:'Голубо-кремовый', choctortie:'Шоколадно-черепаховый' },
  noun:{ small:'котик-кроха', big:'котище', long:'пушистик', rex:'кудряш', star:'звездочёт', def:'кот' },
  extra:[['paws', 'socks', 'в носочках'], ['paws', 'mittens', 'в варежках'], ['paws', 'beans', 'с лишним пальчиком'], ['tail', 'twin', 'с двумя хвостами (и двойными планами)'],
    ['tail', 'spring', 'с хвостом-пружинкой'], ['tail', 'curly', 'с хвостом колечком'], ['ears', 'fold', 'с вислыми ушками'], ['ears', 'tufted', 'с кисточками на ушах'],
    ['eyes', 'odd', 'с разными глазами'], ['eyes', 'third', 'с третьим глазом (видит тебя насквозь)'], ['mouth', 'fang', 'с клычком'], ['mouth', 'moustache', 'с усами-подковой'],
    ['mouth', 'puffy', 'с щёчками'], ['pattern', 'moon', 'с лунным пятном'], ['pattern', 'point', 'в маске'], ['pattern', 'tabby', 'в полосочку'], ['pattern', 'spots', 'в пятнышко']],
  punch:['явно что-то замышляет', 'уверен, что всё это — его', 'смотрит так, будто ты должен ему рыбу', 'готов к приключениям после обеда',
    'считает себя главным в доме', 'мурчит громче холодильника', 'знает, где лежат вкусняшки', 'спит в два раза больше положенного',
    'вежливо игнорирует будильник', 'ждёт аплодисментов', 'подозревает огурцы во всём', 'любит тебя, но не признается'],
};
function funnyCaption(v){ const ph = v.pheno, C = CAPTION, R = mulberry32((v.seed ^ 0xC47) >>> 0);
  const adj = C.adj[ph.color] || '', noun = ph.size !== 'normal' && C.noun[ph.size] ? C.noun[ph.size] : C.noun[ph.fur] || C.noun.def;
  const ex = C.extra.filter(([g, a]) => ph[g] === a), e = ex.length ? ex[(R() * ex.length) | 0][2] : '';
  const head = [adj, adj ? noun : noun[0].toUpperCase() + noun.slice(1), e].filter(Boolean).join(' ');
  return `${head} — ${C.punch[(R() * C.punch.length) | 0]}.`; }

const TEXTS = {
  stageSoon: n => `Появится на этапе ${n}`,
  saveBroken: 'Не получилось прочитать сохранение. Ничего не стёрто — давай попробуем восстановить.',
  saveNewer: 'Это сохранение из более новой версии игры. Обнови страницу (возможно, браузер показывает старую копию).',
};

