/* Украшения города. Пункт 19: вынесено из systems/wave5.js без изменений поведения. */
/* Украшения города: ставятся на свободные места карты. Чисто для красоты (без бонусов) — приятная трата монет. */
const TDECOR = {
  flowerbed:{ name:Tr('Клумба'), price:40, desc:Tr('Яркие цветы у дорожки.') },
  bench:{ name:Tr('Скамейка'), price:50, desc:Tr('Чтобы коты отдыхали после прогулки.') },
  lantern:{ name:Tr('Фонарь'), price:60, desc:Tr('Тёплый свет вечером.') },
  garland:{ name:Tr('Гирлянда с флажками'), price:45, desc:Tr('Праздник каждый день.') },
  birdhouse:{ name:Tr('Скворечник'), price:35, desc:Tr('Птички довольны, коты заинтересованы.') },
  fountain2:{ name:Tr('Поилка-фонтанчик'), price:80, desc:Tr('Для котов и птиц.') },
};
// места на западной половине карты (точка опоры на земле), свободные от зданий и дорог — проверены на снимках
const TDECOR_SPOTS = [[272, 300], [418, 300], [272, 362], [418, 362], [495, 405], [60, 655], [180, 654], [300, 655], [420, 655], [540, 655]]; // парк у фонтана, рынок, набережная
const TownDecor = {
  st(){ if (!S) return null; if (!isObj(S.tdeco)) S.tdeco = { at: {} }; return S.tdeco; },
  /** Поставить украшение на свободное место (за монеты). Можно убрать — монеты не возвращаются, но и ничего не теряется сверх этого. */
  buy(id, spot){ const T = TDECOR[id], st = this.st(); if (!T || !Object.prototype.hasOwnProperty.call(TDECOR, id)) return { error:Tr('Нет такого украшения.') };
    if (!isInt(spot, 0, TDECOR_SPOTS.length - 1)) return { error:Tr('Нет такого места.') }; if (st.at[spot]) return { error:Tr('Место занято.') };
    if (S.coins < T.price) return { error:Tr(`Нужно {a}.`, { a: nw(T.price, 'монета', 'монеты', 'монет') }) }; Economy.addCoins(-T.price); st.at[spot] = id; Save.schedule(); return { ok: true }; },
  remove(spot){ const st = this.st(); if (!st.at[spot]) return { error:Tr('Здесь пусто.') }; delete st.at[spot]; Save.schedule(); return { ok: true }; },
  valid(t){ if (t == null) return true; return isObj(t) && Object.keys(t).every(k => k === 'at') && isObj(t.at) && Object.entries(t.at).every(([k, v]) => /^\d{1,2}$/.test(k) && +k < TDECOR_SPOTS.length && typeof v === 'string' && Object.prototype.hasOwnProperty.call(TDECOR, v)); },
};
