/* Этап 5 (ночь 16.12): экраны волны 5 — сад, кухня, украшения города, фото-ателье. Всё рисуется кодом (SVG) в стиле Art, без фильтров. */
/** Украшение города на карте (x, y — точка опоры на земле). ny — зимний вид (шапки снега). */
function TDECOR_ART(id, x, y, ny){ const O = THEME.outline, st = `stroke="${O}" stroke-width="2.4" stroke-linejoin="round"`, sn = ny ? '#FFFFFF' : null;
  const g = inner => `<g transform="translate(${x} ${y})">${Art.contact(0, 2, 22, 5, .7)}${inner}</g>`;
  switch (id){
    case 'flowerbed': return g(`<ellipse cx="0" cy="-4" rx="22" ry="9" fill="#8A5A3B" ${st}/><ellipse cx="0" cy="-6" rx="18" ry="6" fill="#6B4430"/>` +
      (ny ? `<ellipse cx="0" cy="-8" rx="18" ry="5" fill="${sn}"/>` : [[-11, -10, '#E86A86'], [-3, -14, '#F5C04A'], [6, -11, '#FFFFFF'], [13, -8, '#C9B8F0'], [-15, -6, '#F5C04A']].map(([a, b, c]) => `<path d="M${a} ${b + 6} v-6" stroke="#4E9A5A" stroke-width="2"/><circle cx="${a}" cy="${b}" r="4" fill="${c}" stroke="${O}" stroke-width="1.4"/><circle cx="${a}" cy="${b}" r="1.4" fill="#F08A4B"/>`).join('')));
    case 'bench': return g(`<path d="M-18 -4 v8 M18 -4 v8" ${st}/><rect x="-22" y="-10" width="44" height="7" rx="2" fill="#C98A4B" ${st}/><rect x="-22" y="-24" width="44" height="8" rx="2" fill="#B3773F" ${st}/><path d="M-16 -16 v6 M16 -16 v6" ${st}/><path d="M-20 -22 h40" stroke="#fff" stroke-width="1.5" opacity=".35"/>` + (sn ? `<rect x="-21" y="-27" width="42" height="4" rx="2" fill="${sn}"/>` : ''));
    case 'lantern': return g(`<rect x="-2.5" y="-44" width="5" height="44" fill="#3A3048" ${st}/><path d="M-8 -44 h16 l-3 -12 h-10 z" fill="#F5C04A" ${st}/><path d="M-9 -56 h18 l-9 -6 z" fill="#3A3048" ${st}/><rect x="-5" y="-52" width="10" height="6" fill="#FFF6D0" opacity=".8"/>` + (sn ? `<path d="M-9 -57 q9 -8 18 0 z" fill="${sn}"/>` : ''));
    case 'garland': return g(`<path d="M-26 -2 v-34 M26 -2 v-34" ${st}/><path d="M-26 -34 q26 16 52 0" fill="none" stroke="${O}" stroke-width="1.6"/>` + [-18, -9, 0, 9, 18].map((a, i) => { const yy = -34 + 8 * (1 - (a / 26) ** 2) * 1.5; return `<path d="M${a - 4} ${yy} l4 8 l4 -8 z" fill="${['#E86A86', '#F5C04A', '#8FC9E8', '#7FCB8F', '#C9B8F0'][i]}" stroke="${O}" stroke-width="1.2"/>`; }).join(''));
    case 'birdhouse': return g(`<rect x="-2" y="-40" width="4" height="40" fill="#8A5A3B" ${st}/><rect x="-10" y="-58" width="20" height="18" fill="#8FC9E8" ${st}/><path d="M-13 -57 l13 -11 l13 11 z" fill="#E2453C" ${st}/><circle cx="0" cy="-50" r="3.4" fill="${O}"/><path d="M-4 -43 h8" ${st}/>` + (sn ? `<path d="M-13 -58 l13 -11 l13 11 q-13 -4 -26 0z" fill="${sn}"/>` : ''));
    case 'fountain2': return g(`<ellipse cx="0" cy="-4" rx="20" ry="8" fill="#B9C6DC" ${st}/><ellipse cx="0" cy="-6" rx="15" ry="5" fill="${ny ? '#E6F2FA' : '#8FC9E8'}"/><rect x="-3" y="-26" width="6" height="20" fill="#B9C6DC" ${st}/><ellipse cx="0" cy="-27" rx="9" ry="4" fill="#B9C6DC" ${st}/>` + (ny ? '' : `<path d="M0 -30 q-6 -8 -10 2 M0 -30 q6 -8 10 2" fill="none" stroke="#8FC9E8" stroke-width="2.4" stroke-linecap="round"/>`));
  } return ''; }

