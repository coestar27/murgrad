/* Дополнение 2 (А9): особый вид редких и легендарных котов. Вместо «общего набора» (корона + золотой круг + золотые глаза у всех)
   каждому коту выбирается своё сочетание из пула — детерминированно по ФЕНОТИПУ и seed (у друга после обмена — то же самое,
   скрытые гены не участвуют). Если кот редкий из-за мутации, породы или сочетания — эффект подчёркивает именно это (link).
   Редкий — один тонкий эффект; легендарный — 2–3 эффекта и мягкая анимация. Чтобы добавить эффект — строка в таблице + рисунок в fxDraw. */
const RARE_FX = {
  aura: { halo:{ name:'Мягкий ореол' }, petals:{ name:'Лепестки' }, bubbles:{ name:'Пузырьки' }, snow:{ name:'Снежинки' }, fireflies:{ name:'Светлячки' },
    notes:{ name:'Нотки' }, leaves:{ name:'Листья' }, rainbow:{ name:'Радуга' }, moonlight:{ name:'Лунный свет' }, embers:{ name:'Тёплые угольки' },
    stars:{ name:'Звёздная аура' }, clouds:{ name:'Облачка' } },
  acc: { crown:{ name:'Корона' }, tiara:{ name:'Тиара' }, laurel:{ name:'Лавровый венок' }, flowers:{ name:'Цветочный венок' }, scarf:{ name:'Шарф' },
    cape:{ name:'Плащ' }, bowtie:{ name:'Бабочка' }, monocle:{ name:'Монокль' }, medal:{ name:'Медальон' }, bow:{ name:'Бант' }, ribbons:{ name:'Ленточки на хвостах' } },
  eye: { glint:{ name:'Блик-звёздочка' }, glow:{ name:'Свечение в цвет глаз' }, iris:{ name:'Переливающаяся радужка' }, starpupil:{ name:'Звёздные зрачки', w:.35 },
    goldring:{ name:'Золотая обводка', w:.5 }, mark:{ name:'Сияющий знак на лбу' } },
  fur: { shimmer:{ name:'Лёгкое мерцание' }, glitter:{ name:'Блёстки по узору' }, sheen:{ name:'Переливы' }, constellation:{ name:'Созвездия в шерсти' } },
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
  star: { name:'Звёздный Странник', level:5, look:{ color:'black', fur:'long', ears:'tufted', eyes:'amber', tail:'long', pattern:'solid' }, seed:50501, char:'dreamer',
    coat:{ base:[236, 42, 26], shade:[262, 48, 16], light:[226, 40, 44] }, starEyes:true, grants:['see'], sound:'star',
    ability:'Видит все потайные ходы на поле — как третий глаз.', desc:'Тёмно-синий мех, в котором мерцают созвездия и туманности. Говорят, он пришёл по Млечному Пути пешком.' },
  moon: { name:'Лунный Страж', level:10, look:{ color:'silver', fur:'long', ears:'pointy', eyes:'blue', tail:'long', pattern:'solid' }, seed:51002, char:'proud',
    coat:{ base:[214, 36, 90], shade:[226, 34, 74], light:[196, 80, 97] }, grants:['sneak'], sound:'moon',
    ability:'Рядом с ним сторожа не просыпаются: он ступает тише лунного света.', desc:'Перламутровый, с полумесяцем-диадемой и светящимися узорами. Ночью в городе мягко сияет.' },
  phoenix: { name:'Огненный Феникс', level:15, look:{ color:'orange', fur:'long', ears:'pointy', eyes:'amber', tail:'bob', pattern:'solid' }, seed:51503, char:'proud',
    coat:{ base:[28, 88, 60], shade:[12, 82, 50], light:[44, 95, 80] }, grants:['smother', 'warm', 'jump2'], sound:'phoenix',
    ability:'Тушит свечи, греет тесто и умеет двойной прыжок.', desc:'Рыже-золотой, с хвостом из перьев пламени. Тёплый, как печка, и такой же уютный.' },
  sea: { name:'Морской Царь', level:20, look:{ color:'blue', fur:'short', ears:'round', eyes:'green', tail:'bob', pattern:'solid' }, seed:52004, char:'calm',
    coat:{ base:[176, 46, 56], shade:[188, 52, 38], light:[170, 50, 82] }, grants:['swim'], sound:'sea', fish:{ zone:.16, leg:2 },
    ability:'Плавает. На рыбалке у него самая широкая зона, а легендарная рыба клюёт вдвое чаще.', desc:'Бирюзовый, в чешуйках, с хвостом-плавником и жемчужным воротником. Рыбы зовут его «ваше величество».' },
  sakura: { name:'Сакура', level:25, look:{ color:'cream', fur:'long', ears:'round', eyes:'green', tail:'long', pattern:'solid' }, seed:52505, char:'calm',
    coat:{ base:[350, 62, 88], shade:[342, 50, 76], light:[20, 80, 96] }, grants:['search'], sound:'sakura', care:.1,
    ability:'Друзья рядом с ней всегда мирятся. Весь дом ухоженнее и веселее: +10% монет за заказы.', desc:'Нежно-розовая, в цветах; вокруг медленно кружатся лепестки. Пахнет весной даже в декабре.' },
  /* Дополнение 3: зимний мифический кот. Не за уровень, а за подарки под ёлкой в праздничный сезон (20.12–14.01):
     gifts — сколько подарков забрать за сезон (не подряд, без серий). Не успел — придёт следующей зимой. Один раз на игрока. */
  snow: { name:'Снежный Вихрь', level:0, gifts:5, look:{ color:'white', fur:'long', ears:'tufted', eyes:'blue', tail:'long', pattern:'solid' }, seed:53006, char:'calm',
    coat:{ base:[204, 52, 93], shade:[212, 40, 80], light:[196, 90, 99] }, grants:['smother', 'sneak'], sound:'snow', winterCare:.05,
    ability:'Зимой с ним в доме уютнее: в праздничный сезон +5% монет за заказы. Ступает тихо, как снег, и умеет накрыть свечу пушистым сугробом.',
    desc:'Белоснежный, в инее, с ледяными кисточками на ушах; вокруг него всегда кружит лёгкая метель.',
    story:'Каждую зиму над Мурградом проходит первая метель. Старики говорят, это Снежный Вихрь ищет дом, где под ёлкой не забывают о подарках. В этот раз он постучал в твою дверь.' },
};
const MYTH_IDS = Object.keys(MYTHS);
/** Мифические коты за уровни династии (Снежный Вихрь приходит иначе — за подарки под ёлкой). */
const DYN_MYTH_IDS = MYTH_IDS.filter(id => MYTHS[id].level > 0);
/** Откуда приходит мифический кот — одной строкой для подписи («уровень 5» / «зимой, 5 подарков под ёлкой»). */
function mythWhen(id, long){ const M = MYTHS[id]; if (!M) return '';
  if (M.level > 0) return long ? `награда за уровень династии ${M.level}` : `уровень ${M.level}`;
  return long ? `зимний гость: ${M.gifts} подарков под ёлкой за праздничный сезон` : `зимой, ${M.gifts} подарков под ёлкой`; }

