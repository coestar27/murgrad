/* Украшения города: картинки и окно. Пункт 19: вынесено из ui/wave5-ui.js без изменений поведения. */
/** Украшение города на карте (x, y — точка опоры на земле). ny — зимний вид (шапки снега). */
function TDECOR_ART(id, x, y, ny){ const O = THEME.outline, st = `stroke="${O}" stroke-width="2.4" stroke-linejoin="round"`, sn = ny ? '#FFFFFF' : null;
  const g = inner => `<g transform="translate(${x} ${y})">${Art.contact(0, 2, 22, 5, .7)}${inner}</g>`;
  switch (id){
    case 'flowerbed': return g(`<ellipse cx="0" cy="-4" rx="22" ry="9" fill="#8A5A3B" ${st}/><ellipse cx="0" cy="-6" rx="18" ry="6" fill="#6B4430"/>` +
      (ny ? `<ellipse cx="0" cy="-8" rx="18" ry="5" fill="${sn}"/>` : [[-11, -10, '#E86A86'], [-3, -14, '#F5C04A'], [6, -11, '#FFFFFF'], [13, -8, '#C9B8F0'], [-15, -6, '#F5C04A']].map(([a, b, c]) => `<path d="M${a} ${b + 6} v-6" stroke="#4E9A5A" stroke-width="2"/><circle cx="${a}" cy="${b}" r="4" fill="${c}" stroke="${O}" stroke-width="1.4"/><circle cx="${a}" cy="${b}" r="1.4" fill="#F08A4B"/>`).join('')));
    case 'bench': return g(`<path d="M-18 -4 v8 M18 -4 v8" ${st}/><rect x="-22" y="-10" width="44" height="7" rx="2" fill="#C98A4B" ${st}/><rect x="-22" y="-24" width="44" height="8" rx="2" fill="#B3773F" ${st}/><path d="M-16 -16 v6 M16 -16 v6" ${st}/><path d="M-20 -22 h40" stroke="#fff" stroke-width="1.5" opacity=".35"/>` + (sn ? `<rect x="-21" y="-27" width="42" height="4" rx="2" fill="${sn}"/>` : ''));
    case 'lantern': return g(`<rect x="-2.5" y="-44" width="5" height="44" fill="#3A3048" ${st}/><path d="M-8 -44 h16 l-3 -12 h-10 z" fill="#F5C04A" ${st}/><path d="M-9 -56 h18 l-9 -6 z" fill="#3A3048" ${st}/><rect x="-5" y="-52" width="10" height="6" fill="#FFF6D0" opacity=".8"/>` + (sn ? `<path d="M-9 -57 q9 -8 18 0 z" fill="${sn}"/>` : ''));
    case 'garland': return g(`<path d="M-26 -2 v-34 M26 -2 v-34" ${st}/><path d="M-26 -34 q26 16 52 0" fill="none" stroke="${O}" stroke-width="1.6"/>` + [-18, -9, 0, 9, 18].map((a, i) => { const yy = -34 + 8 * (1 - (a / 26) ** 2) * 1.5; return `<path d="M${a - 4} ${yy} l4 8 l4 -8 z" fill="${['#E86A86', '#F5C04A', '#8FC9E8', '#7FCB8F', '#C9B8F0'][i]}" stroke="${O}" stroke-width="1.2"/>`; }).join(''));
    case 'birdhouse': return g(`<rect x="-2" y="-40" width="4" height="40" fill="#8A5A3B" ${st}/><rect x="-10" y="-58" width="20" height="18" fill="#8FC9E8" ${st}/><path d="M-13 -57 l13 -11 l13 11 z" fill="#E2453C" ${st}/><circle cx="0" cy="-50" r="3.4" fill="${O}"/><path d="M-4 -43 h8" ${st}/>` + (sn ? `<path d="M-13 -58 l13 -11 l13 11 q-13 -4 -26 0z" fill="${sn}"/>` : ''));
    case 'fountain2': return g(`<ellipse cx="0" cy="-4" rx="20" ry="8" fill="#B9C6DC" ${st}/><ellipse cx="0" cy="-6" rx="15" ry="5" fill="${ny ? '#E6F2FA' : '#8FC9E8'}"/><rect x="-3" y="-26" width="6" height="20" fill="#B9C6DC" ${st}/><ellipse cx="0" cy="-27" rx="9" ry="4" fill="#B9C6DC" ${st}/>` + (ny ? '' : `<path d="M0 -30 q-6 -8 -10 2 M0 -30 q6 -8 10 2" fill="none" stroke="#8FC9E8" stroke-width="2.4" stroke-linecap="round"/>`));
  } return ''; }

Object.assign(UI, {
  /* ---------- Украшения города ---------- */
  openTownDecor(){ let sh, pick = null; const map = el('div', { class: 'tdmap' }), list = el('div', { class: 'shop' }), hint = el('div', { class: 'sub' });
    const draw = () => { const at = TownDecor.st().at;
      hint.textContent = pick ? Tr(`Выбрано: {a}. Нажми на свободное место (кружок).`, { a: TDECOR[pick].name }) : Tr('Выбери украшение, потом место на карте. Нажми на поставленное украшение, чтобы убрать его.');
      map.innerHTML = W5Art.scheme(); map.append(...TDECOR_SPOTS.map(([x, y], k) => { const id = at[k]; const b = el('button', { class: 'tdspot' + (id ? ' on' : '') + (pick && !id ? ' free' : ''), style: `left:${(x / 720 * 100).toFixed(1)}%;top:${((y - 220) / 480 * 100).toFixed(1)}%`, title: id ? TDECOR[id].name : Tr('Свободно'), onclick: () => {
          if (id){ if (TownDecor.remove(k).ok){ Sound.play('soft'); this.toast(Tr(`{a} убрано.`, { a: TDECOR[id].name })); draw(); } return; }
          if (!pick) return this.toast(Tr('Сначала выбери украшение ниже.')); const r = TownDecor.buy(pick, k); if (r.error){ Sound.play('soft'); return this.toast(r.error); } Sound.play('coin'); this.toast(Tr(`{a} — на месте! Посмотри в городе.`, { a: TDECOR[pick].name })); pick = null; draw(); } });
        if (id) b.innerHTML = `<svg viewBox="-30 -70 60 76" xmlns="http://www.w3.org/2000/svg">${TDECOR_ART(id, 0, 0, Holiday.look())}</svg>`; return b; }));
      list.replaceChildren(...Object.entries(TDECOR).map(([id, T]) => { const a = el('div'); a.innerHTML = `<svg viewBox="-32 -72 64 80" xmlns="http://www.w3.org/2000/svg">${TDECOR_ART(id, 0, 0, false)}</svg>`;
        return el('div', { class: 'it' + (pick === id ? ' sel' : '') }, a, el('div', { class: 'nm', text: T.name }), el('div', { class: 'd', text: T.desc }), el('button', { class: 'btn small' + (pick === id ? '' : ' alt'), text: `${pick === id ? Tr('Выбрано') : Tr('Выбрать')} · ${T.price}`, onclick: () => { pick = pick === id ? null : id; Sound.play('blip'); draw(); } })); })); };
    draw(); sh = this.sheet(el('div', { class: 'title', text: Tr('Украсить город') }), el('div', { class: 'muted', text: Tr('Только для красоты: никаких бонусов и обязательств. Убрать можно в любой момент (монеты не возвращаются).') }), hint, map, list,
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Готово'), onclick: () => { sh.close(); if (this.current === 'town') this.show('town'); } }))); },

});
