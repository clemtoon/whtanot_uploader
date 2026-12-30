# Whatupload : mémo

Mini app web (une page, sans serveur) pour lister des cartes Pokémon FR et japonaises (toutes extensions) sur Whatnot depuis un iPhone.
En ligne : https://clemtoon.github.io/whtanot_uploader/ (GitHub Pages, branche `main`).

## Fichiers

| Fichier | Rôle |
|---|---|
| `core.js` | Format d'une ligne CSV Whatnot, numéro, SKU, prix auto, recherche. Partagé app + build. |
| `template.html` | L'app (UI, caméra, envoi photos, export). `/*CORE*/` est remplacé au build. |
| `catalogue.js` | `node catalogue.js` (1 min) : télécharge toutes les cartes sur TCGdex, écrit `cartes.js`. À relancer à chaque nouvelle extension. |
| `cartes.js` | Généré : les 33 585 cartes, une extension par ligne (1,5 Mo, 325 Ko compressé). Chargé par l'app. |
| `build.js` | `node build.js` : lance les vérifications sur tout le catalogue, écrit `index.html`. |
| `index.html` | Généré, c'est la page publiée. Ne pas modifier à la main. |
| `envoi-mail.gs` | Script Google Apps Script (Application Web) qui envoie le mail récapitulatif + CSV. |
| `filigrane.png` | Logo PKG rond, ajouté en bas à droite de chaque photo. `filigrane.ps1` le régénère. |
| `fond.mp4` | Fond animé de l’app, saturé par filtre CSS (Ectoplasma pixel art, épingle Pinterest de « Loopy »), en boucle, sans son, voilé en sombre. |
| `fond.jpg` | Image fixe de secours (chargement, mode économie d’énergie). |
| `apple-touch-icon.png` | Icône iPhone. Copie réduite de `../Whatupload-logo-v4.png` (script `../logos.ps1`) ; aussi affichée comme logo en haut de l’app. |

Mise à jour : modifier `core.js` / `template.html`, `node build.js`, puis committer `index.html` (et `cartes.js` s'il a changé) et pousser.

## Ce qu'on a appris

**Whatnot**
- CSV France : 21 colonnes fixes (voir `HEADER` dans `core.js`), identiques au modèle officiel « France et Belgique ».
  Pas de colonnes Rareté / Langue / Ensemble / N° : le CSV ne gère les attributs que pour les pièces. On les met dans la description.
- Le profil « De 20 g à <100 g » contient des **espaces insécables** (U+00A0) : à garder tels quels.
- Les retours à la ligne dans la description passent dans un champ CSV entre guillemets.
- Image URL 1 = photo affichée en premier. On envoie face puis dos, dans l'ordre de prise de vue.
- API Seller : retirée (le CSV par mail suffit). Code dans l'historique git, commit 4b76f4c.

**Données cartes**
- TCGdex (`https://api.tcgdex.net/v2/{fr,ja}/...`) : noms, numéros, holo (`variants.holo && !variants.normal`), rareté, images. Correction : « Élector » devient « Électhor ».
- Exclus : Pokémon Pocket (série `tcgp`), extensions chinoises rangées dans le japonais (`CS…`), doublons vides (`SM1+`…).
- Japonais : 61 extensions sans aucune carte chez TCGdex (presque tout BW et XY, une partie de S), rien sur l'époque Diamant & Perle, 30 % d'images → bouton « Carte absente ? La saisir ».
- Nom français d'une carte japonaise : n° de Pokédex → nom FR le plus fréquent + mentions (ex, Méga, d'Alola, de N…). Les dresseurs restent en japonais.
- Noms des extensions japonaises : table `SETS_JA` de `catalogue.js` (noms d'usage en anglais) ; le script s'arrête si une nouvelle extension y manque.
- Édition 1 vaut pour toute l'extension si plus de la moitié de ses cartes sont marquées ; Reverse est par carte.

**iPhone / web app**
- Les champs masqués (type mot de passe) font proposer à l'iPhone d'enregistrer un mot de passe : aucun champ de ce genre dans l'app.
- Les secrets (clé ImgBB, URL du script Google) passent par le **#fragment** du lien de l'icône d'accueil
  (`#cle=...&mail=...`). Ils ne sont jamais dans le dépôt public ni envoyés au serveur.
- Caméra intégrée via `getUserMedia` : déclencheur en rafale ; ajout automatique à la 2e photo (face + dos).
- Photos réduites à 1600 px max, en JPEG, avant l'envoi.

**Hébergement des photos** : ImgBB (gratuit, CORS ouvert). Cloudinary écarté, jugé peu pratique.

**Mail** : Google Apps Script `doPost` en Application Web (« Exécuter en tant que : Moi », « Accès : Tout le monde »).
Pour mettre à jour sans changer l'URL : Déployer, Gérer les déploiements, Modifier, Nouvelle version.

## Règles métier

- Prix : holo 15 €, sinon Édition 1 5 €, sinon 3 € (modifiable par carte). TCGdex oublie parfois « holo » : toute rareté hors Commune, Peu Commune, Rare, Rare Holo et Promo compte comme holo.
- Titre : `Nom 05/62 - Extension[ - EDITION 1| - REVERSE][ - JAP]`. SKU : `PKM-<FR|JA>-<SET>-[ED1-|REV-]<N°>`, avec `-2`, `-3` en cas de doublon dans la liste.
- Fichier exporté : `whatnot_<AAAA-MM-JJ>_<n>.csv`, où n est le numéro d'export du jour.
- Objet du mail : « Ton listing Whatnot est prêt ! ».

## Préférences de l'utilisateur

- Échanges en français. Usage 100 % mobile (iPhone), le plus fluide possible, rien à saisir.
- Style « Game Boy Color » : coque violette, boîtes blanches à double bord (menus GBC), titre aux couleurs du logo COLOR, jaune pour Exporter/Ajouter, framboise pour le bouton A, polices Press Start 2P et VT323 (Google Fonts).
- Veut des choses simples et gratuites ; préfère que Claude fasse les étapes lui-même.

## Backlog = Issues GitHub
Clément note les changements voulus en issues (app GitHub sur iPhone). Sur « traite le backlog » :
lire les issues ouvertes (`curl -s https://api.github.com/repos/clemtoon/whtanot_uploader/issues?state=open`, pas de `gh` sur le PC),
poser toutes les questions d'un coup, tout faire, une seule mise à jour publiée ; chaque commit dit `Closes #N` pour fermer l'issue au push.
