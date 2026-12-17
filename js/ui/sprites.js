/** Кот-спрайт для комнаты и города: вложенный SVG drawCat, стоящий «ногами» в точке (x, y). Только числа и таблицы — без текста игрока. */
/* Волна 1: позы котов в комнате → CSS-классы спрайта (позы — только transform). */
const CAT_POSE_CLS = { curl:'sleep curl', bat:'play bat', hide:'hide', perch:'perch', watch:'watch', sill:'sill perch', groom:'groom', stretch:'stretch', sit:'sit' };
function catSprite(cat, x, y, w, cls = '', flip = false, place = 'room'){
  const v = playerView(cat), h = w * 212 / 220, q = cat.quirk, k = w / 58;
  let svg = drawCat(v.pheno, v.seed, { char: v.char, rarity: v.rarity.tier, acc: cat.acc, groomed: Cats.groomed(cat), hol: cat.hol && Holiday.on() ? cat.hol : undefined });
  // причуды в поведении (дополнение 1): носок в зубах, рыбка, мысли вслух, «собака» виляет хвостом, охота на шнурки, зонтик от дождя
  const sleeping = cls.includes('sleep'); let extra = '', ex2 = '';
  if (q === QUIRK_FX.socks && !sleeping) extra += `<g transform="translate(${(2 * k).toFixed(1)} ${(-h * .41).toFixed(1)}) scale(${k.toFixed(2)})"><path d="M-2 -2 H8 V8 Q8 14 14 14 V20 H4 Q-2 20 -2 12 Z" fill="#fff" stroke="#2B1F35" stroke-width="2.4" stroke-linejoin="round"/><path d="M-2 2 H8 M-2 6 H8" stroke="#E86A86" stroke-width="2"/></g>`;
  if (q === QUIRK_FX.fish && !sleeping) extra += `<g transform="translate(${(w * .26).toFixed(1)} -3) scale(${k.toFixed(2)})"><path d="M-8 0 Q0 -7 8 0 Q0 7 -8 0 Z M8 0 L14 -5 L14 5 Z" fill="#8FC9E8" stroke="#2B1F35" stroke-width="2.2" stroke-linejoin="round"/><circle cx="-4" cy="-1" r="1.3" fill="#2B1F35"/></g>`;
  if (q === QUIRK_FX.thinks && !sleeping) ex2 += `<g class="think" transform="translate(${(w * .3).toFixed(1)} ${(-h * .98).toFixed(1)})"><circle cx="-6" cy="10" r="2.2" fill="#fff" stroke="#2B1F35" stroke-width="1.6"/><rect x="-6" y="-8" width="22" height="14" rx="7" fill="#fff" stroke="#2B1F35" stroke-width="2"/><text x="5" y="3" text-anchor="middle" font-size="10" font-weight="900" fill="#5B4BC4">?!</text></g>`;
  if (q === QUIRK_FX.water && place === 'town' && Town.raining()) ex2 += `<g transform="translate(0 ${(-h * .98).toFixed(1)}) scale(${k.toFixed(2)})"><path d="M-22 0 Q0 -22 22 0 Z" fill="#E86A86" stroke="#2B1F35" stroke-width="2.6" stroke-linejoin="round"/><path d="M0 0 V26 q0 5 -5 4" fill="none" stroke="#2B1F35" stroke-width="2.6" stroke-linecap="round"/></g>`;
  if (q === QUIRK_FX.dog) cls += ' q-dog'; if (q === QUIRK_FX.laces && !sleeping) cls += ' q-pounce';
  if (cls.includes('sleep')) svg = svg.replace('class="blink" style="display:none"', 'class="shut"');
  svg = svg.replace('<svg ', `<svg x="${(-w / 2).toFixed(1)}" y="${(-h * .962).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" `);
  const zz = cls.includes('sleep') ? `<text class="zz" x="${(w * .18).toFixed(1)}" y="${(-h * .8).toFixed(1)}">z</text>` : '';
  const shade = Art.contact(0, -1, w * (sleeping ? .42 : .34), w * .1, .9); // Art: кот стоит на полу, а не висит над ним
  return `<g class="sprite ${cls}" data-id="${cat.id}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${shade}<g class="flip"${flip ? ' transform="scale(-1 1)"' : ''}><g class="hop"><g class="pose"><g class="br">${svg}${extra}</g></g></g></g>${zz}${ex2}</g>`;
}

/* Карта Мурграда (вид сверху, 360×400). Цвета земли, дорог, воды и окон — из переменных времени суток. */
/* Интерьеры зданий (дополнение 1). У пяти ключевых — 4–6 интерактивных предметов, хозяин и работники; у остальных — 1–2 шутки.
   Каждый предмет: k — id, a — анимация (drop, spin, swing, puff, shake, glow, hop), say — реплики, sfx — звук. */
