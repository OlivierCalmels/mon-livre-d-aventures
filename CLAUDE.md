# Règles de Mon livre d'aventures

## Durées

Chaque promenade affiche toujours trois durées estimées, pauses comprises :

- à vélo, enfant : 8 km/h ;
- à vélo électrique : 16 km/h ;
- à pied : 3,5 km/h, à l'allure d'un enfant.

Ajouter 10 minutes par étape pour l'énigme, la photo et la mission. `index.html` fait le calcul (`ALLURES`, `PAUSE`, `duree`) à partir de `km` et `etapes` : ne pas écrire de durée à la main. Préciser que ce sont des estimations.

`km` compte toujours la boucle complète, retour au point de départ compris. Deux promenades sur le même circuit ont donc la même distance et les mêmes durées, quel que soit le départ. La fiche le précise : « et le retour au départ ».

`trajet` : minutes de Google Maps à vélo entre Saint-Maur et le bois (25 min, vers 16 km/h). La fiche affiche aussi le total avec l'aller-retour, converti pour chaque allure : 50 min par trajet à vélo pour un enfant.

La page de jeu note les heures (`st.t` : arrivée, énigme, photo, mission, départ) sur l'appareil, sous « L'état de la balade, pour l'adulte », avec des notes libres (`st.n`) et un bouton de partage. Elles servent à corriger les estimations. Ne pas publier les heures réelles d'une sortie, seulement des durées.

## Carte

- Nord en haut.
- Les points GPS choisis sur place par Olivier font foi : Grand Rocher en 48.831307,2.416631, entre le lac et le bois, d'où on voit bien le rocher. Ne pas revenir à l'entrée du zoo. De là, le rocher est loin : ne pas demander d'en observer les détails. On voit bien le passage piéton de la route rouge (rester avant, sur le chemin).
- Le tracé va de la première à la dernière étape. Ne pas dessiner le retour au départ.

## Énigmes

- Les baser sur ce qu'on voit sur place : compter les éléments d'un monument, lire une inscription, observer un détail.
- Ne pas faire compter les îles d'un lac. Pour un lieu sans monument, prendre un petit calcul ou une énigme sur un animal.
- Vérifier la réponse sur une source ou une photo avant de l'écrire. L'indice doit permettre de répondre même si l'accès est fermé. La mission aussi doit rester faisable (la pagode est souvent fermée).
- L'enfant peut être passager : les missions doivent se faire à pied, sans qu'il ait son propre vélo.
- Ne jamais afficher une réponse sans que l'enfant la demande.
- `vincennes/enigmes-animaux.md` garde la première série (animaux), appréciée : la réutiliser plutôt que la supprimer.

## Histoire

- Chaque trajet a une raison, donnée par l'histoire : pourquoi aller de ce lieu au suivant. À Vincennes, on suit Filou la pie, voleuse du mot magique.
- Le texte dépend du couple « départ>arrivée » (`FIL`) : si une promenade change l'ordre des étapes, ajouter le texte manquant.
- Deux ou trois phrases courtes, lisibles à 7 ans, sans donner la réponse d'une énigme.

## Histoire vraie des lieux

- Chaque étape a un paragraphe sur le lieu (`LIEU`), d'une dizaine de lignes sur iPhone (350 à 460 caractères), lisible à 7 ans.
- Pas de périphrase : employer le mot juste (douves, donjon, colonies, colonisation, vivier…). Un mot difficile s'écrit entre crochets, `[douves]`, et son explication simple va dans `MOTS` : l'enfant touche le mot pour la lire. Même règle pour les énigmes et les missions.
- Seulement des faits vérifiés sur une source. Ne jamais y donner la réponse d'une énigme ou d'une mission.
- Affiché avant l'énigme, puis replié sous « L'histoire du lieu » une fois l'étape réussie.

## Fête

- Chaque énigme réussie ouvre la fête (`fete.js`) : la porte d'un temple s'ouvre, la lettre gagnée en sort, avec message, confettis et son. La dernière étape fait sortir une étoile, puis mène au coffre.
- Avec « Réduire les animations » sur le téléphone, tout s'affiche sans bouger.

## Taille du texte

- Réglage dans Paramètres (`texte.js`, clé `livre-texte`) : normal, grand, très grand. Il agrandit les pages, jamais la fenêtre Paramètres ; les trois boutons y ont la même taille. Vérifier tout nouvel écran en « Très grand » sur 375 px de large : rien ne doit dépasser.

## Passer une étape

- Toute étape peut être passée (`st.sk`), en deux appuis. Ses lettres sont données quand même : le mot final reste possible.
- Si on passe la dernière, le coffre et l'énigme finale viennent là où on est (`st.ici`). On peut toujours revenir en arrière.

## Retour d'expérience

- Paramètres > « Copier les informations de l'aventure en cours » (`retour.js`) copie un message pour Claude : heures, durées, indices, mauvaises réponses, étapes passées, notes. Ni photo, ni position.
- Si une étape, un ordre ou une distance change, mettre aussi à jour `AVENTURES` dans `retour.js`.

## Page souvenir et mail

- Les photos y gardent leur format d'iPhone (3:4 ou 4:3), sans être coupées. On peut les recadrer (`recadrer.js`, cadre gardé dans `st.cr`) : la photo d'origine n'est jamais modifiée.
- Les infos de la balade (`st.inf` : participants, départ, retour, kilomètres) se corrigent dans l'album. Elles restent sur le téléphone : ne jamais les écrire dans le dépôt.
- « Envoyer par mail » ouvre le partage du téléphone avec le texte, la page et les photos. C'est l'utilisateur qui choisit le destinataire et envoie.

## Défilement

- Dans `index.html`, chaque vue défile dans sa propre zone (`position:fixed`, `overflow-y:scroll`), à cause d'un blocage signalé sur iPhone depuis l'écran d'accueil. Ne pas revenir au défilement de la page entière sans essai sur un vrai iPhone.
