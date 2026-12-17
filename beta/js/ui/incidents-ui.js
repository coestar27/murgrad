/* Пункт 23: «Происшествия» — значок «!» на карте города, окно происшествия, карточка на доске. SVG — из кода, анимация — только transform (CSS). */
Object.assign(UI, {
  incidentCard(x, ctx){ const list = Incident.cats(x), need = Object.keys(x.need).length ? Orders.needText(x.need) : Tr('любой');
    return el('div', { class: 'order inccard' }, el('div', { class: 'who', text: `${x.from} · ❗ ${x.name}` }), el('div', { class: 'txt', text: x.text }),
      el('div', { class: 'muted', text: Tr(`Нужен кот: {need}. Награда: +{a} 🪙`, { need, a: Incident.reward(x) }) }),
      el('div', { class: 'row', style: 'justify-content:flex-start' },
        el('button', { class: 'btn small' + (list.length ? '' : ' alt'), text: list.length ? Tr('Помочь') : Tr('Нет подходящего кота'), onclick: () => { ctx && ctx.close(); this.incidentGo(x); } }),
        el('button', { class: 'btn small alt', text: Tr('На карте'), onclick: () => { ctx && ctx.close(); this.incidentShow(x); } }))); },
  /** Выбрать кота и помочь. */
  incidentGo(x){ const list = Incident.cats(x), need = Object.keys(x.need).length ? Orders.needText(x.need) : Tr('любой');
    if (!list.length){ Sound.play('soft'); return this.toast(Tr(`Нужен кот: {need}. Происшествие подождёт — торопиться некуда.`, { need })); }
    this.pickCat(Tr(`{name}: кто поможет?`, { name: x.name }), list, id => { const r = Incident.solve(id); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
      Sound.play('coin'); this.updateCoins && this.updateCoins(); document.querySelectorAll('.tspr.incident').forEach(n => n.remove()); this.navDots && this.navDots();
      const ph = Town.raining() ? 'rain' : Town.phase(); this.incidentScene = this.nightScene({ name: x.name, when: ph }, Cats.get(id), r, Tr(`{from} благодарит. Следующее происшествие — не раньше, чем через {a}.`, { from: x.from, a: nw(Incident.B().everyMin, 'минуту', 'минуты', 'минут') })); }); },
  /** Окно при нажатии на значок на карте. */
  openIncident(x){ let sh; sh = this.sheet(el('div', { class: 'title', text: `❗ ${x.name}` }), this.incidentCard(x, { close: () => sh.close() }),
    el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Позже'), onclick: () => sh.close() }))); return sh; },
  /** Перейти в город и подвести карту к происшествию. */
  incidentShow(x){ this.townPos = [Math.max(0, x.at[0] - 180), Math.max(0, x.at[1] - 200)]; this.show('town');
    setTimeout(() => { const n = document.querySelector('.tspr.incident'); if (n){ n.classList.add('ping'); setTimeout(() => n.classList.remove('ping'), 1600); } }, 400); },
  /** Значок на карте: булавка с «!», мягко покачивается (CSS transform). */
  incidentMark(wrap){ const spr = wrap && wrap.querySelector('.tsprites'); if (!spr) return null; const x = Incident.current(); const old = spr.querySelector('.tspr.incident');
    if (!x){ if (old) old.remove(); return null; } if (old && old.dataset.i === x.id) return old; if (old) old.remove();
    const O = THEME.outline, [px, py] = x.at, tmp = document.createElement('div');
    tmp.innerHTML = `<svg class="tspr incident" data-i="${x.id}" viewBox="-22 -50 44 54" width="44" height="54" xmlns="http://www.w3.org/2000/svg" style="transform:translate(${px - 22}px,${py - 50}px)">` +
      `<ellipse cx="0" cy="1" rx="9" ry="3" fill="${O}" opacity=".22"/><g class="ibob"><path d="M0 -4 C-14 -18 -16 -26 -16 -32 A16 16 0 0 1 16 -32 C16 -26 14 -18 0 -4 Z" fill="#E86A86" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>` +
      `<path d="M-9 -38 A10 10 0 0 1 -2 -44" stroke="#F7B5C6" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M0 -42 V-29" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/><circle cx="0" cy="-22" r="2.6" fill="#FFFFFF"/></g></svg>`;
    const node = tmp.firstElementChild; node.addEventListener('click', e => { e.stopPropagation(); Sound.play('blip'); this.openIncident(x); }); spr.append(node); return node; },
});
// город: значок происшествия на карте; раз в 20 секунд проверяем, не появилось ли новое (пока карта на экране)
(function(){ const rt = UI.renderTown;
  UI.renderTown = function(){ const r = rt.apply(this, arguments); const wrap = document.querySelector('#scr-town .townmap'); if (!wrap) return r;
    this.incidentMark(wrap); clearInterval(this._incT); this._incT = setInterval(() => { if (!wrap.isConnected){ clearInterval(this._incT); return; } if (!document.hidden && this.current === 'town') this.incidentMark(wrap); }, 20000);
    return r; };
})();
