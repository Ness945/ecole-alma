# Chez Alma et les îles (0.34)

Une maison, un jardin, une seule scène où l'on marche. C'est le seul endroit où l'on décore ; il remplace le château, la chambre, le potager, la garde-robe et la carte à embellir.

## Règles de jeu

- **Marcher** : toucher un endroit, ou garder le doigt posé ; flèches au clavier, Entrée pour l'action proposée. Un anneau montre la destination. Un endroit inaccessible mène au point libre le plus proche.
- **Passages** : la porte s'entrouvre quand on approche. On ressort devant la porte. Le portillon ramène à l'accueil.
- **Décorer** : un seul bouton, un seul tiroir, dans la scène. Aperçu sur place, socle vert ou rouge, prix, solde après achat, puis valider. Déplacer, ranger, reposer : gratuit. Un objet ne peut jamais fermer un passage.
- **Trois activités** : planter et arroser (la fleur s'ouvre un autre jour ou après une mission, rien ne meurt) ; composer un bouquet de trois fleurs, à poser sur la table ou la fenêtre ; lancer la balle au compagnon. Aucune ne rapporte de pièces.
- **S'occuper de lui** : le toucher ouvre un tiroir. Nourrir (quatre friandises gratuites, une préférée à découvrir par compagnon), laver (frotter au doigt, puis rincer), jouer (balle gratuite ; pelote, cerceau et tunnel à acheter), câliner (ou le caresser directement), au dodo. Un cœur par attention dans la journée, une petite fête au quatrième.
- **Jamais de reproche** : pas de jauge de faim, rien ne se dégrade, les cœurs repartent simplement à zéro le lendemain. Sa bulle propose une envie de temps en temps. Quelques taches de terre après une longue promenade, qui partent au bain.
- **Son panier** : trois modèles. Une fois posé, il s'y endort tout seul quand Alma s'arrête ; sans panier, il garde son coussin.
- **Compagnon** : celui de « Mon village » ; un œuf avant l'éclosion. « Lui apprendre » ouvre ses leçons.
- **Mes îles** : plage, bois, montagne, nuages. Trois trésors par île, trouvés avec la flèche ; les trois réunis, ses pas sèment des étoiles. Neuf objets à acheter par île.
- **Jouer** : la liste de ce qui s'utilise là où elle est. S'asseoir, dormir et choisir un rêve, piano et radio, aquarium, dessin sur chevalet, cuisine, étoiles à relier, paires, histoires à deux fins, balançoire, trampoline, mangeoire. Aucune ne rapporte ni ne coûte de pièces.
- **Poser sur un meuble** : table ronde, bureau, table de jardin. Un objet par plateau ; il suit le meuble, et retourne dans la collection si on range le meuble.
- **Agrandir** : gratuit, une fois, cinq unités de plus à droite.
- **Penderie et trouvailles** (0.37) : tenues, accessoires cumulables, couleurs, parures du compagnon, objets à fonction. Voir [PENDERIE.md](PENDERIE.md).
- Les consignes de promenade sont muettes ; « ? » les lit à voix haute.
- Lavande, rose et fleur-étoile s'ouvrent à la 3e, à la 6e et à la 10e mission.

## Porte-monnaie et anciens achats

Aucune nouvelle monnaie, et aucune migration à exécuter : **le solde se calcule** (`world-data.js`, `balance`).

    solde = pièces gagnées (rpg.coins) + valeur de tout l'ancien décor − prix des objets de world.owned

L'ancien décor (achats et cadeaux, `legacy-shop.js`) reste dans la sauvegarde comme une archive. Recharger, restaurer une copie ou ouvrir un second appareil redonne donc le même solde. Un appareil resté en 0.32 peut encore acheter dans l'ancien château : le prix sort des pièces et la valeur revient, le solde ne bouge pas. Les graines suivent la même règle.

`state.world` : `owned`, `wear`, `wall`, `placed`, `plants`, `bouquets`, `sown`, `off` (lampes éteintes), `told` (annonce faite), `walked`, `found` (trésors), `large` (chambre agrandie), `drawing` (12 × 12 couleurs), `song` (96 notes au plus), `record` (sauts), `care` (attentions du jour : `{ day, done }`). `cleanWorld` écarte ce qui est abîmé. Entre deux appareils, les achats sont réunis, le dernier choix l'emporte pour chaque objet, une plante garde son plus bel état, les trésors s'additionnent, le meilleur record reste, les attentions du même jour s'additionnent, dessin et mélodie suivent le dernier changement. Si deux appareils ont dépensé les mêmes pièces, les deux objets restent et la dette est effacée.

Les anciennes adresses internes (`kingdom`, `castle`, `room`, `garden`, `avatar`…) mènent au nouveau lieu (`MOVED`, app.js).

## Code

| Fichier | Rôle |
| --- | --- |
| `world-data.js` | catalogue, prix, règles, fusion |
| `world-map.js` | murs, collisions, chemins, placements permis |
| `world-view.js` | Canvas 2D : décor, profondeur, marche, compagnon, lumière, caméra |
| `world-ui.js` | touchers, actions, tiroir, activités |
| `world-atlas.js` | découpes des objets, écrit par `pack.py` |
| `islands.js` | îles, trésors et leurs objets |
| `living.js`, `living-view.js` | activités des meubles, poses assises et couchées |
| `trouvailles.js` | penderie, parures, objets : noms, prix, fonctions |
| `care.js` | soins et jeux du compagnon |
| `extra-atlas.js`, `living-atlas.js`, `care-atlas.js` | découpes des îles, des meubles et des soins, écrites par `pack-extra.py`, `living.py` et `care.py` |
| `legacy-shop.js` | prix de l'ancien décor |

Quand on change de lieu, l'écran reste fermé jusqu'à ce que le décor soit prêt (trois secondes au plus) ; un papier peint en cours de chargement laisse l'ancien en place.

La scène vit aussi derrière l'accueil. Elle s'arrête quand une autre page est ouverte ou que l'écran s'éteint.

## Images

Tout est à nous : modelé par script puis rendu en images avec Blender (`tools/world-art/`). Caméra droite inclinée à 40°, soleil en haut à gauche, une palette (`lib.py`), 160 pixels par unité pour le décor et 200 pour les personnages. Alma est faite de couches (peau, visage, cheveux, tenue, chapeau), huit directions, dix poses chacune ; peau, cheveux et compagnon sont teintés à l'écran.

    python -m venv v && v/bin/pip install bpy pillow numpy
    cd tools/world-art
    python girl.py SORTIE/g skin,face,eyes,…   # une couche ou plusieurs
    python props.py SORTIE/p                    # objets
    python pals.py SORTIE/a oeuf                # compagnons
    python places.py SORTIE/b garden            # garden, door0, door1, door2, room:creme…
    python pack.py SORTIE ../../frontend/assets/world ../../frontend/js/world-atlas.js

Les îles, le grand jardin, la grande chambre, les trophées, les meubles animés et les poses viennent de `studio.py`, `shores.py`, `wide.py`, `treasures.py`, `gems.py`, `living.py` et `rest.py`. Les soins et les poses du compagnon viennent de `care.py` (`items`, `poses`, puis `pack`) ; un panier ou le baquet a une moitié avant (`_av`) dessinée par-dessus lui.

Ajouter un objet : une fonction dans `props.py`, un rendu, `pack.py`, puis une ligne dans `catalog`.

## Vérifications

`tests/world.test.js` et `tests/world-browser.mjs` (parcours complet en 1280 × 800 et 800 × 1200, `SHOTS=<dossier>` pour les captures). Îles et meubles : `islands.test.js`, `furniture.test.js`, `living.test.js`, `islands-browser.mjs` et `living-browser.mjs`. Compagnon : `care.test.js` et `care-browser.mjs`.
