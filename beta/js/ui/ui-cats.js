/* Вкладка «Коты»: коллекция, фильтры, тронный зал, летопись династии. Пункт 19: вынесено из ui.js без изменений поведения. Тексты игрока — только через textContent. */
Object.assign(UI, {
  /** Тронный зал: мифические коты не занимают мест в комнатах. */
  throneBlock(){ const ms = Cats.list().filter(c => c.myth && c.home === 'house'); if (!ms.length) return [];
    const row = el('div', { class: 'throne' });
    ms.forEach(c => { const M = MYTHS[c.myth]; row.append(el('div', { class: 'tc', onclick: () => this.openCat(c.id) }, this.catArt(c, 'art'), el('div', { class: 'nm', text: c.name }), el('div', { class: 'ab', text: M.ability }))); });
    return [el('h2', { text: Tr('Тронный зал') }), row]; },
  /** Альбом «Летопись династии»: фильтры по коту и событию, страницы по 6 записей, PNG-карточка любой записи. Только видимое. */
  albumF: { k: 'all', id: 'all', page: 0 },
  openAlbum(){ let sh; const F = this.albumF, list = el('div', { class: 'album' }), nav = el('div', { class: 'row' }), filt = el('div'), pic = el('div', { style: 'text-align:center' });
    const draw = () => { const all = S.album.slice().reverse(), cats = [...new Map(all.map(e => [e.id, e.n])).entries()];
      const items = all.filter(e => (F.k === 'all' || e.k === F.k) && (F.id === 'all' || e.id === F.id)), per = 6, pages = Math.max(1, Math.ceil(items.length / per));
      F.page = Math.min(F.page, pages - 1);
      const kinds = el('div', { class: 'chips' }); [['all', Tr('Все')], ...ALBUM_KINDS.map(k => [k, ALBUM_LABELS[k]])].forEach(([k, t]) => kinds.append(el('button', { class: 'chip' + (F.k === k ? ' on' : ''), text: t, onclick: () => { F.k = k; F.page = 0; draw(); } })));
      const sel = el('select', { class: 'name' }); sel.append(el('option', { value: 'all', text: Tr('Все коты') })); cats.forEach(([id, n]) => { const o = el('option', { value: id, text: n }); if (F.id === id) o.selected = true; sel.append(o); });
      sel.addEventListener('change', () => { F.id = sel.value; F.page = 0; draw(); }); filt.replaceChildren(kinds, sel);
      list.replaceChildren(...(items.length ? items.slice(F.page * per, F.page * per + per).map(e => { const art = el('div', { class: 'aart' }); art.innerHTML = drawCat(e.ph, e.s, { char: e.c, rarity: e.t, myth: e.m });
        return el('div', { class: 'aent' }, art, el('div', {}, el('div', { class: 'nm', text: `${ALBUM_LABELS[e.k] || ''}: ${e.n}` }), el('div', { class: 'muted', text: new Date(e.at).toLocaleString(I18N.locale(), { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) }),
          el('div', { text: Album.text(e) }), el('button', { class: 'btn small alt', text: Tr('PNG-карточка'), onclick: async ev => { ev.target.disabled = true; await this.makePng(() => this.albumCard(e), `murgrad-album-${e.n}`, pic); ev.target.disabled = false; pic.scrollIntoView({ behavior: 'smooth' }); } }))); })
        : [el('p', { class: 'muted', text: S.album.length ? Tr('Под этот фильтр записей нет.') : Tr('Летопись пока пуста. Каждое рождение и заселение кота попадёт сюда само.') })]));
      nav.replaceChildren(el('button', { class: 'btn small alt' + (F.page ? '' : ' off'), text: Tr('‹ Назад'), onclick: () => { if (F.page){ F.page--; Sound.play('whoosh'); draw(); } } }),
        el('span', { class: 'muted', text: Tr(`Страница {a} из {pages}`, { a: F.page + 1, pages }) }),
        el('button', { class: 'btn small alt' + (F.page < pages - 1 ? '' : ' off'), text: Tr('Вперёд ›'), onclick: () => { if (F.page < pages - 1){ F.page++; Sound.play('whoosh'); draw(); } } })); };
    draw();
    sh = this.sheet(el('div', { class: 'title', text: Tr('Летопись династии') }), el('div', { class: 'sub', text: Tr(`Записей: {n}. Только то, что видно: внешность, характер и заметки.`, { n: S.album.length }) }),
      filt, list, nav, pic, el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Закрыть'), onclick: () => sh.close() })));
  },
  /** Общая PNG-выдача: нарисовать, показать, дать скачать или отправить. */
  async makePng(make, base, box){ box.replaceChildren(el('p', { class: 'muted', text: Tr('Рисую карточку…') }));
    let blob; try { const cv = await make(); blob = await new Promise(r => cv.toBlob(r, 'image/png')); } catch {}
    if (!blob) return box.replaceChildren(el('p', { class: 'muted', text: Tr('Не получилось нарисовать карточку в этом браузере.') }));
    const url = URL.createObjectURL(blob), fname = base.replace(/[^\p{L}\p{N}_-]+/gu, '_') + '.png', file = new File([blob], fname, { type: 'image/png' });
    const canFile = navigator.canShare && navigator.canShare({ files: [file] });
    box.replaceChildren(el('img', { src: url, alt: base, style: 'width:100%;max-width:340px;border-radius:14px;border:3px solid var(--outline)' }), el('div', { class: 'row' },
      canFile ? el('button', { class: 'btn', text: Tr('Отправить картинку'), onclick: () => navigator.share({ files: [file] }).catch(() => {}) }) : null,
      el('a', { class: 'btn alt', href: url, download: fname, text: Tr('Скачать PNG') })));
    Sound.play('chime'); },
  coll: { q:'', place:'house', rar:'common', traits:[], gene:'', tag:'', sort:'new' },
  /** Пункт 15: вкладка «Коты» — список, поиск, фильтры, сортировка и тронный зал. */
  renderCats(){ const s = $('#scr-cats'); if (!s) return; const done = S.flags.tutorial >= TUTORIAL.done;
    s.replaceChildren(...this.collectionBlock(), ...(done ? this.throneBlock() : [])); },
  /** Коллекция: поиск, фильтры по месту, редкости, чертам, внешности (только видимые признаки) и тегам, сортировка. */
  collectionBlock(){
    const F = this.coll, TIERS = [...RARITY.tiers.map(t => t.id), 'mythic'], all = Cats.list();
    const inPlace = c => F.place === 'all' || (F.place === 'town' ? c.home === 'town' : c.home === 'house' || c.home === 'guest');
    const tc = new Map(), tierOf = c => { let t = tc.get(c.id); if (t === undefined){ t = TIERS.indexOf(Dynasty.tierOf(c) || rarityOf(Cats.pheno(c)).tier); tc.set(c.id, t); } return t; }, minT = Math.max(0, TIERS.indexOf(F.rar));
    const nHouse = all.filter(c => c.home === 'house').length, out = [el('h2', { text: Tr('Коты') }),
      el('div', { class: 'row', style: 'justify-content:flex-start;margin:-4px 0 6px' },
        el('button', { class: 'btn small', text: Tr('Летопись династии'), onclick: () => this.openAlbum() }),
        el('button', { class: 'btn small alt', text: Tr('Поделиться котом'), onclick: () => this.pickCat(Tr('Каким котом поделиться?'), all.filter(c => c.home !== 'retired'), id => this.openShare(Cats.get(id)), true) }),
        el('button', { class: 'btn small', text: Tr('Принять кота от друга'), onclick: () => this.openAccept() }))];
    if (nHouse > Places.total() && S.flags.tutorial >= TUTORIAL.done) out.push(el('div', { class: 'limit', text: Tr(`Дома тесновато: {a}, а спальных мест {b}. Все остаются — просто котятам пока негде спать. Купи лежанку, открой комнату или пересели кого-нибудь в Мурград (кнопка в карточке кота).`, { a: nw(nHouse, 'кот', 'кота', 'котов'), b: Places.total() }) }));
    const re = () => this.current === 'cats' ? this.renderCats() : this.renderHome(), chip = (on, text, fn, cls = '') => el('button', { class: 'chip' + (on ? ' on' : '') + cls, text, onclick: () => { fn(); Sound.play('tap'); re(); } });
    const r1 = el('div', { class: 'coll' });
    [['house', Tr('Дома')], ['town', Tr('В городе')], ['all', Tr('Все')]].forEach(([id, t]) => r1.append(chip(F.place === id, `${t} · ${all.filter(c => id === 'all' || (id === 'town' ? c.home === 'town' : c.home === 'house' || c.home === 'guest')).length}`, () => F.place = id)));
    const base = all.filter(inPlace), r2 = el('div', { class: 'coll' });
    // дополнение 2: кнопки фильтров окрашены в цвета своих уровней (как бейджи редкости), контраст текста ≥ 4.5:1
    RARITY_FILTERS.forEach(([id, t], i) =>
      r2.append(chip(minT === i, i ? `${t} · ${base.filter(c => tierOf(c) >= i).length}` : t, () => F.rar = id, i ? ' t-' + id : '')));
    const r3 = el('div', { class: 'coll' });
    TRAIT_GENES.forEach(gid => r3.append(chip(F.traits.includes(gid), GENES[gid].name, () => F.traits = F.traits.includes(gid) ? F.traits.filter(x => x !== gid) : [...F.traits, gid])));
    Object.entries(CAT_TAGS).forEach(([id, t]) => r3.append(chip(F.tag === id, t, () => F.tag = F.tag === id ? '' : id)));
    const grid = el('div', { class: 'grid' }), empty = el('p', { class: 'muted', style: 'text-align:center', text: Tr('Таких котов пока нет. Всё впереди!') });
    const draw = () => {
      const q = F.q.trim().toLowerCase(), [gg, gp] = F.gene ? F.gene.split(':') : [];
      let list = base.filter(c => { const ph = Cats.pheno(c);
        return (!q || c.name.toLowerCase().includes(q)) && tierOf(c) >= minT && F.traits.every(g => ph[g] !== 'none')
          && (!gg || ph[gg] === gp) && (!F.tag || c.tags.includes(F.tag)); });
      const by = { new: (a, b) => b.born - a.born, name: (a, b) => a.name.localeCompare(b.name, I18N.lang), rar: (a, b) => tierOf(b) - tierOf(a) || b.born - a.born, gen: (a, b) => b.gen - a.gen || b.born - a.born }[F.sort];
      list = list.sort(by);
      const mkCard = cat => { const v = playerView(cat), card = el('button', { class: 'card', onclick: () => this.openCat(cat.id) },
          this.catArt(cat), el('div', { class: 'nm', text: v.name + (typeof Adv !== 'undefined' ? Adv.sign(cat) : '') + (cat.dev ? ' 🛠' : '') }), el('div', { class: 'rar ' + v.rarity.tier, text: v.rarity.name }));
        if (!Cats.isGrown(cat)) card.append(el('span', { class: 'badge grow', text: Tr(`растёт · {a} мин`, { a: Cats.minutesToGrow(cat) }) }));
        else if (cat.tags.includes('fav')) card.append(el('span', { class: 'tg', text: '♥' }));
        if (cat.home === 'town') card.append(el('span', { class: 'badge town', text: cat.job ? BUILDINGS[cat.job] : Tr('в городе') }));
        return card; };
      // пункт 17: коты показываются порциями по мере прокрутки (сначала CHUNK штук), поэтому и 200 котов открываются быстро
      const CHUNK = 24; let shown = 0; if (this._collIO) this._collIO.disconnect();
      const more = el('button', { class: 'btn alt collmore', text: Tr('Показать ещё'), onclick: () => addChunk() });
      const addChunk = () => { const part = list.slice(shown, shown + CHUNK).map(mkCard); shown += part.length; more.remove(); grid.append(...part);
        if (shown < list.length){ more.textContent = Tr(`Показать ещё · {a}`, { a: list.length - shown }); grid.append(more); if (this._collIO) this._collIO.observe(more); } };
      this._collIO = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) addChunk(); }, { rootMargin: '600px 0px' }) : null;
      grid.replaceChildren(); more.remove(); addChunk();
      empty.classList.toggle('hidden', list.length > 0); };
    const search = el('input', { type: 'search', placeholder: Tr('Поиск по имени'), value: F.q });
    search.addEventListener('input', () => { F.q = sanitizeText(search.value, CONFIG.limits.name); draw(); });
    const sel = (opts, val, fn) => { const s = el('select'); for (const [v, t] of opts){ const o = el('option', { value: v, text: t }); if (v === val) o.selected = true; s.append(o); }
      s.addEventListener('change', () => { fn(s.value); draw(); }); return s; };
    const looks = Object.keys(S.codex.genes).map(k => k.split(':')).filter(([g, p]) => GENES[g] && GENES[g].kind === 'look' && Genetics.phenoIds(g).includes(p))
      .sort((a, b) => GENE_IDS.indexOf(a[0]) - GENE_IDS.indexOf(b[0])).map(([g, p]) => [g + ':' + p, `${GENES[g].name}: ${phenoLabel(g, p).toLowerCase()}`]);
    if (F.gene && !looks.some(x => x[0] === F.gene)) F.gene = '';
    // правки 5: поиск и «Дома / В городе / Все» видны всегда; остальные фильтры — под одной кнопкой «Фильтры · N»; при ≤ 8 котах фильтров нет
    const few = all.length <= 8;
    if (few){ F.rar = 'common'; F.traits = []; F.tag = ''; F.gene = ''; F.sort = 'new'; }
    const nOn = () => (F.rar !== 'common' ? 1 : 0) + F.traits.length + (F.tag ? 1 : 0) + (F.gene ? 1 : 0) + (F.sort !== 'new' ? 1 : 0);
    const panel = el('div', { class: 'collf' + (this.collOpen ? '' : ' hidden') });
    const fbtn = el('button', { class: 'chip collfb' + (nOn() ? ' on' : ''), text: nOn() ? Tr(`Фильтры · {a}`, { a: nOn() }) : Tr('Фильтры'), 'aria-expanded': String(!!this.collOpen),
      onclick: () => { this.collOpen = !this.collOpen; panel.classList.toggle('hidden', !this.collOpen); fbtn.setAttribute('aria-expanded', String(this.collOpen)); Sound.play('tap'); } });
    const r4 = el('div', { class: 'coll collq' }, search, few ? null : fbtn);
    if (!few) panel.append(el('div', { class: 'coll' }, sel([['', Tr('Любая внешность')], ...looks], F.gene, v => { F.gene = v; re(); }),
      sel([['new', Tr('Сначала новые')], ['name', Tr('По имени')], ['rar', Tr('По редкости')], ['gen', Tr('По поколению')]], F.sort, v => { F.sort = v; re(); })), r2, r3,
      nOn() ? el('button', { class: 'btn small alt', text: Tr('Сбросить фильтры'), onclick: () => { F.rar = 'common'; F.traits = []; F.tag = ''; F.gene = ''; F.sort = 'new'; Sound.play('tap'); re(); } }) : null);
    draw();
    out.push(r1, r4, few ? null : panel, grid, empty);
    return out.filter(Boolean);
  },
});
