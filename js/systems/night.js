/* Пункт 22: «Ночные дела» — поручения, которые бывают только в своё время суток (утро, день, закат, ночь) или в дождь.
   Нужен кот с ВИДИМЫМ признаком (фенотип, как в заказах разведения: Orders.matches / needText) — скрытые гены не участвуют.
   Время суток — игровое (Town.phase), и ручной переключатель ☀/🌙 тоже работает: можно не ждать ночи.
   Уютно: провалов нет, сроков нет; сделанное дело можно повторить через BALANCE.missions.night.cooldownH реальных часов.
   Необязательное поле сохранения S.night = { last: { id: время } }. */
const NIGHT_JOBS = [
  { id:'n_watch', when:'night', from:Tr('Морж Усатик'), name:Tr('Ночной дозор'), need:{ color:'black' }, text:Tr('Обойти площадь ночью. Чёрного кота в темноте не видно — идеальный дозорный.'), done:Tr('обошёл площадь. Всё спокойно, только ёжик топал.') },
  { id:'n_owl', when:'night', from:Tr('Сова Ухоух'), name:Tr('Тихая читальня'), need:{ quiet:'quiet' }, text:Tr('Ночью в библиотеке кто-то шуршит. Нужен тихий кот — посмотреть, не спугнув.'), done:Tr('прокрался в читальню. Шуршала мышка-книгочей — она просто дочитывала главу.') },
  { id:'n_lamp', when:'night', from:Tr('Тюлень Бульк'), name:Tr('Фонарь маяка'), need:{ agile:'agile' }, text:Tr('Лестница маяка крутая. Ловкий кот поднимется и проверит фонарь.'), done:Tr('взбежал по лестнице. Фонарь горит, корабли видят берег.') },
  { id:'n_stars', when:'night', from:Tr('Медведь Медок'), name:Tr('Считать звёзды'), need:{ curious:'curious' }, text:Tr('Медведь Медок сбился со счёта на третьей сотне. Любопытный кот посчитает звёзды за него.'), done:Tr('насчитал сто сорок звёзд и одну падающую.') },
  { id:'s_boats', when:'sunset', from:Tr('Пингвин Окунёк'), name:Tr('Встретить лодки'), need:{ loud:'loud' }, text:Tr('На закате рыбаки возвращаются. Громкий кот позовёт их к причалу.'), done:Tr('мяукнул так, что все лодки повернули к причалу.') },
  { id:'s_lanterns', when:'sunset', from:Tr('Ласточка Чирик'), name:Tr('Фонарики на ветках'), need:{ agile:'agile', size:'small' }, text:Tr('Развесить бумажные фонарики. Маленький ловкий кот пройдёт по тонким веткам.'), done:Tr('развесил фонарики. Улица светится, как праздник.') },
  { id:'s_bread', when:'sunset', from:Tr('Мишка Крендель'), name:Tr('Вечерний хлеб'), need:{ fluffy:'fluffy' }, text:Tr('Хлеб остывает слишком быстро. Пушистый кот укроет корзинку.'), done:Tr('улёгся на корзинку. Хлеб до утра тёплый.') },
  { id:'m_milk', when:'morning', from:Tr('Коровка Ряженка'), name:Tr('Утренний молочник'), need:{ strong:'strong' }, text:Tr('Бидоны с молоком тяжёлые. Сильный кот поможет докатить тележку.'), done:Tr('докатил тележку. В награду — блюдце сливок.') },
  { id:'m_post', when:'morning', from:Tr('Голубь Штемпель'), name:Tr('Разбудить почту'), need:{ loud:'loud' }, text:Tr('Почтальоны проспали! Нужен громкий кот вместо будильника.'), done:Tr('мяукнул под окном. Почта открылась вовремя.') },
  { id:'m_dew', when:'morning', from:Tr('Лягушонок Лопушок'), name:Tr('Роса на грядках'), need:{ fur:'short' }, text:Tr('Утром в саду мокро. Короткошёрстный кот пробежит по грядкам и не промокнет.'), done:Tr('пробежал по грядкам и спугнул улиток с капусты.') },
  { id:'d_bench', when:'day', from:Tr('Ёжиха Иголочка'), name:Tr('Погреть лавочку'), need:{ fur:'long' }, text:Tr('Лавочка в парке холодная. Длинношёрстный кот согреет её к прогулке.'), done:Tr('полежал на лавочке. Ёжиха Иголочка сидит в тепле.') },
  { id:'d_flag', when:'day', from:Tr('Белка Юла'), name:Tr('Флажок карусели'), need:{ pattern:'bicolor' }, text:Tr('Флажок карусели унесло ветром. Двухцветный кот постоит вместо флажка — его видно издалека.'), done:Tr('покатался на карусели. Дети в восторге.') },
  { id:'r_pond', when:'rain', from:Tr('Выдра Плюх'), name:Tr('Лужи у пруда'), need:{ swim:'swim' }, text:Tr('Дождь разлил пруд по тропинкам. Водоплавающий кот достанет упавшие лодочки.'), done:Tr('выловил все бумажные лодочки. Выдра Плюх хлопает лапами.') },
  { id:'r_porch', when:'rain', from:Tr('Гусыня Гагуша'), name:Tr('Крыльцо в дождь'), need:{ size:'big' }, text:Tr('Гусята боятся грома. Большой кот посидит с ними на крыльце.'), done:Tr('посидел с гусятами. Они уснули под его мурчание.') },
];
const Night = {
  B(){ return BALANCE.missions.night; },
  get(id){ return NIGHT_JOBS.find(j => j.id === id) || null; },
  st(){ if (!isObj(S.night)) S.night = { last: {} }; if (!isObj(S.night.last)) S.night.last = {}; return S.night; },
  /** Подходит ли сейчас время: фаза суток (с учётом ручного переключателя) или дождь. */
  timeOk(j, now = Date.now()){ return j.when === 'rain' ? Town.raining(now) : Town.phase(now) === j.when; },
  /** Через сколько мс дело можно повторить (0 — уже можно). */
  wait(j, now = Date.now()){ const t = (isObj(S.night) && isObj(S.night.last) && S.night.last[j.id]) || 0; return Math.max(0, t + this.B().cooldownH * 36e5 - now); },
  ready(j, now = Date.now()){ return this.timeOk(j, now) && !this.wait(j, now); },
  reward(j){ return Object.keys(j.need).length > 1 ? this.B().two : this.B().coins; },
  /** Кто может пойти: свои взрослые коты с нужным видимым признаком, не в экспедиции. */
  cats(j){ return Cats.adults().filter(c => c.home !== 'guest' && !Cats.busy(c) && Orders.matches(c, j.need)); },
  whenText(j){ return { morning:Tr('утром'), day:Tr('днём'), sunset:Tr('на закате'), night:Tr('ночью'), rain:Tr('в дождь') }[j.when]; },
  /** Выполнить: монеты, кот растёт (как после заказа), отметка времени. */
  do(id, catId, now = Date.now()){ const j = this.get(id), cat = Cats.get(catId);
    if (!j || !cat) return { error: Tr('Нет такого дела.') }; if (!this.timeOk(j, now)) return { error: Tr(`Это дело бывает {a}.`, { a: this.whenText(j) }) };
    if (this.wait(j, now)) return { error: Tr('Это дело уже сделано, загляни позже.') }; if (!this.cats(j).some(c => c.id === catId)) return { error: Tr('Этому коту такое дело не подходит.') };
    const coins = this.reward(j); S.coins += coins; this.st().last[id] = now; Cats.grow(cat, 'od'); Save.schedule();
    return { ok: true, coins, text: `${cat.name} ${j.done}` }; },
  valid(n){ if (n == null) return true; if (!isObj(n) || Object.keys(n).some(k => k !== 'last') || !isObj(n.last)) return false;
    return Object.entries(n.last).every(([k, v]) => NIGHT_JOBS.some(j => j.id === k) && isInt(v, 0, Date.now() + 864e5)); },
};
// раздел доски «Ночные дела»: сейчас доступные — сверху, остальные — серым, с подсказкой когда
Board.add('night', { intro: Tr('Дела, которые бывают только в своё время суток или в дождь. Нужен кот с подходящим видимым признаком. Время можно переключить кнопкой ☀/🌙 вверху экрана.'),
  empty: Tr('Пока все дела сделаны. Загляни позже.'),
  items(now){ return NIGHT_JOBS.filter(j => Night.ready(j, now)).map(j => ({ key: j.id + ':' + Math.floor(((isObj(S.night) && isObj(S.night.last) && S.night.last[j.id]) || 0) / 1000), j })); },
  render(it, ctx){ return UI.nightCard(it.j, ctx); },
  footer(ctx){ return UI.nightLater ? UI.nightLater() : null; } });
