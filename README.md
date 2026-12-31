# L’Académie des Aventuriers

**[Rue des boutiques et aventures des îles](docs/SORTIES.md)** · Depuis Chez moi, choisis Village ou Mes îles → Aventures.

Un petit monde éducatif jouable pour le CE1. Projet créé de zéro le 18 octobre 2026 : il n’existait ni application ni sauvegarde à migrer.

## Lancer sous Windows

1. Installer Node.js 20 ou une version plus récente si nécessaire.
2. Double-cliquer sur **Lancer-Academie.bat**.
3. Ouvrir **http://localhost:4173**. Garder la fenêtre du serveur ouverte.

Aucune installation npm, aucun compte et aucune clé API nécessaires. Alternative : `npm start`.

## Première visite

L’accueil illustré (0.21) propose quatre portes : **Ma mission du jour** (défis choisis par Luna, ou reprise de la mission en cours), **J’apprends** (leçons, défis, bilans, atelier des mots), **Chez moi** (la maison et le jardin où l’on se promène) et **Mon aventure** (village, compagnon, album, observatoire, Grand Livre, pont, marché, exploration). L’espace parent s’ouvre avec le bouton « Parents ».

Depuis **J’apprends**, **Bilan général** propose jusqu’à 20 défis de maths et de français. L’enfant peut faire une pause et reprendre à la même question. Les notions déclarées « Pas encore abordé » dans l’espace parent sont écartées. À la fin, **Ma mission personnalisée** propose six défis adaptés aux résultats. **Ma mission du jour** reprend aussi ces priorités en gardant des révisions.

Les additions, soustractions et problèmes commencent avec les dizaines. Les cinq paliers vont des unités aux centaines, d’abord sans puis avec retenue ou échange. La difficulté évolue séparément pour chaque notion. Trois réussites consécutives sans aide permettent de monter, avec au moins une réponse écrite aux niveaux qui le permettent. Deux erreurs successives font redescendre d’un palier.

**Je conjugue au présent** propose huit défis sur les verbes en -er, être et avoir. Chaque groupe de quatre fait travailler je ou j’, tu, il ou elle, ils ou elles. L’espace parent présente les résultats du dernier bilan par personne et le niveau actuel des exercices par notion.

Choisir **J’apprends**, une matière puis une notion. Luna présente la notion avant les premiers essais. Ou ouvrir **Espace parent** (réponse à la protection anti-clic : 56) et indiquer les notions déjà travaillées en classe. Toutes les notions commencent à « À vérifier » : aucune faiblesse n’est supposée.

Une mission terminée apporte des étoiles de participation, deux graines et dix pièces. Tout se dépense **Chez moi** : toucher le sol pour marcher, passer la porte pour entrer, « Décorer » pour poser un meuble, changer de tenue ou fleurir le jardin. Une pause ne retire rien.

## Fonctionnalités présentes

**Des niveaux plus justes (0.39)** : deux paliers de calcul en plus (8 + 7, puis 27 + 6), des changements de niveau confirmés un autre jour, « Acquis » réservé aux réussites répétées, des séances qui alternent facile, adapté et difficile, et des ateliers où l'on répond avant de manipuler. Voir [les niveaux](docs/NIVEAUX.md).

**Le programme du jour (0.38)** : le parent choisit une durée, Luna propose les exercices, l'enfant découvre ses missions. Calendrier, quatre façons d'ouvrir les jeux, bilan du soir, modèles et répétitions. Voir [les règles](docs/PROGRAMME.md). Démonstration à profil inventé : `node tools/essai.mjs programme`.

**La grande penderie (0.37)** : 14 tenues, 14 chapeaux, 10 accessoires qui se cumulent, 5 coiffures, 8 couleurs par vêtement, 8 parures pour le compagnon, 29 meubles et objets qui servent tous à quelque chose, 4 papiers peints. Voir [les règles](docs/PENDERIE.md).

**Le village prend vie (0.36)** : une place où vivent six habitants, avec leur caractère, leur histoire et leurs souvenirs. Alma rouvre une vieille pâtisserie, cuit, sert des clients, fixe ses prix, puis prépare un anniversaire qui a lieu le lendemain avec ses décorations. Les commandes sont choisies d'après ce qu'elle a besoin de revoir. Voir [les règles](docs/VILLAGE.md).

**Pause, signalement et robot (0.35)** : le parent peut régler une [pause](docs/PAUSE.md) après un temps de jeu ; l'enfant peut [signaler une question bizarre](docs/FLAGS.md), relue ensuite dans l'espace parent ; sur l'Île des songes, un [petit robot](docs/ROBOT.md) se programme avec des flèches.

**Mes îles et la maison vivante (0.34)** : quatre îles à explorer, trois trésors dans chacune, une chambre qu'on agrandit, et des meubles qui servent : piano, chevalet, cuisine, lit, télescope, trampoline. Alma s'occupe de son compagnon : le nourrir, le laver, jouer avec lui, lui offrir un panier et des jouets. Voir [les règles](docs/WORLD.md).

