// Sprites pixel art, dessinés en SVG (un <rect> par pixel).
export const INVADER_PIXELS = ["...XXX...", ".XXXXXXX.", "XXXXXXXXX", "XX.XXX.XX", "XXXXXXXXX", "..X.X.X..", ".X.X.X.X.", "X.X...X.X"];
// Fantôme à traîne (dessin original), second personnage au choix dans Réglages.
const GHOST_PIXELS = ["..XXXX...", ".XXXXXX..", "XX.XX.XX.", "XX.XX.XX.", "XXXXXXXX.", "XXX..XXX.", ".XXXXXXXX", "..XXXXXXX", "....XXXX."];
// Petite animation des personnages, en boucle longue (keyframes dans style.css). Même grille que le dessin :
// une lettre sur un pixel vide l'allume pendant l'animation, sur un pixel plein elle l'éteint.
const CHAR_ANIM = {
  // Pas de danse : les pieds se resserrent (s) et les pointes s'effacent (t), deux fois de suite.
  invader: [".........", ".........", ".........", ".........", ".........", ".........", ".........", "tst...tst"],
  // Clin d'yeux : la paupière descend (a) puis ferme l'œil (b).
  ghost: [".........", ".........", "..a..a...", "..b..b...", ".........", ".........", ".........", ".........", "........."],
};
const CROSS_PIXELS = ["XX.....XX", "XXX...XXX", ".XXX.XXX.", "..XXXXX..", "...XXX...", "..XXXXX..", ".XXX.XXX.", "XXX...XXX", "XX.....XX"];
const HEART_PIXELS = [".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."];
const ICONS = {
  menu: ["XXXXXXX", ".......", "XXXXXXX", ".......", "XXXXXXX"],
  info: [".XXXXX.", "XX.X.XX", "XXXXXXX", "XX..XXX", "XXX.XXX", "XXX.XXX", ".XXXXX."],
  gear: ["..X.X..", ".XXXXX.", "XXX.XXX", "XX...XX", "XXX.XXX", ".XXXXX.", "..X.X.."],
  chart: ["......X", "....X.X", "..X.X.X", "X.X.X.X", "X.X.X.X", "XXXXXXX"],
  sound: ["...X...", "..XX.X.", "XXXX..X", "XXXX..X", "XXXX..X", "..XX.X.", "...X..."],
  lock: ["..XXX..", ".X...X.", ".X...X.", "XXXXXXX", "XXX.XXX", "XXX.XXX", "XXXXXXX"],
  reset: ["..XXX.X", ".X...XX", "X...XXX", "X......", "X.....X", ".X...X.", "..XXX.."],
  sun: ["...X...", ".X.X.X.", "..XXX..", "XXXXXXX", "..XXX..", ".X.X.X.", "...X..."],
  star: ["...X...", "..XXX..", "XXXXXXX", ".XXXXX.", ".XX.XX.", "X.....X"],
  learn: ["XXX.XXX", "X.XXX.X", "X..X..X", "X..X..X", "X..X..X", "XXXXXXX"],
  install: ["...X...", "...X...", ".X.X.X.", "..XXX..", "...X...", ".......", "XXXXXXX"],
  share: ["........XXX", "........XXX", "......XXXXX", "....XX.....", "XXXX.......", "XXX........", "XXXX.......", "....XX.....", "......XXXXX", "........XXX", "........XXX"],
  fill: ["X.X.X.X", ".X...X.", "X.X.X.X", ".......", "X.X.X.X", ".X...X.", "X.X.X.X"],
  bulb: ["...XXXX...", "..X....X..", ".X..X...X.", ".X.X....X.", ".X......X.", "..X....X..", "...X..X...", "...XXXX...", "..........", "...XXXX...", "....XX...."],
};

// Dessin centré dans un carré côté = max(largeur, hauteur).
function pixelSVG(rows, { cls = "", fill = "currentColor", anim } = {}) {
  const w = rows[0].length, h = rows.length, m = Math.max(w, h);
  let r = "";
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    const k = anim ? anim[y][x] : ".";
    if (k !== ".") r += `<rect class="px-${k}" x="${x + (m - w) / 2}" y="${y + (m - h) / 2}" width="1.02" height="1.02"/>`;
    else if (ch === "X") r += `<rect x="${x + (m - w) / 2}" y="${y + (m - h) / 2}" width="1.02" height="1.02"/>`;
  }));
  return `<svg${cls ? ` class="${cls}"` : ""} viewBox="0 0 ${m} ${m}" fill="${fill}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
}

// Personnages jouables : même règle, seul le dessin change.
export const CHARS = ["invader", "ghost"];
const CHAR_SVG = {
  invader: pixelSVG(INVADER_PIXELS, { anim: CHAR_ANIM.invader }),
  ghost: pixelSVG(GHOST_PIXELS, { anim: CHAR_ANIM.ghost }),
};
export const charSVG = name => CHAR_SVG[name] || CHAR_SVG.invader;
export const CROSS_SVG = pixelSVG(CROSS_PIXELS, { cls: "x" });
export const HEART_SVG = pixelSVG(HEART_PIXELS, { fill: "var(--danger)" });
export const iconSVG = name => pixelSVG(ICONS[name]);

// Jauge de difficulté : 3 barres pixel, `tier`+1 allumées, couleur selon le palier.
export const DIFF_COLORS = ["#5FD068", "#FFA53D", "#FF5A6E", "#000000"];
export function difficultySVG(tier) {
  const bars = [[0, 3], [3, 5], [6, 7]]; // [x, hauteur] dans une grille 8×7
  // Palier noir (expert) : barres noires pleines sur une pastille claire, pour ressortir sur le fond sombre.
  if (tier >= 3) return `<svg viewBox="-1.5 -1.5 11 10" shape-rendering="crispEdges" aria-hidden="true"><rect x="-1.5" y="-1.5" width="11" height="10" rx="1.5" fill="var(--fg)" shape-rendering="auto"/>${
    bars.map(([x, h]) => `<rect x="${x}" y="${7 - h}" width="2" height="${h}" fill="#000"/>`).join("")}</svg>`;
  const r = bars.map(([x, h], k) =>
    `<rect x="${x}" y="${7 - h}" width="2" height="${h}" fill="${k <= tier ? DIFF_COLORS[tier] : "var(--line)"}"/>`).join("");
  return `<svg viewBox="0 0 8 7" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
}

// Remplace chaque <span data-pix="nom"> par son icône.
export function hydrateIcons(root = document) {
  root.querySelectorAll("[data-pix]").forEach(el => { el.outerHTML = iconSVG(el.dataset.pix); });
}
