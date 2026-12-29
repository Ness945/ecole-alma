import test from "node:test";
import assert from "node:assert/strict";
import { fresh, validate } from "../frontend/js/core.js";
import { mergeStates } from "../frontend/js/sync.js";
import {
  defaultPoem, daysLeft, hasPoem, hiddenWords, isDueSoon, logPoem, newPoemGame, nextRound,
  hearPoem, placeOption, poemHint, poemMenu, poemOf, poemReport, poemView, removePoem, revealWord,
  savePoem, splitWord, stanzas, touchSlot, versesOf, wasHeard,
} from "../frontend/js/poetry.js";

const seeded = (n) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646;
const lines = (n) => Array.from({ length: n }, (_, i) => `Voici le grand vers numéro${i} chanté doucement,`).join("\n");
// Place les bons morceaux, comme une enfant qui sait sa poésie.
function solve(g) {
  const r = g.rounds[g.round];
  while (!g.solved) {
    const slot = g.target ?? g.placed.indexOf(null);
    placeOption(g, r.options.findIndex((o, i) => o === r.answers[slot] && !g.placed.includes(i)));
  }
}
const poems = [defaultPoem.text, lines(2), lines(5), lines(23), "Oh !\nAh !", "Tra la la\nUn chat noir\nTra la la\nDeux chats blancs", "« L’hiver, dit-il, l’hiver ! »\nArc-en-ciel et l’été…"];

test("chaque poésie se joue jusqu'au bout sans aide, pour 40 tirages", () => {
  for (const text of poems)
    for (const kind of ["order", "words", "show"])
      for (let n = 1; n <= 40; n++) {
        const s = fresh();
        assert.equal(savePoem(s, { title: "T", text, due: "" }), "");
        const g = newPoemGame(s, kind, seeded(n));
        if (!g) { assert.equal(kind, "words", text); continue; }
        while (!g.finished) {
          if (kind !== "show") {
            const r = g.rounds[g.round];
            assert.deepEqual([...r.options].sort(), [...r.answers].sort());
            if (kind === "order") assert.notDeepEqual(r.options, r.answers);
            solve(g);
          }
          nextRound(g);
        }
        assert.equal(g.errors, 0);
        assert.equal(g.helped, false);
      }
});
test("un essai faux garde les bons morceaux et rend les autres", () => {
  const g = newPoemGame(fresh(), "order", seeded(3)), r = g.rounds[0];
  const right = r.answers.map((a) => r.options.indexOf(a));
  for (const i of [0, 1, 3, 2]) placeOption(g, right[i]);
  assert.deepEqual(g.fixed, [true, true, false, false]);
  assert.deepEqual(g.placed, [right[0], right[1], null, null]);
  assert.equal(g.errors, 1);
  touchSlot(g, 3);
  placeOption(g, right[3]);
  assert.equal(g.placed[3], right[3], "la place touchée est remplie en premier");
  touchSlot(g, 0);
  assert.equal(g.placed[0], right[0], "un bon morceau ne bouge plus");
  placeOption(g, right[2]);
  assert.ok(g.solved);
  nextRound(g);
  assert.equal(g.round, 1);
});
test("l'aide finit toujours par résoudre, même après un mauvais placement", () => {
  for (const text of poems) for (const kind of ["order", "words"]) for (let n = 1; n < 30; n++) {
    const s = fresh(); savePoem(s, { title: "T", text, due: "" });
    const g = newPoemGame(s, kind, seeded(n)); if (!g) continue;
    placeOption(g, 0);
    for (let i = 0; i < 6 && !g.solved; i++) poemHint(g);
    assert.ok(g.solved && g.helped);
    assert.equal(new Set(g.placed).size, g.placed.length);
  }
});
test("spectacle : rien, puis une partie, puis tout est caché", () => {
  const g = newPoemGame(fresh(), "show"), count = [];
  for (let i = 0; i < 3; i++) { count.push(hiddenWords(g).length); if (i < 2) nextRound(g); }
  assert.equal(count[0], 0);
  assert.ok(count[1] > 5 && count[1] < count[2]);
  for (const k of hiddenWords(g).slice(0, 2)) revealWord(g, k);
  assert.equal(g.helped, false);
  revealWord(g, hiddenWords(g)[5]);
  assert.equal(g.helped, true);
});
test("une longue poésie est travaillée en entier au fil des parties", () => {
  const s = fresh(); savePoem(s, { title: "Longue", text: lines(23), due: "" });
  const seen = new Set();
  for (let i = 0; i < 2; i++) { const g = newPoemGame(s, "order"); g.rounds.forEach((r) => r.answers.forEach((a) => seen.add(a))); logPoem(s, g, i + 1); }
  assert.equal(seen.size, 23);
  assert.deepEqual(stanzas({ text: lines(5) }).map((x) => x.length), [5]);
});
test("ponctuation, apostrophes et texte hostile", () => {
  assert.deepEqual(splitWord("«l’hiver,"), { before: "«", word: "l’hiver", after: "," });
  assert.equal(splitWord("arc-en-ciel…").word, "arc-en-ciel");
  assert.equal(splitWord("!").word, "");
  const s = fresh(); savePoem(s, { title: '"><img src=x>', text: "<b>Un chat</b> dort\n<script>rêve</script> encore", due: "" });
  const html = poemMenu(s) + poemReport(s) + ["order", "words", "show"].map((k) => { const g = newPoemGame(s, k); return poemView(g); }).join("");
  assert.doesNotMatch(html, /<img|<script|<b>/);
});
test("saisie, date, suppression et ancienne sauvegarde", () => {
  const old = fresh();
  assert.equal("poem" in old, false);
  assert.ok(validate(structuredClone(old)));
  const s = fresh();
  assert.match(savePoem(s, { title: "", text: "Un seul vers", due: "" }), /deux vers/);
  assert.match(savePoem(s, { title: "", text: "a\nb" + "x".repeat(3001), due: "" }), /trop long/);
  assert.equal(poemOf(s), defaultPoem);
  savePoem(s, { title: " Hiver ", text: "Il neige\r\n\r\nIl vente\r\n", due: "2027-01-04" }, 5);
  assert.deepEqual(versesOf(s.poem), ["Il neige", "Il vente"]);
  assert.equal(daysLeft("2027-01-04", new Date(2026, 11, 28, 23)), 7);
  assert.equal(isDueSoon(s, new Date(2027, 0, 4)), true);
  assert.equal(isDueSoon(s, new Date(2027, 0, 5)), false);
  const again = validate(structuredClone(s));
  assert.deepEqual({ ...again.poem, task: 0 }, { ...s.poem, task: 0 });
  assert.equal(again.tasks.items.length, 1);
  assert.throws(() => validate({ ...structuredClone(s), poem: { ...s.poem, due: "2027-02-31" } }));
  assert.throws(() => validate({ ...structuredClone(s), poemLog: [{ game: "x" }] }));
  removePoem(s, 9);
  assert.equal(hasPoem(s), false);
  assert.ok(validate(structuredClone(s)));
});
test("deux appareils : la poésie la plus récente et toutes les parties sont gardées", () => {
  const a = fresh(), b = fresh();
  a.modified = 100; b.modified = 50;
  savePoem(b, { title: "École", text: "Un\nDeux", due: "" }, 40);
  logPoem(a, newPoemGame(a, "show"), 1); logPoem(b, newPoemGame(b, "order"), 2);
  for (const m of [mergeStates(a, b), mergeStates(b, a)]) {
    assert.equal(m.poem.title, "École");
    assert.deepEqual(m.poemLog.map((e) => e.at), [1, 2]);
  }
  removePoem(a, 60);
  assert.equal(hasPoem(mergeStates(a, b)), false);
});

