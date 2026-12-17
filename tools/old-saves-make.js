// Мурград, игра 6: «настоящее» сохранение в старой сборке основной игры (_tmp/main-vN/, копия из истории git).
// Только функциями самой сборки, что в ней есть: коты (основатели + котята двух поколений), знания и заметки, монеты, опыт,
// заказы, головоломки, бродяги, город, комнаты, декор, ждущие у порога, альбом, угощения, рыба, «три в ряд», казино.
// Возвращает JSON: { v, gv, did, errs, raw, code, catCodes }. Запуск: tools\probe.ps1 -JsFile ... (шаг с //PAGE:/_tmp/main-vN/index.html)
(async () => {
  const R = mulberry32(4242), out = { v: SAVE_VERSION, gv: GENOME_VERSION, did: [] };
  const did = (k, f) => { try { const r = f(); if (r !== false) out.did.push(k); } catch (e) { out.did.push(k + '!' + String(e.message).slice(0, 60)); } };
  if (S.flags && typeof TUTORIAL !== 'undefined') S.flags.tutorial = TUTORIAL.done;
  S.playerName = 'Тестер'; S.coins = 60000;
  const gen = () => typeof Genetics.wildGenotype === 'function' ? Genetics.wildGenotype(R) : Genetics.randomGenotype(R);
  const add = c => (typeof Cats.add === 'function' ? Cats.add(c) : (S.cats[c.id] = c));
  const F = []; for (let i = 0; i < (window.__N || 10); i++) F.push(add(Cats.make({ g: gen(), name: 'Основатель ' + (i + 1), seed: 7000 + i })));
  out.did.push('основатели');
  did('заказы', () => { if (!S.orders || typeof ORDERS === 'undefined') return false; ORDERS.slice(0, 6).forEach((o, i) => { S.orders[o.id] = { at: Date.now() - i * 36e5, cat: F[i].name }; }); });
  did('головоломки', () => { if (!S.puzzles || typeof LEVELS === 'undefined') return false; Object.keys(LEVELS).slice(0, 4).forEach((id, i) => { S.puzzles[id] = { stars: 3 - (i % 3) }; }); });
  // комнаты — до котят, чтобы им было где спать
  did('комнаты', () => { if (typeof Rooms === 'undefined' || typeof Rooms.open !== 'function') return false; const got = [];
    for (const r of Object.keys(ROOMS)) if (r !== 'living' && got.length < 3){ const x = Rooms.open(r); if (!x || !x.error) got.push(r); } return got.length ? got : false; });
  // котята: одна настоящая вязка, остальные — тем же расчётом генов, что и вязка в этой сборке
  const kits = [];
  did('вязка', () => { if (typeof Breeding === 'undefined' || typeof Breeding.breed !== 'function') return false;
    const r = Breeding.breed(F[0].id, F[1].id); const ks = r && (Array.isArray(r) ? r : r.kittens); if (!Array.isArray(ks)) return false;
    for (const k of ks){ const c = S.cats[k.id || k]; if (c){ c.grownAt = 0; kits.push(c); } } return kits.length > 0; });
  did('поколения', () => { if (typeof Genetics.makeKittenGenotype !== 'function') return false;
    let pool = F.slice(2); for (let g = 1; g <= 2; g++){ const next = [];
      for (let i = 0; i + 1 < pool.length && Object.keys(S.cats).length < (window.__CAP || 26); i += 2){ const A = pool[i], B = pool[i + 1];
        for (let j = 0; j < 2; j++){ const x = Genetics.makeKittenGenotype(A.g, B.g, R), kg = x && x.g ? x.g : x;
          next.push(add(Cats.make({ g: kg, name: `Котёнок ${g}-${i}-${j}`, seed: 8000 + g * 100 + i * 10 + j, parents: [A.id, B.id], gen: Math.max(A.gen || 0, B.gen || 0) + 1, origin: 'born' }))); } }
      pool = next.concat(kits); } });
  const all = Object.values(S.cats), gids = typeof GENE_IDS !== 'undefined' ? GENE_IDS : Object.keys(F[0].g);
  // знания: проверенные аллели (как после ветеринара) и заметки-гипотезы
  did('знания', () => { const K = typeof Know !== 'undefined' && typeof Know.addFact === 'function' ? Know : null; if (!K) return false;
    all.slice(0, 8).forEach((c, i) => K.addFact(c, gids[i % gids.length], c.g[gids[i % gids.length]][0])); });
  did('заметки', () => { if (typeof Notebook === 'undefined' || typeof Notebook.set !== 'function') return false;
    all.slice(3, 9).forEach((c, i) => { const gid = gids[(i + 2) % gids.length]; Notebook.set(c, gid, c.g[gid][1], i % 2 === 0, 'похоже на маму'); }); });
  did('бродяги', () => { if (!S.strays || typeof Strays === 'undefined') return false; for (const m of ['spawn', 'refresh', 'tick', 'check']) if (typeof Strays[m] === 'function'){ Strays[m](true); return m + ':' + (S.strays.list || []).length; } return false; });
  did('город', () => { if (typeof Town === 'undefined' || typeof Town.moveToTown !== 'function') return false;
    if (typeof Town.unlock === 'function') for (const b of Object.keys(BUILDING_LOCKS || {})) Town.unlock(b);
    let n = 0; for (const c of all.filter(c => c.home === 'house' && !c.myth).slice(-6, -1)){ const r = Town.moveToTown(c); if (!r || !r.error) n++; } return n || false; });
  did('декор', () => { if (typeof Decor === 'undefined' || typeof Decor.buy !== 'function') return false; const ids = Object.keys(DECOR).slice(0, 4); let n = 0;
    ids.forEach((id, i) => { Decor.buy(id); if (typeof Decor.place === 'function' && Decor.place(id, i * 2, 'living')) n++; }); if (ids[0]) Decor.buy(ids[0]); return n; });
  did('у порога', () => { if (typeof Wait === 'undefined' || typeof Wait.add !== 'function' || !Array.isArray(S.wait)) return false;
    Wait.add(Cats.make({ g: gen(), name: 'Гость у двери', seed: 9001 }), 'gift'); return S.wait.length; });
  did('угощения', () => { if (typeof Items === 'undefined') return false; Items.add('treat', 3); });
  did('рыба', () => { if (!S.fish || typeof FISH === 'undefined') return false; S.fish.bag = { sprat: 3, gold: 1 }; S.fish.seen = { sprat: 1, gold: 1, perch: 1 }; S.fish.n = 5; });
  did('три в ряд', () => { if (!S.match) return false; S.match.best = 1250; S.match.lv = { 0: 900, 1: 1250 }; S.match.games = 4; });
  did('казино', () => { if (!S.casino) return false; S.casino.spins = 4; });
  did('опыт', () => { if (!S.dyn) return false; S.dyn.xp = 600; for (const m of Object.keys(Dynasty)) if (/check|grant|award|rewards/i.test(m) && typeof Dynasty[m] === 'function'){ try { Dynasty[m](); } catch {} } return S.dyn.xp; });
  // только в бете: сад, экспедиция, городской проект (вклад), достижения
  did('сад', () => { if (typeof Garden === 'undefined' || typeof PLANTS === 'undefined') return false; const r = Garden.plant(0, Object.keys(PLANTS)[0]); return !r || !r.error ? 1 : r.error; });
  did('экспедиция', () => { if (typeof W3 === 'undefined' || typeof TRIP_LOCS === 'undefined') return false; const ids = Object.values(S.cats).filter(c => c.home === 'house' && Cats.isGrown(c) && !c.myth).slice(-2).map(c => c.id);
    for (const loc of Object.keys(TRIP_LOCS)){ const r = W3.start(loc, ids); if (!r || !r.error) return loc; } return 'закрыто'; });
  did('проект', () => { if (typeof Projects === 'undefined' || typeof PROJECTS === 'undefined') return false; for (const id of Object.keys(PROJECTS)){ const r = Projects.give(id, 150); if (!r || !r.error) return id; } return 'закрыто'; });
  did('достижения', () => { if (typeof Ach === 'undefined') return false; Ach.claim(); return Object.keys((S.ach && S.ach.got) || {}).length; });
  did('альбом', () => Array.isArray(S.album) ? S.album.length : false);
  Save.write();
  out.errs = typeof validateSave === 'function' ? validateSave(JSON.parse(localStorage.getItem(KEYS.save))) : null;
  out.raw = localStorage.getItem(KEYS.save); out.code = Save.exportCode();
  out.catCodes = [F[2], all[all.length - 1]].map(c => CatCode.encode(c));
  out.cats = Object.keys(S.cats).length;
  return JSON.stringify(out);
})()
