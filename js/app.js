// Interface du jeu : rendu, gestes, bonus, fenêtres, écran d'accueil.
import { puzzleFor, dailyPuzzle, diffTier } from "./levels.js";
import { EMPTY, CROSS, LOCKED, INVADER, isSolution, isComplete, rowOf, colOf, attacks, blockedCells } from "./rules.js";
import { findHint } from "./hints.js";
import { charSVG, CHARS, CROSS_SVG, HEART_SVG, hydrateIcons, difficultySVG, iconSVG } from "./sprites.js";
import { loadState, saveState, defaultState } from "./storage.js";
import { explode } from "./fx.js";
import { play, setSoundEnabled } from "./sound.js";
import { t, tn, fmt, pct, setLang, getLang, detectLang, translatePage } from "./i18n.js";
import { newRun, recordWin, improved, summary, formatTime, currentStreak, dayKey, HISTORY } from "./stats.js";
import { factFor } from "./facts.js";
import { hintDecision, hintsLocked, learningLeft, FREE_LEVELS, store, DEV_UNLOCK, godTracker, applyTestDefault } from "./pro.js";

const $ = id => document.getElementById(id);
const grid = $("grid");
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

let S = loadState();
if (applyTestDefault(S)) saveState(S);
let P = null;          // grille courante { n, reg, sol, score, level }
let cellEls = [];
const save = () => { tickTime(); saveState(S); checkFollow(); };

/* ---------- Partie ---------- */
// Partie en cours : un niveau, ou la grille du jour (S.mode). gameKey() identifie la grille jouée.
const isDaily = () => S.mode === "daily";
const gameKey = () => (isDaily() ? `daily-${S.daily.day}` : S.level);
// retry : même grille, nouvel essai (les compteurs de la grille sont conservés).
function newGame({ retry = false } = {}) {
  const run = retry && S.game?.run ? { ...S.game.run, attempts: S.game.run.attempts + 1 } : newRun();
  S.game = { sig: P.reg.join(""), level: gameKey(), cells: new Array(P.n * P.n).fill(EMPTY), err: [], hearts: 3, run };
  save();
}

// Temps de jeu actif : page visible, écran d'accueil fermé, et un geste il y a moins de 90 s.
const timer = { running: false, last: 0, lastInput: 0 };
function tickTime() {
  const now = Date.now();
  if (timer.running && S.game?.run && now - timer.lastInput < 90000) S.game.run.ms += Math.min(now - timer.last, 90000);
  timer.last = now;
}
function startTimer() { timer.running = true; timer.last = timer.lastInput = Date.now(); keepAwake(true); }
document.addEventListener("visibilitychange", () => {
  tickTime();
  timer.running = !document.hidden && $("splash").hidden;
  save();
  keepAwake(true);
});
document.addEventListener("pointerdown", () => { tickTime(); timer.lastInput = Date.now(); keepAwake(true); }, true);
setInterval(() => { tickTime(); keepAwake(); }, 5000);

// Écran maintenu allumé pendant la partie. Après 10 min sans geste, la veille normale du téléphone reprend.
// Le système coupe le verrou quand la page est masquée : il est redemandé au retour.
const AWAKE_IDLE = 10 * 60000;
const awake = { lock: null, pending: false, last: 0 };
async function keepAwake(active = false) {
  if (active) awake.last = Date.now();
  const wanted = () => timer.running && !document.hidden && Date.now() - awake.last < AWAKE_IDLE;
  if (!wanted()) { awake.lock?.release().catch(() => {}); awake.lock = null; return; }
  if (!navigator.wakeLock || awake.pending || (awake.lock && !awake.lock.released)) return;
  awake.pending = true;
  try {
    awake.lock = await navigator.wakeLock.request("screen");
  } catch { /* refusé (économie d'énergie, par exemple) : nouvel essai au prochain passage */ }
  awake.pending = false;
  if (!wanted()) keepAwake();
}

function startLevel(level, { animate = true } = {}) {
  clearHint();
  followHint = null;
  if (isDaily()) leaveDaily();
  S.level = level;
  P = puzzleFor(level);
  if (!S.game || S.game.level !== level || S.game.sig !== P.reg.join("")) newGame();
  S.game.run ||= newRun(); // partie commencée avant les stats
  build();
  render();
  if (animate) reveal();
}

// Construction de la grille : les cases apparaissent en vague diagonale depuis le coin haut gauche.
const REVEAL_STEP = 45, REVEAL_CELL = 420; // ms entre deux diagonales, durée d'une case
let revealTimer;
function reveal() {
  if (reducedMotion()) return;
  cellEls.forEach((d, i) => d.style.setProperty("--d", `${(rowOf(P, i) + colOf(P, i)) * REVEAL_STEP}ms`));
  grid.classList.remove("reveal");
  void grid.offsetWidth; // relance l'animation
  grid.classList.add("reveal");
  clearTimeout(revealTimer);
  revealTimer = setTimeout(() => grid.classList.remove("reveal"), (2 * P.n - 2) * REVEAL_STEP + REVEAL_CELL + 50);
}

/* ---------- Rendu ---------- */
function build() {
  const n = P.n;
  grid.style.gridTemplateColumns = `repeat(${n},minmax(0,1fr))`;
  grid.style.gridTemplateRows = `repeat(${n},minmax(0,1fr))`;
  grid.style.gap = n >= 9 ? "3px" : "4px";
  grid.innerHTML = "";
  grid.classList.remove("won");
  cellEls = P.reg.map((g, i) => {
    const d = document.createElement("div");
    d.className = "cell";
    d.dataset.i = i;
    d.style.setProperty("--rc", `var(--r${g + 1})`);
    d.setAttribute("role", "button");
    grid.appendChild(d);
    return d;
  });
  $("counter").innerHTML = charSVG(S.char).repeat(n);
  $("diff").innerHTML = difficultySVG(diffTier(P.score));
  renderHeader();
}

