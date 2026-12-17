/* Этап 4 (ночь 16.12): экраны «Игрового дворика». Котики-фишки рисуются кодом (SVG) один раз и переиспользуются;
   в «Котопаде» каждый кадр меняется только transform (без изменения атрибутов SVG). Анимации останавливаются, когда окно закрыто или вкладка скрыта. */
const PlayArt = {
  _c: {},
  /** Головка котика в стиле игры: контур THEME.outline, блик, румянец. dark — светлые глаза для тёмного окраса. */
  kitty(color, mood = 0){ const key = color + mood; if (this._c[key]) return this._c[key]; const O = THEME.outline, dark = /^#(3|2|4)/.test(color);
    const eye = dark ? '#F5C04A' : O;
    return this._c[key] = `<svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"><path d="M9 26 L7 5 L24 15 Z M51 26 L53 5 L36 15 Z" fill="${color}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M12 20 L11 10 L19 15 Z M48 20 L49 10 L41 15 Z" fill="#F2A3B5"/>` +
      `<circle cx="30" cy="34" r="23" fill="${color}" stroke="${O}" stroke-width="3"/><path d="M15 26 q6 -10 17 -10" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".5"/><path d="M12 42 q18 14 36 0" stroke="#2B1F35" stroke-width="4" fill="none" opacity=".1"/>` +
      (mood ? `<path d="M19 33 q3 -4 6 0 M35 33 q3 -4 6 0" fill="none" stroke="${eye}" stroke-width="2.6" stroke-linecap="round"/>` : `<ellipse cx="22" cy="33" rx="3.4" ry="4.2" fill="${eye}"/><ellipse cx="38" cy="33" rx="3.4" ry="4.2" fill="${eye}"/><circle cx="23" cy="31.5" r="1.2" fill="#fff"/><circle cx="39" cy="31.5" r="1.2" fill="#fff"/>`) +
      `<path d="M28 39 h4 l-2 2.4 z" fill="#E86A86"/><path d="M30 41.5 q-3 3 -6 1 M30 41.5 q3 3 6 1" fill="none" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="16" cy="41" rx="4" ry="2.4" fill="#F2A3B5" opacity=".6"/><ellipse cx="44" cy="41" rx="4" ry="2.4" fill="#F2A3B5" opacity=".6"/></svg>`; },
  crown(){ return `<svg viewBox="0 0 30 16" class="pcrown" xmlns="http://www.w3.org/2000/svg"><path d="M2 14 L1 3 L8 8 L15 1 L22 8 L29 3 L28 14 Z" fill="#F5C04A" stroke="${THEME.outline}" stroke-width="2" stroke-linejoin="round"/></svg>`; },
};

