/* ZzFXMicro v1.4.0 — Zuper Zmall Zound Zynth by Frank Force, MIT License (Copyright (c) 2019 Frank Force).
   Изменено для Мурграда: общий AudioContext игры и вывод в шину звуков вместо destination. */
let zzfxV = .3, zzfxX = null, zzfxOut = null;
const zzfx = // play sound
(p=1,k=.05,b=220,e=0,r=0,t=.1,q=0,D=1,u=0,y=0,v=0,z=0,l=0,E=0,A=0,F=0,c=0,w=1,m=0,B=0
,N=0)=>{let M=Math,d=2*M.PI,R=44100,G=u*=500*d/R/R,C=b*=(1-k+2*k*M.random(k=[]))*d/R,
g=0,H=0,a=0,n=1,I=0,J=0,f=0,h=N<0?-1:1,x=d*h*N*2/R,L=M.cos(x),Z=M.sin,K=Z(x)/4,O=1+K,
X=-2*L/O,Y=(1-K)/O,P=(1+h*L)/2/O,Q=-(h+L)/O,S=P,T=0,U=0,V=0,W=0;e=R*e+9;m*=R;r*=R;t*=
R;c*=R;y*=500*d/R**3;A*=d/R;v*=d/R;z*=R;l=R*l|0;p*=zzfxV;for(h=e+m+r+t+c|0;a<h;k[a++]
=f*p)++J%(100*F|0)||(f=q?1<q?2<q?3<q?4<q?(g/d%1<D/2)*2-1:Z(g**3):M.max(M.min(M.tan(g)
,1),-1):1-(2*g/d%2+2)%2:1-4*M.abs(M.round(g/d)-g/d):Z(g),f=(l?1-B+B*Z(d*a/l):1)*(4<q?
f:(f<0?-1:1)*M.abs(f)**D)*(a<e?a/e:a<e+m?1-(a-e)/m*(1-w):a<e+m+r?w:a<h-c?(h-a-c)/t*w:
0),f=c?f/2+(c>a?0:(a<h-c?1:(h-a)/c)*k[a-c|0]/2/p):f,N?f=W=S*T+Q*(T=U)+P*(U=f)-Y*V-X*(
V=W):0),x=(b+=u+=y)*M.cos(A*H++),g+=x+x*E*(a*a*d%2-1),n&&++n>z&&(b+=v,C+=v,n=0),!l||++I%l
||(b=C,u=G,n=n||1);X=zzfxX,p=X.createBuffer(1,h,R);p.getChannelData(0).set(k);b=X.
createBufferSource();b.buffer=p;b.connect(zzfxOut);b.start()};

/* Таблица именованных звуков: список [задержка мс, параметры ZzFX].
   Параметры ZzFX: громкость, разброс высоты (.1 = ±10%), частота, атака, удержание, затухание, форма (0 синус, 1 треугольник), …, скольжение, …, скачок высоты, время скачка. */
