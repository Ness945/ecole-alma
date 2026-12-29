import test from "node:test";
import assert from "node:assert/strict";
import { posed, kinds, fits, levels, newGame, now, hints, text, suggested } from "../frontend/js/posed.js";
import { validActivity } from "../frontend/js/activities.js";
import { fresh, dimensions, validate, record } from "../frontend/js/core.js";
import { errorOf } from "../frontend/js/followup.js";

const digit = (n, j) => Number(String(n).at(-1 - j) ?? 0);
const isPlus = (k) => ["add", "carry", "add3"].includes(k);
const SKILL = { add: "addition", carry: "add_carry", add3: "add_carry", sub: "subtract", borrow: "sub_borrow", sub3: "sub_borrow", zero: "sub_borrow" };
const PLACE = { add: [0, 1], carry: [1, 1], sub: [2, 1], borrow: [3, 1], add3: [4, 3], sub3: [4, 4], zero: [4, 1] };
// Un geste, puis la sauvegarde relue comme après une fermeture de l'application.
function tick(s, name, data, viaKey) {
  const r = viaKey ? posed.key(s.g, name) : posed.act(s.g, name, data);
  if (r?.entry) s.entries.push(r.entry);
  if (s.g.finished) return r;
  const json = JSON.stringify(s.g);
  assert.ok(json.length < 6000);
  s.g = JSON.parse(json);
  if (!posed.valid(s.g)) assert.fail(`partie illisible après ${name} : ${json}`);
  assert.ok(++s.moves < 400, "la partie doit se terminer");
  return r;
}
function calc(k, a, b) {
  const [level, i] = PLACE[k], g = structuredClone(BASE[level]);
  g.queue[i] = { k, a, b };
  Object.assign(g, { i: i - 1, phase: "done" });
  posed.act(g, "next");
  assert.ok(posed.valid(g));
  return { g, entries: [], moves: 0 };
}
const BASE = levels.map((_, i) => newGame(i));
const type = (s, n) => {
  for (const d of String(n)) tick(s, "key", { key: d });
  return tick(s, "check");
};
const align = (s, b) => {
  [...String(b)].forEach((_, i) => {
    tick(s, "pick", { i });
    tick(s, "place", { c: String(b).length - 1 - i });
  });
  tick(s, "check");
};
// Joueuse parfaite : elle calcule elle-même, sans lire les fonctions du module.
function solve(s, seen = {}) {
  const { k, a, b } = now(s.g), top = [0, 1, 2].map((j) => digit(a, j));
  if (s.g.phase === "align") align(s, b);
  let carry = 0;
  while (s.g.phase !== "done") {
    const c = s.g.c, down = digit(b, c);
    if (isPlus(k)) {
      const n = top[c] + down + carry;
      type(s, n);
      carry = n > 9 ? 1 : 0;
      if (carry) {
        assert.equal(s.g.phase, "carry");
        seen.carries = (seen.carries ?? 0) + 1;
        tick(s, "pick", { i: 0 });
        tick(s, "place", { c: 1 });
        tick(s, "place", { c: 0 });
        tick(s, "check");
      }
    } else {
      while (top[c] < down) {
        let j = c + 1;
        while (!top[j]) j++;
        top[j]--;
        top[j - 1] += 10;
        tick(s, "break", { c: j });
        seen.trades = (seen.trades ?? 0) + 1;
        assert.deepEqual(s.g.t, top.slice(0, s.g.t.length));
        assert.equal(s.g.t.reduce((v, d, i) => v + d * 10 ** i, 0), a, "la quantité ne change pas");
        assert.match(s.g.msg, new RegExp(`C’est toujours ${a} :`));
      }
      type(s, top[c] - down);
    }
  }
  return seen;
}
const all = function* (k) {
  const f = kinds[k];
  for (let a = f.a[0]; a <= f.a[1]; a++) for (let b = f.b[0]; b <= f.b[1]; b++) if (fits(k, a, b)) yield [a, b];
};
const r = (k, a, b) => (isPlus(k) ? a + b : a - b);

