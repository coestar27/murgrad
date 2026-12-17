/* Что откроется дальше и лента на «Доме». Пункт 19: вынесено из ui/yadro-ui.js без изменений поведения. */
/* Волна «Ядро»: экраны. Тексты игрока — только через textContent; innerHTML — только для SVG, который рисует сама игра. */

/* ===== Ядро 1: под полоской уровня — что откроется дальше ===== */
(function(){ const pill = UI.dynPill.bind(UI);
  UI.dynPill = function(){ pill(); const lw = document.querySelector('.top .lw'); if (!lw || !S || !S.dyn) return;
    let n = document.getElementById('dynnext'); if (!n){ n = el('button', { class: 'dynnext', id: 'dynnext', onclick: () => this.openDynasty() }); lw.append(n); }
    const P = Dynasty.progress(), t = Unlocks.short(P.lvl); n.textContent = t ? '→ ' + t : (P.need ? Tr(`ещё {a} опыта`, { a: P.need - P.cur }) : Tr('все награды получены'));
    n.title = P.need ? Tr(`Опыт: {cur} из {need}`, { cur: P.cur, need: P.need }) : ''; n.setAttribute('aria-label', Tr('Что откроется дальше: ') + n.textContent); };
  const od = UI.openDynasty.bind(UI);
  UI.openDynasty = function(){ const r = od(); try { const bar = r && r.sh && r.sh.querySelector('.bar'); const nx = Unlocks.next(Dynasty.level(), 3);
      if (bar && nx.length) bar.after(el('h3', { text: Tr('Что впереди') }), ...nx.map(x => el('div', { class: 'lvlrow' }, el('span', { text: x.items.map(i => `${i.icon} ${i.text}`).join(' · ') }), el('b', { text: Tr(`уровень {lv}`, { lv: x.lv }) })))); } catch (e) {}
    return r; };
})();

/* ===== Ядро 2: лента «Что сейчас готово» на «Доме» и точки на вкладках ===== */
Object.assign(UI, {
  feedBlock(){ const items = Feed.items(); if (!items.length) return null;
    return el('div', { class: 'feed', role: 'list', 'aria-label': Tr('Что сейчас готово') }, ...items.slice(0, 6).map(it => el('button', { class: 'fcard', role: 'listitem', onclick: () => { Sound.play('blip'); it.go(); this.navDots(); } },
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