const W5Art = {
  /** Грядка: стадия 0 — бугорок, 1 — росток, 2 — кустик, 3 — созрело (цветок или плод цветом растения). */
  bed(p, stage, watered){ const O = THEME.outline, P = PLANTS[p] || {}, c = P.c || '#7FCB8F';
    let s = `<svg viewBox="0 0 80 70" xmlns="http://www.w3.org/2000/svg">${Art.contact(40, 58, 34, 7, .6)}<path d="M6 52 q34 -14 68 0 v6 q-34 10 -68 0 z" fill="${watered ? '#6B4430' : '#8A5A3B'}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/><path d="M14 52 q4 -3 8 0 M34 50 q4 -3 8 0 M54 52 q4 -3 8 0" stroke="#5A3A28" stroke-width="2" fill="none"/>`;
    if (!p) return s + '</svg>';
    if (stage >= 1) s += `<path d="M40 50 V${stage >= 2 ? 26 : 38}" stroke="#4E9A5A" stroke-width="3.4" stroke-linecap="round"/><path d="M40 44 q-11 -2 -14 -10 q11 0 14 8 M40 40 q11 -2 14 -10 q-11 0 -14 8" fill="#7FCB8F" stroke="${O}" stroke-width="1.8"/>`;
    else s += `<ellipse cx="40" cy="48" rx="7" ry="3" fill="#5A3A28"/>`;
    if (stage >= 2) s += `<path d="M40 34 q-13 -2 -16 -12 q13 0 16 9 M40 30 q13 -2 16 -12 q-13 0 -16 9" fill="#5FBF9A" stroke="${O}" stroke-width="1.8"/>`;
    if (stage >= 3){ if (p === 'pumpkin') s += `<ellipse cx="40" cy="44" rx="17" ry="11" fill="${c}" stroke="${O}" stroke-width="2.4"/><path d="M33 36 q-3 8 0 16 M47 36 q3 8 0 16" stroke="${O}" stroke-width="1.6" fill="none" opacity=".5"/><path d="M38 34 q2 -5 5 -6" stroke="#4E9A5A" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M30 40 q4 -4 10 -4" stroke="#fff" stroke-width="2" fill="none" opacity=".45"/>`;
      else if (p === 'strawberry') s += [[30, 34], [50, 30], [42, 22]].map(([a, b]) => `<path d="M${a - 5} ${b} q5 -3 10 0 q-1 9 -5 11 q-4 -2 -5 -11 z" fill="${c}" stroke="${O}" stroke-width="1.6"/><path d="M${a - 3} ${b - 1} l3 -3 l3 3" fill="#4E9A5A"/>`).join('');
      else if (p === 'sunflower') s += `<path d="M40 26 V12" stroke="#4E9A5A" stroke-width="3"/>` + Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return `<ellipse cx="${(40 + Math.cos(a) * 9).toFixed(1)}" cy="${(10 + Math.sin(a) * 9).toFixed(1)}" rx="5" ry="3" transform="rotate(${i * 36} ${(40 + Math.cos(a) * 9).toFixed(1)} ${(10 + Math.sin(a) * 9).toFixed(1)})" fill="${c}" stroke="${O}" stroke-width="1.2"/>`; }).join('') + `<circle cx="40" cy="10" r="6" fill="#8A5A3B" stroke="${O}" stroke-width="1.6"/>`;
      else s += [[30, 22], [50, 20], [40, 14]].map(([a, b]) => `<g>${[0, 72, 144, 216, 288].map(r => `<ellipse cx="${a}" cy="${b - 4}" rx="2.6" ry="4" fill="${c}" stroke="${O}" stroke-width="1" transform="rotate(${r} ${a} ${b})"/>`).join('')}<circle cx="${a}" cy="${b}" r="2.4" fill="#F5C04A"/></g>`).join('');
      s += `<path d="M18 16 l2 -4 l2 4 l-2 4 z M62 12 l2 -4 l2 4 l-2 4 z" fill="#FFF6D0" class="tw tw1"/>`; }
    if (watered && stage < 3) s += `<path d="M62 30 q3 5 0 7 q-3 -2 0 -7 z M68 38 q2.4 4 0 5.4 q-2.4 -1.4 0 -5.4 z" fill="#8FC9E8" stroke="${O}" stroke-width="1"/>`;
    return s + '</svg>'; },
  /** Упрощённая схема западной половины города (y 220…700) для выбора места украшения. */
  scheme(){ const O = THEME.outline, t = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="20" font-weight="800" fill="#2B1F35" font-family="sans-serif">${s}</text>`;
    return `<svg viewBox="0 220 720 480" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="220" width="720" height="480" fill="#E8DCC4"/>` +
      `<rect x="240" y="230" width="215" height="190" rx="14" fill="#BFE3B0" stroke="${O}" stroke-width="3"/><circle cx="345" cy="325" r="42" fill="#8FC9E8" stroke="${O}" stroke-width="3"/>` +
      `<rect x="470" y="230" width="240" height="190" rx="14" fill="#F5D7A8" stroke="${O}" stroke-width="3"/><rect x="10" y="230" width="215" height="190" rx="14" fill="#F2C98A" stroke="${O}" stroke-width="3" opacity=".6"/>` +
      `<rect x="0" y="470" width="720" height="160" fill="#D9C9E8" opacity=".7"/><rect x="0" y="630" width="720" height="40" fill="#F5D7A8"/><rect x="0" y="668" width="720" height="40" fill="#8FC9E8"/>` +
      t(345, 412, 'Парк') + t(590, 270, 'Рынок') + t(118, 330, 'Питомник') + t(360, 560, 'Улица мастерских') + t(620, 694, 'Набережная') + '</svg>'; },
};

const PHOTO = {
  places: { room:'Гостиная', garden:'Сад', town:'Площадь', beach:'Пляж' },
  poses: ['Сидит', 'Повернулся', 'Склонил голову', 'Подпрыгнул', 'Крупно'],
  moods: ['Без эмоции', 'Влюблён', 'Счастлив', 'Сонный', 'Удивлён', 'Поёт'],
  filters: { none:['Без фильтра', '', 0], warm:['Тёплый', '#FFB46A', .2], cold:['Прохладный', '#7FB8E8', .2], night:['Ночь', '#1E1A40', .42], retro:['Ретро', '#C9A06A', .28] },
  frames: { none:'Без рамки', wood:'Деревянная', gold:'Золотая', polaroid:'Полароид', hearts:'Сердечки' },
  W: 600, H: 450,
  bg(place){ const O = THEME.outline, W = this.W, H = this.H;
    if (place === 'garden') return `<rect width="${W}" height="${H}" fill="#BFE6F5"/><circle cx="500" cy="80" r="40" fill="#FFF3B0"/><path d="M0 250 q150 -60 300 -10 t300 -20 V${H} H0z" fill="#9BD3A0"/><path d="M0 300 q300 -40 600 0 V${H} H0z" fill="#7FCB8F"/>` + [60, 170, 430, 540].map((x, i) => `<path d="M${x} 300 v-40" stroke="#4E9A5A" stroke-width="4"/><circle cx="${x}" cy="252" r="12" fill="${['#E86A86', '#F5C04A', '#FFFFFF', '#C9B8F0'][i]}" stroke="${O}" stroke-width="2.4"/><circle cx="${x}" cy="252" r="4" fill="#F08A4B"/>`).join('') + `<path d="M0 260 h600" stroke="#fff" stroke-width="2" opacity=".2"/>`;
    if (place === 'town') return `<rect width="${W}" height="${H}" fill="#CFE8F5"/>` + [[20, 110, '#F2C98A', '#E2453C'], [160, 80, '#C9B8F0', '#5B4BC4'], [330, 120, '#F5D7A8', '#8A5A3B'], [460, 90, '#8FC9E8', '#E2453C']].map(([x, y, w, r]) => `<rect x="${x}" y="${y + 40}" width="120" height="${250 - y}" fill="${w}" stroke="${O}" stroke-width="3"/><path d="M${x - 8} ${y + 42} L${x + 60} ${y} L${x + 128} ${y + 42} z" fill="${r}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><rect x="${x + 22}" y="${y + 70}" width="26" height="30" rx="4" fill="#FFF6D0" stroke="${O}" stroke-width="2.4"/><rect x="${x + 72}" y="${y + 70}" width="26" height="30" rx="4" fill="#FFF6D0" stroke="${O}" stroke-width="2.4"/>`).join('') + `<rect y="290" width="${W}" height="${H - 290}" fill="#D9D0C3"/><path d="M0 290 h600" stroke="${O}" stroke-width="3"/>` + Array.from({ length: 8 }, (_, i) => `<path d="M${i * 80} 330 h40 M${i * 80 + 40} 380 h40" stroke="#BFB4A5" stroke-width="3"/>`).join('');
    if (place === 'beach') return `<rect width="${W}" height="${H}" fill="#BFE6F5"/><circle cx="110" cy="90" r="44" fill="#FFF3B0"/><rect y="200" width="${W}" height="90" fill="#5BB8B0"/><path d="M0 220 q30 -8 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/><path d="M0 290 q300 -30 600 0 V${H} H0z" fill="#F5D7A8"/><path d="M0 300 q300 -26 600 0" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/><path d="M470 360 l30 -60 l30 60 z" fill="#E86A86" stroke="${O}" stroke-width="3"/><path d="M500 300 v80" stroke="${O}" stroke-width="3"/>`;
    return `<rect width="${W}" height="${H}" fill="#F5E6CF"/><path d="M0 0 h600 v280 h-600z" fill="#F2DDBE"/>` + Array.from({ length: 10 }, (_, i) => `<path d="M${i * 60 + 30} 0 v280" stroke="#E8CFA8" stroke-width="10"/>`).join('') + `<rect x="210" y="50" width="180" height="120" rx="10" fill="#BFE6F5" stroke="${O}" stroke-width="4"/><path d="M300 50 v120 M210 110 h180" stroke="${O}" stroke-width="3"/><rect y="280" width="${W}" height="${H - 280}" fill="#C98A4B"/><path d="M0 280 h600" stroke="${O}" stroke-width="3"/>` + Array.from({ length: 6 }, (_, i) => `<path d="M0 ${300 + i * 28} h600" stroke="#B3773F" stroke-width="2"/>`).join('') + `<ellipse cx="300" cy="380" rx="200" ry="44" fill="#E86A86" opacity=".55" stroke="${O}" stroke-width="3"/>`; },
  mood(m, x, y){ const O = THEME.outline;
    if (m === 1) return [[x - 30, y - 10, 1], [x + 24, y - 24, .8]].map(([a, b, k]) => `<path transform="translate(${a} ${b}) scale(${k})" d="M0 6 C-10 -4 -4 -12 0 -5 C4 -12 10 -4 0 6 Z" fill="#E86A86" stroke="${O}" stroke-width="2"/>`).join('');
    if (m === 2) return [[x - 34, y], [x + 30, y - 16], [x + 6, y - 34]].map(([a, b]) => `<path transform="translate(${a} ${b})" d="M0 -9 L2.6 -2.6 L9 0 L2.6 2.6 L0 9 L-2.6 2.6 L-9 0 L-2.6 -2.6 Z" fill="#F5C04A" stroke="${O}" stroke-width="1.6"/>`).join('');
    if (m === 3) return `<text x="${x + 18}" y="${y - 6}" font-size="22" font-weight="900" fill="#5B4BC4" stroke="#fff" stroke-width="1">z</text><text x="${x + 32}" y="${y - 22}" font-size="16" font-weight="900" fill="#5B4BC4">z</text>`;
    if (m === 4) return `<path d="M${x + 26} ${y - 34} v16" stroke="${O}" stroke-width="5" stroke-linecap="round"/><circle cx="${x + 26}" cy="${y - 10}" r="3" fill="${O}"/>`;
    if (m === 5) return `<path transform="translate(${x + 24} ${y - 20})" d="M0 0 v-18 l12 -4 v16" fill="none" stroke="${O}" stroke-width="2.6"/><ellipse cx="${x + 21}" cy="${y - 20}" rx="4" ry="3" fill="${O}"/><ellipse cx="${x + 33}" cy="${y - 26}" rx="4" ry="3" fill="${O}"/>`;
    return ''; },
  frame(f){ const O = THEME.outline, W = this.W, H = this.H;
    if (f === 'wood') return `<path d="M0 0 H${W} V${H} H0 Z M18 18 V${H - 18} H${W - 18} V18 Z" fill="#B3773F" fill-rule="evenodd" stroke="${O}" stroke-width="4"/><path d="M18 18 H${W - 18}" stroke="#fff" stroke-width="2" opacity=".3"/>`;
    if (f === 'gold') return `<path d="M0 0 H${W} V${H} H0 Z M22 22 V${H - 22} H${W - 22} V22 Z" fill="#F5C04A" fill-rule="evenodd" stroke="${O}" stroke-width="4"/><path d="M11 11 H${W - 11} V${H - 11} H11 Z" fill="none" stroke="#C98A1B" stroke-width="2"/>` + [[22, 22], [W - 22, 22], [22, H - 22], [W - 22, H - 22]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="9" fill="#FFF3B0" stroke="${O}" stroke-width="2"/>`).join('');
    if (f === 'polaroid') return `<path d="M0 0 H${W} V${H} H0 Z M20 20 V${H - 70} H${W - 20} V20 Z" fill="#FFFDF7" fill-rule="evenodd" stroke="${O}" stroke-width="3"/><text x="${W / 2}" y="${H - 28}" text-anchor="middle" font-size="22" font-weight="800" fill="#2B1F35" font-family="sans-serif">Мурград · ${new Date().toLocaleDateString('ru-RU')}</text>`;
    if (f === 'hearts') return Array.from({ length: 22 }, (_, i) => { const t = i / 22, a = t < .25 ? [t * 4 * W, 14] : t < .5 ? [W - 14, (t - .25) * 4 * H] : t < .75 ? [W - (t - .5) * 4 * W, H - 14] : [14, H - (t - .75) * 4 * H]; return `<path transform="translate(${a[0].toFixed(0)} ${a[1].toFixed(0)})" d="M0 8 C-13 -5 -5 -15 0 -6 C5 -15 13 -5 0 8 Z" fill="${i % 2 ? '#E86A86' : '#F2A3B5'}" stroke="${O}" stroke-width="2"/>`; }).join('');
    return ''; },
  /** Вся сцена одной SVG-строкой (только то, что сгенерировала игра; имён игрока в ней нет). */
  scene(P){ const W = this.W, H = this.H; let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${this.bg(P.place)}`;
    P.cats.forEach((c, i) => { const cat = Cats.get(c.id); if (!cat) return; const v = playerView(cat), big = c.pose === 4 ? 1.3 : 1, w = 230 * big, h = w * 212 / 220, cx = W * c.x / 100, ground = P.place === 'room' || P.place === 'town' ? 400 : 410, jump = c.pose === 3 ? 40 : 0;
      const art = drawCat(v.pheno, v.seed, { char: v.char, rarity: v.rarity.tier, acc: cat.acc, groomed: Cats.groomed(cat), myth: cat.myth && MYTHS[cat.myth] ? cat.myth : undefined, uid: 'ph' + i });
      const tr = `translate(${cx.toFixed(0)} ${(ground - jump).toFixed(0)})` + (c.pose === 1 ? ' scale(-1 1)' : '') + (c.pose === 2 ? ' rotate(-9)' : '');
      s += Art.contact(cx, ground + 4, w * .36 * (jump ? .7 : 1), 10, jump ? .35 : .6) + `<g transform="${tr}">${art.replace('<svg ', `<svg x="${(-w / 2).toFixed(0)}" y="${(-h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" `)}</g>` + this.mood(c.mood, cx, ground - jump - h * .72); });
    const F = this.filters[P.filter] || this.filters.none; if (F[2]) s += `<rect width="${W}" height="${H}" fill="${F[1]}" opacity="${F[2]}"/>`;
    if (P.filter === 'retro' || P.filter === 'night') s += `<defs><radialGradient id="phV" cx=".5" cy=".5" r=".7"><stop offset=".6" stop-color="#2B1F35" stop-opacity="0"/><stop offset="1" stop-color="#2B1F35" stop-opacity=".45"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#phV)"/>`;
    if (P.filter === 'night') s += Array.from({ length: 14 }, (_, i) => `<circle cx="${(i * 97) % W}" cy="${(i * 53) % 180 + 10}" r="${1.5 + i % 3}" fill="#FFF6D0"/>`).join('');
    return s + this.frame(P.frame) + '</svg>'; },
};

