// L'atelier des problèmes : lire, chercher, dessiner le schéma, choisir le calcul, répondre avec l'unité.
// Une partie = trois histoires. La sauvegarde garde seulement le modèle et la graine : tout le reste se recalcule.
import { rng, pick, between } from "./curriculum-core.js";
import { slipOf } from "./slips.js";
export const ROUNDS = 3;
export const LEVELS = [
  ["Premières histoires", "On ajoute, on enlève"],
  ["Histoires à l’envers", "De plus, de moins, avant, après"],
  ["Histoires malines", "Un nombre en trop, des paquets"],
  ["Deux calculs", "Une histoire en deux étapes"],
];

/* La langue */
const NAMES = [["Tom", 0], ["Zoé", 1], ["Hugo", 0], ["Inès", 1], ["Malo", 0], ["Jade", 1], ["Sami", 0], ["Lina", 1], ["Arthur", 0], ["Élise", 1], ["Nino", 0], ["Clara", 1]].map(([n, f]) => ({ n, f: Boolean(f) }));
const THINGS = [["billes", 1], ["images", 1], ["autocollants", 0], ["perles", 1], ["cartes", 1], ["coquillages", 0]].map(([m, f]) => ({ m, f: Boolean(f) }));
const vowel = (w) => /^[aeiouyhéèêœ]/i.test(w) && !/^haricot/i.test(w);
export const de = (w) => (vowel(w) ? `d’${w}` : `de ${w}`);
const que = (w) => (vowel(w) ? `qu’${w}` : `que ${w}`);
const il = (p) => (p.f ? "elle" : "il");
const Il = (p) => (p.f ? "Elle" : "Il");
// « 1 bille », « 2 billes » : toutes nos unités ont un pluriel en -s.
export const unitOf = (n, unit) => (n < 2 ? unit.replace(/s$/, "") : unit);
export const count = (n, unit) => `${n} ${unitOf(n, unit)}`;
const two = (r) => {
  const a = pick(r, NAMES), rest = NAMES.filter((x) => x !== a);
  return [a, pick(r, rest)];
};
const other = (r, unit) => pick(r, THINGS.filter((x) => x.m !== unit)).m;

/* Les schémas : [grande barre, morceau, morceau], [grand, petit, différence] ou [en tout, par groupe, nombre de groupes] */
const whole = (v, u, l) => ({ k: "w", v, u, l });
const compare = (v, u, l) => ({ k: "c", v, u, l: [...l, "Différence"] });
const groups = (v, u, l, n) => ({ k: "g", v, u, l, n });

// Un modèle rend : t (phrases), q (question), goal et no (ce qu'on cherche, ce qu'on sait déjà), units, say, s (schémas).
const T = {};
const add = (level, id, skill, make) => (T[id] = { id, level, skill, make });

/* Niveau 1 : l'histoire se raconte dans l'ordre */
add(0, "cadeau", "problem", (r) => {
  const A = pick(r, NAMES), x = pick(r, THINGS), a = between(r, 6, 18), b = between(r, 3, 9), ee = x.f ? "Reçues" : "Reçus";
  return { t: [`${A.n} a ${a} ${x.m}.`, `Sa voisine lui en donne ${b}.`], q: `Combien ${de(x.m)} ${A.n} a-t-${il(A)} maintenant ?`, goal: `les ${x.m} ${de(A.n)} après le cadeau`, no: [`les ${x.m} ${de(A.n)} avant le cadeau`, `les ${x.m} données par la voisine`.replace("données", x.f ? "données" : "donnés")], units: [x.m, "voisines", other(r, x.m)], say: (n) => `${A.n} a ${count(n, x.m)} maintenant.`, s: [whole([a + b, a, b], 0, ["Maintenant", "Au début", ee])] };
});
add(0, "bus", "problem", (r) => {
  const a = between(r, 12, 25), b = between(r, 3, 9);
  return { t: [`Dans le bus, il y a ${a} personnes.`, `À l’arrêt, ${b} personnes descendent.`], q: "Combien de personnes reste-t-il dans le bus ?", goal: "les personnes qui restent dans le bus", no: ["les personnes qui descendent", "les personnes avant l’arrêt"], units: ["personnes", "arrêts", "places"], say: (n) => `Il reste ${count(n, "personnes")} dans le bus.`, s: [whole([a, b, a - b], 2, ["Avant l’arrêt", "Descendues", "Encore là"])] };
});
add(0, "bouquet", "problem", (r) => {
  const A = pick(r, NAMES), a = between(r, 4, 14), b = between(r, 3, 9);
  return { t: [`Dans le jardin, ${A.n} cueille ${a} tulipes et ${b} marguerites.`], q: `Combien de fleurs ${A.n} cueille-t-${il(A)} en tout ?`, goal: "toutes les fleurs cueillies", no: ["seulement les tulipes", "seulement les marguerites"], units: ["fleurs", "tulipes", "jardins"], say: (n) => `${A.n} cueille ${count(n, "fleurs")} en tout.`, s: [whole([a + b, a, b], 0, ["Toutes les fleurs", "Tulipes", "Marguerites"])] };
});
add(0, "crepes", "problem", (r) => {
  const A = pick(r, NAMES), a = between(r, 12, 22), b = between(r, 5, 9);
  return { t: [`${A.n} prépare ${a} crêpes.`, `Au goûter, sa famille en mange ${b}.`], q: "Combien de crêpes reste-t-il ?", goal: "les crêpes qui restent", no: ["les crêpes mangées", "les crêpes préparées"], units: ["crêpes", "assiettes", "familles"], say: (n) => `Il reste ${count(n, "crêpes")}.`, s: [whole([a, b, a - b], 2, ["Préparées", "Mangées", "Restantes"])] };
});
add(0, "classe", "problem", (r) => {
  const A = pick(r, NAMES), a = between(r, 20, 27), b = between(r, 8, 14);
  return { t: [`Dans la classe ${de(A.n)}, il y a ${a} élèves.`, `Il y a ${b} filles. Les autres élèves sont des garçons.`], q: "Combien y a-t-il de garçons ?", goal: "les garçons de la classe", no: ["les filles de la classe", "tous les élèves de la classe"], units: ["garçons", "filles", "classes"], say: (n) => `Il y a ${count(n, "garçons")} dans la classe.`, s: [whole([a, b, a - b], 2, ["Tous les élèves", "Filles", "Garçons"])] };
});
add(0, "tirelire", "problem", (r) => {
  const A = pick(r, NAMES), a = between(r, 7, 18), b = between(r, 4, 9);
  return { t: [`${A.n} a ${a} euros dans sa tirelire.`, `Son grand-père y met ${b} euros.`], q: "Combien d’euros y a-t-il maintenant dans la tirelire ?", goal: "l’argent de la tirelire, à la fin", no: ["l’argent de la tirelire, au début", "l’argent donné par le grand-père"], units: ["euros", "tirelires", "bonbons"], say: (n) => `Il y a ${count(n, "euros")} dans la tirelire.`, s: [whole([a + b, a, b], 0, ["À la fin", "Au début", "Ajoutés"])] };
});
add(0, "oiseaux", "problem", (r) => {
  const a = between(r, 11, 24), b = between(r, 4, 9);
  return { t: [`Dans le grand chêne, il y a ${a} mésanges.`, `Tout à coup, ${b} mésanges s’envolent.`], q: "Combien de mésanges reste-t-il dans l’arbre ?", goal: "les mésanges encore dans l’arbre", no: ["les mésanges envolées", "les mésanges du début"], units: ["mésanges", "arbres", "branches"], say: (n) => `Il reste ${count(n, "mésanges")} dans l’arbre.`, s: [whole([a, b, a - b], 2, ["Au début", "Envolées", "Encore là"])] };
});
add(0, "etageres", "problem", (r) => {
  const a = between(r, 6, 16), b = between(r, 4, 9);
  return { t: [`Sur l’étagère du haut, il y a ${a} livres.`, `Sur l’étagère du bas, il y en a ${b}.`], q: "Combien de livres y a-t-il sur les deux étagères ?", goal: "les livres des deux étagères ensemble", no: ["les livres de l’étagère du haut", "les livres de l’étagère du bas"], units: ["livres", "étagères", "pages"], say: (n) => `Il y a ${count(n, "livres")} sur les deux étagères.`, s: [whole([a + b, a, b], 0, ["Les deux étagères", "En haut", "En bas"])] };
});
add(0, "ballon", "problem", (r) => {
  const a = between(r, 6, 15), b = between(r, 3, 8);
  return { t: [`Dans le parc, ${a} enfants jouent au ballon.`, `Puis ${b} enfants arrivent et jouent avec eux.`], q: "Combien d’enfants jouent maintenant ?", goal: "les enfants qui jouent à la fin", no: ["les enfants qui jouent au début", "les enfants qui arrivent"], units: ["enfants", "ballons", "parcs"], say: (n) => `Maintenant, ${count(n, "enfants")} jouent.`, s: [whole([a + b, a, b], 0, ["À la fin", "Au début", "Arrivés"])] };
});

