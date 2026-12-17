/* Котопедия и путеводитель. Пункт 19: вынесено из ui.js без изменений поведения. Тексты игрока — только через textContent. */
Object.assign(UI, {
  /** Статья путеводителя. Закрытое или непосещённое здание — силуэт и тизер; полная статья — с кнопкой «к зданию на карте». */
  openGuide(id){ const [k, x] = id.split(':'), st = Guide.state(id), first = Guide.read(id), kids = [];
    const go = b => el('button', { class: 'btn', text: Tr('🗺 Показать на карте'), onclick: () => { this.closeSheets(); this.show('town'); setTimeout(() => { const n = document.querySelector(`#scr-town .bld[data-b="${b}"]`);
      if (n){ n.scrollIntoView && n.scrollIntoView({ block: 'center', inline: 'center' }); n.classList.add('gdhl'); setTimeout(() => n.classList.remove('gdhl'), 2600); } }, 120); } });
    if (k === 'b'){ const G = GUIDE_BUILDINGS[x], own = OWNERS[x], L = Town.lockOf(x);
      kids.push(el('div', { class: 'title', text: st === 'locked' ? Tr('??? · закрыто') : `${G.icon} ${BUILDINGS[x]}` }));
      if (st !== 'full'){ kids.push(el('div', { class: 'gdsil', text: G.icon }), el('p', { class: 'caption', text: G.teaser }),
          el('p', { class: 'muted', text: st === 'locked' ? Tr(`Как открыть: {a}.`, { a: [L.orders ? Tr(`выполнить заказов: {orders}`, { orders: L.orders }) : '', L.coins ? Tr(`заплатить {a}`, { a: nw(L.coins, 'монету', 'монеты', 'монет') }) : ''].filter(Boolean).join(Tr(' и ')) }) : Tr('Загляни в это здание в городе — и статья откроется целиком.') }));
        if (st === 'teaser') kids.push(go(x)); }
      else { kids.push(el('p', { class: 'caption', text: G.text }), own ? el('p', { class: 'sub', text: Tr(`Хозяин: {name}`, { name: own.name }) }) : null,
          el('h3', { text: Tr('Что тут делать') }), el('ul', { class: 'gdul' }, ...G.does.map(t => el('li', { text: t }))),
          el('h3', { text: Tr('Какие коты пригодятся') }), el('p', { text: G.traits }),
          el('p', { class: 'muted', text: Tr(`Рабочих мест для котов: {a}.`, { a: BUILDING_SLOTS[x] || 0 }) + (BUILDING_LOCKS[x] ? Tr(` Открывалось за {a}.`, { a: [L.orders ? Tr(`{orders} заказов`, { orders: L.orders }) : '', L.coins ? `${nw(L.coins, 'монета', 'монеты', 'монет')}` : ''].filter(Boolean).join(Tr(' и ')) }) : Tr(' Открыто с самого начала.')) }), go(x)); } }
    else { const G = GUIDE_SYSTEMS[x]; kids.push(el('div', { class: 'title', text: `${G.icon} ${G.title}` }));
      if (st !== 'full') kids.push(el('div', { class: 'gdsil', text: G.icon }), el('p', { class: 'muted', text: Tr(`Откроется, когда в городе заработает: {a}.`, { a: BUILDINGS[G.need] }) }));
      else { kids.push(el('p', { class: 'caption', text: G.text }));
        if (G.odds){ const W = CONFIG.casino.wheel, tot = W.reduce((n, w) => n + w.w, 0), O = Casino.slotOdds();
          kids.push(el('h3', { text: Tr('Колесо фортуны') }), el('ul', { class: 'gdul' }, ...W.map(w => el('li', { text: `${w.name} — ${(w.w / tot * 100).toFixed(1)}%` }))),
            el('h3', { text: Tr('Слот-автомат') }), el('p', { text: Tr(`Выигрыш хотя бы по одной линии: {a}%. Три короны (джекпот): {b}%.`, { a: (O.any * 100).toFixed(1), b: (O.crown * 100).toFixed(1) }) })); }
        if (G.myths){ const T = CONFIG.dynasty.levels, row = el('div', { class: 'throne' });
          MYTH_IDS.forEach(id => { const c = S.dyn.got[id] && Cats.get(S.dyn.got[id]); row.append(el('div', { class: 'tc' + (c ? '' : ' mythcx') }, svgBox('art' + (c ? '' : ' sil'), Debug.mythSvg(id, 'gd' + id)),
            el('div', { class: 'nm', text: c ? MYTHS[id].name : '???' }), el('div', { class: 'ab', text: mythWhen(id) }))); });
          kids.push(el('p', { class: 'muted', text: Tr(`Сейчас уровень {a}. До 25-го уровня нужно {b} опыта.`, { a: Dynasty.level(), b: T[T.length - 1] }) }), row); }
        if (G.need) kids.push(go(G.need)); } }
    if (first) kids.push(el('div', { class: 'coach' }, el('div', { text: Tr(`Новая статья! +{guide} опыта династии.`, { guide: CONFIG.dynasty.xp.guide }) })));
    kids.push(el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Закрыть'), onclick: () => this.closeSheets() })));
    const sh = this.sheet(...kids.filter(Boolean)); if (first) Sound.play('chime');
    if (this.current === 'codex') this.renderCodex(); return sh; },
  // ---------- Котопедия ----------
  codexTab: 'breeds',
  renderCodex(){
    const s = $('#scr-codex'), tabs = el('div', { class: 'tabs' });
    CODEX_TABS.forEach(([id, t]) => tabs.append(el('button', { class: 'btn small' + (this.codexTab === id ? '' : ' alt'), text: t, onclick: () => { this.codexTab = id; this.renderCodex(); } })));
    const kids = [el('h2', { text: Tr('Котопедия') }), el('div', { class: 'coach' }, el('div', { text: Tr('Факт: ') + CODEX_FACTS[Math.floor(Date.now() / 36e5) % CODEX_FACTS.length] })), tabs];
    if (this.codexTab === 'guide'){ const P = Guide.percent(), grid = el('div', { class: 'gdl' });
      kids.push(el('p', { class: 'muted', text: Tr(`Путеводитель по Мурграду: прочитано {P}%. Статья о здании открывается после первого посещения, первое прочтение — +{guide} опыта династии.`, { P, guide: CONFIG.dynasty.xp.guide }) }),
        el('div', { class: 'bar' }, el('i', { style: `width:${P}%` })));
      for (const [hdr, pre] of [[Tr('Здания и места'), 'b:'], [Tr('Как всё устроено'), 's:']]){ kids.push(el('h3', { text: hdr }));
        const g = el('div', { class: 'gdl' }); GUIDE_IDS.filter(id => id.startsWith(pre)).forEach(id => { const st = Guide.state(id), rd = S.guide.read[id];
          g.append(el('button', { class: 'gde ' + st + (rd ? ' rd' : ''), onclick: () => this.openGuide(id) }, el('span', { class: 'ic', text: st === 'locked' && pre === 'b:' ? '🔒' : Guide.icon(id) }),
            el('span', { class: 'gt', text: st === 'locked' && pre === 'b:' ? '???' : Guide.title(id) }), el('span', { class: 'gs', text: rd ? '✓' : st === 'full' ? Tr('новое') : st === 'teaser' ? Tr('загляни') : Tr('закрыто') }))); });
        kids.push(g); } }
    else if (this.codexTab === 'myth'){ const grid = el('div', { class: 'cdx mythcx' }), n = MYTH_IDS.filter(id => S.dyn.got[id]).length;
      kids.push(el('p', { class: 'muted', text: Tr(`Мифические коты: {n} из {n2}. Приходят за уровень династии (сейчас {a}), а один — зимой, за подарки под ёлкой. Пока кот не получен — виден лишь силуэт.`, { n, n2: MYTH_IDS.length, a: Dynasty.level() }) }));
      MYTH_IDS.forEach(id => { const M = MYTHS[id], c = S.dyn.got[id] && Cats.get(S.dyn.got[id]), art = svgBox('art' + (c ? '' : ' sil'), Debug.mythSvg(id, 'cm' + id));
        grid.append(el('div', { class: 'cdxe' + (c ? ' on' : ''), onclick: c ? () => this.openCat(c.id) : null }, art,
          el('div', { class: 'k' }, el('span', { class: 'rar mythic', text: Tr('Мифический') })), el('div', { class: 'nm', text: c ? M.name : '???' }),
          el('div', { class: 'hint', text: c ? M.ability : M.level > 0 ? Tr(`Откроется на уровне династии {level}.`, { level: M.level }) : M.how ? (typeof W3 !== 'undefined' ? W3.mythHint(id) : M.how) : Tr(`Приходит зимой (20.12–14.01): забери {gifts} подарков под ёлкой за сезон.{a}`, { gifts: M.gifts, a: Holiday.shop() ? Tr(` Сейчас: {a} из {gifts}.`, { a: Math.min(M.gifts, Holiday.giftsThisSeason()), gifts: M.gifts }) : '' }) }))); });
      kids.push(grid); }
    else if (this.codexTab === 'fish'){ const n = Fishing.collected(), P = Math.round(n / FISH_IDS.length * 100), grid = el('div', { class: 'cdx' });
      kids.push(el('p', { class: 'muted', text: Tr(`Рыбы: собрано {P}% ({n} из {n2}). Рыбачить можно в порту, на пруду и у маяка; некоторые рыбы клюют только ночью или в свой сезон.`, { P, n, n2: FISH_IDS.length }) }), el('div', { class: 'bar' }, el('i', { style: `width:${P}%` })));
      FISH_IDS.forEach(id => { const F = FISH[id], got = S.fish.seen[id], pic = el('div', { class: 'fishpic' }); pic.innerHTML = drawFish(id, { sil: !got });
        grid.append(el('div', { class: 'cdxe' + (got ? ' on' : '') }, pic, el('div', { class: 'k' }, el('span', { class: 'rar ' + F.tier, text: RARITY.tiers.find(t => t.id === F.tier).name })),
          el('div', { class: 'nm', text: got ? F.name : '???' }), el('div', { class: 'hint', text: got ? Tr(`{desc} Цена: {price} мон. Где: {a}.`, { desc: F.desc, price: F.price, a: Fishing.where(id) }) : Tr(`Пока не поймана. Где искать: {a}.`, { a: Fishing.where(id) }) }),
          got ? el('div', { class: 'muted', style: 'font-size:11px', text: Tr(`Впервые: {a}`, { a: new Date(got).toLocaleDateString(I18N.locale()) }) }) : null)); });
      kids.push(grid); }
    else if (this.codexTab === 'genes'){ const B = Codex.geneBook(), all = B.flatMap(x => x.rows), got = all.filter(r => r.found).length, P = Math.round(got / all.length * 100);
      kids.push(el('p', { class: 'muted', text: Tr(`Книга собрана на {P}% ({got} из {n}). Вариант открывается, когда ты впервые видишь его у своего кота или гостя.`, { P, got, n: all.length }) }),
        el('div', { class: 'bar' }, el('i', { style: `width:${P}%` })));
      B.forEach((G, gi) => { const box = el('div', { class: 'box gb' }, el('h3', { text: `${G.name} · ${G.rows.filter(r => r.found).length}/${G.rows.length}` }));
        G.rows.forEach((r, ri) => { const pic = !r.found ? el('div', { class: 'q', text: '?' })
            : G.look ? svgBox('art', drawCat(r.pheno, 777 + gi * 31 + ri, { char: 'calm', uid: `gb${gi}_${ri}`, rarity: 'common' }))
            : el('div', { class: 'q', style: 'font-size:13px;color:var(--violet);border-style:solid', text: r.actions || '—' });
          box.append(el('div', { class: 'row2' }, pic, el('div', {},
            el('div', {}, el('b', { text: r.found ? r.name : '???' }), ' ', el('span', { class: 'rar ' + r.rarity, text: r.found ? RARITY.tiers.find(t => t.id === r.rarity).name : '?' })),
            el('div', { class: 'dom', text: r.found ? r.dom : (r.mutant ? Tr('мутация') : Tr('вариант гена')) }),
            el('div', { class: 'd', text: r.found ? r.desc : (r.hint || Tr('Пока загадка. Скрещивай и знакомься с бродягами.')) }),
            r.found ? el('div', { class: 'muted', style: 'font-size:11px', text: Tr(`Впервые: {by}`, { by: r.found.by }) }) : null))); });
        kids.push(box); }); }
    else { const E = Codex.entries(), found = E.filter(e => e.found).length, grid = el('div', { class: 'cdx' });
      kids.push(el('p', { class: 'muted', text: Tr(`Открыто {found} из {n}. За каждую новую породу или мутацию — +{a}.`, { found, n: E.length, a: nw(CONFIG.rewardsMore.discovery, 'монета', 'монеты', 'монет') }) }));
      E.forEach((e, i) => { const art = svgBox('art' + (e.found ? '' : ' sil'), drawCat(e.pheno, 4242 + i * 7, { char: 'calm', uid: 'cx' + i }));
        grid.append(el('div', { class: 'cdxe' + (e.found ? ' on' : '') }, art, el('div', { class: 'k', text: e.kind }), el('div', { class: 'nm', text: e.found ? e.name : '???' }),
          el('div', { class: 'hint', text: e.found ? e.desc : e.hint }),
          e.found ? el('div', { class: 'muted', style: 'font-size:11px', text: Tr(`Впервые: {by}`, { by: e.found.by }) }) : null)); });
      kids.push(grid); }
    s.replaceChildren(...kids);
  },

});
