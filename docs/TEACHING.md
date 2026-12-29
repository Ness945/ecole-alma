# Alma devient maîtresse (0.30)

L'enfant apprend quelque chose à son compagnon, s'en souvient seule quelques jours plus tard, et voit ce qu'il sait refaire grâce à elle.

## La leçon (`pal-lesson.js`, `pal-scenes.js`)
1. **La copie** : trois lignes, une seule fausse. Le compagnon a fait une erreur plausible.
2. **Le geste** : ouvrir un panier, remplir une boîte, construire une tour, choisir une fin de mot. Au toucher ou au clavier.
3. **L'explication** : une phrase parmi trois, ou « Je l'explique à un adulte ». L'application note seulement que l'enfant l'a dit ; elle n'a rien entendu.
4. **Le compagnon reformule** et note la page dans son carnet.
5. **L'essai**, facultatif : un autre exemple, sans méthode affichée. Un seul geste ramène au royaume.

Après trois essais au même endroit, Luna montre le geste. Aucune étape ne peut bloquer.

Les six leçons sont dans `pal-families.js` : `sub_borrow`, `add_carry`, `number`, `plural`, `agreement`, `present_er`. Chacune donne ses exemples, ses erreurs reconnues et ses phrases.

## Ce que Luna retient (`luna-memory.js`)
Tout est recalculé à partir des réponses, sans hasard ni horloge cachée (`now` et `seed` sont des paramètres).

- Une **confusion** demande la même erreur sur deux exemples différents, parmi les 12 derniers essais de 45 jours. Un « Je ne sais pas », une pause ou le temps passé ne comptent pas.
- Une réponse que deux erreurs peuvent expliquer (53 − 28 = 35) reste « ambiguë » : révision générale, pas d'étiquette.
- La confusion est levée après deux exemples différents réussis seule.
- Une **capacité** (`kept`) demande une réponse écrite, sans aide, sur un exemple jamais vu, au moins trois jours après la leçon. Elle peut venir d'une mission ou de n'importe quel jeu.

Ordre des invitations de l'accueil, une seule à la fois : révision imposée, partie en pause, devoir, poésie proche, rappel échu, page du cahier à vérifier, confusion, puis les propositions habituelles. Une leçon par jour au plus. « Plus tard » attend le lendemain ; le parent peut reporter de trois jours.

Si le rappel est hésitant, l'exemple est refait avec les objets, puis un autre rendez-vous est pris trois jours plus tard. Rien n'est retiré.

## Le compagnon (`pal-ui.js`)
- **Carnet** : une page par méthode, avec « Montre-moi ». « Il l'a noté avec toi » n'est pas « Il sait le refaire ».
- **Capacités** : visibles sur sa fiche et au village, rejouables, sans réponse enregistrée. Elles ne régressent jamais et ne dépendent ni du nom, ni de l'apparence, ni de l'âge du compagnon.
- **Œuf** : Luna tient la copie, l'œuf écoute, et le compagnon retrouve tout à l'éclosion.
- Les animations suivent le réglage du parent et celui de l'appareil. Chaque image a sa phrase.

## Sauvegarde
- `pal = { pages: [{ skill, ex, at, kept? }], later? }`, facultatif, six pages au plus. Une page illisible est retirée seule.
- `teach` dans une réponse : voir [ACTIVITIES.md](ACTIVITIES.md). Fusion : voir [SYNC.md](SYNC.md).

## Essayer
`node tools/essai.mjs` (port 4380) attend que l'application réponde avant d'ouvrir le navigateur. `node tools/essai.mjs demo` (port 4381) ajoute un profil inventé et un bandeau « Avancer de 3 jours » ; ce bandeau vit dans `tools/` et n'est jamais publié.
