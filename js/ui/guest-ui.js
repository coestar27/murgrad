/* Пункт 24: «Комната для гостя» — экран свободной расстановки. Фон комнаты строится один раз; предметы перерисовываются только при изменении.
   Перетаскивание пальцем и мышью (pointer events), координаты — в системе комнаты. Тексты — textContent; SVG — только из кода игры (DECOR_ART). */
Object.assign(UI, {
  guestCard(c, ctx){ const b = Guest.best(c.id);
    return el('div', { class: 'order guestcard' }, el('div', { class: 'who', text: `${c.from} · 🛋 ${c.name}` }),
      el('ul', { class: 'gwish' }, ...c.wish.map(w => el('li', { text: w.t }))),
      el('div', { class: 'row', style: 'justify-content:flex-start' }, el('button', { class: 'btn small', text: b ? Tr('Переставить') : Tr('Обставить комнату'), onclick: () => { ctx && ctx.close(); this.openGuest(c.id); } }),
        el('span', { class: 'muted', text: b ? '  ' + '★'.repeat(b) + '☆'.repeat(3 - b) : Tr(`  до {a} 🪙`, { a: Guest.B().first[3] }) }))); },
  /** Фон гостевой комнаты (правки 5 — в стиле новых комнат, RoomArt): обои клиента, окно с видом по времени суток и занавесками, лампа, картина,
      плинтус, пол в перспективе, дверь, свет из окна. Строится один раз на открытие. Координаты комнаты (GUEST_ROOM) прежние. */
  guestBg(c){ const O = THEME.outline, G = GUEST_ROOM, [wx, wy, ww, wh] = G.window, ph = Town.phase(), P = Art.PHASE[ph] || Art.PHASE.day, night = ph === 'night', f = v => (+v).toFixed(1);
    const s3 = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`, fy = G.floorY + 2, FH = G.H - fy;
    // стена: обои клиента (полосы — мягче), глубина под потолком и в углах, карниз
    let s = `<rect width="${G.W}" height="${fy}" fill="${c.wall}"/><path d="${Array.from({ length: Math.ceil(G.W / 24) }, (_, i) => `M${i * 24 + 5} 0 V${fy}`).join(' ')}" stroke="${c.stripe}" stroke-width="10" opacity=".75"/>` +
      `<rect width="${G.W}" height="${fy}" fill="url(#aWall)"/><rect width="24" height="${fy}" fill="url(#aCorner)"/><rect x="${G.W - 24}" width="24" height="${fy}" fill="url(#aCorner)" transform="matrix(-1 0 0 1 ${2 * G.W - 24} 0)"/>` +
      `<rect width="${G.W}" height="5" fill="#FFFDF6" ${s3(2)}/><rect y="5" width="${G.W}" height="6" fill="url(#aAO)"/>`;
    // окно с видом на город и занавесками
    s += RoomArt.win(wx, wy, ww, wh, ph, 'town', Art.mix(c.stripe, '#E86A86', .35));
    // картина: рамка, пейзаж, блик, тень на стене
    const px = 232, py = 26, pw = 46, phh = 36;
    s += `<rect x="${px + 3}" y="${py + 4}" width="${pw}" height="${phh}" rx="3" fill="${O}" opacity=".14"/><rect x="${px}" y="${py}" width="${pw}" height="${phh}" rx="3" fill="#C98A4B" ${s3(2.6)}/>` +
      `<rect x="${px + 5}" y="${py + 5}" width="${pw - 10}" height="${phh - 10}" fill="#BFE3F5"/><path d="M${px + 5} ${py + phh - 12} Q${px + 16} ${py + phh - 22} ${px + 26} ${py + phh - 14} T${px + pw - 5} ${py + phh - 16} V${py + phh - 5} H${px + 5} Z" fill="#7FB77E"/>` +
      `<circle cx="${px + pw - 13}" cy="${py + 12}" r="3.5" fill="#FFF1C9"/><rect x="${px + 5}" y="${py + 5}" width="${pw - 10}" height="${phh - 10}" fill="none" ${s3(1.6)}/>` + Art.rim(`M${px + 3} ${py + 3} h${pw - 6}`, 1.6, .5);
    // плинтус
    s += `<rect y="${fy - 8}" width="${G.W}" height="9" fill="#FFFDF6" ${s3()}/><path d="M2 ${fy - 5.5} H${G.W - 2}" stroke="#fff" stroke-width="1.6" opacity=".5"/>`;
    // пол: доски в перспективе (ряды дальше — уже), тон, стыки, затенение у стены
    const n = 5, ys = Array.from({ length: n + 1 }, (_, k) => fy + FH * Math.pow(k / n, 1.18)), sx = y => .8 + .2 * (y - fy) / FH, X = (x, y) => f(G.W / 2 + (x - G.W / 2) * sx(y));
    const R = mulberry32(fnvStr('guest' + (c.id || c.name || '')) >>> 0), xs = []; for (let x = -80; x <= G.W + 80; x += 38) xs.push(x); let tone = '', seam = '';
    const quad = (a, b, i, j) => `M${X(a, ys[i])} ${f(ys[i])} L${X(b, ys[i])} ${f(ys[i])} L${X(b, ys[j])} ${f(ys[j])} L${X(a, ys[j])} ${f(ys[j])} Z`;
    for (let k = 0; k < xs.length - 1; k++){ let i = 0; while (i < n){ const j = Math.min(n, i + 1 + (R() * 3 | 0)); if (R() < .4) tone += quad(xs[k], xs[k + 1], i, j); if (j < n) seam += `M${X(xs[k], ys[j])} ${f(ys[j])} L${X(xs[k + 1], ys[j])} ${f(ys[j])}`; i = j; } }
    for (const x of xs) seam += `M${X(x, fy)} ${fy} L${X(x, G.H)} ${G.H}`;
    s += `<rect y="${fy}" width="${G.W}" height="${FH}" fill="#D9A877"/><path d="${tone}" fill="#C8955F"/><rect y="${fy}" width="${G.W}" height="${FH}" fill="url(#aGrain)"/>` +
      `<path d="${seam}" stroke="#A8794A" stroke-width="2" fill="none"/><rect y="${fy}" width="${G.W}" height="${FH}" fill="url(#aFloor)"/><rect y="${fy}" width="${G.W}" height="14" fill="url(#aAO)"/>`;
    // дверь: откос, филёнки, ручка, тень у основания
    const dx = G.W - 58, dh = 86, dy = fy - dh;
    s += `<rect x="${dx - 5}" y="${dy - 5}" width="54" height="${dh + 5}" rx="6" fill="#FFFDF6" ${s3(2.6)}/><rect x="${dx}" y="${dy}" width="44" height="${dh}" rx="4" fill="#B07B55" ${s3(3)}/>` + Art.side(dx, dy, 44, dh, 4, .8) +
      `<rect x="${dx + 7}" y="${dy + 8}" width="30" height="28" rx="3" fill="none" stroke="${Art.dark('#B07B55', .3)}" stroke-width="2.2"/><rect x="${dx + 7}" y="${dy + 44}" width="30" height="34" rx="3" fill="none" stroke="${Art.dark('#B07B55', .3)}" stroke-width="2.2"/>` +
      `<circle cx="${dx + 36}" cy="${dy + 46}" r="3.2" fill="#F5C04A" ${s3(1.5)}/>` + Art.contact(dx + 22, fy + 2, 30, 4, .7);
    // свет из окна: луч на полу; лампа под потолком (вечером и ночью светит)
    s += `<path d="M${wx} ${wy + wh} H${wx + ww} L${wx + ww + 70} ${G.H - 30} H${wx + 40} Z" fill="url(#aBeam)" opacity="${f(P.sunO * .5 * (night ? .55 : 1))}"/>` + RoomArt.lamp(176, 20, 'pendant', ph);
    return s; },
  guestItem(p, sel){ const s = 1.1, wall = p.y < GUEST_ROOM.floorY, A = DECOR_ART[p.i], F = (DECOR[p.i] && DECOR[p.i].foot) || [30, 40]; if (!A) return '';
    return `<g class="gi${sel ? ' on' : ''}" data-n="${p.n}">${wall ? '' : `<ellipse cx="${p.x}" cy="${p.y}" rx="${22 * s}" ry="${6 * s}" fill="${THEME.outline}" opacity=".16"/>`}` +
      `<g transform="translate(${(p.x - F[0] * s).toFixed(1)} ${(p.y - F[1] * s).toFixed(1)}) scale(${s})">${A.back || ''}${A.front || ''}</g>` +
      (sel ? `<rect x="${p.x - 36}" y="${p.y - 60}" width="72" height="66" rx="8" fill="none" stroke="#5B4BC4" stroke-width="2.5" stroke-dasharray="5 4"/>` : '') + `</g>`; },
  openGuest(id){ const c = Guest.get(id); if (!c || !Guest.open(id)) return this.toast(Tr('Этот гость пока не приехал.'));
    this.closeSheets(); const old = document.querySelector('.pz'); if (old) old.remove();
    const G = GUEST_ROOM, st = { P: [], sel: null, n: 0 }, wrap = el('div', { class: 'pz gst' }), inner = el('div', { class: 'in' }); wrap.append(inner); document.body.append(wrap);
    const room = el('div', { class: 'groom' }); room.innerHTML = `<svg viewBox="0 0 ${G.W} ${G.H}" xmlns="http://www.w3.org/2000/svg"><g class="gbg">${this.guestBg(c)}</g><g class="gitems"></g></svg>`;
    const svg = room.firstChild, layer = svg.querySelector('.gitems'), lines = el('ul', { class: 'gwish live' }), stars = el('div', { class: 'muted' });
    const draw = () => { layer.innerHTML = st.P.slice().sort((a, b) => a.y - b.y).map(p => this.guestItem(p, p === st.sel)).join('');
      const L = Guest.lines(id, st.P), sc = Guest.stars(id, st.P); lines.replaceChildren(...L.map(l => el('li', { class: l.ok ? 'ok' : '', text: (l.ok ? '✓ ' : '○ ') + l.t })));
      stars.textContent = st.P.length ? Tr(`Сейчас: {a}{b} · вещей {n} из {max}`, { a: '★'.repeat(sc), b: '☆'.repeat(3 - sc), n: st.P.length, max: G.max }) : Tr(`Выбери вещь внизу — она появится в комнате. Двигай пальцем.`); };
    const pt = e => { const m = svg.getScreenCTM(); if (!m) return [0, 0]; const q = svg.createSVGPoint(); q.x = e.clientX; q.y = e.clientY; const r = q.matrixTransform(m.inverse()); return [r.x, r.y]; };
    let drag = null;
    svg.addEventListener('pointerdown', e => { const g = e.target.closest('.gi'); if (!g){ st.sel = null; draw(); return; } const p = st.P.find(q => q.n === +g.dataset.n); if (!p) return;
      st.sel = p; const [x, y] = pt(e); drag = { p, dx: p.x - x, dy: p.y - y }; svg.setPointerCapture && svg.setPointerCapture(e.pointerId); draw(); e.preventDefault(); });
    svg.addEventListener('pointermove', e => { if (!drag) return; const [x, y] = pt(e), p = drag.p; p.x = Math.max(0, Math.min(320, x + drag.dx)); p.y = Math.max(30, Math.min(200, y + drag.dy));
      const g = layer.querySelector(`.gi[data-n="${p.n}"]`); if (g) g.outerHTML = this.guestItem(p, true); });
    const up = () => { if (!drag) return; drag = null; draw(); }; svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    const pal = el('div', { class: 'gpal' }); for (const k of GUEST_STOCK){ const A = DECOR_ART[k]; if (!A || !DECOR[k]) continue;
      const b = el('button', { class: 'gpi', title: DECOR[k].name, 'aria-label': DECOR[k].name }); b.innerHTML = `<svg viewBox="-4 -20 68 72" xmlns="http://www.w3.org/2000/svg">${A.back || ''}${A.front || ''}</svg>`;
      b.append(el('span', { text: DECOR[k].name }));
      b.onclick = () => { if (st.P.length >= G.max){ Sound.play('soft'); return this.toast(Tr(`Не больше {a} — гостю нужно где-то ходить.`, { a: nw(G.max, 'вещи', 'вещей', 'вещей') })); }
        const wall = GUEST_GROUPS.wall(k), p = { i: k, n: ++st.n, x: 150 + (st.n * 23) % 60, y: wall ? 64 : 160 + (st.n * 7) % 30 }; st.P.push(p); st.sel = p; Sound.play('pop'); draw(); };
      pal.append(b); }
    const done = () => { const r = Guest.finish(id, st.P); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
      Sound.play('fanfare'); FX.burst(innerWidth / 2, innerHeight / 3, 22); this.updateCoins && this.updateCoins(); this.navDots && this.navDots();
      const s = el('div', { class: 'stars' }); for (let i = 1; i <= 3; i++) s.append(el('span', { class: i <= r.stars ? '' : 'off', text: '★' }));
      inner.append(el('div', { class: 'box', style: 'text-align:center' }, el('h3', { text: Tr(`{from} в восторге!`, { from: c.from }) }), s,
        el('p', { text: (r.coins ? `+${nw(r.coins, 'монета', 'монеты', 'монет')}. ` : '') + (r.stars < 3 ? Tr('Можно переставить ещё — каждое пожелание видно в списке.') : Tr('Все пожелания исполнены!')) }),
        el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Готово'), onclick: () => { wrap.remove(); this.refresh && this.refresh(); } }), el('button', { class: 'btn alt', text: Tr('Переставить'), onclick: () => inner.lastChild.remove() }))));
      inner.lastChild.scrollIntoView({ behavior: 'smooth' }); };
    inner.append(el('div', { class: 'hdr' }, el('div', {}, el('div', { class: 'nm', text: `🛋 ${c.name}` }), el('div', { class: 'muted', text: Tr(`{from} ждёт гостя. Пожелания — под комнатой: выполненное сразу отмечается галочкой.`, { from: c.from }) }))),
      room, stars, lines, pal,
      el('div', { class: 'row' }, el('button', { class: 'btn small alt', text: Tr('Убрать выбранное'), onclick: () => { if (!st.sel) return this.toast(Tr('Нажми на вещь в комнате, чтобы выбрать её.')); st.P = st.P.filter(p => p !== st.sel); st.sel = null; Sound.play('soft'); draw(); } }),
        el('button', { class: 'btn small alt', text: Tr('Очистить'), onclick: () => { st.P = []; st.sel = null; draw(); } }),
        el('button', { class: 'btn small', text: Tr('Пригласить гостя'), onclick: done }), el('button', { class: 'btn small alt', text: Tr('Выйти'), onclick: () => wrap.remove() })));
    draw(); this.gst = st; return { wrap, st, draw }; },
});
