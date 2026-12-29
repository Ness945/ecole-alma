// « Je suis la maîtresse » : Luna rend trois lignes, une seule est fausse. L'enfant la trouve, la corrige et explique pourquoi.
import { TESTS } from "./luna-shows.js";
export const TEACHER_ROUNDS = 4;
export const copies = [
  { id: "maths", name: "Les calculs", icon: "🧮" },
  { id: "numbers", name: "Les nombres", icon: "🔢" },
  { id: "french", name: "Les mots", icon: "✏️" },
  { id: "verbs", name: "Les verbes", icon: "🗣️" },
  { id: "both", name: "Un peu de tout", icon: "🎒" },
];
const between = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
const pick = (rng, list) => list[Math.floor(rng() * list.length)];
function shuffle(rng, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
// Chaque sujet fabrique une ligne : { good, bad, ask, answer, wrong, why, notWhy }.
// Une confusion = [réponse fausse, explication]. Une seule est commise ; les autres deviennent de fausses explications et de fausses corrections.
function slip(rng, write, ask, answer, slips, near = []) {
  const real = slips.filter(([v], i) => String(v) !== String(answer) && slips.findIndex(([w]) => String(w) === String(v)) === i);
  // Seules les deux premières sont commises par Luna : ce sont les plus fréquentes.
  const [bad, why] = pick(rng, real.slice(0, 2)), others = real.filter(([v]) => String(v) !== String(bad));
  const wrong = [...others.map(([v]) => v), ...near].map(String).filter((v) => v !== String(answer) && v !== String(bad));
  return { good: write(answer), bad: write(bad), ask, answer: String(answer), wrong: [...new Set(wrong)].slice(0, 2), why, notWhy: [...new Set(others.map(([, w]) => w))].filter((w) => w !== why).slice(0, 2) };
}
const calc = (rng, ask, r, slips) => slip(rng, (v) => `${ask} = ${v}`, `${ask} = ?`, r, slips.filter(([v]) => v >= 0), [r + 1, r + 10, r + 2]);
const tens = (n) => Math.floor(n / 10);
const MATHS = {
  add_carry(rng) {
    for (;;) {
      const a = between(rng, 14, 68), b = between(rng, 12, 29), u = (a % 10) + (b % 10), r = a + b;
      if (u < 10 || r > 98) continue;
      return calc(rng, `${a} + ${b}`, r, [
        [r - 10, "Tu as oublié la dizaine fabriquée avec les unités."],
        [Number(`${tens(a) + tens(b)}${u}`), `Tu as écrit ${u} dans les unités. Il faut fabriquer une dizaine.`],
        [r + 10, "Tu as compté une dizaine de trop."],
      ]);
    }
  },
  sub_borrow(rng) {
    for (;;) {
      const a = between(rng, 31, 92), b = between(rng, 12, 48), ua = a % 10, ub = b % 10, r = a - b;
      if (ua >= ub || r < 10) continue;
      return calc(rng, `${a} − ${b}`, r, [
        [(tens(a) - tens(b)) * 10 + ub - ua, `Tu as fait ${ub} − ${ua} dans les unités. Il fallait ouvrir une dizaine.`],
        [r + 10, "Tu as ouvert une dizaine, mais tu as oublié de la retirer."],
        [a + b, "Tu as ajouté au lieu d’enlever."],
      ]);
    }
  },
  mental10(rng) {
    const minus = rng() < 0.4, a = between(rng, 23, 78), r = minus ? a - 9 : a + 9;
    return calc(rng, `${a} ${minus ? "−" : "+"} 9`, r, minus
      ? [[a - 10, "Tu as enlevé 10. Il faut rendre 1."], [a - 11, "Tu as enlevé 10, puis encore 1. Il fallait rajouter 1."], [a + 9, "Tu as ajouté au lieu d’enlever."]]
      : [[a + 10, "Tu as ajouté 10. Il faut encore enlever 1."], [a + 11, "Tu as ajouté 10, puis encore 1. Il fallait enlever 1."], [a - 9, "Tu as enlevé au lieu d’ajouter."]]);
  },
  tables(rng) {
    for (;;) {
      // t × k : t groupes de k, comme partout dans l'application.
      const t = pick(rng, [2, 3, 4, 5, 10]), k = between(rng, 3, 9), r = t * k;
      if (new Set([r, r - k, r + k, t + k]).size < 4) continue;
      return calc(rng, `${t} × ${k}`, r, [
        [t + k, `Tu as fait ${t} + ${k}. Il faut ${t} groupes de ${k}.`],
        [r - k, `Tu as oublié un groupe de ${k}.`],
        [r + k, `Tu as compté un groupe de ${k} en trop.`],
      ]);
    }
  },
  doubles(rng) {
    const n = between(rng, 5, 25);
    return slip(rng, (v) => `Le double de ${n}, c’est ${v}.`, `Le double de ${n} ?`, 2 * n, [
      [n + 2, "Le double, c’est deux fois le nombre, pas 2 de plus."],
      [2 * n + 1, "Tu y étais presque : tu as compté 1 de trop."],
      [n, "Tu as recopié le nombre. Il faut le prendre deux fois."],
    ], [2 * n + 10]);
  },
  halves(rng) {
    const h = between(rng, 5, 25), n = 2 * h;
    return slip(rng, (v) => `La moitié de ${n}, c’est ${v}.`, `La moitié de ${n} ?`, h, [
      [n - 2, "La moitié, c’est deux parts égales, pas 2 de moins."],
      [2 * n, "Tu as cherché le double, pas la moitié."],
      [h + 1, "Tu as fait une part plus grande que l’autre."],
    ], [h + 10]);
  },
  complements(rng) {
    const target = pick(rng, [10, 20, 100]), x = target === 100 ? between(rng, 2, 8) * 10 : between(rng, target / 5, target - 2), r = target - x;
    return slip(rng, (v) => `${x} + ${v} = ${target}`, `${x} + … = ${target}`, r, target > 10
      ? [[r + 10, "Tu as mis une dizaine de trop."], [target, "Tu as recopié le total."], [r + 1, "Tu as compté 1 de trop."]]
      : [[r + 1, "Tu as compté aussi le nombre de départ : 1 de trop."], [target, "Tu as recopié le total."], [r - 1, "Il manque encore 1."]], [r + 2, r + 3]);
  },
};
const cap = (w) => w[0].toUpperCase() + w.slice(1);
const NUMBERS = {
  compare(rng) {
    for (;;) {
      const big = between(rng, 41, 95), small = between(rng, 21, big - 2);
      if (tens(big) === tens(small) || small % 10 <= big % 10) continue;
      const less = rng() < 0.4, line = (x, y) => `${x} est plus ${less ? "petit" : "grand"} que ${y}.`, [x, y] = less ? [small, big] : [big, small];
      return { good: line(x, y), bad: line(y, x), ask: `Quel nombre est le plus ${less ? "petit" : "grand"} ?`, answer: String(x), wrong: [String(y)], why: "Il faut regarder les dizaines avant les unités.", notWhy: ["Il faut regarder seulement les unités.", "Les deux nombres sont pareils."] };
    }
  },
  neighbors(rng) {
    const after = rng() < 0.5, n = after ? between(rng, 1, 9) * 10 + pick(rng, [9, 9, between(rng, 1, 8)]) : between(rng, 2, 9) * 10 + pick(rng, [0, 0, between(rng, 1, 8)]), r = after ? n + 1 : n - 1;
    return slip(rng, (v) => `Juste ${after ? "après" : "avant"} ${n}, il y a ${v}.`, `Juste ${after ? "après" : "avant"} ${n}, il y a…`, r, [
      [after ? n - 1 : n + 1, after ? "Tu as reculé. Après, on avance de 1." : "Tu as avancé. Avant, on recule de 1."],
      [after ? n + 10 : n - 10, "Tu as fait un pas de 10. Il faut un pas de 1."],
      [after ? n + 2 : n - 2, "Tu as fait 2 pas. Il en faut un seul."],
    ]);
  },
  evenodd(rng) {
    for (;;) {
      const n = between(rng, 11, 98), odd = n % 2;
      // La confusion classique : regarder les dizaines.
      if (tens(n) % 2 === odd) continue;
      const line = (v) => `${n} est ${v}.`, [yes, no] = odd ? ["impair", "pair"] : ["pair", "impair"];
      return { good: line(yes), bad: line(no), ask: `${n} est…`, answer: yes, wrong: [no], why: `Il faut regarder les unités : ${n % 10} est ${yes}.`, notWhy: [`Il faut regarder les dizaines : ${tens(n)} est ${no}.`, "Tous les nombres à deux chiffres sont pairs."] };
    }
  },
  hundreds(rng) {
    const [h, d, u] = [between(rng, 1, 9), between(rng, 1, 9), between(rng, 1, 9)], zero = rng() < 0.5, t = zero ? 0 : d;
    if (new Set([h, t, u]).size < 3) return NUMBERS.hundreds(rng);
    const of = (n, w) => `${n} ${w}${n > 1 ? "s" : ""}`, name = zero ? `${of(h, "centaine")} et ${of(u, "unité")}` : `${of(h, "centaine")}, ${of(t, "dizaine")} et ${of(u, "unité")}`, r = h * 100 + t * 10 + u;
    return slip(rng, (v) => `${name} : ${v}`, `${name} : …`, r, zero
      ? [[h * 10 + u, "Il n’y a pas de dizaine : il faut un 0 pour garder la place."], [Number(`${h}00${u}`), "Tu as écrit 100 en entier, puis les unités. Il faut 3 chiffres."], [h * 100 + u * 10, "Tu as mis les unités à la place des dizaines."]]
      : [[h * 100 + u * 10 + t, "Tu as échangé les dizaines et les unités."], [Number(`${h}00${t}${u}`), "Tu as écrit 100 en entier, puis le reste. Il faut 3 chiffres."], [u * 100 + t * 10 + h, "Tu as commencé par les unités. On commence par les centaines."]]);
  },
  count_step(rng) {
    const d = pick(rng, [2, 5, 10]), from = d * between(rng, 1, 9), seq = [0, 1, 2].map((i) => from + i * d), r = from + 3 * d, start = `${seq.join(", ")}, `;
    return slip(rng, (v) => start + v, `${start}…`, r, [
      [r - d + 1, "Tu as ajouté 1. Il faut faire toujours le même bond."],
      [r + d, "Tu as sauté un nombre : tu as fait deux bonds."],
      [r - 2 * d, "Tu es repartie en arrière. Ici, on avance."],
    ]);
  },
};
const ADJ = ["petit", "grand", "joli", "vert", "lourd"];
const FEM = ["maison", "fleur", "porte", "rivière", "tortue", "robe", "table", "lampe"], MASC = ["chat", "livre", "jardin", "lapin", "pont", "sac", "ballon", "vélo"];
const VERBS = [["chanter", "une chanson"], ["jouer", "dans la cour"], ["dessiner", "un soleil"], ["regarder", "les étoiles"], ["porter", "un panier"], ["marcher", "dans la forêt"], ["parler", "doucement"], ["sauter", "dans les flaques"]];
// [sujet, bonne fin, fins souvent confondues]
const PEOPLE = [["je", "e", ["es", "ent"]], ["tu", "es", ["e", "ez"]], ["nous", "ons", ["ent", "on"]], ["vous", "ez", ["er", "é"]], ["ils", "ent", ["e", "es"]], ["elles", "ent", ["e", "es"]], ["il", "e", ["es", "ent"]], ["elle", "e", ["es", "ent"]]];
const HOMO = [
  ["Lina … un chat gris.", "a", "à"], ["Papa … faim.", "a", "à"], ["Le lapin … deux carottes.", "a", "à"], ["Je vais … l’école.", "à", "a"], ["Nous jouons … la balle.", "à", "a"], ["Il pense … son ami.", "à", "a"],
  ["Le ciel … bleu.", "est", "et"], ["Ma sœur … contente.", "est", "et"], ["La soupe … chaude.", "est", "et"], ["Un chien … un chat dorment.", "et", "est"], ["Je prends du pain … du beurre.", "et", "est"], ["Il fait nuit … je dors.", "et", "est"],
  ["Les fleurs … belles.", "sont", "son"], ["Mes amis … là.", "sont", "son"], ["Hugo cherche … cahier.", "son", "sont"], ["Elle range … sac.", "son", "sont"],
  ["Les enfants … froid.", "ont", "on"], ["Mes cousins … un vélo.", "ont", "on"], ["Demain, … ira au parc.", "on", "ont"], ["Ici, … marche doucement.", "on", "ont"],
];
// [singulier, pluriel, erreur, famille]
const PLURAL = [
  ...["château", "gâteau", "bateau", "oiseau", "chapeau"].map((w) => [w, `${w}x`, `${w}s`, "eau"]),
  ...["cheval", "animal", "journal", "hôpital"].map((w) => [w, `${w.slice(0, -1)}ux`, `${w}s`, "al"]),
  ...["livre", "jardin", "lapin", "nuage", "sapin"].map((w) => [w, `${w}s`, w, "s"]),
  ...["nez", "tapis", "bois"].map((w) => [w, w, `${w}s`, "same"]),
];
const PLURAL_WHY = { eau: "Les noms en -eau prennent un x au pluriel.", al: "Les noms en -al finissent par -aux au pluriel.", s: "Il y en a plusieurs : il faut un s à la fin.", same: "Ce nom finit déjà par s ou z : il ne change pas." };
// [masculin, féminin, erreur, explication]
const GENDER = [
  ["chien", "chienne", "chiene"], ["lion", "lionne", "lione"], ["musicien", "musicienne", "musiciene"], ["voisin", "voisine", "voisinne"], ["cousin", "cousine", "cousinne"], ["ami", "amie", "ami"], ["marchand", "marchande", "marchand"], ["client", "cliente", "client"],
];
const LINES = ["Le chien dort", "Les oiseaux chantent", "Ma tante prépare un gâteau", "Le train arrive", "La neige tombe", "Nous allons à la plage", "Un renard traverse la route", "Le vent souffle fort"];
const QUESTIONS = ["Où est mon livre", "Quand arrive le train", "Qui frappe à la porte", "Comment vas-tu", "Pourquoi pleure le bébé"];
const FRENCH = {
  agreement(rng) {
    const adj = pick(rng, ADJ), kind = pick(rng, ["f", "m+", "f+"]), noun = pick(rng, kind === "m+" ? MASC : FEM), many = kind !== "f", right = adj + { f: "e", "m+": "s", "f+": "es" }[kind];
    const E = `Tu as oublié le e : « ${noun} » est féminin.`, S = "Tu as oublié le s : il y en a plusieurs.";
    const [bad, why, no] = kind === "f" ? [adj, E, S] : kind === "m+" ? [adj, S, E] : rng() < 0.5 ? [`${adj}s`, E, S] : [`${adj}e`, S, E];
    const write = (a) => (many ? `Les ${noun}s sont ${a}.` : `La ${noun} est ${a}.`);
    return { good: write(right), bad: write(bad), ask: write("…").slice(0, -1), answer: right, wrong: [adj, `${adj}e`, `${adj}s`, `${adj}es`].filter((a) => a !== right && a !== bad).slice(0, 2), why, notWhy: [no, "Il faut une majuscule."] };
  },
  homophones(rng) {
    const [line, right, bad] = pick(rng, HOMO), test = TESTS[right][0], cannot = ["à", "et"].includes(right);
    return { good: line.replace("…", right), bad: line.replace("…", bad), ask: line, answer: right, wrong: [bad], why: `On ${cannot ? "ne peut pas" : "peut"} dire « ${test} » : il faut « ${right} ».`, notWhy: [`On ${cannot ? "peut" : "ne peut pas"} dire « ${test} » : il faut « ${bad} ».`, "Il faut une majuscule."] };
  },
  plural(rng) {
    const [one, many, bad, kind] = pick(rng, PLURAL), line = (v) => `un ${one}, des ${v}`;
    return { good: line(many), bad: line(bad), ask: `Un ${one}, des …`, answer: many, wrong: [one, `${one}x`, `${one}s`].filter((w) => w !== many && w !== bad).slice(0, 2), why: PLURAL_WHY[kind], notWhy: shuffle(rng, Object.keys(PLURAL_WHY).filter((k) => k !== kind)).slice(0, 2).map((k) => PLURAL_WHY[k]) };
  },
  gender(rng) {
    const [man, woman, bad] = pick(rng, GENDER), line = (v) => `un ${man}, une ${v}`, last = man.at(-1), one = "Au féminin, il faut un e à la fin.", two = `Au féminin, il faut deux ${last}, puis un e.`, simple = `Il ne faut pas doubler le ${last}.`;
    const why = bad === man ? one : bad.length < woman.length ? two : simple;
    return { good: line(woman), bad: line(bad), ask: line("…"), answer: woman, wrong: [man, `${man}s`, ...(last === "n" ? [`${man}ne`] : []), `${man}e`].filter((w) => w !== woman && w !== bad).slice(0, 2), why, notWhy: [why === one ? "Au féminin, il faut un s à la fin." : why === two ? simple : two, "Le féminin s’écrit comme le masculin."] };
  },
  sentence_types(rng) {
    const kind = pick(rng, ["capital", "point", "question"]), line = pick(rng, kind === "question" ? QUESTIONS : LINES), low = line[0].toLowerCase() + line.slice(1), end = kind === "question" ? "\u00a0?" : ".";
    const why = { capital: "Il faut une majuscule au début.", point: "Il manque le point à la fin.", question: "C’est une question : il faut un point d’interrogation." };
    return { good: line + end, bad: { capital: low + end, point: line, question: `${line}.` }[kind], ask: "Comment faut-il l’écrire ?", answer: line + end, wrong: kind === "capital" ? [low, line] : [low + end, kind === "point" ? low : line], why: why[kind], notWhy: kind === "question" ? [why.capital, "Il manque le verbe."] : [why[kind === "capital" ? "point" : "capital"], "Il manque le verbe."] };
  },
};
// [sujet, bonne forme, forme confondue, à qui va cette forme (ou l'explication)]
const AUX = {
  etre: [["je", "suis", "est", "il"], ["tu", "es", "est", "il"], ["il", "est", "es", "tu"], ["elle", "est", "es", "tu"], ["nous", "sommes", "êtes", "vous"], ["vous", "êtes", "sommes", "nous"], ["ils", "sont", "est", "il"], ["elles", "sont", "est", "il"]],
  avoir: [["tu", "as", "a", "il"], ["il", "a", "as", "tu"], ["elle", "a", "as", "tu"], ["nous", "avons", "avez", "vous"], ["vous", "avez", "avons", "nous"], ["ils", "ont", "a", "il"], ["elles", "ont", "a", "il"]],
};
const AFTER = { etre: ["en retard", "dans le jardin", "à la maison", "sous un arbre", "au marché"], avoir: ["faim", "trois billes", "un vélo rouge", "une bonne idée", "soif"] };
function auxiliary(verb) {
  return (rng) => {
    const [who, right, bad, owner] = pick(rng, AUX[verb]), rest = pick(rng, AFTER[verb]), forms = [...new Set(AUX[verb].map((r) => r[1]))], write = (v) => `${cap(who)} ${v} ${rest}.`;
    const others = shuffle(rng, forms.filter((f) => f !== right && f !== bad)), wrongOwner = ["nous", "vous", "tu", "ils"].find((w) => w !== owner && w !== who);
    return { good: write(right), bad: write(bad), ask: write("…"), answer: right, wrong: others.slice(0, 2), why: `« ${bad} » va avec « ${owner} », pas avec « ${who} ».`, notWhy: [`« ${bad} » va avec « ${wrongOwner} », pas avec « ${who} ».`, "Il manque une majuscule."] };
  };
}
const VERB_TOPICS = {
  present_er(rng) {
    const [verb, rest] = pick(rng, VERBS), [who, end, slips] = pick(rng, PEOPLE), bad = pick(rng, slips), stem = verb.slice(0, -2), write = (e) => `${cap(who)} ${e} ${rest}.`;
    const others = shuffle(rng, ["ons", "ez", "ent", "es", "e"].filter((e) => e !== end && e !== bad)).slice(0, 2);
    return { good: write(stem + end), bad: write(stem + bad), ask: write("…"), answer: stem + end, wrong: others.map((e) => stem + e), why: `Avec « ${who} », le verbe finit par -${end}.`, notWhy: [bad, others[0]].map((e) => `Avec « ${who} », le verbe finit par -${e}.`) };
  },
  etre: auxiliary("etre"),
  avoir: auxiliary("avoir"),
  futur(rng) {
    const [verb, rest] = pick(rng, VERBS), [who, end, bad] = pick(rng, [["je", "ai", "a"], ["tu", "as", "a"], ["il", "a", "as"], ["elle", "a", "as"], ["nous", "ons", "ont"], ["vous", "ez", "ai"], ["ils", "ont", "ons"], ["elles", "ont", "ons"]]), write = (e) => `Demain, ${who} ${e} ${rest}.`;
    const others = shuffle(rng, ["ai", "as", "a", "ons", "ez", "ont"].filter((e) => e !== end && e !== bad)).slice(0, 2);
    return { good: write(verb + end), bad: write(verb + bad), ask: write("…"), answer: verb + end, wrong: others.map((e) => verb + e), why: `Au futur, avec « ${who} », le verbe finit par -${end}.`, notWhy: [bad, others[0]].map((e) => `Au futur, avec « ${who} », le verbe finit par -${e}.`) };
  },
};
const TOPICS = { maths: MATHS, numbers: NUMBERS, french: FRENCH, verbs: VERB_TOPICS }, ALL = Object.assign({}, ...Object.values(TOPICS));
export const topicsOf = (copy) => Object.keys(copy === "both" ? ALL : TOPICS[copy]);
export function makeSheet(topic, rng = Math.random) {
  const make = ALL[topic];
  let bad = make(rng);
  // Il faut toujours trois explications différentes à proposer.
  while (bad.notWhy.length < 2 || !bad.wrong.length) bad = make(rng);
  const lines = [bad.bad], used = new Set([bad.good, bad.bad]);
  for (let n = 0; lines.length < 3 && n < 200; n++) {
    const { good } = make(rng);
    // Deux lignes sur le même calcul donneraient la réponse.
    if (!used.has(good) && ![...used].some((u) => u.split(" = ")[0] === good.split(" = ")[0])) (used.add(good), lines.push(good));
  }
  const order = shuffle(rng, lines);
  return { skill: topic, lines: order, bad: order.indexOf(bad.bad), ask: bad.ask, answer: bad.answer, options: shuffle(rng, [bad.answer, ...new Set(bad.wrong)]), why: bad.why, reasons: shuffle(rng, [bad.why, ...bad.notWhy]), fixed: bad.good };
}
export function newTeacher(copy, skills = {}, rng = Math.random) {
  if (!copies.some((c) => c.id === copy)) return null;
  // Les leçons déjà travaillées d'abord ; jamais celles que le parent a marquées « pas encore abordé ».
  const allowed = topicsOf(copy).filter((t) => skills[t]?.status !== "not_seen"), seen = allowed.filter((t) => skills[t]?.status === "seen");
  const pool = seen.length >= 2 ? seen : allowed;
  if (!pool.length) return null;
  const topics = [];
  while (topics.length < TEACHER_ROUNDS) topics.push(...shuffle(rng, pool));
  const g = { copy, topics: topics.slice(0, TEACHER_ROUNDS), round: 0, clean: 0, finished: false };
  deal(g, rng);
  return g;
}
function deal(g, rng) {
  Object.assign(g, { x: makeSheet(g.topics[g.round], rng), phase: "find", out: [], wrong: 0, hints: 0, first: "", note: "" });
}
export function nextSheet(g, rng = Math.random) {
  if (g.phase !== "solved" || g.finished) return;
  if (++g.round === TEACHER_ROUNDS) return void (g.finished = true);
  deal(g, rng);
}
const choices = (g) => (g.phase === "find" ? g.x.lines : g.phase === "fix" ? g.x.options : g.x.reasons);
const target = (g) => (g.phase === "find" ? g.x.bad : choices(g).indexOf(g.phase === "fix" ? g.x.answer : g.x.why));
// Retourne la réponse à enregistrer quand la copie est corrigée, sinon null.
export function chooseTeacher(g, i) {
  if (g.finished || g.phase === "solved" || !(i in choices(g)) || g.out.includes(i)) return null;
  if (i !== target(g)) {
    g.wrong++;
    g.first ||= String(choices(g)[i]);
    g.out.push(i);
    g.note = { find: "Cette ligne est juste. Cherche encore !", fix: "Pas encore. Refais le travail de Luna, puis choisis.", why: "Hum, je ne comprends pas mieux. Essaie une autre explication." }[g.phase];
    return null;
  }
  g.out = [];
  if (g.phase !== "why") {
    g.note = g.phase === "find" ? "Oui, je me suis trompée là. Quelle est la bonne réponse ?" : "D’accord. Et pourquoi je me suis trompée ?";
    g.phase = g.phase === "find" ? "fix" : "why";
    return null;
  }
  g.phase = "solved";
  const helped = g.wrong > 0 || g.hints > 0;
  if (!helped) g.clean++;
  g.note = helped ? "Merci, maintenant j’ai compris !" : "Tu expliques très bien. J’ai tout compris !";
  return {
    skill: g.x.skill, correct: g.wrong < 2, assisted: helped, skip: false, dimension: "recognition",
    fingerprint: `teacher:${g.x.skill}:${g.x.fixed}`.slice(0, 300),
    prompt: `Corriger Luna : ${g.x.lines[g.x.bad]}`.slice(0, 140), answer: (g.first || g.x.fixed).slice(0, 80), expected: g.x.fixed.slice(0, 80), error: g.wrong < 2 ? "" : "needs_practice",
  };
}
// L'aide écarte une mauvaise réponse.
export function hintTeacher(g) {
  if (g.finished || g.phase === "solved") return;
  g.hints++;
  const i = choices(g).findIndex((_, k) => k !== target(g) && !g.out.includes(k));
  if (i >= 0) g.out.push(i);
  g.note = i < 0 ? "Il n’en reste qu’une. À toi de la toucher !"
    : g.phase === "find" ? "J’ai vérifié une ligne : elle est juste. Regarde les autres." : "J’en enlève une qui ne va pas.";
}
const esc = (x) =>
  String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const b = (text, action, attr = "", cls = "") => `<button class="${cls}" data-action="teacher-${action}" ${attr}>${text}</button>`;
const luna = '<img src="./assets/luna.png" alt="" width="150" height="150">';
export const teacherCard = () => `<button class="play-card teacher" data-action="teacher-open">${luna}<strong>Je suis la maîtresse</strong><small>Trouve l’erreur de Luna et explique-lui</small></button>`;
export const teacherMenu = () =>
  `<section class="panel play-menu teacher"><div class="play-hero">${luna}</div><h2>Luna a besoin de toi</h2><p>Elle a fait trois lignes, mais une est fausse. Trouve-la, corrige-la et explique-lui.</p><div class="play-levels">${copies.map((c) => b(`<span aria-hidden="true">${c.icon}</span><strong>${c.name}</strong>`, "start", `data-copy="${c.id}"`)).join("")}</div></section>`;
export function teacherView(g) {
  if (g.finished)
    return `<section class="panel play-end"><div class="play-hero">${luna}</div><h2>${g.clean === TEACHER_ROUNDS ? "Quelle bonne maîtresse !" : "Merci pour tes explications !"}</h2><p>${g.gift ? "Tu gagnes 3 étoiles, 2 graines et 10 pièces." : "Tu as déjà gagné tes étoiles pour cette copie aujourd’hui."}</p><div class="play-actions">${b("Une autre copie", "open", "", "primary")}</div></section>`;
  const { x, phase } = g, asking = { find: "Une ligne est fausse. Laquelle ?", fix: x.ask, why: "Explique à Luna pourquoi c’était faux.", solved: x.why }[phase];
  const sheet = x.lines.map((t, i) =>
    phase === "find" ? `<li>${b(esc(t), "choose", `data-i="${i}" ${g.out.includes(i) ? "disabled" : ""}`, g.out.includes(i) ? "right" : "")}</li>`
    : `<li class="${i === x.bad ? "bad" : ""}">${i === x.bad ? `<s>${esc(t)}</s>${phase === "fix" ? "" : ` <b>${esc(x.fixed)}</b>`}` : esc(t)}</li>`).join("");
  const options = ["fix", "why"].includes(phase)
    ? `<div class="teacher-options ${phase}">${choices(g).map((t, i) => b(esc(t), "choose", `data-i="${i}" ${g.out.includes(i) ? "disabled" : ""}`)).join("")}</div>` : "";
  return `<section class="play-page teacher"><p class="eyebrow">Copie ${g.round + 1} sur ${TEACHER_ROUNDS}</p><div class="teacher-desk">${luna}<p class="play-feedback" role="status">${esc(g.note || "J’ai bien travaillé ! Tu peux corriger ma copie\u00a0?")}</p></div><ol class="teacher-sheet">${sheet}</ol><p class="play-say">${esc(asking)}</p>${options}<div class="play-actions">${phase === "solved" ? b(g.round === TEACHER_ROUNDS - 1 ? "Terminer" : "La copie suivante →", "next", "", "primary") : b("💡 Aide-moi", "hint")}</div></section>`;
}
