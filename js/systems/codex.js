/* =====================================================================
   9. КОЛЛЕКЦИЯ, КОТОПЕДИЯ И СОЦИАЛЬНЫЕ ФУНКЦИИ
   ===================================================================== */
/* Котопедия: записи о первом проявлении каждого варианта; «Породы и мутации» и «Книга генов». */
const Codex = {
  seenAllele(gid, a){ return !!S.codex.genes[gid + ':' + a]; },
  /** Отметить видимые признаки кота; вернуть впервые увиденные (для праздника мутаций). */
  observe(cat){ const ph = Cats.pheno(cat), out = [];
    for (const gid of GENE_IDS){ const key = gid + ':' + ph[gid];
      if (!S.codex.genes[key]){ S.codex.genes[key] = { at: Date.now(), by: cat.name }; out.push({ gid, pid: ph[gid], cat }); } }
    const b = Genetics.breedOf(ph); if (b && !S.codex.breeds[b.id]){ S.codex.breeds[b.id] = { at: Date.now(), by: cat.name }; out.push({ breed: b, cat }); }
    // монеты за открытия: новая порода или впервые проявленная мутация
    const finds = out.filter(f => f.breed || Genetics.isVisibleMutation(f.gid, f.pid)).length;
    if (this._quiet) return out; // стартовые коты: в Котопедию попадают, но опыта и монет не дают
    if (finds) Economy.addCoins(finds * CONFIG.rewardsMore.discovery);
    if (out.length && S.dyn && !cat.myth){ if (finds) Dynasty.add('discovery', finds); const ng = out.filter(f => f.gid).length; if (ng) Dynasty.add('gene', ng); }
    return out; },
  /** Пример фенотипа для картинки в Котопедии: обычный кот с нужными признаками. */
  samplePheno(need){ const ph = { color:'gray', pattern:'tabby', ears:'pointy', eyes:'amber', mouth:'w', paws:'plain', tail:'long', fur:'short', size:'normal' };
    for (const g of TRAIT_GENES) ph[g] = 'none'; return Object.assign(ph, need); },
  /** Доминантность варианта словами (по рангам из таблицы генов). */
  domText(gid, pid){ const G = GENES[gid], c = (G.combos || []).find(x => x.id === pid);
    if (c) return Tr(`особое сочетание: {a} + {b}`, { a: G.alleles[c.a].name, b: G.alleles[c.b].name });
    const r = G.alleles[pid].rank, others = Object.keys(G.alleles).filter(a => a !== pid).map(a => G.alleles[a].rank);
    const up = others.filter(x => x < r).length, down = others.filter(x => x > r).length, m = G.alleles[pid].mutant ? Tr('мутация, ') : '';
    return m + (!down ? Tr('доминантный: проявляется от одной копии') : !up ? Tr('рецессивный: нужны две копии') : Tr(`промежуточный: сильнее {up}, слабее {down} вариантов`, { up, down })); },
  /** «Книга генов»: все гены и варианты фенотипа (у черт без варианта «—»). Неоткрытые — без названия и описания. */
  geneBook(){
    return GENE_IDS.map(gid => { const G = GENES[gid], look = G.kind === 'look';
      const rows = Genetics.phenoIds(gid).filter(pid => pid !== 'none').map(pid => { const i = Genetics.phenoInfo(gid, pid), found = S.codex.genes[gid + ':' + pid] || null;
        return { pid, found, name: i.name, desc: i.desc, rarity: found ? i.rarity : 'common', mutant: !!i.mutant, dom: this.domText(gid, pid),
          hint: i.mutant ? MUT_HINTS[gid + ':' + pid] : null, pheno: this.samplePheno({ [gid]: pid }),
          actions: (i.grants || []).map(a => ACTIONS[a].name).join(', ') }; });
      return { gid, name: G.name, look, rows }; }); },
  /** Записи вкладки «Породы и мутации»: сначала породы, затем мутации. */
  entries(){
    const out = BREEDS.map(b => ({ key: 'breed:' + b.id, kind: Tr('Порода'), name: b.name, hint: b.hint, desc: b.desc, pheno: this.samplePheno(b.need),
      found: S.codex.breeds[b.id] || null }));
    for (const gid of GENE_IDS) for (const [a, info] of Object.entries(GENES[gid].alleles)) if (info.mutant)
      out.push({ key: gid + ':' + a, kind: Tr('Мутация · ') + GENES[gid].name, name: info.name, hint: MUT_HINTS[gid + ':' + a] || Tr('Мутация. Случается сама — скрещивай почаще.'),
        desc: info.desc, pheno: this.samplePheno({ [gid]: a }), found: S.codex.genes[gid + ':' + a] || null });
    return out; },
};
/* Друзья (этап 7): гости по коду, линия «внук Рыжика от Маши», PNG-карточка, «Свои коты и пасхалки». */
const Social = {
  /** Проверить код и найти, не гостит ли уже этот кот (тот же seed, имя и хозяин). Ничего не меняет. */
  preview(code){ const p = CatCode.decode(code);
    const dup = Cats.list().find(c => c.home === 'guest' && c.seed === p.seed && c.name === p.name && (c.owner || '') === p.owner) || null;
    return { p, dup }; },
  /** Принять кота от друга: сначала полная проверка кода, потом изменение состояния. Знания о скрытых генах не передаются. */
  acceptCat(code){
    const { p, dup } = this.preview(code); if (dup) return dup;
    const cat = Cats.make({ g: p.g, name: p.name, seed: p.seed, char: p.char, quirk: p.quirk, origin: 'friend', owner: p.owner });
    cat.home = 'guest'; if (p.pedigree) cat.ped = p.pedigree; if (p.fa) cat.fa = p.fa; if (p.joke) cat.joke = p.joke; if (p.dev) cat.dev = 1;
    if (p.myth) cat.mythOf = p.myth;
    Cats.add(cat); Codex.observe(cat); Album.add('guest', cat, Tr(`{name} {a} в гости. Хозяин — {b}.`, { name: cat.name, a: catG(cat, 'приехал', 'приехала'), b: cat.owner || Tr('твой друг') })); return cat;
  },
  /** Ближайший кот друга среди предков котёнка от A и B: { n, o, d } (d = 1 — сын, 2 — внук…). */
  lineFrom(A, B){ let best = null;
    for (const p of [A, B]){ const f = p.home === 'guest' ? { n: p.name, o: p.owner || Tr('друг'), d: 1 } : p.fa ? { n: p.fa.n, o: p.fa.o, d: p.fa.d + 1 } : null;
      if (f && f.d <= 99 && (!best || f.d < best.d)) best = f; }
    return best; },
  /** «внук Рыжика от Маши» — для карточки. */
  lineText(cat){ const f = cat.fa; if (!f) return '';
    const w = f.d === 1 ? Tr('котёнок') : f.d === 2 ? catG(cat, 'внук', 'внучка') : f.d === 3 ? catG(cat, 'правнук', 'правнучка') : Tr('потомок');
    return Tr(`{w} кота «{n}» · хозяин {o}`, { w, n: f.n, o: f.o }); },
  /** Подпись хозяина: «хозяин: Маша» для гостей и котов друзей. */
  ownerText(cat){ return cat.owner ? Tr('хозяин: ') + cat.owner : ''; },

  /** PNG-карточка кота: только то, что знает игрок (playerView), родословная по именам, редкость. Возвращает canvas. */
  async card(cat){
    const v = playerView(cat), W = 720, cv = document.createElement('canvas'); cv.width = W; cv.height = 1400; // содержимое; высота карточки — по тексту
    const x = cv.getContext('2d'), F = (w, px) => `${w} ${px}px Nunito, system-ui, sans-serif`, INK = '#2E2340', OUT = THEME.outline;
    try { await document.fonts.load(F(900, 20)); } catch {}
    const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
    const wrap = (t, X, Y, maxW, lh, maxLines = 3) => { const words = String(t).split(' '); let line = '', n = 0;
      for (const w of words){ const test = line ? line + ' ' + w : w;
        if (x.measureText(test).width > maxW && line){ x.fillText(line, X, Y); Y += lh; line = w; if (++n >= maxLines - 1){ line = words.slice(words.indexOf(w)).join(' '); break; } } else line = test; }
      while (line && x.measureText(line).width > maxW) line = line.slice(0, -2) + '…';
      if (line){ x.fillText(line, X, Y); Y += lh; } return Y; };
    const TC = { common:'#8C82A3', uncommon:'#1F7A57', rare:'#4B3BB4', legendary:'#F5C04A' }[v.rarity.tier] || '#8C82A3';
    x.lineWidth = 6; x.strokeStyle = OUT;
    x.fillStyle = '#5B4BC4'; x.font = F(900, 26); x.textAlign = 'left'; x.fillText(Tr('Мурград'), 56, 74);
    x.textAlign = 'right'; x.fillStyle = INK; x.font = F(800, 20); x.fillText(Tr('поколение ') + cat.gen, W - 56, 74);
    // кот: тот же drawCat, что и в игре (фенотип + seed)
    const svg = drawCat(v.pheno, v.seed, { char: v.char, rarity: v.rarity.tier, uid: 'png' }).replace('<svg ', '<svg width="440" height="423" ');
    await new Promise(res => { const im = new Image(); im.onload = () => { x.drawImage(im, (W - 440) / 2, 74, 440, 423); res(); }; im.onerror = res;
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
    x.textAlign = 'center'; x.fillStyle = INK; x.font = F(900, 52); x.fillText(v.name, W / 2, 560);
    x.font = F(900, 24); const pill = v.rarity.name + (Genetics.breedOf(v.pheno) ? ' · ' + Genetics.breedOf(v.pheno).name : ''), pw = x.measureText(pill).width + 40;
    rr((W - pw) / 2, 580, pw, 42, 21); x.fillStyle = TC; x.fill(); x.lineWidth = 4; x.stroke();
    x.fillStyle = v.rarity.tier === 'legendary' ? OUT : '#FFFFFF'; x.fillText(pill, W / 2, 610);
    const ch = CHARACTERS.find(c => c.id === v.char);
    x.fillStyle = '#8C82A3'; x.font = F(800, 22);
    let y = wrap([ch ? ch.name : '', QUIRKS[v.quirk] || ''].filter(Boolean).join(' · '), W / 2, 660, W - 120, 28, 2);
    const who = [this.ownerText(cat), this.lineText(cat)].filter(Boolean).join(' · ');
    if (who){ x.fillStyle = '#E86A86'; x.font = F(900, 22); y = wrap(who, W / 2, y + 2, W - 120, 28, 2); }
    if (cat.joke){ x.fillStyle = INK; x.font = 'italic ' + F(700, 21); y = wrap('«' + cat.joke + '»', W / 2, y + 2, W - 120, 27, 2); }
    // внешность и черты — видимое; скрытое — только известное игроку
    x.textAlign = 'left'; x.fillStyle = INK; x.font = F(800, 21); y += 14;
    const looks = LOOK_GENES.map(g => phenoLabel(g, v.pheno[g]).toLowerCase()).join(', ');
    y = wrap(Tr('Внешность: ') + looks, 60, y, W - 120, 27, 3);
    const acts = v.actions.map(a => ACTIONS[a] ? ACTIONS[a].name : a);
    y = wrap(Tr('Умеет: ') + (acts.length ? acts.join(', ') : Tr('пока только мурчать')), 60, y + 2, W - 120, 27, 2);
    const carried = Pedigree.carried(cat), mysteries = GENE_IDS.filter(g => !v.genes[g].precise).length;
    x.fillStyle = '#5B4BC4';
    if (carried.length) y = wrap(Tr('Тайно носит: ') + carried.map(c => GENES[c.gid].alleles[c.a].name).join(', '), 60, y + 2, W - 120, 27, 2);
    y = wrap(mysteries ? Tr(`Загадок в генах: {mysteries} — разгадай сам!`, { mysteries }) : Tr('Все гены разгаданы.'), 60, y + 2, W - 120, 27, 1);
    // родословная по именам
    const T = Pedigree.tree(cat), nm = t => t && t.cat ? t.cat.name : null;
    let par = T.parents.map(nm), gp = T.parents.flatMap(t => t && t.cat ? t.parents.map(nm) : [null, null]);
    if (!par.some(Boolean) && cat.ped) par = cat.ped.map(p => p ? p.n + (p.o ? ' (' + p.o + ')' : '') : null);
    x.fillStyle = INK;
    if (par.some(Boolean)){ y = wrap(Tr('Родители: ') + par.map(n => n || Tr('из Мурграда')).join(Tr(' и ')), 60, y + 6, W - 120, 27, 2);
      if (gp.some(Boolean)) y = wrap(Tr('Бабушки и дедушки: ') + gp.filter(Boolean).join(', '), 60, y, W - 120, 27, 2); }
    else y = wrap(Tr('Родословная: родом из Мурграда'), 60, y + 6, W - 120, 27, 1);
    x.textAlign = 'center'; x.fillStyle = '#8C82A3'; x.font = F(800, 19);
    x.fillText(Tr('Хочешь этого кота в гости? Попроси у хозяина код.'), W / 2, y + 26); x.fillText('coestar27.github.io/murgrad', W / 2, y + 52);
    // итоговая карточка: фон, рамка и подложка редкости, поверх — содержимое
    const H = Math.min(1400, y + 100), out = document.createElement('canvas'); out.width = W; out.height = H; const o = out.getContext('2d');
    o.fillStyle = '#EEE9F6'; o.fillRect(0, 0, W, H);
    const ro = (X, Y, w, h, r) => { o.beginPath(); o.moveTo(X + r, Y); o.arcTo(X + w, Y, X + w, Y + h, r); o.arcTo(X + w, Y + h, X, Y + h, r); o.arcTo(X, Y + h, X, Y, r); o.arcTo(X, Y, X + w, Y, r); o.closePath(); };
    ro(24, 24, W - 48, H - 48, 34); o.fillStyle = '#FFFFFF'; o.fill();
    o.save(); o.clip(); o.fillStyle = TC + '33'; o.fillRect(24, 24, W - 48, 470); o.restore();
    o.drawImage(cv, 0, 0, W, H, 0, 0, W, H);
    ro(24, 24, W - 48, H - 48, 34); o.lineWidth = 6; o.strokeStyle = OUT; o.stroke();
    return out;
  },

  /** «Свои коты и пасхалки»: проверка таблицы CUSTOM. Ошибочные записи пропускаются, список ошибок — в отладке. */
  checkCustom(){ const errs = [], cats = [], orders = [], signs = [];
    const asList = (v, name) => Array.isArray(v) ? v : (errs.push(Tr(`{name}: должен быть список в [ ]`, { name })), []);
    asList(CUSTOM.friendCats, 'friendCats').forEach((d, i) => { const tag = Tr(`friendCats, запись {a}`, { a: i + 1 });
      if (!isObj(d)) return errs.push(tag + Tr(': нужны фигурные скобки { }'));
      const name = sanitizeText(d.name, CONFIG.limits.name); if (!name) return errs.push(tag + Tr(': нет имени (name)'));
      const genes = {}; let bad = false;
      if (d.genes != null && !isObj(d.genes)){ errs.push(tag + Tr(': genes нужно писать в { }')); bad = true; }
      for (const [gid, val] of Object.entries(isObj(d.genes) ? d.genes : {})){
        const pair = Array.isArray(val) ? val : [val, val];
        if (!GENES[gid]){ errs.push(Tr(`{tag}: неизвестный ген «{a}»`, { tag, a: String(gid).slice(0, 20) })); bad = true; continue; }
        if (pair.length !== 2 || !pair.every(a => Genetics.isAllele(gid, a))){ errs.push(Tr(`{tag}: у гена {gid} нет варианта «{a}»`, { tag, gid, a: String(pair.find(a => !Genetics.isAllele(gid, a))).slice(0, 20) })); bad = true; continue; }
        genes[gid] = pair.slice(); }
      if (bad) return;
      cats.push({ key: ('cat:' + name + '|' + sanitizeText(d.owner, CONFIG.limits.owner)).slice(0, 60), name, owner: sanitizeText(d.owner, CONFIG.limits.owner) || null,
        joke: sanitizeText(d.joke, CONFIG.limits.note) || null, genes }); });
    asList(CUSTOM.townSigns, 'townSigns').forEach((t, i) => { const x = sanitizeText(t, 60); if (x) signs.push(x); else errs.push(Tr(`townSigns, запись {a}: пустая табличка`, { a: i + 1 })); });
    asList(CUSTOM.specialOrders, 'specialOrders').forEach((d, i) => { const tag = Tr(`specialOrders, запись {a}`, { a: i + 1 });
      if (!isObj(d)) return errs.push(tag + Tr(': нужны фигурные скобки { }'));
      const from = sanitizeText(d.from, CONFIG.limits.owner), text = sanitizeText(d.text, CONFIG.limits.note);
      if (!from || !text) return errs.push(tag + Tr(': нужны from и text'));
      if (!isObj(d.need) || !Object.keys(d.need).length) return errs.push(tag + Tr(': нужен need — какой кот нужен'));
      const bad = Object.entries(d.need).find(([g, v]) => !GENES[g] || !Genetics.phenoIds(g).includes(v));
      if (bad) return errs.push(Tr(`{tag}: непонятно «{a}: {b}»`, { tag, a: String(bad[0]).slice(0, 20), b: String(bad[1]).slice(0, 20) }));
      if (d.building != null && !BUILDINGS[d.building]) return errs.push(tag + Tr(': building — library, bakery или port'));
      const reward = d.reward == null ? 15 : d.reward; if (!isInt(reward, 0, 200)) return errs.push(tag + Tr(': reward — целое число от 0 до 200'));
      const u8 = new TextEncoder().encode(from + '|' + text), h = (fnv16(u8) * 65536 + fnv16(u8.reverse())) >>> 0;
      orders.push({ id: 'cus_' + h.toString(36), type: 'breed', need: { ...d.need }, from, text, reward, building: BUILDINGS[d.building || 'library'] }); });
    return { errs, cats, orders, signs }; },
  custom(){ return this._c || (this._c = this.checkCustom()); },
  /** Коты друзей из таблицы приезжают в питомник один раз (после обучения). Возвращает приехавших. */
  arriveCustom(){ if (S.flags.tutorial < TUTORIAL.done) return [];
    const out = [];
    for (const d of this.custom().cats){ if (S.custom.got.includes(d.key) || S.custom.got.length >= 500) continue;
      const g = Genetics.wildGenotype(mulberry32(randSeed()), g => Object.assign(g, JSON.parse(JSON.stringify(d.genes))));
      const c = Cats.make({ g, name: d.name, origin: 'custom', owner: d.owner }); if (d.joke) c.joke = d.joke;
      Cats.add(c); Codex.observe(c); S.custom.got.push(d.key); out.push(c); }
    if (out.length) Save.schedule(); return out; },
  /** Напоминание о резервном коде: раз в несколько дней, после обучения, если код давно не делали. */
  needBackupReminder(now = Date.now()){ const day = 864e5, every = CONFIG.social.backupDays * day;
    return S.flags.tutorial >= TUTORIAL.done && now - S.created > day && now - Math.max(S.lastExport, S.lastBackupReminder || 0) > every; },
};