function renderHeader() {
  if (isDaily()) $("lvl").innerHTML = `${iconSVG("sun")}<span>${shortDate(S.daily.day)}</span>`;
  else $("lvl").textContent = t("level.short", { n: S.level });
  $("lvl").setAttribute("aria-label", isDaily() ? t("daily.header", { d: shortDate(S.daily.day) }) : $("lvl").textContent);
  $("btnDaily").hidden = isDaily();
  $("btnLevels").hidden = !isDaily();
  const label = t("diff.label", { d: t(`diff.${diffTier(P.score)}`) });
  $("diff").title = label;
  $("diff").setAttribute("aria-label", label);
}

function renderCell(i) {
  const s = S.game.cells[i], d = cellEls[i];
  const err = S.game.err.includes(i);
  d.className = "cell" + (s === INVADER ? " inv" : "") + (s === LOCKED ? " auto" : "") + (err ? " err" : "");
  d.innerHTML = s === INVADER ? charSVG(S.char) : s === CROSS || s === LOCKED ? CROSS_SVG : "";
  d.setAttribute("aria-label", t("cell", { r: rowOf(P, i) + 1, c: colOf(P, i) + 1 }) +
    (s === INVADER ? t("cell.invader") : s ? t("cell.cross") : ""));
}

function render() { P.reg.forEach((_, i) => renderCell(i)); renderHUD(); }

// Ligne de progression en bas du HUD. Mettre à false pour la masquer.
const SHOW_PROGRESS = true;

// Ne compte que ce que le jeu a vérifié : envahisseurs trouvés (toujours justes),
// cases que les règles excluent autour d'eux (ligne, colonne, zone, voisines)
// et croix verrouillées après une erreur. Les croix du joueur ne comptent pas,
// sinon le curseur révélerait si une case cache un envahisseur.
function renderProgress() {
  const el = $("progress");
  el.hidden = !SHOW_PROGRESS;
  el.parentElement.classList.toggle("has-progress", SHOW_PROGRESS);
  if (!SHOW_PROGRESS) return;
  const cells = S.game.cells;
  const found = [];
  cells.forEach((s, i) => { if (s === INVADER) found.push(i); });
  const ok = cells.filter((s, i) => s === INVADER || s === LOCKED || found.some(q => attacks(P, q, i))).length;
  const pct = Math.round(ok / cells.length * 100);
  el.style.setProperty("--p", pct + "%");
  el.setAttribute("aria-valuenow", String(pct));
}

function renderHUD() {
  const h = S.game.hearts;
  $("hearts").innerHTML = HEART_SVG.repeat(3);
  [...$("hearts").children].forEach((el, k) => { if (k >= h) el.classList.add("lost"); });
  const placed = S.game.cells.filter(s => s === INVADER).length;
  [...$("counter").children].forEach((el, k) => el.classList.toggle("off", k >= placed));
  renderProgress();
  const locked = hintsLocked(S), left = learningLeft(S);
  $("cHint").innerHTML = locked ? iconSVG("lock") : S.learning ? (left === Infinity ? "∞" : String(left)) : String(S.bonus.hint);
  $("bHint").classList.toggle("locked", locked);
  $("bHint").classList.toggle("empty", !locked && (S.learning ? left === 0 : !S.bonus.hint));
  $("bHint").setAttribute("aria-label", locked ? t("hint.locked") : t("hint"));
  $("proLabel").textContent = t(S.pro ? "menu.proOn" : "menu.pro");
  $("btnLearning").setAttribute("aria-checked", String(S.learning));
  $("soundState").textContent = S.sound ? "ON" : "OFF";
  $("soundState").classList.toggle("on", S.sound);
  $("btnSound").setAttribute("aria-checked", String(S.sound));
}

