# Les ateliers

Un atelier est un module `frontend/js/<nom>.js` inscrit dans `activities.js`. Il n'accède ni au DOM ni au stockage : `app.js` s'en charge.

| Champ | Rôle |
|---|---|
| `id`, `title`, `short` | identifiant, titre de la page, une ligne courte pour l'enfant |
| `art()` | dessin SVG de la carte (décoratif) |
| `menu(state, paused)` | page de choix ; boutons `data-action="act-start"` avec des `data-…` libres ; `paused` est la partie en pause ou `null` (bouton `act-resume`) |
| `start(state, data)` | crée la partie (objet JSON simple) ou renvoie `null` |
| `act(game, name, data)` | traite `data-action="act-<name>"` (ou un `<form data-act="<name>">`, champs dans `data`) ; modifie `game` et renvoie `{ entry?, say?, focus? }` |
| `key(game, touche)` | facultatif : clavier physique ; même retour que `act`, ou `null` si la touche ne sert pas |
| `view(game, state)` | HTML de la partie |
| `speech(game)` | texte lu par le bouton `act-listen` |
| `valid(game)` | vrai si une partie sauvegardée peut être reprise |
| `rewardId(game)` | suffixe de la récompense, donnée une fois par jour |
| `praise(game)` | facultatif : titre de fin |

`entry` : `{ skill, correct, assisted, skip, dimension, fingerprint, error, prompt, answer, expected, hints }`. Une seule entrée par question, au premier essai validé. Une question aidée porte `assisted: true`. Si le parent a marqué la leçon « Pas encore abordé », rien n'est enregistré.

La partie est terminée quand `game.finished` vaut `true`. La partie en cours vit dans `state.activity = { id, at, game }`, facultative, au plus 6 000 caractères : illisible, elle est retirée sans toucher au reste de la sauvegarde.
