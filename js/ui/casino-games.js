/* Этап 2 (ночь 16.12): казино «Мурлюкс» — «Мурджек» (блекджек с котами), «Кот на шкафу» (кошачья игра на множитель),
   символы слота в стиле игры. Всё рисуется кодом (SVG, общий контур THEME.outline), анимации — только transform и opacity. */
const CasinoArt = {
  O(){ return THEME.outline; },
  /** Голова котика одним путём (круг + два уха) — для карт с числом котиков. */
  head(x, y, r){ const f = v => v.toFixed(1); return `M${f(x - r)} ${f(y)} a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0 a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0 Z M${f(x - r * .95)} ${f(y - r * .35)} L${f(x - r * .75)} ${f(y - r * 1.45)} L${f(x - r * .1)} ${f(y - r * .95)} Z M${f(x + r * .95)} ${f(y - r * .35)} L${f(x + r * .75)} ${f(y - r * 1.45)} L${f(x + r * .1)} ${f(y - r * .95)} Z`; },
  /** Лапка-масть одним путём: подушечка и четыре пальчика. */
  paw(x, y, r){ const f = v => v.toFixed(1), c = (cx, cy, rr) => `M${f(cx - rr)} ${f(cy)} a${f(rr)} ${f(rr)} 0 1 0 ${f(2 * rr)} 0 a${f(rr)} ${f(rr)} 0 1 0 ${f(-2 * rr)} 0Z`;
    return `M${f(x - r * .62)} ${f(y + r * .35)} q0 ${f(-r * .62)} ${f(r * .62)} ${f(-r * .62)} q${f(r * .62)} 0 ${f(r * .62)} ${f(r * .62)} q0 ${f(r * .45)} ${f(-r * .62)} ${f(r * .45)} q${f(-r * .62)} 0 ${f(-r * .62)} ${f(-r * .45)}Z ` +
      c(x - r * .78, y - r * .32, r * .24) + c(x - r * .3, y - r * .72, r * .26) + c(x + r * .3, y - r * .72, r * .26) + c(x + r * .78, y - r * .32, r * .24); },
  /** Игра 1.5: обычная колода. Внутренние id мастей и значений (JACK_SUITS, JACK_RANKS) прежние — меняется только вид и название. */
  SUIT: { ginger:{ s:'♥', name:Tr('черви'), red:true }, calico:{ s:'♦', name:Tr('бубны'), red:true }, tabby:{ s:'♣', name:Tr('трефы'), red:false }, black:{ s:'♠', name:Tr('пики'), red:false } },
  RANK: { kit:Tr('В'), queen:Tr('Д'), king:Tr('К'), ace:Tr('Т') },
  RANK_NAME: { kit:Tr('валет'), queen:Tr('дама'), king:Tr('король'), ace:Tr('туз') },
  RED: '#E2453C', INK: '#2E2340',
  suitCol(sid){ const S0 = this.SUIT[sid]; return S0 && !S0.red ? this.INK : this.RED; },
  /** Название карты для игрока: «туз ♠», «7 ♥». */
  cardName(c){ const [r, sid] = String(c).split(':'), S0 = this.SUIT[sid]; return (this.RANK_NAME[r] || r) + (S0 ? ' ' + S0.s : ''); },
  /** Масть одним путём с центром (x, y) и «радиусом» r; flip — перевёрнутая (нижняя половина карты). */
  suitPath(sid, x, y, r, flip = false){ const f = v => v.toFixed(2), p = (a, b) => f(x + a * r) + ' ' + f(y + (flip ? -b : b) * r), sw = flip ? 0 : 1, R = v => f(v * r);
    if (sid === 'ginger') return `M${p(0, .9)} C${p(-.25, .68)} ${p(-1, .18)} ${p(-1, -.32)} C${p(-1, -.82)} ${p(-.42, -1.02)} ${p(0, -.55)} C${p(.42, -1.02)} ${p(1, -.82)} ${p(1, -.32)} C${p(1, .18)} ${p(.25, .68)} ${p(0, .9)} Z`;
    if (sid === 'calico') return `M${p(0, -1)} Q${p(.32, -.45)} ${p(.74, 0)} Q${p(.32, .45)} ${p(0, 1)} Q${p(-.32, .45)} ${p(-.74, 0)} Q${p(-.32, -.45)} ${p(0, -1)} Z`;
    if (sid === 'black') return `M${p(0, -1)} C${p(.25, -.7)} ${p(1, -.25)} ${p(1, .22)} C${p(1, .68)} ${p(.42, .82)} ${p(.1, .45)} Q${p(.12, .82)} ${p(.34, 1)} L${p(-.34, 1)} Q${p(-.12, .82)} ${p(-.1, .45)} C${p(-.42, .82)} ${p(-1, .68)} ${p(-1, .22)} C${p(-1, -.25)} ${p(-.25, -.7)} ${p(0, -1)} Z`;
    // трефы: три лепестка одним контуром (без внутренних линий) и ножка
    return `M${p(-.383, -.304)} A${R(.44)} ${R(.44)} 0 1 ${sw} ${p(.383, -.304)} A${R(.44)} ${R(.44)} 0 1 ${sw} ${p(.1, .303)} Q${p(.12, .8)} ${p(.34, 1)} L${p(-.34, 1)} Q${p(-.12, .8)} ${p(-.1, .303)} A${R(.44)} ${R(.44)} 0 1 ${sw} ${p(-.383, -.304)} Z`; },
  /** Кошачий портрет на картинке: король — кот в короне, дама — кошка с бантом и жемчугом, валет — котёнок-паж в берете. */
  face(r, sid){ const O = this.O(), robe = this.SUIT[sid] && this.SUIT[sid].red ? '#E2453C' : '#5B4BC4', kid = r === 'kit', cx = 30, cy = kid ? 41 : 40, rr = kid ? 8.2 : 9;
    const fur = r === 'king' ? '#F08A4B' : r === 'queen' ? '#E9E3EF' : '#C2A47E', muz = r === 'king' ? '#FFD9B0' : r === 'queen' ? '#FFFFFF' : '#EEDCC2', f = v => v.toFixed(1);
    const ear = s => `M${f(cx + s * rr * .78)} ${f(cy - rr * .5)} L${f(cx + s * rr * .68)} ${f(cy - rr * 1.2)} L${f(cx + s * rr * .3)} ${f(cy - rr * .92)} Z`;
    const ex = kid ? 3.5 : 3.7, ey = cy - rr * .16, eR = kid ? [1.9, 2.3] : [1.5, 1.9];
    let s = `<rect x="11" y="16" width="38" height="52" rx="4" fill="${Art.light(robe, .82)}" stroke="${O}" stroke-width="1.3"/><rect x="13.5" y="18.5" width="33" height="47" rx="3" fill="none" stroke="${robe}" stroke-width=".8" opacity=".5"/>` +
      `<path d="M13 66.5 Q14 54 22 52 Q30 56.5 38 52 Q46 54 47 66.5 Z" fill="${robe}" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/><path d="M22 52 Q30 57.5 38 52" fill="none" stroke="#F5C04A" stroke-width="1.8"/>` +
      `<path d="M16 64 Q17 57 22 54.5" fill="none" stroke="#FFFFFF" stroke-width="1.4" opacity=".3"/>` +
      `<path d="${this.head(cx, cy, rr)}" fill="${fur}" stroke="${O}" stroke-width="1.7" stroke-linejoin="round"/><path d="${ear(-1)} ${ear(1)}" fill="#F2A3B5"/>` +
      (kid ? `<path d="M27.4 ${f(cy - rr * .82)} l.6 2.4 M30 ${f(cy - rr * .9)} v2.6 M32.6 ${f(cy - rr * .82)} l-.6 2.4" stroke="#8A6E4E" stroke-width="1" stroke-linecap="round"/>` : '') +
      `<ellipse cx="${cx}" cy="${f(cy + rr * .38)}" rx="${f(rr * .5)}" ry="${f(rr * .34)}" fill="${muz}"/>` +
      `<ellipse cx="${f(cx - ex)}" cy="${f(ey)}" rx="${eR[0]}" ry="${eR[1]}" fill="${O}"/><ellipse cx="${f(cx + ex)}" cy="${f(ey)}" rx="${eR[0]}" ry="${eR[1]}" fill="${O}"/>` +
      `<circle cx="${f(cx - ex + .55)}" cy="${f(ey - .7)}" r=".6" fill="#FFFFFF"/><circle cx="${f(cx + ex + .55)}" cy="${f(ey - .7)}" r=".6" fill="#FFFFFF"/>` +
      `<path d="M29 ${f(cy + rr * .2)} h2 l-1 1.2 z" fill="#E86A86"/><path d="M30 ${f(cy + rr * .2 + 1.2)} q-1.4 1.4 -2.6 .5 M30 ${f(cy + rr * .2 + 1.2)} q1.4 1.4 2.6 .5" fill="none" stroke="${O}" stroke-width=".9" stroke-linecap="round"/>` +
      `<path d="M${f(cx - rr * .62)} ${f(cy + rr * .28)} h-5.5 M${f(cx - rr * .62)} ${f(cy + rr * .45)} l-5 1.2 M${f(cx + rr * .62)} ${f(cy + rr * .28)} h5.5 M${f(cx + rr * .62)} ${f(cy + rr * .45)} l5 1.2" stroke="${O}" stroke-width=".6" opacity=".6"/>`;
    if (r === 'king') s += `<path d="M19 53.6 Q30 59.4 41 53.6 L42 57.2 Q30 63.4 18 57.2 Z" fill="#FFFFFF" stroke="${O}" stroke-width="1"/><path d="M23 57.6 v1.6 M30 60 v1.6 M37 57.6 v1.6" stroke="${O}" stroke-width="1.2" stroke-linecap="round"/>` +
      `<path d="M23.5 32.2 L22.4 24.6 L26.4 28 L30 22.4 L33.6 28 L37.6 24.6 L36.5 32.2 Z" fill="#F5C04A" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/><path d="M23.8 30.4 H36.2" stroke="#C9952A" stroke-width="1"/><circle cx="30" cy="28.6" r="1.2" fill="#E86A86" stroke="${O}" stroke-width=".6"/><path d="M25 26.6 l1 1.4" stroke="#FFFFFF" stroke-width=".9" opacity=".7"/>` +
      `<path d="M43.5 65 L45 47" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/><path d="M43.5 65 L45 47" stroke="#F5C04A" stroke-width="1.4" stroke-linecap="round"/><circle cx="45.1" cy="46" r="2" fill="#F5C04A" stroke="${O}" stroke-width=".9"/>`;
    if (r === 'queen') s += `<path d="M${f(cx - ex - 1)} ${f(ey - 1.6)} l-1.2 -1.1 M${f(cx + ex + 1)} ${f(ey - 1.6)} l1.2 -1.1" stroke="${O}" stroke-width=".8" stroke-linecap="round"/>` +
      [22.5, 26.2, 30, 33.8, 37.5].map((x, i) => `<circle cx="${x}" cy="${[53.6, 55.4, 56.1, 55.4, 53.6][i]}" r="1.15" fill="#FFFFFF" stroke="${O}" stroke-width=".55"/>`).join('') +
      `<path d="M22.6 31 l-4.6 -3 v6 z M22.6 31 l4.6 -3 v6 z" fill="#E86A86" stroke="${O}" stroke-width="1" stroke-linejoin="round"/><circle cx="22.6" cy="31" r="1.4" fill="#F7B5C6" stroke="${O}" stroke-width=".8"/>`;
    if (kid) s += `<path d="M20.5 52.2 q2 2.6 3.8 0 q1.9 2.6 3.8 0 q1.9 2.6 3.8 0 q1.9 2.6 3.8 0 q1.9 2.6 3.8 0" fill="#FFFFFF" stroke="${O}" stroke-width=".9" stroke-linejoin="round"/>` +
      `<path d="M21.5 ${f(cy - rr * .62)} Q22 ${f(cy - rr * 1.45)} 31 ${f(cy - rr * 1.4)} Q39.5 ${f(cy - rr * 1.3)} 39 ${f(cy - rr * .7)} Q31 ${f(cy - rr * 1.02)} 21.5 ${f(cy - rr * .62)} Z" fill="${robe}" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>` +
      `<path d="M35.5 ${f(cy - rr * 1.25)} q4.5 -5.5 9 -6.2 q-1.6 4.8 -8 7.4 z" fill="#F5C04A" stroke="${O}" stroke-width=".9" stroke-linejoin="round"/>`;
    return s; },
  /** Карта «Мурджека» 60×84: обычные масти и значения, угловые значки сверху и снизу, кошачьи картинки, узорная рубашка (пункт 9, игра 1.5). */
  card(c, back = false){ const O = this.O();
    if (back){ let lat = ''; for (let row = 0; row < 5; row++) for (let col = 0; col < 3; col++) lat += this.paw(17 + col * 13 + (row % 2) * 6.5, 17 + row * 13, 4) + ' ';
      return `<svg viewBox="0 0 60 84" class="jcard back" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="56" height="80" rx="7" fill="#5B4BC4" stroke="${O}" stroke-width="2.6"/>` +
        `<rect x="7" y="7" width="46" height="70" rx="4" fill="#4A3BAE" stroke="#F5C04A" stroke-width="1.6"/><path d="${lat}" fill="#8C7FE0"/><rect x="11" y="11" width="38" height="62" rx="3" fill="none" stroke="#F5C04A" stroke-width=".8" opacity=".7"/><path d="M8 10 l44 64" stroke="#FFFFFF" stroke-width="6" opacity=".12"/></svg>`; }
    const [r0, sid0] = String(c).split(':'), r = JACK_RANKS.includes(r0) ? r0 : '2', sid = this.SUIT[sid0] ? sid0 : 'ginger', col = this.suitCol(sid), lab = this.RANK[r] || r;
    let mid = '';
    if (/^\d+$/.test(r)){ const n = +r, L = 20, M = 30, Rr = 40, T = 22, B = 62;
      const P = { 2:[[M, T], [M, B]], 3:[[M, T], [M, 42], [M, B]], 4:[[L, T], [Rr, T], [L, B], [Rr, B]], 5:[[L, T], [Rr, T], [M, 42], [L, B], [Rr, B]],
        6:[[L, T], [Rr, T], [L, 42], [Rr, 42], [L, B], [Rr, B]], 7:[[L, T], [Rr, T], [M, 32], [L, 42], [Rr, 42], [L, B], [Rr, B]], 8:[[L, T], [Rr, T], [M, 32], [L, 42], [Rr, 42], [M, 52], [L, B], [Rr, B]],
        9:[[L, 21], [Rr, 21], [L, 34.7], [Rr, 34.7], [M, 42], [L, 49.3], [Rr, 49.3], [L, 63], [Rr, 63]], 10:[[L, 21], [Rr, 21], [M, 28], [L, 34.7], [Rr, 34.7], [L, 49.3], [Rr, 49.3], [M, 56], [L, 63], [Rr, 63]] }[n] || [[M, 42]];
      const pr = n >= 9 ? 5 : n >= 7 ? 5.4 : 6;
      mid = `<path d="${P.map(([x, y]) => this.suitPath(sid, x, y, pr, y > 42.5)).join(' ')}" fill="${col}" stroke="${O}" stroke-width=".8" stroke-linejoin="round"/>`; }
    else if (r === 'ace') mid = `<path d="${this.suitPath(sid, 30, 42, 16)}" fill="${col}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<path d="${this.paw(30, sid === 'calico' || sid === 'ginger' ? 40 : 39, 6.2)}" fill="#FFFFFF" opacity=".92"/><path d="M${sid === 'calico' ? 26 : 21} ${sid === 'calico' ? 33 : 34} q3 -5 8 -6" stroke="#FFFFFF" stroke-width="1.8" fill="none" opacity=".45" stroke-linecap="round"/>`;
    else mid = this.face(r, sid);
    const corner = `<text x="0" y="0" font-size="${r === '10' ? 9.6 : 11}" font-weight="900" fill="${col}" text-anchor="middle"${r === '10' ? ' letter-spacing="-.7"' : ''}>${lab}</text><path d="${this.suitPath(sid, 0, 6.6, 3.3)}" fill="${col}"/>`;
    return `<svg viewBox="0 0 60 84" class="jcard" xmlns="http://www.w3.org/2000/svg" aria-label="${this.cardName(r + ':' + sid)}"><rect x="2" y="2" width="56" height="80" rx="7" fill="#FFFDF7" stroke="${O}" stroke-width="2.6"/><path d="M6 6 h48" stroke="#FFFFFF" stroke-width="3" opacity=".8"/><rect x="2" y="62" width="56" height="20" rx="7" fill="#2B1F35" opacity=".05"/>` +
      `<g transform="translate(8.6 13.5)">${corner}</g><g transform="translate(51.4 70.5) rotate(180)">${corner}</g>${mid}</svg>`; },
  /** Футляр с колодой (шуз) — справа на столе, из него дилер достаёт карты. */
  shoe(){ const O = this.O(); return `<svg viewBox="0 0 70 46" class="jshoe" xmlns="http://www.w3.org/2000/svg"><ellipse cx="36" cy="42" rx="30" ry="3.5" fill="${O}" opacity=".25"/>` +
    `<path d="M8 12 l46 -6 l10 30 h-56z" fill="#8A5A2E" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 14 l40 -5 l6 18 l-46 4z" fill="#5B4BC4" stroke="${O}" stroke-width="1.6"/><path d="M14 16 l36 -4 M15 20 l37 -4" stroke="#8C7FE0" stroke-width="1.2"/>` +
    `<path d="M8 36 h56" stroke="#F5C04A" stroke-width="2"/><path d="M10 12 l44 -6" stroke="#E7B985" stroke-width="1.6" opacity=".7"/></svg>`; },
  /** Фишки: номиналы разного цвета; стопка на месте ставки. */
  chips(bet){ const O = this.O(), K = [[40, '#E2453C'], [20, '#5B4BC4'], [10, '#3FA885']], stack = []; let left = bet;
    for (const [v, c] of K) while (left >= v && stack.length < 6){ stack.push(c); left -= v; }
    return `<svg viewBox="0 0 64 54" class="jchips" xmlns="http://www.w3.org/2000/svg"><ellipse cx="32" cy="40" rx="28" ry="11" fill="none" stroke="#F5E7B8" stroke-width="2" stroke-dasharray="5 4" opacity=".8"/>` +
      stack.map((c, i) => `<g transform="translate(32 ${40 - i * 5})"><ellipse cx="0" cy="2" rx="13" ry="5" fill="${O}" opacity=".35"/><ellipse cx="0" cy="0" rx="13" ry="5" fill="${c}" stroke="${O}" stroke-width="1.6"/><path d="M-9 -2 h3 M6 -2 h3 M-2 3 h4" stroke="#fff" stroke-width="1.6"/></g>`).join('') +
      `<text x="32" y="${Math.max(10, 30 - stack.length * 5)}" font-size="9" font-weight="900" text-anchor="middle" fill="#FFF6D6" stroke="${O}" stroke-width=".4">${bet}</text></svg>`; },
  /** Надписи дугой на сукне. */
  arcs(){ return `<svg viewBox="0 0 300 70" class="jarcs" xmlns="http://www.w3.org/2000/svg"><defs><path id="jA1" d="M20 14 Q150 62 280 14"/><path id="jA2" d="M46 34 Q150 72 254 34"/></defs>` +
    `<text font-size="15" font-weight="900" fill="#F5E7B8" letter-spacing="1"><textPath href="#jA1" startOffset="50%" text-anchor="middle">${Tr(`МУРДЖЕК ПЛАТИТ 3 К 2`)}</textPath></text>` +
    `<text font-size="11" font-weight="800" fill="#CFEBDD" opacity=".9" letter-spacing=".5"><textPath href="#jA2" startOffset="50%" text-anchor="middle">${Tr(`Дилер берёт до 17`)}</textPath></text></svg>`; },  /** Дилер — толстый кот в бабочке. Лапа (класс paw) смахивает карту, глаза моргают. */
  dealer(){ const O = this.O(); return `<svg viewBox="0 0 160 110" class="dealer" xmlns="http://www.w3.org/2000/svg">` +
      `<ellipse cx="80" cy="104" rx="60" ry="7" fill="#2B1F35" opacity=".18"/><path d="M28 104 Q24 52 80 50 Q136 52 132 104 Z" fill="#8C8496" stroke="${O}" stroke-width="3"/><path d="M50 104 Q50 70 80 68 Q110 70 110 104 Z" fill="#E6E0EC"/>` +
      `<path d="M40 30 L46 6 L62 22 Z M120 30 L114 6 L98 22 Z" fill="#8C8496" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M45 24 L48 12 L56 20 Z M115 24 L112 12 L104 20 Z" fill="#F2A3B5"/>` +
      `<ellipse cx="80" cy="36" rx="42" ry="30" fill="#9C94A6" stroke="${O}" stroke-width="3"/><path d="M52 22 q10 -8 20 -2" stroke="#FFFFFF" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/>` +
      `<g class="blink"><ellipse cx="64" cy="34" rx="6" ry="7" fill="#F5C04A" stroke="${O}" stroke-width="2"/><ellipse cx="96" cy="34" rx="6" ry="7" fill="#F5C04A" stroke="${O}" stroke-width="2"/><path d="M64 29 v10 M96 29 v10" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/></g>` +
      `<path d="M76 46 h8 l-4 4 z" fill="#E86A86" stroke="${O}" stroke-width="1.4"/><path d="M80 50 q-6 6 -12 2 M80 50 q6 6 12 2" fill="none" stroke="${O}" stroke-width="2"/><path d="M50 46 h-18 M50 50 h-16 M110 46 h18 M110 50 h16" stroke="${O}" stroke-width="1.4"/>` +
      `<path d="M80 66 l-16 -8 v16 z M80 66 l16 -8 v16 z" fill="#E2453C" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="80" cy="66" r="4" fill="#B8322B" stroke="${O}" stroke-width="2"/>` +
      `<path d="M0 88 Q80 80 160 88 V110 H0 Z" fill="#9A6638" stroke="${O}" stroke-width="3"/><path d="M0 94 Q80 86 160 94" stroke="#F5C04A" stroke-width="2.4" fill="none"/><path d="M4 90 Q80 82 156 90" stroke="#E7B985" stroke-width="1.6" fill="none" opacity=".7"/>` +
      `<g class="paw"><ellipse cx="128" cy="92" rx="12" ry="9" fill="#9C94A6" stroke="${O}" stroke-width="2.6"/><path d="M122 88 v5 M128 87 v6 M134 88 v5" stroke="${O}" stroke-width="1.4"/></g>` +
      `<ellipse cx="34" cy="92" rx="12" ry="9" fill="#9C94A6" stroke="${O}" stroke-width="2.6"/></svg>`; },
  /** Шкаф с полками, книгами, котом и подушкой (пункт 8: кот в стиле наших котов — catSprite; можно выбрать своего кота).
      Кот — группа .ccat (положение через transform), внутри .cpose (позы — CSS: лезет, балансирует, падает, приземляется) и .cwow («!» при падении). */
  wardrobe(cat){ const O = this.O(); let books = ''; const C = ['#E2453C', '#5B4BC4', '#3FA885', '#F5C04A', '#8FC9E8', '#E86A86'];
    for (const [y, n] of [[66, 6], [126, 5], [186, 6]]) for (let i = 0; i < n; i++){ const h = 18 + ((i * 7 + y) % 9), x = 64 + i * 13; books += `<rect class="book b${y}${i}" x="${x}" y="${y - h}" width="11" height="${h}" rx="1.5" fill="${C[(i + y) % 6]}" stroke="${O}" stroke-width="1.6"/><path d="M${x + 2.5} ${y - h + 3} v${h - 6}" stroke="#fff" stroke-width="1.4" opacity=".35"/>`; }
    const who = cat || this._demoCat || (this._demoCat = Cats.make({ g: Genetics.wildGenotype(mulberry32(31)), name: Tr('Рыжик'), char: 'goof' }));
    const sprite = catSprite(who, 0, 0, 56, '', false, 'casino');
    return `<svg viewBox="0 0 220 300" class="crashsvg" xmlns="http://www.w3.org/2000/svg"><defs>` +
      `<pattern id="cGrain" width="20" height="12" patternUnits="userSpaceOnUse"><path d="M0 6 q5 -3 10 0 t10 0" fill="none" stroke="#8A5A2E" stroke-width="1" opacity=".35"/></pattern>` +
      `<pattern id="cWall" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#FFF1C9"/><path d="M8 0 v16" stroke="#F3DDA6" stroke-width="5"/><circle cx="8" cy="8" r="1.4" fill="#E9C98A"/></pattern>` +
      `<radialGradient id="cLamp" cx="18%" cy="8%" r="70%"><stop offset="0" stop-color="#FFE9B0" stop-opacity=".9"/><stop offset="1" stop-color="#FFE9B0" stop-opacity="0"/></radialGradient>` +
      `<linearGradient id="cWood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C08850"/><stop offset=".8" stop-color="#A9713E"/><stop offset="1" stop-color="#8A5A2E"/></linearGradient></defs>` +
      // комната: обои, плинтус, пол с досками, тёплый свет лампы
      `<rect x="0" y="0" width="220" height="252" fill="url(#cWall)"/><rect x="0" y="0" width="220" height="252" fill="url(#cLamp)"/>` +
      `<path d="M0 252 H220 V300 H0 Z" fill="#C98A4B"/><path d="M0 252 H220 V300 H0 Z" fill="url(#cGrain)"/><path d="M0 270 H220 M0 286 H220" stroke="#8A5A2E" stroke-width="1.4" opacity=".4"/><rect x="0" y="244" width="220" height="9" fill="#E8D2A6" stroke="${O}" stroke-width="2"/>` +
      `<path d="M14 0 v34" stroke="${O}" stroke-width="2"/><path d="M4 34 h20 l-4 12 h-12z" fill="#F5C04A" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="14" cy="48" rx="6" ry="2.5" fill="#FFF6D6" opacity=".9"/>` +
      // шкаф: тень на стене и на полу, объём (светлый левый край, тёмный правый), карниз
      `<path d="M170 16 h8 v236 h-8z" fill="${O}" opacity=".12"/><ellipse cx="112" cy="256" rx="70" ry="8" fill="${O}" opacity=".2"/>` +
      `<rect x="50" y="10" width="120" height="244" rx="4" fill="url(#cWood)" stroke="${O}" stroke-width="3"/><rect x="50" y="10" width="120" height="244" rx="4" fill="url(#cGrain)"/>` +
      `<path d="M54 14 v236" stroke="#E7B985" stroke-width="3" opacity=".7"/><rect x="44" y="4" width="132" height="10" rx="3" fill="#B07A48" stroke="${O}" stroke-width="2.6"/><path d="M48 7 h124" stroke="#E7B985" stroke-width="2" opacity=".7"/>` +
      `<rect x="58" y="16" width="104" height="176" fill="#5E3A1A" opacity=".18"/>` +
      `<path d="M58 70 H162 M58 130 H162 M58 190 H162" stroke="${O}" stroke-width="3"/><path d="M58 72 H162 M58 132 H162 M58 192 H162" stroke="#2B1F35" stroke-width="3" opacity=".15"/>` + books +
      `<rect x="56" y="196" width="108" height="52" rx="3" fill="#C98A4B" stroke="${O}" stroke-width="2.4"/><rect x="56" y="196" width="108" height="52" rx="3" fill="url(#cGrain)"/><path d="M110 198 v48" stroke="${O}" stroke-width="2"/><circle cx="104" cy="222" r="3" fill="#F5C04A" stroke="${O}" stroke-width="1.4"/><circle cx="116" cy="222" r="3" fill="#F5C04A" stroke="${O}" stroke-width="1.4"/>` +
      `<g class="pillow"><ellipse cx="172" cy="284" rx="40" ry="5" fill="#2B1F35" opacity=".18"/><path d="M134 280 Q132 258 172 260 Q212 258 210 280 Q172 292 134 280 Z" fill="#F2A3B5" stroke="${O}" stroke-width="2.6"/><path d="M148 266 q22 -7 44 0" stroke="#FFFFFF" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/><path d="M172 262 v24" stroke="#D9849A" stroke-width="1.6" opacity=".6"/></g>` +
      `<g class="ccat"><g class="ccat-in"><ellipse class="cshadow" cx="0" cy="2" rx="15" ry="3.5" fill="#2B1F35" opacity=".15"/><g class="cpose">${sprite}</g>` +
      `<g class="cwow"><path d="M14 -58 h18 a6 6 0 0 1 6 6 v10 a6 6 0 0 1 -6 6 h-10 l-6 6 v-6 h-2 a6 6 0 0 1 -6 -6 v-10 a6 6 0 0 1 6 -6z" fill="#fff" stroke="${O}" stroke-width="2"/><text x="23" y="-41" font-size="15" font-weight="900" text-anchor="middle" fill="#E2453C">!</text></g></g></g></svg>`; },  /** Символ слота в стиле игры. */
  slot(k){ const O = this.O(), w = (b) => `<svg viewBox="0 0 40 40" class="ssym" xmlns="http://www.w3.org/2000/svg"><ellipse cx="20" cy="35" rx="11" ry="2.5" fill="#2B1F35" opacity=".15"/>${b}</svg>`;
    if (k === 'fish') return w(`<path d="M30 20 l8 -7 q-3 7 0 14 z" fill="#7E9DB8" stroke="${O}" stroke-width="2"/><ellipse cx="18" cy="20" rx="13" ry="8" fill="#A9C3D6" stroke="${O}" stroke-width="2.2"/><path d="M9 16 q8 -5 16 -1" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/><circle cx="11" cy="18" r="2" fill="${O}"/>`);
    if (k === 'yarn') return w(`<circle cx="20" cy="20" r="12" fill="#E86A86" stroke="${O}" stroke-width="2.2"/><path d="M10 14 q10 6 20 0 M9 22 q11 6 22 0 M14 9 q4 11 -1 21 M24 8 q5 12 -1 23" fill="none" stroke="#B94A6A" stroke-width="1.6"/><path d="M14 12 q4 -3 9 -2" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/><path d="M30 28 q6 4 4 8" fill="none" stroke="${O}" stroke-width="1.8"/>`);
    if (k === 'paw') return w(`<ellipse cx="20" cy="25" rx="9" ry="7.5" fill="#F2A3B5" stroke="${O}" stroke-width="2.2"/><circle cx="11" cy="15" r="3.6" fill="#F2A3B5" stroke="${O}" stroke-width="2"/><circle cx="17" cy="10.5" r="3.6" fill="#F2A3B5" stroke="${O}" stroke-width="2"/><circle cx="24" cy="10.5" r="3.6" fill="#F2A3B5" stroke="${O}" stroke-width="2"/><circle cx="30" cy="15" r="3.6" fill="#F2A3B5" stroke="${O}" stroke-width="2"/>`);
    if (k === 'bowl') return w(`<path d="M7 20 h26 q-2 12 -13 12 q-11 0 -13 -12 z" fill="#8FC9E8" stroke="${O}" stroke-width="2.2"/><ellipse cx="20" cy="20" rx="13" ry="3.5" fill="#F5D7A8" stroke="${O}" stroke-width="2"/><path d="M12 25 q3 4 8 4" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/><path d="M16 16 q2 -5 0 -9 M23 16 q2 -5 0 -9" stroke="#C9B8F0" stroke-width="1.8" fill="none"/>`);
    return w(`<path d="M7 30 L5 12 L13 19 L20 8 L27 19 L35 12 L33 30 Z" fill="#F5C04A" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M8 26 h24" stroke="#C9952A" stroke-width="2"/><circle cx="20" cy="22" r="2.6" fill="#E86A86" stroke="${O}" stroke-width="1.2"/><path d="M10 16 l3 3" stroke="#fff" stroke-width="2" opacity=".7"/>`); },
};

