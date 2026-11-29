# Passation : Invadoku, préparation de la sortie sur les stores

État au 29/11/2026, version **0.9.3** (branche `main`). Ce fichier suffit pour reprendre le projet dans une nouvelle session.

## 1. Le jeu en bref

Puzzle logique en pixel art, PWA en JavaScript sans dépendance ni build.
Règle : un envahisseur par ligne, par colonne et par zone de couleur ; deux envahisseurs ne se touchent jamais, même en diagonale.

**Positionnement face aux concurrents (mécanique de type Queens / Star Battle) :**
1. Mode **Comprendre** (« Learning » en anglais) : indices pédagogiques en deux temps (où regarder, puis raisonnement pas à pas et règle à retenir) ; le joueur applique lui-même la déduction.
2. **Aucune publicité**, jamais. Aucune donnée collectée, aucun serveur, aucun appel à un LLM.

## 2. Fonctionnalités en place

| Domaine | Contenu |
|---|---|
| Niveaux | Grilles générées, solution unique, graine fixe par niveau (mêmes grilles pour tous). Taille 5×5 → 9×9 par tranches ; difficulté montante dans chaque tranche (`js/levels.js`, `js/rater.js`) |
| Gestes | 1 tap : poser ou effacer une croix. Double tap : envahisseur. Glisser : croix en série. Flash sur chaque case modifiée |
| Vies | 3 par grille ; erreur = case rouge verrouillée. « Sans faute » = aucune erreur sur la grille, tous essais confondus → explosion de pixels |
| Indices | `js/hints.js` : 5 techniques expliquées (case unique, ce qu'interdit un envahisseur, zone/ligne réservée, k pour k, test d'une case) + secours. FR et EN |
| Grille du jour | 7×7, graine = date, identique pour tous ; carte de partage sans spoiler (partage natif ou presse-papiers) |
| Stats | Série de jours, envahisseurs trouvés, essais/grille, % sans faute, indices/grille, temps par taille, barres d'erreurs des 20 dernières grilles (`js/stats.js`) |
| Langues | FR/EN, sélecteur sur l'écran d'accueil, langue du téléphone par défaut (`js/i18n.js`). « Comprendre » = « Learning » en anglais |
| Sons | Chiptune synthétisé en Web Audio, aucun fichier (`js/sound.js`). Son ON/OFF dans le menu |
| Hors ligne | Service worker (`sw.js`), polices locales (OFL) |
| Écran d'accueil | Logo animé, sélecteur FR/EN, boutons Jouer et Grille du jour |

## 3. Modèle économique (codé, achat simulé)

| | Sans achat | Invadoku Pro (achat unique, 3,99 € / $3.99) |
|---|---|---|
| Niveaux 1 à 10 | Indices : 6 au départ, +1 tous les 2 niveaux | Pareil |
| Niveau 11 et suivants | Le jeu continue, bouton Indice verrouillé (cadenas) | Indices |
| Mode Comprendre | 5 utilisations au total, à vie, en plus des indices gagnés | Illimité |
| Pub | Jamais | Jamais |

- Offre affichée : passage niveau 10 → 11 (une fois), indice verrouillé, Comprendre épuisé, menu « Invadoku Pro ».
- Écran Pro : Débloquer, **Restaurer mes achats**, Plus tard.
- Règles dans `js/pro.js` (fonctions pures, testées). L'objet `store` y est **simulé** : c'est le point de branchement de l'achat réel.
- **God mode de test** : sur l'écran d'accueil, toucher dans l'ordre les 4 envahisseurs de la mini-grille (haut → bas) en < 4 s → Pro ON/OFF. **`DEV_UNLOCK = false` obligatoire pour les builds des stores** (règle Apple 2.3.1).

## 4. Prochaine étape : sortie sur les stores

Décisions déjà prises : Capacitor (même code web), achat unique non consommable `invadoku_pro`, pas de pub, pas de compte, pas de serveur.

