/* Окно раскрытия котят. Пункт 19: вынесено из ui/yadro-ui.js без изменений поведения. */
/* ===== Ядро 3: окно раскрытия котят. «Пропустить» — всё сразу; «Быстрое рождение» — окно не показывается вовсе. ===== */
Object.assign(UI, {
  birthReveal(r){ if (!r || !r.kittens || !r.kittens.length || Reveal.fast()) return Promise.resolve();
    const reduced = typeof DayClock !== 'undefined' && DayClock.reduced && DayClock.reduced();
    return new Promise(done => { let idx = 0, skip = false, timers = [], sh; const T = (f, ms) => timers.push(setTimeout(f, ms));
      const stage = el('div', { class: 'brv' }), next = el('button', { class: 'btn', text: Tr('Дальше') }), skipB = el('button', { class: 'btn alt', text: Tr('Пропустить') });
      const fastC = el('input', { type: 'checkbox', onchange: e => { if (e.target.checked) S.settings.fastBirth = true; else delete S.settings.fastBirth; Save.schedule(); } });
      fastC.checked = Reveal.fast();
      const finish = () => { timers.forEach(clearTimeout); timers = []; if (sh) sh.close(); };
      const show = () => { timers.forEach(clearTimeout); timers = []; const k = r.kittens[idx], chips = Reveal.chips(k), art = this.catArt(k, 'brvart'), list = el('div', { class: 'brvchips' });
        const nodes = chips.map(c => el('div', { class: 'brvc' + (c.rare ? ' rare' : '') + (c.mut ? ' mut' : '') }, el('small', { text: c.label }), el('b', { text: c.name })));
        list.append(...nodes); stage.replaceChildren(el('div', { class: 'brvhead', text: r.kittens.length > 1 ? Tr(`Котёнок {a} из {n}`, { a: idx + 1, n: r.kittens.length }) : Tr('Родился котёнок!') }), art, el('div', { class: 'brvname', text: k.name }), list);
        const last = idx === r.kittens.length - 1; next.textContent = last ? Tr('Готово') : Tr('Следующий котёнок'); next.disabled = true;
        const end = () => { art.classList.add('on'); next.disabled = false; if (!skip) Sound.catMeow(k, .6); };
        if (skip || reduced){ nodes.forEach(n => n.classList.add('on')); end(); return; }
        let t = 350; chips.forEach((c, i) => { t += Reveal.delay(c); T(() => { nodes[i].classList.add('on'); if (c.rare){ Sound.play('rare'); const b = nodes[i].getBoundingClientRect(); FX.sparkle(b.left + b.width / 2, b.top + b.height / 2, 10, 40); } else Sound.play('tap'); }, t); });
        T(end, t + 450); };
      next.onclick = () => { if (idx < r.kittens.length - 1){ idx++; show(); } else finish(); };
      skipB.onclick = () => { skip = true; if (next.disabled) show(); else finish(); };
      sh = this.sheet(el('div', { class: 'title', text: Tr('Знакомство с котятами') }), stage, el('div', { class: 'row' }, skipB, next),
        el('label', { class: 'brvfast' }, fastC, el('span', { text: Tr('Быстрое рождение (без раскрытия)') })));
      sh.sh.classList.add('brvsheet'); let fin = false; const once = () => { if (fin) return; fin = true; clearInterval(watch); timers.forEach(clearTimeout); done(); };
      const bgClose = sh.close; sh.close = () => { bgClose(); once(); };
      const watch = setInterval(() => { if (!sh.bg.isConnected) once(); }, 300); // закрыли тапом мимо окна — праздник идёт дальше
      show(); }); },
});
