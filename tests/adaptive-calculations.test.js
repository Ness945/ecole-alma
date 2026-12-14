import test from "node:test";
import assert from "node:assert/strict";
import { exercise, explain, selectExercise } from "../frontend/js/exercises.js";

const skills = ["addition", "subtract", "problem", "add_carry", "sub_borrow"];

test("calculs et problèmes : les cinq paliers respectent le nombre de chiffres et les échanges", () => {
  for (const id of skills) {
    const focused = id === "add_carry" || id === "sub_borrow";
    for (let tier = 0; tier <= 4; tier++) {
      for (let seed = 0; seed < 500; seed++) {
        const q = exercise(id, seed, 2, seed % 6, false, tier);
        const [x, y] = q.prompt.match(/\d+/g).map(Number);
        const minus = id === "problem" ? ![0, 4].includes(seed % 6) : q.prompt.includes("−");
        const answer = minus ? x - y : x + y;
        const low = tier >= 3 ? 100 : focused || tier > 0 ? 10 : 1;
        const high = low * 10 - 1;
        assert.ok([x, y].every((n) => n >= low && n <= high), q.prompt);
        assert.ok(answer >= 0 && answer <= high, q.prompt);
        assert.equal(q.answer, String(answer), q.prompt);
        if (q.type === "choice") {
          assert.ok(q.options.includes(q.answer) && q.options.length >= 3);
          assert.ok(q.options.every((n) => Number(n) >= 0 && Number(n) <= 999));
        }
        const carry = (place) => minus ? x % place < y % place : x % place + y % place >= place;
        const changes = Number(carry(10)) + Number(carry(100));
        if (focused) assert.equal(changes, tier === 4 ? 2 : 1, q.prompt);
        else assert.equal(changes > 0, tier === 2 || tier === 4, q.prompt);
        if (tier >= 3) {
          const correction = explain(q, "").why;
          assert.match(correction, /Aux centaines/);
          assert.ok(correction.includes(`${x} ${minus ? "−" : "+"} ${y} = ${answer}`));
          assert.equal((correction.match(/J’échange|je retiens/g) ?? []).length, changes);
        }
      }
    }
  }
});

test("bilan écrit, évitement des répétitions et reprise avec le même palier", () => {
  for (const id of skills) {
    const options = { written: true };
    const old = exercise(id, 739, 2, 0, false, 4);
    const { q, seed } = selectExercise(id, 739, 2, 0, [old], false, 4, options);
    assert.notEqual(q.fingerprint, old.fingerprint);
    assert.equal(q.type, "input");
    assert.ok(q.numeric && q.firstHint);
    assert.deepEqual(q, exercise(id, seed, 2, 0, false, 4, options));
    const eased = exercise(id, seed, 2, 0, true, 3);
    assert.ok(eased.support && eased.eased);
    assert.match(eased.prompt, /\d{3}/);
  }
});

test("questions précédentes : conservation des quantités, des choix et de la consigne", () => {
  const legacy = (id, tier) => exercise(id, 739, 2, 0, false, tier, { legacy: true });
  assert.equal(legacy("addition", 0).prompt, "Combien font 2 + 4 ?");
  // Le mélange historique dépend du moteur JS. Vérifier les choix et leur stabilité à la reprise.
  const { options } = legacy("addition", 1);
  assert.deepEqual([...options].sort((a, b) => Number(a) - Number(b)), ["8", "9", "10"]);
  assert.deepEqual(legacy("addition", 1).options, options);
  assert.equal(legacy("addition", 2).prompt, "Combien font 14 + 16 ?");
  assert.equal(legacy("subtract", 2).prompt, "Combien font 22 − 16 ?");
  assert.equal(legacy("problem", 2).prompt, "Le dragon a 9 fruits. Il en donne 3. Combien lui en reste-t-il ?");
});

test("lecture : du choix guidé à la réponse rédigée, sans modifier la question en cours", () => {
  for (let turn = 0; turn < 6; turn++) {
    const read = (tier, legacy = false) => exercise("reading", 3, 2, turn, false, tier, { legacy });
    assert.equal(read(0).type, "choice");
    assert.equal(read(0).dimension, "recognition");
    assert.equal(read(1).type, turn % 3 === 0 ? "choice" : "input");
    assert.equal(read(2).type, turn === 0 ? "choice" : "input");
    assert.equal(read(2).dimension, turn === 0 ? "recognition" : "production");
    assert.equal(exercise("reading", 3, 2, turn, false, 2, { written: true }).type, "input");
    assert.deepEqual(read(2, true), read(1));
  }
});
