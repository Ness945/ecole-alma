import test from "node:test";
import assert from "node:assert/strict";
import { addPiece, breakPiece, groupPieces, needsScratch, newCubes, newSheet, operationIn, resultOf, writeDigit } from "../frontend/js/scratch.js";

test("le brouillon accompagne les calculs, pas les autres questions", () => {
  assert.ok(needsScratch("add_carry", "Combien font 38 + 27 ?"));
  assert.ok(needsScratch("problem", "Le dragon a 68 fruits. Il en donne 39. Combien lui en reste-t-il ?"));
  assert.ok(needsScratch("halves", "Quelle est la moitié de 12 ?"));
  assert.ok(!needsScratch("mass_cap", "Quel instrument sert à peser ?"));
  assert.ok(!needsScratch("compare", "Quel est le plus grand : 445 ou 461 ?"));
  assert.ok(!needsScratch("reading", "Il a 2 chats et 3 chiens."));
});
test("seule une opération déjà écrite est rangée d'avance", () => {
  assert.deepEqual(operationIn("Combien font 38 + 27 ?"), { a: 38, b: 27, op: "+" });
  assert.deepEqual(operationIn("Combien font 103 − 8 ?"), { a: 103, b: 8, op: "−" });
  for (const t of ["Le dragon a 68 fruits. Il en donne 39.", "7 + … = 10. Quel nombre manque ?", "3 × 4", "2 + 3 + 4", "38 + 27 = 65"]) assert.equal(operationIn(t), null, t);
});
test("les nombres se rangent par la droite et le résultat s'écrit des unités vers la gauche", () => {
  const g = newSheet({ a: 103, b: 8, op: "−" });
  assert.deepEqual(g.v, { top0: "1", top1: "0", top2: "3", low2: "8" });
  assert.equal(resultOf(g), "", "la réponse n'est jamais donnée");
  writeDigit(g, "5");
  writeDigit(g, "9");
  assert.equal(resultOf(g), "95");
});
test("une feuille vide : 38, puis 27, puis le résultat ; une retenue à deux chiffres", () => {
  const g = newSheet(null);
  for (const d of "382756") writeDigit(g, d);
  assert.deepEqual([g.v.top1, g.v.top2, g.v.low1, g.v.low2, g.v.res2, g.v.res1], ["3", "8", "2", "7", "5", "6"]);
  g.cell = "keep2";
  writeDigit(g, "1");
  writeDigit(g, "2");
  assert.equal(g.v.keep2, "12");
  const gap = newSheet(null);
  gap.v = { res0: "1", res2: "3" };
  assert.equal(resultOf(gap), "", "un trou n'est pas un nombre");
});
test("casser une barre puis regrouper dix cubes", () => {
  const p = newCubes();
  addPiece(p, 1);
  assert.ok(breakPiece(p, 1));
  assert.deepEqual([p[1].length, p[2].length], [0, 10]);
  assert.ok(groupPieces(p, 2));
  assert.deepEqual([p[1].length, p[2].length], [1, 0]);
  assert.equal(groupPieces(p, 2), false);
  assert.equal(breakPiece(p, 2), false);
});
