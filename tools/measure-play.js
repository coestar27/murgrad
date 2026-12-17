// Замеры «до / после» для задания «Правки после игры». Запуск (плотность 3, ×4):
//   powershell -ExecutionPolicy Bypass -File tools\probe.ps1 -JsFile tools\measure-play.js -Throttle 4 -Dpr 3
// Каждая часть готовит сцену и возвращает «CPU:имя:мс:…» — probe.ps1 мерит загрузку главного потока в покое.
(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), R = mulberry32(5);
  S.flags.tutorial = TUTORIAL.done; document.querySelectorAll('.celebrate').forEach(x => x.click());
  Dev.unlockAll(); S.coins = 5000; S.level = Math.max(S.level || 1, 20);
  for (let i = Cats.list().length; i < 24; i++){ const c = Cats.make({ g: Genetics.wildGenotype(R), name: 'Кот' + i, seed: 1000 + i }); c.home = 'house'; c.born = Date.now() - 864e5; c.grownAt = Date.now() - 1000; S.cats[c.id] = c; }
  Cats.list().filter(c => c.home === 'house' && Cats.isGrown(c)).slice(0, 8).forEach(c => Town.moveToTown(c));
  for (const id of ['lamp', 'nygarland', 'nytree', 'candles', 'rug', 'sofa'].filter(id => DECOR[id])){ S.decor.owned[id] = (S.decor.owned[id] || 0) + 1; Decor.put(id, 'living'); }
  Save.write(); return 'готово: котов ' + Cats.list().length + ', работают ' + Cats.list().filter(c => c.job).length + ', декор в гостиной ' + Decor.inRoom('living').length;
})()
//---RELOAD---
(async () => { window.__m = { wait: ms => new Promise(r => setTimeout(r, ms)), run: () => document.getAnimations().filter(a => a.playState === 'running').length,
    med: a => { const b = [...a].sort((x, y) => x - y); return Math.round(b[b.length >> 1] * 10) / 10; },
    frames: async (ms = 2000) => { const t = []; let p = performance.now(); await new Promise(res => { const end = p + ms, f = n => { t.push(n - p); p = n; n < end ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); }); t.sort((a, b) => a - b); return { p50: Math.round(t[t.length >> 1] * 10) / 10, p95: Math.round(t[Math.floor(t.length * .95)] * 10) / 10 }; } };
  const { wait, run, med } = __m; Save.schedule = () => {};
  UI.show('home'); await wait(300); let t0 = performance.now(); UI.show('town'); document.body.offsetHeight; const first = Math.round(performance.now() - t0);
  const rep = []; for (let i = 0; i < 5; i++){ UI.show('breed'); await wait(250); t0 = performance.now(); UI.show('town'); document.body.offsetHeight; rep.push(performance.now() - t0); await wait(250); }
  return 'город: первый заход ' + first + ' мс, повторный (медиана 5) ' + med(rep) + ' мс';
})()
//---NEXT---
(async () => { const { wait, run } = __m; Holiday.force = true; S.settings.dayMode = 'day'; DayClock.cur = null; UI.show('breed'); await wait(100); UI.show('town'); await wait(2500);
  const f = await __m.frames(); return `CPU:город-день-праздник:4000: · анимаций ${run()} · кадр p50 ${f.p50} / p95 ${f.p95} мс · SVG-узлов ${document.querySelectorAll('#scr-town svg *').length}`; })()
//---NEXT---
(async () => { const { wait, run } = __m; Holiday.force = true; S.settings.dayMode = 'night'; DayClock.cur = null; UI.show('breed'); await wait(100); UI.show('town'); await wait(2500);
  const f = await __m.frames(); return `CPU:город-ночь-праздник:4000: · анимаций ${run()} · кадр p50 ${f.p50} / p95 ${f.p95} мс · SVG-узлов ${document.querySelectorAll('#scr-town svg *').length}`; })()
//---NEXT---
(async () => { const { wait, run } = __m; S.settings.dayMode = 'day'; DayClock.cur = null; UI.houseView = true; UI.show('home'); scrollTo(0, 0); await wait(2500);
  const f = await __m.frames(); return `CPU:дом-день:4000: · анимаций ${run()} · кадр p50 ${f.p50} / p95 ${f.p95} мс`; })()
//---NEXT---
(async () => { const { wait, run } = __m; S.settings.dayMode = 'night'; DayClock.cur = null; UI.houseView = false; UI.room = 'living'; UI.show('home'); UI.renderHome(); const r = document.querySelector('#scr-home .room'); if (r) r.scrollIntoView({ block: 'center' }); await wait(2500);
  const f = await __m.frames(); return `CPU:комната-ночь:4000: · анимаций ${run()} · кадр p50 ${f.p50} / p95 ${f.p95} мс`; })()
//---NEXT---
(async () => { const { wait, run } = __m; S.settings.dayMode = 'day'; DayClock.cur = null; UI.show('cats'); scrollTo(0, 0); await wait(2500);
  const f = await __m.frames(); return `CPU:коты:4000: · анимаций ${run()} · кадр p50 ${f.p50} / p95 ${f.p95} мс · ошибок ${(window.__pageErrors || []).length}`; })()