Object.assign(UI, {
  /** Строки раздела «Приключения» в городе (этап 5). */
  w5Rows(row){ const g = Garden.st(), ready = g.beds.filter(b => Garden.ready(b)).length, cook = Object.keys(RECIPES).filter(r => Garden.canCook(r)).length;
    return [row('🌻', 'Сад и кухня', `${Season.name()}. ${ready ? `Созрело грядок: ${ready}! ` : ''}${cook ? `Можно приготовить: ${cook}.` : 'Сажай, поливай, собирай и готовь угощения.'}`, () => this.openGarden(), ready > 0),
      row('🏮', 'Украсить город', `Клумбы, скамейки, фонари. Поставлено: ${Object.keys(TownDecor.st().at).length} из ${TDECOR_SPOTS.length}.`, () => this.openTownDecor()),
      row('📸', 'Фото-ателье', 'Расставь котов, выбери позы, эмоции, фон и рамку — и сохрани картинку.', () => this.openPhoto())]; },

  /* ---------- Сад ---------- */
  openGarden(tab = 'garden'){ let sh, timer = 0; const body = el('div'), tabs = el('div', { class: 'tabs' });
    const cats = Cats.list().filter(c => Cats.isGrown(c) && !(typeof W3 !== 'undefined' && W3.onTrip(c.id))).slice(0, 2);
    const drawGarden = () => { const g = Garden.st(), now = Date.now();
      const scene = el('div', { class: 'gscene s-' + Season.id() }, el('div', { class: 'gsky' }), ...cats.map((c, i) => { const a = this.catArt(c, 'gcat'); a.style.left = (12 + i * 60) + '%'; a.style.animationDelay = (i * 1.4) + 's'; return a; }));
      const grid = el('div', { class: 'gbeds' }, ...g.beds.map((b, i) => { const pr = Garden.progress(b, now), stage = !b ? 0 : pr >= 1 ? 3 : pr >= .5 ? 2 : pr >= .15 ? 1 : 0, left = b ? Math.max(0, Garden.need(b) - (now - b.at)) : 0;
        const btn = el('button', { class: 'gbed' + (b && pr >= 1 ? ' ready' : ''), onclick: () => tapBed(i) }); btn.append(svgBox('gart', W5Art.bed(b && b.p, stage, b && b.w)),
          el('div', { class: 'gl', text: !b ? 'Пусто — посадить' : pr >= 1 ? `${PLANTS[b.p].name}: собрать!` : `${PLANTS[b.p].name} · ${Math.ceil(left / 60e3)} мин${b.w ? ' · полито' : ''}` }),
          ...(b && pr < 1 ? [el('div', { class: 'gbar' }, el('i', { style: `transform:scaleX(${pr.toFixed(3)})` }))] : [])); return btn; }));
      const bag = Object.entries(g.bag).filter(([, n]) => n > 0);
      body.replaceChildren(scene, el('div', { class: 'sub', text: `${Season.name()}: ${Season.text()}` }), grid,
        el('div', { class: 'muted', style: 'margin-top:8px', text: bag.length ? 'Урожай: ' + bag.map(([k, n]) => `${PLANTS[k].icon} ${PLANTS[k].name} ×${n}`).join(', ') : 'Урожая пока нет. Урожай не портится и не пропадает.' })); };
    const tapBed = i => { const b = Garden.st().beds[i];
      if (!b) return this.gardenSeed(i, () => draw());
      if (Garden.ready(b)){ const r = Garden.harvest(i); if (r.error) return this.toast(r.error); Sound.play('chime'); this.toast(`Собрано: ${PLANTS[r.p].name} ×${r.n}${Season.id() === 'autumn' ? ' (осенний урожай +1)' : ''}`); return draw(); }
      const r = Garden.water(i); if (r.error){ Sound.play('soft'); return this.toast(r.error); } Sound.play('pop'); this.toast('Полито — вырастет быстрее.'); draw(); };
    const drawKitchen = () => { body.replaceChildren(el('div', { class: 'sub', text: 'Готовь из урожая и рыбы. Угощение делает кота «Ухоженным». Бонусы скромные и честные.' }),
      ...Object.entries(RECIPES).map(([id, R]) => { const can = Garden.canCook(id);
        return el('div', { class: 'box krec' + (can ? '' : ' off') }, el('b', { text: R.name }), el('div', { class: 'muted', text: R.desc }),
          el('div', { class: 'kneed' }, ...Object.entries(R.need).map(([k, n]) => { const have = Garden.have(k), nm = k === 'fish' ? '🐟 любая рыба' : `${PLANTS[k].icon} ${PLANTS[k].name}`; return el('span', { class: 'chip' + (have >= n ? ' ok' : ''), text: `${nm}: ${Math.min(have, n)}/${n}` }); })),
          el('button', { class: 'btn small' + (can ? '' : ' alt'), text: 'Приготовить', onclick: () => { const r = Garden.cook(id); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
            Sound.play('chime'); FX.burst(innerWidth / 2, innerHeight / 2, 12); this.toast(`Готово! ${[r.give.treat ? `+${r.give.treat} ${ITEMS.treat.icon}` : '', r.give.coins ? `+${r.give.coins} монет` : ''].filter(Boolean).join(', ')}`); draw(); } })); })); };
    const draw = () => { if (sh && !document.body.contains(sh.sh)){ clearInterval(timer); return; } tabs.replaceChildren(...[['garden', '🌱 Сад'], ['kitchen', '🍳 Кухня']].map(([k, t]) => el('button', { class: 'btn small' + (tab === k ? '' : ' alt'), text: t, onclick: () => { tab = k; draw(); } })));
      if (tab === 'garden') drawGarden(); else drawKitchen(); };
    draw(); timer = setInterval(() => { if (!sh || !document.body.contains(sh.sh)) return clearInterval(timer); if (!document.hidden && tab === 'garden') drawGarden(); }, 10000);
    sh = this.sheet(el('div', { class: 'title', text: 'Сад и кухня' }), tabs, body, el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Закрыть', onclick: () => sh.close() }))); },
  gardenSeed(i, done){ let sh; sh = this.sheet(el('div', { class: 'title', text: 'Что посадим?' }), el('div', { class: 'sub', text: `Время — настоящее. ${Season.id() === 'spring' ? 'Весной всё растёт на 20% быстрее. ' : ''}Полив ускоряет рост на треть. Ничего не вянет.` }),
      el('div', { class: 'w3list' }, ...Object.entries(PLANTS).map(([p, P]) => el('button', { class: 'w3row', onclick: () => { const r = Garden.plant(i, p); if (r.error){ Sound.play('soft'); return this.toast(r.error); } Sound.play('pop'); sh.close(); done(); } },
        el('span', { class: 'w3i', text: P.icon }), el('span', { class: 'w3t' }, el('b', { text: `${P.name} · ${P.seed} монет` }), el('span', { class: 'muted', text: `${P.desc} Растёт ${P.min >= 60 ? P.min / 60 + ' ч' : P.min + ' мин'}, урожай ×${P.yield}.` }))))),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Отмена', onclick: () => sh.close() }))); },

  /* ---------- Украшения города ---------- */
  openTownDecor(){ let sh, pick = null; const map = el('div', { class: 'tdmap' }), list = el('div', { class: 'shop' }), hint = el('div', { class: 'sub' });
    const draw = () => { const at = TownDecor.st().at;
      hint.textContent = pick ? `Выбрано: ${TDECOR[pick].name}. Нажми на свободное место (кружок).` : 'Выбери украшение, потом место на карте. Нажми на поставленное украшение, чтобы убрать его.';
      map.innerHTML = W5Art.scheme(); map.append(...TDECOR_SPOTS.map(([x, y], k) => { const id = at[k]; const b = el('button', { class: 'tdspot' + (id ? ' on' : '') + (pick && !id ? ' free' : ''), style: `left:${(x / 720 * 100).toFixed(1)}%;top:${((y - 220) / 480 * 100).toFixed(1)}%`, title: id ? TDECOR[id].name : 'Свободно', onclick: () => {
          if (id){ if (TownDecor.remove(k).ok){ Sound.play('soft'); this.toast(`${TDECOR[id].name} убрано.`); draw(); } return; }
          if (!pick) return this.toast('Сначала выбери украшение ниже.'); const r = TownDecor.buy(pick, k); if (r.error){ Sound.play('soft'); return this.toast(r.error); } Sound.play('coin'); this.toast(`${TDECOR[pick].name} — на месте! Посмотри в городе.`); pick = null; draw(); } });
        if (id) b.innerHTML = `<svg viewBox="-30 -70 60 76" xmlns="http://www.w3.org/2000/svg">${TDECOR_ART(id, 0, 0, Holiday.look())}</svg>`; return b; }));
      list.replaceChildren(...Object.entries(TDECOR).map(([id, T]) => { const a = el('div'); a.innerHTML = `<svg viewBox="-32 -72 64 80" xmlns="http://www.w3.org/2000/svg">${TDECOR_ART(id, 0, 0, false)}</svg>`;
        return el('div', { class: 'it' + (pick === id ? ' sel' : '') }, a, el('div', { class: 'nm', text: T.name }), el('div', { class: 'd', text: T.desc }), el('button', { class: 'btn small' + (pick === id ? '' : ' alt'), text: `${pick === id ? 'Выбрано' : 'Выбрать'} · ${T.price}`, onclick: () => { pick = pick === id ? null : id; Sound.play('blip'); draw(); } })); })); };
    draw(); sh = this.sheet(el('div', { class: 'title', text: 'Украсить город' }), el('div', { class: 'muted', text: 'Только для красоты: никаких бонусов и обязательств. Убрать можно в любой момент (монеты не возвращаются).' }), hint, map, list,
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Готово', onclick: () => { sh.close(); if (this.current === 'town') this.show('town'); } }))); },

  /* ---------- Фото-ателье ---------- */
  openPhoto(){ let sh; const P = { place: 'room', filter: 'none', frame: 'none', cats: [] }, pic = el('div', { class: 'phview' }), ctl = el('div'), out = el('div');
    const pool = Cats.list().filter(c => !(typeof W3 !== 'undefined' && W3.onTrip(c.id)));
    const opt = (title, entries, key) => el('div', { class: 'phrow' }, el('b', { text: title }), el('div', { class: 'chips' }, ...entries.map(([k, t]) => el('button', { class: 'chip' + (P[key] === k ? ' on' : ''), text: t, onclick: () => { P[key] = k; Sound.play('blip'); draw(); } }))));
    const draw = () => { pic.innerHTML = PHOTO.scene(P);
      ctl.replaceChildren(opt('Место', Object.entries(PHOTO.places), 'place'), opt('Фильтр', Object.entries(PHOTO.filters).map(([k, v]) => [k, v[0]]), 'filter'), opt('Рамка', Object.entries(PHOTO.frames), 'frame'),
        el('div', { class: 'phrow' }, el('b', { text: `Коты в кадре (${P.cats.length} из 3)` }), ...P.cats.map((c, i) => { const cat = Cats.get(c.id);
          return el('div', { class: 'phcat' }, el('span', { class: 'nm', text: cat ? cat.name : '?' }),
            el('button', { class: 'btn small alt', text: '←', onclick: () => { c.x = Math.max(12, c.x - 8); draw(); } }), el('button', { class: 'btn small alt', text: '→', onclick: () => { c.x = Math.min(88, c.x + 8); draw(); } }),
            el('button', { class: 'btn small alt', text: PHOTO.poses[c.pose], onclick: () => { c.pose = (c.pose + 1) % PHOTO.poses.length; draw(); } }),
            el('button', { class: 'btn small alt', text: PHOTO.moods[c.mood], onclick: () => { c.mood = (c.mood + 1) % PHOTO.moods.length; if (c.mood === 0 || c.mood === 5) Sound.play('blip'); draw(); } }),
            el('button', { class: 'btn small alt', text: '✕', onclick: () => { P.cats.splice(i, 1); draw(); } })); }),
          P.cats.length < 3 && pool.length ? el('button', { class: 'btn small', text: '+ Добавить кота', onclick: () => this.pickCat('Кто будет в кадре?', pool.filter(c => !P.cats.some(x => x.id === c.id)), c => { P.cats.push({ id: c.id, x: [30, 70, 50][P.cats.length] || 50, pose: 0, mood: 0 }); draw(); }) }) : null),
        el('div', { class: 'row' }, el('button', { class: 'btn', text: 'Сохранить картинку', onclick: () => this.makePng(() => this.photoCanvas(P), 'Мурград-фото', out) }))); };
    if (pool.length) P.cats.push({ id: pool[0].id, x: 50, pose: 0, mood: 2 });
    draw(); sh = this.sheet(el('div', { class: 'title', text: 'Фото-ателье' }), pic, ctl, out, el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Закрыть', onclick: () => sh.close() }))); },
  async photoCanvas(P){ const cv = document.createElement('canvas'); cv.width = PHOTO.W * 2; cv.height = PHOTO.H * 2; const x = cv.getContext('2d');
    await new Promise((res, rej) => { const im = new Image(); im.onload = () => { x.drawImage(im, 0, 0, cv.width, cv.height); res(); }; im.onerror = rej; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(PHOTO.scene(P)); });
    return cv; },
});
