// La grande penderie et les trouvailles : tenues, accessoires, parures du compagnon, meubles et papiers peints.
// Ici : les noms, les prix et ce que chaque objet fait. Les images viennent de tools/world-art (trousseau, parure, trouvailles).
const I = (id, tab, name, price, more = {}) => ({ id, tab, name, price, art: id, ...more });
const T = (tab, list) => list.map(([id, name, price, more]) => I(id, tab, name, price, more));
export const outfits = T("tenue", [
  ["pyjama", "Pyjama étoilé", 12], ["arcenciel", "Robe arc-en-ciel", 18], ["patissiere", "Tenue de pâtissière", 18], ["detective", "Tenue de détective", 20], ["manteau", "Manteau d’hiver", 20], ["pirate", "Tenue de pirate", 22], ["kimono", "Kimono fleuri", 22],
  ["abeille", "Costume d’abeille", 24], ["dino", "Costume de dinosaure", 28], ["princesse", "Robe de princesse", 30], ["magicienne", "Robe de magicienne", 30], ["heroine", "Super-héroïne", 32], ["chevaliere", "Armure de chevalière", 34], ["licorne", "Costume de licorne", 36],
]);
export const hats = T("chapeau", [
  ["noeud", "Grand nœud", 8], ["beret", "Béret", 8], ["casquette", "Casquette", 9], ["chat", "Oreilles de chat", 10], ["lapin", "Oreilles de lapin", 10], ["antennes", "Antennes d’abeille", 10], ["toque", "Toque de cheffe", 10], ["loupe", "Chapeau de détective", 12],
  ["tricorne", "Chapeau de pirate", 14], ["capuche", "Capuche de dinosaure", 14], ["casque", "Casque à musique", 14], ["magie", "Chapeau magique", 16], ["corne", "Corne de licorne", 16], ["diademe", "Diadème", 22],
]);
// Trois places qui se cumulent : le visage, le cou, le dos.
export const accessories = T("accessoire", [
  ["lunettes", "Lunettes rondes", 8, { slot: "face" }], ["coeurs", "Lunettes cœurs", 10, { slot: "face" }], ["etoilees", "Lunettes étoiles", 10, { slot: "face" }],
  ["echarpe", "Écharpe", 9, { slot: "cou" }], ["collier", "Collier de perles", 12, { slot: "cou" }], ["medaille", "Médaille", 14, { slot: "cou" }],
  ["sac", "Sac à dos", 12, { slot: "dos" }], ["cape", "Cape", 16, { slot: "dos" }], ["guitare", "Guitare", 22, { slot: "dos" }], ["papillon", "Ailes de papillon", 28, { slot: "dos" }],
]);
export const finery = T("parure", [
  ["pal_noeud", "Nœud papillon", 6], ["pal_bandana", "Bandana", 7], ["pal_grelot", "Collier à grelot", 8], ["pal_fleurs", "Couronne de fleurs", 10], ["pal_fete", "Chapeau de fête", 10], ["pal_lunettes", "Petites lunettes", 10], ["pal_tricot", "Pull tricoté", 14], ["pal_couronne", "Petite couronne", 18],
]);
const lamp = (h, r, c) => [h, r, c];
export const finds = [
  ...T("in", [
    ["pouf", "Pouf moelleux", 10, { w: 0.95, d: 0.7 }], ["miroir", "Grand miroir", 14, { w: 1.1, d: 0.5 }], ["malle", "Malle à déguisements", 20, { w: 1.3, d: 0.78 }], ["tipi", "Tipi", 26, { w: 1.75, d: 1.2, light: lamp(0.6, 2.4, "255,206,130") }],
    ["lampe_arc", "Lampe arc-en-ciel", 14, { w: 1, d: 0.4, light: lamp(0.5, 2.5, "255,190,170") }], ["lune", "Lampe lune", 16, { w: 0.65, d: 0.5, light: lamp(0.9, 2.8, "255,226,140") }],
    ["tapis_coeur", "Tapis cœur", 14, { w: 2.1, d: 2, flat: true }], ["tapis_arc", "Tapis arc-en-ciel", 16, { w: 2.4, d: 2, flat: true }], ["tapis_mer", "Tapis de la mer", 18, { w: 2.3, d: 1.9, flat: true }],
    ["peluche_lapin", "Peluche lapin", 9, { w: 0.62, d: 0.5 }], ["peluche_dino", "Peluche dinosaure", 10, { w: 0.66, d: 0.5 }], ["boule_neige", "Boule à neige", 9, { w: 0.55, d: 0.5 }], ["bulles", "Machine à bulles", 12, { w: 0.75, d: 0.55 }], ["globe", "Globe terrestre", 14, { w: 0.65, d: 0.55 }],
    ["boite_musique", "Boîte à musique", 16, { w: 0.75, d: 0.6 }], ["coucou", "Horloge coucou", 18, { w: 0.85, d: 0.45 }], ["popcorn", "Machine à pop-corn", 20, { w: 0.9, d: 0.7 }], ["cheval", "Cheval à bascule", 24, { w: 1.3, d: 0.6 }],
  ]),
  ...T("out", [
    ["nain", "Nain malin", 8, { w: 0.55, d: 0.45 }], ["epouvantail", "Épouvantail rigolo", 12, { w: 0.7, d: 0.45 }], ["marelle", "Marelle", 10, { w: 1.1, d: 2.6, flat: true }], ["brouette", "Brouette fleurie", 12, { w: 1.5, d: 0.65 }], ["buis", "Buis lapin", 14, { w: 0.95, d: 0.75 }],
    ["girouette", "Girouette", 14, { w: 0.6, d: 0.5 }], ["bain_oiseaux", "Bain des oiseaux", 16, { w: 1, d: 0.75 }], ["lampions", "Lampions", 18, { w: 1.7, d: 0.4, light: lamp(1.4, 3.1, "255,196,130") }], ["petit_train", "Petit train", 22, { w: 1.85, d: 0.55 }], ["puits", "Puits aux souhaits", 26, { w: 1.4, d: 1.1 }], ["glaces", "Marchande de glaces", 28, { w: 1.35, d: 0.75 }],
  ]),
];
export const walls = T("mur", [["nuages", "Mur nuages", 14], ["jungle", "Mur jungle", 18], ["ocean", "Mur océan", 18], ["arcs", "Mur arcs-en-ciel", 20]]);
export const novelties = [...outfits, ...hats, ...accessories, ...finery, ...finds, ...walls];

