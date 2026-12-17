// Полировка: снимки экранов на телефоне 390×844. Параметр — объект вместо /*P*/{}: { tag, list: ['town-day', 'town-night-hol', 'home', 'room-night', 'cats', 'card', 'breed', 'codex', 'title', 'board', 'casino', 'games', ...] }
(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), R = mulberry32(5);
  S.flags.tutorial = TUTORIAL.done; Dynasty.quiet = true; Dev.unlockAll(); S.coins = 5000; await wait(300);
  for (let i = Cats.list().length; i < 24; i++){ const c = Cats.make({ g: Genetics.wildGenotype(R), name: 'Кот' + i, seed: 1000 + i }); c.home = 'house'; c.born = Date.now() - 864e5; c.grownAt = Date.now() - 1000; S.cats[c.id] = c; }
  Cats.list().filter(c => c.home === 'house' && Cats.isGrown(c)).slice(0, 8).forEach(c => Town.moveToTown(c));
  for (const id of ['lamp', 'nygarland', 'nytree', 'candles', 'rug', 'sofa'].filter(id => DECOR[id])){ S.decor.owned[id] = (S.decor.owned[id] || 0) + 1; Decor.put(id, 'living'); }
  localStorage.setItem('__polishShots', JSON.stringify(/*P*/{})); Save.write(); return 'ok'; })()
//---RELOAD---
(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); Save.schedule = () => {}; window.__T0 = UI.toast; UI.toast = () => {}; Dynasty.quiet = true;
  for (let k = 0; k < 4; k++){ document.querySelectorAll('.celebrate').forEach(x => x.click()); await wait(200); }
  const P = JSON.parse(localStorage.getItem('__polishShots') || '{}'), tag = P.tag || 'before', out = [], clean = () => document.querySelectorAll('.sheet, .sheet-bg, .celebrate, .toast').forEach(x => x.remove());
  const set = (mode, hol) => { Holiday.force = hol; S.settings.dayMode = mode; DayClock.cur = null; };
  const shot = async (name, fn, ms = 900) => { clean(); if (Title.el) Title.close(); scrollTo(0, 0); await fn(); await wait(ms); const n = `polish-${P.part || 'A'}-${tag}-${name}`; window.__shots = (window.__shots || []).concat(n); return n; };
  const S1 = { 'town-day': async () => { set('day', false); UI.show('breed'); UI.show('town'); }, 'town-night-hol': async () => { set('night', true); UI.show('breed'); UI.show('town'); },
    'town-east-day': async () => { set('day', false); UI.show('breed'); UI.show('town'); await wait(300); const s = document.querySelector('#scr-town .tscroll'); s.scrollLeft = 980; s.scrollTop = 420; },
    home: async () => { set('day', false); UI.houseView = true; UI.show('home'); }, 'room-night': async () => { set('night', false); UI.houseView = false; UI.room = 'living'; UI.show('home'); UI.renderHome(); },
    cats: async () => { set('day', false); UI.show('cats'); }, card: async () => { set('day', false); UI.show('cats'); UI.openCat(Cats.list()[2].id); }, breed: async () => { set('day', false); UI.show('breed'); },
    codex: async () => { set('day', false); UI.show('codex'); }, casino: async () => { set('day', false); UI.show('town'); UI.openCasino(); }, games: async () => { set('day', false); UI.show('town'); UI.openPlayground(); },
    fishing: async () => { set('day', false); UI.show('town'); UI.openFishing('port'); },
    title: async () => { set('day', false); UI.show('home'); Title.open(false); },
    celebrate: async () => { set('day', false); UI.show('breed'); const c = Cats.list()[3]; FX.celebrate('Мутация!', c.name + ': пример праздничного окна. Так выглядит новость о редкой находке.', 'big', UI.catArt(c, 'cel')); },
    toast: async () => { set('day', false); UI.houseView = true; UI.show('home'); await wait(400); window.__T0.call(UI, 'Выполнено заказов: 2, +20 монет. Подарок: пример длинного тоста в две строки.'); },
    birth: async () => { set('day', false); UI.show('breed'); const a = Cats.adults().filter(c => Breeding.canBreed(c)), r = Breeding.breed(a[0].id, a[1].id); if (r && !r.error) UI.birthSheet(r); },
    reveal: async () => { set('day', false); UI.show('breed'); const a = Cats.adults().filter(c => Breeding.canBreed(c)), r = Breeding.breed(a[2].id, a[3].id); if (r && !r.error && UI.birthReveal){ UI.birthReveal(r); await wait(200); const s = [...document.querySelectorAll('.brvsheet .btn.alt')].pop(); if (s) s.click(); } } };
  S1.project = async () => { set('day', false); UI.show('town'); const p = Projects.list().find(p => !Projects.done(p.id)); if (p) UI.openProject(p.id); };
  S1.incident = async () => { set('day', false); UI.show('town'); const it = Board.items('incident')[0]; if (it) UI.openIncident(it.x || it.i || it); };
  for (const t of ['wheel', 'slot', 'jack', 'crash']) S1['casino-' + t] = async () => { set('day', false); UI.show('town'); UI.openCasino(); await wait(200); const b = document.querySelector('.sheet .tabs [data-t="' + t + '"]'); if (b) b.click(); };
  S1.result = async () => { set('day', false); UI.show('town'); UI.playEnd('drop', { score: 1240, rec: true, coins: 18, task: true, cut: 0, base: 18 }, () => {}); };
  S1.result2 = async () => { set('day', false); UI.show('town'); UI.playEnd('g2048', { score: 380, rec: false, coins: 0, task: false, cut: 0 }, () => {}); };
  S1.mem = async () => { set('day', false); UI.show('town'); UI.playMem && UI.playMem(0); };
  S1.drop = async () => { set('day', false); UI.show('town'); UI.playDrop(); };
  S1.match = async () => { set('day', false); UI.show('town'); UI.openMatchGame && UI.openMatchGame('level', 0); };
  S1.fishing2 = async () => { set('day', false); UI.show('town'); UI.openFishing('port'); await wait(300); const c = document.querySelector('.sheet .grid .card'); if (c) c.click(); };
  for (const pl of ['park', 'cape']) S1['fish-' + pl] = async () => { set('day', false); UI.show('town'); UI.openFishing(pl); await wait(300); const c = document.querySelector('.sheet .grid .card'); if (c) c.click(); };
  S1.puzzle = async () => { set('day', false); UI.show('town'); const id = Object.keys(LEVELS).find(k => !LEVELS[k].pair && !LEVELS[k].rule) || Object.keys(LEVELS)[0], a = Cats.adults().slice(0, 1).map(c => c.id); UI.startPuzzle(id, a); };
  S1.team = async () => { set('day', false); UI.show('town'); UI.openTeamList(); };
  const H = { salon: () => UI.openGroom(Cats.adults()[0]), photo: () => UI.openPhoto(), garden: () => UI.openGarden(), trips: () => UI.openTrips(), shows: () => UI.openShows(), dynasty: () => UI.openDynasty(), ach: () => UI.openAch(), album: () => UI.openAlbum(), settings: () => UI.openSettings() };
  for (const [k, fn] of Object.entries(H)) S1['h-' + k] = async () => { set('day', false); UI.show('town'); try { fn(); } catch (e) { console.warn(k, e); } };
  // жители 2026-12: куски востока на телефоне; два заказа генератора от жителей без фигурок (ласточка, гусыня) — «!» над их ящиками
  for (const [k, x, y] of [['fair', 700, 0], ['hill', 1110, 0], ['pond', 700, 250], ['street', 1050, 300], ['cape', 960, 470]]) S1['east-' + k] = async () => { set('day', false); S.flags.tutorial = TUTORIAL.done; S.gen.list = [{ id: 'gen_9901', type: 'breed', need: { quiet: 'quiet' }, who: 17, reward: 12 }, { id: 'gen_9902', type: 'breed', need: { loud: 'loud' }, who: 24, reward: 12 }]; UI.show('breed'); UI.show('town'); await wait(300); const sc = document.querySelector('#scr-town .tscroll'); sc.scrollLeft = x; sc.scrollTop = y; await wait(500); };
  for (const t of ['orders', 'tasks', 'night', 'incident', 'projects', 'trace', 'friend', 'season', 'guest']) S1['board-' + t] = async () => { set('day', false); UI.show('town'); UI.openBoard(t); };
  window.__todo = (P.list || ['town-day', 'town-night-hol']).filter(k => S1[k]); window.__S1 = S1; window.__shot = shot; return 'готово: ' + window.__todo.join(', '); })()
