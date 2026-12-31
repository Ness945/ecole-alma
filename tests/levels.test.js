// Paliers, montée et descente, « Acquis », erreurs récurrentes, séance équilibrée et ateliers (0.39).
import test from "node:test";
import assert from "node:assert/strict";
import { DAY, fresh, mastered, record, validate } from "../frontend/js/core.js";
import { check, exercise, explain } from "../frontend/js/exercises.js";
import { mathsFormats, mathsVariant } from "../frontend/js/varied-maths.js";
import { TIERED, balance, cleanLevels, ladder, levelOf, maxTier, probeTier, rank, servedTier, slotOf, step, tierFor, tierLabel, tired, upgradeLevels } from "../frontend/js/progression.js";
import { mapStatus, recordAssessment, sureness } from "../frontend/js/evaluation.js";
import { mapParentView } from "../frontend/js/evaluation-ui.js";
import { slipOf } from "../frontend/js/slips.js";
import { chooseQuestion, difficulty, questionAt, repairTier, supportAdvice } from "../frontend/js/revision.js";
import { lunaSteps } from "../frontend/js/luna-steps.js";
import { mergeStates } from "../frontend/js/sync.js";
import { findSheet, makeSheet } from "../frontend/js/worksheet.js";
import { cleanItem, levelName, levelsOf } from "../frontend/js/program.js";
import { cargoOf, cargoValue, moveCargo, situation, thinksFirst, workshopQuestion } from "../frontend/js/workshops.js";
import { fieldBoard, situationText, thinkBoard } from "../frontend/js/workshop-ui.js";
import { lessonActivity, lessonIntro } from "../frontend/js/lessons.js";

const T0 = new Date(2026, 9, 5, 17).getTime();
const pupil = (...ids) => { const s = fresh(); for (const id of ids) s.skills[id].status = "seen"; return s; };
let n = 0;
// marks : « + » réussi seule, « - » raté, « a » réussi avec aide.
function play(s, id, day, marks, extra = {}) {
  [...marks].forEach((m, i) => record(s, id, { correct: m !== "-", assisted: m === "a", skip: false, dimension: "production", fingerprint: `${id}${n++}`, tier: tierFor(s, id), ...extra }, T0 + day * DAY + i * 1000));
}

