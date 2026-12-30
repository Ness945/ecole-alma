// Les commandes de la pâtisserie : une situation, une réponse juste, une aide. Rien ne dessine ici (pastry-ui.js).
// Chaque commande dit la notion travaillée et comment vérifier ; le tirage est fixé par « seed ».
export const PRODUCTS = [
  { id: "croissant", name: "croissant", many: "croissants", g: "m", price: 2 }, { id: "cookie", name: "cookie", many: "cookies", g: "m", price: 1 },
  { id: "muffin", name: "muffin", many: "muffins", g: "m", price: 2 }, { id: "brioche", name: "brioche", many: "brioches", g: "f", price: 3 },
  { id: "eclair", name: "éclair", many: "éclairs", g: "m", price: 3 },
  { id: "macaron", name: "macaron", many: "macarons", g: "m", price: 2, extra: true }, { id: "tartelette", name: "tartelette", many: "tartelettes", g: "f", price: 4, extra: true },
  { id: "beignet", name: "beignet", many: "beignets", g: "m", price: 2, extra: true },
];
export const productOf = (id) => PRODUCTS.find((p) => p.id === id);
export const some = (n, p) => `${n} ${n > 1 ? p.many : p.name}`;
export const ofMany = (p) => (/^[aeiouéèê]/i.test(p.many) ? "d’" : "de ") + p.many;
const one = (p) => (p.g === "f" ? "une " : "un ") + p.name;
export function dice(seed) {
  let x = seed >>> 0;
  const r = (n) => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return Math.floor((x / 4294967296) * n); };
  r(2); r(2);
  const pick = (a) => a[r(a.length)], mix = (a) => { const c = [...a]; for (let i = c.length - 1; i > 0; i--) { const j = r(i + 1); [c[i], c[j]] = [c[j], c[i]]; } return c; };
  return { r, pick, mix, between: (a, b) => a + r(b - a + 1) };
}
/* Les gâteaux à étages : trois choix, deux mots pour chacun. */
export const CAKE = {
  base: [["vanille", "à la vanille", "jaune clair"], ["chocolat", "au chocolat", "marron"], ["fraise", "à la fraise", "rose"]],
  creme: [["blanche", "de la crème blanche"], ["rose", "de la crème rose"], ["verte", "de la crème verte"]],
  garni: [["fraises", "des fraises"], ["etoiles", "des étoiles"], ["fleurs", "des fleurs"]],
};
const cakeKey = (c) => c.join("");
const WISHES = [
  (b, c, g) => `Je voudrais un gâteau ${b[1]}, avec ${c[1]}.`,
  (b, c, g, x) => `Je cherche un gâteau ${b[1]} avec ${c[1]}. Dessus, je veux ${g[1]}, surtout pas ${x.garni[1]} !`,
  (b, c, g, x) => `Mon petit frère adore ${g[1]}. Il n’aime pas le gâteau ${x.base[1]} : il préfère le gâteau ${b[1]}. Et moi, je choisis ${c[1]}.`,
  (b, c, g, x) => `Hier, j’ai pris un gâteau ${x.base[1]} avec ${c[1]}. Aujourd’hui, je veux la même crème, mais sur un gâteau ${b[1]}. Ajoute ${g[1]}.`,
];
function lecture(level, d) {
  const want = [d.r(3), d.r(3), d.r(3)], alt = want.map((v) => (v + 1 + d.r(2)) % 3), x = { base: CAKE.base[alt[0]], creme: CAKE.creme[alt[1]], garni: CAKE.garni[alt[2]] };
  const say = WISHES[level === 0 ? 0 : level === 1 ? 1 : 2 + d.r(2)](CAKE.base[want[0]], CAKE.creme[want[1]], CAKE.garni[want[2]], x);
  // Chaque gâteau trompeur ne diffère que d'un détail cité dans la demande.
  const other = level === 0 ? [[alt[0], want[1], want[2]], [want[0], alt[1], want[2]], [alt[0], alt[1], alt[2]]] : [[alt[0], want[1], want[2]], [want[0], alt[1], want[2]], [want[0], want[1], alt[2]]];
  const cakes = d.mix([want, ...other]);
  return { say, cakes, answer: cakes.findIndex((c) => cakeKey(c) === cakeKey(want)), pay: 12 + 2 * level, task: "Quel gâteau faut-il lui donner ?", expected: `${CAKE.base[want[0]][0]}, ${CAKE.creme[want[1]][0]}${level ? ", " + CAKE.garni[want[2]][0] : ""}`,
    label: (i) => `${CAKE.base[cakes[i][0]][0]}, ${CAKE.creme[cakes[i][1]][0]}, ${CAKE.garni[cakes[i][2]][0]}`, help: `Relis et cherche les mots importants : le parfum${level ? ", la crème et ce qu’il y a dessus" : " et la crème"}. Une seule boîte a tout.`, dimension: "recognition" };
}
const WORDS = [
  ["croissant", "le croissant doré", "les croissants dorés", ["les croissant dorés", "les croissants doré"]], ["cookie", "un cookie rond", "des cookies ronds", ["des cookie ronds", "des cookies rond"]],
  ["muffin", "un petit muffin", "des petits muffins", ["des petit muffins", "des petits muffin"]], ["brioche", "la brioche chaude", "les brioches chaudes", ["les brioche chaudes", "les brioches chaude"]],
  ["eclair", "un éclair", "des éclairs", ["des éclair", "un éclairs"]], ["macaron", "un macaron violet", "des macarons violets", ["des macaron violets", "des macarons violet"]],
  ["tartelette", "la tartelette rouge", "les tartelettes rouges", ["les tartelette rouges", "les tartelettes rouge"]], ["beignet", "un beignet rose", "des beignets roses", ["des beignet roses", "des beignets rose"]],
];
const bare = (t) => t.split(" ").filter((w) => !["doré", "dorés", "rond", "ronds", "chaude", "chaudes", "violet", "violets", "rouge", "rouges", "rose", "roses", "petit", "petits"].includes(w)).join(" ");
function etiquettes(level, d, { skill, goods }) {
  const adj = skill === "agreement" && level > 0, list = d.mix(WORDS.filter((w) => goods.includes(w[0]))).slice(0, 3), lone = d.r(3);
  const trays = list.map(([art, s, p, bad], i) => {
    const n = i === lone ? 1 : 2 + d.r(4), good = n === 1 ? s : p, f = adj ? (t) => t : bare, wrong = [n === 1 ? p : s, bad[0], ...(adj ? [bad[1]] : [])].map(f);
    return { art, n, good: f(good), options: d.mix([...new Set([f(good), ...wrong])]).slice(0, 4) };
  });
  return { say: "Tes plateaux sont jolis ! Mais il manque les étiquettes. Tu m’aides à les écrire sans faute ?", trays, pay: 8 + 2 * level, task: "Choisis la bonne étiquette pour chaque plateau.", help: adj ? "Compte les gâteaux du plateau. S’il y en a plusieurs, le nom et le mot qui le décrit prennent un -s." : "Compte les gâteaux du plateau. S’il y en a plusieurs, le nom prend un -s.", dimension: "recognition" };
}
export function order(kind, level, seed, { skill = "", prices = {}, goods = PRODUCTS.filter((p) => !p.extra).map((p) => p.id), trap = "", stock = null } = {}) {
  const d = dice(seed), items = d.mix(goods).map(productOf), p = items[0], q = items[1] ?? p, cost = (it) => prices[it.id] ?? it.price, base = { kind, level, seed, skill };
  if (kind === "dizaines") {
    // Une retenue presque toujours : c'est là que les boîtes de dix servent. La toute première fois, de petits nombres.
    const u = d.between(5, 9), v = d.between(11 - u, 9), a = (level === 0 ? 1 : level === 1 ? 1 + d.r(3) : 2 + d.r(4)) * 10 + u, b = (level === 0 ? d.r(2) : level === 1 ? 1 + d.r(2) : 2 + d.r(2)) * 10 + v;
    return { ...base, item: p, a, b, answer: a + b, pay: 8 + 3 * level, boxes: level < 2 || Boolean(trap), say: `Pour l’école, il me faut ${some(a, p)}. Et ${b} de plus pour les parents !`, prompt: `${a} + ${b}`, task: `Combien ${ofMany(p)} en tout ?`, help: "Remplis une boîte de dix. Compte ensuite les boîtes pleines, puis ce qui reste.", dimension: "production" };
  }
  if (kind === "echange") {
    const u = d.between(1, 5), v = d.between(u + 1, 9), b = (level === 0 ? 0 : 1 + d.r(level)) * 10 + v, a = (Math.floor(b / 10) + 1 + (level === 0 ? 1 : d.between(1, 2))) * 10 + u;
    return { ...base, item: p, a, b, answer: a - b, pay: 8 + 3 * level, boxes: level < 2 || Boolean(trap), say: `Tu as préparé ${some(a, p)} ? Parfait, j’en emporte ${b} !`, prompt: `${a} − ${b}`, task: `Donne-lui ${some(b, p)}. Combien t’en restera-t-il ?`, help: `Il n’y a pas assez ${ofMany(p)} ${p.g === "f" ? "seules" : "seuls"} ? Ouvre une boîte de dix.`, dimension: "production" };
  }
  if (kind === "tables") {
    // Avec le prix de l'ardoise, la multiplication devient une vraie addition de caisse.
    const n = level === 0 ? 2 + d.r(2) : level === 1 ? 3 + d.r(3) : 4 + d.r(6), each = level === 0 ? d.pick([2, 5]) : level === 1 ? d.pick([2, 3, 4, 5, 10]) : 3 + d.r(3), sale = level === 2 && cost(p) >= 2 && (!stock || stock(p.id) >= n);
    if (sale) return { ...base, item: p, n, each: cost(p), sale, answer: n * cost(p), pay: n * cost(p), say: `Je prends ${some(n, p)}, s’il te plaît !`, prompt: `${n} × ${cost(p)}`, task: `${p.g === "f" ? "Une" : "Un"} ${p.name} coûte ${cost(p)} €. Combien doit-on te payer ?`, help: `${Array(n).fill(cost(p)).join(" + ")} : ajoute ${cost(p)} à chaque fois.`, dimension: "production" };
    return { ...base, item: p, n, each, answer: n * each, pay: 6 + 3 * level, say: `Prépare-moi ${n} assiettes, avec ${some(each, p)} sur chacune.`, prompt: `${n} × ${each}`, task: `Combien ${ofMany(p)} faut-il ?`, help: `${Array(n).fill(each).join(" + ")} : une assiette après l’autre.`, dimension: "production" };
  }
  if (kind === "monnaie") {
    const list = level === 0 ? [p] : level === 1 ? [p, q] : [p, q, items[2] ?? p], sum = list.reduce((t, i) => t + cost(i), 0), give = level === 2 && sum > 4 ? 20 : sum < 5 && level === 0 ? 5 : sum < 10 ? 10 : 20;
    const names = list.map(one);
    return { ...base, list: list.map((i) => ({ id: i.id, price: cost(i) })), sum, give, answer: give - sum, pay: sum, say: `Je voudrais ${names.length > 1 ? names.slice(0, -1).join(", ") + " et " + names.at(-1) : names[0]}. Voici ${give} €.`, prompt: `${give} € − ${sum} €`, task: "Rends-lui la monnaie.", help: `Cela coûte ${sum} €. Pars de ${sum} et ajoute des pièces jusqu’à ${give}.`, dimension: "production" };
  }
  if (kind === "partage") {
    const n = 2 + d.r(level === 0 ? 2 : 3), each = 2 + d.r(level === 0 ? 2 : level === 1 ? 4 : 6);
    return { ...base, item: p, n, total: n * each, answer: each, pay: 7 + 2 * level, say: `Voici ${some(n * each, p)} pour ${n} amis. Chacun doit en avoir autant !`, prompt: `${n * each} ÷ ${n}`, task: "Partage tout, en parts égales.", help: "Donne un gâteau à chacun, puis recommence jusqu’au dernier.", dimension: "production" };
  }
  if (kind === "heure") {
    const h = 1 + d.r(11), half = level > 0 && d.r(3) > 0, soon = level === 2 ? 1 : 0, at = h + soon;
    const say = level === 2 ? `Il est ${h} heure${h > 1 ? "s" : ""}${half ? " et demie" : ""}. Je reviens dans une heure chercher mes ${p.many}.` : `Je reviens à ${h} heure${h > 1 ? "s" : ""}${half ? " et demie" : ""}. Mes ${p.many} seront prêts ?`.replace("prêts", p.g === "f" ? "prêtes" : "prêts");
    return { ...base, item: p, hour: at > 12 ? 1 : at, half, answer: (at > 12 ? 1 : at) * 2 + (half ? 1 : 0), pay: 6 + 2 * level, say, prompt: `Horloge : ${at > 12 ? 1 : at} h${half ? " 30" : ""}`, task: "Règle l’horloge du four sur l’heure de son retour.", help: half ? "Et demie : la grande aiguille descend sur le 6, la petite dépasse un peu l’heure." : "Heure juste : la grande aiguille est tout en haut, sur le 12.", dimension: "production" };
  }
  if (kind === "etiquettes") return { ...base, ...etiquettes(level, d, { skill, goods }), prompt: "Étiquettes de la pâtisserie" };
  if (kind === "lecture") { const o = lecture(level, d); return { ...base, ...o, prompt: o.say }; }
  return { ...base, kind: "libre", skill: "", say: d.pick(["Surprends-moi ! Que me conseilles-tu ?", "Je n’arrive pas à choisir. Tu décides ?", "Donne-moi ton gâteau préféré !"]), task: "Choisis pour cette personne. Il n’y a pas de mauvaise réponse.", pay: 5, answer: null };
}
export const isRight = (o, value) => value === o.answer;
// Ce qu'on garde dans l'historique : le même format que les missions, pour le suivi et le choix des révisions.
export function trace(o, value, { helped = false, ms = 0, hints = 0 } = {}) {
  const f = o.kind === "lecture" ? [o.label(value), o.expected] : [String(value), String(o.answer)];
  return { correct: o.kind === "lecture" ? value === o.answer : isRight(o, value), assisted: helped, skip: false, dimension: o.dimension, fingerprint: `boutique:${o.kind}:${o.prompt}`.slice(0, 400), prompt: o.prompt.slice(0, 140), answer: f[0], expected: f[1], ms, hints, mission: "boutique", format: "shop-" + o.kind };
}
