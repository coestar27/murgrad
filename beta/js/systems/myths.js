/* Дополнение 2 (А9): особый вид редких и легендарных котов. Вместо «общего набора» (корона + золотой круг + золотые глаза у всех)
   каждому коту выбирается своё сочетание из пула — детерминированно по ФЕНОТИПУ и seed (у друга после обмена — то же самое,
   скрытые гены не участвуют). Если кот редкий из-за мутации, породы или сочетания — эффект подчёркивает именно это (link).
   Редкий — один тонкий эффект; легендарный — 2–3 эффекта и мягкая анимация. Чтобы добавить эффект — строка в таблице + рисунок в fxDraw. */
const RARE_FX = {
  aura: { halo:{ name:Tr('Мягкий ореол') }, petals:{ name:Tr('Лепестки') }, bubbles:{ name:Tr('Пузырьки') }, snow:{ name:Tr('Снежинки') }, fireflies:{ name:Tr('Светлячки') },
    notes:{ name:Tr('Нотки') }, leaves:{ name:Tr('Листья') }, rainbow:{ name:Tr('Радуга') }, moonlight:{ name:Tr('Лунный свет') }, embers:{ name:Tr('Тёплые угольки') },
    stars:{ name:Tr('Звёздная аура') }, clouds:{ name:Tr('Облачка') } },
  acc: { crown:{ name:Tr('Корона') }, tiara:{ name:Tr('Тиара') }, laurel:{ name:Tr('Лавровый венок') }, flowers:{ name:Tr('Цветочный венок') }, scarf:{ name:Tr('Шарф') },
    cape:{ name:Tr('Плащ') }, bowtie:{ name:Tr('Бабочка') }, monocle:{ name:Tr('Монокль') }, medal:{ name:Tr('Медальон') }, bow:{ name:Tr('Бант') }, ribbons:{ name:Tr('Ленточки на хвостах') } },
  eye: { glint:{ name:Tr('Блик-звёздочка') }, glow:{ name:Tr('Свечение в цвет глаз') }, iris:{ name:Tr('Переливающаяся радужка') }, starpupil:{ name:Tr('Звёздные зрачки'), w:.35 },
    goldring:{ name:Tr('Золотая обводка'), w:.5 }, mark:{ name:Tr('Сияющий знак на лбу') } },
  fur: { shimmer:{ name:Tr('Лёгкое мерцание') }, glitter:{ name:Tr('Блёстки по узору') }, sheen:{ name:Tr('Переливы') }, constellation:{ name:Tr('Созвездия в шерсти') } },
  /* Причины редкости → свой эффект. Ключ: 'ген:вариант', 'combo:Имя сочетания' или 'breed:id'. */
  link: { 'fur:star':{ fur:'constellation', aura:'stars' }, 'tail:twin':{ acc:'ribbons' }, 'eyes:third':{ eye:'mark' }, 'combo:Ночное небо':{ aura:'stars' },
    'combo:Сливочное облако':{ aura:'clouds' }, 'pattern:moon':{ aura:'moonlight' }, 'color:mint':{ aura:'leaves' }, 'color:golden':{ aura:'embers' },
    'color:lilac':{ aura:'petals' }, 'pattern:swirl':{ fur:'sheen' }, 'fur:rex':{ fur:'glitter' }, 'eyes:odd':{ eye:'iris' }, 'ears:tufted':{ aura:'fireflies' },
    'combo:Снежная королева':{ aura:'snow' }, 'combo:Снежный оракул':{ aura:'snow' }, 'combo:Звездочёт':{ aura:'stars', eye:'mark' }, 'combo:Закат над морем':{ aura:'rainbow' },
    'combo:Сиамский принц':{ acc:'cape' }, 'combo:Смокинг':{ acc:'bowtie' }, 'combo:Морской волк':{ aura:'bubbles' }, 'combo:Шёпот-крик':{ aura:'notes' },
    'combo:Профессор':{ acc:'monocle' }, 'combo:Грозовая туча':{ aura:'clouds' }, 'combo:Плюшевый барашек':{ fur:'glitter' },
    'breed:wanderer':{ aura:'moonlight', eye:'glow' }, 'breed:king':{ acc:'crown', aura:'embers' }, 'breed:keeper':{ aura:'embers', acc:'scarf' },
    'breed:stardust':{ aura:'stars', eye:'starpupil' }, 'breed:whisperer':{ acc:'monocle' }, 'breed:tenor':{ aura:'notes' }, 'breed:seal':{ aura:'bubbles' },
    'breed:boatswain':{ acc:'scarf' }, 'breed:bun':{ acc:'flowers' }, 'breed:cloud':{ aura:'clouds' }, 'breed:snowball':{ aura:'snow' }, 'breed:watchman':{ eye:'glow' },
    'breed:acrobat':{ acc:'cape' }, 'breed:tiger':{ acc:'medal' }, 'breed:scout':{ eye:'glint' }, 'breed:porter':{ acc:'medal' }, 'breed:slipper':{ acc:'bow' } },
};
/* Дополнение 2 (Б3): 5 мифических котов — награды за уровни династии 5, 10, 15, 20, 25. Облик и способность — особенность
   конкретного кота, а не ген: по наследству не передаются. look — видимые гены (генотип задаётся под них, остальное — как у бродяг);
   draw — свои слои поверх обычного генератора; coat — особый цвет шерсти (только облик). grants — действия в головоломках. */
