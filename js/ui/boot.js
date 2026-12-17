/* Обучение: стартовая пара — тайные носители рецессивной черты (генетика при этом честная). */
const Tutorial = {
  /** Стартовая пара: обычные коты (не больше одного необычного, без редких, легендарных и мутаций — даже скрытых).
      В продвинутой генетике — всегда кот и кошка (пол записывается сразу). Открытия стартовых котов опыта не дают (опыт — только за действия). */
  makePair(R, adv){ const C = TUTORIAL.carrier, mk = () => Genetics.wildGenotype(R, g => { g[C.gene] = R() < .5 ? [C.other, C.allele] : [C.allele, C.other]; });
    const plain = () => { const g = {}; for (const gid of GENE_IDS){ const ids = Genetics.alleleIds(gid).filter(a => !GENES[gid].alleles[a].mutant); g[gid] = [ids[0], ids[0]]; } g[C.gene] = [C.other, C.allele]; return g; };
    const build = gs => TUTORIAL.pair.map((d, i) => { const c = Cats.make({ g: gs[i], name: Cats.list().some(x => x.name === d.name) ? d.alt : d.name, char: d.char, quirk: d.quirk }); c.tags.push('tut');
      if (adv){ c.sex = i === 0 ? 'm' : 'f'; if (c.sex === 'm' && Adv.OG.includes(c.g.color[0]) !== Adv.OG.includes(c.g.color[1])) c.g.color = [c.g.color[0], c.g.color[0]]; }
      return c; });
    for (let t = 0; t < 400; t++){ const P = build([mk(), mk()]); if (this.okPair(P)) return P; }
    return build([plain(), plain()]); },
  /** Проверка по готовым котам (с полом): фенотип в продвинутой генетике может отличаться (черепаховый окрас). */
  okPair(P){ let unc = 0; for (const c of P){ if (GENE_IDS.some(gid => c.g[gid].some(a => GENES[gid].alleles[a] && GENES[gid].alleles[a].mutant))) return false;
      const t = rarityOf(Cats.pheno(c)).tier; if (t !== 'common' && t !== 'uncommon') return false; if (t === 'uncommon') unc++; }
    return unc <= 1; },
  start(){ const adv = typeof Adv !== 'undefined' && Adv.on(); this.makePair(mulberry32(randSeed()), adv).forEach(c => Cats.add(c));
    Codex._quiet = true; try { Cats.list().forEach(c => Codex.observe(c)); } finally { Codex._quiet = false; }
    S.flags.tutorial = 0; },
  /** Подставить имена обучающей пары в текст ({A}, {B}). */
  fill(t){ const p = Cats.list().filter(c => c.tags.includes('tut')); return t.replace(/\{A\}/g, p[0] ? p[0].name : Tr('Тень')).replace(/\{B\}/g, p[1] ? p[1].name : Tr('Пирожок')); },
  /** После обучения в Мурград сразу приходит первая компания бродяг — свежая кровь (приютить можно, если есть место). */
  strays(){ S.strays.at = 0; Strays.refresh(true); S.cats && Cats.list().forEach(c => Codex.observe(c)); },
};
function boot(){
  UI.init();
  const r = Save.load();
  if (r.recover){ S = newState(); UI.updateCoins(); UI.recovery(r.reason, r.newer); Anim.kick(); return; }
  S = r.state;
  const prevSeen = isNum(r.seen, 0, 1e14) ? Math.min(r.seen, Date.now()) : Date.now();
  const fresh = !!r.fresh && typeof Title !== 'undefined'; // новая игра: стартовые коты — после выбора режима на начальном экране
  if (!fresh && S.flags.tutorial < TUTORIAL.done && !Cats.list().some(c => c.tags.includes('tut'))) Tutorial.start();
  Cats.list().forEach(c => Codex.observe(c));
  Dynasty.check(); UI.dynPill(); // мифические коты, заслуженные прошлыми достижениями (после миграции 7 → 8)
  if (typeof Casino !== 'undefined' && Casino.settlePending) Casino.settlePending(); // этап 2: доиграть оборванную партию казино — монеты не пропадают
  Cats.dayTick(); // дополнение 2: игровой день, в который игрок зашёл, — шаг взросления (в реальном времени коты не стареют)
  if (!fresh) Save.write();
  S.lastSeen = Date.now();
  UI.devBar();
  UI.updateCoins();
  UI.show(/debug|voices/.test(location.hash + location.search) ? 'debug' : 'home');
  if (Save.repaired) setTimeout(() => UI.toast(Save.repairText(Save.repaired)), 900); // правки 4.1: сохранение починено при загрузке
  if (typeof Dev !== 'undefined' && Dev.on()) Debug.loadTests().catch(() => {}); // пункт 16: самопроверки — только разработчику
  // перевод: язык устройства — в сохранение; если ключа языка нет, а в сохранении он есть (копия с другого устройства) — берём его
  if (!I18N.stored() && !fresh && S.settings.lang && S.settings.lang !== I18N.lang){ I18N.set(S.settings.lang); return; }
  if (I18N.chosen()) S.settings.lang = I18N.lang;
  let relang = false; try { relang = sessionStorage.getItem(KEY_PREFIX + 'relang') === '1'; sessionStorage.removeItem(KEY_PREFIX + 'relang'); } catch {}
  if (relang && !fresh) setTimeout(() => { UI.openSettings(); UI.toast(Tr('Язык переключён')); }, 60); // после смены языка — сразу обратно в настройки, без заставки
  else if (typeof Title !== 'undefined' && !/debug|voices/.test(location.hash + location.search)) Title.open(fresh);
  if (/voices/.test(location.hash)) setTimeout(() => { const g = document.querySelector('#scr-debug .grid'); if (g){ Debug.voicePanel(g); g.scrollIntoView(); } }, 300);
  if (!/debug|voices/.test(location.hash + location.search)) setTimeout(() => { if (UI.showAway(prevSeen)) UI.refresh(); }, 500);
  // Звук «просыпается» после касания (Chrome, iPhone); слушатель дешёвый, если контекст уже работает.
  for (const ev of ['pointerdown', 'touchend', 'keydown']) addEventListener(ev, () => Sound.unlock(), { capture: true, passive: true });
  addEventListener('visibilitychange', () => { if (document.hidden) Save.write(); Music.sync(); });
  Anim.kick(); // правки 3.2: цикл кадров сам засыпает без задач и просыпается от Anim.add
}
boot();
