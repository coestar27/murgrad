/* Начальный экран (пункт 1–2): логотип, живые коты, город в текущей фазе суток.
   Новый игрок: «Новая игра» → режим генетики → название династии (по желанию) → стартовые коты создаются уже в выбранном режиме.
   Играющий: «Продолжить» и «Начать сначала» (с подтверждением и резервной копией). Экран лёгкий: один SVG, анимация только transform. */
const Title = {
  el: null,
  SKY: { morning: ['#FFD6BE', '#BFE3F5'], day: ['#8FD3F4', '#E2F5FF'], sunset: ['#F49A6A', '#B979C6'], night: ['#1B2150', '#3E3F7E'] },
  /** Пункт 28: заставка в стиле Art — дальние холмы, домики с объёмом (свет слева, тень справа, черепица), рамы и блики окон,
      ночью — тёплый свет окон и фонарей, днём — солнечный свет и облака с тенью; дорожка, кусты и контактные тени. Строится один раз. */
  sky(){ const ph = typeof Town !== 'undefined' && Town.phase ? Town.phase() : 'day', [a, b] = this.SKY[ph] || this.SKY.day, night = ph === 'night', dusk = night || ph === 'sunset', O = THEME.outline, f = v => (+v).toFixed(1);
    const win = night ? '#FFD66B' : dusk ? '#FFE0A6' : '#CFEFFF', houses = [[8, 150, 62, 70, '#F2B8A0', 'aBrick'], [74, 128, 70, 92, '#C9B6E8', 'aSiding'], [148, 160, 56, 60, '#F5D27A', 'aPlaster'], [208, 118, 64, 102, '#A9D8C8', 'aSiding'], [276, 146, 58, 74, '#F2A3B5', 'aBrick'], [338, 132, 52, 88, '#BFD2F2', 'aPlaster']];
    const roofs = ['#E97A6A', '#8C7FE0', '#E97A6A', '#5FA8A0', '#C9607A', '#7C8FD8'];
    let s = `<svg viewBox="0 0 390 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="tsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
    s += `<rect width="390" height="300" fill="url(#tsky)"/>`;
    // луна и солнце — между домами, чтобы были видны и на узком экране телефона (там видна только середина картинки)
    if (night) s += Art.glow(178, 106, 50, 'Cool', .7) + `<circle cx="178" cy="106" r="14" fill="#FFF3C4" stroke="${O}" stroke-width="3"/><circle cx="185" cy="102" r="11.5" fill="${a}"/><circle cx="172" cy="111" r="2.2" fill="#F2E2A8"/>`
      + [[40, 40], [90, 70], [210, 30], [236, 74], [270, 24], [370, 80], [130, 22], [196, 104]].map(([x, y], i) => `<circle class="tstar" cx="${x}" cy="${y}" r="${i % 3 ? 1.3 : 1.8}" fill="#FFF6D6" style="animation-delay:${(i * .3).toFixed(1)}s"/>`).join('');
    else { const sun = ph === 'sunset' ? '#FFB36B' : '#FFD66B', sy = ph === 'sunset' ? 116 : 106;
      s += Art.glow(178, sy, 56, 'Warm', ph === 'sunset' ? .8 : .6) + `<circle cx="178" cy="${sy}" r="14" fill="${sun}" stroke="${O}" stroke-width="3"/><path d="M170 ${sy - 6} q4 -4 10 -3" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>`;
      for (const [x, y, k] of [[40, 70, 1], [196, 46, .85], [120, 100, .7]]) s += `<g transform="translate(${x} ${y}) scale(${k})"><path d="M2 4 q16 -14 32 0 q10 -8 20 2 h-52 z" fill="#2B1F35" opacity=".08" transform="translate(3 4)"/><path d="M0 0 q16 -14 32 0 q10 -8 20 2 h-52 z" fill="#FFFFFF" opacity=".92"/><path d="M8 -4 q8 -6 16 -2" stroke="#FFFFFF" stroke-width="2" fill="none" opacity=".9"/></g>`; }
    // дальние холмы и силуэты (воздушная дымка)
    const far = Art.mix(b, '#7FA9C8', dusk ? .35 : .25);
    s += `<path d="M0 178 Q60 150 120 168 T240 160 T390 150 V230 H0 z" fill="${far}" opacity=".55"/><path d="M0 196 Q80 176 170 190 T390 182 V230 H0 z" fill="${Art.mix(far, '#8CC97A', .5)}" opacity=".7"/>`;
    houses.forEach(([x, y, w, h, c, tex], k) => { const r = roofs[k], cx = x + w / 2;
      s += Art.contact(cx + 2, y + h, w * .62, 6, .9);
      if (k % 2) s += `<rect x="${x + w * .66}" y="${y - 30}" width="9" height="20" fill="${Art.dark(c, .25)}" stroke="${O}" stroke-width="2.5"/>`;
      s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}" stroke="${O}" stroke-width="3"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="url(#${tex})"/>` + Art.side(x, y, w, h, 4, .9)
        + `<rect x="${x + 1.5}" y="${y + 1.5}" width="${w - 3}" height="12" fill="url(#aAO)" pointer-events="none"/>`;
      const rp = `M${x - 4} ${y + 2}L${cx} ${y - 22}L${x + w + 4} ${y + 2}z`;
      s += `<path d="${rp}" fill="${r}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="${rp}" fill="url(#aShingle)"/>` + Art.top(rp, .8) + Art.rim(`M${x + 2} ${y - 1}L${cx} ${y - 18}`, 2, .55);
      for (let i = 0; i < 2; i++) for (let j = 0; j < Math.floor(h / 34); j++){ const wx = x + 9 + i * (w / 2 - 4), wy = y + 10 + j * 30, ww = w / 2 - 18, lit = night ? (k + i + j) % 3 !== 0 : dusk && (k + j) % 2 === 0;
        if (lit) s += Art.glow(wx + ww / 2, wy + 8, 20, 'Warm', night ? .55 : .35);
        s += `<rect x="${f(wx)}" y="${wy}" width="${f(ww)}" height="16" rx="2" fill="${lit ? '#FFD66B' : night ? '#4A4F8C' : win}" stroke="${O}" stroke-width="2"/>`
          + `<path d="M${f(wx + ww / 2)} ${wy} V${wy + 16} M${f(wx)} ${wy + 8} H${f(wx + ww)}" stroke="${O}" stroke-width="1.4" opacity=".7"/>` + (lit ? '' : `<path d="M${f(wx + 2)} ${wy + 12} L${f(wx + ww * .45)} ${wy + 2}" stroke="#FFFFFF" stroke-width="2" opacity=".55" stroke-linecap="round"/>`)
          + `<rect x="${f(wx - 2)}" y="${wy + 15}" width="${f(ww + 4)}" height="3" rx="1.5" fill="${Art.light(c, .5)}" stroke="${O}" stroke-width="1.4"/>`; }
      s += `<rect x="${f(cx - 6)}" y="${y + h - 18}" width="12" height="18" rx="5" fill="${Art.dark(r, .2)}" stroke="${O}" stroke-width="2"/>`; });
    // земля: холмы со светом сверху, дорожка, кусты, фонари
    const g1 = night ? '#5E8F6A' : '#8CC97A', g2 = night ? '#4F7D5C' : '#74B565';
    s += `<path d="M0 220Q100 200 200 214T390 208V300H0z" fill="${g1}" stroke="${O}" stroke-width="3"/>` + Art.rim('M6 218 Q100 199 200 213', 2.4, .45);
    s += `<path d="M0 250Q120 236 240 248T390 244V300H0z" fill="${g2}"/><path d="M168 300 Q186 262 200 226 Q214 262 236 300 z" fill="${night ? '#B9A88A' : '#EAD7B0'}" stroke="${O}" stroke-width="2.5"/><path d="M168 300 Q186 262 200 226 Q214 262 236 300 z" fill="url(#aCobble)"/>`;
    for (const [x, y, r] of [[36, 232, 11], [110, 236, 9], [300, 230, 12], [362, 238, 9]]) s += Art.shrub(x, y, r, !night && r > 10);
    for (const x of [150, 252]){ const y = 226; s += Art.contact(x, y + 2, 9, 2.5, .8) + (dusk ? Art.glow(x, y - 44, 34, 'Warm', night ? .9 : .5) : '')
      + `<path d="M${x} ${y} V${y - 40}" stroke="${O}" stroke-width="3.5"/><rect x="${x - 6}" y="${y - 52}" width="12" height="12" rx="3" fill="${dusk ? '#FFE08A' : '#FFF6D6'}" stroke="${O}" stroke-width="2.5"/><path d="M${x - 8} ${y - 52} h16" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`; }
    s += (night ? '' : Art.tint(390, 300, ph)) + `</svg>`;
    return s; },  cats(){ const own = Cats.list().filter(c => !c.myth && c.home !== 'guest').slice(0, 3);
    const list = own.length ? own.map(c => [Cats.pheno(c), c.seed, c.char]) : [[Codex.samplePheno({ color: 'orange', pattern: 'tabby' }), 11, 'goof'], [Codex.samplePheno({ color: 'gray', eyes: 'green' }), 23, 'calm'], [Codex.samplePheno({ color: 'black', paws: 'socks' }), 37, 'dreamer']];
    return el('div', { class: 'tcats' }, ...list.map(([ph, seed, ch], i) => { const d = el('div', { class: 'tcat', style: `animation-delay:${i * .4}s` }); d.innerHTML = drawCat(ph, seed, { char: ch, uid: 'tt' + i }); Anim.register(d, true); return d; })); },
  open(fresh){ if (this.el) return; const beta = !!document.getElementById('betatag');
    this.panel = el('div', { class: 'tpanel' });
    this.el = el('div', { class: 'title-scr', role: 'dialog', 'aria-label': Tr('Мурград') }, el('div', { class: 'tbg' }), el('div', { class: 'tlogo' }, Tr('Мур'), el('b', { text: Tr('град') }), beta ? el('span', { class: 'betatag', text: Tr('БЕТА') }) : null), this.cats(), this.panel);
    this.el.firstChild.innerHTML = this.sky(); document.body.append(this.el); document.body.classList.add('titled');
    fresh ? this.stepNew() : this.stepMain(); },
  set(...kids){ this.panel.replaceChildren(...kids.filter(Boolean)); },
  stepMain(){ const n = Cats.list().filter(c => c.home !== 'guest').length;
    this.set(S.dynName ? el('div', { class: 'tsub', text: Tr(`Династия «{dynName}»`, { dynName: S.dynName }) }) : null, el('div', { class: 'tsub', text: Tr(`Уровень {a} · котов: {n}`, { a: Dynasty.level(), n }) }),
      el('button', { class: 'btn big tgo', text: Tr('Продолжить'), onclick: () => { Sound.unlock(); Sound.play('chime'); this.close(); } }),
      el('button', { class: 'btn small alt', text: Tr('Начать сначала'), onclick: () => this.stepReset() })); },
  stepReset(){ this.set(el('div', { class: 'tq', text: Tr('Начать новую игру?') }), el('div', { class: 'tsub', text: Tr('Текущая игра сохранится в резервной копии — её можно вернуть в настройках.') }),
      el('button', { class: 'btn warn', text: Tr('Да, начать сначала'), onclick: () => { Save.reset(); location.reload(); } }), el('button', { class: 'btn alt', text: Tr('Отмена'), onclick: () => this.stepMain() })); },
  /** Перевод: при первом запуске — выбор языка (до выбора режима). Кнопка языка браузера — первой. Названия языков не переводятся. */
  stepLang(){ const pick = l => { Sound.unlock(); Sound.play('tap'); if (l === I18N.lang){ I18N.set(l, false); this.stepNew(); } else { I18N.set(l, false); Save.broken = true; try { if (!Cats.list().length) localStorage.removeItem(KEYS.save); } catch {} location.reload(); } };
    const order = I18N.guess() === 'uk' ? ['uk', 'ru'] : ['ru', 'uk'];
    /*i18n-off*/ this.set(el('div', { class: 'tq', text: 'Мова · Язык' }), ...order.map((l, i) => el('button', { class: 'btn big ' + (i ? 'alt' : 'tgo'), lang: l, text: LANGS[l], onclick: () => pick(l) }))); /*i18n-on*/ },
  stepNew(){ if (!I18N.chosen()) return this.stepLang(); this.set(el('div', { class: 'tsub', text: Tr('Уютная игра про котов, их семьи и тайны.') }), el('button', { class: 'btn big tgo', text: Tr('Новая игра'), onclick: () => { Sound.unlock(); Sound.play('tap'); this.stepMode(); } })); },
  stepMode(){ const card = (adv, title, text) => el('button', { class: 'tmode', onclick: () => { Sound.play('blip'); this.stepName(adv); } }, el('b', { text: title }), el('span', { text }));
    this.set(el('div', { class: 'tq', text: Tr('Какая генетика?') }),
      card(false, Tr('Обычная'), Tr('Просто и честно: признаки передаются от родителей. Для начала — то, что нужно.')),
      card(true, Tr('Продвинутая'), Tr('У котов есть пол: пара — кот и кошка, рыжий окрас наследуется по-настоящему. Для любителей разбираться.')),
      el('div', { class: 'tsub', text: Tr('Позже режим можно сменить в листе династии.') })); },
  stepName(adv){ const inp = el('input', { class: 'name', maxlength: '24', placeholder: Tr('Например, Мурлыки'), 'aria-label': Tr('Название династии') });
    this.set(el('div', { class: 'tq', text: Tr('Как назвать династию?') }), el('div', { class: 'tsub', text: Tr('По желанию — можно оставить пустым.') }), inp,
      el('button', { class: 'btn big tgo', text: Tr('Начать'), onclick: () => { this.newGame(adv, inp.value); Sound.play('chime'); } }), el('button', { class: 'btn small alt', text: Tr('Назад'), onclick: () => this.stepMode() })); },
  newGame(adv, name){ if (adv) Adv.set(true); else if (Adv.on()) Adv.set(false);
    const n = sanitizeText(name || '', 24); if (n) S.dynName = n; else delete S.dynName;
    if (!Cats.list().some(c => c.tags.includes('tut'))) Tutorial.start(); Save.write(); UI.dynPill(); UI.updateCoins(); UI.show('home'); this.close(); },
  /** Для автотестов: пропустить экран (новая игра — обычный режим). */
  skip(){ if (!this.el) return; if (!Cats.list().length) this.newGame(false, ''); else this.close(); },
  close(){ if (!this.el) return; this.el.classList.add('out'); const e = this.el; this.el = null; document.body.classList.remove('titled'); setTimeout(() => e.remove(), 350); },
};
/* Пункт 2: продвинутую генетику можно включить посреди игры — пол назначается честно и навсегда; если нет пары, один взрослый кот становится котом/кошкой. */
(function(){ const set = Adv.set.bind(Adv);
  Adv.set = function(v){ set(v); if (!v || !S) return null; const all = Cats.list().filter(c => !c.myth), adults = all.filter(c => (c.home === 'house' || c.home === 'town') && Cats.isGrown(c));
    for (const c of all) if (c.sex !== 'm' && c.sex !== 'f') c.sex = Adv.sex(c);
    const tort = c => c.g && c.g.color && Adv.OG.includes(c.g.color[0]) !== Adv.OG.includes(c.g.color[1]); let fixed = null;
    for (const need of ['m', 'f']) if (adults.length >= 2 && !adults.some(c => c.sex === need)){ const pick = adults.find(c => need === 'f' || !tort(c)); if (pick && adults.filter(c => c.sex !== need).length > 1){ pick.sex = need; fixed = pick; } }
    Save.schedule(); this.lastFix = fixed; return fixed; };
})();
