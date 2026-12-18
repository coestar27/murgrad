/* Дополнение 2: режим разработчика (удобство для проверки, а не защита). Код проверяется по SHA-256 из CONFIG.dev.hash.
   Включение открывает все комнаты и здания (это остаётся и после выключения — прогресс не откатывается),
   котята растут мгновенно, сложные уровни открыты, есть «+10 000 монет» и «Выдать кота выбранной редкости». */
const Dev = {
  on(){ return !!(S && S.flags && S.flags.dev); },
  /** SHA-256 строки (UTF-8) → hex. Без внешних библиотек и без crypto.subtle (работает и с file://). */
  sha256(str){ const K = [], H = [], isP = n => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; }, fr = x => ((x - Math.floor(x)) * 4294967296) >>> 0;
    for (let n = 2, i = 0; i < 64; n++) if (isP(n)){ if (i < 8) H[i] = fr(Math.pow(n, 1 / 2)); K[i++] = fr(Math.pow(n, 1 / 3)); }
    const b = Array.from(new TextEncoder().encode(str)), L = b.length * 8; b.push(0x80); while (b.length % 64 !== 56) b.push(0);
    for (let i = 7; i >= 0; i--) b.push(i > 3 ? 0 : (L >>> (i * 8)) & 255);
    const r = (x, n) => (x >>> n) | (x << (32 - n)), W = new Array(64);
    for (let o = 0; o < b.length; o += 64){ for (let i = 0; i < 16; i++) W[i] = (b[o + i * 4] << 24) | (b[o + i * 4 + 1] << 16) | (b[o + i * 4 + 2] << 8) | b[o + i * 4 + 3];
      for (let i = 16; i < 64; i++){ const s0 = r(W[i - 15], 7) ^ r(W[i - 15], 18) ^ (W[i - 15] >>> 3), s1 = r(W[i - 2], 17) ^ r(W[i - 2], 19) ^ (W[i - 2] >>> 10); W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0; }
      let [a, bb, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++){ const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0, t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0; }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + bb) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0; H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0; }
    return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join(''); },
  /** Код из поля: без пробелов, заглавными, Ё = Е, не длиннее 40 знаков. */
  norm(code){ return String(code || '').replace(/\s+/g, '').toUpperCase().replace(/Ё/g, 'Е').slice(0, 40); },
  check(code){ const n = this.norm(code); return !!n && this.sha256(n) === CONFIG.dev.hash; },
  /** Чит-код в том же поле: только +1000 монет. Режим разработчика не включается, ничего не открывается, пометок 🛠 и следов в сохранении нет.
      В файле только хеш (CONFIG.cheat.hash). Не подошёл → null, подошёл → сколько монет добавлено (не выше предела сохранения 1e9). */
  cheat(code){ const n = this.norm(code); if (!n || this.sha256(n) !== CONFIG.cheat.hash) return null;
    const add = Math.max(0, Math.min(CONFIG.cheat.coins, 1e9 - S.coins)); if (add) Economy.addCoins(add); return add; },
  enable(code){ if (!this.check(code)) return { error:'Код не подошёл.' }; S.flags.dev = 1; if (typeof Debug !== 'undefined' && Debug.loadTests) Debug.loadTests().catch(() => {}); this.unlockAll(); this.growAll(); Save.schedule(); return { ok:true }; },
  disable(){ S.flags.dev = 0; Holiday.force = null; Save.schedule(); return { ok:true }; },
  /** Дополнение 3: «Включить праздник сейчас / Выключить» — только в режиме разработчика и только до перезагрузки (в сохранение не пишется). */
  holiday(){ if (!this.on()) return null; Holiday.force = Holiday.force ? null : true; return !!Holiday.force; },
  /** Подарок под ёлкой ещё раз сегодня — чтобы проверить Снежного Вихря, не дожидаясь пяти дней. */
  giftAgain(){ if (!this.on() || !isObj(S.hol)) return false; delete S.hol.gift; Save.schedule(); return true; },
  unlockAll(){ S.rooms.open = [...new Set([...Places.openRooms(), ...ROOM_IDS])]; S.town.open = [...new Set([...(S.town.open || []), ...Object.keys(BUILDING_LOCKS)])]; },
  growAll(){ for (const c of Cats.list()) if (!Cats.isGrown(c)) c.grownAt = 0; },
  coins(){ if (!this.on()) return; Economy.addCoins(CONFIG.dev.coins); },
  /** +1 уровень династии (для проверки мифических наград). */
  level(){ if (!this.on()) return; const T = CONFIG.dynasty.levels, L = Dynasty.level(); if (L >= T.length) return;
    S.dyn.xp = T[L]; Save.schedule(); UI.levelUp(L + 1); Dynasty.check(); UI.dynPill(); },
  /** Кот выбранной редкости: честный генотип, как у призов казино, с пометкой 🛠. */
  giveCat(tier){ if (!this.on() || !RARITY.tiers.some(t => t.id === tier)) return null; const c = Casino.makeCat(tier); c.origin = 'gift'; c.dev = 1;
    const where = Wait.add(c, 'gift'); return { cat: c, where }; },
};
