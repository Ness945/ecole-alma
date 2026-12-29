// La maîtresse, l'échauffement, le défi sans écran et la dictée magique.
import test from "node:test";
import assert from "node:assert/strict";
import { fresh, record, validate, DAY } from "../frontend/js/core.js";
import { mergeStates } from "../frontend/js/sync.js";
import { dailyQueue, warmupQueue, warmupReady } from "../frontend/js/extras.js";
import { chooseTeacher, hintTeacher, makeSheet, newTeacher, nextSheet, topicsOf } from "../frontend/js/teacher.js";
import { approveChallenge, changeChallenge, claimChallenge, currentChallenge, doneToday, setChallenge } from "../frontend/js/offscreen.js";
import { logWord, newDictation, nextWordIn, peekWord, placeTile, saveWords, wordStats, writeWord } from "../frontend/js/dictation.js";
// Correcteur indépendant : relit chaque ligne sans rien demander à teacher.js.
const MARKS = {
  je: ["e", "suis", "ai", "ai"], tu: ["es", "es", "as", "as"], il: ["e", "est", "a", "a"], elle: ["e", "est", "a", "a"],
  nous: ["ons", "sommes", "avons", "ons"], vous: ["ez", "êtes", "avez", "ez"], ils: ["ent", "sont", "ont", "ont"], elles: ["ent", "sont", "ont", "ont"],
};
const TRUE_HOMO = new Set(["Lina a un chat gris.", "Papa a faim.", "Le lapin a deux carottes.", "Je vais à l’école.", "Nous jouons à la balle.", "Il pense à son ami.", "Le ciel est bleu.", "Ma sœur est contente.", "La soupe est chaude.", "Un chien et un chat dorment.", "Je prends du pain et du beurre.", "Il fait nuit et je dors.", "Les fleurs sont belles.", "Mes amis sont là.", "Hugo cherche son cahier.", "Elle range son sac.", "Les enfants ont froid.", "Mes cousins ont un vélo.", "Demain, on ira au parc.", "Ici, on marche doucement."]);
const PAIRS = { chien: "chienne", lion: "lionne", musicien: "musicienne", voisin: "voisine", cousin: "cousine", ami: "amie", marchand: "marchande", client: "cliente" };
const FEMININE = ["maison", "fleur", "porte", "rivière", "tortue", "robe", "table", "lampe"];
const manyOf = (w) => (/[sxz]$/.test(w) ? w : /al$/.test(w) ? w.slice(0, -1) + "ux" : /eau$/.test(w) ? w + "x" : w + "s");
function isTrue(t, line) {
  const n = (line.match(/\d+/g) || []).map(Number), m = line.match(/^(\d+) ([+−×]) (\d+) = (\d+)$/);
  if (m) return +m[4] === (m[2] === "+" ? +m[1] + +m[3] : m[2] === "×" ? m[1] * m[3] : m[1] - m[3]);
  const w = line.toLowerCase().replace(/^demain, /, "").split(" ");
  switch (t) {
    case "doubles": return n[1] === n[0] + n[0];
    case "halves": return n[1] + n[1] === n[0];
    case "compare": return /petit/.test(line) ? n[0] < n[1] : n[0] > n[1];
    case "neighbors": return n[1] === n[0] + (/après/.test(line) ? 1 : -1);
    case "evenodd": return /impair/.test(line) === ["1", "3", "5", "7", "9"].includes(String(n[0]).at(-1));
    case "hundreds": { const of = (x) => Number(line.match(new RegExp(`(\\d+) ${x}`))?.[1] ?? 0); return n.at(-1) === of("centaine") * 100 + of("dizaine") * 10 + of("unité"); }
    case "count_step": return n.length === 4 && n[1] - n[0] === n[3] - n[2] && n[2] - n[1] === n[1] - n[0];
    case "agreement": { const [, noun, , adj] = line.slice(0, -1).split(" "), many = /^Les/.test(line), one = many ? noun.slice(0, -1) : noun; return /[tdi]e?s?$|verte?s?$/.test(adj) && adj.endsWith("s") === many && /es?$/.test(adj) === FEMININE.includes(one); }
    case "homophones": return TRUE_HOMO.has(line);
    case "plural": { const [, a, b] = line.match(/^un (\S+), des (\S+)$/); return manyOf(a) === b; }
    case "gender": { const [, a, b] = line.match(/^un (\S+), une (\S+)$/); return PAIRS[a] === b; }
    case "sentence_types": return /^\p{Lu}/u.test(line) && (/^(Où|Quand|Qui|Comment|Pourquoi)/.test(line) ? line.endsWith("?") : line.endsWith("."));
    case "present_er": return new RegExp(`^(chant|jou|dessin|regard|port|march|parl|saut)${MARKS[w[0]][0]}$`).test(w[1]);
    case "etre": return w[1] === MARKS[w[0]][1];
    case "avoir": return w[1] === MARKS[w[0]][2];
    case "futur": return new RegExp(`^(chant|jou|dessin|regard|port|march|parl|saut)er${MARKS[w[0]][3]}$`).test(w[1]);
    default: throw Error(`${t} : ${line}`);
  }
}
test("chaque copie de Luna a exactement une erreur, vérifiée par un correcteur indépendant", () => {
  assert.ok(topicsOf("both").length >= 16);
  for (const t of topicsOf("both")) {
    const slips = new Set();
    for (let i = 0; i < 1500; i++) {
      const x = makeSheet(t);
      assert.equal(new Set(x.lines).size, 3, t);
      assert.deepEqual(x.lines.map((l) => isTrue(t, l)), x.lines.map((_, k) => k !== x.bad), `${t} : ${x.lines.join(" | ")}`);
      assert.ok(isTrue(t, x.fixed) && !x.lines.includes(x.fixed), `${t} : ${x.fixed}`);
      assert.ok(x.options.length >= 2 && new Set(x.options).size === x.options.length && x.options.filter((o) => o === x.answer).length === 1, t);
      // Une seule correction proposée rend la ligne juste, et jamais celle que Luna a déjà écrite.
      if (x.ask.includes("…") || x.ask.includes("= ?")) for (const o of x.options) {
        const line = x.ask.includes("= ?") ? x.ask.replace("?", o) : x.ask.replace("…", o).replace(/^Un (?=\S+, des)/, "un ");
        assert.equal(isTrue(t, /^\d+ est|^La \S+ est|^Les \S+ sont \S+$/.test(line) && t !== "homophones" ? `${line}.` : line), o === x.answer, `${t} : ${line}`);
        // « a » ou « à », pair ou impair : deux réponses possibles seulement.
        if (!["homophones", "evenodd"].includes(t)) assert.notEqual(line, x.lines[x.bad]);
      }
      assert.equal(x.reasons.filter((r) => r === x.why).length, 1);
      assert.equal(new Set(x.reasons).size, 3, `${t} : ${x.reasons}`);
      assert.doesNotMatch(JSON.stringify(x), /undefined|NaN|null/);
      slips.add(x.why.replace(/\d+|« .*? »|-\S+/g, "#"));
    }
    if (["add_carry", "sub_borrow", "mental10", "tables", "doubles", "halves", "neighbors", "count_step", "plural", "gender", "sentence_types", "agreement"].includes(t)) assert.ok(slips.size >= 2, `${t} : une seule confusion`);
  }
});
test("la maîtresse trouve, corrige, explique ; l’aide et les essais ratés restent « aidée »", () => {
  const open = () => { const g = newTeacher("numbers", {}); return g; };
  let g = open();
  chooseTeacher(g, g.x.lines.findIndex((_, i) => i !== g.x.bad));
  assert.match(g.note, /Cette ligne est juste/);
  chooseTeacher(g, g.x.bad);
  assert.equal(g.phase, "fix");
  chooseTeacher(g, g.x.options.indexOf(g.x.answer));
  let e = chooseTeacher(g, g.x.reasons.indexOf(g.x.why));
  assert.ok(e.correct && e.assisted && g.clean === 0);
  g = open();
  for (let i = 0; i < 4; i++) hintTeacher(g);
  assert.equal(g.out.length, 2);
  assert.match(g.note, /Il n’en reste qu’une/);
  chooseTeacher(g, g.x.bad);
  chooseTeacher(g, g.x.options.indexOf(g.x.answer));
  e = chooseTeacher(g, g.x.reasons.indexOf(g.x.why));
  assert.ok(e.assisted && g.clean === 0);
});
test("corriger Luna enregistre une réponse par copie et respecte les leçons pas encore vues", () => {
  const s = fresh();
  for (const t of topicsOf("maths")) s.skills[t].status = "not_seen";
  assert.equal(newTeacher("maths", s.skills), null);
  s.skills.tables.status = "seen";
  const g = newTeacher("maths", s.skills);
  assert.ok(g.topics.every((t) => t === "tables"));
  for (let r = 0; r < 4; r++) {
    assert.equal(chooseTeacher(g, g.x.bad), null);
    chooseTeacher(g, g.x.options.indexOf(g.x.answer));
    if (r === 1) chooseTeacher(g, g.x.reasons.findIndex((x) => x !== g.x.why));
    const { skill, ...e } = chooseTeacher(g, g.x.reasons.indexOf(g.x.why));
    assert.equal(e.assisted, r === 1);
    record(s, skill, e);
    nextSheet(g);
  }
  assert.ok(g.finished && g.clean === 3);
  validate(s);
});
test("échauffement : trois notions vues il y a au moins deux jours, une fois par jour", () => {
  const s = fresh(), now = Date.now();
  for (const [id, days] of [["addition", 5], ["noun", 3], ["doubles", 4], ["verb", 0], ["problem", 9]]) {
    s.skills[id].status = "seen";
    record(s, id, { correct: true, assisted: false, skip: false, dimension: "production", fingerprint: id }, now - days * DAY);
  }
  const q = warmupQueue(s, now);
  assert.equal(q.length, 3);
  assert.deepEqual([...q].sort(), ["addition", "doubles", "noun"]);
  assert.equal(q[1], "noun", "français et maths alternent");
  assert.deepEqual(dailyQueue(s, now), q);
  assert.ok(warmupReady(s, now));
  assert.ok(!warmupReady(fresh(), now));
});
test("défi sans écran : annoncé, validé par le parent, un seul par jour", () => {
  const s = fresh(), first = currentChallenge(s).text;
  changeChallenge(s, 10);
  assert.notEqual(currentChallenge(s).text, first);
  assert.equal(approveChallenge(s, 11), "");
  assert.equal(setChallenge(s, "Compter les marches", 12), "");
  claimChallenge(s, 13);
  assert.equal(approveChallenge(s, 14), "offscreen:13");
  assert.ok(doneToday(s, 15) && !currentChallenge(s).custom);
  claimChallenge(s, 16);
  assert.equal(currentChallenge(s).claimed, 0);
  assert.equal(currentChallenge({ ...s, offscreen: { ...s.offscreen, n: 22 } }).text, first);
  validate(s);
  assert.throws(() => validate({ ...s, offscreen: { at: 1 } }));
});
test("défi annoncé à 18 h et validé le lendemain à 8 h : il compte pour la veille", () => {
  const s = fresh(), at = (d, h) => new Date(2027, 0, d, h).getTime(), before = structuredClone(s);
  claimChallenge(s, at(5, 18));
  // L'annonce de l'enfant seule ne donne rien.
  for (const k of ["stars", "seeds", "completed", "skills", "history", "rpg"]) assert.deepEqual(s[k], before[k]);
  assert.equal(doneToday(s, at(5, 19)), false);
  assert.ok(approveChallenge(s, at(6, 8)));
  assert.deepEqual(s.skills, before.skills);
  assert.ok(doneToday(s, at(5, 20)) && !doneToday(s, at(6, 9)));
  claimChallenge(s, at(6, 17));
  assert.ok(approveChallenge(s, at(6, 18)));
  claimChallenge(s, at(6, 19));
  assert.equal(currentChallenge(s).claimed, 0, "un seul défi par jour");
  validate(structuredClone(s));
  const old = fresh(); old.offscreen = { at: 1, n: 0, custom: "", claimed: 0, done: [{ text: "Lire", at: at(6, 8) }] };
  assert.ok(doneToday(validate(old), at(6, 9)), "ancienne entrée sans date d'annonce");
  assert.throws(() => validate({ ...fresh(), offscreen: { ...old.offscreen, done: [{ text: "Lire", at: 1, claimed: "hier" }] } }));
});
test("défi : la même annonce ou le même jour sur deux appareils ne compte qu'une fois", () => {
  const at = (h) => new Date(2027, 0, 5, h).getTime(), a = fresh();
  claimChallenge(a, at(9));
  const b = structuredClone(a), c = fresh();
  approveChallenge(a, at(10)); approveChallenge(b, at(11)); claimChallenge(c, at(12));
  for (const m of [mergeStates(a, b), mergeStates(b, a)]) assert.equal(m.offscreen.done.length, 1);
  for (const m of [mergeStates(a, c), mergeStates(c, a)]) assert.equal(m.offscreen.claimed, 0);
  c.offscreen.done = a.offscreen.done;
  assert.equal(approveChallenge(c, at(13)), "");
});
test("dictée : composer, écrire de mémoire, retenir ce qui est su", () => {
  const s = fresh();
  assert.match(saveWords(s, "ok, 1234", 5), /ne convient pas/);
  assert.equal(saveWords(s, "forêt\nl'école, forêt ; Noël", 5), "");
  assert.deepEqual(s.dictation.words, ["forêt", "l’école", "Noël"]);
  const g = newDictation(s);
  while (!g.finished) {
    if (g.round === 0) {
      const bad = g.tiles.findIndex((l) => l !== [...g.word][0]);
      for (const _ of [...g.word]) placeTile(g, g.placed.length ? g.tiles.findIndex((t, i) => !g.placed.includes(i)) : bad);
      assert.equal(g.phase, "build");
    }
    for (const l of [...g.word].slice(g.placed.length)) placeTile(g, g.tiles.findIndex((x, i) => x === l && !g.placed.includes(i)));
    assert.equal(g.phase, "write", g.word);
    if (g.round === 1) assert.equal(writeWord(g, "zzz"), null);
    if (g.round === 2) (peekWord(g), peekWord(g));
    const e = writeWord(g, g.word.toUpperCase().replace("’", "'"));
    assert.equal(e.ok, g.round === 0);
    logWord(s, e, 100 + g.round);
    nextWordIn(g);
  }
  assert.equal(wordStats(s).filter((w) => w.row).length, 1);
  validate(s);
});
test("la reprise sur un autre appareil garde mots, dictées et défis", () => {
  const a = fresh(), b = fresh();
  saveWords(a, "mer", 10);
  saveWords(b, "lune", 20);
  logWord(a, { word: "mer", ok: true }, 11);
  logWord(b, { word: "lune", ok: false }, 21);
  claimChallenge(a, 30);
  approveChallenge(a, 31);
  setChallenge(b, "Lire une page", 40);
  for (const base of [null, { ...fresh(), status: Object.fromEntries(Object.keys(a.skills).map((k) => [k, "unknown"])) }]) {
    const m = mergeStates(a, b, base);
    assert.deepEqual(m.dictation.words, ["lune"]);
    assert.equal(m.dictationLog.length, 2);
    assert.equal(m.offscreen.custom, "Lire une page");
    assert.equal(m.offscreen.done.length, 1);
  }
});
