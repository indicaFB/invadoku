// Textes de l'interface, en français et en anglais.
// t("clé", { param }) renvoie le texte dans la langue courante ; {param} est remplacé.
// Les textes des indices sont dans hints.js (leur grammaire dépend des cases citées).
export const LANGS = ["fr", "en"];

const STRINGS = {
  fr: {
    "app.description": "Puzzle logique en pixel art : un envahisseur par ligne, colonne et zone.",
    "menu": "Menu", "menu.rules": "Règles", "menu.learning": "Mode Comprendre", "menu.settings": "Réglages", "menu.sound": "Son",
    "hud.lives": "Vies", "hud.found": "Envahisseurs trouvés", "hud.learning": "Comprendre", "hud.progress": "Progression",
    "level.short": "#{n}",
    "diff.label": "Difficulté : {d}", "diff.0": "facile", "diff.1": "moyenne", "diff.2": "difficile", "diff.3": "expert",
    "cell": "Ligne {r}, colonne {c}", "cell.invader": ", envahisseur", "cell.cross": ", croix",
    "hint": "Indice", "hint.self": "Je cherche", "hint.more": "Voir l'explication", "hint.ok": "Compris", "hint.myTurn": "À moi de jouer", "hint.applied": "Bien vu : déduction appliquée.",
    "hint.lookSuffix": "Une déduction s'y cache.", "hint.tip": "À retenir : ",
    "hint.none": "Plus d'indice disponible. L'interrupteur Comprendre les rend illimités.",
    "hint.again": "Touchez Indice pour revoir l'explication",
    "learning.on": "Mode Comprendre activé : indices illimités", "learning.off": "Mode Comprendre désactivé",
    "win.title": "Niveau {n} réussi", "win.perfect": "Sans faute", "win.reward": "+1 Indice", "win.next": "Niveau {n}", "win.stats": "Voir mes stats", "fact.tag": "Bit d'histoire", "stats.back": "Retour",
    "lose.title": "Plus de vies", "lose.text": "Les envahisseurs ont gagné cette manche. La grille reste la même.",
    "lose.retry": "Recommencer le niveau {n}",
    "rules.title": "Règles",
    "rules.1": "Placez un envahisseur par <b>ligne</b>, par <b>colonne</b> et par <b>zone de couleur</b>.",
    "rules.2": "Deux envahisseurs ne se touchent jamais, même en diagonale.",
    "rules.3": "1 tap : pose ou efface une croix. <b>Double tap</b> : envahisseur.",
    "rules.4": "Glissez le doigt pour poser ou retirer des croix en série.",
    "rules.5": "Un envahisseur mal placé coûte une vie. 3 vies par niveau. Sans faute, les envahisseurs explosent.",
    "rules.6": "<b>Indice</b> montre d'abord où regarder, puis le raisonnement pas à pas. Gratuit jusqu'au niveau 10, puis avec Invadoku Pro. <b>Remplir</b> barre les cases bloquées par vos envahisseurs (ligne, colonne, zone, cases voisines).",
    "rules.7": "<b>Comprendre</b> (interrupteur en haut, à côté du numéro) : indices illimités pour apprendre les déductions (5 utilisations gratuites, illimité avec Pro). Le son se coupe dans le menu.",
    "settings.title": "Réglages", "settings.goto": "Aller au niveau (max {n})", "settings.go": "Valider",
    "settings.lang": "Langue", "settings.char": "Personnage", "settings.char.invader": "Envahisseur", "settings.char.ghost": "Fantôme", "settings.proOn": "Activé", "settings.proUnlock": "Débloquer", "settings.proReset": "Réinitialiser les achats (test)", "settings.proResetDone": "Achat Pro remis à zéro", "settings.contact": "Contacter le développeur",
    "settings.reset": "Réinitialiser la progression",
    "settings.confirm": "Tout effacer : niveaux, indices et stats ?", "settings.cancel": "Annuler", "settings.erase": "Effacer",
    "settings.version": "Version {v}",
    "splash.play": "Jouer", "splash.playLevel": "Jouer · Niveau {n}", "splash.tagline": "Un envahisseur par ligne, colonne et zone",
    "splash.lang": "Langue",
    "menu.daily": "Grille du jour", "menu.levels": "Niveaux", "menu.pro": "Invadoku Pro", "menu.proOn": "Pro activé",
    "daily.header": "Jour {d}", "daily.win": "Grille du jour réussie", "daily.share": "Partager mon résultat",
    "daily.back": "Retour aux niveaux", "daily.retry": "Recommencer la grille", "daily.copied": "Résultat copié", "daily.done": "Grille du jour déjà réussie. Nouvelle grille demain.",
    "daily.shareText": "Invadoku · Grille du {d}\n👾 {time} · {errors} · {tries}\n🔥 Série : {streak}",
    "errors.one": "{n} erreur", "errors.other": "{n} erreurs",
    "splash.daily": "Grille du jour",
    "splash.share": "Partager", "share.text": "Invadoku : un puzzle logique en pixel art, gratuit et sans pub. 👾", "share.copied": "Lien copié",
    "splash.install": "Installer", "install.title": "Installer Invadoku",
    "install.lead": "Ajoutez le jeu à votre écran d'accueil : il s'ouvre en plein écran et fonctionne hors ligne.",
    "install.ios": "iPhone et iPad", "install.android": "Android",
    "install.ios.1": "Ouvrez cette page dans <b>Safari</b>.",
    "install.ios.2": "Touchez le bouton <b>Partager</b> (carré avec une flèche vers le haut).",
    "install.ios.3": "Choisissez <b>Sur l'écran d'accueil</b>, puis <b>Ajouter</b>.",
    "install.android.1": "Ouvrez cette page dans <b>Chrome</b>.",
    "install.android.2": "Touchez le menu <b>⋮</b> en haut à droite.",
    "install.android.3": "Choisissez <b>Installer l'application</b> ou <b>Ajouter à l'écran d'accueil</b>, puis <b>Installer</b>.",
    "install.now": "Installer maintenant",
    "pro.title": "Invadoku Pro", "pro.price": "3,99 €",
    "pro.lead.milestone": "Bravo, 10 niveaux réussis ! Le jeu continue gratuitement et sans pub. Pro débloque les indices et le mode Comprendre.",
    "pro.lead.hint": "À partir du niveau 11, les indices sont réservés à Pro. Vous pouvez continuer à jouer sans.",
    "pro.lead.learning": "Vos 5 utilisations gratuites du mode Comprendre sont épuisées.",
    "pro.lead.menu": "Un seul achat, pour toujours.",
    "pro.b1": "Indices à tous les niveaux", "pro.b2": "Mode Comprendre illimité", "pro.b3": "Toujours sans pub ni compte", "pro.b4": "Achat unique, valable pour toujours",
    "pro.buy": "Débloquer · {price}", "pro.restore": "Restaurer mes achats", "pro.later": "Plus tard",
    "pro.thanks": "Merci ! Invadoku Pro est activé.", "pro.restoreNone": "Aucun achat à restaurer.",
    "pro.simulated": "Version web : achat simulé, aucun paiement.", "pro.active": "Invadoku Pro est activé. Merci !",
    "learnLeft.one": "Mode Comprendre : {n} utilisation gratuite restante", "learnLeft.other": "Mode Comprendre : {n} utilisations gratuites restantes",
    "hint.locked": "Indices réservés à Pro",
    "fill": "Remplir", "fill.none": "Rien à remplir : posez d'abord un envahisseur", "fill.done": "Toutes les cases bloquées sont déjà barrées",
    "reset": "Recommencer", "reset.confirm": "Touchez encore pour effacer la grille", "reset.empty": "La grille est déjà vide",
    "menu.stats": "Stats",
    "stats.title": "Stats", "stats.empty": "Réussissez une grille pour lancer vos stats. Elles comptent à partir de cette version.",
    "stats.streak": "Série", "stats.best": "Record : {v}", "stats.found": "Envahisseurs trouvés",
    "stats.attempts": "Essais par grille", "stats.solved": "Grilles réussies", "stats.perfect": "Sans faute : {v}",
    "stats.hints": "Indices par grille",
    "stats.byDiff": "Par difficulté", "stats.diff": "Difficulté", "stats.avg": "Essais", "stats.avgHints": "Indices", "stats.time": "Temps moy.", "stats.count": "Grilles",
    "stats.errors.one": "Erreurs / dernière grille", "stats.errors.other": "Erreurs / {n} grilles", "stats.errorsHint": "1 barre = 1 grille.",
    "days.one": "{n} jour", "days.other": "{n} jours", "tries.one": "{n} essai", "tries.other": "{n} essais",
    "win.summary": "Série : {streak} · {time} · {tries}",
    "win.better": "Moyenne améliorée : {list}", "better.attempts": "essais", "better.hints": "indices", "better.time": "temps",
  },
  en: {
    "app.description": "Pixel-art logic puzzle: one invader per row, column and zone.",
    "menu": "Menu", "menu.rules": "Rules", "menu.learning": "Learning mode", "menu.settings": "Settings", "menu.sound": "Sound",
    "hud.lives": "Lives", "hud.found": "Invaders found", "hud.learning": "Learning", "hud.progress": "Progress",
    "level.short": "#{n}",
    "diff.label": "Difficulty: {d}", "diff.0": "easy", "diff.1": "medium", "diff.2": "hard", "diff.3": "expert",
    "cell": "Row {r}, column {c}", "cell.invader": ", invader", "cell.cross": ", cross",
    "hint": "Hint", "hint.self": "Let me look", "hint.more": "Show the reasoning", "hint.ok": "Got it", "hint.myTurn": "My turn", "hint.applied": "Well spotted: deduction applied.",
    "hint.lookSuffix": "There is a deduction hidden there.", "hint.tip": "Remember: ",
    "hint.none": "No hints left. The Learning switch makes them unlimited.",
    "hint.again": "Tap Hint to see the reasoning again",
    "learning.on": "Learning mode on: unlimited hints", "learning.off": "Learning mode off",
    "win.title": "Level {n} complete", "win.perfect": "Flawless", "win.reward": "+1 Hint", "win.next": "Level {n}", "win.stats": "See my stats", "fact.tag": "History bit", "stats.back": "Back",
    "lose.title": "Out of lives", "lose.text": "The invaders won this round. The grid stays the same.",
    "lose.retry": "Retry level {n}",
    "rules.title": "Rules",
    "rules.1": "Place one invader in each <b>row</b>, each <b>column</b> and each <b>colour zone</b>.",
    "rules.2": "Two invaders never touch, not even diagonally.",
    "rules.3": "Tap: add or remove a cross. <b>Double tap</b>: invader.",
    "rules.4": "Drag your finger to add or remove several crosses.",
    "rules.5": "A misplaced invader costs a life. 3 lives per level. Flawless levels make the invaders explode.",
    "rules.6": "<b>Hint</b> first shows where to look, then the reasoning step by step. Free up to level 10, then with Invadoku Pro. <b>Fill</b> crosses out the cells blocked by your invaders (row, column, zone, neighbouring cells).",
    "rules.7": "<b>Learning</b> (switch at the top, next to the level number): unlimited hints to learn the deductions (5 free uses, unlimited with Pro). Sound can be turned off in the menu.",
    "settings.title": "Settings", "settings.goto": "Go to level (max {n})", "settings.go": "Go",
    "settings.lang": "Language", "settings.char": "Character", "settings.char.invader": "Invader", "settings.char.ghost": "Ghost", "settings.proOn": "Active", "settings.proUnlock": "Unlock", "settings.proReset": "Reset purchases (test)", "settings.proResetDone": "Pro purchase reset", "settings.contact": "Contact the developer",
    "settings.reset": "Reset progress",
    "settings.confirm": "Erase everything: levels, hints and stats?", "settings.cancel": "Cancel", "settings.erase": "Erase",
    "settings.version": "Version {v}",
    "splash.play": "Play", "splash.playLevel": "Play · Level {n}", "splash.tagline": "One invader per row, column and zone",
    "splash.lang": "Language",
    "menu.daily": "Daily grid", "menu.levels": "Levels", "menu.pro": "Invadoku Pro", "menu.proOn": "Pro active",
    "daily.header": "Day {d}", "daily.win": "Daily grid complete", "daily.share": "Share my result",
    "daily.back": "Back to levels", "daily.retry": "Retry the grid", "daily.copied": "Result copied", "daily.done": "Today's grid is already done. New grid tomorrow.",
    "daily.shareText": "Invadoku · Daily grid {d}\n👾 {time} · {errors} · {tries}\n🔥 Streak: {streak}",
    "errors.one": "{n} mistake", "errors.other": "{n} mistakes",
    "splash.daily": "Daily grid",
    "splash.share": "Share", "share.text": "Invadoku: a pixel art logic puzzle, free and ad-free. 👾", "share.copied": "Link copied",
    "splash.install": "Install", "install.title": "Install Invadoku",
    "install.lead": "Add the game to your home screen: it opens full screen and works offline.",
    "install.ios": "iPhone and iPad", "install.android": "Android",
    "install.ios.1": "Open this page in <b>Safari</b>.",
    "install.ios.2": "Tap the <b>Share</b> button (square with an arrow pointing up).",
    "install.ios.3": "Choose <b>Add to Home Screen</b>, then <b>Add</b>.",
    "install.android.1": "Open this page in <b>Chrome</b>.",
    "install.android.2": "Tap the <b>⋮</b> menu at the top right.",
    "install.android.3": "Choose <b>Install app</b> or <b>Add to Home screen</b>, then <b>Install</b>.",
    "install.now": "Install now",
    "pro.title": "Invadoku Pro", "pro.price": "$3.99",
    "pro.lead.milestone": "Well done, 10 levels complete! The game stays free and ad-free. Pro unlocks hints and Learning mode.",
    "pro.lead.hint": "From level 11, hints are part of Pro. You can keep playing without them.",
    "pro.lead.learning": "Your 5 free uses of Learning mode are used up.",
    "pro.lead.menu": "One purchase, forever.",
    "pro.b1": "Hints at every level", "pro.b2": "Unlimited Learning mode", "pro.b3": "Always ad-free, no account", "pro.b4": "One-time purchase, yours forever",
    "pro.buy": "Unlock · {price}", "pro.restore": "Restore purchases", "pro.later": "Not now",
    "pro.thanks": "Thank you! Invadoku Pro is active.", "pro.restoreNone": "No purchase to restore.",
    "pro.simulated": "Web version: simulated purchase, no payment.", "pro.active": "Invadoku Pro is active. Thank you!",
    "learnLeft.one": "Learning mode: {n} free use left", "learnLeft.other": "Learning mode: {n} free uses left",
    "hint.locked": "Hints are part of Pro",
    "fill": "Fill", "fill.none": "Nothing to fill: place an invader first", "fill.done": "All blocked cells are already crossed",
    "reset": "Restart", "reset.confirm": "Tap again to clear the grid", "reset.empty": "The grid is already empty",
    "menu.stats": "Stats",
    "stats.title": "Stats", "stats.empty": "Complete a grid to start your stats. They count from this version on.",
    "stats.streak": "Streak", "stats.best": "Best: {v}", "stats.found": "Invaders found",
    "stats.attempts": "Attempts per grid", "stats.solved": "Grids completed", "stats.perfect": "Flawless: {v}",
    "stats.hints": "Hints per grid",
    "stats.byDiff": "By difficulty", "stats.diff": "Difficulty", "stats.avg": "Attempts", "stats.avgHints": "Hints", "stats.time": "Avg time", "stats.count": "Grids",
    "stats.errors.one": "Mistakes / last grid", "stats.errors.other": "Mistakes / {n} grids", "stats.errorsHint": "1 bar = 1 grid.",
    "days.one": "{n} day", "days.other": "{n} days", "tries.one": "{n} attempt", "tries.other": "{n} attempts",
    "win.summary": "Streak: {streak} · {time} · {tries}",
    "win.better": "Average improved: {list}", "better.attempts": "attempts", "better.hints": "hints", "better.time": "time",
  },
};

