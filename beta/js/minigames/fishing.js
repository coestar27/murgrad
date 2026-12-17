/* Дополнение 2 (Б1): рыбалка. 10 видов рыб; w — вес поклёвки (сумма 100 → это шанс в %), price — монеты при продаже,
   speed — скорость рыбы на шкале (доля шкалы в секунду), nerve — «нервность» (как часто рыба дёргается в новую точку).
   Цены низкие: рыбалка — приятный приработок (≈10–20 монет в минуту), а не лучший заработок (проверка — Debug.fishSim). */
const FISH = {
  // ночь 16.12 (этап 2): 30 рыб — 10 обычных, 9 необычных, 8 редких, 3 легендарные. at — где клюёт (park — пруд, cape — у маяка, port — порт; нет at — везде),
  // night — только игровой ночью, season — только в сезон (по настоящему календарю: winter, spring, summer, autumn). Веса по редкостям как раньше (78 / 15 / 4 / 3),
  // поэтому средний заработок в минуту почти не меняется (проверка — Debug.fishSim «до и после», записано в docs/progress.md).
  sprat:   { name:Tr('Килька-болтушка'), tier:'common', w:12, price:BALANCE.income.fish.sprat, speed:.22, nerve:.25, body:'#A9C3D6', fin:'#7E9DB8', len:.8, desc:Tr('Болтает без умолку. Кот слушает, кивает и облизывается.') },
  perch:   { name:Tr('Окунь в тельняшке'), tier:'common', w:11, price:BALANCE.income.fish.perch, speed:.26, nerve:.3, body:'#C4D184', fin:'#E8865A', stripes:true, desc:Tr('Служил на флоте. Тельняшку не снимает даже в пруду.') },
  carp:    { name:Tr('Карась-диванник'), tier:'common', w:9, price:BALANCE.income.fish.carp, speed:.2, nerve:.2, body:'#E2B65C', fin:'#C98F3A', round:true, desc:Tr('Плавает лёжа. Говорят, однажды плыл стоя — но это слухи.') },
  herring: { name:Tr('Селёдка-философ'), tier:'common', w:8, price:BALANCE.income.fish.herring, speed:.3, nerve:.35, body:'#9AA7C7', fin:'#6C7AA0', len:1.1, desc:Tr('Знает смысл жизни, но молчит. В шубе ей не холодно.') },
  roach:   { name:Tr('Плотва-сплетница'), tier:'common', w:8, price:BALANCE.income.fish.roach, speed:.24, nerve:.3, body:'#C9D3DD', fin:'#E2453C', at:['park'], desc:Tr('Знает все новости пруда. Половину придумала сама.') },
  goby:    { name:Tr('Бычок-упрямец'), tier:'common', w:7, price:BALANCE.income.fish.goby, speed:.22, nerve:.25, body:'#9C8A6E', fin:'#7A6A52', round:true, spots:'#6E5E46', at:['port', 'cape'], desc:Tr('Упирается лбом в камень и ждёт, пока камень сдастся.') },
  sardine: { name:Tr('Сардинка-тесняшка'), tier:'common', w:7, price:BALANCE.income.fish.sardine, speed:.28, nerve:.35, body:'#B8C9D9', fin:'#8FA3BC', len:.85, stripes2:true, at:['port'], desc:Tr('Привыкла к тесноте. В просторной воде ей неуютно.') },
  mackerel:{ name:Tr('Скумбрия-бегунья'), tier:'common', w:6, price:BALANCE.income.fish.mackerel, speed:.32, nerve:.35, body:'#7FB6B0', fin:'#4F8A86', waves:true, len:1.05, at:['cape'], desc:Tr('Каждое утро пробегает вокруг маяка. Говорит, для формы.') },
  ruff:    { name:Tr('Ёрш-колючка'), tier:'common', w:5, price:BALANCE.income.fish.ruff, speed:.25, nerve:.4, body:'#B7A77A', fin:'#8A7A4E', spikes2:true, spots:'#7A6A42', at:['park'], desc:Tr('Колючий снаружи, мягкий внутри. Как некоторые коты.') },
  smelt:   { name:Tr('Корюшка-огуречница'), tier:'common', w:5, price:BALANCE.income.fish.smelt, speed:.3, nerve:.35, body:'#CFE3DA', fin:'#9CC7B4', len:.9, season:'winter', desc:Tr('Пахнет свежим огурцом. Приходит только зимой, когда огурцов нет.') },
  catfish: { name:Tr('Сомик-усач'), tier:'uncommon', w:2.6, price:BALANCE.income.fish.catfish, speed:.34, nerve:.4, body:'#8C7B6B', fin:'#6B5B4D', whiskers:true, desc:Tr('Усы как у кота, характер как у кота. Подозревает, что он кот.') },
  trout:   { name:Tr('Радужная форель'), tier:'uncommon', w:2.2, price:BALANCE.income.fish.trout, speed:.4, nerve:.45, body:'#B9D9C2', fin:'#E88CA6', rainbow:true, desc:Tr('Переливается так, что коты забывают, зачем пришли.') },
  puffer:  { name:Tr('Рыба-ёж «Пых»'), tier:'uncommon', w:1.8, price:BALANCE.income.fish.puffer, speed:.36, nerve:.55, body:'#F2D27A', fin:'#D9A84A', spikes:true, round:true, desc:Tr('Когда сердится — надувается. Сердится всегда.') },
  pike:    { name:Tr('Щука-командирша'), tier:'uncommon', w:1.8, price:BALANCE.income.fish.pike, speed:.42, nerve:.45, body:'#8FB07A', fin:'#5E7E4A', len:1.3, snout:true, spots:'#C9DDB0', at:['park'], desc:Tr('Строит карасей по росту. Караси не против: им всё равно лежать.') },
  eel:     { name:Tr('Угорь-шнурок'), tier:'uncommon', w:1.6, price:BALANCE.income.fish.eel, speed:.4, nerve:.5, body:'#6E6A8A', fin:'#4E4A6A', eel:true, at:['port'], night:true, desc:Tr('Выходит ночью. Однажды его по ошибке вдели в ботинок.') },
  flounder:{ name:Tr('Камбала-блинчик'), tier:'uncommon', w:1.6, price:BALANCE.income.fish.flounder, speed:.3, nerve:.4, body:'#C9A982', fin:'#A88A62', flat:true, spots:'#9A7A52', at:['cape'], desc:Tr('Оба глаза на одной стороне — чтобы ничего не пропустить.') },
  bream:   { name:Tr('Лещ-тарелка'), tier:'uncommon', w:1.4, price:BALANCE.income.fish.bream, speed:.3, nerve:.35, body:'#D9C28A', fin:'#A88E52', round:true, tall:true, at:['park'], season:'summer', desc:Tr('Летом выплывает погреться. Плоский, как тарелка для молока.') },
  butterfly:{ name:Tr('Рыба-бабочка'), tier:'uncommon', w:1, price:BALANCE.income.fish.butterfly, speed:.38, nerve:.5, body:'#F5D76E', fin:'#2B1F35', tall:true, bands:'#FFFFFF', at:['port'], desc:Tr('Порхает у свай. Коты пытаются ловить её лапой, как настоящую бабочку.') },
  lantern: { name:Tr('Окунь-фонарик'), tier:'uncommon', w:1, price:BALANCE.income.fish.lantern, speed:.38, nerve:.5, body:'#4A5A8A', fin:'#2E3A6A', glow:true, at:['cape'], night:true, desc:Tr('Светит себе фонариком. Маяк считает его младшим братом.') },
  gold:    { name:Tr('Золотая рыбка'), tier:'rare', w:.9, price:BALANCE.income.fish.gold, speed:.5, nerve:.6, body:'#F5B53C', fin:'#F08A4B', fancy:true, desc:Tr('Исполняет три желания. Все три — «отпусти». Кот обычно отказывается.') },
  moonfish:{ name:Tr('Луна-рыба'), tier:'rare', w:.6, price:BALANCE.income.fish.moonfish, speed:.55, nerve:.65, body:'#D7DDF2', fin:'#9FA9D6', round:true, moon:true, desc:Tr('Плавает только при луне. Днём притворяется тарелкой.') },
  icefish: { name:Tr('Ледяная рыбка'), tier:'rare', w:.5, price:BALANCE.income.fish.icefish, speed:.52, nerve:.6, body:'#DDF0FA', fin:'#A8D4EC', ice:true, at:['cape'], season:'winter', desc:Tr('Прозрачная, как сосулька. Зимой её видно только по улыбке.') },
  koi:     { name:Tr('Карп-сакура'), tier:'rare', w:.5, price:BALANCE.income.fish.koi, speed:.48, nerve:.55, body:'#FFFFFF', fin:'#F2A3B5', koi:true, at:['park'], season:'spring', desc:Tr('Весной расцветает вместе с вишней. Пятна у него — лепестки.') },
  clown:   { name:Tr('Рыба-клоун Мурчик'), tier:'rare', w:.4, price:BALANCE.income.fish.clown, speed:.5, nerve:.6, body:'#F08A4B', fin:'#2B1F35', bands:'#FFFFFF', at:['port'], season:'summer', desc:Tr('Летом приплывает показать фокусы. Главный фокус — исчезнуть из сачка.') },
  stargazer:{ name:Tr('Звездочёт'), tier:'rare', w:.4, price:BALANCE.income.fish.stargazer, speed:.52, nerve:.6, body:'#3E3A6E', fin:'#5B4BC4', stars:true, at:['park'], night:true, desc:Tr('Всю ночь смотрит на звёзды из пруда. Знает их по именам.') },
  leaffish:{ name:Tr('Листорыб'), tier:'rare', w:.35, price:BALANCE.income.fish.leaffish, speed:.5, nerve:.6, body:'#E8A04A', fin:'#C9693F', leaf:true, at:['park'], season:'autumn', desc:Tr('Осенью прячется среди опавших листьев. Шуршит, если пощекотать.') },
  swordfish:{ name:Tr('Рыба-меч Шпага'), tier:'rare', w:.35, price:BALANCE.income.fish.swordfish, speed:.58, nerve:.6, body:'#6E8EB0', fin:'#4E6E90', sword:true, len:1.15, at:['cape'], desc:Tr('Вызывает на дуэль чаек. Чайки вежливо отказываются.') },
  kingfish:{ name:Tr('Царь-рыба Мурлен'), tier:'legendary', w:1.8, price:BALANCE.income.fish.kingfish, speed:.74, nerve:.8, body:'#5BB8B0', fin:'#5B4BC4', crown:true, len:1.2, desc:Tr('Самая быстрая и хитрая рыба Мурграда. Говорят, её никто не ловил. Кроме тех, кто поймал.') },
  sturgeon:{ name:Tr('Белоус, ледяной осётр'), tier:'legendary', w:.6, price:BALANCE.income.fish.sturgeon, speed:.72, nerve:.8, body:'#B9C7D9', fin:'#7E8EA8', len:1.35, snout:true, whiskers:true, plates:true, at:['port'], season:'winter', desc:Tr('Приплывает в порт только зимой. Старше маяка и помнит, как строили первый причал.') },
  guardian:{ name:Tr('Лунный Сом-Хранитель'), tier:'legendary', w:.6, price:BALANCE.income.fish.guardian, speed:.72, nerve:.8, body:'#2E3A5E', fin:'#8FC9E8', whiskers:true, round:true, moon:true, glowRing:true, at:['park'], night:true, desc:Tr('Ночью охраняет пруд. Если поймаешь — поклонись и угости рыбкой.') },
};const FISH_IDS = Object.keys(FISH);
const FISHING = { biteMin:3.5, biteMax:7, zone:.24, start:.3, gain:.3, loss:.2, lift:2.8, fall:2.3, vmax:1.15,
  bonus:{ swim:{ zone:.08, name:Tr('Водоплавающий') }, sneak:{ bite:.6, name:Tr('Тихий') }, jump:{ slow:.8, name:Tr('Ловкий') } }, // «Водоплавающий» — зона шире, «Тихий» — поклёвка быстрее, «Ловкий» — рыба медленнее
  breeds:{ seal:{ zone:.05 }, boatswain:{ zone:.03, bite:.85 }, wanderer:{ zone:.05, slow:.9 } } };