**Chez Alma (0.33)** : un petit monde 2D remplace l'ancien château, la chambre, le potager et la carte à embellir. On marche au doigt ou aux flèches, on entre dans la maison, on décore à l'endroit même, on plante, on compose un bouquet, on lance la balle au compagnon. La valeur de tous les anciens objets revient dans le porte-monnaie. [Fonctionnement et images](docs/WORLD.md).

**Espace parent refondu (0.32)** : quatre onglets, Aujourd'hui, École et devoirs, Ses progrès et Réglages. Autant de poésies, de dictées, de lectures et d'exercices que nécessaire, chacun avec son échéance ; un bilan de la semaine qui montre ses preuves. Les anciennes sauvegardes sont reprises sans double. Voir [docs/TASKS.md](docs/TASKS.md).

**Brouillon (0.31)** : sur chaque calcul, une feuille pour poser, dessiner ou manipuler des cubes. [Fonctionnement](docs/SCRATCH.md).

**Alma devient maîtresse (0.30)** : le compagnon montre une copie avec une erreur, l'enfant la trouve, fait le geste, explique, puis essaie seule si elle veut. Six leçons (soustraction avec échange, addition avec retenue, dizaines et unités, pluriel, accord de l'adjectif, présent en -er). Trois jours plus tard, un problème neuf sans méthode : réussi seule, le compagnon sait refaire le geste dans son village. Son carnet garde chaque méthode, et l'espace parent explique « Pourquoi Luna propose ça ? ». [Fonctionnement](docs/TEACHING.md). Démonstration à profil inventé : `node tools/essai.mjs demo`.

**Compléments de programme (0.29)** : quarts d’heure, centimes (avec les prix à virgule au dernier palier) et imparfait, chacun en trois paliers. Les pluriels en -al/-aux deviennent une leçon facultative, jamais choisie d’office. [Choix et sources](docs/CURRICULUM.md).

**Trois ateliers et un parcours plus simple (0.28)** : calcul posé en colonnes, atelier des problèmes avec schéma à compléter, petites histoires où il faut montrer la preuve dans le texte, fiches à imprimer avec corrigé séparé. « J’apprends » tient en une page, Luna propose une seule prochaine action, l’espace parent commence par un résumé. L’appareil garde seul une copie de secours par jour. [Ateliers](docs/ACTIVITIES.md), [apprentissage et sauvegarde](docs/LEARNING.md).

**Apprendre autrement (0.27)** : après une erreur, Luna fait refaire le calcul ou la phrase par petites questions, puis propose un exercice proche. « Je suis la maîtresse », échauffement de trois questions, « Tu es sûre ? », dictée magique avec les mots de l’école, défi sans écran validé par un parent, et thèmes imposés en mode court (cinq défis par jour). [Fonctionnement](docs/LEARNING.md).

**Atelier des mots (0.20)** : 36 exercices de mots à trous, infinitifs et adjectifs qualificatifs, plus 503 petites grilles de mots fléchés avec lettres croisées, indices, reprise et rangement automatique des grilles terminées. Accessible depuis l’accueil et les missions de français. [Fonctionnement](docs/WORD-WORKSHOP.md).

**Nouveau — rappel de Luna, défi du jour, album et bilan parent (0.10) :** notions à revoir au bon moment, un défi par jour sans série, 25 autocollants, chambre qui s’endort le soir, réglages parent (longueur de mission, texte plus grand, voix lente) et rappel de sauvegarde. Voir [le détail](docs/EXTRAS.md).

**Nouveau — le Grand Livre des Lucioles (0.8) :** une histoire de 160 chapitres en 8 livres (100 en 5 livres à l’origine), chapitres au choix (même pour une notion jamais vue) et masqués une fois terminés, entraînement « encore des défis » après une leçon, jardin extensible jusqu'à 24 parcelles avec plantes à faire fleurir, 5 compagnons à adopter et nouveaux décors de château. Voir [le détail](docs/STORY.md).

**Nouveau — « À la découverte de tes pouvoirs » (0.6, enrichi en 0.7) :** un bilan de départ ludique en quatre petites explorations (nombres et calcul, lecture, mots et phrases, repères et mesures), avec aides, « Je ne sais pas encore » / « Je ne l’ai pas appris », reprise exacte, récompense de participation unique et rapport parent prudent avec recommandations vers les leçons et missions, impression/export et évolution entre deux bilans. Ce n’est pas un diagnostic et il ne modifie pas la maîtrise. Voir [le fonctionnement du bilan](docs/DISCOVERY.md).

**Nouveau — le marché de Rose (0.5) :** une quête en quatre étapes avec lecture de commandes, paniers à remplir, pièces à composer et horloge à régler. Difficulté adaptée aux essais, étal personnalisable, sac à gagner et suivi parent enrichi. Voir [le fonctionnement du marché](docs/MARKET.md).

