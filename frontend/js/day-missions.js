// Une notion devient une petite mission dans le monde d'Alma. L'histoire habille l'exercice : elle ne change ni la question, ni la note.
import { THEMES } from "./imposed.js";
import { PLACE } from "./aventure-atlas.js";
// [habitant, image, titre, demande, remerciement]
const S = {
  add: [
    ["mila", "cake", "Aider la boulangère", "Mila a tout mélangé dans ses commandes. Aide-la à compter ses gâteaux !", "Toutes les commandes sont prêtes. Ça sent bon jusqu’à la place !"],
    ["rose", "fleuriste", "Compter les bouquets", "Rose prépare ses bouquets pour le marché. Compte les fleurs avec elle !", "L’étal de Rose déborde de couleurs. Elle t’offre une marguerite !"],
    ["gaston", "hive", "Remplir les pots de miel", "Gaston ne sait plus combien de pots il lui reste. Tu comptes avec lui ?", "Le compte est bon. Gaston se lèche les babines !"],
  ],
  times: [
    ["rose", "brouette", "Charger la brouette", "Rose range ses fleurs par paquets égaux. Aide-la à trouver combien il y en a !", "La brouette est pleine et bien rangée. En route !"],
    ["mila", "glaces", "Servir les glaces", "Chaque ami veut le même nombre de boules. Aide Mila à tout préparer !", "Tout le monde est servi. Même Gaston en a repris !"],
  ],
  numbers: [
    ["basile", "petit_train", "Ranger les wagons", "Basile a rangé les wagons n’importe comment. Aide-le avec les nombres !", "Le petit train est prêt à partir. Tchou tchou !"],
    ["nino", "rocket", "Préparer la fusée", "Nino compte pour faire décoller sa fusée. Les nombres se sont mélangés !", "Trois, deux, un… La fusée s’envole !"],
  ],
  clock: [
    ["basile", "petit_train", "Attraper le train à l’heure", "Le train part bientôt et Basile est encore en retard. Lis l’heure pour lui !", "Juste à temps ! Basile agite sa casquette par la fenêtre."],
    ["basile", "coucou", "Réveiller le coucou", "Le coucou de Basile chante n’importe quand. Aide-le à lire l’heure !", "Coucou ! Il chante enfin au bon moment."],
  ],
  money: [["mila", "glaces", "Tenir la caisse", "Mila sert les clients. Toi, tu t’occupes des pièces !", "La caisse est juste, au centime près. Quelle marchande !"]],
  measures: [["gaston", "tent", "Monter la tente", "Gaston veut camper, mais il faut bien mesurer. Tu l’aides ?", "La tente tient debout. On dort dedans ce soir ?"]],
  geometry: [["nino", "castle", "Construire le château de sable", "Nino a dessiné un plan plein de formes. Aide-le à le lire !", "Le château a quatre belles tours. La mer peut venir !"]],
  problems: [
    ["nino", "panneau", "Suivre la carte au trésor", "À chaque étape, la carte pose un petit problème. Cherche avec Nino !", "Tu as trouvé le bon chemin. Nino n’en revient pas !"],
    ["gaston", "cabin", "Construire la cabane", "Gaston doit réfléchir avant chaque planche. Aide-le à résoudre ses problèmes !", "La cabane est finie. Il y a une place pour toi !"],
  ],
  conjugation: [
    ["luna", "boite_musique", "Remonter la boîte à musique", "Chaque verbe bien écrit fait tourner la danseuse. Tu essaies ?", "Écoute… la petite musique recommence !"],
    ["nino", "recettes", "Finir le livre de Nino", "Dans son histoire, Nino a oublié la fin des verbes. Aide-le !", "L’histoire est belle, maintenant. Il va la lire à Rose !"],
  ],
  grammar: [["nino", "recettes", "Ranger la bibliothèque", "Les mots sont tombés des étagères. Remets-les à leur place avec Nino !", "Chaque mot a retrouvé son étagère. Merci !"]],
  spelling: [
    ["rose", "peluche_lapin", "Retrouver les animaux perdus", "Un animal ou des animaux ? Rose les cherche partout. Écris bien leurs noms !", "Ils sont tous revenus. Quel gros câlin !"],
    ["gaston", "panda", "Appeler les petits copains", "Pour les appeler, il faut bien écrire. Tu aides Gaston ?", "Ils arrivent tous en courant !"],
  ],
  words: [
    ["nino", "tableau", "Trouver le mot juste", "Des mots ont glissé des affiches du village. Aide Nino à les remettre !", "Tout le village peut lire les affiches, maintenant."],
  ],
  reading: [
    ["luna", "tableau", "Déchiffrer une lettre mystérieuse", "Une lettre est arrivée ce matin, sans nom. Lis-la bien avec Luna !", "Mystère résolu ! Tu lis comme une vraie détective."],
    ["nino", "beacon", "Le message du phare", "Le gardien du phare a envoyé un message. Aide Nino à le comprendre !", "Le message est clair. La lumière du phare te fait un clin d’œil !"],
  ],
  living: [["gaston", "brouette", "Soigner le jardin", "Gaston regarde les plantes et les animaux de près. Tu observes avec lui ?", "Le jardin se porte bien, grâce à toi."]],
  world: [["basile", "globe", "Faire tourner le globe", "Basile a voyagé partout. Il a des questions pour toi !", "Tu connais bien le monde. Basile est épaté !"]],
  english: [["luna", "balloon", "Accueillir les visiteurs", "Des amis arrivent en montgolfière. Ils parlent anglais !", "« Thank you! » disent-ils en te saluant."]],
  together: [["gaston", "fire", "Autour du feu", "Ce soir, on parle de la vie tous ensemble. Que ferais-tu ?", "Tout le monde t’a écoutée. Le feu danse !"]],
  errors: [["luna", "chest", "Ouvrir le coffre secret", "Ce coffre s’ouvre avec les questions qui t’ont déjà résisté. Prête ?", "Clic ! Le coffre est ouvert. Il gardait ton courage."]],
  words5: [
    ["luna", "ardoise", "Réparer le grimoire de Luna", "Les mots du grimoire se sont effacés. Écris-les à nouveau !", "Le grimoire brille. Tous les mots sont revenus !"],
  ],
  poem: [["rose", "piano", "Préparer le spectacle", "Ce soir, c’est toi l’artiste. Répète ta poésie avec Rose !", "Bravo l’artiste ! Rose applaudit très fort."]],
  book: [["nino", "tipi", "Lire dans le tipi", "Installe-toi bien. Nino garde le silence pendant que tu travailles.", "Nino a vu que tu avais bien travaillé."]],
};
const OVER = { clock: "clock", clock_quarter: "clock", duration: "clock", money: "money", cents: "money", reading: "reading", clues: "reading" };
export const themeFor = (i, task) => (i.kind === "errors" ? "errors" : i.kind === "words" ? "words5" : i.kind === "task" ? (task?.kind === "poem" ? "poem" : "book") : OVER[i.skill] ?? THEMES.find((t) => t.skills.includes(i.skill))?.id ?? "words");
const sum = (t) => [...t].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 7);
// Le même jour garde la même histoire ; le lendemain, un autre habitant peut avoir besoin d'elle. Pas deux fois la même mission le même jour.
import { ports, stationFor } from "./workshops.js";
export function stories(day, items, taskOf = () => null) {
  const used = new Set();
  return new Map(items.map((i) => {
    const station=stationFor(i);
    if(station){
      const {who,name}=ports[station.place];
      return [i.id,{...station,who,ask:`${name} · ${i.table?"Table de "+i.table:"À toi de jouer !"}`,thanks:"Merci pour ton aide à l’atelier !"}];
    }
    const list = S[themeFor(i, taskOf(i))], from = sum(day + i.id) % list.length, pick = Array.from({ length: list.length }, (_, k) => list[(from + k) % list.length]).find((x) => !used.has(x[2])) ?? list[from];
    used.add(pick[2]);
    return [i.id, { who: pick[0], art: pick[1], title: pick[2], ask: pick[3], thanks: pick[4] }];
  }));
}
export const known = () => Object.values(S).flat().every(([who, art]) => who in PLACE && art in PLACE);
