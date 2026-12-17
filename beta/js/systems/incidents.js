/* Пункт 23: «Происшествия» — маленькие истории на карте города. Значок «!» появляется не чаще, чем раз в BALANCE.missions.incident.everyMin минут
   (реальное время), и ждёт, сколько нужно: ничего не сгорает и не ломается. Решает кот с подходящим ВИДИМЫМ признаком (фенотип) — или любой кот.
   Одновременно — одно происшествие. Необязательное поле S.incident = { cur, at, last, n, prev }. */
const INCIDENTS = [
  { id:'kitten', at:[150, 205], from:Tr('Белка Юла'), name:Tr('Котёнок на дереве'), need:{ agile:'agile' }, text:Tr('Соседский котёнок залез на клён и боится слезть. Нужен ловкий кот.'), done:Tr('забрался на клён и спустился вместе с котёнком.') },
  { id:'keys', at:[380, 432], from:Tr('Хомяк Пончик'), name:Tr('Ключи в пруду'), need:{ swim:'swim' }, text:Tr('Хомяк Пончик уронил ключи от лавки в воду. Водоплавающий кот достанет.'), done:Tr('нырнул и вынырнул с ключами в зубах.') },
  { id:'hedgehog', at:[600, 205], from:Tr('Ёжиха Иголочка'), name:Tr('Где внучок?'), need:{ curious:'curious' }, text:Tr('Внук Ёжихи Иголочки спрятался и не отзывается. Любопытный кот заглянет в каждый куст.'), done:Tr('нашёл ёжика под лопухом — тот просто уснул.') },
  { id:'cart', at:[240, 330], from:Tr('Кролик Кабачок'), name:Tr('Тележка застряла'), need:{ strong:'strong' }, text:Tr('Колесо тележки с кабачками застряло в ямке. Сильный кот подтолкнёт.'), done:Tr('упёрся лапами — и тележка покатилась дальше.') },
  { id:'pigeons', at:[480, 330], from:Tr('Мышка Безе'), name:Tr('Голуби и булки'), need:{ loud:'loud' }, text:Tr('Голуби растаскивают булочки с прилавка. Громкий кот вежливо попросит их улететь.'), done:Tr('мяукнул — голуби вспорхнули на крышу и ждут крошек.') },
  { id:'goslings', at:[130, 432], from:Tr('Гусыня Гагуша'), name:Tr('Тише, малыши спят'), need:{ quiet:'quiet' }, text:Tr('Надо пронести посылку мимо спящих гусят. Справится только тихий кот.'), done:Tr('прокрался на цыпочках. Гусята даже не пошевелились.') },
  { id:'puppy', at:[600, 432], from:Tr('Зайчиха Пилюлька'), name:Tr('Замёрз щенок'), need:{ fluffy:'fluffy' }, text:Tr('Щенок промок и дрожит. Пушистый кот согреет его, пока сохнет шерсть.'), done:Tr('обнял щенка пушистым боком. Тот уже виляет хвостом.') },
  { id:'ring', at:[360, 640], from:Tr('Утка Кряк-Кряк'), name:Tr('Кольцо в водостоке'), need:{ size:'small' }, text:Tr('Утка Кряк-Кряк уронила кольцо в узкую трубу. Маленький кот туда пролезет.'), done:Tr('пролез в трубу и вернулся с кольцом. Немного чумазый.') },
  { id:'canvas', at:[700, 330], from:Tr('Енот Шнырь'), name:Tr('Ветер уносит холст'), need:{ size:'big' }, text:Tr('Ветер треплет холст художника. Большой кот прижмёт его к мольберту.'), done:Tr('улёгся на край холста. Картина спасена — и на ней теперь кот.') },
  { id:'dust', at:[240, 560], from:Tr('Болонка Чёлка'), name:Tr('Пыль на витрине'), need:{ fur:'long' }, text:Tr('Перед открытием салона пыльно. Длинношёрстный кот пройдётся пушистым хвостом.'), done:Tr('прошёлся хвостом по витрине. Блестит!') },
  { id:'letter', at:[480, 560], from:Tr('Голубь Штемпель'), name:Tr('Письмо в клумбе'), need:{}, text:Tr('Голубь Штемпель обронил письмо в клумбу. Подойдёт любой кот — нужно просто найти конверт.'), done:Tr('нашёл конверт среди тюльпанов.') },
  { id:'alley', at:[600, 640], from:Tr('Барсук Топотун'), name:Tr('Тёмный переулок'), need:{ color:'white' }, text:Tr('Барсук Топотун боится тёмного переулка. Белого кота видно издалека — он проводит.'), done:Tr('проводил барсука до дверей. Тот обещал испечь пирог.') },
];
const Incident = {
  B(){ return BALANCE.missions.incident; },
  get(id){ return INCIDENTS.find(x => x.id === id) || null; },
  st(){ if (!isObj(S.incident)) S.incident = { cur: null, at: 0, last: 0, n: 0, prev: null }; return S.incident; },
  cats(x){ return Cats.adults().filter(c => c.home !== 'guest' && !Cats.busy(c) && Orders.matches(c, x.need)); },
  /** Текущее происшествие. Если его нет и прошло достаточно времени — появляется новое (чаще такое, для которого у игрока есть кот). */
  current(now = Date.now(), R = Math.random){ if (!S || S.flags.tutorial < TUTORIAL.done) return null; const s = isObj(S.incident) ? S.incident : null;
    if (s && s.cur) return this.get(s.cur); if (s && now - (s.last || 0) < this.B().everyMin * 6e4) return null;
    const pool = INCIDENTS.filter(x => !s || x.id !== s.prev), mine = pool.filter(x => this.cats(x).length), from = mine.length && R() < .75 ? mine : pool;
    const x = from[(R() * from.length) | 0], st = this.st(); st.cur = x.id; st.at = now; Save.schedule(); return x; },
  /** Через сколько мс появится следующее (0 — уже есть или вот-вот). */
  wait(now = Date.now()){ const s = isObj(S.incident) ? S.incident : null; if (!s || s.cur) return 0; return Math.max(0, (s.last || 0) + this.B().everyMin * 6e4 - now); },
  reward(x){ return Object.keys(x.need).length ? this.B().coins : this.B().any; },
  solve(catId, now = Date.now()){ const s = isObj(S.incident) ? S.incident : null, x = s && s.cur && this.get(s.cur), cat = Cats.get(catId);
    if (!x) return { error: Tr('Сейчас в городе всё спокойно.') }; if (!cat || !this.cats(x).some(c => c.id === catId)) return { error: Tr('Этому коту такое не по лапам.') };
    const coins = this.reward(x); S.coins += coins; Object.assign(s, { cur: null, last: now, prev: x.id, n: Math.min(1e6, (s.n || 0) + 1) }); Cats.grow(cat, 'od'); Save.schedule();
    return { ok: true, coins, x, text: `${cat.name} ${x.done}` }; },
  valid(v){ if (v == null) return true; if (!isObj(v) || Object.keys(v).some(k => !['cur', 'at', 'last', 'n', 'prev'].includes(k))) return false;
    const idOk = k => k == null || INCIDENTS.some(x => x.id === k), t = k => v[k] == null || isInt(v[k], 0, Date.now() + 864e5);
    return idOk(v.cur) && idOk(v.prev) && t('at') && t('last') && (v.n == null || isInt(v.n, 0, 1e6)); },
};
Board.add('incident', { intro: Tr('Иногда в городе что-то случается — значок «!» на карте. Помоги котом с подходящим признаком. Ничего не сгорает: происшествие подождёт.'),
  empty: Tr('В городе всё спокойно. Новое происшествие появится через несколько минут.'),
  items(now){ const x = Incident.current(now); return x ? [{ key: 'inc:' + x.id + ':' + Math.floor((S.incident.at || 0) / 1000), x }] : []; },
  render(it, ctx){ return UI.incidentCard(it.x, ctx); } });
