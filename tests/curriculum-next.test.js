// Quarts d'heure, centimes, imparfait, pluriels facultatifs : tout est recalculé ici, sans reprendre le code de l'application.
import test from "node:test";
import assert from "node:assert/strict";
import { skills } from "../frontend/js/content.js";
import { exercise, check, nearCheck } from "../frontend/js/exercises.js";
import { fresh, plan, validate } from "../frontend/js/core.js";
import { readTime } from "../frontend/js/curriculum-core.js";
import { imperfect } from "../frontend/js/curriculum-next.js";
import { lunaSteps } from "../frontend/js/luna-steps.js";
import { weakScores } from "../frontend/js/evaluation.js";
import { tierLabel } from "../frontend/js/progression.js";
const every = function* (id) {
  for (let tier = 0; tier < 3; tier++) for (let seed = 1; seed < 900; seed++) for (let turn = 0; turn < 3; turn++) yield { tier, q: exercise(id, seed, 1, turn, false, tier) };
};
const minutes = (t) => { const [h, m] = t.split("h"); return Number(h) * 60 + Number(m || 0); };

test("horloge : les deux aiguilles dessinées disent bien la réponse", () => {
  let read = 0;
  for (const { q, tier } of every("clock_quarter")) {
    if (!q.visual) continue;
    const [small, big] = [...q.visual.matchAll(/d="M100 100L([\d.]+) ([\d.]+)"/g)].map((m) => (Math.atan2(m[1] - 100, 100 - m[2]) * 180) / Math.PI).map((a) => (a + 360) % 360);
    const min = Math.round(big / 6) % 60, hour = Math.floor(small / 30 + 0.001) || 12;
    assert.equal(minutes(q.answer), hour * 60 + min, q.answer);
    assert.ok(Math.abs(small - ((hour % 12) * 30 + min / 2)) < 0.1);
    assert.ok(tier ? [15, 45].includes(min) : min === 15);
    read++;
  }
  assert.ok(read > 1000);
});
test("quarts d'heure : les manières justes d'écrire l'heure passent, les autres non", () => {
  for (const [t, m] of [["4h15", 255], ["4 h 15", 255], ["4:15", 255], ["4 heures et quart", 255], ["quatre heures et quart", 255], ["4h45", 285], ["5 heures moins le quart", 285], ["5h moins quart", 285], ["4 heures trois quarts", 285], ["midi et quart", 735], ["midi moins le quart", 705], ["minuit moins le quart", 1425], ["une heure moins le quart", 45], ["4h30", 270], ["4h", 240]]) assert.equal(readTime(t), m, t);
  for (const t of ["4h20", "quart", "4h moins", "25h15", "4 heures et quart d’heure moins"]) assert.equal(readTime(t), null, t);
  for (const { q } of every("clock_quarter")) {
    if (q.type !== "input" || !q.time) continue;
    const at = minutes(q.answer) % 720, h = Math.floor(at / 60) || 12;
    assert.ok(check(q, q.answer) && check(q, `${(h % 12) + 12}h${at % 60 || ""}`), q.prompt);
    assert.ok(!check(q, `${(h % 12) + 1}h${at % 60 || ""}`), q.prompt);
    if (at % 60) assert.ok(!check(q, `${h}h0${at % 60 / 5}`), q.prompt);
  }
  // L'ancienne leçon de l'horloge ne change pas de réponses.
  const old = exercise("clock", 5, 1, 1);
  assert.ok(check(old, old.answer) && !check(old, old.answer.replace(/h.*/, "h15")));
});
test("quarts d'heure : phrases et durées recalculées", () => {
  for (const { q } of every("clock_quarter")) {
    const later = q.prompt.match(/^Il est (\S+)\. Quelle heure sera-t-il dans un quart/);
    if (later) assert.equal(minutes(q.answer), minutes(later[1]) + 15);
    const said = q.prompt.match(/^Il est (\S+)\. Comment/);
    if (said) { assert.equal(readTime(q.answer) % 720, minutes(said[1]) % 720, q.prompt); for (const o of q.options) if (o !== q.answer) assert.notEqual(readTime(o) % 720, minutes(said[1]) % 720, `${q.prompt} ${o}`); }
    const written = q.prompt.match(/^Il est (.+)\. Comment l’écrit-on/);
    if (written) assert.equal(readTime(written[1]) % 720, minutes(q.answer) % 720, q.prompt);
  }
});
test("centimes : totaux, monnaie rendue, conversions et virgule recalculés", () => {
  const kinds = new Set();
  for (const { q, tier } of every("cents")) {
    const n = (q.prompt.match(/\d+/g) || []).map(Number), p = q.prompt;
    const drawn = q.visual && [...q.visual.match(/aria-label="Pièces : (.*?)"/)[1].matchAll(/(\d+) (euros?|centimes)/g)].reduce((t, m) => t + m[1] * (m[2][0] === "e" ? 100 : 1), 0);
    if (/en tout/.test(p)) { kinds.add("total"); assert.equal(Number(q.answer), drawn); if (tier < 2) assert.ok(drawn < 100); }
    else if (/rend-on/.test(p)) { kinds.add("rendu"); assert.equal(Number(q.answer), 100 - n[0]); }
    else if (/combien de centimes \?/.test(p)) { kinds.add("conversion"); assert.equal(Number(q.answer), n[0] * 100 + (n[1] || 0)); }
    else if (/vaut le plus/.test(p)) { kinds.add("comparer"); assert.equal(q.answer, n[1] > 100 ? `${n[1]} centimes` : n[1] < 100 ? "1 euro" : "C’est pareil"); }
    else if (/argent/.test(p)) { kinds.add("mixte"); const a = q.answer.match(/\d+/g); assert.equal(a[0] * 100 + Number(a[1]), drawn); }
    else if (/virgule/.test(p)) { kinds.add("écrire"); assert.equal(q.answer, `${(n[0] + n[1] / 100).toFixed(2).replace(".", ",")} €`); if (n[1] < 10) assert.ok(!check(q, `${n[0]},${n[1]}`)); }
    else { kinds.add("lire"); const [e, c] = p.match(/(\d+),(\d\d)/).slice(1).map(Number); assert.match(q.answer, new RegExp(`^${e} euros? et ${c} centimes$`)); }
    if (/,\d\d/.test(p + q.answer)) assert.equal(tier, 2, "la virgule n'arrive qu'au palier défi");
  }
  assert.equal(kinds.size, 7);
});
test("imparfait : tableaux exacts, sujet élidé, fins jamais confondues", () => {
  assert.deepEqual(imperfect("être"), ["étais", "étais", "était", "étions", "étiez", "étaient"]);
  assert.deepEqual(imperfect("avoir"), ["avais", "avais", "avait", "avions", "aviez", "avaient"]);
  assert.deepEqual(imperfect("jouer"), ["jouais", "jouais", "jouait", "jouions", "jouiez", "jouaient"]);
  assert.deepEqual(imperfect("manger"), ["mangeais", "mangeais", "mangeait", "mangions", "mangiez", "mangeaient"]);
  for (const { q, tier } of every("imparfait")) {
    assert.doesNotMatch(q.prompt, /\bje… \([aeiouéê]|\bje [aeiouéê]|j’… \([^aeiouéêh]/i, q.prompt);
    if (/temps/.test(q.prompt)) continue;
    const verb = q.prompt.match(/\((\S+)\)/)[1];
    if (tier < 2) assert.ok(!["être", "avoir", "manger"].includes(verb));
    for (const f of imperfect(verb)) assert.equal(check(q, f) || nearCheck(q, f), f === q.answer, `${q.prompt} ${f}`);
  }
  const he = [...every("imparfait")].find(({ q }) => q.type === "input" && /, il …|, il…/.test(q.prompt)).q;
  assert.ok(check(he, `elle ${he.answer}`));
});
test("Luna sait guider l'horloge, la monnaie rendue et l'imparfait", () => {
  for (const [id, re] of [["clock_quarter", /horloge/], ["cents", /rend-on/], ["imparfait", /\((?:jou|chant|saut)er\)/]]) {
    let seen = 0;
    for (const { q } of every(id)) if (re.test(q.prompt)) { const s = lunaSteps(q); assert.ok(s?.length >= 2, q.prompt); assert.equal(s.at(-1).answer, q.answer, q.prompt); for (const x of s) assert.ok(x.options.includes(x.answer) && x.options.length >= 2 && new Set(x.options).size === x.options.length, q.prompt); seen++; }
    assert.ok(seen, id);
  }
});
test("pluriels en -al : facultatifs, jamais choisis d'office, absents de la leçon ordinaire", () => {
  for (const { q } of every("plural")) assert.doesNotMatch(q.prompt, /al »/);
  assert.match(exercise("plural", 1, 1, 1, false, 1, { oldBank: true }).prompt, /cheval/, "question de la 0.27 en pause");
  const s = fresh();
  for (const id of ["plural", "plural_al"]) s.skills[id].status = "seen";
  assert.ok(!plan(s, 12).includes("plural_al") && plan(s, 12).length);
  for (let i = 0; i < 6; i++) s.history.push({ skill: "plural_al", correct: false, at: Date.now(), dimension: "production", fingerprint: `x${i}` });
  assert.ok(!weakScores(s).some((w) => w.id === "plural_al"));
});
test("une sauvegarde d'avant les compléments s'ouvre : quatre notions « à vérifier »", () => {
  const s = fresh(), ids = ["clock_quarter", "cents", "imparfait", "plural_al"];
  for (const id of ids) delete s.skills[id];
  const v = validate(JSON.parse(JSON.stringify(s)));
  for (const id of ids) assert.equal(v.skills[id].status, "unknown");
  for (const id of ids.slice(0, 3)) assert.notEqual(tierLabel(id, 0), tierLabel(id, 2));
  assert.equal(skills.length, 93);
});
