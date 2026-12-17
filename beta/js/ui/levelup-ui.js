/* Пункт 14: окно повышения уровня. Если уровней набралось несколько сразу — одно общее окно со всем, что открылось
   (награды каждого уровня, новые места в городе, выбор награды), а не цепочка окон. Мифические коты по-прежнему
   приходят своим торжественным окном — сразу после общего. */
(function(){
  const pend = new Set(); let tm = 0;
  const schedule = () => { clearTimeout(tm); tm = setTimeout(() => UI.levelFlush(), 650); }; // Dynasty.add зовёт levelUp через 400 мс — ждём всех
  // Все уровни, пройденные одним начислением (Dynasty.add сообщает только последний).
  const add = Dynasty.add.bind(Dynasty);
  Dynasty.add = function(kind, n){ const b = this.level(), r = add(kind, n), a = this.level();
    if (a > b && !this.quiet && typeof UI !== 'undefined' && UI._ready){ for (let L = b + 1; L <= a; L++) pend.add(L); schedule(); } return r; };
  UI.levelUp = function(L){ this.dynPill(); if (Dynasty.quiet || !isNum(L, 1, 999)) return; pend.add(L); schedule(); };
  /** Собрать всё, что открылось на уровнях levels, в одно окно (данные — для теста и для окна). */
  UI.levelSummary = function(levels){ const L = levels.slice().sort((a, b) => a - b), top = L[L.length - 1], R = Dynasty.lastReward || {}, rows = [];
    for (const l of L){ const rw = R[l]; if (rw) rows.push(`${L.length > 1 ? l + Tr('-й уровень: ') : ''}${rw.text}${rw.card ? ' — ' + rw.card : ''}`); }
    const places = typeof CityGate !== 'undefined' ? CityGate.announce() : [];
    if (places.length) rows.push((places.length > 1 ? Tr('Новые места в городе: ') : Tr('Новое место в городе: ')) + places.map(id => CityGate.NAMES[id]).join(', '));
    const choice = typeof LevelChoice !== 'undefined' ? LevelChoice.pending().filter(l => l <= top) : [];
    if (choice.length) rows.push(choice.length > 1 ? Tr(`Награды на выбор: {n} — выберешь дальше`, { n: choice.length }) : Tr(`Награда на выбор за {a}-й уровень — выберешь дальше`, { a: choice[0] }));
    const next = DYN_MYTH_IDS.find(id => MYTHS[id].level > top);
    const foot = next ? Tr(`Следующая мифическая награда — на уровне {a}.`, { a: MYTHS[next].level }) : BALANCE.levelRewards[top + 1] ? Tr('На следующем уровне тоже ждёт подарок.') : Tr('Все мифические коты уже в династии!');
    return { title: L.length > 1 ? Tr(`Династия: уровни {a}–{top}!`, { a: L[0], top }) : Tr(`Династия: уровень {top}!`, { top }), rows, foot, choice, places, levels: L }; };
  UI.levelFlush = function(){ if (!pend.size) return; const levels = [...pend]; pend.clear(); const s = this.levelSummary(levels);
    this.queueCel(() => { Sound.play('fanfare'); const list = s.rows.length ? el('ul', { class: 'lvlrows' }, ...s.rows.map(t => el('li', { text: t }))) : null;
      return FX.celebrate(s.title, s.foot, 'big', list); });
    for (const l of s.choice) this.queueCel(() => LevelChoice.pending().includes(l) ? new Promise(res => this.levelChoice(l, res)) : null);
    this.dynPill(); return s; };
})();
