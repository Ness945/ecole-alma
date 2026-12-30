import test from "node:test";
import assert from "node:assert/strict";
import { fresh, validate } from "../frontend/js/core.js";
import { mergeStates, slim } from "../frontend/js/sync.js";
import { activities } from "../frontend/js/activities.js";
import { addFlag, answerFlag, cleanFlags, flagButton, flagId, flagged, flagsAlert, flagsPanel, flagsText, openFlags, settleFlag } from "../frontend/js/flags.js";
const q = { prompt: "Combien font <b>3</b> + 4 ?", options: ["7", "8"], expected: "7" };
const T = 1_800_000_000_000;

test("signaler deux fois la même question ne fait qu’une ligne ; l’ordre des choix ne compte pas", () => {
  const s = fresh();
  const id = addFlag(s, "addition", "Additions", q, { now: T });
  assert.equal(flagId("addition", { ...q, options: ["8", "7"] }), id);
  addFlag(s, "addition", "Additions", { ...q, options: ["8", "7"] }, { now: T + 5 });
  assert.equal(openFlags(s).length, 1);
  answerFlag(s, id, "8");
  assert.equal(openFlags(s)[0].answer, "8");
  assert.equal(openFlags(s)[0].prompt, "Combien font 3 + 4 ?");
  settleFlag(s, id, T + 9);
  assert.equal(flagged(s, id), false);
  assert.equal(flagsPanel(s) + flagsAlert(s), "");
});
test("la sauvegarde garde les signalements, écarte ce qui est abîmé et ne se bloque jamais", () => {
  const s = fresh();
  addFlag(s, "addition", "Additions", q, { now: T });
  assert.deepEqual(validate(JSON.parse(JSON.stringify(s))).flags, s.flags);
  for (const bad of [null, 3, { items: 4 }, { items: [null, { id: "<x>" }, { ...s.flags.items[0], at: "hier" }] }]) assert.equal(validate({ ...JSON.parse(JSON.stringify(s)), flags: bad }).flags, undefined);
  for (let i = 0; i < 90; i++) addFlag(s, "noun", "Noms", { prompt: "x".repeat(900) + i, passage: "p".repeat(900) + i, options: Array(20).fill("o".repeat(300)), expected: "e".repeat(400) + i }, { now: T + i, answer: "a".repeat(300), ref: String(i) });
  for (let i = 0; i < 90; i++) addFlag(s, "noun", "Noms", { prompt: "question " + i, expected: "" }, { now: T + i });
  assert.equal(s.flags.items.length, 60);
  assert.deepEqual(cleanFlags(s.flags), s.flags);
});
test("une question réglée sur un appareil ne revient pas de l’autre, signalée de nouveau elle revient", () => {
  const a = fresh();
  const id = addFlag(a, "addition", "Additions", q, { now: T }), b = structuredClone(a), base = slim(a);
  settleFlag(a, id, T + 10);
  addFlag(b, "noun", "Noms", { prompt: "Quel mot ?", expected: "chat" }, { now: T + 5 });
  for (const out of [mergeStates(a, b, base), mergeStates(b, a, base), mergeStates(a, b), mergeStates(b, a)]) assert.deepEqual(openFlags(out).map((i) => i.from), ["Noms"]);
  addFlag(b, "addition", "Additions", q, { now: T + 20 });
  assert.equal(openFlags(mergeStates(a, b, base)).length, 2);
});
test("le texte copié et l’écran ne contiennent ni prénom, ni code, ni balise de l’enfant", () => {
  const s = fresh();
  s.name = "Zoélie";
  s.settings.pin = "4826";
  addFlag(s, "noun", "Noms", { prompt: "Quel <img src=x onerror=1> mot ?", expected: "chat" }, { answer: '"><script>', now: T });
  assert.doesNotMatch(flagsText(s), /Zoélie|4826/);
  assert.doesNotMatch(flagsPanel(s), /<img|<script/);
  assert.match(flagButton(s, "noun:x"), /Cette question est bizarre/);
});
test("chaque atelier sait dire quelle question est à l’écran", () => {
  const s = fresh();
  for (const id of ["number", "addition", "subtract", "noun"]) if (s.skills[id]) s.skills[id].status = "seen";
  for (const [id, data] of [["posed", { level: 1 }], ["problem-stories", { level: "0" }], ["reading-tales", { tale: "bonnet" }], ["pal", { f: "number" }]]) {
    const g = activities[id].start(s, data);
    if (id === "reading-tales") { assert.equal(activities[id].flag(g), null); activities[id].act(g, "go"); }
    const f = activities[id].flag(g);
    assert.ok(f.prompt && !/undefined|NaN/.test(f.prompt + f.expected), id + JSON.stringify(f));
    assert.notEqual(f.expected, undefined, id);
  }
});
