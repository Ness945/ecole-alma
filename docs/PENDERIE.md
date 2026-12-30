# La grande penderie et les trouvailles (0.37)

Beaucoup plus de choix, avec les pièces qu'elle a déjà, dans le même dessin que le reste.

## Ce qu'il y a

| Rayon | Nouveautés | Prix |
| --- | --- | --- |
| Tenues | 14 (19 en tout) | 12 à 36 |
| Chapeaux | 14 (18 en tout) | 8 à 22 |
| Accessoires | 10 : trois lunettes, écharpe, collier, médaille, sac, cape, guitare, ailes | 8 à 28 |
| Coiffures | 5 (9 en tout) | gratuit |
| Couleurs | 8 par vêtement | gratuit |
| Parures du compagnon | 8, pour l'œuf et les trois compagnons | 6 à 18 |
| Maison et jardin | 29 objets | 8 à 28 |
| Murs | 4 (7 en tout) | 14 à 20 |

## Règles

- **Se cumuler** : tenue, chapeau, visage, cou et dos sont cinq places différentes. Un seul vêtement par place. Toucher à nouveau ce qu'elle porte propose de l'enlever ; la tenue, elle, se change toujours.
- **Essayer avant d'acheter** : tout se voit sur Alma ou sur son compagnon, avec la couleur choisie, sans rien dépenser. Annuler rend exactement ce qu'elle portait.
- **Couleur** : un bouton fait défiler huit teintes. Chaque vêtement garde la sienne. Le bouton n'apparaît pas sur un navigateur qui ne sait pas tourner les couleurs (`canTint`).
- **Rayons** : quand rien n'est en main, des boutons mènent droit à une famille d'objets.
- **Chaque meuble fait quelque chose** (`roles`, `trouvailles.js`) : le miroir ouvre la penderie, la malle compose une tenue surprise avec ce qu'elle possède, l'horloge dit l'heure vraie, la girouette dit le jour et la saison, la marelle compte de 2 en 2, de 5 en 5, de 10 en 10 ou de 3 en 3, le globe et le tapis de la mer racontent un petit fait, le nain pose une devinette, l'épouvantail une blague.
- **Aucune pièce gagnée ni perdue** en jouant avec ces objets.

## Sauvegarde

`state.world.wear` : `outfit`, `hat`, `face`, `cou`, `dos`, `ami` (le compagnon). `state.world.tints` : numéro de couleur par vêtement ; 0, la couleur d'origine, ne se garde pas. Les achats restent dans `owned`. Une ancienne sauvegarde s'ouvre sans rien perdre. À la fusion, un appareil resté en 0.36, qui ne connaît pas ces champs, n'efface ni accessoire ni couleur.

## Images

- Alma : une couche par vêtement, `alma-<couche>.webp` (huit directions, dix poses) et `pose-<couche>.webp` (assise, couchée, deux au piano). Vu de face, ce qui est dans le dos se dessine sous la tenue (`clothesOf`).
- Le tiroir et les boutiques n'ouvrent jamais les grandes planches : `vignettes.webp` et `parures.webp` suffisent. Une grande planche se libère dès qu'Alma est assemblée.
- Compagnon : `par-<compagnon>-<parure>.webp`, huit directions puis ses quatre poses.
- Hors ligne : les vignettes, les objets et les murs sont rangés à l'installation ; les vêtements qu'elle possède le sont peu à peu, une image à la fois (`warm`).

Pour tout refaire :

    cd tools/world-art
    python girl.py SORTIE/g outfit:pirate,hat:chat,…   # trousseau.py : les modèles
    python repos.py SORTIE/r                            # poses assises et couchées
    python parure.py SORTIE/pa rendu && python parure.py SORTIE/pa pack
    python trouvailles.py SORTIE/o objets && python trouvailles.py SORTIE/o murs
    python emballe.py SORTIE planches poses vignettes trouvailles murs

Tests : `tests/trouvailles.test.js` et `tests/penderie-browser.mjs`.

## Démonstration

`node tools/essai.mjs penderie` ouvre une partie inventée (Zoé, 3000 pièces, compagnon au choix) sur son propre port. Elle n'est jamais incluse dans le site et ne touche aucune vraie sauvegarde.