/* Niveau 2 : on cherche le début, un changement ou une comparaison */
const TRAP = (word, act) => `Attention : « ${word} » ne veut pas toujours dire qu’on ${act}.`;
add(1, "perdu", "problem", (r) => {
  const A = pick(r, NAMES), x = pick(r, THINGS), a = between(r, 14, 38), b = between(r, 4, 16);
  return { t: [`Pendant la récréation, ${A.n} a perdu ${b} ${x.m}.`, `Il lui en reste ${a}.`], q: `Combien ${de(x.m)} ${A.n} avait-${il(A)} avant la récréation ?`, goal: `les ${x.m} ${de(A.n)} avant la récréation`, no: [`les ${x.m} perdu${x.f ? "e" : ""}s`, `les ${x.m} qui restent`], units: [x.m, "récréations", other(r, x.m)], say: (n) => `${A.n} avait ${count(n, x.m)} avant la récréation.`, s: [whole([a + b, b, a], 0, ["Avant", x.f ? "Perdues" : "Perdus", x.f ? "Restantes" : "Restants"])], trap: TRAP("perdu", "enlève") };
});
add(1, "fete", "problem", (r) => {
  const A = pick(r, NAMES), x = pick(r, THINGS), b = between(r, 5, 16), a = between(r, 12, 35);
  return { t: [`Pour sa fête, ${A.n} reçoit ${b} ${x.m}.`, `Maintenant, ${il(A)} en a ${a + b}.`], q: `Combien ${de(x.m)} ${A.n} avait-${il(A)} avant sa fête ?`, goal: `les ${x.m} ${de(A.n)} avant la fête`, no: [`les ${x.m} ${de(A.n)} après la fête`, `les ${x.m} en cadeau`], units: [x.m, "fêtes", other(r, x.m)], say: (n) => `${A.n} avait ${count(n, x.m)} avant sa fête.`, s: [whole([a + b, a, b], 1, ["Après", "Avant", x.f ? "Reçues" : "Reçus"])], trap: TRAP("reçoit", "ajoute") };
});
add(1, "plage", "problem", (r) => {
  const A = pick(r, NAMES), a = between(r, 9, 25), b = between(r, 6, 24);
  return { t: [`Ce matin, ${A.n} avait ${a} coquillages.`, `${Il(A)} en a ramassé d’autres sur la plage.`, `Ce soir, ${il(A)} en a ${a + b}.`], q: `Combien de coquillages ${A.n} a-t-${il(A)} ramassés ?`, goal: "les coquillages ramassés sur la plage", no: ["les coquillages du matin", "les coquillages du soir"], units: ["coquillages", "plages", "poissons"], say: (n) => `${A.n} a ramassé ${count(n, "coquillages")}.`, s: [whole([a + b, a, b], 2, ["Ce soir", "Ce matin", "Ramassés"])] };
});
add(1, "chocolats", "problem", (r) => {
  const a = between(r, 24, 48), b = between(r, 7, 19);
  return { t: [`Avant la fête, la boîte contenait ${a} chocolats.`, `Après la fête, il en reste ${b}.`], q: "Combien de chocolats ont été mangés ?", goal: "les chocolats mangés", no: ["les chocolats avant la fête", "les chocolats qui restent"], units: ["chocolats", "boîtes", "fêtes"], say: (n) => `On a mangé ${count(n, "chocolats")}.`, s: [whole([a, a - b, b], 1, ["Avant la fête", "Mangés", "Restants"])] };
});
add(1, "deplus", "problem", (r) => {
  const [A, B] = two(r), x = pick(r, THINGS), g = between(r, 4, 12), b = between(r, 13, 30);
  return { t: [`${A.n} a ${b + g} ${x.m}.`, `${Il(A)} a ${g} ${x.m} de plus ${que(B.n)}.`], q: `Combien ${de(x.m)} a ${B.n} ?`, goal: `les ${x.m} ${de(B.n)}`, no: [`les ${x.m} ${de(A.n)}`, `les ${x.m} des deux enfants ensemble`], units: [x.m, "enfants", other(r, x.m)], say: (n) => `${B.n} a ${count(n, x.m)}.`, s: [compare([b + g, b, g], 1, [A.n, B.n])], trap: TRAP("de plus", "ajoute") };
});
add(1, "demoins", "problem", (r) => {
  const [A, B] = two(r), x = pick(r, THINGS), g = between(r, 4, 12), a = between(r, 13, 30);
  return { t: [`${A.n} a ${a} ${x.m}.`, `${Il(A)} a ${g} ${x.m} de moins ${que(B.n)}.`], q: `Combien ${de(x.m)} a ${B.n} ?`, goal: `les ${x.m} ${de(B.n)}`, no: [`les ${x.m} ${de(A.n)}`, `les ${x.m} des deux enfants ensemble`], units: [x.m, "enfants", other(r, x.m)], say: (n) => `${B.n} a ${count(n, x.m)}.`, s: [compare([a + g, a, g], 0, [B.n, A.n])], trap: TRAP("de moins", "enlève") };
});
add(1, "album", "problem", (r) => {
  const [A, B] = two(r), a = between(r, 14, 34), g = between(r, 4, 13);
  return { t: [`L’album ${de(A.n)} contient ${a} photos.`, `Celui ${de(B.n)} en contient ${g} de plus.`], q: `Combien de photos contient l’album ${de(B.n)} ?`, goal: `les photos de l’album ${de(B.n)}`, no: [`les photos de l’album ${de(A.n)}`, "les photos des deux albums ensemble"], units: ["photos", "albums", "pages"], say: (n) => `L’album ${de(B.n)} contient ${count(n, "photos")}.`, s: [compare([a + g, a, g], 0, [`Album ${de(B.n)}`, `Album ${de(A.n)}`])] };
});
add(1, "tours", "problem", (r) => {
  const [A, B] = two(r), g = between(r, 4, 11), b = between(r, 12, 29);
  return { t: [`La tour ${de(A.n)} a ${b + g} cubes.`, `Celle ${de(B.n)} en a ${g} de moins.`], q: `Combien de cubes a la tour ${de(B.n)} ?`, goal: `les cubes de la tour ${de(B.n)}`, no: [`les cubes de la tour ${de(A.n)}`, "les cubes des deux tours ensemble"], units: ["cubes", "tours", "étages"], say: (n) => `La tour ${de(B.n)} a ${count(n, "cubes")}.`, s: [compare([b + g, b, g], 1, [`Tour ${de(A.n)}`, `Tour ${de(B.n)}`])] };
});
add(1, "match", "problem", (r) => {
  const b = between(r, 14, 28), g = between(r, 5, 13);
  return { t: [`Au jeu de quilles, l’équipe rouge marque ${b + g} points.`, `L’équipe bleue marque ${b} points.`], q: "Combien de points l’équipe rouge a-t-elle de plus que l’équipe bleue ?", goal: "la différence entre les deux équipes", no: ["les points des deux équipes ensemble", "les points de l’équipe rouge"], units: ["points", "équipes", "quilles"], say: (n) => `L’équipe rouge a ${count(n, "points")} de plus.`, s: [compare([b + g, b, g], 2, ["Équipe rouge", "Équipe bleue"])], trap: TRAP("de plus", "ajoute") };
});
add(1, "rubans", "problem", (r) => {
  const b = between(r, 18, 42), g = between(r, 5, 17);
  return { t: [`Le ruban rose mesure ${b + g} centimètres.`, `Le ruban vert mesure ${b} centimètres.`], q: "De combien de centimètres le ruban rose dépasse-t-il le ruban vert ?", goal: "ce que le ruban rose a de plus", no: ["la longueur des deux rubans ensemble", "la longueur du ruban vert"], units: ["centimètres", "rubans", "mètres"], say: (n) => `Le ruban rose dépasse le ruban vert de ${count(n, "centimètres")}.`, s: [compare([b + g, b, g], 2, ["Ruban rose", "Ruban vert"])] };
});
add(1, "manque", "problem", (r) => {
  const A = pick(r, NAMES), a = between(r, 18, 35), b = between(r, 9, 15);
  return { t: [`${A.n} veut acheter un jeu à ${a} euros.`, `${Il(A)} a déjà ${b} euros.`], q: `Combien d’euros lui manque-t-il ?`, goal: `l’argent qui manque à ${A.n}`, no: [`l’argent que ${A.n} a déjà`.replace(`que ${A.n}`, que(A.n)), "le prix du jeu"], units: ["euros", "jouets", "magasins"], say: (n) => `Il lui manque ${count(n, "euros")}.`, s: [whole([a, b, a - b], 2, ["Prix du jeu", "Déjà là", "Il manque"])] };
});
add(1, "wagon", "problem", (r) => {
  const a = between(r, 17, 38), b = between(r, 5, 16);
  return { t: [`À la gare, ${b} voyageurs descendent du wagon.`, `Il en reste ${a} dans le wagon.`], q: "Combien de voyageurs y avait-il dans le wagon avant la gare ?", goal: "les voyageurs avant la gare", no: ["les voyageurs qui descendent", "les voyageurs après la gare"], units: ["voyageurs", "wagons", "gares"], say: (n) => `Il y avait ${count(n, "voyageurs")} avant la gare.`, s: [whole([a + b, b, a], 0, ["Avant la gare", "Descendus", "Encore là"])], trap: TRAP("descendent", "enlève") };
});