const MYTHS = {
  star: { name:Tr('Звёздный Странник'), level:5, look:{ color:'black', fur:'long', ears:'tufted', eyes:'amber', tail:'long', pattern:'solid' }, seed:50501, char:'dreamer',
    coat:{ base:[236, 42, 26], shade:[262, 48, 16], light:[226, 40, 44] }, starEyes:true, grants:['see'], sound:'star',
    ability:Tr('Видит все потайные ходы на поле — как третий глаз.'), desc:Tr('Тёмно-синий мех, в котором мерцают созвездия и туманности. Говорят, он пришёл по Млечному Пути пешком.') },
  moon: { name:Tr('Лунный Страж'), level:10, look:{ color:'silver', fur:'long', ears:'pointy', eyes:'blue', tail:'long', pattern:'solid' }, seed:51002, char:'proud',
    coat:{ base:[214, 36, 90], shade:[226, 34, 74], light:[196, 80, 97] }, grants:['sneak'], sound:'moon',
    ability:Tr('Рядом с ним сторожа не просыпаются: он ступает тише лунного света.'), desc:Tr('Перламутровый, с полумесяцем-диадемой и светящимися узорами. Ночью в городе мягко сияет.') },
  phoenix: { name:Tr('Огненный Феникс'), level:15, look:{ color:'orange', fur:'long', ears:'pointy', eyes:'amber', tail:'bob', pattern:'solid' }, seed:51503, char:'proud',
    coat:{ base:[28, 88, 60], shade:[12, 82, 50], light:[44, 95, 80] }, grants:['smother', 'warm', 'jump2'], sound:'phoenix',
    ability:Tr('Тушит свечи, греет тесто и умеет двойной прыжок.'), desc:Tr('Рыже-золотой, с хвостом из перьев пламени. Тёплый, как печка, и такой же уютный.') },
  sea: { name:Tr('Морской Царь'), level:20, look:{ color:'blue', fur:'short', ears:'round', eyes:'green', tail:'bob', pattern:'solid' }, seed:52004, char:'calm',
    coat:{ base:[176, 46, 56], shade:[188, 52, 38], light:[170, 50, 82] }, grants:['swim'], sound:'sea', fish:{ zone:.16, leg:2 },
    ability:Tr('Плавает. На рыбалке у него самая широкая зона, а легендарная рыба клюёт вдвое чаще.'), desc:Tr('Бирюзовый, в чешуйках, с хвостом-плавником и жемчужным воротником. Рыбы зовут его «ваше величество».') },
  sakura: { name:Tr('Сакура'), level:25, look:{ color:'cream', fur:'long', ears:'round', eyes:'green', tail:'long', pattern:'solid' }, seed:52505, char:'calm',
    coat:{ base:[350, 62, 88], shade:[342, 50, 76], light:[20, 80, 96] }, grants:['search'], sound:'sakura', care:.1,
    ability:Tr('Друзья рядом с ней всегда мирятся. Весь дом ухоженнее и веселее: +10% монет за заказы.'), desc:Tr('Нежно-розовая, в цветах; вокруг медленно кружатся лепестки. Пахнет весной даже в декабре.') },
  /* Дополнение 3: зимний мифический кот. Не за уровень, а за подарки под ёлкой в праздничный сезон (20.12–14.01):
     gifts — сколько подарков забрать за сезон (не подряд, без серий). Не успел — придёт следующей зимой. Один раз на игрока. */
  snow: { name:Tr('Снежный Вихрь'), level:0, gifts:5, look:{ color:'white', fur:'long', ears:'tufted', eyes:'blue', tail:'long', pattern:'solid' }, seed:53006, char:'calm',
    coat:{ base:[204, 52, 93], shade:[212, 40, 80], light:[196, 90, 99] }, grants:['smother', 'sneak'], sound:'snow', winterCare:.05,
    ability:Tr('Зимой с ним в доме уютнее: в праздничный сезон +5% монет за заказы. Ступает тихо, как снег, и умеет накрыть свечу пушистым сугробом.'),
    desc:Tr('Белоснежный, в инее, с ледяными кисточками на ушах; вокруг него всегда кружит лёгкая метель.'),
    story:Tr('Каждую зиму над Мурградом проходит первая метель. Старики говорят, это Снежный Вихрь ищет дом, где под ёлкой не забывают о подарках. В этот раз он постучал в твою дверь.') },
  /* Этап 3 (ночь 16.12): три мифических кота волны 3. Не за уровень: how — откуда приходит (длинно), short — коротко. Способности мягкие. */
  aurora: { name:Tr('Северное Сияние'), level:0, how:Tr('финал истории «Тайна старого Мурграда»'), short:Tr('финал истории'), look:{ color:'silver', fur:'long', ears:'pointy', eyes:'green', tail:'long', pattern:'solid' }, seed:53507, char:'dreamer',
    coat:{ base:[168, 40, 62], shade:[262, 40, 44], light:[150, 70, 84] }, grants:['see'], sound:'moon', trip:{ card:.2 },
    ability:Tr('Освещает дорогу: в экспедициях открытки находятся чаще. Видит потайные ходы.'), desc:Tr('Шерсть переливается зелёными и сиреневыми лентами, как небо над северным морем.'),
    story:Tr('Когда ключ повернулся в замке старой башни, над Мурградом вспыхнуло северное сияние. По его лентам, как по лестнице, спустился кот — хранитель тайны города.') },
  storm: { name:Tr('Грозовой Дух'), level:0, how:Tr('находка в горах: собери грозовые искры в горных экспедициях'), short:Tr('горные экспедиции'), look:{ color:'silver', fur:'short', ears:'tufted', eyes:'amber', tail:'long', pattern:'solid' }, seed:54008, char:'proud',
    coat:{ base:[226, 18, 46], shade:[236, 22, 30], light:[210, 40, 72] }, grants:['jump2', 'meow'], sound:'star', trip:{ loot:.15, loc:'mountains' },
    ability:Tr('Не боится гроз: в горных экспедициях команда приносит больше находок. Прыгает с облака на облако.'), desc:Tr('Грозово-серый, с искрами в шерсти; когда он мурчит, вдали тихо ворчит гром.'),
    story:Tr('Пять грозовых искр сложились в одну — и над горами сверкнула добрая молния. Из облака вышел Грозовой Дух: он давно искал команду, которая не боится гроз.') },
  forest: { name:Tr('Хранитель Леса'), level:0, how:Tr('10 побед на выставках'), short:Tr('10 побед на выставках'), look:{ color:'cinnamon', fur:'long', ears:'tufted', eyes:'green', tail:'long', pattern:'solid' }, seed:54509, char:'calm',
    coat:{ base:[96, 30, 46], shade:[110, 34, 32], light:[70, 48, 66] }, grants:['search', 'sneak'], sound:'sakura', trip:{ loot:.15, loc:'forest' },
    ability:Tr('Лес слушается его: в лесных экспедициях больше находок. Ступает тихо, находит тайные тропки.'), desc:Tr('Мох вместо меха, веточки-рожки и листья на хвосте. Пахнет дождём и грибами.'),
    story:Tr('Слава о твоих котах дошла до самого Шепчущего леса. На десятую победу из-за деревьев вышел Хранитель Леса — посмотреть, кто тут такие красивые. И остался.') },
  /* Этап 6 (ночь 16.12): последний мифический кот — за 50-й уровень династии. Способность мягкая: сад растёт чуть быстрее. */
  clock: { name:Tr('Часовщик'), level:50, look:{ color:'chocolate', fur:'short', ears:'pointy', eyes:'amber', tail:'long', pattern:'solid' }, seed:55010, char:'proud',
    coat:{ base:[34, 46, 46], shade:[26, 44, 32], light:[42, 70, 70] }, grants:['see', 'search'], sound:'star', garden:.1,
    ability:Tr('Знает, как устроено время: в саду всё растёт на 10% быстрее. Видит потайные ходы и находит потерянные вещи.'),
    desc:Tr('Шоколадно-латунный, с циферблатом за спиной и шестерёнками в шерсти; когда он мурчит, слышно тихое «тик-так».'),
    story:Tr('Когда династия дошла до пятидесятого колена, часы на ратуше остановились ровно на минуту. А потом из-за циферблата вышел Часовщик — посмотреть, кто так бережно хранит время Мурграда.') },
};
const MYTH_IDS = Object.keys(MYTHS);
/** Мифические коты за уровни династии (Снежный Вихрь приходит иначе — за подарки под ёлкой). */
const DYN_MYTH_IDS = MYTH_IDS.filter(id => MYTHS[id].level > 0);
/** Откуда приходит мифический кот — одной строкой для подписи («уровень 5» / «зимой, 5 подарков под ёлкой»). */
function mythWhen(id, long){ const M = MYTHS[id]; if (!M) return '';
  if (M.level > 0) return long ? Tr(`награда за уровень династии {level}`, { level: M.level }) : Tr(`уровень {level}`, { level: M.level });
  if (M.how) return long ? M.how : M.short; // этап 3: сюжет, горы, выставки
  return long ? Tr(`зимний гость: {gifts} подарков под ёлкой за праздничный сезон`, { gifts: M.gifts }) : Tr(`зимой, {gifts} подарков под ёлкой`, { gifts: M.gifts }); }

/* Дополнение 2 (Б4): «Путеводитель по Мурграду». Все тексты — здесь; новое здание или механика = новая строка в таблице.
   Здания: статья целиком — после первого посещения; закрытое или непосещённое — силуэт и тизер.
   Без спойлеров: ни решений головоломок, ни точных условий редких пород, ни облика мифических котов до получения. */
