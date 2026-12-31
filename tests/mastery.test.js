import test from "node:test";
import assert from "node:assert/strict";
import { skills } from "../frontend/js/content.js";
import { DAY, fresh, mastered, missing, missionDimensions, ready, record, validate } from "../frontend/js/core.js";
import { exercise, selectExercise } from "../frontend/js/exercises.js";
import { mathsExercise, tensHint } from "../frontend/js/curriculum-maths.js";
import { personFor, servedTier } from "../frontend/js/progression.js";
import { slipOf } from "../frontend/js/slips.js";

// Une séance de cinq défis de la même notion, comme dans une vraie mission.
function mission(state, id, day, correct = true) {
  for (let turn = 0; turn < 5; turn++) {
    const tier = servedTier(state, { id: `m${day}`, mode: "normal", index: turn, queue: Array(5).fill(id) }, id, false, (1000 + day) * DAY),
      person = personFor(state, { id: `m${day}` }, id);
    const { q } = selectExercise(id, day * 7919 + turn * 104729 + 1, state.skills[id].level, turn, state.history, false, tier, { person });
    record(
      state,
      id,
      { correct, skip: false, assisted: Boolean(q.guided) || Boolean(q.support), dimension: q.dimension, fingerprint: q.fingerprint, tier, mission: `m${day}`, prompt: q.prompt, ...(q.person === undefined ? {} : { person: q.person }) },
      (1000 + day) * DAY,
    );
  }
}
const seen = (id) => {
  const s = fresh();
  s.skills[id].status = "seen";
  return s;
};

test("les types de preuves demandés sont exactement ceux que les missions proposent", () => {
  for (const { id } of skills) {
    const offered = new Set();
    for (let turn = 0; turn < 6; turn++)
      for (let tier = 0; tier < 7; tier++)
        for (const level of [0, 2, 4])
          for (let i = 0; i < 6; i++) offered.add(exercise(id, i * 7919 + turn, level, turn, false, tier).dimension);
    assert.deepEqual([...offered].sort(), [...missionDimensions(id)].sort(), id);
  }
});
test("chaque notion peut devenir « Acquis » avec les seules missions, sans changer le format de sauvegarde", () => {
  const stuck = [];
  for (const { id } of skills) {
    const s = seen(id);
    for (const day of [0, 1, 4, 8, 12, 16]) mission(s, id, day);
    if (!mastered(s.skills[id], id) || s.skills[id].level !== 5) stuck.push(id);
    assert.deepEqual(validate(JSON.parse(JSON.stringify(s))), s);
  }
  assert.deepEqual(stuck, []);
});
test("une seule journée ou des erreurs ne donnent jamais « Acquis »", () => {
  for (const { id } of skills) {
    const oneDay = seen(id);
    for (let i = 0; i < 6; i++) mission(oneDay, id, 0);
    assert.equal(mastered(oneDay.skills[id], id), false, id);
    const wrong = seen(id);
    for (const day of [0, 1, 4, 8]) mission(wrong, id, day, false);
    assert.equal(ready(wrong.skills[id], id), false, id);
    const lost = seen(id);
    for (const day of [0, 1, 4, 8, 12, 16]) mission(lost, id, day);
    for (const day of [17, 18, 19]) mission(lost, id, day, false);
    assert.equal(mastered(lost.skills[id], id), false, `${id} : oublié depuis`);
  }
});
test("un prérequis uniquement en choix multiple n’est plus un conseil permanent", () => {
  const s = seen("living");
  assert.deepEqual(missing(s, "body"), ["living"]);
  for (const day of [0, 1]) mission(s, "living", day);
  assert.deepEqual(missing(s, "body"), []);
});
test("ajouter ou enlever 10 : explication juste même en changeant de centaine", () => {
  assert.match(tensHint(34, 44), /une dizaine\. 34 \+ 10 = 44/);
  assert.match(tensHint(90, 100), /10 dizaines, on fait une centaine : 90 \+ 10 = 100/);
  assert.match(tensHint(195, 205), /une centaine : 195 \+ 10 = 205/);
  assert.match(tensHint(103, 93), /échange une centaine contre 10 dizaines : 103 − 10 = 93/);
  assert.doesNotMatch(tensHint(100, 90), /un seul|monte de 1/);
  const tip = slipOf({ skill: "mental10", prompt: "Combien font 90 + 10 ?", answer: "90", expected: "100" }).tip;
  const lesson = skills.find((s) => s.id === "mental10").lesson;
  for (const text of [tip, lesson]) assert.doesNotMatch(text, /seul le chiffre|autres chiffres restent/);
  assert.match(lesson, /90 \+ 10 = 100/);
});
test("ranger des nombres à trois chiffres : on regarde d’abord les centaines", () => {
  const q = { type: "choice" };
  mathsExercise(q, "order", 4, 0, () => 0.3 + (q.n = (q.n || 0) + 0.07) % 0.6, 2);
  assert.match(q.hint, /d’abord les centaines/);
});
