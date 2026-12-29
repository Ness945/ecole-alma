# La carte vivante (0.31)

L'illustration de l'accueil est une carte : maison, marché, potager, ruisseau, mer et pommier se touchent. Chaque lieu mène à une activité existante et propose des embellissements payés avec les pièces du jeu. « Ma carte » montre la scène entière, utile en portrait où l'accueil en cache une partie.

- Code : `frontend/js/hamlet.js` (règles, dessins, page), `frontend/css/hamlet.css`.
- Couleurs (toit, porte, toile, pommes) : découpes recolorées de `garden-home.webp`, posées au pixel près (`map-*.webp`). Autres objets : SVG dans le repère 1536 × 1024 de l'illustration.
- Toucher un objet l'essaie sans rien dépenser. Seul « Acheter » utilise des pièces. Un objet possédé se met et se range gratuitement. Il n'y a ni perte ni objet limité dans le temps.
- Sauvegarde, facultative : `hamlet = { owned: [ids], on: { emplacement: id ou "" } }`. Une valeur inconnue est retirée sans bloquer la partie.
- Deux appareils : les achats sont réunis, les pièces s'additionnent, et le dernier choix l'emporte pour chaque emplacement.
- Pendant une révision imposée, le décor reste visible mais aucun lieu ne s'ouvre.