for (const k of Object.keys(kinds)) {
  test(`${k} : la joueuse parfaite réussit tous les calculs possibles`, () => {
    let n = 0;
    for (const [a, b] of all(k)) {
      const s = calc(k, a, b), seen = solve(s), out = r(k, a, b);
      n++;
      assert.ok(out > 0 && out < 1000);
      assert.ok(s.g.msg.includes(` = ${out}.`), text({ k, a, b }));
      const units = isPlus(k) ? digit(a, 0) + digit(b, 0) > 9 : digit(a, 0) < digit(b, 0);
      if (k === "add" || k === "sub") assert.deepEqual(seen, {});
      if (k === "carry") assert.deepEqual(seen, { carries: 1 });
      if (k === "borrow") assert.deepEqual(seen, { trades: 1 });
      if (k === "zero") assert.deepEqual(seen, { trades: 2 });
      if (k === "add3") assert.equal(seen.carries, Number(units) + Number((a % 100) + (b % 100) > 99));
      if (k === "sub3") assert.equal(seen.trades, Number(units) + Number(a % 100 < b % 100));
      assert.equal(s.entries.length, 1);
      const [e] = s.entries;
      assert.equal(e.skill, SKILL[k]);
      assert.equal(e.correct && !e.assisted && !e.skip && e.error === "", true);
      assert.equal(e.answer, String(out));
      assert.equal(s.g.queue.length, BASE[PLACE[k][0]].queue.length);
    }
    assert.ok(n > 500, `${n} calculs`);
  });
  test(`${k} : celle qui se trompe toujours finit quand même`, () => {
    for (const [a, b] of all(k)) {
      const s = calc(k, a, b), errors = s.entries, out = r(k, a, b);
      while (s.g.phase !== "done") {
        const { phase, c, t } = s.g, down = digit(b, c);
        if (phase === "align" || phase === "carry") {
          const d = phase === "align" ? String(b) : null;
          // Tout de travers : à l'envers, ou dans la mauvaise colonne.
          if (phase === "carry" || d.length === t.length || (d.length === 2 && t.length === 2)) {
            const size = d?.length ?? 2;
            for (let i = 0; i < size; i++) {
              tick(s, "pick", { i });
              tick(s, "place", { c: i });
            }
          } else
            [...d].forEach((_, i) => {
              tick(s, "pick", { i });
              tick(s, "place", { c: d.length - i });
            });
          tick(s, "check");
        } else if (!isPlus(k) && t[c] < down) type(s, s.g.tries === 1 ? t[c] + down : down - t[c]);
        else if (!isPlus(k) && c + 1 < t.length && !s.g.tries && !s.g.trade) tick(s, "break", { c: c + 1 });
        else type(s, 77);
      }
      assert.ok(s.g.msg.includes(` = ${out}.`));
      assert.equal(errors.length, 1);
      assert.equal(errors[0].correct, false);
      assert.equal(errors[0].expected, String(out));
      assert.ok(errors[0].error && !/-/.test(errors[0].answer));
      const extra = s.g.queue.at(-1);
      assert.ok(extra.x && extra.k === k && fits(k, extra.a, extra.b) && (extra.a !== a || extra.b !== b));
    }
  });
}

