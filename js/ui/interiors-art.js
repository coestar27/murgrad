/* Пункт 10: интерьеры зданий города на уровне комнат дома.
   Фон (стены с фактурой, окна с видом по игровым суткам, лампы, мебель, пол в перспективе, тени) — статичный слой,
   строится один раз на пару «здание + фаза суток» и берётся из кеша. Нажимаемые предметы (INTERIORS[b].objs), хозяин и
   работники рисуются поверх, как раньше. Координаты: стена 0…150, пол 150…220, ширина 360. Без SVG-фильтров. */
const INTERIOR_STYLE = {
  library: { wall:'#EEE9F6', pat:'aStripeV', wains:'#8A5A3C', floor:'planks', fA:'#C98A4B', fB:'#B37A42', win:[[286, 22, 48, 56, 'town', '#3FA885']], lamps:[[180, 10, 'pendant']] },
  bakery:  { wall:'#F7D3DC', pat:'aPlaster', tiles:'#FFF3E6', floor:'checker', fA:'#F6EAD6', fB:'#E3C9A6', win:[[136, 18, 56, 48, 'town', '#E86A86']], lamps:[[250, 4, 'bulb']] },
  port:    { wall:'#D6E6F0', pat:'aBoards', wains:'#7A9AB8', floor:'wide', fA:'#C98A4B', fB:'#AE7840', win:[], lamps:[[180, 10, 'lantern']] },
  market:  { wall:'#FFF1C9', pat:'aPlaster', wains:'#C98F5E', floor:'tiles', fA:'#EFE3C8', fB:'#E0CFAE', win:[[276, 40, 46, 40, 'hills', '#E86A86']], lamps:[[180, 30, 'bulb']] },
  salon:   { wall:'#F7D3DC', pat:'aDots', tiles:'#FFFFFF', floor:'checker', fA:'#E8E3F0', fB:'#D6CCE6', win:[[286, 24, 46, 46, 'hills', '#8C7FE0']], lamps:[[200, 14, 'pendant']] },
  vet:     { wall:'#E8F4FA', pat:'aTiles', wains:'#8FC9E8', floor:'tiles', fA:'#FFFFFF', fB:'#E6EEF4', win:[[40, 22, 52, 50, 'hills', null]], lamps:[[140, 6, 'bulb']] },
  post:    { wall:'#D6E6F0', pat:'aSiding', wains:'#5B7FB8', floor:'planks', fA:'#C98A4B', fB:'#B37A42', win:[[28, 22, 50, 48, 'town', '#F5C04A']], lamps:[[200, 4, 'pendant']] },
  cafe:    { wall:'#FFF1C9', pat:'aStripeV', wains:'#8C5A3C', floor:'checker', fA:'#F3E6CC', fB:'#C98A4B', win:[[270, 20, 56, 52, 'town', '#E86A86']], lamps:[[130, 6, 'pendant'], [300, 6, 'pendant']] },
  fish:    { wall:'#E8F4FA', pat:'aTiles', tiles:'#D6EAF4', floor:'tiles', fA:'#D6E6F0', fB:'#C2D8E6', win:[[276, 26, 50, 44, 'night', null]], lamps:[[90, 4, 'bulb'], [200, 4, 'bulb']] },
  townhall:{ wall:'#F3E6CC', pat:'aPlaster', wains:'#8C5A3C', floor:'wide', fA:'#8C5A3C', fB:'#7A4C30', win:[[40, 18, 50, 66, 'town', '#E2453C'], [272, 18, 50, 66, 'town', '#E2453C']], lamps:[[156, 6, 'star']] },
  park:    { outdoor:true, floor:'grass', fA:'#A9D98F', fB:'#94CB7A', lamps:[] },
  casino:  { wall:'#5B4BC4', pat:'aStarsP', wains:'#2E2340', floor:'carpet', fA:'#7A1F3D', fB:'#5E1730', win:[], lamps:[[90, 6, 'star'], [270, 6, 'star']] },
  houses:  { wall:'#FFF1C9', pat:'aDots', wains:'#D9A877', floor:'planks', fA:'#E8C9A0', fB:'#D9B68A', win:[], lamps:[[290, 16, 'pendant']] },
};
/** Новые нажимаемые предметы — чтобы в каждом здании было что потрогать (добавляются к INTERIORS[b].objs). */
const INTERIOR_EXTRA = {
  salon:   [{ k:'shampoo', a:'shake', x:44, y:44, sfx:'pop', say:[Tr('Шампунь «Облачко». После него кот мягкий, как подушка.'), Tr('Ряд флаконов: «Для рыжих», «Для серых», «Для тех, кто не любит мыться».')] }],
  vet:     [{ k:'cabinet', a:'shake', x:290, y:44, sfx:'tick', say:[Tr('Шкафчик с витаминками. Самые вкусные — в форме рыбок.'), Tr('На полке градусник и пластырь с котиками.')] },
           { k:'poster', a:'swing', x:130, y:44, sfx:'soft', say:[Tr('Плакат: «Мойте лапки перед едой». Коты моют. После.')] }],
  post:    [{ k:'cubby', a:'shake', x:230, y:46, sfx:'soft', say:[Tr('Ячейки с письмами. В одной кто-то оставил рыбную открытку.'), Tr('Письмо без адреса: «Тому, кто мурчит громче всех».')] },
           { k:'parcel', a:'drop', x:252, y:140, sfx:'pop', say:[Tr('Посылка шуршит. Внутри, судя по звуку, клубок.')] }],
  cafe:    [{ k:'menu', a:'swing', x:188, y:34, sfx:'tick', say:[Tr('Меню дня: капучино с пенкой-сердечком, молочный коктейль для котов.'), Tr('Мелом написано: «Сметанный пирог — почти закончился!»')] },
           { k:'table', a:'shake', x:250, y:150, sfx:'tap', say:[Tr('Столик у окна. Тут любят сидеть и смотреть на прохожих.')] }],
  fish:    [{ k:'aquarium', a:'glow', x:250, y:126, sfx:'whoosh', say:[Tr('В аквариуме плавают рыбки. Только смотреть! Коты смотрят. Очень пристально.')] },
           { k:'ice', a:'puff', x:70, y:96, sfx:'soft', say:[Tr('Колотый лёд. Холодно лапкам, но рыба свежая.')] }],
  townhall:[{ k:'clock', a:'swing', x:300, y:110, sfx:'tick', say:[Tr('Большие часы тикают важно. Мэр сверяет по ним обед.')] },
           { k:'flags', a:'swing', x:156, y:72, sfx:'whoosh', say:[Tr('Флаг Мурграда: кошачья лапка на синем поле.')] }],
  park:    [{ k:'fountain', a:'puff', x:260, y:150, sfx:'whoosh', say:[Tr('Фонтанчик журчит. Птички купаются, коты наблюдают.')] },
           { k:'birdhouse', a:'shake', x:60, y:60, sfx:'chime', say:[Tr('Скворечник. Из окошка кто-то чирикнул и спрятался.')] }],
  casino:  [{ k:'slotm', a:'shake', x:50, y:108, sfx:'coin', say:[Tr('Старый игровой автомат мигает огоньками. Говорят, он помнит всех котов.')] },
           { k:'roulette', a:'spin', x:270, y:140, sfx:'whoosh', say:[Tr('Рулетка крутится просто так, для красоты. Ставки — у колеса фортуны.')] }],
  houses:  [{ k:'fireplace', a:'glow', x:56, y:112, sfx:'purr', say:[Tr('Камин потрескивает. Перед ним лучшее место для дремоты.')] },
           { k:'yarn', a:'drop', x:150, y:150, sfx:'pop', say:[Tr('Корзинка с клубками. Один уже укатился под кресло.')] }],
};
/** «Кот заведения» — у каждого здания свой, нажимается (мурчит). Только картинка по таблице — без генов. */
const HOUSECAT = { library:[30, 146, 'gray'], bakery:[110, 146, 'orange'], port:[70, 146, 'black'], market:[270, 146, 'cream'], salon:[200, 146, 'white'], vet:[250, 146, 'blue'],
  post:[40, 146, 'gray'], cafe:[30, 146, 'orange'], fish:[30, 146, 'black'], townhall:[240, 146, 'white'], park:[150, 160, 'orange'], casino:[160, 150, 'black'], houses:[250, 150, 'gray'] };