const SFX = {
  tap:    [[0, [.35, .1, 900, 0, .01, .04, 0]]],
  blip:   [[0, [.55, .1, 660, .005, .02, .08, 1]]],
  tick:   [[0, [.18, .1, 1500, 0, 0, .025, 0]]],
  step:   [[0, [.4, .1, 480, .005, .02, .07, 1, 1, 6]]],
  pop:    [[0, [.6, .1, 360, .005, .03, .1, 0, 1, 18]]],
  coin:   [[0, [.45, .1, 1100, 0, .03, .14, 1, 1, 0, 0, 520, .05]]],
  chime:  [[0, [.5, .1, 1046, .01, .08, .35, 1]], [90, [.4, .1, 1568, .01, .06, .4, 1]]],
  star:   [[0, [.5, .05, 1318, .005, .05, .3, 1, 1, 0, 0, 330, .06]]],
  woke:   [[0, [.55, .1, 320, .02, .12, .3, 1, 1, -5]]],
  soft:   [[0, [.4, .1, 260, .01, .05, .14, 1, 1, -3]]],
  whoosh: [[0, [.2, .1, 300, .04, .04, .16, 0, 1, 12]]],
  // «Новые игры»: «дзинь» за проём «Котолёта» и забавное «пфф» сдувающегося шарика
  ding:   [[0, [.32, .05, 1568, .005, .03, .14, 1]]],
  deflate:[[0, [.3, .05, 760, .02, .32, .18, 1, 1, -9]]],
  // «считает себя собакой»: два коротких мягких «тяв»
  bark:   [[0, [.45, .1, 420, .005, .03, .07, 1, 1, -12]], [150, [.4, .1, 380, .005, .03, .07, 1, 1, -12]]],
  splash: [[0, [.3, .1, 900, .01, .05, .2, 4, 1, -2]]],
  horn:   [[0, [.35, .05, 196, .06, .3, .25, 1]], [80, [.25, .05, 247, .06, .3, .25, 1]]],
  fanfare:[[0, [.5, .05, 523, .01, .1, .2, 1]], [120, [.5, .05, 659, .01, .1, .2, 1]], [240, [.5, .05, 784, .01, .1, .2, 1]], [360, [.6, .05, 1046, .01, .25, .5, 1]]],
  reveal: [[0, [.45, .03, 392, .01, .1, .25, 1]], [110, [.45, .03, 523, .01, .1, .25, 1]], [220, [.45, .03, 659, .01, .1, .25, 1]], [330, [.5, .03, 784, .01, .12, .3, 1]],
           [470, [.6, .03, 1046, .02, .35, .6, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, .15]], [470, [.3, .03, 523, .02, .35, .7, 0]]],
  // редкий котёнок: тихая «музыкальная шкатулка» (пентатоника вверх) и тёплый долгий аккорд — мягко, без резких верхов
  rare:   [[0, [.32, .02, 784, .02, .05, .5, 0]], [140, [.3, .02, 880, .02, .05, .5, 0]], [280, [.3, .02, 1046, .02, .05, .55, 0]], [420, [.3, .02, 1318, .02, .06, .7, 0]],
           [600, [.26, .02, 523, .12, .5, 1.1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, .2]], [600, [.2, .02, 659, .12, .5, 1.1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, .2]]],
  // легендарный: та же шкатулка, но длиннее, с возвратом вниз и мягким колыбельным аккордом
  legendary: [[0, [.3, .02, 659, .02, .05, .5, 0]], [150, [.3, .02, 784, .02, .05, .5, 0]], [300, [.3, .02, 1046, .02, .05, .5, 0]], [450, [.3, .02, 1318, .02, .05, .55, 0]],
           [600, [.28, .02, 1175, .02, .05, .55, 0]], [750, [.3, .02, 1046, .02, .08, .8, 0]],
           [900, [.24, .02, 392, .15, .7, 1.4, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, .2]], [900, [.2, .02, 523, .15, .7, 1.4, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, .2]],
           [900, [.16, .02, 659, .15, .7, 1.4, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, .2]]],
};
// Дополнение 2: свой звук у каждого мифического кота (короткое арпеджио в своём ладу)
for (const [id, notes, shape] of [['star', [784, 988, 1175, 1568, 1976], 1], ['moon', [523, 659, 784, 1046, 784], 1], ['phoenix', [392, 523, 659, 784, 1046, 1318], 4],
  ['sea', [440, 554, 659, 880, 659], 1], ['sakura', [659, 784, 880, 1046, 1318], 1], ['snow', [1318, 1175, 1568, 1976, 2349, 1976], 1],
  ['aurora', [587, 740, 880, 1175, 1480, 1760], 1], ['storm', [220, 330, 440, 330, 660], 4], ['forest', [392, 494, 587, 784, 587, 494], 1], ['clock', [523, 784, 523, 784, 659, 1047], 2]]) // этап 3, этап 6
  SFX['m_' + id] = notes.map((f, i) => [i * 120, [.32, .02, f, .02, .06, .5, shape === 4 && i % 2 ? 0 : 1, 1, 0, 0, 0, 0]]);

