import assert from "node:assert/strict";
import test from "node:test";
import { maxTier } from "../frontend/js/progression.js";
import { mathsFormats, mathsVariant } from "../frontend/js/varied-maths.js";
import { check, explain } from "../frontend/js/exercises.js";

test("Chaque format de maths se rejoue à l’identique, avec une seule solution et une correction dédiée", () => {
  for (const [id, formats] of Object.entries(mathsFormats)) {
    assert.equal(formats.length, new Set(formats).size);
    for (const variant of formats) {
      assert.match(variant, /^[a-z]+$/);
      for (let tier = 0; tier <= maxTier(id); tier++) for (let seed = 0; seed < 45; seed++) {
        const options = { tier, ease: seed % 4 === 1, written: seed % 9 === 0 };
        const q = mathsVariant(id, seed, options, variant);
        assert.deepEqual(q, mathsVariant(id, seed, options, variant));
        assert.ok(q.fingerprint.length < 500 && q.hint && q.why && q.numeric);
        assert.equal(q.tier, tier);
        assert.equal(q.skill, id);
        assert.ok(check(q, q.answer));
        assert.equal(explain(q, "9999").why, q.why);
        assert.doesNotMatch(JSON.stringify(q), /undefined|NaN|\[object|Parmi ,/);
        assert.match(q.answer, /^\d{1,3}$/);
        if (options.written) assert.equal(q.type, "input");
        if (options.ease) assert.ok(q.support && q.eased);
        if (q.type === "choice") {
          assert.equal(q.dimension, "recognition");
          assert.equal(new Set(q.options).size, 3, q.prompt);
          assert.equal(q.options.filter(n => check(q, n)).length, 1, q.prompt);
          for (const option of q.options) assert.match(option, /^\d{1,3}$/);
        }
        if (q.type === "blocks") assert.ok(Number(q.answer) <= 99);
      }
    }
  }
  assert.equal(mathsVariant("addition", 11, { legacy: true }, "steps"), null);
  assert.equal(mathsVariant("addition", 11, {}, "inconnu"), null);
  assert.equal(mathsVariant("toString", 11, {}, "steps"), null);
});

test("Le calcul inverse, l’erreur à corriger et les problèmes respectent les cinq paliers", () => {
  for (const skill of ["addition","subtract","add_carry","sub_borrow","problem"]) {
    const focused = ["add_carry","sub_borrow"].includes(skill);
    for (let tier = 0; tier <= 4; tier++) for (const v of mathsFormats[skill]) for (let seed = 0; seed < 100; seed++) {
      const q = mathsVariant(skill, seed, {tier}, v);
      const [a, b, error] = q.prompt.match(/\d+/g).map(Number);
      const [x, y] = v === "reverse" ? [b, a] : [a, b];
      const minus = skill === "problem" ? /vend|ajouter|de moins|occupées/.test(q.prompt) : ["subtract","sub_borrow"].includes(skill);
      const result = minus ? x - y : x + y;
      const min = tier >= 3 ? 100 : focused || tier > 0 ? 10 : 1;
      assert.ok([x,y,result].every(n => n >= min && n < 10 * min), q.prompt);
      assert.equal(Number(q.answer), result, q.prompt);
      if (v === "check") assert.notEqual(error, result);
      const moves = [10,100].filter(n => minus ? x % n < y % n : x % n + y % n >= n).length;
      if (focused) assert.equal(moves, tier === 4 ? 2 : 1, q.prompt);
      else assert.equal(moves > 0, tier === 2 || tier === 4);
      assert.equal(q.why.match(/je retiens|J’échange/g)?.length || 0, moves);
      assert.ok(q.why.includes(`${x} ${minus ? "−" : "+"} ${y} = ${result}.`));
    }
  }
});

test("Questions pratiques de numération, de multiplication, de partage et de monnaie", () => {
  for (let seed = 0; seed < 100; seed++) {
    const verify = (id, variant, rule) => {
      const q = mathsVariant(id, seed, {tier: seed % 3}, variant);
      assert.equal(+q.answer, rule(...q.prompt.match(/\d+/g).map(Number)), q.prompt);
    };
    verify("multiplication", "groups", (n, each) => n * each);
    verify("tables", "factor", (table, total) => total / table);
    verify("sharing", "boxes", (total, size) => total / size);
    verify("number", "trade", (boxes, rest) => boxes * 10 + rest);
    verify("hundreds", "packs", (h,t,u) => h*100 + t*10 + u);
    verify("money", "coins", (a,x,b,y) => a*x + b*y);
    verify("money", "price", (bill, change) => bill - change);
    verify("cents", "change", (a,b) => 100 - (seed % 3 === 0 ? a : b));
    verify("problem2", "orders", (a,b,c) => a*b + c);
  }
});
