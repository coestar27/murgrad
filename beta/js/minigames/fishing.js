/* Дополнение 2 (Б1): рыбалка. 10 видов рыб; w — вес поклёвки (сумма 100 → это шанс в %), price — монеты при продаже,
   speed — скорость рыбы на шкале (доля шкалы в секунду), nerve — «нервность» (как часто рыба дёргается в новую точку).
   Цены низкие: рыбалка — приятный приработок (≈10–20 монет в минуту), а не лучший заработок (проверка — Debug.fishSim). */
const FISH = {
  sprat:   { name:'Килька-болтушка', tier:'common', w:25, price:BALANCE.income.fish.sprat, speed:.22, nerve:.25, body:'#A9C3D6', fin:'#7E9DB8', len:.8, desc:'Болтает без умолку. Кот слушает, кивает и облизывается.' },
  perch:   { name:'Окунь в тельняшке', tier:'common', w:22, price:BALANCE.income.fish.perch, speed:.26, nerve:.3, body:'#C4D184', fin:'#E8865A', stripes:true, desc:'Служил на флоте. Тельняшку не снимает даже в пруду.' },
  carp:    { name:'Карась-диванник', tier:'common', w:18, price:BALANCE.income.fish.carp, speed:.2, nerve:.2, body:'#E2B65C', fin:'#C98F3A', round:true, desc:'Плавает лёжа. Говорят, однажды плыл стоя — но это слухи.' },
  herring: { name:'Селёдка-философ', tier:'common', w:13, price:BALANCE.income.fish.herring, speed:.3, nerve:.35, body:'#9AA7C7', fin:'#6C7AA0', len:1.1, desc:'Знает смысл жизни, но молчит. В шубе ей не холодно.' },
  catfish: { name:'Сомик-усач', tier:'uncommon', w:6, price:BALANCE.income.fish.catfish, speed:.34, nerve:.4, body:'#8C7B6B', fin:'#6B5B4D', whiskers:true, desc:'Усы как у кота, характер как у кота. Подозревает, что он кот.' },
  trout:   { name:'Радужная форель', tier:'uncommon', w:5, price:BALANCE.income.fish.trout, speed:.4, nerve:.45, body:'#B9D9C2', fin:'#E88CA6', rainbow:true, desc:'Переливается так, что коты забывают, зачем пришли.' },
  puffer:  { name:'Рыба-ёж «Пых»', tier:'uncommon', w:4, price:BALANCE.income.fish.puffer, speed:.36, nerve:.55, body:'#F2D27A', fin:'#D9A84A', spikes:true, round:true, desc:'Когда сердится — надувается. Сердится всегда.' },
  gold:    { name:'Золотая рыбка', tier:'rare', w:2.4, price:BALANCE.income.fish.gold, speed:.5, nerve:.6, body:'#F5B53C', fin:'#F08A4B', fancy:true, desc:'Исполняет три желания. Все три — «отпусти». Кот обычно отказывается.' },
  moonfish:{ name:'Луна-рыба', tier:'rare', w:1.6, price:BALANCE.income.fish.moonfish, speed:.55, nerve:.65, body:'#D7DDF2', fin:'#9FA9D6', round:true, moon:true, desc:'Плавает только при луне. Днём притворяется тарелкой.' },
  kingfish:{ name:'Царь-рыба Мурлен', tier:'legendary', w:3, price:BALANCE.income.fish.kingfish, speed:.74, nerve:.8, body:'#5BB8B0', fin:'#5B4BC4', crown:true, len:1.2, desc:'Самая быстрая и хитрая рыба Мурграда. Говорят, её никто не ловил. Кроме тех, кто поймал.' },
};
const FISH_IDS = Object.keys(FISH);
const FISHING = { biteMin:3.5, biteMax:7, zone:.24, start:.3, gain:.3, loss:.2, lift:2.8, fall:2.3, vmax:1.15,
  bonus:{ swim:{ zone:.08, name:'Водоплавающий' }, sneak:{ bite:.6, name:'Тихий' }, jump:{ slow:.8, name:'Ловкий' } }, // «Водоплавающий» — зона шире, «Тихий» — поклёвка быстрее, «Ловкий» — рыба медленнее
  breeds:{ seal:{ zone:.05 }, boatswain:{ zone:.03, bite:.85 }, wanderer:{ zone:.05, slow:.9 } } };
