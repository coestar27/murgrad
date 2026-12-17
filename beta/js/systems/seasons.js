/* Сезоны по календарю. Пункт 19: вынесено из systems/wave5.js без изменений поведения. */
/* Этап 5 (ночь 16.12): волна 5 «Жизнь мира» — сезоны по настоящему календарю, простой сад, кухня, украшения города, фото-режим.
   Необязательные поля сохранения: S.garden, S.tdeco (создаются сами, строго проверяются). Таймеры сада — реальное время, без увядания и штрафов. */
const Season = {
  force: null,
  /** Сезон по настоящему календарю: winter (дек–фев), spring, summer, autumn. */
  id(d = new Date()){ if (this.force) return this.force; const m = d.getMonth(); return m === 11 || m < 2 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn'; },
  name(id = this.id()){ return { winter:Tr('Зима'), spring:Tr('Весна'), summer:Tr('Лето'), autumn:Tr('Осень') }[id]; },
  text(id = this.id()){ return { winter:Tr('Снег на крышах, огоньки в окнах. Новогоднее убранство — часть всей зимы.'), spring:Tr('Цветёт сирень и вишня, в саду всё растёт быстрее.'),
    summer:Tr('Яркое солнце и Летний фестиваль: на ярмарке всё дешевле.'), autumn:Tr('Листопад и урожай: в саду собирают больше.') }[id]; },
  /** Летний фестиваль — скидка на ярмарке. */
  festival(){ return this.id() === 'summer'; },
};
/** Зимний вид города и сада (снег, огоньки) — вся зима, а не только праздничные дни. Подарки и праздничные заказы — по-прежнему 20.12–14.01. */
Holiday.look = function(){ if (typeof S === 'undefined' || !S) return false; if (S.settings && S.settings.holiday === false) return false; return this.force != null ? !!this.force : Season.id() === 'winter' || this.inSeason(); };
