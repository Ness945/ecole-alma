# Les révisions avec Luna

## Essayer les six nouveautés

1. **Composer une mission.** Une mission ordinaire ou une mini-mission alterne les notions vues. Le choix tient compte de la priorité définie par le parent, des rappels arrivés à échéance, des difficultés récentes et du dernier bilan. Une notion peut revenir après une erreur sans allonger la séance. Si une seule notion est disponible, c’est la façon de la travailler qui change.
2. **Changer de point de vue.** Sur 21 notions de maths et 29 de français, les générateurs ajoutent 150 combinaisons de notions et de formats. Par exemple, pour une addition, on peut avancer sur une piste, retrouver la case de départ ou corriger un résultat proposé par Luna. « Essayer autrement » change la question une fois avant de commencer à répondre. La notion, les points et le nombre de défis restent les mêmes. Les échauffements privilégient les réponses courtes.
3. **Reprendre une difficulté précise.** Deux erreurs du même type sur des exemples différents peuvent déclencher une aide. Luna tient compte des six derniers essais sur trente jours. Elle écarte les abandons et les réponses déjà guidées pour repérer les confusions. Une réussite autonome arrête la série. Par exemple, deux oublis de retenue font revenir un calcul avec une retenue et du matériel. La réussite accompagnée est conservée séparément dans le suivi.
4. **Réviser dans le monde.** Dans les sept boutiques du village et dans le menu « Aventures » des quatre îles, ouvrir « Courrier de Luna ». Retrouver un objet à partir d’un indice, puis répondre au message si une notion compatible est déjà abordée. La monnaie est réservée aux commerces. Une lettre se joue librement, sans achat. L’écoute se déclenche sur demande.
5. **Résoudre une affaire.** Dans « J’apprends », sous « Je joue avec Luna », ouvrir « Les enquêtes de Luna ». Chaque histoire réunit quatre indices puis une déduction. Une enquête peut être interrompue, reprise et rejouée avec de nouvelles valeurs. La boulangerie et les îles donnent aussi accès à leur histoire locale par « Mener l’enquête ».
6. **Voir les progrès.** Dans « Parents », ouvrir « Ses progrès » puis « Comment elle révise ». Le panneau couvre les sept derniers jours, compare les résultats à la semaine précédente et détaille les façons de répondre. Les pistes de travail permettent d’ajouter une notion aux devoirs. Les lettres et les enquêtes sont présentées à part et ne donnent aucune preuve de maîtrise.

## Sauvegarde et limites

Le tirage examine jusqu’à vingt exemples récents par notion et privilégie un exemple, une consigne et un geste différents. Les petites banques peuvent finir par se répéter. Les bilans et les chapitres scénarisés gardent leurs séquences prévues. Les objectifs imposés restent à atteindre si une réponse manque en fin de séance.

Le format, le niveau et le tirage en cours sont mémorisés dans la sauvegarde existante. Une question commencée avant la mise à jour conserve son ancien énoncé. Le suivi des gestes commence avec cette version. Les résultats restent dans l’historique habituel. Le livre et les 120 derniers courriers terminés suivent la synchronisation familiale si elle est activée.

## Vérification

Depuis la racine du dépôt, utiliser `npm test` et `npm run check`. Le parcours `tests/revisions-browser.mjs` utilise le même lanceur Playwright que les autres essais du projet. Il vérifie une mission, le changement de question, la reprise, une enquête complète, le courrier, le passage par une île, le bilan du parent et la réouverture hors ligne. Les tests travaillent sur des profils temporaires.