/* Голоса котов — настоящие записи (папка sounds/ рядом с index.html, тот же сайт; исключение из правила «никаких внешних файлов»).
   Голос — только от seed и видимого (размер, котёнок/взрослый): по seed выбирается одна из 5 записей мяуканья и одна из 3 мурчания,
   высота — через playbackRate (котята и маленькие выше до +20%, большие ниже до −15%) плюс личный сдвиг ±5% от seed.
   Один и тот же кот звучит всегда одинаково (и у друга после обмена: seed передаётся в коде). Скрытые гены не участвуют. */
const CAT_SOUNDS = { meow: [1, 2, 3, 4, 5].map(i => `${SOUND_DIR}meow${i}.mp3`), purr: [1, 2, 3].map(i => `${SOUND_DIR}purr${i}.mp3`) };
/* Базовая высота: [взрослый, котёнок] по видимому размеру. С личным сдвигом ±5% итог в пределах .85…1.2. */
const VOICE_RATE = { small: [1.08, 1.14], normal: [1, 1.12], big: [.9, 1.08] };
const Voice = {
  /** Голос кота: только seed, видимый размер и котёнок/взрослый. */
  of(cat){ let size = 'normal'; try { size = Cats.pheno(cat).size; } catch {}
    return this.make(cat.seed >>> 0, size, Cats.isGrown(cat)); },
  /** Голос: { seed, meow (0–4), purr (0–2), rate }. size: 'small' | 'big' | другое — обычный. */
  make(seed, size, grown){ seed = seed >>> 0; const R = mulberry32((seed ^ 0x5EED5) >>> 0);
    const meow = R() * CAT_SOUNDS.meow.length | 0, purr = R() * CAT_SOUNDS.purr.length | 0, own = 1 + (R() - .5) * .1;
    const base = (VOICE_RATE[size] || VOICE_RATE.normal)[grown ? 0 : 1];
    return { seed, meow, purr, rate: +Math.min(1.2, Math.max(.85, base * own)).toFixed(4), kitten: !grown }; },
  /** Голос без конкретного кота (праздники, настройки): pitch > 1 — котёночий, < 1 — большой. */
  generic(pitch = 1){ return this.make(Math.round(pitch * 1000) + 7, pitch < .95 ? 'big' : 'normal', pitch <= 1.1); },
};

/* Проигрыватель записей: файлы грузятся один раз (fetch + decodeAudioData) после первого касания и кешируются.
   Нет файла или открыто локально без сервера — тишина, без ошибок и без запасного синтеза. Всё идёт через шину «Звуки». */
