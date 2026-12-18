# Rapport de tests de Code secret

**Exécution du 2 décembre 2026** · **Version vérifiée `6e16ed9`** · **API commune 0.2**

Les contrôles locaux ont réussi avec Node.js 24.22.3 et dans le navigateur intégré à Codex. Les **21 groupes de tests API** ont réussi dans les deux environnements. Dans Node.js, les **1 679 616 paires secret–proposition** ont également donné les indices attendus. [Relevé d’exécution](preuves/testeur-api-jeu.txt)

## Résultats

| Contrôle | Résultat attendu | Résultat observé |
| --- | --- | --- |
| Configuration et lecture de l’état avec `getConfig()` et `getState()` | La configuration correspond au contrat. L’état initial est vide, les lectures ne changent pas la partie et les données renvoyées sont des copies indépendantes. | Conforme dans Node.js et dans le navigateur. |
| Démarrages avec `startGame()` | Un secret imposé est pris en compte. Un démarrage valide vide l’historique et les erreurs. Un démarrage invalide rejette la promesse et préserve l’état, y compris le dernier refus. | Conforme dans Node.js et dans le navigateur. Avec un tirage contrôlé dans Node.js, chaque démarrage aléatoire tire quatre couleurs. Les répétitions et deux tirages identiques successifs sont acceptés. |
| Propositions avec `submitGuess()` | Les neuf exemples T01 à T09 donnent les indices prévus. Un refus respecte l’ordre de priorité des erreurs et ne consomme aucun essai. Toute proposition valide s’ajoute à l’historique dans l’ordre. | Les neuf exemples et les scénarios de refus passent dans les deux environnements. Pour T09, le secret rouge–rouge–bleu–vert et la proposition rouge–bleu–rouge–rouge donnent bien **1 bien placée et 2 mal placées**. |
| Fin de partie et reprise | La victoire est possible à tout rang, y compris au dixième essai. Dix propositions incorrectes entraînent une défaite. Les propositions suivantes ne changent plus la partie et un redémarrage remet le compteur à zéro. | Les dix rangs de victoire passent. Le navigateur confirme aussi une victoire et une défaite déclenchées par le bouton de validation au dixième essai. |
| Synchronisation avec l’interface | L’API est exposée avec `test=1` et absente en mode normal. Les actions API et les actions à l’écran modifient la même partie. Le code reste caché en mode test. | Compteur, couleurs, indices, historique et blocage vérifiés. Deux exécutions successives donnent le même bilan. La relance a été déclenchée avec Entrée. Aucun débordement horizontal mesuré à 320 et 390 px. |
| Contrôles PWA existants | Le manifeste, les ressources et les scénarios simulés de cache et d’installation satisfont les contrôles prévus. | Suite `node tests-pwa.cjs` réussie. |

## Couverture ajoutée

La suite précédente comparait **6 561 paires sur trois couleurs** en appelant directement le moteur. La nouvelle suite génère les **1 296 codes** de quatre positions sur les six couleurs et vérifie chacun contre les **1 296 propositions** via l’API. Le calcul de référence compte les correspondances de couleurs sans tenir compte de leur position, puis retranche les bien placées pour obtenir les mal placées. Le test vérifie aussi le compteur et l’état renvoyés pour chaque proposition.

Trois nouveaux groupes portent le total de 18 à 21. Ils vérifient la stabilité du secret et l’ordre de l’historique malgré des refus successifs, le redémarrage pendant une partie après un refus et la victoire à chacun des dix essais.

## Échecs et périmètre de validation

Aucun échec de test n’a été constaté dans les exécutions locales consignées. La suite exhaustive a été exécutée dans Node.js. Les résultats du navigateur portent sur les scénarios partagés et sur l’interface. La nouvelle suite reste à vérifier sur GitHub Pages, avec l’outil de l’enseignant et sur des appareils physiques.

### Complément pour le rendu du 18 décembre 2026

Les 21 groupes API et les 1 679 616 paires ont été rejoués avec succès sous Node.js 24.24.0. Le banc renforcé a également réussi dans le navigateur local, puis sur GitHub Pages après le déploiement de `581f8e2` : 21 groupes, synchronisation API/interface, fins de partie, accords et largeurs de 320 et 390 px. Les scripts du banc portent un repère de version pour éviter de réutiliser l’ancienne suite en cache. Voir le [relevé J2](preuves/tests-jalon-2.txt). L’énumération exhaustive reste un contrôle local ; l’outil de l’enseignant n’a pas été exécuté.

## Reproduire les vérifications

Depuis la racine du projet, avec Node.js 24, lancer `node tests.cjs` pour la suite complète ou `node tests.cjs --rapide` pour les scénarios sans l’énumération des paires. Les contrôles PWA se lancent avec `node tests-pwa.cjs`.

Pour le navigateur, démarrer le serveur local avec `python3 -m http.server 8000 --bind 127.0.0.1`, ouvrir [le testeur local](http://127.0.0.1:8000/tests-api.html) et sélectionner « Lancer les contrôles ». Le bilan attendu affiche « SUCCÈS : API et interface synchronisées. »

## Références

- [Règles communes code-couleurs-1.0](https://docs.google.com/document/d/17RUqUnEvIilitiNSY1kbK0QT7vBVcUeAT3L6ONJN8XU/edit)
- [Contrat de l’API commune 0.2](https://docs.google.com/document/d/1hxqc3QfG0PTknulNIisBvg-0h0W7CjRe6eHC1q_jBYU/edit)
- [Suite Node.js](../tests.cjs), [contrôles partagés](../api-checks.js) et [page du testeur](../tests-api.html)
