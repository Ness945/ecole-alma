# Les ateliers du village et des îles

Pour essayer les cinq lieux avec un profil fictif et deux défis par lieu, lancer `node tools/essai.mjs ateliers`. La démo utilise son propre port, 4385. Le bouton « Recommencer » réinitialise cette démo.

## Préparer une séance

Dans l’espace parent, ouvrir le programme du jour et ajouter une notion. Quand la case « Manipuler en atelier » est disponible, la laisser cochée pour proposer l’atelier. Pour une séance classique, choisir uniquement « Écrire » ou « Choisir » selon les possibilités de la notion.

La carte d’Alma indique le lieu, l’activité et l’objectif. Elle peut entrer dans l’atelier depuis la carte même si les jeux attendent encore la fin des révisions. Avec les formats par défaut, « Sur fiche » permet de choisir une série classique avant de commencer. Une série en cours reprend avec la question et les gestes déjà effectués.

## Répondre avant de manipuler (0.39)

Sur certains plateaux, les gestes finissent par donner la réponse : bateaux égaux, plateaux pleins, boîte de dix. Dans une mission, ces ateliers demandent d'abord un nombre.

| Situation | Ce qu'elle fait | Ce qui est enregistré |
| --- | --- | --- |
| Vérification | Son nombre est juste avant le premier geste | Réussite sans aide |
| Entraînement | Son nombre est faux, elle le corrige en manipulant | Réussite avec aide, et l'erreur est gardée pour choisir la suite |
| Découverte | « Je préfère manipuler d'abord » | Réussite avec aide |

Les essais libres restent sans question préalable et ne sont pas enregistrés.

**La boîte de dix** (addition et soustraction, palier « Passer la dizaine ») : elle remplit la boîte de Mila, puis pose le reste à côté. 8 + 7 devient 10 + 5.

## Trouver les ateliers en se promenant

Le journal du village, le bouton « Ateliers » et les objets qui apparaissent après la découverte des trésors donnent accès aux activités. Une île propose ses propres défis. Les ateliers sont aussi disponibles avant d’avoir trouvé les trésors.

| Lieu | Activités |
| --- | --- |
| Place du village et boutiques | Préparer les plateaux de Mila, rendre la monnaie, gérer les commandes du fournil |
| Baie des perles | Distribuer les perles, lire le courrier, compléter les paniers de plage |
| Bois des lucioles | Trier les mots, préparer les étiquettes de Rose, retrouver les familles de mots |
| Mont Flocon | Régler l’horloge de la gare, organiser le départ des luges |
| Île des songes | Charger la fusée, accrocher les fanions dans l’ordre, compléter le journal de bord |

Les missions du jour apparaissent en premier dans leur lieu. Elles utilisent le suivi habituel, les indices, les objectifs, les récompenses et les limites de jeu du parent. Les essais libres permettent de se tromper, de consulter une solution puis de recommencer. Ils ne modifient ni les résultats ni le programme et ne donnent aucune pièce. Les notions marquées « pas encore abordée » sont masquées.

## Vérification

Depuis la racine du dépôt, lancer `npm test` puis `npm run check`. Démarrer l’essai local avec `node tools/essai.mjs --sans-navigateur`. Le parcours `node tests/workshops-browser.mjs playwright http://localhost:4380/` accepte le module Playwright et l’adresse du serveur en arguments. Il travaille sur un profil de test. Les parcours `programme-browser.mjs`, `revisions-browser.mjs`, `islands-browser.mjs` et `bourg-browser.mjs` couvrent aussi les fonctions partagées.
