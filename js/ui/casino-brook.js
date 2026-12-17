/* «Новые игры»: «Мокрые лапки» — вкладка казино «Мурлюкс». Кот перебирается через ручей по камушкам; на каждом камушке написан его множитель.
   Картинка — SVG, построенный один раз на партию; в кадре меняются только transform и opacity (CSS). Звуки — только по нажатию игрока.
   Неудача мягкая: «Плюх!» — кот вылезает на берег мокрый и обиженный, отряхивается. Никаких машин, хищников и травм. */
const BROOK_LINES = { hello:[Tr('Камушки скользкие — лапы держи крепче.'), Tr('Ручей сегодня тихий. Прыгаем?'), Tr('Делайте ставки. Полотенце наготове.')],
  hop:[Tr('Хоп!'), Tr('Отлично!'), Tr('Ещё камушек позади.'), Tr('Лапы сухие!')], splash:[Tr('Плюх! Ничего, обсохнет.'), Tr('Мокрый, но гордый.'), Tr('Ручей сегодня шаловливый.')],
  win:[Tr('Сухие лапы — лучший приз!'), Tr('Вот это переправа!'), Tr('Вовремя остановиться — тоже талант.')], shore:[Tr('Другой берег! Весь выигрыш твой.')] };
const BROOK_SP = 64, BROOK_H = 190, BROOK_Y = 120; // шаг камушков, высота сцены, линия камушков

