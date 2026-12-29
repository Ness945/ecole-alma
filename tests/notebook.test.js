import test from "node:test";
import assert from "node:assert/strict";
import { fresh, record, validate } from "../frontend/js/core.js";
import { mergeStates } from "../frontend/js/sync.js";
import { addHomework, homeworkList, HOMEWORK_GOAL, notebook, notebookCard, notebookView, removeHomework, repairQueue } from "../frontend/js/notebook.js";
import { homeworkPanel, schoolPanel } from "../frontend/js/tasks-ui.js";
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
  assert.deepEqual(notebook(s, clock), { pages: [], repaired: ["addition"], checks: [], kept: [] });
  // clock est en 2001 : pour l'affichage, plusieurs jours ont passé, une vérification est donc proposée.
  assert.match(notebookView(s), /T’en souviens-tu encore/);
});
test("cahier : la mémoire est vérifiée trois jours après la réparation", () => {
  const s = fresh();
  play(s, "addition", false);
  play(s, "addition", true);
  play(s, "addition", true);
  const day = 864e5;
  assert.deepEqual(notebook(s, clock + day).checks, []);
  play(s, "addition", true);
  assert.deepEqual(notebook(s, clock + 4 * day).checks, ["addition"], "une réussite le jour même ne prouve pas la mémoire");
  assert.deepEqual(repairQueue(s, "addition"), ["addition", "addition"]);
  clock += 4 * day;
  play(s, "addition", true, { assisted: true });
  assert.deepEqual(notebook(s, clock).checks, ["addition"]);
  play(s, "addition", true);
  assert.deepEqual(notebook(s, clock).checks, []);
  assert.deepEqual(notebook(s, clock).kept, ["addition"]);
  assert.match(notebookView(s), /1 notion dont tu te souviens/);
  play(s, "addition", false);
  assert.deepEqual([notebook(s, clock).pages.length, notebook(s, clock).kept.length], [1, 0], "une erreur rouvre la page");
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
  assert.match(homeworkPanel(s, clock), /C’est prêt/);
  assert.match(schoolPanel(s, null, clock), /Terminés \(1\)/);
  assert.deepEqual(validate(structuredClone(s)).tasks, s.tasks);
  assert.throws(() => validate({ ...structuredClone(s), homework: { at: 1, items: [{ skill: "x", due: "", at: 1 }] } }));
  removeHomework(s, "sub_borrow");
  assert.deepEqual(homeworkList(s), []);
  assert.ok(validate(structuredClone(s)) && validate(fresh()));
});
test("devoirs : ceux des deux appareils sont gardés", () => {
  const a = fresh(), b = fresh();
  a.modified = 9; b.modified = 3;
  addHomework(a, { skill: "noun" }, 100);
  addHomework(b, { skill: "clock" }, 200);
  for (const m of [mergeStates(a, b), mergeStates(b, a)]) {
    assert.deepEqual(homeworkList(m).map((i) => i.skill), ["noun", "clock"]);
    assert.equal(m.skills.clock.status, "seen");
  }
});
test("texte venu de la sauvegarde toujours échappé", () => {
  const s = fresh();
  play(s, "noun", false, { prompt: "<img src=x>", answer: "<b>", expected: "<i>" });
  assert.doesNotMatch(notebookView(s), /<img|<b>&lt;|<i>&/);
  assert.match(notebookView(s), /&lt;img/);
});

test("le petit détective ne valide plus « Comprendre une histoire »", () => {
  // Une sauvegarde d'avant la 0.26 : les enquêtes étaient rangées dans la lecture.
  const s = fresh();
  addHomework(s, { skill: "reading" }, clock);
  play(s, "reading", false);
  const story = s.history.at(-1).fingerprint;
  for (let i = 0; i < 5; i++) play(s, "reading", true, { fingerprint: `play:detective:enquête ${i}`, dimension: "recognition" });
  play(s, "reading", true, { fingerprint: "market:0:Rose", dimension: "recognition" });
  assert.equal(homeworkList(s)[0].done, true, "l'ancien défaut");
  const v = validate(structuredClone(s));
  assert.equal(homeworkList(v)[0].done, false);
  assert.deepEqual(notebook(v).pages.map((p) => p.skill), ["reading"]);
  assert.deepEqual(v.skills.reading.evidence.map((e) => e.fingerprint), [story]);
  assert.equal(v.skills.clues.evidence.length, 6);
  assert.equal(v.skills.clues.status, "seen");
  assert.equal(v.history.length, s.history.length);
  assert.deepEqual(validate(structuredClone(v)), v, "la conversion ne se refait pas");
});