const GUIDE_BUILDINGS = {
  library:{ icon:'📚', teaser:Tr('Здесь очень тихо. Подозрительно тихо.'),
    text:Tr('Самое тихое место Мурграда. Книги стоят на полках так высоко, что достать их могут только коты — и то если сторож не проснётся.'),
    does:[Tr('заказы-головоломки: добыть нужную книгу'), Tr('работа для котов'), Tr('заказы на разведение от жителей')],
    traits:Tr('Выручат тихие и любопытные коты, ловкие прыгуны и пушистые (свечи тут не любят пух).') },
  port:{ icon:'⚓', teaser:Tr('Пахнет рыбой, морем и приключениями.'),
    text:Tr('Альбатрос-капитан руководит портом с мостика, а крысы — из трюма. Кто кого, решают коты.'),
    does:[Tr('головоломки: переловить крыс'), Tr('рыбалка на причале'), Tr('работа для котов')],
    traits:Tr('В порту выручат ловкие и водоплавающие, а громкий «МЯУ» гоняет крыс по линии.') },
  bakery:{ icon:'🥐', teaser:Tr('Из трубы идёт тёплый запах булочек.'),
    text:Tr('Мишка Крендель печёт с четырёх утра. Тесто капризное: подходит только в тепле и под присмотром.'),
    does:[Tr('головоломки: поднять тесто у печки'), Tr('работа для котов')],
    traits:Tr('Пригодятся пушистые и тёплые коты, а сильные двигают мешки с мукой.') },
  vet:{ icon:'🩺', teaser:Tr('За дверью кто-то мурлычет в стетоскоп.'),
    text:Tr('Зайчиха Пилюлька лечит всех, даже тех, кто здоров. Особенно их.'),
    does:[Tr('ветеринар в карточке кота: точно узнать, какие варианты гена носит кот (за монеты)'), Tr('работа для котов'), Tr('заказы на разведение')],
    traits:Tr('Работать сюда подойдёт любой спокойный кот.') },
  market:{ icon:'🧺', teaser:Tr('Шум, гам и запах свежей сметаны.'),
    text:Tr('Коровка Ряженка знает цену всему. Коты — бесценны, но прилавки сами себя не разложат.'),
    does:[Tr('головоломки: разложить товары по прилавкам'), Tr('продажа улова'), Tr('работа для котов')],
    traits:Tr('Сильные коты носят по два товара, ловкие перепрыгивают ящики, громкие отвлекают сторожа.') },
  post:{ icon:'✉️', teaser:Tr('Почтальон что-то бормочет про посылки.'),
    text:Tr('Голубь Штемпель доставит письмо куда угодно. Иногда даже туда, куда нужно.'),
    does:[Tr('открытки в сумке почтальона'), Tr('работа для котов')],
    traits:Tr('Подойдёт любой кот, но любопытные дольше роются в сумке.') },
  park:{ icon:'⛲', teaser:Tr('За оградой журчит фонтан.'),
    text:Tr('Лягушонок Лопушок подстригает кусты в форме котов. Коты считают это знаком уважения.'),
    does:[Tr('рыбалка у пруда'), Tr('работа для котов')],
    traits:Tr('У пруда пригодятся водоплавающие и тихие коты.') },
  cafe:{ icon:'☕', teaser:Tr('Кто-то внутри очень громко взбивает сливки.'),
    text:Tr('Ослик Латте варит кофе с пенкой в виде лапки. За дальним столиком всегда кто-то играет в «Кошачьи сокровища».'),
    does:[Tr('мини-игра «Кошачьи сокровища» (три в ряд)'), Tr('работа для котов')],
    traits:Tr('Работать в кафе подойдут общительные коты.') },
  salon:{ icon:'✂️', teaser:Tr('Оттуда выходят очень пушистые коты.'),
    text:Tr('Болонка Чёлка знает подход к любой шерсти. Даже к той, что против.'),
    does:[Tr('уход за котом: мытьё, расчёсывание, бантики'), Tr('работа для котов')],
    traits:Tr('Ухоженные коты на время лучше работают в головоломках.') },
  fish:{ icon:'🐟', teaser:Tr('Над дверью качается деревянная рыба.'),
    text:Tr('Пингвин Окунёк покупает улов по честной цене и рассказывает нечестные истории о том, кто сорвался.'),
    does:[Tr('продажа улова'), Tr('работа для котов')],
    traits:Tr('Рыбу ловят на причале и у пруда, а продают здесь.') },
  casino:{ icon:'🎰', teaser:Tr('Мигают огоньки. Кто-то кричит «джекпот!».'),
    text:Tr('Казино «Мурлюкс»: колесо фортуны и слот-автомат. Все шансы честно написаны на экране.'),
    does:[Tr('колесо фортуны (бесплатное вращение раз в день)'), Tr('слот-автомат'), Tr('работа для котов')],
    traits:Tr('Удача не зависит от кота. Совсем.') },
  townhall:{ icon:'🏛️', teaser:Tr('На башне тикают большие часы.'),
    text:Tr('Морж Усатик правит городом с мудростью и усами. Ратуша — сердце Мурграда.'),
    does:[Tr('важные заказы от мэра'), Tr('работа для котов')],
    traits:Tr('Мэр ценит красивых и редких котов.') },
};
const GUIDE_SYSTEMS = {
  home:{ icon:'🏠', title:Tr('Дом и комнаты'), text:Tr('В каждой комнате — свои спальные места. Новые комнаты открываются за заказы и монеты, а декор из магазина можно расставлять по полу («Обустроить»). Пенсионеры сидят у окна и мест не занимают, а мифические коты живут в тронном зале.') },
  care:{ icon:'🫧', title:Tr('Уход'), text:Tr('В салоне груминга кота можно помыть, расчесать и нарядить. Ухоженный кот какое-то время работает лучше. Котов можно гладить и угощать — им приятно, тебе тоже.') },
  vet:{ icon:'🩺', title:Tr('Ветеринар и блокнот'), need:'vet', text:Tr('Внешность видна сразу, а скрытые варианты генов — нет. Ветеринар за монеты точно показывает, что кот носит в одном гене. Догадки можно записывать в блокнот, а честный предпросмотр пары подскажет шансы котят.') },
  fishing:{ icon:'🎣', title:Tr('Рыбалка'), need:'port', text:Tr('Рыбачить можно на причале в порту и у пруда в парке. Дождись поклёвки, подсекай и держи рыбу в зелёной зоне. Водоплавающие коты расширяют зону, тихие ускоряют поклёвку, ловкие успокаивают рыбу. Улов продаётся в рыбной лавке и на рынке, а первая рыба каждого вида попадает в Котопедию.') },
  match:{ icon:'💎', title:Tr('«Кошачьи сокровища»'), need:'cafe', text:Tr('Меняй местами соседние сокровища, собирай три и больше в ряд. Четыре в ряд дают «лучик», пять — «бомбу», уголок — «взрыв». Ходы не кончаются: если ходов нет, поле перемешивается само. За уровни — монеты и иногда декор, а котам — немного отдыха.') },
  casino:{ icon:'🎰', title:Tr('Казино: честные шансы'), need:'casino', text:Tr('В казино всё честно: шансы колеса и слота показаны прямо на экране и совпадают с настоящими. Колесо раз в день крутится бесплатно. Казино — развлечение, а не заработок: в среднем оно возвращает меньше, чем берёт.'), odds:true },
  dynasty:{ icon:'👑', title:Tr('Уровень династии'), text:Tr('Опыт династии дают заказы (и особенно звёзды), котята, открытия в Котопедии, новые рыбы, рекорды «Сокровищ» и статьи путеводителя. Уровень виден в шапке под названием города. На некоторых уровнях в династию приходит мифический кот — по одному на игрока. А один особенный гость приходит только зимой — к тем, кто не забывает заглядывать под ёлку.'), myths:true },
  trade:{ icon:'🤝', title:Tr('Обмен котами'), text:Tr('Котом можно поделиться: игра сделает код, который друг вставит у себя («Принять кота от друга»). Кот приедет в гости, а от него можно получить котят. Хозяин и линия друга сохраняются в родословной.') },
  album:{ icon:'📖', title:Tr('Летопись династии'), text:Tr('Летопись сама записывает важные события: новых котов, открытия, мутации, уровни династии и первые уловы. Любую запись можно сохранить картинкой.') },
  strays:{ icon:'🐾', title:Tr('Бродячие коты'), text:Tr('Примерно раз в полдня в городе появляются один-два бродяги. Их можно приютить, если дома есть место. Иногда за заказ жители приводят особенного бродягу.') },
};
const GUIDE_IDS = [...Object.keys(GUIDE_BUILDINGS).map(b => 'b:' + b), ...Object.keys(GUIDE_SYSTEMS).map(s => 's:' + s)];
/** Слои мифического облика. H — помощники drawCat (O, st, star4, col, P), ex/ey — центр глаза для 'eyeback'. */
/* Доработка: «величие» мифических котов — богаче легендарных: двойное размытое свечение, медленно вращающиеся лучи,
   орбита из искр, поднимающиеся частицы и мерцающие звёзды спереди. Цвета — свои у каждого кота (MYTH_GLOW). */