const BrookArt = {
  stoneX(i){ return 40 + i * BROOK_SP; },
  /** Сцена ручья для сложности d: берега, вода с бликами, камушки с множителями, кувшинки; ночью — фонарики. Кот — группа .bcat. */
  scene(d, phase, cat){ const O = THEME.outline, M = Casino.brookMode(d), n = M.n, R = mulberry32(77 + d), W = this.width(d), fb = this.stoneX(n) + 40, H = BROOK_H, Y = BROOK_Y, f = v => (+v).toFixed(1);
    const night = phase === 'night', eve = phase === 'sunset';
    // вода: основной цвет, глубина (общий градиент игры), блики-течение — один контур, который плавно сдвигается вниз
    let flow = ''; for (let y = -24; y < H + 24; y += 24) for (let x = 70 + ((y / 24) % 2) * 26; x < fb; x += 52){ const xx = x + R() * 10; flow += `M${f(xx)} ${f(y + R() * 8)} q6 -3 12 0 `; }
    let s = `<rect x="56" y="0" width="${fb - 40}" height="${H}" fill="${night ? '#4F7FA8' : '#7CC3DE'}"/><rect x="56" y="0" width="${fb - 40}" height="${H}" fill="url(#aWater)"/>` +
      `<g class="bflow"><path d="${flow}" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="${night ? .3 : .55}"/></g>`;
    // кувшинки (ночью на некоторых — бумажные фонарики со свечкой)
    let lily = '', glow = ''; for (let i = 1; i < n; i += 2){ const x = this.stoneX(i) + 32, y = R() < .5 ? 34 + R() * 30 : 160 + R() * 18, r = 10 + R() * 4;
      lily += `<path d="M${f(x)} ${f(y)} m-${f(r)} 0 a${f(r)} ${f(r * .55)} 0 1 0 ${f(2 * r)} 0 a${f(r)} ${f(r * .55)} 0 0 0 -${f(r * .9)} -${f(r * .5)} l-${f(r * .1)} ${f(r * .5)} z" fill="#7FCB8F" stroke="${O}" stroke-width="1.8"/>`;
      if (night && i % 4 === 1){ lily += `<rect x="${f(x - 4)}" y="${f(y - 11)}" width="8" height="9" rx="2" fill="#FFD36B" stroke="${O}" stroke-width="1.4"/>`; glow += Art.glow(x, y - 7, 18, 'Warm', .85); }
      else if (!night && R() < .5) lily += `<circle cx="${f(x + r * .3)}" cy="${f(y - 2)}" r="3.2" fill="#F2A3B5" stroke="${O}" stroke-width="1.2"/>`; }
    // камушки: тень-рябь, камень, блик, множитель следующего прыжка прямо на камне
    let st = ''; const cols = ['#A89C92', '#B5A99C', '#9C928A', '#B0A296'];
    for (let i = 1; i <= n; i++){ const x = this.stoneX(i), rx = 23 + R() * 3, c = cols[i % 4];
      st += `<g class="bst" data-i="${i}"><ellipse cx="${x}" cy="${Y + 3}" rx="${f(rx + 6)}" ry="14" fill="none" stroke="#FFFFFF" stroke-width="2" opacity=".45"/>` +
        `<path d="M${f(x - rx)} ${Y} q2 -12 ${f(rx)} -12 q${f(rx)} 0 ${f(rx)} 12 q-4 9 ${f(-rx)} 9 q${f(-rx + 4)} 0 ${f(-rx)} -9z" fill="${c}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` +
        `<path d="M${f(x - rx + 7)} ${Y - 6} q${f(rx * .5)} -6 ${f(rx)} -3" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>` +
        `<text x="${x}" y="${Y + 3}" font-size="10.5" font-weight="900" text-anchor="middle" fill="#2B1F35">×${Casino.brookMul(d, i).toFixed(2)}</text></g>`; }
    // берега: трава с волнистой кромкой, камешки, камыш; на дальнем — полотенце и корзинка рыбы (там ждёт выигрыш)
    const bank = (x0, x1, edge, dir) => { let p = `M${x0} 0 H${edge}`; for (let y = 0; y < H; y += 38) p += ` q${dir * 9} 10 0 19 q${-dir * 7} 9 0 19`; return `<path d="${p} H${x0} Z" fill="${night ? '#5E8F5A' : '#8CCB6A'}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>` +
      `<path d="M${dir > 0 ? edge - 6 : edge + 6} 6 V${H - 6}" stroke="#FFFFFF" stroke-width="3" opacity=".18"/>`; };
    const reed = (x, y) => `<path d="M${x} ${y} q-3 -16 -1 -30 M${x + 4} ${y} q2 -14 6 -24 M${x - 4} ${y} q-4 -10 -9 -16" fill="none" stroke="#4E8A45" stroke-width="2.4" stroke-linecap="round"/><rect x="${x - 4}" y="${y - 40}" width="6" height="13" rx="3" fill="#8A5A2E" stroke="${O}" stroke-width="1.4"/>`;
    const post = (x, y) => `<path d="M${x} ${y} V${y - 34}" stroke="#6B4A2E" stroke-width="3.4" stroke-linecap="round"/><rect x="${x - 6}" y="${y - 46}" width="12" height="13" rx="3" fill="${night ? '#FFD36B' : '#F2EEE6'}" stroke="${O}" stroke-width="1.8"/><path d="M${x - 8} ${y - 46} h16" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`;
    let banks = bank(0, 0, 74, 1) + bank(W, W, fb + 14, -1) + reed(26, 60) + reed(44, 176) + reed(W - 22, 52) + post(20, 140) + post(W - 30, 170) +
      `<path d="M8 100 q6 -6 12 0 q-6 5 -12 0z M30 30 q5 -5 10 0 q-5 4 -10 0z" fill="#B5A99C" stroke="${O}" stroke-width="1.6"/>` +
      `<g transform="translate(${W - 40} ${Y - 4})">${Art.contact(0, 10, 22, 5, .6)}<path d="M-22 6 q-2 -14 22 -14 q24 0 22 14 q-22 10 -44 0z" fill="#F2A3B5" stroke="${O}" stroke-width="2.2"/><path d="M-12 -2 q12 -5 24 0" stroke="#FFFFFF" stroke-width="2.4" fill="none" opacity=".6" stroke-linecap="round"/></g>` +
      `<g transform="translate(${W - 34} ${Y + 46})">${Art.contact(0, 12, 18, 4, .6)}<path d="M-16 0 h32 l-4 14 h-24z" fill="#C98A4B" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M-14 5 h28 M-13 10 h26" stroke="#8A5A2E" stroke-width="1.4"/><path d="M-10 -1 q4 -7 10 -3 l6 -4 v8 l-6 -3 q-6 4 -10 2z" fill="#8FC9E8" stroke="${O}" stroke-width="1.4"/></g>`;
    if (night){ glow += Art.glow(20, 100, 28, 'Warm', .9) + Art.glow(W - 30, 130, 28, 'Warm', .9); }
    // кот: положение — .bcat (transform), прыжок — .bhop, отряхивание — .bwet; капли с мокрого кота; брызги «плюха» (14 капель — меньше 40 частиц)
    const who = cat || CasinoArt._demoCat || (CasinoArt._demoCat = Cats.make({ g: Genetics.wildGenotype(mulberry32(31)), name: Tr('Рыжик'), char: 'goof' }));
    const drips = [[-13, -38], [15, -33], [2, -50]].map(([x, y], i) => `<path class="bdrip d${i}" d="M${x} ${y} q-3 5 0 7 q3 -2 0 -7z" fill="#8FC9E8" stroke="${O}" stroke-width="1"/>`).join('');
    let drops = ''; for (let i = 0; i < 14; i++){ const a = Math.PI * (1.06 + i / 13 * .88), v = 30 + (i * 37 % 23); drops += `<circle class="bdrop" r="${(3.2 + (i % 3) * 1.1).toFixed(1)}" fill="#BFE6F5" stroke="${O}" stroke-width="1" style="--dx:${f(Math.cos(a) * v)}px;--dy:${f(Math.sin(a) * v)}px"/>`; }
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="brooksvg" xmlns="http://www.w3.org/2000/svg">${s}${banks}${lily}${st}` +
      `<g class="bsplash"><ellipse class="bring" cx="0" cy="0" rx="20" ry="8" fill="none" stroke="#FFFFFF" stroke-width="3"/><path class="bring" d="M-16 0 l-4 -14 l9 8 l4 -16 l5 15 l6 -12 l1 14 l7 -6 l-4 11 z" fill="#DDF3FB" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>${drops}</g>` +
      `<g class="bcat"><g class="bhop">${Art.contact(0, 2, 20, 5, .7)}<g class="bwet">${catSprite(who, 0, 0, 60, '', false, 'casino')}</g>${drips}</g></g>` +
      (eve || night || phase === 'morning' ? Art.tint(W, H, phase) : '') + (glow ? `<g class="blamps">${glow}</g>` : '') + `</svg>`; },
  width(d){ return this.stoneX(Casino.brookMode(d).n) + 40 + 74; },
};

Object.assign(UI, {
  /** Вкладка «Мокрые лапки». body — куда рисовать, res — строка результата, upd — обновить монеты. */
  casinoBrook(body, res, upd){ const B = CONFIG.casino.brook, pick = a => a[(Math.random() * a.length) | 0], f2 = v => v.toFixed(2);
    let d = isInt(this._brookD, 0, B.modes.length - 1) ? this._brookD : 0, bet = B.bets.includes(this._brookBet) ? this._brookBet : B.bets[0], busy = false, wetT = 0;
    if (S.casino.brook) d = S.casino.brook.d; // партия идёт (вернулись с другой вкладки) — продолжаем с того же камушка
    const say = el('div', { class: 'jsay', text: pick(BROOK_LINES.hello) }), host = el('div', { class: 'bhost' }); host.innerHTML = CasinoArt.dealer();
    const view = el('div', { class: 'brookview' }), banner = el('div', { class: 'jbanner' }), info = el('div', { class: 'muted bnote' });
    const modeRow = el('div', { class: 'row' }), betRow = el('div', { class: 'row' }), act = el('div', { class: 'row' });
    let svg = null, catG = null;
    const catX = k => k <= 0 ? 52 : k > Casino.brookMode(d).n ? BrookArt.width(d) - 70 : BrookArt.stoneX(k);
    const cam = (k, snap) => { if (!svg) return; const vw = view.clientWidth || 320, W = BrookArt.width(d), x = Math.max(0, Math.min(W - vw, catX(k) - vw * .36));
      svg.classList.toggle('snap', !!snap); svg.style.transform = `translateX(${(-x).toFixed(0)}px)`; };
    const place = (k, snap) => { if (!catG) return; catG.classList.toggle('snap', !!snap); catG.style.transform = `translate(${catX(k)}px, ${BROOK_Y - 5}px)`;
      svg.querySelectorAll('.bst').forEach(g => { const i = +g.dataset.i; g.classList.toggle('next', i === k + 1); g.classList.toggle('past', i <= k); }); cam(k, snap); };
    const paint = () => { view.innerHTML = BrookArt.scene(d, Town.phase()); svg = view.querySelector('svg'); catG = svg.querySelector('.bcat');
      const M = Casino.brookMode(d); info.textContent = Tr(`{name}: шанс «плюха» {a}% на каждом прыжке · {b} · до ×{c}`, { name: M.name, a: Math.round(M.p * 100), b: nw(M.n, 'камушек', 'камушка', 'камушков'), c: f2(Casino.brookMul(d, M.n)) }); };
    const showBanner = (text, good) => { banner.textContent = text; banner.className = 'jbanner'; void banner.offsetWidth; banner.className = 'jbanner on' + (good ? ' good' : ''); };
    const amount = x => (Math.round(x * 10) / 10).toFixed(1).replace('.', ',').replace(',0', '');
    const fillMode = () => modeRow.replaceChildren(...B.modes.map((M, i) => el('button', { class: 'btn small' + (i === d ? '' : ' alt'), text: M.name, onclick: () => { if (busy || S.casino.brook) return; d = this._brookD = i; fillMode(); paint(); place(0, true); } })));
    const fillBet = () => betRow.replaceChildren(...B.bets.map(b => el('button', { class: 'btn small' + (b === bet ? '' : ' alt'), text: Tr(`Ставка {b}`, { b }), onclick: () => { bet = this._brookBet = b; fillBet(); } })));
    const idle = () => { busy = false; fillMode(); fillBet(); act.replaceChildren(el('button', { class: 'btn', text: Tr('Прыжок!'), onclick: jump })); };
    const playing = () => { const r = S.casino.brook; modeRow.replaceChildren(); betRow.replaceChildren(); if (!r) return idle(); const m = Casino.brookMul(r.d, r.k);
      act.replaceChildren(el('button', { class: 'btn', text: Tr('Прыжок!'), onclick: jump }),
        el('button', { class: 'btn alt', text: Tr(`Забрать ×{a} ({b})`, { a: f2(m), b: amount(r.bet * m) }), onclick: cash, ...(r.k ? {} : { disabled: '' }) })); };
    const hop = k => { catG.classList.remove('hop'); void catG.getBoundingClientRect(); catG.classList.add('hop'); place(k); };
    const later = (fn, ms) => setTimeout(() => { if (body.isConnected && view.contains(catG)) fn(); }, DayClock.reduced() ? Math.min(ms, 150) : ms);
    const win = (end, shore) => { Sound.play('fanfare'); FX.burst(innerWidth / 2, innerHeight / 2.6, shore ? 20 : 12); say.textContent = pick(shore ? BROOK_LINES.shore : BROOK_LINES.win);
      showBanner(shore ? Tr('Другой берег!') : `+${nw(end.pay, 'монета', 'монеты', 'монет')}`, true);
      res.replaceChildren(el('p', { style: 'font-weight:900;text-align:center', text: Tr(`{a} на ×{b}: +{c}!`, { a: shore ? Tr('Перебрался через ручей') : Tr('Забрал'), b: f2(end.m), c: nw(end.pay, 'монета', 'монеты', 'монет') }) }));
      upd(); this.refresh(); idle(); later(() => { if (!S.casino.brook) place(0, true); }, 1600); };
    const cash = () => { if (busy) return; const r = Casino.brookCash(); if (r.error) return this.toast(r.error); win(r, false); };
    const jump = () => { if (busy) return; res.replaceChildren(); banner.className = 'jbanner';
      if (!S.casino.brook){ const st = Casino.brookStart(bet, d); if (st.error){ Sound.play('soft'); return this.toast(st.error); } upd(); Sound.play('coin');
        clearTimeout(wetT); catG.classList.remove('wet'); place(0, true); }
      busy = true; const k0 = S.casino.brook.k, r = Casino.brookJump(); Sound.play('step'); if (r.splash || r.shore) act.replaceChildren();
      if (r.splash){ hop(k0 + 1); const stone = svg.querySelector(`.bst[data-i="${k0 + 1}"]`); if (stone) stone.classList.add('wob');
        later(() => { const sp = svg.querySelector('.bsplash'); sp.style.transform = `translate(${catX(k0 + 1)}px, ${BROOK_Y}px)`; svg.classList.remove('splash'); void svg.getBoundingClientRect(); svg.classList.add('splash');
          catG.classList.add('sink'); Sound.play('splash'); showBanner(Tr('Плюх!')); say.textContent = pick(BROOK_LINES.splash);
          res.replaceChildren(el('p', { style: 'font-weight:900;text-align:center', text: Tr('Плюх! Кот выбрался на берег — мокрый и обиженный. Ставка уплыла.') })); upd(); }, 430);
        later(() => { if (stone) stone.classList.remove('wob'); catG.classList.remove('sink', 'hop'); place(0, true); catG.classList.add('wet'); Sound.play('soft'); idle();
          wetT = setTimeout(() => catG.classList.remove('wet'), 2600); }, 1150);
        return; }
      if (r.shore){ hop(r.k); later(() => { hop(r.k + 1); win(r.end, true); }, 430); return; }
      hop(r.k); if (Math.random() < .35) say.textContent = pick(BROOK_LINES.hop); later(() => { busy = false; playing(); }, 430); playing(); };
    const odds = el('details', { class: 'odds' }, el('summary', { text: Tr('Правила и честность') }),
      el('div', { text: Tr('Кот прыгает по камушкам через ручей. Каждый удачный прыжок увеличивает выигрыш — забрать его можно в любой момент. Дошёл до другого берега — выигрыш забирается сам.') }),
      ...B.modes.map((M, i) => el('div', { text: Tr(`{name}: шанс «плюха» {a}% на каждом прыжке, {b}, самый большой множитель ×{c}. Возврат — {d}% ставок.`, { name: M.name, a: Math.round(M.p * 100), b: nw(M.n, 'камушек', 'камушка', 'камушков'), c: f2(Casino.brookMul(i, M.n)), d: Math.round(B.rtp * 100) }) })),
      el('div', { text: Tr(`Множитель после k прыжков = {a} ÷ (1 − шанс «плюха»)^k. Исход прыжка решается в момент прыжка. При любой тактике игра в среднем возвращает {b}% ставок — в плюс она не играет.`, { a: String(B.rtp).replace('.', ','), b: Math.round(B.rtp * 100) }) }),
      el('div', { text: Tr('Дробный выигрыш округляется честно: 10,3 — это 11 монет с шансом 30%, иначе 10.') }),
      el('div', { text: Tr('Закрыли игру посреди ручья — при следующем входе выигрыш с последнего камушка выплатится сам. Призы — только монеты. «Плюх» не больно: вода тёплая, на берегу полотенце.') }));
    body.replaceChildren(el('div', { class: 'bhostrow' }, host, say), el('div', { class: 'brookwrap' }, view, banner), info, act, modeRow, betRow, odds);
    paint(); requestAnimationFrame(() => { if (S.casino.brook){ busy = false; place(S.casino.brook.k, true); playing(); } else { place(0, true); idle(); } });
    if (S.casino.brook) playing(); else idle();
    this._brook = { view, place, paint }; }, // для самопроверки
});
