/* «Новые игры»: экран «Котолёта». Canvas 2D: котёнок, препятствия и фон один раз рисуются из SVG в картинки за экраном (по фазе суток и размеру),
   дальше в кадре — только drawImage. Цикл кадров работает, пока игра открыта; пауза — кнопкой и при скрытой вкладке.
   Все обработчики снимаются при выходе (AbortController). Звуки — только по действию игрока (касание, проём, рыбка, «Ой!»). */
const FlyArt = {
  _c: {},
  SKY: { morning:['#FFD9B8', '#FFF1DA'], day:['#9ED8F5', '#E2F4FF'], sunset:['#F08A4B', '#F5C04A'], night:['#2B2350', '#4B3F7A'] },
  /** Тон фазы (как у города), запечённый в картинку: m — доля (котёнку — полегче). */
  tint(w, h, phase, m = 1){ const P = Art.PHASE[phase] || Art.PHASE.day; return P.tintO ? `<rect width="${w}" height="${h}" fill="${P.tint}" opacity="${(P.tintO * m).toFixed(2)}"/>` : ''; },
  svg(w, h, body){ return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`; },
  kittyIn(x, y, s, mood){ return PlayArt.kitty('#F08A4B', mood).replace('<svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">', `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 60 60">`); },
  sky(p){ const [a, b] = this.SKY[p] || this.SKY.day, night = p === 'night', R = mulberry32(5); let x = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>` +
      `<radialGradient id="s"><stop offset="0" stop-color="${night ? '#E6EEFF' : '#FFF6D6'}" stop-opacity=".9"/><stop offset="1" stop-color="${night ? '#B9CCFF' : '#FFE08A'}" stop-opacity="0"/></radialGradient></defs><rect width="360" height="300" fill="url(#g)"/>` +
      `<circle cx="292" cy="62" r="54" fill="url(#s)"/>`;
    if (night){ x += `<circle cx="292" cy="62" r="17" fill="#F2EEE6" stroke="${THEME.outline}" stroke-width="2"/><circle cx="300" cy="56" r="14" fill="${a}"/>`;
      for (let i = 0; i < 26; i++) x += `<circle cx="${(R() * 360).toFixed(0)}" cy="${(R() * 170).toFixed(0)}" r="${(.8 + R() * 1.3).toFixed(1)}" fill="#FFFFFF" opacity="${(.4 + R() * .5).toFixed(2)}"/>`; }
    else x += `<circle cx="292" cy="62" r="18" fill="${p === 'sunset' ? '#FFB36B' : '#FFE08A'}" stroke="${THEME.outline}" stroke-width="2"/>`;
    const cl = p === 'sunset' ? '#FFD8C2' : night ? '#6B5F9A' : '#FFFFFF';
    for (const [cx, cy, s] of [[60, 70, 1], [190, 46, .8], [250, 120, .7], [110, 150, .6]]) x += `<path d="M${cx - 30 * s} ${cy} q0 -14 ${16 * s} -14 q6 -12 ${22 * s} -6 q14 -4 ${18 * s} 10 q10 2 ${4 * s} 10 h${-60 * s}z" fill="${cl}" opacity="${night ? .45 : .85}"/>`;
    return this.svg(360, 300, x); },
  /** Дальние дома (силуэты) и ближние крыши — полосы 720 ед., которые повторяются по кругу (параллакс). */
  town(p, near){ const R = mulberry32(near ? 23 : 11), O = THEME.outline, night = p === 'night', lit = night || p === 'sunset';
    const far = { morning:'#EBCDBD', day:'#BFD5EA', sunset:'#E3A07E', night:'#3A3466' }[p] || '#BFD5EA', roofs = ['#E2453C', '#5B4BC4', '#3FA885', '#F08A4B', '#8FC9E8', '#E86A86'];
    let x = 0, s = ''; while (x < 720){ let w = near ? 54 + R() * 40 : 40 + R() * 44; if (720 - x - w < 40) w = 720 - x; const h = near ? 52 + R() * 34 : 70 + R() * 70, top = 300 - h, f = v => v.toFixed(1);
      if (near){ const c = roofs[(R() * roofs.length) | 0], wall = ['#F6E7D8', '#FFF1C9', '#E7DDF6', '#DDF3E8'][(R() * 4) | 0], rh = 18 + R() * 10;
        s += `<rect x="${f(x + 3)}" y="${f(top + rh)}" width="${f(w - 6)}" height="${f(h)}" fill="${wall}" stroke="${O}" stroke-width="2"/><rect x="${f(x + w - 12)}" y="${f(top + rh)}" width="9" height="${f(h)}" fill="#2B1F35" opacity=".1"/>` +
          `<path d="M${f(x - 2)} ${f(top + rh)} L${f(x + w / 2)} ${f(top)} L${f(x + w + 2)} ${f(top + rh)} Z" fill="${c}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${f(x + 6)} ${f(top + rh - 3)} L${f(x + w / 2)} ${f(top + 4)}" stroke="#FFFFFF" stroke-width="2" opacity=".35"/>`;
        for (let k = 0; k < 2; k++){ const wx = x + 10 + k * (w - 30), on = lit && R() < .7; s += `<rect x="${f(wx)}" y="${f(top + rh + 10)}" width="10" height="12" rx="2" fill="${on ? '#FAD27A' : '#8FC9E8'}" stroke="${O}" stroke-width="1.6"/>`; }
        if (R() < .5) s += `<rect x="${f(x + w * .7)}" y="${f(top + 2)}" width="8" height="14" fill="#B65A48" stroke="${O}" stroke-width="1.8"/>`; }
      else { s += R() < .5 ? `<path d="M${f(x)} 300 V${f(top + 14)} L${f(x + w / 2)} ${f(top)} L${f(x + w)} ${f(top + 14)} V300 Z" fill="${far}"/>` : `<rect x="${f(x)}" y="${f(top)}" width="${f(w)}" height="${f(h)}" fill="${far}"/>`;
        for (let k = 0; k < 4; k++){ const on = lit && R() < .5; if (on || (!night && R() < .5)) s += `<rect x="${f(x + 8 + (k % 2) * (w - 24))}" y="${f(top + 22 + (k >> 1) * 22)}" width="7" height="9" fill="${on ? '#FAD27A' : '#FFFFFF'}" opacity="${on ? .9 : .35}"/>`; } }
      x += w; }
    return this.svg(720, 300, s + this.tint(720, 300, p, near ? .8 : .5)); },
  ground(p){ const O = THEME.outline; let sc = ''; for (let x = -6; x < 372; x += 12) sc += `M${x} 16 q6 7 12 0 M${x + 6} 25 q6 7 12 0 `;
    return this.svg(360, 32, `<rect y="4" width="360" height="28" fill="#C9584A"/><path d="${sc}" fill="none" stroke="#8E3B30" stroke-width="1.6" opacity=".55"/><rect y="2" width="360" height="7" rx="3" fill="#E07462" stroke="${O}" stroke-width="2"/><path d="M0 4.5 H360" stroke="#FFFFFF" stroke-width="1.6" opacity=".4"/>` + this.tint(360, 32, p, .8)); },
  /** Котёнок в корзинке под шариком (56×76, «точка» котёнка — y 52). oops — шарик сдулся, глаза зажмурены. */
  kit(p, oops){ const O = THEME.outline, st = `stroke="${O}" stroke-width="2.4" stroke-linejoin="round"`;
    const ball = oops ? `<path d="M20 30 q-2 8 6 10 M36 30 q2 8 -6 10" stroke="${O}" stroke-width="1.4" fill="none"/><path d="M27 31 q-8 -2 -6 -10 q2 -7 8 -4 q7 -4 8 3 q1 7 -6 9 l1 4 h-6z" fill="#E2453C" ${st}/><path d="M24 22 q2 -3 5 -2" stroke="#FFFFFF" stroke-width="2" fill="none" opacity=".6"/>`
      : `<path d="M20 34 L18 56 M36 34 L38 56" stroke="${O}" stroke-width="1.4"/><path d="M28 4 C40 4 46 13 46 22 C46 32 37 38 30 40 L32 43 H24 L26 40 C19 38 10 32 10 22 C10 13 16 4 28 4 Z" fill="url(#b)" ${st}/>` +
        `<path d="M17 17 q4 -8 12 -9" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/><circle cx="16" cy="25" r="2" fill="#FFFFFF" opacity=".6"/>`;
    return this.svg(56, 76, `<defs><radialGradient id="b" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FF9AA8"/><stop offset="1" stop-color="#E2453C"/></radialGradient></defs>${ball}` +
      this.kittyIn(12, 28, 32, oops ? 1 : 0) + (oops ? `<path d="M44 34 q-3 5 0 7 q3 -2 0 -7z" fill="#8FC9E8" stroke="${O}" stroke-width="1.2"/>` : '') +
      `<path d="M14 57 h28 l-3 13 q-11 4 -22 0 z" fill="#C98A4B" ${st}/><path d="M16 62 h24 M17 67 h22" stroke="#8A5A2E" stroke-width="1.4"/><rect x="12" y="54" width="32" height="5" rx="2.5" fill="#E0A868" stroke="${O}" stroke-width="2"/>` +
      `<ellipse cx="21" cy="54.5" rx="3.6" ry="2.6" fill="#F08A4B" stroke="${O}" stroke-width="1.6"/><ellipse cx="35" cy="54.5" rx="3.6" ry="2.6" fill="#F08A4B" stroke="${O}" stroke-width="1.6"/>` + this.tint(56, 76, p, .4)); },
  /** Снизу (верх картинки — край проёма): 0 печная труба, 1 башенка с зубцами, 2 стопка коробок. */
  bottom(k, p){ const O = THEME.outline, st = `stroke="${O}" stroke-width="2.4" stroke-linejoin="round"`, night = p === 'night'; let s = '';
    if (k === 0){ let br = ''; for (let y = 22; y < 300; y += 10) br += `M8 ${y} H48 ` + (y % 20 ? 'M18 ' + y + ' v10 M38 ' + y + ' v10 ' : 'M28 ' + y + ' v10 ');
      s = `<rect x="8" y="12" width="40" height="300" fill="#B65A48" ${st}/><path d="${br}" stroke="#7E3A2E" stroke-width="1.2" opacity=".5"/><rect x="38" y="12" width="10" height="300" fill="#2B1F35" opacity=".16"/><path d="M12 16 V300" stroke="#FFFFFF" stroke-width="2.4" opacity=".25"/>` +
        `<rect x="2" y="1" width="52" height="14" rx="3" fill="#8E4636" ${st}/><path d="M6 4 H50" stroke="#FFFFFF" stroke-width="2" opacity=".35"/><rect x="12" y="1" width="32" height="5" rx="2" fill="#3A3048" opacity=".55"/>`; }
    else if (k === 1){ let ln = ''; for (let y = 30; y < 300; y += 14) ln += `M10 ${y} H46 `;
      s = `<rect x="9" y="12" width="38" height="300" fill="#F2E3C8" ${st}/><path d="${ln}" stroke="#2B1F35" stroke-width="1" opacity=".12"/><rect x="37" y="12" width="10" height="300" fill="#2B1F35" opacity=".12"/>` +
        `<path d="M4 2 h10 v6 h7 v-6 h14 v6 h7 v-6 h10 v14 h-48z" fill="#E8D2A6" ${st}/><path d="M22 52 v-14 q6 -10 12 0 v14z" fill="${night ? '#FAD27A' : '#8FC9E8'}" ${st}/><path d="M28 30 v22 M22 44 h12" stroke="${O}" stroke-width="1.4"/>` +
        `<path d="M22 100 v-12 q6 -8 12 0 v12z" fill="${night ? '#FAD27A' : '#8FC9E8'}" stroke="${O}" stroke-width="2"/>`; }
    else { const C = ['#E0A868', '#D29A5C', '#E8B87A']; let y = 4, i = 0; while (y < 300){ const h = 34 + (i % 2) * 6, off = i % 2 ? 3 : -3, w = i % 2 ? 44 : 48, x = 28 - w / 2 + off;
        s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${C[i % 3]}" ${st}/><rect x="${x + w / 2 - 5}" y="${y}" width="10" height="${h}" fill="#F2E3C8" opacity=".6"/><rect x="${x + w - 8}" y="${y}" width="8" height="${h}" fill="#2B1F35" opacity=".12"/><path d="M${x + 4} ${y + h - 8} l4 -6 l4 6" fill="none" stroke="#8A5A2E" stroke-width="1.6"/>`;
        y += h; i++; }
      s = `<path d="M8 4 l-4 -4 h12z M48 4 l4 -4 h-12z" fill="#D29A5C" stroke="${O}" stroke-width="1.8"/>` + s; }
    return this.svg(56, 300, s + this.tint(56, 300, p, .8)); },
  /** Сверху (низ картинки — край проёма): 0 гирлянды с флажками, 1 бельевая верёвка, 2 ветка. */
  top(k, p){ const O = THEME.outline, st = `stroke="${O}" stroke-width="2" stroke-linejoin="round"`, F = ['#E2453C', '#F5C04A', '#3FA885', '#5B4BC4', '#E86A86', '#8FC9E8']; let s = '';
    if (k === 0){ s = `<path d="M7 0 V300 M49 0 V300" stroke="#8A5A2E" stroke-width="3"/>`; let i = 0;
      for (let y = 292; y > -10; y -= 24){ s += `<path d="M7 ${y - 10} q21 12 42 0" fill="none" stroke="${O}" stroke-width="1.6"/>`; for (let j = 0; j < 4; j++){ const x = 11 + j * 9.5, yy = y - 10 + 6 * Math.sin((j + .5) / 4 * Math.PI);
          s += `<path d="M${x.toFixed(1)} ${yy.toFixed(1)} h8 l-4 9z" fill="${F[(i + j) % 6]}" ${st}/>`; } i++; }
      s += `<circle cx="28" cy="294" r="5" fill="#F5C04A" ${st}/>`; }
    else if (k === 1){ s = `<path d="M28 0 V300" stroke="#8A5A2E" stroke-width="2.4"/>`; const items = [
        y => `<path d="M14 ${y} h28 l4 8 l-6 2 v18 h-24 v-18 l-6 -2z" fill="#8FC9E8" ${st}/><path d="M22 ${y} q6 5 12 0" fill="none" stroke="${O}" stroke-width="1.6"/>`,
        y => `<path d="M22 ${y} h12 v16 q0 8 8 8 v8 h-12 q-8 0 -8 -10z" fill="#F2EEE6" ${st}/><path d="M22 ${y + 5} h12 M22 ${y + 10} h12" stroke="#E86A86" stroke-width="2.4"/>`,
        y => `<rect x="12" y="${y}" width="32" height="30" rx="2" fill="#F5C04A" ${st}/><path d="M12 ${y + 22} h32" stroke="#E2453C" stroke-width="3"/>`,
        y => `<path d="M16 ${y} h24 v10 l-3 20 h-7 l-2 -16 l-2 16 h-7 l-3 -20z" fill="#5B4BC4" ${st}/>`];
      let i = 0; for (let y = 262; y > -40; y -= 40){ s += items[i % 4](y) + `<rect x="25" y="${y - 3}" width="6" height="8" rx="1.5" fill="#C98A4B" stroke="${O}" stroke-width="1.4"/>`; i++; } }
    else { s = `<path d="M30 0 q-10 60 0 120 q10 60 -4 120 q-6 30 2 60" fill="none" stroke="#6B4A2E" stroke-width="9" stroke-linecap="round"/><path d="M30 0 q-10 60 0 120 q10 60 -4 120 q-6 30 2 60" fill="none" stroke="#8A5A2E" stroke-width="5" stroke-linecap="round"/>`;
      for (let y = 280; y > -20; y -= 26){ const L = (y / 26) % 2 ? -1 : 1; s += `<path d="M${28} ${y} q${L * 16} -14 ${L * 22} 2 q${-L * 10} 10 ${-L * 22} -2z" fill="${(y / 26) % 3 ? '#7FCB8F' : '#5FAE70'}" ${st}/>`; }
      s += `<circle cx="22" cy="292" r="6" fill="#E2453C" ${st}/><circle cx="33" cy="294" r="6" fill="#E2453C" ${st}/><path d="M22 286 q4 -8 6 -12 M33 288 q-2 -8 -4 -14" stroke="#3FA885" stroke-width="1.8" fill="none"/>`; }
    return this.svg(56, 300, s + this.tint(56, 300, p, .8)); },
  fish(p){ const O = THEME.outline; return this.svg(26, 16, `<path d="M3 8 q8 -8 16 0 q-8 8 -16 0z M19 8 l6 -5 v10z" fill="#E8B05A" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="8" cy="7" r="1.2" fill="${O}"/><circle cx="12" cy="9" r=".9" fill="#B9772E"/><circle cx="15" cy="6.5" r=".9" fill="#B9772E"/><path d="M6 5 q3 -2 6 -2" stroke="#FFFFFF" stroke-width="1.2" fill="none" opacity=".6"/>` + this.tint(26, 16, p, .4)); },
  pillow(p){ const O = THEME.outline; return this.svg(60, 22, `<path d="M4 16 Q2 3 30 4 Q58 3 56 16 Q30 24 4 16 Z" fill="#F2A3B5" stroke="${O}" stroke-width="2.2"/><path d="M14 8 q16 -5 32 0" stroke="#FFFFFF" stroke-width="2.4" fill="none" opacity=".6" stroke-linecap="round"/>` + this.tint(60, 22, p, .6)); },
  /** Картинка из SVG → холст за экраном нужного размера (растеризуется один раз). */
  bitmap(svg, w, h, sc){ return new Promise(ok => { const img = new Image(), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * sc)); c.height = Math.max(1, Math.round(h * sc));
      const done = () => { try { c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); } catch {} ok(c); };
      img.onload = done; img.onerror = () => ok(c); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }); },
  /** Все картинки для фазы и масштаба (кэш: смена фазы или размера — новый набор). */
  get(p, sc){ const key = p + '|' + sc.toFixed(2); if (this._c[key]) return this._c[key]; const b = (svg, w, h) => this.bitmap(svg, w, h, sc);
    return this._c[key] = Promise.all([b(this.sky(p), 360, 300), b(this.town(p, false), 720, 300), b(this.town(p, true), 720, 300), b(this.ground(p), 360, 32), b(this.kit(p, false), 56, 76), b(this.kit(p, true), 56, 76),
      ...[0, 1, 2].map(k => b(this.bottom(k, p), 56, 300)), ...[0, 1, 2].map(k => b(this.top(k, p), 56, 300)), b(this.fish(p), 26, 16), b(this.pillow(p), 60, 22)])
      .then(a => ({ sky: a[0], far: a[1], mid: a[2], ground: a[3], kit: a[4], kitO: a[5], bot: a.slice(6, 9), top: a.slice(9, 12), fish: a[12], pillow: a[13] })); },
};

