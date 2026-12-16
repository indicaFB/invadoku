// Version Pro : achat unique dans l'app.
//   Sans achat : niveaux 1 à 10 avec indices ; ensuite on continue à jouer, mais sans indice.
//                Mode Comprendre : 5 utilisations au total (en plus des indices gagnés).
//   Avec Pro   : indices à tous les niveaux, mode Comprendre illimité. Jamais de pub, dans aucun cas.
export const FREE_LEVELS = 10;

// God mode (tests) : sur l'écran d'accueil, toucher dans l'ordre les 4 envahisseurs de la mini-grille
// (haut → bas) en moins de 4 s active ou désactive Pro sans payer.
// À METTRE À false POUR LES BUILDS ENVOYÉS AUX STORES (Apple refuse les fonctions cachées, règle 2.3.1).
export const DEV_UNLOCK = true;
export const GOD_SEQUENCE = [1, 7, 8, 14]; // cases de la mini-grille 4×4 qui portent un envahisseur
export const GOD_WINDOW = 4000;

// Suit la séquence ; renvoie true quand elle vient d'être complétée.
export function godTracker() {
  let k = 0, start = 0;
  return (cell, now = Date.now()) => {
    if (k > 0 && now - start > GOD_WINDOW) k = 0;
    if (cell === GOD_SEQUENCE[k]) {
      if (k === 0) start = now;
      k++;
      if (k === GOD_SEQUENCE.length) { k = 0; return true; }
    } else k = cell === GOD_SEQUENCE[0] ? (start = now, 1) : 0;
    return false;
  };
}

// Version de test (DEV_UNLOCK) : Pro est activé d'office, une seule fois par appareil, pour que les
// testeurs aient tout sans connaître le god mode. Le god mode et « Réinitialiser les achats » le coupent
// ensuite durablement. Renvoie true si l'état a changé. Sans effet dans les apps des stores.
export function applyTestDefault(s, dev = DEV_UNLOCK) {
  if (!dev || s.proDefault) return false;
  s.pro = true; s.proDefault = true;
  return true;
}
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
