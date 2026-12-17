/* Пункт 15: перестройка экранов. «Город» — занятия компактной сеткой значков сразу под картой (кнопки и замки прежние, меняется только раскладка). */
(function(){ const orig = UI.renderTown;
  UI.renderTown = function(){ orig.call(this); const s = $('#scr-town'); if (!s) return;
    const list = s.querySelector(':scope > .w3list'), h = list && list.previousElementSibling, note = s.querySelector(':scope > .townmap + p, :scope > .townmap + .tsign + p') || s.querySelector(':scope > .townmap');
    if (!list || !note) return; list.classList.add('tgrid'); if (h && h.tagName === 'H2'){ h.textContent = Tr('Чем заняться'); note.after(h, list); } else note.after(list); };
})();
