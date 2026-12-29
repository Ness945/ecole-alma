# Apprendre autrement (0.27 et 0.28)

- **Étapes de Luna** (`luna-steps.js`) : déduites de l'énoncé. Énoncé non reconnu, bilans et aventures : explication écrite habituelle. Rien n'est enregistré ; « Un autre défi » attend la fin des étapes ou la lecture de l'explication. À la fin, la même notion revient tout de suite.
- **Thèmes imposés, mode court** (`imposed.js`) : `mode: "day"` sur un thème. Cinq réussites dans la journée (aide permise) ouvrent le royaume jusqu'à minuit. Sans `mode`, le blocage reste strict. Un thème ajouté dans la journée demande sa propre part.
- **Je suis la maîtresse** (`teacher.js`) : trois lignes, une fausse ; la trouver, la corriger, l'expliquer. Une réponse enregistrée par copie, de type « reconnaître ».
- **Échauffement** (`extras.js`, mode `daily`) : trois notions vues il y a au moins deux jours, sans énoncé long. À défaut, trois défis ordinaires. Une fois par jour, sans rallonge après une erreur.
- **Tu es sûre ?** : une question sur trois, si la notion a déjà trois réponses. Enregistré dans `confidence`, résumé dans le suivi parent.
- **Dictée magique** (`dictation.js`) : `dictation = {at, words}` et `dictationLog` (200 entrées au plus). Un mot est su après deux dictées de suite sans aide.
- **Défi sans écran** (`offscreen.js`) : `offscreen = {at, n, custom, claimed, done}`. Un par jour, validé dans l'espace parent.

Tous les champs sont facultatifs, validés par `core.js` et réunis par `sync.js`. Tests : `luna-steps`, `learning-ideas`, `imposed`, et `learning-browser.mjs`.

## Ajouts de la 0.28

- **Ateliers** (`activities.js`, `posed.js`, `problem-stories.js`, `reading-tales.js`) : la partie en cours est dans `activity = {id, at, game}` (6 000 caractères au plus) et se retrouve après une pause. Contrat : [ACTIVITIES.md](ACTIVITIES.md).
- **Dictée** : `dictationLog` accepte `hear` (mal entendu : neutre, ne retire ni n'ajoute rien), `slip` (faute de frappe), `help`, `skip` et `miss` (type de faute). Une dictée en cours n'est pas gardée après un rechargement ; les mots terminés le sont.
- **Poésie** : `poemLog` garde `text` et `from` pour ne pas confondre deux versions d'un texte ; `poem.heard` contient les dates où un adulte l'a entendue réciter.
- **Mission rangée** (`parked`) : une mission en cours est mise de côté pendant une révision imposée stricte, puis rendue à la même question.
- **Cahier et devoirs** : refaire le même exemple ne compte qu'une fois. Une page revient trois jours après sa réparation et dit pourquoi.
- **Luna** (`learn.js`, `nextStep`) : une seule proposition, dans l'ordre : révision imposée, mission en pause, première leçon, puis ce qui aide le plus.
- **Résumé parent** (`digest.js`) : une réussite récente, une difficulté qui se répète, une activité de cinq minutes, toujours avec les effectifs. Peu de réponses : le résumé le dit.
- **Copies de secours** (`backups.js`) : une par jour, sept au plus, dans la base `academie-secours` du navigateur. Elles ne quittent pas l'appareil et disparaissent si l'on efface les données du site : l'export reste nécessaire.
- **Questions en pause** : `questionBank: 28` marque les questions tirées des listes de la 0.28. Sans ce champ, l'énoncé d'origine de la 0.27 est retrouvé.

Tests : `robustness`, `dictation`, `posed`, `problem-stories`, `reading-tales`, `worksheet`, `contents-answers`, et leurs parcours `-browser.mjs`.
