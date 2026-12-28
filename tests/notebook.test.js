import test from "node:test";
import assert from "node:assert/strict";
import { fresh, record, validate } from "../frontend/js/core.js";
import { mergeStates } from "../frontend/js/sync.js";
import { addHomework, homeworkList, homeworkPanel, homeworkParentPanel, HOMEWORK_GOAL, notebook, notebookCard, notebookView, removeHomework, repairQueue } from "../frontend/js/notebook.js";
let clock = 1e12;
const play = (s, id, correct, extra = {}) => {
  s.skills[id].status = "seen";
  record(s, id, { correct, assisted: false, skip: false, dimension: "production", fingerprint: `${id}:${clock}`, prompt: `Question ${clock}`, answer: correct ? "4" : "5", expected: "4", ...extra }, (clock += 1000));
};
test("cahier : une erreur ouvre la page, deux réussites sans aide la réparent", () => {
  const s = fresh();
  assert.equal(notebookCard(s), "");
  play(s, "addition", false);
  play(s, "addition", true);
  play(s, "addition", true, { assisted: true });
  assert.equal(notebook(s).pages[0].good.length, 1);
  play(s, "addition", false);
  assert.equal(notebook(s).pages[0].good.length, 0, "une nouvelle erreur repart de zéro");
  assert.equal(notebook(s).pages[0].count, 2);
  play(s, "addition", true, { fingerprint: "même" });
  play(s, "addition", true, { fingerprint: "même" });
  assert.equal(notebook(s).pages.length, 1, "le même exemple ne compte qu’une fois");
  play(s, "addition", true);
  assert.deepEqual(notebook(s), { pages: [], repaired: ["addition"] });
  assert.match(notebookView(s), /tout réparé/);
});
test("cahier : file courte, notions alternées, jamais une notion non abordée", () => {
  const s = fresh();
  for (const id of ["addition", "noun", "clock", "verb"]) play(s, id, false);
  play(s, "clock", false);
  const q = repairQueue(s);
  assert.equal(q.length, 6);
  assert.equal(new Set(q).size, 3);
  assert.equal(q[0], "clock");
  assert.deepEqual(repairQueue(s, "noun"), Array(4).fill("noun"));
  assert.deepEqual(repairQueue(s, "money"), []);
  s.skills.clock.status = "not_seen";
  assert.ok(!repairQueue(s).includes("clock"));
});
test("devoirs : ajout, progression, retrait et sauvegarde", () => {
  const s = fresh();
  assert.equal(homeworkPanel(s), "");
  assert.match(addHomework(s, { skill: "" }), /Choisissez/);
  assert.equal(addHomework(s, { skill: "sub_borrow", due: "2027-01-07" }, clock), "");
  assert.equal(s.skills.sub_borrow.status, "seen");
  for (let i = 0; i < HOMEWORK_GOAL; i++) { assert.equal(homeworkList(s)[0].done, false); play(s, "sub_borrow", true); }
  assert.equal(homeworkList(s)[0].done, true);
  assert.match(homeworkPanel(s), /C’est prêt/);
  assert.match(homeworkParentPanel(s), /5 réussites sans aide sur 5 essais/);
  assert.deepEqual(validate(structuredClone(s)).homework, s.homework);
  assert.throws(() => validate({ ...structuredClone(s), homework: { at: 1, items: [{ skill: "x", due: "", at: 1 }] } }));
  removeHomework(s, "sub_borrow");
  assert.deepEqual(homeworkList(s), []);
  assert.ok(validate(structuredClone(s)) && validate(fresh()));
});
test("devoirs : le choix le plus récent gagne entre deux appareils", () => {
  const a = fresh(), b = fresh();
  a.modified = 9; b.modified = 3;
  addHomework(a, { skill: "noun" }, 100);
  addHomework(b, { skill: "clock" }, 200);
  for (const m of [mergeStates(a, b), mergeStates(b, a)]) {
    assert.deepEqual(m.homework.items.map((i) => i.skill), ["clock"]);
    assert.equal(m.skills.clock.status, "seen");
  }
});
test("texte venu de la sauvegarde toujours échappé", () => {
  const s = fresh();
  play(s, "noun", false, { prompt: "<img src=x>", answer: "<b>", expected: "<i>" });
  assert.doesNotMatch(notebookView(s), /<img|<b>&lt;|<i>&/);
  assert.match(notebookView(s), /&lt;img/);
});
