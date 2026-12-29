// Contenus : ce qui est juste est accepté, ce qui est faux ne l'est jamais, et les phrases sont bien accordées.
import test from "node:test";
import assert from "node:assert/strict";
import { exercise, check, nearCheck, explain, normalize } from "../frontend/js/exercises.js";
import { skills } from "../frontend/js/content.js";
import { sentences, stories } from "../frontend/js/expansion.js";
import { readTime } from "../frontend/js/curriculum-core.js";
import { FAMILIES, make, judge } from "../frontend/js/discovery-bank.js";
import { marketQuestion, marketView, newMarket } from "../frontend/js/market.js";
import { wordQuestion, newWordGame } from "../frontend/js/word-workshop.js";
import { slipOf } from "../frontend/js/slips.js";
import { fresh } from "../frontend/js/core.js";
import { books, chapters, CHAPTER_COUNT } from "../frontend/js/story-data.js";
import { storyTeaser } from "../frontend/js/story-ui.js";

const yes = (q, v) => check(q, v) || nearCheck(q, v);
// « 1 pièces » : jamais ; « 1 fois », « 1 mois » et « 1 bras » sont justes.
const WRONG_ONE = /(?<![\d,])1 (?!fois\b|mois\b|bras\b)[a-zàâçéèêëîïôûùü]+[sx]\b/;
const clean = (t) => String(t).replace(/<[^>]*>/g, " ");
function find(id, ok, options = {}) {
  for (let seed = 1; seed < 6000; seed++)
    for (const tier of [1, 2, 0]) for (const turn of [1, 2, 0]) {
      const q = exercise(id, seed, 2, turn, false, tier, options);
      if (ok(q)) return q;
    }
  assert.fail(`${id} : question introuvable`);
}
const typed = (id, answer, more = () => true) => find(id, (q) => q.type === "input" && q.answer === answer && more(q));

