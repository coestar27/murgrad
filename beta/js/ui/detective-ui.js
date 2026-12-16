/* Детектив генов — подписи. Пункт 19: вынесено из ui/yadro-ui.js без изменений поведения. */
/* ===== Ядро 7: детектив генов — подписи в блокноте и в окне догадки ===== */
(function(){ const np = UI.notebookPicker, on = UI.openNotebook;
  UI.notebookPicker = function(cat, gid){ const r = np.call(this, cat, gid), sub = r && r.sh && r.sh.querySelector('.sub'); if (!sub) return r;
    const cur = Cats.hypo(cat, gid), D = BALANCE.core.detective, txt = cur && cur.c === 1 ? '🔍 Это уже дело детектива — подтвердится котятами или у ветеринара.'
      : Detective.canCase(cat, gid) ? `🔍 Догадка станет делом детектива (свободно ${Detective.free()} из ${D.slots}). Подтвердят котята — +${BALANCE.xp.per.detective} опыта, ветеринар — +${BALANCE.xp.per.detectiveVet}.`
      : Detective.free() ? 'Эту догадку можно записать как заметку (делом она уже не станет).' : `Все ${D.slots} дела заняты — догадка будет просто заметкой, пока одно не раскроется.`;
    sub.after(el('div', { class: 'detline', text: txt })); return r; };
  UI.openNotebook = function(){ const r = on.call(this), sub = r && r.sh && r.sh.querySelector('.sub'); if (sub) sub.after(el('div', { class: 'detline',
      text: `🔍 Дела детектива: открыто ${Detective.open()} из ${BALANCE.core.detective.slots}, раскрыто ${Detective.st().n}. Награда — только когда догадку подтвердят котята или ветеринар.` }));
    return r; };
})();
