// Version Pro : achat unique dans l'app.
//   Sans achat : niveaux 1 à 10 avec indices ; ensuite on continue à jouer, mais sans indice.
//                Mode Comprendre : 5 utilisations au total (en plus des indices gagnés).
//   Avec Pro   : indices à tous les niveaux, mode Comprendre illimité. Jamais de pub, dans aucun cas.
export const FREE_LEVELS = 10;
export const FREE_LEARNING = 5;

// Niveau de référence pour les droits : le niveau joué, ou le niveau atteint pendant la grille du jour.
const refLevel = s => (s.mode === "daily" ? s.maxLevel : s.level);

export const hintsLocked = s => !s.pro && refLevel(s) > FREE_LEVELS;
export const learningLeft = s => (s.pro ? Infinity : Math.max(0, FREE_LEARNING - (s.learningUsed || 0)));

// Décision au moment de demander un indice.
//   "locked"   : indices réservés à Pro (après le niveau 10)
//   "learning" : gratuit (mode Comprendre) ; consume = compte une utilisation gratuite
//   "stock"    : prend un indice dans la réserve
//   "empty"    : réserve vide
//   "learningOut" : mode Comprendre épuisé sans Pro
export function hintDecision(s) {
  if (hintsLocked(s)) return { kind: "locked" };
  if (s.learning) {
    if (s.pro) return { kind: "learning", consume: false };
    return learningLeft(s) > 0 ? { kind: "learning", consume: true } : { kind: "learningOut" };
  }
  return s.bonus.hint > 0 ? { kind: "stock" } : { kind: "empty" };
}

// Accès au magasin. Version web : achat simulé, sans paiement.
// À l'emballage (Capacitor), remplacer par le module d'achat de l'App Store et de Google Play
// (produit non consommable « invadoku_pro »), sans changer cette interface.
export const PRODUCT_ID = "invadoku_pro";
export const store = {
  simulated: true,
  async purchase() { return { ok: true }; },
  async restore() { return { ok: true, owned: false }; },
};