(function(){ const pg = UI.playGame.bind(UI); UI.playGame = function(id){ return id === 'fly' ? this.playFly() : pg(id); }; })();

Object.assign(UI, {
  playFly(){ const F = FLY; let sh, G = Play.flyNew(), done = false, paused = false, A = null, raf = 0, last = 0, landAt = 0, oopsAt = 0, dirty = true;
    const ac = new AbortController(), sig = { signal: ac.signal }, cv = el('canvas', { class: 'flycv', 'aria-label': Tr('Поле игры «Котолёт»') }), box = el('div', { class: 'flybox' }, cv), sc = el('b', { text: '0' });
    const ctx = cv.getContext('2d'), first = !(Play.st().n.fly > 0);
    let k = 1, dpr = 1;
    const size = () => { k = (box.clientWidth || 340) / F.W; dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(F.W * k * dpr); cv.height = Math.round(F.H * k * dpr); cv.style.height = (F.H * k).toFixed(0) + 'px'; };
    const label = (text, x, y, size, col = '#FFFFFF') => { ctx.font = `900 ${size}px Nunito, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(3, size / 5); ctx.strokeStyle = THEME.outline; ctx.strokeText(text, x, y); ctx.fillStyle = col; ctx.fillText(text, x, y); };
    const wrap = (t, font, max) => { ctx.font = font; const out = []; let cur = ''; for (const w of t.split(' ')){ const s = cur ? cur + ' ' + w : w; if (cur && ctx.measureText(s).width > max){ out.push(cur); cur = w; } else cur = s; } if (cur) out.push(cur); return out; };
    const card = lines => { const L = []; lines.forEach((t, i) => { const font = `${i ? 800 : 900} ${i ? 14 : 17}px Nunito, system-ui, sans-serif`; wrap(t, font, 250).forEach(s => L.push([s, font, i ? 20 : 23])); });
      const h = 22 + L.reduce((n, l) => n + l[2], 0), y0 = 150 - h / 2; ctx.globalAlpha = .92; ctx.fillStyle = '#FFFDF7'; ctx.strokeStyle = THEME.outline; ctx.lineWidth = 3; ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(42, y0, 276, h, 16); else ctx.rect(42, y0, 276, h); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1; ctx.fillStyle = '#2B1F35'; ctx.textAlign = 'center';
      let y = y0 + 11; L.forEach(([s, font, lh]) => { y += lh; ctx.font = font; ctx.fillText(s, 180, y - 6); }); };
    const draw = now => { if (!A) return; const c = ctx; c.setTransform(k * dpr, 0, 0, k * dpr, 0, 0);
      c.drawImage(A.sky, 0, 0, 360, 300); const fx = -((G.x * .15) % 720), mx = -((G.x * .45) % 720);
      c.drawImage(A.far, fx, 0, 720, 300); c.drawImage(A.far, fx + 720, 0, 720, 300); c.drawImage(A.mid, mx, 0, 720, 300); c.drawImage(A.mid, mx + 720, 0, 720, 300);
      for (const o of G.obs){ const x = o.x - G.x; if (x > 370 || x < -60) continue; c.drawImage(A.top[o.kt], x, o.gt - 300, 56, 300); c.drawImage(A.bot[o.kb], x, o.gb, 56, 300);
        if (o.fish && !o.fish.got) c.drawImage(A.fish, o.fish.x - G.x - 13, o.fish.y - 8 + Math.sin(now / 300 + o.x) * 2, 26, 16); }
      const gx = -(G.x % 360); c.drawImage(A.ground, gx, 268, 360, 32); c.drawImage(A.ground, gx + 360, 268, 360, 32);
      if (G.over) c.drawImage(A.pillow, F.cx - 30, G.floor + 8, 60, 22);
      const y = G.started ? G.y : F.H * .42 + Math.sin(now / 420) * 5, tilt = G.over ? 0 : Math.max(-.2, Math.min(.22, G.vy / 900));
      c.save(); c.translate(F.cx, y); c.rotate(tilt); c.drawImage(G.over ? A.kitO : A.kit, -28, -52, 56, 76); c.restore();
      label(String(G.score), 180, 40, 30);
      if (G.over && now - oopsAt < 1800) label(Tr('Ой!'), F.cx + 44, y - 46, 24, '#FFE08A');
      if (!G.started) card(first ? [Tr('Касайся экрана, чтобы шарик поднимался'), Tr('Пролетай между трубами и гирляндами.'), Tr('Рыбки-печеньки — бонус.')] : [Tr('Касайся экрана, чтобы шарик поднимался')]);
      else if (paused) card([Tr('Пауза'), Tr('Коснись поля, чтобы продолжить')]);
      dirty = false; };
    const end = () => { if (done) return; done = true; cancelAnimationFrame(raf); ac.abort(); this.w7End('fly', G.score, sh, () => this.playFly()); };
    const frame = now => { if (!box.isConnected){ cancelAnimationFrame(raf); ac.abort(); return; } raf = requestAnimationFrame(frame); if (document.hidden){ last = 0; return; }
      const t0 = performance.now(), dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
      if (!paused && !done){ Play.flyStep(G, dt); dirty = true;
        for (const e of G.ev){ if (e === 'pass') Sound.play('ding'); else if (e === 'fish') Sound.play('coin'); else if (e === 'oops'){ oopsAt = now; Sound.play('deflate'); } }
        G.ev.length = 0; sc.textContent = String(G.score); }
      if (dirty || !G.started) draw(now);
      if (G.landed && !done){ if (!landAt){ landAt = now; Sound.play('soft'); } else if (now - landAt > 900) end(); }
      const ms = performance.now() - t0; this._fly.ms = this._fly.ms ? this._fly.ms * .95 + ms * .05 : ms; this._fly.max = Math.max(this._fly.max || 0, ms); };
    const tap = e => { if (e) e.preventDefault(); if (done || !A) return; if (paused){ paused = false; last = 0; dirty = true; return; } if (G.over) return; if (Play.flyFlap(G)) Sound.play('whoosh'); };
    const pause = () => { if (done || !G.started || G.over) return; paused = !paused; last = 0; dirty = true; pBtn.textContent = paused ? Tr('▶ Дальше') : Tr('⏸ Пауза'); };
    cv.addEventListener('pointerdown', tap, sig);
    document.addEventListener('keydown', e => { if ((e.code === 'Space' || e.code === 'ArrowUp') && box.isConnected && !e.repeat){ tap(e); } }, sig);
    document.addEventListener('visibilitychange', () => { if (document.hidden && G.started && !G.over && !done){ paused = true; dirty = true; pBtn.textContent = Tr('▶ Дальше'); } }, sig);
    const pBtn = el('button', { class: 'btn alt', text: Tr('⏸ Пауза'), onclick: pause });
    sh = this.w7Sheet('fly', [this.w7Head('fly', sc), box], [el('div', { class: 'row' }, pBtn, el('button', { class: 'btn alt', text: Tr('Заново'), onclick: () => { done = true; cancelAnimationFrame(raf); ac.abort(); sh.close(); this.playFly(); } }))]);
    this._fly = { G, ms: 0, max: 0, tap, pause, get paused(){ return paused; }, get done(){ return done; }, ac }; // для самопроверки и замеров
    requestAnimationFrame(() => { size(); FlyArt.get(Town.phase(), k * dpr).then(a => { A = a; dirty = true; if (box.isConnected) raf = requestAnimationFrame(frame); }); });
    return sh; },
});
