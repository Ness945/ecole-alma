# Vérification de la version initiale

## Version 0.39

516 tests unitaires et 45 parcours navigateur. Nouveau : `levels.test.js` (paliers ajoutés, montée et descente, mise à jour sans changement de palier, « Acquis », confiance, erreurs autour de 10, séance de six, ateliers). `workshops-browser` joue les trois situations de la boîte de dix. `imposed-browser` échouait déjà en 0.38 : il attendait une question à l'écran là où un atelier s'ouvre désormais.

Non vérifiés : vraie tablette, voix réelles, vrai NAS, effet réel des seuils sur trois semaines.

## Version 0.38

493 tests unitaires et 45 parcours navigateur. Nouveaux : `program.test.js` (sauvegarde, avancement, quatre modes d'accès, réglages d'un exercice, propositions de Luna, semaine et répétitions, deux appareils, bilan) et `programme-browser` (journée préparée sur un téléphone, missions jouées en paysage et en portrait, fin d'un moment de jeu, sortie d'une mission trop dure, thème imposé qui passe devant). `imposed-browser` vérifie aussi un programme préparé sur un téléphone, reçu et joué sur la tablette, puis relu sur le téléphone, avec le service du NAS lancé en local.

Non vérifiés : vraie tablette, voix réelles, fichiers .bat sous Windows, vrai NAS.

## Version 0.37

481 tests unitaires et 44 parcours navigateur. Nouveaux : `trouvailles.test.js` (chaque image existe, chaque meuble a une fonction et une place, accessoires cumulés, couleurs, ancienne sauvegarde, deux appareils dont un en 0.36, tenue surprise, heure et jour) et `penderie-browser` (miroir, malle, marelle, essayage, couleur, achat, cumul, compagnon, mur, réouverture et boutique, en paysage et en portrait). La fluidité de l'accueil est celle de la 0.36 sur la même machine.

`pause-browser` dépend de minuteries et échoue parfois sur une machine chargée, avec la 0.36 comme avec la 0.37. `care-browser` et `pal-browser` ont échoué une fois, quand trois navigateurs tournaient ensemble ; rejoués seuls, ils réussissent.

Non vérifiés : vraie tablette (fluidité, mémoire), voix réelles, fichiers .bat sous Windows, vrai NAS.

## Version 0.36

470 tests unitaires et 43 parcours navigateur. Nouveaux : `bourg.test.js` et `bourg-browser` (deux jours joués en entier, en paysage et en portrait). Le passage au lendemain est simulé par le test, qui avance la date de la page ; rien de tel n'existe dans le jeu. `revisions-browser` passe maintenant par la carte pour rejoindre les boutiques.

Non vérifiés : vraie tablette (fluidité), voix réelles, fichiers .bat sous Windows, vrai NAS.

## Version 0.35

453 tests unitaires et 42 parcours navigateur. Nouveaux : `flags.test.js`, `pause.test.js`, `robot.test.js` et les parcours `flags-browser`, `pause-browser`, `robot-browser` (douze parcours joués, en paysage et en portrait). `outings-browser` est ajouté aux essais automatiques.

Deux tests de la version précédente échouaient sur GitHub sans défaut du jeu : `revisions-browser` calculait l'ordre des réponses hors du navigateur, et `problem-stories-browser` comptait des dessins déjà masqués.

Non vérifiés : vraie tablette, voix réelles, fichiers .bat sous Windows, vrai NAS.

## Version 0.34

406 tests unitaires et 37 parcours navigateur. Nouveaux : `islands.test.js`, `furniture.test.js`, `living.test.js` (achats, trésors toujours accessibles, objets sur les meubles, fusion de deux appareils, créations abîmées), `living-browser` (banc, trampoline, lit, dessin, piano, aquarium, étoiles, radio) et `islands-browser` (décor lent, trois trésors, double toucher, chambre agrandie, départ en pleine activité). Compagnon : `care.test.js` et `care-browser` (nourrir, frotter au doigt, rincer, câliner, acheter un cerceau et un panier, jouer, dormir, partir en plein repas, réouverture).

## Version 0.33

