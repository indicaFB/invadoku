import { test } from "node:test";
import assert from "node:assert/strict";
import { loadState as load, saveState as save, migrate, defaultState, SCHEMA } from "../js/storage.js";

const memory = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

test("sans sauvegarde : état de départ", () => {
  assert.deepEqual(load(memory()), defaultState());
});

test("anciennes sauvegardes : stats vides ajoutées", () => {
  const m = migrate({ schema: 2, level: 5, bonus: { hint: 3 } });
  assert.equal(m.stats.solved, 0);
  assert.equal(m.stats.streak.best, 0);
});

test("sauvegarde puis relecture", () => {
  const st = memory(), s = defaultState();
  s.level = 12; s.maxLevel = 14; s.bonus.hint = 2; s.learning = false;
  save(s, st);
  assert.deepEqual(load(st), s);
});

test("données abîmées ou incomplètes : on repart proprement", () => {
  const st = memory();
  st.setItem("invadoku", "{pas du json");
  assert.deepEqual(load(st), defaultState());
  const m = migrate({ schema: 1, level: 7, bonus: { radar: 1 } });
  assert.equal(m.schema, SCHEMA);
  assert.equal(m.maxLevel, 7);
  assert.deepEqual(m.bonus, { hint: 6 }, "le Radar disparaît");
  assert.equal(m.learning, true);
});

test("stockage indisponible : pas d'erreur", () => {
  const broken = { getItem() { throw new Error("bloqué"); }, setItem() { throw new Error("bloqué"); } };
  assert.deepEqual(load(broken), defaultState());
  assert.doesNotThrow(() => save(defaultState(), broken));
});

test("reprend la sauvegarde de la première version", () => {
  const st = memory();
  st.setItem("invasion_logique_v1", JSON.stringify({ level: 9, maxLevel: 9, bonus: { s: 12, h: 7, g: 1 }, game: null }));
  const s = load(st);
  assert.equal(s.level, 9);
  assert.deepEqual(s.bonus, { hint: 7 });
});

test("schéma 4 → 5 : Comprendre activé, données d'achat retirées, choix du joueur gardé ensuite", () => {
  const m = migrate({ schema: 4, level: 30, learning: false, learningUsed: 5, pro: false, proDefault: true });
  assert.equal(m.learning, true);
  assert.equal(m.level, 30);
  for (const k of ["pro", "proDefault", "learningUsed"]) assert.equal(k in m, false, k);
  assert.equal(migrate({ ...m, learning: false }).learning, false);
});