/* Волна 2: места ловли. w — множители поклёвки по видам (на экране рыбалки честно написано, кто клюёт чаще).
   Разница небольшая: место меняет настроение рыбалки, а не доход. */
const FISH_SPOTS = {
  port:{ name:'Причал в порту', w:{}, hint:'' },
  park:{ name:'Пруд в парке', w:{ carp:1.35, gold:1.3, herring:.6 }, hint:'Здесь чаще клюют караси и золотые рыбки, селёдка — реже.' },
  cape:{ name:'Причал у маяка', w:{ herring:1.35, moonfish:1.3, sprat:.8 }, hint:'Здесь чаще клюют селёдка и луна-рыба, килька — реже.' },
};
const Fishing = {
  /** Бонусы кота — только по видимым чертам, породе и мифическому облику. */
  bonus(cat){ const b = { zone: FISHING.zone, bite: 1, slow: 1, leg: 1, why: [] }; if (!cat) return b;
    const v = playerView(cat), acts = v.actions, br = Genetics.breedOf(v.pheno);
    for (const [a, x] of Object.entries(FISHING.bonus)) if (acts.includes(a)){ b.zone += x.zone || 0; b.bite *= x.bite || 1; b.slow *= x.slow || 1; b.why.push(x.name); }
    if (br && FISHING.breeds[br.id]){ const x = FISHING.breeds[br.id]; b.zone += x.zone || 0; b.bite *= x.bite || 1; b.slow *= x.slow || 1; b.why.push(br.name); }
    if (cat.myth && MYTHS[cat.myth] && MYTHS[cat.myth].fish){ const x = MYTHS[cat.myth].fish; b.zone += x.zone || 0; b.leg *= x.leg || 1; b.why.push(MYTHS[cat.myth].name); }
    b.zone = Math.min(.5, b.zone); return b; },
  pick(rng = Math.random, legMul = 1, spot = 'port'){ const P = (FISH_SPOTS[spot] || FISH_SPOTS.port).w, w = {};
    for (const id of FISH_IDS) w[id] = FISH[id].w * (FISH[id].tier === 'legendary' ? legMul : 1) * (P[id] || 1); return pickWeighted(w, rng); },
  /** Шанс поклёвки вида на месте (для честной подписи). */
  chance(id, spot = 'port', legMul = 1){ const P = (FISH_SPOTS[spot] || FISH_SPOTS.port).w, v = i => FISH[i].w * (FISH[i].tier === 'legendary' ? legMul : 1) * (P[i] || 1);
    return v(id) / FISH_IDS.reduce((n, i) => n + v(i), 0); },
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
    if (first){ F.seen[id] = Date.now(); if (cat) Album.add('fish', cat, `${cat.name} впервые поймал: «${FISH[id].name}»!`); if (typeof Dynasty !== 'undefined') Dynasty.add('fish', id); }
    Save.schedule(); return { first }; },
  count(){ return Object.values(S.fish.bag).reduce((n, x) => n + x, 0); },
  sell(id, n = 1){ const have = S.fish.bag[id] || 0; n = Math.min(n, have); if (!FISH[id] || n < 1) return { error:'Такой рыбы нет в ведёрке.' };
    S.fish.bag[id] = have - n; if (!S.fish.bag[id]) delete S.fish.bag[id]; const c = n * FISH[id].price; Economy.addCoins(c); Save.schedule(); return { coins: c }; },
  sellAll(){ let c = 0; for (const id of Object.keys(S.fish.bag)) c += this.sell(id, S.fish.bag[id]).coins || 0; return { coins: c }; },
  /** Угостить кота рыбкой: блеск «Ухоженный», как от угощения. Без наказаний. */
  feed(cat, id){ if (!cat || !(S.fish.bag[id] > 0)) return { error:'Такой рыбы нет в ведёрке.' };
    S.fish.bag[id]--; if (!S.fish.bag[id]) delete S.fish.bag[id]; const now = Date.now();
    cat.groomed = Math.min(now + 24 * 3600e3, Math.max(cat.groomed || 0, now) + CONFIG.treat.hours * 3600e3); Save.schedule(); return { ok:true }; },
  collected(){ return FISH_IDS.filter(id => S.fish.seen[id]).length; },
};
/** Рыба в SVG (стиль игры: толстый контур, плоские цвета). */
function drawFish(id, opts = {}){ const F = FISH[id], O = THEME.outline, st = (f, w = 3.5) => `fill="${f}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const L = 46 * (F.len || 1), H = F.round ? 30 : 20, cx = 60, cy = 40, o = [], sil = opts.sil;
  const body = sil ? '#CFC8DD' : F.body, fin = sil ? '#BDB5CF' : F.fin;
  if (F.crown && !sil) o.push(`<circle cx="${cx}" cy="${cy}" r="40" fill="#5BB8B0" opacity=".18"/>`);
  o.push(`<path d="M${cx + L * .55} ${cy} L${cx + L * .55 + 20} ${cy - 15} Q${cx + L * .55 + 14} ${cy} ${cx + L * .55 + 20} ${cy + 15} Z" ${st(fin)}/>`); // хвост
  o.push(`<path d="M${cx - 8} ${cy - H * .8} Q${cx + 4} ${cy - H - 10} ${cx + 18} ${cy - H * .7} Z" ${st(fin, 3)}/>`); // спинной плавник
  if (F.spikes && !sil) for (let i = 0; i < 9; i++){ const a = -2.6 + i * .65, x = cx + Math.cos(a) * (L * .55 + 4), y = cy + Math.sin(a) * (H + 4); o.push(`<path d="M${(cx + Math.cos(a) * L * .5).toFixed(1)} ${(cy + Math.sin(a) * H * .9).toFixed(1)} L${x.toFixed(1)} ${y.toFixed(1)}" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>`); }
  o.push(`<ellipse cx="${cx}" cy="${cy}" rx="${L * .6}" ry="${H}" ${st(body)}/>`);
  if (!sil){
    if (F.stripes) for (const x of [-10, 2, 14]) o.push(`<path d="M${cx + x} ${cy - H + 3} Q${cx + x + 4} ${cy} ${cx + x} ${cy + H - 3}" fill="none" stroke="#5E7A3A" stroke-width="4" stroke-linecap="round" opacity=".7"/>`);
    if (F.rainbow) o.push(`<path d="M${cx - L * .5} ${cy + 2} Q${cx} ${cy - 6} ${cx + L * .5} ${cy + 2}" fill="none" stroke="#E88CA6" stroke-width="5" stroke-linecap="round" opacity=".8"/><path d="M${cx - L * .45} ${cy + 7} Q${cx} ${cy} ${cx + L * .45} ${cy + 7}" fill="none" stroke="#8FC9E8" stroke-width="3" stroke-linecap="round" opacity=".8"/>`);
    if (F.moon) o.push(`<circle cx="${cx + 4}" cy="${cy}" r="11" fill="#FFF1B8"/><circle cx="${cx + 9}" cy="${cy - 3}" r="9.5" fill="${body}"/>`);
    if (F.fancy) o.push(`<path d="M${cx - 2} ${cy + H * .6} Q${cx + 8} ${cy + H + 10} ${cx + 16} ${cy + H * .5}" ${st(fin, 3)}/>`);
    o.push(`<path d="M${cx - L * .2} ${cy - H * .55} Q${cx - L * .32} ${cy} ${cx - L * .2} ${cy + H * .55}" fill="none" stroke="${O}" stroke-width="2.4" opacity=".5"/>`); // жабры
    o.push(`<circle cx="${cx - L * .38}" cy="${cy - H * .25}" r="5" fill="#fff" stroke="${O}" stroke-width="2.4"/><circle cx="${cx - L * .4}" cy="${cy - H * .25}" r="2.2" fill="${O}"/>`);
    o.push(`<path d="M${cx - L * .58} ${cy + 3} q4 3 8 0" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`);
    if (F.whiskers) o.push(`<path d="M${cx - L * .56} ${cy + 4} q-14 2 -18 10 M${cx - L * .56} ${cy + 2} q-16 -4 -20 2" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/>`);
    if (F.crown) o.push(`<path d="M${cx - 16} ${cy - H - 2} L${cx - 18} ${cy - H - 16} L${cx - 10} ${cy - H - 9} L${cx - 3} ${cy - H - 19} L${cx + 4} ${cy - H - 9} L${cx + 11} ${cy - H - 16} L${cx + 9} ${cy - H - 2} Z" ${st('#F5C04A', 2.6)}/>`);
  } else o.push(`<text x="${cx}" y="${cy + 7}" text-anchor="middle" font-size="20" font-weight="900" fill="#8C82A3">?</text>`);
  return `<svg viewBox="0 0 140 84" xmlns="http://www.w3.org/2000/svg" class="fish">${o.join('')}</svg>`; }
