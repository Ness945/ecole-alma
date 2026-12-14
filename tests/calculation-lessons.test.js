import test from "node:test";
import assert from "node:assert/strict";
import { lessonActivity, lessonIntro } from "../frontend/js/lessons.js";

test("Les leçons de calcul suivent le nombre de chiffres et les échanges du palier", () => {
  for (const id of ["addition", "subtract", "problem"]) {
    assert.equal(lessonIntro(id, 0), "");
    assert.match(lessonActivity(id, 0), /🍎/);
    for (const tier of [1, 2, 3, 4]) {
      const before = lessonActivity(id, 0, tier);
      const after = lessonActivity(id, 1, tier);
      assert.ok(lessonIntro(id, tier).length);
      assert.match(before, /data-action="lesson-step"/);
      assert.match(after, /Recommencer/);
      if (id === "problem") assert.doesNotMatch(before, /math-formula/);
      const [, left, sign, right, answer] = after.match(/class="math-formula">(\d+) ([+−]) (\d+) = (\d+)</);
      assert.equal(left.length, tier < 3 ? 2 : 3);
      assert.equal(Number(answer), Number(left) + (sign === "+" ? 1 : -1) * Number(right));
      const exchange = sign === "+" ? left % 10 + right % 10 >= 10 : left % 10 < right % 10;
      assert.equal(exchange, tier === 2 || tier === 4);
      if (id === "problem") assert.ok(after.includes(`${answer} graines.`));
      else assert.equal(sign, id === "addition" ? "+" : "−");
    }
  }
  assert.equal(lessonIntro("number", 2), "");
  assert.equal(lessonActivity("number", 1, 2), lessonActivity("number", 1));
});
