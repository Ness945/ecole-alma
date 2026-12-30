# Les devoirs et l'espace parent (0.32)

## Où se trouve chaque fonction

| Avant (0.31) | Maintenant |
| --- | --- |
| À réviser : En bref, « Pourquoi Luna propose ça ? » | Ses progrès, bilans détaillés |
| À réviser : rappel de sauvegarde | Aujourd'hui, seulement quand il faut agir |
| À réviser : leçon à réviser, mots de dictée, poésie | École et devoirs, « Ajouter un devoir » |
| À réviser : mots sus, jeux et récitations de poésie | Ses progrès, bilans détaillés (et sur chaque devoir) |
| À réviser : défi sans écran, fiche à imprimer | École et devoirs, « Organiser le travail » |
| À réviser : imposer un thème, priorités de la semaine | Programme, « Préparer plus loin » (depuis la 0.38) |
| Défi sans écran à valider | Aussi dans Aujourd'hui |
| Les leçons | École et devoirs, « Notions vues en classe et leçons » |
| Ses progrès (tous les bilans) | Ses progrès, sous le bilan de la semaine |
| Réglages, état de la reprise | Réglages ; une erreur de reprise remonte dans Aujourd'hui |

## Format

`state.tasks = { items: [...] }`, facultatif. Un devoir :

- `id`, `kind` (`poem`, `dictation`, `reading`, `exercise`), `title`, `due` (`AAAA-MM-JJ` ou vide), `created`, `at` (dernière modification du contenu) ;
- `text` et `author` (poésie), `words` (dictée), `text` (lecture, exercice), `skill` (exercice sur une leçon de l'application) ;
- `mark = { done, at, claimed? }` : terminé, rouvert, ou « J'ai fini » dit par l'enfant et à vérifier ;
- `gone: true` : supprimé. La trace vide transmet la suppression aux autres appareils.

Au plus 40 devoirs à faire, 60 terminés et 60 traces sont gardés. Un devoir illisible est écarté sans rejeter la sauvegarde.

`state.poem` et `state.dictation` existent toujours : ils montrent aux ateliers le devoir ouvert (`task` donne son identifiant). Les journaux `poemLog`, `dictationLog` et les récitations ne changent pas ; ils sont rattachés au texte ou aux mots.

## Reprise des anciennes données

`adoptTasks` passe à chaque lecture : ouverture, import, réception d'un autre appareil. L'ancienne poésie, l'ancienne liste de mots et les anciennes leçons en devoir (`homework`, ensuite retiré) deviennent des devoirs. Leur identifiant vient du contenu : relancer la reprise, réimporter le même fichier ou recevoir la même donnée retrouve le même devoir.

Un appareil resté sur une version plus ancienne garde la liste sans la montrer. Une poésie qu'on y saisit s'ajoute à la liste.

## Fusion entre deux appareils

Par identifiant. Le contenu le plus récent l'emporte ; « terminé » suit sa propre date. Une échéance changée ici et « terminé » noté là-bas sont donc gardés tous les deux.

## Aujourd'hui

Ordre : le devoir le plus proche à venir, puis les retards, puis ce qui n'a pas de date. Un thème imposé qui bloque passe devant, car les ateliers sont fermés.

Une révision au plus, dans cet ordre : thème imposé qui bloque, priorité du jour choisie par le parent, erreur réelle de moins de quatorze jours non réparée, rappel déjà prévu d'une notion réussie. Sans l'un de ces faits, rien n'est proposé.

## Bilan de la semaine

Les trois derniers essais des sept derniers jours classent la notion. « À revoir » : le dernier est raté, ou deux sur trois. « Réussi avec aide » : les réussites aidées sont plus nombreuses, ou la dernière est aidée. « Acquis confirmé » : réussites sans aide sur trois jours différents.

Une notion « Pas encore abordé » n'apparaît pas. Une notion ratée dont le statut est « À vérifier » est mise à part, sans être comptée comme une difficulté.
