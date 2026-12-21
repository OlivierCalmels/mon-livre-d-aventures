# Mon livre d'aventures

Des balades à énigmes, à vélo ou à pied, à jouer en famille sur un téléphone. Chaque lieu est un chapitre. Site statique, sans compilation.

- `vincennes/` : « Le mot perdu du bois de Vincennes », environ 3, 8 ou 10 km, dès 7 ans.

## Mettre en ligne

Dans GitHub : Settings > Pages > Deploy from a branch, branche `main`, dossier `/ (root)`.

## Paramètres et hors ligne

- Le bouton en haut à droite ouvre les paramètres : date de la version affichée, comparaison avec la version en ligne, mode hors ligne, place utilisée, copie de l'adresse, QR code, réparation, signalement.
- En ligne, la page lit la dernière version du site. Sans réponse au bout de 3 secondes, elle ouvre la copie enregistrée.
- « Passer hors ligne » télécharge tout, puis n'ouvre plus que la copie, jusqu'à « Repasser en ligne ».
- La progression est gardée dans le navigateur (`localStorage`), sur un seul appareil.
- `parametres.js`, `qrcode.js`, `sw.js` et `impression.css` viennent des modèles du dépôt privé `agents-skills` : les corriger là-bas d'abord.

## Photos

- Une photo par étape, gardée dans IndexedDB sur l'appareil. Rien n'est envoyé.
- La page souvenir A4 (PDF ou image) est fabriquée dans le navigateur, même hors ligne.

## Navigation

- `index.html` : accueil, choix des aventures et conseils pour l'adulte. Si une aventure est commencée, il y renvoie directement.
- `vincennes/` : la page de jeu, avec la carte et l'énigme en cours. Chaque promenade a sa progression et ses photos.

## Réalité augmentée

À la dernière étape, `tresor()` affiche un coffre par-dessus la caméra, placé avec le gyroscope. Safari sur iPhone n'a pas WebXR : c'est donc fait sans bibliothèque, et cela marche hors ligne. L'ouverture est une animation 3D calculée avec Blender (`coffre/coffre.mp4`, couleur en haut et transparence en bas), recomposée en WebGL par `capteurs.js`.

## Page admin

Paramètres > « Tester l'application » ouvre `admin/` : hors ligne, stockage, GPS, boussole, caméra, coffre, photo, page A4 et itinéraire. Les essais n'effacent pas la vraie progression. `capteurs.js` contient la boussole et le coffre, communs au jeu et à cette page.

## Ajouter un lieu

1. Copier `vincennes/` sous un autre nom et changer les étapes `S`, les promenades `M`, la clé `K` et le nom du dossier dans `livre-en-cours`.
2. Ajouter le lieu dans `LIEUX`, à la fin de `index.html`, et ses conseils dans la même page. Les durées à pied, à vélo enfant et à vélo électrique se calculent à partir de `km` et `etapes` (règle dans `CLAUDE.md`).
3. Ajouter le dossier dans `FICHIERS`, en haut de `sw.js`.

## Essayer en local

`python3 -m http.server`, puis ouvrir http://localhost:8000

Polices Grandstander et Nunito, sous licence SIL OFL 1.1.
