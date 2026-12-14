import test from "node:test";
import assert from "node:assert/strict";
import { check, exercise, explain, selectExercise } from "../frontend/js/exercises.js";

const skills = ["present_er", "etre", "avoir"];
const persons = [0, 1, 2, 3];
const pronouns = [/ (Je |J’)…/, / Tu …/, / (Il|Elle) …/, / (Ils|Elles) …/];

test("Présent CE1 : les quatre personnes, avec les bonnes formes et sans nous ni vous", () => {
  for (const id of skills) {
    const seen = new Set();
    for (let seed = 0; seed < 120; seed++) {
      const q = exercise(id, seed, 2, 1);
      seen.add(q.person);
      assert.match(q.prompt, pronouns[q.person]);
      assert.doesNotMatch(q.prompt + q.hint, /\b(nous|vous)\b/i);
      const inf = q.prompt.match(/« (.+?) »/)[1];
      const forms = {
        present_er: ["e", "es", "e", "ent"].map((end) => inf.slice(0, -2) + end),
        etre: ["suis", "es", "est", "sont"],
        avoir: ["ai", "as", "a", "ont"],
      }[id];
      assert.equal(q.answer, forms[q.person], q.prompt);
      assert.ok(check(q, q.answer.toUpperCase()));
      for (const wrong of forms.filter((f) => f !== q.answer)) assert.ok(!check(q, wrong));
    }
    assert.deepEqual(seen, new Set(persons));
  }
});

test("Les choix guidés laissent place à la saisie et au changement de sujet", () => {
  for (const id of skills)
    for (const person of persons) {
      const make = (tier, turn, written = false) => exercise(id, 318, 2, turn, false, tier, { person, written });
      const easy = make(0, 1), choice = make(1, 0), written = make(1, 0, true), transfer = make(2, 1, true);
      for (const q of [easy, choice, written, transfer]) {
        assert.equal(q.person, person);
        assert.equal(q.answer, written.answer);
        assert.ok(explain(q, "xxx").why.includes(q.answer));
      }
      for (const q of [easy, choice]) {
        assert.equal(q.type, "choice");
        assert.equal(q.dimension, "recognition");
        assert.equal(q.options.filter((v) => check(q, v)).length, 1);
        assert.doesNotMatch(q.options.join(" "), /sommes|êtes|avons|avez|ons\b|ez\b/);
      }
      assert.equal(easy.options.length, 2);
      assert.ok(choice.options.length >= 3);
      assert.equal(written.type, "input");
      assert.match(written.prompt, pronouns[person]);
      assert.equal(written.dimension, "production");
      assert.equal(make(2, 1).dimension, "production");
      assert.equal(transfer.type, "input");
      assert.equal(transfer.dimension, "transfer");
      if (person < 2) assert.match(transfer.prompt, /Change le sujet/);
      else assert.match(transfer.hint, person === 2 ? /par « (il|elle) »/ : /par « (ils|elles) »/);
    }
});

test("L’apostrophe et le sujet recopié sont acceptés, la terminaison reste exigée", () => {
  const q = exercise("avoir", 1, 2, 1, false, 1, { person: 0 });
  assert.match(q.prompt, /J’…/);
  for (const v of ["ai", "J’ai", "j'ai"]) assert.ok(check(q, v), v);
  for (const v of ["ais", "j’est", "j'a", "as"]) assert.ok(!check(q, v), v);
  const e = exercise("present_er", 24, 2, 1, false, 1, { person: 0 });
  assert.match(e.prompt, /J’…/);
  assert.ok(check(e, "j’écoute"));
  assert.ok(!check(e, "j’écoutes"));
});

test("Les variantes évitent les doublons en gardant la personne choisie et la saisie du bilan", () => {
  const options = { person: 3, written: true };
  const first = exercise("etre", 2, 2, 0, false, 1, options);
  const selected = selectExercise("etre", 2, 2, 0, [first], false, 1, options);
  assert.equal(selected.q.person, 3);
  assert.equal(selected.q.type, "input");
  assert.notEqual(first.fingerprint, selected.q.fingerprint);
  assert.deepEqual(selected.q, exercise("etre", selected.seed, 2, 0, false, 1, options));
});

test("L’aide revient au choix guidé sans modifier une question déjà affichée avant la mise à jour", () => {
  const guided = exercise("avoir", 3, 2, 1, true, 2, { person: 1 });
  assert.equal(guided.type, "choice");
  assert.equal(guided.answer, "as");
  assert.ok(guided.support);
  const old = exercise("avoir", 3, 2, 1, true, 2, { legacy: true });
  assert.equal(old.type, "input");
  assert.equal(old.answer, "avons");
  assert.equal(old.prompt, "Complète au présent avec « avoir » : nous …");
});
