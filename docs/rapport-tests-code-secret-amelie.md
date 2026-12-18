# Rapport de tests du Code secret d’Amélie

**Exécution du 3 décembre 2026** · **API commune 0.2**

Les **21 groupes de tests de l’API** ont réussi avec les scripts publiés, ainsi que la comparaison des **1 679 616 paires secret–proposition**. Le plateau reflète les actions de l’API et les coups joués à l’écran. Un écart subsiste en mode test : le plateau affiche le secret en fin de partie, alors que le contrat prévoit qu’il reste caché. [Jeu publié](https://amelieheg.github.io/code_secret_1/) · [Mode test publié](https://amelieheg.github.io/code_secret_1/?autre=conserve&test=1) · [Relevé des vérifications](preuves/testeur-api-jeu-amelie.txt)

## Résultats

| Contrôle | Résultat attendu | Résultat observé |
| --- | --- | --- |
| État initial et configuration | Avec `test=1`, l’API 0.2 démarre en `not-started`. En mode normal, une partie démarre immédiatement. `getConfig()` et `getState()` renvoient des copies indépendantes. | Conforme sur la copie en navigateur, y compris pour l’absence d’API en mode normal. Le site publié affiche les deux états initiaux attendus. |
| Démarrage avec `startGame()` | Un secret imposé est utilisé. Un démarrage valide réinitialise la partie. Un démarrage invalide préserve l’état et l’écran. | Conforme. Le tirage contrôlé sous Node.js confirme quatre appels par démarrage aléatoire, les répétitions et la possibilité de deux tirages identiques successifs. |
| Propositions avec `submitGuess()` | Les exemples T01 à T09 donnent les indices prévus. Les refus suivent les priorités du contrat et ne consomment aucun essai. | Conforme. T09 donne **1 bien placée et 2 mal placées**. Sur le site publié, la validation d’une proposition vide affiche une explication et laisse le compteur à l’essai 1. |
| Calcul exhaustif | Un calcul indépendant confirme les indices et les états pour chaque paire ordonnée de codes à quatre positions parmi six couleurs. | **1 679 616 sur 1 679 616** sous Node.js. |
| Historique, fins de partie et reprise | Les coups et les indices restent dans l’ordre. Une victoire est possible à chaque essai. Après dix coups incorrects, la partie est perdue et la validation est bloquée. Une nouvelle partie remet le compteur à zéro. | Conforme. Sur la copie en navigateur, un dixième coup saisi à l’écran donne `won` ou `lost` dans l’API selon le scénario. Sur le site publié, le compteur atteint 10/10 lors d’une défaite et « Nouvelle partie » réinitialise la saisie. |
| Affichage du secret en mode test | Aucun champ de solution dans l’API et aucun affichage séparé du secret imposé sur le plateau. | Les réponses de l’API passent. Le plateau affiche le secret après victoire et défaite sur la copie testée. Le cas de la défaite a aussi été reproduit sur le site publié. |
| Largeurs réduites | Le jeu tient dans la largeur disponible. | Aucun défilement horizontal mesuré à **320 et 390 px utiles** sur la copie. À **305 px utiles**, une largeur de défilement de 320 px a été mesurée. |

## Écarts observés et reproduction

1. **Révélation du secret en mode test.** Ouvrir le jeu avec `?test=1`, lancer une partie et répéter une proposition incorrecte jusqu’au dixième essai. Lors de l’essai en ligne, quatre rouges ont donné **0 bien placée et 0 mal placée** à chaque coup. Le plateau a ensuite dévoilé **vert–vert–orange–orange**. Sur la copie, le même comportement a été confirmé avec un secret imposé. [Contrat API 0.2, sections 2 et 3](https://docs.google.com/document/d/1hxqc3QfG0PTknulNIisBvg-0h0W7CjRe6eHC1q_jBYU/edit)
2. **Accord dans le libellé d’accessibilité de l’historique.** Pour un résultat de 1/0 sur le site publié, le libellé du plateau indique « 1 bien placées, 0 mal placées ». Le message visible sous la palette emploie correctement « 1 bien placée, 0 mal placée ». Les valeurs sont identiques.

## Méthode et limites

Les scripts publics `game.js` et `api.js` ont été testés dans Node.js 24.22.3 avec les mêmes 21 groupes et le même calcul de référence que pour le jeu de Linda. Le calcul compte toutes les correspondances de couleurs, puis retranche les bien placées pour obtenir les mal placées. Cette énumération s’est déroulée localement.

Pour les scénarios déterministes de l’interface, un serveur local a servi le HTML, le CSS et les scripts de jeu récupérés sur GitHub Pages. Le banc a comparé l’écran à l’état renvoyé par l’API après les actions testées. Les parcours manuels ont été effectués directement sur le site publié, avec validation et redémarrage au clavier. Le guide d’installation s’ouvre sur le site. L’installation, le cache hors ligne, les appareils physiques et l’outil de l’enseignant restent hors du périmètre de cette exécution. [Règles communes code-couleurs-1.0](https://docs.google.com/document/d/17RUqUnEvIilitiNSY1kbK0QT7vBVcUeAT3L6ONJN8XU/edit) · [Suite de tests partagée](../api-checks.js) · [Calcul exhaustif](../tests.cjs)
