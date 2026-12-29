import test from "node:test";
import assert from "node:assert/strict";
import { DAY, dayKey, expandGarden, fresh, plant, record, validate } from "../frontend/js/core.js";
import { addHomework } from "../frontend/js/notebook.js";
import { blocking, impose, imposedList, imposedQueue, pending, settleImposed } from "../frontend/js/imposed.js";
import { mergeStates, slim } from "../frontend/js/sync.js";
import { generalQueue } from "../frontend/js/progression.js";
import { tooOld } from "../frontend/js/backups.js";
const good = (at, i = 0) => ({ correct: true, assisted: false, skip: false, dimension: "production", fingerprint: `x${i}-${at}` });
const session = (queue, extra = {}) => ({ contentRevision: 2, progressive: true, id: "m1", queue, index: 0, seed: 1, started: 1, mode: "normal", draft: "", assisted: false, feedback: "", confidence: "", answered: false, order: [], ...extra });

test("une leçon imposée puis marquée « Pas encore abordé » ne bloque plus et ne valide rien", () => {
  const s = fresh();
  impose(s, { theme: "times", skills: ["tables", "sharing"], goal: 2, mode: "strict" });
  s.skills.tables.status = "not_seen";
  assert.deepEqual([...new Set(imposedQueue(s))], ["sharing"]);
  assert.deepEqual(imposedList(s)[0].aside, ["tables"]);
  s.skills.sharing.status = "not_seen";
  assert.equal(blocking(s).length, 0);
  settleImposed(s);
  assert.equal(s.imposed.items[0].done, undefined, "rien n'est validé à la place de l'enfant");
  s.skills.tables.status = "seen";
  assert.equal(pending(s).length, 1, "la révision revient avec la leçon");
});
test("un appareil dont l'horloge avance : les réussites comptent quand même", () => {
  const now = new Date(2026, 5, 10, 15).getTime(), s = fresh();
  impose(s, { theme: "times", skills: ["tables"], goal: 2, mode: "strict" }, now + 3600e3);
  for (let i = 0; i < 2; i++) record(s, "tables", good(now, i), now - 1000 + i);
  assert.equal(imposedList(s, now)[0].done, true);
});
test("un devoir ajouté pendant un bilan général n'empêche plus d'enregistrer", () => {
  const s = fresh();
  s.skills.reading.status = "not_seen";
  s.session = session(generalQueue(s), { mode: "general", index: 2 });
  validate(s);
  addHomework(s, { skill: "reading" });
  assert.equal(validate(s).session.index, 2);
  s.session.queue = ["noun"];
  assert.throws(() => validate(s));
});
test("une mission rangée survit ; illisible, elle part sans rien emporter", () => {
  const s = fresh();
  s.skills.noun.status = "seen";
  s.parked = session(["noun", "noun"], { index: 1 });
  assert.equal(validate(s).parked.index, 1);
  for (const bad of [null, 3, { id: 4 }, session(["inconnu"]), session([])]) {
    const v = validate({ ...s, parked: bad, stars: 7 });
    assert.equal(v.parked, undefined);
    assert.equal(v.stars, 7);
  }
  const other = structuredClone(s);
  other.completed.push("m1");
  delete other.parked;
  assert.equal(mergeStates(s, other).parked, undefined, "finie ailleurs, elle ne revient pas");
  assert.equal(mergeStates(s, fresh()).parked.id, "m1");
});
test("deux jardins cultivés chacun de leur côté : aucune plante payée ne disparaît", () => {
  const base = fresh();
  base.seeds = 20;
  base.rpg.coins = 50;
  const a = structuredClone(base), b = structuredClone(base);
  assert.ok(plant(a, "flower", 0) && plant(b, "flower", 1));
  let m = mergeStates(a, b, slim(base));
  assert.equal(m.garden.filter(Boolean).length, 2);
  const c = structuredClone(base), d = structuredClone(base);
  assert.ok(expandGarden(c) && plant(d, "flower", 0));
  m = mergeStates(c, d, slim(base));
  assert.equal(m.garden.length, 12);
  assert.equal(m.garden[0], "flower");
  validate(m);
  // Même parcelle, plantes différentes : la seconde trouve une place libre.
  const e = structuredClone(base), f = structuredClone(base);
  e.garden[0] = "flower"; f.garden[0] = "tree"; f.gardenLevels[0] = 2;
  m = mergeStates(e, f, slim(base));
  assert.deepEqual(m.garden.filter(Boolean).sort(), ["flower", "tree"]);
  assert.equal(m.gardenLevels[m.garden.indexOf("tree")], 2);
});
test("sept copies de secours au plus, les plus anciennes partent d'abord", () => {
  const days = Array.from({ length: 9 }, (_, i) => dayKey(Date.UTC(2026, 0, 5) + i * DAY));
  assert.deepEqual(tooOld([...days].reverse()), days.slice(0, 2));
  assert.deepEqual(tooOld(days.slice(0, 7)), []);
});