const MYTH_GLOW = { star:['#B39BFF', '#3B5BD6', '#FFE08A'], moon:['#FFFFFF', '#8FD3FF', '#D8F8FF'], phoenix:['#FFD36B', '#F0643B', '#FFB347'],
  sea:['#C8F7FF', '#2FA3C9', '#EFFFFF'], sakura:['#FFE8F0', '#F28FB0', '#FFFFFF'], snow:['#F4FBFF', '#7FB8E6', '#FFFFFF'],
  aurora:['#C9FFE8', '#6B4BC4', '#B8FFD9'], storm:['#E8F0FF', '#4A5A8A', '#FFE27A'], forest:['#E8F7C8', '#4F8A3A', '#FFF3B0'], clock:['#FFF3D0', '#B07A2A', '#FFE08A'] };
function mythGrand(id, part, H){ const G = MYTH_GLOW[id]; if (!G) return ''; const { star4, P } = H, f = v => (+v).toFixed(1), R = mulberry32((MYTHS[id].seed * 7) >>> 0), o = [];
  // сияние без SVG-фильтров: мягкий спад задаёт сам радиальный градиент (много ступеней прозрачности — как размытие, но дёшево)
  if (part === 'back'){ o.push(`<defs><radialGradient id="${P}mr" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${G[0]}" stop-opacity=".78"/><stop offset=".3" stop-color="${G[0]}" stop-opacity=".6"/>` +
      `<stop offset=".55" stop-color="${G[1]}" stop-opacity=".36"/><stop offset=".75" stop-color="${G[1]}" stop-opacity=".16"/><stop offset=".9" stop-color="${G[1]}" stop-opacity=".05"/><stop offset="1" stop-color="${G[1]}" stop-opacity="0"/></radialGradient>` +
      `<radialGradient id="${P}mring" cx="50%" cy="50%" r="50%"><stop offset=".74" stop-color="#BFF0FF" stop-opacity="0"/><stop offset=".83" stop-color="#BFF0FF" stop-opacity=".45"/><stop offset=".88" stop-color="#DDF8FF" stop-opacity=".85"/>` +
      `<stop offset=".93" stop-color="#BFF0FF" stop-opacity=".4"/><stop offset="1" stop-color="#BFF0FF" stop-opacity="0"/></radialGradient></defs>`,
      `<g class="mypulse"><circle cx="100" cy="108" r="108" fill="url(#${P}mr)"/></g>`,
      `<g class="myrot">${Array.from({ length: 14 }, (_, k) => `<path d="M100 108 L${f(100 + Math.cos(k * .449) * 112)} ${f(108 + Math.sin(k * .449) * 112)} L${f(100 + Math.cos(k * .449 + .1) * 112)} ${f(108 + Math.sin(k * .449 + .1) * 112)} Z" fill="${G[0]}" opacity="${k % 2 ? .16 : .26}"/>`).join('')}</g>`,
      `<g class="myrot2"><ellipse cx="100" cy="108" rx="94" ry="90" fill="none" stroke="${G[2]}" stroke-width="1.6" stroke-dasharray="2 9" stroke-linecap="round" opacity=".9"/>` +
        [0, 1, 2, 3].map(k => star4(100 + Math.cos(k * 1.571 + .4) * 94, 108 + Math.sin(k * 1.571 + .4) * 90, 4.2, G[2], 1, G[1])).join('') + `</g>`); }
  if (part === 'front'){
    for (let k = 0; k < 9; k++){ const x = 40 + R() * 120, y = 120 + R() * 70; o.push(`<g class="myfl" style="animation-delay:${(k * .53).toFixed(2)}s;animation-duration:${(3.2 + R() * 1.6).toFixed(2)}s"><circle cx="${f(x)}" cy="${f(y)}" r="${f(1.6 + R() * 1.8)}" fill="${k % 3 ? G[2] : G[0]}"/></g>`); }
    for (let k = 0; k < 4; k++){ const a = -2.6 + k * 1.1 + R() * .3; o.push(`<g class="fxp" style="animation-delay:${(k * .7).toFixed(2)}s">${star4(100 + Math.cos(a) * 80, 100 + Math.sin(a) * 74, 3.5 + R() * 3, '#FFFFFF', 1, G[1])}</g>`); } }
  return o.join(''); }
