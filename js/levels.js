// Progression : la taille monte par tranches, et dans chaque tranche le score visé monte.
// Chaque niveau tire 20 grilles (graines fixes) et prend une grille proche du score visé,
// de préférence avec des cases isolées (zones d'une seule case : un envahisseur gratuit).
// Un niveau sur 3 est une respiration : grille facile, avec des cases isolées imposées.
import { generate } from "./generator.js";
import { rate } from "./rater.js";

export const BANDS = [
  { n: 5, from: 1, to: 5, lo: 5, hi: 16 },
  { n: 6, from: 6, to: 15, lo: 8, hi: 24 },
  { n: 7, from: 16, to: 35, lo: 12, hi: 34 },
  { n: 8, from: 36, to: 70, lo: 15, hi: 42 },
  { n: 9, from: 71, to: 120, lo: 18, hi: 54 },
];
const POOL = 20;
// Respiration : tous les BREATHER niveaux, BREATHER_SINGLES cases isolées et score de début de tranche.
export const BREATHER = 3, BREATHER_SINGLES = 2;
// Marge de score dans laquelle on préfère la grille qui a le plus de cases isolées.
const SINGLES_SLACK = 4;

export const bandFor = level => BANDS.filter(b => b.from <= level).pop();

export const isBreather = level => level > 2 && level % BREATHER === 0;

export function targetScore(level) {
  const b = bandFor(level);
  if (isBreather(level)) return b.lo;
  const t = Math.min(1, (level - b.from) / Math.max(1, b.to - b.from));
  return b.lo + (b.hi - b.lo) * t;
}

// Nombre de zones réduites à une seule case.
export function singleCells(n, reg) {
  const size = new Array(n).fill(0);
  reg.forEach(g => size[g]++);
  return size.filter(x => x === 1).length;
}

const cache = new Map();
export function puzzleFor(level) {
  if (cache.has(level)) return cache.get(level);
  const { n } = bandFor(level), pool = [];
  const singles = isBreather(level) ? BREATHER_SINGLES : 0;
  for (let k = 0; k < POOL; k++) {
    let seed = level * 7919 + n * 104729 + k * 15485863, g;
    while (!(g = generate(n, seed, { singles }))) seed++;
    g.score = rate(n, g.reg);
    g.singles = singleCells(n, g.reg);
    if (Number.isFinite(g.score)) pool.push(g);
  }
  pool.sort((a, c) => a.score - c.score);
  const target = targetScore(level);
  const ok = pool.filter(g => g.score >= target);
  const near = ok.filter(g => g.score <= ok[0]?.score + SINGLES_SLACK);
  const p = near.sort((a, c) => c.singles - a.singles || a.score - c.score)[0] || pool[pool.length - 1];
  p.level = level;
  cache.set(level, p);
  return p;
}

// 4 paliers affichés : 0 facile (vert), 1 moyen (orange), 2 difficile (rouge), 3 expert (noir, score ≥ 55).
export const EXPERT_SCORE = 55;
export const diffTier = score => (score < 15 ? 0 : score < 30 ? 1 : score < EXPERT_SCORE ? 2 : 3);

export const diffLabel = score =>
  score < 15 ? "Facile" : score < 30 ? "Moyen" : score < EXPERT_SCORE ? "Difficile" : "Expert";

// Grille du jour : la même pour tous les joueurs ce jour-là (graine tirée de la date), 7×7, difficulté moyenne.
export const DAILY_SIZE = 7, DAILY_TARGET = 25;
export function daySeed(day) {
  let h = 2166136261;
  for (const ch of `invadoku-${day}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}
const dailyCache = new Map();
export function dailyPuzzle(day) {
  if (dailyCache.has(day)) return dailyCache.get(day);
  const base = daySeed(day), pool = [];
  for (let k = 0; k < 12; k++) {
    let seed = (base + k * 15485863) >>> 0, g;
    while (!(g = generate(DAILY_SIZE, seed))) seed++;
    g.score = rate(DAILY_SIZE, g.reg);
    if (Number.isFinite(g.score)) pool.push(g);
  }
  pool.sort((a, b) => Math.abs(a.score - DAILY_TARGET) - Math.abs(b.score - DAILY_TARGET));
  const p = { ...pool[0], day };
  dailyCache.set(day, p);
  return p;
}
