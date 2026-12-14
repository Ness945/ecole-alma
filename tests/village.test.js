import test from "node:test";
import assert from "node:assert/strict";
import { fresh, validate, plan, record } from "../frontend/js/core.js";
import {
  village,
  growth,
  monday,
  puzzle,
  gameAnswer,
  places,
} from "../frontend/js/village.js";
import { setDay } from "../frontend/js/village-ui.js";

test("Village et compagnon grandissent aussi pendant les missions ordinaires", () => {
  const s = fresh();
  s.skills.addition.status = "seen";
  assert.equal(growth(village(s)), 0);
  for (let i = 0; i < 60; i++) {
    record(s, "addition", {
      fingerprint: "a" + i,
      correct: true,
      skip: false,
      assisted: false,
      dimension: "production",
    });
    assert.equal(
      growth(s.village),
      [3, 12, 30, 60].filter((n) => n <= i + 1).length,
    );
  }
  assert.equal(s.village.towns[0], 60);
  validate(s);
  s.village.friend = -1;
  assert.throws(() => validate(s));
});
test("Planning de la semaine, priorité et exclusion scolaire", () => {
  const s = fresh(),
    now = new Date(2026, 11, 16, 12);
  s.skills.reading.status = "seen";
  s.skills.addition.status = "seen";
  setDay(s, 2, "reading");
  s.village.start = monday(now);
  assert.equal(plan(s, 6, now)[0], "reading");
  assert.equal(plan(s, 6, new Date(2026, 11, 23, 12))[0], "addition");
  s.skills.reading.status = "not_seen";
  assert.ok(!plan(s, 6, now).includes("reading"));
});
test("Tous les jeux ont une solution accessible", () => {
  for (let i = 0; i < places.length; i++)
    for (let seed = 0; seed < 500; seed++) {
      const q = puzzle(i, seed * 19773, seed % 5);
      let v = [];
      if (q.options) {
        assert.equal(new Set(q.options).size, 3);
        v = [q.options.indexOf(q.answer)];
      }
      if (q.tiles) v = q.answer.split(" ").map((w) => q.tiles.indexOf(w));
      if (q.clock) v = [parseInt(q.answer), Number(q.answer.endsWith("30"))];
      if (q.steps) {
        let rem = Number(q.answer);
        v = q.steps.map((step) => {
          const n = Math.floor(rem / step);
          rem -= step * n;
          return n;
        });
        assert.ok(v.every((n) => n >= 0 && n <= 9));
      }
      assert.equal(gameAnswer(q, v), q.answer);
    }
});