const OWNERS = {
  library:{ name:Tr('Сова Ухоух'), c:'#A98B6A', ear:'tuft', beak:true, specs:true, story:Tr('Сова Ухоух служит в библиотеке сорок лет и помнит каждую книгу. Особенно те, что уронили коты.'), hi:[Tr('Шшш… Тут читают.'), Tr('Котики, только не на «Войну и мир»!')] },
  bakery:{ name:Tr('Мишка Крендель'), c:'#E0B07A', ear:'round', hat:'chef', story:Tr('Мишка Крендель встаёт в четыре утра. Коты — в четыре ноль одну: проверить, что он встал.'), hi:[Tr('Булочки сегодня особенно пышные.'), Tr('Кто съел крендель? Хотя ладно, я.')] },
  port:{ name:Tr('Альбатрос-капитан'), c:'#F3F0F7', ear:'none', beak:true, hat:'cap', story:Tr('Альбатрос-капитан обошёл все моря Мурграда. Их два. Он обошёл их много раз.'), hi:[Tr('Свистать всех котов наверх!'), Tr('Крысы? Где крысы?! А, это кот.')] },
  market:{ name:Tr('Коровка Ряженка'), c:'#F7F1E3', ear:'round', bow:true, story:Tr('Коровка Ряженка знает цену всему. Кроме котов: они, говорит, бесценны.'), hi:[Tr('Свежее, всё свежее!'), Tr('Кот на прилавке — к хорошей торговле.')] },
  salon:{ name:Tr('Болонка Чёлка'), c:'#EED6F0', ear:'round', bow:true, story:Tr('Болонка Чёлка однажды расчесала кота так, что он улетел. Недалеко, но красиво.'), hi:[Tr('Сделаем из вашего кота звезду!'), Tr('Шерсть к шерсти, бантик к бантику.')] },
  vet:{ name:Tr('Зайчиха Пилюлька'), c:'#FFFFFF', ear:'pointy', specs:true, story:Tr('Зайчиха Пилюлька лечит всех, кто мурчит. Остальных — тоже, но с подозрением.'), hi:[Tr('На что жалуемся? На всё? Как обычно.')] },
  post:{ name:Tr('Голубь Штемпель'), c:'#A79FB5', ear:'round', hat:'cap', story:Tr('Голубь Штемпель мечтает доставить письмо вовремя. Пока коты спят на сумках, это мечта.'), hi:[Tr('Вам письмо! Шучу. Пока нет.')] },
  cafe:{ name:Tr('Ослик Латте'), c:'#8C82A3', ear:'pointy', story:Tr('Ослик Латте рисует на пенке котиков. Коты считают это портретами и требуют гонорар.'), hi:[Tr('Сливки? Сливки со сливками?')] },
  fish:{ name:Tr('Пингвин Окунёк'), c:'#B98F62', ear:'round', hat:'cap', story:Tr('Пингвин Окунёк поймал однажды рыбу размером с кота. Кот был против сравнения.'), hi:[Tr('Рыба свежая, коты довольные.')] },
  townhall:{ name:Tr('Морж Усатик'), c:'#9C8C7C', ear:'round', hat:'top', mous:true, story:Tr('Морж Усатик правит городом уже десять лет. Злые языки говорят, что правит кот в его кресле.'), hi:[Tr('Мурград — город для котов. И немного для нас.')] },
  park:{ name:Tr('Лягушонок Лопушок'), c:'#6E6480', ear:'none', hat:'cap', story:Tr('Лягушонок Лопушок сажает цветы. Коты их пересаживают. Садовник считает это помощью.'), hi:[Tr('Не копайте клумбы. Ну хотя бы не все.')] },
  casino:{ name:Tr('Лис Фокус'), c:'#F08A4B', ear:'pointy', hat:'top', story:Tr('Лис Фокус честен как часы. Часы в казино, правда, тоже мигают.'), hi:[Tr('Игровые монеты, настоящие мурчания.')] },
};
/** Житель-хозяин: круглый мультяшный зверёк (уши, клюв, очки, шапка — по описанию). */
function ownerSvg(o, x, y){ const O = THEME.outline, st = `stroke="${O}" stroke-width="3" stroke-linejoin="round"`;
  let s = `<g class="iobj owner" data-k="owner" data-a="hop"><ellipse cx="${x}" cy="${y + 52}" rx="24" ry="5" fill="#2B1F35" opacity=".15"/><path d="M${x - 22} ${y + 50} q0 -38 22 -38 q22 0 22 38 z" fill="${o.c}" ${st}/><ellipse cx="${x}" cy="${y + 38}" rx="12" ry="10" fill="#FFF8E6" opacity=".7"/>`;
  if (o.ear === 'round') s += `<circle cx="${x - 14}" cy="${y - 10}" r="7" fill="${o.c}" ${st}/><circle cx="${x + 14}" cy="${y - 10}" r="7" fill="${o.c}" ${st}/>`;
  if (o.ear === 'pointy') s += `<path d="M${x - 18} ${y - 4} l2 -18 l12 10 z M${x + 18} ${y - 4} l-2 -18 l-12 10 z" fill="${o.c}" ${st}/>`;
  if (o.ear === 'tuft') s += `<path d="M${x - 16} ${y - 8} l-4 -14 l12 8 z M${x + 16} ${y - 8} l4 -14 l-12 8 z" fill="${o.c}" ${st}/>`;
  s += `<circle cx="${x}" cy="${y + 2}" r="19" fill="${o.c}" ${st}/><circle cx="${x - 7}" cy="${y}" r="3" fill="${O}"/><circle cx="${x + 7}" cy="${y}" r="3" fill="${O}"/>`;
  s += o.beak ? `<path d="M${x - 4} ${y + 6} l4 6 l4 -6 z" fill="#F5C04A" stroke="${O}" stroke-width="2"/>` : `<ellipse cx="${x}" cy="${y + 8}" rx="3" ry="2" fill="#E86A86"/><path d="M${x - 4} ${y + 12} q4 3 8 0" stroke="${O}" stroke-width="2" fill="none"/>`;
  if (o.specs) s += `<circle cx="${x - 7}" cy="${y}" r="6" fill="none" stroke="${O}" stroke-width="2"/><circle cx="${x + 7}" cy="${y}" r="6" fill="none" stroke="${O}" stroke-width="2"/><path d="M${x - 1} ${y} h2" stroke="${O}" stroke-width="2"/>`;
  if (o.mous) s += `<path d="M${x - 2} ${y + 10} q-12 -2 -16 6 M${x + 2} ${y + 10} q12 -2 16 6" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if (o.bow) s += `<path d="M${x + 8} ${y - 16} l10 -6 v12 z M${x + 8} ${y - 16} l-10 -6 v12 z" fill="#E86A86" stroke="${O}" stroke-width="2"/>`;
  if (o.hat === 'chef') s += `<path d="M${x - 14} ${y - 12} h28 v-6 q8 -4 2 -12 q-4 -8 -12 -4 q-6 -6 -12 0 q-10 0 -8 10 z" fill="#fff" ${st}/>`;
  if (o.hat === 'cap') s += `<path d="M${x - 16} ${y - 10} q16 -16 32 0 z" fill="#2E2340" ${st}/><path d="M${x + 10} ${y - 10} h14" stroke="${O}" stroke-width="4" stroke-linecap="round"/><circle cx="${x}" cy="${y - 13}" r="2.5" fill="#F5C04A"/>`;
  if (o.hat === 'top') s += `<rect x="${x - 10}" y="${y - 36}" width="20" height="22" fill="#2E2340" ${st}/><path d="M${x - 16} ${y - 14} h32" stroke="${O}" stroke-width="4" stroke-linecap="round"/><path d="M${x - 10} ${y - 20} h20" stroke="#E86A86" stroke-width="3"/>`;
  return s + '</g>'; }
const INTERIORS = {
  library:{ wall:'#EEE9F6', floor:'#C98A4B', key:true, objs:[
      { k:'book', a:'drop', x:52, y:40, sfx:'soft', say:[Tr('Бум! С полки упала книга «Как приручить человека». Сова Ухоух делает вид, что не видела.'), Tr('Упала «Энциклопедия рыб». Кот-работник немедленно сел читать.')] },
      { k:'globe', a:'spin', x:150, y:96, sfx:'whoosh', say:[Tr('Глобус закрутился. Коты ищут страну, где всегда пятница и рыба.'), Tr('Стоп! Вот тут живут кошки-сфинксы. Брр, холодно же.')] },
      { k:'candle', a:'glow', x:206, y:110, sfx:'tick', say:[Tr('Свеча мигнула. В библиотеке свечи только «для атмосферы».')] },
      { k:'ladder', a:'shake', x:110, y:40, sfx:'step', say:[Tr('Лестница скрипнула. На верхней полке кто-то мурчит.')] },
      { k:'lamp', a:'glow', x:254, y:94, sfx:'blip', say:[Tr('Лампа с зелёным абажуром. Под ней лучше всего спится над книгой.')] } ] },
  bakery:{ wall:'#F7D3DC', floor:'#E9D2A8', key:true, objs:[
      { k:'oven', a:'glow', x:60, y:78, sfx:'woke', say:[Tr('Печка открылась — пахнет так, что все коты сели в ряд.'), Tr('Внутри подрумяниваются булочки. Работники следят. Очень внимательно.')] },
      { k:'buns', a:'puff', x:160, y:104, sfx:'purr', say:[Tr('Понюхать булки… м-м-м. Корица, ваниль и немножко кота.'), Tr('Одна булочка подозрительно надкусана. Улики указывают на усы.')] },
      { k:'bell', a:'swing', x:250, y:30, sfx:'chime', say:[Tr('Динь-динь! Колокольчик над дверью. Коты думают, что это их зовут обедать.')] },
      { k:'flour', a:'puff', x:40, y:130, sfx:'soft', say:[Tr('Пуф! Облако муки. Один из котов теперь «белый, временно».')] },
      { k:'pin', a:'shake', x:214, y:108, sfx:'tap', say:[Tr('Скалка покатилась. Работник ловко её поймал. Почти.')] } ] },
  port:{ wall:'#D6E6F0', floor:'#C98A4B', key:true, objs:[
      { k:'shipbell', a:'swing', x:70, y:40, sfx:'chime', say:[Tr('Бом! Корабельный колокол. Все крысы в округе нервно вздрогнули.')] },
      { k:'crate', a:'shake', x:150, y:130, sfx:'pop', say:[Tr('Из ящика выглянула крыса, увидела кота и сделала вид, что она — сухарь.'), Tr('В ящике сушёная рыба. Работники охраняют. Себя от рыбы — не очень.')] },
      { k:'buoy', a:'spin', x:240, y:50, sfx:'whoosh', say:[Tr('Спасательный круг. Водоплавающие коты считают его модным аксессуаром.')] },
      { k:'map', a:'glow', x:120, y:40, sfx:'tick', say:[Tr('Карта бухты. Крестиком отмечено: «тут вкусно».')] },
      { k:'net', a:'shake', x:212, y:104, sfx:'soft', say:[Tr('Сеть запуталась. Кот помогал распутывать. Теперь запутались вместе.')] } ] },
  market:{ wall:'#FFF1C9', floor:'#EFE3C8', key:true, objs:[
      { k:'scales', a:'shake', x:70, y:96, sfx:'tick', say:[Tr('Весы показывают: «один кот». Кот гордо слезает.'), Tr('Килограмм яблок и ещё немного кота.')] },
      { k:'apples', a:'drop', x:150, y:102, sfx:'pop', say:[Tr('Одно яблоко скатилось с пирамидки. Кот проводил его взглядом охотника.')] },
      { k:'cash', a:'shake', x:220, y:102, sfx:'coin', say:[Tr('Касса звякнула. Коровка Ряженка довольна: торговля идёт.')] },
      { k:'flag', a:'swing', x:120, y:30, sfx:'whoosh', say:[Tr('Флажки над рынком затрепетали. Кажется, будет ярмарка.')] },
      { k:'melon', a:'hop', x:40, y:126, sfx:'soft', say:[Tr('Арбуз. Похож на очень круглого полосатого кота. Но не мурчит.')] } ] },
  salon:{ wall:'#F7D3DC', floor:'#E8E3F0', key:true, objs:[
      { k:'tub', a:'puff', x:70, y:124, sfx:'splash', say:[Tr('Ванна с пеной. Пузыри лопаются, коты делают вид, что им всё равно.')] },
      { k:'mirror', a:'glow', x:160, y:46, sfx:'star', say:[Tr('Зеркало. Кот-работник любуется собой уже двадцать минут.')] },
      { k:'dryer', a:'shake', x:240, y:66, sfx:'whoosh', say:[Tr('Фен загудел. Пушистый кот на секунду стал вдвое пушистее.')] },
      { k:'bows', a:'swing', x:120, y:40, sfx:'chime', say:[Tr('Полка с бантиками: розовый, фиолетовый, мятный. Выбирать — не перевыбирать.')] } ] },
  vet:{ wall:'#E8F4FA', floor:'#FFFFFF', objs:[
      { k:'scales', a:'shake', x:90, y:132, sfx:'tick', say:[Tr('Весы для котов. Показывают «ровно один кот». Всегда.')] },
      { k:'steth', a:'glow', x:190, y:50, sfx:'purr', say:[Tr('Стетоскоп. Слышно только «мур-мур». Диагноз: доволен жизнью.')] } ], note:Tr('Ветеринар принимает прямо в карточке кота: кнопка «Вет» рядом с геном.') },
  post:{ wall:'#D6E6F0', floor:'#C98A4B', objs:[
      { k:'bag', a:'shake', x:90, y:130, sfx:'pop', say:[Tr('В почтовой сумке спит кот. Письма подождут.')] },
      { k:'stamp', a:'hop', x:200, y:100, sfx:'tap', say:[Tr('Штамп «Мурград». На каждом письме теперь отпечаток лапы. Нечаянно.')] } ] },
  cafe:{ wall:'#FFF1C9', floor:'#C98A4B', objs:[
      { k:'coffee', a:'puff', x:90, y:86, sfx:'soft', say:[Tr('Капучино для котов — это просто сливки. С пенкой. И с котом.')] },
      { k:'cake', a:'hop', x:190, y:102, sfx:'chime', say:[Tr('Торт «Мурчалка». Кусочек уже кто-то лизнул.')] } ] },
  fish:{ wall:'#E8F4FA', floor:'#D6E6F0', objs:[
      { k:'fish', a:'shake', x:130, y:96, sfx:'splash', say:[Tr('Рыба на льду подмигнула. Или показалось?')] },
      { k:'sign', a:'swing', x:200, y:40, sfx:'tick', say:[Tr('Табличка: «Котам — рыбу только с разрешения». Коты читать не умеют. Официально.')] } ] },
  townhall:{ wall:'#F3E6CC', floor:'#8C5A3C', objs:[
      { k:'chair', a:'hop', x:110, y:120, sfx:'purr', say:[Tr('Кресло мэра. В нём спит кот. Говорят, он и есть настоящий мэр.')] },
      { k:'portrait', a:'glow', x:200, y:40, sfx:'star', say:[Tr('Портрет основателя Мурграда — Кота Первого. Взгляд строгий, но голодный.')] } ] },
  park:{ wall:'#BFE3F5', floor:'#A9D98F', objs:[
      { k:'bench', a:'shake', x:110, y:110, sfx:'whoosh', say:[Tr('На скамейке голуби обсуждают котов. Шёпотом.')] },
      { k:'flowers', a:'hop', x:210, y:120, sfx:'chime', say:[Tr('Клумба. Лягушонок Лопушок просит: «Хотя бы не все цветы!»')] } ] },
  casino:{ wall:'#5B4BC4', floor:'#2E2340', objs:[
      { k:'lights', a:'glow', x:180, y:40, sfx:'star', say:[Tr('Лампочки мигают. Игровые монеты, без настоящих денег.')] } ] },
  houses:{ wall:'#FFF1C9', floor:'#C98A4B', objs:[
      { k:'window', a:'glow', x:120, y:50, sfx:'purr', say:[Tr('В окне бабушка вяжет носок. Кот ворует второй. Всё по плану.')] },
      { k:'pie', a:'puff', x:220, y:100, sfx:'soft', say:[Tr('Пирожок остывает на подоконнике. Ненадолго.')] } ] },
};
/** Картинка предмета интерьера (простые формы в стиле игры). */
function iobjArt(k, x, y){ const O = THEME.outline, st = (w = 2.5) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round"`;
  const A = {
    book:`<rect x="-9" y="-12" width="18" height="24" rx="2" fill="#E86A86" ${st()}/><path d="M-5 -6 h10 M-5 -1 h10" stroke="#fff" stroke-width="2"/>`,
    globe:`<path d="M0 18 v10 M-12 30 h24" ${st(3)}/><circle r="18" fill="#8FC9E8" ${st()}/><path d="M-10 -8 q6 -4 10 2 q4 6 -2 10 M6 6 q6 -2 8 4" fill="#3FA885" ${st(2)}/><path d="M-20 0 a20 20 0 0 1 40 0" fill="none" stroke="#C98A4B" stroke-width="3"/>`,
    candle:`<rect x="-5" y="-6" width="10" height="22" rx="2" fill="#fff" ${st()}/><path class="fl" d="M0 -22 q8 9 0 14 q-8 -5 0 -14z" fill="#F5C04A" stroke="#F08A4B" stroke-width="2"/>`,
    ladder:`<path d="M-12 -30 L-16 40 M12 -30 L16 40 M-14 -14 H14 M-15 4 H15 M-16 22 H16" stroke="#8A5A2E" stroke-width="4" stroke-linecap="round"/>`,
    lamp:`<path d="M0 -6 V30 M-10 32 h20" ${st(3)}/><path class="fl" d="M-16 -4 L-10 -20 H10 L16 -4 Z" fill="#3FA885" ${st()}/>`,
    oven:`<rect x="-36" y="-30" width="72" height="66" rx="8" fill="#C9693F" ${st()}/><path d="M-36 -18 h72" ${st(2)}/><rect class="fl" x="-22" y="-8" width="44" height="30" rx="14" fill="#2B1F35" ${st()}/><path d="M-12 12 q12 -10 24 0" stroke="#F5C04A" stroke-width="3" fill="none"/>`,
    buns:`<rect x="-30" y="4" width="60" height="6" rx="2" fill="#B07B55" ${st(2)}/><ellipse cx="-16" cy="0" rx="10" ry="7" fill="#E0A85E" ${st(2)}/><ellipse cx="2" cy="-1" rx="10" ry="8" fill="#F0C27A" ${st(2)}/><ellipse cx="19" cy="0" rx="9" ry="7" fill="#E0A85E" ${st(2)}/>`,
    bell:`<path d="M0 -12 V-4" ${st(2.5)}/><path d="M-10 10 q0 -16 10 -16 q10 0 10 16 z" fill="#F5C04A" ${st()}/><circle cy="12" r="3" fill="#F5C04A" ${st(1.5)}/>`,
    flour:`<path d="M-16 20 q-4 -24 4 -32 h24 q8 8 4 32 z" fill="#FFF8E6" ${st()}/><text y="8" text-anchor="middle" ${I18N.fitText(Tr(`МУКА`), 9, 26)} font-weight="900" fill="${O}">${Tr(`МУКА`)}</text>`,
    pin:`<rect x="-22" y="-5" width="44" height="10" rx="5" fill="#E0AF7E" ${st()}/><path d="M-30 0 h8 M22 0 h8" stroke="#8A5A2E" stroke-width="5" stroke-linecap="round"/>`,
    shipbell:`<path d="M-14 -14 h28" stroke="#8A5A2E" stroke-width="4"/><path d="M0 -14 v4" ${st(2.5)}/><path d="M-12 14 q0 -24 12 -24 q12 0 12 24 z" fill="#F5C04A" ${st()}/>`,
    crate:`<rect x="-22" y="-20" width="44" height="40" rx="3" fill="#C98F5E" ${st()}/><path d="M-22 -20 L22 20 M22 -20 L-22 20" stroke="#8A5A3C" stroke-width="2.5"/>`,
    buoy:`<circle r="18" fill="#fff" ${st()}/><circle r="8" fill="#D6E6F0" ${st(2)}/><path d="M0 -18 v10 M0 8 v10 M-18 0 h10 M8 0 h10" stroke="#E86A86" stroke-width="6"/>`,
    map:`<rect x="-26" y="-18" width="52" height="36" rx="3" fill="#FFF1C9" ${st()}/><path d="M-18 6 q10 -14 22 -4 q8 6 14 -6" stroke="#8FC9E8" stroke-width="4" fill="none"/><path d="M8 -8 l6 6 m0 -6 l-6 6" stroke="#E86A86" stroke-width="2.5"/>`,
    net:`<path d="M-24 -16 q24 14 48 0 l-6 30 q-18 8 -36 0 z" fill="none" stroke="#6E6480" stroke-width="2.5"/><path d="M-16 -8 l6 22 M0 -6 v24 M16 -8 l-6 22 M-20 4 h40" stroke="#6E6480" stroke-width="1.5"/>`,
    scales:`<path d="M0 -20 v34 M-16 18 h32" ${st(3)}/><path d="M-22 -16 h44" ${st(3)}/><path d="M-28 -16 l6 12 h-12 z M22 -16 l6 12 h-12 z" fill="#F5C04A" ${st(2)}/>`,
    apples:[[-12, 8], [0, 8], [12, 8], [-6, -2], [6, -2], [0, -12]].map(([ax, ay]) => `<circle cx="${ax}" cy="${ay}" r="6.5" fill="#E86A86" ${st(2)}/>`).join(''),
    cash:`<rect x="-18" y="-10" width="36" height="24" rx="4" fill="#5B4BC4" ${st()}/><rect x="-10" y="-20" width="20" height="10" rx="2" fill="#FFF8E6" ${st(2)}/><circle cx="8" cy="2" r="3" fill="#F5C04A"/>`,
    flag:`<path d="M-50 -6 Q0 10 50 -6" fill="none" stroke="${O}" stroke-width="2"/>` + [-40, -20, 0, 20, 40].map((fx, i) => `<path d="M${fx - 7} ${-4 + Math.abs(fx) / -10 + 5} h14 l-7 12 z" fill="${['#E86A86', '#F5C04A', '#3FA885', '#5B4BC4', '#F08A4B'][i]}" ${st(1.5)}/>`).join(''),
    melon:`<ellipse rx="20" ry="16" fill="#3FA885" ${st()}/><path d="M-8 -14 q-4 14 0 28 M4 -15 q4 15 0 30" stroke="#2B7A5E" stroke-width="3" fill="none"/>`,
    tub:`<path d="M-36 -4 h72 q0 30 -36 30 q-36 0 -36 -30 z" fill="#fff" ${st()}/><circle cx="-18" cy="-10" r="8" fill="#fff" stroke="#8FC9E8" stroke-width="2"/><circle cx="0" cy="-14" r="10" fill="#fff" stroke="#8FC9E8" stroke-width="2"/><circle cx="18" cy="-10" r="7" fill="#fff" stroke="#8FC9E8" stroke-width="2"/>`,
    mirror:`<ellipse rx="22" ry="28" fill="#CFE8F7" ${st(3)}/><path d="M-8 -14 l8 -6 M-4 -2 l12 -10" stroke="#fff" stroke-width="3"/>`,
    dryer:`<path d="M-16 -8 h22 a8 8 0 0 1 0 16 h-22 z" fill="#E86A86" ${st()}/><path d="M-4 8 v16" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M-24 -4 h-6 M-24 4 h-6" stroke="#8FC9E8" stroke-width="2.5"/>`,
    bows:`<rect x="-30" y="6" width="60" height="5" fill="#C98A4B" ${st(2)}/>` + [-18, 0, 18].map((bx, i) => `<path d="M${bx} 0 l-8 -5 v10 z M${bx} 0 l8 -5 v10 z" fill="${['#E86A86', '#5B4BC4', '#3FA885'][i]}" ${st(1.5)}/>`).join(''),
    steth:`<path d="M-10 -14 q-4 24 10 24 q14 0 10 -24" fill="none" stroke="#6E6480" stroke-width="3"/><circle cx="0" cy="18" r="6" fill="#8FC9E8" ${st(2)}/>`,
    bag:`<path d="M-20 -10 h40 l-4 30 h-32 z" fill="#B96B4A" ${st()}/><path d="M-14 -10 q14 -18 28 0" fill="none" ${st(2.5)}/><rect x="-8" y="-2" width="16" height="10" fill="#fff" ${st(1.5)}/>`,
    stamp:`<rect x="-10" y="-4" width="20" height="14" rx="2" fill="#E86A86" ${st()}/><path d="M0 -4 v-12" stroke="#8A5A2E" stroke-width="5" stroke-linecap="round"/>`,
    coffee:`<rect x="-26" y="-26" width="52" height="52" rx="6" fill="#8C82A3" ${st()}/><path d="M-8 10 h16 v10 h-16 z" fill="#fff" ${st(2)}/><circle cx="0" cy="-10" r="6" fill="#F5C04A" ${st(2)}/>`,
    cake:`<path d="M-20 10 v-14 h40 v14 z" fill="#F7D3DC" ${st()}/><path d="M-20 -4 q5 6 10 0 q5 6 10 0 q5 6 10 0 q5 6 10 0" fill="#fff" ${st(2)}/><circle cy="-10" r="4" fill="#E86A86" ${st(1.5)}/>`,
    fish:`<rect x="-30" y="6" width="60" height="8" rx="2" fill="#E8F4FA" ${st(2)}/><path d="M-20 0 q12 -10 24 0 q-12 10 -24 0 z M4 0 l8 -6 v12 z" fill="#A79FB5" ${st(2)}/><circle cx="-12" cy="-1" r="2" fill="${O}"/>`,
    sign:`<rect x="-30" y="-12" width="60" height="24" rx="4" fill="#FFF8E6" ${st()}/><path d="M-22 -2 h44 M-22 4 h30" stroke="#8C82A3" stroke-width="2"/>`,
    chair:`<rect x="-22" y="-30" width="44" height="40" rx="10" fill="#E86A86" ${st()}/><rect x="-26" y="4" width="52" height="16" rx="6" fill="#C14E6A" ${st()}/><path d="M-20 20 v10 M20 20 v10" ${st(3)}/>`,
    portrait:`<rect x="-22" y="-26" width="44" height="52" rx="3" fill="#F5C04A" ${st()}/><rect x="-16" y="-20" width="32" height="40" fill="#8C82A3"/><path d="M-10 -4 l2 -10 l6 6 h4 l6 -6 l2 10 q0 14 -10 14 q-10 0 -10 -14" fill="#6E6480" ${st(1.5)}/>`,
    bench:`<rect x="-30" y="-6" width="60" height="8" rx="2" fill="#C98A4B" ${st(2)}/><rect x="-30" y="-20" width="60" height="6" rx="2" fill="#C98A4B" ${st(2)}/><path d="M-24 2 v12 M24 2 v12" ${st(3)}/>`,
    flowers:[-16, -6, 4, 14].map((fx, i) => `<path d="M${fx} 10 v-12" stroke="#3FA885" stroke-width="3"/><circle cx="${fx}" cy="-4" r="5" fill="${['#E86A86', '#F5C04A', '#8C7FE0', '#FFFFFF'][i]}" ${st(1.5)}/>`).join(''),
    lights:Array.from({ length: 9 }, (_, i) => `<circle class="bulb" cx="${-48 + i * 12}" cy="0" r="4" fill="#F5C04A" style="animation-delay:${i * .12}s" ${st(1.2)}/>`).join(''),
    window:`<rect x="-24" y="-20" width="48" height="40" rx="4" fill="#CFE8F7" ${st()}/><path d="M0 -20 v40 M-24 0 h48" stroke="${O}" stroke-width="2"/><circle cx="-10" cy="10" r="6" fill="#E8E3F0" ${st(1.5)}/>`,
    pie:`<path d="M-18 6 q18 -22 36 0 z" fill="#E0A85E" ${st()}/><path d="M-6 -4 q3 -6 0 -10 M6 -4 q3 -6 0 -10" stroke="#fff" stroke-width="2" fill="none"/>`,
  };
  return A[k] || ''; }