let toastTimer;
function toast(msg) {
  const t = $("toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2000);
}

/* ---------- Coups ---------- */
function place(i) {
  const G = S.game;
  play("found");
  G.cells[i] = INVADER;
  G.err = G.err.filter(e => e !== i);
  renderCell(i); renderHUD(); save();
  flashCollected(G.cells.filter(s => s === INVADER).length - 1);
  if (isComplete(P, G.cells)) setTimeout(win, 350 + autoCross());
}

// Grille gagnée : les cases encore vides se barrent toutes seules, en cascade.
// Renvoie la durée de la cascade (ms) pour décaler l'écran de victoire.
const CASCADE_STEP = 18, CASCADE_MAX = 450;
function autoCross() {
  const empty = [];
  S.game.cells.forEach((s, i) => { if (s === EMPTY) empty.push(i); });
  return crossCascade(empty);
}

// Barre une liste de cases vides en cascade (flash sur chacune). Renvoie la durée (ms).
function crossCascade(list) {
  const G = S.game;
  if (!list.length) return 0;
  const cross = i => {
    if (S.game !== G || G.cells[i] !== EMPTY) return; // partie quittée ou case touchée entre-temps
    G.cells[i] = CROSS;
    renderCell(i);
    const d = cellEls[i];
    d.classList.remove("tap"); void d.offsetWidth; d.classList.add("tap");
  };
  if (reducedMotion()) { list.forEach(cross); return 0; }
  const step = Math.min(CASCADE_STEP, CASCADE_MAX / list.length);
  play("cross");
  list.forEach((i, k) => setTimeout(() => cross(i), k * step));
  return Math.round(list.length * step);
}

// Flash blanc sur l'envahisseur qui s'allume dans la barre du haut.
function flashCollected(k) {
  const el = $("counter").children[k];
  if (!el || reducedMotion()) return;
  el.classList.remove("got");
  void el.getBoundingClientRect(); // relance l'animation
  el.classList.add("got");
  el.addEventListener("animationend", () => el.classList.remove("got"), { once: true });
}

function attempt(i) {
  const G = S.game;
  if (G.hearts <= 0) return;
  if (isSolution(P, i)) { S.stats.invadersFound++; place(i); return; }
  G.run.errors++;
  play("error");
  G.hearts--;
  G.cells[i] = LOCKED;
  G.err.push(i);
  renderCell(i); renderHUD();
  $("hearts").children[G.hearts]?.classList.add("hit");
  try { navigator.vibrate?.(60); } catch { /* pas de vibreur */ }
  save();
  if (G.hearts === 0) setTimeout(lose, 500);
}

// Change l'état d'une case avec un petit flash.
function setCell(i, state) {
  S.game.cells[i] = state;
  play(state === CROSS ? "cross" : "erase");
  renderCell(i);
  const d = cellEls[i];
  d.classList.remove("tap"); void d.offsetWidth; d.classList.add("tap");
  d.addEventListener("animationend", () => d.classList.remove("tap"), { once: true });
}

// 1 tap : pose ou efface une croix. Double tap (< 300 ms, même case) : envahisseur.
// Le 1er tap s'affiche tout de suite ; au 2e, la case reprend son état d'avant puis l'envahisseur est tenté.
const DOUBLE_TAP = 300;
let lastTap = null;
function tap(i) {
  const s = S.game.cells[i], now = performance.now();
  if (lastTap && lastTap.i === i && now - lastTap.t < DOUBLE_TAP) {
    const prev = lastTap.prev;
    lastTap = null;
    if (prev === EMPTY || prev === CROSS) { S.game.cells[i] = prev; attempt(i); }
    return;
  }
  lastTap = { i, t: now, prev: s };
  if (s === EMPTY) { setCell(i, CROSS); save(); }
  else if (s === CROSS) { setCell(i, EMPTY); save(); }
  else if (s === LOCKED) {
    play("deny");
    const d = cellEls[i];
    d.classList.remove("err"); void d.offsetWidth; d.classList.add("err");
    setTimeout(() => renderCell(i), 400);
  }
}

// Glisser : poser (depuis une case vide) ou retirer (depuis une croix) des croix en série.
let drag = null;
function cellAt(x, y) {
  const c = document.elementFromPoint(x, y)?.closest(".cell");
  return c && grid.contains(c) ? +c.dataset.i : null;
}
grid.addEventListener("pointerdown", e => {
  if (grid.classList.contains("has-focus") || !$("explain").hidden) clearHint();
  const i = cellAt(e.clientX, e.clientY);
  if (i === null || S.game.hearts <= 0) return;
  const s = S.game.cells[i];
  drag = { start: i, last: i, moved: false, mode: s === EMPTY ? "paint" : s === CROSS ? "erase" : null };
  grid.setPointerCapture(e.pointerId);
});
grid.addEventListener("pointermove", e => {
  if (!drag || !drag.mode) return;
  const i = cellAt(e.clientX, e.clientY);
  if (i === null || i === drag.last) return;
  const apply = j => {
    const s = S.game.cells[j];
    if (drag.mode === "paint" && s === EMPTY) setCell(j, CROSS);
    else if (drag.mode === "erase" && s === CROSS) setCell(j, EMPTY);
  };
  if (!drag.moved) { drag.moved = true; apply(drag.start); }
  apply(i);
  drag.last = i;
});
grid.addEventListener("pointerup", () => {
  if (!drag) return;
  if (!drag.moved) tap(drag.start); else save();
  drag = null;
});
grid.addEventListener("pointercancel", () => { drag = null; save(); });

/* ---------- Indice ---------- */

// Indice en deux temps : 1) où regarder (on peut chercher seul), 2) le raisonnement pas à pas.
// Un indice payé reste disponible gratuitement tant que la grille n'a pas changé.
let pendingHint = null; // { hint, sig, level }
const boardSig = () => S.game.cells.join("");

function clearHint() {
  cellEls.forEach(d => d.classList.remove("focus", "hl"));
  grid.classList.remove("has-focus");
  $("explain").hidden = true;
  document.body.classList.remove("hint-open");
}
function setPanel({ title, look, steps = null, tip = null, stage }) {
  $("explainTitle").textContent = title;
  $("explainLook").textContent = look;
  $("explainSteps").hidden = !steps;
  $("explainSteps").innerHTML = "";
  (steps || []).forEach(t => { const li = document.createElement("li"); li.textContent = t; $("explainSteps").appendChild(li); });
  $("explainTip").hidden = !tip;
  $("explainTip").innerHTML = "";
  if (tip) { const b = document.createElement("b"); b.textContent = t("hint.tip"); $("explainTip").append(b, tip); }
  $("explainSelf").hidden = $("explainMore").hidden = stage !== "look";
  $("explainOk").hidden = stage !== "steps";
  $("explain").hidden = false;
  document.body.classList.add("hint-open");
}
function showLook(h) {
  play("hint");
  clearHint();
  h.focus.forEach(i => cellEls[i].classList.add("focus"));
  grid.classList.add("has-focus");
  setPanel({ title: "", look: `${h.look} ${t("hint.lookSuffix")}`, stage: "look" });
}
// L'explication ne touche pas la grille : le joueur applique lui-même la déduction (preuve qu'il a compris).
// followHint suit cette déduction ; quand elle est appliquée, un message le confirme.
let followHint = null;
function hintApplied(h, cells) {
  if (h.kind === "cross") return h.cells.every(i => cells[i] === CROSS || cells[i] === LOCKED);
  if (h.kind === "place") return cells[h.cells[0]] === INVADER;
  return cells[h.cells[0]] !== CROSS; // fix : croix retirée
}
function checkFollow() {
  if (!followHint || !S.game || followHint.level !== gameKey()) return;
  if (!hintApplied(followHint.hint, S.game.cells)) return;
  toast(t("hint.applied"));
  play("applied");
  followHint = null;
}
function showSteps(h) {
  followHint = { hint: h, level: gameKey() };
  clearHint();
  h.focus.forEach(i => cellEls[i].classList.add("focus"));
  h.cells.forEach(i => cellEls[i].classList.add("focus", "hl"));
  grid.classList.add("has-focus");
  setPanel({ title: `· ${h.technique}`, look: h.look, steps: h.steps, tip: h.tip, stage: "steps" });
  $("explainOk").textContent = t("hint.myTurn");
}
$("bHint").onclick = () => {
  if (S.game.hearts <= 0) return;
  if (pendingHint && pendingHint.level === gameKey() && pendingHint.sig === boardSig()) return showSteps(pendingHint.hint);
  const d = hintDecision(S);
  if (d.kind === "locked") return showPro("hint");
  if (d.kind === "learningOut") return showPro("learning");
  if (d.kind === "empty") return toast(t("hint.none"));
  const hint = findHint(P, S.game.cells, getLang());
  if (d.kind === "stock") S.bonus.hint--;
  if (d.consume) S.learningUsed++;
  S.game.run.hints++;
  if (S.learning) S.game.run.hintsLearning++;
  renderHUD(); save();
  pendingHint = { hint, sig: boardSig(), level: gameKey() };
  showLook(hint);
};
$("explainMore").onclick = () => { if (pendingHint) showSteps(pendingHint.hint); };
$("explainSelf").onclick = () => { $("explain").hidden = true; document.body.classList.remove("hint-open"); toast(t("hint.again")); };
$("explainOk").onclick = clearHint;

// Remplir : barre toutes les cases vides bloquées par les envahisseurs posés (ligne, colonne, zone, voisines).
// Gratuit et illimité : les envahisseurs posés sont forcément justes, donc ces croix aussi.
$("bFill").onclick = () => {
  if (!S.game || S.game.hearts <= 0) return;
  const G = S.game;
  if (!G.cells.includes(INVADER)) return toast(t("fill.none"));
  const list = blockedCells(P, G.cells);
  if (!list.length) return toast(t("fill.done"));
  setTimeout(() => { if (S.game === G) save(); }, crossCascade(list) + 20);
};

// Recommencer la grille (bouton du bas) : 2e tap dans les 2,5 s pour confirmer. Compte comme un nouvel essai.
let resetArmed = 0;
$("bReset").onclick = () => {
  if (!S.game || S.game.hearts <= 0) return;
  if (S.game.cells.every(s => s === EMPTY)) return toast(t("reset.empty"));
  if (Date.now() - resetArmed > 2500) { resetArmed = Date.now(); play("tick"); return toast(t("reset.confirm")); }
  resetArmed = 0;
  clearHint();
  newGame({ retry: true });
  render(); reveal(); play("erase");
};

/* ---------- Fenêtres ---------- */
const modal = $("modal");
const sheet = $("sheet");
// Chevron discret en bas tant qu'il reste du contenu (et le bouton final) à faire défiler.
const updateMore = () => sheet.classList.toggle("more", sheet.scrollHeight - sheet.clientHeight - sheet.scrollTop > 8);
sheet.addEventListener("scroll", updateMore, { passive: true });
addEventListener("resize", updateMore);
function openModal(html, { lock = false } = {}) {
  sheet.innerHTML = html;
  sheet.scrollTop = 0;
  modal.dataset.lock = lock ? "1" : "";
  modal.hidden = false;
  updateMore();
  requestAnimationFrame(updateMore); // après chargement des polices / mise en page
}
function closeModal() { modal.hidden = true; modal.dataset.lock = ""; }
modal.addEventListener("click", e => { if (e.target === modal && !modal.dataset.lock) closeModal(); });

// +1 indice tous les 2 niveaux (le mode Learning n'en a pas besoin).
export const rewardFor = level => ({ hint: level % 2 === 0 ? 1 : 0 });

// Ligne du récap : moyennes du palier améliorées par cette grille (rien si aucune).
const betterLine = keys => (keys?.length
  ? `<p class="small better">▲ ${t("win.better", { list: keys.map(k => t(`better.${k}`)).join(" · ") })}</p>` : "");

function win() {
  tickTime();
  if (isDaily()) return winDaily();
  const level = S.level, r = rewardFor(level), run = S.game.run, perfect = run.errors === 0; // aucune erreur, tous essais confondus
  const better = improved(S.stats, { tier: diffTier(P.score), run });
  S.stats = recordWin(S.stats, { level, n: P.n, tier: diffTier(P.score), run, perfect });
  const recap = t("win.summary", { streak: tn("days", currentStreak(S.stats)), time: formatTime(run.ms), tries: tn("tries", run.attempts) });
  const invaders = cellEls.filter(d => d.classList.contains("inv"));
  grid.classList.add("won");
  if (!S.learning) S.bonus.hint += r.hint;
  S.level = level + 1;
  S.maxLevel = Math.max(S.maxLevel, S.level);
  S.game = null;
  save();
  const parts = !S.learning && r.hint ? [t("win.reward")] : [];
  const show = () => {
    openModal(`<div class="big-inv">${charSVG(S.char)}</div><h2>${t("win.title", { n: level })}</h2>
      ${perfect ? `<p class="small">${t("win.perfect")}</p>` : ""}
      <p class="small">${recap}</p>${betterLine(better)}
      <div class="reward">${parts.map(p => `<span>${p}</span>`).join("")}</div>
      <button class="btn" id="next">${t("win.next", { n: level + 1 })}</button>
      <button class="btn ghost" id="winStats">${t("win.stats")}</button>`, { lock: true });
    $("next").onclick = () => {
      closeModal();
      // Après le niveau 10, sans achat : proposer Pro une fois, puis continuer.
      const go = () => level === FREE_LEVELS && !S.pro ? showPro("milestone", () => startLevel(S.level)) : startLevel(S.level);
      const fact = factFor(level);
      if (fact) showFact(fact, level + 1, go); else go();
    };
    $("winStats").onclick = () => showStats(show); // « Compris » ramène à cette fenêtre
  };
  const showWithFanfare = () => { play("win"); show(); };
  if (perfect && !reducedMotion()) setTimeout(showWithFanfare, explode($("fx"), invaders, () => play("boom")));
  else setTimeout(showWithFanfare, 150);
}

// « Bit d'histoire » : page intermédiaire tous les FACT_EVERY niveaux (voir facts.js).
function showFact(fact, next, onDone) {
  play("tick");
  openModal(`<div class="fact"><p class="fact-tag">${t("fact.tag")}</p>
      <p class="fact-year">${fact.y}</p>
      <p class="fact-text">${fact[getLang()] || fact.fr}</p></div>
    <button class="btn" id="factNext">${t("win.next", { n: next })}</button>`, { lock: true });
  $("factNext").onclick = () => { closeModal(); onDone(); };
}

function lose() {
  play("lose");
  openModal(`<h2>${t("lose.title")}</h2><p class="small">${t("lose.text")}</p>
    <button class="btn" id="retry">${isDaily() ? t("daily.retry") : t("lose.retry", { n: S.level })}</button>`, { lock: true });
  $("retry").onclick = () => { closeModal(); newGame({ retry: true }); render(); };
}

/* ---------- Menu ---------- */
const menu = $("menu"), btnMenu = $("btnMenu");
function setMenu(open) { menu.hidden = !open; btnMenu.setAttribute("aria-expanded", String(open)); }
btnMenu.onclick = e => { e.stopPropagation(); play("tick"); setMenu(menu.hidden); };
document.addEventListener("click", e => { if (!menu.hidden && !e.target.closest(".menu-wrap")) setMenu(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

function showRules(onClose) {
  setMenu(false);
  openModal(`<h2>${t("rules.title")}</h2><ul>
    ${[1, 2, 3, 4, 5, 6, 7].map(k => `<li>${t(`rules.${k}`)}</li>`).join("")}
    </ul><button class="btn" id="ok">${t("hint.ok")}</button>`);
  $("ok").onclick = () => { closeModal(); onClose?.(); };
}
$("btnRules").onclick = () => showRules();

$("btnSound").onclick = () => {
  setMenu(false);
  S.sound = !S.sound;
  setSoundEnabled(S.sound);
  save(); renderHUD();
  play("tick");
};

$("btnLearning").onclick = () => {
  play("tick");
  if (!S.learning && learningLeft(S) === 0) return showPro("learning");
  S.learning = !S.learning;
  save(); renderHUD();
  if (!S.learning) return toast(t("learning.off"));
  toast(S.pro ? t("learning.on") : tn("learnLeft", learningLeft(S)));
};

/* ---------- Stats ---------- */
// Barres : une par grille (de la plus ancienne à la plus récente), chiffre au-dessus.
// Hauteur minimale visible même à 0 erreur ; vert 0, orange 1-2, rouge 3 et plus (plafond visuel à 6).
const errColor = e => (e === 0 ? "#5FD068" : e <= 2 ? "#FFA53D" : "#FF5A6E");
function errorChart(errors) {
  const bars = errors.map(e =>
    `<div class="bar"><span class="n">${e}</span><i style="height:${6 + Math.min(e, 6) * 8}px;background:${errColor(e)}"></i></div>`).join("");
  return `<div class="bars" role="img" aria-label="${errors.join(", ")}">${bars}</div>`;
}

// onClose : où revenir après « Compris » (fenêtre de fin de grille) ; sinon on ferme.
function showStats(onClose) {
  setMenu(false);
  tickTime();
  const m = summary(S.stats), none = "–";
  const kpi = (v, l, sub = "", wide = false) =>
    `<div class="kpi${wide ? " wide" : ""}"><span class="v">${v}</span><span class="l">${l}</span>${sub ? `<span class="s">${sub}</span>` : ""}</div>`;
  const diffIcon = k => { const l = t("diff.label", { d: t(`diff.${k}`) }); return `<span class="tier" role="img" title="${l}" aria-label="${l}">${difficultySVG(k)}</span>`; };
  const tiers = m.tiers.length ? `<h3>${t("stats.byDiff")}</h3>
    <table class="times"><tr><th>${t("stats.diff")}</th><th>${t("stats.count")}</th><th>${t("stats.avg")}</th><th>${t("stats.avgHints")}</th><th>${t("stats.time")}</th></tr>
    ${m.tiers.map(x => `<tr><td>${diffIcon(x.tier)}</td><td>${x.count}</td><td>${fmt(x.avg)}</td><td>${fmt(x.avgHints)}</td><td>${x.avgMs === null ? none : formatTime(x.avgMs)}</td></tr>`).join("")}</table>` : "";
  const chart = m.errors.length ? `<h3>${tn("stats.errors", m.errors.length)}</h3>${errorChart(m.errors)}<p class="small">${t("stats.errorsHint")}</p>` : "";
  openModal(`<h2>${t("stats.title")}</h2>
    ${m.solved ? "" : `<p class="small">${t("stats.empty")}</p>`}
    <div class="kpis">
      ${kpi(tn("days", m.streak), t("stats.streak"), t("stats.best", { v: tn("days", m.bestStreak) }))}
      ${kpi(fmt(m.invadersFound, 0), t("stats.found"))}
      ${kpi(m.avgAttempts === null ? none : fmt(m.avgAttempts), t("stats.attempts"))}
      ${kpi(fmt(m.solved, 0), t("stats.solved"), m.perfectRate === null ? "" : t("stats.perfect", { v: pct(m.perfectRate) }))}
      ${kpi(m.avgHints === null ? none : fmt(m.avgHints), t("stats.hints"), "", true)}
    </div>
    ${tiers}${chart}
    <button class="btn" id="ok">${t(onClose ? "stats.back" : "hint.ok")}</button>`, { lock: !!onClose });
  $("ok").onclick = () => (onClose ? onClose() : closeModal());
}
$("btnStats").onclick = () => showStats();

/* ---------- Invadoku Pro ---------- */
// reason : "milestone" (fin du niveau 10), "hint" (indice verrouillé), "learning" (Comprendre épuisé), "menu".
function showPro(reason = "menu", after) {
  setMenu(false);
  const done = () => { closeModal(); after?.(); };
  if (S.pro) { toast(t("pro.active")); return after?.(); }
  play("hint");
  const item = k => `<li>${iconSVG("star")}<span>${t(`pro.b${k}`)}</span></li>`;
  openModal(`<div class="big-star">${iconSVG("star")}</div><h2>${t("pro.title")}</h2>
    <p class="small">${t(`pro.lead.${reason}`)}</p>
    <ul class="pro-list">${[1, 2, 3, 4].map(item).join("")}</ul>
    <button class="btn" id="proBuy">${t("pro.buy", { price: t("pro.price") })}</button>
    <button class="btn ghost" id="proRestore">${t("pro.restore")}</button>
    <button class="btn ghost" id="proLater">${t("pro.later")}</button>
    ${store.simulated ? `<p class="small">${t("pro.simulated")}</p>` : ""}`, { lock: true });
  $("proBuy").onclick = async () => {
    const r = await store.purchase();
    if (!r.ok) return;
    S.pro = true; save(); renderHUD(); play("applied"); toast(t("pro.thanks")); done();
  };
  $("proRestore").onclick = async () => {
    const r = await store.restore();
    if (r.ok && r.owned) { S.pro = true; save(); renderHUD(); toast(t("pro.thanks")); done(); }
    else toast(t("pro.restoreNone"));
  };
  $("proLater").onclick = done;
}
$("btnPro").onclick = () => showPro("menu");

/* ---------- Grille du jour ---------- */
const shortDate = day => { const [, m, d] = day.split("-"); return getLang() === "en" ? `${m}/${d}` : `${d}/${m}`; };

function startDaily() {
  setMenu(false);
  const today = dayKey();
  if (S.daily.day !== today) S.daily = { day: today, game: null, done: false, result: null };
  if (S.daily.done) return showDailyResult({ again: true });
  clearHint();
  followHint = null;
  if (!isDaily()) { S.levelGame = S.game; S.mode = "daily"; }
  P = dailyPuzzle(today);
  S.game = S.daily.game;
  if (!S.game || S.game.sig !== P.reg.join("")) newGame();
  S.game.run ||= newRun();
  build(); render(); reveal(); save();
}

function leaveDaily() {
  S.daily.game = S.daily.done ? null : S.game;
  S.game = S.levelGame;
  S.levelGame = null;
  S.mode = "levels";
}

function winDaily() {
  const run = S.game.run, perfect = run.errors === 0;
  const better = improved(S.stats, { tier: diffTier(P.score), run });
  S.stats = recordWin(S.stats, { level: 0, n: P.n, tier: diffTier(P.score), run, perfect });
  S.daily.done = true;
  S.daily.result = { ms: run.ms, errors: run.errors, attempts: run.attempts, better };
  grid.classList.add("won");
  save();
  const show = () => { play("win"); showDailyResult(); };
  const invaders = cellEls.filter(d => d.classList.contains("inv"));
  if (perfect && !reducedMotion()) setTimeout(show, explode($("fx"), invaders, () => play("boom")));
  else setTimeout(show, 150);
}

// Adresse publique du jeu, fixe : dans les apps des stores, location.href est une adresse locale.
const SITE_URL = "https://invadoku.vercel.app";

// Partage natif du téléphone, sinon copie dans le presse-papiers.
async function share(data, copied) {
  try {
    if (navigator.share) { await navigator.share(data); return; }
  } catch (e) {
    if (e.name === "AbortError") return; // fenêtre de partage fermée par le joueur
  }
  const text = [data.text, data.url].filter(Boolean).join("\n");
  try { await navigator.clipboard.writeText(text); toast(copied); }
  catch { toast(data.url || text); }
}

function shareText() {
  const r = S.daily.result;
  return t("daily.shareText", { d: shortDate(S.daily.day), time: formatTime(r.ms), errors: tn("errors", r.errors),
    tries: tn("tries", r.attempts), streak: tn("days", currentStreak(S.stats)) });
}

function showDailyResult({ again = false } = {}) {
  const r = S.daily.result;
  openModal(`<div class="big-inv">${charSVG(S.char)}</div><h2>${t("daily.win")}</h2>
    <p class="small">${t("win.summary", { streak: tn("days", currentStreak(S.stats)), time: formatTime(r.ms), tries: tn("tries", r.attempts) })}</p>${betterLine(r.better)}
    ${again ? `<p class="small">${t("daily.done")}</p>` : ""}
    <button class="btn" id="dailyShare">${t("daily.share")}</button>
    <button class="btn ghost" id="dailyBack">${t("daily.back")}</button>
    <button class="btn ghost" id="winStats">${t("win.stats")}</button>`, { lock: true });
  $("dailyShare").onclick = () => share({ text: shareText() }, t("daily.copied"));
  $("dailyBack").onclick = () => { closeModal(); startLevel(S.level); };
  $("winStats").onclick = () => showStats(showDailyResult);
}
$("btnDaily").onclick = () => startDaily();
$("btnLevels").onclick = () => { setMenu(false); startLevel(S.level); };

const CONTACT = "fredben7@protonmail.com";
$("btnSettings").onclick = () => { setMenu(false); openSettings(); };

function openSettings() {
  const v = document.documentElement.dataset.version || "";
  const lang = getLang();
  const langBtn = l => `<button role="radio" data-lang="${l}" aria-checked="${l === lang}">${l.toUpperCase()}</button>`;
  const mail = `mailto:${CONTACT}?subject=${encodeURIComponent(`Invadoku ${v}`)}`;
  openModal(`<h2>${t("settings.title")}</h2>
    <div class="row"><label for="optLvl">${t("settings.goto", { n: S.maxLevel })}</label>
      <span class="row tight"><input type="number" id="optLvl" min="1" max="${S.maxLevel}" value="${S.level}"><button class="btn" id="go">${t("settings.go")}</button></span></div>
    <div class="row"><span>${t("settings.lang")}</span>
      <div class="lang-toggle inline" role="radiogroup" aria-label="${t("settings.lang")}">${langBtn("fr")}${langBtn("en")}</div></div>
    <div class="row"><span>${t("settings.char")}</span>
      <div class="lang-toggle inline char-toggle" role="radiogroup" aria-label="${t("settings.char")}">${CHARS.map(c =>
        `<button role="radio" data-char="${c}" aria-checked="${c === S.char}" aria-label="${t("settings.char." + c)}">${charSVG(c)}</button>`).join("")}</div></div>
    <div class="row"><span>Invadoku Pro</span>
      ${S.pro ? `<span class="pill on">${t("settings.proOn")}</span>` : `<button class="btn" id="proOpen">${t("settings.proUnlock")}</button>`}</div>
    ${DEV_UNLOCK && S.pro ? `<button class="btn ghost" id="proReset">${t("settings.proReset")}</button>` : ""}
    <a class="btn ghost" id="contact" href="${mail}">${t("settings.contact")}</a>
    <button class="btn ghost" id="reset">${t("settings.reset")}</button>
    <div id="confirm" hidden><p class="small">${t("settings.confirm")}</p>
      <div class="row"><button class="btn ghost" id="no">${t("settings.cancel")}</button><button class="btn danger" id="yes">${t("settings.erase")}</button></div></div>
    <p class="small">${t("settings.version", { v })}</p>`);
  $("go").onclick = () => {
    const v = Math.max(1, Math.min(S.maxLevel, parseInt($("optLvl").value, 10) || 1));
    closeModal();
    if (isDaily()) { if (v !== S.level) S.levelGame = null; startLevel(v); }
    else if (v !== S.level) { S.game = null; startLevel(v); }
  };
  $("sheet").querySelectorAll("[data-lang]").forEach(b => {
    b.onclick = () => { S.lang = b.dataset.lang; save(); applyLang(); openSettings(); };
  });
  // Personnage : redessine le compteur, la grille et l'accueil, la partie en cours continue.
  $("sheet").querySelectorAll("[data-char]").forEach(b => {
    b.onclick = () => {
      S.char = b.dataset.char; save();
      $("counter").innerHTML = charSVG(S.char).repeat(P.n);
      render(); renderSplashChars(); openSettings();
    };
  });
  if ($("proOpen")) $("proOpen").onclick = () => showPro("menu", openSettings);
  // Test seulement (DEV_UNLOCK) : remet l'achat Pro à zéro pour revoir le parcours d'achat.
  if ($("proReset")) $("proReset").onclick = () => { S.pro = false; save(); renderHUD(); play("erase"); toast(t("settings.proResetDone")); openSettings(); };
  $("reset").onclick = () => { $("confirm").hidden = false; };
  $("no").onclick = () => { $("confirm").hidden = true; };
  // L'achat Pro est conservé : il appartient au joueur, pas à la progression.
  $("yes").onclick = () => { const { lang, pro, proDefault, sound, char } = S; S = defaultState(); Object.assign(S, { lang, pro, proDefault, sound, char }); save(); closeModal(); startLevel(1); };
}

/* ---------- Installation (version web) ---------- */
// Le bouton n'apparaît que dans un navigateur : ni dans les apps des stores (data-build), ni si le jeu est déjà installé.
const installed = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const canInstall = () => !document.documentElement.dataset.build && !installed();
// Chrome Android propose l'installation directe : on garde l'événement pour le bouton « Installer maintenant ».
let installPrompt = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installPrompt = e; });
addEventListener("appinstalled", () => { installPrompt = null; $("install").hidden = true; closeModal(); });
function showInstall() {
  const steps = os => `<h3>${t(`install.${os}`)}</h3><ol>${[1, 2, 3].map(k => `<li>${t(`install.${os}.${k}`)}</li>`).join("")}</ol>`;
  // La plateforme de l'appareil en premier.
  const order = /android/i.test(navigator.userAgent) ? ["android", "ios"] : ["ios", "android"];
  openModal(`<h2>${t("install.title")}</h2><p>${t("install.lead")}</p>
    ${installPrompt ? `<button class="btn" id="installNow">${t("install.now")}</button>` : ""}
    ${order.map(steps).join("")}
    <button class="btn${installPrompt ? " ghost" : ""}" id="ok">${t("hint.ok")}</button>`);
  $("ok").onclick = closeModal;
  if (installPrompt) $("installNow").onclick = () => { installPrompt.prompt(); installPrompt = null; closeModal(); };
}

/* ---------- Écran d'accueil ---------- */
// Défilé et mini-grille 4×4 résolue (4 zones, 4 personnages), redessinés quand le personnage change.
function renderSplashChars() {
  const svg = charSVG(S.char);
  $("fleet").innerHTML = svg.repeat(5);
  const zones = [0, 0, 1, 1, 0, 0, 1, 1, 3, 2, 2, 1, 3, 2, 2, 2], inv = [1, 7, 8, 14];
  $("splashGrid").innerHTML = zones.map((g, i) =>
    `<i style="--rc:var(--r${g + 1});animation-delay:${(i % 5) * 0.3}s">${inv.includes(i) ? svg : ""}</i>`).join("");
}
function setupSplash(firstVisit) {
  document.querySelector(".logo").innerHTML =
    [..."INVADOKU"].map((ch, k) => `<span style="animation-delay:${k * 90}ms">${ch}</span>`).join("");
  renderSplashChars();
  $("splashVersion").textContent = `v${document.documentElement.dataset.version || ""}`;
  renderPlayLabel();
  if (DEV_UNLOCK) {
    const god = godTracker();
    $("splashGrid").addEventListener("pointerdown", e => {
      const cell = [...$("splashGrid").children].indexOf(e.target.closest("i"));
      if (cell < 0 || !god(cell)) return;
      S.pro = !S.pro; save(); renderHUD();
      play(S.pro ? "applied" : "erase");
      toast(S.pro ? "God mode : Pro ON" : "God mode : Pro OFF");
    });
  }
  document.querySelectorAll(".lang-toggle button").forEach(b => {
    b.onclick = () => { S.lang = b.dataset.lang; save(); applyLang(); };
  });
  $("install").hidden = !canInstall();
  $("install").onclick = () => { play("tick"); showInstall(); };
  $("share").onclick = () => { play("tick"); share({ title: "Invadoku", text: t("share.text"), url: SITE_URL }, t("share.copied")); };
  $("playDaily").onclick = () => {
    const sp = $("splash");
    sp.classList.add("out");
    startTimer();
    play("start");
    setTimeout(() => { sp.hidden = true; startDaily(); }, 350);
  };
  $("play").onclick = () => {
    const sp = $("splash");
    sp.classList.add("out");
    startTimer();
    play("start");
    if (!firstVisit) reveal();
    setTimeout(() => { sp.hidden = true; if (firstVisit) showRules(reveal); }, 350);
  };
}

function renderPlayLabel() {
  $("play").textContent = S.level > 1 ? t("splash.playLevel", { n: S.level }) : t("splash.play");
  // Grille du jour déjà faite : bouton grisé, mais toujours cliquable (ouvre le résultat).
  $("playDaily").classList.toggle("done", S.daily.done && S.daily.day === dayKey());
}

/* ---------- Langue ---------- */
function applyLang() {
  setLang(S.lang || detectLang());
  translatePage();
  document.querySelectorAll(".lang-toggle [data-lang]").forEach(b => b.setAttribute("aria-checked", String(b.dataset.lang === getLang())));
  document.querySelector('meta[name="description"]')?.setAttribute("content", t("app.description"));
  pendingHint = null; // un indice déjà calculé est dans l'ancienne langue
  if (P) { renderHeader(); render(); }
  renderHUD();
  renderPlayLabel();
}

/* ---------- Démarrage ---------- */
hydrateIcons();
setLang(S.lang || detectLang());
setSoundEnabled(S.sound);
if (S.mode === "daily") leaveDaily(); // au lancement, on repart des niveaux ; la grille du jour reste sauvegardée
startLevel(S.level, { animate: false }); // la vague part quand l'écran d'accueil se ferme
setupSplash(S.level === 1 && S.game.cells.every(s => s === EMPTY));
applyLang();

// Service worker seulement pour la version web : l'artifact et les apps des stores (data-build) n'en ont pas besoin.
if ("serviceWorker" in navigator && location.protocol !== "file:" && !document.documentElement.dataset.build) {
  navigator.serviceWorker.register("./sw.js").catch(() => { /* hors-ligne indisponible */ });
}
