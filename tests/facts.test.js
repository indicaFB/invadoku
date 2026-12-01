import { test } from "node:test";
import assert from "node:assert/strict";
import { FACTS, FACT_EVERY, factFor } from "../js/facts.js";

test("faits : 1970 à 2007, triés, en français et en anglais", () => {
  assert.ok(FACTS.length >= 40);
  assert.equal(FACTS[0].y, 1970);
  assert.equal(FACTS.at(-1).y, 2007);
  FACTS.forEach((f, i) => {
    assert.ok(f.y >= 1970 && f.y <= 2007, `année ${f.y}`);
    if (i) assert.ok(f.y >= FACTS[i - 1].y, "ordre chronologique");
    for (const l of ["fr", "en"]) {
      assert.ok(f[l] && f[l].length <= 170, `texte ${l} ${f.y} : présent et court`);
      assert.ok(!/[<>]/.test(f[l]), "pas de HTML");
    }
  });
});

test("un fait tous les FACT_EVERY niveaux, dans l'ordre, puis la liste recommence", () => {
  assert.equal(factFor(1), null);
  assert.equal(factFor(FACT_EVERY - 1), null);
  assert.equal(factFor(FACT_EVERY), FACTS[0]);
  assert.equal(factFor(FACT_EVERY * 2), FACTS[1]);
  assert.equal(factFor(FACT_EVERY + 1), null);
  assert.equal(factFor(FACT_EVERY * FACTS.length), FACTS.at(-1));
  assert.equal(factFor(FACT_EVERY * (FACTS.length + 1)), FACTS[0]);
});
