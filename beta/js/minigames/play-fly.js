/* «Новые игры»: «Котолёт» — мини-игра «Игрового дворика». Котёнок на воздушном шарике летит над крышами Мурграда и пролетает между препятствиями.
   Логика отдельно от экрана (проверяется тестами). Физика — фиксированными шагами по 1/240 с, поэтому траектория одна и та же при 60 и 120 Гц;
   dt за кадр не больше 50 мс — после паузы котёнок не «телепортируется». Неудача мягкая: «Ой!», шарик сдувается, котёнок опускается на подушку.
   Награда — как у остальных игр дворика: Play.finish (рекорд, монеты с потолком, дневной предел DayCap). Новых полей сохранения нет. */
PLAY_GAMES.fly = { name:Tr('Котолёт'), icon:'🎈', text:Tr('Котёнок летит на воздушном шарике над крышами Мурграда. Касайся экрана (на компьютере — щёлкай или жми пробел), чтобы шарик поднимался, и пролетай между трубами и гирляндами. Очки — за каждый проём и каждую рыбку-печеньку.') };
BALANCE.play.per.fly = 2; BALANCE.play.cap.fly = 30; // 1 монета за 2 очка, не больше 30 за партию — как у похожих игр
if (typeof PLAY_TASK_NEED !== 'undefined') PLAY_TASK_NEED.fly = 20;
/** Поле 360×300 условных единиц (y — вниз). cx — где летит котёнок, ground — крыши, top — небо (шарик в него просто упирается). */
const FLY = { W:360, H:300, ground:272, top:44, cx:96, step:1 / 240, g:700, flap:-250, maxFall:230,
  sp0:115, spMax:190, spStep:2.4, space:230, ow:56, gap0:150, gapMin:112, gapStep:1.5, d0:50, dStep:2.5, dMax:90, first:300, fishP:.75,
  hb:{ ball:[0, -24, 14], body:[0, 4, 11] } }; // круги-«хитбоксы»: шарик и корзинка с котёнком (смещение от y, радиус)

Object.assign(Play, {
  flyNew(seed = (Math.random() * 1e9) | 0){ const G = { R: mulberry32(seed), seed, t: 0, acc: 0, x: 0, y: FLY.H * .42, vy: 0, speed: FLY.sp0, obs: [], made: 0,
      passed: 0, fish: 0, score: 0, flaps: 0, started: false, flap: false, over: false, landed: false, ev: [] };
    this.flyGen(G); return G; },
  /** Препятствия впереди: снизу трубы, башенки, коробки; сверху гирлянды, бельё, ветки. Проём всегда проходим: не уже gapMin, центр сдвигается не больше dMax. */
  flyGen(G){ const F = FLY; let last = G.obs[G.obs.length - 1];
    while (!last || last.x < G.x + F.W + 120){ const n = G.made++, gap = Math.max(F.gapMin, F.gap0 - n * F.gapStep), d = Math.min(F.dMax, F.d0 + n * F.dStep);
      const pc = last ? (last.gt + last.gb) / 2 : F.H * .42, lo = F.top + 8 + gap / 2, hi = F.ground - 10 - gap / 2;
      const c = Math.max(lo, Math.min(hi, pc + (G.R() * 2 - 1) * d)), x = last ? last.x + F.space : G.x + F.first;
      const o = { x, w: F.ow, gt: c - gap / 2, gb: c + gap / 2, kb: (G.R() * 3) | 0, kt: (G.R() * 3) | 0, passed: false, fish: null };
      if (last && G.R() < F.fishP) o.fish = { x: (last.x + F.ow + x) / 2, y: (pc + c) / 2 + (G.R() * 2 - 1) * 14, got: false };
      G.obs.push(o); last = o; }
    while (G.obs.length > 1 && G.obs[0].x + F.ow < G.x - 60) G.obs.shift(); },
  /** Касание: шарик подпрыгивает вверх (применяется на ближайшем шаге физики). Первое касание запускает полёт. */
  flyFlap(G){ if (G.over) return false; G.started = true; G.flap = true; return true; },
  _flyCirc(cx, cy, r, x0, x1, y0, y1){ const dx = Math.max(x0 - cx, 0, cx - x1), dy = Math.max(y0 - cy, 0, cy - y1); return dx * dx + dy * dy < r * r; },
  flyHit(G, o){ const F = FLY, wx = G.x + F.cx, x0 = o.x + 6, x1 = o.x + o.w - 6; if (wx + 20 < x0 || wx - 20 > x1) return false;
    return [F.hb.ball, F.hb.body].some(([dx, dy, r]) => this._flyCirc(wx + dx, G.y + dy, r - 1, x0, x1, -1e4, o.gt) || this._flyCirc(wx + dx, G.y + dy, r - 1, x0, x1, o.gb, 1e4)); },
  /** Куда мягко опуститься после «Ой!»: на крышу или на верх трубы/коробок, если котёнок над ними. */
  flyFloor(G){ const F = FLY, wx = G.x + F.cx; let fl = F.ground - 15; for (const o of G.obs) if (wx + 8 > o.x + 6 && wx - 8 < o.x + o.w - 6 && G.y + 15 <= o.gb + 4) fl = Math.min(fl, o.gb - 15); return Math.max(fl, G.y); },
  /** Один шаг физики (1/240 с). После «Ой!» котёнок плавно опускается на подушку. */
  flyTick(G){ const F = FLY; G.t += F.step;
    if (G.over){ if (!G.landed){ G.y = Math.min(G.floor, G.y + 80 * F.step); if (G.y >= G.floor) G.landed = true; } return; }
    if (G.flap){ G.vy = F.flap; G.flap = false; G.flaps++; }
    G.vy = Math.min(F.maxFall, G.vy + F.g * F.step); G.y += G.vy * F.step;
    if (G.y < F.top){ G.y = F.top; if (G.vy < 0) G.vy = 0; }
    G.speed = Math.min(F.spMax, F.sp0 + G.passed * F.spStep); G.x += G.speed * F.step; this.flyGen(G);
    const wx = G.x + F.cx;
    for (const o of G.obs){
      if (!o.passed && o.x + o.w < wx - 14){ o.passed = true; G.passed++; G.ev.push('pass'); }
      if (o.fish && !o.fish.got && Math.hypot(o.fish.x - wx, o.fish.y - (G.y - 10)) < 26){ o.fish.got = true; G.fish++; G.ev.push('fish'); }
      if (!G.over && this.flyHit(G, o)){ G.over = true; G.floor = this.flyFloor(G); G.ev.push('oops'); } }
    if (!G.over && G.y + 15 >= F.ground){ G.y = G.floor = F.ground - 15; G.over = true; G.landed = true; G.ev.push('oops'); }
    G.score = G.passed + G.fish; },
  /** Шаг по времени кадра: dt зажат до 50 мс и делится на фиксированные шаги — скорость одинакова при любой частоте экрана. */
  flyStep(G, dt = 1 / 60){ if (!G.started) return; G.acc += Math.max(0, Math.min(.05, +dt || 0));
    while (G.acc >= FLY.step - 1e-9){ G.acc -= FLY.step; this.flyTick(G); } },
});