Object.assign(UI, {
  /** Хаб «Игрового дворика». */
  openPlayground(){ const p = Play.st(), t = Play.task(); let sh;
    const games = Object.entries(PLAY_GAMES).map(([id, G]) => el('button', { class: 'w3row', onclick: () => { sh.close(); this.playGame(id); } }, el('span', { class: 'w3i', text: G.icon }),
      el('span', { class: 'w3t' }, el('b', { text: G.name }), el('span', { class: 'muted', text: G.text }), el('span', { class: 'muted', text: id === 'sort' ? Tr(`Пройдено уровней: {sortLv}`, { sortLv: p.sortLv }) : Tr(`Рекорд: {a}`, { a: p.best[id] || 0 }) }))));
    const code = el('input', { class: 'inp', placeholder: Tr('Код рекордов друга (MGP1-…)'), maxlength: '400' }), fr = el('div', { class: 'w3tbl' });
    const drawF = () => fr.replaceChildren(...[{ name: Tr('Ты'), b: p.best, me: true }, ...p.friends].map(f => el('div', { class: 'w3tr' + (f.me ? ' me' : ' fr') }, el('span', { text: '' }), el('span', { text: f.name }),
      el('b', { class: 'pfr', text: Object.entries(PLAY_GAMES).filter(([k]) => f.b[k]).map(([k, G]) => `${G.icon} ${f.b[k]}`).join(' · ') || '—' })))); drawF();
    sh = this.sheet(el('div', { class: 'title', text: Tr('Игровой дворик') }), el('div', { class: 'sub', text: Tr('Мини-игры для удовольствия. Награды скромные, рекорды — твои. Играть или нет — решаешь ты.') }),
      el('div', { class: 'box w3theme' }, el('b', { text: Tr('Задание дня (по желанию)') }), el('div', { text: t.done ? Tr(`Выполнено! Завтра будет новое.`) : Tr(`{a}: {b} — +{c}. Пропустить не страшно: ничего не сгорает.`, { a: PLAY_GAMES[t.g].name, b: t.g === 'sort' ? Tr('пройди любой уровень') : Tr(`набери {a}`, { a: nw(t.need, 'очко', 'очка', 'очков') }), c: nw(BALANCE.play.task, 'монета', 'монеты', 'монет') }) })),
      el('div', { class: 'w3list' }, ...games), el('h3', { text: Tr('Рекорды с друзьями') }), fr,
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Мой код'), onclick: () => { const c = Play.code(); if (!c) return this.toast(Tr('Сначала сыграй хотя бы одну партию.'));
        const ta = el('textarea', { class: 'inp', readonly: 'readonly', rows: '3' }); ta.value = c; this.sheet(el('div', { class: 'title', text: Tr('Код рекордов') }), el('p', { class: 'muted', text: Tr('В коде — только имя и рекорды.') }), ta); ta.select(); try { navigator.clipboard && navigator.clipboard.writeText(c); } catch (e) {} } })),
      code, el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Добавить друга'), onclick: () => { const r = Play.addFriend(code.value); if (r.error) return this.toast(r.error); code.value = ''; drawF(); this.toast(Tr(`Рекорды {name} добавлены!`, { name: r.name })); } })),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Закрыть'), onclick: () => sh.close() }))); },
  playGame(id){ if (id === 'drop') return this.playDrop(); if (id === 'g2048') return this.play2048(); return this.playSort(Play.st().sortLv); },
  playEnd(id, r, again){ if (r.rec) { Sound.play('fanfare'); FX.burst(innerWidth / 2, innerHeight / 3, 20); } else Sound.play('chime');
    // полировка G: общий экран итогов (тексты прежние)
    return this.resultSheet({ icon: r.rec ? '🏆' : (PLAY_GAMES[id] && PLAY_GAMES[id].icon) || '🎲', title: r.rec ? Tr('Новый рекорд! 🏆') : Tr('Партия окончена'), main: Tr(`Очки: {score}. Рекорд: {a}.`, { score: r.score, a: Play.st().best[id] || 0 }),
      gains: [r.coins ? `+${nw(r.coins, 'монета', 'монеты', 'монет')}` : '', r.task ? Tr('Задание дня выполнено!') : ''], notes: [r.coins ? '' : Tr('Монет в этот раз нет — но было весело.'),
        r.cut ? Tr(`Сегодня эта игра уже принесла много монет — сверх {full} за день идёт четверть (вместо {base} — {a}). Завтра снова полная цена.`, { full: BALANCE.daycap.full, base: r.base, a: r.base - r.cut }) : ''],
      cap: DayCap.text(id) + Tr(' (эта игра)'), buttons: [[Tr('Ещё раз'), again], [Tr('Во дворик'), () => this.openPlayground(), true]] }); },

  /* ---------- Котопад ---------- */
  playDrop(){ let sh, D = this._dropD = Play.dropNew(), raf = 0, last = 0, acc = 0, aim = 150, cool = 0, ended = false; const els = new Map();
    const box = el('div', { class: 'dropbox' }), guide = el('div', { class: 'dguide' }), held = el('div', { class: 'dpiece held' }), line = el('div', { class: 'dline' });
    const score = el('b', { text: '0' }), nextEl = el('div', { class: 'dnext' }); box.append(line, guide, held);
    let K = 0; const k = () => K || (K = box.clientWidth / D.W || 1); addEventListener('resize', () => { K = 0; }, { passive: true, signal: this.winSignal() }); // ширину читаем один раз, а не каждый кадр
    const setPiece = (e, tier) => { const T = DROP_TIERS[tier]; e.innerHTML = PlayArt.kitty(T.c); e.style.width = e.style.height = (T.r * 2 * k()) + 'px'; };
    const showHeld = () => { setPiece(held, D.cur); const T = DROP_TIERS[D.cur], x = Math.max(T.r, Math.min(D.W - T.r, aim)); held.style.transform = `translate(${(x - T.r) * k()}px, ${4 * k()}px)`; guide.style.transform = `translateX(${x * k()}px)`;
      nextEl.innerHTML = PlayArt.kitty(DROP_TIERS[D.next].c); };
    const toX = ev => { const r = box.getBoundingClientRect(); return (ev.clientX - r.left) / k(); };
    box.addEventListener('pointermove', ev => { aim = toX(ev); showHeld(); });
    box.addEventListener('pointerdown', ev => { aim = toX(ev); showHeld(); });
    box.addEventListener('pointerup', ev => { if (D.over || cool > 0) return; aim = toX(ev); Play.dropAdd(D, aim); cool = .45; Sound.play('pop'); showHeld(); });
    const frame = t => { if (!document.body.contains(box)){ cancelAnimationFrame(raf); return; } raf = requestAnimationFrame(frame); if (document.hidden){ last = 0; return; }
      const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t; acc += dt; cool -= dt; let fx = [];
      while (acc >= 1 / 60){ fx = fx.concat(Play.dropStep(D, 1 / 60)); acc -= 1 / 60; }
      const kk = k(), alive = new Set();
      for (const b of D.bodies){ alive.add(b.id); let e = els.get(b.id); if (!e){ e = el('div', { class: 'dpiece' }); setPiece(e, b.k); box.append(e); els.set(b.id, e); }
        e.style.transform = `translate(${(b.x - b.r) * kk}px, ${(b.y - b.r) * kk}px)`; }
      for (const [id, e] of els) if (!alive.has(id)){ e.remove(); els.delete(id); }
      if (fx.length){ score.textContent = String(D.score); Sound.play(fx.some(f => f.k >= 6) ? 'chime' : 'pop'); for (const f of fx){ const r = box.getBoundingClientRect(); FX.burst(r.left + f.x * kk, r.top + f.y * kk, Math.min(14, 4 + f.k)); } }
      box.classList.toggle('warn', D.warn > .3);
      if (D.over && !ended){ ended = true; cancelAnimationFrame(raf); const r = Play.finish('drop', D.score); setTimeout(() => { sh.close(); this.playEnd('drop', r, () => this.playDrop()); }, 700); } };
    sh = this.sheet(el('div', { class: 'title', text: Tr('🐱 Котопад') }), el('div', { class: 'prow' }, el('span', {}, Tr('Очки: '), score), el('span', { class: 'muted', text: Tr(`Рекорд: {a}`, { a: Play.st().best.drop || 0 }) }), el('span', { class: 'pnext' }, Tr('Дальше: '), nextEl)),
      box, el('details', { class: 'odds' }, el('summary', { text: Tr('Правила') }), el('div', { text: PLAY_GAMES.drop.text }), el('div', { text: Tr(`Ступени: {a}. Чем больше котик получился, тем больше очков. Если котики долго лежат выше пунктирной линии — партия заканчивается.`, { a: DROP_TIERS.map(t => t.n).join(' → ') }) }),
        el('div', { text: Tr(`Монеты: 1 за каждые {drop} очков, не больше {drop2} за партию.`, { drop: BALANCE.play.per.drop, drop2: BALANCE.play.cap.drop }) })),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Закончить'), onclick: () => { if (!ended){ ended = true; D.over = true; cancelAnimationFrame(raf); const r = Play.finish('drop', D.score); sh.close(); this.playEnd('drop', r, () => this.playDrop()); } } }),
        el('button', { class: 'btn alt', text: Tr('Заново'), onclick: () => { ended = true; cancelAnimationFrame(raf); sh.close(); this.playDrop(); } })));
    requestAnimationFrame(() => { showHeld(); raf = requestAnimationFrame(frame); }); },

  /* ---------- Котята 2048 ---------- */
  play2048(){ let sh, G = Play.g2048New(), done = false; const grid = el('div', { class: 'g2048' }), score = el('b', { text: '0' });
    const COL = ['#FFF8E6', '#F2EEE6', '#F5D7A8', '#F08A4B', '#9C8A6E', '#8C8496', '#3A3048', '#E86A86', '#C9B8F0', '#8FC9E8', '#5BB8B0', '#F5C04A', '#5B4BC4']; // окрасы котят по старшинству
    const draw = () => { grid.replaceChildren(...G.b.map(v => { const c = el('div', { class: 'gcell' + (v ? ' t' + Math.min(v, 12) : '') }); if (v){ c.innerHTML = PlayArt.kitty(COL[Math.min(v, 12)], v >= 9 ? 1 : 0) + (v >= 11 ? PlayArt.crown() : ''); c.append(el('span', { text: `${2 ** v}` })); c.title = K2048[Math.min(v, 12)]; } return c; })); score.textContent = String(G.score); };
    const move = d => { if (done) return; if (Play.g2048Move(G, d)){ Sound.play('pop'); draw(); if (G.won && !G._told){ G._told = true; Sound.play('fanfare'); this.toast(Tr('Царь-кот! Можно играть дальше.')); }
        if (G.over){ done = true; const r = Play.finish('g2048', G.score); setTimeout(() => { sh.close(); this.playEnd('g2048', r, () => this.play2048()); }, 600); } } };
    let sx = 0, sy = 0; grid.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; });
    grid.addEventListener('pointerup', e => { const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; move(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 0 : 1) : (dy < 0 ? 2 : 3)); });
    const key = e => { if (!document.body.contains(grid)) return removeEventListener('keydown', key); const m = { ArrowLeft: 0, ArrowRight: 1, ArrowUp: 2, ArrowDown: 3 }[e.key]; if (m != null){ e.preventDefault(); move(m); } };
    addEventListener('keydown', key, { signal: this.winSignal() }); draw();
    sh = this.sheet(el('div', { class: 'title', text: Tr('🧶 Котята 2048') }), el('div', { class: 'prow' }, el('span', {}, Tr('Очки: '), score), el('span', { class: 'muted', text: Tr(`Рекорд: {a}`, { a: Play.st().best.g2048 || 0 }) })), grid,
      el('div', { class: 'row' }, ...[['←', 0], ['↑', 2], ['↓', 3], ['→', 1]].map(([t, d]) => el('button', { class: 'btn small alt', text: t, onclick: () => move(d) }))),
      el('details', { class: 'odds' }, el('summary', { text: Tr('Правила') }), el('div', { text: PLAY_GAMES.g2048.text + Tr(' Проводи пальцем по полю (или нажимай стрелки).') }),
        el('div', { text: Tr(`Котята: {a}. Монеты: 1 за каждые {g2048} очков, не больше {g20482} за партию.`, { a: K2048.slice(1, 12).join(' → '), g2048: BALANCE.play.per.g2048, g20482: BALANCE.play.cap.g2048 }) })),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Закончить'), onclick: () => { if (done) return; done = true; const r = Play.finish('g2048', G.score); sh.close(); this.playEnd('g2048', r, () => this.play2048()); } }),
        el('button', { class: 'btn alt', text: Tr('Заново'), onclick: () => { done = true; sh.close(); this.play2048(); } }))); },

  /* ---------- Котики по корзинкам ---------- */
  playSort(n){ let sh, L = Play.sortLevel(n), sel = -1; const wrap = el('div', { class: 'sortbox' }), info = el('span', { class: 'muted' });
    const draw = () => { wrap.replaceChildren(...L.b.map((stack, i) => { const b = el('button', { class: 'basket' + (i === sel ? ' sel' : ''), onclick: () => tap(i) });
        const inner = el('div', { class: 'bstack' }); stack.forEach((v, j) => { const c = el('div', { class: 'bcat' + (i === sel && j === stack.length - 1 ? ' up' : '') }); c.innerHTML = PlayArt.kitty(SORT_COLORS[v]); inner.append(c); });
        b.append(inner, el('div', { class: 'bwick' })); return b; })); info.textContent = Tr(`Уровень {a} · ходов: {moves}`, { a: L.n + 1, moves: L.moves }); };
    const tap = i => { if (sel < 0){ if (L.b[i].length){ sel = i; Sound.play('blip'); } } else if (sel === i){ sel = -1; } else { if (Play.sortMove(L, sel, i)) Sound.play('pop'); else Sound.play('soft'); sel = -1;
        if (Play.sortDone(L)){ draw(); const r = Play.sortWin(L.n); FX.burst(innerWidth / 2, innerHeight / 3, 18); Sound.play('fanfare');
          setTimeout(() => { sh.close(); let s2; s2 = this.sheet(el('div', { class: 'title', text: Tr('Все котики по корзинкам! 🧺') }), el('p', { style: 'text-align:center', text: Tr(`Уровень {a} за {b}. {c} {d}`, { a: L.n + 1, b: nw(L.moves, 'ход', 'хода', 'ходов'), c: r.coins ? `+${nw(r.coins, 'монета', 'монеты', 'монет')}.` : '', d: r.task ? Tr('Задание дня выполнено!') : '' }) }),
            el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Следующий уровень'), onclick: () => { s2.close(); this.playSort(L.n + 1); } }), el('button', { class: 'btn alt', text: Tr('Во дворик'), onclick: () => { s2.close(); this.openPlayground(); } }))); }, 600); return; } }
      draw(); };
    draw();
    sh = this.sheet(el('div', { class: 'title', text: Tr('🧺 Котики по корзинкам') }), el('div', { class: 'prow' }, info, el('span', { class: 'muted', text: Tr(`Пройдено: {sortLv}`, { sortLv: Play.st().sortLv }) })), wrap,
      el('details', { class: 'odds' }, el('summary', { text: Tr('Правила') }), el('div', { text: PLAY_GAMES.sort.text + Tr(' Нажми на корзинку, потом на другую — верхний котик (и такие же под ним) перепрыгнет, если там пусто или сверху кот того же окраса. В корзинке помещается 4 кота.') }),
        el('div', { text: Tr(`За первый проход уровня — {a}. Каждый уровень точно решается. Можно отменять ходы.`, { a: nw(BALANCE.play.sortCoins, 'монета', 'монеты', 'монет') }) })),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Отменить ход'), onclick: () => { if (Play.sortUndo(L)){ sel = -1; draw(); } } }), el('button', { class: 'btn alt', text: Tr('Заново'), onclick: () => { L = Play.sortLevel(L.n); sel = -1; draw(); } }),
        el('button', { class: 'btn alt', text: Tr('Во дворик'), onclick: () => { sh.close(); this.openPlayground(); } }))); },
});
