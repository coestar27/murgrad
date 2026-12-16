/* Замки города — экраны. Пункт 19: вынесено из ui/yadro-ui.js без изменений поведения. */
/* ===== Ядро 9: постепенное открытие города — замки на строках «Приключений», казино, «Новое место открыто!» ===== */
(function(){ const wt = UI.w3Town, ob = UI.openBuilding, lu = UI.levelUp, rt = UI.renderTown;
  const lockMsg = id => `${CityGate.NAMES[id]} откроется на ${CityGate.level(id)}-м уровне династии. Опыт дают котята, заказы, открытия и мини-игры.`;
  UI.w3Town = function(){ const out = wt.call(this); if (!CityGate.on()) return out;
    for (const node of out){ if (!node || !node.querySelectorAll) continue;
      node.querySelectorAll('.w3row').forEach(row => { const ic = row.querySelector('.w3i'), id = ic && CityGate.ICONS[ic.textContent.trim()]; if (!id) return;
        if (!CityGate.open(id)){ const nr = el('button', { class: 'w3row locked', onclick: () => { Sound.play('soft'); this.toast(lockMsg(id)); } }, el('span', { class: 'w3i', text: '🔒' }),
            el('span', { class: 'w3t' }, el('b', { text: CityGate.NAMES[id].replace(/^\S+\s/, '') }), el('span', { class: 'muted', text: `Откроется на ${CityGate.level(id)}-м уровне династии.` })));
          row.replaceWith(nr); }
        else if ((S.cg.n || []).includes(id)){ row.classList.add('hot'); const b = row.querySelector('b'); if (b) b.append(el('span', { class: 'newtag', text: 'новое' })); row.addEventListener('click', () => CityGate.seen(id), true); } }); }
    return out; };
  UI.openBuilding = function(b){ if (b === 'casino' && !CityGate.open('casino')){ Sound.play('soft'); return this.toast(lockMsg('casino')); } if (b === 'casino') CityGate.seen('casino'); return ob.call(this, b); };
  UI.levelUp = function(L){ const r = lu.apply(this, arguments), f = CityGate.announce();
    if (f.length && this.queueCel) this.queueCel(() => { Sound.play('chime'); return FX.celebrate(f.length > 1 ? 'Новые места открыты!' : 'Новое место открыто!', f.map(id => CityGate.NAMES[id]).join(', ') + ' — загляни в «Город».', 'big'); });
    return r; };
  UI.renderTown = function(){ CityGate.announce(); return rt.apply(this, arguments); };
})();
