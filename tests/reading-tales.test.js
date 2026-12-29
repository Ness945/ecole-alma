import test from "node:test";
import assert from "node:assert/strict";
import { fresh, record, reward, validate } from "../frontend/js/core.js";
import { activities, validActivity } from "../frontend/js/activities.js";
import { tales } from "../frontend/js/reading-tales-data.js";
import { linesOf, nextTale, questionOf, readTimes, readingTales as R, sentences } from "../frontend/js/reading-tales.js";
const WORDS = { 1: [35, 50], 2: [60, 85], 3: [95, 125] };
const count = (s) => s.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
const plain = (s) => s.toLowerCase().replace(/[.!?]/g, "").trim();
const state = () => fresh();
// Chaque geste passe par la sauvegarde : la partie doit rester lisible.
const save = (g) => {
  const copy = JSON.parse(JSON.stringify(g));
  if (!copy.finished) assert.ok(validActivity({ id: R.id, at: 1, game: copy }), JSON.stringify(copy));
  assert.ok(g.finished || /tale-page/.test(R.view(copy, state())));
  return copy;
};
function play(id, answer, prove) {
  let g = save(R.start(state(), { tale: id }));
  const entries = [];
  const act = (name, data) => {
    const r = R.act(g, name, data);
    if (r.entry) entries.push(r.entry);
    g = save(g);
    return r;
  };
  act("go");
  for (let guard = 0; !g.finished; guard++) {
    assert.ok(guard < 80, "la partie se termine toujours");
    if (g.phase === "ask") {
      const q = questionOf(g);
      for (const i of [...g.pick]) if (q.t === "order") act("pick", { i });
      for (const i of answer(g, q)) act("pick", { i: String(i) });
      act("check");
    } else if (g.phase === "proof") act("proof", { i: String(prove(g, questionOf(g))) });
    else act("next");
  }
  return { g, entries };
}
const good = (g, q) => (q.t === "order" ? q.a.map((_, i) => i) : [0]);
const wrong = (g, q) => (q.t === "order" ? q.a.map((_, i) => i).reverse() : [g.mix.find((i) => i && !g.out.includes(i))]);
const goodProof = (g, q) => q.p.at(-1);
const badProof = (g, q) => sentences(tales.find((t) => t.id === g.tale)).findIndex((_, i) => !q.p.includes(i) && !g.proofs.includes(i));