| # | Tâche | Notes |
|---|---|---|
| 1 | Emballage Capacitor (iOS + Android) | `npm i @capacitor/core @capacitor/cli`, `npx cap init`, `npx cap add ios/android`. Le dossier web est la racine du dépôt (pas de build) : prévoir un dossier de sortie qui exclut `tests/`, `tools/`, `docs/` |
| 2 | Achat réel | Remplacer `store` dans `js/pro.js` (RevenueCat ou `cordova-plugin-purchase`). Afficher le prix local renvoyé par le store au lieu de la clé `pro.price`. Garder « Restaurer » |
| 3 | `DEV_UNLOCK = false` dans le build store | Idéalement automatique (variable de build) pour ne pas l'oublier |
| 4 | Service worker | Inutile dans l'app emballée : le désactiver dans ce contexte |
| 5 | Icônes et écrans de lancement | `npm run icons` génère les PNG web ; il faut les formats iOS/Android (ex. `@capacitor/assets`) |
| 6 | Fiches des stores | Nom, sous-titre, description FR/EN, mots-clés, captures (tailles imposées), catégorie Jeux > Réflexion |
| 7 | Confidentialité | Page publique courte : aucune donnée collectée. App Privacy (Apple) et Data safety (Google) : « aucune donnée » |
| 8 | Comptes | Apple Developer 99 $/an (Mac + Xcode nécessaires), Google Play 25 $ une fois. Programmes petits développeurs : commission 15 % |
| 9 | Vérifications | Nom « Invadoku » (INPI, EUIPO, WIPO ; proximité avec « Space Invaders », marque Taito), domaine, partage familial sur l'achat |
| 10 | Tests sur appareils | TestFlight (iOS), test interne Play Console (Android) ; tester achat, restauration, hors ligne, sons en mode silencieux |

Questions encore ouvertes : prix final par pays ; nom du développeur affiché ; RevenueCat (gratuit sous un seuil de revenus) ou plugin direct ; écran de lancement (reprendre le logo animé ?).

## 5. Travailler sur le code

```bash
npm start          # serveur local http://localhost:8080 (+ adresse wifi pour le téléphone)
npm test           # 40 tests (node --test) : générateur, difficulté, indices FR/EN, stats, Pro, sauvegarde, i18n
npm run artifact   # dist/invadoku.html : le jeu en une page unique (aperçu claude.ai)
npm run icons      # icônes PNG depuis le sprite
```

**Conventions à respecter**
- **Version** à changer à chaque modification visible, à 3 endroits : `package.json`, `index.html` (`data-version`), `sw.js` (`VERSION`). Sans ça, le téléphone garde l'ancienne version en cache.
- Nouveau fichier JS : l'ajouter à `FILES` dans `sw.js` **et** à `MODULES` dans `tools/build-artifact.mjs` (ordre des dépendances). Les modules sont concaténés pour l'artifact : **pas deux noms de haut niveau identiques** entre modules (le build échoue sinon).
- Sauvegarde : `js/storage.js`, schéma **4**. Tout changement de format = `SCHEMA + 1` et conversion dans `migrate()`.
- Textes : toujours via `t()` dans `js/i18n.js`, FR et EN avec les mêmes clés (un test le vérifie). Pluriels : clés `.one` / `.other` et `tn()` (0 au singulier en français).
- Modifier `generator.js`, `rater.js`, `BANDS`, `BREATHER`, `BREATHER_SINGLES` ou `SINGLES_SLACK` change toutes les grilles (un test le signale). Un niveau sur 3 est une respiration (facile, 2 cases isolées) ; la grille du jour n'en dépend pas.
- Thème sombre uniquement. Police pixel : Press Start 2P (attention, certains accents en majuscules s'affichent mal : éviter `text-transform: uppercase` sur cette police).
- Commits en français, identité `Invadoku <invadoku@localhost>`.

**Aperçu en ligne** : artifact claude.ai privé `https://claude.ai/artifact/Lq5vqjNHhTP8Dv2VMhz1yQ`, republié depuis `dist/invadoku.html` après chaque changement (`npm run artifact`, puis publication sur la même URL).

**Vérification** : tester chaque modification dans un navigateur (Playwright est disponible dans les sessions cloud) avant de l'annoncer.

## 6. Structure

```
index.html            page unique
css/style.css         thème sombre pixel art
js/app.js             interface : rendu, gestes, indices, fenêtres, Pro, grille du jour, stats
js/generator.js       grilles à solution unique
js/rater.js           note de difficulté
js/levels.js          progression des niveaux, grille du jour
js/rules.js           règles, états de case
js/hints.js           indices expliqués (FR/EN)
js/i18n.js            textes FR/EN
js/stats.js           statistiques
js/pro.js             règles Pro, magasin (simulé), god mode
js/sound.js           bruitages
js/sprites.js         sprites pixel SVG
js/storage.js         sauvegarde versionnée
js/fx.js              explosion de pixels
sw.js, manifest.webmanifest, fonts/, icons/
tests/                node --test
tools/                serve.mjs, make-icons.mjs, build-artifact.mjs
docs/SORTIE.md        liste de sortie détaillée
```
