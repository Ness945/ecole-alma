import test from "node:test";
import assert from "node:assert/strict";
import { exercise, explain } from "../frontend/js/exercises.js";
import { confusion, conjugation, lunaShows } from "../frontend/js/luna-shows.js";
import { coach } from "../frontend/js/manipulation.js";
import { skills } from "../frontend/js/content.js";
const DRAWN = "addition subtract add_carry sub_borrow number multiplication problem problem2 noun determiner adjective agreement seasons hundreds compare complements doubles halves money verb subject present_er etre avoir calendar count_step neighbors order evenodd mental10 tables sharing homophones futur passe_compose irregular alphabet".split(" ");
function* all(id) {
  for (let t = 0; t < 5; t++) for (let i = 1; i < 90; i++) yield exercise(id, i * 7919, 1 + (i % 4), i % 4, i % 5 === 0, t, { person: i % 6, written: i % 2 === 0 });
}
const text = (h) => h.replace(/<[^>]*>/g, " ");
test("les 37 notions illustrées le sont toujours, et le dessin contient la bonne réponse", () => {
  for (const { id } of skills) for (const q of all(id)) {
    const html = lunaShows(q);
    assert.doesNotMatch(html, /undefined|NaN|\[object/);
    if (!DRAWN.includes(id) || q.type === "blocks") continue;
    assert.ok(html, `${id} : ${q.prompt}`);
    const seen = text(html).replace(/\s+/g, " ").toLowerCase();
    for (const part of String(q.answer).toLowerCase().split(/, | (?=\d)/))
      assert.ok(seen.includes(part) || ["number", "hundreds", "mental10"].includes(id) && seen.replace(/ /g, "").includes(part), `${id} : ${q.prompt} → ${q.answer} / ${seen}`);
  }
});
test("groupes : le nombre de points dessinés est le résultat", () => {
  for (const id of ["multiplication", "tables", "doubles", "sharing", "halves", "complements"]) for (const q of all(id)) {
    const html = lunaShows(q);
    if (html.includes("show-bars")) continue;
    const n = q.prompt.match(/\d+/g).map(Number), a = Number(q.answer),
      total = ["sharing", "halves"].includes(id) ? n[0] : id === "complements" || /…/.test(q.prompt) ? n[1] : a;
    assert.equal((html.match(/<i/g) || []).length, total, q.prompt);
  }
});
test("conjugaison : la bonne ligne, et la confusion de personne nommée", () => {
  for (const id of ["present_er", "etre", "avoir", "futur", "passe_compose", "irregular"]) for (const q of all(id)) {
    const c = conjugation(q);
    assert.ok(c && c.forms[c.row] === q.answer, `${id} ${q.prompt}`);
    const other = c.forms.find((f) => f !== q.answer);
    assert.match(confusion(q, other), /va avec/);
    assert.equal(confusion(q, q.answer), "");
  }
});
test("confusions fréquentes reconnues", () => {
  const first = (id, re) => { for (const q of all(id)) if (re.test(q.prompt)) return q; };
  const noun = first("noun", /les petits/);
  assert.match(confusion(noun, "petits"), /l’adjectif/);
  const cmp = first("compare", /plus grand/), n = cmp.prompt.match(/\d+/g).map(Number);
  assert.match(confusion(cmp, String(Math.min(...n))), /plus petit/);
  const cal = first("calendar", /jour vient avant mercredi/);
  assert.match(confusion(cal, "jeudi"), /autre sens/);
  const verb = first("verb", /./);
  assert.match(confusion(verb, verb.prompt.match(/« (.*?) /)[1]), /qui fait l’action/);
  assert.match(explain(noun, "petits").slip, /l’adjectif/);
  for (const { id } of skills) for (const q of all(id)) for (const v of ["", "zzz", "12", ...(q.options ?? [])]) assert.doesNotMatch(confusion(q, v), /undefined|NaN/);
});
test("énoncé inconnu : aucun dessin plutôt qu'un dessin faux", () => {
  assert.equal(lunaShows({ skill: "multiplication", prompt: "Raconte 3 histoires et 4 blagues", answer: "7" }), "");
  assert.equal(lunaShows({ skill: "number", prompt: "x", answer: "abc" }), "");
  assert.equal(lunaShows({ skill: "noun" }), "");
});
test("additions et soustractions en cubes : le dessin a le bon compte, sans centaine sous 100", () => {
  const value = (h) => [["plate", 100], ["bar", 10], ["cube", 1]].reduce((t, [k, v]) => t + v * ((h.match(new RegExp(`class="${k}"`, "g")) || []).length), 0);
  for (let a = 1; a < 100; a++) for (let b = 1; b < 100; b++) for (const op of ["+", "−"]) {
    if (op === "−" && b > a) continue;
    const r = op === "+" ? a + b : a - b, html = lunaShows({ skill: op === "+" ? "addition" : "subtract", prompt: `Combien font ${a} ${op} ${b} ?`, answer: String(r) });
    assert.ok(html, `${a} ${op} ${b}`);
    assert.equal(value(op === "+" ? html : html.replace(/<i class="\w+ gone"><\/i>/g, "")), r, `${a} ${op} ${b}`);
    if (r < 100) assert.doesNotMatch(html, /centaine|plate/);
    assert.ok(text(html).split(/\s+/).length < 40, text(html));
  }
});
test("3 × 4, c’est 3 groupes de 4 partout, et 4 × 3 donne pareil", () => {
  for (const skill of ["tables", "multiplication"]) {
    const html = lunaShows({ skill, prompt: "Combien font 3 × 4 ?", answer: "12" });
    assert.equal((html.match(/class="dots"/g) || []).length, 3);
    assert.match(text(html), /3 groupes de 4/);
  }
  assert.match(lunaShows({ skill: "tables", prompt: "Combien font 3 × 4 ?", answer: "12" }), /4 × 3 donne le même résultat/);
});
test("sujet nommé : « Lina chante » se conjugue avec elle, jamais avec je", () => {
  const q = { skill: "present_er", prompt: "Complète avec le verbe « chanter » au présent. Lina … une chanson.", answer: "chante", hint: "Tu peux remplacer « Lina » par « elle ». Dans « chanter », remplace -er par -e." };
  assert.equal(conjugation(q).row, 2);
  assert.match(confusion(q, "chantent"), /Ici, on parle de « il, elle, on »/);
  const g = { skill: "present_er", prompt: "Choisis la bonne forme de « manger » au présent. Nous … une pomme.", answer: "mangeons", hint: "Dans « manger », remplace -er par -eons." };
  assert.equal(conjugation(g).forms[3], "mangeons");
  assert.equal(conjugation({ skill: "present_er", prompt: "Il … son chien.", answer: "appelle", hint: "Dans « appeler », remplace" }), null);
});
test("les cubes de Luna : repliés, sans centaine ni plaque sous 100", () => {
  const show = (a, op, b) => coach({ session: { feedback: "x", answered: true }, history: [{ skill: "addition", correct: false }] }, { skill: "addition", prompt: `Combien font ${a} ${op} ${b} ?` });
  assert.match(show(38, "+", 14), /^<details class="luna-cubes"><summary>/);
  assert.match(show(38, "+", 14), /data-big="false"/);
  for (const [a, op, b] of [[38, "+", 14], [52, "−", 17]]) assert.doesNotMatch(show(a, op, b), /plaque|centaine/);
  assert.match(show(60, "+", 50), /data-big="true".*plaque/s);
  assert.match(show(203, "−", 47), /plaque/);
});