test("quinze récits, trois niveaux, longueurs et phrases tenues", () => {
  assert.equal(tales.length, 15);
  assert.equal(new Set(tales.map((t) => t.id)).size, 15);
  assert.equal(new Set(tales.map((t) => t.title)).size, 15);
  for (const kind of ["Recette", "Lettre", "Documentaire", "Enquête"]) assert.ok(tales.some((t) => t.kind === kind), kind);
  for (const l of [1, 2, 3]) assert.equal(tales.filter((t) => t.level === l).length, 5);
  for (const t of tales) {
    const list = sentences(t), n = count(list.join(" "));
    assert.ok(n >= WORDS[t.level][0] && n <= WORDS[t.level][1], `${t.id} : ${n} mots`);
    assert.equal(new Set(list).size, list.length);
    for (const s of list) assert.ok(count(s) <= 20, s);
    assert.equal(linesOf(t).map((l) => l.text).join(" "), list.join(" "), "aucun mot perdu ligne à ligne");
    for (const big of [false, true]) for (const l of linesOf(t, big)) assert.ok(l.text.length <= 30 && !/^[?!:;»]|«$/.test(l.text), l.text);
  }
});
test("questions : preuves existantes, options distinctes, ordre unique, aide sans réponse", () => {
  const kinds = {};
  for (const t of tales) {
    const list = sentences(t);
    assert.ok(t.q.length >= 4 && t.q.length <= 5, t.id);
    assert.ok(new Set(t.q.map((q) => q.t)).size >= 3, t.id);
    for (const q of t.q) {
      const at = `${t.id} : ${q.q}`;
      kinds[q.t] = (kinds[q.t] || 0) + 1;
      assert.ok(q.p.length && q.p.every((i) => Number.isInteger(i) && list[i]) && new Set(q.p).size === q.p.length, at);
      assert.equal(new Set(q.a.map(plain)).size, q.a.length, at);
      assert.ok(q.h && q.a.every((a) => a.length <= 45), at);
      assert.ok(!plain(q.h).includes(plain(q.a[0])), `aide trop bavarde, ${at}`);
      if (q.t === "order") {
        assert.ok(q.a.length === 3 || q.a.length === 4, at);
        assert.equal(q.p.length, q.a.length, at);
        assert.ok(q.p.every((v, i) => !i || v > q.p[i - 1]), at);
      } else {
        assert.equal(q.a.length, 3, at);
        assert.ok(q.w && list.length - q.p.length >= 2, at);
        assert.equal(q.a.filter((a) => /\.$/.test(a)).length % 3, 0, `ponctuation des réponses, ${at}`);
        // Un extrait cité dans la question existe bien dans le récit.
        const cited = q.q.match(/« (.+?) »/)?.[1];
        if (q.t === "pronoun") assert.ok(cited, at);
      }
    }
  }
  for (const k of ["info", "order", "pronoun", "infer", "word"]) assert.ok(kinds[k] >= 9, `${k} : ${kinds[k]}`);
});
test("typographie française", () => {
  const all = JSON.stringify(tales).replace(/\\"/g, "");
  assert.doesNotMatch(all, /\p{L}'\p{L}/u);
  for (const t of tales)
    for (const s of [t.title, ...sentences(t), ...t.q.flatMap((q) => [q.q, q.h, q.w, ...q.a])]) {
      assert.doesNotMatch(s, /[^ ][?!:;»]|«[^ ]|  |\.\.\./, s);
      assert.doesNotMatch(s, /Luna/, "Luna aide : elle n’est pas dans les histoires");
    }
});
test("joueuse parfaite : tout est noté réussi, sans aide, une fois par question", () => {
  for (const t of tales) {
    const { g, entries } = play(t.id, good, goodProof);
    assert.equal(entries.length, t.q.length);
    assert.equal(g.good, t.q.length);
    assert.ok(entries.every((e) => e.skill === "reading" && e.correct && !e.assisted && !e.skip && e.error === "" && e.prompt.length <= 140));
    assert.deepEqual(entries.map((e) => e.dimension), t.q.map((q) => (q.t === "order" ? "manipulation" : "recognition")));
    assert.equal(R.rewardId(g), t.id);
    assert.ok(R.praise(g));
  }
  const prints = tales.flatMap((t) => play(t.id, good, goodProof).entries.map((e) => e.fingerprint));
  assert.equal(new Set(prints).size, prints.length);
});
test("joueuse maladroite : elle termine aussi, un seul essai compte", () => {
  for (const t of tales) {
    const { g, entries } = play(t.id, wrong, badProof);
    assert.equal(entries.length, t.q.length);
    assert.equal(g.good, 0);
    assert.ok(entries.every((e) => !e.correct && e.error.startsWith("reading_")));
  }
});
test("preuve manquée deux fois : signalée, la réponse reste juste", () => {
  for (const t of tales) {
    const { entries } = play(t.id, good, badProof);
    t.q.forEach((q, i) => {
      assert.equal(entries[i].correct, true);
      assert.equal(entries[i].assisted, false);
      assert.equal(entries[i].error, q.t === "order" ? "" : "reading_proof");
    });
  }
});
test("premier échec : Luna renvoie à la phrase, sans donner la réponse", () => {
  const g = R.start(state(), { tale: "bonnet" });
  R.act(g, "go");
  R.act(g, "pick", { i: 1 });
  R.act(g, "check");
  const html = R.view(g, state()), luna = html.match(/tale-luna[^>]*>(.*?)<\/p>/)[1];
  assert.match(luna, /Pas encore.*Elle regarde sous le lit/);
  assert.doesNotMatch(html, /La réponse est/);
  assert.match(html, /<mark>Elle regarde sous le lit/);
  R.act(g, "pick", { i: 1 });
  assert.deepEqual(g.pick, [], "la réponse écartée ne se reprend pas");
  R.act(g, "pick", { i: 0 });
  assert.equal(R.act(g, "check").entry, undefined);
  assert.equal(g.phase, "done");
});
test("écouter ou demander de l'aide rend la réponse aidée", () => {
  const first = (prepare) => {
    const g = R.start(state(), { tale: "luciole" });
    prepare(g);
    if (g.phase === "read") R.act(g, "go");
    R.act(g, "pick", { i: 0 });
    let r = R.act(g, "check");
    if (g.phase === "proof") r = R.act(g, "proof", { i: questionOf(g).p[0] });
    return { g, e: r.entry };
  };
  assert.equal(first(() => {}).e.assisted, false);
  const heard = first((g) => assert.match(R.act(g, "hear", { what: "text" }).say, /^Tom n’arrive pas/));
  assert.equal(heard.e.assisted, true);
  R.act(heard.g, "next");
  assert.equal(heard.g.heard, true, "l'histoire entendue aide pour toutes ses questions");
  const spoke = first((g) => (R.act(g, "go"), assert.match(R.act(g, "hear", { what: "question" }).say, /^Où se pose/)));
  assert.equal(spoke.e.assisted, true);
  R.act(spoke.g, "next");
  assert.equal(spoke.g.spoke, false, "la question lue n'aide que pour elle");
  const hint = first((g) => (R.act(g, "go"), R.act(g, "hint"), R.act(g, "hint"), R.act(g, "hint")));
  assert.deepEqual([hint.e.assisted, hint.e.hints, hint.e.correct], [true, 2, true]);
  const g = R.start(state(), { tale: "luciole" });
  R.speech(g);
  assert.equal(g.heard, false);
  assert.match(R.view(g, { settings: { sound: false } }), /act-listen/);
});
test("réglages de lecture : taille et ligne à ligne, gardés pour l'histoire suivante", () => {
  const g = R.start(state(), { tale: "marelle" });
  assert.equal(g.ruler, false);
  R.act(g, "ruler");
  for (let i = 0; i < 60; i++) R.act(g, "line", { by: "1" });
  assert.equal(g.line, linesOf(tales.find((t) => t.id === "marelle")).length - 1);
  assert.equal(R.key(g, "ArrowRight"), null);
  R.key(g, "ArrowUp");
  R.act(g, "size");
  assert.ok(g.big && g.line === 0 && R.valid(g));
  assert.ok(R.start(state(), { tale: "lune" }).ruler);
  R.act(g, "ruler");
  R.act(g, "size");
});
test("parties abîmées refusées, gestes inattendus sans effet", () => {
  const base = R.start(state(), { tale: "tomate" });
  assert.equal(R.start(state(), { tale: "absente" }), null);
  for (const bad of [{ tale: "x" }, { k: 9 }, { mix: [0, 0, 1] }, { pick: [7] }, { phase: "fin" }, { phase: "proof" }, { phase: "done" }, { hints: 5 }, { out: [0] }, { proofs: [99] }, { line: -1 }, { big: "oui" }, { good: 4 }])
    assert.equal(R.valid({ ...base, ...bad }), false, JSON.stringify(bad));
  assert.equal(validActivity({ id: R.id, at: 1, game: {} }), false);
  const before = JSON.stringify(base);
  for (const [n, d] of [["check"], ["pick", { i: 0 }], ["proof", { i: 0 }], ["next"], ["hint"], ["line", { by: 1 }], ["pane", { pane: "question" }], ["zzz"]]) R.act(base, n, d);
  assert.equal(JSON.stringify(base), before);
});
test("menu : histoires lues marquées, la prochaine proposée", () => {
  const s = state();
  assert.equal(nextTale(s).id, tales[0].id);
  for (const t of tales) {
    assert.equal(nextTale(s).id, t.id);
    reward(s, { id: `act:reading-tales:${t.id}:2026-01-01`, index: 3, queue: Array(3).fill("noun") });
    assert.equal(readTimes(s, t.id), 1);
  }
  assert.equal(nextTale(s).id, tales[0].id, "tout est lu : on relit depuis le début");
  const html = R.menu(s, R.start(s, { tale: "banc" }));
  assert.equal(html.match(/data-tale=/g).length, 15);
  assert.match(html, /act-resume/);
  assert.match(html, /toutes les histoires/);
  assert.equal(activities["reading-tales"], R);
});
test("les réponses s'enregistrent dans une vraie sauvegarde", () => {
  const s = state();
  s.skills.reading.status = "seen";
  for (const e of play("monstre", good, badProof).entries) {
    const { skill, ...result } = e;
    record(s, skill, result);
  }
  s.activity = { id: R.id, at: 1, game: R.start(s, { tale: "banc" }) };
  const kept = validate(JSON.parse(JSON.stringify(s)));
  assert.equal(kept.history.length, 5);
  assert.equal(kept.activity.game.tale, "banc");
});
