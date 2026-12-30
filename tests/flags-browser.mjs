// Signaler une question bizarre : côté enfant (mission, atelier), puis côté parent. Profil vierge, données fictives.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { currentQuestion, launch } from "./browser-launch.mjs";
import { fresh } from "../frontend/js/core.js";
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright");
const browser = await launch(chromium), page = await (await browser.newContext({ viewport: { width: 820, height: 1180 }, reducedMotion: "reduce", deviceScaleFactor: Number(process.env.DSF) || 1 })).newPage(), errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.setDefaultTimeout(8000);
const act = (a, more = "") => page.locator(`[data-action="${a}"]${more}`).first().click();
const save = () => page.evaluate(() => JSON.parse(localStorage.getItem("academie.save.v2")));
const shot = async (n) => process.env.SHOTS && page.screenshot({ path: `${process.env.SHOTS}/flag-${n}.png`, fullPage: true });
const wide = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
try {
  await page.goto(process.argv[3] || "http://localhost:4173/");
  const st = fresh();
  Object.assign(st.settings, { length: 5, sound: false, motion: false, pin: "1234" });
  for (const id of ["addition", "noun", "sentence"]) st.skills[id].status = "seen";
  await page.evaluate((s) => localStorage.setItem("academie.save.v2", JSON.stringify(s)), st);
  await page.reload();
  await act("start");
  const q = await currentQuestion(page);
  await shot("question");
  await act("flag");
  await page.getByText("Un adulte va la relire").waitFor();
  let s = await save();
  assert.equal(s.flags.items.length, 1);
  assert.equal(s.flags.items[0].expected, String(q.displayAnswer || q.answer));
  assert.equal(s.session.index, 0, "signaler ne passe pas la question");
  assert.equal(s.session.answered, false);
  assert.equal(s.history.length, 0);
  // Un doigt qui glisse : on peut annuler, puis signaler de nouveau.
  await act("flag-undo");
  assert.ok((await save()).flags.items[0].done);
  await act("flag");
  await act("skip");
  s = await save();
  assert.equal(s.flags.items[0].answer, "Je ne sais pas");
  assert.equal(s.history.length, 1, "l’essai reste compté");
  await page.getByText("Un adulte va la relire").waitFor();
  for (const [w, h] of [[390, 844], [1024, 700]]) {
    await page.setViewportSize({ width: w, height: h });
    assert.ok((await wide()) <= 1, `débordement ${w}`);
  }
  await page.setViewportSize({ width: 820, height: 1180 });
  await shot("merci");
  // Dans un atelier.
  await act("home");
  await act("missions");
  await page.locator('[data-action="act-open"][data-id="posed"]').first().click();
  await page.locator('[data-action="act-start"]').first().click();
  await act("flag");
  s = await save();
  assert.equal(s.flags.items.length, 2);
  assert.match(s.flags.items[0].prompt, /^Poser \d+/);
  // Le parent.
  await page.goto(page.url());
  await act("parent-gate");
  await page.fill("#gate", "1234");
  await page.keyboard.press("Enter");
  await page.getByText("2 questions signalées").waitFor();
  await shot("aujourdhui");
  await act("flags-open");
  await page.locator("#flags").waitFor();
  await shot("liste");
  assert.equal(await page.locator("#flags li").count(), 2);
  await act("flag-done");
  assert.equal(await page.locator("#flags li").count(), 1);
  await act("flag-done");
  assert.equal(await page.locator("#flags").count(), 0);
  assert.deepEqual(errors, []);
  console.log("Signalement : question gardée, réponse notée, liste du parent vidée une par une.");
} finally {
  await browser.close();
}
