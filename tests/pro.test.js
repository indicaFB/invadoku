import { test } from "node:test";
import assert from "node:assert/strict";
import { hintDecision, hintsLocked, learningLeft, FREE_LEVELS, FREE_LEARNING, godTracker, GOD_SEQUENCE, applyTestDefault } from "../js/pro.js";
import { dailyPuzzle, DAILY_SIZE } from "../js/levels.js";
import { solve } from "../js/generator.js";

const st = over => ({ pro: false, level: 1, maxLevel: 1, mode: "levels", learning: false, learningUsed: 0, bonus: { hint: 3 }, ...over });

test("sans achat : indices jusqu'au niveau 10, verrouillés ensuite", () => {
  assert.equal(hintDecision(st({ level: FREE_LEVELS })).kind, "stock");
  assert.equal(hintDecision(st({ level: FREE_LEVELS + 1 })).kind, "locked");
  assert.equal(hintDecision(st({ level: 1, bonus: { hint: 0 } })).kind, "empty");
});

test("grille du jour : droits selon le niveau atteint", () => {
  assert.equal(hintsLocked(st({ mode: "daily", level: 3, maxLevel: 12 })), true);
  assert.equal(hintsLocked(st({ mode: "daily", level: 12, maxLevel: 4 })), false);
});

test("mode Comprendre : 5 utilisations gratuites au total, illimité avec Pro", () => {
  assert.deepEqual(hintDecision(st({ learning: true })), { kind: "learning", consume: true });
  assert.equal(learningLeft(st({ learningUsed: 2 })), FREE_LEARNING - 2);
  assert.equal(hintDecision(st({ learning: true, learningUsed: FREE_LEARNING })).kind, "learningOut");
  assert.deepEqual(hintDecision(st({ learning: true, learningUsed: 99, pro: true })), { kind: "learning", consume: false });
  assert.equal(learningLeft(st({ pro: true })), Infinity);
});

test("avec Pro : indices à tous les niveaux", () => {
  assert.equal(hintDecision(st({ pro: true, level: 80 })).kind, "stock");
});

test("grille du jour : identique pour une date, différente d'un jour à l'autre, solution unique", () => {
  const a = dailyPuzzle("2026-11-29"), b = dailyPuzzle("2026-11-29"), c = dailyPuzzle("2026-11-30");
  assert.deepEqual(a.reg, b.reg);
  assert.notDeepEqual(a.reg, c.reg);
  assert.equal(a.n, DAILY_SIZE);
  assert.equal(solve(a.n, a.reg, 2).length, 1);
  assert.ok(Number.isFinite(a.score));
});

test("god mode : la séquence complète en moins de 4 s, rien sinon", () => {
  const g = godTracker();
  assert.deepEqual(GOD_SEQUENCE.map((c, k) => g(c, 1000 + k * 100)), [false, false, false, true]);
  const slow = godTracker();
  assert.equal(GOD_SEQUENCE.map((c, k) => slow(c, k * 2000)).at(-1), false, "trop lent");
  const wrong = godTracker();
  assert.equal([1, 7, 3, 8, 14].map((c, k) => wrong(c, k * 100)).at(-1), false, "case hors séquence");
  const retry = godTracker();
  assert.equal([1, 7, 1, 7, 8, 14].map((c, k) => retry(c, k * 100)).at(-1), true, "on peut reprendre au début");
});

test("version de test : Pro activé d'office une seule fois, jamais dans les apps des stores", () => {
  const s = st();
  assert.equal(applyTestDefault(s, true), true);
  assert.equal(s.pro, true);
  s.pro = false; // coupé par le god mode ou « Réinitialiser les achats »
  assert.equal(applyTestDefault(s, true), false);
  assert.equal(s.pro, false);
  const shop = st();
  assert.equal(applyTestDefault(shop, false), false);
  assert.equal(shop.pro, false);
});
