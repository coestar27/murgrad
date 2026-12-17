// Полировка H: ищет на экранах и в окнах текст «null», «undefined», «NaN», «[object». Запуск: tools\probe.ps1 -JsFile tools\null-scan.js
(async () => { const R = mulberry32(5); S.flags.tutorial = TUTORIAL.done; document.querySelectorAll('.celebrate').forEach(x => x.click()); Dev.unlockAll(); S.coins = 5000;
  for (let i = Cats.list().length; i < 24; i++){ const c = Cats.make({ g: Genetics.wildGenotype(R), name: 'Кот' + i, seed: 1000 + i }); c.home = 'house'; c.born = Date.now() - 864e5; c.grownAt = Date.now() - 1000; S.cats[c.id] = c; }
  Cats.list().filter(c => c.home === 'house' && Cats.isGrown(c)).slice(0, 8).forEach(c => Town.moveToTown(c)); Save.write(); return 'ok'; })()
//---RELOAD---
(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); Save.schedule = () => {}; UI.toast = () => {}; Dynasty.quiet = true;
  for (let k = 0; k < 4; k++){ document.querySelectorAll('.celebrate').forEach(x => x.click()); await wait(150); }
  const bad = [], scan = name => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())){ const p = n.parentElement; if (!p || p.closest('script, style, #devbar, svg') || !p.getClientRects().length) continue;
      if (/(^|[^\wа-яё])(null|undefined|NaN)([^\wа-яё]|$)|\[object/i.test(n.textContent)) bad.push(name + ': «' + n.textContent.trim().slice(0, 60) + '»'); } };
  const cat = Cats.adults()[0], steps = [
    ['дом', () => { UI.houseView = true; UI.show('home'); }], ['комната', () => { UI.houseView = false; UI.room = 'living'; UI.show('home'); UI.renderHome(); }], ['коты', () => UI.show('cats')], ['карточка', () => UI.openCat(cat.id)],
    ['разведение', () => UI.show('breed')], ['город', () => UI.show('town')], ['котопедия', () => UI.show('codex')], ['доска', () => UI.openBoard('orders')],
    ...['tasks', 'night', 'incident', 'projects', 'trace', 'friend', 'season', 'guest'].map(t => ['доска-' + t, () => UI.openBoard(t)]),
    ['казино', () => UI.openCasino()], ['дворик', () => UI.openPlayground()], ['рыбалка', () => UI.openFishing('port')], ['сокровища', () => UI.openMatch()], ['команда', () => UI.openTeamList()],
    ['салон', () => UI.openGroom(cat)], ['фото', () => UI.openPhoto()], ['сад', () => UI.openGarden()], ['кухня', () => UI.openGarden('kitchen')], ['экспедиции', () => UI.openTrips()], ['выставки', () => UI.openShows()],
    ['династия', () => UI.openDynasty()], ['достижения', () => UI.openAch()], ['альбом', () => UI.openAlbum()], ['настройки', () => UI.openSettings()]];
  for (const [name, fn] of steps){ document.querySelectorAll('.sheet-bg, .pz').forEach(x => x.remove()); try { fn(); } catch (e) { bad.push(name + ': ошибка ' + e.message); } await wait(350); scan(name); }
  return 'окон и экранов: ' + steps.length + ' · найдено: ' + (bad.length ? bad.slice(0, 12).join(' | ') : 'ничего') + ' · ошибок страницы ' + (window.__pageErrors || []).length; })()
