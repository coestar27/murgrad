/* Блоки экрана «Разведение». Пункт 19: вынесено из ui/yadro-ui.js без изменений поведения. */
/* ===== Ядро 4: экран «Разведение» — не пустой: мечта, растущие котята, заказы на разведение, последний помёт ===== */
Object.assign(UI, {
  breedExtras: [], // этапы добавляют сюда свои блоки (функции → элемент или null); порядок — порядок добавления
  growBlock(){ const now = Date.now(), list = Cats.list().filter(c => c.home !== 'guest' && !Cats.isGrown(c)).sort((a, b) => a.grownAt - b.grownAt); if (!list.length) return null;
    return el('div', { class: 'box bxgrow' }, el('h3', { text: Tr(`Растут: {n}`, { n: list.length }) }), el('div', { class: 'bxlist' }, ...list.slice(0, 6).map(c => {
      const tot = Math.max(1, c.grownAt - (c.born || c.grownAt - 3600e3)), p = Math.max(0, Math.min(1, 1 - (c.grownAt - now) / tot)), m = Math.max(1, Math.ceil((c.grownAt - now) / 60000));
      return el('button', { class: 'bxkit', onclick: () => this.openCat(c.id) }, this.catArt(c, 'bxart'), el('b', { text: c.name }), el('small', { text: Tr(`ещё {m} мин`, { m }) }), el('i', { class: 'bxbar' }, el('span', { style: `transform:scaleX(${p.toFixed(3)})` }))); })),
      list.length > 6 ? el('p', { class: 'muted', text: Tr(`И ещё {a}.`, { a: list.length - 6 }) }) : null); },
  breedOrdersBlock(){ const os = Orders.visible().filter(o => o.type === 'breed'); if (!os.length) return null;
    return el('div', { class: 'box bxord' }, el('h3', { text: Tr('Заказы на разведение') }), ...os.map(o => el('div', { class: 'bxo' },
      el('div', { class: 'who', text: [o.from, o.building].filter(Boolean).join(' · ') }), el('div', { text: Tr('Нужен кот: ') + Orders.needText(o.need) }),
      typeof Dream !== 'undefined' ? el('button', { class: 'btn small alt', text: Tr('Сделать мечтой'), onclick: () => this.dreamFromNeed(o.need) }) : null))); },
  litterBlock(){ const day = Date.now() - 24 * 3600e3, list = Cats.list().filter(c => c.home !== 'guest' && Array.isArray(c.parents) && (c.born || 0) > day).sort((a, b) => b.born - a.born).slice(0, 4); if (!list.length) return null;
    return el('div', { class: 'box bxlit' }, el('h3', { text: Tr('Недавно родились') }), el('div', { class: 'bxlist' }, ...list.map(c => el('button', { class: 'bxkit', onclick: () => this.openCat(c.id) },
      this.catArt(c, 'bxart'), el('b', { text: c.name }), el('small', { class: 'bxr ' + playerView(c).rarity.tier, text: playerView(c).rarity.name }))))); },
});
UI.breedExtras.push(() => UI.growBlock(), () => UI.breedOrdersBlock(), () => UI.litterBlock());
(function(){ const rb = UI.renderBreed.bind(UI);
  UI.renderBreed = function(){ rb(); const s = $('#scr-breed'); if (!s || Breeding.tutorialActive()) return; for (const f of this.breedExtras){ try { const n = f(); if (n) s.append(n); } catch (e) {} } };
  setInterval(() => { try { if (UI._ready && UI.current === 'breed' && !document.hidden && !document.querySelector('.sheet')){ const g = document.querySelector('#scr-breed .bxgrow'), n = UI.growBlock(); if (g && n) g.replaceWith(n); else if (g) UI.renderBreed(); } } catch (e) {} }, 30000);
})();