/* Niveau 3 : un nombre qui ne sert pas, des groupes égaux */
add(2, "colliers", "problem", (r) => {
  const A = pick(r, NAMES), a = between(r, 22, 48), b = between(r, 13, 36), x = between(r, 7, 9);
  return { t: [`${A.n} a ${x} ans.`, `${Il(A)} a ${a} perles rouges et ${b} perles bleues.`], q: `Combien de perles ${A.n} a-t-${il(A)} en tout ?`, goal: `toutes les perles ${de(A.n)}`, no: [`l’âge ${de(A.n)}`, "seulement les perles rouges"], units: ["perles", "ans", "colliers"], say: (n) => `${A.n} a ${count(n, "perles")} en tout.`, s: [whole([a + b, a, b], 0, ["Toutes les perles", "Rouges", "Bleues"])], extra: x };
});
add(2, "ferme", "problem", (r) => {
  const b = between(r, 19, 38), g = between(r, 8, 17), x = between(r, 3, 7);
  return { t: ["Une fermière compte ses animaux.", `Elle a ${b + g} poules, ${x} lapins et ${b} canards.`], q: "Combien a-t-elle de poules de plus que de canards ?", goal: "la différence entre les poules et les canards", no: ["les poules et les canards ensemble", "les lapins de la ferme"], units: ["poules", "lapins", "fermes"], say: (n) => `Elle a ${count(n, "poules")} de plus que de canards.`, s: [compare([b + g, b, g], 2, ["Poules", "Canards"])], extra: x, trap: TRAP("de plus", "ajoute") };
});
add(2, "cinema", "problem", (r) => {
  const a = between(r, 60, 90), b = between(r, 25, 48), x = between(r, 14, 18);
  return { t: [`Le film commence à ${x} heures.`, `Dans la salle, il y a ${a} places. Déjà ${b} places sont prises.`], q: "Combien de places sont encore libres ?", goal: "les places libres", no: ["les places prises", "l’heure du film"], units: ["places", "heures", "films"], say: (n) => `Il y a encore ${count(n, "places")} libre${n > 1 ? "s" : ""}.`, s: [whole([a, b, a - b], 2, ["Toutes les places", "Prises", "Libres"])], extra: x };
});
add(2, "lecture", "problem", (r) => {
  const A = pick(r, NAMES), a = between(r, 56, 90), b = between(r, 24, 45), x = pick(r, [10, 15, 20]);
  return { t: [`Le livre ${de(A.n)} a ${a} pages.`, `Chaque soir, ${il(A)} lit pendant ${x} minutes. ${Il(A)} a déjà lu ${b} pages.`], q: `Combien de pages lui reste-t-il à lire ?`, goal: "les pages qui restent à lire", no: ["les pages déjà lues", "le temps de lecture"], units: ["pages", "minutes", "livres"], say: (n) => `Il lui reste ${count(n, "pages")} à lire.`, s: [whole([a, b, a - b], 2, ["Tout le livre", "Déjà lues", "À lire"])], extra: x };
});
add(2, "cahiers", "problem", (r) => {
  const A = pick(r, NAMES), a = between(r, 17, 45), b = between(r, 12, 28), x = between(r, 3, 6);
  return { t: [`Au magasin, ${A.n} achète ${x} cahiers.`, `${Il(A)} dépense ${b} euros. Il lui reste ${a} euros.`], q: `Combien d’euros ${A.n} avait-${il(A)} avant ses achats ?`, goal: `l’argent ${de(A.n)} avant les achats`, no: ["l’argent dépensé", "l’argent qui reste"], units: ["euros", "cahiers", "magasins"], say: (n) => `${A.n} avait ${count(n, "euros")} avant ses achats.`, s: [whole([a + b, b, a], 0, ["Avant les achats", "Dépensés", "Restants"])], extra: x, trap: TRAP("dépense", "enlève") };
});
add(2, "trains", "problem", (r) => {
  const b = between(r, 24, 55), g = between(r, 11, 19), x = between(r, 3, 8);
  return { t: [`Le train jaune a ${x} wagons.`, `Il transporte ${b + g} voyageurs. C’est ${g} voyageurs de plus que dans le train vert.`], q: "Combien de voyageurs y a-t-il dans le train vert ?", goal: "les voyageurs du train vert", no: ["les voyageurs du train jaune", "les wagons du train jaune"], units: ["voyageurs", "wagons", "trains"], say: (n) => `Il y a ${count(n, "voyageurs")} dans le train vert.`, s: [compare([b + g, b, g], 1, ["Train jaune", "Train vert"])], extra: x, trap: TRAP("de plus", "ajoute") };
});
add(2, "macarons", "multiplication", (r) => {
  const k = between(r, 3, 6), m = pick(r, [4, 5, 10]);
  return { t: [`Un pâtissier prépare ${k} boîtes.`, `Il met ${m} macarons dans chaque boîte.`], q: "Combien de macarons met-il en tout ?", goal: "les macarons de toutes les boîtes", no: ["les macarons d’une seule boîte", "le nombre de boîtes"], units: ["macarons", "boîtes", "pâtissiers"], say: (n) => `Il met ${count(n, "macarons")} en tout.`, s: [groups([k * m, m, k], 0, ["En tout", "Dans une boîte", "Nombre de boîtes"], ["macarons", "boîtes"])] };
});
add(2, "manege", "multiplication", (r) => {
  const k = between(r, 4, 9), m = between(r, 2, 3), x = between(r, 10, 12);
  return { t: [`Le manège ouvre à ${x} heures.`, `Il a ${k} voitures. Dans chaque voiture, ${m} enfants s’installent.`], q: "Combien d’enfants sont dans les voitures ?", goal: "les enfants de toutes les voitures", no: ["les enfants d’une seule voiture", "l’heure d’ouverture"], units: ["enfants", "voitures", "heures"], say: (n) => `Il y a ${count(n, "enfants")} dans les voitures.`, s: [groups([k * m, m, k], 0, ["En tout", "Dans une voiture", "Nombre de voitures"], ["enfants", "voitures"])], extra: x };
});
add(2, "jetons", "sharing", (r) => {
  const k = between(r, 3, 5), m = between(r, 4, 7);
  return { t: [`La maîtresse partage ${k * m} jetons entre ${k} enfants.`, "Chacun en reçoit autant."], q: "Combien de jetons reçoit chaque enfant ?", goal: "les jetons d’un seul enfant", no: ["les jetons de tous les enfants", "le nombre d’enfants"], units: ["jetons", "enfants", "maîtresses"], say: (n) => `Chaque enfant reçoit ${count(n, "jetons")}.`, s: [groups([k * m, m, k], 1, ["En tout", "Pour un enfant", "Nombre d’enfants"], ["jetons", "enfants"])] };
});
add(2, "cerises", "sharing", (r) => {
  const k = between(r, 3, 4), m = between(r, 5, 8), x = between(r, 62, 79);
  return { t: [`Papi a ${x} ans.`, `Il partage ${k * m} cerises entre ses ${k} petits-enfants. Chacun en a autant.`], q: "Combien de cerises a chaque enfant ?", goal: "les cerises d’un seul enfant", no: ["l’âge de Papi", "toutes les cerises de Papi"], units: ["cerises", "ans", "enfants"], say: (n) => `Chaque enfant a ${count(n, "cerises")}.`, s: [groups([k * m, m, k], 1, ["En tout", "Pour un enfant", "Nombre d’enfants"], ["cerises", "enfants"])], extra: x };
});
add(2, "roses", "sharing", (r) => {
  const m = pick(r, [3, 4, 5, 10]), k = between(r, 3, 7);
  return { t: [`Une fleuriste a ${k * m} roses.`, `Elle fait des bouquets de ${m} roses.`], q: "Combien de bouquets peut-elle faire ?", goal: "le nombre de bouquets", no: ["les roses d’un seul bouquet", "toutes les roses"], units: ["bouquets", "roses", "vases"], say: (n) => `Elle peut faire ${count(n, "bouquets")}.`, s: [groups([k * m, m, k], 2, ["En tout", "Dans un bouquet", "Nombre de bouquets"], ["roses", "bouquets"])] };
});
add(2, "cantine", "sharing", (r) => {
  const m = pick(r, [4, 5, 10]), k = between(r, 3, 6);
  return { t: [`Ce midi, ${k * m} élèves mangent à la cantine.`, `On installe ${m} élèves à chaque table.`], q: "Combien de tables faut-il ?", goal: "le nombre de tables", no: ["les élèves d’une seule table", "tous les élèves de la cantine"], units: ["tables", "élèves", "cantines"], say: (n) => `Il faut ${count(n, "tables")}.`, s: [groups([k * m, m, k], 2, ["En tout", "À une table", "Nombre de tables"], ["élèves", "tables"])] };
});