test("toutes les notions : bonne réponse acceptée, propositions fausses refusées, phrases accordées et courtes", () => {
  for (const { id } of skills)
    for (let tier = 0; tier < 5; tier++)
      for (let seed = 1; seed < 260; seed++)
        for (let turn = 0; turn < 3; turn++) {
          const q = exercise(id, seed, 1 + (seed % 4), turn, seed % 9 === 0, tier, { person: seed % 4 }),
            at = `${id} · graine ${seed} · tour ${turn} · palier ${tier} · ${q.prompt}`;
          assert.ok(check(q, q.answer), at);
          for (const a of q.accepted || []) assert.ok(check(q, a), `${at} : ${a}`);
          assert.ok(q.prompt.length <= 140, `${at} (${q.prompt.length})`);
          assert.equal(new Set(q.options.map(normalize)).size, q.options.length, at);
          for (const o of q.options) if (o !== q.answer) assert.ok(!yes(q, o), `${at} accepte ${o}`);
          for (const x of q.confusable || []) assert.ok(!yes(q, x), `${at} accepte ${x}`);
          for (const t of [q.prompt, q.hint, q.passage, explain(q, "zzz").why, explain(q, q.options.find((o) => o !== q.answer) ?? "1").slip])
            assert.doesNotMatch(clean(t ?? ""), WRONG_ONE, at);
        }
});
test("au moins 20 énoncés par notion, sauf les listes fermées", () => {
  const closed = { seasons: 16, english_days: 14 };
  for (const { id } of skills) {
    const f = new Set();
    for (let seed = 1; seed < 500; seed++) for (let t = 0; t < 6; t++) f.add(exercise(id, seed * 7919, 1, t).fingerprint);
    assert.ok(f.size >= (closed[id] ?? 20), `${id} : ${f.size}`);
  }
});
test("conjugaison : la terminaison d'une autre personne est refusée", () => {
  const futur = (f) => typed("futur", f);
  for (const [want, got] of [["chanterons", "chanteront"], ["chantera", "chanterai"], ["chanteras", "chantera"], ["serez", "serai"]]) assert.ok(!yes(futur(want), got), `${got} pour ${want}`);
  assert.ok(yes(futur("chantera"), "elle chantera") && yes(typed("futur", "aurai"), "j'aurai"));
  for (const [want, got] of [["vas", "vais"], ["fait", "fais"], ["dites", "disez"], ["viennent", "vienent"]]) assert.ok(!yes(typed("irregular", want), got), `${got} pour ${want}`);
  assert.ok(yes(typed("irregular", "va"), "il va"));
  assert.match(typed("futur", "aurai").prompt, /Demain, j’…/);
  for (let s = 0; s < 80; s++) for (const id of ["futur", "passe_compose"]) assert.doesNotMatch(exercise(id, s, 2, 1).prompt, /, (Je|Tu|Il|Nous|Vous|Ils)\b|\bje… \(avoir/);
});
test("féminin et pluriel : le mot recopié est refusé, l'article et l'accent oublié passent", () => {
  assert.ok(!yes(typed("gender", "amie"), "ami"));
  assert.ok(yes(typed("gender", "amie"), "une amie") && yes(typed("gender", "sœur"), "soeur"));
  for (const got of ["chevau", "chevals", "cheval"]) assert.ok(!yes(typed("plural_al", "chevaux"), got), got);
  for (const got of ["chevaux", "château", "châteaus"]) assert.ok(!yes(typed("plural", "châteaux"), got), got);
  assert.ok(yes(typed("plural", "châteaux"), "des chateaux") && !yes(typed("plural", "chats"), "un chat"));
});
test("anglais et calendrier : un autre mot de la liste n'est jamais une faute d'orthographe", () => {
  const en = (id, want, ok, no) => { const q = typed(id, want); for (const v of ok) assert.ok(yes(q, v), `${v} = ${want}`); for (const v of no) assert.ok(!yes(q, v), `${v} ≠ ${want}`); };
  en("english_days", "Tuesday", ["tuesday", "Tusday"], ["Thursday", "mardi"]);
  en("english_days", "Saturday", ["Saturdai"], ["Sunday"]);
  en("english_family", "grandfather", ["grandpa", "grandfather"], ["grandmother", "grand-père"]);
  en("english_family", "mother", ["mum", "Mom"], ["father", "mère"]);
  en("english_body", "head", ["hed"], ["ear", "hand", "hair"]);
  en("english_greetings", "no", ["No"], ["non", "not"]);
  en("english_greetings", "hello", ["hi", "Hello !"], ["bonjour", "goodbye"]);
  en("english_greetings", "goodbye", ["bye"], ["good night"]);
  en("english_food", "chocolate", ["chocolatte"], ["chocolat"]);
  const day = typed("calendar", "mardi");
  assert.ok(yes(day, "mardy"));
  for (const v of ["mars", "mai", "mercredi", "samedi"]) assert.ok(!yes(day, v), v);
});
test("notions à plusieurs réponses justes : posées en choix", () => {
  for (const id of ["noun_types", "sounds", "synonyms", "antonyms", "word_family"])
    for (let seed = 0; seed < 60; seed++) for (let t = 0; t < 6; t++) {
      const q = exercise(id, seed, 2, t);
      assert.deepEqual([q.type, q.dimension], ["choice", "recognition"]);
      assert.ok(q.options.length === 3);
    }
});
test("unités et grands nombres : toutes les écritures justes", () => {
  const cm = typed("length", "cm"), km = typed("length", "km"), kg = typed("mass_cap", "kg"), two = typed("mass_cap", "2000");
  for (const v of ["cm", "CM", "centimètre", "centimètres", "centimetres"]) assert.ok(yes(cm, v), v);
  for (const v of ["km", "m", "mètre", "millimètre", "kg"]) assert.ok(!yes(cm, v), v);
  assert.ok(yes(km, "kilomètres") && yes(kg, "kilos") && !yes(kg, "gramme") && !yes(kg, "kilomètre"));
  for (const v of ["2000", "2 000", "2\u202f000", "2 000 g", "2000 grammes"]) assert.ok(yes(two, v), v);
  for (const v of ["200", "20 000", "2 00"]) assert.ok(!yes(two, v), v);
});
test("heures : chiffres, lettres, demie, midi et minuit", () => {
  const at = (h, half) => typed("clock", `${h}h${half ? "30" : ""}`);
  for (const v of ["1h", "1 h", "1 heure", "une heure", "13h", "13 heures", "1:00", "1"]) assert.ok(yes(at(1), v), v);
  for (const v of ["4h30", "4h 30", "4 h 30", "4 heures 30", "quatre heures et demie", "16h30", "Il est 4 heures et demie."]) assert.ok(yes(at(4, true), v), v);
  for (const v of ["12h", "midi", "minuit", "0h"]) assert.ok(yes(at(12), v), v);
  for (const v of ["midi et demi", "12 heures et demie", "minuit et demi"]) assert.ok(yes(at(12, true), v), v);
  for (const v of ["4h", "5h30", "6h20", "430", "quatre", "demie"]) assert.ok(!yes(at(4, true), v), v);
  assert.equal(readTime("25h"), null);
  assert.equal(readTime("99"), null);
  const later = find("duration", (q) => q.type === "input" && q.time && /Quelle heure/.test(q.prompt));
  assert.ok(yes(later, later.answer.replace("h", " heures")));
});
test("apostrophes, formes avec article, lecture reformulée", () => {
  assert.equal(normalize("L'été"), normalize("l’été"));
  const square = typed("shapes", "carré");
  for (const v of ["un carré", "carre", "un carre", "le carré"]) assert.ok(yes(square, v), v);
  assert.ok(!yes(square, "un rectangle"));
  const read = (re) => find("reading", (q) => q.type === "input" && re.test(q.passage));
  for (const v of ["clé", "la clé", "cle", "Elle cache une clé."]) assert.ok(yes(read(/Lina cache/), v), v);
  for (const v of ["il pleut", "Parce qu'il pleut", "pour rester au sec"]) assert.ok(yes(read(/Il pleut dans/), v), v);
  assert.ok(!yes(read(/livre bleu/), "vert") && !yes(read(/Lina cache/), "un pot"));
});
test("monnaie et numération : l'explication reprend les bons nombres", () => {
  const q = { skill: "money", prompt: "Tu as 7 pièces de 2 euros et 6 pièces de 1 euro. Combien d’euros as-tu ?", answer: "20", type: "input" };
  assert.match(explain(q, "3").why, /6 pièces de 1 euro : 14 \+ 6 = 20/);
  assert.match(explain(q, "13").slip, /compté chaque pièce/);
  assert.match(explain({ skill: "number", prompt: "1 dizaine et 4 unités : quel nombre ?", answer: "14" }, "3").why, /^1 dizaine, cela fait 10/);
});
test("multiplication et tables : 3 × 4 se lit partout « 3 fois 4 »", () => {
  for (let s = 1; s < 300; s++) for (let t = 0; t < 3; t++) for (let tier = 0; tier < 3; tier++) {
    const q = exercise("tables", s, 2, t, false, tier), m = q.prompt.match(/font (\d+) × (\d+)/);
    if (!m) { assert.match(q.prompt, /^… × \d+ = \d+/); continue; }
    assert.ok(q.hint.startsWith(`${m[1]} × ${m[2]}, c’est ${m[1]} fois ${m[2]}.`), q.hint);
    assert.equal(q.hint.match(/ : ([\d, ]+)/)[1].split(",").length, Number(m[1]));
  }
  assert.match(slipOf({ skill: "tables", prompt: "Combien font 3 × 4 ?", answer: "7", expected: "12" }).tip, /3 × 4 = 4 \+ 4 \+ 4/);
});
test("ajouter ou enlever 10, 100, 9 : le conseil parle du bon calcul", () => {
  const tip = (p, answer, expected) => slipOf({ skill: "mental10", prompt: `Combien font ${p} ?`, answer, expected }).tip;
  assert.doesNotMatch(tip("34 + 10", "45", "44"), /9/);
  assert.doesNotMatch(tip("450 − 100", "351", "350"), /9/);
  assert.match(tip("34 + 9", "44", "43"), /ajouter 10 puis enlever 1/);
  assert.match(tip("34 − 9", "24", "25"), /enlever 10 puis ajouter 1/);
  for (let s = 0; s < 900; s++) {
    const q = exercise("mental10", s, 2, 1, false, s % 3), [, a, op, b] = q.prompt.match(/(\d+) ([+−]) (\d+)/);
    assert.equal(Number(q.answer), op === "+" ? +a + +b : a - b);
  }
});
test("problèmes à deux étapes : les personnages sont bien accordés", () => {
  const male = /^(Safran|Brindille|Épine|Braise) /;
  for (let s = 0; s < 1500; s++) {
    const q = exercise("problem2", s, 2, s % 3, false, s % 3), p = q.prompt, n = p.match(/\d+/g).map(Number);
    if (/Rose/.test(p)) assert.equal(/Elles en offrent/.test(p), !/Safran|Brindille|Épine|Braise/.test(p), p);
    else if (!/paniers/.test(p)) assert.equal(/\. Il /.test(p), male.test(p), p);
    const want = /paniers/.test(p) ? n[0] * n[1] + n[2] : /perd/.test(p) ? n[0] - n[1] + n[2] : n[0] + n[1] - n[2];
    assert.equal(Number(q.answer), want, p);
  }
});
test("sujet : la question est au singulier ; douze premières phrases conservées pour une question en pause", () => {
  for (let s = 0; s < 24; s++) {
    const q = exercise("subject", s, 2, 1);
    assert.match(q.hint, new RegExp(`Qui est-ce qui ${sentences[s][2].slice(0, -1)} \\?`));
    assert.equal(exercise("subject", s, 2, 1, false, 1, { oldBank: true }).answer, sentences[s % 12][0]);
  }
  assert.equal(stories.every((s) => Array.isArray(s[4])), true);
});
test("axes multiples réservés au palier 2 ; durées calculées", () => {
  const hard = (tier) => Array.from({ length: 200 }, (_, s) => exercise("symmetry", s, 2, 0, false, tier).prompt).some((p) => /horizontal|combien d’axes/.test(p));
  assert.deepEqual([0, 1, 2].map(hard), [false, false, true]);
  for (let s = 0; s < 600; s++) {
    const q = exercise("duration", s, 2, 1), n = q.prompt.match(/\d+/g)?.map(Number);
    if (/finit à/.test(q.prompt)) assert.equal(Number(q.answer), n[1] - n[0]);
    if (/On marche/.test(q.prompt)) assert.equal(Number(q.answer), n[0] + n[1]);
    if (/Un gâteau cuit/.test(q.prompt)) assert.equal(Number(q.answer), n[0] - n[1]);
  }
});
test("banques : aucun mot déplacé, aucune réponse recopiée dans la question", () => {
  const banks = "body health animals_groups diet plants habitats growth matter electricity materials past space_loc sky environment france emc_rules emc_respect emc_feelings emc_safety emc_rights sounds word_family gender".split(" ");
  for (const id of banks) for (let s = 0; s < 40; s++) {
    const q = exercise(id, s, 2, 0);
    assert.doesNotMatch([q.prompt, q.hint, ...q.options].join(" "), /\bgarce\b|\bbattus\b/i);
    const core = normalize(q.answer).replace(/^(le |la |les |l'|un |une |du |de la |des |en )/, "");
    if (core.length > 3 && !/ ou un| ou le| ou une| : \d/.test(q.prompt)) assert.ok(!normalize(q.prompt).includes(core), `${id} : ${q.prompt} → ${q.answer}`);
  }
});
test("bilan de découverte : le groupe recopié n'est pas le nom, un bout du sujet n'est pas le sujet", () => {
  for (const id of ["noun-write", "subj-write"]) FAMILIES[id].variants.forEach((v, i) => {
    const q = make(id, i, 0);
    assert.ok(judge(q, q.answer));
    assert.ok(!judge(q, q.prompt.match(/« (.*?) »/)[1]));
    if (id === "subj-write") assert.ok(!judge(q, q.answer.split(" ").at(-1)));
  });
});
test("marché, atelier des mots et Grand Livre : accords et annonces justes", () => {
  for (let stage = 0; stage < 4; stage++) for (let level = 0; level < 3; level++) for (let step = 0; step < 3; step++) for (let attempt = 0; attempt < 4; attempt++) {
    const m = { ...newMarket(stage, level), step, attempt, started: true, draft: [1, 1, 1, 0] }, q = marketQuestion(m);
    assert.doesNotMatch(`${q.prompt} ${q.hint} ${marketView({ ...fresh(), market: m })}`, /(?<![\d,])1 (pièces|euros|pommes)\b|\(s\)/);
  }
  for (let p = 0; p < 3; p++) for (let index = 0; index < 4; index++) {
    const q = wordQuestion({ ...newWordGame("adjective", p), index }), noun = q.prompt.match(/« (.*) »/)[1];
    assert.match(q.hint, /[sx]$/.test(noun) ? /comment sont «/ : /comment est «/);
  }
  assert.ok(storyTeaser(fresh()).includes(`${CHAPTER_COUNT} chapitres`));
  assert.equal(CHAPTER_COUNT, 160);
  for (const b of books.slice(0, 7)) assert.doesNotMatch(b.end, /est complet|dernière page/);
  for (const c of chapters.slice(0, 159)) assert.doesNotMatch(c.title + c.text, /dernière page|Livre est complet/);
  const known = new Set(["colors", "animals"].flatMap((id) => Array.from({ length: 40 }, (_, s) => exercise(id, s, 1, 0).audio)));
  for (const w of ["fish", "bird", "crab", "orange", "pink", "purple", "yellow", "blue", "green"]) assert.ok(known.has(w), w);
});
test("ranger les nombres : dans le bon sens, avec toutes les ponctuations", () => {
  for (let s = 0; s < 400; s++) {
    const q = exercise("order", s, 2, 1, false, s % 3), n = q.prompt.split(" : ")[1].match(/\d+/g).map(Number);
    n.sort((a, b) => (/du plus petit au/.test(q.prompt) ? a - b : b - a));
    assert.equal(q.answer, n.join(", "), q.prompt);
    for (const sep of [" ", ", ", ",", " ; ", " - "]) assert.ok(check(q, n.join(sep)));
    assert.ok(!check(q, [...n].reverse().join(" ")));
  }
});
