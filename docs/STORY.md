# Le Grand Livre des Lucioles — version 0.8

## Choisir sa mission

- L'enfant (ou le parent) choisit toujours : **Choisir ma mission** → matière → leçon. Une leçon dont les prérequis ne sont pas vus **s'ouvre quand même** : Luna conseille seulement de commencer par la notion préparatoire, avec un bouton facultatif. Plus de page bloquante (cas de la multiplication jamais vue).
- Le bouton d'accueil « Ma mission » devient **Laisser Luna choisir** : c'est le choix automatique, il n'est plus présenté comme la seule voie.
- Après une leçon, **S'entraîner davantage →** (sur la page de la leçon, une fois la notion ouverte) et **Encore des défis sur ce thème** (à la fin d'une mission ciblée) lancent 6 nouveaux défis sur la même notion, avec des exemples différents.

## Le Grand Livre (160 chapitres)

- 5 livres de 20 chapitres : la forêt des lucioles, le village des marchands, la montagne des étoiles, la bibliothèque flottante, l'île des saisons. Fil conducteur : les pages du Grand Livre se sont envolées ; chaque livre en retrouve une. Données dans `story-data.js`, logique dans `story.js`, écrans dans `story-ui.js`.
- Chaque chapitre est lié à un petit pouvoir existant (les 30 sont couverts). Il affiche l'histoire, la leçon de la notion et son animation, puis une mission de 6 défis (extensible jusqu'à 16 en cas d'erreurs, comme les autres missions).
- Les chapitres 1 à 3 sont les trois parties du pont (inchangées) ; la clairière reste accessible.
- **Choix libre** : le livre propose le premier chapitre non terminé, mais tous les chapitres non terminés sont ouvrables, dans n'importe quel livre. Ouvrir un chapitre ouvre sa notion (comme une découverte explicite).
- **Un chapitre terminé disparaît des listes** : il n'est plus proposé ni dans le livre ni sur l'accueil. Il reste seulement dans « Mon journal » (liste repliée) et dans le compteur. La validation se fait à la fin de la mission (récompense unique, comme le pont) : c'est de la participation, pas une preuve de maîtrise ; la maîtrise reste calculée séparément par notion.
- Sauvegarde : champ facultatif `session.chapter` (4 à 160), strictement validé avec l'identifiant `story:<n>:<uuid>` et la compétence du chapitre. Les chapitres terminés sont lus dans `completed` ; aucune migration.

Le jardin extensible et les compagnons à adopter de la 0.8 ont été remplacés par « Chez Alma » : voir [WORLD.md](WORLD.md).

## Cache hors ligne

`story-data.js`, `story.js` et `story-ui.js` sont dans le cache (`content-v12`). Aucune ressource réseau nouvelle.

## Accessoires de l'aventurière (0.8)

31 accessoires s'ajoutent aux 14 existants (45 au total), dessinés dans `avatar-art.js` (même source unique pour le personnage et l'icône) :
- **Sur la tête** (10) : serre-tête chaton, oreilles de lapin, bonnet à pompon, béret, diadème de cristal, chapeau de paille.
- **Visage** (nouveau) : lunettes rondes, lunettes cœur, étoiles de fête, masque de fée.
- **Autour du cou** (nouveau) : écharpe rayée, collier d'étoile, collier de perles, médaille d'exploratrice, nœud papillon.
- **Dans le dos** (nouveau) : ailes de fée, de papillon, de dragon (dessinées derrière la cape).
- **Capes** : cape royale, ciré jaune. **Tenues** : robes océan, nuit étoilée, cerise, des prés.
- **Chaussures** : bottes de pluie, baskets arc-en-ciel, ballerines. **Dans la main** : ballon, bouquet, livre magique, parapluie.
Prix de 8 à 34 pièces. Les emplacements `face`, `neck` et `back` sont facultatifs dans la sauvegarde : les anciennes restent valides.
