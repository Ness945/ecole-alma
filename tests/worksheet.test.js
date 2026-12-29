import test from "node:test";
import assert from "node:assert/strict";
import { skills } from "../frontend/js/content.js";
import { fresh, validate } from "../frontend/js/core.js";
import { addHomework } from "../frontend/js/notebook.js";
import { impose } from "../frontend/js/imposed.js";
import { maxTier, TIERED } from "../frontend/js/progression.js";
import { SEEDS, findSheet, keyHtml, makeSheet, posedOf, printable, proposals, reminder, sheetHtml, worksheetAct, worksheetPanel, worksheetView } from "../frontend/js/worksheet.js";
const ids = skills.map((s) => s.id).filter(printable), tiers = (id) => (TIERED.has(id) ? maxTier(id) + 1 : 1);
const text = (html) => html.replace(/<[^>]*>/g, " ").replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const look = (q) => [q.passage, q.prompt, q.kind === "order" ? q.answer : "", q.figure, [...q.options].sort()].join("|");
const NOW = new Date("2026-03-18T15:00:00").getTime();
const entry = (skill, correct, at, i = 0) => ({ skill, correct, assisted: false, skip: false, dimension: "production", at, fingerprint: `${skill}${i}`, error: "", prompt: "Combien font 38 + 27 ?", answer: correct ? "65" : "55", expected: "65" });

