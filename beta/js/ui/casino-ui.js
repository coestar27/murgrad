/* Пункты 6–7: слот, который встаёт ровно по клетке, и новое колесо фортуны.
   Результат всегда определяется заранее (Casino.spinSlot / Casino.spinWheel), анимация лишь показывает его.
   Анимация по времени (не по кадрам), меняется только transform. */

/** Барабан слота: чистые функции (их проверяют тесты). */
const SlotReel = {
  /** Лента барабана: сначала то, что видно сейчас, потом случайные символы, в конце — выпавшие. Видимое после остановки — list[n..n+2]. */
  strip(prev, final, n, rnd = Math.random){ const icons = Object.keys(CONFIG.casino.reel), mid = [];
    for (let i = 3; i < n; i++) mid.push(icons[(rnd() * icons.length) | 0]); return [...prev, ...mid, ...final]; },
  col(grid, i){ return [grid[i], grid[3 + i], grid[6 + i]]; },
};

/** Колесо: геометрия, остановка и плавное замедление. */
const WheelMath = {
  PEGS: 36,
  /** Сектора с углами [a0, a1] (ширина на экране — vw, шанс — честный w). */
  sectors(){ const W = CONFIG.casino.wheel, vt = W.reduce((n, x) => n + (x.vw || x.w), 0); let a = 0;
    return W.map(x => { const a1 = a + (x.vw || x.w) / vt * 360, s = { x, a0: a, a1 }; a = a1; return s; }); },
  /** Куда повернуть колесо, чтобы стрелка (вверху) встала внутри сектора, не у края. */
  target(prevRot, sec, rnd = Math.random, turns = 6){ const land = sec.a0 + (sec.a1 - sec.a0) * (.22 + rnd() * .56);
    return Math.ceil(prevRot / 360) * 360 + 360 * turns + (360 - land); },
  /** Под стрелкой — угол колеса (0..360), который сейчас вверху. */
  under(rot){ return ((360 - rot % 360) % 360 + 360) % 360; },
  ease(t){ t = Math.min(1, Math.max(0, t)); return 1 - Math.pow(1 - t, 4); }, // быстро в начале, мягко до нуля в конце
};

