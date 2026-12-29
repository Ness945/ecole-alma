# Les ateliers

Un atelier est un module `frontend/js/<nom>.js` inscrit dans `activities.js`. Il n'accède ni au DOM ni au stockage : `app.js` s'en charge.

| Champ | Rôle |
|---|---|
| `id`, `title`, `short` | identifiant, titre de la page, une ligne courte pour l'enfant |
| `art()` | dessin SVG de la carte (décoratif) |
| `menu(state, paused)` | page de choix ; boutons `data-action="act-start"` avec des `data-…` libres ; `paused` est la partie en pause ou `null` (bouton `act-resume`) |
| `start(state, data)` | crée la partie (objet JSON simple) ou renvoie `null` |
| `act(game, name, data)` | traite `data-action="act-<name>"` (ou un `<form data-act="<name>">`, champs dans `data`) ; modifie `game` et renvoie `{ entry?, say?, focus?, go? }` ; `go` est la page à ouvrir ensuite |
| `key(game, touche)` | facultatif : clavier physique ; même retour que `act`, ou `null` si la touche ne sert pas |
| `view(game, state)` | HTML de la partie |
| `speech(game)` | texte lu par le bouton `act-listen` |
| `valid(game)` | vrai si une partie sauvegardée peut être reprise |
| `rewardId(game)` | suffixe de la récompense, donnée une fois par jour |
| `praise(game)` | facultatif : titre de fin |
| `allowed(state, game)` | facultatif : `false` si la partie en pause ne peut plus être reprise (leçon retirée par le parent) |
| `settle(state, game)` | facultatif : appelé après chaque geste, une fois la réponse enregistrée, pour ranger un souvenir dans la sauvegarde |
| `closable(game)` | facultatif : vrai quand la partie est finie mais encore affichée ; quitter la page la termine et donne la récompense |

`entry` : `{ skill, correct, assisted, skip, dimension, fingerprint, error, prompt, answer, expected, hints }`. Une seule entrée par question, au premier essai validé. Une question aidée porte `assisted: true`. Si le parent a marqué la leçon « Pas encore abordé », rien n'est enregistré.

`teach: { find, do, why, help, said }` marque une leçon donnée au compagnon (`palLesson`). Elle est toujours `assisted` et n'entre ni dans les taux de réussite, ni dans le palier, ni dans la date de révision, ni dans les devoirs.

`act-open` avec `data-f` ouvre directement une leçon, sauf si une partie du même atelier attend.

La partie est terminée quand `game.finished` vaut `true`. La partie en cours vit dans `state.activity = { id, at, game }`, facultative, au plus 6 000 caractères : illisible, elle est retirée sans toucher au reste de la sauvegarde.
