// « Je suis la maîtresse » : Luna rend trois lignes, une seule est fausse. L'enfant la trouve, la corrige et explique pourquoi.
import { TESTS } from "./luna-shows.js";
export const TEACHER_ROUNDS = 4;
export const copies = [
  { id: "maths", name: "La copie de maths", icon: "🔢" },
  { id: "french", name: "La copie de français", icon: "✏️" },
  { id: "both", name: "Un peu des deux", icon: "🎒" },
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
const calc = (ask, r, bad, why, notWhy, near = [r + 10, r + 1]) => ({
  good: `${ask} = ${r}`, bad: `${ask} = ${bad}`, ask: `${ask} = ?`, answer: String(r), wrong: near.filter((x) => x !== bad && x !== r).map(String), why, notWhy,
});
const MATHS = {
  add_carry(rng) {
    for (;;) {
      const a = between(rng, 14, 68), b = between(rng, 12, 29);
      if ((a % 10) + (b % 10) < 10 || a + b > 98) continue;
      return calc(`${a} + ${b}`, a + b, a + b - 10, "Tu as oublié la dizaine fabriquée avec les unités.", ["Tu as enlevé au lieu d’ajouter.", "Tu as compté une dizaine de trop."]);
    }
  },
  sub_borrow(rng) {
    for (;;) {
      const a = between(rng, 31, 92), b = between(rng, 12, 48), ua = a % 10, ub = b % 10;
      if (ua >= ub || a - b < 10) continue;
      const bad = (Math.floor(a / 10) - Math.floor(b / 10)) * 10 + ub - ua;
      if (bad === a - b) continue;
      return calc(`${a} − ${b}`, a - b, bad, `Tu as retourné les unités. ${ua} − ${ub}, on ne peut pas : il faut ouvrir une dizaine.`, ["Tu as ajouté au lieu d’enlever.", "Tu as oublié d’écrire les dizaines."]);
    }
  },
  mental10(rng) {
    const a = between(rng, 13, 78);
    return calc(`${a} + 9`, a + 9, a + 10, "Tu as ajouté 10. Il faut encore enlever 1.", ["Tu as enlevé 9.", "Tu as ajouté 9 deux fois."], [a + 8, a + 19]);
  },
  tables(rng) {
    for (;;) {
      const t = pick(rng, [2, 3, 4, 5, 10]), k = between(rng, 3, 9), bad = t * (k - 1);
      if (t + k === bad) continue;
      return calc(`${t} × ${k}`, t * k, bad, `Tu as oublié un groupe de ${t}.`, ["Tu as additionné les deux nombres.", `Tu as compté un groupe de ${t} en trop.`], [t * k + t, t * k + 1]);
    }
  },
  doubles(rng) {
    const n = between(rng, 5, 25);
    return { good: `Le double de ${n}, c’est ${2 * n}.`, bad: `Le double de ${n}, c’est ${n + 2}.`, ask: `Le double de ${n} ?`, answer: String(2 * n), wrong: [String(2 * n + 1), String(2 * n + 10)], why: "Le double, c’est deux fois le nombre, pas 2 de plus.", notWhy: ["Tu as cherché la moitié.", "Tu as ajouté 10."] };
  },
  compare(rng) {
    for (;;) {
      const big = between(rng, 41, 95), small = between(rng, 21, big - 2);
      if (Math.floor(big / 10) === Math.floor(small / 10) || small % 10 <= big % 10) continue;
      return { good: `${big} est plus grand que ${small}.`, bad: `${small} est plus grand que ${big}.`, ask: "Quel nombre est le plus grand ?", answer: String(big), wrong: [String(small)], why: "Il faut regarder les dizaines avant les unités.", notWhy: ["Il faut regarder seulement les unités.", "Les deux nombres sont pareils."] };
    }
  },
};
const ADJ = ["petit", "grand", "joli"];
const FEM = ["maison", "fleur", "porte", "rivière", "tortue", "robe"], MASC = ["chat", "livre", "jardin", "lapin", "pont", "sac"];
const VERBS = [["chanter", "une chanson"], ["jouer", "dans la cour"], ["dessiner", "un soleil"], ["regarder", "les étoiles"], ["porter", "un panier"], ["marcher", "dans la forêt"]];
const PEOPLE = [["je", "e", "es"], ["tu", "es", "e"], ["nous", "ons", "ent"], ["vous", "ez", "er"], ["ils", "ent", "e"], ["elles", "ent", "e"]];
const HOMO = [
  ["Lina … un chat gris.", "a", "à"], ["Papa … faim.", "a", "à"], ["Je vais … l’école.", "à", "a"], ["Nous jouons … la balle.", "à", "a"],
  ["Le ciel … bleu.", "est", "et"], ["Ma sœur … contente.", "est", "et"], ["Un chien … un chat dorment.", "et", "est"], ["Je prends du pain … du beurre.", "et", "est"],
  ["Les fleurs … belles.", "sont", "son"], ["Hugo cherche … cahier.", "son", "sont"], ["Les enfants … froid.", "ont", "on"], ["Demain, … ira au parc.", "on", "ont"],
];
const PLURAL = [
  ["château", "châteaux", "châteaus", "eau"], ["gâteau", "gâteaux", "gâteaus", "eau"], ["bateau", "bateaux", "bateaus", "eau"],
  ["cheval", "chevaux", "chevals", "al"], ["animal", "animaux", "animals", "al"], ["journal", "journaux", "journals", "al"],
  ["fleur", "fleurs", "fleur", "s"], ["livre", "livres", "livre", "s"], ["jardin", "jardins", "jardin", "s"],
];
const PLURAL_WHY = { eau: "Les noms en -eau prennent un x au pluriel.", al: "Les noms en -al finissent par -aux au pluriel.", s: "Il y en a plusieurs : il faut un s à la fin." };
const LINES = ["Le chien dort", "Les oiseaux chantent", "Ma tante prépare un gâteau", "Le train arrive", "La neige tombe", "Nous allons à la plage", "Un renard traverse la route"];
const FRENCH = {
  agreement(rng) {
    const adj = pick(rng, ADJ), plural = rng() < 0.5, noun = pick(rng, plural ? MASC : FEM);
    const right = adj + (plural ? "s" : "e"), say = (a) => (plural ? `les ${a} ${noun}s` : `la ${a} ${noun}`);
    return { good: say(right), bad: say(adj), ask: say("…"), answer: right, wrong: [adj + (plural ? "e" : "s"), adj + "es"], why: plural ? "Il y en a plusieurs : il faut un s." : `On dit « une ${noun} » : il faut un e.`, notWhy: [plural ? `On dit « une ${noun} » : il faut un e.` : "Il y en a plusieurs : il faut un s.", "Il faut une majuscule."] };
  },
  present_er(rng) {
    const [verb, rest] = pick(rng, VERBS), [who, end, bad] = pick(rng, PEOPLE), stem = verb.slice(0, -2), cap = who[0].toUpperCase() + who.slice(1);
    const others = shuffle(rng, ["ons", "ez", "ent", "es", "e"].filter((e) => e !== end && e !== bad)).slice(0, 2);
    return { good: `${cap} ${stem}${end} ${rest}.`, bad: `${cap} ${stem}${bad} ${rest}.`, ask: `${cap} … ${rest}.`, answer: stem + end, wrong: others.map((e) => stem + e), why: `Avec « ${who} », le verbe finit par -${end}.`, notWhy: [bad, others[0]].map((e) => `Avec « ${who} », le verbe finit par -${e}.`) };
  },
  homophones(rng) {
    const [line, right, bad] = pick(rng, HOMO), test = TESTS[right][0], cannot = ["à", "et"].includes(right);
    return { good: line.replace("…", right), bad: line.replace("…", bad), ask: line, answer: right, wrong: [bad], why: `On ${cannot ? "ne peut pas" : "peut"} dire « ${test} » : il faut « ${right} ».`, notWhy: [`On ${cannot ? "peut" : "ne peut pas"} dire « ${test} » : il faut « ${bad} ».`, "Il faut un s à la fin."] };
  },
  plural(rng) {
    const [one, many, bad, kind] = pick(rng, PLURAL);
    const other = { eau: one + "x", al: one + "x", s: one + "x" }[kind], near = [one, other, one + "s"].filter((w) => w !== many && w !== bad);
    return { good: `un ${one}, des ${many}`.replace("un fleur", "une fleur"), bad: `un ${one}, des ${bad}`.replace("un fleur", "une fleur"), ask: `Un ${one}, des …`.replace("Un fleur", "Une fleur"), answer: many, wrong: near.slice(0, 2), why: PLURAL_WHY[kind], notWhy: Object.entries(PLURAL_WHY).filter(([k]) => k !== kind).map(([, v]) => v) };
  },
  sentence_types(rng) {
    const line = pick(rng, LINES), capital = rng() < 0.5, low = line[0].toLowerCase() + line.slice(1), bad = capital ? `${low}.` : line;
    return { good: `${line}.`, bad, ask: "Comment faut-il l’écrire ?", answer: `${line}.`, wrong: [low, capital ? line : `${low}.`], why: capital ? "Il faut une majuscule au début." : "Il faut un point à la fin.", notWhy: [capital ? "Il faut un point à la fin." : "Il faut une majuscule au début.", "Il manque le verbe."] };
  },
};
const TOPICS = { maths: MATHS, french: FRENCH };
export const topicsOf = (copy) => (copy === "both" ? [...Object.keys(MATHS), ...Object.keys(FRENCH)] : Object.keys(TOPICS[copy]));
export function makeSheet(topic, rng = Math.random) {
  const make = MATHS[topic] ?? FRENCH[topic], bad = make(rng), lines = [bad.bad], used = new Set([bad.good, bad.bad]);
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
    g.note = { find: "Cette ligne est juste. Cherche encore !", fix: "Pas encore. Essaie une autre correction.", why: "Hum, je ne comprends pas mieux. Essaie une autre explication." }[g.phase];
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
  if (i >= 0 && choices(g).length - g.out.length > 1) g.out.push(i);
  g.note = "J’en enlève une qui ne va pas.";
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