const CatVoice = {
  bufs: { meow: [], purr: [] }, els: { meow: [], purr: [] }, loading: false, lastAny: -1e9, meowSrc: null, cur: null, GAP: 1500,
  /** Загрузить все 8 записей (один раз). Волна 1: если fetch не удался (открыто двойным щелчком, file://) —
      те же файлы играются через new Audio(): громкость — от ползунка «Звуки», высота — playbackRate без сохранения тона. */
  load(){ if (this.loading || !Sound.ctx) return; this.loading = true;
    const c = Sound.ctx, dec = ab => new Promise((ok, no) => { try { const p = c.decodeAudioData(ab, ok, no); if (p && p.then) p.then(ok, no); } catch (e) { no(e); } });
    const local = typeof location !== 'undefined' && location.protocol === 'file:';
    for (const k of ['meow', 'purr']) CAT_SOUNDS[k].forEach((u, i) => {
      if (local) return this.fallback(k, i, u);
      try { fetch(u).then(r => r.ok ? r.arrayBuffer() : null).then(ab => ab && dec(ab)).then(b => { if (b) this.bufs[k][i] = b; else this.fallback(k, i, u); }).catch(() => this.fallback(k, i, u)); }
      catch { this.fallback(k, i, u); } }); },
  /** Запасной путь: элемент <audio> из своей папки sounds/ (тот же файл, без сети). */
  fallback(k, i, u){ if (this.els[k][i]) return; try { const a = new Audio(); a.preload = 'auto'; a.src = u; if ('preservesPitch' in a) a.preservesPitch = false; else a.webkitPreservesPitch = false; a.load(); this.els[k][i] = a; } catch {} },
  ready(){ return this.bufs.meow.filter(Boolean).length + this.bufs.purr.filter(Boolean).length + this.els.meow.filter(Boolean).length + this.els.purr.filter(Boolean).length; },
  /** Громкость элемента <audio> (он идёт мимо шины Web Audio): ползунок «Звуки» × громкость звука. */
  elVol(v){ const st = S && S.settings; return Math.max(0, Math.min(1, (st && !st.muted ? st.sfx : 0) * v)); },
  /** Мяуканье голосом V. Во всей игре одновременно — одно мяуканье; следующее не раньше чем через ~1,5 с (лишние пропускаются). */
  meow(V, vol = 1){ if (!Sound.can()) return false; const b = this.bufs.meow[V.meow], el = !b && this.els.meow[V.meow]; if (!b && !el) return false;
    const now = performance.now(); if (now - this.lastAny < this.GAP || this.meowSrc) return false; this.lastAny = now; Sound.lastAt = now;
    if (el){ try { el.pause(); el.currentTime = 0; el.playbackRate = V.rate; el.volume = this.elVol(Math.min(1, .9 * vol)); el.loop = false;
        const src = { stop: () => { try { el.pause(); } catch {} } }; this.meowSrc = src; el.onended = () => { if (this.meowSrc === src) this.meowSrc = null; };
        const p = el.play(); if (p && p.catch) p.catch(() => { if (this.meowSrc === src) this.meowSrc = null; }); return true; } catch { this.meowSrc = null; return false; } }
    const c = Sound.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = V.rate;
    g.gain.value = Math.min(1.5, .9 * vol); s.connect(g).connect(Sound.sfx); s.start(c.currentTime + .01);
    this.meowSrc = s; s.onended = () => { if (this.meowSrc === s) this.meowSrc = null; }; return true; },
  /** Остановить все звуки котов (переход между экранами). */
  stopAll(){ this.stop(); const s = this.meowSrc; this.meowSrc = null; if (s) try { s.stop(); } catch {} },
  /** Мурчание голосом V: зациклено, плавное появление и затухание; одновременно только одно.
      Тот же голос, пока мурчит, — просто продлевается. Останавливается при уходе с экрана или закрытии окна, где началось. */
  purr(V, dur = 2, vol = 1){ if (!Sound.can()) return false; const b = this.bufs.purr[V.purr], el = !b && this.els.purr[V.purr]; if (!b && !el) return false;
    const c = Sound.ctx, now = c.currentTime, P = this.cur, FADE = .4; dur = Math.max(.8, Math.min(10, dur)); Sound.lastAt = performance.now();
    if (P && P.seed === V.seed && !P.ending && !(P.sheet && !P.sheet.isConnected)){ P.until = Math.max(P.until, now + dur); return true; }
    if (el){ this.stop(); const top = [...document.querySelectorAll('.sheet-bg')].pop() || null, A = this.elVol(Math.min(1, .8 * vol));
      try { el.pause(); el.currentTime = 0; el.loop = true; el.playbackRate = V.rate; el.volume = 0; const p = el.play(); if (p && p.catch) p.catch(() => {}); } catch { return false; }
      const t0 = performance.now(), cur = this.cur = { seed: V.seed, el, until: now + dur, screen: typeof UI !== 'undefined' ? UI.current : null, sheet: top, ending: false };
      cur.timer = setInterval(() => { if (this.cur !== cur) return clearInterval(cur.timer);
        el.volume = Math.min(A, A * (performance.now() - t0) / (FADE * 1000)); // плавное появление
        const gone = (cur.sheet && !cur.sheet.isConnected) || (typeof UI !== 'undefined' && UI.current !== cur.screen) || document.hidden || !Sound.can();
        if (gone || c.currentTime >= cur.until) this.stop(); }, 50);
      return true; }
    this.stop(); const s = c.createBufferSource(), g = c.createGain(), top = [...document.querySelectorAll('.sheet-bg')].pop() || null;
    s.buffer = b; s.loop = true; s.playbackRate.value = V.rate; const A = Math.min(1.5, .8 * vol);
    g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(A, now + FADE); s.connect(g).connect(Sound.sfx); s.start(now);
    const cur = this.cur = { seed: V.seed, s, g, until: now + dur, screen: typeof UI !== 'undefined' ? UI.current : null, sheet: top, ending: false };
    cur.timer = setInterval(() => { if (this.cur !== cur) return clearInterval(cur.timer);
      const gone = (cur.sheet && !cur.sheet.isConnected) || (typeof UI !== 'undefined' && UI.current !== cur.screen) || document.hidden || !Sound.can();
      if (gone || c.currentTime >= cur.until) this.stop(); }, 100);
    return true; },
  /** Плавно остановить мурчание (~0,4 с). */
  stop(){ const P = this.cur; if (!P) return; this.cur = null; clearInterval(P.timer); P.ending = true;
    if (P.el){ const el = P.el, v0 = el.volume, t0 = performance.now(); // плавное затухание ~0,4 с
      const f = setInterval(() => { const k = 1 - (performance.now() - t0) / 400; if (k <= 0 || this.cur && this.cur.el === el){ clearInterval(f); if (!(this.cur && this.cur.el === el)) try { el.pause(); } catch {} return; } el.volume = Math.max(0, v0 * k); }, 40);
      return; }
    try { const t = Sound.ctx.currentTime; P.g.gain.cancelScheduledValues(t); P.g.gain.setValueAtTime(Math.max(.0001, P.g.gain.value), t); P.g.gain.linearRampToValueAtTime(0.0001, t + .4); P.s.stop(t + .45); } catch {} },
  /** Отладка: прослушать запись как есть (мурчание — 3 секунды). */
  raw(kind, i){ if (kind === 'meow'){ this.stopAll(); this.lastAny = -1e9; return this.meow({ seed: -1, meow: i, rate: 1 }); }
    this.stop(); return this.purr({ seed: -100 - i, purr: i, rate: 1 }, 3); },
};