/* Niveau 4 : deux calculs. « plan » dit ce qu'il faut trouver d'abord. */
add(3, "journee", "problem2", (r) => {
  const A = pick(r, NAMES), a = between(r, 14, 32), b = between(r, 6, 14), c = between(r, 4, 12), mid = a + b;
  return { t: [`Ce matin, ${A.n} a ${a} billes.`, `Pendant la récréation, ${il(A)} en gagne ${b}.`, `Après la classe, ${il(A)} en perd ${c}.`], q: `Combien de billes ${A.n} a-t-${il(A)} le soir ?`, goal: `les billes ${de(A.n)} le soir`, no: [`les billes ${de(A.n)} le matin`, "les billes perdues"], plan: ["les billes après la récréation", "les billes perdues", "les billes du matin"], units: ["billes", "classes", "cartes"], say: (n) => `Le soir, ${A.n} a ${count(n, "billes")}.`, s: [whole([mid, a, b], 0, ["Après la récréation", "Ce matin", "Gagnées"]), whole([mid, c, mid - c], 2, ["Après la récréation", "Perdues", "Le soir"])] };
});
add(3, "arrets", "problem2", (r) => {
  const a = between(r, 25, 45), b = between(r, 6, 14), c = between(r, 5, 15), mid = a - b;
  return { t: [`Un bus transporte ${a} personnes.`, `Au premier arrêt, ${b} personnes descendent.`, `Au deuxième arrêt, ${c} personnes montent.`], q: "Combien de personnes y a-t-il maintenant dans le bus ?", goal: "les personnes dans le bus à la fin", no: ["les personnes dans le bus au début", "les personnes qui montent"], plan: ["les personnes après le premier arrêt", "les personnes qui descendent", "les personnes qui montent"], units: ["personnes", "arrêts", "places"], say: (n) => `Il y a ${count(n, "personnes")} dans le bus.`, s: [whole([a, b, mid], 2, ["Au début", "Descendues", "Après l’arrêt 1"]), whole([mid + c, mid, c], 0, ["À la fin", "Après l’arrêt 1", "Montées"])] };
});
add(3, "librairie", "problem2", (r) => {
  const A = pick(r, NAMES), b = between(r, 8, 15), c = between(r, 2, 6), mid = b + c, a = mid + between(r, 6, 24);
  return { t: [`${A.n} a ${a} euros.`, `${Il(A)} achète un livre à ${b} euros et un stylo à ${c} euros.`], q: "Combien d’euros lui reste-t-il ?", goal: "l’argent qui reste après les achats", no: ["l’argent avant les achats", "le prix du livre"], plan: ["le prix du livre et du stylo ensemble", "le prix du stylo tout seul", `l’argent ${de(A.n)} au début`], units: ["euros", "livres", "stylos"], say: (n) => `Il lui reste ${count(n, "euros")}.`, s: [whole([mid, b, c], 0, ["Les deux achats", "Livre", "Stylo"]), whole([a, mid, a - mid], 2, ["Au début", "Les deux achats", "Il reste"])] };
});
add(3, "sachets", "problem2", (r) => {
  const A = pick(r, NAMES), k = between(r, 3, 6), m = pick(r, [4, 5, 10]), c = between(r, 2, 9), mid = k * m;
  return { t: [`${A.n} remplit ${k} sachets avec ses bonbons.`, `${Il(A)} met ${m} bonbons dans chaque sachet.`, `À la fin, il lui reste ${c} bonbons.`], q: `Combien de bonbons ${A.n} avait-${il(A)} au début ?`, goal: "les bonbons du début", no: ["les bonbons d’un seul sachet", "les bonbons qui restent"], plan: ["les bonbons de tous les sachets", "les bonbons d’un seul sachet", "le nombre de sachets"], units: ["bonbons", "sachets", "gommes"], say: (n) => `${A.n} avait ${count(n, "bonbons")} au début.`, s: [groups([mid, m, k], 0, ["Tous les sachets", "Dans un sachet", "Nombre de sachets"], ["bonbons", "sachets"]), whole([mid + c, mid, c], 0, ["Au début", "Dans les sachets", "Restants"])], trap: TRAP("reste", "enlève") };
});
add(3, "collection", "problem2", (r) => {
  const [A, B] = two(r), a = between(r, 13, 28), g = between(r, 4, 9), mid = a + g;
  return { t: [`${A.n} a ${a} images.`, `${B.n} en a ${g} de plus ${que(il(A) === "il" ? "lui" : "elle")}.`], q: `Combien d’images ont-${A.f && B.f ? "elles" : "ils"} ensemble ?`, goal: "les images des deux enfants ensemble", no: [`seulement les images ${de(A.n)}`, `seulement les images ${de(B.n)}`], plan: [`les images ${de(B.n)}`, `les images ${de(A.n)}`, "les images en plus"], units: ["images", "enfants", "albums"], say: (n) => `Ensemble, ${A.f && B.f ? "elles" : "ils"} ont ${count(n, "images")}.`, s: [compare([mid, a, g], 0, [B.n, A.n]), whole([mid + a, a, mid], 0, ["Ensemble", A.n, B.n])] };
});
add(3, "verger", "problem2", (r) => {
  const [A, B] = two(r), b = between(r, 13, 26), g = between(r, 5, 11), a = b + g;
  return { t: [`Au verger, ${A.n} ramasse ${a} pommes.`, `C’est ${g} pommes de plus ${que(B.n)}.`], q: `Combien de pommes ramassent-${A.f && B.f ? "elles" : "ils"} ensemble ?`, goal: "les pommes des deux enfants ensemble", no: [`seulement les pommes ${de(A.n)}`, `seulement les pommes ${de(B.n)}`], plan: [`les pommes ${de(B.n)}`, `les pommes ${de(A.n)}`, "les pommes en plus"], units: ["pommes", "vergers", "enfants"], say: (n) => `Ensemble, ${A.f && B.f ? "elles" : "ils"} ramassent ${count(n, "pommes")}.`, s: [compare([a, b, g], 1, [A.n, B.n]), whole([a + b, a, b], 0, ["Ensemble", A.n, B.n])], trap: TRAP("de plus", "ajoute") };
});
add(3, "noisettes", "problem2", (r) => {
  const k = between(r, 3, 5), m = between(r, 4, 7), c = between(r, 2, 9), mid = k * m;
  return { t: [`Un écureuil a ${mid + c} noisettes.`, `Il en mange ${c}.`, `Il partage les autres entre ses ${k} petits. Chaque petit en reçoit autant.`], q: "Combien de noisettes reçoit chaque petit ?", goal: "les noisettes d’un seul petit", no: ["les noisettes mangées", "les noisettes de tous les petits"], plan: ["les noisettes qui restent à partager", "les noisettes mangées", "le nombre de petits"], units: ["noisettes", "écureuils", "arbres"], say: (n) => `Chaque petit reçoit ${count(n, "noisettes")}.`, s: [whole([mid + c, c, mid], 2, ["Au début", "Mangées", "À partager"]), groups([mid, m, k], 1, ["À partager", "Pour un petit", "Nombre de petits"], ["noisettes", "petits"])] };
});
add(3, "chaises", "problem2", (r) => {
  const b = between(r, 14, 25), c = between(r, 9, 18), mid = b + c, a = mid + between(r, 8, 22);
  return { t: [`Pour le spectacle, on installe ${a} chaises.`, `Il y a ${b} chaises rouges et ${c} chaises bleues.`, "Toutes les autres chaises sont vertes."], q: "Combien y a-t-il de chaises vertes ?", goal: "les chaises vertes", no: ["toutes les chaises", "les chaises bleues"], plan: ["les chaises rouges et bleues ensemble", "seulement les chaises rouges", "toutes les chaises du spectacle"], units: ["chaises", "spectacles", "tables"], say: (n) => `Il y a ${count(n, "chaises")} verte${n > 1 ? "s" : ""}.`, s: [whole([mid, b, c], 0, ["Rouges et bleues", "Rouges", "Bleues"]), whole([a, mid, a - mid], 2, ["Toutes", "Rouges et bleues", "Vertes"])] };
});
add(3, "tickets", "problem2", (r) => {
  const A = pick(r, NAMES), k = between(r, 3, 5), m = pick(r, [4, 5, 6]), mid = k * m, a = mid + between(r, 7, 22);
  return { t: [`${A.n} a ${a} euros.`, `À la kermesse, ${il(A)} achète ${k} tickets. Chaque ticket coûte ${m} euros.`], q: "Combien d’euros lui reste-t-il ?", goal: "l’argent qui reste après la kermesse", no: ["l’argent avant la kermesse", "le prix d’un seul ticket"], plan: ["le prix de tous les tickets", "le prix d’un seul ticket", `l’argent ${de(A.n)} au début`], units: ["euros", "tickets", "kermesses"], say: (n) => `Il lui reste ${count(n, "euros")}.`, s: [groups([mid, m, k], 0, ["Tous les tickets", "Un ticket", "Nombre de tickets"], ["euros", "tickets"]), whole([a, mid, a - mid], 2, ["Au début", "Tickets", "Il reste"])] };
});
export const templates = T;

