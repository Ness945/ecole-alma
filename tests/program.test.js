import test from "node:test";
import assert from "node:assert/strict";
import { fresh, record, validate } from "../frontend/js/core.js";
import { mergeStates as merge, slim } from "../frontend/js/sync.js";
import { BUILTIN, cap, cleanProgram, complete, dayOf, DURATIONS, exams, gate, keyOf, mergeProgram, missionId, missions, openGames, readMission, removeDay, routine, saveDay, saveExam, saveTemplate, setAside, setRoutine, settleProgram, shift, stuck, templateOf, templates, removeTemplate, weekday, wishOf } from "../frontend/js/program.js";
import { compose, dayFrom, ensureDay, errorsQueue, estimate, fillWeek, formsOf } from "../frontend/js/composer.js";
import { chooseQuestion, questionAt } from "../frontend/js/revision.js";
import { adviceText, report } from "../frontend/js/program-report.js";
import { dayDoor, giftReady, openGift, dayView } from "../frontend/js/day-ui.js";
import { known } from "../frontend/js/day-missions.js";
import { saveTask } from "../frontend/js/tasks.js";

const NOW = +new Date(2027, 0, 13, 17), DAY = keyOf(NOW), D = 864e5; // un mercredi
const seen = (...ids) => { const s = fresh(); for (const id of ids) s.skills[id].status = "seen"; return s; };
const say = (s, skill, at, more = {}) => record(s, skill, { correct: true, assisted: false, skip: false, dimension: "production", fingerprint: `${skill}:${at}`, ...more }, at);
const play = (s, item, skill, k, more = {}) => say(s, skill, NOW + k, { mission: missionId(DAY, item, "abcd1234"), pos: 0, ms: 5000, ...more });
const one = (more = {}) => ({ id: "un", kind: "skill", skill: "tables", n: 2, ...more });
const put = (s, items, more = {}, at = NOW - 1000) => assert.equal(saveDay(s, DAY, { access: "alterne", first: 2, free: 15, minutes: 20, items, by: "parent", ...more }, at), "");