const Sound = {
  ctx: null, master: null, sfx: null, music: null, lastAt: 0, noiseBuf: null,
  /** Вызывается на каждое касание: создаёт и «будит» AudioContext (нужно для Chrome и iPhone). */
  unlock(){
    if (!this.ctx){
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
      const c = this.ctx;
      this.master = c.createGain(); this.master.connect(c.destination);
      this.sfx = c.createGain(); this.sfx.connect(this.master);
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; lp.connect(this.master);
      const dl = c.createDelay(1), fb = c.createGain(); dl.delayTime.value = .5; fb.gain.value = .22; // мягкое эхо для музыки
      this.music = c.createGain(); this.music.connect(lp); this.music.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(lp);
      zzfxX = c; zzfxOut = this.sfx; CatVoice.load();
      setInterval(() => Ambient.tick(), 1000);
    }
    const c = this.ctx;
    if (c.state !== 'running'){
      try { const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); } catch {} // старые iPhone
      const p = c.resume(); if (p && p.then) p.then(() => this.apply(), () => {});
    } else this.apply();
  },
  running(){ return !!(this.ctx && this.ctx.state === 'running'); },
  /** Применить настройки громкости (после изменения S.settings). */
  apply(){
    if (!this.ctx || !S) return;
    const st = S.settings, t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(st.muted ? 0 : 1, t, .05);
    this.sfx.gain.setTargetAtTime(st.sfx, t, .05);
    this.music.gain.setTargetAtTime(st.music * .5, t, .05);
    if (st.muted || !(st.sfx > 0)) CatVoice.stopAll();
    Music.sync();
  },
  can(){ return this.running() && S && !S.settings.muted && S.settings.sfx > 0; },
  /** Именованный звук из таблицы SFX. */
  play(name){
    if (!this.can()) return;
    this.lastAt = performance.now();
    for (const [d, prm] of SFX[name] || SFX.blip) d ? setTimeout(() => zzfx(...prm), d) : zzfx(...prm);
  },
  noise(){
    if (this.noiseBuf) return this.noiseBuf;
    const c = this.ctx, n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return this.noiseBuf = b;
  },
  /** Мяуканье без конкретного кота (праздники, настройки): pitch > 1 — котёночий голос. */
  meow({ pitch = 1, vol = 1 } = {}){ return CatVoice.meow(Voice.generic(pitch), vol); },
  /** Мяуканье конкретного кота: его запись и высота (Voice.of); не чаще раза в ~1,5 с на кота. */
  catMeow(cat, vol = 1){ if (!cat) return this.meow({ vol }); return CatVoice.meow(Voice.of(cat), vol); },
  /** Мурчание конкретного кота (зациклено, с плавным появлением и затуханием). */
  catPurr(cat, dur = 2, vol = 1){ return CatVoice.purr(cat ? Voice.of(cat) : Voice.generic(1), dur, vol); },
  /** Мурчание без конкретного кота (предметы в зданиях). */
  purr(dur = 2, vol = 1){ return CatVoice.purr(Voice.generic(1), dur, vol); },
};