/* Волна 2: места ловли. w — множители поклёвки по видам (на экране рыбалки честно написано, кто клюёт чаще).
   Разница небольшая: место меняет настроение рыбалки, а не доход. */
const FISH_SPOTS = {
  port:{ name:Tr('Причал в порту'), w:{}, hint:'' },
  park:{ name:Tr('Пруд в парке'), w:{ carp:1.35, gold:1.3, herring:.6 }, hint:Tr('Здесь чаще клюют караси и золотые рыбки, селёдка — реже.') },
  cape:{ name:Tr('Причал у маяка'), w:{ herring:1.35, moonfish:1.3, sprat:.8 }, hint:Tr('Здесь чаще клюют селёдка и луна-рыба, килька — реже.') },
};
const Fishing = {
  /** Бонусы кота — только по видимым чертам, породе и мифическому облику. */
  bonus(cat){ const b = { zone: FISHING.zone, bite: 1, slow: 1, leg: 1, why: [] }; if (!cat) return b;
    const v = playerView(cat), acts = v.actions, br = Genetics.breedOf(v.pheno);
    for (const [a, x] of Object.entries(FISHING.bonus)) if (acts.includes(a)){ b.zone += x.zone || 0; b.bite *= x.bite || 1; b.slow *= x.slow || 1; b.why.push(x.name); }
    if (br && FISHING.breeds[br.id]){ const x = FISHING.breeds[br.id]; b.zone += x.zone || 0; b.bite *= x.bite || 1; b.slow *= x.slow || 1; b.why.push(br.name); }
    if (cat.myth && MYTHS[cat.myth] && MYTHS[cat.myth].fish){ const x = MYTHS[cat.myth].fish; b.zone += x.zone || 0; b.leg *= x.leg || 1; b.why.push(MYTHS[cat.myth].name); }
    b.zone = Math.min(.5, b.zone); return b; },
  /** Этап 2: сезон по настоящему календарю и игровая ночь. */
  season(d = new Date()){ const m = d.getMonth(); return m === 11 || m < 2 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn'; },
  ctx(d = new Date()){ return { night: typeof Town !== 'undefined' && Town.phase && Town.phase() === 'night', season: this.season(d) }; },
  /** Клюёт ли вид здесь и сейчас (место, ночь, сезон). ctx = 'all' — без ограничений (для подсчёта коллекции и старых проверок). */
  can(id, spot = 'port', ctx = this.ctx()){ const F = FISH[id]; if (!F) return false; if (ctx === 'all') return true;
    return (!F.at || F.at.includes(spot)) && (!F.night || ctx.night) && (!F.season || F.season === ctx.season); },
  /** Где и когда клюёт — понятная подпись для Котопедии и экрана рыбалки. */
  where(id){ const F = FISH[id], N = { park:Tr('пруд'), cape:Tr('маяк'), port:Tr('порт') }, S2 = { winter:Tr('зимой'), spring:Tr('весной'), summer:Tr('летом'), autumn:Tr('осенью') };
    return [(F.at || ['port', 'park', 'cape']).map(k => N[k]).join(', '), F.night ? Tr('ночью') : '', F.season ? S2[F.season] : ''].filter(Boolean).join(' · '); },
  weight(id, spot, legMul, ctx){ const P = (FISH_SPOTS[spot] || FISH_SPOTS.port).w; return this.can(id, spot, ctx) ? FISH[id].w * (FISH[id].tier === 'legendary' ? legMul : 1) * (P[id] || 1) : 0; },
  pick(rng = Math.random, legMul = 1, spot = 'port', ctx = this.ctx()){ const w = {};
    for (const id of FISH_IDS){ const x = this.weight(id, spot, legMul, ctx); if (x > 0) w[id] = x; } return pickWeighted(w, rng); },
  /** Шанс поклёвки вида на месте (для честной подписи) — с учётом того, кто клюёт здесь и сейчас. */
  chance(id, spot = 'port', legMul = 1, ctx = this.ctx()){ const tot = FISH_IDS.reduce((n, i) => n + this.weight(i, spot, legMul, ctx), 0);
    return tot ? this.weight(id, spot, legMul, ctx) / tot : 0; },
  biteDelay(rng = Math.random, cat){ if (this.fast) return .3; return (FISHING.biteMin + rng() * (FISHING.biteMax - FISHING.biteMin)) * this.bonus(cat).bite; },
  /** Новый поединок с рыбой. y — снизу вверх, доли шкалы. */
  start(fishId, cat, rng = Math.random){ const B = this.bonus(cat), F = FISH[fishId];
    return { id: fishId, zh: B.zone, z: 0, v: 0, f: .3 + rng() * .4, ft: .5, speed: F.speed * B.slow, nerve: F.nerve, p: FISHING.start, t: 0, nextT: 0, rng, done: null }; },
  /** Шаг физики (dt в секундах): игрок держит — зона поднимается, отпускает — опускается. */
  step(s, dt, hold){ if (s.done) return s.done; dt = Math.min(.05, Math.max(0, dt)); s.t += dt;
    s.v = Math.max(-FISHING.vmax, Math.min(FISHING.vmax, s.v + (hold ? FISHING.lift : -FISHING.fall) * dt)); s.z += s.v * dt;
    if (s.z < 0){ s.z = 0; s.v = Math.max(0, s.v) * .2; } if (s.z > 1 - s.zh){ s.z = 1 - s.zh; s.v = Math.min(0, s.v) * .2; }
    if (s.t >= s.nextT){ s.ft = .05 + s.rng() * .9; s.nextT = s.t + (1.6 - s.nerve * 1.2) * (.5 + s.rng()); }
    const d = s.ft - s.f, mv = s.speed * dt * (1 + s.nerve * .6 * Math.sin(s.t * 9)); s.f += Math.abs(d) < mv ? d : Math.sign(d) * mv; s.f = Math.max(.02, Math.min(.98, s.f));
    const inZ = s.f >= s.z && s.f <= s.z + s.zh; s.in = inZ; s.p += (inZ ? FISHING.gain : -FISHING.loss) * dt;
    if (s.p >= 1){ s.p = 1; s.done = 'caught'; } else if (s.p <= 0){ s.p = 0; s.done = 'lost'; }
    return s.done; },
  /** Улов: рыба в ведёрко, первая поимка вида — запись в альбоме. */
  catch(id, cat){ const F = S.fish; F.bag[id] = Math.min(9999, (F.bag[id] || 0) + 1); F.n = Math.min(1e7, (F.n || 0) + 1); const first = !F.seen[id];
    if (first){ F.seen[id] = Date.now(); if (cat) Album.add('fish', cat, Tr(`{name} впервые {a}: «{b}»!`, { name: cat.name, a: catG(cat, 'поймал', 'поймала'), b: FISH[id].name })); if (typeof Dynasty !== 'undefined') Dynasty.add('fish', id); }
    Save.schedule(); return { first }; },
  count(){ return Object.values(S.fish.bag).reduce((n, x) => n + x, 0); },
  sell(id, n = 1){ const have = S.fish.bag[id] || 0; n = Math.min(n, have); if (!FISH[id] || n < 1) return { error:Tr('Такой рыбы нет в ведёрке.') };
    S.fish.bag[id] = have - n; if (!S.fish.bag[id]) delete S.fish.bag[id]; const c = n * FISH[id].price, pay = typeof DayCap !== 'undefined' ? DayCap.take('fish', c) : c; Economy.addCoins(pay); Save.schedule(); return { coins: pay, full: c }; }, // правки 2.2: лавка за день платит полную цену за первые 150 монет
  /** Сколько лавка заплатит за всё ведёрко сейчас (правки 2.2). */
  quoteAll(){ const raw = Object.entries(S.fish.bag).reduce((n, [id, k]) => n + (FISH[id] ? k * FISH[id].price : 0), 0); return { raw, pay: typeof DayCap !== 'undefined' ? DayCap.quote('fish', raw) : raw }; },
  sellAll(){ let c = 0; for (const id of Object.keys(S.fish.bag)) c += this.sell(id, S.fish.bag[id]).coins || 0; return { coins: c }; },
  /** Угостить кота рыбкой: блеск «Ухоженный», как от угощения. Без наказаний. */
  feed(cat, id){ if (!cat || !(S.fish.bag[id] > 0)) return { error:Tr('Такой рыбы нет в ведёрке.') };
    S.fish.bag[id]--; if (!S.fish.bag[id]) delete S.fish.bag[id]; const now = Date.now();
    cat.groomed = Math.min(now + 24 * 3600e3, Math.max(cat.groomed || 0, now) + CONFIG.treat.hours * 3600e3); Save.schedule(); return { ok:true }; },
  collected(){ return FISH_IDS.filter(id => S.fish.seen[id]).length; },
};
/** Рыба в SVG (стиль игры: толстый контур, плоские цвета). */
function drawFish(id, opts = {}){ const F = FISH[id], O = THEME.outline, st = (f, w = 3.5) => `fill="${f}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const L = 46 * (F.len || 1) * (F.eel ? 1.45 : 1), H = F.eel ? 9 : F.flat ? 24 : F.tall ? 32 : F.round ? 30 : 20, cx = F.eel ? 58 : 60, cy = 40, o = [], sil = opts.sil;
  const body = sil ? '#CFC8DD' : F.body, fin = sil ? '#BDB5CF' : F.fin;
  if ((F.crown || F.glowRing) && !sil) o.push(`<circle cx="${cx}" cy="${cy}" r="40" fill="${F.glowRing ? '#8FC9E8' : '#5BB8B0'}" opacity=".18"/>`);
  if (F.sword && !sil) o.push(`<path d="M${cx - L * .55} ${cy - 2} L${cx - L * .55 - 26} ${cy - 1} L${cx - L * .55} ${cy + 3} Z" ${st(F.fin, 2.6)}/>`); // нос-шпага
  if (F.glow && !sil) o.push(`<path d="M${cx - L * .3} ${cy - H} Q${cx - L * .5} ${cy - H - 16} ${cx - L * .75} ${cy - H - 10}" fill="none" stroke="${O}" stroke-width="2.4"/><circle cx="${cx - L * .75}" cy="${cy - H - 9}" r="9" fill="#FFF3B0" opacity=".45"/><circle cx="${cx - L * .75}" cy="${cy - H - 9}" r="4.5" ${st('#FFE27A', 2)}/>`);
  o.push(`<path d="M${cx + L * .55} ${cy} L${cx + L * .55 + 20} ${cy - 15} Q${cx + L * .55 + 14} ${cy} ${cx + L * .55 + 20} ${cy + 15} Z" ${st(fin)}/>`); // хвост
  o.push(`<path d="M${cx - 8} ${cy - H * .8} Q${cx + 4} ${cy - H - 10} ${cx + 18} ${cy - H * .7} Z" ${st(fin, 3)}/>`); // спинной плавник
  if (F.spikes && !sil) for (let i = 0; i < 9; i++){ const a = -2.6 + i * .65, x = cx + Math.cos(a) * (L * .55 + 4), y = cy + Math.sin(a) * (H + 4); o.push(`<path d="M${(cx + Math.cos(a) * L * .5).toFixed(1)} ${(cy + Math.sin(a) * H * .9).toFixed(1)} L${x.toFixed(1)} ${y.toFixed(1)}" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>`); }
  o.push(F.snout ? `<path d="M${cx + L * .6} ${cy} Q${cx + L * .3} ${cy - H} ${cx - L * .2} ${cy - H * .85} Q${cx - L * .6} ${cy - H * .5} ${cx - L * .78} ${cy + 1} Q${cx - L * .6} ${cy + H * .6} ${cx - L * .2} ${cy + H * .9} Q${cx + L * .3} ${cy + H} ${cx + L * .6} ${cy} Z" ${st(body)}/>` : `<ellipse cx="${cx}" cy="${cy}" rx="${L * .6}" ry="${H}" ${st(body)}/>`);
  if (!sil) o.push(`<path d="M${cx - L * .45} ${cy - H * .45} Q${cx} ${cy - H * .95} ${cx + L * .35} ${cy - H * .5}" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".45"/><path d="M${cx - L * .4} ${cy + H * .55} Q${cx} ${cy + H * .95} ${cx + L * .4} ${cy + H * .5}" fill="none" stroke="#2B1F35" stroke-width="3" stroke-linecap="round" opacity=".12"/>`); // блик сверху, тень снизу
  if (!sil){
    if (F.stripes) for (const x of [-10, 2, 14]) o.push(`<path d="M${cx + x} ${cy - H + 3} Q${cx + x + 4} ${cy} ${cx + x} ${cy + H - 3}" fill="none" stroke="#5E7A3A" stroke-width="4" stroke-linecap="round" opacity=".7"/>`);
    if (F.rainbow) o.push(`<path d="M${cx - L * .5} ${cy + 2} Q${cx} ${cy - 6} ${cx + L * .5} ${cy + 2}" fill="none" stroke="#E88CA6" stroke-width="5" stroke-linecap="round" opacity=".8"/><path d="M${cx - L * .45} ${cy + 7} Q${cx} ${cy} ${cx + L * .45} ${cy + 7}" fill="none" stroke="#8FC9E8" stroke-width="3" stroke-linecap="round" opacity=".8"/>`);
    if (F.spots) o.push(`<path d="M${cx - 6} ${cy - H * .3} h.01 M${cx + 8} ${cy - H * .45} h.01 M${cx + 2} ${cy + H * .25} h.01 M${cx + 16} ${cy + H * .1} h.01 M${cx - 14} ${cy + H * .35} h.01" stroke="${F.spots}" stroke-width="5" stroke-linecap="round"/>`);
    if (F.stripes2) o.push(`<path d="M${cx - L * .45} ${cy - 2} H${cx + L * .5}" stroke="#5B6E8E" stroke-width="3" stroke-linecap="round" opacity=".7"/>`);
    if (F.waves) o.push(`<path d="M${cx - L * .3} ${cy - H * .6} q5 6 10 0 t10 0 t10 0 t10 0" fill="none" stroke="#2E5A56" stroke-width="2.4" opacity=".7"/>`);
    if (F.spikes2) o.push(`<path d="M${cx - 10} ${cy - H} l3 -8 l3 8 l3 -9 l3 9 l3 -8 l3 8" fill="none" stroke="${O}" stroke-width="2"/>`);
    if (F.bands) for (const x of [-L * .3, 2, L * .32]) o.push(`<path d="M${cx + x} ${cy - H + 2} Q${cx + x + 5} ${cy} ${cx + x} ${cy + H - 2}" fill="none" stroke="${O}" stroke-width="7.5" stroke-linecap="round"/><path d="M${cx + x} ${cy - H + 2} Q${cx + x + 5} ${cy} ${cx + x} ${cy + H - 2}" fill="none" stroke="${F.bands}" stroke-width="5" stroke-linecap="round"/>`);
    if (F.ice) o.push(`<path d="M${cx - 4} ${cy - 8} v16 M${cx - 11} ${cy - 4} l14 8 M${cx - 11} ${cy + 4} l14 -8 M${cx + 16} ${cy - 5} v10 M${cx + 12} ${cy} h8" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>`);
    if (F.koi) o.push(`<path d="M${cx - 12} ${cy - 6} h.01 M${cx + 6} ${cy - 10} h.01 M${cx + 14} ${cy + 6} h.01" stroke="#F08A4B" stroke-width="11" stroke-linecap="round"/><path d="M${cx - 2} ${cy + 8} h.01" stroke="#E86A86" stroke-width="8" stroke-linecap="round"/>`);
    if (F.stars) o.push(`<path d="M${cx - 10} ${cy - 6} h.01 M${cx + 8} ${cy - 9} h.01 M${cx + 18} ${cy + 4} h.01 M${cx} ${cy + 8} h.01 M${cx - 16} ${cy + 6} h.01" stroke="#FFE27A" stroke-width="3.4" stroke-linecap="round"/>`);
    if (F.leaf) o.push(`<path d="M${cx - L * .5} ${cy} H${cx + L * .55} M${cx - 12} ${cy} l-6 -9 M${cx} ${cy} l-6 -11 M${cx + 12} ${cy} l-6 -10 M${cx - 12} ${cy} l-6 9 M${cx} ${cy} l-6 11 M${cx + 12} ${cy} l-6 10" stroke="#B9553A" stroke-width="2" stroke-linecap="round" opacity=".75"/>`);
    if (F.plates) o.push(`<path d="M${cx - L * .3} ${cy - H * .55} l5 -4 l5 4 l5 -4 l5 4 l5 -4 l5 4 l5 -4 l5 4" fill="none" stroke="#FFFFFF" stroke-width="2.4" opacity=".8"/>`);
    if (F.flat) o.push(`<circle cx="${cx - L * .25}" cy="${cy - H * .5}" r="4.5" fill="#fff" stroke="${O}" stroke-width="2.2"/><circle cx="${cx - L * .25}" cy="${cy - H * .5}" r="2" fill="${O}"/>`);
    if (F.moon) o.push(`<circle cx="${cx + 4}" cy="${cy}" r="11" fill="#FFF1B8"/><circle cx="${cx + 9}" cy="${cy - 3}" r="9.5" fill="${body}"/>`);
    if (F.fancy) o.push(`<path d="M${cx - 2} ${cy + H * .6} Q${cx + 8} ${cy + H + 10} ${cx + 16} ${cy + H * .5}" ${st(fin, 3)}/>`);
    o.push(`<path d="M${cx - L * .2} ${cy - H * .55} Q${cx - L * .32} ${cy} ${cx - L * .2} ${cy + H * .55}" fill="none" stroke="${O}" stroke-width="2.4" opacity=".5"/>`); // жабры
    o.push(`<circle cx="${cx - L * .38}" cy="${cy - H * .25}" r="5" fill="#fff" stroke="${O}" stroke-width="2.4"/><circle cx="${cx - L * .4}" cy="${cy - H * .25}" r="2.2" fill="${O}"/>`);
    o.push(`<path d="M${cx - L * .58} ${cy + 3} q4 3 8 0" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`);
    if (F.whiskers) o.push(`<path d="M${cx - L * .56} ${cy + 4} q-14 2 -18 10 M${cx - L * .56} ${cy + 2} q-16 -4 -20 2" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/>`);
    if (F.crown) o.push(`<path d="M${cx - 16} ${cy - H - 2} L${cx - 18} ${cy - H - 16} L${cx - 10} ${cy - H - 9} L${cx - 3} ${cy - H - 19} L${cx + 4} ${cy - H - 9} L${cx + 11} ${cy - H - 16} L${cx + 9} ${cy - H - 2} Z" ${st('#F5C04A', 2.6)}/>`);
  } else o.push(`<text x="${cx}" y="${cy + 7}" text-anchor="middle" font-size="20" font-weight="900" fill="#8C82A3">?</text>`);
  return `<svg viewBox="0 0 140 84" xmlns="http://www.w3.org/2000/svg" class="fish">${o.join('')}</svg>`; }
