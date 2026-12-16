/* Волна «Ядро»: экраны. Тексты игрока — только через textContent; innerHTML — только для SVG, который рисует сама игра. */

/* ===== Ядро 1: под полоской уровня — что откроется дальше ===== */
(function(){ const pill = UI.dynPill.bind(UI);
  UI.dynPill = function(){ pill(); const lw = document.querySelector('.top .lw'); if (!lw || !S || !S.dyn) return;
    let n = document.getElementById('dynnext'); if (!n){ n = el('button', { class: 'dynnext', id: 'dynnext', onclick: () => this.openDynasty() }); lw.append(n); }
    const P = Dynasty.progress(), t = Unlocks.short(P.lvl); n.textContent = t ? '→ ' + t : (P.need ? `ещё ${P.need - P.cur} опыта` : 'все награды получены');
    n.title = P.need ? `Опыт: ${P.cur} из ${P.need}` : ''; n.setAttribute('aria-label', 'Что откроется дальше: ' + n.textContent); };
  const od = UI.openDynasty.bind(UI);
  UI.openDynasty = function(){ const r = od(); try { const bar = r && r.sh && r.sh.querySelector('.bar'); const nx = Unlocks.next(Dynasty.level(), 3);
      if (bar && nx.length) bar.after(el('h3', { text: 'Что впереди' }), ...nx.map(x => el('div', { class: 'lvlrow' }, el('span', { text: x.items.map(i => `${i.icon} ${i.text}`).join(' · ') }), el('b', { text: `уровень ${x.lv}` })))); } catch (e) {}
    return r; };
})();

/* ===== Ядро 2: лента «Что сейчас готово» на «Доме» и точки на вкладках ===== */
Object.assign(UI, {
  feedBlock(){ const items = Feed.items(); if (!items.length) return null;
    return el('div', { class: 'feed', role: 'list', 'aria-label': 'Что сейчас готово' }, ...items.slice(0, 6).map(it => el('button', { class: 'fcard', role: 'listitem', onclick: () => { Sound.play('blip'); it.go(); this.navDots(); } },
      el('span', { class: 'fi', text: it.icon }), el('span', { class: 'ft' }, el('b', { text: it.title }), el('small', { text: it.text }))))); },
  /** Точки на нижних вкладках: там, где что-то ждёт (без чисел и без давления). */
  navDots(){ if (!S) return; const t = Feed.tabs(); document.querySelectorAll('#nav button').forEach(b => { const on = !!t[b.dataset.scr] && b.dataset.scr !== this.current;
    b.classList.toggle('dot', on); if (on) b.setAttribute('data-dot', '1'); else b.removeAttribute('data-dot'); }); },
  feedRefresh(){ if (this.current !== 'home' || document.hidden || document.querySelector('.sheet')) return this.navDots(); const s = $('#scr-home'), old = s && s.querySelector('.feed'), nb = this.feedBlock();
    if (old && nb) old.replaceWith(nb); else if (old) old.remove(); else if (nb && s) this.feedPlace(s, nb); this.navDots(); },
  /** Лента — в самом верху «Дома» (после подсказки обучения, если она стоит первой). */
  feedPlace(s, nb){ const f = s.firstElementChild; if (f && f.classList.contains('coach')) f.after(nb); else s.prepend(nb); },
});
(function(){ const rh = UI.renderHome.bind(UI), sh = UI.show.bind(UI);
  UI.renderHome = function(){ rh(); const nb = this.feedBlock(), s = $('#scr-home'); if (nb && s) UI.feedPlace(s, nb); };
  UI.show = function(id){ sh(id); this.navDots(); };
  setInterval(() => { try { if (UI._ready) UI.feedRefresh(); } catch (e) {} }, 30000);
})();