/* Дополнение 2 (Б4): «Путеводитель по Мурграду». Все тексты — здесь; новое здание или механика = новая строка в таблице.
   Здания: статья целиком — после первого посещения; закрытое или непосещённое — силуэт и тизер.
   Без спойлеров: ни решений головоломок, ни точных условий редких пород, ни облика мифических котов до получения. */
const GUIDE_BUILDINGS = {
  library:{ icon:'📚', teaser:'Здесь очень тихо. Подозрительно тихо.',
    text:'Самое тихое место Мурграда. Книги стоят на полках так высоко, что достать их могут только коты — и то если сторож не проснётся.',
    does:['заказы-головоломки: добыть нужную книгу', 'работа для котов', 'заказы на разведение от жителей'],
    traits:'Выручат тихие и любопытные коты, ловкие прыгуны и пушистые (свечи тут не любят пух).' },
  port:{ icon:'⚓', teaser:'Пахнет рыбой, морем и приключениями.',
    text:'Капитан Чайкин руководит портом с мостика, а крысы — из трюма. Кто кого, решают коты.',
    does:['головоломки: переловить крыс', 'рыбалка на причале', 'работа для котов'],
    traits:'В порту выручат ловкие и водоплавающие, а громкий «МЯУ» гоняет крыс по линии.' },
  bakery:{ icon:'🥐', teaser:'Из трубы идёт тёплый запах булочек.',
    text:'Пекарь Пышкин печёт с четырёх утра. Тесто капризное: подходит только в тепле и под присмотром.',
    does:['головоломки: поднять тесто у печки', 'работа для котов'],
    traits:'Пригодятся пушистые и тёплые коты, а сильные двигают мешки с мукой.' },
  vet:{ icon:'🩺', teaser:'За дверью кто-то мурлычет в стетоскоп.',
    text:'Доктор Мурлыкина лечит всех, даже тех, кто здоров. Особенно их.',
    does:['ветеринар в карточке кота: точно узнать, какие варианты гена носит кот (за монеты)', 'работа для котов', 'заказы на разведение'],
    traits:'Работать сюда подойдёт любой спокойный кот.' },
  market:{ icon:'🧺', teaser:'Шум, гам и запах свежей сметаны.',
    text:'Торговка Сметанкина знает цену всему. Коты — бесценны, но прилавки сами себя не разложат.',
    does:['головоломки: разложить товары по прилавкам', 'продажа улова', 'работа для котов'],
    traits:'Сильные коты носят по два товара, ловкие перепрыгивают ящики, громкие отвлекают сторожа.' },
  post:{ icon:'✉️', teaser:'Почтальон что-то бормочет про посылки.',
    text:'Почтмейстер Конвертов доставит письмо куда угодно. Иногда даже туда, куда нужно.',
    does:['открытки в сумке почтальона', 'работа для котов'],
    traits:'Подойдёт любой кот, но любопытные дольше роются в сумке.' },
  park:{ icon:'⛲', teaser:'За оградой журчит фонтан.',
    text:'Садовник Липкин подстригает кусты в форме котов. Коты считают это знаком уважения.',
    does:['рыбалка у пруда', 'работа для котов'],
    traits:'У пруда пригодятся водоплавающие и тихие коты.' },
  cafe:{ icon:'☕', teaser:'Кто-то внутри очень громко взбивает сливки.',
    text:'Бариста Пенкин варит кофе с пенкой в виде лапки. За дальним столиком всегда кто-то играет в «Кошачьи сокровища».',
    does:['мини-игра «Кошачьи сокровища» (три в ряд)', 'работа для котов'],
    traits:'Работать в кафе подойдут общительные коты.' },
  salon:{ icon:'✂️', teaser:'Оттуда выходят очень пушистые коты.',
    text:'Мастерица Расчёскина знает подход к любой шерсти. Даже к той, что против.',
    does:['уход за котом: мытьё, расчёсывание, бантики', 'работа для котов'],
    traits:'Ухоженные коты на время лучше работают в головоломках.' },
  fish:{ icon:'🐟', teaser:'Над дверью качается деревянная рыба.',
    text:'Рыбак Окуньков покупает улов по честной цене и рассказывает нечестные истории о том, кто сорвался.',
    does:['продажа улова', 'работа для котов'],
    traits:'Рыбу ловят на причале и у пруда, а продают здесь.' },
  casino:{ icon:'🎰', teaser:'Мигают огоньки. Кто-то кричит «джекпот!».',
    text:'Казино «Мурлюкс»: колесо фортуны и слот-автомат. Все шансы честно написаны на экране.',
    does:['колесо фортуны (бесплатное вращение раз в день)', 'слот-автомат', 'работа для котов'],
    traits:'Удача не зависит от кота. Совсем.' },
  townhall:{ icon:'🏛️', teaser:'На башне тикают большие часы.',
    text:'Мэр Усатов правит городом с мудростью и усами. Ратуша — сердце Мурграда.',
    does:['важные заказы от мэра', 'работа для котов'],
    traits:'Мэр ценит красивых и редких котов.' },
};
const GUIDE_SYSTEMS = {
  home:{ icon:'🏠', title:'Дом и комнаты', text:'В каждой комнате — свои спальные места. Новые комнаты открываются за заказы и монеты, а декор из магазина можно расставлять по полу («Обустроить»). Пенсионеры сидят у окна и мест не занимают, а мифические коты живут в тронном зале.' },
  care:{ icon:'🫧', title:'Уход', text:'В салоне груминга кота можно помыть, расчесать и нарядить. Ухоженный кот какое-то время работает лучше. Котов можно гладить и угощать — им приятно, тебе тоже.' },
  vet:{ icon:'🩺', title:'Ветеринар и блокнот', need:'vet', text:'Внешность видна сразу, а скрытые варианты генов — нет. Ветеринар за монеты точно показывает, что кот носит в одном гене. Догадки можно записывать в блокнот, а честный предпросмотр пары подскажет шансы котят.' },
  fishing:{ icon:'🎣', title:'Рыбалка', need:'port', text:'Рыбачить можно на причале в порту и у пруда в парке. Дождись поклёвки, подсекай и держи рыбу в зелёной зоне. Водоплавающие коты расширяют зону, тихие ускоряют поклёвку, ловкие успокаивают рыбу. Улов продаётся в рыбной лавке и на рынке, а первая рыба каждого вида попадает в Котопедию.' },
  match:{ icon:'💎', title:'«Кошачьи сокровища»', need:'cafe', text:'Меняй местами соседние сокровища, собирай три и больше в ряд. Четыре в ряд дают «лучик», пять — «бомбу», уголок — «взрыв». Ходы не кончаются: если ходов нет, поле перемешивается само. За уровни — монеты и иногда декор, а котам — немного отдыха.' },
  casino:{ icon:'🎰', title:'Казино: честные шансы', need:'casino', text:'В казино всё честно: шансы колеса и слота показаны прямо на экране и совпадают с настоящими. Колесо раз в день крутится бесплатно. Казино — развлечение, а не заработок: в среднем оно возвращает меньше, чем берёт.', odds:true },
  dynasty:{ icon:'👑', title:'Уровень династии', text:'Опыт династии дают заказы (и особенно звёзды), котята, открытия в Котопедии, новые рыбы, рекорды «Сокровищ» и статьи путеводителя. Уровень виден в шапке под названием города. На некоторых уровнях в династию приходит мифический кот — по одному на игрока. А один особенный гость приходит только зимой — к тем, кто не забывает заглядывать под ёлку.', myths:true },
  trade:{ icon:'🤝', title:'Обмен котами', text:'Котом можно поделиться: игра сделает код, который друг вставит у себя («Принять кота от друга»). Кот приедет в гости, а от него можно получить котят. Хозяин и линия друга сохраняются в родословной.' },
  album:{ icon:'📖', title:'Летопись династии', text:'Летопись сама записывает важные события: новых котов, открытия, мутации, уровни династии и первые уловы. Любую запись можно сохранить картинкой.' },
  strays:{ icon:'🐾', title:'Бродячие коты', text:'Примерно раз в полдня в городе появляются один-два бродяги. Их можно приютить, если дома есть место. Иногда за заказ жители приводят особенного бродягу.' },
};
const GUIDE_IDS = [...Object.keys(GUIDE_BUILDINGS).map(b => 'b:' + b), ...Object.keys(GUIDE_SYSTEMS).map(s => 's:' + s)];
/** Слои мифического облика. H — помощники drawCat (O, st, star4, col, P), ex/ey — центр глаза для 'eyeback'. */
/* Доработка: «величие» мифических котов — богаче легендарных: двойное размытое свечение, медленно вращающиеся лучи,
   орбита из искр, поднимающиеся частицы и мерцающие звёзды спереди. Цвета — свои у каждого кота (MYTH_GLOW). */
const MYTH_GLOW = { star:['#B39BFF', '#3B5BD6', '#FFE08A'], moon:['#FFFFFF', '#8FD3FF', '#D8F8FF'], phoenix:['#FFD36B', '#F0643B', '#FFB347'],
  sea:['#C8F7FF', '#2FA3C9', '#EFFFFF'], sakura:['#FFE8F0', '#F28FB0', '#FFFFFF'], snow:['#F4FBFF', '#7FB8E6', '#FFFFFF'] };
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