/* Construire une histoire */
// Deux graines voisines doivent donner des histoires sans rapport.
function mix(seed) {
  let h = (seed + 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}
function shuffle(r, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
const answerOf = (s) => s.v[s.u];
// Un calcul proposé : signe, nombres, résultat, juste ou non.
const op = (k, x, y, val, ok) => ({ k, x, y, val, ok });
export function operations(s) {
  const [A, B, C] = s.v, known = s.u === 1 ? C : B;
  if (s.k !== "g") {
    const [hi, lo] = s.u ? [A, known] : [Math.max(B, C), Math.min(B, C)], up = !s.u;
    return [up ? op("+", B, C, A, true) : op("+", hi, lo, hi + lo, false), op("−", hi, lo, hi - lo, !up), op("→", lo, hi, hi - lo, !up)];
  }
  if (s.u === 0) return [op("×", C, B, A, true), ...(C <= 5 ? [op("r", C, B, A, true)] : [op("−", Math.max(B, C), Math.min(B, C), Math.abs(B - C), false)]), op("+", C, B, B + C, false)];
  const p = s.u === 1 ? C : B, n = answerOf(s);
  return [s.u === 1 ? op("p", A, C, n, true) : op("q", A, B, n, true), op(s.u === 1 ? "×?" : "?×", A, p, n, true), op("−", A, p, A - p, false), op("+", A, p, A + p, false)];
}
// Texte avant et après le nombre cherché.
const frame = (o) => ({
  "→": [`${o.x} +`, `= ${o.y}`], r: [`${Array(Math.min(o.x, 5)).fill(o.y).join(" + ")} =`, ""], p: [`${o.x} en ${o.y} parts égales :`, ""], q: [`${o.x} en paquets de ${o.y} :`, ""], "×?": [`${o.y} ×`, `= ${o.x}`], "?×": ["", `× ${o.y} = ${o.x}`],
})[o.k] || [`${o.x} ${o.k} ${o.y} =`, ""];
export const opLabel = (o) => ({
  "→": `de ${o.x} pour aller à ${o.y}`, r: Array(Math.min(o.x, 5)).fill(o.y).join(" + "), p: `partager ${o.x} en ${o.y} parts égales`, q: `faire des paquets de ${o.y} avec ${o.x}`, "×?": `${o.y} × … = ${o.x}`, "?×": `… × ${o.y} = ${o.x}`,
})[o.k] || `${o.x} ${o.k} ${o.y}`;
const cap = (t) => t[0].toLocaleUpperCase("fr") + t.slice(1);
const written = (o, n = o.val) => { const [a, z] = frame(o); return `${a} ${n} ${z}`.trim(); };
const numbers = (x) => {
  const given = (x.t.join(" ") + " " + x.q).match(/\d+/g) || [];
  return [...new Set(given.map(Number))];
};
export function buildStory(id, seed) {
  const m = T[id], r = rng(mix(seed));
  for (;;) {
    const x = m.make(r), given = (x.t.join(" ") + " " + x.q).match(/\d+/g).map(Number), all = [...given, ...x.s.map(answerOf)];
    // Tous les nombres sont différents : recopier un nombre du texte n'est jamais juste.
    if (new Set(all).size !== all.length || x.s.some((s) => Math.min(...s.v) < 2 || (s.k === "c" && s.v[2] >= s.v[1]))) continue;
    return Object.assign(x, {
      id, skill: m.skill, level: m.level,
      goals: shuffle(r, [x.goal, ...x.no]),
      plans: x.plan ? shuffle(r, x.plan) : null,
      choices: shuffle(r, x.units),
      ops: x.s.map((s) => shuffle(r, operations(s))),
      cards: x.s.map((s, i) => [...shuffle(r, i ? [answerOf(x.s[0]), ...numbers(x).filter((n) => s.v.includes(n))] : numbers(x)), "?"]),
      answer: answerOf(x.s.at(-1)),
    });
  }
}
const cache = new Map();
const story = (id, seed) => {
  const k = `${id}:${seed}`;
  if (!cache.has(k)) {
    if (cache.size > 40) cache.clear();
    cache.set(k, buildStory(id, seed));
  }
  return cache.get(k);
};
const storyText = (x) => [...x.t, x.q].join(" ");

/* La partie */
const ONE = ["read", "goal", "schema", "op", "calc"], TWO = ["read", "goal", "plan", "schema", "op", "calc", "schema", "op", "calc"];
const stepsOf = (x) => (x.plan ? TWO : ONE);
export const current = (g) => story(g.list[g.round], (g.seed + g.round * 7919) >>> 0);
export const stepName = (g) => stepsOf(current(g))[g.step];
const part = (g) => (g.step > 5 ? 1 : 0);
const EMPTY = { placed: [-1, -1, -1], pick: -1, draft: "", unit: -1, wrong: 0, hints: 0, out: -1, trial: -1 };
const blank = () => structuredClone(EMPTY);
const solo = (e) => e.correct && !e.assisted && !e.skip;
const wins = (state, l) => (state.history || []).filter((e) => solo(e) && e.fingerprint.startsWith(`story:${l}:`)).length;
// Niveau conseillé : le premier sans trois réussites en autonomie. Les autres restent ouverts.
export function advised(state) {
  // Notion écartée par le parent : rien n'est noté, une partie finie suffit pour avancer.
  const unseen = state.skills?.problem?.status === "not_seen";
  const i = LEVELS.findIndex((_, l) => wins(state, l) < 3 && !(unseen && state.completed?.some((id) => id.startsWith(`act:problem-stories:n${l}:`))));
  return i < 0 ? 3 : i;
}
export function newStories(level, seed, state = {}) {
  const r = rng(mix(seed + 1)), recent = (state.history || []).filter((e) => e.fingerprint?.startsWith("story:")).slice(-6).map((e) => e.fingerprint.split(":")[2]);
  const known = Object.values(T).filter((m) => m.level === level && state.skills?.[m.skill]?.status !== "not_seen"), all = known.length ? known : Object.values(T).filter((m) => m.level === level);
  const pool = shuffle(r, all).sort((a, b) => recent.includes(a.id) - recent.includes(b.id));
  // Trois histoires de familles différentes, autant que possible.
  const family = (m) => { const s = buildStory(m.id, 1).s; return s.map((x) => x.k + (x.u ? 1 : 0)).join("") + m.skill; };
  const list = [], seen = new Set();
  for (const m of pool) if (list.length < ROUNDS && !seen.has(family(m))) (seen.add(family(m)), list.push(m.id));
  for (const m of pool) if (list.length < ROUNDS && !list.includes(m.id)) list.push(m.id);
  while (list.length < ROUNDS) list.push(pool[list.length % pool.length].id);
  return { v: 1, level, seed, list, round: 0, step: 0, ...blank(), ops: [-1, -1], helps: 0, slips: 0, logged: false, write: false, solved: false, clean: 0, feedback: "", tone: "" };
}
const say = (g, text, tone = "") => { g.feedback = text; g.tone = tone; };
function advance(g, text, tone = "good") {
  g.step++;
  Object.assign(g, blank());
  say(g, text, tone);
}
function entryOf(g, x, correct, error, answer, expected) {
  g.logged = true;
  const p = storyText(x);
  return {
    skill: x.skill, correct, assisted: g.helps > 0 || g.slips > 0, skip: false,
    // « Partager » n'admet pas « transfer » dans les missions : l'enfant écrit sa réponse, c'est une production.
    dimension: x.skill === "sharing" ? "production" : "transfer",
    fingerprint: `story:${x.level}:${x.id}:${numbers(x).join("-")}`,
    prompt: p.length > 140 ? p.slice(0, 139) + "…" : p, answer: answer.slice(0, 80), expected: expected.slice(0, 80), error, hints: Math.min(g.helps, 99),
  };
}
// Une erreur de calcul, d'opération ou d'unité est notée une seule fois par problème.
function miss(g, x, error, answer, expected) {
  const entry = g.logged ? null : entryOf(g, x, false, error, answer, expected);
  g.wrong++;
  g.slips++;
  return entry;
}
const slotLabels = (s, solved) => (s.k === "c" && !solved ? ["La plus grande quantité", "La plus petite", "La différence"] : s.l);
const rightOp = (x, p) => x.ops[p].findIndex((o) => o.ok);
const drawn = (s) => (s.u === 0 && s.k === "w" ? "On connaît les deux morceaux, on cherche la grande barre."
  : s.k === "w" ? "On connaît la grande barre et un morceau. On cherche l’autre morceau."
  : s.k === "c" ? [`${s.l[0]} : c’est la plus grande quantité, et on la cherche.`, `${s.l[1]} : c’est la plus petite quantité, et on la cherche.`, "On connaît les deux quantités, on cherche leur différence."][s.u]
  : ["On connaît un groupe et le nombre de groupes. On cherche le tout.", "On connaît le tout et le nombre de groupes. On cherche un groupe.", "On connaît le tout et un groupe. On cherche le nombre de groupes."][s.u]);

function choose(g, x, i, list, right) {
  if (!list[i] || g.out === i) return {};
  const plan = stepName(g) === "plan", good = list[i] === right;
  if (good) {
    advance(g, plan ? `Oui ! On cherche d’abord ${right}.` : `Oui ! On cherche ${right}.`);
    return { focus: ".ps-ask" };
  }
  g.wrong++;
  g.slips++;
  if (g.wrong > 2) {
    advance(g, `Regardons ensemble. On cherche ${plan ? "d’abord " : ""}${right}.`, "tip");
    return { focus: ".ps-ask" };
  }
  say(g, plan ? "L’histoire donne déjà ce nombre. Cherche celui qui manque pour pouvoir répondre."
    : `Pas tout à fait. Relis la question : « ${x.q} »`, "try");
  return {};
}
function checkSchema(g, x) {
  const p = part(g), s = x.s[p], cards = x.cards[p], got = g.placed.map((i) => cards[i]);
  if (got.includes(undefined)) return {};
  const want = s.v.map((v, i) => (i === s.u ? "?" : v)), bad = want.map((v, i) => i).filter((i) => got[i] !== want[i]);
  if (!bad.length) {
    advance(g, `Ton schéma est juste ! ${drawn(s)}`);
    return { focus: ".ps-ask" };
  }
  g.wrong++;
  g.slips++;
  if (g.wrong > 2) {
    advance(g, `Regardons ensemble le schéma. ${drawn(s)}`, "tip");
    return { focus: ".ps-ask" };
  }
  const labels = slotLabels(s), stranger = got.find((v) => v !== "?" && !want.includes(v));
  say(g, stranger !== undefined ? `Regarde le nombre ${stranger}. ${x.plan && !p ? "Sert-il tout de suite, ou plus tard ?" : "Est-ce qu’il aide à répondre à la question ?"}`
    : got[s.u] !== "?" ? "Le « ? » va sur ce qu’on cherche. Relis la ligne « On cherche »."
    : s.k === "c" ? "Quelle est la plus grande quantité ? Relis l’histoire, puis replace les nombres."
    : `Presque ! Relis l’étiquette « ${labels[bad[0]]} », puis replace les nombres.`, "try");
  // Les cartes justes restent en place.
  for (const i of bad) g.placed[i] = -1;
  g.pick = -1;
  return { focus: ".ps-cards button:not(:disabled)" };
}
// Montre avec le schéma pourquoi le résultat d'un mauvais calcul ne va pas.
export function absurd(s, o) {
  const got = o.k === "→" ? `${cap(opLabel(o))}, il y a ${o.val}.` : `Avec ${opLabel(o)}, on trouve ${o.val}.`;
  if (s.k === "g") {
    if (s.u === 0) return `${got} Mais ce calcul mélange les ${s.n[1]} et les ${s.n[0]}.`;
    if (o.k === "+") return `${got} C’est plus que le tout : il y a seulement ${s.v[0]} ${s.n[0]}.`;
    return s.u === 1 ? `${got} Mais ${s.v[2]} parts de ${o.val}, c’est bien plus que ${s.v[0]}.` : `${got} Mais ${o.val} paquets de ${s.v[1]}, c’est bien plus que ${s.v[0]}.`;
  }
  if (s.u === 0) return s.k === "w" ? `${got} La grande barre serait plus petite que le morceau de ${Math.max(s.v[1], s.v[2])}. C’est impossible.` : `${got} La plus grande quantité serait plus petite que ${s.v[1]}. C’est impossible.`;
  return s.k === "w" ? `${got} Le morceau serait plus grand que toute la barre de ${s.v[0]}. C’est impossible.` : s.u === 1 ? `${got} La plus petite quantité serait plus grande que ${s.v[0]}. C’est impossible.` : `${got} La différence serait plus grande que toute la barre de ${s.v[0]}. C’est impossible.`;
}
function chooseOp(g, x, i) {
  const p = part(g), o = x.ops[p][i], s = x.s[p];
  if (!o || g.trial === i) return {};
  if (o.ok) {
    g.ops[p] = i;
    advance(g, `Oui, ce calcul va avec le schéma.`);
    return { focus: ".ps-ask" };
  }
  const right = rightOp(x, p), entry = miss(g, x, "operation", opLabel(o), opLabel(x.ops[p][right]));
  if (g.wrong > 2) {
    g.ops[p] = right;
    advance(g, `Regardons ensemble. ${drawn(s)} On peut calculer : ${opLabel(x.ops[p][right])}.`, "tip");
    return { entry, focus: ".ps-ask" };
  }
  g.trial = i;
  // La remarque sur le mot-piège ne vaut que pour le schéma où ce mot intervient.
  const word = x.trap?.match(/« (.+?) »/)[1], trap = word && (!x.plan || (x.id === "sachets" ? p === 1 : p === 0)) ? ` ${x.trap}` : "";
  say(g, `${absurd(s, o)}${trap}`, "try");
  return { entry };
}
/* Aides au calcul : un conseil, un début, puis l'explication complète (après un essai seulement) */
export function calcHelp(o) {
  const n = o.val, { x, y } = o, multiples = (m, k) => Array.from({ length: k }, (_, i) => m * (i + 1)).join(", ");
  if (o.k === "×" || o.k === "r") return [`Compte de ${y} en ${y}.`, `Commence : ${multiples(y, 2)}… Il faut ${x} nombres en tout.`, `${multiples(y, x)}. Donc ${x} × ${y} = ${n}.`];
  if (o.k === "p" || (o.k === "×?")) return ["Donne 1 à chacun, puis encore 1, jusqu’à la fin.", `Avec 2 pour chacun, on en donne ${2 * y}. Continue jusqu’à ${x}.`, `${y} parts de ${n}, cela fait ${x}. Donc chaque part vaut ${n}.`];
  if (o.k === "q" || o.k === "?×") return [`Compte de ${y} en ${y} jusqu’à ${x}.`, `Commence : ${multiples(y, 2)}… Compte les bonds avec tes doigts.`, `${multiples(y, n)}. On a fait ${n} bonds de ${y}.`];
  if (o.k === "→") {
    const ten = Math.ceil((x + 1) / 10) * 10;
    return ten < y ? ["Avance jusqu’à la dizaine suivante, puis continue.", `De ${x} à ${ten}, il y a ${ten - x}. Continue jusqu’à ${y}.`, `De ${x} à ${ten}, il y a ${ten - x}. De ${ten} à ${y}, il y a ${y - ten}. En tout : ${n}.`]
      : [`Pars de ${x} et compte jusqu’à ${y}.`, `Après ${x}, dis : ${x + 1}, ${x + 2}… Lève un doigt à chaque nombre.`, `De ${x} à ${y}, on avance de ${n}.`];
  }
  const plus = o.k === "+", a = plus ? Math.max(x, y) : x, b = plus ? Math.min(x, y) : y, sg = plus ? 1 : -1, tens = b - (b % 10), first = plus ? (10 - (a % 10)) % 10 : a % 10;
  const cut = b > 10 && b % 10 ? tens : b < 10 && first && first < b ? first : 0;
  if (!cut) return [plus ? `Pars de ${a} et avance.` : `Pars de ${a} et recule.`, `Pars de ${a}. Compte ${b < 11 ? `${b} pas` : `${b / 10} dizaines`} avec tes doigts.`, `${a} ${o.k} ${b} = ${n}.`];
  const mid = a + sg * cut;
  return [b > 10 ? `Coupe ${b} en deux : d’abord les dizaines, puis les unités.` : "Passe d’abord par la dizaine.", `Commence par ${a} ${o.k} ${cut} = ${mid}. Il reste ${b - cut} à ${plus ? "ajouter" : "enlever"}.`, `${a} ${o.k} ${cut} = ${mid}, puis ${mid} ${o.k} ${b - cut} = ${n}.`];
}
const plain = (t) => String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/œ/g, "oe").trim().replace(/[.!]$/, "").trim();
const ALIAS = { "€": "euro", cm: "centimetre", m: "metre", h: "heure" };
const unitKey = (t) => { const p = plain(t); return ALIAS[p] || p.replace(/s$/, ""); };
export const sameUnit = (a, b) => unitKey(a) === unitKey(b);
const lastCalc = (g, x) => part(g) === x.s.length - 1;
function finishCalc(g, x, tone, text) {
  if (!lastCalc(g, x)) {
    advance(g, `${text} On garde ce nombre pour la suite.`, tone);
    return { focus: ".ps-ask" };
  }
  const entry = g.logged ? null : entryOf(g, x, true, "", count(x.answer, x.units[0]), count(x.answer, x.units[0]));
  if (entry && !entry.assisted) g.clean++;
  g.solved = true;
  g.draft = String(x.answer);
  g.unit = x.choices.indexOf(x.units[0]);
  say(g, text, tone);
  return { entry, focus: ".ps-next" };
}
function answerCalc(g, x, n, unit) {
  const p = part(g), o = x.ops[p][g.ops[p]], last = lastCalc(g, x), help = calcHelp(o);
  if (n !== o.val) {
    const entry = miss(g, x, "calculation", String(n), String(o.val));
    if (g.wrong > 2) return { ...finishCalc(g, x, "tip", `Regardons ensemble. ${help[2]}`), entry };
    const slip = ["+", "−"].includes(o.k) && slipOf({ skill: o.k === "+" ? "add_carry" : "sub_borrow", prompt: opLabel(o), answer: String(n), expected: String(o.val) });
    say(g, `Ton calcul est bien choisi. Le résultat n’est pas encore juste. ${(slip && slip.tip) || help[g.wrong - 1]}`, "try");
    g.draft = "";
    return { entry };
  }
  if (last && !sameUnit(unit, x.units[0])) {
    const entry = miss(g, x, "unit", count(n, unit), count(n, x.units[0]));
    if (g.wrong > 2) return { ...finishCalc(g, x, "tip", `Regardons ensemble. On compte des ${x.units[0]}. ${x.say(n)}`), entry };
    g.unit = -1;
    say(g, `Le nombre ${n} est juste ! Mais ${n} quoi ? Relis la question : « ${x.q} »`, "try");
    return { entry };
  }
  return finishCalc(g, x, "good", last ? `Bravo ! ${x.say(n)}` : `Oui, ${written(o)}.`);
}
const canCheck = (g, x) => g.draft && (!lastCalc(g, x) || g.unit >= 0);
function typeKey(g, key) {
  if (g.solved) return;
  if (key === "back") g.draft = g.draft.slice(0, -1);
  else if (/^\d$/.test(key) && g.draft.length < 3) g.draft = String(Number(g.draft + key));
}
function typed(g, x, text) {
  // Réponse écrite au clavier : « 12 billes ». Une unité oubliée ou mal lue ne compte pas comme une erreur.
  const m = String(text ?? "").trim().slice(0, 60).match(/^(\d{1,4})\s*(.*)$/);
  if (!m) return say(g, "Écris le nombre d’abord, puis ce que tu comptes.", "try"), {};
  const n = Number(m[1]), unit = m[2];
  g.draft = String(n).slice(0, 3);
  const known = x.units.find((u) => sameUnit(u, unit));
  if (n === x.answer && !known) return (g.write = false), say(g, unit ? "Je n’ai pas reconnu ton mot. Choisis-le dans la liste." : `${n} quoi ? Choisis ce que tu comptes.`, "try"), { focus: ".ps-units button" };
  return answerCalc(g, x, n, known || "");
}
function hint(g, x) {
  const st = stepName(g), p = part(g), s = x.s[p];
  if (st === "read" || g.solved) return {};
  if (g.hints >= 2) {
    // Montrer l'étape : seulement après un essai.
    if (!g.wrong) return say(g, "Essaie une réponse, même si tu n’es pas sûre. On regardera ensemble après.", "tip"), {};
    g.wrong = 2;
    g.helps++;
    if (st === "goal" || st === "plan") return advance(g, `Regardons ensemble. On cherche ${st === "plan" ? `d’abord ${x.plan[0]}` : x.goal}.`, "tip"), { focus: ".ps-ask" };
    if (st === "schema") return advance(g, `Regardons ensemble le schéma. ${drawn(s)}`, "tip"), { focus: ".ps-ask" };
    const right = rightOp(x, p);
    if (st === "op") return (g.ops[p] = right), advance(g, `Regardons ensemble. ${drawn(s)} On peut calculer : ${opLabel(x.ops[p][right])}.`, "tip"), { focus: ".ps-ask" };
    return finishCalc(g, x, "tip", `Regardons ensemble. ${calcHelp(x.ops[p][g.ops[p]])[2]}`);
  }
  g.helps++;
  g.hints++;
  const first = g.hints === 1;
  if (st === "goal" || st === "plan") {
    if (first) return say(g, st === "goal" ? "La question est à la fin de l’histoire. Relis-la doucement." : "Cherche ce que l’histoire ne dit pas encore, mais qui aide à répondre.", "tip"), {};
    const list = st === "goal" ? x.goals : x.plans, no = st === "goal" ? x.no[0] : x.plan[1];
    g.out = list.indexOf(no);
    return say(g, `Ce n’est pas « ${no} ». Il reste deux idées.`, "tip"), {};
  }
  if (st === "schema") {
    if (first) return say(g, s.k === "c" ? "Demande-toi d’abord : quelle est la plus grande quantité ?" : s.k === "g" ? "Cherche d’abord le tout : est-ce que l’histoire donne ce nombre ?" : "Raconte l’histoire. Qu’est-ce qui est le tout ? Quels sont les deux morceaux ?", "tip"), {};
    const q = x.cards[p].length - 1;
    g.placed = g.placed.map((c, i) => (i === s.u ? q : c === q ? -1 : c));
    g.pick = -1;
    return say(g, "J’ai placé le « ? » sur ce qu’on cherche. Place les nombres.", "tip"), {};
  }
  if (st === "op") {
    const ref = s.u ? s.v[0] : s.k === "g" ? s.v[1] : Math.max(s.v[1], s.v[2]);
    return say(g, first ? drawn(s) : `Le résultat sera plus ${s.u ? "petit" : "grand"} que ${ref}. Quel calcul peut aller ?`, "tip"), {};
  }
  return say(g, calcHelp(x.ops[p][g.ops[p]])[g.hints - 1], "tip"), {};
}
export function actStory(g, name, data = {}) {
  if (g.finished) return {};
  const x = current(g), st = stepName(g), i = Number(data.i);
  if (name === "hear") return { say: aloud(g), focus: '[data-action="act-hear"]' };
  if (g.solved) {
    if (name !== "next") return {};
    if (g.round === ROUNDS - 1) return (g.finished = true), {};
    Object.assign(g, blank(), { round: g.round + 1, step: 0, ops: [-1, -1], helps: 0, slips: 0, logged: false, write: false, solved: false, feedback: "", tone: "" });
    return { focus: ".ps-ask" };
  }
  if (name === "hint") return { focus: '[data-action="act-hint"]', ...hint(g, x) };
  if (st === "read") return name === "read" ? (advance(g, ""), { focus: ".ps-ask" }) : {};
  if (st === "goal" && name === "choose") return choose(g, x, i, x.goals, x.goal);
  if (st === "plan" && name === "choose") return choose(g, x, i, x.plans, x.plan[0]);
  if (st === "schema") {
    const cards = x.cards[part(g)];
    if (name === "pick" && cards[i] !== undefined && !g.placed.includes(i)) return (g.pick = g.pick === i ? -1 : i), { focus: `.ps-cards [data-i="${i}"]` };
    if (name === "place" && [0, 1, 2].includes(i)) {
      if (g.placed[i] >= 0) g.placed[i] = -1;
      else if (g.pick < 0) return say(g, "Touche d’abord une carte, puis une case.", "tip"), { focus: `.ps-bars [data-i="${i}"]` };
      if (g.pick >= 0) (g.placed[i] = g.pick), (g.pick = -1);
      g.feedback = "";
      return { focus: g.placed.includes(-1) ? `.ps-bars [data-i="${i}"]` : ".ps-check" };
    }
    if (name === "check") return checkSchema(g, x);
  }
  if (st === "op" && name === "op") return chooseOp(g, x, i);
  if (st === "calc") {
    if (name === "key") return typeKey(g, String(data.key)), { focus: `.ps-pad [data-key="${/^\d$/.test(data.key) ? data.key : "back"}"]` };
    if (name === "unit" && lastCalc(g, x) && x.choices[i]) return (g.unit = i), { focus: `.ps-units [data-i="${i}"]` };
    if (name === "write" && lastCalc(g, x)) return (g.write = !g.write), { focus: g.write ? "#ps-text" : ".ps-units button" };
    if (name === "answer" && lastCalc(g, x)) return typed(g, x, data.text);
    if (name === "check" && canCheck(g, x)) return answerCalc(g, x, Number(g.draft), x.choices[g.unit] ?? "");
  }
  return {};
}
export function keyStory(g, key) {
  const st = stepName(g);
  if (key === "Enter") return g.solved ? actStory(g, "next") : st === "read" ? actStory(g, "read") : st === "calc" && canCheck(g, current(g)) ? actStory(g, "check") : null;
  if (st !== "calc" || g.solved || g.write) return null;
  if (/^\d$/.test(key)) return typeKey(g, key), {};
  return key === "Backspace" ? (typeKey(g, "back"), {}) : null;
}
const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
export function validStory(g) {
  if (!g || g.v !== 1 || !int(g.level, 0, 3) || !int(g.seed, 0, 4294967295) || !int(g.round, 0, ROUNDS - 1)) return false;
  if (!Array.isArray(g.list) || g.list.length !== ROUNDS || g.list.some((id) => typeof id !== "string" || !Object.hasOwn(T, id) || T[id].level !== g.level)) return false;
  const x = current(g);
  if (!int(g.step, 0, stepsOf(x).length - 1)) return false;
  const p = part(g), st = stepName(g), cards = x.cards[p].length;
  if (!Array.isArray(g.placed) || g.placed.length !== 3 || g.placed.some((c) => !int(c, -1, cards - 1)) || new Set(g.placed.filter((c) => c >= 0)).size !== g.placed.filter((c) => c >= 0).length) return false;
  if (!int(g.pick, -1, cards - 1) || (g.pick >= 0 && g.placed.includes(g.pick)) || typeof g.draft !== "string" || !/^\d{0,3}$/.test(g.draft) || !int(g.unit, -1, 2)) return false;
  if (!int(g.wrong, 0, 3) || !int(g.hints, 0, 2) || !int(g.out, -1, 2) || !int(g.trial, -1, x.ops[p].length - 1) || !int(g.helps, 0, 99) || !int(g.slips, 0, 99) || !int(g.clean, 0, ROUNDS)) return false;
  if (![g.logged, g.write, g.solved].every((v) => typeof v === "boolean") || typeof g.feedback !== "string" || g.feedback.length > 400 || !["", "good", "try", "tip"].includes(g.tone)) return false;
  if (!Array.isArray(g.ops) || g.ops.length !== 2 || g.ops.some((o, k) => !int(o, -1, (x.ops[k]?.length || 0) - 1) || (o >= 0 && !x.ops[k][o].ok))) return false;
  // Un calcul en cours a forcément son opération ; une réponse trouvée est forcément à la dernière étape.
  if ((st === "calc" && g.ops[p] < 0) || (p === 1 && g.ops[0] < 0)) return false;
  return !g.solved || (g.step === stepsOf(x).length - 1 && g.draft === String(x.answer));
}

/* Affichage */
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const b = (text, action, attr = "", cls = "") => `<button class="${cls}" data-action="act-${action}" ${attr}>${text}</button>`;
// Espaces insécables devant ? ! : ; et dans les guillemets, uniquement dans le texte.
const tidy = (html) => html.replace(/ ([?!:;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
const art = () => `<svg viewBox="0 0 130 112" aria-hidden="true"><path d="M12 24q27-13 53 3v68q-26-15-53-3Z" fill="#fffdf6" stroke="#5a3f94" stroke-width="4" stroke-linejoin="round"/><path d="M118 24q-27-13-53 3v68q26-15 53-3Z" fill="#fff3d6" stroke="#5a3f94" stroke-width="4" stroke-linejoin="round"/><path d="M22 38q17-6 33 2M22 50q17-6 33 2M22 62q12-4 22-1" fill="none" stroke="#b9a5dc" stroke-width="4" stroke-linecap="round"/><rect x="74" y="38" width="36" height="13" rx="4" fill="#7b4fc9"/><rect x="74" y="55" width="21" height="13" rx="4" fill="#4d9a8a"/><rect x="97" y="55" width="13" height="13" rx="4" fill="#fffdf6" stroke="#c2413b" stroke-width="3" stroke-dasharray="4 2"/><circle cx="104" cy="17" r="14" fill="#ffd65c" stroke="#5a3f94" stroke-width="3.5"/><path d="M99.500 14q0-5 4.500-5t4.500 4q0 3-4.500 5v2M104 24v.5" fill="none" stroke="#3b2a5c" stroke-width="3" stroke-linecap="round"/></svg>`;
function menu(state, paused) {
  const next = advised(state);
  return tidy(`<section class="panel play-menu ps-menu"><div class="play-hero">${art()}</div><h2>Choisis tes histoires</h2><p>Trois petites histoires. Un schéma pour comprendre. Une phrase pour répondre.</p>${paused ? `<div class="play-actions ps-resume">${b(`Continuer mon histoire (${paused.round + 1} sur ${ROUNDS}) →`, "resume", "", "primary")}</div>` : ""}<div class="play-levels ps-levels">${LEVELS
    .map(([name, about], i) => b(`<span aria-hidden="true">${"⭐".repeat(i + 1)}</span><strong>${name}</strong><small>${about}</small>${i === next ? "<em>Pour toi, maintenant</em>" : i === 3 && next < 3 ? "<em>Quand tu connais les autres</em>" : ""}`, "start", `data-level="${i}"`, i === next ? "suggested" : ""))
    .join("")}</div></section>`);
}
const TITLES = { read: ["📖", "Lire"], goal: ["🔎", "Chercher"], plan: ["🧭", "Prévoir"], schema: ["📐", "Schéma"], op: ["🧮", "Calcul"], calc: ["✏️", "Réponse"] };
const askOf = (g, x) => {
  const st = stepName(g), n = x.plan ? (part(g) ? " (2e calcul)" : " (1er calcul)") : "";
  return { read: "Lis l’histoire, ou écoute-la.", goal: "Qu’est-ce qu’on cherche ?", plan: "Que faut-il trouver d’abord ?", schema: `Complète le schéma${n}.`, op: `Quel calcul va avec ce schéma ?${n}`, calc: lastCalc(g, x) ? "Calcule, puis choisis ce que tu comptes." : `Calcule${n}.` }[st];
};
function bars(g, x, s, mode) {
  // mode : "fill" (cartes à placer), "show" (schéma juste), "ghost" (résultat d'un calcul qui ne va pas), "done" (réponse placée)
  const fill = mode === "fill", cards = x.cards[part(g)], labels = slotLabels(s, !fill), trial = mode === "ghost" ? x.ops[part(g)][g.trial].val : null;
  const val = (i) => (fill ? cards[g.placed[i]] : i === s.u ? (mode === "ghost" ? `${trial} ?` : mode === "done" ? s.v[i] : "?") : s.v[i]);
  const dots = (i) => (!fill && x.level === 0 && i !== s.u ? `<i class="ps-dots" aria-hidden="true">${"<b></b>".repeat(s.v[i])}</i>` : "");
  const slot = (i, cls = "") => {
    const v = val(i), inside = `<small>${esc(labels[i])}</small><strong>${v ?? "…"}</strong>${dots(i)}`, c = `ps-slot s${i} ${cls} ${v === undefined ? "empty" : ""} ${v === "?" || (i === s.u && !fill) ? "ask" : ""} ${mode === "ghost" && i === s.u ? "ghost" : ""}`;
    return fill ? b(inside, "place", `data-i="${i}" aria-label="${esc(labels[i])} : ${v === undefined ? "case vide" : v === "?" ? "point d’interrogation, retirer" : `${v}, retirer`}"`, c) : `<div class="${c}">${inside}</div>`;
  };
  const share = (n) => (fill ? 50 : Math.round(Math.max(38, Math.min(62, (100 * n) / s.v[0]))));
  if (s.k === "g") {
    const k = s.u === 2 && mode !== "done" ? 0 : s.v[2];
    const row = fill ? "" : `<div class="ps-packs" aria-hidden="true">${k ? Array.from({ length: k }, () => `<span>${s.u === 1 && mode !== "done" ? "?" : s.v[1]}</span>`).join("") : `<span>${s.v[1]}</span><span>${s.v[1]}</span><b>…</b>`}</div>`;
    return `<div class="ps-bars g" role="group" aria-label="Schéma">${slot(0, "long")}${row}<div class="ps-row">${slot(1)}${slot(2, "round")}</div></div>`;
  }
  return `<div class="ps-bars ${s.k}" role="group" aria-label="Schéma">${slot(0, "long")}<div class="ps-row" style="grid-template-columns:${share(s.v[1])}fr ${100 - share(s.v[1])}fr">${slot(1)}${slot(2, s.k === "c" ? "gap" : "")}</div></div>`;
}
const pad = (g, ok, last) => `<div class="play-pad ps-pad" role="group" aria-label="Clavier de nombres">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => b(n, "key", `data-key="${n}"`)).join("")}${b("⌫", "key", 'data-key="back" aria-label="Effacer"')}${b(0, "key", 'data-key="0"')}${last ? "" : b("OK", "check", ok ? "" : "disabled", "primary")}</div>`;
function body(g, x) {
  const st = stepName(g), p = part(g), s = x.s[p];
  if (st === "read") return `<p class="ps-tip">Imagine la scène dans ta tête.</p><div class="play-actions">${b("J’ai lu l’histoire →", "read", "", "primary")}</div>`;
  if (st === "goal" || st === "plan") return `<div class="ps-choices">${(st === "goal" ? x.goals : x.plans).map((t, i) => b(esc(cap(t)), "choose", `data-i="${i}" ${g.out === i ? "disabled" : ""}`)).join("")}</div>`;
  if (st === "schema") {
    const cards = x.cards[p], full = !g.placed.includes(-1);
    return `<div class="ps-cards" role="group" aria-label="Cartes à placer">${cards.map((c, i) => b(c, "pick", `data-i="${i}" aria-pressed="${g.pick === i}" aria-label="Carte ${c === "?" ? "point d’interrogation" : c}" ${g.placed.includes(i) ? "disabled" : ""}`, `${c === "?" ? "ask" : ""} ${g.pick === i ? "on" : ""}`)).join("")}</div><p class="ps-tip">${full ? "Tout est placé ? Vérifie ton schéma." : g.pick < 0 ? "Touche une carte, puis sa case." : "Touche la case où va cette carte."}${cards.length > 3 && !full ? " Une carte peut rester." : ""}</p>${bars(g, x, s, "fill")}${b("Vérifier mon schéma", "check", full ? "" : "disabled", "primary ps-check")}`;
  }
  if (st === "op") return `${bars(g, x, s, g.trial < 0 ? "show" : "ghost")}<div class="ps-choices ps-ops">${x.ops[p].map((o, i) => b(esc(cap(opLabel(o))), "op", `data-i="${i}" ${g.trial === i ? "disabled" : ""}`, /[+−×]/.test(o.k) || o.k === "r" ? "sum" : "")).join("")}</div>`;
  const o = x.ops[p][g.ops[p]], [before, after] = frame(o), last = lastCalc(g, x), n = Number(g.draft);
  const unit = g.unit >= 0 ? unitOf(g.draft ? n : 2, x.choices[g.unit]) : "…";
  const sum = `<p class="play-sum">${esc(before)} <b>${esc(g.draft || "?")}</b> ${esc(after)}</p>`;
  if (g.solved) return `${bars(g, x, s, "done")}${sum}`;
  if (g.write && last) return `${bars(g, x, s, "show")}<p class="play-sum">${esc(before)} <b>?</b> ${esc(after)}</p><form class="ps-form" data-act="answer"><label for="ps-text">Écris ta réponse, avec ce que tu comptes.</label><div><input id="ps-text" name="text" autocomplete="off" autocapitalize="off" maxlength="40" required placeholder="Exemple : 3 chats"/><button class="primary">OK</button></div></form>${b("Utiliser les boutons", "write", "", "quiet")}`;
  return `${bars(g, x, s, "show")}${sum}<div class="ps-answer">${pad(g, canCheck(g, x), last)}${last ? `<div class="ps-units" role="group" aria-label="Ce que tu comptes">${x.choices.map((u, i) => b(esc(u), "unit", `data-i="${i}" aria-pressed="${g.unit === i}"`, g.unit === i ? "on" : "")).join("")}</div><div class="ps-line"><p>Ma réponse : <b>${esc(g.draft || "…")} ${esc(unit)}</b></p>${b("Je réponds", "check", canCheck(g, x) ? "" : "disabled", "primary")}</div>` : ""}</div>${last ? b("⌨️ Écrire au clavier", "write", "", "quiet") : ""}`;
}
// Ce qu'on a déjà trouvé, en quelques lignes, toujours sous l'histoire.
function known(g, x) {
  const st = stepsOf(x), lines = [], done = (name) => g.step > st.indexOf(name);
  if (done("goal")) lines.push(`On cherche : <b>${esc(x.goal)}</b>.`);
  if (x.plan && done("plan") && g.step < 6) lines.push(`D’abord : <b>${esc(x.plan[0])}</b>.`);
  if (g.step > 5) lines.push(`On a trouvé : <b>${esc(x.plan[0])}, ${answerOf(x.s[0])}</b>.`);
  return lines.length ? `<ul class="ps-known" aria-label="Déjà trouvé">${lines.map((l) => `<li>${l}</li>`).join("")}</ul>` : "";
}
function trail(g, x) {
  const st = stepsOf(x);
  return `<ol class="ps-trail ${x.plan ? "long" : ""}" aria-label="Les étapes">${st.map((id, i) => `<li class="${i < g.step || g.solved ? "done" : i === g.step ? "now" : ""}" ${i === g.step ? 'aria-current="step"' : ""}><span aria-hidden="true">${i < g.step || g.solved ? "✓" : TITLES[id][0]}</span><small>${TITLES[id][1]}</small></li>`).join("")}</ol>`;
}
// Le brouillon suit l'histoire dès le schéma. Une fois le calcul choisi, ses nombres peuvent être posés.
function scratchMark(g, x) {
  const st = stepName(g);
  if (!["schema", "op", "calc"].includes(st)) return "";
  return `data-scratch="${esc(st === "calc" ? opLabel(x.ops[part(g)][g.ops[part(g)]]) : [...x.t, x.q].join(" "))}" data-scratch-key="${g.seed}:${g.round}:${part(g)}"`;
}
export function viewStory(g) {
  const x = current(g), st = stepName(g), left = 2 - g.hints;
  const help = st === "read" || g.solved ? "" : b(left > 0 ? `💡 Un indice` : g.wrong ? "💡 Montre-moi" : "💡 Un indice", "hint", `aria-label="${left > 0 ? `Un indice, encore ${left}` : "Montre-moi cette étape"}"`);
  const icon = { good: "✓", try: "↻", tip: "💡" }[g.tone] || "";
  return tidy(`<section class="ps-page"><p class="eyebrow">${LEVELS[g.level][0]} · histoire ${g.round + 1} sur ${ROUNDS}</p>${trail(g, x)}<div class="ps-grid"><div class="panel ps-story"><div class="ps-text">${x.t.map((t) => `<p>${esc(t)}</p>`).join(" ")} <p class="ps-q">${esc(x.q)}</p></div>${b(`🔊<span> Écouter l’histoire</span>`, "listen", 'aria-label="Écouter l’histoire"', "ps-listen")}${known(g, x)}</div><div class="panel ps-step"><h2 class="ps-ask" tabindex="-1" ${scratchMark(g, x)}>${esc(g.solved ? "Ta réponse" : askOf(g, x))}</h2><p class="play-feedback act-feedback ps-feedback ${g.tone}" role="status">${g.feedback ? `<span aria-hidden="true">${icon}</span> ${esc(g.feedback)}` : ""}</p>${body(g, x)}<div class="play-actions ps-tools">${g.solved ? b(g.round === ROUNDS - 1 ? "Terminer" : "Histoire suivante →", "next", "", "primary ps-next") : `${help}${st === "read" ? "" : b("🔊 Lire l’étape", "hear")}`}</div></div></div></section>`);
}
const spoken = (t) => t.replace(/ − /g, " moins ").replace(/ × /g, " fois ").replace(/ \+ /g, " plus ").replace(/ = /g, " égale ").replace(/…/g, "combien").replace(/« \? »/g, "point d’interrogation");
function aloud(g) {
  const x = current(g), st = stepName(g), list = st === "goal" ? x.goals : st === "plan" ? x.plans : st === "op" ? x.ops[part(g)].map(opLabel) : [];
  return spoken([g.solved ? "" : askOf(g, x), g.feedback, list.map((t) => `${cap(t)}.`).join(" ")].filter(Boolean).join(" "));
}
export const problemStories = {
  id: "problem-stories",
  title: "L’atelier des problèmes",
  short: "Lis, dessine, calcule, réponds",
  art,
  menu,
  start: (state, data) => (/^[0-3]$/.test(data?.level) ? newStories(Number(data.level), Math.floor(Math.random() * 4294967296), state) : null),
  act: actStory,
  key: keyStory,
  view: viewStory,
  speech: (g) => spoken(storyText(current(g))),
  valid: validStory,
  flag: (g) => {
    const x = current(g);
    return { prompt: [...x.t, x.q].join(" "), expected: answerOf(x.s.at(-1)), step: askOf(g, x) };
  },
  rewardId: (g) => `n${g.level}`,
  praise: (g) => (g.clean === ROUNDS ? "Trois histoires réussies, sans aide !" : "Bravo, trois histoires résolues !"),
};