/* ===== Ядро 3: окно раскрытия котят. «Пропустить» — всё сразу; «Быстрое рождение» — окно не показывается вовсе. ===== */
Object.assign(UI, {
  birthReveal(r){ if (!r || !r.kittens || !r.kittens.length || Reveal.fast()) return Promise.resolve();
    const reduced = typeof DayClock !== 'undefined' && DayClock.reduced && DayClock.reduced();
    return new Promise(done => { let idx = 0, skip = false, timers = [], sh; const T = (f, ms) => timers.push(setTimeout(f, ms));
      const stage = el('div', { class: 'brv' }), next = el('button', { class: 'btn', text: 'Дальше' }), skipB = el('button', { class: 'btn alt', text: 'Пропустить' });
      const fastC = el('input', { type: 'checkbox', onchange: e => { if (e.target.checked) S.settings.fastBirth = true; else delete S.settings.fastBirth; Save.schedule(); } });
      fastC.checked = Reveal.fast();
      const finish = () => { timers.forEach(clearTimeout); timers = []; if (sh) sh.close(); };
      const show = () => { timers.forEach(clearTimeout); timers = []; const k = r.kittens[idx], chips = Reveal.chips(k), art = this.catArt(k, 'brvart'), list = el('div', { class: 'brvchips' });
        const nodes = chips.map(c => el('div', { class: 'brvc' + (c.rare ? ' rare' : '') + (c.mut ? ' mut' : '') }, el('small', { text: c.label }), el('b', { text: c.name })));
        list.append(...nodes); stage.replaceChildren(el('div', { class: 'brvhead', text: r.kittens.length > 1 ? `Котёнок ${idx + 1} из ${r.kittens.length}` : 'Родился котёнок!' }), art, el('div', { class: 'brvname', text: k.name }), list);
        const last = idx === r.kittens.length - 1; next.textContent = last ? 'Готово' : 'Следующий котёнок'; next.disabled = true;
        const end = () => { art.classList.add('on'); next.disabled = false; if (!skip) Sound.catMeow(k, .6); };
        if (skip || reduced){ nodes.forEach(n => n.classList.add('on')); end(); return; }
        let t = 350; chips.forEach((c, i) => { t += Reveal.delay(c); T(() => { nodes[i].classList.add('on'); if (c.rare){ Sound.play('rare'); const b = nodes[i].getBoundingClientRect(); FX.sparkle(b.left + b.width / 2, b.top + b.height / 2, 10, 40); } else Sound.play('tap'); }, t); });
        T(end, t + 450); };
      next.onclick = () => { if (idx < r.kittens.length - 1){ idx++; show(); } else finish(); };
      skipB.onclick = () => { skip = true; if (next.disabled) show(); else finish(); };
      sh = this.sheet(el('div', { class: 'title', text: 'Знакомство с котятами' }), stage, el('div', { class: 'row' }, skipB, next),
        el('label', { class: 'brvfast' }, fastC, el('span', { text: 'Быстрое рождение (без раскрытия)' })));
      sh.sh.classList.add('brvsheet'); let fin = false; const once = () => { if (fin) return; fin = true; clearInterval(watch); timers.forEach(clearTimeout); done(); };
      const bgClose = sh.close; sh.close = () => { bgClose(); once(); };
      const watch = setInterval(() => { if (!sh.bg.isConnected) once(); }, 300); // закрыли тапом мимо окна — праздник идёт дальше
      show(); }); },
});

