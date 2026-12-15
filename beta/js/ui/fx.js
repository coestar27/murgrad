const Ease = {
  outBack: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  outCubic: t => 1 - Math.pow(1 - t, 3),
  inOut: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  outElastic: t => t <= 0 || t >= 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * 2.0944) + 1,
  linear: t => t,
  /** Затухающая «пружинка» вокруг нуля: 0 → ±1 → 0. Для сжатия/растяжения. */
  jelly: t => Math.exp(-5 * t) * Math.sin(t * 17),
};
const Anim = {
  items: [], tasks: new Set(),
  /** Подключить «жизнь в покое» к блоку с котом (svgBox делает это сам). */
  register(box){
    const g = box.querySelector('.breath'); if (!g) return;
    const now = performance.now();
    this.items.push({ box, g, b: box.querySelector('.blink'), tail: box.querySelector('.tail'), ear: box.querySelector('.ear-r'),
      ph: Math.random() * 6.28, nextBlink: now + 1000 + Math.random() * 4000, blinkEnd: 0,
      nextEar: now + 2000 + Math.random() * 6000, earT: -1, vis: true, visAt: 0 });
  },
  add(fn){ this.tasks.add(fn); },
  tick(t){
    this.items = this.items.filter(it => it.box.isConnected);
    for (const it of this.items){
      if (t > it.visAt){ it.vis = it.box.getClientRects().length > 0; it.visAt = t + 500; } // скрытые экраны не анимируем
      if (!it.vis) continue;
      const s = 1 + 0.02 * Math.sin(t / 700 + it.ph);
      it.g.setAttribute('transform', `translate(100 190) scale(${(2 - s).toFixed(4)} ${s.toFixed(4)}) translate(-100 -190)`);
      if (it.tail){ const a = 4 * Math.sin(t / 900 + it.ph) + 1.5 * Math.sin(t / 340 + it.ph * 2);
        it.tail.setAttribute('transform', `rotate(${a.toFixed(2)} 132 178)`); }
      if (it.ear){
        if (t > it.nextEar){ it.earT = t; it.nextEar = t + 3000 + Math.random() * 7000; }
        if (it.earT >= 0){ const k = (t - it.earT) / 280;
          if (k >= 1){ it.ear.removeAttribute('transform'); it.earT = -1; }
          else it.ear.setAttribute('transform', `rotate(${(-13 * Math.sin(Math.PI * k)).toFixed(2)} 80 62)`); }
      }
      if (it.b){ if (t > it.nextBlink){ it.b.style.display = ''; it.blinkEnd = t + 130; it.nextBlink = t + 2500 + Math.random() * 5000; }
        else if (it.blinkEnd && t > it.blinkEnd){ it.b.style.display = 'none'; it.blinkEnd = 0; } }
    }
    for (const f of this.tasks){ let r; try { r = f(t); } catch (e) { console.error(e); r = false; } if (r === false) this.tasks.delete(f); }
    requestAnimationFrame(tt => this.tick(tt));
  },
};

const Juice = {
  /** Твин: fn(e, k) каждый кадр, e — после кривой, k — линейное время 0…1. Возвращает промис. */
  tween(ms, fn, ease = Ease.outCubic, delay = 0){
    return new Promise(res => { let st = null;
      Anim.add(t => { if (st == null) st = t + delay; if (t < st) return;
        const k = Math.min(1, (t - st) / ms); fn(ease(k), k); if (k >= 1){ res(); return false; } }); });
  },
  /** Сжатие-растяжение «желе» от нижнего края (тап по коту, приземление). */
  squash(node, power = .18, ms = 600){
    if (!node) return Promise.resolve(); node.style.transformOrigin = '50% 100%';
    return this.tween(ms, (j) => { const v = power * j; node.style.transform = `scale(${(1 + v).toFixed(3)},${(1 - v).toFixed(3)})`; }, Ease.jelly)
      .then(() => { node.style.transform = ''; });
  },
  /** Прыжок: присел → вытянулся в полёте → сплющился при приземлении. */
  hop(node, h = 26, ms = 560){
    if (!node) return Promise.resolve(); node.style.transformOrigin = '50% 100%';
    return this.tween(ms, (_, k) => {
      let y = 0, sx = 1;
      if (k < .18) sx = 1 + .14 * Math.sin(Math.PI * k / .18);
      else if (k < .82){ const q = (k - .18) / .64; y = -h * Math.sin(Math.PI * q); sx = 1 - .1 * Math.cos(Math.PI * q); }
      else sx = 1 + .16 * Math.sin(Math.PI * (k - .82) / .18);
      node.style.transform = `translateY(${y.toFixed(1)}px) scale(${sx.toFixed(3)},${(2 - sx).toFixed(3)})`;
    }, Ease.linear).then(() => { node.style.transform = ''; });
  },
  /** Появление с упругим «чпок» и растяжением (котята, праздничные окна). */
  appear(node, delay = 0, ms = 700){
    if (!node) return Promise.resolve(); node.style.transformOrigin = '50% 100%'; node.style.transform = 'scale(0)';
    return this.tween(ms, (_, k) => { const s = Ease.outBack(Math.min(1, k * 1.5)), j = .2 * Ease.jelly(k);
      node.style.transform = `scale(${(s * (1 - j)).toFixed(3)},${(s * (1 + j)).toFixed(3)})`; }, Ease.linear, delay)
      .then(() => { node.style.transform = ''; });
  },
  /** Бегущий счётчик чисел с тихим «тиком». */
  count(node, from, to, ms = 700){
    let last = from, tk = 0;
    return this.tween(ms, (e, k) => { const v = Math.round(from + (to - from) * e);
      if (v !== last){ last = v; node.textContent = String(v); if (to > from && k * ms - tk > 70){ tk = k * ms; Sound.play('tick'); } } })
      .then(() => { node.textContent = String(to); });
  },
  /** Центр элемента в координатах окна. */
  center(node){ const r = node.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; },
};

