/* Престиж «Новая династия». Пункт 19: вынесено из systems/wave6.js без изменений поведения. */
/* Титулы за «Новую династию» — только у тех, кто прошёл все 50 уровней хотя бы раз */
const PRESTIGE_TITLES = [Tr('Основатель новой династии'), Tr('Хранитель двух династий'), Tr('Вечный род')];
/* ---------- Престиж «Новая династия» ---------- */
const Prestige = {
  can(){ return Dynasty.level() >= Dynasty.maxLevel(); },
  count(){ return (S && S.dyn && isInt(S.dyn.pr, 0, 99)) ? S.dyn.pr : 0; },
  /** Начать новую династию: опыт → 0 (уровень 1), награды за уровни можно получить снова. Коты, монеты, предметы, мифические коты,
      знания, город и достижения остаются. Перед этим — резервная копия. Летопись получает запись о смене поколения. */
  start(){ if (!this.can()) return { error:Tr('Новая династия открывается на 50-м уровне.') };
    try { Save.pushBackup(JSON.stringify(S), Tr('перед «Новой династией»')); } catch (e) {}
    S.dyn.pr = this.count() + 1; S.dyn.xp = 0; S.dyn.rw = 0; S.dyn.prAt = Date.now();
    const head = Cats.list().filter(c => c.home !== 'guest' && !c.myth).sort((a, b) => (b.gen || 0) - (a.gen || 0))[0] || Cats.list()[0];
    if (head && typeof Album !== 'undefined') Album.add('level', head, Tr(`Началась новая династия №{a}. Старшее поколение передаёт кошатник младшим — все коты остаются дома.`, { a: S.dyn.pr + 1 }));
    Save.schedule(); return { ok: true, n: S.dyn.pr }; },
  /** Герб династии: SVG, растёт с каждой новой династией (лучи, звёзды, корона). */
  crest(n = this.count(), size = 64){ const O = THEME.outline, cols = ['#8FC9E8', '#C9B8F0', '#F5C04A', '#E86A86'], c = cols[Math.min(n, 3)];
    return `<svg viewBox="0 0 64 72" width="${size}" height="${size * 72 / 64}" xmlns="http://www.w3.org/2000/svg">` +
      (n >= 2 ? Array.from({ length: 10 }, (_, k) => `<path d="M32 34 L${(32 + Math.cos(k * .628) * 31).toFixed(1)} ${(34 + Math.sin(k * .628) * 31).toFixed(1)}" stroke="#F5C04A" stroke-width="3" opacity=".5"/>`).join('') : '') +
      `<path d="M10 10 H54 V36 Q54 58 32 68 Q10 58 10 36 Z" fill="${c}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M14 14 H50 V36 Q50 54 32 63" fill="none" stroke="#fff" stroke-width="2" opacity=".4"/>` +
      `<path d="M22 46 q-2 -10 4 -16 l-2 -8 6 5 h4 l6 -5 -2 8 q6 6 4 16 q-10 6 -20 0z" fill="#FFF6E0" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="28" cy="36" r="1.8" fill="${O}"/><circle cx="36" cy="36" r="1.8" fill="${O}"/><path d="M30 41 h4 l-2 2z" fill="#E86A86"/>` +
      (n >= 1 ? `<path d="M20 10 L22 2 L28 7 L32 0 L36 7 L42 2 L44 10 Z" fill="#F5C04A" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` : '') +
      (n >= 3 ? `<path d="M8 22 l2 -4 2 4 -2 4z M52 22 l2 -4 2 4 -2 4z" fill="#FFF3B0" stroke="${O}" stroke-width="1.2"/>` : '') + '</svg>'; },
};