/* ===== Ядро 4: экран «Разведение» — не пустой: мечта, растущие котята, заказы на разведение, последний помёт ===== */
Object.assign(UI, {
  breedExtras: [], // этапы добавляют сюда свои блоки (функции → элемент или null); порядок — порядок добавления
  growBlock(){ const now = Date.now(), list = Cats.list().filter(c => c.home !== 'guest' && !Cats.isGrown(c)).sort((a, b) => a.grownAt - b.grownAt); if (!list.length) return null;
    return el('div', { class: 'box bxgrow' }, el('h3', { text: `Растут: ${list.length}` }), el('div', { class: 'bxlist' }, ...list.slice(0, 6).map(c => {
      const tot = Math.max(1, c.grownAt - (c.born || c.grownAt - 3600e3)), p = Math.max(0, Math.min(1, 1 - (c.grownAt - now) / tot)), m = Math.max(1, Math.ceil((c.grownAt - now) / 60000));
      return el('button', { class: 'bxkit', onclick: () => this.openCat(c.id) }, this.catArt(c, 'bxart'), el('b', { text: c.name }), el('small', { text: `ещё ${m} мин` }), el('i', { class: 'bxbar' }, el('span', { style: `transform:scaleX(${p.toFixed(3)})` }))); })),
      list.length > 6 ? el('p', { class: 'muted', text: `И ещё ${list.length - 6}.` }) : null); },
  breedOrdersBlock(){ const os = Orders.visible().filter(o => o.type === 'breed'); if (!os.length) return null;
    return el('div', { class: 'box bxord' }, el('h3', { text: 'Заказы на разведение' }), ...os.map(o => el('div', { class: 'bxo' },
      el('div', { class: 'who', text: [o.from, o.building].filter(Boolean).join(' · ') }), el('div', { text: 'Нужен кот: ' + Orders.needText(o.need) }),
      typeof Dream !== 'undefined' ? el('button', { class: 'btn small alt', text: 'Сделать мечтой', onclick: () => this.dreamFromNeed(o.need) }) : null))); },
  litterBlock(){ const day = Date.now() - 24 * 3600e3, list = Cats.list().filter(c => c.home !== 'guest' && Array.isArray(c.parents) && (c.born || 0) > day).sort((a, b) => b.born - a.born).slice(0, 4); if (!list.length) return null;
    return el('div', { class: 'box bxlit' }, el('h3', { text: 'Недавно родились' }), el('div', { class: 'bxlist' }, ...list.map(c => el('button', { class: 'bxkit', onclick: () => this.openCat(c.id) },
      this.catArt(c, 'bxart'), el('b', { text: c.name }), el('small', { class: 'bxr ' + playerView(c).rarity.tier, text: playerView(c).rarity.name }))))); },
});
UI.breedExtras.push(() => UI.growBlock(), () => UI.breedOrdersBlock(), () => UI.litterBlock());
(function(){ const rb = UI.renderBreed.bind(UI);
  UI.renderBreed = function(){ rb(); const s = $('#scr-breed'); if (!s || Breeding.tutorialActive()) return; for (const f of this.breedExtras){ try { const n = f(); if (n) s.append(n); } catch (e) {} } };
  setInterval(() => { try { if (UI._ready && UI.current === 'breed' && !document.hidden && !document.querySelector('.sheet')){ const g = document.querySelector('#scr-breed .bxgrow'), n = UI.growBlock(); if (g && n) g.replaceWith(n); else if (g) UI.renderBreed(); } } catch (e) {} }, 30000);
})();

