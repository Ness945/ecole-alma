# Contenu pédagogique

Base documentaire consultée le 18 octobre 2026 : [programmes et horaires officiels](https://www.education.gouv.fr/programmes-et-horaires-l-ecole-elementaire-9011), [ressources mathématiques du cycle 2](https://eduscol.education.gouv.fr/4746/ressources-d-accompagnement-du-programme-de-mathematiques-au-cycle-2), [ressources français du cycle 2](https://eduscol.education.gouv.fr/4740/ressources-d-accompagnement-du-programme-de-francais-au-cycle-2). Les ressources de français et mathématiques renvoient aux programmes applicables depuis la rentrée 2025. Cette liste initiale n’est pas une certification de couverture du programme.

| Matière | Disponible | Limites actuelles |
| --- | --- | --- |
| Français | Nom, déterminant, adjectif, accord de « petit », 12 phrases, 24 courts textes, verbe, sujet, présent régulier en -er, être et avoir | Noms réguliers seulement, pas encore de fluence, dictée, autres temps ni production libre |
| Mathématiques | Dizaines/unités, centaines jusqu’à 999, comparaisons, addition/soustraction, groupes multiplicatifs, six modèles de problèmes, compléments, doubles/moitiés, euros, heures/demi-heures et formes | Introductions : pas encore tables complètes, fractions, centimes, lecture à la minute, mesures ou constructions géométriques |
| Questionner le monde | Vivant/non-vivant, saisons, jours et mois, observation libre d’une plante | Activités d’introduction, sans validation scientifique automatisée d’observations |
| Anglais | Quatre couleurs, quatre animaux et nombres de 1 à 10 écoutés puis reconnus | Voix système nécessaire ; reconnaissance uniquement, aucune mesure de prononciation |

Le tableau ci-dessus décrit le socle initial de 30 notions. Depuis la version 0.18, 58 notions s’y ajoutent (88 au total), dont en français le futur et le passé composé des verbes en -er, les pronoms, les homophones, le féminin et le pluriel ; en mathématiques les tables, le partage, les retenues, les longueurs, masses et durées, la symétrie et les solides ; en questionner le monde le corps, la matière, l’espace et le passé ; et l’enseignement « Vivre ensemble ». La liste complète est dans [CONTENT.md](CONTENT.md). Toujours absents : dictée, production libre, fractions, centimes et lecture de l’heure à la minute.

## Prérequis implémentés

- Nom → déterminant → adjectif → accord.
- Nom → reconstruction de phrase.
- Dizaines/unités → addition → multiplication (groupes égaux) et soustraction ; addition + soustraction → problème.
- Compréhension, vivant, saisons et vocabulaire oral : entrée directe.

Il s’agit d’un graphe simplifié de progression de cette application, à adapter avec les observations du parent. Il ne remplace pas la progression de classe.

## Conventions de contenu

Un groupe nominal est produit à partir d’un nom avec genre, singulier et pluriel connus ; déterminant et adjectif dérivent de ces métadonnées. Pas de composition aléatoire de mots sans accords. Les générateurs sont déterministes pour permettre la reprise et reproduire un problème.

Avant d’ajouter une compétence : écrire la leçon, les prérequis essentiels, les variantes par dimension, les aides et diagnostics ; vérifier chaque bonne réponse et l’unicité des choix ; tester les cas limites ; ajouter les ressources au cache si nécessaire. Une simple diversification de QCM ne doit pas augmenter la maîtrise autonome.
