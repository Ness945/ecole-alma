# Chez Alma (0.33)

Une maison, un jardin, une seule scène où l'on marche. C'est le seul endroit où l'on décore ; il remplace le château, la chambre, le potager, la garde-robe et la carte à embellir.

## Règles de jeu

- **Marcher** : toucher un endroit, ou garder le doigt posé ; flèches au clavier, Entrée pour l'action proposée. Un anneau montre la destination. Un endroit inaccessible mène au point libre le plus proche.
- **Passages** : la porte s'entrouvre quand on approche. On ressort devant la porte. Le portillon ramène à l'accueil.
- **Décorer** : un seul bouton, un seul tiroir, dans la scène. Aperçu sur place, socle vert ou rouge, prix, solde après achat, puis valider. Déplacer, ranger, reposer : gratuit. Un objet ne peut jamais fermer un passage.
- **Trois activités** : planter et arroser (la fleur s'ouvre un autre jour ou après une mission, rien ne meurt) ; composer un bouquet de trois fleurs, à poser sur la table ou la fenêtre ; lancer la balle au compagnon. Aucune ne rapporte de pièces.
- **Compagnon** : celui de « Mon village » ; un œuf avant l'éclosion. « Lui apprendre » ouvre ses leçons.
- Lavande, rose et fleur-étoile s'ouvrent à la 3e, à la 6e et à la 10e mission.

## Porte-monnaie et anciens achats

Aucune nouvelle monnaie, et aucune migration à exécuter : **le solde se calcule** (`world-data.js`, `balance`).

    solde = pièces gagnées (rpg.coins) + valeur de tout l'ancien décor − prix des objets de world.owned

L'ancien décor (achats et cadeaux, `legacy-shop.js`) reste dans la sauvegarde comme une archive. Recharger, restaurer une copie ou ouvrir un second appareil redonne donc le même solde. Un appareil resté en 0.32 peut encore acheter dans l'ancien château : le prix sort des pièces et la valeur revient, le solde ne bouge pas. Les graines suivent la même règle.

`state.world` : `owned`, `wear`, `wall`, `placed`, `plants`, `bouquets`, `sown`, `off` (lampes éteintes), `told` (annonce faite), `walked`. `cleanWorld` écarte ce qui est abîmé. Entre deux appareils, les achats sont réunis, le dernier choix l'emporte pour chaque objet, une plante garde son plus bel état. Si deux appareils ont dépensé les mêmes pièces, les deux objets restent et la dette est effacée.

Les anciennes adresses internes (`kingdom`, `castle`, `room`, `garden`, `avatar`…) mènent au nouveau lieu (`MOVED`, app.js).

## Code

| Fichier | Rôle |
| --- | --- |
| `world-data.js` | catalogue, prix, règles, fusion |
| `world-map.js` | murs, collisions, chemins, placements permis |
| `world-view.js` | Canvas 2D : décor, profondeur, marche, compagnon, lumière, caméra |
| `world-ui.js` | touchers, actions, tiroir, activités |
| `world-atlas.js` | découpes des objets, écrit par `pack.py` |
| `legacy-shop.js` | prix de l'ancien décor |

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

Ajouter un objet : une fonction dans `props.py`, un rendu, `pack.py`, puis une ligne dans `catalog`.

## Vérifications

`tests/world.test.js` et `tests/world-browser.mjs` (parcours complet en 1280 × 800 et 800 × 1200, `SHOTS=<dossier>` pour les captures).
