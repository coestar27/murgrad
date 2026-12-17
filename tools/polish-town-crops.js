// Полировка, часть A: районы города крупно (6 кусков карты 480×390, запускать с -Dpr 2 -W 1500 -H 1000).
// Параметры — объект вместо /*P*/{} (tag: before/after, mode: фаза, hol: праздник); запуск через tools/polish-crops.ps1. Имена: tests-output/polish-A-<этап>-<фаза>-<n>.png
(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), R = mulberry32(5);
  S.flags.tutorial = TUTORIAL.done; Dynasty.quiet = true; Dev.unlockAll(); await wait(300);
  for (let i = Cats.list().length; i < 24; i++){ const c = Cats.make({ g: Genetics.wildGenotype(R), name: 'Кот' + i, seed: 1000 + i }); c.home = 'house'; c.born = Date.now() - 864e5; c.grownAt = Date.now() - 1000; S.cats[c.id] = c; }
  Cats.list().filter(c => c.home === 'house' && Cats.isGrown(c)).slice(0, 8).forEach(c => Town.moveToTown(c)); localStorage.setItem('__polishCrop', JSON.stringify(/*P*/{})); Save.write(); return 'ok'; })()
//---RELOAD---
(async () => { for (let k = 0; k < 4; k++){ document.querySelectorAll('.celebrate').forEach(x => x.click()); await new Promise(r => setTimeout(r, 200)); } Save.schedule = () => {}; UI.toast = () => {};
  const P = JSON.parse(localStorage.getItem('__polishCrop') || '{}'), tag = P.tag || 'before', mode = P.mode || 'day', hol = !!P.hol;
  const wait = ms => new Promise(r => setTimeout(r, ms)); Holiday.force = hol; S.settings.dayMode = mode; DayClock.cur = null; UI.show('town'); await wait(700);
  const m = document.querySelector('#scr-town .townmap'), sc = m.querySelector('.tscroll'); sc.style.cssText = 'overflow:visible;width:1440px;height:780px;max-height:none'; m.style.cssText = 'overflow:visible;width:1440px;max-width:none;height:auto';
  m.querySelectorAll('.tsheet').forEach(d => d.classList.remove('off')); m.querySelectorAll('.tspr.far').forEach(d => d.classList.remove('far')); document.querySelectorAll('.toast, #nav').forEach(x => x.style.display = 'none');
  await wait(1200); const b = sc.getBoundingClientRect(), X = b.left + scrollX, Y = b.top + scrollY, out = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) out.push(`SHOT:polish-A-${tag}-${mode}${hol ? '-hol' : ''}-${r * 3 + c + 1}@${Math.round(X + c * 480)},${Math.round(Y + r * 390)},480,390,1`);
  return out.join('\n'); })()
