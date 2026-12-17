// Мурград, игра 6: сравнение старого сохранения (orig) с тем, что из него сделала бета (got). Подключается в шаг probe
// перед проверкой; функция window.__cmpSave(orig, got) → список расхождений (пустой — всё совпало или изменилось по миграции).
window.__cmpSave = (orig, got) => {
  const diff = [], same = (a, b) => JSON.stringify(a) === JSON.stringify(b), push = (k, a, b) => diff.push(k + ': ' + JSON.stringify(a).slice(0, 80) + ' → ' + JSON.stringify(b).slice(0, 80));
  const oc = Array.isArray(orig.cats) ? Object.fromEntries(orig.cats.map(c => [c.id, c])) : (orig.cats || {});
  // коты: id, имя, генотип (старые гены — как были; новые гены добавляет только миграция генома), знания, заметки, дом и комната
  for (const [id, c] of Object.entries(oc)){ const n = got.cats[id]; if (!n){ diff.push('пропал кот ' + c.name); continue; }
    if (n.name !== c.name) push('имя ' + id, c.name, n.name);
    for (const [gid, al] of Object.entries(c.g || {})) if (!same(al, n.g[gid])) push('ген ' + c.name + '.' + gid, al, n.g[gid]);
    const extra = Object.keys(n.g).filter(g => !(g in (c.g || {}))); if (extra.length && (orig.genomeVersion || 1) >= GENOME_VERSION) push('лишние гены ' + c.name, [], extra);
    if (!same(c.know || {}, n.know || {})) push('знания ' + c.name, c.know, n.know);
    if (c.home !== n.home) push('дом ' + c.name, c.home, n.home);
    if ((c.room || null) !== (n.room || null)) push('комната ' + c.name, c.room, n.room);
    if (c.home === 'town' && c.job && c.job !== n.job) push('работа ' + c.name, c.job, n.job);
    if (!same(c.parents || null, n.parents || null)) push('родители ' + c.name, c.parents, n.parents);
    if ((c.seed >>> 0) !== (n.seed >>> 0)) push('seed ' + c.name, c.seed, n.seed); }
  if (!same(orig.notebook || {}, got.notebook || {})) push('заметки', orig.notebook, got.notebook);
  // игрок: монеты, опыт/уровень, предметы, декор, комнаты, здания, заказы, головоломки, альбом, рыба, «три в ряд», ждущие, бродяги
  if (orig.coins !== got.coins) push('монеты', orig.coins, got.coins);
  if (orig.playerName !== got.playerName) push('имя игрока', orig.playerName, got.playerName);
  if (orig.dyn){ const oL = orig.saveVersion >= 9 ? Dynasty.level(orig.dyn.xp) : (() => { let L = 1; /* до версии 9 — старая таблица опыта */ DYN_LEVELS_V8.forEach((t, i) => { if (orig.dyn.xp >= t) L = i + 1; }); return L; })(), nL = Dynasty.level(got.dyn.xp);
    if (oL !== nL) push('уровень', oL, nL); if (!same(orig.dyn.got, got.dyn.got)) push('мифические', orig.dyn.got, got.dyn.got); }
  for (const k of ['orders', 'puzzles', 'items', 'rel', 'codex']) if (orig[k] !== undefined && !same(orig[k], got[k])) push(k, orig[k], got[k]);
  if (orig.decor){ if (!same(orig.decor.owned, got.decor.owned)) push('декор куплен', orig.decor.owned, got.decor.owned);
    const op = orig.decor.placed.map(p => p.i + '@' + (p.r || 'living')).sort(), np = got.decor.placed.map(p => p.i + '@' + p.r).sort(); if (!same(op, np)) push('декор расставлен', op, np); }
  if (orig.rooms && !same(orig.rooms.open, got.rooms.open)) push('комнаты', orig.rooms.open, got.rooms.open);
  if (orig.town && orig.town.open && !same(orig.town.open, got.town.open)) push('здания', orig.town.open, got.town.open);
  if (orig.album && got.album.length !== orig.album.length) push('альбом', orig.album.length, got.album.length);
  if (orig.fish && !same(orig.fish, got.fish)) push('рыба', orig.fish, got.fish);
  if (orig.match && !same(orig.match, got.match)) push('три в ряд', orig.match, got.match);
  if (orig.casino && orig.casino.spins !== got.casino.spins) push('казино', orig.casino.spins, got.casino.spins);
  if (orig.wait && !same(orig.wait.map(c => c.id), got.wait.map(c => c.id))) push('у порога', orig.wait.map(c => c.name), got.wait.map(c => c.name));
  if (orig.strays && orig.strays.list && !same(orig.strays.list.map(c => c.id), got.strays.list.map(c => c.id))) push('бродяги', orig.strays.list.length, got.strays.list.length);
  if (orig.custom && !same(orig.custom.got, got.custom.got)) push('свои коты', orig.custom.got, got.custom.got);
  if (orig.flags && orig.flags.tutorial !== undefined && orig.saveVersion >= 2 && orig.flags.tutorial !== got.flags.tutorial) push('обучение', orig.flags.tutorial, got.flags.tutorial);
  return diff;
};