// игра 1.5: очки — просто числом, «мур» только в названии игры и комбинации; на экране не больше одной кошачьей шутки (одна реплика дилера)
const JACK_LINES = { hello:[Tr('Делайте ставки.'), Tr('Карты свежие, лапы чистые.'), Tr('Сегодня колода в хорошем настроении.')],
  burn:[Tr('Ой, лапа соскользнула. Эта карта не считается.'), Tr('Верхнюю — на пол. Традиция!'), Tr('Карта сама упала, я ни при чём.')],
  win:[Tr('Поздравляю! Прекрасная рука.'), Tr('Ваша взяла. Сметану не предлагаю — я на работе.')], lose:[Tr('Не повезло. Хвост пистолетом!'), Tr('Бывает. Ещё партию?')],
  push:[Tr('Ничья. Ставка возвращается домой.')], jack:[Tr('Мурджек! Двадцать один с двух карт — браво!')], bust:[Tr('Перебор! Двадцать два — уже слишком.')],
  djack:[Tr('Простите, у меня Мурджек. Так легла колода.'), Tr('У меня двадцать один с двух карт. Партия окончена сразу.')], deal:Tr('Раздаю.') };

Object.assign(UI, {
  /** Вкладка «Мурджек». body — куда рисовать, res — строка результата, upd — обновить монеты. */
  casinoJack(body, res, upd){ const J = CONFIG.casino.jack, pick = a => a[(Math.random() * a.length) | 0]; let bet = J.bets[0], busy = false;
    const say = el('div', { class: 'jsay', text: pick(JACK_LINES.hello) }), dealer = el('div', { class: 'jdealer' }); dealer.innerHTML = CasinoArt.dealer();
    const dRow = el('div', { class: 'jrow' }), pRow = el('div', { class: 'jrow' }), dT = el('div', { class: 'jtot' }), pT = el('div', { class: 'jtot' }), burnBox = el('div', { class: 'jburn' });
    const cardEl = (c, back, i) => { const d = el('div', { class: 'jc' }); d.dataset.c = back ? 'back' : c; d.innerHTML = CasinoArt.card(c, back); d.style.animationDelay = (i * .12) + 's'; return d; };
    // игра 1.5: ряд карт обновляется по месту — новые карты прилетают, уже лежащие не «раздаются» заново, закрытая карта дилера переворачивается
    const sync = (row, cards, hideIdx) => { const kids = [...row.children]; let k = 0;
      cards.forEach((c, i) => { const back = i === hideIdx, want = back ? 'back' : c, old = kids[i]; if (old && old.dataset.c === want) return;
        if (old && old.dataset.c === 'back' && !back){ old.dataset.c = c; old.style.animationDelay = '0s'; old.classList.remove('jflip'); void old.offsetWidth; old.classList.add('jflip');
          if (DayClock.reduced()) old.innerHTML = CasinoArt.card(c); else setTimeout(() => { old.innerHTML = CasinoArt.card(c); }, 170); return; }
        const n = cardEl(c, back, k++); if (old) old.replaceWith(n); else row.append(n); });
      for (let i = cards.length; i < kids.length; i++) kids[i].remove(); };
    const draw = (r, hide) => { sync(dRow, r.d, hide ? 1 : -1); sync(pRow, r.p, -1);
      dT.textContent = hide ? Tr(`Дилер: {a} + ?`, { a: Jack.val(r.d[0]) }) : Tr(`Дилер: {a}`, { a: Jack.total(r.d) }); pT.textContent = Tr(`Ты: {a}{b}`, { a: Jack.total(r.p), b: Jack.soft(r.p) ? Tr(' (туз = 11)') : '' }); };
    const banner = el('div', { class: 'jbanner' }), showBanner = (text, good) => { banner.textContent = text; banner.className = 'jbanner'; void banner.offsetWidth; banner.className = 'jbanner on' + (good ? ' good' : ''); };
    const betRow = el('div', { class: 'row' }), act = el('div', { class: 'row' });
    const chipBox = el('div', { class: 'jchipbox' }), showChips = v => { chipBox.innerHTML = CasinoArt.chips(v); };
    const fillBet = () => { showChips(bet); betRow.replaceChildren(...J.bets.map(b => el('button', { class: 'btn small' + (b === bet ? '' : ' alt'), text: Tr(`Ставка {b}`, { b }), onclick: () => { bet = b; fillBet(); } }))); };
    // nat — партия кончилась на первой раздаче (Мурджек у кого-то): дилер открывает карту, крупная плашка, реплика, при первом разе — подсказка
    const finish = (end, nat = false) => { draw(end, false); const t = end.res, pj = nat && Jack.isJack(end.p), dj = nat && Jack.isJack(end.d);
      const msg = { win:Tr(`Победа! +{a}`, { a: nw(end.pay, 'монета', 'монеты', 'монет') }), jack:Tr(`Мурджек! +{a}`, { a: nw(end.pay, 'монета', 'монеты', 'монет') }), push: pj && dj ? Tr(`Мурджек у обоих — ничья, {a} назад`, { a: nw(end.pay, 'монета', 'монеты', 'монет') }) : Tr(`Ничья — {a} назад`, { a: nw(end.pay, 'монета', 'монеты', 'монет') }), lose: dj ? Tr('У дилера Мурджек — дилер выиграл') : Tr('Дилер выиграл'), bust:Tr('Перебор') }[t];
      say.textContent = pick(dj && !pj ? JACK_LINES.djack : JACK_LINES[t] || JACK_LINES.lose); res.replaceChildren(el('p', { style: 'font-weight:900;text-align:center', text: msg }));
      if (nat){ showBanner(pj && dj ? Tr('Мурджек у обоих — ничья') : pj ? Tr('У тебя Мурджек! ×1,5') : Tr('У дилера Мурджек — 21 с двух карт!'), pj && !dj);
        if (!S.casino.jackTip){ S.casino.jackTip = 1; Save.schedule(); res.append(el('p', { class: 'muted jtip', style: 'text-align:center', text: Tr('Если у кого-то 21 с первых двух карт, партия заканчивается сразу — так по правилам.') })); } }
      if (end.pay > end.stake){ Sound.play('fanfare'); FX.burst(innerWidth / 2, innerHeight / 2.6, t === 'jack' ? 24 : 12); } else Sound.play(end.pay ? 'pop' : 'soft');
      upd(); this.refresh(); idle(); };
    const idle = () => { busy = false; fillBet(); act.replaceChildren(el('button', { class: 'btn', text: Tr('Раздать'), onclick: deal })); };
    const play = () => { const r = S.casino.jack; showChips(r.bet); act.replaceChildren(el('button', { class: 'btn', text: Tr('Взять'), onclick: () => step(Casino.jackHit()) }), el('button', { class: 'btn alt', text: Tr('Хватит'), onclick: () => step(Casino.jackStand()) }),
      ...(r.p.length === 2 && S.coins >= r.bet ? [el('button', { class: 'btn alt', text: Tr(`Удвоить (+{bet})`, { bet: r.bet }), onclick: () => step(Casino.jackDouble()) })] : [])); };
    const step = x => { if (x.error) return this.toast(x.error); Sound.play('pop'); if (x.end) finish(x.end); else { draw(x.round, true); play(); } };
    const deal = () => { if (busy) return; const st = Casino.jackStart(bet); if (st.error){ Sound.play('soft'); return this.toast(st.error); } busy = true; upd(); res.replaceChildren(); betRow.replaceChildren(); act.replaceChildren();
      banner.className = 'jbanner'; dRow.replaceChildren(); pRow.replaceChildren(); dT.textContent = ''; pT.textContent = '';
      // игра 1.5: Мурджек на первой раздаче — сначала карты как обычно (закрытая у дилера), потом дилер её открывает
      const go = () => { Sound.play('coin'); if (st.end){ draw({ p: st.end.p, d: st.end.d }, true); setTimeout(() => { if (body.isConnected) finish(st.end, true); }, DayClock.reduced() ? 300 : 800); } else { draw(st.round, true); play(); } };
      if (st.burn){ // забавная анимация: дилер лапой смахивает верхнюю карту со стола (на шансы не влияет — колода уже перемешана)
        say.textContent = pick(JACK_LINES.burn); dealer.classList.remove('swipe'); void dealer.offsetWidth; dealer.classList.add('swipe');
        burnBox.innerHTML = CasinoArt.card(st.burn, true); burnBox.classList.remove('fly'); void burnBox.offsetWidth; burnBox.classList.add('fly'); setTimeout(go, 750); }
      else { say.textContent = JACK_LINES.deal; setTimeout(go, 250); } };
    const odds = el('details', { class: 'odds' }, el('summary', { text: Tr('Правила и честность') }),
      el('div', { text: Tr('Цель — набрать 21 или ближе к 21, чем дилер, но не больше. Карты 2–10 — по своему числу, валет, дама и король — по 10, туз — 1 или 11. Масти: ♥ ♦ ♣ ♠.') }),
      el('div', { text: Tr('«Взять» — ещё карта, «Хватит» — ход дилера, «Удвоить» — ставка ×2 и ровно одна карта. Дилер берёт, пока у него меньше 17.') }),
      el('div', { text: Tr(`Мурджек (21 с двух карт) платит 3:2, победа — 1:1, ничья — ставка назад. {decks} колод, перемешиваются перед каждой раздачей.`, { decks: J.decks }) }),
      el('div', { text: Tr('Мурджек у тебя или у дилера сразу на первой раздаче — партия заканчивается: дилер открывает карту, брать уже нечего. Так бывает примерно в 9 раздачах из 100.') }),
      el('div', { text: Tr('Иногда дилер смахивает лапой верхнюю карту — это только шутка: колода уже перемешана, шансы те же.') }),
      el('div', { text: Tr('При хорошей игре казино возвращает около 98–99% ставок — в плюс оно не играет. Закрыли игру посреди партии — она доиграется сама («Хватит»), монеты не пропадут.') }));
    const shoe = el('div', { class: 'jshoebox' }), arcs = el('div', { class: 'jarcbox' }); shoe.innerHTML = CasinoArt.shoe(); arcs.innerHTML = CasinoArt.arcs();
    body.replaceChildren(el('div', { class: 'jtable v2' }, el('div', { class: 'jfelt' }, dealer, shoe, say, burnBox, dT, dRow, pRow, el('div', { class: 'jbottom' }, pT, chipBox), arcs, banner)), betRow, act, odds);
    this._jack = { finish, draw, banner, dRow, pRow, dT, pT, say }; // для самопроверки
    if (S.casino.jack){ busy = true; draw(S.casino.jack, true); play(); } else idle(); },

  /** Вкладка «Кот на шкафу». */
  casinoCrash(body, res, upd){ const C = CONFIG.casino.crash; let bet = C.bets[0], raf = 0, t0 = 0, run = false;
    const scene = el('div', { class: 'crashbox' }); let cat;
    const climbers = Cats.list().filter(c => c.home === 'house' || c.home === 'town'), pickCat = () => Cats.get(this._crashCat) || null;
    const paint = () => { scene.innerHTML = CasinoArt.wardrobe(pickCat()); cat = scene.querySelector('.ccat'); place(1); }; // выбор кота — только для красоты
    const chooser = climbers.length ? el('select', { class: 'catpick', 'aria-label': Tr('Кто полезет на шкаф'), onchange: e => { this._crashCat = e.target.value || null; if (!run) paint(); } },
      el('option', { value: '', text: Tr('Лезет: котик казино') }), ...climbers.slice(0, 60).map(c => { const o = el('option', { value: c.id, text: Tr('Лезет: ') + c.name }); if (c.id === this._crashCat) o.selected = true; return o; })) : null;
    const mul = el('div', { class: 'cmul', text: '×1.00' }), hist = el('div', { class: 'chist' }), betRow = el('div', { class: 'row' }), act = el('div', { class: 'row' });
    const H0 = 250, H1 = 14, place = m => { if (!cat) return; const k = Math.min(1, Math.log(m) / Math.log(C.max)), y = H0 - (H0 - H1) * k, x = 110 + Math.sin(k * 9) * 22; cat.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; scene.classList.toggle('high', m >= 2.5); };
    const showHist = () => hist.replaceChildren(el('span', { class: 'muted', text: Tr('Последние раунды: ') }), ...(S.casino.crashHist || []).map(x => el('span', { class: 'chip' + (x >= 2 ? ' hi' : ''), text: `×${x.toFixed(2)}` })));
    const fillBet = () => betRow.replaceChildren(...C.bets.map(b => el('button', { class: 'btn small' + (b === bet ? '' : ' alt'), text: Tr(`Ставка {b}`, { b }), onclick: () => { bet = b; fillBet(); } })));
    const idle = () => { run = false; cancelAnimationFrame(raf); fillBet(); if (chooser) chooser.disabled = false; act.replaceChildren(el('button', { class: 'btn', text: Tr('Лезь, котик!'), onclick: start })); showHist(); };
    const stopAll = () => { run = false; cancelAnimationFrame(raf); };
    const fall = at => { stopAll(); Casino.crashFall(); mul.textContent = Tr(`Упал на ×{a}`, { a: at.toFixed(2) }); scene.classList.add('fall'); Sound.play('soft');
      res.replaceChildren(el('p', { style: 'font-weight:900;text-align:center', text: Tr(`{a} свалился на мягкую подушку. Не больно — только немного стыдно.`, { a: pickCat() ? pickCat().name : Tr('Кот') }) })); upd(); setTimeout(() => { scene.classList.remove('fall', 'climb', 'high'); place(1); }, 1900); idle(); };
    const cash = () => { if (!run) return; const m = Casino.crashMul((performance.now() - t0) / 1000), r = Casino.crashCash(m); stopAll(); scene.classList.remove('climb');
      if (r.ok){ Sound.play('fanfare'); FX.burst(innerWidth / 2, innerHeight / 2.6, 12); res.replaceChildren(el('p', { style: 'font-weight:900;text-align:center', text: Tr(`Забрали на ×{a}: +{b}! (Кот продержался бы до ×{c})`, { a: m.toFixed(2), b: nw(r.pay, 'монета', 'монеты', 'монет'), c: r.at.toFixed(2) }) })); }
      else res.replaceChildren(el('p', { text: Tr('Не успели — кот уже падал.') })); mul.textContent = `×${m.toFixed(2)}`; upd(); this.refresh(); place(1); idle(); };
    const start = () => { const r = Casino.crashStart(bet); if (r.error){ Sound.play('soft'); return this.toast(r.error); } upd(); res.replaceChildren(); betRow.replaceChildren(); Sound.play('coin');
      if (chooser) chooser.disabled = true; act.replaceChildren(el('button', { class: 'btn', text: Tr('Забрать!'), onclick: cash })); run = true; t0 = performance.now(); scene.classList.add('climb'); scene.querySelectorAll('.book.drop').forEach(b => b.classList.remove('drop'));
      let dropped = 0; const tick = () => { if (!run) return; if (!document.body.contains(scene)){ stopAll(); return; }
        const m = Casino.crashMul((performance.now() - t0) / 1000), at = S.casino.crash && S.casino.crash.at; if (!at) return stopAll();
        if (m >= at){ place(at); return fall(at); } mul.textContent = `×${m.toFixed(2)}`; place(m);
        const books = scene.querySelectorAll('.book'); const want = Math.min(books.length, Math.floor(Math.log(m) / Math.log(C.max) * books.length * 1.3)); // кот сбивает книжки
        while (dropped < want){ books[dropped].classList.add('drop'); dropped++; }
        if (m >= C.max) return cash(); raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); };
    const odds = el('details', { class: 'odds' }, el('summary', { text: Tr('Правила и честность') }),
      el('div', { text: Tr('Кот лезет по шкафу, множитель растёт от ×1.00. Жми «Забрать», пока кот не свалился: получишь ставку × множитель.') }),
      el('div', { text: Tr(`Где кот свалится, решается честно в начале раунда: дойти до ×2 — шанс {a}%, до ×5 — {b}%, до ×10 — {c}%. Максимум ×{max}.`, { a: (C.rtp / 2 * 100).toFixed(0), b: (C.rtp / 5 * 100).toFixed(1), c: (C.rtp / 10 * 100).toFixed(1), max: C.max }) }),
      el('div', { text: Tr(`В среднем игра возвращает около {a}% ставок — в плюс она не играет. Падение не больно: внизу подушка.`, { a: (C.rtp * 100).toFixed(0) }) }),
      el('div', { text: Tr('Закрыли игру посреди раунда — кот аккуратно слезет, ставка вернётся.') }));
    paint(); body.replaceChildren(scene, mul, act, betRow, ...(chooser ? [chooser] : []), hist, odds); if (S.casino.crash){ Casino.settlePending(); upd(); } idle();
    // остановить анимацию, если окно казино закрыли
    const mo = new MutationObserver(() => { if (!document.body.contains(scene)){ if (run && S.casino.crash) cash(); stopAll(); mo.disconnect(); } }); mo.observe(document.body, { childList: true, subtree: true }); },
});