/* ===== Ядро 5: окно выбора награды за 5-й, 10-й… уровень; звание рядом с именем ===== */
Object.assign(UI, {
  levelChoice(L, onDone){ const opts = LevelChoice.options(L); if (!LevelChoice.pending().includes(L)){ if (onDone) onDone(); return null; } let sh, picked = false;
    const end = () => { if (onDone){ const f = onDone; onDone = null; f(); } };
    const btn = o => el('button', { class: 'lchoice', onclick: () => { if (picked) return; const r = LevelChoice.pick(L, o.id); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
        picked = true; Sound.play('fanfare'); const b = sh.sh.getBoundingClientRect(); FX.burst(innerWidth / 2, b.top + 120, 16); this.toast(`Награда: ${r.text}`); sh.close(); end(); this.navDots(); if (this.current === 'home') this.renderHome(); } },
      el('span', { class: 'lci', text: o.icon }), el('b', { text: o.name }), o.hint ? el('small', { text: o.hint }) : null);
    sh = this.sheet(el('div', { class: 'title', text: `Награда за ${L}-й уровень` }), el('div', { class: 'sub', text: 'Выбери одну — любая пригодится. Остальные награды за уровни никуда не денутся.' }),
      el('div', { class: 'lchoices' }, ...opts.map(btn)), el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Решу позже', onclick: () => { sh.close(); end(); } })));
    const watch = setInterval(() => { if (!sh.bg.isConnected){ clearInterval(watch); end(); } }, 400); return sh; },
});
(function(){ const lu = UI.levelUp.bind(UI); UI.levelUp = function(L){ lu(L); if (Dynasty.quiet || L % BALANCE.core.choiceEvery || !LevelChoice.pending().includes(L)) return;
    this.queueCel(() => new Promise(res => this.levelChoice(L, res))); };
  const od = UI.openDynasty.bind(UI); UI.openDynasty = function(){ const r = od(); try { const sub = r.sh.querySelector('.sub'); const nx = Rank.next();
      if (sub) sub.before(el('div', { class: 'rankline', text: `Звание династии: ${Rank.of()}` + (nx ? ` · следующее «${nx[1]}» на ${nx[0]}-м уровне` : '') }));
      const p = LevelChoice.pending(); if (p.length && sub) sub.after(el('button', { class: 'btn', style: 'margin:8px auto;display:block', text: `🎁 Выбрать награду за ${p[0]}-й уровень`, onclick: () => { r.close(); this.levelChoice(p[0]); } })); } catch (e) {} return r; };
  const os = UI.openSettings.bind(UI); UI.openSettings = function(){ const r = os(); try { const row = r && r.sh && r.sh.querySelector('input.name'); if (row) row.closest('.setrow').after(el('div', { class: 'rankline', text: `Звание династии: ${Rank.of()}` })); } catch (e) {} return r; };
  const dp = UI.dynPill.bind(UI); UI.dynPill = function(){ dp(); const b = $('#dyn'); if (b && S && S.dyn){ b.title = `Уровень династии · ${Rank.of()}`; b.setAttribute('aria-label', `Уровень династии ${Dynasty.level()}, звание «${Rank.of()}»`); } };
})();

/* ===== Ядро 6: «Мечта заводчика» — блок на экране «Разведение» и окно выбора признаков ===== */
Object.assign(UI, {
  dreamBlock(){ const t = Dream.target(), pct = x => x >= .995 ? '100' : x >= .1 ? Math.round(x * 100) + '' : x >= .01 ? (x * 100).toFixed(1).replace('.', ',') : x > 0 ? '<1' : '0';
    if (!t) return el('div', { class: 'box dream empty' }, el('h3', { text: '🌟 Мечта заводчика' }), el('p', { class: 'muted', text: 'Загадай, какого кота хочешь вывести: окрас, узор, глаза, черты — до 5 признаков. Покажу честный шанс по тому, что ты знаешь, лучшую пару и план.' }),
      el('div', { class: 'row' }, el('button', { class: 'btn', text: 'Загадать мечту', onclick: () => this.dreamEdit() })));
    const pr = Dream.progress(t), names = Object.entries(t).map(([g, p]) => ({ g, n: Genetics.phenoInfo(g, p).name, ok: pr.best && Cats.pheno(pr.best)[g] === p }));
    const box = el('div', { class: 'box dream' }, el('h3', { text: '🌟 Мечта заводчика' }),
      el('div', { class: 'dchips' }, ...names.map(x => el('span', { class: 'dchip' + (x.ok ? ' ok' : ''), text: (x.ok ? '✓ ' : '') + x.n }))),
      el('div', { class: 'bar' }, el('i', { style: `width:${Math.round(pr.have / pr.need * 100)}%` })),
      el('div', { class: 'muted', text: pr.best ? `Ближе всех: ${pr.best.name} — ${pr.have} из ${pr.need}.` : `Пока ни у кого нет этих признаков.` }));
    if (pr.done){ box.append(el('div', { class: 'dwin', text: `Мечта исполнилась: ${pr.done.name}!` }), el('div', { class: 'row' }, el('button', { class: 'btn big', text: 'Забрать награду', onclick: () => {
        const r = Dream.claim(); if (r.error) return this.toast(r.error); Sound.play('fanfare'); FX.celebrate('Мечта исполнилась!', `${r.cat.name} — именно тот кот, о котором ты мечтал. +${r.coins} монет и опыт династии. Можно загадать новую мечту!`, 'big', this.catArt(r.cat, 'cel')).then(() => this.renderBreed()); } })));
      return box; }
    const P = Dream.pairs(t, 3);
    if (!P.length) box.append(el('p', { class: 'dnote', text: 'Среди твоих котов пока нет пары, которая может дать такого котёнка. Смотри план ниже.' }));
    else { const b = P[0], wide = b.hi - b.lo > .02 && b.hi > b.lo * 1.5;
      box.append(el('div', { class: 'dpair' }, el('b', { text: `Лучшая пара: ${b.A.name} × ${b.B.name}` }),
        el('div', { text: `Шанс на котёнка мечты: ${pct(b.p)}%` + (wide ? ` (по твоим сведениям — от ${pct(b.lo)} до ${pct(b.hi)}%)` : '') + (b.p > 0 ? (Dream.litters(b.p) <= 30 ? ` · в среднем ~${Dream.litters(b.p)} помёт(ов)` : ' · за один шаг долго — проще собрать признаки по частям (см. план)') : '') }),
        el('button', { class: 'btn small', text: 'Выбрать эту пару', onclick: () => { this.pair = [b.A.id, b.B.id]; this.renderBreed(); window.scrollTo({ top: 0, behavior: 'smooth' }); } })));
      if (P.length > 1) box.append(el('div', { class: 'muted', text: 'Ещё варианты: ' + P.slice(1).map(x => `${x.A.name} × ${x.B.name} — ${pct(x.p)}%`).join('; ') }));
      const adv = Dream.advice(b, t); if (adv.length || b.p < .01) box.append(el('div', { class: 'dadv' }, el('b', { text: adv.length ? 'Не хватает сведений — прогноз станет точнее, если проверить:' : 'Шанс пока очень мал.' }), ...adv.map(a => el('div', { text: '• ' + a.text })))); }
    box.append(el('details', { class: 'dplan' }, el('summary', { text: 'План на несколько поколений' }), ...Dream.plan(t).map((s, i) => el('div', { text: `${i + 1}. ${s}` }))),
      el('div', { class: 'row' }, el('button', { class: 'btn small alt', text: 'Изменить мечту', onclick: () => this.dreamEdit() }), el('button', { class: 'btn small alt', text: 'Отказаться', onclick: () => { Dream.clear(); this.renderBreed(); } })));
    return box; },
  dreamEdit(pre){ const cur = { ...(pre || Dream.target() || {}) }, rows = []; let sh; const count = el('div', { class: 'muted' }), upd = () => count.textContent = `Выбрано: ${Object.keys(cur).length} из ${BALANCE.core.dream.max}`;
    for (const gid of GENE_IDS){ const ch = Dream.choices(gid); if (!ch.length) continue; const sel = el('select', { class: 'w6sel', 'aria-label': GENES[gid].name });
      sel.append(el('option', { value: '', text: 'не важно' })); ch.forEach(p => sel.append(el('option', { value: p, text: Genetics.phenoInfo(gid, p).name }))); sel.value = cur[gid] || '';
      sel.addEventListener('change', () => { if (sel.value){ if (!cur[gid] && Object.keys(cur).length >= BALANCE.core.dream.max){ sel.value = ''; return this.toast(`Не больше ${BALANCE.core.dream.max} признаков.`); } cur[gid] = sel.value; } else delete cur[gid]; upd(); });
      rows.push(el('label', { class: 'setrow' }, el('span', { text: GENES[gid].name }), sel)); }
    upd(); sh = this.sheet(el('div', { class: 'title', text: 'Какого кота ты хочешь?' }), el('div', { class: 'sub', text: 'В списках — только признаки, которые ты уже встречал (они есть в Котопедии).' }), count, ...rows,
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Отмена', onclick: () => sh.close() }), el('button', { class: 'btn', text: 'Загадать', onclick: () => { const r = Dream.set(cur); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
        Sound.play('chime'); sh.close(); if (this.current !== 'breed') this.show('breed'); else this.renderBreed(); } })));
    return sh; },
  dreamFromNeed(need){ const t = {}; for (const [g, p] of Object.entries(need || {})) if (Dream.choices(g).includes(p)) t[g] = p; if (!Object.keys(t).length) return this.toast('Таких признаков ты ещё не встречал — мечту пока не загадать.'); this.dreamEdit(t); },
});
UI.breedExtras.unshift(() => UI.dreamBlock());

