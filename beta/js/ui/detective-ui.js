/* Детектив генов — подписи. Пункт 19: вынесено из ui/yadro-ui.js без изменений поведения. */
/* ===== Ядро 7: детектив генов — подписи в блокноте и в окне догадки ===== */
(function(){ const np = UI.notebookPicker, on = UI.openNotebook;
  UI.notebookPicker = function(cat, gid){ const r = np.call(this, cat, gid), sub = r && r.sh && r.sh.querySelector('.sub'); if (!sub) return r;
    const cur = Cats.hypo(cat, gid), D = BALANCE.core.detective, txt = cur && cur.c === 1 ? Tr('🔍 Это уже дело детектива — подтвердится котятами или у ветеринара.')
      : Detective.canCase(cat, gid) ? Tr(`🔍 Догадка станет делом детектива (свободно {a} из {slots}). Подтвердят котята — +{detective} опыта, ветеринар — +{detectiveVet}.`, { a: Detective.free(), slots: D.slots, detective: BALANCE.xp.per.detective, detectiveVet: BALANCE.xp.per.detectiveVet })
      : Detective.free() ? Tr('Эту догадку можно записать как заметку (делом она уже не станет).') : Tr(`Все {slots} дела заняты — догадка будет просто заметкой, пока одно не раскроется.`, { slots: D.slots });
    sub.after(el('div', { class: 'detline', text: txt })); return r; };
  UI.openNotebook = function(){ const r = on.call(this), sub = r && r.sh && r.sh.querySelector('.sub'); if (sub) sub.after(el('div', { class: 'detline',
      text: Tr(`🔍 Дела детектива: открыто {a} из {slots}, раскрыто {n}. Награда — только когда догадку подтвердят котята или ветеринар.`, { a: Detective.open(), slots: BALANCE.core.detective.slots, n: Detective.st().n }) }));
    return r; };
})();
