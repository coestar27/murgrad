/* Пункт 22: «Ночные дела» — поручения, которые бывают только в своё время суток (утро, день, закат, ночь) или в дождь.
   Нужен кот с ВИДИМЫМ признаком (фенотип, как в заказах разведения: Orders.matches / needText) — скрытые гены не участвуют.
   Время суток — игровое (Town.phase), и ручной переключатель ☀/🌙 тоже работает: можно не ждать ночи.
   Уютно: провалов нет, сроков нет; сделанное дело можно повторить через BALANCE.missions.night.cooldownH реальных часов.
   Необязательное поле сохранения S.night = { last: { id: время } }. */
const NIGHT_JOBS = [
  { id:'n_watch', when:'night', from:'Морж Усатик', name:'Ночной дозор', need:{ color:'black' }, text:'Обойти площадь ночью. Чёрного кота в темноте не видно — идеальный дозорный.', done:'обошёл площадь. Всё спокойно, только ёжик топал.' },
  { id:'n_owl', when:'night', from:'Сова Ухоух', name:'Тихая читальня', need:{ quiet:'quiet' }, text:'Ночью в библиотеке кто-то шуршит. Нужен тихий кот — посмотреть, не спугнув.', done:'прокрался в читальню. Шуршала мышка-книгочей — она просто дочитывала главу.' },
  { id:'n_lamp', when:'night', from:'Тюлень Бульк', name:'Фонарь маяка', need:{ agile:'agile' }, text:'Лестница маяка крутая. Ловкий кот поднимется и проверит фонарь.', done:'взбежал по лестнице. Фонарь горит, корабли видят берег.' },
  { id:'n_stars', when:'night', from:'Крот Копуша', name:'Считать звёзды', need:{ curious:'curious' }, text:'Крот Копуша плохо видит. Любопытный кот посчитает звёзды за него.', done:'насчитал сто сорок звёзд и одну падающую.' },
  { id:'s_boats', when:'sunset', from:'Пингвин Окунёк', name:'Встретить лодки', need:{ loud:'loud' }, text:'На закате рыбаки возвращаются. Громкий кот позовёт их к причалу.', done:'мяукнул так, что все лодки повернули к причалу.' },
  { id:'s_lanterns', when:'sunset', from:'Ласточка Чирик', name:'Фонарики на ветках', need:{ agile:'agile', size:'small' }, text:'Развесить бумажные фонарики. Маленький ловкий кот пройдёт по тонким веткам.', done:'развесил фонарики. Улица светится, как праздник.' },
  { id:'s_bread', when:'sunset', from:'Мишка Крендель', name:'Вечерний хлеб', need:{ fluffy:'fluffy' }, text:'Хлеб остывает слишком быстро. Пушистый кот укроет корзинку.', done:'улёгся на корзинку. Хлеб до утра тёплый.' },
  { id:'m_milk', when:'morning', from:'Коровка Ряженка', name:'Утренний молочник', need:{ strong:'strong' }, text:'Бидоны с молоком тяжёлые. Сильный кот поможет докатить тележку.', done:'докатил тележку. В награду — блюдце сливок.' },
  { id:'m_post', when:'morning', from:'Голубь Штемпель', name:'Разбудить почту', need:{ loud:'loud' }, text:'Почтальоны проспали! Нужен громкий кот вместо будильника.', done:'мяукнул под окном. Почта открылась вовремя.' },
  { id:'m_dew', when:'morning', from:'Лягушонок Лопушок', name:'Роса на грядках', need:{ fur:'short' }, text:'Утром в саду мокро. Короткошёрстный кот пробежит по грядкам и не промокнет.', done:'пробежал по грядкам и спугнул улиток с капусты.' },
  { id:'d_bench', when:'day', from:'Ёжиха Иголочка', name:'Погреть лавочку', need:{ fur:'long' }, text:'Лавочка в парке холодная. Длинношёрстный кот согреет её к прогулке.', done:'полежал на лавочке. Ёжиха Иголочка сидит в тепле.' },
  { id:'d_flag', when:'day', from:'Белка Юла', name:'Флажок карусели', need:{ pattern:'bicolor' }, text:'Флажок карусели унесло ветром. Двухцветный кот постоит вместо флажка — его видно издалека.', done:'покатался на карусели. Дети в восторге.' },
  { id:'r_pond', when:'rain', from:'Выдра Плюх', name:'Лужи у пруда', need:{ swim:'swim' }, text:'Дождь разлил пруд по тропинкам. Водоплавающий кот достанет упавшие лодочки.', done:'выловил все бумажные лодочки. Выдра Плюх хлопает лапами.' },
  { id:'r_porch', when:'rain', from:'Гусыня Гагуша', name:'Крыльцо в дождь', need:{ size:'big' }, text:'Гусята боятся грома. Большой кот посидит с ними на крыльце.', done:'посидел с гусятами. Они уснули под его мурчание.' },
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
  whenText(j){ return { morning:'утром', day:'днём', sunset:'на закате', night:'ночью', rain:'в дождь' }[j.when]; },
  /** Выполнить: монеты, кот растёт (как после заказа), отметка времени. */
  do(id, catId, now = Date.now()){ const j = this.get(id), cat = Cats.get(catId);
    if (!j || !cat) return { error: 'Нет такого дела.' }; if (!this.timeOk(j, now)) return { error: `Это дело бывает ${this.whenText(j)}.` };
    if (this.wait(j, now)) return { error: 'Это дело уже сделано, загляни позже.' }; if (!this.cats(j).some(c => c.id === catId)) return { error: 'Этому коту такое дело не подходит.' };
    const coins = this.reward(j); S.coins += coins; this.st().last[id] = now; Cats.grow(cat, 'od'); Save.schedule();
    return { ok: true, coins, text: `${cat.name} ${j.done}` }; },
  valid(n){ if (n == null) return true; if (!isObj(n) || Object.keys(n).some(k => k !== 'last') || !isObj(n.last)) return false;
    return Object.entries(n.last).every(([k, v]) => NIGHT_JOBS.some(j => j.id === k) && isInt(v, 0, Date.now() + 864e5)); },
};
// раздел доски «Ночные дела»: сейчас доступные — сверху, остальные — серым, с подсказкой когда
Board.add('night', { intro: 'Дела, которые бывают только в своё время суток или в дождь. Нужен кот с подходящим видимым признаком. Время можно переключить кнопкой ☀/🌙 вверху экрана.',
  empty: 'Пока все дела сделаны. Загляни позже.',
  items(now){ return NIGHT_JOBS.filter(j => Night.ready(j, now)).map(j => ({ key: j.id + ':' + Math.floor(((isObj(S.night) && isObj(S.night.last) && S.night.last[j.id]) || 0) / 1000), j })); },
  render(it, ctx){ return UI.nightCard(it.j, ctx); },
  footer(ctx){ return UI.nightLater ? UI.nightLater() : null; } });