test("toutes les notions, tous les paliers, de nombreuses graines : une fiche complète et propre", () => {
  assert.equal(ids.length, skills.length - 3);
  for (const id of ids)
    for (let tier = 0; tier < tiers(id); tier++)
      for (let k = 0; k < 25; k++) {
        const s = makeSheet([{ id, tier }], (k * 1327 + tier) % SEEDS), n = s.questions.length, sheet = sheetHtml(s), key = keyHtml(s);
        assert.ok(n >= 6 && n <= 10, `${id} ${tier} : ${n} questions`);
        assert.equal(new Set(s.questions.map(look)).size, n, "doublon : " + id);
        assert.doesNotMatch(text(sheet), /écran|emoji|tablette|clique|appuie|(?:^|[.!?] )touche\b|écoute le|indice :|construis/i, id);
        assert.doesNotMatch(sheet, /undefined|NaN|\[object/, id);
        assert.doesNotMatch(sheet, /<(button|input|audio)|data-action|🔊/);
        for (const q of s.questions) {
          assert.ok(q.answer && text(key).includes(q.answer), `${id} : réponse absente du corrigé`);
          if (q.kind === "choice") {
            assert.ok(q.options.length >= 2 && new Set(q.options).size === q.options.length);
            assert.equal(q.options.filter((o) => o === q.answer).length, 1, `${id} : une seule case juste`);
          }
        }
        assert.ok(sheet.includes(s.code) && key.includes(s.code), "même numéro");
      }
});
test("la fiche ne dépend d’aucune réponse : la changer ne change pas une lettre", () => {
  for (const id of ids)
    for (let k = 0; k < 6; k++) {
      const s = makeSheet([{ id, tier: 1 }], k * 4001), blind = { ...s, questions: s.questions.map((q) => ({ ...q, answer: "SECRET", also: ["SECRET"], how: "SECRET" })) };
      assert.equal(sheetHtml(blind), sheetHtml(s));
    }
  // La bonne case n'est pas toujours à la même place.
  const places = ids.flatMap((id) => makeSheet([{ id, tier: 1 }], 77).questions.filter((q) => q.options.length === 3).map((q) => q.options.indexOf(q.answer)));
  for (const p of [0, 1, 2]) assert.ok(places.filter((x) => x === p).length > places.length * 0.25);
});
test("mélanges de deux à quatre notions : 6 à 10 questions, chaque notion présente, sans doublon", () => {
  for (let k = 0; k < 600; k++) {
    const n = 2 + (k % 3), plan = Array.from({ length: n }, (_, i) => ids[(k * 7 + i * 13) % ids.length]).map((id) => ({ id, tier: k % tiers(id) })), s = makeSheet(plan, (k * 911) % SEEDS);
    assert.ok(s.questions.length >= 6 && s.questions.length <= 10, `${plan.map((p) => p.id)} ${s.questions.length}`);
    assert.equal(new Set(s.questions.map(look)).size, s.questions.length);
    assert.deepEqual([...new Set(s.questions.map((q) => q.skill))], plan.map((p) => p.id));
  }
});
test("les calculs du corrigé sont justes, et posés quand il y a une retenue ou un échange", () => {
  let posed = 0;
  for (const id of ["addition", "subtract", "add_carry", "sub_borrow", "mental10", "tables", "multiplication"])
    for (let tier = 0; tier < tiers(id); tier++)
      for (let k = 0; k < 40; k++)
        for (const q of makeSheet([{ id, tier }], k * 613).questions) {
          const m = q.prompt.match(/(\d+) ([+−×]) (\d+)/);
          if (!m) continue;
          const [x, y] = [Number(m[1]), Number(m[3])];
          assert.equal(Number(q.answer), m[2] === "+" ? x + y : m[2] === "−" ? x - y : x * y);
          if (q.posed) posed++;
          if (["add_carry", "sub_borrow"].includes(id) && y >= 10 && x >= 10) assert.equal(q.kind, "posed", q.prompt);
        }
  assert.ok(posed > 500);
  assert.equal(posedOf({ skill: "addition", prompt: "Combien font 31 + 27 ?" }), null);
  assert.deepEqual(posedOf({ skill: "sub_borrow", prompt: "Combien font 80 − 74 ?" }), [80, "−", 74]);
});
test("les schémas restent, en noir sur blanc", () => {
  for (const id of ["clock", "shapes", "grid", "data"])
    for (const q of makeSheet([{ id, tier: 1 }], 12).questions) {
      // Une question sur les formes peut se passer de dessin (« Quelle forme n'a aucun coin ? »), jamais en parler sans le montrer.
      if (id !== "shapes" || /cette (forme|figure)/i.test(q.prompt)) assert.match(q.figure, id === "data" ? /<table/ : /<svg/);
      assert.deepEqual([...new Set(q.figure.match(/#[0-9a-f]{3,6}/g) ?? [])].filter((c) => !["#fff", "#111"].includes(c)), []);
    }
});
test("un numéro redonne exactement la fiche ; un numéro faux est refusé", () => {
  for (let k = 0; k < 200; k++) {
    const plan = Array.from({ length: 1 + (k % 4) }, (_, i) => ids[(k * 5 + i * 11) % ids.length]).map((id) => ({ id, tier: k % tiers(id) })), s = makeSheet(plan, (k * 7919) % SEEDS);
    assert.deepEqual(findSheet(s.code.toLowerCase().replaceAll("-", " ")).sheet, s);
  }
  const { code } = makeSheet([{ id: "clock", tier: 1 }], 500);
  assert.match(code, /^[0-9A-Z]{3}-[0-9A-Z]{2}-[0-9A-Z]{2}$/);
  for (const bad of ["", "ABC", "<b>", code + "7", "ZZZ-ZZ-ZZ", (code[0] === "0" ? "1" : "0") + code.slice(1)]) assert.ok(findSheet(bad).problem, bad);
});
test("les notions proposées viennent des vraies données, avec leur raison", () => {
  const s = fresh();
  addHomework(s, { skill: "clock", due: "2026-03-20" }, NOW - 1000);
  impose(s, { theme: "times", skills: ["tables"], goal: 3, mode: "day" }, NOW - 1000);
  for (const id of ["add_carry", "noun"]) s.skills[id].status = "seen";
  s.history = [1, 2, 3].map((i) => entry("add_carry", false, NOW - 864e5 + i, i));
  const { items, needs } = proposals(s, NOW), why = Object.fromEntries(items.map((x) => [x.id, x.why]));
  assert.equal(needs, 3);
  assert.equal(why.clock, "Devoir pour le 20 mars");
  assert.equal(why.tables, "Thème imposé : Multiplications et partages");
  assert.match(why.add_carry, /^Dans le cahier à réparer : 3 réponses à reprendre\. 0 % de réussites/);
  assert.equal(why.noun, undefined);
  // Les notions d'écoute et celles jamais abordées ne sont pas proposées.
  addHomework(s, { skill: "colors" }, NOW);
  s.skills.add_carry.status = "not_seen";
  assert.ok(!proposals(s, NOW).items.some((x) => ["colors", "add_carry"].includes(x.id)));
});
test("sans données suffisantes, le parent le sait et retrouve des notions déjà vues", () => {
  const s = fresh();
  for (const k of Object.values(s.skills)) k.status = "unknown";
  assert.deepEqual(proposals(s, NOW), { items: [], needs: 0 });
  assert.match(worksheetPanel(s, NOW), /Aucune notion n’a encore été travaillée/);
  for (const id of ["noun", "addition", "clock", "verb"]) s.skills[id].status = "seen";
  s.history = [entry("verb", true, NOW - 1000)];
  const { items, needs } = proposals(s, NOW);
  assert.equal(needs, 0);
  assert.equal(items.length, 3);
  assert.deepEqual([items[0].id, items[0].why], ["verb", "Déjà travaillée ici, sans difficulté repérée"]);
  assert.match(worksheetPanel(s, NOW), /pas encore assez de réponses/);
});
test("préparer, revoir, changer de version : la sauvegarde ne bouge jamais", () => {
  const s = fresh(), before = JSON.stringify(s);
  assert.match(worksheetAct(s, "make", { ids: [] }).toast, /au moins une/);
  assert.match(worksheetAct(s, "make", { ids: ids.slice(0, 5) }).toast, /4 notions au plus/);
  assert.equal(worksheetAct(s, "make", { ids: ["clock", "tables", "colors", "faux"] }).go, "worksheet");
  assert.match(worksheetView(), /ws-sheet/);
  assert.doesNotMatch(worksheetView(), /ws-key/);
  worksheetAct(s, "show", { doc: "key" });
  assert.match(worksheetView(), /Si elle hésite/);
  assert.deepEqual(worksheetAct(s, "print", { doc: "sheet" }), { render: true, print: true });
  assert.doesNotMatch(worksheetView(), /ws-key/);
  worksheetAct(s, "again");
  assert.equal(JSON.stringify(s), before);
  validate(s);
});
test("chaque notion a une aide courte, et rien de personnel n’est prérempli", () => {
  for (const id of ids) assert.ok(reminder(id).length > 20 && reminder(id).length < 330, `${id} : ${reminder(id).length}`);
  const html = sheetHtml(makeSheet([{ id: "noun", tier: 1 }], 3));
  assert.match(html, /Prénom : <i><\/i>/);
  assert.match(html, /Date : <i><\/i>/);
});