test("les parties : exemples de la mission, quatre ou cinq calculs, fin sans aide", () => {
  const first = (l) => newGame(l).queue.map(text);
  assert.equal(first(1)[0], "38 + 27");
  assert.equal(first(3)[0], "52 − 27");
  assert.deepEqual(first(4).slice(0, 3), ["156 + 78", "103 − 8", "204 − 37"]);
  for (let level = 0; level < levels.length; level++)
    for (let n = 0; n < 20; n++) {
      const s = { g: posed.start({}, { level: String(level) }), entries: [], moves: 0 };
      assert.ok([4, 5].includes(s.g.queue.length));
      assert.equal(new Set(s.g.queue.map(text)).size, s.g.queue.length);
      const size = s.g.queue.length;
      while (!s.g.finished) (solve(s), tick(s, "next"));
      assert.equal(s.entries.length, size);
      assert.equal(s.g.clean, size);
      assert.match(posed.praise(s.g), /sans aide/);
    }
  assert.equal(posed.start({}, { level: "9" }), null);
  assert.equal(posed.start({}, {}), null);
});
test("un calcul raté ou aidé en ajoute un autre, trois au plus, puis la partie finit", () => {
  for (let level = 0; level < levels.length; level++) {
    const s = { g: newGame(level), entries: [], moves: 0 }, base = s.g.queue.length;
    while (!s.g.finished) {
      tick(s, "hint");
      solve(s);
      tick(s, "next");
    }
    assert.equal(s.g.queue.length, base + 3);
    assert.ok(s.entries.every((e) => e.correct && e.assisted && e.hints === 1));
    assert.equal(s.g.clean, 0);
  }
});
test("soustraire à l'envers est reconnu et expliqué, sans dévoiler l'échange avant l'essai", () => {
  const s = { g: newGame(3), entries: [], moves: 0 };
  align(s, 27);
  const before = posed.view(s.g), said = hints(s.g).join(" ");
  assert.match(before, /Casser 1 dizaine/);
  assert.doesNotMatch(said, /il en manque :|il faut casser/);
  type(s, 5);
  assert.match(s.g.msg, /7 − 2, c’est à l’envers/);
  const [e] = s.entries;
  assert.equal(e.error, "borrow");
  assert.equal(e.answer, "35");
  // Le nombre 35 seul a deux explications possibles : le suivi parent parle de l'échange, sans trancher.
  assert.equal(errorOf({ ...e }).code, "borrow_any");
  tick(s, "break", { c: 1 });
  assert.match(s.g.msg, /C’est toujours 52 : 4 dizaines et 12 unités/);
  assert.match(posed.view(s.g), /Avant.*5 dizaines et 2 unités.*Après.*4 dizaines et 12 unités/s);
  type(s, 5);
  type(s, 2);
  assert.equal(s.g.phase, "done");
});
test("le même écran attend l'enfant, qu'un échange soit utile ou non", () => {
  const strip = (g) => posed.view(g).replace(/<svg.*?<\/svg>/gs, "").replace(/\d+/g, "#").replace(/unités?/g, "unité").replace(/dizaines?/g, "dizaine");
  const a = calc("borrow", 52, 27), c = calc("borrow", 52, 27);
  c.g.queue[c.g.i] = { k: "borrow", a: 57, b: 22 };
  c.g.t = [7, 5];
  for (const s of [a, c]) Object.assign(s.g, { phase: "col", put: [], sel: -1 });
  assert.equal(strip(a.g), strip(c.g));
});
test("103 − 8 : la centaine, puis la dizaine ; casser au mauvais endroit guide sans compter faux", () => {
  const s = calc("zero", 103, 8);
  align(s, 8);
  tick(s, "break", { c: 1 });
  assert.match(s.g.msg, /pas de dizaine/);
  tick(s, "break", { c: 2 });
  assert.deepEqual(s.g.t, [3, 10, 0]);
  tick(s, "break", { c: 1 });
  assert.deepEqual(s.g.t, [13, 9, 0]);
  type(s, 5);
  type(s, 9);
  assert.equal(s.g.phase, "done", "pas de zéro à écrire devant 95");
  assert.equal(s.entries[0].correct && !s.entries[0].assisted, true);
  assert.doesNotMatch(posed.view(s.g), /res on">0</);
});
test("erreurs : retenue oubliée, échange inutile, retenue mal placée, deux chiffres égaux", () => {
  const s = calc("carry", 38, 27);
  align(s, 27);
  type(s, 5);
  assert.deepEqual([s.entries[0].error, s.entries[0].answer], ["carry", "55"]);
  assert.equal(errorOf(s.entries[0]).code, "carry");
  const u = calc("sub", 58, 23);
  align(u, 23);
  tick(u, "break", { c: 1 });
  assert.equal(u.entries[0].error, "exchange");
  assert.deepEqual(u.g.t, [8, 5]);
  const v = calc("carry", 38, 27);
  align(v, 27);
  type(v, 15);
  tick(v, "pick", { i: 1 });
  tick(v, "place", { c: 1 });
  tick(v, "place", { c: 0 });
  tick(v, "check");
  assert.equal(v.entries[0].error, "carry");
  assert.deepEqual(v.g.put, [-1, -1]);
  const w = calc("carry", 38, 33);
  tick(w, "pick", { i: 1 });
  tick(w, "place", { c: 1 });
  tick(w, "place", { c: 0 });
  tick(w, "check");
  type(w, 11);
  tick(w, "pick", { i: 0 });
  tick(w, "place", { c: 0 });
  tick(w, "place", { c: 1 });
  tick(w, "check");
  assert.equal(w.g.c, 1);
  assert.equal(w.entries.length, 0);
});
test("clavier : une addition et une soustraction entières, touches étrangères ignorées", () => {
  const s = calc("carry", 38, 27), keys = (o, l) => l.forEach((k) => assert.ok(tick(o, k, 0, true), k));
  keys(s, ["2", "d", "7", "u", "Enter", "1", "6", "Backspace", "5", "Enter", "1", "ArrowUp", "5", "ArrowDown", "Enter", "6", "Enter"]);
  assert.equal(s.g.phase, "done");
  assert.equal(s.entries[0].correct, true);
  keys(s, ["Enter"]);
  assert.equal(s.g.phase, "align");
  assert.equal(posed.key(s.g, "Tab"), null);
  assert.equal(posed.key(s.g, "x"), null);
  const t = calc("zero", 103, 8);
  keys(t, ["U", "Enter", "c", "d", "5", "Enter", "9", "Enter"]);
  assert.equal(t.entries[0].correct, true);
});
test("sauvegarde : une partie abîmée est refusée, l'entrée passe dans l'historique", () => {
  const s = calc("borrow", 52, 27);
  const ok = (g) => validActivity({ id: "posed", at: 1, game: g });
  assert.ok(ok(s.g));
  for (const bad of [{ i: 9 }, { t: [2, 4] }, { t: [12, 5] }, { phase: "fini" }, { put: [0, 0] }, { put: [] }, { c: 1 }, { draft: "<b>" }, { msg: 3 }, { level: 7 }, { queue: [] }, { sel: 4 }, { trade: undefined }, { tries: 3 }])
    assert.equal(ok({ ...s.g, ...bad }), false, JSON.stringify(bad));
  assert.equal(ok(null), false);
  align(s, 27);
  type(s, 5);
  const state = fresh(), { skill, ...e } = s.entries[0];
  assert.ok(dimensions.includes(e.dimension));
  state.skills[skill].status = "seen";
  record(state, skill, e);
  state.activity = { id: "posed", at: Date.now(), game: s.g };
  assert.deepEqual(validate(JSON.parse(JSON.stringify(state))).activity.game, s.g);
  assert.equal(suggested(state), 0);
  state.completed.push("act:posed:0:2026-01-01");
  assert.equal(suggested(state), 1);
});