/* ===== Ядро 7: детектив генов — подписи в блокноте и в окне догадки ===== */
(function(){ const np = UI.notebookPicker, on = UI.openNotebook;
  UI.notebookPicker = function(cat, gid){ const r = np.call(this, cat, gid), sub = r && r.sh && r.sh.querySelector('.sub'); if (!sub) return r;
    const cur = Cats.hypo(cat, gid), D = BALANCE.core.detective, txt = cur && cur.c === 1 ? '🔍 Это уже дело детектива — подтвердится котятами или у ветеринара.'
      : Detective.canCase(cat, gid) ? `🔍 Догадка станет делом детектива (свободно ${Detective.free()} из ${D.slots}). Подтвердят котята — +${BALANCE.xp.per.detective} опыта, ветеринар — +${BALANCE.xp.per.detectiveVet}.`
      : Detective.free() ? 'Эту догадку можно записать как заметку (делом она уже не станет).' : `Все ${D.slots} дела заняты — догадка будет просто заметкой, пока одно не раскроется.`;
    sub.after(el('div', { class: 'detline', text: txt })); return r; };
  UI.openNotebook = function(){ const r = on.call(this), sub = r && r.sh && r.sh.querySelector('.sub'); if (sub) sub.after(el('div', { class: 'detline',
      text: `🔍 Дела детектива: открыто ${Detective.open()} из ${BALANCE.core.detective.slots}, раскрыто ${Detective.st().n}. Награда — только когда догадку подтвердят котята или ветеринар.` }));
    return r; };
})();

