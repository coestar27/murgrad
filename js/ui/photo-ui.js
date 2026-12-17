/* Фото-ателье. Пункт 19: вынесено из ui/wave5-ui.js без изменений поведения. */
const PHOTO = {
  places: { room:Tr('Гостиная'), garden:Tr('Сад'), town:Tr('Площадь'), beach:Tr('Пляж') },
  poses: [Tr('Сидит'), Tr('Повернулся'), Tr('Склонил голову'), Tr('Подпрыгнул'), Tr('Крупно')],
  moods: [Tr('Без эмоции'), Tr('Влюблён'), Tr('Счастлив'), Tr('Сонный'), Tr('Удивлён'), Tr('Поёт')],
  filters: { none:[Tr('Без фильтра'), '', 0], warm:[Tr('Тёплый'), '#FFB46A', .2], cold:[Tr('Прохладный'), '#7FB8E8', .2], night:[Tr('Ночь'), '#1E1A40', .42], retro:[Tr('Ретро'), '#C9A06A', .28] },
  frames: { none:Tr('Без рамки'), wood:Tr('Деревянная'), gold:Tr('Золотая'), polaroid:Tr('Полароид'), hearts:Tr('Сердечки') },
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
    if (f === 'polaroid') return `<path d="M0 0 H${W} V${H} H0 Z M20 20 V${H - 70} H${W - 20} V20 Z" fill="#FFFDF7" fill-rule="evenodd" stroke="${O}" stroke-width="3"/><text x="${W / 2}" y="${H - 28}" text-anchor="middle" font-size="22" font-weight="800" fill="#2B1F35" font-family="sans-serif">${Tr(`Мурград · {a}`, { a: new Date().toLocaleDateString(I18N.locale()) })}</text>`;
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
  /* ---------- Фото-ателье ---------- */
  openPhoto(){ let sh; const P = { place: 'room', filter: 'none', frame: 'none', cats: [] }, pic = el('div', { class: 'phview' }), ctl = el('div'), out = el('div');
    const pool = Cats.list().filter(c => !Cats.busy(c));
    const opt = (title, entries, key) => el('div', { class: 'phrow' }, el('b', { text: title }), el('div', { class: 'chips' }, ...entries.map(([k, t]) => el('button', { class: 'chip' + (P[key] === k ? ' on' : ''), text: t, onclick: () => { P[key] = k; Sound.play('blip'); draw(); } }))));
    const draw = () => { pic.innerHTML = PHOTO.scene(P);
      ctl.replaceChildren(opt(Tr('Место'), Object.entries(PHOTO.places), 'place'), opt(Tr('Фильтр'), Object.entries(PHOTO.filters).map(([k, v]) => [k, v[0]]), 'filter'), opt(Tr('Рамка'), Object.entries(PHOTO.frames), 'frame'),
        el('div', { class: 'phrow' }, el('b', { text: Tr(`Коты в кадре ({n} из 3)`, { n: P.cats.length }) }), ...P.cats.map((c, i) => { const cat = Cats.get(c.id);
          return el('div', { class: 'phcat' }, el('span', { class: 'nm', text: cat ? cat.name : '?' }),
            el('button', { class: 'btn small alt', text: '←', onclick: () => { c.x = Math.max(12, c.x - 8); draw(); } }), el('button', { class: 'btn small alt', text: '→', onclick: () => { c.x = Math.min(88, c.x + 8); draw(); } }),
            el('button', { class: 'btn small alt', text: PHOTO.poses[c.pose], onclick: () => { c.pose = (c.pose + 1) % PHOTO.poses.length; draw(); } }),
            el('button', { class: 'btn small alt', text: PHOTO.moods[c.mood], onclick: () => { c.mood = (c.mood + 1) % PHOTO.moods.length; if (c.mood === 0 || c.mood === 5) Sound.play('blip'); draw(); } }),
            el('button', { class: 'btn small alt', text: '✕', onclick: () => { P.cats.splice(i, 1); draw(); } })); }),
          P.cats.length < 3 && pool.length ? el('button', { class: 'btn small', text: Tr('+ Добавить кота'), onclick: () => this.pickCat(Tr('Кто будет в кадре?'), pool.filter(c => !P.cats.some(x => x.id === c.id)), id => { if (!Cats.get(id) || P.cats.length >= 3 || P.cats.some(x => x.id === id)) return; P.cats.push({ id, x: [50, 74, 26][P.cats.length] || 50, pose: 0, mood: 0 }); draw(); }) }) : null), // правки 1.2: pickCat отдаёт id; второй и третий кот — по бокам от первого
        el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Сохранить картинку'), onclick: () => this.makePng(() => this.photoCanvas(P), Tr('Мурград-фото'), out) }))); };
    if (pool.length) P.cats.push({ id: pool[0].id, x: 50, pose: 0, mood: 2 });
    draw(); sh = this.sheet(el('div', { class: 'title', text: Tr('Фото-ателье') }), pic, ctl, out, el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Закрыть'), onclick: () => sh.close() }))); },
  async photoCanvas(P){ const cv = document.createElement('canvas'); cv.width = PHOTO.W * 2; cv.height = PHOTO.H * 2; const x = cv.getContext('2d');
    await new Promise((res, rej) => { const im = new Image(); im.onload = () => { x.drawImage(im, 0, 0, cv.width, cv.height); res(); }; im.onerror = rej; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(PHOTO.scene(P)); });
    return cv; },
});
