import { test } from "node:test";
import assert from "node:assert/strict";
import { EMPTY, CROSS, INVADER, blockedCells } from "../js/rules.js";

// 5×5, zones = colonnes, sauf le coin (0,0) rattaché à la zone du centre ; envahisseur en (2,2).
const n = 5, reg = Array.from({ length: n * n }, (_, i) => (i === 0 ? 2 : i % n));
const P = { n, reg, sol: [0, 2, 4, 1, 3] };

test("Remplir : ligne, colonne, zone et voisines d'un envahisseur", () => {
  const cells = Array(n * n).fill(EMPTY);
  cells[12] = INVADER;
  cells[11] = CROSS; // déjà barrée : ignorée
  const got = blockedCells(P, cells).sort((a, b) => a - b);
  const want = [0, 2, 6, 7, 8, 10, 13, 14, 16, 17, 18, 22];
  assert.deepEqual(got, want);
});

test("Remplir : rien sans envahisseur", () => {
  assert.deepEqual(blockedCells(P, Array(n * n).fill(EMPTY)), []);
});
