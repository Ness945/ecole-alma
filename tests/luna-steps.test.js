import test from "node:test";
import assert from "node:assert/strict";
import { skills } from "../frontend/js/content.js";
import { exercise } from "../frontend/js/exercises.js";
import { lunaSteps, newCoaching, tryStep } from "../frontend/js/luna-steps.js";
const q = (skill, prompt, answer, hint = "") => ({ skill, prompt, answer, hint });
test("38 + 14 : la dizaine fabriquée est une étape", () => {
  const asks = lunaSteps(q("add_carry", "Combien font 38 + 14 ?", "52"));
  assert.match(asks[0].ask, /8 \+ 4/);
  assert.equal(asks[0].answer, "12");
  assert.match(asks[1].ask, /fabriquer une dizaine/);
  assert.equal(asks[2].answer, "5");
  assert.equal(asks.at(-1).answer, "52");
});
test("52 − 17 : un échange, jamais une soustraction retournée", () => {
  const s = lunaSteps(q("sub_borrow", "Combien font 52 − 17 ?", "35"));
  assert.match(s[0].answer, /échange/);
  assert.deepEqual(s.slice(1).map((x) => x.answer), ["12", "5", "4", "3", "35"]);
});
test("toutes les étapes sont bien formées et finissent par la bonne réponse", () => {
  let n = 0;
  for (const { id } of skills)
    for (let i = 1; i < 60; i++) {
      const x = exercise(id, i * 7919, i % 4, i % 3, false, i % 5), list = lunaSteps(x);
      if (!list) continue;
      n++;
      assert.ok(list.length <= 9, `${id} : trop d'étapes`);
      assert.equal(list.at(-1).answer.toLowerCase(), String(x.answer).toLowerCase());
      for (const s of list) {
        assert.ok(s.options.includes(s.answer) && new Set(s.options).size === s.options.length && s.why, `${id} : ${s.ask}`);
        const m = s.ask.match(/^(?:Maintenant, |Et maintenant, )?(\d+) ([+−]) (\d+) \?$/);
        if (m) assert.equal(Number(s.answer), m[2] === "+" ? +m[1] + +m[3] : m[1] - m[3]);
      }
    }
  assert.ok(n > 800, String(n));
  assert.equal(lunaSteps(q("reading", "Que fait Luna ?", "elle observe")), null);
});
test("une erreur laisse réessayer, la deuxième donne l'étape", () => {
  const c = newCoaching("k", q("add_carry", "Combien font 38 + 14 ?", "52"));
  const [x, y] = c.list[0].options.filter((o) => o !== c.list[0].answer);
  tryStep(c, x);
  assert.equal(c.at, 0);
  tryStep(c, y);
  assert.equal(c.at, 1);
  assert.match(c.note, /12/);
  while (!c.done) tryStep(c, c.list[c.at].answer);
});
const calc = (a, op, b) => q(op === "+" ? "addition" : "subtract", `Combien font ${a} ${op} ${b} ?`, String(op === "+" ? a + b : a - b));
// Refait le raisonnement annoncé : chaque petite question est recalculée à part.
function checkStep(s, where) {
  const m = s.ask.match(/(?:font|:|,|réunis|continue\.|premier) *(\d+(?: [+−×] \d+)+)(, avec la \S+ que tu as fabriquée)? \?$/) || s.ask.match(/^(\d+(?: [+−×] \d+)+)() \?$/);
  if (m) {
    const [x, ...rest] = m[1].split(" ");
    let r = Number(x);
    for (let i = 0; i < rest.length; i += 2) r = rest[i] === "+" ? r + +rest[i + 1] : rest[i] === "−" ? r - rest[i + 1] : r * rest[i + 1];
    assert.equal(Number(s.answer), r + (m[2] ? 1 : 0), `${where} : ${s.ask}`);
  }
  for (const [, x, op, y, z, t] of s.why.matchAll(/(?<![+−×] |\d)(\d+) ([+−×]) (\d+)(?: \+ (1))? = (\d+)/g))
    assert.equal(Number(t), (op === "+" ? +x + +y : op === "−" ? x - y : x * y) + Number(z ?? 0), `${where} : ${s.why}`);
  const named = s.ask.match(/^(.*) : quel nombre est-ce \?$/)?.[1].replace(/^Alors, /, "");
  if (named) assert.equal(Number(s.answer), [...named.matchAll(/(\d+) (centaine|dizaine|unité)/g)].reduce((t, [, k, w]) => t + k * { centaine: 100, dizaine: 10, unité: 1 }[w], 0), where);
}
test("16 + 10 répondu 27 : les unités d’abord, puis les dizaines", () => {
  const s = lunaSteps(calc(16, "+", 10));
  assert.match(s[0].ask, /^Regarde les unités\. Combien font 6 \+ 0/);
  assert.match(s[1].ask, /^Maintenant, regarde les dizaines/);
  assert.deepEqual(s.map((x) => x.answer), ["6", "2", "26"]);
  assert.match(lunaSteps(calc(47, "−", 10))[0].ask, /^Regarde les unités/);
  assert.match(lunaSteps(calc(30, "+", 20))[0].ask, /^Il n’y a pas d’unités à calculer\. Regarde les dizaines/);
});
test("toutes les additions et soustractions jusqu’à 120, et une grille jusqu’à 999, sont exactes", () => {
  let n = 0;
  const pairs = [];
  for (let a = 1; a <= 120; a++) for (let b = 1; b <= 120; b++) pairs.push([a, b]);
  for (let a = 100; a < 1000; a += 7) for (let b = 1; b < 1000; b += 13) pairs.push([a, b]);
  for (const [a, b] of pairs) for (const op of ["+", "−"]) {
    if (op === "−" ? b > a : a + b > 999) continue;
    const list = lunaSteps(calc(a, op, b)), where = `${a} ${op} ${b}`;
    if (!list) { assert.ok(Math.max(a, b) <= 10 || a === b, where); continue; }
    n++;
    assert.ok(list.length <= 9, where);
    list.forEach((s) => checkStep(s, where));
    // Jamais « Maintenant » au début, jamais les dizaines avant les unités.
    assert.doesNotMatch(list[0].ask, /^Maintenant/, where);
    const places = list.map((s) => s.ask.match(/(?:[Rr]egarde les|^Les) (unités|dizaines|centaines)/)?.[1]).filter(Boolean).map((w) => ["unités", "dizaines", "centaines"].indexOf(w));
    assert.deepEqual(places, [...new Set(places)].sort(), where);
    // La réponse finale n'est pas donnée dans la première question.
    if (![a, b].includes(Number(list.at(-1).answer)) && a > 19) assert.ok(!(list[0].ask.match(/\d+/g) || []).includes(list.at(-1).answer) || Number(list.at(-1).answer) < 10, where);
  }
  assert.ok(n > 30000, String(n));
});
test("échanges : centaine ouverte par-dessus un zéro, second échange, changement de centaine", () => {
  assert.match(lunaSteps(calc(103, "−", 7))[1].answer, /Une centaine/);
  assert.deepEqual(lunaSteps(calc(203, "−", 47)).slice(-3).map((s) => s.answer), ["9", "5", "156"]);
  assert.match(lunaSteps(calc(312, "−", 45)).map((s) => s.ask).join(), /encore un échange/);
  assert.match(lunaSteps(calc(95, "+", 7)).map((s) => s.why).join(), /10 dizaines, c’est 1 centaine/);
  assert.deepEqual(lunaSteps(calc(195, "+", 10)).map((s) => s.answer).slice(-2), ["2", "205"]);
});
test("le chiffre faux est toujours retravaillé : unités, dizaines ou centaines", () => {
  for (const [a, op, b] of [[38, "+", 14], [16, "+", 10], [52, "−", 17], [95, "+", 7], [103, "−", 7], [278, "+", 346], [60, "+", 50], [47, "−", 10], [203, "−", 47]]) {
    const r = op === "+" ? a + b : a - b, text = lunaSteps(calc(a, op, b)).map((s) => s.ask).join(" ");
    for (const wrong of [r + 1, r - 1, r + 10, r - 10]) {
      const [x, y] = [r, wrong].map((v) => String(v).padStart(3, "0")), at = [2, 1].find((i) => x[i] !== y[i]);
      assert.match(text, at === 2 ? /unité/ : /dizaine/, `${a} ${op} ${b} répondu ${wrong}`);
    }
  }
});
test("les notions nouvelles ont leurs étapes, chacune recalculée", () => {
  const need = "addition subtract add_carry sub_borrow multiplication tables sharing money complements doubles halves order neighbors evenodd clock duration number hundreds etre avoir agreement plural gender compare count_step problem problem2".split(" ");
  for (const id of need) {
    let n = 0;
    for (let i = 1; i < 300; i++) {
      const x = exercise(id, i * 7919, i % 4, i % 4, false, i % 3, { person: i % 4 }), list = lunaSteps(x);
      if (!list) continue;
      n++;
      list.forEach((s) => checkStep(s, `${id} : ${x.prompt}`));
      const first = list[0].ask.toLowerCase().match(/[\p{L}\d-]+/gu), final = String(x.answer).toLowerCase();
      if (!/[ ,]/.test(final) && final.length > 1 && !x.prompt.toLowerCase().match(/[\p{L}\d-]+/gu).includes(final)) assert.ok(!first.includes(final), `${id} : réponse donnée d’emblée, ${list[0].ask}`);
    }
    assert.ok(n > 30, `${id} : ${n}`);
  }
});
test("exemples précis par notion", () => {
  const answers = (...a) => lunaSteps(q(...a))?.map((s) => s.answer);
  assert.deepEqual(answers("tables", "3 × … = 15. Quel nombre manque ?", "5"), ["6", "9", "3", "5"]);
  assert.deepEqual(answers("tables", "Combien font 3 × 4 ?", "12"), ["8", "4", "12"]);
  assert.match(lunaSteps(q("tables", "Combien font 3 × 4 ?", "12"))[0].ask, /3 groupes de 4/);
  assert.match(lunaSteps(q("multiplication", "Combien font 3 × 4 ?", "12")).at(-1).why, /4 × 3 donne le même résultat/);
  assert.deepEqual(answers("money", "Un carnet coûte 7 euros. Tu donnes 20 euros. Combien d’euros doit-on te rendre ?", "13"), ["Ce qui dépasse le prix", "3", "10", "13"]);
  assert.deepEqual(answers("order", "Range ces nombres du plus grand au plus petit : 16 ; 15 ; 46.", "46, 16, 15"), ["46", "16", "46, 16, 15"]);
  assert.deepEqual(answers("neighbors", "Quel nombre vient juste après 109 ?", "110"), ["J’ajoute 1", "10", "110"]);
  assert.deepEqual(answers("evenodd", "Le nombre 47 est-il pair ou impair ?", "impair"), ["7", "Non", "impair"]);
  assert.deepEqual(answers("hundreds", "3 centaines, 0 dizaine et 5 unités : quel nombre ?", "305"), ["300", "0", "305"]);
  assert.deepEqual(answers("duration", "Il est 6h. Quelle heure sera-t-il dans 3 heures ?", "9h"), ["J’avance de 3 heures", "7h", "9h"]);
  assert.deepEqual(answers("plural", "Écris au pluriel : « cheval ».", "chevaux").at(-1), "chevaux");
  assert.deepEqual(answers("etre", "Complète avec le verbe « être » au présent. Lina et Léo … en retard.", "sont", "Tu peux remplacer « Lina et Léo » par « ils ».").slice(0, 1), ["ils"]);
  const clock = lunaSteps({ skill: "clock", prompt: "Quelle heure indique cette horloge ?", visual: "<svg/>", answer: "12h30" });
  assert.deepEqual(clock.map((s) => s.answer), ["Sur le 6", "30 minutes", "Entre 12 et 1", "12h30"]);
});
test("énoncé ambigu ou irrégulier : aucune étape plutôt qu’une étape fausse", () => {
  for (const x of [
    q("addition", "Combien font 3 + 4 + 5 ?", "12"), q("addition", "Combien font 16 + 10 ?", "27"), q("subtract", "Combien font 5 − 9 ?", "4"),
    q("tables", "… × 3 = 15. Quel nombre manque ?", "5"), q("sharing", "On partage 13 pommes entre 4 enfants. Combien chacun ?", "3"),
    q("plural", "Écris au pluriel : « pneu ».", "pneus"), q("plural", "Écris au pluriel : « travail ».", "travaux"), q("gender", "Quel est le féminin de « roi » ?", "reine"),
    q("agreement", "Complète : la … porte. Utilise le mot « rouge » en l’accordant.", "rouge"), q("order", "Range ces nombres : 3 ; 8 ; 5.", "3, 5, 8"),
    q("neighbors", "Quels nombres sont avant et après 12 ?", "11"), q("clock", "Quelle heure est-il ?", "4h"), q("compare", "Compare 12 et 15.", "15"),
    q("money", "Un livre coûte 8 euros, un stylo 3 euros. Tu donnes 20 euros. Combien d’euros doit-on te rendre ?", "9"), q("number", "Construis 14 avec les dizaines et les unités.", "14"),
  ]) assert.equal(lunaSteps(x), null, x.prompt);
});