function mythLayer(id, part, H, ex, ey){ const M = MYTHS[id]; if (!M) return ''; const { O, st, star4, col, P } = H, o = [], f = v => (+v).toFixed(1);
  if (part === 'back' || part === 'front') o.push(mythGrand(id, part, H));
  const R = mulberry32(M.seed ^ 0x77), tw = (k, s) => `<g class="fxp" style="animation-delay:${(k * .37 % 3).toFixed(2)}s">${s}</g>`;
  if (id === 'star'){
    if (part === 'back') o.push(`<defs><radialGradient id="${P}neb" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#7B5BD6" stop-opacity=".55"/><stop offset=".55" stop-color="#2E6FB0" stop-opacity=".28"/><stop offset="1" stop-color="#2E2340" stop-opacity="0"/></radialGradient></defs>`,
      `<circle cx="100" cy="106" r="104" fill="url(#${P}neb)"/>`, ...Array.from({ length: 12 }, (_, k) => { const a = k * .52 + R() * .3, r = 78 + R() * 22; return tw(k, star4(100 + Math.cos(a) * r, 104 + Math.sin(a) * r * .95, 2.5 + R() * 4, k % 3 ? '#FFFFFF' : '#FFE08A', 1.2, '#3B3F8C')); }),
      `<path d="M18 40 Q60 10 110 18" fill="none" stroke="#C9B8F0" stroke-width="2" stroke-dasharray="1 5" stroke-linecap="round"/>`);
    if (part === 'body' || part === 'head'){ const hd = part === 'head', y0 = hd ? 50 : 120, hh = hd ? 50 : 66;
      o.push(`<ellipse cx="${hd ? 88 : 112}" cy="${y0 + hh * .5}" rx="${hd ? 26 : 30}" ry="${hd ? 12 : 18}" fill="#8A6FE0" opacity=".35" transform="rotate(-20 100 ${y0 + hh * .5})"/>`);
      for (let gI = 0; gI < (hd ? 1 : 2); gI++){ const pts = Array.from({ length: 5 }, (_, i) => [64 + gI * 34 + i * 8 + R() * 6, y0 + 6 + R() * (hh - 14)]);
        o.push(`<path d="M${pts.map(p => f(p[0]) + ' ' + f(p[1])).join(' L')}" fill="none" stroke="#BFD4FF" stroke-width="1.3" opacity=".9"/>`, ...pts.map((p, i) => star4(p[0], p[1], i % 2 ? 2.2 : 3.2, '#FFF', .8, '#8FB0FF'))); }
      for (let i = 0; i < (hd ? 6 : 12); i++) o.push(`<circle cx="${f(62 + R() * 76)}" cy="${f(y0 + R() * hh)}" r="${f(.8 + R() * 1.2)}" fill="#fff" opacity=".85"/>`); }
    if (part === 'front') o.push(tw(1, `<g transform="translate(150 34) rotate(-25)"><path d="M0 0 L-34 -6 L-34 6 Z" fill="#FFE08A" opacity=".55"/>${star4(0, 0, 8, '#FFE08A', 2)}</g>`));
  }
  if (id === 'moon'){
    if (part === 'back') o.push(
      // лунный ореол: большой светящийся полумесяц за спиной и кольцо света
      // ночное небо за спиной — чтобы лунный свет было видно на любом фоне
      `<defs><radialGradient id="${P}night" cx="50%" cy="45%" r="50%"><stop offset="0" stop-color="#3A4FA8"/><stop offset=".7" stop-color="#26306E" stop-opacity=".9"/><stop offset="1" stop-color="#26306E" stop-opacity="0"/></radialGradient></defs>`,
      `<circle cx="100" cy="104" r="102" fill="url(#${P}night)"/>`,
      `<g class="mypulse"><circle cx="100" cy="102" r="98" fill="url(#${P}mring)"/><circle cx="100" cy="102" r="86" fill="none" stroke="#FFFFFF" stroke-width="1.6" opacity=".9"/></g>`,
      `<path d="M26 74 A76 76 0 0 0 150 22 A64 64 0 1 1 26 74 Z" fill="none" stroke="#FFF3B8" stroke-width="9" stroke-linejoin="round" opacity=".18"/><path d="M26 74 A76 76 0 0 0 150 22 A64 64 0 1 1 26 74 Z" fill="none" stroke="#FFF3B8" stroke-width="4" stroke-linejoin="round" opacity=".35"/>`,
      `<path d="M26 74 A76 76 0 0 0 150 22 A64 64 0 1 1 26 74 Z" fill="#FFF3B8" opacity=".95"/>`,
      ...Array.from({ length: 16 }, (_, k) => { const a = k * .39 + R() * .2, r = 70 + R() * 30; return tw(k, `<circle cx="${f(100 + Math.cos(a) * r)}" cy="${f(104 + Math.sin(a) * r * .92)}" r="${f(.9 + R() * 1.6)}" fill="#FFFFFF"/>`); }),
      ...[0, 1, 2, 3, 4, 5, 6, 7].map(k => { const a = k * .785 + .2; return tw(k, `<circle cx="${f(100 + Math.cos(a) * 92)}" cy="${f(104 + Math.sin(a) * 88)}" r="${f(2 + (k % 3))}" fill="#BFF0FF" opacity=".9"/>`); }));
    // светящиеся узоры и звёздная пыль на шерсти
    if (part === 'body') o.push(`<g class="fxs"><path d="M74 150 Q86 136 100 148 Q114 160 126 146 M80 170 Q92 160 100 168 Q108 176 120 166 M66 132 Q72 124 80 130 M134 132 Q128 124 120 130" fill="none" stroke="#5FE6FF" stroke-width="9" stroke-linecap="round" opacity=".22"/>` +
        `<path d="M74 150 Q86 136 100 148 Q114 160 126 146 M80 170 Q92 160 100 168 Q108 176 120 166 M66 132 Q72 124 80 130 M134 132 Q128 124 120 130" fill="none" stroke="#5FE6FF" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M100 141 l2.4 5 5 2.4 -5 2.4 -2.4 5 -2.4 -5 -5 -2.4 5 -2.4z" fill="#E8FDFF"/></g>`,
      ...Array.from({ length: 14 }, (_, k) => tw(k, `<circle cx="${f(64 + R() * 72)}" cy="${f(124 + R() * 60)}" r="${f(.7 + R() * 1.1)}" fill="#FFFFFF"/>`)));
    if (part === 'head') o.push(`<g class="fxs"><path d="M64 92 Q70 86 74 94 M136 92 Q130 86 126 94 M92 66 Q100 60 108 66" fill="none" stroke="#5FE6FF" stroke-width="8" stroke-linecap="round" opacity=".22"/><path d="M64 92 Q70 86 74 94 M136 92 Q130 86 126 94 M92 66 Q100 60 108 66" fill="none" stroke="#5FE6FF" stroke-width="2.8" stroke-linecap="round"/></g>`,
      ...Array.from({ length: 6 }, (_, k) => tw(k + 3, `<circle cx="${f(66 + R() * 68)}" cy="${f(58 + R() * 40)}" r="${f(.7 + R() * .9)}" fill="#FFFFFF"/>`)));
    if (part === 'front') o.push(`<path d="M74 54 Q100 42 126 54" fill="none" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M74 54 Q100 42 126 54" fill="none" stroke="#E6ECF8" stroke-width="3" stroke-linecap="round"/>`,
      `<circle cx="100" cy="38" r="11" ${st('#FFF4C7', 2.6)}/><circle cx="106" cy="34" r="9.5" fill="#E6ECF8"/><circle cx="100" cy="50" r="3.2" ${st('#8FE3F0', 1.6)}/>`,
      tw(2, star4(124, 30, 4.5, '#BFF5FF', 1.2)), tw(5, star4(74, 34, 3.5, '#fff', 1.2)));
  }
  if (id === 'phoenix'){
    if (part === 'back'){ o.push(`<circle cx="104" cy="110" r="96" fill="#F5C04A" opacity=".2"/><circle cx="104" cy="110" r="72" fill="#F08A4B" opacity=".12"/>`);
      [['#E8553D', 0], ['#F08A4B', 1], ['#F5C04A', 2]].forEach(([c, k]) => { const s = 1.15 - k * .25;
        o.push(`<g transform="translate(138 178) rotate(${14 + k * 3}) scale(${s})">${[-40, -12, 16, 44].map((a, i) => `<path transform="rotate(${a})" d="M0 0 C18 -10 34 -34 30 -62 C24 -48 16 -44 12 -50 C14 -34 6 -16 0 0 Z" ${st(c, k ? 0 : 3.5)}/>`).join('')}</g>`); });
      for (let k = 0; k < 6; k++) o.push(tw(k, `<circle cx="${f(150 + R() * 40)}" cy="${f(80 + R() * 70)}" r="${f(2 + R() * 2)}" fill="${k % 2 ? '#F5C04A' : '#F08A4B'}"/>`)); }
    if (part === 'body') o.push(`<path d="M76 140 Q84 130 88 142 Q92 128 100 140 Q108 128 112 142 Q116 130 124 140" fill="none" stroke="#FFE08A" stroke-width="3.4" stroke-linecap="round" opacity=".9"/>`);
    if (part === 'head') o.push(`<path d="M80 100 Q90 108 100 104 Q110 108 120 100" fill="none" stroke="#FFE08A" stroke-width="2.4" opacity=".7"/>`);
    if (part === 'front') o.push(...[[-22, '#E8553D', 1], [0, '#F08A4B', 1.15], [22, '#F5C04A', 1]].map(([a, c, s], k) => tw(k, `<path transform="translate(100 50) rotate(${a}) scale(${s})" d="M0 0 C-6 -10 -4 -20 2 -28 C2 -20 8 -18 8 -12 C10 -8 6 -2 0 0 Z" ${st(c, 2.4)}/>`)));
  }
  if (id === 'sea'){
    if (part === 'back'){ o.push(`<circle cx="100" cy="110" r="98" fill="#8FC9E8" opacity=".3"/>`,
        `<g transform="translate(132 176) rotate(-28)"><path d="M0 0 C20 -6 34 -26 52 -40 C46 -18 56 -6 70 0 C56 6 46 18 52 40 C34 26 20 6 0 0 Z" ${st(col.base, 4)}/><path d="M8 0 L58 -28 M10 0 L64 0 M8 0 L58 28" stroke="${col.shade}" stroke-width="2.4" stroke-linecap="round"/></g>`);
      for (let k = 0; k < 8; k++){ const a = k * .8 + R() * .4, x = 100 + Math.cos(a) * (84 + R() * 10), y = 104 + Math.sin(a) * 84; if (y > 160) continue;
        o.push(tw(k, `<circle cx="${f(x)}" cy="${f(y)}" r="${f(3 + R() * 4)}" fill="#fff" fill-opacity=".4" stroke="#4F93BD" stroke-width="1.8"/>`)); } }
    if (part === 'body' || part === 'head'){ const hd = part === 'head', y0 = hd ? 52 : 124, rows = hd ? 2 : 4;
      for (let r = 0; r < rows; r++) for (let x = 60 + (r % 2) * 7; x < 142; x += 14) o.push(`<path d="M${x - 7} ${y0 + r * 13} Q${x} ${y0 + r * 13 + 10} ${x + 7} ${y0 + r * 13}" fill="none" stroke="${col.shade}" stroke-width="2.2" opacity=".55"/>`); }
    if (part === 'front'){ for (let i = 0; i < 9; i++){ const t = i / 8, x = 72 + t * 56, y = 116 + Math.sin(t * Math.PI) * 14; o.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${i === 4 ? 6 : 4.2}" ${st(i === 4 ? '#F2E8FF' : '#FFFFFF', 2)}/><circle cx="${f(x - 1.4)}" cy="${f(y - 1.4)}" r="1.2" fill="#C9E8FF"/>`); }
      o.push(`<path d="M86 48 L84 34 L92 41 L100 30 L108 41 L116 34 L114 48 Z" ${st('#9ADBC0', 2.6)}/><circle cx="100" cy="42" r="2.6" fill="#fff"/>`); }
  }
  if (id === 'sakura'){
    const fl = (x, y, s, c = '#FFFFFF') => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${[0, 1, 2, 3, 4].map(j => `<ellipse cx="0" cy="-5" rx="3.6" ry="5.2" fill="${c}" stroke="${O}" stroke-width="${(1.2 / s).toFixed(2)}" transform="rotate(${j * 72})"/>`).join('')}<circle r="2.2" fill="#F5C04A"/></g>`;
    if (part === 'back'){ o.push(`<circle cx="100" cy="108" r="98" fill="#F7C6D4" opacity=".35"/>`);
      for (let k = 0; k < 11; k++){ const a = k * .57 + R() * .3, r = 76 + R() * 24, x = 100 + Math.cos(a) * r, y = 100 + Math.sin(a) * r; if (y > 176) continue;
        o.push(tw(k, `<ellipse cx="${f(x)}" cy="${f(y)}" rx="4" ry="6.5" fill="${k % 2 ? '#F7B6C8' : '#FFE3EC'}" stroke="${O}" stroke-width="1.4" transform="rotate(${(R() * 180) | 0} ${f(x)} ${f(y)})"/>`)); } }
    if (part === 'body') for (let i = 0; i < 6; i++) o.push(fl(70 + (i % 3) * 30 + R() * 8, 132 + ((i / 3) | 0) * 28 + R() * 8, .9, i % 2 ? '#FFFFFF' : '#F7B6C8'));
    if (part === 'head') o.push(fl(74, 66, .7, '#FFFFFF'), fl(126, 70, .6, '#F7B6C8'));
    if (part === 'front') o.push(fl(70, 52, 1.5, '#F7B6C8'), fl(84, 44, 1.1, '#FFFFFF'), `<path d="M60 60 Q66 50 76 52" fill="none" stroke="#7FCB8F" stroke-width="3" stroke-linecap="round"/>`);
  }
  if (id === 'aurora'){ // этап 3: ленты сияния за спиной, переливы на шерсти, звезда-корона
    if (part === 'back') o.push(...[['#7FF5C0', 0], ['#B48CFF', 16], ['#6FE0FF', 32]].map(([c, d], k) => `<path d="M${10 + d} ${150 - d} C40 ${60 - d} 80 ${120 - d} 104 ${40 - d / 2} S170 ${70 - d} ${190 - d / 2} ${20 + d}" fill="none" stroke="${c}" stroke-width="${12 - k * 2}" stroke-linecap="round" opacity="${.5 - k * .08}"/>`),
      ...Array.from({ length: 9 }, (_, k) => { const a = k * .7 + R() * .3, r = 82 + R() * 16, y = 100 + Math.sin(a) * r * .9; return y > 168 ? '' : tw(k, star4(100 + Math.cos(a) * r, y, 2.4 + R() * 3, '#FFFFFF', 1, '#6B4BC4')); }));
    if (part === 'body' || part === 'head'){ const hd = part === 'head', y0 = hd ? 58 : 132; o.push(`<path d="M64 ${y0} Q84 ${y0 - 10} 100 ${y0} T136 ${y0}" fill="none" stroke="#7FF5C0" stroke-width="${hd ? 3 : 4}" stroke-linecap="round" opacity=".75"/><path d="M68 ${y0 + 12} Q86 ${y0 + 4} 100 ${y0 + 12} T132 ${y0 + 12}" fill="none" stroke="#C9A8FF" stroke-width="${hd ? 2.4 : 3.4}" stroke-linecap="round" opacity=".7"/>`); }
    if (part === 'front') o.push(tw(1, star4(100, 36, 9, '#C9FFE8', 2, O)), tw(3, star4(80, 44, 4, '#FFFFFF', 1.2)), tw(5, star4(120, 44, 4, '#FFFFFF', 1.2)));
  }
  if (id === 'storm'){ // этап 3: облачко и добрые молнии
    if (part === 'back') o.push(`<path d="M40 70 q-18 0 -18 -16 q0 -16 18 -16 q4 -18 26 -16 q12 -14 30 -4 q20 -6 26 12 q18 2 16 20 q-2 14 -18 14 Z" ${st('#C9D3E8', 3)}/><path d="M44 52 q8 -10 22 -8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`,
      ...[[160, 60], [30, 120], [170, 130]].map(([x, y], k) => tw(k, `<path d="M${x} ${y} l-8 14 h7 l-5 14 l14 -18 h-7 l5 -10 z" ${st('#FFE27A', 2.2)}/>`)));
    if (part === 'body') o.push(`<path d="M76 136 l6 8 -5 2 7 10 M120 132 l-5 9 5 1 -6 10" fill="none" stroke="#FFE27A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`);
    if (part === 'head') o.push(`<path d="M96 60 l-4 8 h6 l-4 8" fill="none" stroke="#FFE27A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`);
    if (part === 'front') o.push(...[0, 1, 2, 3, 4].map(k => tw(k, `<circle cx="${f(56 + R() * 88)}" cy="${f(70 + R() * 90)}" r="${f(1.4 + R() * 1.4)}" fill="#FFF3B0"/>`)));
  }
  if (id === 'clock'){ // этап 6: циферблат за спиной, шестерёнки, карманные часы
    const gear = (x, y, r, c, n = 8) => `<g transform="translate(${f(x)} ${f(y)})"><path d="${Array.from({ length: n }, (_, k) => { const a = k / n * 6.283, b = a + 3.1416 / n; return `M${f(Math.cos(a - .18) * r)} ${f(Math.sin(a - .18) * r)} L${f(Math.cos(a - .12) * r * 1.3)} ${f(Math.sin(a - .12) * r * 1.3)} L${f(Math.cos(a + .12) * r * 1.3)} ${f(Math.sin(a + .12) * r * 1.3)} L${f(Math.cos(a + .18) * r)} ${f(Math.sin(a + .18) * r)}`; }).join(' ')}" ${st(c, 1.6)}/><circle r="${f(r)}" ${st(c, 1.8)}/><circle r="${f(r * .35)}" fill="${O}"/></g>`;
    if (part === 'back') o.push(`<circle cx="100" cy="100" r="84" ${st('#FFF6E0', 4)}/><circle cx="100" cy="100" r="76" fill="none" stroke="#D9B36A" stroke-width="3"/>`,
      ...Array.from({ length: 12 }, (_, k) => { const a = k * .5236; return `<path d="M${f(100 + Math.cos(a) * 68)} ${f(100 + Math.sin(a) * 68)} L${f(100 + Math.cos(a) * (k % 3 ? 62 : 56))} ${f(100 + Math.sin(a) * (k % 3 ? 62 : 56))}" stroke="${O}" stroke-width="${k % 3 ? 2.4 : 4}" stroke-linecap="round"/>`; }),
      `<path d="M100 100 L100 40 M100 100 L146 118" stroke="#B07A2A" stroke-width="5" stroke-linecap="round"/>`, gear(30, 52, 12, '#D9B36A'), gear(172, 150, 14, '#C9963F', 10), gear(168, 44, 8, '#E8C77A', 6),
      ...[0, 1, 2].map(k => tw(k, star4(40 + k * 60, 26 + (k % 2) * 140, 3.5, '#FFE08A', 1, '#B07A2A'))));
    if (part === 'body') o.push(gear(78, 150, 7, '#D9B36A', 7), gear(124, 160, 6, '#E8C77A', 6), `<path d="M88 132 Q100 144 112 132" fill="none" stroke="#E8C77A" stroke-width="2.6" stroke-dasharray="2 3" stroke-linecap="round"/>`);
    if (part === 'head') o.push(gear(118, 66, 5, '#E8C77A', 6));
    if (part === 'front') o.push(`<path d="M86 118 Q100 128 112 118" fill="none" stroke="#D9B36A" stroke-width="2.4" stroke-dasharray="3 2"/><circle cx="112" cy="124" r="9" ${st('#F5C04A', 2.4)}/><circle cx="112" cy="124" r="5.6" fill="#FFF6E0"/><path d="M112 124 V120 M112 124 H115" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/>`,
      `<path d="M84 48 L88 34 L94 42 L100 30 L106 42 L112 34 L116 48 Z" ${st('#E8C77A', 2.6)}/>`, gear(100, 42, 4, '#FFF3D0', 6));
  }
  if (id === 'forest'){ // этап 3: веточки-рожки, мох и листья
    const leaf = (x, y, a, c) => `<path transform="translate(${f(x)} ${f(y)}) rotate(${a})" d="M0 0 Q6 -8 0 -16 Q-6 -8 0 0 Z M0 -2 V-13" ${st(c, 1.6)}/>`;
    if (part === 'back') o.push(`<circle cx="100" cy="108" r="96" fill="#BFE3A8" opacity=".3"/>`, ...Array.from({ length: 10 }, (_, k) => { const a = k * .63 + R() * .3, r = 78 + R() * 20, y = 104 + Math.sin(a) * r * .9; return y > 170 ? '' : tw(k, leaf(100 + Math.cos(a) * r, y, (R() * 360) | 0, k % 2 ? '#7FB86A' : '#E8A04A')); }));
    if (part === 'body') o.push(`<path d="M70 140 q6 -6 12 0 q6 -6 12 0 M108 150 q6 -6 12 0 q6 -6 12 0" fill="none" stroke="#5E8E4A" stroke-width="3" stroke-linecap="round" opacity=".7"/>`, leaf(84, 164, -20, '#9ACD7A'), leaf(118, 170, 25, '#E8A04A'));
    if (part === 'head') o.push(`<path d="M80 72 q6 -4 10 0 M112 70 q6 -4 10 0" fill="none" stroke="#5E8E4A" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`);
    if (part === 'front') o.push(`<path d="M80 50 L72 24 M76 36 L66 30 M74 30 L80 20 M120 50 L128 24 M124 36 L134 30 M126 30 L120 20" fill="none" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M80 50 L72 24 M76 36 L66 30 M74 30 L80 20 M120 50 L128 24 M124 36 L134 30 M126 30 L120 20" fill="none" stroke="#A9825A" stroke-width="3" stroke-linecap="round"/>`, leaf(70, 26, -40, '#9ACD7A'), leaf(132, 28, 40, '#9ACD7A'));
  }
  if (id === 'snow'){
    // снежинка: три перекрещённые палочки с веточками; обводка — общий контур, внутри — белый
    const flake = (x, y, s, c = '#FFFFFF', w = 1) => { const arm = [0, 60, 120].map(a => `<path transform="rotate(${a})" d="M0 -8 V8 M-2.6 -5.4 L0 -3.2 L2.6 -5.4 M-2.6 5.4 L0 3.2 L2.6 5.4"/>`).join('');
      return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})" fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="${O}" stroke-width="${(3.4 * w / s).toFixed(2)}">${arm}</g><g stroke="${c}" stroke-width="${(1.7 * w / s).toFixed(2)}">${arm}</g></g>`; };
    if (part === 'back'){
      o.push(`<defs><radialGradient id="${P}frost" cx="50%" cy="46%" r="52%"><stop offset="0" stop-color="#DDEFFC"/><stop offset=".6" stop-color="#8DBFE8" stop-opacity=".85"/><stop offset="1" stop-color="#5E8FCB" stop-opacity="0"/></radialGradient></defs>`,
        `<circle cx="100" cy="106" r="102" fill="url(#${P}frost)"/>`,
        // метель: два витка позёмки медленно кружат вокруг кота
        `<g class="myrot"><path d="M100 18 A88 88 0 0 1 186 96" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".7" stroke-dasharray="26 10 6 12"/>` +
          `<path d="M100 194 A88 88 0 0 1 14 112" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".7" stroke-dasharray="26 10 6 12"/>` +
          `<path d="M30 52 A84 84 0 0 1 72 24" fill="none" stroke="#BFE0F7" stroke-width="3" stroke-linecap="round" opacity=".8"/><path d="M170 160 A84 84 0 0 1 128 188" fill="none" stroke="#BFE0F7" stroke-width="3" stroke-linecap="round" opacity=".8"/></g>`,
        ...Array.from({ length: 8 }, (_, k) => { const a = k * .785 + R() * .3, r = 80 + R() * 16, y = 104 + Math.sin(a) * r * .92; return y > 170 ? '' : tw(k, flake(100 + Math.cos(a) * r, y, .9 + R() * .6, k % 3 ? '#FFFFFF' : '#DDF0FF')); }));
      // сугроб у лап — контактная «тень» из снега
      o.push(`<ellipse cx="100" cy="190" rx="70" ry="10" fill="#FFFFFF" stroke="${O}" stroke-width="3"/><ellipse cx="86" cy="187" rx="30" ry="4" fill="#E3F1FC"/>`); }
    if (part === 'body' || part === 'head'){ const hd = part === 'head', y0 = hd ? 54 : 126, hh = hd ? 44 : 60;
      // иней: тонкие ледяные веточки и искорки по шерсти
      for (let i = 0; i < (hd ? 2 : 4); i++){ const x = 66 + R() * 68, y = y0 + R() * hh, a = (R() * 60 - 30) | 0;
        o.push(`<path transform="translate(${f(x)} ${f(y)}) rotate(${a})" d="M0 0 L12 -4 M5 -1.7 L8 -7 M5 -1.7 L9 2 M12 -4 L18 -3" fill="none" stroke="#9CC8EE" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>`); }
      for (let i = 0; i < (hd ? 5 : 9); i++) o.push(`<circle cx="${f(62 + R() * 76)}" cy="${f(y0 + R() * hh)}" r="${f(.8 + R() * 1.1)}" fill="#FFFFFF" opacity=".95"/>`);
      if (!hd) o.push(`<path d="M70 132 Q85 124 100 132 Q115 124 130 132" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".8"/>`); }
    if (part === 'front'){
      // ледяная диадема-сосульки и кружащие снежинки
      o.push(`<path d="M76 54 L82 40 L88 52 L94 32 L100 50 L106 32 L112 52 L118 40 L124 54 Q100 46 76 54 Z" ${st('#DDF0FF', 2.6)}/>`,
        `<path d="M94 34 L97 44 M106 34 L103 44" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/><circle cx="100" cy="51" r="2.8" ${st('#8FD3FF', 1.4)}/>`);
      for (let k = 0; k < 7; k++) o.push(`<g class="snf" style="animation-delay:${(-k * .61).toFixed(2)}s;animation-duration:${(3.4 + R() * 1.8).toFixed(2)}s">${flake(30 + k * 23 + R() * 8, 18 + R() * 40, .55 + R() * .35)}</g>`);
    }
  }
  return o.join(''); }
