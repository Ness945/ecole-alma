// Explication dessinée après une erreur, cahier à réparer et mode devoirs.
import { door } from "./doors.mjs";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { launch } from "./browser-launch.mjs";
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright");
const shots = process.env.SHOTS, url = process.argv[3] || "http://localhost:4173/";
const browser = await launch(chromium);
async function run([width, height]) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: "reduce" });
  const page = await context.newPage(), errors = [];
  page.setDefaultTimeout(8000);
  page.on("pageerror", (e) => errors.push(e.message));
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem("academie.save.v2")));
  const act = (a, extra = "") => page.locator(`[data-action="${a}"]${extra}`).first();
  const shot = async (n) => {
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `débordement ${n} ${width}`);
    if (shots) await page.screenshot({ path: `${shots}/n-${width}-${n}.png`, fullPage: true });
  };
  const question = () => page.evaluate(async () => {
    const st = JSON.parse(localStorage.getItem("academie.save.v2")), s = st.session, id = s.queue[s.index],
      { exercise } = await import("/js/exercises.js");
    return exercise(id, s.questionSeed, st.skills[id].level, s.index, Boolean(s.questionEase), s.questionTier ?? 1, { person: s.questionPerson });
  });
  // Répond juste ou faux au défi affiché.
  const reply = async (right) => {
    const q = await question();
    if (q.type === "input") {
      const v = right ? q.answer : /^\d+$/.test(q.answer) ? String(+q.answer + 7) : "zzz";
      await page.locator("#answer-input").fill(v);
      await page.getByRole("button", { name: "Valider", exact: true }).click();
    } else await page.locator(".choices").getByRole("button", { name: right ? q.answer : q.options.find((o) => o !== q.answer), exact: true }).click();
    return q;
  };
  await page.goto(url);
  // Le parent choisit deux leçons.
  await door(page, "missions");
  await act("parent-gate").click();
  await page.locator("#gate").fill("56");
  await page.locator("#gate-form button").click();
  for (const id of ["tables", "sub_borrow"]) {
    await page.locator('#homework-form [name="skill"]').selectOption(id);
    if (id === "sub_borrow") await page.locator('#homework-form [name="due"]').fill("2099-01-08");
    await page.locator("#homework-form button").click();
  }
  assert.deepEqual((await state()).homework.items.map((i) => i.skill), ["tables", "sub_borrow"]);
  await page.reload();
  await door(page, "missions");
  await page.getByText("MES DEVOIRS").waitFor();
  await shot("devoirs");
  await act("homework-start", '[data-id="tables"]').click();
  await page.locator(".exercise").waitFor();
  await reply(false);
  if (await act("step-skip").count()) await act("step-skip").click();
  const text = await page.locator(".feedback").innerText();
  assert.match(text, /Ce n’est pas tout à fait ça/);
  assert.match(text, /Il fallait répondre/);
  assert.ok(await page.locator(".luna-shows .dots").count() > 0);
  await shot("tables");
  for (let i = 0; i < 2; i++) { await act("next").click(); await reply(true); }
  assert.equal(await page.locator(".luna-shows").count(), 0, "pas de dessin après une réussite");
  // Mission commencée : les devoirs suivants attendent.
  await page.locator('header [data-action="home"]').first().click();
  await door(page, "missions");
  await act("homework-start", '[data-id="sub_borrow"]').click();
  await page.getByText("Termine-la d’abord").waitFor();
  // Notions variées : dessin, puis cahier.
  await page.evaluate(async () => {
    const s = JSON.parse(localStorage.getItem("academie.save.v2"));
    s.session = null;
    localStorage.setItem("academie.save.v2", JSON.stringify(s));
  });
  for (const id of ["noun", "present_er", "sub_borrow", "compare", "homophones"]) {
    await page.evaluate(async (id) => {
      const s = JSON.parse(localStorage.getItem("academie.save.v2"));
      s.session = null;
      s.skills[id].status = "seen";
      s.homework = { at: Date.now(), items: [{ skill: id, due: "", at: Date.now() }] };
      localStorage.setItem("academie.save.v2", JSON.stringify(s));
    }, id);
    await page.reload();
    await door(page, "missions");
    await act("homework-start").click();
    await page.locator(".exercise").waitFor();
    await reply(false);
    const skip = async () => (await act("step-skip").count()) && act("step-skip").click();
    await skip();
    await page.locator(".luna-shows, .luna-math").first().waitFor();
    if (id === "sub_borrow") {
      await act("next").click();
      await reply(false);
      await skip();
      await act("play-open", '[data-game="hedgehogs"]').waitFor();
    }
    await shot("faute-" + id);
  }
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("academie.save.v2"));
    s.session = null;
    localStorage.setItem("academie.save.v2", JSON.stringify(s));
  });
  await page.reload();
  await door(page, "missions");
  await act("notebook").click();
  await page.locator(".notebook-pages article").first().waitFor();
  const pages = await page.locator(".notebook-pages article").count();
  await shot("cahier");
  await act("notebook-start", '[data-id="noun"]').click();
  await page.locator(".exercise").waitFor();
  await reply(true);
  await act("next").click();
  await reply(true);
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem("academie.save.v2")); s.session = null; localStorage.setItem("academie.save.v2", JSON.stringify(s)); });
  await page.reload();
  await door(page, "missions");
  await act("notebook").click();
  assert.equal(await page.locator(".notebook-pages article").count(), pages - 1, "page réparée");
  assert.deepEqual(errors, []);
  await context.close();
}
try {
  await Promise.all([[1280, 800], [800, 1280], [390, 844]].map(run));
  console.log("Explications dessinées, cahier et devoirs réussis sur trois formats.");
} finally {
  await browser.close();
}
