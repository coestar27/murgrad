// Замеры «до / после» для задания «Правки по проверке». Запуск: tools\probe.ps1 -JsFile tools\measure-perf.js -Throttle 4
(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const run = () => document.getAnimations().filter(a => a.playState === 'running').length;
  const med = a => { const b = [...a].sort((x, y) => x - y); return Math.round(b[b.length >> 1]); };
  const out = {};
  // обработчики на window: считаем добавленные минус снятые и снятые через signal
  let live = 0; const add0 = window.addEventListener, rem0 = window.removeEventListener, keys = new Set();
  window.addEventListener = function (type, fn, opt) { const k = type + '|' + (typeof opt === 'object' && opt ? !!opt.capture : !!opt);
    if (!keys.has(fn)) { live++; keys.add(fn); const sig = opt && typeof opt === 'object' && opt.signal; if (sig) sig.addEventListener('abort', () => { if (keys.delete(fn)) live--; }); }
    return add0.call(this, type, fn, opt); };
  window.removeEventListener = function (type, fn, opt) { if (keys.delete(fn)) live--; return rem0.call(this, type, fn, opt); };
  S.flags.tutorial = TUTORIAL.done; document.querySelectorAll('.celebrate').forEach(x => x.click());
  const keep = Save.schedule; Save.schedule = () => {};
  // город: первый заход
  UI.show('home'); await wait(300);
  let t0 = performance.now(); UI.show('town'); document.body.offsetHeight; out.townFirst = Math.round(performance.now() - t0);
  const rep = []; for (let i = 0; i < 5; i++) { UI.show('breed'); await wait(250); t0 = performance.now(); UI.show('town'); document.body.offsetHeight; rep.push(performance.now() - t0); await wait(250); }
  out.townRepeat = med(rep);
  const scene = async (hol, ph) => { Holiday.force = hol; S.settings.dayMode = ph; DayClock.cur = null; UI.show('breed'); await wait(100); UI.show('town');
    const m = document.querySelector('.townmap'); if (m) m.scrollIntoView({ block: 'center' }); await wait(1500); return run(); };
  out.animTownDay = await scene(null, 'day'); out.animTownNight = await scene(null, 'night'); out.animTownHolNight = await scene(true, 'night');
  Holiday.force = null; delete S.settings.dayMode; DayClock.cur = null;
  UI.show('home'); await wait(1500); out.animHome = run();
  // обработчики window после 30 заходов в город
  const l0 = live; for (let i = 0; i < 30; i++) { UI.show('home'); UI.show('town'); await wait(20); } UI.show('home'); await wait(200); out.winListenersAfter30 = live - l0;
  // вкладка «Коты»: 24 кота
  const R = mulberry32(5), keepCats = JSON.stringify(S.cats);
  const fill = n => { for (let i = Cats.list().length; i < n; i++) { const c = Cats.make({ g: Genetics.wildGenotype(R), name: 'Кот' + i, seed: 1000 + i }); c.home = 'house'; c.born = Date.now() - 864e5; c.grownAt = Date.now() - 1000; S.cats[c.id] = c; } };
  fill(24); UI.show('cats'); scrollTo(0, 0); await wait(1500); out.animCats = run(); out.animLiveCats = typeof Anim.live === 'function' ? Anim.live() : -1;
  const k0 = Anim.ticks || 0; await wait(2000); out.ticksCats2s = (Anim.ticks || 0) - k0;
  // 200 котов: переход на вкладку «Коты»
  fill(200); const tc = []; for (let k = 0; k < 5; k++) { UI.show('breed'); await wait(300); t0 = performance.now(); UI.show('cats'); document.body.offsetHeight; tc.push(performance.now() - t0); await wait(300); }
  out.cats200 = med(tc.slice(1)); out.cats200cards = document.querySelectorAll('#scr-cats .grid .card').length;
  S.cats = JSON.parse(keepCats); Save.schedule = keep; UI.show('home');
  out.errors = (window.__pageErrors || []).length;
  return JSON.stringify(out);
})()
//---RELOAD---
(() => { const c = Debug.coinSim(), z = Debug.casinoSim(200000); const pick = o => ({ 'всё куплено, ч': o['всё куплено к, ч'], 'дней': o['всё куплено к, дней'], 'остаток к 30 ч': o['остаток к 30 ч'], 'доход/ч': o['доход/ч'] });
  return JSON.stringify({ coin: Object.fromEntries(Object.entries(c).map(([k, v]) => [k, pick(v)])), casino: { wheelLeg: +z.wheelLegendary.toFixed(4), wheelRet: +z.wheelReturn.toFixed(3), slotJackPaid: +z.slotJackpotPerPaid.toFixed(4), slotRet: +z.slotReturn.toFixed(3) } }); })()
