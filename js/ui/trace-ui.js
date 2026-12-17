/* Пункт 25: «Тайные следы» — окно расследования: улица с уликами (нажать, чтобы осмотреть), список улик, подозреваемые (рисунок кота целиком).
   Рисунки — только код игры (drawCat), тексты — textContent. */
Object.assign(UI, {
  traceCard(c, ctx){ const b = Trace.best(c.id);
    return el('div', { class: 'order tracecard' }, el('div', { class: 'who', text: `${c.from} · 🐾 ${Season.name(c.season)}` }), el('div', { class: 'txt', text: `${c.name} ${c.intro}` }),
      el('div', { class: 'row', style: 'justify-content:flex-start' }, el('button', { class: 'btn small', text: b ? Tr('Расследовать снова') : Tr('Расследовать'), onclick: () => { ctx && ctx.close(); this.openTrace(c.id); } }),
        el('span', { class: 'muted', text: b ? '  ' + '★'.repeat(b) + '☆'.repeat(3 - b) : Tr(`  до {a} 🪙`, { a: Trace.B().first[3] }) }))); },
  traceLater(){ const rest = TRACE_CASES.filter(c => !Trace.open(c.id)); if (!rest.length) return null;
    return el('details', { class: 'box nightlater' }, el('summary', { text: Tr(`Дела других сезонов · {n}`, { n: rest.length }) }), ...rest.map(c => el('div', { class: 'muted', text: `${c.name} — ${Season.name(c.season).toLowerCase()}${Trace.best(c.id) ? ' · ' + '★'.repeat(Trace.best(c.id)) : ''}` }))); },
  /** Улица с уликами: следы, клочок шерсти, житель со словами. Фон рисуется один раз. */
  traceStreet(T){ const O = THEME.outline, spots = [[60, 118], [170, 92], [272, 124], [330, 96]];
    const bg = `<rect width="360" height="160" rx="14" fill="#CFE8F5"/><path d="M0 70 L30 48 L60 70 V60 L95 38 L130 60 V74 L170 46 L210 74 V62 L250 40 L290 62 V76 L330 54 L360 70 V90 H0 Z" fill="#E8C99A" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>` +
      [[22, 70], [100, 64], [182, 72], [262, 66], [320, 76]].map(([x, y]) => `<rect x="${x}" y="${y}" width="12" height="12" rx="2" fill="#FFFFFF" stroke="${O}" stroke-width="2"/>`).join('') +
      `<rect y="90" width="360" height="70" fill="#C9B79C"/><path d="M0 90 H360" stroke="${O}" stroke-width="2.5"/><path d="M0 126 H360" stroke="#B5A285" stroke-width="2" stroke-dasharray="14 10"/>`;
    const mark = (cl, i) => { const [x, y] = spots[i % spots.length], f = cl.found, col = f ? '#3FA885' : '#F5C04A';
      const icon = cl.k === 'print' ? `<g fill="${O}" opacity=".75"><ellipse cx="0" cy="3" rx="5" ry="4"/><circle cx="-5" cy="-4" r="2"/><circle cx="0" cy="-6" r="2"/><circle cx="5" cy="-4" r="2"/></g>`
        : cl.k === 'fur' ? `<path d="M-6 4 q2 -10 6 -8 q4 -6 6 4 q-6 4 -12 4z" fill="#E0A86A" stroke="${O}" stroke-width="1.8"/>`
        : `<rect x="-9" y="-8" width="18" height="12" rx="4" fill="#FFFFFF" stroke="${O}" stroke-width="1.8"/><path d="M-3 4 l-2 5 l6 -5" fill="#FFFFFF" stroke="${O}" stroke-width="1.8"/><path d="M-5 -2 h10" stroke="${O}" stroke-width="1.5"/>`;
      return `<g class="tclue${f ? ' got' : ''}" data-c="${i}" transform="translate(${x} ${y})"><circle r="15" fill="${col}" opacity=".35"/><circle r="11" fill="#FFFFFF" stroke="${col}" stroke-width="2.5"/>${icon}</g>`; };
    return `<svg viewBox="0 0 360 160" xmlns="http://www.w3.org/2000/svg">${bg}${T.clues.map(mark).join('')}</svg>`; },
  openTrace(id){ const c = Trace.get(id); if (!c || !Trace.open(id)) return this.toast(Tr('Это дело вернётся в свой сезон.'));
    this.closeSheets(); const old = document.querySelector('.pz'); if (old) old.remove();
    const T = Trace.start(id), wrap = el('div', { class: 'pz trc' }), inner = el('div', { class: 'in' }); wrap.append(inner); document.body.append(wrap);
    const street = el('div', { class: 'tstreet' }), list = el('ul', { class: 'gwish live' }), grid = el('div', { class: 'tsus' }), note = el('div', { class: 'muted' });
    const draw = () => { street.innerHTML = this.traceStreet(T);
      list.replaceChildren(...T.clues.map(cl => el('li', { class: cl.found ? 'ok' : '', text: cl.found ? '🔎 ' + cl.text : Tr('○ Улика ещё не осмотрена — нажми на кружок на улице.') })));
      grid.replaceChildren(...T.sus.map((s, i) => { const art = svgBox('tsa', drawCat(s.pheno, s.seed, { uid: 'tr' + (++_catUid) }));
        art.title = Tr('Рассмотреть'); art.onclick = () => { s.look = !s.look; Sound.play('blip'); draw(); };
        const look = s.look ? el('div', { class: 'muted tlook', text: T.clues.map(cl => ({ color: Tr('окрас'), size: Tr('размер'), tail: Tr('хвост'), ears: Tr('уши'), pattern: Tr('узор'), paws: Tr('лапки'), fur: Tr('шерсть') }[cl.a] + ': ' + phenoLabel(cl.a, s.pheno[cl.a]).toLowerCase())).join(' · ') }) : el('div', { class: 'muted tlook', text: Tr('🔎 нажми, чтобы рассмотреть') });
        const btn = el('button', { class: 'btn small' + (s.cleared ? ' alt' : ''), text: s.cleared ? Tr('Ни при чём') : Tr('Это он!'), onclick: () => accuse(i) }); btn.disabled = !!s.cleared || T.done;
        return el('div', { class: 'tsc' + (s.cleared ? ' off' : '') }, art, el('div', { class: 'nm', text: s.name }), look, btn); }));
      note.textContent = Tr(`Попыток: {tries}. ★★★ — с первой попытки, ★★ — со второй. Ошибка ничего не стоит.`, { tries: T.tries }); };
    const accuse = i => { const r = Trace.accuse(T, i); if (r.error) return;
      if (!r.ok){ Sound.play('soft'); this.toast(r.why); draw(); return; }
      Sound.play('fanfare'); FX.burst(innerWidth / 2, innerHeight / 3, 22); this.updateCoins && this.updateCoins(); this.navDots && this.navDots(); draw();
      const s = el('div', { class: 'stars' }); for (let k = 1; k <= 3; k++) s.append(el('span', { class: k <= r.stars ? '' : 'off', text: '★' }));
      inner.append(el('div', { class: 'box', style: 'text-align:center' }, el('h3', { text: Tr('Дело раскрыто!') }), s, el('p', { text: Tr(`{a} {b} и всё {c}. {d}`, { a: T.sus[i].name, b: catG(T.sus[i], 'признался', 'призналась'), c: catG(T.sus[i], 'исправил', 'исправила'), d: r.coins ? '+' + nw(r.coins, 'монета', 'монеты', 'монет') + '.' : '' }) }),
        el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Готово'), onclick: () => { wrap.remove(); this.refresh && this.refresh(); } }))));
      inner.lastChild.scrollIntoView({ behavior: 'smooth' }); };
    street.addEventListener('click', e => { const g = e.target.closest('.tclue'); if (!g) return; const cl = T.clues[+g.dataset.c]; if (!cl || cl.found) return; cl.found = true; Sound.play('pop'); draw(); });
    inner.append(el('div', { class: 'hdr' }, el('div', {}, el('div', { class: 'nm', text: `🐾 ${c.name}` }), el('div', { class: 'muted', text: `${c.from}: ${c.intro}` }))),
      street, list, el('h3', { text: Tr('Подозреваемые') }), grid, note, el('div', { class: 'row' }, el('button', { class: 'btn small alt', text: Tr('Выйти'), onclick: () => wrap.remove() })));
    draw(); this.trc = T; return { wrap, T, draw }; },
});
