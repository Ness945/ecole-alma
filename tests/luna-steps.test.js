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