test("sauvegarde : le programme survit à la relecture, l’illisible est écarté sans perdre le reste", () => {
  const s = seen("tables");
  put(s, [one({ table: 3, forms: ["input"], goal: "good", level: 1 })], { note: "Bravo <b>" });
  assert.deepEqual(validate(JSON.parse(JSON.stringify(s))).program, s.program);
  const bad = validate(JSON.parse(JSON.stringify({ ...s, program: { days: { [DAY]: { at: 1, items: [one(), { kind: "skill", id: "x", skill: "inconnue" }, one()] }, "2027-02-31": { at: 1 } }, marks: 3, tpls: [{}], exams: "x" } })));
  assert.equal(bad.program.days[DAY].items.length, 1);
  assert.equal(Object.keys(bad.program.days).length, 1);
  for (const p of [null, 3, [], "x"]) assert.equal(cleanProgram(p), undefined);
  assert.match(saveDay(s, DAY, { items: [] }), /au moins un/);
});
test("avancement : questions, bonnes réponses, plafond, notion masquée", () => {
  const s = seen("tables", "noun");
  put(s, [one({ goal: "good" }), { id: "deux", kind: "skill", skill: "noun", n: 1 }]);
  play(s, "un", "tables", 1, { correct: false }); play(s, "un", "tables", 2);
  assert.deepEqual(missions(s, DAY).map((i) => [i.count, i.done]), [[1, false], [0, false]]);
  for (let k = 3; k < 3 + cap({ n: 2 }) - 2; k++) play(s, "un", "tables", k, { correct: false });
  assert.ok(missions(s, DAY)[0].done && missions(s, DAY)[0].hard, "jamais une impasse");
  s.skills.noun.status = "not_seen";
  assert.equal(missions(s, DAY).length, 1);
  assert.ok(complete(s, DAY));
});
test("fin : une mission notée une seule fois, surprise une seule fois", () => {
  const s = seen("tables");
  put(s, [one({ n: 1 }), { id: "plus", kind: "skill", skill: "tables", n: 3, extra: true }]);
  assert.ok(!giftReady(s, DAY));
  play(s, "un", "tables", 1);
  assert.deepEqual(settleProgram(s, NOW + 2), ["un"]);
  assert.deepEqual(settleProgram(s, NOW + 3), []);
  s.history = [];
  assert.ok(missions(s, DAY)[0].done, "reste finie même sans l’historique");
  const coins = s.rpg.coins;
  assert.ok(openGift(s, DAY)); assert.ok(!openGift(s, DAY));
  assert.equal(s.rpg.coins, coins + 25);
});
test("accès : libre, équilibré, alterné, obligatoire, ouverture par le parent", () => {
  const items = [one({ id: "a", n: 1 }), one({ id: "b", n: 1 }), one({ id: "c", n: 1 })];
  const with_ = (access, more) => { const s = seen("tables"); put(s, items, { access, ...more }); return s; };
  assert.ok(!gate(seen(), NOW).locked, "sans programme, rien ne change");
  assert.ok(!gate(with_("libre"), NOW).locked);
  let s = with_("equilibre", { first: 1 });
  assert.ok(gate(s, NOW).locked); play(s, "a", "tables", 1); assert.ok(!gate(s, NOW).locked);
  s = with_("alterne", { free: 10 });
  assert.ok(gate(s, NOW).locked); play(s, "a", "tables", 1);
  assert.ok(!gate(s, NOW, 9 * 6e4).locked); assert.ok(gate(s, NOW, 10 * 6e4).locked);
  play(s, "b", "tables", 2); assert.ok(!gate(s, NOW, 10 * 6e4).locked);
  play(s, "c", "tables", 3); assert.ok(!gate(s, NOW, 1e9).locked, "programme fini : tout est ouvert");
  s = with_("obligatoire"); play(s, "a", "tables", 1); assert.ok(gate(s, NOW).locked);
  openGames(s, DAY, NOW); assert.ok(!gate(s, NOW).locked);
  s = with_("obligatoire"); for (const id of ["a", "b", "c"]) setAside(s, DAY, id, NOW);
  assert.ok(!gate(s, NOW).locked);
});
test("trois essais difficiles de suite ouvrent la sortie", () => {
  const s = seen("tables"); put(s, [one({ n: 8 })]);
  for (let k = 1; k < 3; k++) play(s, "un", "tables", k, { correct: false });
  assert.ok(!stuck(s, DAY, "un")); play(s, "un", "tables", 3, { correct: false, skip: true });
  assert.ok(stuck(s, DAY, "un"));
});
test("réglages : table, façon de répondre et niveau sont respectés", () => {
  const cases = [[{ skill: "tables", table: 3 }, (q) => /3/.test(q.prompt)], [{ skill: "tables", table: 4, forms: ["choice"] }, (q) => q.type === "choice" && /4/.test(q.prompt)], [{ skill: "addition", forms: ["input"], level: 0 }, (q) => q.type === "input"], [{ skill: "plural", forms: ["choice"] }, (q) => q.type === "choice"]];
  for (const [more, ok] of cases) {
    const s = seen(more.skill); put(s, [one(more)]);
    for (let k = 0; k < 15; k++) {
      const x = { id: missionId(DAY, "un", "abcd1234"), queue: [more.skill], index: 0, seed: 1, mode: "normal", contentRevision: 2, progressive: true, questionBank: 28 }, w = wishOf(s, x);
      x.questionTier = w.tier ?? Math.max(w.minTier ?? 0, 1); x.questionEase = w.ease ?? false;
      chooseQuestion(s, x, 7919 * (k + 1), NOW);
      const q = questionAt(s, x);
      assert.ok(ok(q), `${JSON.stringify(more)} : ${q.type} ${q.prompt}`);
    }
  }
  assert.equal(readMission("autre"), null);
});
test("Luna : toutes les durées, tous les modèles, un profil neuf comme un profil avancé", () => {
  const old = seen("tables", "addition", "noun", "plural", "clock", "subtract", "reading", "verb");
  for (const [k, id] of ["tables", "addition", "noun", "plural"].entries()) for (let i = 0; i < 4; i++) say(old, id, NOW - (9 - i) * D + k, { correct: k > 0 || i < 2 });
  for (const s of [fresh(), old]) for (const minutes of DURATIONS) {
    const items = compose(s, { day: DAY, minutes, now: NOW });
    assert.ok(items.length >= 2, `${minutes} minutes`);
    assert.ok(items.every((i) => i.why), "chaque exercice dit pourquoi");
    assert.equal(new Set(items.map((i) => i.skill ?? i.kind)).size, items.length, "pas de doublon");
    assert.match(estimate(s, items), /minutes/);
  }
  for (const t of BUILTIN) { const d = dayFrom(old, t, { day: DAY, now: NOW }); assert.ok(d.play || d.items.length || t.id === "evaluation", t.id); }
  assert.deepEqual(new Set(compose(old, { day: DAY, minutes: 20, mix: { fields: ["maths"] }, now: NOW }).map((i) => ["tables", "addition", "clock", "subtract"].includes(i.skill))), new Set([true]));
  assert.ok(errorsQueue(old, 4, NOW).length === 4);
});
test("Luna : devoir proche et évaluation passent devant, notion non abordée jamais proposée", () => {
  const s = seen("tables", "addition", "noun", "plural", "clock");
  s.skills.subtract.status = "not_seen";
  assert.equal(saveExam(s, { title: "Contrôle", date: shift(DAY, 2), skills: ["clock"] }, NOW), "");
  assert.equal(exams(s, NOW).length, 1); assert.equal(exams(s, NOW + 5 * D).length, 0);
  saveTask(s, { kind: "dictation", title: "Mots", words: "chat, chien, pomme", due: shift(DAY, 1) }, NOW);
  const items = compose(s, { day: DAY, minutes: 20, now: NOW });
  assert.ok(items.some((i) => i.skill === "clock" && /Contrôle/.test(i.why)));
  assert.ok(items.some((i) => i.kind === "words"));
  assert.ok(!items.some((i) => i.skill === "subtract"));
});
test("semaine et répétition : un choix du parent n’est jamais remplacé", () => {
  const s = seen("tables", "addition", "noun", "plural", "clock"), week = Array.from({ length: 7 }, (_, i) => shift(DAY, i));
  put(s, [one()]);
  setRoutine(s, weekday(shift(DAY, 1)), "ecole", NOW);
  assert.equal(fillWeek(s, week, { ...BUILTIN[1], id: undefined }, NOW).length, 5);
  assert.equal(dayOf(s, DAY).items.length, 1);
  assert.ok(ensureDay(s, NOW + D)); assert.equal(dayOf(s, shift(DAY, 1)).by, "auto"); assert.ok(!ensureDay(s, NOW + D));
  removeDay(s, shift(DAY, 1), NOW + D); assert.ok(!ensureDay(s, NOW + D), "une journée retirée ne revient pas toute seule");
  assert.equal(saveTemplate(s, { name: "Mardi", minutes: 20, items: [one()] }, NOW), "");
  const mine = templates(s).at(-1); setRoutine(s, 2, mine.id, NOW); removeTemplate(s, mine.id, NOW + 1);
  assert.equal(routine(s, 2), ""); assert.equal(templates(s).length, BUILTIN.length);
  assert.equal(templateOf(s, "luna-30").minutes, 30);
});
test("deux appareils : le choix du parent et le travail de l’enfant se rejoignent dans les deux sens", () => {
  const base = seen("tables", "addition"); put(base, [one({ n: 1 })], {}, NOW - 9000);
  const tablet = structuredClone(base), phone = structuredClone(base);
  play(tablet, "un", "tables", 1); settleProgram(tablet, NOW + 2); tablet.modified = NOW + 2;
  put(phone, [one({ n: 1 }), { id: "deux", kind: "skill", skill: "addition", n: 1 }], {}, NOW); saveDay(phone, shift(DAY, 1), { items: [one()], by: "parent" }, NOW); phone.modified = NOW + 1;
  for (const [a, b] of [[tablet, phone], [phone, tablet]]) {
    const out = merge(structuredClone(a), structuredClone(b), slim(base));
    assert.deepEqual(missions(out, DAY).map((i) => i.done), [true, false]);
    assert.ok(dayOf(out, shift(DAY, 1)));
  }
  const auto = { program: { days: { [DAY]: { at: 9, by: "auto", items: [one()] } } } }, own = { program: { days: { [DAY]: { at: 1, by: "parent", items: [one({ n: 5 })] } } } }, out = {};
  mergeProgram(out, auto, own); assert.equal(out.program.days[DAY].by, "parent");
});
test("bilan : seule, aidée, restant, et un conseil fondé sur ses réponses", () => {
  const s = seen("tables", "addition"); put(s, [one({ n: 4 }), { id: "deux", kind: "skill", skill: "addition", n: 3 }]);
  for (let k = 1; k < 5; k++) play(s, "un", "tables", k);
  play(s, "deux", "addition", 6, { correct: false }); play(s, "deux", "addition", 7, { assisted: true }); play(s, "deux", "addition", 8, { correct: false });
  const r = report(s, DAY, NOW + 9);
  assert.deepEqual([r.done, r.alone, r.aided, r.tries, r.open, r.pct, r.good.id, r.hard.id], [2, 4, 1, 7, ["addition"], 100, "tables", "addition"]);
  assert.match(adviceText(s, r), /demain/);
  assert.equal(report(s, shift(DAY, 3), NOW), null);
  assert.match(adviceText(s, report({ ...s, history: [] }, DAY, NOW)), /premières réponses/);
});
test("écran de l’enfant : porte de l’accueil, petit mot protégé, chaque leçon a son histoire", () => {
  const s = seen("tables"); assert.equal(dayDoor(s, NOW), null);
  put(s, [one({ n: 1 })], { note: "<img src=x>" });
  assert.equal(dayDoor(s, NOW)[2], "1 mission t’attend");
  assert.ok(!dayView(s, { now: NOW }).includes("<img src=x"));
  assert.ok(known());
  assert.ok(formsOf("tables").includes("input"));
});
