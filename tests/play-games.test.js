import test from "node:test";
import assert from "node:assert/strict";
import { fresh, record, validate } from "../frontend/js/core.js";
import { calculation, fits, frogAt, frogRange, giveApple, hintPlay, investigation, jump, newPlay, nextPlay, playGames, playView, ROUNDS, say, steps, submitPlay, toggleSuspect, toGive, typeDigit, useBasket } from "../frontend/js/play-games.js";
const seeded = (n) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646;
const type = (g, n) => String(n).split("").forEach((d) => typeDigit(g, d));
function serve(g) {
  let guard = 0;
  while (toGive(g) && guard++ < 200) g.units && toGive(g) < 10 || !g.tens ? giveApple(g) : useBasket(g);
  assert.equal(toGive(g), 0);
}
function play(g, good = true) {
  if (g.game === "detective") {
    const keep = good ? g.x.culprit : (g.x.culprit + 1) % g.x.suspects.length;
    g.x.suspects.forEach((_, i) => { if ((i !== keep) !== g.out.includes(i)) toggleSuspect(g, i); });
  } else if (g.game === "frog") {
    g.jumps = [];
    for (let i = 0; i < Math.floor(g.x.b / 10); i++) jump(g, 10);
    for (let i = 0; i < g.x.b % 10; i++) jump(g, 1);
    if (!good) g.jumps.pop();
  } else {
    if (!g.mental) serve(g);
    type(g, good ? g.x.r : g.x.r + 1);
  }
  return submitPlay(g);
}
test("calculs : passage de dizaine conforme au niveau, résultat et étapes exacts", () => {
  for (const minus of [true, false]) for (const big of [true, false]) for (const cross of [true, false]) {
    const rng = seeded(7 + big * 2 + cross);
    for (let i = 0; i < 800; i++) {
      const x = calculation(rng, minus, big, cross), { a, b, r } = x;
      assert.equal(r, minus ? a - b : a + b);
      assert.equal(minus ? b % 10 > a % 10 : (a % 10) + (b % 10) >= 10, cross);
      assert.equal(b > 9, big);
      for (const [, p, op, q, z] of steps(x).matchAll(/(\d+) ([−+]) (\d+) = (\d+)/g))
        assert.equal(Number(z), op === "−" ? p - q : +p + +q, steps(x));
      assert.match(steps(x), new RegExp(`= ${r}\\.$`));
      const [lo, hi] = frogRange(x);
      assert.ok(lo <= Math.min(a, r) && hi >= Math.max(a, r));
    }
  }
});
test("enquêtes : un seul coupable, chaque indice utile et bien écrit", () => {
  for (const level of [0, 1, 2]) {
    const rng = seeded(level + 11);
    for (let i = 0; i < 1500; i++) {
      const x = investigation(rng, level);
      let left = x.suspects;
      for (const c of x.clues) {
        const next = left.filter((s) => fits(c, s));
        assert.ok(next.length < left.length);
        left = next;
        assert.doesNotMatch(say(c), /undefined|de é|de une|null/);
        if (!level) assert.ok(!c.k.startsWith("not"));
      }
      assert.deepEqual(left, [x.suspects[x.culprit]]);
    }
  }
});
test("chaque jeu se termine sans aide ; la dernière partie des hérissons se fait de tête", () => {
  for (const game of Object.keys(playGames)) for (const level of [0, 1, 2]) for (let n = 1; n < 25; n++) {
    const rng = seeded(n), g = newPlay(game, level, rng);
    for (let i = 0; i < ROUNDS; i++) {
      assert.equal(g.mental, game === "hedgehogs" && i === 3);
      const e = play(g);
      assert.ok(e.correct && !e.assisted && g.solved, `${game} ${level}`);
      if (game === "hedgehogs" && i < 3) assert.equal(g.tens * 10 + g.units, g.x.r);
      if (game === "frog") assert.equal(frogAt(g), g.x.r);
      assert.doesNotMatch(playView(g), /undefined|NaN/);
      nextPlay(g, rng);
    }
    assert.ok(g.finished && g.clean === ROUNDS);
  }
});
test("erreurs : premier essai noté, réussite ensuite aidée, solution montrée au troisième", () => {
  for (const game of Object.keys(playGames)) for (let n = 1; n < 40; n++) {
    const g = newPlay(game, 1, seeded(n));
    const first = play(g, false);
    assert.ok(!first.correct && !first.assisted && g.feedback);
    const g2 = structuredClone(g), second = play(g2);
    assert.ok(second.correct && second.assisted);
    assert.equal(play(g, false), null);
    assert.equal(play(g, false), null);
    assert.ok(g.solved && g.shown && g.clean === 0);
    assert.doesNotMatch(g.feedback + first.prompt + first.expected, /undefined|NaN|null|false/);
  }
});
test("l'aide mène à la solution en trois temps, à tout moment", () => {
  for (const game of Object.keys(playGames)) for (const level of [0, 1, 2]) for (let n = 1; n < 20; n++) {
    const g = newPlay(game, level, seeded(n));
    if (game === "hedgehogs") giveApple(g);
    for (let i = 0; i < 2; i++) { hintPlay(g); assert.ok(!g.solved && g.feedback); }
    const solo = structuredClone(g);
    assert.equal(play(solo).assisted, true);
    hintPlay(g);
    assert.ok(g.solved && g.shown);
  }
});
test("les réponses entrent dans le suivi sans casser la sauvegarde", () => {
  const s = fresh();
  for (const game of Object.keys(playGames)) {
    const { skill, ...e } = play(newPlay(game, 2, seeded(5)));
    s.skills[skill].status = "seen";
    record(s, skill, e);
  }
  assert.deepEqual(validate(structuredClone(s)).history.map((e) => e.skill), ["sub_borrow", "sub_borrow", "reading"]);
});
