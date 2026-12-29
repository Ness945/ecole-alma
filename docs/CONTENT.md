# Contenu étendu

L’application compte aujourd’hui 89 notions dans cinq matières (voir « Programme CE1 élargi » plus bas).

## Version 0.4

30 notions réparties en quatre matières. Chaque nouvel ajout possède une leçon, un exemple à révéler et des exercices : centaines, comparaisons, compléments à 10/20, doubles, moitiés, monnaie, heures/demi-heures, formes ; verbe, sujet, présent régulier en -er, être, avoir ; jours/mois ; nombres anglais de 1 à 10.

La compréhension propose 24 textes courts avec questions factuelles, de cause ou de chronologie. Les problèmes disposent de six modèles à valeurs variables. Douze phrases servent à la reconstruction et au repérage du sujet/verbe. Le générateur de groupes nominaux comprend 21 noms réguliers et conserve l’accord de l’adjectif « petit ».

La sélection consulte les 20 derniers exemples de la notion et cherche une variante différente. Si une petite banque est épuisée, les exemples peuvent revenir. La graine choisie reste sauvegardée pour conserver la question et la saisie au rechargement.

Les sauvegardes v2 sont enrichies avec les nouvelles notions au statut « À vérifier ». Les résultats, pièces et équipements restent conservés. Une mission classique déjà commencée utilise le générateur précédent jusqu’à sa fin ; les nouvelles missions utilisent le contenu enrichi. Aucun transfert de données ni compte requis.

Cette version enrichit le jeu sans couvrir tout le programme CE1 : géométrie limitée aux formes élémentaires, monnaie en euros entiers, lecture de l’heure entière/demi-heure, conjugaisons limitées au présent proposé. La reconnaissance orale anglaise dépend des voix système ; elle ne mesure pas la prononciation. Les leçons restent courtes et ne remplacent pas les explications de classe.

## Saisons et calendrier (v0.16)
Constat sur une vraie sauvegarde : l'ordre était souvent connu, mais les réponses à écrire étaient marquées fausses pour l'orthographe (« Ivér », « Vandredi »), et les saisons ne comptaient que 4 questions répétées.
- Saisons : 16 variantes (après, avant, entre, repères dans la nature) ; leçon avec le cycle illustré et l'écriture par syllabes.
- Calendrier : mois avant/après, indice limité aux mois voisins.
- Réponses écrites : une faute proche est acceptée (`nearCheck`, distance d'édition bornée, jamais si un autre mot proposé est plus proche, jamais en choix multiple) ; la bonne écriture est affichée.

## Programme CE1 élargi (v0.18.0)

58 petits pouvoirs ajoutés (88 au total), écrits à partir des attendus officiels du cycle 2 (Éduscol). Les textes sont originaux ; aucun contenu d'un site tiers n'est copié.

- Mathématiques (18) : `curriculum-maths.js` — comptage par bonds, voisins, ordre, pair/impair, calcul mental ±10/100, addition avec retenue, soustraction avec échange, tables, partage, problèmes en deux étapes, longueurs, masses et contenances, durées, lignes et angles droits, symétrie, quadrillage, solides, pictogrammes.
- Français (15) : `curriculum-french.js` — types de phrases, pronoms, féminin, pluriel, homophones, synonymes, contraires, familles de mots, syllabes, sons, noms propres, futur, passé composé, verbes irréguliers, alphabet.
- Questionner le monde (15), Vivre ensemble / EMC (5) et Anglais (5) : `curriculum-world.js`.
- Définitions et leçons illustrées (visuel, titre, explication en deux temps) : `curriculum-skills.js`.
- Grand Livre : livres 6 à 8 (60 chapitres, `story-more.js`), soit 160 chapitres.

Les banques de questions (format `question|bonne réponse|faux 1|faux 2|explication`) contiennent au moins 20 questions par thème depuis la version 0.28 ; les thèmes calculés (maths, conjugaison, alphabet) en génèrent beaucoup plus.

## Réponses justes et banques agrandies (0.28)

- Au moins 20 énoncés par notion, sauf deux listes fermées : saisons (16) et jours en anglais (14). Les ajouts sont placés après les anciennes questions (`grow`, `curriculum-core.js`).
- `options.oldBank` (ou `legacy`) retrouve l’ancienne taille des banques : une question en pause garde alors son numéro. Son texte peut avoir été corrigé.
- Noms propres, sons, synonymes, contraires et familles de mots se font en choix : à l’écrit, plusieurs réponses seraient justes.
- `q.accepted` : autres écritures justes (article, unité en lettres, « bye » pour « goodbye »). `q.time` : heure lue par `readTime` (« 4 heures et demie », « midi », « 16h30 »). `q.loose` : lecture, article et « parce que » facultatifs.
- `q.tolerant` : faute proche acceptée ; `"accents"` : seul un accent oublié l’est. `q.confusable` : mots proches qui ne sont jamais une faute d’orthographe (mars / mardi).
- Les terminaisons (futur, verbes irréguliers) ne sont jamais tolérées ; pour le féminin et le pluriel, seul un accent peut manquer.
- `tests/contents-answers.test.js` contrôle toutes les notions : bonne réponse acceptée, propositions fausses refusées, accords, longueur des énoncés.
