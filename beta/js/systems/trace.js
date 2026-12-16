/* Пункт 25: «Тайные следы» — маленькие расследования. На карте улицы — улики: клочок шерсти (окрас), след лапы (размер), рассказы жителей
   (уши, хвост, узор, лапки, длина шерсти). Подозреваемые — коты, нарисованные целиком: нужно найти того, чей ВИДИМЫЙ облик подходит ко всем уликам.
   Скрытых генов нет вовсе: у подозреваемых только облик. Каждый невиновный не совпадает ровно с одной уликой — значит, нужны все улики.
   Дела сезонные (по два на сезон, по настоящему календарю), каждый раз с новыми подозреваемыми — можно решать снова. Ошибка ничего не стоит: подсказка, какая улика не сошлась.
   Звёзды — по числу попыток. Необязательное поле S.trace = { best: { дело: звёзды } }. */
const TRACE_VALUES = { color: ['black', 'orange', 'gray', 'cream', 'chocolate'], pattern: ['tabby', 'solid', 'spots', 'bicolor'], ears: ['round', 'pointy', 'long'],
  tail: ['long', 'curly', 'bob'], fur: ['short', 'long'], size: ['normal', 'small', 'big'], paws: ['plain', 'socks', 'mittens'] };
const TRACE_CASES = [
  { id:'t_lilac', season:'spring', from:'Лягушонок Лопушок', name:'Кто обломал сирень?', intro:'Ночью кто-то забрался на куст сирени и обломал ветки. Улики ещё свежие.', clues:[{ k:'fur', a:'color' }, { k:'print', a:'size' }, { k:'say', a:'tail', who:'Белка Юла' }] },
  { id:'t_cups', season:'spring', from:'Кролик Кабачок', name:'Пропали стаканчики с рассадой', intro:'С подоконника исчезли три стаканчика рассады. На земле — следы.', clues:[{ k:'print', a:'size' }, { k:'say', a:'ears', who:'Утка Кряк-Кряк' }, { k:'say', a:'paws', who:'Барашек Кудряш' }] },
  { id:'t_icecream', season:'summer', from:'Мышка Безе', name:'Лизнули мороженое', intro:'Кто-то лизнул все шарики мороженого на витрине. Аккуратно, по разу.', clues:[{ k:'fur', a:'color' }, { k:'say', a:'pattern', who:'Ласточка Чирик' }, { k:'say', a:'tail', who:'Ослик Латте' }] },
  { id:'t_kite', season:'summer', from:'Белка Юла', name:'Запутанный воздушный змей', intro:'Воздушного змея запутали в клубок. Похоже, с ним играли.', clues:[{ k:'print', a:'size' }, { k:'say', a:'fur', who:'Енот Шнырь' }, { k:'say', a:'ears', who:'Пингвин Окунёк' }] },
  { id:'t_apples', season:'autumn', from:'Коровка Ряженка', name:'Яблоки в луже', intro:'Корзина яблок опрокинута, яблоки раскатились по луже. Кто-то очень торопился.', clues:[{ k:'fur', a:'color' }, { k:'print', a:'size' }, { k:'say', a:'paws', who:'Ёжиха Иголочка' }] },
  { id:'t_leaves', season:'autumn', from:'Лягушонок Лопушок', name:'Разворошённая куча листьев', intro:'Аккуратную кучу листьев раскидали по всему саду. И, кажется, в ней кто-то спал.', clues:[{ k:'say', a:'tail', who:'Крот Копуша' }, { k:'fur', a:'color' }, { k:'say', a:'pattern', who:'Хомяк Пончик' }] },
  { id:'t_snowman', season:'winter', from:'Морж Усатик', name:'Кто украсил снеговика?', intro:'Снеговику кто-то приделал кошачьи уши из снега. Очень похоже на автопортрет.', clues:[{ k:'print', a:'size' }, { k:'say', a:'ears', who:'Гусыня Гагуша' }, { k:'fur', a:'color' }, { k:'say', a:'tail', who:'Тюлень Бульк' }] },
  { id:'t_mittens', season:'winter', from:'Голубь Штемпель', name:'Пропали варежки', intro:'С верёвки у почты пропали сушившиеся варежки. Их нашли в чьей-то лежанке.', clues:[{ k:'say', a:'paws', who:'Барсук Топотун' }, { k:'fur', a:'color' }, { k:'say', a:'fur', who:'Болонка Чёлка' }] },
];
const Trace = {
  B(){ return BALANCE.missions.trace; },
  get(id){ return TRACE_CASES.find(c => c.id === id) || null; },
  best(id){ return (S && isObj(S.trace) && isObj(S.trace.best) && S.trace.best[id]) || 0; },
  open(id){ const c = this.get(id); return !!c && !!S && S.flags.tutorial >= TUTORIAL.done && c.season === Season.id(); },
  /** Текст улики: что видно и кто рассказал. Только видимые признаки. */
  clueText(cl, v){ const L = phenoLabel(cl.a, v).toLowerCase();
    if (cl.k === 'fur') return `Клочок шерсти на заборе: окрас — ${L}.`;
    if (cl.k === 'print') return `След лапы в грязи: кот ${L === 'средний' ? 'среднего размера' : L === 'большой' ? 'большой' : 'маленький'}.`;
    return `${cl.who}: «Я видел${/а$|ка$|ха$|ца$|ба$|ня$|ша$|ья$/.test(cl.who.split(' ')[0]) ? 'а' : ''} его! ${{ tail: 'Хвост', ears: 'Уши', pattern: 'Узор', paws: 'Лапки', fur: 'Шерсть' }[cl.a]} — ${L}».`; },
  /** Новое расследование: подозреваемые с обликом, улики по виновнику. R — генератор случайных чисел (для тестов). */
  start(id, R = Math.random){ const c = this.get(id); if (!c) return null; const pick = a => a[(R() * a.length) | 0], n = c.clues.length + 1;
    const target = {}; c.clues.forEach(cl => { target[cl.a] = pick(TRACE_VALUES[cl.a]); });
    const names = CAT_NAMES.slice().sort(() => R() - .5).slice(0, n), sus = [];
    for (let i = 0; i < n; i++){ const ph = Genetics.phenotypeOf(Genetics.randomGenotype(R)); if (ph.color === 'white' || !TRACE_VALUES.color.includes(ph.color)) ph.color = pick(TRACE_VALUES.color);
      if (ph.pattern === 'point' || ph.pattern === 'patches' || !TRACE_VALUES.pattern.includes(ph.pattern)) ph.pattern = pick(TRACE_VALUES.pattern);
      Object.assign(ph, target); if (i > 0){ const cl = c.clues[(i - 1) % c.clues.length]; ph[cl.a] = pick(TRACE_VALUES[cl.a].filter(v => v !== target[cl.a])); }
      sus.push({ name: names[i] || 'Кот ' + (i + 1), pheno: ph, seed: (R() * 1e6) | 0, guilty: i === 0 }); }
    for (let i = sus.length - 1; i > 0; i--){ const j = (R() * (i + 1)) | 0; [sus[i], sus[j]] = [sus[j], sus[i]]; }
    return { id, target, sus, clues: c.clues.map(cl => ({ ...cl, text: this.clueText(cl, target[cl.a]), found: false })), tries: 0, done: false }; },
  /** Обвинить подозреваемого: правда — звёзды и награда; нет — подсказка, какая улика не совпала (без штрафа). */
  accuse(T, i){ const s = T && T.sus[i]; if (!s || T.done) return { error: 'Нет такого подозреваемого.' }; T.tries++;
    if (!s.guilty){ const bad = T.clues.find(cl => s.pheno[cl.a] !== T.target[cl.a]); s.cleared = true;
      return { ok: false, why: `${s.name} ни при чём: ${{ color: 'окрас', size: 'размер', tail: 'хвост', ears: 'уши', pattern: 'узор', paws: 'лапки', fur: 'шерсть' }[bad.a]} — ${phenoLabel(bad.a, s.pheno[bad.a]).toLowerCase()}, а улика говорит другое.` }; }
    T.done = true; const st = T.tries === 1 ? 3 : T.tries === 2 ? 2 : 1, prev = this.best(T.id), B = this.B(), coins = prev ? Math.max(0, st - prev) * B.improve : B.first[st];
    if (!isObj(S.trace)) S.trace = { best: {} }; if (!isObj(S.trace.best)) S.trace.best = {}; S.trace.best[T.id] = Math.max(prev, st); S.coins += coins; Save.schedule();
    return { ok: true, stars: st, coins }; },
  valid(v){ if (v == null) return true; if (!isObj(v) || Object.keys(v).some(k => k !== 'best') || !isObj(v.best)) return false;
    return Object.entries(v.best).every(([k, s]) => TRACE_CASES.some(c => c.id === k) && isInt(s, 1, 3)); },
};
Board.add('trace', { intro: 'Загадочные следы на улицах. Собери улики и найди кота, который подходит ко всем. Ошибиться не страшно. Дела меняются вместе с сезоном.',
  empty: 'В этом сезоне все дела раскрыты. Новые появятся со сменой сезона.',
  items(){ return TRACE_CASES.filter(c => Trace.open(c.id) && Trace.best(c.id) < 3).map(c => ({ key: 'trace:' + c.id + ':' + Trace.best(c.id), c })); },
  render(it, ctx){ return UI.traceCard(it.c, ctx); },
  footer(){ return UI.traceLater ? UI.traceLater() : null; } });
