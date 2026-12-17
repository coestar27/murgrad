/* Пункт 25: «Тайные следы» — маленькие расследования. На карте улицы — улики: клочок шерсти (окрас), след лапы (размер), рассказы жителей
   (уши, хвост, узор, лапки, длина шерсти). Подозреваемые — коты, нарисованные целиком: нужно найти того, чей ВИДИМЫЙ облик подходит ко всем уликам.
   Скрытых генов нет вовсе: у подозреваемых только облик. Каждый невиновный не совпадает ровно с одной уликой — значит, нужны все улики.
   Дела сезонные (по два на сезон, по настоящему календарю), каждый раз с новыми подозреваемыми — можно решать снова. Ошибка ничего не стоит: подсказка, какая улика не сошлась.
   Звёзды — по числу попыток. Необязательное поле S.trace = { best: { дело: звёзды } }. */
const TRACE_VALUES = { color: ['black', 'orange', 'gray', 'cream', 'chocolate'], pattern: ['tabby', 'solid', 'spots', 'bicolor'], ears: ['round', 'pointy', 'long'],
  tail: ['long', 'curly', 'bob'], fur: ['short', 'long'], size: ['normal', 'small', 'big'], paws: ['plain', 'socks', 'mittens'] };
const TRACE_CASES = [
  { id:'t_lilac', season:'spring', from:Tr('Лягушонок Лопушок'), name:Tr('Кто обломал сирень?'), intro:Tr('Ночью кто-то забрался на куст сирени и обломал ветки. Улики ещё свежие.'), clues:[{ k:'fur', a:'color' }, { k:'print', a:'size' }, { k:'say', a:'tail', who:Tr('Белка Юла') }] },
  { id:'t_cups', season:'spring', from:Tr('Кролик Кабачок'), name:Tr('Пропали стаканчики с рассадой'), intro:Tr('С подоконника исчезли три стаканчика рассады. На земле — следы.'), clues:[{ k:'print', a:'size' }, { k:'say', a:'ears', who:Tr('Утка Кряк-Кряк') }, { k:'say', a:'paws', who:Tr('Барашек Кудряш') }] },
  { id:'t_icecream', season:'summer', from:Tr('Мышка Безе'), name:Tr('Лизнули мороженое'), intro:Tr('Кто-то лизнул все шарики мороженого на витрине. Аккуратно, по разу.'), clues:[{ k:'fur', a:'color' }, { k:'say', a:'pattern', who:Tr('Ласточка Чирик') }, { k:'say', a:'tail', who:Tr('Ослик Латте') }] },
  { id:'t_kite', season:'summer', from:Tr('Белка Юла'), name:Tr('Запутанный воздушный змей'), intro:Tr('Воздушного змея запутали в клубок. Похоже, с ним играли.'), clues:[{ k:'print', a:'size' }, { k:'say', a:'fur', who:Tr('Енот Шнырь') }, { k:'say', a:'ears', who:Tr('Пингвин Окунёк') }] },
  { id:'t_apples', season:'autumn', from:Tr('Коровка Ряженка'), name:Tr('Яблоки в луже'), intro:Tr('Корзина яблок опрокинута, яблоки раскатились по луже. Кто-то очень торопился.'), clues:[{ k:'fur', a:'color' }, { k:'print', a:'size' }, { k:'say', a:'paws', who:Tr('Ёжиха Иголочка') }] },
  { id:'t_leaves', season:'autumn', from:Tr('Лягушонок Лопушок'), name:Tr('Разворошённая куча листьев'), intro:Tr('Аккуратную кучу листьев раскидали по всему саду. И, кажется, в ней кто-то спал.'), clues:[{ k:'say', a:'tail', who:Tr('Медведь Медок') }, { k:'fur', a:'color' }, { k:'say', a:'pattern', who:Tr('Хомяк Пончик') }] },
  { id:'t_snowman', season:'winter', from:Tr('Морж Усатик'), name:Tr('Кто украсил снеговика?'), intro:Tr('Снеговику кто-то приделал кошачьи уши из снега. Очень похоже на автопортрет.'), clues:[{ k:'print', a:'size' }, { k:'say', a:'ears', who:Tr('Гусыня Гагуша') }, { k:'fur', a:'color' }, { k:'say', a:'tail', who:Tr('Тюлень Бульк') }] },
  { id:'t_mittens', season:'winter', from:Tr('Голубь Штемпель'), name:Tr('Пропали варежки'), intro:Tr('С верёвки у почты пропали сушившиеся варежки. Их нашли в чьей-то лежанке.'), clues:[{ k:'say', a:'paws', who:Tr('Барсук Топотун') }, { k:'fur', a:'color' }, { k:'say', a:'fur', who:Tr('Болонка Чёлка') }] },
];
const Trace = {
  B(){ return BALANCE.missions.trace; },
  get(id){ return TRACE_CASES.find(c => c.id === id) || null; },
  best(id){ return (S && isObj(S.trace) && isObj(S.trace.best) && S.trace.best[id]) || 0; },
  open(id){ const c = this.get(id); return !!c && !!S && S.flags.tutorial >= TUTORIAL.done && c.season === Season.id(); },
  /** Текст улики: что видно и кто рассказал. Только видимые признаки. */
  clueText(cl, v){ const L = phenoLabel(cl.a, v).toLowerCase();
    if (cl.k === 'fur') return Tr(`Клочок шерсти на заборе: окрас — {L}.`, { L });
    if (cl.k === 'print') return Tr(`След лапы в грязи: кот {a}.`, { a: v === 'normal' ? Tr('среднего размера') : v === 'big' ? Tr('большой') : Tr('маленький') });
    return Tr(/[ая]$/.test(cl.who.split(' ')[0]) ? `{who}: «Я видела его! {b} — {L}».` : `{who}: «Я видел его! {b} — {L}».`, { who: cl.who, b: { tail: Tr('Хвост'), ears: Tr('Уши'), pattern: Tr('Узор'), paws: Tr('Лапки'), fur: Tr('Шерсть') }[cl.a], L }); },
  /** Новое расследование: подозреваемые с обликом, улики по виновнику. R — генератор случайных чисел (для тестов). */
  start(id, R = Math.random){ const c = this.get(id); if (!c) return null; const pick = a => a[(R() * a.length) | 0], n = c.clues.length + 1;
    const target = {}; c.clues.forEach(cl => { target[cl.a] = pick(TRACE_VALUES[cl.a]); });
    const names = CAT_NAMES.slice().sort(() => R() - .5).slice(0, n), sus = [];
    for (let i = 0; i < n; i++){ const ph = Genetics.phenotypeOf(Genetics.randomGenotype(R)); if (ph.color === 'white' || !TRACE_VALUES.color.includes(ph.color)) ph.color = pick(TRACE_VALUES.color);
      if (ph.pattern === 'point' || ph.pattern === 'patches' || !TRACE_VALUES.pattern.includes(ph.pattern)) ph.pattern = pick(TRACE_VALUES.pattern);
      Object.assign(ph, target); if (i > 0){ const cl = c.clues[(i - 1) % c.clues.length]; ph[cl.a] = pick(TRACE_VALUES[cl.a].filter(v => v !== target[cl.a])); }
      sus.push({ name: names[i] || Tr('Кот ') + (i + 1), pheno: ph, seed: (R() * 1e6) | 0, guilty: i === 0 }); }
    for (let i = sus.length - 1; i > 0; i--){ const j = (R() * (i + 1)) | 0; [sus[i], sus[j]] = [sus[j], sus[i]]; }
    return { id, target, sus, clues: c.clues.map(cl => ({ ...cl, text: this.clueText(cl, target[cl.a]), found: false })), tries: 0, done: false }; },
  /** Обвинить подозреваемого: правда — звёзды и награда; нет — подсказка, какая улика не совпала (без штрафа). */
  accuse(T, i){ const s = T && T.sus[i]; if (!s || T.done) return { error: Tr('Нет такого подозреваемого.') }; T.tries++;
    if (!s.guilty){ const bad = T.clues.find(cl => s.pheno[cl.a] !== T.target[cl.a]); s.cleared = true;
      return { ok: false, why: Tr(`{name} ни при чём: {a} — {b}, а улика говорит другое.`, { name: s.name, a: { color: Tr('окрас'), size: Tr('размер'), tail: Tr('хвост'), ears: Tr('уши'), pattern: Tr('узор'), paws: Tr('лапки'), fur: Tr('шерсть') }[bad.a], b: phenoLabel(bad.a, s.pheno[bad.a]).toLowerCase() }) }; }
    T.done = true; const st = T.tries === 1 ? 3 : T.tries === 2 ? 2 : 1, prev = this.best(T.id), B = this.B(), coins = prev ? Math.max(0, st - prev) * B.improve : B.first[st];
    if (!isObj(S.trace)) S.trace = { best: {} }; if (!isObj(S.trace.best)) S.trace.best = {}; S.trace.best[T.id] = Math.max(prev, st); S.coins += coins; Save.schedule();
    return { ok: true, stars: st, coins }; },
  valid(v){ if (v == null) return true; if (!isObj(v) || Object.keys(v).some(k => k !== 'best') || !isObj(v.best)) return false;
    return Object.entries(v.best).every(([k, s]) => TRACE_CASES.some(c => c.id === k) && isInt(s, 1, 3)); },
};
Board.add('trace', { intro: Tr('Загадочные следы на улицах. Собери улики и найди кота, который подходит ко всем. Ошибиться не страшно. Дела меняются вместе с сезоном.'),
  empty: Tr('В этом сезоне все дела раскрыты. Новые появятся со сменой сезона.'),
  items(){ return TRACE_CASES.filter(c => Trace.open(c.id) && Trace.best(c.id) < 3).map(c => ({ key: 'trace:' + c.id + ':' + Trace.best(c.id), c })); },
  render(it, ctx){ return UI.traceCard(it.c, ctx); },
  footer(){ return UI.traceLater ? UI.traceLater() : null; } });