let current = "fr";
export const getLang = () => current;
export function setLang(lang) {
  current = LANGS.includes(lang) ? lang : "fr";
  if (globalThis.document) document.documentElement.lang = current;
}
export function detectLang() {
  const nav = (globalThis.navigator?.language || "fr").toLowerCase();
  return nav.startsWith("fr") ? "fr" : "en";
}

// Pluriel : clés « x.one » et « x.other ».
// Français : 0 et 1 au singulier ; anglais : 1 seulement.
export const tn = (key, n) => t(`${key}.${(current === "fr" ? n < 2 : n === 1) ? "one" : "other"}`, { n });
export const fmt = (v, digits = 1) => new Intl.NumberFormat(current, { maximumFractionDigits: digits }).format(v);
export const pct = v => new Intl.NumberFormat(current, { style: "percent", maximumFractionDigits: 0 }).format(v);

export function t(key, params = {}) {
  const s = STRINGS[current][key] ?? STRINGS.fr[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => (k in params ? params[k] : `{${k}}`));
}

// Applique les traductions aux éléments marqués data-i18n (texte) ou data-i18n-aria (aria-label).
export function translatePage(root = document) {
  root.querySelectorAll("[data-i18n]").forEach(el => {
    // garde les icônes : remplace seulement le nœud texte
    const node = [...el.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
    if (node) node.textContent = t(el.dataset.i18n); else el.append(t(el.dataset.i18n));
  });
  root.querySelectorAll("[data-i18n-aria]").forEach(el => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
}

export const STRING_KEYS = Object.fromEntries(LANGS.map(l => [l, Object.keys(STRINGS[l])]));
