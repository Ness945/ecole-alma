import test from "node:test";
import assert from "node:assert/strict";
import { DAY, fresh, record, validate } from "../frontend/js/core.js";
import { mergeStates, slim } from "../frontend/js/sync.js";
import { hearPoem, logPoem, newPoemGame, poemOf, savePoem } from "../frontend/js/poetry.js";
import { newDictation, saveWords } from "../frontend/js/dictation.js";
import { claimTask, listTasks, markTask, openTask, openTasks, priorities, removeTask, saveTask, settleTasks } from "../frontend/js/tasks.js";
import { homeworkPanel, revision, schoolPanel, todayPanel } from "../frontend/js/tasks-ui.js";
import { weekBoard, weekProof } from "../frontend/js/week-proof.js";
import { impose } from "../frontend/js/imposed.js";
import { nextStep } from "../frontend/js/learn.js";
import { setDay } from "../frontend/js/village-ui.js";
const NOW = new Date(2026, 11, 29, 17).getTime();
const poem = (title, more = {}) => ({ kind: "poem", title, text: `${title} un\n${title} deux`, ...more });
const add = (s, d, at = NOW) => { const r = saveTask(s, d, at); assert.equal(r.problem, undefined); return r.id; };
const play = (s, id, at, more = {}) => { s.skills[id].status = "seen"; record(s, id, { correct: true, assisted: false, skip: false, dimension: "production", fingerprint: `${id}:${at}`, prompt: `Question ${at}`, answer: "4", expected: "4", ...more }, at); };
const names = (s) => listTasks(s, NOW).map((i) => i.name);
// Une vieille sauvegarde, telle que la 0.31 l'écrivait.
function old() {
  const s = fresh();
  assert.equal(savePoem(s, { title: "Hiver", text: "Il neige\nIl vente", due: "2027-01-04" }, NOW - 5 * DAY), "");
  assert.equal(saveWords(s, "maison\nforêt", NOW - 4 * DAY), "");
  s.homework = { at: NOW - DAY, items: [{ skill: "tables", due: "2027-01-05", at: NOW - DAY }, { skill: "noun", due: "", at: NOW - 2 * DAY }] };
  for (const h of s.homework.items) s.skills[h.skill].status = "seen";
  s.poemLog = [{ game: "order", title: "Hiver", helped: false, errors: 0, at: NOW - 3 * DAY }];
  s.dictationLog = [{ word: "forêt", ok: true, at: NOW - 3 * DAY }];
  hearPoem(s, true, NOW - 2 * DAY);
  return s;
}
test("reprise : une ancienne sauvegarde retrouve tout, et la relancer ne crée aucun double", () => {
  const raw = old(), v = validate(raw);
  assert.deepEqual(names(v), ["Hiver", listTasks(v, NOW)[1].name, "Les mots de la dictée", listTasks(v, NOW)[3].name]);
  assert.equal(v.tasks.items.length, 4);
  assert.equal(v.homework, undefined);
  assert.deepEqual([v.poemLog, v.dictationLog, v.poem.heard], [raw.poemLog, raw.dictationLog, raw.poem.heard]);
  const p = listTasks(v, NOW)[0];
  assert.ok(p.started && p.games.includes("order") && p.heard.length === 1);
  let w = v;
  for (let i = 0; i < 3; i++) w = validate(JSON.parse(JSON.stringify(w)));
  assert.deepEqual(w, v);
  // L'original n'est pas modifié ; le réimporter redonne exactement la même liste.
  assert.ok(raw.homework);
  assert.deepEqual(validate(raw).tasks, v.tasks);
});
test("reprise : un ancien appareil et un appareil à jour se retrouvent sans double, dans les deux sens", () => {
  const raw = old(), v = validate(raw), id = listTasks(v, NOW)[0].id;
  assert.equal(saveTask(v, { id, ...poem("Hiver", { text: "Il neige encore\nIl vente", due: "2027-01-06" }) }, NOW).id, id);
  removeTask(v, listTasks(v, NOW).find((i) => i.kind === "dictation").id, NOW);
  add(v, poem("Printemps"));
  for (const m of [mergeStates(v, validate(raw)), mergeStates(validate(raw), v), mergeStates(v, validate(raw), slim(validate(raw)))]) {
    assert.equal(listTasks(m, NOW).filter((i) => i.kind === "poem").length, 2);
    assert.equal(listTasks(m, NOW).find((i) => i.id === id).due, "2027-01-06");
    assert.equal(listTasks(m, NOW).some((i) => i.kind === "dictation"), false, "la suppression reste");
    assert.deepEqual(m.dictation.words, []);
    assert.equal(m.poem.heard.length, 1);
    assert.deepEqual(mergeStates(m, validate(raw)).tasks, m.tasks);
  }
  // Une poésie saisie ensuite sur l'ancien appareil s'ajoute au lieu de remplacer.
  const later = validate(raw), { task, ...p } = later.poem; savePoem(later, { ...p, title: "Mer", text: "La mer\nLe vent" }, NOW + 5);
  assert.equal(validate(later).tasks.items.filter((i) => i.kind === "poem").length, 2);
  assert.equal(poemOf(validate(later)).title, "Mer");
});
test("deux devoirs du même type restent séparés et s'ouvrent sur leur contenu", () => {
  const s = fresh(), a = add(s, poem("Lune", { author: "Une autrice" })), b = add(s, poem("Soleil")), c = add(s, { kind: "dictation", words: "chat\nchien" }), d = add(s, { kind: "dictation", title: "Semaine 2", words: "pomme" });
  const e = add(s, { kind: "exercise", skill: "tables", due: "2027-01-04" }), f = add(s, { kind: "exercise", skill: "tables", due: "2027-01-08" });
  assert.equal(new Set([a, b, c, d, e, f]).size, 6);
  const v = validate(JSON.parse(JSON.stringify(s)));
  assert.equal(v.tasks.items.length, 6);
  for (const [id, title] of [[b, "Soleil"], [a, "Lune"]]) { openTask(v, id, NOW + 1); assert.equal(poemOf(v).title, title); }
  openTask(v, d, NOW + 2); assert.deepEqual([newDictation(v).words, newDictation(v).title], [["pomme"], "Semaine 2"]);
  openTask(v, c, NOW + 3); assert.deepEqual(newDictation(v).words.sort(), ["chat", "chien"]);
  const g = newPoemGame(v, "order"); logPoem(v, g, NOW + 4);
  assert.deepEqual(listTasks(v, NOW).filter((i) => i.started).map((i) => i.name), ["Lune"], "le travail reste avec sa poésie");
});
test("priorité : le plus proche à venir, puis les retards avec leur date ; terminer ou changer la date la met à jour", () => {
  const s = fresh(), a = add(s, poem("Lune", { due: "2027-01-04" })), b = add(s, poem("Soleil", { due: "2027-01-02" })), late = add(s, { kind: "reading", title: "Page 12", text: "Lire", due: "2026-12-22" }), free = add(s, { kind: "exercise", text: "Colorier" });
  const order = () => priorities(s, NOW).map((i) => i.id);
  assert.deepEqual(order(), [b, a, late, free]);
  assert.match(todayPanel(s, { now: NOW }), /Soleil[\s\S]*samedi 2 janvier 2027[\s\S]*Page 12[\s\S]*en retard, c’était pour le mardi 22 décembre/);
  saveTask(s, { ...poem("Lune", { due: "2026-12-30" }), id: a }, NOW + 1);
  assert.deepEqual(order(), [a, b, late, free]);
  markTask(s, a, true, NOW + 2);
  assert.deepEqual(order(), [b, late, free]);
  assert.equal(poemOf(s).title, "Soleil", "l'atelier passe à la poésie suivante");
  markTask(s, a, false, NOW + 3);
  assert.equal(order()[0], a);
  claimTask(s, late, NOW + 4);
  assert.ok(!order().includes(late));
  assert.match(todayPanel(s, { now: NOW }), /Elle indique avoir fini «\sPage 12\s»/);
  assert.match(schoolPanel(s, null, NOW), /À faire \(4\)/);
});
test("fusion : une date changée ici et « terminé » noté là-bas sont gardés tous les deux", () => {
  const s = fresh(), id = add(s, poem("Lune", { due: "2027-01-04" })), a = validate(s), b = validate(s);
  saveTask(a, { ...poem("Lune", { due: "2027-01-09" }), id }, NOW + 9); markTask(b, id, true, NOW + 5);
  add(a, { kind: "reading", text: "Page 3" }, NOW + 10); add(b, { kind: "reading", text: "Page 8" }, NOW + 11);
  const [m, n] = [mergeStates(a, b), mergeStates(b, a)];
  assert.deepEqual(m.tasks, n.tasks);
  assert.deepEqual([m.tasks.items.length, m.tasks.items[0].due, m.tasks.items[0].mark.done], [3, "2027-01-09", true]);
});
test("saisie : messages clairs, données abîmées écartées sans perdre la sauvegarde", () => {
  const s = fresh();
  for (const d of [{ kind: "x" }, { kind: "poem", text: "un seul vers" }, { kind: "dictation", words: "" }, { kind: "dictation", words: "123" }, { kind: "reading", text: " " }, { kind: "exercise" }, poem("A", { due: "2027-02-31" })]) assert.ok(saveTask(s, d, NOW).problem);
  assert.equal(s.tasks, undefined);
  const id = add(s, { kind: "reading", title: "<img src=x>", text: "<script>x</script>" });
  assert.doesNotMatch(todayPanel(s, { now: NOW }) + schoolPanel(s, null, NOW) + homeworkPanel(s, NOW), /<img|<script/);
  const v = validate({ ...s, tasks: { items: [null, { id: 3 }, { id: "z", kind: "poem", at: 1, created: 1 }, ...s.tasks.items, ...s.tasks.items] } });
  assert.deepEqual(v.tasks.items.map((i) => i.id), [id]);
  assert.ok(validate({ ...fresh(), tasks: "n’importe quoi" }));
});
test("une leçon donnée en devoir se termine seule, le reste, et peut être rouverte", () => {
  const s = fresh(), id = add(s, { kind: "exercise", skill: "tables" }, NOW - 1000);
  for (let i = 0; i < 5; i++) play(s, "tables", NOW + i);
  assert.equal(listTasks(s, NOW)[0].done, true);
  settleTasks(s, NOW); s.history = [];
  assert.equal(listTasks(s, NOW)[0].done, true);
  markTask(s, id, false, NOW + 100);
  assert.deepEqual([listTasks(s, NOW)[0].done, listTasks(s, NOW)[0].good], [false, 0]);
  s.skills.tables.status = "not_seen";
  assert.deepEqual(priorities(s, NOW), []); assert.equal(openTasks(s, NOW).length, 1);
});
test("révision : jamais sans raison réelle, une seule, et le thème imposé passe devant", () => {
  const s = fresh();
  assert.equal(revision(s, NOW), null);
  assert.match(todayPanel(s, { now: NOW }), /Aucun devoir prévu[\s\S]*Ajouter un devoir[\s\S]*mission habituelle/);
  s.skills.clock.status = "not_seen"; s.skills.noun.status = "seen";
  assert.equal(revision(s, NOW), null, "l'absence de données n'est pas une difficulté");
  play(s, "addition", NOW - 5 * DAY);
  assert.deepEqual([revision(s, NOW).kind, revision(s, NOW).skill], ["due", "addition"]);
  assert.match(revision(s, NOW).why, /réussie sans aide le jeudi 24 décembre/);
  play(s, "subtract", NOW - DAY, { correct: false, prompt: "52 − 17", answer: "45", expected: "35" });
  assert.equal(revision(s, NOW).kind, "mistake");
  assert.match(revision(s, NOW).why, /lundi 28 décembre, à la question « 52 − 17 », elle a répondu « 45 »\. La réponse attendue était « 35 »/);
  s.skills.subtract.status = "not_seen";
  assert.equal(revision(s, NOW).kind, "due");
  s.skills.subtract.status = "seen";
  add(s, { kind: "exercise", skill: "subtract" });
  assert.equal(revision(s, NOW).skill, "addition", "déjà dans les devoirs");
  const real = Date.now; Date.now = () => NOW; try { setDay(s, 1, "noun"); } finally { Date.now = real; }
  assert.equal(revision(s, NOW).kind, "chosen");
  impose(s, { theme: "times", skills: ["tables"], goal: 2, mode: "strict" }, NOW);
  assert.equal(revision(s, NOW).kind, "imposed");
  const html = todayPanel(s, { now: NOW });
  assert.equal(html.match(/class="primary"/g).length, 1); assert.doesNotMatch(html, /homework-start|task-open/);
});
test("semaine : seule, avec aide, à revoir ; ponctuel ou confirmé ; jamais de fausse alerte", () => {
  const s = fresh();
  assert.match(weekBoard(s, NOW), /rien à en conclure/);
  for (const d of [9, 4, 1]) play(s, "addition", NOW - d * DAY);
  play(s, "doubles", NOW - DAY);
  play(s, "compare", NOW - DAY, { assisted: true, hints: 2 });
  play(s, "clock", NOW - DAY, { correct: false, answer: "3 h", expected: "4 h" });
  play(s, "money", NOW - DAY, { correct: false }); s.skills.money.status = "not_seen";
  play(s, "mass_cap", NOW - DAY, { correct: false }); s.skills.mass_cap.status = "unknown";
  play(s, "shapes", NOW - 20 * DAY, { correct: false });
  const { groups, unsure } = weekProof(s, NOW), ids = (l) => l.map((r) => r.id).sort();
  assert.deepEqual([ids(groups.solo), ids(groups.help), ids(groups.again), ids(unsure)], [["addition", "doubles"], ["compare"], ["clock"], ["mass_cap"]]);
  const html = weekBoard(s, NOW);
  assert.match(html, /data-proof="addition"[\s\S]*?Acquis confirmé[\s\S]*?3 jours différents/);
  assert.match(html, /data-proof="doubles"[\s\S]*?Réussite ponctuelle/);
  assert.match(html, /data-proof="compare"[\s\S]*?lundi 28 décembre[\s\S]*?Réussi, avec 2 indices/);
  assert.match(html, /Sa réponse : « 3 h »\. Attendu : « 4 h »/);
});
test("Luna propose le devoir daté, puis laisse la place une fois travaillé dans la journée", () => {
  const s = fresh(); add(s, { kind: "dictation", words: "chat" });
  assert.notEqual(nextStep(s, NOW).kind, "homework", "sans date, rien ne presse");
  const id = add(s, poem("Lune", { due: "2027-01-04" }));
  assert.deepEqual([nextStep(s, NOW).kind, nextStep(s, NOW).attr], ["poem", `data-id="${id}"`]);
  openTask(s, id, NOW); logPoem(s, newPoemGame(s, "order"), NOW);
  assert.notEqual(nextStep(s, NOW).kind, "poem");
});
