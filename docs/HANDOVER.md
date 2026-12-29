# Passation : Invadoku, préparation de la sortie sur les stores

État au 29/12/2026, version **0.9.33**, branche **`main`** (web en ligne sur Vercel + emballage Capacitor iOS/Android). Ce fichier suffit pour reprendre le projet dans une nouvelle session.

- **Une seule source : `main`.** La version Vercel est celle qui part sur les stores (`npm run build:web` en tire `www/` pour les apps). La branche `feat/capacitor` est fusionnée dans `main` depuis la 0.9.14 : ne plus travailler dessus.
- **Règle de Fred : chaque modification va sur Vercel.** Après chaque changement testé : version +1, commit, envoi sur `main` (voir § 5 « Mise en ligne »), pour qu'il puisse jouer à la nouvelle version tout de suite.
- **Mode de travail avec Fred** : pour ce qu'il doit faire lui-même (comptes, consoles, installations), **une seule étape à la fois**, numérotée (« Étape 2/5 »), en mots simples sans jargon, puis attendre qu'il confirme.
- **Depuis la 0.9.14** (0.9.15 → 0.9.22) : Bit d'histoire tous les 4 niveaux ; plateau à ~95 % de la largeur ; stats allégées (plus de ligne mode Comprendre ni de légende du graphique) ; chevron en bas des fenêtres tant que le bouton final est hors champ ; 4e palier de difficulté noir « expert » (score ≥ 55) ; stats par difficulté à la place des temps par taille.
- **0.9.25** : second personnage au choix dans Réglages › Personnage (envahisseur ou fantôme à traîne, dessin original, `GHOST_PIXELS` dans `js/sprites.js`, choix gardé dans `S.char`). Décor et textes inchangés : les règles disent toujours « envahisseur ».
- **0.9.26** : petite animation en boucle longue sur les deux personnages (clin d'yeux du fantôme toutes les 7 s, pas de danse de l'envahisseur toutes les 9 s) : pixels marqués dans `CHAR_ANIM` (`js/sprites.js`), keyframes `lidA/lidB/stepIn/stepOut` dans `style.css`, décalage `--pd` pour désynchroniser les sprites. Coupée par `prefers-reduced-motion`.
- **0.9.27** : sur la version web de test (`DEV_UNLOCK`), Pro est activé d'office une fois par appareil (`applyTestDefault` dans `js/pro.js`, drapeau `S.proDefault`), car les testeurs ne trouvaient pas le god mode. Le god mode reste et permet de repasser en gratuit pour tester le parcours d'achat. Sans effet dans les apps des stores.
- **0.9.28** : fenêtre de victoire, sprite coupé en haut. La marge basse négative de `.sheet::after` (chevron « suite en bas ») raccourcissait la fenêtre de 24 px : elle devenait défilable et son défilement rognait le sprite. Marge remise à 0, `.big-inv` en `flex:none`.
- **0.9.29** : bouton « Installer » sur l'écran d'accueil (version web seulement : masqué dans les apps des stores et quand le jeu est déjà installé). Il ouvre une fenêtre avec les étapes iPhone/iPad (Safari › Partager › Sur l'écran d'accueil) et Android (Chrome › ⋮ › Installer l'application), la plateforme de l'appareil en premier. Sur Chrome Android, un bouton « Installer maintenant » lance l'installation directe (`beforeinstallprompt`). `.modal` passe en `z-index:35` pour s'afficher au-dessus de l'accueil.
- **0.9.30** : bouton « Partager » sur l'écran d'accueil (web et apps), à côté d'Installer : partage natif avec texte et lien (`SITE_URL` dans `js/app.js`, à changer si le jeu change d'adresse), sinon copie du lien. Fonction `share()` commune avec la grille du jour ; fermer la fenêtre de partage ne copie plus rien. `.toast` passe en `z-index:40` pour s'afficher au-dessus de l'accueil.
- **0.9.31** : « Partager » devient une icône pixel seule, centrée en bas de l'accueil (`.splash-share`) ; Installer reprend toute la largeur. Contenu de l'accueil resserré sous 640 px de haut.
- **0.9.32** : icône Partager redessinée en 11×11 (trois points reliés) et suivie du texte « Partager », car l'icône seule n'était pas claire.
- **0.9.33** : l'écran reste allumé pendant la partie (`keepAwake()` dans `js/app.js`, API Screen Wake Lock ; iPhone : iOS 16.4 minimum, 18.4 si le jeu est installé sur l'écran d'accueil). Veille normale sur l'accueil et après 10 min sans geste. À vérifier sur appareil dans les apps Capacitor.
- **Sur le Mac, `git fetch` avant de travailler** : les sessions cloud poussent sur `main`, le dossier local peut avoir plusieurs versions de retard (le 08/12 : local en 0.9.15, Vercel en 0.9.20).