/* ===== Ядро 8: свои породы — карточка кота, регистрация, «Мои породы» в Котопедии ===== */
CODEX_TABS.splice(1, 0, ['mybreeds', 'Мои породы']);
Object.assign(UI, {
  breedLine(cat){ const b = MyBreeds.ofCat(cat), can = !b && MyBreeds.canRegister(cat);
    if (!b && !can) return null;
    return el('div', { class: 'mybline' }, b ? el('div', {}, '🏅 Порода: ', el('b', { text: `«${b.n}»` }), el('span', { class: 'muted', text: b.friend ? ' — порода друга' : ' — твоя порода' }))
      : el('div', { text: '🧬 Три поколения подряд с одинаковыми признаками — можно зарегистрировать свою породу!' }),
      can ? el('button', { class: 'btn small', text: 'Зарегистрировать породу', onclick: () => this.breedRegister(cat) }) : null); },
  breedRegister(cat){ const line = MyBreeds.lineTraits(cat), B = MyBreeds.B(), rk = g => { const i = Genetics.phenoInfo(g, line[g]); return (RARITY.points[i.rarity] || 0) + (i.mutant ? 9 : 0) + (GENES[g].kind === 'trait' ? 1 : 0); }, order = Object.keys(line).sort((x, y) => rk(y) - rk(x)), pick = new Set(order.slice(0, Math.max(B.min, Math.min(B.max, order.filter(g => rk(g) > 0).length)))); let sh;
    const name = el('input', { class: 'name', maxlength: String(B.nameMax), placeholder: 'Название породы' }), cnt = el('div', { class: 'muted' }), upd = () => cnt.textContent = `Признаков: ${pick.size} (нужно ${B.min}–${B.max})`;
    const rows = order.map(g => [g, line[g]]).map(([g, p]) => { const cb = el('input', { type: 'checkbox' }); cb.checked = pick.has(g);
      cb.addEventListener('change', () => { if (cb.checked){ if (pick.size >= B.max){ cb.checked = false; return this.toast(`Не больше ${B.max} признаков.`); } pick.add(g); } else pick.delete(g); upd(); });
      return el('label', { class: 'setrow' }, el('span', { text: `${GENES[g].name}: ${Genetics.phenoInfo(g, p).name}` }), cb); });
    upd(); sh = this.sheet(el('div', { class: 'title', text: 'Новая порода' }), el('div', { class: 'sub', text: `${cat.name}, его родитель и дед (или бабушка) похожи по этим признакам. Выбери, что войдёт в породу, и придумай название.` }),
      cnt, ...rows, name, el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Отмена', onclick: () => sh.close() }), el('button', { class: 'btn', text: 'Зарегистрировать', onclick: () => {
        const r = MyBreeds.register(cat, name.value, [...pick]); if (r.error){ Sound.play('soft'); return this.toast(r.error); } sh.close(); Sound.play('fanfare');
        FX.celebrate('Новая порода!', `«${r.breed.n}»: ${MyBreeds.traitsText(r.breed.t)}. Её видно в карточке кота, в Котопедии и в коде для друзей.`, 'big', this.catArt(cat, 'cel')).then(() => this.openCat(cat.id, { quiet: true })); } })));
    return sh; },
});
(function(){ const oc = UI.openCat, rc = UI.renderCodex;
  UI.openCat = function(id, opts){ const r = oc.call(this, id, opts), cat = Cats.get(id), t = r && r.sh && r.sh.querySelector('.title'); if (t && cat){ const L = this.breedLine(cat); if (L) t.after(L); } return r; };
  UI.renderCodex = function(){ rc.call(this); if (this.codexTab !== 'mybreeds') return; const s = $('#scr-codex'), tabs = s.querySelector('.tabs'); if (!tabs) return;
    while (tabs.nextSibling) tabs.nextSibling.remove(); const L = MyBreeds.list(), B = MyBreeds.B();
    s.append(el('p', { class: 'muted', text: L.length ? `Твоих пород: ${L.length} из ${B.limit}.` : `Своих пород пока нет. Если у кота, его родителя и деда (или бабушки) совпадают ${B.min}–${B.max} видимых признака — в карточке кота появится кнопка «Зарегистрировать породу».` }));
    const grid = el('div', { class: 'cdx' });
    L.forEach((b, i) => { const ph = Codex.samplePheno(b.t), n = Cats.list().filter(c => !c.myth && c.home !== 'guest' && MyBreeds.matches(c, b.t)).length;
      grid.append(el('div', { class: 'cdxe on' }, svgBox('art', drawCat(ph, 5150 + i * 11, { char: 'calm', uid: 'mb' + i })), el('div', { class: 'k', text: 'своя порода' }), el('div', { class: 'nm', text: b.n }),
        el('div', { class: 'hint', text: MyBreeds.traitsText(b.t) }), el('div', { class: 'muted', style: 'font-size:11px', text: `Котов этой породы у тебя: ${n}` }))); });
    if (L.length) s.append(grid); };
})();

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

