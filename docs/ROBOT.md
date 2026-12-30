# Le petit robot

Sur l'**Île des songes**, le robot attend dès la première visite. On le touche, ou on passe par « Jouer » ou « Aventures ». Il se déplace et se range comme un meuble.

L'enfant compose un programme : avancer, tourner à gauche, tourner à droite, puis, à partir du neuvième parcours, une boîte qui répète 2, 3 ou 4 fois. « Lancer » joue tout le programme et allume chaque flèche à son tour. En cas d'erreur, le programme reste, la flèche fautive est entourée, et on corrige.

| Étape | Parcours | Couleur gagnée |
| --- | --- | --- |
| Premiers pas | 1 à 4 | Rose |
| Les étoiles | 5 à 8 | Vert |
| La boîte à répéter | 9 à 12 | Doré |

Essais illimités, aucune pièce, aucune étoile, rien dans les bilans scolaires. Deux parcours d'avance restent ouverts : on peut laisser celui qui résiste.

## Données (`robot.js`)

`state.robot = { done, progs, color, at }`, au premier niveau et non dans `world`. Un programme est un texte : `a`, `g`, `d`, et `3(aad)` pour une boîte. Entre deux appareils, les parcours finis s'ajoutent et le programme le plus récent reste.

Ajouter un parcours : une ligne dans `levels`, avec sa carte, sa solution et sa place. `tests/robot.test.js` vérifie que la solution marche, qu'il reste de la place pour chercher, et que la boîte est vraiment utile à partir du neuvième.

Dessins : `tools/world-art/robot.py` (Blender), vers `robot.webp` et `robot-sol.webp`. Vérifications : `tests/robot.test.js`, `tests/robot-browser.mjs`.
