/* Окно награды за 5-й уровень и звания. Пункт 19: вынесено из ui/yadro-ui.js без изменений поведения. */
/* ===== Ядро 5: окно выбора награды за 5-й, 10-й… уровень; звание рядом с именем ===== */
Object.assign(UI, {
  levelChoice(L, onDone){ const opts = LevelChoice.options(L); if (!LevelChoice.pending().includes(L)){ if (onDone) onDone(); return null; } let sh, picked = false;
    const end = () => { if (onDone){ const f = onDone; onDone = null; f(); } };
    const btn = o => el('button', { class: 'lchoice', onclick: () => { if (picked) return; const r = LevelChoice.pick(L, o.id); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
        picked = true; Sound.play('fanfare'); const b = sh.sh.getBoundingClientRect(); FX.burst(innerWidth / 2, b.top + 120, 16); this.toast(Tr(`Награда: {text}`, { text: r.text })); sh.close(); end(); this.navDots(); if (this.current === 'home') this.renderHome(); } },
      el('span', { class: 'lci', text: o.icon }), el('b', { text: o.name }), o.hint ? el('small', { text: o.hint }) : null);
    sh = this.sheet(el('div', { class: 'title', text: Tr(`Награда за {L}-й уровень`, { L }) }), el('div', { class: 'sub', text: Tr('Выбери одну — любая пригодится. Остальные награды за уровни никуда не денутся.') }),
      el('div', { class: 'lchoices' }, ...opts.map(btn)), el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Решу позже'), onclick: () => { sh.close(); end(); } })));
    const watch = setInterval(() => { if (!sh.bg.isConnected){ clearInterval(watch); end(); } }, 400); return sh; },
});
(function(){ const lu = UI.levelUp.bind(UI); UI.levelUp = function(L){ lu(L); if (Dynasty.quiet || L % BALANCE.core.choiceEvery || !LevelChoice.pending().includes(L)) return;
    this.queueCel(() => new Promise(res => this.levelChoice(L, res))); };
  const od = UI.openDynasty.bind(UI); UI.openDynasty = function(){ const r = od(); try { const sub = r.sh.querySelector('.sub'); const nx = Rank.next();
      if (sub) sub.before(el('div', { class: 'rankline', text: Tr(`Звание династии: {a}`, { a: Rank.of() }) + (nx ? Tr(` · следующее «{a}» на {b}-м уровне`, { a: nx[1], b: nx[0] }) : '') }));
      const p = LevelChoice.pending(); if (p.length && sub) sub.after(el('button', { class: 'btn', style: 'margin:8px auto;display:block', text: Tr(`🎁 Выбрать награду за {a}-й уровень`, { a: p[0] }), onclick: () => { r.close(); this.levelChoice(p[0]); } })); } catch (e) {} return r; };
  const os = UI.openSettings.bind(UI); UI.openSettings = function(){ const r = os(); try { const row = r && r.sh && r.sh.querySelector('input.name'); if (row) row.closest('.setrow').after(el('div', { class: 'rankline', text: Tr(`Звание династии: {a}`, { a: Rank.of() }) })); } catch (e) {} return r; };
  const dp = UI.dynPill.bind(UI); UI.dynPill = function(){ dp(); const b = $('#dyn'); if (b && S && S.dyn){ b.title = Tr(`Уровень династии · {a}`, { a: Rank.of() }); b.setAttribute('aria-label', Tr(`Уровень династии {a}, звание «{b}»`, { a: Dynasty.level(), b: Rank.of() })); } };
})();
