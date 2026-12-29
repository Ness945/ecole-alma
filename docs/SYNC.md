# Reprendre sur un autre appareil (v0.25)

Facultatif, **désactivé par défaut**. Sans cela, l'application reste entièrement locale. Une fois activé, toute la
partie est chiffrée sur l'appareil puis déposée sur un service que la famille héberge : un NAS (recommandé à la maison)
ou un service Cloudflare.

## Installer sur un NAS Synology (à la maison, rien n'est ouvert sur Internet)
1. Centre de paquets : installer **Web Station** et **PHP 8** (7.4 au minimum). Un dossier partagé `web` apparaît.
2. Web Station, portail de services web : modifier le serveur par défaut et choisir le profil **PHP 8**.
3. File Station : copier `nas/academie-sync.php` dans le dossier `web`.
4. File Station : clic droit sur `web`, Propriétés, Permission, ajouter le groupe `http` en lecture et écriture.
5. Ouvrir `http://ADRESSE-DU-NAS/academie-sync.php`. La page affiche « Tout est prêt » ou explique ce qui manque.
6. Dans l'application : espace parent, *Réglages*, *Reprendre sur un autre appareil*. Coller cette adresse, créer un code, activer.
7. *Copier le lien*, puis l'ouvrir sur l'autre appareil.

Réserver l'adresse du NAS dans la box évite qu'elle change. Ne pas rediriger de port vers le NAS : ce n'est pas utile.

### Navigateurs
Le site est en `https`, le NAS en `http`. Chrome (ordinateur et Android, version 142 ou plus récente) l'accepte pour une
adresse privée (`192.168.…`, `10.…`, `172.16` à `172.31`, `….local`) après une demande d'autorisation « réseau local ».
Safari et Firefox peuvent refuser. Une adresse `https://` avec un certificat valide fonctionne partout.

## Ce qui est transmis
Toute la sauvegarde `academie.save.v2` : réponses, missions en pause, poésie, devoirs, thèmes imposés, cahier, maison et jardin,
village, jeux de mots, réglages et code parent. Restent propres à chaque appareil : une manche de mini-jeu en cours et une saisie non enregistrée.
- Le service ne reçoit qu'un texte chiffré (AES-256-GCM) et un identifiant dérivé du **code famille** (PBKDF2, 200 000 itérations).
- Le code famille ne part jamais vers le service. Qui le détient peut lire et écrire. Perdu, il rend la sauvegarde du service illisible.
- Le lien de l'autre appareil contient le code après `#`, partie qui n'est jamais envoyée au serveur.

## Quand
Envoi 4 s après chaque changement et dès la fin d'une mission. Réception au lancement, au retour sur l'application, au retour du
réseau et toutes les 60 s ; elle s'applique sur l'accueil, la révision imposée et l'espace parent, jamais pendant une question.
Loin de la maison, tout reste sur l'appareil et part au prochain contact avec le NAS.

## Fusion
Chaque appareil retient l'état commun du dernier échange (`academie.sync.memo.v1`).
- Un seul appareil a changé une donnée : son choix est gardé. Étoiles, graines, pièces et expérience s'additionnent.
- Réponses, preuves, aventures et objets sont toujours réunis. Devoirs, poésie et thèmes imposés suivent la dernière décision du parent.
- La même mission reprise ailleurs garde sa position la plus avancée ; terminée, elle ne revient pas.
- Les deux appareils ont changé la même donnée : la sauvegarde la plus avancée l'emporte.
- Ce que le compagnon a appris (`pal`) : toutes les méthodes sont réunies, une seule page par méthode. La leçon la plus récente donne l'exemple et la date. Une capacité confirmée sur un appareil le reste partout. Pour « Plus tard », la date la plus lointaine compte.
- Un appareil resté en 0.27 ou 0.28 lit cette sauvegarde et garde `pal` sans l'afficher.
- Premier échange, ou service réinitialisé : fusion prudente, la sauvegarde la plus avancée sert de base.

Le NAS garde une copie par jour pendant 14 jours dans `academie-donnees/copies`.

## Variante Cloudflare
`worker/` : créer un espace KV, mettre son ID dans `wrangler.toml`, puis `npx wrangler deploy`. Variable facultative `ALLOW_ORIGIN`.

## Tests
`tests/sync.test.js`, `tests/sync-merge.test.js` (deux appareils, réponse perdue, vrai service PHP) et les parcours
`sync-browser`, `sync-results-browser`, `imposed-browser`.
