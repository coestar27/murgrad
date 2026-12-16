/* Обучение: стартовая пара — тайные носители рецессивной черты (генетика при этом честная). */
const Tutorial = {
  start(){ const R = mulberry32(randSeed()), C = TUTORIAL.carrier;
    TUTORIAL.pair.forEach(d => { const g = Genetics.wildGenotype(R, g => { g[C.gene] = R() < .5 ? [C.other, C.allele] : [C.allele, C.other]; });
      const c = Cats.make({ g, name: Cats.list().some(x => x.name === d.name) ? d.alt : d.name, char: d.char, quirk: d.quirk }); c.tags.push('tut'); Cats.add(c); });
    S.flags.tutorial = 0; },
  /** Подставить имена обучающей пары в текст ({A}, {B}). */
  fill(t){ const p = Cats.list().filter(c => c.tags.includes('tut')); return t.replace(/\{A\}/g, p[0] ? p[0].name : 'Тень').replace(/\{B\}/g, p[1] ? p[1].name : 'Пирожок'); },
  /** После обучения в Мурград сразу приходит первая компания бродяг — свежая кровь (приютить можно, если есть место). */
  strays(){ S.strays.at = 0; Strays.refresh(true); S.cats && Cats.list().forEach(c => Codex.observe(c)); },
};
function boot(){
  UI.init();
  const r = Save.load();
  if (r.recover){ S = newState(); UI.updateCoins(); UI.recovery(r.reason, r.newer); requestAnimationFrame(t => Anim.tick(t)); return; }
  S = r.state;
  const prevSeen = isNum(r.seen, 0, 1e14) ? Math.min(r.seen, Date.now()) : Date.now();
  if (S.flags.tutorial < TUTORIAL.done && !Cats.list().some(c => c.tags.includes('tut'))) Tutorial.start();
  Cats.list().forEach(c => Codex.observe(c));
  Dynasty.check(); UI.dynPill(); // мифические коты, заслуженные прошлыми достижениями (после миграции 7 → 8)
  if (typeof Casino !== 'undefined' && Casino.settlePending) Casino.settlePending(); // этап 2: доиграть оборванную партию казино — монеты не пропадают
  Cats.dayTick(); // дополнение 2: игровой день, в который игрок зашёл, — шаг взросления (в реальном времени коты не стареют)
  Save.write();
  S.lastSeen = Date.now();
  UI.devBar();
  UI.updateCoins();
  UI.show(/debug|voices/.test(location.hash + location.search) ? 'debug' : 'home');
  if (/voices/.test(location.hash)) setTimeout(() => { const g = document.querySelector('#scr-debug .grid'); if (g){ Debug.voicePanel(g); g.scrollIntoView(); } }, 300);
  if (!/debug|voices/.test(location.hash + location.search)) setTimeout(() => { if (UI.showAway(prevSeen)) UI.refresh(); }, 500);
  // Звук «просыпается» после касания (Chrome, iPhone); слушатель дешёвый, если контекст уже работает.
  for (const ev of ['pointerdown', 'touchend', 'keydown']) addEventListener(ev, () => Sound.unlock(), { capture: true, passive: true });
  addEventListener('visibilitychange', () => { if (document.hidden) Save.write(); Music.sync(); });
  requestAnimationFrame(t => Anim.tick(t));
}
boot();
