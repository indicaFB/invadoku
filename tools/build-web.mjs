// Prépare le dossier web emballé par Capacitor (apps iOS et Android).
//   node tools/build-web.mjs  →  www/
// Copie seulement les fichiers du jeu (pas tests/, tools/, docs/) et adapte deux points pour les stores :
//   - pas de service worker : l'app contient déjà tous ses fichiers ;
//   - god mode coupé (DEV_UNLOCK = false) : Apple refuse les fonctions cachées (règle 2.3.1) ;
//   - zoom bloqué (sinon le double tap zoome la vue web iOS).
import { cpSync, existsSync, readFileSync, writeFileSync, rmSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const COPY = ["index.html", "manifest.webmanifest", "css", "js", "fonts", "icons"];

// Remplace exactement une occurrence, sinon échoue : un fichier source modifié ne doit pas passer en silence.
function patch(file, from, to) {
  const src = readFileSync(file, "utf8");
  if (src.split(from).length !== 2) throw new Error(`motif introuvable ou multiple dans ${fileURLToPath(file)} : ${from}`);
  writeFileSync(file, src.replace(from, to));
}

export function buildWeb(out = new URL("www/", root)) {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  for (const p of COPY) cpSync(new URL(p, root), new URL(p, out), { recursive: true });
  patch(new URL("index.html", out), '<html lang="fr" ', '<html lang="fr" data-build="native" ');
  // Dans l'app, le double tap (poser un envahisseur) déclenchait aussi le zoom de la vue web iOS.
  patch(new URL("index.html", out), "initial-scale=1, viewport-fit=cover", "initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover");
  patch(new URL("js/pro.js", out), "export const DEV_UNLOCK = true;", "export const DEV_UNLOCK = false;");
  return readFileSync(new URL("index.html", out), "utf8").match(/data-version="([^"]+)"/)[1];
}

// Numéro de build croissant tiré de la version : 0.9.3 → 903, 1.2.0 → 10200 (exigé à chaque envoi aux stores).
export function buildNumber(version) {
  const [a, b, c] = version.split(".").map(Number);
  if (![a, b, c].every(n => Number.isInteger(n) && n >= 0 && n < 100)) throw new Error(`version invalide : ${version}`);
  return a * 10000 + b * 100 + c;
}

// Recopie la version web dans les projets natifs, s'ils existent (rien à changer à la main côté iOS/Android).
export function syncNativeVersion(version) {
  const code = buildNumber(version);
  const edit = (p, rules) => {
    const file = new URL(p, root);
    if (!existsSync(file)) return;
    let src = readFileSync(file, "utf8");
    for (const [re, to] of rules) {
      if (!re.test(src)) throw new Error(`motif introuvable dans ${p} : ${re}`);
      src = src.replace(re, to);
    }
    writeFileSync(file, src);
  };
  edit("android/app/build.gradle", [[/versionCode \d+/, `versionCode ${code}`], [/versionName "[^"]*"/, `versionName "${version}"`]]);
  edit("ios/App/App.xcodeproj/project.pbxproj", [
    [/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${version};`],
    [/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${code};`],
  ]);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const version = buildWeb();
  syncNativeVersion(version);
  console.log(`www/ prêt (version ${version}, build ${buildNumber(version)}, service worker et god mode coupés)`);
}
