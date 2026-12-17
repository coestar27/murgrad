/* Экраны семи мини-игр «Игрового дворика». Пункт 19: вынесено из ui/wave7-ui.js без изменений поведения. */
/* Этап 7 (ночь 16.12): экраны семи мини-игр волны 7. Картинки — SVG, построенные один раз; в кадре меняются только transform и opacity.
   Циклы анимации останавливаются, когда окно закрыто, и ждут, пока вкладка скрыта. Звуки — только по нажатию игрока. */
const W7Art = {
  _c: {},
  toy(k){ if (this._c['t' + k]) return this._c['t' + k]; const O = THEME.outline, T = MERGE_TOYS[k], c = T.c, st = `stroke="${O}" stroke-width="2.6" stroke-linejoin="round"`;
    const body = [
      `<circle cx="30" cy="32" r="16" fill="${c}" ${st}/><path d="M18 26 q12 8 24 0 M16 34 q14 8 28 0 M22 18 q4 14 0 28" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/><path d="M44 40 q8 4 6 12" fill="none" ${st}/>`,
      `<ellipse cx="30" cy="36" rx="17" ry="11" fill="${c}" ${st}/><circle cx="18" cy="26" r="6" fill="${c}" ${st}/><circle cx="14" cy="34" r="1.8" fill="${O}"/><path d="M47 38 q10 2 8 -10" fill="none" ${st}/>`,
      `<path d="M16 48 Q20 18 46 12 Q40 40 16 48 Z" fill="${c}" ${st}/><path d="M18 46 L42 16" stroke="${O}" stroke-width="2"/>`,
      `<circle cx="30" cy="32" r="17" fill="${c}" ${st}/><path d="M14 30 q16 -10 32 0 M14 34 q16 10 32 0" fill="none" stroke="#E86A86" stroke-width="3"/><circle cx="24" cy="24" r="4" fill="#fff" opacity=".6"/>`,
      `<path d="M10 32 Q24 16 40 28 L52 20 L50 32 L52 44 L40 36 Q24 48 10 32 Z" fill="${c}" ${st}/><circle cx="20" cy="30" r="2" fill="${O}"/>`,
      `<path d="M14 50 L40 14" stroke="#8A5A3B" stroke-width="4" stroke-linecap="round"/><path d="M40 14 q10 10 6 24" fill="none" stroke="${O}" stroke-width="1.6"/><path d="M40 36 q-6 6 0 12 q6 -6 0 -12z" fill="${c}" ${st}/>`,
      `<rect x="20" y="10" width="20" height="40" rx="4" fill="#E8C894" ${st}/><path d="M20 18 h20 M20 26 h20 M20 34 h20 M20 42 h20" stroke="#C98A4B" stroke-width="2.4"/><rect x="12" y="48" width="36" height="7" rx="2" fill="${c}" ${st}/>`,
      `<rect x="12" y="26" width="36" height="26" rx="4" fill="${c}" ${st}/><path d="M8 28 L30 10 L52 28 Z" fill="#E2453C" ${st}/><path d="M24 52 v-12 q6 -8 12 0 v12" fill="#3A3048"/>`,
      `<rect x="18" y="16" width="24" height="38" rx="3" fill="${c}" ${st}/><rect x="10" y="42" width="40" height="12" rx="3" fill="#C98A4B" ${st}/><ellipse cx="30" cy="16" rx="16" ry="6" fill="#C9B8F0" ${st}/><circle cx="30" cy="30" r="5" fill="#3A3048"/>`][k];
    return this._c['t' + k] = `<svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">${Art.contact(30, 54, 20, 4, .5)}${body}</svg>`; },
  spot(k){ const O = THEME.outline, st = `stroke="${O}" stroke-width="2.6" stroke-linejoin="round"`;
    return [`<rect x="8" y="22" width="44" height="32" rx="3" fill="#C98A4B" ${st}/><path d="M8 22 L16 12 H44 L52 22" fill="#E8C894" ${st}/>`,
      `<path d="M18 54 h24 l-4 -16 h-16z" fill="#E86A86" ${st}/><path d="M30 38 q-18 -10 -14 -30 q10 8 14 30 q4 -22 14 -30 q4 20 -14 30" fill="#7FCB8F" ${st}/>`,
      `<rect x="6" y="6" width="48" height="6" rx="2" fill="#8A5A3B" ${st}/><path d="M10 12 q4 22 0 42 h20 q-4 -20 0 -42z M50 12 q-4 22 0 42 h-20 q4 -20 0 -42z" fill="#C9B8F0" ${st}/>`,
      `<ellipse cx="30" cy="44" rx="24" ry="10" fill="#5BB8B0" ${st}/><path d="M8 44 q22 -30 44 0" fill="#8FC9E8" ${st}/>`,
      `<path d="M6 54 q4 -30 24 -34 q20 4 24 34z" fill="#F2DDBE" ${st}/><ellipse cx="30" cy="22" rx="10" ry="6" fill="#E8C894" ${st}/>`][k % 5]; },
  vase(down){ const O = THEME.outline; return down ? `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><path d="M6 30 q10 -10 26 -4 l2 6 q-16 4 -28 -2z" fill="#8FC9E8" stroke="${O}" stroke-width="2.2"/></svg>`
    : `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">${Art.contact(20, 37, 12, 3, .5)}<path d="M14 6 h12 l-2 6 q10 8 6 20 q-4 6 -20 0 q-4 -12 6 -20z" fill="#8FC9E8" stroke="${O}" stroke-width="2.2"/><path d="M16 18 q4 4 8 0" stroke="#fff" stroke-width="2" fill="none"/></svg>`; },
  star(){ return `<svg viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg"><path d="M15 2 L18.5 11 L28 11.5 L20.5 17.5 L23 27 L15 21.5 L7 27 L9.5 17.5 L2 11.5 L11.5 11 Z" fill="#F5C04A" stroke="${THEME.outline}" stroke-width="2" stroke-linejoin="round"/></svg>`; },
};
(function(){ const pg = UI.playGame.bind(UI);
  UI.playGame = function(id){ const f = { merge: 'playMerge', roof: 'playRoof', rhythm: 'playRhythm', race: 'playRace', laser: 'playLaser', hide: 'playHide', mem: 'playMem' }[id]; return f ? this[f]() : pg(id); }; })();
