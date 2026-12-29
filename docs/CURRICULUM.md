# Contenu pédagogique

Base documentaire consultée le 18 octobre 2026 : [programmes et horaires officiels](https://www.education.gouv.fr/programmes-et-horaires-l-ecole-elementaire-9011), [ressources mathématiques du cycle 2](https://eduscol.education.gouv.fr/4746/ressources-d-accompagnement-du-programme-de-mathematiques-au-cycle-2), [ressources français du cycle 2](https://eduscol.education.gouv.fr/4740/ressources-d-accompagnement-du-programme-de-francais-au-cycle-2). Les ressources de français et mathématiques renvoient aux programmes applicables depuis la rentrée 2025. Cette liste initiale n’est pas une certification de couverture du programme.

| Matière | Disponible | Limites actuelles |
| --- | --- | --- |
| Français | Nom, déterminant, adjectif, accord de « petit », 24 phrases, 24 courts textes, verbe, sujet, présent régulier en -er, être et avoir | Noms réguliers seulement, pas encore de fluence, dictée, autres temps ni production libre |
| Mathématiques | Dizaines/unités, centaines jusqu’à 999, comparaisons, addition/soustraction, groupes multiplicatifs, six modèles de problèmes, compléments, doubles/moitiés, euros, heures/demi-heures et formes | Introductions : pas encore fractions, lecture à la minute, mesures ou constructions géométriques |
| Questionner le monde | Vivant/non-vivant, saisons, jours et mois, observation libre d’une plante | Activités d’introduction, sans validation scientifique automatisée d’observations |
| Anglais | Onze couleurs, douze animaux et nombres de 1 à 10, écoutés ou lus puis reconnus | Voix système nécessaire ; reconnaissance uniquement, aucune mesure de prononciation |

Le tableau ci-dessus décrit le socle initial de 30 notions. Depuis la version 0.18, 58 notions s’y ajoutent (88 au total), dont en français le futur et le passé composé des verbes en -er, les pronoms, les homophones, le féminin et le pluriel ; en mathématiques les tables, le partage, les retenues, les longueurs, masses et durées, la symétrie et les solides ; en questionner le monde le corps, la matière, l’espace et le passé ; et l’enseignement « Vivre ensemble ». La liste complète est dans [CONTENT.md](CONTENT.md). Quatre leçons s’y ajoutent en 0.29 (93 au total). Toujours absents : production libre, fractions et lecture de l’heure à la minute.

## Prérequis implémentés

- Nom → déterminant → adjectif → accord.
- Nom → reconstruction de phrase.
- Dizaines/unités → addition → multiplication (groupes égaux) et soustraction ; addition + soustraction → problème.
- Compréhension, vivant, saisons et vocabulaire oral : entrée directe.

Il s’agit d’un graphe simplifié de progression de cette application, à adapter avec les observations du parent. Il ne remplace pas la progression de classe.

## Conventions de contenu

Un groupe nominal est produit à partir d’un nom avec genre, singulier et pluriel connus ; déterminant et adjectif dérivent de ces métadonnées. Pas de composition aléatoire de mots sans accords. Les générateurs sont déterministes pour permettre la reprise et reproduire un problème.

Avant d’ajouter une compétence : écrire la leçon, les prérequis essentiels, les variantes par dimension, les aides et diagnostics ; vérifier chaque bonne réponse et l’unicité des choix ; tester les cas limites ; ajouter les ressources au cache si nécessaire. Une simple diversification de QCM ne doit pas augmenter la maîtrise autonome.

## Décisions de programme vérifiées (28 et 29 décembre 2026)

Textes officiels consultés :

- [Mathématiques, cycle 2](https://www.education.gouv.fr/sites/default/files/document/Annexe%204%20%E2%80%93%20Programme%20de%20math%C3%A9matiques%20du%20cycle%202-403821.pdf) et [livret d’accompagnement CE1](https://eduscol.education.gouv.fr/sites/default/files/document/2025livretaccompagnementmathce1pdf-116325.pdf)
- [Français, cycle 2](https://www.education.gouv.fr/sites/default/files/document/Annexe%203%20%E2%80%93%20Programme%20de%20fran%C3%A7ais%20du%20cycle%202-403818.pdf)
- [Enseignement moral et civique](https://www.education.gouv.fr/media/402159/download)
- Progressions inter-cycles : [vivant](https://eduscol.education.gouv.fr/sites/default/files/document/ra23c2progressionintercyclesvivantpdf-100509.pdf) et [matière](https://eduscol.education.gouv.fr/sites/default/files/document/ra23c2progressionintercyclesmatierepdf-100515.pdf)
- [Anglais, attendus de fin de CE1](https://eduscol.education.gouv.fr/sites/default/files/document/2024lvattendus-de-fin-danneece1anglaispdf-105060.pdf)
- [Gestes barrières à l’école](https://www.education.gouv.fr/bo/20/Hebdo11/MENG2007101C.htm)

| Sujet | Ce que dit la source | Choix de l’application |
| --- | --- | --- |
| Signe × | Il se lit « fois » ; « sept fois vingt » s’écrit 7 × 20 ; la multiplication est commutative et l’ordre des facteurs n’a pas d’importance | 3 × 4 = « 3 fois 4 » = 3 groupes de 4, partout. Table de 5 : 1 × 5, 2 × 5, 3 × 5… On rappelle que l’ordre ne change pas le résultat |
| Doubles et moitiés | Doubles de 1 à 15, moitiés des nombres pairs de 2 à 30 | Mêmes bornes ; 20, 25 et 30 s’ajoutent au palier 2 |
| Phrases | Trois types (déclaratif, interrogatif, impératif) ; formes négative et exclamative | Le « ! » n’est pas présenté comme un quatrième type |
| Contraires | Préfixes « in- », « dé- » | Ajout de visible/invisible, ranger/déranger… |
| Toux | Tousser ou éternuer dans son coude, pas dans sa main | Question corrigée |
| Heures | Heures après 12 et durées dans une même journée | « 16h30 » est accepté pour 4 h 30 ; durées à calculer |

Décisions prises le 29 décembre 2026 (0.29) :

- **Quarts d’heure** : au CE1, le programme demande de lire les heures entières, les demi-heures et les quarts d’heure (1 quart d’heure = 15 minutes). Leçon `clock_quarter` : « et quart », puis « moins le quart », puis avancer d’un quart d’heure.
- **Centimes** : 100 centimes = 1 €, puis écriture à virgule à partir de la période 3 (« 2 € et 5 centimes s’écrit 2,05 € »). Leçon `cents` : la virgule n’arrive qu’au palier « Prix à virgule ».
- **Imparfait** : au CE1, être, avoir et les verbes du premier groupe. Leçon `imparfait` : d’abord je, tu, il ; puis toutes les personnes ; puis être, avoir et manger.
- **Pluriels en -al/-aux** : ils relèvent du CE2. Ils quittent la leçon « Le pluriel des noms » pour la leçon facultative `plural_al`, rangée dans « Pour aller plus loin, si tu veux ». Elle n’entre ni dans les missions choisies par Luna, ni dans les bilans, ni par défaut dans un thème imposé.

Reste à décider : la partie CE1 ne cite ni les homophones ni les pluriels en -eau, et place aller, faire, dire et venir au CE2 ; l’application garde ces notions. La géométrie, le quadrillage, les contenances et l’électricité n’ont pas pu être relus ; les droites parallèles restent dans la leçon, sans question.
