/* Пункт 20: «Доска заданий» — окно с разделами и точками «новое», карточка на «Доме», плитка в «Городе».
   Тексты игрока и жителей — только через textContent. */
Object.assign(UI, {
  boardTab: 'orders',
  /** Окно доски. tab — раздел; без него — первый раздел с новым, иначе последний открытый. */
  openBoard(tab){ const secs = Board.sections(); if (!secs.length) return null;
    Board.firstOpen(); // правки 5: в первый раз точки не горят на всех разделах сразу
    const cnt = Board.counts(); if (!tab || !Board.src[tab]) tab = Board.src[this.boardTab] && !Object.keys(cnt).length ? this.boardTab : (secs.find(s => cnt[s.id]) || secs[0]).id;
    this.boardTab = tab; let sh; const tabs = el('div', { class: 'coll btabs', role: 'tablist' }), body = el('div', { class: 'bbody' });
    const draw = () => { const c = Board.counts(), S0 = Board.sections();
      tabs.replaceChildren(...S0.map(s => el('button', { class: 'chip' + (s.id === this.boardTab ? ' on' : '') + (c[s.id] && s.id !== this.boardTab ? ' dot' : ''), role: 'tab', 'aria-selected': String(s.id === this.boardTab),
        text: `${s.icon} ${s.name}` + (Board.items(s.id).length ? ` · ${Board.items(s.id).length}` : ''), onclick: () => { this.boardTab = s.id; Sound.play('tap'); draw(); } })));
      const sec = S0.find(s => s.id === this.boardTab) || S0[0], list = Board.items(sec.id), ctx = { close: () => sh && sh.close(), redraw: draw };
      body.replaceChildren(...(sec.intro ? [el('p', { class: 'muted', text: sec.intro })] : []),
        ...(list.length ? list.map(it => { try { return sec.render(it, ctx); } catch (e) { return null; } }).filter(Boolean) : [this.emptyState(sec.empty || Tr('Пока пусто. Загляни позже.'), 'bempty')]),
        ...(sec.footer ? [sec.footer(ctx)].filter(Boolean) : []));
      Board.ack(sec.id); this.navDots && this.navDots(); };
    sh = this.sheet(el('div', { class: 'title', text: Tr('📋 Доска заданий') }), el('div', { class: 'sub', text: Tr('Все поручения Мурграда. Сроков нет — бери, что нравится.') }), tabs, body,
      el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Закрыть'), onclick: () => { sh.close(); if (this.current === 'home') this.renderHome(); } })));
    sh.sh.classList.add('boardsheet'); draw(); return sh; },
  /** Карточка доски на «Доме»: сколько заданий и где новое. */
  boardBlock(){ const secs = Board.sections(); if (!secs.length) return null; const cnt = Board.counts(), lines = secs.map(s => [s, Board.items(s.id).length]).filter(x => x[1]);
    const fresh = Object.values(cnt).reduce((a, b) => a + b, 0);
    return el('button', { class: 'boardcard' + (fresh ? ' hasnew' : ''), onclick: () => { Sound.play('blip'); this.openBoard(); }, 'aria-label': Tr('Доска заданий') },
      el('span', { class: 'bpin', 'aria-hidden': 'true' }), el('span', { class: 'bi', text: '📋' }),
      el('span', { class: 'bt' }, el('b', { text: Tr('Доска заданий') + (fresh ? Tr(` · новое: {fresh}`, { fresh }) : '') }),
        el('small', { text: lines.length ? lines.map(([s, n]) => `${s.icon} ${s.name}: ${n}`).join(' · ') : Tr('Сейчас всё сделано. Новые поручения появятся сами.') }))); },
});
// плитка «Доска заданий» первой в сетке занятий города
(function(){ const rt = UI.renderTown;
  UI.renderTown = function(){ rt.call(this); const g = document.querySelector('#scr-town .w3list.tgrid'); if (!g || S.flags.tutorial < TUTORIAL.done || !Board.sections().length) return;
    const fresh = Object.keys(Board.counts()).length, n = Board.total();
    g.prepend(el('button', { class: 'w3row' + (fresh ? ' hot' : ''), onclick: () => this.openBoard() }, el('span', { class: 'w3i', text: '📋' }),
      el('span', { class: 'w3t' }, el('b', { text: Tr('Доска заданий') }), el('span', { class: 'muted', text: n ? Tr(`Поручений: {n}`, { n }) : Tr('Всё сделано') })))); };
})();
