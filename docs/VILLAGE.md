# Le village prend vie

La place du village (« Chez moi », puis « Village ») : six habitants, une vieille boutique à rouvrir, des fêtes à préparer. Premier épisode : la pâtisserie d'Alma et l'anniversaire de Luna.

## Principes

- **Une raison de revenir, jamais un reproche.** Chaque jour a ses nouvelles, tirées de ce que l'enfant a vraiment fait. Une fête prête attend son retour, un jour ou dix. Rien ne se dégrade, rien ne se perd.
- **Une seule suite proposée** : la flèche jaune et le « ! » montrent qui a besoin d'elle. Tout le reste est libre.
- **Deux monnaies séparées.** Les missions restent la seule source de pièces. La pâtisserie a sa caisse en euros de jeu, calculée (20 € de départ, plus les recettes, moins les dépenses), qui ne sert qu'au village.
- **On ne reste jamais bloqué** : sans argent, Mila offre la farine et les courses.
- **Chaque équipement a une fonction** : table (un client reste, raconte, laisse un pourboire), recettes (trois gâteaux de plus), musique (tout le monde danse), grand four (plaques plus grandes), grande vitrine (stock doublé).

## Une journée

1. **Rouvrir la boutique** : Mila a retrouvé la clé. Ménage, couleur, nom sur l'enseigne.
2. **Cuire** : une plaque en rangées (multiplication), puis la vitrine montre le vrai stock.
3. **Servir** quatre clients. Les prix se règlent sur l'ardoise : à petit prix, un client en prend deux.
4. **Préparer un anniversaire**, dès trois clients servis : lire les réponses des invités, compter les gâteaux, faire les courses, composer le gâteau et ses bougies, décorer la place. On peut s'arrêter entre deux.
5. **Le lendemain**, la fête a lieu, avec ses décorations : bougies, partage, danse, photo gardée au tableau des nouvelles. Un nouvel anniversaire peut commencer cinq jours après le précédent.

La caisse finance aussi trois chantiers : l'étal de Rose, la fontaine et la grande horloge, qui donne ensuite l'heure vraie.

## Choisir la prochaine commande (`needs.js`)

Le choix se fait à partir des réponses déjà enregistrées (missions et boutique), sans rien montrer à l'enfant.

| Ce que montrent les réponses | Ce que fait le village |
| --- | --- |
| Une même erreur sur plusieurs exemples (retenue oubliée) | Commandes en boîtes de dix, petites, plus souvent |
| Deux échecs récents | La notion revient, au plus simple |
| Notion due après plusieurs jours | Une commande la réintroduit |
| Réussit en hésitant (indice, « pas sûre », très lent) | « Tu en es sûre ? » avant de voir le résultat |
| À l'aise | Commandes plus grandes, prix de l'ardoise dans le calcul |
| Deux difficultés de suite pendant un service | Un client sans calcul : elle choisit pour lui |

Une erreur donne d'abord une aide et un second essai, puis on regarde ensemble ; le client est toujours content. Une notion « pas encore vue » n'est jamais demandée. Une notion inconnue peut l'être au plus simple, sans être notée. Seule la première réponse est enregistrée, sous la mission `boutique:<jour>` (une par jour dans le suivi parent). Une bonne réponse compte aussi pour un thème imposé ou un devoir sur la même notion.

Limites : ces règles sont des seuils simples, pas un diagnostic. Le temps de réponse n'est qu'un indice parmi d'autres.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `bourg.js` | Règles : habitants, caisse, stock, fête, nouvelles, sauvegarde et fusion. Ne dessine rien |
| `needs.js`, `orders.js` | Quelle commande, à quelle hauteur ; énoncés et réponses |
| `pastry-ui.js` | Les gestes d'une commande |
| `bourg-ui.js` | La place, la boutique, les dialogues, la fête |
| `village-view.js`, `bourg-atlas.js` | Le dessin |
| `css/bourg.css` | Le panneau |

Sauvegarde : `state.life`, au premier niveau. Entre deux appareils, ce qui est construit, rencontré ou fêté s'additionne ; le reste suit l'appareil le plus récent.

Images : `tools/world-art/habitants.py` (`feuilles`, puis `pack`) et `bourg.py` (`objets`, `place`, `dedans`, puis `pack`), avec les mêmes caméra, lumière et palette que le reste ([WORLD.md](WORLD.md)).

## Voir la fête sans attendre demain

`node tools/essai.mjs village` ouvre une démonstration séparée (port 4382) : une partie inventée, trois points de départ et un bouton « Passer au lendemain ». Ce bandeau n'existe que dans `tools/demo/`, jamais dans le jeu publié.

## Vérifications

`tests/bourg.test.js` (caisse, stock, fête du lendemain, invités, nouvelles, sauvegardes abîmées, fusion, justesse de milliers de commandes, choix des révisions) et `tests/bourg-browser.mjs` (les deux jours joués en entier, paysage et portrait).
