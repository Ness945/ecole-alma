// La maîtresse, l'échauffement, le défi sans écran et la dictée magique.
import test from "node:test";
import assert from "node:assert/strict";
import { fresh, record, validate, DAY } from "../frontend/js/core.js";
import { mergeStates } from "../frontend/js/sync.js";
import { dailyQueue, warmupQueue, warmupReady } from "../frontend/js/extras.js";
import { chooseTeacher, makeSheet, newTeacher, nextSheet, topicsOf } from "../frontend/js/teacher.js";
import { approveChallenge, changeChallenge, claimChallenge, currentChallenge, doneToday, setChallenge } from "../frontend/js/offscreen.js";
import { logWord, newDictation, nextWordIn, peekWord, placeTile, saveWords, wordStats, writeWord } from "../frontend/js/dictation.js";
test("chaque copie de Luna a une seule erreur, une correction et une explication", () => {
  for (const t of topicsOf("both"))
    for (let i = 0; i < 400; i++) {
      const x = makeSheet(t);
      assert.equal(new Set(x.lines).size, 3, t);
      assert.ok(!x.lines.includes(x.fixed), t);
      assert.equal(x.options.filter((o) => o === x.answer).length, 1);
      assert.equal(x.reasons.filter((r) => r === x.why).length, 1);
      assert.equal(new Set(x.reasons).size, 3, t);
      for (const [k, line] of x.lines.entries()) {
        const m = line.match(/^(\d+) ([+−×]) (\d+) = (\d+)$/);
        if (!m) continue;
        const r = m[2] === "+" ? +m[1] + +m[3] : m[2] === "×" ? m[1] * m[3] : m[1] - m[3];
        assert.equal(r === +m[4], k !== x.bad, line);
      }
    }
});
test("corriger Luna enregistre une réponse par copie et respecte les leçons pas encore vues", () => {
  const s = fresh();
  for (const t of topicsOf("maths")) s.skills[t].status = "not_seen";
  assert.equal(newTeacher("maths", s.skills), null);
  s.skills.tables.status = "seen";
  const g = newTeacher("maths", s.skills);
  assert.ok(g.topics.every((t) => t === "tables"));
  for (let r = 0; r < 4; r++) {
    assert.equal(chooseTeacher(g, g.x.bad), null);
    chooseTeacher(g, g.x.options.indexOf(g.x.answer));
    if (r === 1) chooseTeacher(g, g.x.reasons.findIndex((x) => x !== g.x.why));
    const { skill, ...e } = chooseTeacher(g, g.x.reasons.indexOf(g.x.why));
    assert.equal(e.assisted, r === 1);
    record(s, skill, e);
    nextSheet(g);
  }
  assert.ok(g.finished && g.clean === 3);
  validate(s);
});
test("échauffement : trois notions vues il y a au moins deux jours, une fois par jour", () => {
  const s = fresh(), now = Date.now();
  for (const [id, days] of [["addition", 5], ["noun", 3], ["doubles", 4], ["verb", 0], ["problem", 9]]) {
    s.skills[id].status = "seen";
    record(s, id, { correct: true, assisted: false, skip: false, dimension: "production", fingerprint: id }, now - days * DAY);
  }
  const q = warmupQueue(s, now);
  assert.equal(q.length, 3);
  assert.deepEqual([...q].sort(), ["addition", "doubles", "noun"]);
  assert.equal(q[1], "noun", "français et maths alternent");
  assert.deepEqual(dailyQueue(s, now), q);
  assert.ok(warmupReady(s, now));
  assert.ok(!warmupReady(fresh(), now));
});
test("défi sans écran : annoncé, validé par le parent, un seul par jour", () => {
  const s = fresh(), first = currentChallenge(s).text;
  changeChallenge(s, 10);
  assert.notEqual(currentChallenge(s).text, first);
  assert.equal(approveChallenge(s, 11), "");
  assert.equal(setChallenge(s, "Compter les marches", 12), "");
  claimChallenge(s, 13);
  assert.equal(approveChallenge(s, 14), "offscreen:13");
  assert.ok(doneToday(s, 15) && !currentChallenge(s).custom);
  claimChallenge(s, 16);
  assert.equal(currentChallenge(s).claimed, 0);
  assert.equal(currentChallenge({ ...s, offscreen: { ...s.offscreen, n: 22 } }).text, first);
  validate(s);
  assert.throws(() => validate({ ...s, offscreen: { at: 1 } }));
});
test("dictée : composer, écrire de mémoire, retenir ce qui est su", () => {
  const s = fresh();
  assert.match(saveWords(s, "ok, 1234", 5), /ne convient pas/);
  assert.equal(saveWords(s, "forêt\nl'école, forêt ; Noël", 5), "");
  assert.deepEqual(s.dictation.words, ["forêt", "l’école", "Noël"]);
  const g = newDictation(s);
  while (!g.finished) {
    if (g.round === 0) {
      const bad = g.tiles.findIndex((l) => l !== [...g.word][0]);
      for (const _ of [...g.word]) placeTile(g, g.placed.length ? g.tiles.findIndex((t, i) => !g.placed.includes(i)) : bad);
      assert.equal(g.phase, "build");
    }
    for (const l of [...g.word].slice(g.placed.length)) placeTile(g, g.tiles.findIndex((x, i) => x === l && !g.placed.includes(i)));
    assert.equal(g.phase, "write", g.word);
    if (g.round === 1) assert.equal(writeWord(g, "zzz"), null);
    if (g.round === 2) (peekWord(g), peekWord(g));
    const e = writeWord(g, g.word.toUpperCase().replace("’", "'"));
    assert.equal(e.ok, g.round === 0);
    logWord(s, e, 100 + g.round);
    nextWordIn(g);
  }
  assert.equal(wordStats(s).filter((w) => w.row).length, 1);
  validate(s);
});
test("la reprise sur un autre appareil garde mots, dictées et défis", () => {
  const a = fresh(), b = fresh();
  saveWords(a, "mer", 10);
  saveWords(b, "lune", 20);
  logWord(a, { word: "mer", ok: true }, 11);
  logWord(b, { word: "lune", ok: false }, 21);
  claimChallenge(a, 30);
  approveChallenge(a, 31);
  setChallenge(b, "Lire une page", 40);
  for (const base of [null, { ...fresh(), status: Object.fromEntries(Object.keys(a.skills).map((k) => [k, "unknown"])) }]) {
    const m = mergeStates(a, b, base);
    assert.deepEqual(m.dictation.words, ["lune"]);
    assert.equal(m.dictationLog.length, 2);
    assert.equal(m.offscreen.custom, "Lire une page");
    assert.equal(m.offscreen.done.length, 1);
  }
});
