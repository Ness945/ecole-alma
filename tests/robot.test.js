import test from "node:test";
import assert from "node:assert/strict";
import { fresh, validate } from "../frontend/js/core.js";
import { balance, world } from "../frontend/js/world-data.js";
import { mergeStates, slim } from "../frontend/js/sync.js";
import { COLORS, cleanRobot, colorOpen, levelOpen, levels, read, robot, run, size, start, starsOf, unroll, win, write } from "../frontend/js/robot.js";
// Le plus court programme sans boîte, cherché de proche en proche.
function shortest(level) {
  const stars = [];
  level.map.forEach((r, y) => [...r].forEach((c, x) => c === "*" && stars.push(`${x},${y}`)));
  let edge = [{ ...start(level), got: 0, n: 0 }];
  const seen = new Set();
  const at = (x, y) => level.map[y]?.[x] ?? " ";
  while (edge.length) {
    const next = [];
    for (const s of edge) {
      if (at(s.x, s.y) === "G" && s.got === 2 ** stars.length - 1) return s.n;
      const key = [s.x, s.y, s.dir, s.got].join();
      if (seen.has(key)) continue;
      seen.add(key);
      next.push({ ...s, dir: (s.dir + 1) % 4, n: s.n + 1 }, { ...s, dir: (s.dir + 3) % 4, n: s.n + 1 });
      const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][s.dir], x = s.x + dx, y = s.y + dy, i = stars.indexOf(`${x},${y}`);
      if (at(x, y) !== " ") next.push({ ...s, x, y, got: i < 0 ? s.got : s.got | (1 << i), n: s.n + 1 });
    }
    edge = next;
  }
}
test("les douze parcours se terminent avec leur solution, dans la place prévue", () => {
  assert.equal(levels.length, 12);
  for (const l of levels) {
    const list = read(l.solution);
    assert.equal(write(list), l.solution, l.name);
    assert.ok(size(list) <= l.max, l.name);
    assert.equal(run(l, list).end, "win", l.name);
    assert.equal(l.map.join("").split("S").length, 2);
    assert.equal(l.map.join("").split("G").length, 2);
    assert.equal(new Set(l.map.map((r) => r.length)).size, 1, l.name);
    if (l.loops) assert.ok(shortest(l) > l.max, `${l.name} : la boîte à répéter doit servir`);
    else assert.ok(shortest(l) <= l.max && l.max - shortest(l) >= 2, `${l.name} : il reste de la place pour chercher`);
  }
});
test("chaque fin a son explication et montre la bonne flèche", () => {
  const [l1, l2] = levels;
  assert.equal(run(l1, []).end, "empty");
  assert.deepEqual([run(l1, read("aa")).end, run(l1, read("aa")).at], ["short", [1]]);
  const fall = run(l2, read("aaa"));
  assert.deepEqual([fall.end, fall.at, fall.steps.at(-1).fall], ["hole", [2], true]);
  const direct = run(levels[6], read("aaaa"));
  assert.deepEqual([direct.end, direct.left], ["stars", 1]);
  assert.deepEqual(run(levels[8], read("4(d)")).at, [0, 0]);
  assert.equal(run(l1, read("aaaaa")).end, "win", "arrivé sur la base, il s’arrête");
  assert.deepEqual(unroll(read("2(ad)g")).map((s) => s.cmd).join(""), "adadg");
  assert.equal(starsOf(levels[7]), 3);
});
test("rien d’étranger ne passe dans la sauvegarde", () => {
  for (const bad of [null, "x", [], 4]) assert.equal(cleanRobot(bad), undefined);
  assert.deepEqual(cleanRobot({ done: ["r1", "zz", "r1"], progs: { r1: "aaa", r2: "<b>", r3: "a".repeat(60), zz: "a" }, color: 3, at: -4 }), { done: ["r1"], progs: { r1: "aaa" }, color: 0, at: 0 });
  assert.deepEqual(read("5(a)"), []);
  assert.deepEqual(read("2(2(a))"), []);
  const s = fresh();
  s.robot = "abîmé";
  assert.equal(validate(JSON.parse(JSON.stringify(s))).robot, undefined);
});
test("finir ne rapporte aucune pièce ; chaque étape donne une couleur", () => {
  const s = fresh(), coins = balance(s), r = robot(s);
  assert.ok(levelOpen(r, levels[1]) && !levelOpen(r, levels[2]));
  const colors = levels.map((l) => win(s, l, 5).color);
  assert.deepEqual(colors.filter((c) => c > 0), [1, 2, 3]);
  assert.deepEqual([colors[3], colors[7], colors[11]], [1, 2, 3]);
  assert.equal(win(s, levels[0], 6).first, false);
  assert.ok(COLORS.every((_, k) => colorOpen(r, k)));
  assert.equal(balance(s), coins);
  assert.equal(s.stars, 0);
  assert.deepEqual(validate(JSON.parse(JSON.stringify(s))).robot, r);
});
test("deux appareils : les parcours s’ajoutent, le programme le plus récent reste", () => {
  const a = fresh(), base = slim(a), b = structuredClone(a);
  win(a, levels[0], 10);
  a.robot.progs = { r1: "aaa", r2: "aa" };
  win(b, levels[1], 20);
  b.robot.progs = { r2: "aadaa" };
  for (const out of [mergeStates(a, b, base), mergeStates(b, a, base), mergeStates(a, b)]) {
    assert.deepEqual(out.robot.done, ["r1", "r2"]);
    assert.deepEqual(out.robot.progs, { r1: "aaa", r2: "aadaa" });
  }
});
test("dans le monde, le robot est offert et peut être rangé", () => {
  const s = fresh(), w = world(s);
  w.placed.robot = { r: "sky", x: 8, y: 7 };
  assert.deepEqual(validate(JSON.parse(JSON.stringify(s))).world.placed.robot, { r: "sky", x: 8, y: 7 });
  w.placed.robot = { r: "" };
  assert.deepEqual(validate(JSON.parse(JSON.stringify(s))).world.placed.robot, { r: "" });
});