function fnvStr(s){ let h = 0x811c9dc5; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
/** Особый вид кота: { tier, aura, acc, eye, fur, col, anim } — только по фенотипу, seed и редкости (которая тоже только по фенотипу). */
function rareFx(ph, seed, tier){
  if (tier !== 'rare' && tier !== 'legendary') return null;
  const R = mulberry32(((seed >>> 0) ^ fnvStr(GENE_IDS.map(g => ph[g]).join('|')) ^ 0xA9A9A9) >>> 0), pick = a => a[(R() * a.length) | 0];
  const wpick = (tab, ban = []) => { const ks = Object.keys(tab).filter(k => !ban.includes(k)); let t = ks.reduce((n, k) => n + (tab[k].w || 1), 0), r = R() * t;
    for (const k of ks){ r -= tab[k].w || 1; if (r < 0) return k; } return ks[ks.length - 1]; };
  // причины редкости (только видимое): мутации, сочетания, порода
  // порядок важности: легендарные мутации → порода → другие мутации → сочетания → остальное
  const linked = {}, order = [], keys = [], br = Genetics.breedOf(ph), info = g => Genetics.phenoInfo(g, ph[g]) || {};
  for (const g of GENE_IDS) if (info(g).mutant && info(g).rarity === 'legendary') keys.push(g + ':' + ph[g]);
  if (br) keys.push('breed:' + br.id);
  for (const g of GENE_IDS) if (info(g).mutant && info(g).rarity !== 'legendary') keys.push(g + ':' + ph[g]);
  for (const c of RARITY.combos) if (Object.entries(c.need).every(([g, v]) => ph[g] === v)) keys.push('combo:' + c.name);
  for (const g of GENE_IDS) if (!info(g).mutant) keys.push(g + ':' + ph[g]);
  for (const k of keys){ const L = RARE_FX.link[k]; if (L) for (const s in L) if (!linked[s]){ linked[s] = L[s]; order.push(s); } }
  const special = ['ribbons', 'mark', 'constellation'], fx = { tier, aura:null, acc:null, eye:null, fur:null };
  if (tier === 'rare'){ // один тонкий эффект: связанный с причиной редкости, если он есть
    if (order.length){ const s = order[0]; fx[s] = linked[s]; }
    else { const s = pick(['aura', 'aura', 'acc', 'eye', 'fur']); fx[s] = s === 'acc' ? pick(['bow', 'bowtie', 'medal', 'flowers', 'scarf', 'tiara']) : wpick(RARE_FX[s], special); }
  } else { // легендарный: аура всегда + ещё 1–2 эффекта; корона — только у части котов
    Object.assign(fx, linked);
    if (!fx.aura) fx.aura = wpick(RARE_FX.aura);
    const target = R() < .5 ? 2 : 3, extra = ['acc', 'eye', 'fur'].filter(s => !fx[s]); let have = ['aura', 'acc', 'eye', 'fur'].filter(s => fx[s]).length;
    while (have < target && extra.length){ const s = extra.splice((R() * extra.length) | 0, 1)[0]; have++;
      fx[s] = s === 'acc' ? wpick(RARE_FX.acc, ['ribbons', ...(R() < .55 ? ['crown'] : [])]) : wpick(RARE_FX[s], special); }
  }
  // цвет ауры — под окрас и глаза, а не всегда золотой
  const C = COATS[ph.color] || COATS.gray, eye = EYE_COLORS[ph.eyes] || EYE_COLORS.amber;
  fx.col = pick([eye, hsl(C.h, Math.min(75, C.s + 25), 78), hsl((C.h + 150 + R() * 60) % 360, 62, 76)]);
  fx.anim = tier === 'legendary';
  return fx;
}
/** Подпись особого вида для карточки (только названия эффектов). */
function rareFxNames(fx){ if (!fx) return []; return ['aura', 'acc', 'eye', 'fur'].filter(s => fx[s]).map(s => RARE_FX[s][fx[s]].name); }
const hsl = (h, s, l) => `hsl(${h.toFixed(1)} ${s.toFixed(1)}% ${l.toFixed(1)}%)`;
function coatColors(color, R){
  const c = COATS[color] || COATS.gray, dh = R() * 10 - 5, dl = R() * 8 - 4;
  const L = Math.min(90, Math.max(22, c.l + dl));
  const shade = c.shade ? hsl(c.shade[0] + dh * .5, c.shade[1], c.shade[2] + dl * .5) : hsl(c.h + dh, c.s, Math.max(18, L - 17));
  const light = c.light ? hsl(c.light[0] + dh * .5, c.light[1], c.light[2]) : hsl(c.h + dh, Math.min(c.s, 35), Math.min(95, Math.max(L + 24, 82)));
  return { base: hsl(c.h + dh, c.s, L), shade, light };
}
