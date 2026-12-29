// La dictée magique : écriture, écoute, adulte, sorties, carnet et reprise. Mots courants, aucun texte d'auteur.
import test from "node:test";
import assert from "node:assert/strict";
import { fresh, validate } from "../frontend/js/core.js";
import { mergeStates } from "../frontend/js/sync.js";
import { adultStep, dictationParentPanel, dictationView, excuse, hasVoice, logWord, missOf, newDictation, nextWordIn, peekWord, placeTile, saveWords, setMode, skipWord, wordStats, writeWord } from "../frontend/js/dictation.js";
const seeded = (n) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646;
const game = (words, voice = true, s = fresh()) => (assert.equal(saveWords(s, words, 1), ""), newDictation(s, seeded(7), voice));
const build = (g) => { for (const l of [...g.word].slice(g.placed.length)) placeTile(g, g.tiles.findIndex((x, i) => x === l && !g.placed.includes(i))); };
const ready = (word, voice) => { const g = game(word, voice); build(g); assert.equal(g.phase, "write", word); return g; };

test("signes, majuscules, œ, mots composés et groupes de mots : la bonne écriture est acceptée", () => {
  for (const [word, ...typed] of [
    ["l’école", "l'école", "L’ÉCOLE", " l‘école ", "l´école"], ["grand-mère", "grand‑mère", "grand–mère", "Grand - mère"], ["cœur", "coeur", "CŒUR"],
    ["coeur", "cœur"], ["œuf", "oeuf"], ["Noël", "noël", "Noe\u0308l"], ["un petit chat", "un  petit\u00a0chat"], ["aujourd'hui", "aujourd’hui"], ["arc-en-ciel", "arc-en-ciel"], ["ça", "ça"],
    ["le petit cœur en papier", "le petit coeur en papier"],
  ]) for (const t of typed) assert.equal(writeWord(ready(word), t)?.ok, true, `${word} / ${t}`);
  const g = ready("cœur"); writeWord(g, "coeur"); assert.match(g.note, /collés/);
  const n = ready("Noël"); writeWord(n, "noël"); assert.match(n.note, /majuscule/);
  assert.match(dictationView(ready("fée")), /maxlength="40".*autocapitalize="none" autocorrect="off" spellcheck="false"/);
});
test("saisie de la liste : puces, tirets, doublons, refus clairs", () => {
  const s = fresh();
  assert.equal(saveWords(s, "- maison\n• jardin.\nCœur\ncoeur ; grand–père", 1), "");
  assert.deepEqual(s.dictation.words, ["maison", "jardin", "coeur", "grand-père"]);
  assert.match(saveWords(s, "chat - chien", 1), /un seul mot par ligne/);
  assert.match(saveWords(s, "m2", 1), /ne convient pas/);
});
test("lettres en double : les tuiles égales sont interchangeables", () => {
  const g = game("ballon"), l = g.tiles.flatMap((x, i) => (x === "l" ? [i] : [])).reverse();
  assert.equal(l.length, 2);
  for (const c of "ballon") placeTile(g, c === "l" ? l.shift() : g.tiles.findIndex((x, i) => x === c && !g.placed.includes(i)));
  assert.equal(g.phase, "write");
});
test("la faute probable est dite simplement, sans donner le mot", () => {
  for (const [word, typed, kind] of [
    ["forêt", "foret", "accent"], ["garçon", "garcon", "accent"], ["école", "ecole", "accent"], ["ballon", "balon", "double"], ["maman", "mamman", "double"], ["petit", "peti", "silent"], ["petit chat", "peti chat", "silent"],
    ["hiver", "iver", "silent"], ["souris", "souri", "silent"], ["maison", "maisons", "silent"], ["grand-mère", "grand mère", "sign"], ["l’école", "lécole", "sign"], ["un chat", "unchat", "sign"], ["lapin", "lapon", "other"], ["cheval", "ceval", "other"],
  ]) {
    const [miss, note] = missOf(word, typed);
    assert.equal(miss, kind, `${word} / ${typed}`);
    const g = ready(word); assert.equal(writeWord(g, typed), null);
    assert.ok(!g.note.includes(word), g.note);
    if (kind !== "other") assert.ok(note);
  }
});
test("réécouter n'est jamais une aide ; seul « voir le mot » l'est", () => {
  const g = ready("lune");
  for (let i = 0; i < 9; i++) dictationView(g);
  assert.deepEqual(writeWord(g, "lune"), { word: "lune", ok: true });
  const h = ready("lune"); peekWord(h); peekWord(h);
  assert.deepEqual(writeWord(h, "lune"), { word: "lune", ok: false, help: true });
  // Deux fautes : le mot n'est pas montré d'office, il est proposé.
  const w = ready("lune"); writeWord(w, "lume"); writeWord(w, "lumi");
  assert.equal(w.peek || w.helped, false); assert.match(w.note, /Tu peux regarder le mot/);
  assert.match(dictationView(w), /Écouter lentement/);
});
test("mal entendu ou tapé à côté : ni faute, ni preuve", () => {
  const s = fresh(), g = game("lune", true, s); build(g);
  excuse(g, "hear"); assert.equal(g.hear, false, "rien à expliquer avant un essai");
  writeWord(g, "lume"); excuse(g, "hear"); excuse(g, "hear");
  writeWord(g, "lunr"); excuse(g, "slip"); assert.equal(g.draft, "lunr");
  const e = writeWord(g, "lune");
  assert.deepEqual(e, { word: "lune", ok: true, hear: true, slip: true });
  logWord(s, e, 10);
  assert.deepEqual([wordStats(s)[0].real, wordStats(s)[0].row], [0, 0]);
  assert.match(dictationParentPanel(s), /À revoir :<\/strong> aucun.*Écoute ou saisie difficile :<\/strong> lune \(mal entendu, tapé à côté\)/);
  logWord(s, { word: "lune", ok: true }, 11); logWord(s, { word: "lune", ok: true, hear: true }, 12); logWord(s, { word: "lune", ok: true }, 13);
  assert.equal(wordStats(s)[0].row, 2, "une écoute difficile n'efface pas les réussites");
  // Une vraie faute reste une faute, même après une excuse.
  const h = ready("ballon"); writeWord(h, "balon"); writeWord(h, "ballom"); excuse(h, "slip");
  assert.deepEqual(writeWord(h, "ballon"), { word: "ballon", ok: false, slip: true, miss: "double" });
  logWord(s, { word: "lune", ok: false, miss: "double" }, 14);
  assert.match(dictationParentPanel(s), /À revoir :<\/strong> lune \(consonne double\)/);
  validate(structuredClone(s));
});
test("dictée par l'adulte : le mot n'est à l'écran qu'à sa demande, et ce n'est pas une aide", () => {
  const g = game("citrouille\nplume"); setMode(g, "adult");
  const secret = () => !dictationView(g).includes(g.word);
  assert.equal(g.adult, "give"); assert.ok(secret());
  placeTile(g, 0); assert.equal(g.placed.length, 0);
  adultStep(g, "show"); assert.ok(!secret());
  adultStep(g, ""); assert.ok(secret());
  build(g); assert.ok(secret());
  adultStep(g, "give"); adultStep(g, "show"); assert.equal(writeWord(g, g.word), null); adultStep(g, "");
  writeWord(g, "zzz"); excuse(g, "hear"); assert.equal(g.adult, "give"); adultStep(g, "");
  assert.deepEqual(writeWord(g, g.word), { word: g.word, ok: true, hear: true });
  nextWordIn(g); assert.equal(g.adult, "give");
});
test("voix : absente, présente ou pas encore connue", () => {
  assert.equal(hasVoice([]), null);
  assert.equal(hasVoice(undefined), null);
  assert.equal(hasVoice([{ lang: "en-US" }]), false);
  assert.equal(hasVoice([{ lang: "en-US" }, { lang: "fr_CA" }]), true);
  assert.equal(hasVoice([{ lang: "fr-FR" }], "en-GB"), false);
  const g = game("lune"); setMode(g, "look"); g.trouble = "voice";
  assert.match(dictationView(g), /pas de voix française.*Un adulte me lit les mots/s);
  assert.ok(dictationView(g).includes('<p class="dictation-word">lune</p>'));
});
test("au hasard, 2 000 parties de mots longs finissent toujours ; passer est toujours possible", () => {
  const rng = seeded(11), long = "anticonstitutionnellemen\nun grand arc-en-ciel\nmoissonneuse-batteuse\nl’hippopotame\nassaisonnement";
  for (let n = 0; n < 2000; n++) {
    const g = game(long);
    for (let steps = 0; g.phase === "build"; steps++) {
      assert.ok(steps < 900, g.word);
      const left = g.tiles.map((_, i) => i).filter((i) => !g.placed.includes(i));
      placeTile(g, left[Math.floor(rng() * left.length)]);
    }
    assert.ok(g.tiles.length >= g.placed.length && new Set(g.placed).size === [...g.word].length);
    for (let i = 0; i < 5; i++) writeWord(g, "x" + i);
    assert.equal(g.phase, "write"); assert.match(dictationView(g), /dictation-skip/);
    assert.equal(skipWord(g).ok, false); assert.equal(skipWord(g), null);
    nextWordIn(g); assert.equal(g.round, 1);
  }
  const s = fresh(), g = game("mer\nlac", true, s);
  while (!g.finished) { logWord(s, skipWord(g), 5 + g.round); nextWordIn(g); }
  assert.equal(g.written, 0); assert.match(dictationView(g), /quand tu veux/);
  assert.equal(wordStats(s)[0].row, 0); validate(s);
});
test("carnet : anciennes entrées valides, champs nouveaux vérifiés, deux appareils réunis", () => {
  const s = fresh(); s.dictationLog = [{ word: "mer", ok: true, at: 1 }];
  validate(structuredClone(s));
  for (const bad of [{ hear: "oui" }, { miss: 3 }, { miss: "x".repeat(13) }, { skip: false }])
    assert.throws(() => validate({ ...structuredClone(s), dictationLog: [{ word: "mer", ok: true, at: 1, ...bad }] }));
  // La liste change sur l'autre appareil pendant une dictée : la partie se termine, le carnet garde tout.
  const a = fresh(), b = fresh(); saveWords(a, "mer\nlac", 10);
  const g = newDictation(a); saveWords(b, "neige", 20); logWord(b, { word: "neige", ok: true, hear: true }, 21);
  const first = g.word; build(g); logWord(a, writeWord(g, g.word), 22); nextWordIn(g); logWord(a, skipWord(g), 23); nextWordIn(g);
  assert.ok(g.finished);
  for (const m of [mergeStates(a, b), mergeStates(b, a)]) {
    assert.deepEqual(m.dictation.words, ["neige"]);
    assert.deepEqual(m.dictationLog.map((e) => [e.at, e.hear ?? e.skip ?? null]), [[21, true], [22, null], [23, true]]);
    assert.equal(m.dictationLog[1].word, first);
    assert.deepEqual(mergeStates(m, a).dictationLog, m.dictationLog, "une seconde fusion ne change rien");
  }
});
