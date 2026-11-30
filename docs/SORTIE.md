# Préparer la sortie

Rien ici n'est urgent : c'est la liste à cocher avant une sortie publique.

## 1. Essai privé (maintenant)

| Option | Hors ligne sur téléphone | Accès | Coût |
|---|---|---|---|
| Serveur local (`npm start`) | Non (HTTP) | Même wifi | 0 € |
| Cloudflare Pages + Cloudflare Access | Oui (HTTPS) | Adresses e-mail autorisées | 0 € jusqu'à 50 personnes |
| GitHub Pages | Oui (HTTPS) | Public, sauf offre payante | 0 € |

## 2. Avant une sortie publique

- [ ] **Nom** : chercher « Invadoku » dans les bases de marques (INPI pour la France, EUIPO pour l'Europe, WIPO Global Brand Database). « Space Invaders » est une marque de Taito ; le préfixe « Invad- » s'en approche.
- [ ] **Domaine** : réserver le nom de domaine retenu.
- [ ] **Graphismes** : sprites dessinés pour ce jeu. Les garder distincts de ceux de Space Invaders.
- [ ] **Polices** : licence SIL OFL 1.1, fichiers de licence dans `fonts/`. Rien d'autre à faire.
- [ ] **Confidentialité** : le jeu ne collecte rien et ne contacte aucun serveur. Rédiger une page courte qui le dit (exigée par les stores).
- [ ] **Accessibilité** : vérifier la lisibilité des couleurs de zones pour les daltoniens (ajouter un motif par zone si besoin).
- [x] **Langues** : français et anglais (`js/i18n.js`, phrases des indices dans `js/hints.js`). Le manifeste (nom, description) reste en français.

## 3. Stores (plus tard)

Emballer le même code avec Capacitor :

| Store | Compte | Outil |
|---|---|---|
| Google Play | 25 $ une fois | Android Studio |
| App Store | 99 $/an | Mac + Xcode |

Fait : Capacitor 8, projets `ios/` et `android/`, identifiant `app.invadoku`, `npm run cap:sync`. Reste : générer les icônes aux formats des stores.

## 4. Modèle économique (en place dans le code)

| | Sans achat | Invadoku Pro (achat unique, 3,99 €) |
|---|---|---|
| Niveaux 1 à 10 | Indices (6 au départ, +1 tous les 2 niveaux) | Pareil |
| Niveau 11 et suivants | On joue, sans indice | Indices |
| Mode Comprendre | 5 utilisations au total | Illimité |
| Grille du jour, stats, partage | Oui | Oui |
| Publicité | Jamais | Jamais |

L'offre Pro s'affiche à la fin du niveau 10, en touchant un indice verrouillé, quand Comprendre est épuisé, et dans le menu.
« Réinitialiser la progression » conserve l'achat.

### À brancher à l'emballage (Capacitor)
- [x] **Couper le god mode** : fait automatiquement par `npm run build:web` dans les apps (Apple refuse les fonctions cachées, règle 2.3.1).
- Remplacer `store` dans `js/pro.js` par le module d'achat (RevenueCat ou `cordova-plugin-purchase`), produit non consommable `invadoku_pro`.
- Afficher le prix renvoyé par le store à la place de `pro.price` (prix local et devise).
- Garder le bouton « Restaurer mes achats » (exigé par Apple et Google).
- Activer le partage familial sur l'achat (App Store Connect).
