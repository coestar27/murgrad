/* Окно награды за 5-й уровень и звания. Пункт 19: вынесено из ui/yadro-ui.js без изменений поведения. */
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
