import { door, explained, unfold } from "./doors.mjs";
// Du bilan aux missions, en passant par une reprise avec réponse inachevée.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { launch } from "./browser-launch.mjs";
import { exercise } from "../frontend/js/exercises.js";
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright");
const browser = await launch(chromium);
const page = await browser.newPage({ viewport: { width: 800, height: 1100 }, reducedMotion: "reduce" });
page.setDefaultTimeout(9000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const action = async (name) => {
  if (name === "next") await explained(page);
  if (name === "next" && (await page.locator('[data-action="certainty"]').count())) await page.locator('[data-action="certainty"]').first().click();
  await page.locator(`[data-action="${name}"]`).first().click();
};
const state = () => page.evaluate(() => JSON.parse(localStorage.getItem("academie.save.v2")));
async function checkLayout(name) {
  for (const width of [390, 800, 1280]) {
    await page.setViewportSize({ width, height: 930 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name + " " + width);
  }
}
async function question() {
  const { session: s, skills } = await state(), id = s.queue[s.index];
  const q = exercise(id, s.questionSeed, skills[id].level, s.index, s.questionEase, s.questionTier, {
    person: s.questionPerson, written: s.mode === "general",
  });
  assert.equal(await page.locator(".exercise h2").textContent(), q.prompt);
  return q;
}
async function respond(skip = false) {
  const q = await question();
  if (skip) await action("skip");
  else if (q.type === "input") {
    await page.fill("#answer-input", q.answer);
    await page.locator("#answer-form button").click();
  } else {
    await page.locator(".choices").getByRole("button", { name: q.answer, exact: true }).click();
  }
  assert.equal((await state()).history.at(-1).correct, !skip);
  assert.equal(await page.locator(".exercise h2").textContent(), q.prompt);
  await action("next");
}

try {
  await page.goto(process.argv[3] || "http://localhost:4173");
  await door(page, "missions");
  await action("bilan");
  await checkLayout("bilan");
  await action("general-start");
  const session = (await state()).session;
  assert.equal(session.mode, "general");
  assert.equal(session.queue.length, 20);
  for (const [i, id] of session.queue.entries()) {
    const s = (await state()).session;
    assert.equal(s.index, i);
    assert.equal(s.questionEase, false);
    if (i === 5) {
      const before = await question();
      await page.fill("#answer-input", "début");
      await page.reload();
      await action("resume");
      assert.deepEqual(await question(), before);
      assert.equal(await page.locator("#answer-input").inputValue(), "début");
    }
    if (id === "avoir") await action("hint");
    await respond(id === "subtract");
  }
  await page.getByRole("heading", { name: "Bilan général terminé !" }).waitFor();
  await checkLayout("fin");
  const report = await state();
  assert.equal(report.placement.results.length, 20);
  assert.equal(report.stars, 20);
  assert.deepEqual(report.placement.results.filter((r) => r.skill === "addition").map((r) => r.tier), [1, 2, 3]);
  assert.equal(report.placement.results.filter((r) => r.result === "helped").length, 2);
  await action("bilan-back");
  await page.locator(".placement-report").waitFor();
  const details = await page.locator(".placement-report").innerText();
  assert.match(details, /Centaines sans retenue/);
  assert.match(details, /Unités/);
  await checkLayout("résultats");
  await door(page, "missions");
  await action("personal-start");
  assert.equal((await state()).session.mode, "personal");
  assert.equal((await state()).session.questionTier, 0);
  for (let i = 0; i < 6; i++) await respond();
  await action("finish-home");
  await door(page, "missions");
  await action("conjugation-start");
  const persons = [];
  for (let i = 0; i < 8; i++) {
    persons.push((await state()).session.questionPerson);
    await respond();
  }
  for (const from of [0, 4]) assert.equal(new Set(persons.slice(from, from + 4)).size, 4);
  await action("finish-home");
  await action("parent-gate");
  await page.fill("#gate", "56");
  await page.getByRole("button", { name: "Ouvrir", exact: true }).click();
  await page.locator('[data-tab="progress"]').click();
  await unfold(page);
  await page.locator(".placement-report").waitFor();
  await checkLayout("parent");
  assert.equal(await page.locator(".placement-columns li").count(), 8);
  assert.deepEqual(errors, []);
  console.log("Bilan, pause, rapport, missions personnalisées et quatre personnes du présent OK.");
} finally {
  await browser.close();
}
