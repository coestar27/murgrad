/* Пункт 21: «Кошачья команда» — карточка на «Доске заданий» (раздел «Заказы»), список всех командных задач, выбор 2–3 котов,
   подсказка «первый ход» за монеты. Тексты — только через textContent. */
Object.assign(UI, {
  /** Карточка командной задачи для доски. */
  teamCard(id){ const L = TEAM_LEVELS[id], s = Team.stars(id), roles = Team.roleNames(id);
    return el('div', { class: 'order teamcard' }, el('div', { class: 'who', text: Tr(`{from} · {a} · 🐾 Кошачья команда`, { from: L.from, a: BUILDINGS[L.building] }) }),
      el('div', { class: 'txt', text: L.intro }),
      el('div', { class: 'muted', text: Tr(`Котов: {team}. Пригодятся: {a} — но пройти можно и без них, длинным путём.`, { team: L.team, a: roles.join(', ') }) }),
      el('div', { class: 'row', style: 'justify-content:flex-start' }, el('button', { class: 'btn small', text: Tr(`Собрать команду ({team})`, { team: L.team }), onclick: () => this.chooseTeam(id) }),
        el('span', { class: 'muted', text: s ? '  ' + '★'.repeat(s) + '☆'.repeat(3 - s) : Tr(`  награда до {a} 🪙`, { a: Team.B().first[3] }) }))); },
  /** Все командные задачи: звёзды, замки и «Сыграть». */
  openTeamList(){ let sh; const ids = Team.ids();
    const rows = ids.map((id, i) => { const L = TEAM_LEVELS[id], s = Team.stars(id), op = Team.open(id);
      return el('div', { class: 'lvrow' + (op ? '' : ' locked') }, el('span', { text: Tr(`{a}. {name} · {team} кота {b}`, { a: i + 1, name: L.name, team: L.team, b: op ? '★'.repeat(s) + '☆'.repeat(3 - s) : '🔒' }) }),
        op ? el('button', { class: 'btn small alt', text: s ? Tr('Ещё раз') : Tr('Сыграть'), onclick: () => { sh.close(); this.chooseTeam(id); } }) : null); });
    sh = this.sheet(el('div', { class: 'title', text: Tr('🐾 Кошачья команда') }), el('div', { class: 'sub', text: Tr(`Головоломки для двух и трёх котов. Звёзд: {a} из {b}. Следующая задача открывается после предыдущей. Черты котов дают короткие пути, но любую задачу можно пройти и без них.`, { a: Team.total(), b: ids.length * 3 }) }),
      el('div', { class: 'box' }, ...rows), el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Закрыть'), onclick: () => sh.close() })));
    return sh; },
  /** Выбор команды: по очереди 2 или 3 взрослых кота (поссорившиеся вместе не работают). */
  chooseTeam(id){ const L = TEAM_LEVELS[id], n = L.team, list = Cats.adults().filter(c => !Cats.busy(c));
    if (list.length < n){ Sound.play('soft'); return this.toast(Tr(`Нужно {n} взрослых кота. Котята подрастут — и команда соберётся.`, { n })); }
    const picked = [], step = () => { if (picked.length === n) return this.startPuzzle(id, picked, { team: true });
      // правки 5: простые слова вместо «старт S/T/U»; у каждого места свой цвет — такой же метка старта на поле
      const left = list.filter(c => !picked.includes(c.id)), names = [Tr('Кто пойдёт первым?'), Tr('Кто пойдёт вторым?'), Tr('Кто пойдёт третьим?')], i = picked.length;
      this.pickCat(names[i], left, cid => { const C = Cats.get(cid), bad = picked.map(Cats.get).find(P => P && typeof Rel !== 'undefined' && Rel.kind(P, C) === 'rivals');
        if (bad){ Sound.play('soft'); return this.toast(Tr(`{name} и {name2} в ссоре и не хотят работать вместе. Помири их в карточке кота.`, { name: bad.name, name2: C.name })); }
        picked.push(cid); setTimeout(step, 60); });
      const t = [...document.querySelectorAll('.sheet .title')].pop(); if (t){ t.prepend(el('span', { class: 'tcol', style: `background:${TEAM_COLS[i]}` })); t.append(el('div', { class: 'muted tcolnote', text: Tr('Его место на поле будет отмечено этим цветом.') })); } };
    step(); },
});
const TEAM_COLS = ['#F08A4B', '#4FA3E0', '#E86A86']; // правки 5: цвет первого, второго и третьего кота команды
Object.assign(UI, {
  /** Правки 5: метки старта на поле и точки у портретов — цветом места в команде (как при выборе). Рисуется при перерисовке поля, не каждый кадр. */
  teamMarks(P){ const st = P.st, T = 40, svg = P.inner.querySelector('.board svg'); if (!svg) return;
    if (!P.starts0) P.starts0 = st.cats.map(c => [c.x, c.y]); // первая отрисовка — коты стоят на старте
    const NS = 'http://www.w3.org/2000/svg', first = svg.querySelector('.pzcat');
    P.starts0.forEach(([x, y], i) => { const r = document.createElementNS(NS, 'rect'), col = TEAM_COLS[i] || TEAM_COLS[0];
      for (const [k, v] of [['x', x * T + 3], ['y', y * T + 3], ['width', T - 6], ['height', T - 6], ['rx', 9], ['fill', col], ['fill-opacity', '.25'], ['stroke', col], ['stroke-width', 3], ['pointer-events', 'none']]) r.setAttribute(k, v);
      svg.insertBefore(r, first); });
    P.inner.querySelectorAll('.hdr .pa').forEach((pa, i) => pa.append(el('span', { class: 'tcol', style: `background:${TEAM_COLS[i] || TEAM_COLS[0]}` }))); },
});
// 3 кота: выбор из «Заказов» тоже работает (choosePuzzleCats знает только пары)
(function(){ const cp = UI.choosePuzzleCats;
  UI.choosePuzzleCats = function(levelId, ctx, extra){ return TEAM_LEVELS[levelId] ? this.chooseTeam(levelId) : cp.call(this, levelId, ctx, extra); };
  // подсказка «первый ход» в командных задачах стоит монет (текстовые подсказки бесплатны)
  const ph = UI.puzzleHint, rp = UI.renderPuzzle;
  UI.puzzleHint = function(){ const P = this.pz; if (P && TEAM_LEVELS[P.levelId] && P.hint === 2){ const r = Team.payHint(); if (r.error){ Sound.play('soft'); return this.toast(r.error + Tr(' Текстовые подсказки уже открыты — попробуй по ним.')); } Sound.play('coin'); }
    return ph.call(this); };
  UI.renderPuzzle = function(){ rp.call(this); const P = this.pz; if (!P || !TEAM_LEVELS[P.levelId]) return; if (P.cats.length > 2){ const h = P.inner.querySelector('.hdr'); if (h) h.classList.add('three'); }
    UI.teamMarks(P);
    if (P.hint !== 2) return;
    const b = [...P.inner.querySelectorAll('.row .btn')].find(x => /^Подсказка 3\/3/.test(x.textContent)); if (b) b.textContent = Tr(`Подсказка 3/3 · {hint} 🪙`, { hint: Team.B().hint }); };
})();
// доска: в «Заказах» — следующая командная задача и кнопка ко всему списку
(function(){ const d = Board.src.orders, it = d.items, rn = d.render, ft = d.footer;
  d.items = function(now){ const out = it.call(this, now); const nx = Team.next(); if (nx) out.push({ key: 'team:' + nx, team: nx }); return out; };
  d.render = function(x, ctx){ return x.team ? Board.closeOnAct(UI.teamCard(x.team), ctx) : rn.call(this, x, ctx); };
  d.footer = function(ctx){ const w = ft ? ft.call(this, ctx) : null, any = Team.ids().some(id => Team.open(id));
    const tb = any ? el('div', { class: 'row', style: 'justify-content:flex-start' }, el('button', { class: 'btn small alt', text: Tr(`🐾 Все командные задачи · ★ {a}/{b}`, { a: Team.total(), b: Team.ids().length * 3 }), onclick: () => { ctx.close(); UI.openTeamList(); } })) : null;
    if (!w && !tb) return null; const box = el('div', { class: 'bfoot' }); if (tb) box.append(tb); if (w) box.append(w); return box; };
})();