test("les nouveaux paliers se glissent dans l’échelle sans renuméroter les anciens", () => {
  assert.deepEqual(ladder("addition"), [0, 5, 1, 6, 2, 3, 4]);
  assert.deepEqual(ladder("add_carry"), [0, 1, 2, 3, 4]);
  assert.equal(step("addition", 0, 1), 5);
  assert.equal(step("subtract", 2, -1), 6);
  assert.equal(step("addition", 4, 1), 4);
  assert.equal(step("addition", 0, -1), 0);
  assert.equal(rank("add_carry", 5), -1);
  for (const id of TIERED) assert.equal(new Set(ladder(id).map((t) => tierLabel(id, t))).size, ladder(id).length, id);
});
test("8 + 7, 15 − 7, 27 + 6 et 33 − 6 : tous les générateurs passent vraiment la dizaine", () => {
  const verify = (q, x, y, minus, tier) => {
    const total = minus ? x : x + y, start = minus ? x - y : x;
    assert.ok(y >= 2 && y <= 9, q.prompt);
    if (tier === 5) assert.ok(total >= 11 && total <= 18 && start >= 2 && start <= 9, q.prompt);
    else assert.ok(total >= 21 && total <= 98 && start >= 10, q.prompt);
    assert.ok(minus ? x % 10 && x % 10 < y : x % 10 + y > 10, q.prompt);
    assert.equal(Number(q.answer), minus ? x - y : x + y, q.prompt);
    assert.ok(check(q, q.answer));
    assert.doesNotMatch(JSON.stringify(q) + explain(q, "1").why, /undefined|NaN/);
    if (q.type === "choice") assert.equal(q.options.filter((o) => check(q, o)).length, 1, q.options.join());
  };
  for (const id of ["addition", "subtract", "problem"]) for (const tier of [5, 6]) for (let seed = 0; seed < 400; seed++) {
    const q = exercise(id, seed, 2, seed % 6, false, tier), [x, y] = q.prompt.match(/\d+/g).map(Number);
    verify(q, x, y, id === "problem" ? ![0, 4].includes(seed % 6) : id === "subtract", tier);
    assert.match(explain(q, "1").why, /Il reste \d à (ajouter|enlever)/);
    if (tier === 5) assert.equal(q.visual, "", "pas d’objets à recompter un par un");
    for (const v of mathsFormats[id]) {
      const m = mathsVariant(id, seed, { tier }, v), [a, b] = m.prompt.match(/\d+/g).map(Number), [p, r] = v === "reverse" ? [b, a] : [a, b];
      verify(m, p, r, id === "problem" ? /vend|ajouter|de moins|occupées/.test(m.prompt) : id === "subtract", tier);
      assert.match(m.why, /Il reste \d à (ajouter|enlever)/);
    }
  }
  for (const id of ["addition", "subtract"]) for (const tier of [5, 6]) {
    const q = exercise(id, 41, 2, 1, false, tier);
    assert.ok(lunaSteps(q)?.length >= 3, "Luna sait refaire ce calcul pas à pas");
    assert.match(lessonIntro(id, tier), /dizaine/);
    assert.match(lessonActivity(id, 1, tier), /= \d+</);
  }
});
test("monter : quatre réussites sur cinq, puis deux sur trois un autre jour", () => {
  const s = pupil("addition");
  play(s, "addition", 0, "++-++");
  assert.equal(tierFor(s, "addition"), 1, "rien ne change le jour même");
  assert.equal(levelOf(s, "addition").trial.tier, 6);
  play(s, "addition", 0, "++", { tier: 6 });
  assert.equal(tierFor(s, "addition"), 1, "un essai le même jour ne confirme pas");
  play(s, "addition", 1, "+-", { tier: 6 });
  assert.equal(tierFor(s, "addition"), 1);
  play(s, "addition", 1, "+", { tier: 6 });
  assert.equal(tierFor(s, "addition"), 6);
  const miss = pupil("addition");
  play(miss, "addition", 0, "++++");
  play(miss, "addition", 1, "--+", { tier: 6 });
  assert.equal(tierFor(miss, "addition"), 1, "essai non concluant : on garde le palier");
  assert.equal(levelOf(miss, "addition").trial, null);
});
test("monter au calcul demande au moins une réponse écrite", () => {
  const s = pupil("addition");
  play(s, "addition", 0, "+++++", { dimension: "recognition" });
  assert.equal(levelOf(s, "addition").trial, null);
  play(s, "addition", 0, "+");
  assert.ok(levelOf(s, "addition").trial);
});
test("descendre : jamais sur une seule mauvaise soirée", () => {
  const s = pupil("addition");
  play(s, "addition", 0, "------");
  assert.equal(tierFor(s, "addition"), 1);
  play(s, "addition", 1, "-");
  assert.equal(tierFor(s, "addition"), 5, "les difficultés sur deux jours mènent à 8 + 7, pas à 4 + 3");
  const helped = pupil("addition");
  play(helped, "addition", 0, "aa"); play(helped, "addition", 1, "aaa");
  assert.equal(tierFor(helped, "addition"), 1, "une aide n’est pas un échec");
  assert.equal(levelOf(helped, "addition").trial, null, "ni une réussite seule");
});
test("toutes les échelles se montent jusqu’en haut et se redescendent jusqu’en bas", () => {
  for (const id of TIERED) {
    const s = pupil(id);
    for (let d = 0; d < 20; d++) play(s, id, d, "++++", { tier: levelOf(s, id).trial?.tier ?? tierFor(s, id) });
    assert.equal(tierFor(s, id), ladder(id).at(-1), id);
    for (let d = 20; d < 60; d++) play(s, id, d, "--");
    assert.equal(tierFor(s, id), 0, id);
    assert.deepEqual(validate(JSON.parse(JSON.stringify(s))), s);
  }
});
test("à la mise à jour, aucun palier ne bouge ; ensuite les nouvelles règles s’appliquent", () => {
  const s = pupil("addition", "reading");
  play(s, "addition", 0, "+++", { tier: 1 });
  play(s, "addition", 0, "+++", { tier: 2 });
  play(s, "reading", 0, "--", { tier: 1 });
  assert.ok(upgradeLevels(s, T0 + DAY / 2));
  assert.equal(tierFor(s, "addition"), 3);
  assert.equal(tierFor(s, "reading"), 0);
  assert.equal(upgradeLevels(s), false, "une seule fois");
  play(s, "addition", 1, "--");
  assert.equal(tierFor(s, "addition"), 3);
  assert.deepEqual(validate(JSON.parse(JSON.stringify(s))).levels, s.levels);
  // Un appareil neuf ne fait pas oublier la photo de l'ancien, dans les deux sens.
  const blank = fresh();
  upgradeLevels(blank);
  assert.equal(blank.levels.at, 0);
  for (const pair of [[s, blank], [blank, s]]) assert.deepEqual(mergeStates(...pair).levels, s.levels);
  assert.equal(cleanLevels({ at: 1, tiers: [] })?.at, 1);
  assert.equal(cleanLevels("x"), null);
  assert.deepEqual(cleanLevels({ at: 1, tiers: { addition: 9, noun: 1, subtract: 5 } }), { at: 1, tiers: { subtract: 5 } });
});
test("le bilan général descend à 8 + 7 avant les tout petits nombres", () => {
  const s = pupil("addition");
  assert.equal(probeTier(s, "addition", "b"), 1);
  record(s, "addition", { probe: true, mission: "b", tier: 1, correct: false, assisted: false, skip: false, dimension: "production", fingerprint: "x" }, T0);
  assert.equal(probeTier(s, "addition", "b"), 5);
});
test("« Acquis » : une seule définition, jamais après une réponse", () => {
  const s = pupil("number", "addition", "noun", "living", "reading");
  play(s, "number", 0, "+"); recordAssessment(s, "number", "r", "auto");
  assert.equal(mapStatus(s, "number"), "check");
  play(s, "addition", 0, "-"); recordAssessment(s, "addition", "r", "wrong");
  assert.equal(mapStatus(s, "addition"), "check", "une étourderie n’est pas « à revoir »");
  play(s, "addition", 1, "-");
  assert.equal(mapStatus(s, "addition"), "low");
  record(s, "reading", { correct: false, assisted: true, skip: true, dimension: "production", fingerprint: "s" }, T0);
  assert.equal(mapStatus(s, "reading"), "low", "« Je ne sais pas » se lit tout de suite");
  for (const d of [0, 1, 4, 8]) play(s, "living", d, "++", { dimension: "recognition" });
  assert.ok(mastered(s.skills.living, "living"));
  assert.equal(mapStatus(s, "living"), "good");
  assert.equal(mapStatus(s, "noun"), "none");
  assert.match(mapParentView(s), /à confirmer/i);
});
test("la confiance dit combien on a observé, pas si c’est réussi", () => {
  const s = pupil("noun");
  assert.equal(sureness(s, "noun").level, 0);
  play(s, "noun", 0, "--"); assert.equal(sureness(s, "noun").label, "Très faible");
  play(s, "noun", 0, "-+++++"); assert.equal(sureness(s, "noun").label, "Faible", "un seul jour ne suffit pas");
  play(s, "noun", 1, "+"); assert.equal(sureness(s, "noun").label, "Moyenne");
  play(s, "noun", 5, "+"); assert.equal(sureness(s, "noun").label, "Forte");
});
test("les erreurs autour de 10 ont un nom et mènent à un exemple adapté", () => {
  const code = (prompt, answer, expected, skill = "addition") => slipOf({ skill, prompt, answer, expected })?.code;
  assert.equal(code("Combien font 8 + 7 ?", "14", "15"), "count1");
  assert.equal(code("Combien font 8 + 7 ?", "16", "15"), "count1");
  assert.equal(code("Combien font 8 + 7 ?", "87", "15"), "glue");
  assert.equal(code("Combien font 8 + 7 ?", "5", "15"), "bridge");
  assert.equal(code("Combien font 15 − 7 ?", "9", "8", "subtract"), "count1");
  assert.equal(code("Combien font 3 + 4 ?", "34", "7"), undefined);
  const miss = (prompt, answer, expected, extra) => ({ at: T0 - 1000, skill: "addition", prompt, answer, expected, correct: false, skip: false, assisted: false, dimension: "production", fingerprint: prompt, tier: 2, ...extra });
  const s = pupil("addition");
  s.history = [miss("28 + 24", "42", "52"), miss("36 + 27", "53", "63")];
  const signal = difficulty(s.history, "addition", T0);
  assert.equal(repairTier(s.history, "addition", signal, T0), 5, "la retenue résiste : on vérifie 8 + 7");
  const session = s.session = { id: "m", queue: Array(6).fill("addition"), index: 1, mode: "normal", seed: 3, started: T0, questionEase: false, questionTier: 2, questionBank: 28, progressive: true, contentRevision: 2, draft: "", feedback: "", confidence: "", answered: false, assisted: false, order: [] };
  chooseQuestion(s, session, 873, T0);
  const q = questionAt(s), [x, y] = q.prompt.match(/\d+/g).map(Number);
  assert.ok(x < 10 && y < 10 && x + y > 10 && q.support, q.prompt);
  assert.match(supportAdvice(s, session), /retenue|dix/);
  s.history.push(...["a", "b"].map((f, i) => ({ ...miss("8 + 7", "15", "15"), correct: true, tier: 5, fingerprint: f, at: T0 + i })));
  assert.equal(repairTier(s.history, "addition", signal, T0 + 10), 2, "8 + 7 est sûr : on travaille la retenue");
  // Un nombre faux donné de tête, puis corrigé en atelier, garde son sens.
  const tries = [["8 + 7", "14", "15"], ["9 + 4", "12", "13"]].map(([p, a, e]) => miss(p, a, e, { correct: true, assisted: true, scaffold: "entrainement", tier: 5 }));
  assert.equal(difficulty(tries, "addition", T0).code, "count1");
});
test("une séance de six : deux faciles, trois adaptés, un plus difficile au milieu", () => {
  assert.deepEqual(Array.from({ length: 6 }, (_, i) => slotOf(i, 6)), ["easy", "fit", "fit", "hard", "fit", "easy"]);
  for (const len of [4, 5, 8, 12]) {
    const list = Array.from({ length: len }, (_, i) => slotOf(i, len));
    assert.equal(list[0], "easy"); assert.equal(list.at(-1), "easy");
    assert.ok(list.filter((x) => x === "hard").length <= Math.ceil(len / 6));
  }
  assert.deepEqual([0, 1, 2].map((i) => slotOf(i, 3)), ["fit", "fit", "fit"]);
  const s = pupil("addition"), session = (index, more = {}) => ({ id: "now", mode: "personal", queue: Array(6).fill("addition"), index, ...more });
  play(s, "addition", 0, "+++");
  const at = T0 + 3600e3;
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((i) => servedTier(s, session(i), "addition", false, at)), [5, 1, 1, 6, 1, 5]);
  assert.equal(servedTier(s, session(3, { mode: "daily" }), "addition", false, at), 1);
  assert.equal(servedTier(s, session(3), "addition", true, at), 0, "après deux échecs, jamais plus difficile");
  assert.equal(servedTier(s, session(3), "noun", false, at), 1);
  play(s, "addition", 0, "+");
  assert.equal(servedTier(s, session(1), "addition", false, at), 1, "l’essai attend un autre jour");
  assert.equal(servedTier(s, session(1), "addition", false, T0 + DAY), 6);
});
test("fatigue : trois difficultés sur quatre dans des notions différentes allègent la suite", () => {
  const s = pupil("addition", "noun", "reading"), now = { id: "now", mode: "normal", queue: Array(6).fill("addition"), index: 3 };
  play(s, "addition", 0, "--", { mission: "now" });
  play(s, "addition", 0, "-", { mission: "now" });
  assert.equal(tired(s, now), false, "une seule notion : ce n’est pas la fatigue");
  play(s, "noun", 0, "-", { mission: "now", tier: undefined });
  assert.ok(tired(s, now));
  assert.equal(servedTier(s, now, "addition", false, T0 + 5000), 5);
});
test("ranger la séance garde les mêmes défis et n’en colle pas deux pareils", () => {
  const s = pupil("addition", "noun", "reading", "living");
  play(s, "living", 0, "+++++", { dimension: "recognition", tier: undefined });
  play(s, "reading", 0, "-----", { tier: undefined });
  const queue = ["reading", "noun", "addition", "living", "reading", "living"], out = balance(s, queue);
  assert.deepEqual([...out].sort(), [...queue].sort());
  assert.deepEqual([out[0], out[5]], ["living", "living"]);
  assert.equal(out[3], "addition");
  assert.ok(out.every((id, i) => id !== out[i - 1]));
  assert.deepEqual(balance(s, ["noun", "noun", "noun", "noun"]), ["noun", "noun", "noun", "noun"]);
});
test("ateliers : le nombre donné avant de manipuler décide de ce qui compte", () => {
  for (const [id, tier] of [["sharing", 1], ["halves", 1], ["tables", 1], ["multiplication", 1], ["addition", 5], ["subtract", 5]]) {
    const q = workshopQuestion(id, 77, { tier });
    assert.ok(thinksFirst(q, {}), id);
    assert.ok(!thinksFirst(q, { guess: "4" }));
    assert.equal(situation(q, q.answer), "verification");
    assert.equal(situation(q, "999"), "entrainement");
    assert.equal(situation(q, "-"), "decouverte");
    for (const g of [q.answer, "999", "-"]) assert.ok(situationText(q, g).length > 20);
    const board = thinkBoard(q);
    assert.match(board, /answer-input/);
    assert.doesNotMatch(board, /field-move|field-check|atelier-tray|ten-box/, "aucun objet avant la réponse");
    assert.doesNotMatch(board + fieldBoard(q, [], false, "999"), /undefined|NaN/);
  }
  for (const id of ["money", "clock", "number", "reading"]) assert.ok(!thinksFirst(workshopQuestion(id, 77), {}), id);
});
test("la boîte de dix : on la remplit, on compte ce qui reste, on ne dépasse jamais", () => {
  for (const id of ["addition", "subtract"]) for (let seed = 1; seed < 200; seed++) {
    const q = workshopQuestion(id, seed, { tier: 5 }), b = q.board;
    assert.equal(b.mode, "ten");
    let c = [];
    for (let i = 0; i < b.by; i++) { assert.equal(cargoValue(q, c), ""); c = moveCargo(q, c, 0); }
    assert.equal(cargoValue(q, c), q.answer);
    assert.equal(moveCargo(q, c, 0).length, b.by);
    assert.deepEqual(cargoOf(q, [0, 1, 0]), [0, 0]);
    const html = fieldBoard(q, c);
    assert.equal((html.match(/<i class="empty">/g) ?? []).length, Math.max(0, 10 - Number(q.answer)));
    assert.doesNotMatch(html, new RegExp(`= ${q.answer}`));
  }
  assert.equal(workshopQuestion("addition", 5, { tier: 2 }).board.mode, "stock");
});
test("fiches et programme du parent : les nouveaux paliers, sans changer les anciens numéros", () => {
  for (const tier of ladder("addition")) {
    const sheet = makeSheet([{ id: "addition", tier }, { id: "noun", tier: 1 }], 1234);
    assert.deepEqual(findSheet(sheet.code).sheet?.plan, sheet.plan, sheet.code);
  }
  assert.deepEqual(levelsOf("addition").map(([t]) => t), ladder("addition"));
  assert.equal(cleanItem({ id: "x", kind: "skill", skill: "addition", n: 3, level: 5 }).level, 5);
  assert.equal(cleanItem({ id: "x", kind: "skill", skill: "tables", n: 3, level: 5 }).level, undefined);
  assert.equal(levelName({ kind: "skill", level: 5 }), "Assez facile");
  assert.equal(maxTier("addition"), 6);
});
