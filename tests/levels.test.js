import { test } from "node:test";
import assert from "node:assert/strict";
import { puzzleFor, bandFor, targetScore, BANDS, isBreather, singleCells, BREATHER_SINGLES, dailyPuzzle, DAILY_SIZE, diffTier } from "../js/levels.js";
import { solve } from "../js/generator.js";

test("les tranches couvrent tous les niveaux sans trou", () => {
  for (let i = 1; i < BANDS.length; i++) assert.equal(BANDS[i].from, BANDS[i - 1].to + 1);
  assert.equal(bandFor(1).n, 5);
  assert.equal(bandFor(500).n, 9);
});

test("chaque niveau a une grille fixe, de la bonne taille, résoluble par déduction", () => {
  for (const l of [1, 5, 6, 15, 16, 35, 36, 70, 71]) {
    const p = puzzleFor(l);
    assert.equal(p.n, bandFor(l).n);
    assert.ok(Number.isFinite(p.score));
  }
});

test("la difficulté monte dans chaque tranche (hors respirations)", () => {
  for (const b of BANDS.slice(0, 4)) {
    const levels = [...Array(b.to - b.from + 1).keys()].map(k => b.from + k).filter(l => !isBreather(l));
    const third = Math.max(1, Math.floor(levels.length / 3));
    const avg = ls => ls.reduce((s, l) => s + puzzleFor(l).score, 0) / ls.length;
    const first = avg(levels.slice(0, third)), last = avg(levels.slice(-third));
    assert.ok(last > first, `tranche ${b.n}×${b.n} : ${first.toFixed(1)} → ${last.toFixed(1)}`);
    assert.ok(targetScore(levels[levels.length - 1]) > targetScore(levels[0]));
  }
});

test("un niveau sur 3 est une respiration : facile, avec des cases isolées", () => {
  for (const l of [3, 6, 9, 12, 15, 18, 30, 45, 60, 90, 120]) {
    assert.ok(isBreather(l), `niveau ${l}`);
    const p = puzzleFor(l);
    assert.ok(singleCells(p.n, p.reg) >= BREATHER_SINGLES, `niveau ${l} : ${singleCells(p.n, p.reg)} case(s) isolée(s)`);
    assert.ok(p.score <= bandFor(l).lo + 10, `niveau ${l} : score ${p.score}`);
  }
});

// Valeurs de la version 0.9.8 (respirations et cases isolées) : signale tout changement involontaire des grilles.
test("mêmes grilles que la version précédente", () => {
  const expected = { 1: 5, 2: 9, 3: 5, 5: 17, 6: 8, 10: 16, 20: 18, 36: 18, 71: 21 };
  for (const [l, score] of Object.entries(expected)) assert.equal(puzzleFor(+l).score, score, `niveau ${l}`);
});

// La grille du jour ne dépend pas des respirations : même grille pour tous, avant et après la 0.9.8.
test("grille du jour inchangée", () => {
  const p = dailyPuzzle("2026-11-29");
  assert.equal(p.score, 24);
  assert.equal(p.reg.join("").slice(0, 20), "11000031111133155233");
});

test("4 paliers de difficulté : vert, orange, rouge, noir (expert, score ≥ 55)", () => {
  assert.deepEqual([0, 14, 15, 29, 30, 54, 55, 98].map(diffTier), [0, 0, 1, 1, 2, 2, 3, 3]);
  assert.equal(diffTier(puzzleFor(136).score), 3);
});

test("grille du jour : identique pour une date, différente d'un jour à l'autre, solution unique", () => {
  const a = dailyPuzzle("2026-11-29"), b = dailyPuzzle("2026-11-29"), c = dailyPuzzle("2026-11-30");
  assert.deepEqual(a.reg, b.reg);
  assert.notDeepEqual(a.reg, c.reg);
  assert.equal(a.n, DAILY_SIZE);
  assert.equal(solve(a.n, a.reg, 2).length, 1);
  assert.ok(Number.isFinite(a.score));
});