/** Общий цикл кадров: fn(dt) пока элемент на странице; на скрытой вкладке ждёт. */
function w7Loop(node, fn){ let last = 0, raf = 0; const fr = t => { if (!document.body.contains(node)){ cancelAnimationFrame(raf); return; } raf = requestAnimationFrame(fr); if (document.hidden){ last = 0; return; }
    const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t; if (fn(dt, t) === false) cancelAnimationFrame(raf); }; raf = requestAnimationFrame(fr); return () => cancelAnimationFrame(raf); }

Object.assign(UI, {
  w7Sheet(id, body, extra = []){ let sh; const G = PLAY_GAMES[id];
    sh = this.sheet(el('div', { class: 'title', text: `${G.icon} ${G.name}` }), ...body, el('details', { class: 'odds' }, el('summary', { text: Tr('Правила') }), el('div', { text: G.text }),
      el('div', { text: Tr(`Монеты: 1 за каждые {a} очков, не больше {b} за партию. Новый рекорд — опыт династии.`, { a: BALANCE.play.per[id], b: BALANCE.play.cap[id] }) })), ...extra); return sh; },
  w7End(id, score, sh, again){ const r = Play.finish(id, score); setTimeout(() => { sh.close(); this.playEnd(id, r, again); }, 600); },
  w7Head(id, score){ return el('div', { class: 'prow' }, el('span', {}, Tr('Очки: '), score), el('span', { class: 'muted', text: Tr(`Рекорд: {a}`, { a: Play.st().best[id] || 0 }) })); },

  /* ---------- Игрушки ---------- */
  playMerge(){ let sh, G = Play.mergeNew(), sel = -1, done = false; const grid = el('div', { class: 'mgrid' }), sc = el('b', { text: '0' });
    const draw = () => { grid.replaceChildren(...G.b.map((v, i) => { const c = el('button', { class: 'mcell' + (i === sel ? ' sel' : ''), 'aria-label': v >= 0 ? MERGE_TOYS[v].n : Tr('пусто'), onclick: () => tap(i) }); if (v >= 0) c.innerHTML = W7Art.toy(v); return c; })); sc.textContent = String(G.score); };
    const end = () => { if (done) return; done = true; this.w7End('merge', G.score, sh, () => this.playMerge()); };
    const tap = i => { if (done) return; if (sel < 0){ if (G.b[i] >= 0){ sel = i; Sound.play('blip'); } } else if (sel === i) sel = -1; else if (G.b[i] >= 0 && Play.mergeTap(G, sel, i)){ Sound.play(G.b[i] >= 5 ? 'chime' : 'pop'); sel = -1; } else { sel = G.b[i] >= 0 ? i : -1; Sound.play('soft'); }
      draw(); if (G.over) end(); };
    const spawn = el('button', { class: 'btn', text: Tr('🎁 Достать игрушку'), onclick: () => { if (done) return; if (Play.mergeSpawn(G) < 0) return this.toast(Tr('Свободных мест нет — соединяй!')); Sound.play('tap'); draw(); if (G.over) end(); } });
    for (let i = 0; i < 4; i++) Play.mergeSpawn(G); draw();
    sh = this.w7Sheet('merge', [this.w7Head('merge', sc), grid, el('div', { class: 'row' }, spawn)], [el('div', { class: 'muted', text: Tr('Ступени: ') + MERGE_TOYS.map(t => t.n).join(' → ') }),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Закончить'), onclick: end }), el('button', { class: 'btn alt', text: Tr('Заново'), onclick: () => { done = true; sh.close(); this.playMerge(); } }))]); },

  /* ---------- Бег по крышам ---------- */
  playRoof(){ let sh, G = Play.roofNew(), done = false, started = false; const box = el('div', { class: 'roofbox' }), sc = el('b', { text: '0' }), pool = [];
    const sky = el('div', { class: 'roofsky' }), cat = el('div', { class: 'roofcat' }); cat.innerHTML = PlayArt.kitty('#F08A4B'); box.append(sky, cat);
    for (let i = 0; i < 12; i++){ const r = el('div', { class: 'roof' }, el('i')); box.append(r); pool.push(r); }
    const H = 260, base = 170, k = () => box.clientWidth / 360 || 1;
    const jump = e => { if (e) e.preventDefault(); if (done) return; if (!started){ started = true; } if (Play.roofJump(G)) Sound.play('blip'); };
    box.addEventListener('pointerdown', jump);
    const draw = () => { const kk = k(); G.roofs.forEach((r, i) => { const d = pool[i]; if (!d) return; d.style.transform = `translate(${((r.x0 - G.x) * kk).toFixed(1)}px, ${((base - r.h) * kk).toFixed(1)}px)`; d.style.width = ((r.x1 - r.x0) * kk).toFixed(0) + 'px'; d.style.opacity = '1'; });
      for (let i = G.roofs.length; i < pool.length; i++) pool[i].style.opacity = '0';
      cat.style.transform = `translate(${((G.cx - 18) * kk).toFixed(1)}px, ${((base - G.y - 36) * kk).toFixed(1)}px)`; sky.style.transform = `translateX(${(-(G.x * .15) % 360 * kk).toFixed(1)}px)`; sc.textContent = String(G.score); };
    draw(); w7Loop(box, dt => { if (!started) return; let n = Math.round(dt * 120); while (n-- > 0) Play.roofStep(G, 1 / 120); draw();
      if (G.over && !done){ done = true; Sound.play('soft'); this.w7End('roof', G.score, sh, () => this.playRoof()); return false; } });
    box.style.height = H + 'px';
    sh = this.w7Sheet('roof', [this.w7Head('roof', sc), box, el('div', { class: 'muted', style: 'text-align:center', text: Tr('Нажми на поле, чтобы начать и прыгать.') })],
      [el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Заново'), onclick: () => { done = true; sh.close(); this.playRoof(); } }))]); },

  /* ---------- Мурлыкающий оркестр ---------- */
  playRhythm(){ let sh, G = Play.rhyNew((Math.random() * 1e6) | 0), done = false, t0 = 0; const box = el('div', { class: 'rhybox' }), sc = el('b', { text: '0' }), fb = el('div', { class: 'rhyfb' }), pool = [];
    const lanes = [[Tr('мурр'), '#C9B8F0'], [Tr('мяу'), '#F5C04A'], [Tr('МЯУ!'), '#E86A86']]; const SPAN = 2; // нота видна 2 с до черты
    box.append(el('div', { class: 'rhyline' }), fb); for (let i = 0; i < 14; i++){ const n = el('div', { class: 'rhynote' }); n.innerHTML = PlayArt.kitty('#F5D7A8'); box.append(n); pool.push(n); }
    const now = () => (performance.now() - t0) / 1000;
    const hit = lane => { if (done) return; if (!t0){ t0 = performance.now(); return; } Sound.unlock && Sound.unlock();
      if (lane === 0) Sound.purr(.6, .8); else Sound.meow({ pitch: lane === 1 ? .95 : 1.3, vol: .8 });
      const r = Play.rhyHit(G, lane, now()); fb.textContent = r ? (r.judge === 'perfect' ? Tr('Отлично!') : Tr('Хорошо')) : Tr('Мимо'); fb.className = 'rhyfb on ' + (r ? r.judge : 'miss'); setTimeout(() => fb.classList.remove('on'), 250); sc.textContent = String(G.score); };
    const pads = el('div', { class: 'rhypads' }, ...lanes.map(([t, c], i) => el('button', { class: 'rhypad', style: `background:${c}`, text: t, onpointerdown: e => { e.preventDefault(); hit(i); } })));
    const key = e => { if (!document.body.contains(box)) return removeEventListener('keydown', key); const i = { ArrowLeft: 0, ArrowDown: 1, ArrowRight: 2, a: 0, s: 1, d: 2 }[e.key]; if (i != null){ e.preventDefault(); hit(i); } }; addEventListener('keydown', key, { signal: this.winSignal() });
    w7Loop(box, () => { if (!t0) return; const t = now(), h = box.clientHeight, w = box.clientWidth; Play.rhyTick(G, t); let j = 0;
      for (const n of G.notes){ if (n.hit || n.t < t - .2 || n.t > t + SPAN) continue; const d = pool[j++]; if (!d) break; const y = (1 - (n.t - t) / SPAN) * (h - 60);
        d.style.transform = `translate(${(w / 6 * (1 + n.lane * 2) - 20).toFixed(0)}px, ${y.toFixed(0)}px)`; d.style.opacity = '1'; }
      for (; j < pool.length; j++) pool[j].style.opacity = '0';
      if (G.over && !done){ done = true; this.w7End('rhythm', G.score, sh, () => this.playRhythm()); return false; } });
    sh = this.w7Sheet('rhythm', [this.w7Head('rhythm', sc), box, pads, el('div', { class: 'muted', style: 'text-align:center', text: Tr('Нажми любую дорожку, чтобы начать. На компьютере: ← ↓ →.') })],
      [el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Закончить'), onclick: () => { if (done) return; done = true; this.w7End('rhythm', G.score, sh, () => this.playRhythm()); } }), el('button', { class: 'btn alt', text: Tr('Заново'), onclick: () => { done = true; sh.close(); this.playRhythm(); } }))]); },

  /* ---------- Кошачьи бега ---------- */
  playRace(){ const pool = Cats.list().filter(c => Cats.isGrown(c) && !c.myth && !Cats.busy(c));
    if (!pool.length) return this.raceRun(null); this.pickCat(Tr('Кто побежит?'), pool, id => this.raceRun(Cats.get(id) || null)); }, // правки 1.2: pickCat отдаёт id кота
  raceRun(cat){ let sh, G = Play.raceNew((Math.random() * 1e6) | 0), done = false, go = false; const track = el('div', { class: 'racebox' }), sc = el('b', { text: '0' }), bar = el('i'), stam = el('div', { class: 'racest' }, bar);
    const COLS = ['#9C8A6E', '#3A3048', '#E6E0EC', '#8C8496']; const mk = (art, name, me) => { const r = el('div', { class: 'racer' + (me ? ' me' : '') }); r.append(art, el('span', { text: name })); const lane = el('div', { class: 'racelane' }, r); track.append(lane); return r; };
    const myArt = cat ? this.catArt(cat, 'raceart') : svgBox('raceart', PlayArt.kitty('#F08A4B')), me = mk(myArt, cat ? cat.name : Tr('Твой кот'), true), rs = G.riv.map((r, i) => mk(svgBox('raceart', PlayArt.kitty(COLS[i])), r.name.split(' ')[0], false));
    track.append(el('div', { class: 'racefin' }));
    const draw = () => { const w = track.clientWidth - 64, f = d => Math.min(1, d / G.len) * w; me.style.transform = `translateX(${f(G.me.d).toFixed(1)}px)`; G.riv.forEach((r, i) => rs[i].style.transform = `translateX(${f(r.d).toFixed(1)}px)`);
      bar.style.transform = `scaleX(${G.me.st.toFixed(3)})`; stam.className = 'racest' + (G.me.st > .35 ? ' ok' : ''); sc.textContent = go ? Tr(`{a} м`, { a: Math.round(G.me.d) }) : '—'; };
    const boost = el('button', { class: 'btn', text: Tr('📣 Давай, давай!'), onpointerdown: e => { e.preventDefault(); if (done) return; if (!go){ go = true; Sound.play('whoosh'); return; } const r = Play.raceTap(G); Sound.play(r === 'good' ? 'blip' : 'soft'); } });
    draw(); w7Loop(track, dt => { if (!go) return; Play.raceStep(G, dt); draw(); if (G.over && !done){ done = true; Sound.play(G.place === 1 ? 'fanfare' : 'chime'); this.toast(Tr(`Место: {place}!`, { place: G.place })); this.w7End('race', G.score, sh, () => this.playRace()); return false; } });
    sh = this.w7Sheet('race', [this.w7Head('race', sc), track, stam, el('div', { class: 'row' }, boost), el('div', { class: 'muted', style: 'text-align:center', text: Tr('Первое нажатие — старт. Подбадривай, когда полоска зелёная. Коты не устают по-настоящему: это игра.') })],
      [el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Заново'), onclick: () => { done = true; sh.close(); this.playRace(); } }))]); },

  /* ---------- Лазерная указка ---------- */
  playLaser(){ let sh, G = Play.laserNew((Math.random() * 1e6) | 0), done = false, go = false, dot = { x: 150, y: 330 }; const box = el('div', { class: 'laserbox' }), sc = el('b', { text: '0' }), tm = el('span', { class: 'muted', text: Tr('40 с') });
    const cat = el('div', { class: 'lcat' }), star = el('div', { class: 'lstar' }), red = el('div', { class: 'ldot' }); cat.innerHTML = PlayArt.kitty('#F2EEE6'); star.innerHTML = W7Art.star();
    const vs = G.vases.map(v => { const d = el('div', { class: 'lvase' }); d.innerHTML = W7Art.vase(false); d.style.transform = `translate(${v.x - 16}px, ${v.y - 34}px)`; box.append(d); return d; }); box.append(star, cat, red);
    const k = () => box.clientWidth / G.W || 1; const toW = e => { const r = box.getBoundingClientRect(); return { x: (e.clientX - r.left) / k(), y: (e.clientY - r.top) / k() }; };
    box.addEventListener('pointerdown', e => { e.preventDefault(); go = true; dot = toW(e); try { box.setPointerCapture(e.pointerId); } catch (er) {} });
    box.addEventListener('pointermove', e => { if (go) dot = toW(e); });
    const vaseState = G.vases.map(() => 0); const pos = (n, x, y, s = 1) => n.style.transform = `translate(${(x * k()).toFixed(1)}px, ${(y * k()).toFixed(1)}px) scale(${s})`;
    const draw = () => { pos(cat, G.cat.x - 18, G.cat.y - 18); pos(red, dot.x - 5, dot.y - 5); if (G.star) pos(star, G.star.x - 13, G.star.y - 13);
      G.vases.forEach((v, i) => { const d = v.down ? 1 : 0; if (d !== vaseState[i]){ vaseState[i] = d; vs[i].innerHTML = W7Art.vase(!!d); } vs[i].style.transform = `translate(${((v.x - 16) * k()).toFixed(1)}px, ${((v.y - 34) * k()).toFixed(1)}px)`; });
      sc.textContent = String(G.score); tm.textContent = Tr(`{a} с`, { a: Math.max(0, Math.ceil(G.secs - G.t)) }); };
    draw(); w7Loop(box, dt => { if (!go) return; const ev = Play.laserStep(G, dt, dot.x, dot.y); if (ev === 'star') Sound.play('coin'); if (ev === 'vase') Sound.play('soft'); draw();
      if (G.over && !done){ done = true; this.w7End('laser', G.score, sh, () => this.playLaser()); return false; } });
    sh = this.w7Sheet('laser', [el('div', { class: 'prow' }, el('span', {}, Tr('Очки: '), sc), tm, el('span', { class: 'muted', text: Tr(`Рекорд: {a}`, { a: Play.st().best.laser || 0 }) })), box,
      el('div', { class: 'muted', style: 'text-align:center', text: Tr('Коснись поля и веди точку. Упавшую вазу через пару секунд ставят обратно — никто не пострадал.') })],
      [el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Заново'), onclick: () => { done = true; sh.close(); this.playLaser(); } }))]); },

  /* ---------- Где кот? ---------- */
  playHide(){ let sh, G = Play.hideNew((Math.random() * 1e6) | 0), done = false, timer = 0; const grid = el('div', { class: 'hidegrid' }), sc = el('b', { text: '0' }), lives = el('span', { class: 'muted' });
    const draw = () => { grid.replaceChildren(...Array.from({ length: G.spots }, (_, i) => { const b = el('button', { class: 'hspot' + (G.opened.includes(i) ? ' empty' : ''), 'aria-label': Tr('укрытие ') + (i + 1), onclick: () => tap(i) });
        b.innerHTML = `<svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">${Art.contact(30, 55, 22, 4, .5)}${W7Art.spot(i * 7 + G.lv)}${i === G.at ? `<path class="htail" d="M48 50 q10 -6 6 -18 q-2 -6 2 -8" fill="none" stroke="${THEME.outline}" stroke-width="6" stroke-linecap="round"/><path class="htail" d="M48 50 q10 -6 6 -18 q-2 -6 2 -8" fill="none" stroke="#F08A4B" stroke-width="3" stroke-linecap="round"/>` : ''}</svg>`; return b; }));
      sc.textContent = String(G.score); lives.textContent = Tr(`Промахи: {miss} из 3`, { miss: G.miss }); };
    const tap = i => { if (done) return; const r = Play.hideTap(G, i); if (!r) return; if (r === 'found'){ Sound.meow({ pitch: 1.2, vol: .7 }); FX.burst(innerWidth / 2, innerHeight / 2, 8); } else Sound.play('soft'); draw();
      if (G.over){ done = true; clearInterval(timer); this.w7End('hide', G.score, sh, () => this.playHide()); } };
    draw(); timer = setInterval(() => { if (!document.body.contains(grid)) return clearInterval(timer); if (document.hidden) return; grid.classList.add('flick'); setTimeout(() => grid.classList.remove('flick'), 600); }, Math.max(1400, 2600 - G.lv * 60));
    sh = this.w7Sheet('hide', [el('div', { class: 'prow' }, el('span', {}, Tr('Очки: '), sc), lives, el('span', { class: 'muted', text: Tr(`Рекорд: {a}`, { a: Play.st().best.hide || 0 }) })), grid,
      el('div', { class: 'muted', style: 'text-align:center', text: Tr('Смотри внимательно: иногда мелькает рыжий кончик хвоста.') })],
      [el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Заново'), onclick: () => { done = true; clearInterval(timer); sh.close(); this.playHide(); } }))]); },

  /* ---------- Пары ---------- */
  playMem(level = 0){ let sh, G = Play.memNew(level, (Math.random() * 1e6) | 0), lock = false, done = false; const grid = el('div', { class: 'memgrid', style: `grid-template-columns:repeat(${G.w},minmax(0,1fr))` }), sc = el('span', { class: 'muted' });
    const COL = ['#F08A4B', '#3A3048', '#F2EEE6', '#9C8A6E', '#8FC9E8', '#E86A86', '#5BB8B0', '#F5C04A', '#C9B8F0', '#8C8496'];
    const cells = G.cards.map((v, i) => { const b = el('button', { class: 'mcard', 'aria-label': Tr('карточка'), onclick: () => flip(i) }); const front = el('div', { class: 'mf' }), back = el('div', { class: 'mb' }); front.innerHTML = PlayArt.kitty(COL[v], v % 3 === 2 ? 1 : 0); b.append(back, front); grid.append(b); return b; });
    const draw = () => { cells.forEach((b, i) => b.classList.toggle('up', G.done[i] || G.open.includes(i))); cells.forEach((b, i) => b.classList.toggle('done', G.done[i])); sc.textContent = Tr(`Ходов: {moves} · пар: {pairs} из {n}`, { moves: G.moves, pairs: G.pairs, n: G.n }); };
    const flip = i => { if (lock || done) return; const r = Play.memFlip(G, i); if (!r) return; Sound.play('tap'); draw();
      if (r === 'pair'){ Sound.play('chime'); if (G.over){ done = true; const res = Play.finish('mem', G.score); setTimeout(() => { sh.close(); /* полировка G: общий экран итогов */ this.resultSheet({ icon: res.rec ? '🏆' : '🃏', title: res.rec ? Tr('Новый рекорд! 🏆') : Tr('Все пары найдены!'), main: Tr(`Очки: {score} (ходов: {moves}).`, { score: G.score, moves: G.moves }),
          gains: [res.coins ? `+${nw(res.coins, 'монета', 'монеты', 'монет')}` : '', res.task ? Tr('Задание дня выполнено!') : ''], notes: [res.coins || res.task ? '' : Tr('Было весело!')], cap: DayCap.text('mem') + Tr(' (эта игра)'),
          buttons: [level < MEM_SIZES.length - 1 ? [Tr('Побольше поле'), () => this.playMem(level + 1)] : null, [Tr('Ещё раз'), () => this.playMem(level), true], [Tr('Во дворик'), () => this.openPlayground(), true]] }); }, 700); } }
      if (r === 'miss'){ lock = true; setTimeout(() => { Play.memHide(G); lock = false; draw(); }, 750); } };
    draw(); sh = this.w7Sheet('mem', [el('div', { class: 'prow' }, sc, el('span', { class: 'muted', text: Tr(`Рекорд: {a}`, { a: Play.st().best.mem || 0 }) })), grid],
      [el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Заново'), onclick: () => { done = true; sh.close(); this.playMem(level); } }), el('button', { class: 'btn alt', text: Tr('Во дворик'), onclick: () => { done = true; sh.close(); this.openPlayground(); } }))]); },
});
