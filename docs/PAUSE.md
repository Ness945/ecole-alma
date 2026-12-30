# La pause

Réglage dans **Espace parent, Réglages** : temps de jeu de 15, 20, 30 ou 45 minutes, pause de 5, 10 ou 15 minutes. Désactivée au départ.

## Règles

- Le temps compte seulement quand l'application est à l'écran et touchée. Il s'arrête après deux minutes sans toucher, et dans l'espace parent.
- Un repos pris d'elle-même, au moins aussi long que la pause prévue, remet le compteur à zéro.
- Le temps écoulé, un message prévient. La pause vient à la question ou à la page suivante, au plus tard trois minutes après.
- L'application reste en place sous l'écran de repos : question, jeu et promenade sont retrouvés tels quels.
- Fermer et rouvrir ne raccourcit pas la pause. Reculer l'heure de l'appareil ne la rallonge pas. L'avancer la termine : c'est une limite connue.
- « Je suis un adulte » demande le code parent, puis ouvre l'espace parent, où la pause peut être finie.
- La pause passe avant un thème imposé et ne le débloque pas.
- Quand elle est active, elle remplace le conseil de repos des 20 minutes. Celui qui suit trois échecs reste.

Le réglage (`settings.pause = { play, rest }`) suit la sauvegarde d'un appareil à l'autre. Le compteur (`academie.pause.v1`) reste sur chaque appareil : deux tablettes ont chacune le leur.

Code : `pause.js` (règles et textes), `pause-ui.js` (écran). Vérifications : `tests/pause.test.js`, `tests/pause-browser.mjs`.