//---NEXT---
(async () => { const k = __todo.shift(); if (!k) return 'нет'; const n = await __shot(k, __S1[k]); return 'SHOT:' + n; })()
//---NEXT---
(async () => { const k = __todo.shift(); if (!k) return 'нет'; const n = await __shot(k, __S1[k]); return 'SHOT:' + n; })()
//---NEXT---
(async () => { const k = __todo.shift(); if (!k) return 'нет'; const n = await __shot(k, __S1[k]); return 'SHOT:' + n; })()
//---NEXT---
(async () => { const k = __todo.shift(); if (!k) return 'нет'; const n = await __shot(k, __S1[k]); return 'SHOT:' + n; })()
//---NEXT---
(async () => { const k = __todo.shift(); if (!k) return 'нет'; const n = await __shot(k, __S1[k]); return 'SHOT:' + n; })()
//---NEXT---
(async () => { const k = __todo.shift(); if (!k) return 'нет'; const n = await __shot(k, __S1[k]); return 'SHOT:' + n; })()
//---NEXT---
(async () => { const k = __todo.shift(); if (!k) return 'нет'; const n = await __shot(k, __S1[k]); return 'SHOT:' + n; })()
//---NEXT---
(async () => { const k = __todo.shift(); if (!k) return 'нет'; const n = await __shot(k, __S1[k]); return 'SHOT:' + n; })()
//---NEXT---
(async () => { const k = __todo.shift(); if (!k) return 'нет'; const n = await __shot(k, __S1[k]); return 'SHOT:' + n; })()
//---NEXT---
(async () => { const k = __todo.shift(); if (!k) return 'нет'; const n = await __shot(k, __S1[k]); return 'SHOT:' + n; })()
