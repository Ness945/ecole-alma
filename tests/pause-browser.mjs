// La pause dans un vrai navigateur : attend la fin de la question, survit au rechargement, s'ouvre au parent. Profil vierge.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { launch } from "./browser-launch.mjs";
import { fresh } from "../frontend/js/core.js";
import { village } from "../frontend/js/village.js";
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright");
const browser = await launch(chromium), page = await (await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: "reduce", deviceScaleFactor: Number(process.env.DSF) || 1 })).newPage(), errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.setDefaultTimeout(8000);
const act = (a, more = "") => page.locator(`[data-action="${a}"]${more}`).first().click();
const save = () => page.evaluate(() => JSON.parse(localStorage.getItem("academie.save.v2")));
const clock = (patch) => page.evaluate((p) => {
  const c = { ...JSON.parse(localStorage.getItem("academie.pause.v1") || "{}") };
  for (const [k, v] of Object.entries(p)) c[k] = v < 1e9 && !["used", "due"].includes(k) ? Date.now() + v : v;
  localStorage.setItem("academie.pause.v1", JSON.stringify(c));
}, patch);
// L'application enregistre son compteur en se cachant : la valeur du test s'écrit donc au tout début du chargement.
const reopen = async (patch) => {
  await page.goto("about:blank");
  await page.goto(url + "manifest.webmanifest");
  await clock(patch);
  await page.goto(url);
};
const url = (process.argv[3] || "http://localhost:4173").replace(/\/$/, "") + "/";
const box = page.locator(".rest-screen");
const shot = async (n) => { if (process.env.SHOTS) { await page.waitForTimeout(500); await page.screenshot({ path: `${process.env.SHOTS}/pause-${n}.png` }); } };
const M = 60000;
try {
  await page.goto(url);
  const st = fresh();
  Object.assign(st.settings, { length: 5, sound: false, motion: false, pin: "1234" });
  for (const id of ["addition", "noun"]) st.skills[id].status = "seen";
  village(st).xp = 40;
  await page.evaluate((s) => localStorage.setItem("academie.save.v2", JSON.stringify(s)), st);
  await page.reload();
  // Le parent règle la pause.
  await act("parent-gate");
  await page.fill("#gate", "1234");
  await page.keyboard.press("Enter");
  await act("parent-tab", '[data-tab="settings"]');
  await page.selectOption("#pause-play", "15");
  await page.selectOption("#pause-rest", "10");
  assert.deepEqual((await save()).settings.pause, { play: 15, rest: 10 });
  await page.locator("#pause-play").scrollIntoViewIfNeeded();
  await shot("reglage");
  // Le temps s'achève au milieu d'une question : un mot doux, pas d'écran coupé.
  await reopen({ used: 15 * M - 3000, seen: -500, touched: -500, due: 0 });
  await act("start");
  await page.waitForTimeout(1700);
  await page.mouse.move(300, 300);
  await page.locator(".toast", { hasText: "bientôt la pause" }).waitFor();
  assert.equal(await box.count(), 0, "la question n’est pas coupée");
  await act("skip");
  assert.equal(await box.count(), 0);
  if (await page.locator('[data-action="step-skip"]').count()) await act("step-skip");
  await act("next");
  await box.waitFor();
  await page.getByText("On se repose un peu").waitFor();
  await shot("repos");
  const before = await save();
  assert.equal(before.session.index, 1);
  // Rien ne répond dessous, au doigt comme au clavier.
  assert.equal(await page.evaluate(() => document.querySelector("#app").inert), true);
  await page.keyboard.press("Tab");
  assert.ok(await page.evaluate(() => Boolean(document.activeElement.closest(".rest-screen"))));
  // Fermer et rouvrir : la pause est toujours là, sans repartir de zéro.
  const until = () => page.evaluate(() => JSON.parse(localStorage.getItem("academie.pause.v1")).until);
  const end = await until();
  await page.reload();
  await box.waitFor();
  assert.equal(await until(), end);
  // Mauvais code, puis le bon.
  await page.locator('[data-rest="gate"]').click();
  await page.fill("#rest-code", "0000");
  await page.keyboard.press("Enter");
  await page.getByText("Ce n’est pas la réponse attendue").waitFor();
  await shot("adulte");
  await page.fill("#rest-code", "1234");
  await page.keyboard.press("Enter");
  await page.getByText("Pause en cours").waitFor();
  assert.equal(await box.count(), 0);
  // Quitter l'espace parent sans finir la pause : elle revient.
  await page.locator(".page-head > button").first().click();
  await box.waitFor();
  await page.locator('[data-rest="gate"]').click();
  await page.fill("#rest-code", "1234");
  await page.keyboard.press("Enter");
  await act("pause-end");
  assert.equal(await page.getByText("Pause en cours").count(), 0);
  await page.locator(".page-head > button").first().click();
  await page.waitForTimeout(1300);
  assert.equal(await box.count(), 0);
  // La fin : elle décide quand reprendre, et retrouve sa mission.
  await reopen({ used: 0, from: -10 * M + 3500, until: 3500, due: 0 });
  await box.waitFor();
  await page.getByText("La pause est finie").waitFor();
  await shot("fin");
  for (const [w, h] of [[390, 844], [844, 390], [768, 1024]]) {
    await page.setViewportSize({ width: w, height: h });
    assert.ok(await page.evaluate(() => document.querySelector(".rest-screen").scrollWidth <= innerWidth), `débordement ${w}`);
  }
  await page.locator('[data-rest="go"]').click();
  assert.equal(await box.count(), 0);
  assert.deepEqual((await save()).session.queue, before.session.queue);
  assert.deepEqual(errors, []);
  console.log("Pause : question finie d’abord, rechargement sans effet, code parent, reprise au même endroit.");
} finally {
  await browser.close();
}
