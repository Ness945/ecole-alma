# Rue des boutiques et îles

Dans **Chez moi**, touche **Village**. Marche le long des vitrines ou utilise **Boutiques** pour retrouver un magasin. Les achats demandent une confirmation et utilisent les pièces et les objets de **Décorer**. Un objet déjà acheté est disponible dans les deux menus. Les euros des exercices sont fictifs.

| Commerce | Commande gratuite |
| --- | --- |
| La penderie | Continuer la suite des vêtements |
| Animalerie | Compter les accessoires de la commande |
| Jardinerie | Composer le bouquet demandé |
| Boulangerie | Rendre la monnaie sur 10 € |
| Jouets | Poursuivre un motif de jouets |
| Mobilier | Additionner deux prix |
| Le goûter | Servir les aliments dans l’ordre |

Dans **Mes îles**, choisis une destination puis **Aventures**. Aucun meuble à acheter pour commencer.

| Lieu | Activités | Souvenir |
| --- | --- | --- |
| Baie des perles | Pêche en couleurs, navigation, château de sable | Voilier |
| Bois des lucioles | Cueillette, récolte de nectar, mémoire | Hibou |
| Mont Flocon | Luge, construction, repas du manchot | Bonhomme de neige |
| Île des songes | Voyage spatial, mémoire des étoiles, suites de couleurs | Fusée |

Le **Passeport** permet de rejoindre une activité en touchant son image. Chaque première réussite ajoute un tampon. Les sept commandes du village débloquent le panda. Les trois aventures de chaque île débloquent son souvenir. Ces miniatures se placent dans la chambre, au sol, sur la table ou sur le bureau. Touche une miniature pour rouvrir le passeport.

## Développement

Les identifiants validés de world.stamps sont réunis par union lors de la synchronisation. Les souvenirs sont calculés à partir des tampons et ne sont jamais facturés. Les parties interrompues ne sont pas enregistrées avant la réussite.

Les outils Blender dans tools/world-art utilisent la caméra de studio.py. Pour reconstruire les six images WebP, exécuter rue.py, etal.py, comptoirs.py et souvenirs.py avec un dossier temporaire en argument. Les images sont déjà incluses dans le site.

Après npm test et npm run check, lancer le serveur puis exécuter le parcours dans un profil de navigateur temporaire.

    node tests/outings-browser.mjs playwright http://localhost:4173

Le parcours vérifie les dix-neuf tampons, un achat, le passage du village aux îles et la pose d’un souvenir sur la table après rechargement. La variable SHOTS permet de choisir un dossier existant pour les captures.

