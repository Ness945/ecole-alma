# Le programme du jour (0.38)

Le parent prépare la journée, l'enfant découvre des missions, le parent relit le bilan. Tout se fait depuis n'importe quel appareil de la famille.

## Le parent

Onglet **Programme** : un calendrier d'une semaine, puis la journée choisie.

- **Semi-automatique** (au départ) : une durée, des matières, jusqu'à trois notions ; Luna compose. **Automatique** : Luna choisit tout, une fois ou certains jours. **À la main** : une liste vide.
- Chaque exercice : quantité, difficulté, « les questions posées » ou « les bonnes réponses », une seule table, façons de répondre, obligatoire ou facultatif, ordre. Chacun dit pourquoi Luna le propose.
- **Prévisualiser** montre l'écran de l'enfant et un exemple de question par exercice.
- **Modèles** : sept fournis, douze à soi. Un modèle peut se répéter certains jours. Une journée répétée se compose le jour venu, avec les dernières réponses.
- **Évaluations à venir** : Luna travaille ces notions dans les dix jours qui précèdent.
- Le thème imposé et les priorités de la semaine sont maintenant dans cet onglet. Rien de ce qui était réglé n'est effacé.

## Comment Luna choisit (`composer.js`)

Tout est calculé sur l'appareil. Dans l'ordre d'importance : notion choisie par le parent, évaluation proche, priorité du jour, devoir selon son échéance, erreur qui revient, erreur récente, rappel dû, notion hésitante, notion facile pour prendre confiance. Une notion très travaillée la veille laisse sa place. Une notion « Pas encore abordé » n'est jamais proposée ; une notion « À vérifier » ne l'est que si le reste ne suffit pas, avec un avertissement.

La durée vient de ses temps de réponse. C'est une estimation.

## L'enfant

« Mon aventure du jour » est la première porte de l'accueil. Ordre libre. Une mission quittée reprend où elle en était. Chaque mission finie rapporte ses étoiles, 2 graines et 10 pièces. Quand les missions obligatoires sont finies : une surprise de 25 pièces, 5 étoiles et 3 graines, une seule fois par jour.

## Quand les jeux s'ouvrent

| Mode | Règle |
| --- | --- |
| Libre | Toujours ouverts |
| Équilibré | Après 1, 2 ou 3 missions |
| Alterné (au départ) | Chaque mission ouvre 10, 15, 20 ou 30 minutes de jeu |
| Obligatoire | Quand toutes les missions obligatoires sont finies |

- Leçons, devoirs, poésie, dictée et missions restent toujours ouverts. Seuls les jeux et les promenades attendent.
- Alterné : le temps compte seulement quand elle joue, page visible, sans absence de plus de deux minutes. Il n'est jamais affiché. À la fin, un message, puis elle finit ce qu'elle fait (cinq minutes au plus pour une promenade ; un atelier commencé va au bout). Ce temps est propre à chaque appareil.
- Après trois essais difficiles de suite, elle peut garder la mission pour une autre fois. La mission ne bloque plus rien et le parent le voit.
- Un but en « bonnes réponses » s'arrête à deux fois le nombre demandé plus deux essais.
- Le parent peut ouvrir les jeux pour la journée.
- Un thème imposé strict passe toujours devant. Les missions du programme restent permises pendant ce temps.

## Le bilan

Missions, temps de travail (somme des temps de réponse, à peu près), réussites seule, avec aide, erreurs restantes (dernier essai du jour non réussi), progression. Le conseil de Luna ne dit rien d'une notion essayée moins de trois fois, sauf une erreur. « Ajouter au programme de demain » et « Reporter ce qui reste » complètent la journée suivante sans rien remplacer.

## Sauvegarde

`state.program = { days, marks, week, tpls, exams }`, facultatif. Une mission est une séance ordinaire dont l'identifiant est `prog:JOUR:EXERCICE:…` : l'avancement se relit dans l'historique. `marks` garde les missions finies quand l'historique ancien est raccourci. Quarante-cinq jours sont gardés. Une version plus ancienne conserve ces champs sans les lire.

Entre deux appareils : le choix le plus récent du parent l'emporte, une journée préparée par le parent passe devant une journée préparée toute seule, et une mission finie d'un côté est finie partout.