/* Тихая колыбельная: 3/4, ~54 удара в минуту, мягкие синусы без резких гармоник.
   Тёплый «пэд» с медленной атакой, низкий бас на первую долю и редкая мелодия «музыкальной шкатулки»
   из до-мажорной пентатоники в среднем регистре. Аккорды Fmaj7–Em7–Dm7–Cmaj7. Мелодия из сидированного
   генератора: 8 тактов, 4 варианта по кругу, местами пустые такты для «воздуха». */
/* Музыка (дополнение 1, «на одобрение»): тихая, убаюкивающая, в духе уютных фермерских игр. Мажор, медленный темп,
   мягкая «гитара»-арпеджио, тёплый пэд, флейтовая мелодия. Своя тема у дома, города и казино; смена темы — на границе куска. */
const MUSIC_THEMES = {
  // дом: фа мажор, 3/4, 68 ударов — колыбельная у окна
  home:{ bpm:68, beats:3, chords:[[53, 57, 60], [50, 53, 57], [46, 50, 53], [48, 52, 55], [53, 57, 60], [45, 48, 52], [46, 50, 53], [48, 52, 55, 58]],
    mel:[[[0, 72, 2], [2, 69, 2], [4, 67, 2]], [[0, 65, 3], [3, 69, 1], [4, 67, 2]], [[0, 65, 2], [2, 62, 2], [4, 65, 2]], [[0, 67, 6]],
         [[0, 72, 2], [2, 74, 2], [4, 72, 2]], [[0, 69, 3], [3, 67, 1], [4, 64, 2]], [[0, 65, 2], [2, 67, 2], [4, 69, 2]], [[0, 65, 5]]] },
  // город: до мажор, 4/4, 76 — неспешная прогулка по площади
  town:{ bpm:76, beats:4, chords:[[48, 52, 55], [43, 47, 50], [45, 48, 52], [41, 45, 48], [48, 52, 55], [40, 43, 47], [41, 45, 48], [43, 47, 50]],
    mel:[[[0, 64, 2], [2, 67, 2], [4, 72, 3], [7, 71, 1]], [[0, 69, 2], [2, 67, 4], [6, 62, 2]], [[0, 64, 2], [2, 67, 2], [4, 69, 4]], [[0, 65, 2], [2, 64, 2], [4, 62, 4]],
         [[0, 64, 2], [2, 67, 2], [4, 72, 2], [6, 74, 2]], [[0, 76, 3], [3, 74, 1], [4, 71, 4]], [[0, 72, 2], [2, 69, 2], [4, 65, 4]], [[0, 67, 7]]] },
  // казино: соль мажор, 4/4, 80 — мягкий вибрафон, лёгкий джаз без суеты
  casino:{ bpm:80, beats:4, chords:[[57, 60, 64, 67], [50, 54, 57, 60], [55, 59, 62, 66], [52, 55, 59, 62], [48, 52, 55, 59], [50, 54, 57, 60], [55, 59, 62], [55, 59, 62]],
    mel:[[[0, 72, 2], [2, 71, 2], [4, 69, 4]], [[0, 66, 2], [2, 69, 2], [4, 72, 4]], [[0, 71, 6]], [[0, 67, 2], [2, 71, 2], [4, 74, 4]],
         [[0, 76, 3], [3, 74, 1], [4, 72, 4]], [[0, 69, 2], [2, 72, 2], [4, 66, 4]], [[0, 67, 6]], []] },
};
const Music = {
  on: false, timer: 0, next: 0, step: 0, theme: 'home', cur: null,
  get BPM(){ return (this.cur || MUSIC_THEMES.home).bpm; },
  want(){ return Sound.running() && S && !S.settings.muted && S.settings.music > 0 && !document.hidden; },
  sync(){ const w = this.want(); if (w && !this.on) this.start(); else if (!w && this.on) this.stop(); },
  start(){ this.on = true; this.cur = MUSIC_THEMES[this.pick()]; this.step = 0; this.next = Sound.ctx.currentTime + .2; this.timer = setInterval(() => this.schedule(), 120); },
  stop(){ this.on = false; clearInterval(this.timer); },
  /** Какая тема сейчас: казино открыто — казино; экран города — город; иначе дом. */
  pick(){ if (typeof document !== 'undefined' && document.querySelector('.sheet.casino')) return 'casino';
    return typeof UI !== 'undefined' && UI.current === 'town' ? 'town' : 'home'; },
  schedule(){ const c = Sound.ctx, ahead = c.currentTime + .4; if (this.next < c.currentTime - .5) this.next = c.currentTime + .05;
    while (this.next < ahead){ const T = this.cur, perBar = T.beats * 2;
      if (this.step % (perBar * 4) === 0){ const w = this.pick(); if (MUSIC_THEMES[w] !== T){ this.cur = MUSIC_THEMES[w]; this.theme = w; this.step = 0; continue; } }
      this.playStep(this.step, this.next); this.next += 30 / this.cur.bpm; this.step = (this.step + 1) % (perBar * 16); } },
  /** Шаг — восьмая. 8 тактов темы; на втором проходе мелодия отдыхает (только аккорды) — так музыка не надоедает. */
  playStep(i, t){ const T = this.cur, perBar = T.beats * 2, pos = i % perBar, bar = Math.floor(i / perBar) % 8, pass = Math.floor(i / (perBar * 8)) % 2,
      ch = T.chords[bar], e8 = 30 / T.bpm, barLen = e8 * perBar;
    if (pos === 0){ this.pad(ch, t, barLen); this.bass(ch[0] - 12 + 12, t, barLen * .9); }
    // мягкое арпеджио «гитары»: 1-3-5-3… по восьмым, очень тихо
    const arp = [0, 1, 2, 1, 0, 1, 2, 1][pos % 8]; if (pos % 2 === 0 || T.beats === 3) this.pluck(ch[Math.min(arp, ch.length - 1)] + 12, t, e8 * 3, pos === 0 ? .045 : .03);
    if (pass === 0 || bar >= 6) for (const [p, m, d] of T.mel[bar]) if (p === pos) this.flute(m, t + .01, e8 * d * .95, T === MUSIC_THEMES.casino);
    // дополнение 3: в праздники в мелодии города тихо звенят бубенцы — на 2-ю и 4-ю доли, без новой музыки
    if (T === MUSIC_THEMES.town && (pos === 2 || pos === 6) && Holiday.on()) this.bells(t, ch[ch.length - 1] + 24);
  },
  /** Тихие бубенцы: короткий высокий звон (синус + негармонический обертон) и шорох «колокольчиков». */
  bells(t, midi){ const c = Sound.ctx, f = 440 * Math.pow(2, (midi - 69) / 12);
    for (const [mul, amp, dt] of [[1, .018, 0], [2.76, .006, 0], [1, .01, .07]]){ const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f * mul;
      g.gain.setValueAtTime(0.0001, t + dt); g.gain.exponentialRampToValueAtTime(amp, t + dt + .005); g.gain.exponentialRampToValueAtTime(0.0001, t + dt + .45);
      o.connect(g).connect(Sound.music); o.start(t + dt); o.stop(t + dt + .5); }
    if (!this.noise){ const n = c.sampleRate * .2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.noise = b; }
    const s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; bp.type = 'bandpass'; bp.frequency.value = 7500; bp.Q.value = 3;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.025, t + .01); g.gain.exponentialRampToValueAtTime(0.0001, t + .16);
    s.connect(bp).connect(g).connect(Sound.music); s.start(t); s.stop(t + .2); },
  /** Мелодия: «флейта» (синус + тихий треугольник, мягкая атака, лёгкое вибрато) или «вибрафон» в казино. */
  flute(midi, t, dur, vib){ const c = Sound.ctx, f = 440 * Math.pow(2, (midi - 69) / 12), g = c.createGain(), lp = c.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 2400; const A = vib ? .06 : .055;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(A, t + (vib ? .01 : .09)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + (vib ? .6 : .25));
    for (const [type, mul, amp] of vib ? [['sine', 1, 1], ['sine', 4, .08]] : [['sine', 1, 1], ['triangle', 1, .25]]){ const o = c.createOscillator(), og = c.createGain(); o.type = type; o.frequency.value = f * mul; og.gain.value = amp;
      if (!vib){ const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 4.8; lg.gain.value = f * .004; l.connect(lg).connect(o.frequency); l.start(t + .15); l.stop(t + dur + .4); }
      o.connect(og).connect(lp); o.start(t); o.stop(t + dur + .7); }
    lp.connect(g).connect(Sound.music); },
  /** Мягкий щипок (как нейлоновая струна): треугольник через фильтр, быстрая атака, плавное затухание. */
  pluck(midi, t, dur, vol){ const c = Sound.ctx, o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter();
    o.type = 'triangle'; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12); lp.type = 'lowpass'; lp.frequency.setValueAtTime(1800, t); lp.frequency.exponentialRampToValueAtTime(500, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(lp).connect(g).connect(Sound.music); o.start(t); o.stop(t + dur + .05); },
  /** Тихий бас на первую долю (на октаву выше «настоящего», чтобы было слышно в телефоне). */
  bass(midi, t, dur){ const c = Sound.ctx, o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.09, t + .04); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(Sound.music); o.start(t); o.stop(t + dur + .05); },
  /** Тёплый пэд: чуть расстроенные синусы, медленная атака и спад — без щелчков. */
  pad(ch, t, dur){
    const c = Sound.ctx, g = c.createGain(), end = t + dur + 1.2;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(.022, t + dur * .45); g.gain.linearRampToValueAtTime(0.0001, end);
    ch.forEach(m => [-4, 4].forEach(cents => { const o = c.createOscillator(); o.type = 'sine';
      o.frequency.value = 440 * Math.pow(2, (m + 12 - 69) / 12 + cents / 1200); o.connect(g); o.start(t); o.stop(end + .05); }));
    g.connect(Sound.music);
  },
};