/* Частицы: пул переиспользуемых DOM-элементов, один общий шаг в цикле Anim.
   Виды: heart, spark (розовый и жёлтый), dust (пыль), coin, num (всплывающее число). */
const FX = {
  pool: [], live: [], running: false,
  SVG: {
    heart: c => `<svg width="18" height="18" viewBox="0 0 20 20"><path d="M10 17 C3 12 2 7 5 5 C7 4 9 5 10 7 C11 5 13 4 15 5 C18 7 17 12 10 17Z" fill="${c}" stroke="#2B1F35" stroke-width="1.5"/></svg>`,
    spark: c => `<svg width="14" height="14" viewBox="0 0 20 20"><path d="M10 1 Q10 10 19 10 Q10 10 10 19 Q10 10 1 10 Q10 10 10 1Z" fill="${c}" stroke="#2B1F35" stroke-width="1.2"/></svg>`,
    dust: () => `<svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="#DCD3EC" stroke="#8C82A3" stroke-width="1.5"/></svg>`,
    coin: () => `<svg width="18" height="18" viewBox="0 0 22 22"><circle cx="11" cy="11" r="8.5" fill="#F5C04A" stroke="#2B1F35" stroke-width="3"/></svg>`,
  },
  COLORS: ['#E86A86', '#F5C04A'],
  layer(){ let l = $('#fx'); if (!l){ l = el('div', { id: 'fx' }); document.body.append(l); } return l; },
  /** Одна частица. o: vx, vy (пикс/кадр), g — гравитация, life — мс, size — масштаб, color, text, spin. */
  spawn(kind, x, y, o = {}){
    if (this.live.length >= Gfx.maxParticles()) return; // бюджет: не больше 40 частиц (в экономном режиме — 16)
    const p = this.pool.pop() || el('div');
    if (kind === 'num'){ p.className = 'pt num'; p.textContent = o.text; p.style.color = o.color || 'var(--ink)'; }
    else { p.className = 'pt'; p.innerHTML = this.SVG[kind](o.color || this.COLORS[0]); p.style.color = ''; }
    p.style.opacity = '0'; this.layer().append(p);
    const now = performance.now();
    this.live.push({ p, x, y, vx: o.vx || 0, vy: o.vy || 0, g: o.g == null ? .18 : o.g, drag: o.drag || .98, life: o.life || 1100,
      t0: now + (o.delay || 0), last: now + (o.delay || 0), size: o.size || 1, spin: o.spin || 0, rot: 0, grow: !!o.grow });
    if (!this.running){ this.running = true; Anim.add(t => this.step(t)); }
  },
  step(t){
    for (let i = this.live.length - 1; i >= 0; i--){
      const q = this.live[i]; if (t < q.t0) continue;
      const k = (t - q.t0) / q.life, dt = Math.min(3, (t - q.last) / 16.7); q.last = t;
      if (k >= 1){ q.p.remove(); this.live.splice(i, 1); if (this.pool.length < 80) this.pool.push(q.p); continue; }
      q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; const d = Math.pow(q.drag, dt); q.vx *= d; q.vy *= d; q.rot += q.spin * dt;
      const sc = q.size * (q.grow ? .6 + .6 * k : 1 - k * .4);
      q.p.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) translate(-50%,-50%) rotate(${q.rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
      q.p.style.opacity = String(Math.min(1, k * 8, (1 - k) * 2.5).toFixed(3));
    }
    if (!this.live.length){ this.running = false; return false; }
  },
  /** Взрыв сердечек и искр (праздники). */
  burst(x, y, n = 18){
    for (let i = 0; i < n; i++){ const a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 5;
      this.spawn(i % 2 ? 'spark' : 'heart', x, y, { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 3, color: this.COLORS[i % 2], spin: (Math.random() - .5) * 8 }); }
  },
  /** Сердечки, плавно всплывающие вверх (погладили кота). */
  hearts(x, y, n = 5){
    for (let i = 0; i < n; i++) this.spawn('heart', x + (Math.random() - .5) * 40, y, { vx: (Math.random() - .5) * 1.2, vy: -1.6 - Math.random(), g: -.01, drag: .99, life: 1300, delay: i * 90, color: this.COLORS[0] });
  },
  /** Искорки вокруг точки (небольшие события, редкие котята). */
  sparkle(x, y, n = 8, r = 40){
    for (let i = 0; i < n; i++){ const a = i / n * Math.PI * 2;
      this.spawn('spark', x + Math.cos(a) * r * .4, y + Math.sin(a) * r * .4, { vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 2.2, g: 0, drag: .93, life: 800, color: this.COLORS[i % 2], spin: 6, size: 1.1 }); }
  },
  /** Облачко пыли (приземление, прыжок кота). */
  dust(x, y, n = 6){
    for (let i = 0; i < n; i++){ const s = i % 2 ? 1 : -1;
      this.spawn('dust', x, y, { vx: s * (1 + Math.random() * 1.8), vy: -.6 - Math.random() * .8, g: .02, drag: .94, life: 600, size: .7 + Math.random() * .5, grow: true }); }
  },
  /** Всплывающее число («+15», «−10»). */
  floatText(x, y, text, color){ this.spawn('num', x, y, { text, color, vy: -1.3, g: .012, drag: 1, life: 1200 }); },
  /** Монетки, летящие из точки к счётчику монет. */
  coinsTo(x, y, n = 6){
    const tgt = $('.coins'); if (!tgt) return; const [tx, ty] = Juice.center(tgt);
    for (let i = 0; i < n; i++){ const life = 650 + i * 60, dx = tx - x, dy = ty - y, fr = life / 16.7;
      this.spawn('coin', x + (Math.random() - .5) * 30, y, { vx: dx / fr, vy: dy / fr - 4, g: 8 / fr, drag: 1, life, delay: i * 50, size: .9 }); }
  },
  /** Праздничное окно. level: false/'small' — тихо; true/'big' — фанфары (рецессив, мутация); 'rare'/'legendary' — редкий котёнок (лучи, свой звук).
      art — необязательный блок с котом. Закрывается касанием (не раньше чем через 0,4 с, чтобы не пролистнуть случайно). */
  /** Праздничные окна идут строго по одному: следующее ждёт, пока закроют предыдущее. */
  celebrate(...a){ this._celN = (this._celN || 0) + 1; const p = (this._celQ || Promise.resolve()).then(() => this._celebrate(...a)).finally(() => { this._celN--; }); this._celQ = p.catch(() => {}); return p; },
  _celebrate(title, text, level, art, why){
    const special = level === 'rare' || level === 'legendary', big = level === true || level === 'big' || special;
    return new Promise(res => {
      const box = el('div', { class: 'c' }, special ? el('div', { class: 'rays' }) : null, el('div', { class: 't', text: title }), art || null, el('p', { text }),
        why ? el('div', { class: 'why', text: why }) : null, el('div', { class: 'muted', text: 'нажми, чтобы продолжить' }));
      const ov = el('div', { class: 'celebrate' + (special ? ' ' + level : '') }, box), t0 = performance.now();
      ov.addEventListener('click', () => { if (performance.now() - t0 < 400) return; ov.remove(); res(); });
      document.body.append(ov);
      Sound.play(special ? level : big ? 'reveal' : 'chime');
      if (special) for (let i = 0; i < (level === 'legendary' ? 4 : 2); i++) setTimeout(() => { if (ov.isConnected) this.sparkle(innerWidth * (.2 + Math.random() * .6), innerHeight * (.2 + Math.random() * .4), 8, 50); }, 900 + i * 700);
      if (art) Juice.appear(art.firstElementChild || art, 180);
      const cx = innerWidth / 2, cy = innerHeight / 2 - 60;
      this.burst(cx, cy, big ? 30 : 16); setTimeout(() => this.burst(cx, cy, 16), 350);
      if (big) setTimeout(() => { this.sparkle(cx - 110, cy - 90, 6); this.sparkle(cx + 110, cy - 70, 6); }, 600);
    });
  },
};

/* =====================================================================
   12. ЗВУКОВАЯ СИСТЕМА
   ZzFX — именованные звуки (мягкие синус/треугольник, сдвиг высоты ±10%); голоса котов — настоящие записи из папки sounds/;
   тихая пентатоническая петля; эмбиент (дождь — для погоды этапа 6).
   Шины: звуки и музыка с отдельной громкостью → общий выключатель. Звук включается после первого касания.
   ===================================================================== */
