/* Гены. Доминирование = ранг аллеля: проявляется аллель с бо́льшим рангом.
   combos — особые сочетания пар (имеют приоритет над рангами).
   freq — базовая частота аллеля в популяции (у мутантов 0: они появляются только мутацией).
   rarity — редкость варианта для расчёта редкости кота. grants — действия, которые даёт вариант.
   discover — условие открытия в Котопедии. Чтобы добавить ген или вариант — просто допишите сюда. */
const GENES = {
  // ---- внешность ----
  // дополнение 1: новые окрасы и узоры. Ранги старых вариантов сдвинуты, но их порядок не изменился — старые коты выглядят как раньше.
  color: { name:Tr('Окрас'), kind:'look', discover:Tr('Увидеть кота такого окраса'), alleles:{
    white:{ name:Tr('Белый'),    rank:10, freq:.05, rarity:'uncommon', desc:Tr('Белый, как свежий снег. Первым узнаёт, где на диване пыль.') },
    smoke:{ name:Tr('Дымчато-серебристый'), rank:9, freq:.06, rarity:'uncommon', desc:Tr('Снаружи тёмный, а внутри серебряный. Как туча с хорошим характером.') },
    black:{ name:Tr('Угольный'), rank:8, freq:.16, rarity:'common', desc:Tr('Чёрный, как кофе без молока. Ночью виден только по наглости.') },
    chocolate:{ name:Tr('Шоколадный'), rank:7, freq:.08, rarity:'uncommon', desc:Tr('Тёмный шоколад, 70% какао, 30% мурчания. Не кусать.') },
    gray: { name:Tr('Дымчатый'), rank:6, freq:.18, rarity:'common', desc:Tr('Цвет облака, которое что-то задумало.') },
    blue: { name:Tr('Голубой'),  rank:5, freq:.09, rarity:'common', desc:Tr('Серо-голубой, как небо перед дождём. Дождь, кстати, он не любит.') },
    silver:{ name:Tr('Серебристый'), rank:4, freq:.08, rarity:'uncommon', desc:Tr('Блестит, как новая ложка. И так же звенит, если уронить. Не роняйте.') },
    orange:{name:Tr('Рыжий'),    rank:3, freq:.14, rarity:'common', desc:Tr('Один рыжий мозг на всех рыжих котов. Сегодня его очередь не у этого.') },
    cinnamon:{ name:Tr('Циннамон'), rank:2, freq:.06, rarity:'uncommon', desc:Tr('Цвет корицы. Пахнет булочками, хотя честно не ел.') },
    cream:{ name:Tr('Кремовый'), rank:1, freq:.10, rarity:'uncommon', desc:Tr('Как будто рыжего постирали на 90 градусах.') },
    lilac:{ name:Tr('Сиреневый'),rank:0, freq:0, mutant:true, rarity:'rare', desc:Tr('Мутация! Пахнет лавандой и немного — вареньем.') },
    mint:{  name:Tr('Мятный'),   rank:-1, freq:0, mutant:true, rarity:'rare', desc:Tr('Мутация! Освежает комнату одним своим видом. Чай не заваривать.') },
    golden:{ name:Tr('Золотистый подшёрсток'), rank:-2, freq:0, mutant:true, rarity:'rare', desc:Tr('Мутация! Под шерстью — тёплое золото. На солнце кот светится, как пирожок.') },
  }, combos:[
    { a:'black', b:'orange', id:'tortie', name:Tr('Черепаховый'), rarity:'uncommon', desc:Tr('Два окраса сразу: художник не смог выбрать.') },
    { a:'blue', b:'cream', id:'bluecream', name:Tr('Голубой крем'), rarity:'uncommon', desc:Tr('Черепаховый, но пастельный. Как черепаха в отпуске.') },
    { a:'chocolate', b:'orange', id:'choctortie', name:Tr('Шоколадная черепашка'), rarity:'rare', desc:Tr('Шоколад с апельсином. Десерт, который мурчит.') },
  ]},
  pattern: { name:Tr('Узор'), kind:'look', discover:Tr('Увидеть кота с таким узором'), alleles:{
    moon:{   name:Tr('Лунное пятно'), rank:9, freq:0, mutant:true, rarity:'rare', desc:Tr('Мутация! На лбу полумесяц. Ночью кот уверен, что это он светит.') },
    ticked:{ name:Tr('Тикированный'), rank:8, freq:.08, rarity:'uncommon', desc:Tr('Каждая шерстинка в полоску. Кот-песочек, кот-пустыня, кот-абиссинец.') },
    tabby:{  name:Tr('Полоски'), rank:7, freq:.25, rarity:'common', desc:Tr('Буква «М» на лбу означает «Мне положено».') },
    marble:{ name:Tr('Мраморный'), rank:6, freq:.10, rarity:'uncommon', desc:Tr('Разводы, как на мраморном торте. Торт не трогать — это кот.') },
    spots:{  name:Tr('Пятна'),   rank:5, freq:.15, rarity:'common', desc:Tr('Леопард, но с ипотекой.') },
    bicolor:{ name:Tr('Биколор'), rank:4, freq:.12, rarity:'common', desc:Tr('Белая манишка и белые щёки. Всегда одет к ужину.') },
    patches:{name:Tr('Трёхцветный'), rank:3, freq:.10, rarity:'uncommon', desc:Tr('Собран из трёх котов, и все довольны.') },
    point:{  name:Tr('Маска'), rank:2, freq:.08, rarity:'uncommon', desc:Tr('Светлое тело, тёмные ушки, лапки, хвост и маска. Сиамский шпион на задании.') },
    solid:{  name:Tr('Однотонный'), rank:1, freq:.12, rarity:'common', desc:Tr('Минимализм. Ничего лишнего, кроме кота.') },
    swirl:{  name:Tr('Завитки'), rank:-1, freq:0, mutant:true, rarity:'rare', desc:Tr('Мутация! Кот закручен, как булочка с корицей.') },
  }},
  ears: { name:Tr('Уши'), kind:'look', discover:Tr('Увидеть кота с такими ушами'), alleles:{
    tufted:{name:Tr('С кисточками'), rank:3, freq:0, mutant:true, rarity:'rare', desc:Tr('Мутация! Антенны для приёма сигналов из холодильника.') },
    pointy:{name:Tr('Острые'),  rank:2, freq:.55, rarity:'common', desc:Tr('Классика. Слышат открывание пакета за три комнаты.') },
    round:{ name:Tr('Круглые'), rank:1, freq:.30, rarity:'common', desc:Tr('Мягкие, как пельмешки.') },
    long:{  name:Tr('Длинные'), rank:0, freq:.15, rarity:'uncommon', desc:Tr('Слышат даже, о чём думает книга.') },
    fold:{  name:Tr('Вислоухий'), rank:-1, freq:0, mutant:true, rarity:'rare', desc:Tr('Мутация! Уши сложены, как конвертик. Внутри — секретное письмо «дай поесть».') },
  }},
  eyes: { name:Tr('Глаза'), kind:'look', discover:Tr('Увидеть кота с такими глазами'), alleles:{
    third:{name:Tr('Третий глаз'), rank:3, freq:0, mutant:true, rarity:'legendary', grants:['see'], desc:Tr('Мутация! Видит невидимое. И тебя насквозь.') },
    amber:{name:Tr('Янтарные'), rank:2, freq:.45, rarity:'common', desc:Tr('Два маленьких солнца, которые хотят есть.') },
    green:{name:Tr('Зелёные'),  rank:1, freq:.35, rarity:'common', desc:Tr('Цвет крыжовника и коварных планов.') },
    blue:{ name:Tr('Голубые'),  rank:0, freq:.20, rarity:'uncommon', desc:Tr('Как небо, в котором летает сосиска.') },
    odd:{  name:Tr('Разные'),   rank:-1, freq:0, mutant:true, rarity:'rare', desc:Tr('Мутация! Один глаз для работы, другой для красоты.') },
  }},
  mouth: { name:Tr('Мордочка'), kind:'look', discover:Tr('Увидеть кота с такой мордочкой'), alleles:{
    w:{       name:Tr('Улыбка «w»'), rank:2, freq:.55, rarity:'common', desc:Tr('Стандартная кошачья улыбка. Ничего не обещает.') },
    puffy:{   name:Tr('Щёки'),       rank:1, freq:.30, rarity:'common', desc:Tr('В щеках хранится стратегический запас мурчания.') },
    whiskers:{name:Tr('Длинные усы'),rank:0, freq:.15, rarity:'uncommon', desc:Tr('Усы как у профессора. Измеряют ширину коробок.') },
    moustache:{name:Tr('Усы-подкова'),rank:-1, freq:0, mutant:true, rarity:'rare', desc:Tr('Мутация! Джентльмен с 1887 года.') },
    fang:{    name:Tr('Клычок'),      rank:3, freq:0, mutant:true, rarity:'rare', desc:Tr('Мутация! Один клычок наружу. Выглядит грозно ровно полсекунды.') },
  }},
  paws: { name:Tr('Лапы'), kind:'look', discover:Tr('Увидеть кота с такими лапами'), alleles:{
    beans:{  name:Tr('Лишний пальчик'), rank:3, freq:0, mutant:true, rarity:'rare', desc:Tr('Мутация! Больше бобов — больше счастья.') },
    socks:{  name:Tr('Носочки'), rank:2, freq:.25, rarity:'common', desc:Tr('Носочки, которые невозможно потерять.') },
    plain:{  name:Tr('Обычные'), rank:1, freq:.60, rarity:'common', desc:Tr('Четыре лапы, ноль угрызений совести.') },
    mittens:{name:Tr('Варежки'), rank:0, freq:.15, rarity:'uncommon', desc:Tr('Большие пушистые лапы. Тапочки в комплекте.') },
  }},
  tail: { name:Tr('Хвост'), kind:'look', discover:Tr('Увидеть кота с таким хвостом'), alleles:{
    long:{  name:Tr('Длинный'), rank:2, freq:.50, rarity:'common', desc:Tr('Отдельная личность с собственным мнением.') },
    bob:{   name:Tr('Короткий'),rank:1, freq:.30, rarity:'common', desc:Tr('Хвост-пуговка. Экономия на виляниях.') },
    curly:{ name:Tr('Колечком'),rank:0, freq:.20, rarity:'uncommon', desc:Tr('Свернулся бубликом и доволен.') },
    spring:{name:Tr('Пружинка'),rank:-1, freq:0, mutant:true, rarity:'rare', grants:['jump2'], desc:Tr('Мутация! Двойной прыжок. Боинг-боинг.') },
    twin:{  name:Tr('Два хвоста'), rank:-2, freq:0, mutant:true, rarity:'legendary', desc:Tr('Мутация! Один хвост для радости, второй — про запас. Машет обоими.') },
  }},
  fur: { name:Tr('Шерсть'), kind:'look', discover:Tr('Увидеть кота с такой шерстью'), alleles:{
    short:{name:Tr('Короткая'), rank:1, freq:.60, rarity:'common', desc:Tr('Практично. Почти не остаётся на чёрных штанах.') },
    long:{ name:Tr('Длинная'),  rank:0, freq:.40, rarity:'common', desc:Tr('Кот на 40% состоит из пуха.') },
    rex:{  name:Tr('Кудрявая'), rank:-1, freq:0, mutant:true, rarity:'rare', desc:Tr('Мутация! Кот после химзавивки и очень этим горд.') },
    star:{ name:Tr('Звёздный мех'), rank:-2, freq:0, mutant:true, rarity:'legendary', desc:Tr('Мутация! В шерсти мерцают крошечные звёзды. Ночью кот — небо, днём — кот.') },
  }},
  size: { name:Tr('Размер'), kind:'look', discover:Tr('Увидеть кота такого размера'), alleles:{
    normal:{name:Tr('Средний'),  rank:2, freq:.60, rarity:'common', desc:Tr('Ровно один кот.') },
    small:{ name:Tr('Маленький'),rank:1, freq:.25, rarity:'uncommon', desc:Tr('Карманный формат. В карман не помещается из принципа.') },
    big:{   name:Tr('Большой'),  rank:0, freq:.15, rarity:'uncommon', desc:Tr('Кот-диван. На нём можно сидеть, если он разрешит.') },
  }},
  // ---- черты-действия (у кота нет способностей по умолчанию) ----
  // дополнение 1: частоты черт подняты до 0,45–0,5, чтобы котов совсем без способностей было мало
  quiet: { name:Tr('Тихий'), kind:'trait', discover:Tr('Вывести тихого кота'), alleles:{
    none:{ name:'—', rank:1, freq:.50, rarity:'common', desc:Tr('Ходит как обычный кот: топ-топ.') },
    quiet:{name:Tr('Тихий'), rank:0, freq:.50, rarity:'common', grants:['sneak'], desc:Tr('Крадётся так тихо, что сам себя не слышит.') },
  }},
  agile: { name:Tr('Ловкий'), kind:'trait', discover:Tr('Вывести ловкого кота'), alleles:{
    agile:{name:Tr('Ловкий'), rank:1, freq:.45, rarity:'common', grants:['jump','knock'], desc:Tr('Прыгает на шкаф и роняет оттуда всё. Специально.') },
    none:{ name:'—', rank:0, freq:.55, rarity:'common', desc:Tr('Прыгает, но с предварительным совещанием.') },
  }},
  fluffy: { name:Tr('Пушистый'), kind:'trait', discover:Tr('Вывести пушистого кота'), alleles:{
    none:{  name:'—', rank:1, freq:.50, rarity:'common', desc:Tr('Пух в пределах нормы.') },
    fluffy:{name:Tr('Пушистый'), rank:0, freq:.50, rarity:'common', grants:['smother'], desc:Tr('Садится на свечу — и свеча гаснет от смущения.') },
    toasty:{name:Tr('Тёплый'), rank:-1, freq:0, mutant:true, rarity:'rare', grants:['smother','warm'], desc:Tr('Мутация! Греет как батарея. Тесто поднимается рядом с ним.') },
  }},
  curious: { name:Tr('Любопытный'), kind:'trait', discover:Tr('Вывести любопытного кота'), alleles:{
    curious:{name:Tr('Любопытный'), rank:1, freq:.45, rarity:'common', grants:['search'], desc:Tr('Найдёт потайной ход, коробку и твою заначку.') },
    none:{   name:'—', rank:0, freq:.55, rarity:'common', desc:Tr('Ему и так всё понятно.') },
  }},
  loud: { name:Tr('Громкий'), kind:'trait', discover:Tr('Вывести громкого кота'), alleles:{
    loud:{name:Tr('Громкий'), rank:1, freq:.45, rarity:'common', grants:['meow'], desc:Tr('МЯУ. Просто МЯУ. В 5 утра.') },
    none:{name:'—', rank:0, freq:.55, rarity:'common', desc:Tr('Мяукает по делу.') },
  }},
  // дополнение 1: новые черты для новых и сложных головоломок
  strong: { name:Tr('Сильный'), kind:'trait', discover:Tr('Вывести сильного кота'), alleles:{
    strong:{name:Tr('Сильный'), rank:1, freq:.45, rarity:'common', grants:['shove'], desc:Tr('Двигает ящики, бочки и диван. Диван — когда никто не видит.') },
    none:{  name:'—', rank:0, freq:.55, rarity:'common', desc:Tr('Сила в нежности. И в умении попросить.') },
  }},
  swim: { name:Tr('Водоплавающий'), kind:'trait', discover:Tr('Вывести водоплавающего кота'), alleles:{
    none:{ name:'—', rank:1, freq:.50, rarity:'common', desc:Tr('Вода — для рыбы. Кот — для дивана.') },
    swim:{ name:Tr('Водоплавающий'), rank:0, freq:.50, rarity:'uncommon', grants:['swim'], desc:Tr('Переплывает лужи и бухту. Выходит мокрым и очень гордым.') },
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
  sneak:{ name:Tr('Красться') }, jump:{ name:Tr('Прыгнуть') }, knock:{ name:Tr('Столкнуть') },
  smother:{ name:Tr('Накрыть пухом') }, search:{ name:Tr('Искать') }, meow:{ name:Tr('Мяукнуть') },
  see:{ name:Tr('Видеть невидимое') }, jump2:{ name:Tr('Двойной прыжок') }, warm:{ name:Tr('Греть') },
  shove:{ name:Tr('Толкать ящики') }, swim:{ name:Tr('Плавать') },
};

/* Именные породы: условия — по фенотипу. */
const BREEDS = [
  { id:'whisperer', name:Tr('Библиотечный шептун'), need:{ quiet:'quiet', curious:'curious', ears:'long' }, grants:['read'],
    hint:Tr('Тихий, любопытный и с длинными ушами.'), desc:Tr('Читает книги, пока библиотекарь спит. Иногда вслух.') },
  { id:'bun', name:Tr('Пекарская плюшка'), need:{ fluffy:'fluffy', size:'small', fur:'long' }, grants:['warm'],
    hint:Tr('Маленький, пушистый, длинношёрстный.'), desc:Tr('Если положить на противень, можно перепутать с булочкой.') },
  { id:'boatswain', name:Tr('Портовый боцман'), need:{ loud:'loud', agile:'agile', tail:'bob', paws:'socks' }, grants:['command'],
    hint:Tr('Громкий, ловкий, хвост коротким и в носочках (как в тельняшке).'), desc:Tr('Командует чайками. Чайки не слушаются, но уважают.') },
  { id:'watchman', name:Tr('Ночной дозорный'), need:{ color:'black', eyes:'amber', quiet:'quiet' }, grants:['see'],
    hint:Tr('Угольный, с янтарными глазами и тихий.'), desc:Tr('Видит в темноте всё. Особенно то, что плохо лежит.') },
  { id:'acrobat', name:Tr('Рыжий акробат'), need:{ color:'orange', agile:'agile', tail:'long', size:'small' }, grants:['jump2'],
    hint:Tr('Рыжий, ловкий, маленький и с длинным хвостом.'), desc:Tr('Делает сальто без всякой причины. Причина — зрители.') },
  { id:'slipper', name:Tr('Тёплый тапочек'), need:{ paws:'mittens', fluffy:'fluffy', ears:'round' }, grants:['warm'],
    hint:Tr('Пушистый, в варежках и с круглыми ушами.'), desc:Tr('Если сунуть в него ногу — мурчит. Если не сунуть — обижается.') },
  // ---- дополнение 1: новые породы (pts — очки редкости породы; у легендарных пород их много) ----
  { id:'seal', name:Tr('Морской котик'), need:{ swim:'swim', fur:'short', ears:'round' }, grants:['swim'],
    hint:Tr('Водоплавающий, короткошёрстный, с круглыми ушами.'), desc:Tr('Ныряет за рыбкой и выныривает с двумя. Вторая — для тебя.') },
  { id:'porter', name:Tr('Рыночный грузчик'), need:{ strong:'strong', size:'big', paws:'mittens' }, grants:['shove'],
    hint:Tr('Сильный, большой и в варежках.'), desc:Tr('Носит ящики с рынка. По одному. Очень медленно. Зато с достоинством.') },
  { id:'cloud', name:Tr('Облачный пуфик'), need:{ fluffy:'fluffy', color:'cream', eyes:'blue' }, grants:['warm'],
    hint:Tr('Пушистый, кремовый, с голубыми глазами.'), desc:Tr('Если лечь на него, можно увидеть сны про облака.') },
  { id:'scout', name:Tr('Чердачный разведчик'), need:{ curious:'curious', agile:'agile', tail:'curly' }, grants:['see'],
    hint:Tr('Любопытный, ловкий, хвост колечком.'), desc:Tr('Знает каждый угол чердака. Некоторые углы знает его.') },
  { id:'tenor', name:Tr('Хоровой тенор'), need:{ loud:'loud', mouth:'whiskers', eyes:'green' }, grants:['command'],
    hint:Tr('Громкий, с длинными усами и зелёными глазами.'), desc:Tr('Поёт под окнами ровно в полночь. Аплодисменты — тапком.') },
  { id:'wanderer', name:Tr('Лунный странник'), legendary:true, pts:12, need:{ quiet:'quiet', swim:'swim', color:'black', eyes:'blue', tail:'curly' }, grants:['see', 'swim'],
    hint:Tr('Легендарная порода: тихий, водоплавающий, угольный, с голубыми глазами и хвостом колечком.'), desc:Tr('Гуляет по лунной дорожке на воде. Говорят, видел край карты.') },
  { id:'king', name:Tr('Рыжий король'), legendary:true, pts:12, need:{ color:'orange', pattern:'solid', fur:'long', size:'big', strong:'strong' }, grants:['command', 'shove'],
    hint:Tr('Легендарная порода: рыжий однотонный, длинношёрстный, большой и сильный.'), desc:Tr('Не правит. Царствует. Особенно на диване.') },
  { id:'keeper', name:Tr('Хранитель очага'), legendary:true, pts:12, need:{ fluffy:'fluffy', curious:'curious', color:'cream', paws:'mittens', tail:'curly' }, grants:['warm', 'see'],
    hint:Tr('Легендарная порода: пушистый, любопытный, кремовый, в варежках и с хвостом колечком.'), desc:Tr('Пока он дома, в доме всегда пахнет пирогами. Даже если пирогов нет.') },
  // ---- дополнение 2: ещё породы ----
  { id:'snowball', name:Tr('Снежный комочек'), need:{ color:'white', fur:'long', size:'small' }, grants:['warm'],
    hint:Tr('Белый, маленький и длинношёрстный.'), desc:Tr('Зимой его теряют в сугробе. Находят по мурчанию.') },
  { id:'tiger', name:Tr('Мурградский тигр'), need:{ color:'orange', pattern:'tabby', size:'big', agile:'agile' }, grants:['jump'],
    hint:Tr('Рыжий полосатый, большой и ловкий.'), desc:Tr('Рычит «мяу». Охотится на тапки. Тапки боятся.') },
  { id:'stardust', name:Tr('Звёздная пыль'), legendary:true, pts:12, need:{ color:'silver', pattern:'ticked', eyes:'green', curious:'curious' }, grants:['search', 'see'],
    hint:Tr('Легендарная порода: серебристый тикированный, с зелёными глазами и любопытный.'), desc:Tr('Говорят, упал с неба вместе с метеоритом. Сам кот это не опровергает.') },
];
/* Подсказки Котопедии для мутаций, пока они не открыты. */
const MUT_HINTS = {
  'color:lilac':Tr('Мутация окраса, рецессивная. Скрещивай побольше — однажды кто-то родится цвета лаванды.'),
  'pattern:swirl':Tr('Мутация узора, рецессивная. Ищи котёнка, похожего на выпечку.'),
  'ears:tufted':Tr('Мутация ушей, доминантная: если появилась — видно сразу.'),
  'eyes:third':Tr('Самая редкая мутация глаз, доминантная. Такой кот находит потайные ходы без всякого любопытства.'),
  'eyes:odd':Tr('Мутация глаз, рецессивная: может прятаться несколько поколений.'),
  'mouth:moustache':Tr('Мутация мордочки, рецессивная. Загляни к внукам.'),
  'paws:beans':Tr('Мутация лап, доминантная. Посчитай пальчики у новорождённых.'),
  'tail:spring':Tr('Мутация хвоста, рецессивная. Даёт двойной прыжок.'),
  'fur:rex':Tr('Мутация шерсти, рецессивная. Два тайных носителя — и кудри обеспечены.'),
  'fluffy:toasty':Tr('Мутация пушистости, рецессивная. С таким котом тесто поднимается само.'),
  'color:mint':Tr('Мутация окраса, рецессивная. Свежий цвет может годами прятаться в семье.'),
  'pattern:moon':Tr('Мутация узора, доминантная: если досталась — полумесяц виден сразу.'),
  'ears:fold':Tr('Мутация ушей, рецессивная. Нужны два тайных носителя — и уши сложатся конвертиком.'),
  'mouth:fang':Tr('Мутация мордочки, доминантная. Загляни новорождённым в улыбку.'),
  'tail:twin':Tr('Легендарная мутация хвоста, рецессивная. Очень редкая — но наследуется, как любая другая.'),
  'color:golden':Tr('Мутация окраса, рецессивная. Золото прячется под шерстью — нужны два тайных носителя.'),
  'fur:star':Tr('Легендарная мутация шерсти, рецессивная. Звёзды в шерсти появляются у котёнка двух тайных носителей.'),
};
ACTIONS.read = { name:Tr('Читать') }; ACTIONS.command = { name:Tr('Командовать') };

/* Редкость: считается только по фенотипу (видимым признакам). */
const RARITY = {
  points: { common:0, uncommon:1, rare:3, legendary:6 },
  visibleMutation: 3,  // бонус за каждую проявленную мутацию (дополнение 2: 3 вместо 2)
  breed: 3,            // бонус за именную породу
  /* Особые сочетания видимых признаков (только фенотип!): name — подпись в карточке кота. */
  combos: [
    { need:{ color:'black', eyes:'blue' },   pts:2, name:Tr('Ночное небо') },
    { need:{ color:'cream', fur:'long' },    pts:2, name:Tr('Сливочное облако') },
    { need:{ color:'orange', pattern:'solid' }, pts:1, name:Tr('Чистый апельсин') },
    { need:{ size:'small', ears:'long' },    pts:2, name:Tr('Зайчик') },
    { need:{ paws:'mittens', size:'big' },   pts:1, name:Tr('Медвежонок') },
    { need:{ eyes:'third', pattern:'moon' }, pts:3, name:Tr('Звездочёт') },
    // дополнение 1
    { need:{ color:'gray', eyes:'green', pattern:'tabby' }, pts:1, name:Tr('Лесной разбойник') },
    { need:{ color:'orange', eyes:'blue' }, pts:2, name:Tr('Закат над морем') },
    { need:{ fur:'long', size:'big' }, pts:1, name:Tr('Пушистый шкаф') },
    { need:{ tail:'curly', ears:'round' }, pts:1, name:Tr('Бублик с ушками') },
    { need:{ paws:'socks', color:'black', pattern:'solid' }, pts:2, name:Tr('Смокинг') },
    { need:{ quiet:'quiet', loud:'loud' }, pts:2, name:Tr('Шёпот-крик') },
    { need:{ swim:'swim', strong:'strong' }, pts:1, name:Tr('Морской волк') },
    { need:{ size:'small', paws:'mittens' }, pts:1, name:Tr('Варежка') },
    { need:{ curious:'curious', mouth:'puffy', ears:'long' }, pts:2, name:Tr('Любопытная булка') },
    { need:{ fur:'rex', ears:'fold' }, pts:3, name:Tr('Плюшевый барашек') },
    { need:{ pattern:'point', eyes:'blue' }, pts:2, name:Tr('Сиамский принц') },
    { need:{ color:'white', eyes:'odd' }, pts:2, name:Tr('Снежный оракул') },
    { need:{ color:'silver', pattern:'tabby' }, pts:1, name:Tr('Серебряная ложечка') },
    // дополнение 2
    { need:{ color:'white', eyes:'blue' }, pts:2, name:Tr('Снежная королева') },
    { need:{ color:'smoke', fur:'long' }, pts:2, name:Tr('Грозовая туча') },
    { need:{ color:'chocolate', eyes:'green' }, pts:2, name:Tr('Мятный шоколад') },
    { need:{ pattern:'ticked', ears:'long' }, pts:2, name:Tr('Пустынный лис') },
    { need:{ color:'cinnamon', pattern:'spots' }, pts:1, name:Tr('Булочка с корицей') },
    { need:{ pattern:'bicolor', paws:'socks' }, pts:1, name:Tr('Фрачник') },
    { need:{ eyes:'green', mouth:'whiskers' }, pts:1, name:Tr('Профессор') },
    { need:{ size:'small', tail:'bob' }, pts:1, name:Tr('Пуговка') },
  ],
  // дополнение 2: порог необычного снижен (4 → 3), мутации дают больше очков, шанс мутации 18%, новые сочетания и породы.
  // Цель по симуляции (Debug.raritySim, 6000 котят): необычные ≈ 35%, редкие ≈ 15%, легендарные ≈ 4–5%.
  tiers: [ { id:'common', min:0, name:Tr('Обычный') }, { id:'uncommon', min:3, name:Tr('Необычный') },
           { id:'rare', min:7, name:Tr('Редкий') }, { id:'legendary', min:11, name:Tr('Легендарный') } ],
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
  { id:'calm',   name:Tr('Спокойный'), expr:'calm',   w:15 },
  { id:'proud',  name:Tr('Гордый'),    expr:'proud',  w:15 },
  { id:'sly',    name:Tr('Хитрый'),    expr:'sly',    w:15 },
  { id:'sleepy', name:Tr('Сонный'),    expr:'sleepy', w:15 },
  { id:'busy',   name:Tr('Деловой'),   expr:'busy',   w:15 },
  { id:'dreamer',name:Tr('Мечтатель'), expr:'cross',  w:8.3 },
  { id:'goof',   name:Tr('Балбес'),    expr:'tongue', w:8.3 },
  { id:'klutz',  name:Tr('Растяпа'),   expr:'flop',   w:8.4 },
];
const QUIRKS = [Tr('боится воды'),Tr('обожает рыбу'),Tr('ворует носки'),Tr('спит только в коробках'),Tr('считает себя собакой'),
  Tr('охотится на шнурки'),Tr('громко думает'),Tr('любит, когда чешут подбородок'),Tr('не доверяет огурцам'),Tr('коллекционирует крышечки'),
  // дополнение 1: ещё 20 причуд (индексы старых не меняются)
  Tr('спит на клавиатуре'),Tr('боится пылесоса и гордится этим'),Tr('разговаривает с голубями'),Tr('прячет игрушки в тапки'),Tr('мурчит басом'),
  Tr('ест только из красивой миски'),Tr('охраняет холодильник'),Tr('приносит фантики'),Tr('сидит в каждой коробке ровно минуту'),Tr('любит слушать дождь'),
  Tr('чихает от одуванчиков'),Tr('ходит на цыпочках по пианино'),Tr('дружит с метлой'),Tr('считает до трёх и прыгает'),Tr('обожает шуршащие пакеты'),
  Tr('спит, свернувшись бубликом'),Tr('охотится на солнечных зайчиков'),Tr('умывается перед гостями'),Tr('любит сидеть в раковине'),Tr('встречает у двери каждого')];
/*i18n-off*/ // имена котов не переводятся: у украинского свой список (I18N.names из js/lang/uk.js)
const CAT_NAMES = I18N.names || ['Тень','Пирожок','Барсик','Муся','Сухарик','Плюшка','Котлета','Шпрот','Зефир','Ириска','Фунтик',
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
  'Ластик':'Ластика', 'Барон':'Барона', 'Снежок':'Снежка', 'Вафля':'Вафли', 'Крошка':'Крошки', 'Финик':'Финика', 'Ромашка':'Ромашки' }; /*i18n-on*/
/** Родительный падеж имени или null, если правило не уверено (тогда фраза строится без склонения).
    Правила: таблица; -а → -ы (после г, к, х, ж, ш, щ, ч — -и); -я → -и; -ий → -ия; -й → -я; -ок/-ёк (длинные) → -ка; твёрдая согласная → +а. */
function nameGen(name){ const n = String(name || '').trim(); if (I18N.lang !== 'ru') return (I18N.gen && I18N.gen[n]) || (I18N.genRule ? I18N.genRule(n) : null); /* перевод: свои правила у словаря */ if (NAME_GEN[n]) return NAME_GEN[n];
  /*i18n-off*/ // русские окончания: правила только для русского языка
  if (!/^[А-ЯЁ][а-яё]{1,14}$/.test(n)) return null; // несколько слов, латиница, цифры — не склоняем
  const last = n.slice(-1), pre = n.slice(-2, -1);
  if (last === 'а') return n.slice(0, -1) + ('гкхжшщч'.includes(pre) ? 'и' : 'ы');
  if (last === 'я') return n.slice(0, -1) + 'и';
  if (n.endsWith('ий')) return n.slice(0, -2) + 'ия';
  if (last === 'й') return n.slice(0, -1) + 'я';
  if (/(ок|ёк)$/.test(n) && n.length >= 5) return n.slice(0, -2) + (n.endsWith('ёк') && 'лн'.includes(n.slice(-3, -2)) ? 'ька' : 'ка');
  if ('бвгдзклмнпрстфхжшщч'.includes(last) && !/(ец|ек)$/.test(n)) return n + 'а';
  /*i18n-on*/ return null; }
/* Смешная подпись по видимым признакам (дополнение 1): только фенотип, характер и причуда — без скрытых генов. */
const CAPTION = {
  adj:{ white:Tr('Белоснежный'), smoke:Tr('Дымчато-серебристый'), black:Tr('Угольный'), chocolate:Tr('Шоколадный'), gray:Tr('Дымчатый'), blue:Tr('Голубой'), silver:Tr('Серебристый'),
    orange:Tr('Рыжий'), cinnamon:Tr('Коричный'), cream:Tr('Кремовый'), lilac:Tr('Сиреневый'), mint:Tr('Мятный'), golden:Tr('Золотистый'), tortie:Tr('Черепаховый'), bluecream:Tr('Голубо-кремовый'), choctortie:Tr('Шоколадно-черепаховый') },
  noun:{ small:Tr('котик-кроха'), big:Tr('котище'), long:Tr('пушистик'), rex:Tr('кудряш'), star:Tr('звездочёт'), def:Tr('кот') },
  extra:[['paws', 'socks', Tr('в носочках')], ['paws', 'mittens', Tr('в варежках')], ['paws', 'beans', Tr('с лишним пальчиком')], ['tail', 'twin', Tr('с двумя хвостами (и двойными планами)')],
    ['tail', 'spring', Tr('с хвостом-пружинкой')], ['tail', 'curly', Tr('с хвостом колечком')], ['ears', 'fold', Tr('с вислыми ушками')], ['ears', 'tufted', Tr('с кисточками на ушах')],
    ['eyes', 'odd', Tr('с разными глазами')], ['eyes', 'third', Tr('с третьим глазом (видит тебя насквозь)')], ['mouth', 'fang', Tr('с клычком')], ['mouth', 'moustache', Tr('с усами-подковой')],
    ['mouth', 'puffy', Tr('с щёчками')], ['pattern', 'moon', Tr('с лунным пятном')], ['pattern', 'point', Tr('в маске')], ['pattern', 'tabby', Tr('в полосочку')], ['pattern', 'spots', Tr('в пятнышко')]],
  punch:[Tr('явно что-то замышляет'), Tr('уверен, что всё это — его'), Tr('смотрит так, будто ты должен ему рыбу'), Tr('готов к приключениям после обеда'),
    Tr('считает себя главным в доме'), Tr('мурчит громче холодильника'), Tr('знает, где лежат вкусняшки'), Tr('спит в два раза больше положенного'),
    Tr('вежливо игнорирует будильник'), Tr('ждёт аплодисментов'), Tr('подозревает огурцы во всём'), Tr('любит тебя, но не признается')],
};
function funnyCaption(v){ const ph = v.pheno, C = CAPTION, R = mulberry32((v.seed ^ 0xC47) >>> 0);
  const adj = C.adj[ph.color] || '', noun = ph.size !== 'normal' && C.noun[ph.size] ? C.noun[ph.size] : C.noun[ph.fur] || C.noun.def;
  const ex = C.extra.filter(([g, a]) => ph[g] === a), e = ex.length ? ex[(R() * ex.length) | 0][2] : '';
  const head = [adj, adj ? noun : noun[0].toUpperCase() + noun.slice(1), e].filter(Boolean).join(' ');
  return `${head} — ${C.punch[(R() * C.punch.length) | 0]}.`; }

const TEXTS = {
  stageSoon: n => Tr(`Появится на этапе {n}`, { n }),
  saveBroken: Tr('Не получилось прочитать сохранение. Ничего не стёрто — давай попробуем восстановить.'),
  saveNewer: Tr('Это сохранение из более новой версии игры. Обнови страницу (возможно, браузер показывает старую копию).'),
};

