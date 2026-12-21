# Mon livre d'aventures

Des balades à énigmes, à vélo ou à pied, à jouer en famille sur un téléphone. Chaque lieu est un chapitre. Site statique, sans compilation.

- `vincennes/` : « Le mot perdu du bois de Vincennes », environ 3, 8 ou 10 km, dès 7 ans.

## Mettre en ligne

Dans GitHub : Settings > Pages > Deploy from a branch, branche `main`, dossier `/ (root)`.

## Paramètres et hors ligne

- Le bouton en haut à droite ouvre les paramètres : date de la version affichée, comparaison avec la version en ligne, mode hors ligne, copie de l'adresse.
- En ligne, la page lit la dernière version du site. Sans réponse au bout de 3 secondes, elle ouvre la copie enregistrée.
- « Passer hors ligne » télécharge tout, puis n'ouvre plus que la copie, jusqu'à « Repasser en ligne ».
- La progression est gardée dans le navigateur (`localStorage`), sur un seul appareil.
- `parametres.js` et `sw.js` viennent des modèles du dépôt privé `agents-skills` : les corriger là-bas d'abord.

## Ajouter un lieu

1. Copier `vincennes/` sous un autre nom et changer le tableau `S` (étapes), les parcours `M` et la clé `K`.
2. Ajouter le dossier dans `FICHIERS`, en haut de `sw.js`.
3. Remplacer la redirection de `index.html` par une liste des lieux.

## Essayer en local

`python3 -m http.server`, puis ouvrir http://localhost:8000

Polices Grandstander et Nunito, sous licence SIL OFL 1.1.