/** Сцена интерьера: стены, пол, мебель-фон, предметы, хозяин, работники. */
function interiorSvg(b, workers){ const I = INTERIORS[b], O = THEME.outline, own = OWNERS[b];
  const rich = typeof InteriorArt !== 'undefined' && INTERIOR_STYLE[b]; // пункт 10: богатый фон (стены, окна по игровым суткам, мебель, пол) из кеша
  let s = `<svg class="intr" viewBox="0 0 360 220" xmlns="http://www.w3.org/2000/svg">`;
  if (rich){ InteriorArt._b = b; s += InteriorArt.bg(b, Town.phase()); }
  else { s += `<rect width="360" height="150" fill="${I.wall}"/><rect y="150" width="360" height="70" fill="${I.floor}"/><path d="M0 150 H360" stroke="${O}" stroke-width="3"/>`;
  s += `<path d="M0 162 H360 M0 180 H360 M0 200 H360" stroke="#2B1F35" stroke-width="1.2" opacity=".12"/>`;
  if (b === 'library') s += [0, 1, 2].map(i => `<rect x="${10 + i * 6}" y="${8 + i * 40}" width="80" height="6" fill="#8A5A3C"/>` + [0, 1, 2, 3, 4, 5].map(j => `<rect x="${14 + j * 12 + i * 6}" y="${-14 + (i + 1) * 40 - 12}" width="9" height="20" rx="1" fill="${['#5B4BC4', '#E86A86', '#3FA885', '#F5C04A', '#8FC9E8', '#F08A4B'][(i + j) % 6]}"/>`).join('')).join('') + `<rect x="290" y="10" width="60" height="140" fill="#8A5A3C" opacity=".85"/>`;
  if (b === 'bakery') s += `<rect x="270" y="20" width="80" height="60" rx="6" fill="#FFF8E6" stroke="${O}" stroke-width="2.5"/><path d="M280 40 h60 M280 60 h60" stroke="#E9D2A8" stroke-width="2"/>`;
  if (b === 'port') s += `<circle cx="300" cy="60" r="34" fill="#8FC9E8" stroke="${O}" stroke-width="4"/><path d="M276 70 q24 -10 48 0" stroke="#fff" stroke-width="3" fill="none"/>`;
  if (b === 'market') s += `<path d="M0 0 H360 V24 Q345 36 330 24 Q315 36 300 24 Q285 36 270 24 Q255 36 240 24 Q225 36 210 24 Q195 36 180 24 Q165 36 150 24 Q135 36 120 24 Q105 36 90 24 Q75 36 60 24 Q45 36 30 24 Q15 36 0 24 Z" fill="#E86A86" stroke="${O}" stroke-width="2.5"/>`;
  if (b === 'salon') s += `<path d="M0 0 H360 V14 H0 Z" fill="#8C7FE0"/>` + [40, 120, 200, 280].map(x => `<circle cx="${x}" cy="130" r="6" fill="#fff" stroke="#8FC9E8" stroke-width="2" opacity=".8"/>`).join('');
  if (b === 'casino') s += Array.from({ length: 12 }, (_, i) => `<path d="M${i * 32 + 8} 20 l4 8 l9 1 l-7 6 l2 9 l-8 -5 l-8 5 l2 -9 l-7 -6 l9 -1 z" fill="#F5C04A" opacity=".5"/>`).join('');
  const counter = (x1, x2, top, f) => `<rect x="${x1}" y="${top}" width="${x2 - x1}" height="${150 - top + 4}" rx="4" fill="${f}" stroke="${O}" stroke-width="3"/><rect x="${x1 - 4}" y="${top - 4}" width="${x2 - x1 + 8}" height="8" rx="3" fill="${f}" stroke="${O}" stroke-width="3"/>`;
  s += ({ library: counter(130, 280, 126, '#A86B35'), bakery: counter(100, 250, 114, '#E0AF7E'), market: counter(110, 250, 116, '#C98F5E'), post: counter(160, 240, 110, '#C98A4B'),
    cafe: counter(50, 240, 112, '#8C5A3C'), fish: counter(60, 220, 106, '#E8F4FA') })[b] || '';
  } // конец старого простого фона
  for (const o of I.objs) s += `<g class="iobj" data-k="${o.k}" data-a="${o.a}" transform="translate(${o.x} ${o.y})"><g class="ia">${iobjArt(o.k, 0, 0)}</g></g>`;
  if (own) s += ownerSvg(own, 318, 120);
  workers.slice(0, 4).forEach((c, i) => { s += catSprite(c, 40 + i * 62, 214, 52, 'work', i % 2 === 1); });
  return s + '</svg>'; }
