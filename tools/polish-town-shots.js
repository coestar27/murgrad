// Полировка, часть A: снимки всей карты города (1440×780) днём, ночью и ночью в праздник + районы крупно.
// Имя снимков: tests-output/polish-A-<этап>-*.png, где <этап> берётся из window.__tag (по умолчанию «before»).
(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), R = mulberry32(5);
  S.flags.tutorial = TUTORIAL.done; Dynasty.quiet = true; Dev.unlockAll(); await wait(300);
  for (let i = Cats.list().length; i < 24; i++){ const c = Cats.make({ g: Genetics.wildGenotype(R), name: 'Кот' + i, seed: 1000 + i }); c.home = 'house'; c.born = Date.now() - 864e5; c.grownAt = Date.now() - 1000; S.cats[c.id] = c; }
  Cats.list().filter(c => c.home === 'house' && Cats.isGrown(c)).slice(0, 8).forEach(c => Town.moveToTown(c)); Save.write(); return 'ok'; })()
//---RELOAD---
(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); Save.schedule = () => {}; Dynasty.quiet = true;
  for (let k = 0; k < 4; k++){ document.querySelectorAll('.celebrate').forEach(x => x.click()); await wait(200); }
  window.__over = async (mode, hol) => { Holiday.force = hol; S.settings.dayMode = mode; DayClock.cur = null; UI.show('breed'); await wait(100); UI.show('town'); await wait(700);
    document.querySelectorAll('.celebrate, .toast').forEach(x => x.remove());
    const m = document.querySelector('#scr-town .townmap'); m.querySelectorAll('.scene').forEach(n => n.remove()); for (const id of Object.keys(TOWN_EAST.SCENES)) UI.townScene(id, m);
    const sc = m.querySelector('.tscroll'); sc.style.cssText = 'overflow:visible;width:1440px;height:780px;max-height:none'; m.style.cssText = 'overflow:visible;width:1440px;max-width:none;height:auto';
    m.querySelectorAll('.tsheet').forEach(d => d.classList.remove('off')); m.querySelectorAll('.tspr.far').forEach(d => d.classList.remove('far'));
    await wait(1200); const b = sc.getBoundingClientRect(); return `@${(b.left + scrollX).toFixed(0)},${(b.top + scrollY).toFixed(0)},1440,780,`; };
  return 'SHOT:polish-A-' + (window.__tag || 'before') + '-day' + await __over('day', false) + '1'; })()
//---RELOAD---
(async () => { for (let k = 0; k < 4; k++){ document.querySelectorAll('.celebrate').forEach(x => x.click()); await new Promise(r => setTimeout(r, 200)); } Save.schedule = () => {};
  const wait = ms => new Promise(r => setTimeout(r, ms)); Holiday.force = false; S.settings.dayMode = 'night'; DayClock.cur = null; UI.show('town'); await wait(700);
  const m = document.querySelector('#scr-town .townmap'), sc = m.querySelector('.tscroll'); sc.style.cssText = 'overflow:visible;width:1440px;height:780px;max-height:none'; m.style.cssText = 'overflow:visible;width:1440px;max-width:none;height:auto';
  m.querySelectorAll('.tsheet').forEach(d => d.classList.remove('off')); m.querySelectorAll('.tspr.far').forEach(d => d.classList.remove('far')); document.querySelectorAll('.toast').forEach(x => x.remove());
  await wait(1200); const b = sc.getBoundingClientRect(); return `SHOT:polish-A-${window.__tag || 'before'}-night@${(b.left + scrollX).toFixed(0)},${(b.top + scrollY).toFixed(0)},1440,780,1`; })()
//---RELOAD---
(async () => { for (let k = 0; k < 4; k++){ document.querySelectorAll('.celebrate').forEach(x => x.click()); await new Promise(r => setTimeout(r, 200)); } Save.schedule = () => {};
  const wait = ms => new Promise(r => setTimeout(r, ms)); Holiday.force = true; S.settings.dayMode = 'night'; DayClock.cur = null; UI.show('town'); await wait(700);
  const m = document.querySelector('#scr-town .townmap'), sc = m.querySelector('.tscroll'); sc.style.cssText = 'overflow:visible;width:1440px;height:780px;max-height:none'; m.style.cssText = 'overflow:visible;width:1440px;max-width:none;height:auto';
  m.querySelectorAll('.tsheet').forEach(d => d.classList.remove('off')); m.querySelectorAll('.tspr.far').forEach(d => d.classList.remove('far')); document.querySelectorAll('.toast').forEach(x => x.remove());
  await wait(1200); const b = sc.getBoundingClientRect(); return `SHOT:polish-A-${window.__tag || 'before'}-night-hol@${(b.left + scrollX).toFixed(0)},${(b.top + scrollY).toFixed(0)},1440,780,1`; })()
