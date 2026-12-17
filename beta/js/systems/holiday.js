/* ---------- Новогодний Мурград (дополнение 3) ----------
   С 20 декабря по 14 января, если в настройках не выключено «Праздничное оформление» (S.settings.holiday === false).
   Праздник только в мире: снег, гирлянды, ёлка, колпачки. Новогодний декор остаётся у игрока навсегда.
   Новые поля сохранения необязательны (S.hol, S.settings.holiday, кот.hol) — старые сохранения подходят без миграции. */
const Holiday = {
  force: null, // для проверки: true/false — праздник независимо от даты (не сохраняется)
  inSeason(d = new Date()){ const m = d.getMonth() + 1, day = d.getDate(); return (m === 12 && day >= 20) || (m === 1 && day <= 14); },
  on(){ if (typeof S === 'undefined' || !S) return false; if (S.settings && S.settings.holiday === false) return false; return this.force != null ? !!this.force : this.inSeason(); },
  /** Можно ли сейчас покупать новогодний декор (только в праздники; купленное остаётся навсегда). */
  shop(){ return this.force != null ? !!this.force : this.inSeason(); },
  key(d = new Date()){ return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; },
  giftReady(){ return this.on() && !(isObj(S.hol) && S.hol.gift === this.key()); },
  /** Подарок под ёлкой — раз в день: немного монет или угощение. */
  /** Сезон — по году его декабря: 20.12.2026–14.01.2027 → '2026'. Подарки считаются отдельно в каждом сезоне. */
  season(d = new Date()){ return String(d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear()); },
  /** Сколько подарков забрано в этом сезоне (для Снежного Вихря). */
  giftsThisSeason(){ const h = isObj(S && S.hol) ? S.hol : {}; return h.season === this.season() && isInt(h.n, 0, 99) ? h.n : 0; },
  claimGift(R = Math.random){ if (!this.giftReady()) return null;
    S.hol = { ...(isObj(S.hol) ? S.hol : {}), gift: this.key(), season: this.season(), n: Math.min(99, this.giftsThisSeason() + 1) }; let r;
    const HG = BALANCE.income.holidayGift; if (R() < HG.coinChance){ const c = HG.min + Math.floor(R() * (HG.max - HG.min + 1)); Economy.addCoins(c); r = { coins: c, text: Tr(`Под ёлкой мешочек с монетами: +{c}! С наступающим!`, { c }) }; }
    else { S.items.treat = (S.items.treat || 0) + 1; r = { treat: 1, text: Tr('Под ёлкой угощение «Мур-мур»! Оно уже в кладовке.') }; }
    const snow = Dynasty.winterCheck(); if (snow) r.snow = snow;
    else if (!S.dyn.got.snow){ const left = MYTHS.snow.gifts - this.giftsThisSeason(); if (left > 0 && left <= 2) r.text += Tr(' За окном кружит снежинка… кажется, кто-то присматривается к твоему дому.'); }
    Save.schedule(); return r; },
  HATS: { hat:Tr('Колпачок'), scarf:Tr('Шарфик') },
  /** Два новогодних заказа жителей: видны только в праздники (вместе с обычными), выполняются один раз. */
  ORDERS: [
    { id:'ny_mittens', type:'breed', need:{ paws:'mittens' }, reward:BALANCE.income.holidayOrder, from:Tr('Ёжиха Иголочка'), building:Tr('Библиотека'),
      text:Tr('Лепим снеговика у библиотеки! Нужен котик в «варежках», а то у остальных лапки мёрзнут.') },
    { id:'ny_gingerbread', type:'puzzle', level:'bakery1', from:Tr('Мишка Крендель'), building:Tr('Пекарня'),
      text:Tr('Пеку пряничный Мурград к Новому году, а тесто замёрзло! Нужен кто-то тёплый.') },
  ],
  orders(){ return this.on() ? this.ORDERS.filter(o => !Orders.done(o.id) && Orders.bOpen(o.building)) : []; },
};