**Leçons interactives (0.4) :** choix de la matière puis de la notion, dont la multiplication par paquets.

**L’aventure du pont :** trois séquences jouables pour manipuler les dizaines, reconnaître les noms et trouver les déterminants. Le pont se reconstruit sur la carte et ouvre une clairière. Les sauvegardes précédentes sont conservées. Voir [le détail de l’aventure](docs/ADVENTURE.md).

- Luna, aventure du pont et quatre pièces accessibles progressivement.
- Missions de 12 défis, mini-missions/découvertes de 5 défis, prolongées au besoin dans une limite de 16 défis ; durée variable, aucun chronomètre imposé.
- 93 notions avec leçons (mathématiques 33, français 29, questionner le monde 18, anglais 8, vivre ensemble 5), dont : ajout des centaines, comparaisons, compléments, doubles/moitiés, monnaie, heures/demi-heures, formes, verbe, sujet, présent des verbes réguliers en -er, être, avoir, jours/mois et nombres anglais.
- Compréhension : 24 courts textes ; problèmes : six modèles à valeurs variables ; phrases : 12 exemples. Les nouvelles missions évitent les 20 derniers exemples de la notion lorsque la banque le permet. Voir [le contenu et ses limites](docs/CONTENT.md).
- Choix, saisie courte, manipulation des dizaines/unités et reconstruction de phrases au toucher ou au clavier.
- Consignes vocales, indices, « Je ne sais pas », confiance facultative, corrections expliquées et proposition de pause.
- Statut scolaire indépendant des preuves ; reconnaissance, manipulation, production, transfert et mémoire séparés.
- Prérequis, priorité aux rappels anciens, découverte sans mélange précoce et intervalles de révision progressifs.
- Maison, jardin et tenues payés uniquement en pièces de jeu, sans paiement réel ni mécanique punitive.
- Sauvegarde après chaque action, reprise de mission et de saisie, export/import JSON validé.
- Ressources locales mises en cache par un service worker ; manifest PWA.

## Tablette et hors ligne

Sur le PC, le service worker fonctionne à `localhost`. Sur une tablette du même réseau, le serveur est accessible à `http://ADRESSE_DU_PC:4173` si le pare-feu le permet. **Une adresse réseau en HTTP ne permet généralement pas l’installation PWA ni le service worker** : utiliser un hébergement HTTPS pour le mode installé et hors ligne sur tablette. Le serveur n’a aucune route d’accès aux fichiers en dehors de `frontend/`.

Après un premier chargement réussi et l’activation du service worker, les missions locales fonctionnent sans réseau. Les voix de synthèse dépendent du navigateur et des voix installées ; leur fonctionnement hors ligne n’est pas garanti. Un mode aide adulte est prévu pour les mots anglais, avec marquage « avec aide ».

Les sauvegardes sont propres au navigateur, au profil et à l’adresse complète, port inclus. Par défaut, elles ne sont pas synchronisées. Une [synchronisation chiffrée facultative](docs/SYNC.md) entre appareils s’active dans l’espace parent. Exporter régulièrement, notamment avant un changement d’appareil ou d’adresse. L’import valide le fichier avant remplacement et télécharge une copie de la progression actuelle. Ne pas vider les données du navigateur sans export.

## Vérifier

```sh
npm test
npm run check
```

Le test navigateur facultatif nécessite Playwright et Microsoft Edge : démarrer le serveur, puis `node tests/browser.mjs CHEMIN_DU_MODULE_PLAYWRIGHT` (et de même `tests/discovery-browser.mjs` pour le bilan de départ, `tests/story-browser.mjs` pour le Grand Livre). Avec un autre Chromium : `PLAYWRIGHT_EXECUTABLE=/chemin/chrome`. Aucune dépendance Playwright n’est nécessaire pour utiliser l’application.

## Périmètre de cette version

Le catalogue couvre une partie du programme de CE1. Le bilan général échantillonne huit notions en mathématiques et en français. Les bilans par matière restent disponibles pour les autres notions. Les résultats servent à choisir les exercices suivants et restent à confronter au travail en classe.

Le moteur conserve une définition prudente de la maîtrise. Une notion devient « Acquis » après des réussites sans aide dans tous les types de réponses que ses missions proposent, sur au moins trois jours, avec un rappel réussi trois jours plus tard ou davantage. Les dates de rappel guident l’ordre des séances, sans obligation de revenir à une date donnée. Aucun diagnostic médical ou psychologique.

L’IA n’est pas connectée. `.env.example` réserve uniquement l’emplacement d’une future configuration serveur. Aucune clé ni donnée personnelle ne part sur Internet.

Voir [l’architecture et les règles](docs/ARCHITECTURE.md), [la feuille de route](docs/ROADMAP.md), [le contenu pédagogique](docs/CURRICULUM.md) et [les vérifications](docs/TESTS.md).