/** Картинки секторов — маленькие, в общем стиле (контур, блик). */
const WheelArt = {
  coin(x, y, r){ const O = THEME.outline; return `<circle cx="${x}" cy="${y}" r="${r}" fill="#F5C04A" stroke="${O}" stroke-width="1.8"/><circle cx="${x}" cy="${y}" r="${(r * .6).toFixed(1)}" fill="none" stroke="#C98A1E" stroke-width="1.2"/><path d="M${(x - r * .5).toFixed(1)} ${(y - r * .3).toFixed(1)} a${r * .5} ${r * .5} 0 0 1 ${(r * .5).toFixed(1)} ${(-r * .35).toFixed(1)}" stroke="#fff" stroke-width="1.2" fill="none" opacity=".8"/>`; },
  icon(kind, n){ const O = THEME.outline, c = (x, y, r) => this.coin(x, y, r);
    if (kind === 'coins'){ const k = n >= 150 ? 3 : n >= 60 ? 2 : 1; let s = ''; for (let i = 0; i < k; i++) s += c(-6 + i * 6, 4 - i * 5, 7); return s; }
    if (kind === 'treat') return `<path d="M-10 0 q5 -8 14 -4 l6 -5 v18 l-6 -5 q-9 4 -14 -4z" fill="#F2A3B5" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="-4" cy="-1" r="1.4" fill="${O}"/>`;
    if (kind === 'decor') return `<path d="M-8 8 h16 l-3 -10 h-10z" fill="#E97A6A" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M0 -2 q-9 -4 -6 -12 q5 2 6 8 q1 -8 7 -9 q2 8 -7 13" fill="#7CC06A" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>`;
    if (kind === 'again') return `<path d="M7 -5 a9 9 0 1 0 2 8" fill="none" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/><path d="M7 -5 a9 9 0 1 0 2 8" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><path d="M3 -11 l6 6 l-8 2z" fill="${O}"/>`;
    if (kind === 'guest') return `<path d="M-9 8 q0 -12 9 -12 q9 0 9 12z M-8 -2 l1 -9 l5 5 M8 -2 l-1 -9 l-5 5" fill="#C9B8F0" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><text x="0" y="6" font-size="9" font-weight="900" text-anchor="middle" fill="${O}">?</text>`;
    if (kind === 'cat') return `<path d="M-11 6 L-12 -6 L-5 -1 L0 -10 L5 -1 L12 -6 L11 6 Z" fill="#FFE27A" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><circle cx="0" cy="-10" r="1.8" fill="#E86A86" stroke="${O}" stroke-width="1"/>`;
    return ''; },
  /** Всё колесо — один SVG; вращается только группа .wheel. */
  svg(rot){ const O = THEME.outline, cx = 160, cy = 160, R = 124, S = WheelMath.sectors(), f = v => v.toFixed(1);
    const pt = (deg, r) => [cx + r * Math.sin(deg * Math.PI / 180), cy - r * Math.cos(deg * Math.PI / 180)];
    let sec = '', flash = '', top = '';
    for (const { x, a0, a1 } of S){ const [x0, y0] = pt(a0, R), [x1, y1] = pt(a1, R), mid = (a0 + a1) / 2, leg = x.kind === 'cat', big = a1 - a0 > 180 ? 1 : 0;
      const d = `M${cx} ${cy} L${f(x0)} ${f(y0)} A${R} ${R} 0 ${big} 1 ${f(x1)} ${f(y1)} Z`;
      sec += `<path d="${d}" fill="${leg ? 'url(#wLeg)' : x.c}" stroke="${O}" stroke-width="2.5"/>`;
      // тень у обода сектора — объём
      const [u0, v0] = pt(a0, R - 10), [u1, v1] = pt(a1, R - 10);
      sec += `<path d="M${f(u0)} ${f(v0)} L${f(x0)} ${f(y0)} A${R} ${R} 0 ${big} 1 ${f(x1)} ${f(y1)} L${f(u1)} ${f(v1)} A${R - 10} ${R - 10} 0 ${big} 0 ${f(u0)} ${f(v0)}Z" fill="${O}" opacity=".12"/>`;
      flash += `<path class="wflash" data-id="${x.id}" d="${d}" fill="#FFFFFF"/>`;
      const [ix, iy] = pt(mid, 92), [tx, ty] = pt(mid, 58);
      top += `<g transform="translate(${f(ix)} ${f(iy)}) rotate(${f(mid)})">${this.icon(x.kind, x.n)}</g>`;
      top += `<text x="${f(tx)}" y="${f(ty)}" ${I18N.fitText(x.name, leg ? 11 : 9.5, 58)} font-weight="900" fill="${O}" text-anchor="middle" dominant-baseline="middle" transform="rotate(${f(mid - 90)} ${f(tx)} ${f(ty)})">${x.name}</text>`;
      if (leg) for (const [dd, r] of [[-.3, 104], [.28, 70], [-.1, 46], [.22, 112]]){ const [sx, sy] = pt(mid + (a1 - a0) * dd, r);
        top += `<path class="twinkle" d="M${f(sx)} ${f(sy - 5)} Q${f(sx)} ${f(sy)} ${f(sx + 5)} ${f(sy)} Q${f(sx)} ${f(sy)} ${f(sx)} ${f(sy + 5)} Q${f(sx)} ${f(sy)} ${f(sx - 5)} ${f(sy)} Q${f(sx)} ${f(sy)} ${f(sx)} ${f(sy - 5)} Z" fill="#fff" style="animation-delay:${f(Math.abs(dd) * 3)}s"/>`; } }
    let pegs = ''; for (let i = 0; i < WheelMath.PEGS; i++){ const [px, py] = pt(i * 360 / WheelMath.PEGS, R + 3); pegs += `<circle cx="${f(px)}" cy="${f(py)}" r="2.6" fill="#FFF1C9" stroke="${O}" stroke-width="1.4"/>`; }
    // полировка F: огоньки обода — 4 группы с одной анимацией на группу (бегущий огонёк как раньше; было 28 анимаций)
    const NB = 28, BG = ['', '', '', '']; for (let i = 0; i < NB; i++){ const [bx, by] = pt(i * 360 / NB, 145); BG[i % 4] += `<circle cx="${f(bx)}" cy="${f(by)}" r="4" fill="#FFE27A" stroke="${O}" stroke-width="1.4"/>`; }
    const bulbs = BG.map((s, k) => `<g class="wbulb" style="animation-delay:${f(-k * 1.4 / 4)}s">${s}</g>`).join('');
    return `<svg viewBox="0 0 320 400" xmlns="http://www.w3.org/2000/svg" aria-label="${Tr(`Колесо фортуны`)}"><defs>` +
      `<radialGradient id="wLeg" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#FFF4C7"/><stop offset=".6" stop-color="#F5C04A"/><stop offset="1" stop-color="#F08A4B"/></radialGradient>` +
      `<linearGradient id="wRim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE7A0"/><stop offset=".45" stop-color="#D9A441"/><stop offset="1" stop-color="#8E5F1C"/></linearGradient>` +
      `<radialGradient id="wShade" cx="45%" cy="40%" r="62%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2B1F35" stop-opacity=".28"/></radialGradient>` +
      `<radialGradient id="wGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFD98A" stop-opacity=".55"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient>` +
      `<linearGradient id="wWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C98A4B"/><stop offset="1" stop-color="#8A5A2E"/></linearGradient>` +
      `<pattern id="wGrain" width="30" height="10" patternUnits="userSpaceOnUse"><path d="M0 4 q8 -2 15 0 t15 0" fill="none" stroke="#5E3A1A" stroke-opacity=".25"/></pattern></defs>` +
      // тёплый свет и подставка
      `<ellipse cx="${cx}" cy="${cy}" rx="160" ry="160" fill="url(#wGlow)"/>` +
      `<ellipse cx="${cx}" cy="388" rx="96" ry="9" fill="${O}" opacity=".22"/>` +
      `<path d="M146 296 h28 l10 64 h-48z" fill="url(#wWood)" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M146 296 h28 l10 64 h-48z" fill="url(#wGrain)"/>` +
      `<path d="M92 360 h136 q8 0 8 8 v10 h-152 v-10 q0 -8 8 -8z" fill="url(#wWood)" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M92 360 h136 q8 0 8 8 v10 h-152 v-10 q0 -8 8 -8z" fill="url(#wGrain)"/><path d="M96 364 h128" stroke="#FFE0B0" stroke-width="2" opacity=".5"/>` +
      // объёмный обод с огоньками
      `<circle cx="${cx}" cy="${cy}" r="156" fill="url(#wRim)" stroke="${O}" stroke-width="4"/><circle cx="${cx}" cy="${cy}" r="136" fill="#2E2340" stroke="#6B4A14" stroke-width="3"/>` +
      `<path d="M30 130 A132 132 0 0 1 220 26" fill="none" stroke="#FFF6D6" stroke-width="3" opacity=".7" stroke-linecap="round"/>` + bulbs +
      `<g class="wheel" style="transform:rotate(${rot}deg)">${sec}${pegs}${top}<g class="wflashes">${flash}</g></g>` +
      // блики и тень поверх (не вращаются)
      `<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#wShade)" pointer-events="none"/><path d="M52 118 A112 112 0 0 1 226 48" fill="none" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round" opacity=".16"/>` +
      `<circle cx="${cx}" cy="${cy}" r="24" fill="url(#wRim)" stroke="${O}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="16" fill="#FFE27A"/><path d="M150 153 a8 8 0 0 1 13 -6" stroke="#fff" stroke-width="2.4" fill="none" opacity=".8" stroke-linecap="round"/>` +
      `<path d="M160 170 m-5 0 a5 4 0 1 0 10 0 a5 4 0 1 0 -10 0 M153 162 h.01 M157 158 h.01 M163 158 h.01 M167 162 h.01" fill="#E86A86" stroke="#E86A86" stroke-width="3.4" stroke-linecap="round"/>` +
      // язычок-стрелка на оси (щёлкает о штырьки)
      `<g class="wflap"><circle cx="160" cy="8" r="7" fill="url(#wRim)" stroke="${O}" stroke-width="2.6"/><path d="M151 10 h18 l-9 30 z" fill="#E86A86" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M155 13 h5 l-3 10 z" fill="#fff" opacity=".6"/><circle cx="160" cy="8" r="2.4" fill="${O}"/></g></svg>`; },
};