test("les strophes du parent sont respectées", () => {
  const sizes = (text) => stanzas({ text }).map((s) => s.length);
  assert.deepEqual(sizes("a\nb\nc\n\nd\ne\nf"), [3, 3]);
  assert.deepEqual(sizes("a\nb\nc\nd\ne\nf\n \ng\nh"), [6, 2]);
  assert.deepEqual(sizes("a\n\nb\nc\n\nd"), [4], "un vers isolé rejoint sa voisine");
  assert.deepEqual(sizes("a\nb\nc\nd\ne\nf\ng\nh"), [4, 4]);
  const s = fresh();
  savePoem(s, { title: "T", text: "un\ndeux\ntrois\n\nquatre\ncinq\nsix", due: "" });
  assert.deepEqual(newPoemGame(s, "order").rounds.map((r) => r.answers), [["un", "deux", "trois"], ["quatre", "cinq", "six"]]);
});

test("vers identiques ou presque : interchangeables, avec ou sans aide", () => {
  const s = fresh();
  savePoem(s, { title: "Ronde", text: "Tourne, la ronde !\nLe hibou rit.\nTourne la ronde…\nLe renard suit.", due: "" });
  const g = newPoemGame(s, "order", seeded(5)), r = g.rounds[0], at = (t) => r.options.indexOf(t);
  for (const t of ["Tourne la ronde…", "Le hibou rit.", "Tourne, la ronde !", "Le renard suit."]) placeOption(g, at(t));
  assert.ok(g.solved); assert.equal(g.errors, 0);
  savePoem(s, { title: "R", text: "Hop !\nHop…", due: "" });
  assert.equal(newPoemGame(s, "order"), null, "rien à remettre en ordre");
});
test("aide sur la dernière place : un plateau plein et faux est rendu, et c'est dit", () => {
  const g = newPoemGame(fresh(), "order", seeded(3)), r = g.rounds[0], right = r.answers.map((a) => r.options.indexOf(a));
  // Les places 2 et 3 échangées, la première vide : l'aide remplit la dernière case libre.
  for (const [slot, piece] of [[1, 2], [2, 1], [3, 3]]) { touchSlot(g, slot); placeOption(g, right[piece]); }
  poemHint(g);
  assert.deepEqual(g.placed, [right[0], null, null, right[3]], "les morceaux mal placés reviennent");
  assert.match(g.feedback, /Replace ceux qui sont revenus/); assert.equal(g.errors, 0);
  placeOption(g, right[1]); placeOption(g, right[2]); assert.ok(g.solved && g.helped);
  for (const text of poems) for (const kind of ["order", "words"]) for (let n = 1; n < 60; n++) {
    const s = fresh(), rng = seeded(n); savePoem(s, { title: "T", text, due: "" });
    const p = newPoemGame(s, kind, rng); if (!p) continue;
    for (let i = 0; i < 400 && !p.solved; i++) {
      const act = rng();
      if (act < 0.25) poemHint(p); else if (act < 0.4) touchSlot(p, Math.floor(rng() * p.placed.length)); else placeOption(p, Math.floor(rng() * p.placed.length));
      assert.ok(p.solved || p.placed.includes(null)); assert.ok(p.solved || p.feedback !== "Bravo, tout est à sa place !");
    }
    assert.ok(p.solved);
  }
});
test("poèmes très longs, strophes irrégulières, texte changé sous le même titre", () => {
  const s = fresh(), long = Array.from({ length: 90 }, (_, i) => `Un pas de plus vers le pré ${i},`).map((v, i) => v + (i % 7 === 3 || i % 11 === 5 ? "\n" : "")).join("\n");
  assert.equal(savePoem(s, { title: "Ma poésie", text: long, due: "" }, 1), "");
  const all = stanzas(s.poem).flat(); assert.equal(all.length, 90); assert.deepEqual(all, versesOf(s.poem));
  const seen = new Set(), n = stanzas(s.poem).length;
  for (let i = 0; i < Math.ceil(n / 4); i++) { const g = newPoemGame(s, "order"); g.rounds.forEach((r) => r.answers.forEach((v) => seen.add(v))); logPoem(s, g, 10 + i); }
  assert.equal(seen.size, 90);
  assert.equal(newPoemGame(s, "order").from, 0, "puis on reprend au début");
  logPoem(s, newPoemGame(s, "order"), 50); assert.equal(newPoemGame(s, "order").from, 4);
  // Carnet plein : la reprise avance encore.
  for (let i = 0; i < 70; i++) logPoem(s, { ...newPoemGame(s, "show") }, 60 + i);
  for (let i = 0; i < 5; i++) logPoem(s, newPoemGame(s, "order"), 200 + i);
  assert.equal(newPoemGame(s, "order").from, 20);
  savePoem(s, { title: "Ma poésie", text: lines(23), due: "" }, 300);
  assert.equal(newPoemGame(s, "order").from, 0, "nouveau texte : au début");
  validate(structuredClone(s));
});
test("« Je l'ai entendue réciter » : un constat daté, sans gain ni maîtrise, réuni entre appareils", () => {
  const s = fresh(), before = structuredClone(s), day = 864e5;
  hearPoem(s, false, 10 * day);
  assert.equal(hasPoem(s), false); assert.equal(poemOf(s), defaultPoem); assert.ok(wasHeard(s));
  hearPoem(s, true, 10 * day + 1000);
  assert.deepEqual(s.poem.heard.map((h) => h.alone), [true], "le même jour, le dernier choix remplace");
  for (const k of ["stars", "seeds", "completed", "skills", "history", "rpg"]) assert.deepEqual(s[k], before[k]);
  assert.match(poemMenu(s), /Tu l’as récitée à un adulte/); assert.match(poemReport(s), /Le petit nuage, toute seule/);
  savePoem(s, { title: "Hiver", text: "Il neige\nIl vente", due: "" }, 20 * day);
  assert.equal(s.poem.heard.length, 1); assert.equal(wasHeard(s), false);
  hearPoem(s, false, 21 * day); savePoem(s, { title: "Hiver", text: "Il neige,\nIl vente !", due: "" }, 22 * day);
  assert.ok(wasHeard(s), "corriger la ponctuation garde l'étoile");
  const o = fresh(); hearPoem(o, true, 23 * day);
  for (const m of [mergeStates(s, o), mergeStates(o, s)]) { assert.equal(m.poem.title, "Hiver"); assert.equal(m.poem.heard.length, 3); validate(m); }
  removePoem(s, 30 * day); assert.equal(s.poem.heard.length, 2); validate(structuredClone(s));
  assert.throws(() => validate({ ...structuredClone(s), poem: { ...s.poem, heard: [{ title: "x", at: 1 }] } }));
});
