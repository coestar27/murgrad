/* Рождение как открытие. Пункт 19: вынесено из systems/yadro.js без изменений поведения. */
/* ===== Ядро 3: рождение как открытие =====
   Порядок раскрытия признаков котёнка — только по фенотипу (то, что и так видно на карточке). Скрытые аллели сюда не попадают.
   Обычные — первыми и быстро, затем необычные, редкие и мутации — последними. Шансы рождения анимация не трогает. */
const RARITY_STEP = { common: 0, uncommon: 1, rare: 2, legendary: 3 };
const Reveal = {
  chips(k){ const ph = Cats.pheno(k), out = [];
    for (const gid of GENE_IDS){ const G = GENES[gid]; if (!G || (G.kind !== 'look' && G.kind !== 'trait')) continue; const pid = ph[gid];
      if (G.kind === 'trait' && (pid === 'none' || pid == null)) continue; const info = Genetics.phenoInfo(gid, pid); if (!info) continue;
      const mut = !!info.mutant, r = RARITY_STEP[info.rarity] || 0; out.push({ gid, label: G.name, name: info.name, step: mut ? 4 : r, mut, rare: mut || r >= 2 }); }
    return out.map((c, i) => ({ ...c, i })).sort((a, b) => a.step - b.step || a.i - b.i); },
  /** Пауза перед раскрытием признака (мс): обычный — быстро, редкий — с замиранием. */
  delay(c){ return [160, 260, 700, 900, 1000][c.step] || 200; },
  fast(){ return !!(S && S.settings && S.settings.fastBirth); },
};
