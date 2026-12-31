# Les niveaux (0.39)

Le but : des exercices ni trop faciles, ni trop durs. Tout est recalculé à partir des réponses déjà enregistrées (`progression.js`, `levelOf`). Les seuils sont des choix de conception, à ajuster après trois semaines d'usage. Ce ne sont pas des normes scolaires.

## L'échelle de calcul

Addition, soustraction et problèmes ont sept paliers. Le niveau de départ reste celui du CE1 : deux nombres à deux chiffres.

| Ordre | Numéro enregistré | Exemple | |
| --- | --- | --- | --- |
| 1 | 0 | 4 + 3 | |
| 2 | **5** | 8 + 7, 15 − 7 | nouveau |
| 3 | 1 | 14 + 11 | départ |
| 4 | **6** | 27 + 6, 33 − 6 | nouveau |
| 5 | 2 | 28 + 17 | |
| 6 | 3 | 124 + 132 | |
| 7 | 4 | 178 + 146 | |

Les nouveaux paliers portent les numéros 5 et 6 pour ne pas renuméroter les anciens : sauvegardes, programmes du parent et numéros de fiches restent valides. **Ne jamais comparer deux numéros entre eux** : utiliser `rank`, `step` ou `ladder`.

## Monter et descendre

| Situation | Effet |
| --- | --- |
| 4 réussites sans aide sur 5, dont une écrite en calcul, au présent et en lecture | Un essai au palier supérieur s'ouvre, à partir du lendemain |
| 2 réussites sur 3 à cet essai | Le nouveau palier est adopté |
| Moins de 2 sur 3 | On garde le palier et on consolide |
| 3 difficultés sur 4, réparties sur 2 jours | On descend d'un palier |
| 2 échecs de suite | L'exercice suivant est allégé, sans changer de palier |

Une réussite aidée n'est ni un échec, ni une réussite sans aide. Une question passée (« Je ne sais pas ») compte comme une difficulté. À la mise à jour, chaque notion garde son palier (`state.levels`, photo prise une fois) ; les nouvelles règles s'appliquent ensuite.

## « Acquis »

Une seule définition partout, celle du moteur (`mastered`) : réussites sans aide sur des exemples différents et dans les formes de réponse proposées, trois jours au moins, avec un rappel réussi trois jours plus tard. Après une seule réponse, juste ou fausse, la notion est « À confirmer » et revient plus vite.

La confiance (●○○○ à ●●●●) dit combien on a observé, pas si c'est réussi : 1 ou 2 essais, 3 ou 4, 5 sur deux jours, puis 7 essais variés sur trois jours.

## Les erreurs qui reviennent

Deux erreurs du même type sur des exemples différents proposent un exemple guidé. Nouveaux types autour de 10 : se tromper de 1, oublier la dizaine (8 + 7 = 5), coller les nombres (8 + 7 = 87). Une retenue qui résiste fait d'abord revoir 8 + 7, tant qu'il n'a pas été réussi deux fois sans aide dans le mois.

## Une séance de six

Facile, adapté, adapté, **plus difficile**, adapté, facile. Le défi plus difficile n'est proposé que si deux des trois derniers essais sont réussis. Les séances plus longues reprennent ce rythme ; les plus courtes (moins de quatre défis) restent au palier normal. Après trois difficultés sur quatre dans des notions différentes, la suite s'allège.

Cela ne concerne ni les bilans, ni l'échauffement. Un niveau fixé par le parent dans le programme du jour passe toujours avant.

## Après trois semaines

Viser 75 à 85 % de réussites sans aide en entraînement. Au-dessus, abaisser `RULES.up` ou raccourcir l'attente avant l'essai ; en dessous, vérifier d'abord les prérequis et les consignes.

Tests : `tests/levels.test.js`, `tests/workshops-browser.mjs`.
