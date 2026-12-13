// Sauvegarde locale versionnée. Toute évolution du format passe par migrate(),
// pour qu'une mise à jour du jeu ne fasse pas perdre la progression.
import { emptyStats } from "./stats.js";

const KEY = "invadoku";
export const SCHEMA = 4;

export const defaultState = () => ({
  schema: SCHEMA,
  level: 1,
  maxLevel: 1,
  bonus: { hint: 6 },
  learning: false, // mode Learning : indices illimités
  lang: null,      // "fr" | "en" ; null = langue du navigateur
  stats: emptyStats(),
  sound: true,
  char: "invader",      // personnage affiché : "invader" | "ghost"
  pro: false,           // achat unique effectué
  learningUsed: 0,      // utilisations gratuites du mode Comprendre (5 max sans Pro)
  mode: "levels",       // "levels" | "daily"
  levelGame: null,      // partie de niveau mise de côté pendant la grille du jour
  daily: { day: null, game: null, done: false, result: null },
  game: null, // { sig, level, cells, err, hearts }
});

export function migrate(raw) {
  if (!raw || typeof raw !== "object") return defaultState();
  const s = { ...defaultState(), ...raw };
  // Conversions, dans l'ordre des schémas :
  // 1 → 2 : le Radar disparaît, ajout du mode Learning.
  // 2 → 3 : ajout des statistiques (vides au départ).
  // 3 → 4 : achat Pro, compteur Comprendre, grille du jour.
  s.schema = SCHEMA;
  s.learning = raw.learning === true;
  s.lang = ["fr", "en"].includes(raw.lang) ? raw.lang : null;
  s.sound = raw.sound !== false;
  s.char = raw.char === "ghost" ? "ghost" : "invader";
  s.pro = raw.pro === true;
  s.learningUsed = Math.max(0, raw.learningUsed | 0);
  s.daily = { ...defaultState().daily, ...(raw.daily || {}) };
  s.mode = raw.mode === "daily" ? "daily" : "levels";
  const st = raw.stats && typeof raw.stats === "object" ? raw.stats : {};
  s.stats = { ...emptyStats(), ...st, streak: { ...emptyStats().streak, ...(st.streak || {}) }, tiers: { ...(st.tiers || {}) } };
  s.level = Math.max(1, s.level | 0);
  s.maxLevel = Math.max(s.level, s.maxLevel | 0);
  s.bonus = { hint: Number.isFinite(raw.bonus?.hint) ? raw.bonus.hint : defaultState().bonus.hint };
  return s;
}

// Sauvegarde de la toute première version (artifact « Invasion Logique ») : indices dans bonus.h.
const LEGACY_KEY = "invasion_logique_v1";
function fromLegacy(old) {
  if (!old || typeof old !== "object") return null;
  return { level: old.level, maxLevel: old.maxLevel, game: old.game || null,
    bonus: { hint: old.bonus?.h ?? 6 } };
}

export function loadState(storage = globalThis.localStorage) {
  try {
    const raw = storage.getItem(KEY);
    if (raw) return migrate(JSON.parse(raw));
    return migrate(fromLegacy(JSON.parse(storage.getItem(LEGACY_KEY))));
  } catch { return defaultState(); }
}

export function saveState(state, storage = globalThis.localStorage) {
  try { storage.setItem(KEY, JSON.stringify(state)); } catch { /* stockage indisponible : on joue sans sauvegarde */ }
}
