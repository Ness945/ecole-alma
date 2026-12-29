# Feuille de route

> Mise à jour 0.26.0. Le petit détective et la commande de Rose ont leur propre notion (`clues`), le cahier vérifie la mémoire trois jours après, les strophes saisies sont respectées. Livré aussi : thèmes imposés par le parent (`imposed.js`), espace parent en onglets avec code, reprise complète sur un autre appareil par un NAS (`nas/academie-sync.php`), accueil illustré à quatre portes, « Ma poésie » (trois jeux et texte saisi par le parent), mini-jeux des hérissons, de la grenouille et du petit détective, explications dessinées après une erreur (`luna-shows.js`), cahier à réparer et mode devoirs (`notebook.js`). Déjà livrés depuis la rédaction des étapes ci-dessous : 88 notions (futur, passé composé, tables, mesures, géométrie, problèmes en deux étapes), cinq paliers de difficulté en calcul, bilans distincts des exercices, avatar et boutique, jardin extensible, compagnons, synchronisation chiffrée. Restent notamment les dictées, le calcul posé interactif, les fractions et l’essai sur tablettes réelles.

## Livré — première version jouable

- Projet modulaire sans dépendance de production, lancement Windows.
- État versionné, import strict, export et reprise, preuves pédagogiques séparées.
- Quinze compétences, exercices locaux, prérequis, rappels et aides.
- Boucle royaume → mission → récompense → plantation, personnalisation minimale.
- Parent, audio, adaptation aux formats d’écran, cache hors ligne, premiers tests.

## Étape suivante — consolider l’apprentissage

1. Ajouter reconnaissance, manipulation, production et transfert pour chaque compétence ; rendre la maîtrise atteignable avec des preuves réellement variées.
2. Accroître les corpus relus : éviter les mêmes noms et les mêmes histoires.
3. Définir six niveaux avec des difficultés effectives et des leçons plus riches, plutôt qu’une simple variation des aides.
4. Intégrer une séance de mini-bilan explicite, un boss puis un contrôle différé ; distinguer le bilan des exercices habituels.
5. Affiner les erreurs (genre, nombre, sujet/verbe, calcul/choix d’opération) et le retour au concret. Accepter des réponses équivalentes pertinentes en compréhension.

## Étape 3 — programme et mémoire durable

Étendre aux centaines et nombres jusqu’à 1 000, compléments, doubles/moitiés, conjugaison, dictées, problèmes à étapes, monnaie, heure, mesures, géométrie et fractions. Cartographier chaque contenu aux attendus officiels. La première leçon de multiplication par groupes égaux est livrée. Ajouter des agrégats scolaires sur plusieurs mois sans conserver indéfiniment chaque réponse. Migrer vers IndexedDB si nécessaire, avec fixtures de migration et rollback.

## Étape 4 — vraie aventure personnalisée

Donner des objectifs et animations propres à chaque chapitre (pont réparé, bibliothèque reconstituée). Lier la croissance des plantes aux consolidations observées. Avatar SVG composable et boutique livrés en version 0.3 ; enrichir les accessoires, coiffures et interactions. Ajouter parcelles, objets, compagnons, trophées justifiés par des validations. Ne pas transformer l’ouverture d’une pièce en preuve de maîtrise.

## Étape 5 — diffusion tablette

Hébergement HTTPS, installation testée sur iPad et Galaxy Tab réels, clavier virtuel et VoiceOver/TalkBack, validation des voix disponibles hors ligne, gestion explicite des mises à jour de cache. Les icônes PNG 192/512 sont déjà fournies. Les essais sur des viewports de navigateur ne remplacent pas ces tests matériels.

## Étape 6 — IA facultative

Seulement après consolidation locale : serveur de médiation, consentement parent, clé dans `.env`, JSON strict, schémas et contrôles pédagogiques, limites de coût, fallback, journaux sans données enfant. Priorité à une reformulation utile, pas à une génération libre de programme.

## Après la 0.28 : à trancher ou à compléter

- Fait en 0.29 : quarts d'heure, centimes, imparfait, pluriels en -al/-aux facultatifs.
- Fait en 0.30 : le compagnon à qui l'enfant enseigne, son carnet, ses capacités, la mémoire de Luna.
- Trois indices de suite dans un mini-jeu ne laissent pas encore de trace dans le suivi parent.
- Saisons (16 énoncés) et jours en anglais (14) restent les banques les plus courtes.
- Essais sur matériel : voix de la dictée, impression des fiches, installation et reprise par le NAS.