/** Колесо фортуны в казино. showPrize — общий показ приза из openCasino. */
UI.casinoWheel = function(body, res, upd, showPrize){ const C = CONFIG.casino, W = C.wheel, tot = W.reduce((n, x) => n + x.w, 0);
  const box = el('div', { class: 'wheelbox v2' }); box.innerHTML = WheelArt.svg(this.wheelRot);
  const g = box.querySelector('.wheel'), flap = box.querySelector('.wflap'), S = WheelMath.sectors();
  const go = free => { const r = Casino.spinWheel(free); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
    Sound.play('coin'); btns.querySelectorAll('button').forEach(b => b.disabled = true); res.replaceChildren(el('p', { class: 'muted', text: Tr('Крутится…') }));
    box.querySelectorAll('.wflash.on').forEach(n => n.classList.remove('on'));
    const sec = S.find(s => s.x.id === r.sec.id) || S[0], from = this.wheelRot, to = WheelMath.target(from, sec), still = DayClock.reduced();
    const dur = still ? 1400 : 5200, t0 = performance.now(), step = 360 / WheelMath.PEGS; let peg = Math.floor(from / step), lastTick = 0;
    this.wheelRot = to; box.classList.add('spinning');
    const frame = now => { if (!box.isConnected) return; const t = (now - t0) / dur, rot = from + (to - from) * WheelMath.ease(t);
      g.style.transform = `rotate(${rot.toFixed(2)}deg)`;
      const p = Math.floor(rot / step); if (p !== peg){ peg = p; if (now - lastTick > 55){ lastTick = now; Sound.play('tick');
          if (!still) flap.animate([{ transform: 'rotate(-22deg)' }, { transform: 'rotate(0deg)' }], { duration: Math.min(260, 60 + 2200 * (1 - WheelMath.ease(t)) / 10), easing: 'ease-out' }); } }
      if (t < 1) return requestAnimationFrame(frame);
      g.style.transform = `rotate(${to}deg)`; box.classList.remove('spinning'); land(r); };
    requestAnimationFrame(frame); };
  const land = r => { const fl = box.querySelector(`.wflash[data-id="${r.sec.id}"]`); if (fl) fl.classList.add('on');
    const b = box.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.width * .28;
    const leg = r.prize && r.prize.cat && playerView(r.prize.cat).rarity.tier === 'legendary';
    FX.burst(x, y, leg ? 30 : 20); if (r.prize && r.prize.coins) FX.coinsTo(x, y, Math.min(10, 3 + Math.round(r.prize.coins / 30)));
    const done = () => { showPrize(r.prize, `${r.sec.name}!`); upd(); this.refresh(); btns.querySelectorAll('button').forEach(b => b.disabled = false); fill(); };
    if (leg){ Sound.play('legendary'); FX.celebrate(Tr('Легенда!'), Tr(`{name} — легендарный кот. Он уже {a}.`, { name: r.prize.cat.name, a: r.prize.where === 'wait' ? Tr('ждёт у порога казино') : Tr('дома') }), 'legendary', this.catArt(r.prize.cat, 'cel')).then(done); }
    else setTimeout(done, 350); };
  const btns = el('div', { class: 'row' }); const fill = () => { const list = [];
    if (Casino.againLeft()) list.push(el('button', { class: 'btn', text: Tr(`Ещё раз! ({a})`, { a: Casino.againLeft() }), onclick: () => go('again') }));
    if (Casino.freeLeft()) list.push(el('button', { class: 'btn', text: Tr('Бесплатный прокрут'), onclick: () => go(true) }));
    list.push(el('button', { class: 'btn' + (list.length ? ' alt' : ''), text: Tr(`Крутить · {wheelPrice}`, { wheelPrice: C.wheelPrice }), onclick: () => go(false) }));
    btns.replaceChildren(...list); };
  fill();
  const odds = el('details', { class: 'odds' }, el('summary', { text: Tr('Шансы колеса (честные)') }),
    ...W.map(x => el('div', { text: `${x.name}: ${(x.w / tot * 100).toFixed(x.w / tot < .1 ? 1 : 0)}%${x.kind === 'cat' ? Tr(` — сектор нарисован шире, но шанс ровно такой. Легендарный кот из казино — не чаще раза в {a} (слот и колесо вместе), иначе {b}`, { a: nw(C.legDays, 'день', 'дня', 'дней'), b: nw(C.legWheelCoins, 'монета', 'монеты', 'монет') }) : ''}` })),
    el('div', { class: 'muted', text: Tr('Декор: если всё уже куплено — монеты взамен. «Ещё раз!» — бесплатный прокрут. Редкий гость приходит в город погостить, а не насовсем.') }),
    el('div', { text: Tr(`В среднем колесо возвращает около {a}% цены прокрута (монетами, декором и угощениями) — в плюс оно не играет.`, { a: Math.round(Casino.wheelReturn() * 100) }) }));
  body.replaceChildren(box, btns, odds); };

