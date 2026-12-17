function drawCat(ph, seed, opts = {}){
  const P = 'k' + (opts.uid != null ? opts.uid : ++_catUid), O = THEME.outline;
  const R = mulberry32((seed >>> 0) ^ 0x9E3779B9);
  const col = coatColors(ph.color, R);
  if (opts.myth && MYTHS[opts.myth] && MYTHS[opts.myth].coat){ const m = MYTHS[opts.myth].coat; col.base = hsl(...m.base); col.shade = hsl(...m.shade); col.light = hsl(...m.light); } // особый мех мифического кота (только облик)
  const TORT = ph.color === 'tortie' || ph.color === 'bluecream' || ph.color === 'choctortie', point = ph.pattern === 'point';
  // «Маска» (колорпойнт): светлое тело, окрас — на ушах, морде, лапах и хвосте
  const pts = col.base; if (point){ col.base = col.light; col.light = hsl(40, 30, 96); }
  const star = ph.fur === 'star';
  const ch = CHARACTERS.find(c => c.id === opts.char) || CHARACTERS[0], expr = ch.expr;
  const rare = opts.rarity || rarityOf(ph).tier;
  const scale = { small:.86, normal:1, big:1.12 }[ph.size] || 1;
  const longFur = ph.fur === 'long', rex = ph.fur === 'rex';
  const sw = 4.5, J = (a) => (R() * 2 - 1) * a; // джиттер по seed
  const out = [];
  const st = (fill, w = sw) => `fill="${fill}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

  // --- контуры частей тела ---
  const BODY = 'M62 186 C55 150 70 112 100 112 C130 112 145 150 138 186 Z';
  const HEAD = ph.mouth === 'puffy'
    ? 'M54 90 C52 60 75 46 100 46 C125 46 148 60 146 90 C146 112 124 123 100 123 C76 123 54 112 54 90 Z'
    : 'M58 88 C56 60 76 46 100 46 C124 46 144 60 142 88 C142 109 122 121 100 121 C78 121 58 109 58 88 Z';
  const EARS = {
    pointy:['M60 74 L64 26 L96 50 Z', 'M68 63 L68 39 L87 52 Z'],
    tufted:['M60 74 L64 26 L96 50 Z', 'M68 63 L68 39 L87 52 Z'],
    round: ['M59 72 C54 40 70 30 94 50 Z', 'M66 63 C63 46 72 41 86 52 Z'],
    long:  ['M62 72 L52 8 L94 48 Z', 'M68 62 L60 25 L86 50 Z'],
    fold:  ['M60 70 C56 50 66 40 92 50 Z', 'M66 62 C64 52 70 48 84 52 Z'],
  }[ph.ears] || ['M60 74 L64 26 L96 50 Z', 'M68 63 L68 39 L87 52 Z'];

  out.push(`<defs><clipPath id="${P}b"><path d="${BODY}"/></clipPath><clipPath id="${P}h"><path d="${HEAD}"/></clipPath></defs>`);
  out.push(`<ellipse cx="100" cy="191" rx="${52 * scale}" ry="7" fill="${O}" opacity=".18"/>`);
  out.push(`<g class="cat-root" transform="translate(100 192) scale(${scale}) translate(-100 -192)"><g class="breath">`);

  // слой редкости (задний). Дополнение 2: свой набор эффектов у каждого редкого/легендарного кота (rareFx), без общего «золотого набора»
  const GOLD = THEME.yellow, fx = opts.myth ? null : opts.fx !== undefined ? opts.fx : rareFx(ph, seed, rare), FR = mulberry32(((seed >>> 0) ^ 0x51F15EED) >>> 0);
  const star4 = (x, y, r, fill, w, sc) => `<path d="M${x.toFixed(1)} ${(y - r).toFixed(1)} Q${x.toFixed(1)} ${y.toFixed(1)} ${(x + r).toFixed(1)} ${y.toFixed(1)} Q${x.toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${(y + r).toFixed(1)} Q${x.toFixed(1)} ${y.toFixed(1)} ${(x - r).toFixed(1)} ${y.toFixed(1)} Q${x.toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${(y - r).toFixed(1)} Z" fill="${fill}"${w ? ` stroke="${sc || O}" stroke-width="${w}" stroke-linejoin="round"` : ''}/>`;
  const MH = { O, st, star4, col, P };
  if (opts.myth) out.push(mythLayer(opts.myth, 'back', MH));
  if (fx) out.push(fxDraw('back'));

  // хвост (обводка — толстой линией снизу, цвет — тоньше сверху)
  const TAILS = {
    long:  'M132 178 C172 182 182 150 168 124',
    bob:   'M132 178 C146 182 154 174 152 166',
    curly: 'M132 178 C170 184 178 150 160 142 C146 136 146 156 158 154',
    spring:'M132 178 L152 172 L140 162 L158 154 L144 144 L162 136',
  };
  const tw = longFur ? 22 : 13;
  const tp = TAILS[ph.tail] || TAILS.long;
  const tps = ph.tail === 'twin' ? ['M132 178 C176 178 184 142 166 118', 'M128 184 C150 196 174 192 180 172'] : [tp];
  const tdash = (R() * 10).toFixed(1);
  out.push(`<g class="tail">`);
  for (const t of tps){
    out.push(`<path d="${t}" fill="none" stroke="${O}" stroke-width="${tw + sw * 2}" stroke-linecap="round" stroke-linejoin="round"/>`);
    out.push(`<path d="${t}" fill="none" stroke="${point ? pts : col.base}" stroke-width="${tw}" stroke-linecap="round" stroke-linejoin="round"/>`);
    if (ph.pattern === 'tabby' || ph.pattern === 'marble' || TORT) out.push(`<path d="${t}" fill="none" stroke="${col.shade}" stroke-width="${tw}" stroke-dasharray="5 9" stroke-dashoffset="${tdash}"/>`);
  }
  if (fx && fx.acc === 'ribbons') for (const [x, y] of (ph.tail === 'twin' ? [[166, 118], [180, 172]] : [[168, 124]])) out.push(bow(x, y, fx.col, .8));
  out.push(`</g>`);

  // тело
  out.push(`<path d="${BODY}" ${st(col.base)}/>`);
  const bodyPat = [];
  bodyPat.push(`<ellipse cx="100" cy="162" rx="21" ry="28" fill="${col.light}"/>`);
  patternLayer(bodyPat, 'body');
  if (star) for (let i = 0; i < 9; i++) bodyPat.push(star4(68 + R() * 64, 124 + R() * 56, 2.6 + R() * 2.2, i % 3 ? '#FFFFFF' : '#CFE8FF', 1.2, '#6F8FD0'));
  if (ph.color === 'golden') for (let i = 0; i < 6; i++) bodyPat.push(`<path d="M${(70 + R() * 60).toFixed(1)} ${(130 + R() * 46).toFixed(1)} l3 -5" stroke="#FFF1B8" stroke-width="2.4" stroke-linecap="round"/>`);
  if (rex) for (let i = 0; i < 8; i++){ const x = 68 + R() * 64, y = 128 + R() * 50; bodyPat.push(`<path d="M${x.toFixed(1)} ${y.toFixed(1)} q4 -6 8 0" fill="none" stroke="${col.shade}" stroke-width="2.6" stroke-linecap="round"/>`); }
  if (fx) bodyPat.push(fxDraw('body')); if (opts.myth) bodyPat.push(mythLayer(opts.myth, 'body', MH));
  out.push(`<g clip-path="url(#${P}b)">${bodyPat.join('')}</g><path d="${BODY}" fill="none" stroke="${O}" stroke-width="${sw}"/>`);
  if (longFur) out.push(`<path d="M72 112 Q70 128 80 127 Q84 138 93 132 Q100 142 107 132 Q116 138 120 127 Q130 128 128 112 Z" ${st(col.light, 3.5)}/>`);

  // лапы
  const pawFill = ph.paws === 'socks' ? THEME.white : point ? pts : col.base, prx = ph.paws === 'mittens' ? 18 : 14, pry = ph.paws === 'mittens' ? 11 : 9;
  if (ph.paws === 'beans') out.push(`<circle cx="70" cy="186" r="7" ${st(col.base, 3.5)}/><circle cx="130" cy="186" r="7" ${st(col.base, 3.5)}/>`);
  for (const x of [84, 116]){
    out.push(`<ellipse cx="${x}" cy="184" rx="${prx}" ry="${pry}" ${st(pawFill)}/>`);
    out.push(`<path d="M${x - 4} 186 L${x - 4} 191 M${x + 4} 186 L${x + 4} 191" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`);
  }

  // щёчный пух (за головой)
  if (longFur) for (const m of [0, 1]) out.push(`<path transform="${m ? 'matrix(-1 0 0 1 200 0)' : ''}" d="M64 90 L44 96 L56 102 L46 110 L66 110 Z" ${st(col.base, 3.5)}/>`);

  // уши (за головой); у «Растяпы» правое ухо набок
  for (const m of [0, 1]){
    let tf = m ? 'matrix(-1 0 0 1 200 0)' : '';
    if (m && expr === 'flop') tf += ' rotate(-42 78 60)';
    out.push(`<g transform="${tf}"><g${m ? ' class="ear-r"' : ''}><path d="${EARS[0]}" ${st(point ? pts : col.base)}/><path d="${EARS[1]}" fill="${THEME.pink}"/>` +
      (ph.ears === 'tufted' ? `<path d="M64 27 L58 10 M64 27 L66 9 M64 27 L72 13" stroke="${O}" stroke-width="3.2" stroke-linecap="round"/>` : '') +
      (ph.ears === 'fold' ? `<path d="M64 50 C70 40 84 42 90 51 C82 56 72 58 64 50 Z" ${st(col.base, 3)}/>` : '') + `</g></g>`);
  }

  // голова
  out.push(`<path d="${HEAD}" ${st(col.base)}/>`);
  const headPat = []; patternLayer(headPat, 'head');
  if (fx) headPat.push(fxDraw('head')); if (opts.myth) headPat.push(mythLayer(opts.myth, 'head', MH));
  if (star) for (let i = 0; i < 3; i++) headPat.push(star4(66 + R() * 68, 54 + R() * 14, 2.4 + R() * 1.6, '#FFFFFF', 1.1, '#6F8FD0'));
  out.push(`<g clip-path="url(#${P}h)">${headPat.join('')}${point ? '' : `<ellipse cx="100" cy="104" rx="18" ry="12" fill="${col.light}" opacity=".9"/>`}</g><path d="${HEAD}" fill="none" stroke="${O}" stroke-width="${sw}"/>`);

  // глаза
  const EY = 84, EX = [84, 116];
  const eyeCol = i => opts.myth === 'star' ? '#FFE08A' : ph.eyes === 'odd' ? (i ? EYE_COLORS.amber : EYE_COLORS.blue) : (EYE_COLORS[ph.eyes] || EYE_COLORS.amber);
  const pj = J(1);
  // игра 3.3: прищур хитрого — редкость (1 из 20 хитрых по seed, ≈0,75% всех котов); остальные хитрые смотрят вбок с открытыми глазами и ухмыляются
  const squint = expr === 'sly' && drawCat.squint(seed), side = expr === 'sly' && !squint ? 2.6 : 0;
  EX.forEach((x, i) => {
    const px = x + pj + side + (expr === 'cross' ? (i ? -3.5 : 3.5) : 0);
    const E = fx && fx.eye, ec = eyeCol(i);
    if (E === 'glow') out.push(`<ellipse cx="${x}" cy="${EY}" rx="14" ry="15.5" fill="${ec}" opacity=".45"/><ellipse cx="${x}" cy="${EY}" rx="11.5" ry="13" fill="${ec}" opacity=".5"/>`);
    if (E === 'goldring') out.push(`<ellipse cx="${x}" cy="${EY}" rx="12.5" ry="14" fill="${GOLD}" opacity=".6"/>`);
    if (opts.myth) out.push(mythLayer(opts.myth, 'eyeback', MH, x, EY));
    out.push(`<ellipse cx="${x}" cy="${EY}" rx="9" ry="10.5" ${st(ec, 3)}/>`);
    if (E === 'iris') out.push(`<path d="M${x - 7} ${EY + 3} Q${x} ${EY + 11} ${x + 7} ${EY + 3}" fill="none" stroke="${i ? '#C9F2FF' : '#FFE7A8'}" stroke-width="3" opacity=".9"/><path d="M${x - 6} ${EY - 4} Q${x} ${EY - 10} ${x + 6} ${EY - 4}" fill="none" stroke="#F2A3D9" stroke-width="2" opacity=".75"/>`);
    if (E === 'starpupil' || (opts.myth && MYTHS[opts.myth].starEyes)) out.push(star4(px, EY + 1, 6.2, O));
    else out.push(`<ellipse cx="${px.toFixed(1)}" cy="${EY + 1 - (expr === 'proud' ? 2 : 0)}" rx="3.6" ry="7" fill="${O}"/>`); // гордый — «подбородок вверх»: взгляд чуть выше
    out.push(E === 'glint' ? star4(px + 2.8, EY - 3.6, 4.2, '#fff') : `<circle cx="${(px + 2.6).toFixed(1)}" cy="${EY - 3.5 - (expr === 'proud' ? 2 : 0)}" r="2.4" fill="#fff"/>`);
  });
  // веки по характеру (пункт 12: дружелюбнее). Опущенные веки — только у сонного; хитрый щурит один глаз;
  // деловой — мягкий сосредоточенный прищур дугой (не прямая «хмурая» линия); гордый — без век, смотрит чуть вверх и улыбается.
  const lidLine = (x, eL, eR) => `<path d="M${x - 11} ${eL} Q${x} ${EY - 27} ${x + 11} ${eR} Z" fill="${col.base}"/><path d="M${x - 10} ${eL} L${x + 10} ${eR}" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`;
  if (expr === 'sleepy') EX.forEach(x => out.push(lidLine(x, EY + 2, EY + 2)));
  if (squint) out.push(lidLine(EX[1], EY - 1, EY + 2)); // один глаз прищурен — только у редких хитрецов (игра 3.3)
  if (expr === 'busy') EX.forEach(x => out.push(`<path d="M${x - 11} ${EY - 5} Q${x} ${EY - 12} ${x + 11} ${EY - 5} L${x + 11} ${EY - 15} L${x - 11} ${EY - 15} Z" fill="${col.base}"/><path d="M${x - 10} ${EY - 5} Q${x} ${EY - 11.5} ${x + 10} ${EY - 5}" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`));
  // моргание (скрыто, включается анимацией)
  out.push(`<g class="blink" style="display:none">` + EX.map(x => `<ellipse cx="${x}" cy="${EY}" rx="11" ry="12.5" fill="${col.base}"/><path d="M${x - 9} ${EY + 1} Q${x} ${EY + 6} ${x + 9} ${EY + 1}" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`).join('') + `</g>`);
  if (fx && fx.eye === 'mark') out.push(`<circle cx="100" cy="62" r="13" fill="${THEME.mint}" opacity=".28"/>` + [0, 1, 2, 3, 4, 5].map(k => { const a = k * Math.PI / 3 - Math.PI / 2;
    return `<path d="M${(100 + Math.cos(a) * 10).toFixed(1)} ${(62 + Math.sin(a) * 11).toFixed(1)} L${(100 + Math.cos(a) * 15).toFixed(1)} ${(62 + Math.sin(a) * 16).toFixed(1)}" stroke="#BFF5E0" stroke-width="2.4" stroke-linecap="round"/>`; }).join(''));
  if (ph.eyes === 'third') out.push(`<ellipse cx="100" cy="62" rx="6.5" ry="7.5" ${st(THEME.mint, 3)}/><ellipse cx="100" cy="63" rx="2.4" ry="4.6" fill="${O}"/><circle cx="102" cy="60" r="1.7" fill="#fff"/>`);

  // нос, рот, усы
  out.push(`<path d="M95 95 Q100 93 105 95 L100 100 Z" ${st(THEME.pink, 2.6)}/>`);
  if (expr === 'flop') out.push(`<path d="M90 102 Q100 117 110 102 Q100 106 90 102 Z" ${st(THEME.pink, 3)}/>`);
  else if (expr === 'proud') out.push(`<path d="M100 100 Q100 106 95 106 Q91 106 89 100.5 M100 100 Q100 106 105 106 Q109 106 111 100.5" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`); // лёгкая улыбка
  else if (expr === 'sly') out.push(`<path d="M100 100 Q100 105 95 105 Q92 105 91 102 M100 100 Q101 104.5 106 104 Q110 103 112 98.5" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`); // ухмылка набок
  else out.push(`<path d="M100 100 Q100 105 95 105 Q92 105 91 102 M100 100 Q100 105 105 105 Q108 105 109 102" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`);
  if (ph.mouth === 'fang') out.push(`<path d="M91.5 103 L94 113 L98 104.5 Z" ${st(THEME.white, 2.4)}/>`);
  if (expr === 'tongue') out.push(`<path d="M97 104 Q97 112 101 112 Q105 112 104 104 Z" ${st(THEME.pink, 2.4)}/>`);
  const wl = ph.mouth === 'whiskers' ? 22 : 0;
  for (const m of [0, 1]) out.push(`<path transform="${m ? 'matrix(-1 0 0 1 200 0)' : ''}" d="M80 99 L${60 - wl} ${95 - wl * .2} M80 102 L${58 - wl} 102 M80 105 L${61 - wl} ${109 + wl * .2}" stroke="${O}" stroke-width="2" stroke-linecap="round" opacity=".75"/>`);
  if (ph.mouth === 'moustache') for (const m of [0, 1]) out.push(`<path transform="${m ? 'matrix(-1 0 0 1 200 0)' : ''}" d="M100 100 C94 97 87 99 84 104 C82 108 86 110 88 107" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`);

  // уход (не генетика): украшение и блеск «Ухоженный» — только из opts
  const ACC = opts.acc && GROOM.acc[opts.acc];
  if (ACC && opts.acc.startsWith('collar')) out.push(`<path d="M74 119 Q100 132 126 119" fill="none" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M74 119 Q100 132 126 119" fill="none" stroke="${ACC.c}" stroke-width="5" stroke-linecap="round"/>` +
    (opts.acc === 'collar_gold' ? `<circle cx="100" cy="131" r="5" fill="${GOLD}" ${st(GOLD, 2.4)}/>` : ''));
  // правки 6: украшения салона (kind). Шея — ниже подбородка (голова кончается на y≈121); узор, глаза, уши и хвост не закрываются
  if (ACC && ACC.kind && ACC.kind !== 'wreath' && ACC.kind !== 'clip'){ const K = ACC.kind, c = ACC.c, c2 = ACC.c2 || '#FFFFFF', neck = 'M76 119 Q100 132 124 119';
    const q = t => [(1 - t) * (1 - t) * 78 + 2 * (1 - t) * t * 100 + t * t * 122, (1 - t) * (1 - t) * 119 + 2 * (1 - t) * t * 134 + t * t * 119]; // точки на шее
    if (K === 'scarf') out.push(`<path d="${neck}" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="${neck}" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>` +
      `<path d="M84 121 l2 7 M96 124 l1 7 M108 124 l-1 7 M118 121 l-2 7" stroke="${c2}" stroke-width="2.6" stroke-linecap="round"/><path d="M88 125 L82 150 L93 151 L97 127 Z" ${st(c, 3)}/>` +
      `<path d="M84 136 h9 M83 143 h9" stroke="${c2}" stroke-width="2.4"/><path d="M82 151 v4 M86 151 v5 M90 151 v4" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>`);
    if (K === 'bandana') out.push(`<path d="M76 119 Q100 130 124 119 L101 147 Q100 149 99 147 Z" ${st(c, 3)}/><path d="M80 121 Q100 130 120 121" fill="none" stroke="#fff" stroke-width="2" opacity=".35"/>` +
      [[91, 127], [106, 127], [99, 137], [113, 123], [86, 123]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.1" fill="${c2}"/>`).join(''));
    if (K === 'tie') out.push(`<path d="${neck}" fill="none" stroke="${O}" stroke-width="5.5" stroke-linecap="round"/><path d="${neck}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="M100 128 L85 120 Q83 128 85 136 Z M100 128 L115 120 Q117 128 115 136 Z" ${st(c, 2.6)}/><path d="M88 124 l5 3 M112 124 l-5 3" stroke="#fff" stroke-width="1.6" opacity=".45"/><rect x="96" y="124" width="8" height="8" rx="2.5" ${st(c, 2.2)}/>`);
    if (K === 'bell') out.push(`<path d="${neck}" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="${neck}" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M94.5 136 Q94 128 100 127.5 Q106 128 105.5 136 Z" ${st(GOLD, 2.2)}/><path d="M93 136 h14" ${st(GOLD, 2.2)}/><circle cx="100" cy="138.5" r="1.8" fill="${O}"/><path d="M97 130 q1.5 -1.5 3 -1.6" stroke="#fff" stroke-width="1.4" fill="none" opacity=".7"/>`);
    if (K === 'medal'){ const heart = c !== GOLD; out.push(`<path d="M78 119 Q100 134 122 119" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/><path d="M78 119 Q100 134 122 119" fill="none" stroke="${GOLD}" stroke-width="1.6" stroke-dasharray="2.4 1.6" stroke-linecap="round"/>` +
      (heart ? `<path d="M100 146 C88 138 92 129 100 134 C108 129 112 138 100 146 Z" ${st(c, 2.4)}/><path d="M95 135 q2 -2 4 -1" stroke="#fff" stroke-width="1.5" fill="none" opacity=".7"/>`
        : `<path d="M100 129 l2.6 5.3 5.8 .8 -4.2 4.1 1 5.8 -5.2 -2.7 -5.2 2.7 1 -5.8 -4.2 -4.1 5.8 -.8 z" ${st(GOLD, 2.2)}/><circle cx="98" cy="135" r="1.1" fill="#fff" opacity=".8"/>`)); }
    if (K === 'pearls') out.push(Array.from({ length: 11 }, (_, i) => { const [x, y] = q(i / 10), big = i === 5; return `<circle cx="${x.toFixed(1)}" cy="${(y + (big ? 2.5 : 0)).toFixed(1)}" r="${big ? 3.8 : 2.6}" fill="${c}" stroke="${O}" stroke-width="1.3"/><circle cx="${(x - .8).toFixed(1)}" cy="${(y - .9 + (big ? 2.5 : 0)).toFixed(1)}" r="${big ? 1.2 : .8}" fill="#fff"/>`; }).join(''));
    if (K === 'daisy') out.push(`<path d="${neck}" fill="none" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="${neck}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>` +
      [0, 1, 2, 3, 4, 5].map(i => { const a = i * Math.PI / 3; return `<ellipse cx="${(100 + Math.cos(a) * 5.5).toFixed(1)}" cy="${(131 + Math.sin(a) * 5.5).toFixed(1)}" rx="3.6" ry="2.4" transform="rotate(${i * 60} ${(100 + Math.cos(a) * 5.5).toFixed(1)} ${(131 + Math.sin(a) * 5.5).toFixed(1)})" ${st('#FFFFFF', 1.4)}/>`; }).join('') + `<circle cx="100" cy="131" r="3" ${st(GOLD, 1.4)}/>`); }
  // дополнение 3: праздничный наряд (только облик): шарфик на шее, колпачок на голове
  if (opts.hol === 'scarf') out.push(`<path d="M72 117 Q100 134 128 117" fill="none" stroke="${O}" stroke-width="14" stroke-linecap="round"/><path d="M72 117 Q100 134 128 117" fill="none" stroke="#E2453C" stroke-width="9" stroke-linecap="round"/>` +
    `<path d="M80 121 l4 8 M92 125 l3 8 M106 125 l-2 8 M118 121 l-4 8" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M112 124 L118 160 L106 160 L104 126 Z" ${st('#E2453C', 3.4)}/><path d="M106 136 h9 M107 147 h10" stroke="#FFFFFF" stroke-width="3"/><path d="M106 160 v5 M110 160 v6 M114 160 v5 M118 160 v6" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`);
  if (opts.hol === 'hat') out.push(`<g transform="translate(104 50) rotate(12)"><path d="M-34 0 Q-26 -40 4 -50 Q34 -58 50 -28 Q40 -36 30 -32 Q30 -14 34 0 Z" ${st('#E2453C', 3.6)}/>` +
    `<path d="M-24 -6 Q-16 -34 6 -42" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".45"/>` +
    `<rect x="-40" y="-8" width="80" height="16" rx="8" ${st('#FFFFFF', 3.6)}/><circle cx="50" cy="-26" r="9" ${st('#FFFFFF', 3.2)}/></g>`);
  // правки 6: венок — над макушкой между ушами (выше «М» на лбу, не заходит на уши); заколка — у основания правого уха, не у глаза
  if (ACC && ACC.kind === 'wreath') out.push(`<path d="M88 45 Q100 31 112 45" fill="none" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M88 45 Q100 31 112 45" fill="none" stroke="#3FA885" stroke-width="3" stroke-linecap="round"/>` +
    [[90.5, 41.5, ACC.c], [95, 37.5, ACC.c2], [100, 36, ACC.c], [105, 37.5, ACC.c2], [109.5, 41.5, ACC.c]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.3" ${st(c, 1.6)}/><circle cx="${x}" cy="${y}" r="1" fill="${c === GOLD ? '#E2453C' : GOLD}"/>`).join('') +
    `<path d="M92.6 38.6 l1.2 -3.2 M107.4 38.6 l-1.2 -3.2" stroke="#2E8A6C" stroke-width="2" stroke-linecap="round"/>`);
  if (ACC && ACC.kind === 'clip') out.push(ACC.c === GOLD ? `<path d="M136 72 l1.6 3.3 3.6 .5 -2.6 2.5 .6 3.6 -3.2 -1.7 -3.2 1.7 .6 -3.6 -2.6 -2.5 3.6 -.5 z" ${st(GOLD, 1.8)}/>`
    : `<circle cx="134.5" cy="78" r="3.4" ${st(ACC.c, 1.6)}/><circle cx="138.5" cy="77.5" r="3.2" ${st(ACC.c, 1.6)}/><path d="M136 74.5 q1 -4 4 -4.5 q-1 3 -4 4.5" fill="#3FA885" stroke="${O}" stroke-width="1.2"/><circle cx="133.5" cy="77" r=".9" fill="#fff"/>`);
  if (ACC && opts.acc.startsWith('bow')) out.push(`<g transform="translate(122 52) rotate(18)"><path d="M0 0 L-13 -8 L-13 8 Z M0 0 L13 -8 L13 8 Z" ${st(ACC.c, 2.6)}/><circle r="4" ${st(ACC.c, 2.4)}/></g>`);
  if (opts.groomed) for (let i = 0; i < 3; i++){ const a = -0.4 + i * 1.3, x = 100 + Math.cos(a) * 62, y = 120 + Math.sin(a) * 50;
    out.push(`<g class="twinkle" style="animation-delay:${(i * .5).toFixed(1)}s">${star4(x, y, 5.5, '#FFFFFF', 1.6, '#8FC9E8')}</g>`); }

  // слой редкости (передний): аксессуар и немного частиц ауры спереди; мифический облик — поверх всего
  if (fx) out.push(fxDraw('front'));
  if (opts.myth) out.push(mythLayer(opts.myth, 'front', MH));

  out.push(`</g></g>`);
  return `<svg viewBox="-10 -12 220 212" xmlns="http://www.w3.org/2000/svg" class="cat">${out.join('')}</svg>`;

  // --- дополнение 2: особые эффекты редких и легендарных котов (FR — свой генератор, чтобы не менять облик обычных котов) ---
  function bow(x, y, c, s = 1){ return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 L-11 -7 L-11 7 Z M0 0 L11 -7 L11 7 Z" ${st(c, 2.4)}/><circle r="3.6" ${st(c, 2.2)}/></g>`; }
  function ring(n, rx = 90, ry = 86, cy = 106){ const pts = [], a0 = FR() * 6.283;
    for (let i = 0; i < n; i++){ let a = a0 + i * 6.283 / n + (FR() - .5) * .5; const s = Math.sin(a); if (s > .55) a += s > 0 ? 1.1 : 0; // не под лапами
      pts.push([100 + Math.cos(a) * (rx - FR() * 12), cy + Math.sin(a) * (ry - FR() * 12)]); }
    return pts; }
  // полировка C: частицы кольца — две группы с одной анимацией на каждую (было по анимации на частицу: в Котопедии набиралось 30)
  var fxRaw; function anim(k, s){ return fx.anim && !fxRaw ? `<g class="fxp" style="animation-delay:${(k * .45 % 3).toFixed(2)}s">${s}</g>` : s; }
  function fxGroups(ps, n = 2){ return fx.anim ? Array.from({ length: n }, (_, j) => `<g class="fxp fxg" style="animation-delay:-${(j * 1.8).toFixed(1)}s">${ps.filter((_, k) => k % n === j).join('')}</g>`).join('') : ps.join(''); }
  function particle(kind, x, y, k){ const c = fx.col, f = v => v.toFixed(1), s = .8 + FR() * .5;
    switch (kind){
      case 'petals': return anim(k, `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(4.5 * s)}" ry="${f(7.5 * s)}" fill="${k % 2 ? '#F7B6C8' : c}" stroke="${O}" stroke-width="1.6" transform="rotate(${(FR() * 180) | 0} ${f(x)} ${f(y)})"/>`);
      case 'bubbles': return anim(k, `<circle cx="${f(x)}" cy="${f(y)}" r="${f(5 * s)}" fill="#fff" fill-opacity=".35" stroke="#5FA8D3" stroke-width="2"/><circle cx="${f(x - 1.6 * s)}" cy="${f(y - 1.8 * s)}" r="${f(1.4 * s)}" fill="#fff"/>`);
      case 'snow': { const r = 6 * s, l = [0, 1, 2].map(j => { const a = j * Math.PI / 3; return `M${f(x - Math.cos(a) * r)} ${f(y - Math.sin(a) * r)} L${f(x + Math.cos(a) * r)} ${f(y + Math.sin(a) * r)}`; }).join(' ');
        return anim(k, `<path d="${l}" stroke="#7FB3D9" stroke-width="3.6" stroke-linecap="round"/><path d="${l}" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`); }
      case 'fireflies': return anim(k, `<circle cx="${f(x)}" cy="${f(y)}" r="${f(7 * s)}" fill="${c}" opacity=".3"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(2.6 * s)}" fill="#FFF6A8" stroke="${O}" stroke-width=".9"/>`);
      case 'notes': return anim(k, `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)}) rotate(${((FR() - .5) * 30) | 0})"><ellipse cx="-3" cy="6" rx="4.2" ry="3.2" ${st(c, 1.8)}/><path d="M1 6 V-9 Q6 -7 8 -3" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/></g>`);
      case 'leaves': return anim(k, `<g transform="translate(${f(x)} ${f(y)}) rotate(${(FR() * 360) | 0}) scale(${f(s)})"><path d="M0 -8 Q6 0 0 8 Q-6 0 0 -8 Z" fill="${k % 2 ? '#7FCB8F' : '#A8E0B4'}" stroke="${O}" stroke-width="1.6"/><path d="M0 -6 V6" stroke="${O}" stroke-width="1"/></g>`);
      case 'embers': return anim(k, `<circle cx="${f(x)}" cy="${f(y)}" r="${f(5 * s)}" fill="#F08A4B" opacity=".25"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(2.4 * s)}" fill="${k % 2 ? '#F5C04A' : '#F08A4B'}" stroke="${O}" stroke-width=".9"/>`);
      case 'stars': return anim(k, star4(x, y, (k % 3 ? 4 : 6.5) * s, k % 2 ? '#fff' : c, 1.4));
      default: return anim(k, star4(x, y, 4 * s, c, 1.4));
    } }
  function cloud(x, y, s){ return `<g transform="translate(${x} ${y}) scale(${s})" opacity=".92"><path d="M-16 6 Q-20 -4 -10 -5 Q-8 -14 2 -12 Q10 -18 15 -8 Q24 -6 19 6 Z" fill="#fff" stroke="#B9C4E8" stroke-width="2.4" stroke-linejoin="round"/></g>`; }
  function fxDraw(part){ const c = fx.col, o = [], A = fx.aura, AC = fx.acc;
    if (part === 'back'){
      if (A === 'halo') o.push(`<circle cx="100" cy="112" r="92" fill="${c}" opacity=".22"/><circle cx="100" cy="112" r="70" fill="${c}" opacity=".18"/>`);
      else if (A === 'rainbow') ['#F7B6C8', '#FFE08A', '#BFE3A8', '#A9D4F2', '#C9B8F0'].forEach((rc, i) => { const r = 98 - i * 6; o.push(`<path d="M${100 - r} 118 A${r} ${r} 0 0 1 ${100 + r} 118" fill="none" stroke="${rc}" stroke-width="6.5" opacity=".75"/>`); });
      else if (A === 'moonlight') o.push(`<circle cx="100" cy="110" r="94" fill="#DCE6FF" opacity=".45"/><circle cx="100" cy="110" r="72" fill="#EEF3FF" opacity=".4"/><circle cx="156" cy="26" r="15" fill="#FFF1B8" stroke="${O}" stroke-width="2.4"/><circle cx="162" cy="21" r="12.5" fill="#E4ECFF"/>`);
      else if (A === 'clouds') o.push(cloud(36, 40, 1.1), cloud(166, 58, .9), cloud(28, 132, .8), cloud(176, 140, 1));
      else if (A){ if (A === 'stars') o.push(`<circle cx="100" cy="110" r="94" fill="#2E3A7A" opacity=".16"/>`);
        if (A === 'embers') o.push(`<ellipse cx="100" cy="176" rx="74" ry="22" fill="#F08A4B" opacity=".16"/>`);
        if (A === 'fireflies' || A === 'petals' || A === 'leaves' || A === 'notes') o.push(`<circle cx="100" cy="110" r="90" fill="${c}" opacity=".12"/>`);
        fxRaw = true; const ps = ring(A === 'notes' ? 5 : 8).map(([x, y], k) => particle(A, x, y, k)); fxRaw = false; o.push(fxGroups(ps)); }
      if (AC === 'cape') o.push(`<path d="M68 116 Q46 156 54 192 L146 192 Q154 156 132 116 Q100 130 68 116 Z" ${st(c)}/><path d="M60 186 L140 186" stroke="${O}" stroke-width="2" opacity=".3"/>`);
    }
    if (part === 'body' || part === 'head'){ const hd = part === 'head', F = fx.fur;
      const yb = hd ? 50 : 122, yh = hd ? 60 : 66;
      if (F === 'shimmer') for (let i = 0; i < (hd ? 2 : 3); i++){ const x = 64 + i * 24 + FR() * 10, y = yb + 10 + FR() * (yh - 20);
        o.push(`<path ${fx.anim ? 'class="fxs" ' : ''}d="M${x.toFixed(1)} ${(y + 14).toFixed(1)} L${(x + 14).toFixed(1)} ${y.toFixed(1)}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45"/>`); }
      if (F === 'glitter') for (let i = 0; i < (hd ? 5 : 11); i++) o.push(star4(62 + FR() * 76, yb + FR() * yh, 1.6 + FR() * 1.6, i % 3 ? '#fff' : c));
      if (F === 'sheen') o.push(`<defs><linearGradient id="${P}sh${part}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F7B6C8"/><stop offset=".35" stop-color="#FFE08A"/><stop offset=".65" stop-color="#A9D4F2"/><stop offset="1" stop-color="#C9B8F0"/></linearGradient></defs><rect ${fx.anim ? 'class="fxs" ' : ''}x="40" y="${hd ? 40 : 108}" width="120" height="${hd ? 90 : 90}" fill="url(#${P}sh${part})" opacity=".32"/>`);
      if (F === 'constellation'){ const groups = hd ? 1 : 2;
        for (let gI = 0; gI < groups; gI++){ const pts = Array.from({ length: 4 }, (_, i) => [66 + gI * 36 + i * 9 + FR() * 6, yb + 8 + FR() * (yh - 18)]);
          o.push(`<path d="M${pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L')}" fill="none" stroke="#CFE8FF" stroke-width="1.4" opacity=".9"/>`);
          pts.forEach(p => o.push(`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.2" fill="#fff" stroke="#6F8FD0" stroke-width="1"/>`)); } }
    }
    if (part === 'front'){
      if (A && !['halo', 'rainbow', 'moonlight', 'clouds'].includes(A)){ fxRaw = true; const ps = [[30, 156], [172, 150]].map(([x, y], k) => particle(A, x + FR() * 8, y + FR() * 10, k + 9)); fxRaw = false; o.push(fxGroups(ps, 1)); }
      if (AC === 'crown') o.push(`<path d="M84 48 L81 30 L91 38 L100 25 L109 38 L119 30 L116 48 Z" ${st(GOLD, 3)}/><circle cx="100" cy="41" r="3.4" fill="${c}" stroke="${O}" stroke-width="1.6"/><path d="M84 47 L116 47" stroke="${O}" stroke-width="2"/>`);
      if (AC === 'tiara') o.push(`<path d="M76 54 Q100 40 124 54" fill="none" stroke="${O}" stroke-width="6.5" stroke-linecap="round"/><path d="M76 54 Q100 40 124 54" fill="none" stroke="#EEF0FA" stroke-width="3" stroke-linecap="round"/><path d="M100 34 L105 42 L100 50 L95 42 Z" ${st(c, 2)}/><circle cx="86" cy="47" r="2.6" ${st(c, 1.4)}/><circle cx="114" cy="47" r="2.6" ${st(c, 1.4)}/>`);
      if (AC === 'laurel') for (const m of [0, 1]){ const lv = [[72, 58], [76, 50], [82, 44], [89, 40], [96, 38]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="6.5" fill="#8CCB66" stroke="${O}" stroke-width="1.6" transform="rotate(${-60 + i * 22} ${x} ${y})"/>`).join('');
        o.push(`<g transform="${m ? 'matrix(-1 0 0 1 200 0)' : ''}"><path d="M70 62 Q78 44 98 38" fill="none" stroke="#5E9A45" stroke-width="2.4"/>${lv}</g>`); }
      if (AC === 'flowers') [[72, 56], [84, 46], [100, 42], [116, 46], [128, 56]].forEach(([x, y], i) => o.push(`<g transform="translate(${x} ${y})">${[0, 1, 2, 3, 4].map(j => { const a = j * 1.2566; return `<circle cx="${(Math.cos(a) * 3.6).toFixed(1)}" cy="${(Math.sin(a) * 3.6).toFixed(1)}" r="3" fill="${i % 2 ? '#F7B6C8' : c}" stroke="${O}" stroke-width="1.2"/>`; }).join('')}<circle r="2.2" fill="#F5C04A" stroke="${O}" stroke-width="1"/></g>`));
      if (AC === 'scarf') o.push(`<path d="M70 114 Q100 132 130 114 L133 125 Q100 145 67 125 Z" ${st(c, 3)}/><path d="M112 130 L122 156 L109 156 L104 134 Z" ${st(c, 3)}/><path d="M80 122 L82 128 M92 126 L93 133 M106 127 L106 134 M118 124 L120 130" stroke="${O}" stroke-width="1.6" opacity=".35"/>`);
      if (AC === 'bowtie') o.push(`<g transform="translate(100 124)"><path d="M0 0 L-14 -8 L-14 8 Z M0 0 L14 -8 L14 8 Z" ${st(c, 2.6)}/><rect x="-4" y="-4.5" width="8" height="9" rx="2.5" ${st(c, 2.2)}/></g>`);
      if (AC === 'monocle') o.push(`<circle cx="116" cy="84" r="12.5" fill="#fff" fill-opacity=".14" stroke="${GOLD}" stroke-width="3.2"/><circle cx="116" cy="84" r="12.5" fill="none" stroke="${O}" stroke-width="1.2"/><path d="M127 90 Q136 104 128 118" fill="none" stroke="${GOLD}" stroke-width="1.8" stroke-dasharray="2.5 2"/>`);
      if (AC === 'medal') o.push(`<path d="M90 116 L100 136 L110 116" fill="none" stroke="${O}" stroke-width="7.5" stroke-linejoin="round"/><path d="M90 116 L100 136 L110 116" fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="round"/><circle cx="100" cy="140" r="7.5" ${st(GOLD, 2.6)}/>${star4(100, 140, 3.6, '#FFF4C7')}`);
      if (AC === 'bow') o.push(`<g transform="rotate(-18 76 50)">${bow(76, 50, c, 1)}</g>`);
    }
    return o.join(''); }
  // --- узоры (рисуются внутри clipPath силуэта) ---
  function patternLayer(arr, part){
    const sh = col.shade;
    if (TORT) for (let i = 0; i < (part === 'body' ? 4 : 2); i++){
      const x = part === 'body' ? 66 + R() * 68 : 66 + R() * 68, y = part === 'body' ? 124 + R() * 56 : 54 + R() * 50;
      arr.push(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(9 + R() * 6).toFixed(1)}" ry="${(8 + R() * 5).toFixed(1)}" fill="${sh}"/>`); }
    switch (ph.pattern){
      case 'tabby':
        if (part === 'body') for (let k = 0; k < 3; k++){ const y = 138 + k * 15 + J(2);
          arr.push(`<path d="M56 ${y} Q70 ${y - 5} 82 ${y + 3} M144 ${y} Q130 ${y - 5} 118 ${y + 3}" fill="none" stroke="${sh}" stroke-width="5" stroke-linecap="round"/>`); }
        else arr.push(`<path d="M90 50 L92 63 M100 47 L100 62 M110 50 L108 63 M56 84 L69 87 M57 94 L69 94 M144 84 L131 87 M143 94 L131 94" fill="none" stroke="${sh}" stroke-width="4.2" stroke-linecap="round"/>`);
        break;
      case 'spots':
        for (let i = 0; i < (part === 'body' ? 7 : 3); i++){
          const x = 64 + R() * 72, y = part === 'body' ? 124 + R() * 56 : 50 + R() * 18;
          arr.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(4 + R() * 3.5).toFixed(1)}" fill="${sh}"/>`); }
        break;
      case 'patches': {
        const side = R() < .5 ? -1 : 1;
        if (part === 'body') arr.push(`<ellipse cx="${100 + side * 28}" cy="${150 + J(8)}" rx="22" ry="20" fill="${THEME.white}"/><ellipse cx="${100 - side * 30}" cy="${170 + J(6)}" rx="16" ry="14" fill="${sh}"/>`);
        else arr.push(`<ellipse cx="${100 + side * 24}" cy="${60 + J(4)}" rx="22" ry="18" fill="${sh}"/><ellipse cx="100" cy="106" rx="26" ry="16" fill="${THEME.white}"/>`);
        break; }
      case 'bicolor': // белая манишка, живот и щёки
        if (part === 'body') arr.push(`<path d="M70 196 C70 160 82 128 100 120 C118 128 130 160 130 196 Z" fill="${THEME.white}"/>`);
        else arr.push(`<path d="M58 122 C62 104 78 96 100 ${(90 + J(3)).toFixed(1)} C122 96 138 104 142 122 Z" fill="${THEME.white}"/>`);
        break;
      case 'ticked': // мелкие крапинки по всей шерсти («агути»)
        for (let i = 0; i < (part === 'body' ? 34 : 14); i++){ const x = 60 + R() * 80, y = part === 'body' ? 116 + R() * 70 : 48 + R() * 40;
          arr.push(`<path d="M${x.toFixed(1)} ${y.toFixed(1)} l1.6 -3" stroke="${sh}" stroke-width="2" stroke-linecap="round" opacity=".7"/>`); }
        if (part === 'head') arr.push(`<path d="M92 50 L94 60 M100 47 L100 59 M108 50 L106 60" stroke="${sh}" stroke-width="3" stroke-linecap="round" opacity=".6"/>`);
        break;
      case 'marble': // широкие разводы и «яблочко» на боку
        if (part === 'body'){ const sd = R() < .5 ? -1 : 1, cx = 100 + sd * 24;
          arr.push(`<path d="M56 ${132 + J(3)} Q84 ${122 + J(4)} 100 140 T146 ${136 + J(3)}" fill="none" stroke="${sh}" stroke-width="7" stroke-linecap="round"/>`,
            `<circle cx="${cx}" cy="${164 + J(4)}" r="12" fill="none" stroke="${sh}" stroke-width="6"/><circle cx="${cx}" cy="${164}" r="3.5" fill="${sh}"/>`,
            `<path d="M58 182 Q80 172 96 186" fill="none" stroke="${sh}" stroke-width="6" stroke-linecap="round"/>`); }
        else arr.push(`<path d="M86 52 Q92 64 100 56 Q108 64 114 52 M58 84 Q68 78 72 90 M142 84 Q132 78 128 90" fill="none" stroke="${sh}" stroke-width="4.5" stroke-linecap="round"/>`);
        break;
      case 'point': // тёмная маска на морде (тело уже светлое)
        if (part === 'head') arr.push(`<ellipse cx="100" cy="${(97 + J(2)).toFixed(1)}" rx="27" ry="23" fill="${pts}" opacity=".92"/><path d="M58 62 Q66 58 74 60 M142 62 Q134 58 126 60" stroke="${pts}" stroke-width="8" stroke-linecap="round"/>`);
        else arr.push(`<path d="M62 190 C60 176 66 170 74 172 M138 190 C140 176 134 170 126 172" stroke="${pts}" stroke-width="10" stroke-linecap="round" opacity=".55"/>`);
        break;
      case 'moon': { // полумесяц: светлый круг, «надкушенный» вторым кругом цвета шерсти
        const moon = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFF1C9"/><circle cx="${(x + r * .45).toFixed(1)}" cy="${(y - r * .3).toFixed(1)}" r="${(r * .85).toFixed(1)}" fill="${col.base}"/>`;
        if (part === 'body') arr.push(moon(118 + J(3), 146 + J(4), 11));
        else arr.push(moon(100, 60, 8));
        break; }
      case 'swirl': {
        const sp = (x, y, r) => `<path d="M${x - r} ${y} a${r} ${r} 0 1 1 ${r} ${r} a${r * .62} ${r * .62} 0 1 1 ${-r * .62} ${-r * .62} a${r * .3} ${r * .3} 0 1 1 ${r * .3} ${r * .3}" fill="none" stroke="${sh}" stroke-width="3.6" stroke-linecap="round"/>`;
        if (part === 'body'){ arr.push(sp(76, 150 + J(4), 9)); arr.push(sp(124, 150 + J(4), 9)); }
        else arr.push(sp(100, 58, 6));
        break; }
    }
  }
}
/** Игра 3.3: прищуренный глаз у хитрого — только по seed, у 1 из 20 хитрых (≈0,75% всех котов). Свой хеш: не зависит от других случайностей облика. */
drawCat.squint = seed => (Math.imul(((seed >>> 0) ^ 0x5A17C0DE) >>> 0, 2654435761) >>> 0) % 1000 < 50;