390 tests unitaires et 34 parcours navigateur. Nouveaux : `world.test.js` (achats, double toucher, ancien décor rendu une seule fois, deux appareils dont un en 0.32, plantes, bouquets, placements, chemins) et `world-browser` (de l'accueil au bouquet posé, réouverture et hors ligne, en paysage et en portrait). Retirés avec les écrans qu'ils vérifiaient : château, chambre, carte et ancienne garde-robe. Les paragraphes plus bas décrivent les versions de leur époque.

## Version 0.32

419 tests unitaires et 36 parcours navigateur. Nouveaux : `tasks.test.js` (reprise des anciennes sauvegardes sans double, fusion, priorité, révision justifiée, bilan de la semaine) et `parent-browser` (cinq parcours de l'espace parent, téléphone 390 × 844, tablettes 800 × 1200 et 1280 × 800). `imposed-browser` vérifie aussi qu'un devoir ajouté sur un appareil arrive sur l'autre par le service PHP.

## Version 0.31

409 tests unitaires et 35 parcours navigateur. Nouveaux : `hamlet.test.js` (achats, sauvegarde, fusion de deux appareils), `scratch.test.js` et `map-browser` (carte et brouillon sur quatre tailles d'écran tactile). `nas-browser` relie deux appareils par le vrai fichier PHP ; il demande PHP et ne tourne pas chez GitHub.

## Version 0.30.1

GitHub joue les parcours avec Chromium 140, plus ancien que celui du poste de travail. Deux défauts n'apparaissaient que là : une fiche de problèmes s'imprimait sur sept pages, et la ligne suivie passait sous les boutons pendant la lecture. Les deux sont corrigés et vérifiés sur les versions 140 et 159, avec toutes les fiches (`ALL=1` et `ALL=2`).

## Version 0.30

397 tests unitaires et 34 parcours navigateur. Nouveaux : `tests/pal.test.js`, `pal-browser` et `demo-browser`.

`pal.test.js` tire des centaines de copies par leçon et recalcule chaque réponse sans reprendre le code de l'application. `pal-browser` joue les six leçons avec de vrais boutons, puis trois jours et deux semaines d'absence (seule la date lue par la page est décalée), un rechargement en pleine leçon, un double-clic, le clavier seul, le hors ligne, un œuf, un compagnon couronné, un thème strict, l'export et l'import, et quatre tailles d'écran avec grand texte. `demo-browser` vérifie aussi qu'aucun raccourci de démonstration n'existe dans `frontend/`.

Deux tests anciens ont changé d'attente (`evaluation`, `posed`) : 52 − 27 = 35 peut venir de deux erreurs différentes, le code le dit maintenant au lieu d'en choisir une.

## Version 0.29

`tests/curriculum-next.test.js` recalcule chaque réponse sans reprendre le code de l'application : angles des deux aiguilles, total des pièces dessinées, monnaie rendue, tableaux d'imparfait. 369 tests unitaires au total. La liste des notions sans chapitre du Grand Livre passe de une à cinq : ajouter des chapitres décalerait ceux déjà numérotés dans les sauvegardes.

## Version 0.28

361 tests unitaires et 32 parcours navigateur. Nouveaux parcours : `posed`, `problem-stories`, `reading-tales`, `worksheet`, `dictation` et `resilience`.

`tests/resilience-browser.mjs` sert l'application sous `/ecole-alma/` avec dix minutes de cache, comme GitHub Pages. Il commence une mission dans la 0.27 (extraite de l'historique Git ; étape réduite si le clone est court), passe à la version actuelle, vérifie que la question, les réponses et les étoiles sont gardées, puis essaie le mode hors ligne, le bouton Retour, une sauvegarde abîmée, une copie de secours, une mission rangée pendant une révision imposée et un appareil sans voix.

Ces parcours tournent dans Chromium avec des profils vierges et des sauvegardes fictives. Ils ne remplacent pas un essai sur la vraie tablette : voix, impression, installation et NAS restent à vérifier à la main.

## Mise à jour : bilan de départ enrichi (0.7)

`tests/discovery.test.js` passe à 43 tests (81 avec les existants) : forme « ordre » (le mélange n'est jamais la bonne réponse), exploration « repères et mesures » (jours/mois et formes toujours proposés, heure et euros conditionnés au parent), prérequis entre explorations, **sauvegarde de la première version** (trois explorations : valide, complétée, bilan récent rouvert, aucune nouvelle récompense, bilan résumé complété), évolution entre deux bilans et réponses en mission depuis le bilan, retours variés identiques pour réussite et erreur, exemples jamais identiques à une question. `tests/discovery-browser.mjs` couvre aussi le rangement (réussi, erroné, « recommencer »), l'impression (boutons masqués), l'export du bilan, l'évolution après un second bilan, le rituel de fin, la reprise d'une sauvegarde à trois explorations, et les quatre explorations aux trois formats d'écran. Les six autres parcours navigateur passent toujours. Le workflow GitHub Actions n'a pas été exécuté localement.

## Mise à jour : bilan de départ (0.6)

`tests/discovery.test.js` (37 tests, 75 au total avec les existants) : banque (≥ 3 familles par notion, ≥ 6 variantes, bonne réponse parmi des options distinctes, calculs recomputés, exemples sans fuite, empreintes uniques, texte de lecture jamais lu par la voix), tolérance de saisie, règles d’adaptation et d’arrêt (maximum par notion, séries d’échecs, fatigue, « non appris », verbes/sujets conditionnés au parent, notion « pas abordée » jamais proposée, exemples récents évités), distinction autonomie/aide/passage/« non appris », aucune conclusion après une seule réussite ni sur des QCM seuls, absence d’écriture dans les preuves de maîtrise, récompense unique (rechargement, nouveau bilan), idempotence des réponses, reprise exacte après aller-retour JSON, anciennes sauvegardes, nouveau bilan sans perte et compactage, recommandations respectant les prérequis, validation des imports (13 mutations refusées).

`tests/discovery-browser.mjs` : parcours de réussite complet avec récompense unique et rechargement, parcours avec aides/erreurs/passages, rapport parent (porte, statut modifiable, relance conservant l’historique), lancement d’une mission recommandée, interruption + rechargement + reprise de la même question, consigne vocale de lecture, trois formats (390×844, 768×1024, 1024×768 : pas de débordement ni de cible tactile minuscule) et hors ligne. `tests/pages-browser.mjs` ouvre aussi le bilan hors ligne sous `/ecole-alma/`. Les six parcours précédents passent toujours (Chromium via `PLAYWRIGHT_EXECUTABLE`, Edge par défaut).

## Mise à jour : marché du royaume (0.5)

38 tests unitaires. `tests/market-browser.mjs` couvre les quatre étapes, une erreur suivie d’un nouvel exemple, la reprise des manipulations, les formats 390/768/1024, les récompenses, l’équipement, la décoration et le hors ligne. Il accepte une URL en troisième argument pour vérifier la publication dans un profil isolé. Les cinq parcours précédents sont également exécutés avant publication.

## Mise à jour : contenu étendu (0.4)

33 tests automatiques passent, dont 30 000 exercices générés, calculs supplémentaires vérifiés à partir des consignes, conjugaisons, limites du calendrier, formats horaires, sélection sans répétition récente et enrichissement des sauvegardes v2 sans mutation de la source. Les quatre parcours navigateur passent dans Edge : classique, pont, RPG et `content-browser.mjs`. Ce dernier ouvre chacune des 15 nouvelles leçons, valide une réponse, vérifie le format mobile et la reprise d’une saisie sur l’horloge. Les profils de test sont isolés des sauvegardes utilisateur.

## Mise à jour : petit RPG (0.3)

28 tests automatiques, dont migration v1 → v2 avec copie de secours et protection contre un ancien onglet, achats sans double débit, équipement, aperçu sans mutation, corruption rejetée et 1 000 multiplications. Le test génératif général couvre désormais 15 000 exercices.

`tests/rpg-browser.mjs` vérifie les matières et sous-thèmes, une leçon interactive des déterminants, une mission ciblée, la leçon des paniers multiplicatifs, le dressing, les achats, l’atelier du château et la reprise hors ligne. L’accueil, la leçon, le dressing et l’atelier sont vérifiés dans les neuf formats existants. Les trois parcours (classique, pont, RPG) passent dans Edge avec profils séparés. Les tests n’utilisent pas les données du navigateur de l’enfant.

## Mise à jour : aventure du pont (0.2)

21 tests automatiques réussis. Le nouveau parcours navigateur vérifie les trois étapes complètes, le regroupement de cubes, le choix et le dépôt de mots, la reprise après rechargement, la rotation, les récompenses et la clairière hors ligne. Le parcours des anciennes missions reste également passant. La nouvelle manipulation ne déborde pas horizontalement sur les huit formats tablette et le petit écran 390×844. Les sauvegardes v1 et une ancienne mission en cours sont couvertes par un test de compatibilité.

## Automatique

`npm test` : statuts exclus des séances, prérequis, distinction aide/autonomie, calendrier des rappels, mémoire différée, impossibilité d’acquérir une compétence par QCM seuls, attribution unique des récompenses, solde et occupation du jardin, aller-retour JSON, imports invalides, graphe acyclique, ressources hors ligne présentes.

Tests génératifs : 10 000 groupes nominaux avec contrôle genre/nombre ; 14 000 exercices avec bonne réponse reconnue, distracteurs distincts et calculs vérifiés.

`npm run check` : syntaxe des modules principaux.

`tests/browser.mjs` : Edge avec Playwright, profil isolé ; découverte → réponse manipulée → rechargement → reprise → fin de mission → rechargement sans double récompense → plantation → accès parent → modification de statut et profil → rechargement → navigation et exercice hors ligne. Les erreurs JavaScript de page font échouer le parcours.

Formats vérifiés pour le débordement horizontal de l’accueil et de l’exercice de manipulation : 768×1024, 800×1280, 834×1194, 1024×1366 et les quatre paysages correspondants. L’accueil est également vérifié à 390×844. Capture de l’accueil conservée dans `test-results/royaume.png` (non versionnée). Le bouton « Je ne sais pas » est aussi vérifié dans le parcours hors ligne.

## Limites

Ces essais sont effectués dans Edge sur Windows. Safari/iPad, Android réel, lecteurs d’écran, clavier virtuel réel, synthèse vocale, installation sur écran d’accueil, impressions et mises à jour entre plusieurs versions ne sont pas encore vérifiés. La présence des ressources dans le cache et un vrai rechargement hors ligne sont vérifiés ; cela ne garantit pas les voix hors ligne.

La correction du contenu doit aussi être relue par un adulte avant un usage autonome durable. Les tests automatiques vérifient des invariants, pas la qualité d’une séquence d’enseignement complète.

## Grand Livre, jardin, compagnons (0.8)

`tests/story.test.js` (13 tests, 99 au total) : 100 chapitres en 5 livres de 20, tous liés à un petit pouvoir existant, titres uniques, chapitres 1 à 3 identiques aux trois parties du pont, défis valides à plusieurs niveaux pour chaque chapitre, ouverture libre sans prérequis (multiplication jamais vue), récompense et validation uniques, chapitres terminés absents des listes, suite proposée, livre terminé, sauvegarde de mission de chapitre incohérente refusée, jardin 8→24 parcelles payé en pièces, plantes rares, niveaux de plantes, sauvegardes antérieures valides, adoption de compagnons sans doublon ni cadeau automatique.
`tests/story-browser.mjs` : parcours réel (chapitre choisi sans prérequis, reprise après rechargement, fin de chapitre, chapitre masqué, entraînement « encore des défis », jardin 8→24, amélioration d'une plante, adoption d'un compagnon, décor de château, quatre formats sans débordement, hors ligne). Les sept parcours précédents passent toujours.
`tests/room.test.js` et `tests/room-browser.mjs` : chambre (48 objets, icône identique à la scène, achat/équipement/aperçu, anciennes sauvegardes, quatre formats sans débordement, hors ligne).
`tests/tablet-browser.mjs` : émulation tactile type Galaxy Tab S5e (800×1280 et 1280×800) : neuf écrans sans débordement, cartes de matières de hauteur normale.
`tests/extras.test.js` et `tests/extras-browser.mjs` : rappel de Luna, défi du jour unique, cadeau tous les 5 missions, album, bilan de la semaine, rappel de sauvegarde, réglages validés, plantes dessinées, chambre de nuit ; parcours réel (mission courte, texte plus grand, export, aucun débordement).
`tests/followup.test.js` et `tests/followup-browser.mjs` : adaptation après échecs, indice en deux temps, détails conservés, page de suivi parent, impression, hors ligne. Voir docs/SUIVI.md.

`tests/castle.test.js` et `tests/castle-browser.mjs` : château 3D (affichage, rotation au glissement, moments, immobile sans animations douces), 15 emplacements, icônes issues de la scène, rendu aux trois moments pour chaque objet, anciennes sauvegardes, achats, animations actives puis coupées, formats et hors ligne.

`tests/sync.test.js` et `tests/sync-browser.mjs` : chiffrement, fusion, service simulé, deux appareils, hors ligne. Voir docs/SYNC.md.

`tests/words.test.js` et `tests/words-browser.mjs` : saisons (16 variantes), calendrier (mois avant/après), tolérance d’orthographe proche avec affichage de la bonne écriture (v0.16).

`tests/explain.test.js` et `tests/explain-browser.mjs` : après une erreur, retour en lignes (ce qu’elle a répondu, erreur probable, explication, bonne réponse) pour toutes les notions (v0.17).

- `tests/curriculum.test.js` : 58 nouveaux thèmes (matière, prérequis, leçon, chapitre), exercices valides à tous les niveaux, retenue < 100, au moins 9 exercices différents par thème.