/** Слот 3×3: лента собирается так, что после остановки видны ровно выпавшие символы; по окончании лента «укорачивается» без сдвига. */
UI.casinoSlot = function(body, res, upd, showPrize){ const C = CONFIG.casino, icons = Object.keys(C.reel);
  const sym = k => { const d = el('div', { title: k, 'data-k': k }); d.innerHTML = CasinoArt.slot(k); return d; };
  const cur = [0, 1, 2].map(c => [0, 1, 2].map(r => icons[(c + r * 2) % icons.length]));
  const box = el('div', { class: 'slotbox s3' }), cols = cur.map(col => el('div', { class: 'reel' }, el('div', { class: 'strip' }, ...col.map(sym))));
  const lines = el('div', { class: 'slotlines' }); box.append(...cols, lines);
  const drawLines = wins => { lines.innerHTML = `<svg viewBox="0 0 3 3" preserveAspectRatio="none">` + wins.map(w => { const p = w.l.map(j => [(j % 3) + .5, Math.floor(j / 3) + .5]);
    return `<path d="M${p[0][0]} ${p[0][1]} L${p[2][0]} ${p[2][1]}" stroke="${w.k === 'crown' ? '#F5C04A' : '#E86A86'}" stroke-width=".12" stroke-linecap="round" opacity=".85"/>`; }).join('') + `</svg>`; };
  /** Поставить барабан i ровно на final (без анимации) — так в конце видно только выпавшее. */
  const settle = (i, final) => { const st = cols[i].firstChild; st.style.transition = 'none'; st.style.transform = 'translateY(0)'; st.replaceChildren(...final.map(sym)); cur[i] = final.slice(); };
  this._slotSettle = settle; this._slotCols = cols; // для теста
  /** Правки 1.4: шаг ленты — расстояние между соседними символами (не высота клетки: отступы могли «провалиться» наружу). */
  const stepOf = st => { const a = st.children[0], b = st.children[1]; const d = a && b ? b.offsetTop - a.offsetTop : 0; return d > 0 ? d : (a && a.offsetHeight) || 54; };
  /** Ждём конца перехода transform (transitionend), а если его не будет (вкладка скрыта, телефон занят) — запасной таймер. */
  const after = (st, ms, fn) => { let done = false; const end = e => { if (e && (e.target !== st || e.propertyName !== 'transform')) return; if (done) return; done = true; st.removeEventListener('transitionend', end); clearTimeout(t); fn(); };
    st.addEventListener('transitionend', end); const t = setTimeout(end, ms + 600); };
  const go = () => { const r = Casino.spinSlot(); if (r.error){ Sound.play('soft'); return this.toast(r.error); } spinTxt();
    Sound.play('coin'); spin.disabled = true; res.replaceChildren(); drawLines([]);
    const still = DayClock.reduced();
    let left = 3; cols.forEach((rl, i) => { const st = rl.firstChild, n = (still ? 6 : 14) + i * (still ? 2 : 6), final = SlotReel.col(r.grid, i), list = SlotReel.strip(cur[i], final, n);
      // ещё один символ под лентой — его краешек виден только во время лёгкого отскока
      st.replaceChildren(...list.map(sym), sym(icons[(Math.random() * icons.length) | 0])); st.style.transition = 'none'; st.style.transform = 'translateY(0)';
      const step = stepOf(st), to = n * step, over = still ? 0 : Math.round(step * .16), dur = (still ? 400 : 1150) + i * (still ? 150 : 480);
      const land = () => { const w = this._slotWatch, pre = w && w(i, rl); settle(i, final); if (w) w(i, rl, pre, r); Sound.play('pop'); if (--left === 0) finish(r); }; // _slotWatch — только для самопроверки
      requestAnimationFrame(() => requestAnimationFrame(() => {
        // плавное замедление чуть дальше цели, потом короткий мягкий отскок назад; барабаны встают по очереди
        st.style.transition = `transform ${dur}ms cubic-bezier(.18,.7,.28,1)`; st.style.transform = `translateY(-${to + over}px)`;
        after(st, dur, () => { if (!over) return land();
          st.style.transition = 'transform 220ms cubic-bezier(.3,.6,.4,1)'; st.style.transform = `translateY(-${to}px)`; after(st, 220, land); }); })); }); };
  const finish = r => { spin.disabled = false; upd(); this.refresh(); const wins = Casino.slotLines(r.grid); drawLines(wins); spinTxt();
    if (r.prize && r.prize.free){ Sound.play('chime'); this.toast(Tr(`Три лапки! +{free} бесплатных прокрута`, { free: r.prize.free })); }
    if (r.prize){ const jack = wins.some(w => w.k === 'crown'); showPrize(r.prize, jack ? Tr('Три короны! Джекпот!') : wins.length > 1 ? Tr(`Выигрышных линий: {n}!`, { n: wins.length }) : Tr('Линия!')); if (jack) FX.burst(innerWidth / 2, innerHeight / 3, 40); }
    else res.replaceChildren(el('p', { text: Tr('Ничего. Барабаны мурлыкнули и затихли.') })); };
  const spin = el('button', { class: 'btn', text: '', onclick: go }), O = Casino.slotOdds();
  const spinTxt = () => { const f = Casino.slotFreeLeft(); spin.textContent = f ? Tr(`Крутить бесплатно ({f})`, { f }) : Tr(`Крутить · {slotPrice}`, { slotPrice: C.slotPrice }); }; spinTxt();
  const odds = el('details', { class: 'odds' }, el('summary', { text: Tr('Выигрыши и шансы') }),
    el('div', { text: Tr('Линии: 3 горизонтали и 2 диагонали. Платит каждая выигрышная линия — ровно по тем символам, что видны.') }),
    el('div', { text: Tr(`Выигрыш хотя бы на одной линии: {a}% прокрутов`, { a: (O.any * 100).toFixed(0) }) }),
    el('div', { text: Tr(`👑👑👑 на любой линии — легендарный кот: {a}% (не чаще раза в {b} вместе с колесом, иначе — декор)`, { a: (O.crown * 100).toFixed(1), b: nw(C.legDays, 'день', 'дня', 'дней') }) }),
    el('div', { text: Tr(`🐾🐾🐾 — {free} бесплатных прокрута · 🧶🧶🧶 — {a} · 🐟🐟🐟 — {b} · 🥣🥣🥣 — декор`, { free: C.line.paw.free, a: nw(C.line.yarn.coins, 'монета', 'монеты', 'монет'), b: nw(C.line.fish.coins, 'монета', 'монеты', 'монет') }) }),
    el('div', { text: Tr(`В среднем слот возвращает монетами {a}% ставок (с бесплатными прокрутами) — в плюс он не играет.`, { a: (O.coinReturn * 100).toFixed(0) }) }));
  body.replaceChildren(box, el('div', { class: 'row' }, spin), odds); };
