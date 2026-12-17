/* Экраны сада и кухни. Пункт 19: вынесено из ui/wave5-ui.js без изменений поведения. */
/* Этап 5 (ночь 16.12): экраны волны 5 — сад, кухня, украшения города, фото-ателье. Всё рисуется кодом (SVG) в стиле Art, без фильтров. */
const W5Art = {
  /** Грядка: стадия 0 — бугорок, 1 — росток, 2 — кустик, 3 — созрело (цветок или плод цветом растения). */
  bed(p, stage, watered){ const O = THEME.outline, P = PLANTS[p] || {}, c = P.c || '#7FCB8F';
    let s = `<svg viewBox="0 0 80 70" xmlns="http://www.w3.org/2000/svg">${Art.contact(40, 58, 34, 7, .6)}<path d="M6 52 q34 -14 68 0 v6 q-34 10 -68 0 z" fill="${watered ? '#6B4430' : '#8A5A3B'}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/><path d="M14 52 q4 -3 8 0 M34 50 q4 -3 8 0 M54 52 q4 -3 8 0" stroke="#5A3A28" stroke-width="2" fill="none"/>`;
    if (!p) return s + '</svg>';
    if (stage >= 1) s += `<path d="M40 50 V${stage >= 2 ? 26 : 38}" stroke="#4E9A5A" stroke-width="3.4" stroke-linecap="round"/><path d="M40 44 q-11 -2 -14 -10 q11 0 14 8 M40 40 q11 -2 14 -10 q-11 0 -14 8" fill="#7FCB8F" stroke="${O}" stroke-width="1.8"/>`;
    else s += `<ellipse cx="40" cy="48" rx="7" ry="3" fill="#5A3A28"/>`;
    if (stage >= 2) s += `<path d="M40 34 q-13 -2 -16 -12 q13 0 16 9 M40 30 q13 -2 16 -12 q-13 0 -16 9" fill="#5FBF9A" stroke="${O}" stroke-width="1.8"/>`;
    if (stage >= 3){ if (p === 'pumpkin') s += `<ellipse cx="40" cy="44" rx="17" ry="11" fill="${c}" stroke="${O}" stroke-width="2.4"/><path d="M33 36 q-3 8 0 16 M47 36 q3 8 0 16" stroke="${O}" stroke-width="1.6" fill="none" opacity=".5"/><path d="M38 34 q2 -5 5 -6" stroke="#4E9A5A" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M30 40 q4 -4 10 -4" stroke="#fff" stroke-width="2" fill="none" opacity=".45"/>`;
      else if (p === 'strawberry') s += [[30, 34], [50, 30], [42, 22]].map(([a, b]) => `<path d="M${a - 5} ${b} q5 -3 10 0 q-1 9 -5 11 q-4 -2 -5 -11 z" fill="${c}" stroke="${O}" stroke-width="1.6"/><path d="M${a - 3} ${b - 1} l3 -3 l3 3" fill="#4E9A5A"/>`).join('');
      else if (p === 'sunflower') s += `<path d="M40 26 V12" stroke="#4E9A5A" stroke-width="3"/>` + Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return `<ellipse cx="${(40 + Math.cos(a) * 9).toFixed(1)}" cy="${(10 + Math.sin(a) * 9).toFixed(1)}" rx="5" ry="3" transform="rotate(${i * 36} ${(40 + Math.cos(a) * 9).toFixed(1)} ${(10 + Math.sin(a) * 9).toFixed(1)})" fill="${c}" stroke="${O}" stroke-width="1.2"/>`; }).join('') + `<circle cx="40" cy="10" r="6" fill="#8A5A3B" stroke="${O}" stroke-width="1.6"/>`;
      else s += [[30, 22], [50, 20], [40, 14]].map(([a, b]) => `<g>${[0, 72, 144, 216, 288].map(r => `<ellipse cx="${a}" cy="${b - 4}" rx="2.6" ry="4" fill="${c}" stroke="${O}" stroke-width="1" transform="rotate(${r} ${a} ${b})"/>`).join('')}<circle cx="${a}" cy="${b}" r="2.4" fill="#F5C04A"/></g>`).join('');
      s += `<path d="M18 16 l2 -4 l2 4 l-2 4 z M62 12 l2 -4 l2 4 l-2 4 z" fill="#FFF6D0" class="tw tw1"/>`; }
    if (watered && stage < 3) s += `<path d="M62 30 q3 5 0 7 q-3 -2 0 -7 z M68 38 q2.4 4 0 5.4 q-2.4 -1.4 0 -5.4 z" fill="#8FC9E8" stroke="${O}" stroke-width="1"/>`;
    return s + '</svg>'; },
  /** Упрощённая схема западной половины города (y 220…700) для выбора места украшения. */
  scheme(){ const O = THEME.outline, t = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="20" font-weight="800" fill="#2B1F35" font-family="sans-serif">${s}</text>`;
    return `<svg viewBox="0 220 720 480" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="220" width="720" height="480" fill="#E8DCC4"/>` +
      `<rect x="240" y="230" width="215" height="190" rx="14" fill="#BFE3B0" stroke="${O}" stroke-width="3"/><circle cx="345" cy="325" r="42" fill="#8FC9E8" stroke="${O}" stroke-width="3"/>` +
      `<rect x="470" y="230" width="240" height="190" rx="14" fill="#F5D7A8" stroke="${O}" stroke-width="3"/><rect x="10" y="230" width="215" height="190" rx="14" fill="#F2C98A" stroke="${O}" stroke-width="3" opacity=".6"/>` +
      `<rect x="0" y="470" width="720" height="160" fill="#D9C9E8" opacity=".7"/><rect x="0" y="630" width="720" height="40" fill="#F5D7A8"/><rect x="0" y="668" width="720" height="40" fill="#8FC9E8"/>` +
      t(345, 412, Tr('Парк')) + t(590, 270, Tr('Рынок')) + t(118, 330, Tr('Кошатник')) + t(360, 560, Tr('Улица мастерских')) + t(620, 694, Tr('Набережная')) + '</svg>'; },
};

Object.assign(UI, {
  /** Строки раздела «Приключения» в городе (этап 5). */
  w5Rows(row){ const g = Garden.st(), ready = g.beds.filter(b => Garden.ready(b)).length, cook = Object.keys(RECIPES).filter(r => Garden.canCook(r)).length;
    return [row('🌻', Tr('Сад и кухня'), `${Season.name()}. ${ready ? Tr(`Созрело грядок: {ready}! `, { ready }) : ''}${cook ? Tr(`Можно приготовить: {cook}.`, { cook }) : Tr('Сажай, поливай, собирай и готовь угощения.')}`, () => this.openGarden(), ready > 0),
      row('🏮', Tr('Украсить город'), Tr(`Клумбы, скамейки, фонари. Поставлено: {a} из {n}.`, { a: Object.keys(TownDecor.st().at).length, n: TDECOR_SPOTS.length }), () => this.openTownDecor()),
      row('📸', Tr('Фото-ателье'), Tr('Расставь котов, выбери позы, эмоции, фон и рамку — и сохрани картинку.'), () => this.openPhoto())]; },

  /* ---------- Сад ---------- */
  openGarden(tab = 'garden'){ let sh, timer = 0; const body = el('div'), tabs = el('div', { class: 'tabs' });
    const cats = Cats.list().filter(c => Cats.isGrown(c) && !Cats.busy(c)).slice(0, 2);
    const drawGarden = () => { const g = Garden.st(), now = Date.now();
      const scene = el('div', { class: 'gscene s-' + Season.id() }, el('div', { class: 'gsky' }), ...cats.map((c, i) => { const a = this.catArt(c, 'gcat'); a.style.left = (12 + i * 60) + '%'; a.style.animationDelay = (i * 1.4) + 's'; return a; }));
      const grid = el('div', { class: 'gbeds' }, ...g.beds.map((b, i) => { const pr = Garden.progress(b, now), stage = !b ? 0 : pr >= 1 ? 3 : pr >= .5 ? 2 : pr >= .15 ? 1 : 0, left = b ? Math.max(0, Garden.need(b) - (now - b.at)) : 0;
        const btn = el('button', { class: 'gbed' + (b && pr >= 1 ? ' ready' : ''), onclick: () => tapBed(i) }); btn.append(svgBox('gart', W5Art.bed(b && b.p, stage, b && b.w)),
          el('div', { class: 'gl', text: !b ? Tr('Пусто — посадить') : pr >= 1 ? Tr(`{a}: собрать!`, { a: PLANTS[b.p].name }) : Tr(`{a} · {b} мин{c}`, { a: PLANTS[b.p].name, b: Math.ceil(left / 60e3), c: b.w ? Tr(' · полито') : '' }) }),
          ...(b && pr < 1 ? [el('div', { class: 'gbar' }, el('i', { style: `transform:scaleX(${pr.toFixed(3)})` }))] : [])); return btn; }));
      const bag = Object.entries(g.bag).filter(([, n]) => n > 0);
      body.replaceChildren(scene, el('div', { class: 'sub', text: `${Season.name()}: ${Season.text()}` }), grid,
        el('div', { class: 'muted', style: 'margin-top:8px', text: bag.length ? Tr('Урожай: ') + bag.map(([k, n]) => `${PLANTS[k].icon} ${PLANTS[k].name} ×${n}`).join(', ') : Tr('Урожая пока нет. Урожай не портится и не пропадает.') })); };
    const tapBed = i => { const b = Garden.st().beds[i];
      if (!b) return this.gardenSeed(i, () => draw());
      if (Garden.ready(b)){ const r = Garden.harvest(i); if (r.error) return this.toast(r.error); Sound.play('chime'); this.toast(Tr(`Собрано: {a} ×{n}{b}`, { a: PLANTS[r.p].name, n: r.n, b: Season.id() === 'autumn' ? Tr(' (осенний урожай +1)') : '' })); return draw(); }
      const r = Garden.water(i); if (r.error){ Sound.play('soft'); return this.toast(r.error); } Sound.play('pop'); this.toast(Tr('Полито — вырастет быстрее.')); draw(); };
    const drawKitchen = () => { body.replaceChildren(el('div', { class: 'sub', text: Tr('Готовь из урожая и рыбы. Угощение делает кота «Ухоженным». Бонусы скромные и честные.') }),
      ...Object.entries(RECIPES).map(([id, R]) => { const can = Garden.canCook(id);
        return el('div', { class: 'box krec' + (can ? '' : ' off') }, el('b', { text: R.name }), el('div', { class: 'muted', text: R.desc }),
          el('div', { class: 'kneed' }, ...Object.entries(R.need).map(([k, n]) => { const have = Garden.have(k), nm = k === 'fish' ? Tr('🐟 любая рыба') : `${PLANTS[k].icon} ${PLANTS[k].name}`; return el('span', { class: 'chip' + (have >= n ? ' ok' : ''), text: `${nm}: ${Math.min(have, n)}/${n}` }); })),
          el('button', { class: 'btn small' + (can ? '' : ' alt'), text: Tr('Приготовить'), onclick: () => { const r = Garden.cook(id); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
            Sound.play('chime'); FX.burst(innerWidth / 2, innerHeight / 2, 12); this.toast(Tr(`Готово! {a}`, { a: [r.give.treat ? `+${r.give.treat} ${ITEMS.treat.icon}` : '', r.give.coins ? `+${nw(r.give.coins, 'монета', 'монеты', 'монет')}` : ''].filter(Boolean).join(', ') })); draw(); } })); })); };
    const draw = () => { if (sh && !document.body.contains(sh.sh)){ clearInterval(timer); return; } tabs.replaceChildren(...[['garden', Tr('🌱 Сад')], ['kitchen', Tr('🍳 Кухня')]].map(([k, t]) => el('button', { class: 'btn small' + (tab === k ? '' : ' alt'), text: t, onclick: () => { tab = k; draw(); } })));
      if (tab === 'garden') drawGarden(); else drawKitchen(); };
    draw(); timer = setInterval(() => { if (!sh || !document.body.contains(sh.sh)) return clearInterval(timer); if (!document.hidden && tab === 'garden') drawGarden(); }, 10000);
    sh = this.sheet(el('div', { class: 'title', text: Tr('Сад и кухня') }), tabs, body, el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Закрыть'), onclick: () => sh.close() }))); },
  gardenSeed(i, done){ let sh; sh = this.sheet(el('div', { class: 'title', text: Tr('Что посадим?') }), el('div', { class: 'sub', text: Tr(`Время — настоящее. {a}Полив ускоряет рост на треть. Ничего не вянет.`, { a: Season.id() === 'spring' ? Tr('Весной всё растёт на 20% быстрее. ') : '' }) }),
      el('div', { class: 'w3list' }, ...Object.entries(PLANTS).map(([p, P]) => el('button', { class: 'w3row', onclick: () => { const r = Garden.plant(i, p); if (r.error){ Sound.play('soft'); return this.toast(r.error); } Sound.play('pop'); sh.close(); done(); } },
        el('span', { class: 'w3i', text: P.icon }), el('span', { class: 'w3t' }, el('b', { text: `${P.name} · ${nw(P.seed, 'монета', 'монеты', 'монет')}` }), el('span', { class: 'muted', text: Tr(`{desc} Растёт {a}, урожай ×{yield}.`, { desc: P.desc, a: P.min >= 60 ? P.min / 60 + Tr(' ч') : P.min + Tr(' мин'), yield: P.yield }) }))))),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Отмена'), onclick: () => sh.close() }))); },

});
