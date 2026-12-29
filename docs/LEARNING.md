# Apprendre autrement (0.27)

- **Étapes de Luna** (`luna-steps.js`) : déduites de l'énoncé. Énoncé non reconnu, bilans et aventures : explication écrite habituelle. Rien n'est enregistré ; à la fin, la même notion revient tout de suite.
- **Thèmes imposés, mode court** (`imposed.js`) : `mode: "day"` sur un thème. Cinq réussites dans la journée (aide permise) ouvrent le royaume jusqu'à minuit. Sans `mode`, le blocage reste strict. Un thème ajouté dans la journée demande sa propre part.
- **Je suis la maîtresse** (`teacher.js`) : trois lignes, une fausse ; la trouver, la corriger, l'expliquer. Une réponse enregistrée par copie, de type « reconnaître ».
- **Échauffement** (`extras.js`, mode `daily`) : trois notions vues il y a au moins deux jours, sans énoncé long. À défaut, trois défis ordinaires. Une fois par jour, sans rallonge après une erreur.
- **Tu es sûre ?** : une question sur trois, si la notion a déjà trois réponses. Enregistré dans `confidence`, résumé dans le suivi parent.
- **Dictée magique** (`dictation.js`) : `dictation = {at, words}` et `dictationLog` (200 entrées au plus). Un mot est su après deux dictées de suite sans aide.
- **Défi sans écran** (`offscreen.js`) : `offscreen = {at, n, custom, claimed, done}`. Un par jour, validé dans l'espace parent.

Tous les champs sont facultatifs, validés par `core.js` et réunis par `sync.js`. Tests : `luna-steps`, `learning-ideas`, `imposed`, et `learning-browser.mjs`.