// Huit teintes par vêtement, gratuites : la couleur tourne, la forme et la lumière restent.
export const TINTS = [0, 45, 90, 135, 180, 225, 270, 315];
export const SLOT_OF = { tenue: () => "outfit", chapeau: () => "hat", accessoire: (it) => it.slot, parure: () => "ami" };
export const slotOf = (it) => SLOT_OF[it?.tab]?.(it) ?? null;

/* Ce que fait chaque objet. « label » est le bouton ; « play » reçoit un compteur et l'heure, et répond ce qui se passe. */
const at = (list, n) => list[n % list.length];
export const facts = ["La Terre est ronde comme une boule. Elle tourne sur elle-même en un jour.", "Il y a plus d’eau que de terre sur notre planète.", "Les manchots vivent près du pôle Sud, et les ours blancs près du pôle Nord.", "Quand il fait jour chez toi, il fait nuit de l’autre côté de la Terre.", "Le plus grand océan s’appelle l’océan Pacifique.", "La Terre met une année pour faire le tour du Soleil.", "Le Sahara est un immense désert, en Afrique.", "La France ressemble à un hexagone : une figure à six côtés."];
export const seaFacts = ["La pieuvre a huit bras et trois cœurs !", "Chez les hippocampes, c’est le papa qui porte les bébés.", "La baleine bleue est le plus grand animal du monde.", "Le dauphin respire de l’air, comme toi.", "Une étoile de mer peut faire repousser un bras."];
export const jokes = ["Que dit un citron pressé ? « Je n’ai pas le temps ! »", "Quelle fleur s’inquiète tout le temps ? Le souci !", "Quel est le fruit préféré des historiens ? La datte !", "Pourquoi suis-je un champion ? Parce que je reste toujours bien planté !", "Quel animal est toujours à l’heure ? Le coucou de l’horloge !"];
export const riddles = [["J’ai des aiguilles, mais je ne couds pas. Qui suis-je ?", "Une horloge !"], ["J’ai des dents, mais je ne mords jamais. Qui suis-je ?", "Un peigne !"], ["J’ai quatre pieds, mais je ne marche pas. Qui suis-je ?", "Une table !"], ["J’ai un chapeau, mais pas de tête. Qui suis-je ?", "Un champignon !"], ["Je suis pleine de trous, mais je retiens l’eau. Qui suis-je ?", "Une éponge !"], ["Je tombe du ciel sans me faire mal. Qui suis-je ?", "La pluie !"]];
export const kind = ["Tu peux être fière de toi.", "Une erreur, c’est une marche pour monter plus haut.", "Tes idées sont précieuses.", "On est bien, ici, avec toi.", "Tu as le droit d’essayer autant de fois que tu veux."];
export const flavours = ["à la fraise", "à la vanille", "au chocolat", "à la menthe", "au citron", "à la pistache"];
// L'heure comme on la dit : 17 h 30 devient « 5 heures et demie de l'après-midi ».
export function clock(d) {
  const h = d.getHours(), m = d.getMinutes(), noon = h % 12 === 0, name = h === 0 ? "minuit" : h === 12 ? "midi" : `${h % 12} heure${h % 12 > 1 ? "s" : ""}`;
  const rest = m === 0 ? "" : m === 15 ? " et quart" : m === 30 ? (noon ? " et demi" : " et demie") : " " + m;
  return `Il est ${name}${rest}${noon ? "" : h < 12 ? " du matin" : h < 18 ? " de l’après-midi" : " du soir"}.`;
}
export function season(d) {
  const k = (d.getMonth() + 1) * 100 + d.getDate();
  return k >= 1221 || k < 320 ? "l’hiver" : k < 621 ? "le printemps" : k < 922 ? "l’été" : "l’automne";
}
const DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"], MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
export const today = (d) => `Nous sommes ${DAYS[d.getDay()]} ${d.getDate() === 1 ? "1er" : d.getDate()} ${MONTHS[d.getMonth()]}. C’est ${season(d)}.`;
const count = (n) => { const step = at([2, 5, 10, 3], n); return `De ${step} en ${step} : ${Array.from({ length: 8 }, (_, i) => step * (i + 1)).join(", ")} !`; };
const MI = 330, DO = 262, RE = 294, FA = 349, SOL = 392, LA = 440, DO2 = 523;
// Airs traditionnels : « Frère Jacques » et « Au clair de la lune ».
const airs = [[DO, RE, MI, DO, DO, RE, MI, DO, MI, FA, SOL, MI, FA, SOL], [DO, DO, DO, RE, MI, RE, DO, MI, RE, RE, DO]].map((a) => a.map((f) => f * 2));
const R = (label, play, more = {}) => ({ label, play, ...more });
export const roles = {
  // Ces trois-là sont servis directement par world-ui.js.
  miroir: R("Me regarder", null, { opens: "me" }), malle: R("Tenue surprise", null, { opens: "surprise" }),
  boite_musique: R("Écouter la musique", (n) => ({ notes: at(airs, n), gap: 0.34, fx: "coeur" })),
  coucou: R("Quelle heure est-il ?", (_, d) => ({ say: "Coucou ! " + clock(d), aloud: true, notes: [784, 659], gap: 0.3 })),
  globe: R("Faire tourner la Terre", (n) => ({ say: at(facts, n), aloud: true, notes: [392, 440, 494], fx: "etoile" })),
  boule_neige: R("Secouer la neige", () => ({ notes: [1046, 1318, 1568, 1318], gap: 0.12, fx: "poussiere", n: 22, height: 0.2 })),
  bulles: R("Faire des bulles", () => ({ notes: [659, 784, 880], gap: 0.12, fx: "goutte", n: 22 })),
  popcorn: R("Faire du pop-corn", () => ({ notes: [330, 440, 349, 494, 392, 523], gap: 0.08, fx: "poussiere", n: 24, say: "Pop ! Pop ! Pop !" })),
  cheval: R("Au galop", () => ({ notes: [262, 262, 392, 262, 262, 392], gap: 0.13, height: 0.22, fx: "poussiere" })),
  peluche_dino: R("Câlin", () => ({ notes: [660], fx: "coeur", height: 0.12 })), peluche_lapin: R("Câlin", () => ({ notes: [660], fx: "coeur", height: 0.12 })),
  tapis_coeur: R("Un mot doux", (n) => ({ say: at(kind, n), aloud: true, notes: [523, 659], fx: "coeur" })),
  tapis_arc: R("Marcher sur l’arc-en-ciel", () => ({ notes: [523, 587, 659, 698, 784, 880, 988], gap: 0.13, fx: "etoile", n: 18, hop: 3 })),
  tapis_mer: R("Écouter la mer", (n) => ({ say: at(seaFacts, n), aloud: true, notes: [220, 262, 220], gap: 0.3, fx: "goutte", n: 16 })),
  marelle: R("Sauter à la marelle", (n) => ({ say: count(n), aloud: true, notes: [392, 440, 494, 523, 587, 659, 698, 784], gap: 0.3, fx: "etoile", hop: 8 })),
  puits: R("Faire un vœu", () => ({ say: "Ferme les yeux et fais un vœu… Plouf !", notes: [880, 659, 440, 262], gap: 0.16, fx: "etoile", n: 18 })),
  epouvantail: R("Écouter sa blague", (n) => ({ say: at(jokes, n), aloud: true, notes: [392, 494, 392], height: 0.1 })),
  nain: R("Sa devinette", (n) => ({ say: at(riddles, n >> 1)[n % 2], aloud: true, notes: n % 2 ? [523, 784] : [392, 349], fx: n % 2 ? "etoile" : null, next: n % 2 ? "" : "Touche-le encore pour la réponse." })),
  buis: R("Le chatouiller", () => ({ notes: [784, 880, 784, 880], gap: 0.08, height: 0.14, fx: "coeur" })),
  bain_oiseaux: R("Inviter les oiseaux", () => ({ notes: [1568, 1760, 1568, 2093, 1760], gap: 0.12, fx: "goutte", n: 14 })),
  brouette: R("Sentir les fleurs", () => ({ say: "Mmm… Ça sent bon la rose et la lavande !", notes: [587, 698], fx: "coeur" })),
  glaces: R("Prendre une glace", (n) => ({ say: `Une glace ${at(flavours, n)}, pour toi !`, aloud: true, notes: [523, 659, 784], fx: "etoile" })),
  petit_train: R("Tchou tchou !", () => ({ say: "En voiture ! Tchou tchou !", notes: [440, 440, 440], gap: 0.22, fx: "poussiere", n: 16, height: 0.1 })),
  girouette: R("Quel jour sommes-nous ?", (_, d) => ({ say: today(d), aloud: true, notes: [494, 587] })),
};
