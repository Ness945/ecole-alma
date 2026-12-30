# Signaler une question

Sous chaque question des missions, des révisions, des bilans et des quatre ateliers, un bouton discret : **Cette question est bizarre**. Un toucher suffit, avant ou après la réponse. La question ne passe pas, l'essai reste compté, et « Annuler » reprend un geste fait par erreur.

Dans l'espace parent, **Aujourd'hui** annonce le nombre de questions signalées. **Ses progrès** montre chaque énoncé, les choix proposés, la réponse attendue et celle de l'enfant. « C'est réglé » retire la ligne. « Copier la liste » prépare un texte sans prénom ni code.

## Données (`flags.js`)

`state.flags = { items: [{ id, at, done, from, prompt, options, expected, answer, ref }] }`, 60 lignes au plus. `id` réunit la notion et une empreinte de l'énoncé : la même question signalée deux fois ne fait qu'une ligne. `ref` garde la graine, le niveau et la forme pour retrouver la question.

Entre deux appareils, la dernière action l'emporte : une ligne réglée ne revient pas, une question signalée de nouveau revient. Rien n'est envoyé ailleurs que dans la sauvegarde.

Un atelier déclare sa question avec `flag(g)`, qui rend `{ prompt, options?, expected, step? }` ou `null`. Les mini-jeux, la dictée et les découvertes n'ont pas encore ce bouton.

Vérifications : `tests/flags.test.js`, `tests/flags-browser.mjs`.