/* ===== Ядро 10: «Генетическая лаборатория» — окно, блок на «Разведении», кнопки в карточке кота ===== */
Object.assign(UI, {
  openLab(){ const B = Lab.B(); let sh; const done = (r, msg) => { if (r.error){ Sound.play('soft'); return this.toast(r.error); } Sound.play('coin'); this.toast(msg); sh.close(); this.openLab(); if (this.current === 'breed') this.renderBreed(); };
    const item = (icon, title, text, price, has, fn) => el('div', { class: 'labrow' }, el('span', { class: 'labi', text: icon }), el('div', { class: 'labt' }, el('b', { text: title }), el('div', { class: 'muted', text })),
      has ? el('span', { class: 'labok', text: '✓' }) : el('button', { class: 'btn small', text: price + ' 🪙', onclick: fn }));
    const K = Lab.growing().length;
    sh = this.sheet(el('div', { class: 'title', text: '🧪 Генетическая лаборатория' }), el('div', { class: 'sub', text: 'Траты, которые помогают узнавать и планировать. Шансы котят они не меняют.' }),
      el('h3', { text: 'Помощь' }),
      item('🧬', 'Генетическая карта рода', 'В карточке кота: что известно про ген у кота, родителей, бабушек и дедушек — на одном листе.', B.map, Lab.has('map'), () => done(Lab.buyMap(), 'Карта рода теперь в карточке каждого кота')),
      K ? item('🧸', 'Тихий уголок', `Растущим котятам (${K}) — вдвое меньше ждать.`, Lab.cornerPrice(), false, () => done(Lab.corner(), 'Котята сладко спят в тихом уголке — растут вдвое быстрее'))
        : el('div', { class: 'labrow' }, el('span', { class: 'labi', text: '🧸' }), el('div', { class: 'labt' }, el('b', { text: 'Тихий уголок' }), el('div', { class: 'muted', text: `Пригодится, когда родятся котята: вдвое меньше ждать, ${Lab.B().corner} монет за котёнка.` }))),
      el('div', { class: 'muted', style: 'font-size:12px;margin:2px 0 8px', text: `Полный осмотр у ветеринара — в карточке кота: все неизвестные гены сразу, со скидкой ${Math.round((1 - B.exam) * 100)}%.` }),
      el('h3', { text: 'Газета и бродяги' }),
      (() => { const A = Lab.advertChoices(); if (!A.length) return el('p', { class: 'muted', text: 'Объявления появятся, когда встретишь первые признаки.' });
        const sel = el('select', { class: 'w6sel', 'aria-label': 'Признак для объявления' }); A.forEach((x, i) => sel.append(el('option', { value: String(i), text: `${GENES[x.gid].name}: ${x.name} — ${x.price} 🪙` })));
        return el('div', { class: 'labrow' }, el('span', { class: 'labi', text: '📰' }), el('div', { class: 'labt' }, el('b', { text: 'Объявление в газете' }), el('div', { class: 'muted', text: 'В город придёт бродяга с этим видимым признаком. Остальные гены — как у любого бродяги. Мутаций по объявлению не бывает.' }),
            el('div', { class: 'labsel' }, sel, el('button', { class: 'btn small', text: 'Дать', onclick: () => { const x = A[+sel.value]; done(Lab.advert(x.gid, x.pid), `По объявлению пришёл бродяга — загляни в «Город».`); } })))); })(),
      item('🐾', 'Позвать бродяг сейчас', 'Новая компания бродячих котов — без ожидания.', B.strays, false, () => done(Lab.callStrays(), 'В город пришли новые бродячие коты!')),      el('h3', { text: 'Книги библиотеки' }),
      ...Object.entries(LAB_BOOKS).map(([id, b]) => Lab.has('b', id) ? el('div', { class: 'labrow' }, el('span', { class: 'labi', text: b.icon }), el('div', { class: 'labt' }, el('b', { text: b.name }), el('div', { class: 'muted', text: b.text })))
        : item(b.icon, b.name, id === 'carriers' ? 'Подсказки, как искать носителей, и шансы носительства в карточке кота.' : 'Подсказки о генетике котов.', B.books[id], false, () => done(Lab.buyBook(id), `«${b.name}» — на полке. Открой лабораторию, чтобы прочитать.`))),
      el('h3', { text: 'Улучшения питомника' }),
      item('🔆', 'Тёплая детская', `Новые котята растут на ${Math.round(B.nurseryCut * 100)}% быстрее.`, B.upgrades.nursery, Lab.has('u', 'nursery'), () => done(Lab.buyUpgrade('nursery'), 'Детская стала тёплой и уютной')),
      item('🩺', 'Кабинет ветеринара', `Проверка гена дешевле на ${Math.round(B.cabinetCut * 100)}% (${Math.max(1, Math.round(CONFIG.vetPrice * (1 - B.cabinetCut)))} вместо ${CONFIG.vetPrice}).`, B.upgrades.cabinet, Lab.has('u', 'cabinet'), () => done(Lab.buyUpgrade('cabinet'), 'Ветеринар обустроил кабинет — проверки дешевле')),
      el('div', { class: 'row' }, el('button', { class: 'btn', text: 'Закрыть', onclick: () => sh.close() })));
    return sh; },
  openGeneMap(cat){ let sh, gid = GENE_IDS.find(g => !Know.fullyKnown(cat, g)) || GENE_IDS[0]; const body = el('div'), sel = el('select', { class: 'w6sel', 'aria-label': 'Ген' });
    GENE_IDS.forEach(g => sel.append(el('option', { value: g, text: GENES[g].name }))); sel.value = gid;
    const draw = () => { body.replaceChildren(...Lab.map(cat, sel.value).map(r => el('div', { class: 'gmrow' + (r.slots ? '' : ' none') }, el('span', { class: 'muted', text: r.who }), el('b', { text: r.name }),
      el('span', { class: 'gmal', text: r.slots ? r.slots.map(a => a ? GENES[sel.value].alleles[a].name : '?').join(' / ') : 'нет сведений' })))); };
    sel.addEventListener('change', draw); draw();
    sh = this.sheet(el('div', { class: 'title', text: `🧬 Карта рода: ${cat.name}` }), el('div', { class: 'sub', text: 'Только то, что ты знаешь: видимое, проверенное у ветеринара и понятое по котятам. «?» — пока загадка.' }), sel, body,
      el('div', { class: 'row' }, el('button', { class: 'btn', text: 'Закрыть', onclick: () => sh.close() })));
    return sh; },
  labCatExtras(cat){ if (!cat || cat.myth || cat.home === 'guest') return null; const n = Lab.unknown(cat).length, box = el('div', { class: 'labcat' });
    if (n) box.append(el('button', { class: 'btn small alt', text: `🩺 Полный осмотр: ${n} ген. — ${Lab.examPrice(cat)} 🪙`, onclick: () => { const r = Lab.exam(cat); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
      Sound.play('chime'); this.toast(`Ветеринар осмотрел ${cat.name}: узнано генов — ${r.n}`); this.openCat(cat.id, { quiet: true }); this.refresh(); } }));
    if (Lab.has('map') && Array.isArray(cat.parents)) box.append(el('button', { class: 'btn small alt', text: '🧬 Карта рода', onclick: () => this.openGeneMap(cat) }));
    if (Lab.has('b', 'carriers')){ const C = Lab.carrierChances(cat); if (C.length) box.append(el('div', { class: 'muted labch', text: 'Может носить скрыто (по твоим сведениям): ' + C.map(x => `${GENES[x.gid].alleles[x.a].name} ~${Math.round(x.p * 100)}%`).join(', ') })); }
    return box.children.length ? box : null; },
});
UI.breedExtras.push(() => el('div', { class: 'box labbox' }, el('div', { class: 'row' }, el('span', { text: '🧪 Генетическая лаборатория: карта рода, книги, тихий уголок, улучшения.' }), el('button', { class: 'btn small', text: 'Открыть', onclick: () => UI.openLab() }))));
(function(){ const oc = UI.openCat; UI.openCat = function(id, opts){ const r = oc.call(this, id, opts), cat = Cats.get(id), tb = r && r.sh && r.sh.querySelector('table.genes'); if (tb && cat){ const x = this.labCatExtras(cat); if (x) tb.after(x); } return r; }; })();
