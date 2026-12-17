/* Пункт 26: «Поручения» — карточки на доске, панель фотоохоты в фото-ателье, реставрация в музее (3×3 кусочка, нажатие поворачивает).
   SVG — только из кода игры, поворот кусочков — CSS transform. Тексты — textContent. */
Object.assign(UI, {
  errandCard(it, ctx){
    if (it.photo){ const t = it.photo; return el('div', { class: 'order errcard' }, el('div', { class: 'who', text: Tr(`{from} · 📸 Фотоохота`, { from: t.from }) }), el('div', { class: 'txt', text: Tr(`Нужен снимок: «{name}».`, { name: t.name }) }),
      el('div', { class: 'row', style: 'justify-content:flex-start' }, el('button', { class: 'btn small', text: Tr('В фото-ателье'), onclick: () => { ctx && ctx.close(); this.openPhoto(); } }), el('span', { class: 'muted', text: `  +${Errands.B().photo} 🪙` }))); }
    if (it.cook){ const o = it.cook, R = RECIPES[o.r], can = Garden.canCook(o.r), need = Object.entries(R.need).map(([k, n]) => `${k === 'fish' ? Tr('рыба') : PLANTS[k].name.toLowerCase()} ${Garden.have(k)}/${n}`).join(', ');
      return el('div', { class: 'order errcard' }, el('div', { class: 'who', text: Tr(`{from} · 🍲 Заказ на кухню`, { from: o.from }) }), el('div', { class: 'txt', text: `${R.name}. ${o.text}` }), el('div', { class: 'muted', text: Tr(`Продукты: {need}. Кот-гурман приготовит шедевр.`, { need }) }),
        el('div', { class: 'row', style: 'justify-content:flex-start' }, el('button', { class: 'btn small' + (can ? '' : ' alt'), text: can ? Tr('Отдать блюдо') : Tr('Не хватает продуктов'), onclick: () => { if (!can){ Sound.play('soft'); return this.toast(Tr('Продукты растут в саду, рыба — на рыбалке. Заказ подождёт.')); } ctx && ctx.close(); this.cookGive(o); } }),
          el('span', { class: 'muted', text: `  +${Errands.cookPay(o)} 🪙` }))); }
    const m = it.museum; return el('div', { class: 'order errcard' }, el('div', { class: 'who', text: Tr('🏺 Музей Мурграда · реставрация') }), el('div', { class: 'txt', text: `${m.name}. ${m.text}` }),
      el('div', { class: 'row', style: 'justify-content:flex-start' }, el('button', { class: 'btn small', text: Tr('Собрать из обломков'), onclick: () => { ctx && ctx.close(); this.openRestore(m); } }), el('span', { class: 'muted', text: `  +${Errands.B().museum} 🪙` }))); },
  errandsFooter(){ const m = Errands.museumNext(), done = PHOTO_TASKS.filter(t => Errands.got('photo', t.id)).length;
    return el('div', { class: 'muted', style: 'margin-top:6px' , text: Tr(`Фотоохота: {done} из {n}. Обломков для музея: {a}`, { done, n: PHOTO_TASKS.length, a: Errands.frag() }) + (m ? Tr(` — следующая вещь «{name}» (нужно {need}). Обломки находят в экспедициях.`, { name: m.name, need: m.need }) : Tr('. Все вещи музея собраны!')) }); },
  /** Кто готовит: любой взрослый кот; гурман (видимая причуда) — шедевр. */
  cookGive(o){ const list = Cats.adults().filter(c => c.home !== 'guest' && !Cats.busy(c)), go = id => { const r = Errands.cookGive(o.id, id); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
      Sound.play('coin'); this.updateCoins && this.updateCoins(); this.toast(r.master ? Tr(`Шедевр! {dish} удался на славу: +{a} и угощение.`, { dish: r.dish, a: nw(r.coins, 'монета', 'монеты', 'монет') }) : Tr(`{dish} — готово! +{a}.`, { dish: r.dish, a: nw(r.coins, 'монета', 'монеты', 'монет') })); this.navDots && this.navDots(); };
    if (!list.length) return go(null); this.pickCat(Tr('Кто поможет готовить? Гурман — кот с причудой «обожает рыбу» или «ест только из красивой миски»'), list, go); },
  /** Рисунок старинной вещи 300×300 — разный для каждой. */
  museumArt(id){ const O = THEME.outline, bg = `<rect width="300" height="300" fill="#F3E6CC"/><rect x="8" y="8" width="284" height="284" rx="18" fill="none" stroke="#E2D2B4" stroke-width="6"/>`;
    const art = {
      mu_vase: `<path d="M110 50 h80 l-10 40 q60 40 40 120 q-20 50 -70 50 q-50 0 -70 -50 q-20 -80 40 -120 z" fill="#5B8FD9" stroke="${O}" stroke-width="5"/><path d="M80 170 q70 30 140 0" stroke="#F5C04A" stroke-width="10" fill="none"/><circle cx="150" cy="130" r="22" fill="#FFFFFF" stroke="${O}" stroke-width="4"/><path d="M138 126 l6 -10 l6 10 M150 126 l6 -10 l6 10" stroke="${O}" stroke-width="3" fill="none"/>`,
      mu_sun: `<circle cx="150" cy="150" r="70" fill="#F5C04A" stroke="${O}" stroke-width="5"/>` + Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, x = 150 + Math.cos(a) * 105, y = 150 + Math.sin(a) * 105; return `<path d="M${(150 + Math.cos(a) * 78).toFixed(0)} ${(150 + Math.sin(a) * 78).toFixed(0)} L${x.toFixed(0)} ${y.toFixed(0)}" stroke="#F08A4B" stroke-width="12" stroke-linecap="round"/>`; }).join('') + `<circle cx="125" cy="140" r="8" fill="${O}"/><circle cx="175" cy="140" r="8" fill="${O}"/><path d="M130 175 q20 18 40 0 M100 165 h-30 M200 165 h30" stroke="${O}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
      mu_map: `<path d="M40 60 l70 -20 l80 20 l70 -20 v200 l-70 20 l-80 -20 l-70 20 z" fill="#F7E6C4" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="M110 40 v200 M190 60 v200" stroke="#D2B48C" stroke-width="4"/><path d="M60 200 q60 -40 120 -10 t80 -50" stroke="#5B8FD9" stroke-width="10" fill="none"/>` + [[90, 110], [150, 90], [210, 140]].map(([x, y]) => `<rect x="${x - 12}" y="${y - 12}" width="24" height="20" fill="#E86A86" stroke="${O}" stroke-width="3"/><path d="M${x - 15} ${y - 10} l15 -12 l15 12" fill="#8A5A3C" stroke="${O}" stroke-width="3"/>`).join('') + `<path d="M230 210 l10 -20 l10 20 l-10 -6 z" fill="${O}"/>`,
      mu_clock: `<circle cx="150" cy="150" r="110" fill="#FFF6D0" stroke="${O}" stroke-width="6"/><circle cx="150" cy="150" r="95" fill="none" stroke="#C98A1B" stroke-width="4"/>` + Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, x = 150 + Math.cos(a) * 78, y = 150 + Math.sin(a) * 78; return `<path transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${i * 30})" d="M-9 0 q6 -6 12 0 q-6 6 -12 0 z M3 0 l6 -5 v10 z" fill="#5B8FD9" stroke="${O}" stroke-width="1.5"/>`; }).join('') + `<path d="M150 150 L150 85 M150 150 L195 170" stroke="${O}" stroke-width="7" stroke-linecap="round"/><circle cx="150" cy="150" r="8" fill="#E86A86" stroke="${O}" stroke-width="3"/>`,
      mu_vane: `<path d="M150 270 V120" stroke="${O}" stroke-width="7"/><path d="M110 250 h80" stroke="${O}" stroke-width="6"/><path d="M60 110 q60 -60 140 0 q-80 60 -140 0 z M200 110 l50 -40 v80 z" fill="#C98A4B" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><circle cx="95" cy="104" r="7" fill="${O}"/><path d="M120 95 q12 15 0 30 M145 92 q12 18 0 36" stroke="#8A5A2E" stroke-width="4" fill="none"/><text x="150" y="225" text-anchor="middle" font-size="26" font-weight="900" fill="${O}" font-family="sans-serif">${Tr(`С`)}</text>`,
      mu_teapot: `<ellipse cx="150" cy="180" rx="90" ry="70" fill="#E86A86" stroke="${O}" stroke-width="5"/><path d="M240 160 q50 -10 40 -50" stroke="${O}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M60 150 q-40 0 -40 40 q0 30 40 30" stroke="${O}" stroke-width="10" fill="none"/><rect x="115" y="96" width="70" height="24" rx="10" fill="#F5C04A" stroke="${O}" stroke-width="5"/><circle cx="150" cy="88" r="12" fill="#F5C04A" stroke="${O}" stroke-width="4"/><path d="M90 190 q60 30 120 0" stroke="#FFFFFF" stroke-width="8" fill="none"/>`,
    }[id] || '';
    return bg + art; },
  openRestore(m){ if (Errands.museumNext() !== m || Errands.frag() < m.need) return this.toast(Tr(`Нужно обломков: {need}. Их находят в экспедициях.`, { need: m.need }));
    let sh; const tiles = Errands.shuffle(), art = this.museumArt(m.id), grid = el('div', { class: 'mugrid' }), info = el('div', { class: 'muted' });
    const cells = tiles.map((r, i) => { const x = (i % 3) * 100, y = ((i / 3) | 0) * 100, c = el('button', { class: 'mutile', 'aria-label': Tr('Кусочек ') + (i + 1) });
      c.innerHTML = `<svg viewBox="${x} ${y} 100 100" xmlns="http://www.w3.org/2000/svg">${art}</svg>`; c.style.transform = `rotate(${r * 90}deg)`;
      c.onclick = () => { if (!tiles.some(t => t % 4)) return; tiles[i] = (tiles[i] + 1) % 4; c.style.transform = `rotate(${tiles[i] * 90}deg)`; Sound.play('blip'); check(); }; return c; });
    grid.append(...cells);
    const check = () => { const left = tiles.filter(t => t % 4).length; info.textContent = left ? Tr(`Кусочков не на месте: {left}. Нажимай — кусочек повернётся.`, { left }) : '';
      if (left) return; const r = Errands.restore(m.id, tiles); if (r.error) return this.toast(r.error);
      Sound.play('fanfare'); FX.burst(innerWidth / 2, innerHeight / 3, 22); this.updateCoins && this.updateCoins(); grid.classList.add('done');
      sh.sh.append(el('div', { class: 'box', style: 'text-align:center' }, el('h3', { text: Tr(`{name} — в музее!`, { name: m.name }) }), el('p', { text: `${m.text} +${nw(r.coins, 'монета', 'монеты', 'монет')}.` }))); };
    sh = this.sheet(el('div', { class: 'title', text: `🏺 ${m.name}` }), el('div', { class: 'sub', text: Tr('Обломки на столе реставратора. Поверни каждый кусочек как надо — и вещь займёт место в музее.') }), grid, info,
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Закрыть'), onclick: () => sh.close() })));
    check(); return { sh, tiles, cells }; },
});
// фото-ателье: панель фотоохоты обновляется вместе с кадром
(function(){ const sc = PHOTO.scene.bind(PHOTO), op = UI.openPhoto;
  let panel = null, lastP = null, queued = false;
  const refresh = () => { queued = false; if (!panel || !panel.isConnected || !lastP) return; const left = PHOTO_TASKS.filter(t => !Errands.got('photo', t.id)), m = Errands.photoMatches(lastP);
    panel.replaceChildren(...[el('b', { text: Tr(`📸 Фотоохота · {a} из {n}`, { a: PHOTO_TASKS.length - left.length, n: PHOTO_TASKS.length }) }),
      left.length ? el('div', { class: 'muted', text: left.map(t => (m.includes(t) ? '✓ ' : '○ ') + t.name).join(' · ') }) : el('div', { class: 'muted', text: Tr('Все задания фотоохоты выполнены!') }),
      m.length ? el('button', { class: 'btn small', text: Tr(`Отдать снимок (+{a} 🪙)`, { a: m.length * Errands.B().photo }), onclick: () => { const r = Errands.photoSubmit(lastP); if (r.error) return UI.toast(r.error);
        Sound.play('coin'); UI.updateCoins && UI.updateCoins(); UI.toast(Tr(`Снимок «{a}» принят! +{b}.`, { a: r.tasks.map(t => t.name).join('», «'), b: nw(r.coins, 'монета', 'монеты', 'монет') })); UI.navDots && UI.navDots(); refresh(); } }) : null].filter(Boolean)); }; // полировка H: без пустой кнопки replaceChildren писал «null»
  PHOTO.scene = function(P){ lastP = P; if (!queued){ queued = true; queueMicrotask(refresh); } return sc(P); };
  UI.openPhoto = function(){ const r = op.apply(this, arguments); const sh = [...document.querySelectorAll('.sheet')].pop(), pic = sh && sh.querySelector('.phview');
    if (pic){ panel = el('div', { class: 'phrow phhunt' }); pic.after(panel); refresh(); } return r; };
})();