const InteriorArt = {
  _c: new Map(),
  st(w = 3){ return `stroke="${THEME.outline}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`; },
  bg(b, phase){ const k = b + '|' + phase; let v = this._c.get(k); if (!v){ if (this._c.size > 40) this._c.clear(); v = this.build(b, phase); this._c.set(k, v); } return v; },
  /** Пол в перспективе (как в комнатах дома). */
  floor(y0, H, st){ const sx = y => .8 + .2 * (y - y0) / H, X = (wx, y) => (180 + (wx - 180) * sx(y)).toFixed(1), n = 4;
    const ys = Array.from({ length: n + 1 }, (_, k) => y0 + H * Math.pow(k / n, 1.15)), step = st.floor === 'wide' ? 60 : st.floor === 'planks' ? 34 : 40, xs = []; for (let wx = -100; wx <= 460; wx += step) xs.push(wx);
    const quad = (a, b, i, j) => `M${X(a, ys[i])} ${ys[i].toFixed(1)} L${X(b, ys[i])} ${ys[i].toFixed(1)} L${X(b, ys[j])} ${ys[j].toFixed(1)} L${X(a, ys[j])} ${ys[j].toFixed(1)} Z`;
    const A = st.fA, B = st.fB; let s = `<rect y="${y0}" width="360" height="${H}" fill="${A}"/>`;
    if (st.floor === 'planks' || st.floor === 'wide'){ let tone = '', seam = ''; const R = mulberry32(fnvStr('if' + A) >>> 0);
      for (let c = 0; c < xs.length - 1; c++) for (let i = 0; i < n; i++){ if (R() < .4) tone += quad(xs[c], xs[c + 1], i, i + 1); if (R() < .5) seam += `M${X(xs[c], ys[i + 1])} ${ys[i + 1].toFixed(1)} L${X(xs[c + 1], ys[i + 1])} ${ys[i + 1].toFixed(1)}`; }
      for (const wx of xs) seam += `M${X(wx, y0)} ${y0} L${X(wx, y0 + H)} ${y0 + H}`;
      s += `<path d="${tone}" fill="${B}"/><rect y="${y0}" width="360" height="${H}" fill="url(#aGrain)"/><path d="${seam}" stroke="${Art.dark(B, .22)}" stroke-width="2" fill="none"/>`; }
    else if (st.floor === 'checker' || st.floor === 'tiles'){ let q = '', g = '';
      for (let c = 0; c < xs.length - 1; c++) for (let i = 0; i < n; i++) if ((c + i) % 2) q += quad(xs[c], xs[c + 1], i, i + 1);
      for (const wx of xs) g += `M${X(wx, y0)} ${y0} L${X(wx, y0 + H)} ${y0 + H}`; for (const y of ys) g += `M0 ${y.toFixed(1)} H360`;
      s += `<path d="${q}" fill="${B}"/><path d="${g}" stroke="${Art.dark(B, .2)}" stroke-width="1.4" fill="none"/>`; if (st.floor === 'tiles') s += `<rect y="${y0}" width="360" height="${H}" fill="url(#aPlaster)"/>`; }
    else if (st.floor === 'carpet') s += `<rect y="${y0}" width="360" height="${H}" fill="url(#aCarpet)"/><path d="M0 ${y0 + 10} H360 M0 ${y0 + H - 8} H360" stroke="#F5C04A" stroke-width="3" opacity=".7"/>`;
    else if (st.floor === 'grass') s += `<path d="${xs.map((wx, i) => `M${X(wx, y0 + 14 + (i % 3) * 14)} ${y0 + 14 + (i % 3) * 14} q2 -6 4 0 M${X(wx + 18, y0 + 40)} ${y0 + 40} q2 -7 4 0`).join(' ')}" stroke="${B}" stroke-width="2.4" fill="none"/><path d="M110 220 Q160 176 200 ${y0} H230 Q206 180 250 220 Z" fill="#E9D7B0"/><path d="M110 220 Q160 176 200 ${y0} H230 Q206 180 250 220 Z" fill="url(#aCobble)"/>`;
    return s + `<rect y="${y0}" width="360" height="${H}" fill="url(#aFloor)"/><rect y="${y0}" width="360" height="12" fill="url(#aAO)"/>`; },
  /** Полка с предметами (бутылочки, банки, книги) — один путь на ряд. */
  shelf(x, y, w, kind, seed = 1){ const st = this.st.bind(this), O = THEME.outline; const C = ['#E86A86', '#5B4BC4', '#3FA885', '#F5C04A', '#8FC9E8', '#F08A4B', '#C9B8F0'];
    let items = ''; const n = Math.floor(w / 12);
    for (let i = 0; i < n; i++){ const c = C[(i * 3 + seed) % C.length], X = x + 4 + i * 12, h = kind === 'books' ? 14 + ((i * 5 + seed) % 7) : kind === 'jars' ? 12 : 10 + ((i + seed) % 3) * 3;
      items += kind === 'books' ? `<rect x="${X}" y="${y - h}" width="9" height="${h}" rx="1" fill="${c}" ${st(1.4)}/>`
        : kind === 'jars' ? `<rect x="${X}" y="${y - h}" width="10" height="${h}" rx="3" fill="${Art.light(c, .35)}" ${st(1.4)}/><rect x="${X + 1}" y="${y - h - 3}" width="8" height="3" fill="${c}" ${st(1)}/>`
        : `<path d="M${X + 2} ${y} v-${h - 4} q0 -3 3 -4 v-3 h2 v3 q3 1 3 4 v${h - 4}z" fill="${c}" ${st(1.4)}/>`; }
    return items + `<rect x="${x}" y="${y}" width="${w}" height="6" rx="2" fill="#C98A4B" ${st(2.4)}/>` + Art.top(`M${x} ${y} h${w} v6 h-${w} z`) + Art.contact(x + w / 2, y + 8, w / 2, 2.6, .45); },
  /** Стойка/прилавок с объёмом. */
  counter(x1, x2, top, f, glass){ const st = this.st.bind(this), w = x2 - x1, h = 150 - top + 6;
    let s = Art.contact((x1 + x2) / 2, 156, w / 2 + 6, 5, .8) + `<rect x="${x1}" y="${top}" width="${w}" height="${h}" rx="4" fill="${f}" ${st()}/>` + Art.side(x1, top, w, h, 4, .8) +
      `<path d="M${x1 + 8} ${top + 14} h${w - 16} M${x1 + 8} ${top + h - 12} h${w - 16}" stroke="${Art.dark(f, .25)}" stroke-width="2" fill="none"/>`;
    if (glass) s += `<rect x="${x1 + 6}" y="${top - 24}" width="${w - 12}" height="24" rx="3" fill="#E6F5FC" fill-opacity=".55" ${st(2.2)}/><path d="M${x1 + 12} ${top - 20} l14 16 M${x1 + 30} ${top - 20} l10 12" stroke="#fff" stroke-width="2.4" opacity=".8"/>`;
    return s + `<rect x="${x1 - 5}" y="${top - 5}" width="${w + 10}" height="9" rx="3" fill="${Art.light(f, .12)}" ${st()}/>` + Art.top(`M${x1 - 5} ${top - 5} h${w + 10} v9 h-${w + 10} z`); },
  rug(cx, cy, rx, ry, c){ return Art.contact(cx, cy + 2, rx + 4, ry * .6, .4) + `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}" ${this.st(2.4)}/><ellipse cx="${cx}" cy="${cy}" rx="${rx - 8}" ry="${ry - 4}" fill="none" stroke="${Art.light(c, .4)}" stroke-width="2.4" stroke-dasharray="6 5"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#aCarpet)"/>`; },
  /** Мебель и оборудование по смыслу. */
  furniture(b, phase){ const st = this.st.bind(this), O = THEME.outline, night = phase === 'night', A = Art; let s = '';
    if (b === 'library'){ // стеллажи во всю стену, лестница на полке, ковёр
      s += `<rect x="4" y="6" width="96" height="144" fill="#A86B35" ${st()}/>` + A.side(4, 6, 96, 144, 0, .8) + [34, 70, 106, 142].map((y, i) => this.shelf(8, y, 88, 'books', i)).join('');
      s += `<rect x="226" y="40" width="44" height="110" fill="#A86B35" ${st()}/>` + [70, 104, 140].map((y, i) => this.shelf(228, y, 40, 'books', i + 3)).join('');
      s += this.counter(130, 280, 126, '#A86B35') + this.rug(180, 192, 92, 18, '#5B4BC4'); }
    if (b === 'bakery'){ // кирпичная печь, витрина с выпечкой, полки с хлебом, мешки муки
      s += `<rect x="14" y="22" width="94" height="128" rx="6" fill="#D9806A" ${st()}/><rect x="14" y="22" width="94" height="128" rx="6" fill="url(#aBrick)"/>` + A.side(14, 22, 94, 128, 6, .7) + `<path d="M40 22 v-22 h20 v22" fill="#B86650" ${st(2.4)}/>`;
      s += `<rect x="262" y="20" width="88" height="70" rx="6" fill="#FFF8E6" ${st(2.5)}/>` + [44, 72].map((y, i) => `<rect x="266" y="${y}" width="80" height="5" fill="#C98A4B" ${st(1.6)}/>` + [0, 1, 2, 3].map(j => `<ellipse cx="${278 + j * 19}" cy="${y - 6}" rx="8" ry="6" fill="${(i + j) % 2 ? '#E0A85E' : '#C98A4B'}" ${st(1.6)}/><path d="M${273 + j * 19} ${y - 8} l4 -2 M${279 + j * 19} ${y - 8} l4 -2" stroke="#FFE7C2" stroke-width="1.4"/>`).join('')).join('');
      s += this.counter(100, 250, 118, '#E0AF7E', true) + [120, 150, 180, 210].map((x, i) => `<ellipse cx="${x + 10}" cy="108" rx="9" ry="5" fill="${['#F0C27A', '#E86A86', '#E0A85E', '#F7D3DC'][i]}" ${st(1.4)}/>`).join('');
      s += Art.contact(250, 180, 30, 4) + `<path d="M226 178 q-4 -22 4 -28 h22 q8 6 4 28 z" fill="#FFF8E6" ${st(2.4)}/><text x="${I18N.lang === 'ru' ? 241 : 238}" y="170" ${I18N.fitText(Tr(`МУКА`), 7, 18)} font-weight="900" text-anchor="middle" fill="${O}">${Tr(`МУКА`)}</text><path d="M252 180 q-4 -18 3 -22 h16 q7 5 3 22 z" fill="#F3E6CC" ${st(2.2)}/>`; }
    if (b === 'port'){ // иллюминатор с морем, штурвал, якорь, бочки, канат
      s += `<circle cx="300" cy="62" r="38" fill="#B8862E" ${st(3.4)}/><circle cx="300" cy="62" r="29" fill="#2E2340"/>` + `<g clip-path="none">${this.sea(272, 34, 56, 56, phase)}</g><circle cx="300" cy="62" r="29" fill="none" ${st(3)}/>` + [0, 60, 120, 180, 240, 300].map(a => { const r = a * Math.PI / 180; return `<circle cx="${(300 + 34 * Math.cos(r)).toFixed(1)}" cy="${(62 + 34 * Math.sin(r)).toFixed(1)}" r="2.4" fill="#FFE7A0" ${st(1.2)}/>`; }).join('');
      s += `<g transform="translate(184 52)"><circle r="22" fill="none" stroke="#8A5A2E" stroke-width="5"/><circle r="22" fill="none" ${st(1.6)}/>` + [0, 45, 90, 135].map(a => `<path d="M0 0 L${(30 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(30 * Math.sin(a * Math.PI / 180)).toFixed(1)} M0 0 L${(-30 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(-30 * Math.sin(a * Math.PI / 180)).toFixed(1)}" stroke="#8A5A2E" stroke-width="4" stroke-linecap="round"/>`).join('') + `<circle r="6" fill="#F5C04A" ${st(2)}/></g>`;
      s += [[252, 150], [282, 150]].map(([x, y]) => A.contact(x + 12, y + 3, 15, 4) + `<rect x="${x}" y="${y - 34}" width="24" height="34" rx="8" fill="#B07A48" ${st(2.4)}/><path d="M${x} ${y - 24} h24 M${x} ${y - 10} h24" stroke="${O}" stroke-width="2"/>` + A.side(x, y - 34, 24, 34, 8, .6)).join('');
      s += `<path d="M24 204 q20 -12 40 0 q-20 12 -40 0 M30 204 q14 -7 28 0" fill="none" stroke="#C9A06A" stroke-width="4"/>`; }
    if (b === 'market'){ // полки с банками, ящики с овощами, доска с ценами
      s += this.shelf(20, 70, 84, 'jars', 2) + this.shelf(20, 40, 84, 'jars', 5) + this.counter(110, 250, 116, '#C98F5E');
      s += `<rect x="160" y="44" width="70" height="40" rx="3" fill="#2E3B33" ${st(2.6)}/><path d="M168 56 h30 M168 66 h44 M168 76 h24" stroke="#F3E6CC" stroke-width="2" opacity=".85"/>`;
      s += [[222, 178, '#F08A4B'], [262, 182, '#3FA885']].map(([x, y, c]) => A.contact(x + 20, y + 3, 24, 4) + `<rect x="${x}" y="${y - 20}" width="40" height="20" rx="2" fill="#C98F5E" ${st(2.2)}/>` + [0, 1, 2, 3].map(i => `<circle cx="${x + 7 + i * 9}" cy="${y - 23}" r="5" fill="${c}" ${st(1.4)}/>`).join('')).join(''); }
    if (b === 'salon'){ // полки с шампунями, полотенца, столик для груминга
      s += this.shelf(20, 32, 70, 'bottles', 1) + this.shelf(20, 62, 70, 'bottles', 4);
      s += `<path d="M206 100 h70" stroke="#8C82A3" stroke-width="4"/>` + [214, 236, 258].map((x, i) => `<path d="M${x} 100 v26 q0 4 4 4 h8 q4 0 4 -4 v-26" fill="${['#8FC9E8', '#F2A3B5', '#BFE3A8'][i]}" ${st(2)}/>`).join('');
      s += A.contact(160, 196, 50, 6) + `<rect x="110" y="168" width="100" height="12" rx="5" fill="#8C7FE0" ${st(2.4)}/><path d="M124 180 v18 M196 180 v18" ${st(4)}/>`; }
    if (b === 'vet'){ // кушетка, шкаф с лекарствами, плакат
      s += `<rect x="256" y="14" width="70" height="90" rx="5" fill="#FFFFFF" ${st()}/>` + A.side(256, 14, 70, 90, 5, .6) + this.shelf(260, 44, 62, 'jars', 1) + this.shelf(260, 76, 62, 'jars', 3);
      s += A.contact(190, 172, 66, 6) + `<rect x="128" y="132" width="124" height="16" rx="6" fill="#8FC9E8" ${st()}/><rect x="128" y="126" width="124" height="8" rx="4" fill="#FFFFFF" ${st(2)}/><path d="M140 148 v22 M240 148 v22" ${st(4)}/>`; }
    if (b === 'post'){ // ячейки с письмами, посылки, почтовый ящик
      s += `<rect x="180" y="16" width="100" height="70" rx="4" fill="#C98A4B" ${st()}/>` + [0, 1, 2].map(r => [0, 1, 2, 3, 4].map(c => `<rect x="${186 + c * 19}" y="${22 + r * 21}" width="16" height="17" fill="#8A5A2E" ${st(1.4)}/>` + ((r * 5 + c) % 3 ? `<rect x="${188 + c * 19}" y="${28 + r * 21}" width="12" height="10" fill="#FFF8E6" ${st(1)}/>` : '')).join('')).join('');
      s += this.counter(160, 240, 110, '#C98A4B') + [[262, 150, 40, 26], [276, 124, 28, 26]].map(([x, y, w, h]) => A.contact(x + w / 2, y + 3, w / 2 + 4, 3.5) + `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="2" fill="#D9A877" ${st(2.2)}/><path d="M${x + w / 2} ${y - h} v${h} M${x} ${y - h / 2} h${w}" stroke="#8A5A2E" stroke-width="2"/>`).join('');
      s += `<rect x="96" y="66" width="30" height="40" rx="12" fill="#5B7FB8" ${st(2.6)}/><path d="M102 80 h18" stroke="${O}" stroke-width="3"/>`; }
    if (b === 'cafe'){ // стойка, доска-меню, столики со стульями, полка с чашками
      s += `<rect x="150" y="16" width="76" height="50" rx="4" fill="#2E3B33" ${st(2.8)}/><rect x="150" y="16" width="76" height="50" rx="4" fill="none" stroke="#C98A4B" stroke-width="5" opacity=".9"/>`;
      s += this.shelf(20, 40, 70, 'jars', 6) + this.counter(50, 240, 112, '#8C5A3C');
      s += [[250, 176]].map(([x, y]) => A.contact(x, y + 18, 34, 6) + `<ellipse cx="${x}" cy="${y}" rx="30" ry="9" fill="#FFF8E6" ${st(2.4)}/><path d="M${x} ${y + 8} v18 M${x - 12} ${y + 26} h24" ${st(4)}/><path d="M${x - 46} ${y - 18} v40 M${x - 46} ${y + 4} h14 v18 M${x + 46} ${y - 18} v40 M${x + 46} ${y + 4} h-14 v18" fill="none" stroke="#8C5A3C" stroke-width="4" stroke-linecap="round"/>`).join(''); }
    if (b === 'fish'){ // ледяной прилавок, рыбы на крюках, бочки
      s += `<path d="M20 20 H240" stroke="#8C82A3" stroke-width="4"/>` + [40, 80, 120, 160].map((x, i) => `<path d="M${x} 20 v10" stroke="${O}" stroke-width="2"/><path d="M${x} 34 l-6 -6 h12z" fill="${Art.dark(['#A79FB5', '#8FC9E8', '#F2A3B5', '#BFD2F2'][i], .15)}" ${st(1.6)}/><ellipse cx="${x}" cy="48" rx="7" ry="14" fill="${['#A79FB5', '#8FC9E8', '#F2A3B5', '#BFD2F2'][i]}" ${st(1.8)}/><circle cx="${x - 2}" cy="56" r="1.6" fill="${O}"/><path d="M${x - 3} 40 q3 -3 6 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7"/>`).join('');
      s += this.counter(60, 220, 106, '#E8F4FA') + `<path d="M64 104 ${Array.from({ length: 16 }, (_, i) => `l5 ${i % 2 ? 4 : -4}`).join(' ')} V106 H64z" fill="#FFFFFF" ${st(1.4)}/>`; }
    if (b === 'townhall'){ // ковровая дорожка, знамёна, стол
      s += [[110, 10], [232, 10]].map(([x, y]) => `<path d="M${x} ${y} h18 v56 l-9 -8 l-9 8 z" fill="#5B4BC4" ${st(2.2)}/><path d="M${x + 9} ${y + 20} l3 6 l6 1 l-5 4 l1 6 l-5 -3 l-5 3 l1 -6 l-5 -4 l6 -1z" fill="#F5C04A"/>`).join('');
      s += `<path d="M150 150 L210 150 L250 220 L110 220 Z" fill="#C8323F" ${st(2)}/><path d="M156 154 L204 154 M150 170 L214 170" stroke="#F5C04A" stroke-width="2" opacity=".7"/>`; }
    if (b === 'park'){ // деревья, кусты, фонарь, заборчик
      const tree = (x, y, r, c) => Art.contact(x, y + 2, r * .7, 4) + `<path d="M${x - 4} ${y} l2 -${r * 1.2} h4 l2 ${r * 1.2} z" fill="#8A5A2E" ${st(2.2)}/>` + [[0, -r * 1.6, r], [-r * .6, -r * 1.1, r * .75], [r * .6, -r * 1.15, r * .75]].map(([dx, dy, rr]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${rr}" fill="${c}" ${st(2.4)}/>`).join('') + `<path d="M${x - r * .5} ${y - r * 2} a${r * .6} ${r * .5} 0 0 1 ${r * .7} -${r * .3}" stroke="#fff" stroke-width="2.4" fill="none" opacity=".45"/>`;
      s += tree(24, 140, 24, '#5FA36A') + tree(336, 138, 20, '#7FB77E') + Art.shrub(110, 148, 12, true) + Art.shrub(240, 146, 10, true, 1);
      s += `<path d="M0 140 H360" stroke="#C98A4B" stroke-width="4"/>` + Array.from({ length: 13 }, (_, i) => `<path d="M${10 + i * 28} 150 v-20 l4 -5 l4 5 v20" fill="#FFF1C9" ${st(1.8)}/>`).join('');
      const on = phase === 'night' || phase === 'sunset'; s += `<path d="M300 150 V46" stroke="${O}" stroke-width="4"/><path d="M300 46 h12" stroke="${O}" stroke-width="3"/><rect x="305" y="46" width="14" height="18" rx="4" fill="${on ? '#FFE59A' : '#FFF8E6'}" ${st(2.2)}/>` + (on ? Art.glow(312, 56, 60, 'Warm', .9) : ''); }
    if (b === 'casino'){ // бархатные шторы, автоматы, стол с сукном, золото
      s += [[0, 1], [360, -1]].map(([x, d]) => `<path d="M${x} 0 h${60 * d} q${-20 * d} 70 ${-6 * d} 150 h${-54 * d} z" fill="#B8322B" ${st(2.6)}/><path d="M${x + 20 * d} 0 q${-6 * d} 70 ${4 * d} 150 M${x + 40 * d} 0 q${-10 * d} 70 ${-2 * d} 150" stroke="#7A1F2A" stroke-width="3" fill="none"/>`).join('');
      s += `<path d="M0 6 H360" stroke="#F5C04A" stroke-width="5"/>` + A.contact(180, 200, 80, 8) + `<ellipse cx="180" cy="186" rx="76" ry="16" fill="#2D7F64" ${st(2.6)}/><ellipse cx="180" cy="184" rx="66" ry="11" fill="none" stroke="#F5C04A" stroke-width="2"/>`; }
    if (b === 'houses'){ // кресло, полка, ковёр, столик под пирог
      s += this.shelf(160, 44, 80, 'books', 2) + this.rug(170, 196, 100, 16, '#E86A86');
      s += A.contact(320, 168, 30, 5) + `<rect x="292" y="112" width="56" height="44" rx="12" fill="#8C7FE0" ${st()}/><rect x="286" y="138" width="68" height="22" rx="8" fill="#7A6CD0" ${st()}/>` + A.side(292, 112, 56, 44, 12, .6);
      s += A.contact(222, 140, 30, 4) + `<rect x="190" y="110" width="64" height="7" rx="3" fill="#C98A4B" ${st(2.4)}/><path d="M198 117 v26 M246 117 v26" ${st(3.4)}/>`; }
    return s; },
  /** Море в иллюминаторе по фазе суток. */
  sea(x, y, w, h, phase){ const S = RoomArt.SKY[phase] || RoomArt.SKY.day, night = phase === 'night';
    return `<clipPath id="iPort"><circle cx="${x + w / 2}" cy="${y + h / 2}" r="${w / 2}"/></clipPath><g clip-path="url(#iPort)"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${S[1]}"/><rect x="${x}" y="${y + h * .55}" width="${w}" height="${h * .45}" fill="${night ? '#2F4A80' : '#5FA3D6'}"/>` +
      `<path d="M${x} ${y + h * .62} q6 -3 12 0 t12 0 t12 0 t12 0 t12 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7"/><circle cx="${x + w * .7}" cy="${y + h * .3}" r="5" fill="#FFF1C9"/>${night ? `<circle cx="${x + w * .2}" cy="${y + h * .2}" r="1.2" fill="#fff"/>` : ''}</g>`; },
  build(b, phase){ const st = INTERIOR_STYLE[b] || INTERIOR_STYLE.houses, O = THEME.outline, s3 = this.st.bind(this), night = phase === 'night'; let s = '';
    if (st.outdoor) s += RoomArt.view(0, 0, 360, 150, phase, 'garden');
    else { s += `<rect width="360" height="150" fill="${st.wall}"/>` + (st.pat ? `<rect width="360" height="150" fill="url(#${st.pat})"/>` : '');
      if (st.tiles) s += `<rect y="92" width="360" height="58" fill="${st.tiles}"/><rect y="92" width="360" height="58" fill="url(#aTiles)"/><path d="M0 92 H360" stroke="${O}" stroke-width="2.4"/>`;
      if (st.wains) s += `<rect y="104" width="360" height="46" fill="${st.wains}"/><rect y="104" width="360" height="46" fill="url(#aBoards)"/><rect y="100" width="360" height="6" fill="${Art.light(st.wains, .2)}" ${s3(2.2)}/>`;
      s += `<rect width="360" height="150" fill="url(#aWall)"/>`;
      for (const [x, y, w, h, kind, cur] of st.win || []) s += RoomArt.win(x, y, w, h, phase, kind, cur); }
    s += this.floor(150, 70, st) + `<path d="M0 150 H360" stroke="${O}" stroke-width="3"/>` + (st.outdoor ? '' : `<rect y="144" width="360" height="7" fill="${Art.dark(st.wains || st.wall, .2)}"/>`);
    s += this.furniture(b, phase); // мебель поверх пола: ковры, ящики, мешки стоят на полу
    for (const [x, y, k] of st.lamps || []) s += RoomArt.lamp(x, y, k, phase);
    return s + (Art.tint ? Art.tint(360, 220, phase) : ''); },
  /** Картинки новых предметов. */
  art(k){ const O = THEME.outline, st = (w = 2.5) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round"`;
    const A = {
      shampoo:[0, 1, 2].map(i => `<path d="M${-16 + i * 14} 14 v-16 q0 -5 5 -6 v-5 h4 v5 q5 1 5 6 v16 z" fill="${['#8FC9E8', '#F2A3B5', '#BFE3A8'][i]}" ${st(2)}/><rect x="${-14 + i * 14}" y="2" width="10" height="5" fill="#fff" opacity=".8"/>`).join(''),
      cabinet:`<rect x="-26" y="-22" width="52" height="40" rx="4" fill="#fff" ${st()}/><path d="M0 -22 v40" ${st(2)}/><path d="M-6 -6 h-6 M6 -6 h6" ${st(3)}/><path d="M-4 -16 h8 M0 -20 v8" stroke="#E2453C" stroke-width="3"/>`,
      poster:`<rect x="-20" y="-24" width="40" height="48" rx="3" fill="#FFF8E6" ${st()}/><path d="M-8 -4 q0 -9 8 -9 q8 0 8 9 q0 6 -8 6 q-8 0 -8 -6z M-9 -12 l2 -6 4 4 M9 -12 l-2 -6 -4 4" fill="#F5C04A" ${st(1.6)}/><path d="M-12 12 h24 M-10 18 h20" stroke="#8FC9E8" stroke-width="2.4"/>`,
      cubby:`<rect x="-14" y="-10" width="28" height="20" rx="2" fill="#FFF8E6" ${st(2)}/><path d="M-14 -10 l14 11 l14 -11" fill="none" ${st(1.8)}/><circle cx="8" cy="5" r="3" fill="#E2453C"/>`,
      parcel:`<rect x="-16" y="-14" width="32" height="26" rx="2" fill="#D9A877" ${st()}/><path d="M0 -14 v26 M-16 -2 h32" stroke="#8A5A2E" stroke-width="2.4"/><path d="M-4 -18 q4 4 8 0" fill="none" stroke="#E86A86" stroke-width="2.4"/>`,
      menu:`<path d="M-24 -18 h48 M0 -26 v8" ${st(2)}/><rect x="-22" y="-18" width="44" height="32" rx="3" fill="#2E3B33" ${st(2.4)}/><path d="M-14 -10 h20 M-14 -3 h28 M-14 4 h14" stroke="#F3E6CC" stroke-width="2"/><path d="M14 6 a3 3 0 1 1 6 0 l-3 4 z" fill="#E86A86"/>`,
      table:`<path d="M-14 -14 q0 -8 6 -8 h16 q6 0 6 8 l-2 4 h-24 z" fill="#fff" ${st(2)}/><path d="M-4 -24 q2 -4 0 -8 M4 -24 q2 -4 0 -8" stroke="#C9B8F0" stroke-width="1.8" fill="none"/><circle cx="12" cy="-16" r="4" fill="none" ${st(2)}/>`,
      aquarium:`<rect x="-30" y="-24" width="60" height="40" rx="5" fill="#8FC9E8" fill-opacity=".75" ${st()}/><path d="M-30 -16 h60" stroke="#fff" stroke-width="2" opacity=".7"/><path d="M-14 0 q6 -6 12 0 q-6 6 -12 0z M-2 0 l5 -4 v8z" fill="#F08A4B" ${st(1.4)}/><path d="M8 8 q5 -5 10 0 q-5 5 -10 0z" fill="#F5C04A" ${st(1.2)}/><path d="M-22 16 q2 -10 0 -16 M22 16 q-3 -12 1 -18" stroke="#3FA885" stroke-width="3" fill="none"/><rect x="-34" y="16" width="68" height="8" rx="2" fill="#8A5A2E" ${st(2)}/>`,
      ice:[-14, -4, 6, 16].map((x, i) => `<path d="M${x} ${4 - (i % 2) * 3} l5 -6 l5 6 l-5 6z" fill="#FFFFFF" stroke="#8FC9E8" stroke-width="1.6"/>`).join(''),
      clock:`<rect x="-16" y="-40" width="32" height="76" rx="6" fill="#8C5A3C" ${st()}/><circle cy="-20" r="12" fill="#FFF8E6" ${st(2)}/><path d="M0 -20 v-8 M0 -20 l6 3" ${st(2)}/><path d="M0 -4 v24" stroke="#F5C04A" stroke-width="2"/><circle cy="22" r="5" fill="#F5C04A" ${st(1.6)}/>`,
      flags:`<path d="M0 -30 V24 M-8 26 h16" ${st(3)}/><path d="M0 -30 h26 v18 h-26 z" fill="#5B7FB8" ${st(2)}/><path d="M10 -23 a3 3 0 1 1 6 0 a3 3 0 1 1 -6 0 M9 -17 h8" fill="#F5C04A" stroke="#F5C04A" stroke-width="1.4"/>`,
      fountain:`<ellipse cy="10" rx="34" ry="9" fill="#C9C2D6" ${st()}/><ellipse cy="8" rx="28" ry="6" fill="#8FC9E8"/><path d="M-4 8 v-20 h8 v20" fill="#C9C2D6" ${st(2)}/><path d="M0 -12 q-10 -10 -16 6 M0 -12 q10 -10 16 6" stroke="#8FC9E8" stroke-width="2.4" fill="none"/>`,
      birdhouse:`<path d="M0 10 V40" stroke="#8A5A2E" stroke-width="4"/><rect x="-14" y="-10" width="28" height="22" fill="#F5C04A" ${st()}/><path d="M-18 -8 L0 -24 L18 -8 Z" fill="#E2453C" ${st()}/><circle cy="1" r="4" fill="${O}"/>`,
      slotm:`<rect x="-20" y="-40" width="40" height="64" rx="6" fill="#E2453C" ${st()}/><rect x="-14" y="-28" width="28" height="18" rx="3" fill="#FFF8E6" ${st(2)}/><path d="M-5 -28 v18 M5 -28 v18" ${st(1.4)}/><circle cx="-9" cy="-19" r="2.4" fill="#F5C04A"/><circle cx="0" cy="-19" r="2.4" fill="#E86A86"/><circle cx="9" cy="-19" r="2.4" fill="#F5C04A"/><path d="M20 -24 h6 v-10" ${st(2.4)}/><circle cx="26" cy="-36" r="4" fill="#F5C04A" ${st(1.6)}/><rect x="-14" y="2" width="28" height="10" rx="2" fill="#2E2340"/>`,
      roulette:`<ellipse rx="26" ry="9" fill="#8A5A2E" ${st()}/><ellipse cy="-2" rx="20" ry="6" fill="#2E2340"/>` + [0, 1, 2, 3, 4, 5].map(i => `<path d="M0 -2 L${(20 * Math.cos(i * Math.PI / 3)).toFixed(1)} ${(-2 + 6 * Math.sin(i * Math.PI / 3)).toFixed(1)}" stroke="${i % 2 ? '#E2453C' : '#F5C04A'}" stroke-width="2.4"/>`).join('') + `<circle cy="-2" r="3" fill="#F5C04A" ${st(1.4)}/>`,
      fireplace:`<rect x="-40" y="-50" width="80" height="72" rx="4" fill="#D9806A" ${st()}/><rect x="-40" y="-50" width="80" height="72" rx="4" fill="url(#aBrick)"/><rect x="-46" y="-56" width="92" height="10" rx="3" fill="#8A5A2E" ${st()}/><path d="M-24 22 v-34 q24 -16 48 0 v34 z" fill="#2B1F35" ${st(2.4)}/><path class="fl" d="M-10 20 q-6 -14 4 -22 q2 8 6 6 q0 -10 8 -14 q6 12 2 30 z" fill="#F5C04A" stroke="#F08A4B" stroke-width="2"/>`,
      yarn:`<path d="M-20 10 h40 l-4 -18 h-32 z" fill="#C98A4B" ${st(2.2)}/><circle cx="-8" cy="-12" r="8" fill="#E86A86" ${st(2)}/><circle cx="8" cy="-12" r="8" fill="#8FC9E8" ${st(2)}/><path d="M-14 -14 q6 4 12 0 M2 -14 q6 4 12 0" stroke="#fff" stroke-width="1.4" fill="none" opacity=".7"/>`,
      housecat:'',
    };
    return A[k] != null ? A[k] : null; },
};
/* Новые предметы — к остальным; картинки — через iobjArt (обёртка, старые ключи без изменений). */
(function(){ for (const [b, list] of Object.entries(INTERIOR_EXTRA)) if (INTERIORS[b]) for (const o of list) if (!INTERIORS[b].objs.some(x => x.k === o.k)) INTERIORS[b].objs.push(o);
  for (const b of Object.keys(HOUSECAT)) if (INTERIORS[b] && !INTERIORS[b].objs.some(x => x.k === 'housecat')){ const [x, y] = HOUSECAT[b];
    INTERIORS[b].objs.push({ k:'housecat', a:'puff', x, y, sfx:'purr', say:[Tr('Кот заведения приоткрыл один глаз и снова задремал.'), Tr('Мур-р. Кот заведения разрешает себя погладить. Один раз.'), Tr('Кот заведения следит за порядком. Лёжа.')] }); }
  const old = iobjArt;
  iobjArt = function(k, x, y){ if (k === 'housecat') return InteriorArt.housecat(); const a = InteriorArt.art(k); return a != null && a !== '' ? a : old(k, x, y); };
})();
/** Спящий кот заведения — маленький drawCat по таблице окраса (без генов игрока). */
InteriorArt.housecat = function(){ const col = (HOUSECAT[this._b] || [0, 0, 'gray'])[2], k = 'hc|' + col; let v = this._c.get(k);
  if (!v){ const ids = Genetics.alleleIds('color'), c = ids.includes(col) ? col : ids[0]; v = drawCat(Codex.samplePheno({ color: c }), 7, { char: 'sleepy', uid: 'hc' + c }).replace(/^<svg /, '<svg x="-22" y="-40" width="44" height="42" '); this._c.set(k, v); }
  return Art.contact(0, 2, 18, 4) + v; };