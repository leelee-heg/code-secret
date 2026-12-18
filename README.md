# Code secret · Mastermind

Jeu solo réalisé avec Codex pour le cours. Retrouvez quatre couleurs cachées en dix essais.
La version 0.3.0 se joue dans le navigateur et peut être installée.

- [Dépôt GitHub](https://github.com/leelee-heg/code-secret)
- [Application publiée](https://leelee-heg.github.io/code-secret/)
- [Version de rendu J2 · tag `final`](https://github.com/leelee-heg/code-secret/tree/final)

Le rendu J2 réunit le jeu **0.3.0**, la suite renforcée de **21 groupes API**, les tests exhaustifs et cette documentation. Le tag `final` désigne cet ensemble ; `jalon-1` conserve le premier rendu.

## Comment jouer

Choisissez quatre couleurs de gauche à droite, puis cliquez sur **Valider l’essai**.
La palette contient rouge, bleu, vert, jaune, orange et violet. Les répétitions sont autorisées.
Une proposition incomplète est expliquée et le compteur reste au même essai.

Les indices indiquent combien de couleurs sont bien placées et combien sont présentes ailleurs. Chaque occurrence compte une seule fois.
Quatre couleurs bien placées donnent la victoire, même au dixième essai. Après dix essais incorrects, le jeu révèle le code en mode normal.
**Nouvelle partie** efface l’historique et tire un nouveau code.

Les règles suivent l’annexe `code-couleurs-1.0`. [Énoncé du projet](https://docs.google.com/document/d/17RUqUnEvIilitiNSY1kbK0QT7vBVcUeAT3L6ONJN8XU/edit)

## Organisation et décision prise avec Codex

Le moteur et l’affichage sont séparés. Cela permet de vérifier les indices avec un code secret connu.

### Une correction expliquée

J’ai retenu la proposition de Codex d’afficher « V » pour le vert et « Vi » pour le violet, afin de distinguer les deux couleurs dans l’historique même sans se fier à la couleur des pions.

**Même essai avant et après.** Choisir vert–violet–vert–violet, valider et lire les symboles dans l’historique.
**Attendu.** Le vert et le violet ont des symboles distincts.
**Avant** (`a7b1e6c`). L’historique affichait **V V V V**.
**Après** (`ded079f`). Le même essai affiche **V Vi V Vi**.

[Capture avant](docs/preuves/symboles-avant.png) · [Capture après](docs/preuves/symboles-apres.png)

## API commune 0.2

Ouvrez le [jeu en mode test](https://leelee-heg.github.io/code-secret/?test=1), puis la console du navigateur.
L’objet `window.codeSecretTest` expose `getConfig()`, `getState()`, `startGame()` et `submitGuess()`.
Le mode test démarre sans partie active. L’API et l’interface agissent sur la même partie.

Le banc publié a validé 18 groupes de contrôles, dont T01 à T09, le 25 novembre 2026 sur le commit `bb2cfe7`.
Le **18 décembre 2026**, la suite renforcée de **21 groupes** et les contrôles de synchronisation avec l’interface ont également réussi sur GitHub Pages, après le déploiement de `581f8e2`. Le [relevé J2](docs/preuves/tests-jalon-2.txt) décrit cette vérification.
[Contrat API 0.2](https://docs.google.com/document/d/1hxqc3QfG0PTknulNIisBvg-0h0W7CjRe6eHC1q_jBYU/edit) · [Banc publié](https://leelee-heg.github.io/code-secret/tests-api.html) · [Relevé de publication](docs/preuves/api-0.2-publication.txt)

## Vérifications du jeu et de l’API

Scénarios rejoués localement le 18 décembre 2026 sur le jeu 0.3.0 au commit `6a54e70`, avant la publication du rendu. Le moteur et l’API sont conservés ; le rendu inclut aussi les tests renforcés décrits ci-dessous. [Relevé des tests J2](docs/preuves/tests-jalon-2.txt)

| Version testée | Action | Attendu | Obtenu |
| --- | --- | --- | --- |
| `6a54e70` · jeu | Valider une proposition vide à l’écran | Un message de refus s’affiche et le compteur reste à zéro | Message « Couleur non autorisée », compteur 0/10 |
| `6a54e70` · API | Imposer rouge–rouge–bleu–vert et proposer rouge–bleu–rouge–rouge | 1 bien placée et 2 mal placées | `getState()` renvoie 1 bien placée et 2 mal placées après un essai |
| `6a54e70` · mode test | Imposer quatre rouges et proposer dix fois quatre bleus | Défaite à 10 essais, validation bloquée, code caché | Défaite à 10/10, validation désactivée et code toujours caché |

### Tests renforcés et preuves complémentaires

Le [rapport complet des tests du jeu et de l’API](docs/rapport-tests-api-jeu.md) détaille les contrôles du **2 décembre 2026**, leurs attendus, leurs résultats et leurs limites. Il distingue les exécutions locales des vérifications sur le site publié. Le [relevé d’exécution](docs/preuves/testeur-api-jeu.txt) est conservé avec les preuves.

| Vérification | Attendu | Résultat consigné |
| --- | --- | --- |
| 21 groupes API, dont T01–T09 | Configuration et copies indépendantes, refus sans essai, historique stable, redémarrage et victoire possible à chacun des dix essais | Tous réussis le 2 décembre localement ; le 18 décembre dans Node.js, le navigateur local et sur GitHub Pages |
| 1 679 616 paires secret–proposition sur les six couleurs | Indices égaux à un calcul indépendant, compteur et état cohérents | Toutes réussies dans Node.js le 2 décembre, puis le 18 décembre avec Node.js 24.24.0 |
| Interface et API sur la même partie | Actions dans les deux sens, compteur et historique synchronisés, victoire et défaite au dixième essai | Réussis dans le navigateur local le 2 décembre, puis le 18 décembre ; aucun débordement à 320 et 390 px. Deux exécutions successives consignées le 2 décembre |
| Fenêtre à 412 px dans le navigateur intégré à Codex | Commandes utilisables, indices et historique conservés, aucun débordement horizontal | Vérifié le 26 novembre ; ce contrôle est distinct de l’essai sur téléphone physique |
| Accords du résumé des indices | « placée » pour 0 et 1, « placées » à partir de 2 | Défaut « 1 bien placées » reproduit puis corrigé ; cas 0/0, 1/1 et 2/2 réussis. [Preuve avant/après](docs/preuves/accords-indices.txt) |
| Ressources PWA et fonctionnement hors connexion | Manifeste et icônes valides, cache propre au jeu, mode test sur le réseau | Contrôles PWA simulés réussis le 26 novembre et le 18 décembre ; véritable cache vérifié séparément dans le navigateur et sur GitHub Pages le 26 novembre. [Relevé PWA](docs/preuves/pwa-0.3.0.txt) |

Pour relancer les tests sous **Node.js 24**, exécutez `node tests.cjs` depuis la racine du dépôt. `node tests.cjs --rapide` omet seulement les paires exhaustives ; `node tests-pwa.cjs` lance les contrôles PWA, dont le repli hors ligne et l’installation sont simulés.

Pour les contrôles du navigateur, lancez `python3 -m http.server 8000 --bind 127.0.0.1`, ouvrez `http://127.0.0.1:8000/tests-api.html` et sélectionnez « Lancer les contrôles ». Le bilan attendu est « SUCCÈS : API et interface synchronisées. »

## Essai sur smartphone

Sur un **Google Pixel 8 avec Chrome**, le scan du QR code a ouvert le jeu. Après installation, le lancement depuis l’icône et le jeu ont fonctionné avec et sans mode avion lors de l’essai du 26 novembre 2026.

## Retour sur le jeu d’une camarade

J’ai testé le jeu d’une camarade. La sélection des couleurs est facile et les indices restent visibles dans l’historique. Si une couleur manque, le jeu l’indique sans faire perdre d’essai. Après une défaite, il affiche le code secret.

## Limites

Recharger la page lance une nouvelle partie. L’installation sur ordinateur reste à confirmer. L’outil de test de l’enseignant n’a pas été utilisé lors de ces vérifications.

Les contrôles automatisés du cache ne remplacent pas l’essai réel sur Pixel 8 ; les autres appareils et une mise à jour pendant une partie restent à vérifier. Les références Git des anciennes corrections sont issues de l’historique local ; les captures et relevés associés sont fournis dans le dépôt.