## 1. Le jeu en bref

Puzzle logique en pixel art, PWA en JavaScript sans dépendance ni build.
Règle : un envahisseur par ligne, par colonne et par zone de couleur ; deux envahisseurs ne se touchent jamais, même en diagonale.

**Positionnement face aux concurrents (mécanique de type Queens / Star Battle) :**
1. Mode **Comprendre** (« Learning » en anglais) : indices pédagogiques en deux temps (où regarder, puis raisonnement pas à pas et règle à retenir) ; le joueur applique lui-même la déduction.
2. **Aucune publicité**, jamais. Aucune donnée collectée, aucun serveur, aucun appel à un LLM.

## 2. Fonctionnalités en place

| Domaine | Contenu |
|---|---|
| Niveaux | Grilles générées, solution unique, graine fixe par niveau (mêmes grilles pour tous). Taille 5×5 → 9×9 par tranches ; difficulté montante dans chaque tranche ; un niveau sur 3 est une respiration (facile, 2 cases isolées) (`js/levels.js`, `js/rater.js`) |
| Gestes | 1 tap : poser ou effacer une croix. Double tap : envahisseur. Glisser : croix en série. Flash sur chaque case modifiée |
| Remplir | Bouton à côté d'Indice, gratuit et illimité : barre les cases vides bloquées par les envahisseurs posés (ligne, colonne, zone, voisines), en cascade. Logique : `blockedCells()` dans `js/rules.js` |
| Progression | Ligne au-dessus de la grille (HUD). Ne compte que ce que le jeu a vérifié (envahisseurs, cases qu'ils excluent, croix d'erreur), jamais les croix du joueur, pour ne pas révéler la solution. Constante `SHOW_PROGRESS` dans `js/app.js` |
| Victoire | Les cases encore vides se barrent toutes seules, en cascade, avant l'écran de victoire |
| Vies | 3 par grille ; erreur = case rouge verrouillée. « Sans faute » = aucune erreur sur la grille, tous essais confondus → explosion de pixels |
| Indices | `js/hints.js` : 5 techniques expliquées (case unique, ce qu'interdit un envahisseur, zone/ligne réservée, k pour k, test d'une case avec la raison de chaque case interdite) + secours. FR et EN. Case ciblée : contour blanc épais qui pulse |
| Grille du jour | 7×7, graine = date, identique pour tous ; carte de partage sans spoiler (partage natif ou presse-papiers). Une fois faite, le bouton de l'accueil est grisé mais reste cliquable (il ouvre le résultat) |
| Stats | Série de jours, envahisseurs trouvés, essais/grille, % sans faute, indices/grille, tableau par difficulté (icône du palier, puis grilles, essais, indices tous modes confondus, « Temps moy. » ; compté depuis la 0.9.21, indices depuis la 0.9.22, temps depuis la 0.9.23 : « – » tant qu'aucune grille chronométrée dans le palier). Récap de fin de grille : ligne verte « ▲ Moyenne améliorée : essais · indices · temps » quand la grille fait strictement mieux que la moyenne de son palier (`improved()`), barres d'erreurs des 20 dernières grilles (`js/stats.js`). Le temps par taille n'est plus enregistré ni affiché (0.9.21) |
| Langues | FR/EN, sélecteur sur l'écran d'accueil et dans les Réglages, langue du téléphone par défaut (`js/i18n.js`). « Comprendre » = « Learning » en anglais |
| Sons | Chiptune synthétisé en Web Audio, aucun fichier (`js/sound.js`). Son ON/OFF dans le menu |
| Hors ligne | Service worker (`sw.js`), polices locales (OFL) |
| Écran d'accueil | Logo animé, sélecteur FR/EN, boutons Jouer, Grille du jour (icône soleil) et Installer (web seulement), Partager (icône et texte) en bas au centre, numéro de version en bas à droite |
| Réglages | Aller au niveau (bouton Valider à droite du champ), langue FR/EN, Invadoku Pro (Débloquer / Activé), « Réinitialiser les achats (test) » si `DEV_UNLOCK`, contact développeur (mailto, objet avec la version), réinitialiser la progression, version |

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
- **God mode de test** : sur l'écran d'accueil, toucher dans l'ordre les 4 envahisseurs de la mini-grille (haut → bas) en < 4 s → Pro ON/OFF. Actif sur la version web uniquement : `npm run build:web` le coupe (`DEV_UNLOCK = false`) dans les apps des stores (règle Apple 2.3.1), un test le vérifie.

## 4. Prochaine étape : sortie sur les stores

Décisions déjà prises : Capacitor 8 (même code web), identifiant d'app **`app.invadoku`** (définitif après la 1re publication), achat unique non consommable `invadoku_pro`, pas de pub, pas de compte, pas de serveur.

| # | Tâche | Notes |
|---|---|---|
| 1 | ~~Emballage Capacitor (iOS + Android)~~ **fait** | `capacitor.config.json`, dossiers `ios/` (Swift Package Manager, sans CocoaPods) et `android/`. `tools/build-web.mjs` prépare `www/` (sans `tests/`, `tools/`, `docs/`). Portrait seul sur iPhone et Android ; iPad garde toutes les orientations |
| 2 | Achat réel | Remplacer `store` dans `js/pro.js`. **Recommandé : plugin direct** (`cordova-plugin-purchase`) plutôt que RevenueCat, qui envoie des données à ses serveurs (casserait « aucune donnée, aucun serveur »). Afficher le prix local renvoyé par le store au lieu de la clé `pro.price`. Garder « Restaurer ». Nécessite le compte Apple régularisé (§ 4 bis) |
| 3 | ~~`DEV_UNLOCK = false` dans le build store~~ **fait** | Automatique dans `www/` (`tools/build-web.mjs`), testé |
| 4 | ~~Service worker~~ **fait** | Pas copié dans `www/` ; `data-build="native"` empêche son enregistrement |
| 5 | Icônes et écrans de lancement | `npm run icons` génère les PNG web ; il faut les formats iOS/Android (ex. `@capacitor/assets`) |
| 6 | Fiches des stores | Nom, sous-titre, description FR/EN, mots-clés, captures (tailles imposées), catégorie Jeux > Réflexion |
| 7 | Confidentialité | Page publique courte : aucune donnée collectée. App Privacy (Apple) et Data safety (Google) : « aucune donnée » |
| 8 | Comptes | Apple : **abonné**, mais compte à régulariser (§ 4 bis). Google Play (25 $ une fois) : **pas encore créé** ; un compte personnel neuf doit faire un **test fermé de 12 testeurs pendant 14 jours** avant la production. Small Business Program Apple (15 %) : à demander |
| 9 | Vérifications | Nom « Invadoku » (INPI, EUIPO, WIPO ; proximité avec « Space Invaders », marque Taito), domaine, partage familial sur l'achat |
| 10 | Tests sur appareils | Simulateur iPhone : **fait** le 29/11 (accueil, règles, grille, double tap, sauvegarde). Reste sur vrais appareils via TestFlight et test fermé Play : achat, restauration, hors ligne, sons en mode silencieux, partage de la grille du jour, god mode absent |

Questions encore ouvertes : prix final par pays ; nom du développeur affiché (dépend de la réponse d'Apple, § 4 bis) ; **iPad oui ou non** (si oui, captures iPad obligatoires ; « iPhone seulement » simplifie la fiche) ; écran de lancement (reprendre le logo animé ?).

Ordre proposé pour la suite : vérifier le nom (9) → icônes et écran de lancement (5) → achat réel (2, après régularisation du compte) → confidentialité (7) → fiches (6) → TestFlight / test fermé Play (10).

## 4 bis. Côté Fred : où on en est

**Compte Apple Developer** : abonnement payé le 29/11/2026 (contrat apps gratuites actif jusqu'au 29/11/2027). **Problème** : le compte (équipe) s'appelle **microStory**, une société **fermée**, avec son ancienne adresse ; Invadoku serait affiché « par microStory ». L'ancienne app **« microStory – micro lecture » (iOS 1.3.8) est toujours en vente** sur ce compte. Ne **pas** supprimer ce compte : c'est celui qui vient d'être renouvelé.
- Le 29/11, Fred a écrit au support Apple Developer (Membership and Account) : convertir le compte en **compte individuel** à son nom, sinon rembourser le renouvellement pour se réinscrire en particulier ; et retirer de la vente l'app microStory. **Réponse attendue.**
- **En pause d'ici là** : contrat Paid Apps (l'ancien a expiré en 2021) et statut de commerçant UE (DSA : coordonnées affichées publiquement en Europe, prévoir un e-mail dédié).

| Étape | État |
|---|---|
| 1/5 Installer Xcode | **Fait** : Xcode 27.2, licence acceptée, simulateur iOS 27.2 installé |
| 2/5 Régulariser le compte Apple | **En attente** de la réponse du support |
| 3/5 Signer Paid Apps (banque, W-8BEN avec convention France–USA) | Après l'étape 2 |
| 4/5 Réserver l'identifiant `app.invadoku` (developer.apple.com → Identifiers, In-App Purchase coché) et demander le Small Business Program | Après l'étape 2 |
| 5/5 Créer la fiche de l'app dans App Store Connect (nom, langue, SKU) | Après la vérification du nom (tâche 9) |

Android Studio n'est pas installé sur le Mac (nécessaire pour tester Android).

## 4 ter. Play Store : par où commencer

Projet Android prêt dans `android/` (identifiant `app.invadoku`, minSdk 24, targetSdk 36, `versionCode` = version sans points : 0.9.14 → 914, mis à jour par `npm run build:web`). Ordre conseillé, une étape à la fois avec Fred :

| Étape | Quoi | Notes |
|---|---|---|
| 1/8 | Créer le compte **Google Play Console** (play.google.com/console) | 25 $ une fois. Compte **personnel** : vérification d'identité (pièce + téléphone Android). Nom du développeur affiché publiquement : à choisir |
| 2/8 | Installer **Android Studio** sur le Mac | Indispensable pour compiler. Puis `npm install` et `npm run cap:android` (ouvre le projet) |
| 3/8 | Lancer l'app dans l'**émulateur** Android | Vérifier : accueil, grille, double tap (pas de zoom), Remplir, Réglages, sauvegarde après fermeture, son, retour arrière Android |
| 4/8 | Créer la **clé de signature** (upload key) | Android Studio › Build › Generate Signed App Bundle › Create new. **Sauvegarder le fichier .jks et ses mots de passe hors du dépôt** (gestionnaire de mots de passe) : sans elle, plus de mise à jour possible. Activer « Play App Signing » (proposé par défaut) |
| 5/8 | Créer l'app dans Play Console | Nom « Invadoku », langue par défaut français, jeu, gratuit. Remplir : catégorie Réflexion, public cible (pas « enfants » pour éviter les règles Familles), classification du contenu, **Sécurité des données : aucune donnée collectée ni partagée**, page de confidentialité publique (à créer, tâche 7) |
| 6/8 | Envoyer un premier **AAB** en **test fermé** | Build › Generate Signed App Bundle (release). Compte personnel neuf : **12 testeurs pendant 14 jours d'affilée** avant d'avoir accès à la production. Lancer ce test tôt : c'est le délai le plus long |
| 7/8 | Brancher l'**achat réel** `invadoku_pro` | Nécessite un compte marchand Google (profil de paiement) dans Play Console. Plugin direct (`cordova-plugin-purchase`), produit « achat unique » `invadoku_pro`. Tester avec les testeurs de licence |
| 8/8 | Fiche du store et passage en **production** | Icône 512×512, image de présentation 1024×500, au moins 2 captures téléphone, descriptions FR/EN |

À ne pas oublier : chaque AAB envoyé doit avoir un `versionCode` plus haut que le précédent (donc bumper la version web avant chaque envoi) ; `DEV_UNLOCK` est coupé automatiquement dans `www/` ; « Réinitialiser les achats (test) » des Réglages n'apparaît donc pas dans l'app.

## 5. Travailler sur le code

```bash
npm start          # serveur local http://localhost:8080 (+ adresse wifi pour le téléphone)
npm test           # 49 tests (node --test) : générateur, difficulté, indices FR/EN, règles (Remplir), stats, Pro, sauvegarde, i18n, build des apps
npm run artifact   # dist/invadoku.html : le jeu en une page unique (aperçu claude.ai)
npm run icons      # icônes PNG depuis le sprite
npm run build:web  # www/ : version des stores (sans service worker ni god mode) + version recopiée dans ios/ et android/
npm run cap:sync   # build:web puis copie dans les projets natifs
npm run cap:ios    # idem + ouvre Xcode (Mac avec Xcode installé)
npm run cap:android # idem + ouvre Android Studio
```

**Apps natives** : ne jamais modifier `ios/App/App/public` ni `android/app/src/main/assets/public` (copies, ignorées par git) : modifier le code web puis `npm run cap:sync`. La version native (`versionName`, `MARKETING_VERSION`) et le numéro de build (0.9.3 → 903) suivent `package.json` automatiquement. Capacitor 8 demande Node 22 ou plus.

**Conventions à respecter**
- **Version** à changer à chaque modification visible, à 3 endroits : `package.json`, `index.html` (`data-version`), `sw.js` (`VERSION`). Sans ça, le téléphone garde l'ancienne version en cache. Les apps natives suivent seules (`npm run build:web`) ; chaque envoi à un store exige une version plus haute que le précédent.
- Nouveau fichier JS : l'ajouter à `FILES` dans `sw.js` **et** à `MODULES` dans `tools/build-artifact.mjs` (ordre des dépendances). Les modules sont concaténés pour l'artifact : **pas deux noms de haut niveau identiques** entre modules (le build échoue sinon).
- Sauvegarde : `js/storage.js`, schéma **4**. Tout changement de format = `SCHEMA + 1` et conversion dans `migrate()`.
- Textes : toujours via `t()` dans `js/i18n.js`, FR et EN avec les mêmes clés (un test le vérifie). Pluriels : clés `.one` / `.other` et `tn()` (0 au singulier en français).
- Modifier `generator.js`, `rater.js`, `BANDS`, `BREATHER`, `BREATHER_SINGLES` ou `SINGLES_SLACK` change toutes les grilles (un test le signale). Un niveau sur 3 est une respiration (facile, 2 cases isolées) ; la grille du jour n'en dépend pas.
- Thème sombre uniquement. Police pixel : Press Start 2P (attention, certains accents en majuscules s'affichent mal : éviter `text-transform: uppercase` sur cette police).
- Commits en français, identité `Invadoku <invadoku@localhost>`.

**Mise en ligne (à chaque modification)** : Vercel publie `main`. Travailler sur la branche de session, tester, puis passer sur `main` sans redemander (règle de Fred, 30/11). En mode Auto, le push vers `main` est refusé par le contrôle de sécurité : fusionner depuis GitHub (« Create a merge commit » ou « Squash and merge », éviter « Rebase and merge » qui désaligne la branche de session), ou passer la session en « Accept edits ». Après mise en ligne : fermer et rouvrir l'app (cache du service worker), vérifier la version sur l'accueil.

**Aperçu claude.ai** : artifact privé `https://claude.ai/artifact/Lq5vqjNHhTP8Dv2VMhz1yQ`, encore en 0.9.10. Pour le remplacer, le service impose de relire toute la version en ligne (~116 000 tokens, polices intégrées) : trop lourd. Publier plutôt `dist/invadoku.html` sur une nouvelle URL si un aperçu est utile.

**Vérification** : tester chaque modification dans un navigateur (Playwright est disponible dans les sessions cloud) avant de l'annoncer. Pour l'app iOS sur ce Mac : `npm run cap:sync`, puis compiler avec `xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Debug -destination 'generic/platform=iOS Simulator' -derivedDataPath <dossier> build` et lancer `App.app` dans le simulateur (iPhone 18 Pro). Un premier essai a révélé que le double tap zoomait la vue web iOS : corrigé dans `www/` (`user-scalable=no`, version web inchangée).

## 6. Structure

```
index.html            page unique
css/style.css         thème sombre pixel art
js/app.js             interface : rendu, gestes, indices, fenêtres, Pro, grille du jour, stats
js/generator.js       grilles à solution unique
js/rater.js           note de difficulté
js/levels.js          progression des niveaux, grille du jour
js/rules.js           règles, états de case, cases bloquées (Remplir)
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
tools/                serve.mjs, make-icons.mjs, build-artifact.mjs, build-web.mjs
.vercelignore         fichiers exclus du site web (ios/, android/, www/, tests/, tools/, docs/…)
capacitor.config.json identifiant app.invadoku, dossier web www/
ios/, android/         projets natifs Capacitor (www/ copié dedans par cap sync)
docs/SORTIE.md        liste de sortie détaillée
```

## 7. Site web (Vercel)

- Projet Vercel `invadoku`, relié au dépôt GitHub. **Production = branche `main`** : chaque version poussée sur `main` met le site public à jour automatiquement. Il doit rester en ligne et à jour à chaque version pendant la préparation des stores.
- Toute autre branche poussée crée seulement un **aperçu** (lien séparé), protégé par connexion Vercel. Pour le vérifier depuis le Mac : `vercel curl <URL complète de l'aperçu>/chemin` (la CLI est connectée au compte ; `vercel ls invadoku` liste les déploiements).
- `.vercelignore` garde le site identique à la version web : vérifié sur l'aperçu de `feat/capacitor` le 29/11 (jeu servi, god mode et service worker actifs, `ios/`, `android/`, `tests/` en 404).
- `feat/capacitor` est fusionnée dans `main` (0.9.14). Le `.vercelignore` reste valable : à revérifier sur le site après la fusion (jeu servi, `ios/`, `android/`, `tests/` en 404).
