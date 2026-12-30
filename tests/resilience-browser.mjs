// Mise à jour depuis la 0.27 par le service worker, sous /ecole-alma/ ; hors ligne ; sauvegarde abîmée ;
// copie de secours ; bouton Retour ; mission en pause pendant une révision imposée ; appareil sans voix.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { door, nextOne, openLesson, tab } from "./doors.mjs";
import { launch, currentQuestion } from "./browser-launch.mjs";

const OLD = "a865ca3", root = fileURLToPath(new URL("../", import.meta.url)), now = join(root, "frontend");
const old = mkdtempSync(join(tmpdir(), "academie-027-"));
let folder = join(old, "frontend");
try {
  execFileSync("tar", ["-xf", "-", "-C", old], { input: execFileSync("git", ["archive", OLD, "frontend"], { cwd: root, maxBuffer: 2e8, stdio: ["ignore", "pipe", "ignore"] }) });
} catch {
  folder = "";
  console.log("0.27 absente de l'historique (clone court) : l'essai de mise à jour depuis cette version est sauté.");
}
const types = { html: "text/html", js: "text/javascript", css: "text/css", svg: "image/svg+xml", png: "image/png", webp: "image/webp", webmanifest: "application/manifest+json" };
let served = folder || now;
const server = createServer(async (req, res) => {
  const path = new URL(req.url, "http://x").pathname;
  if (!path.startsWith("/ecole-alma/")) return res.writeHead(404).end();
  const file = path.slice(12) || "index.html";
  try {
    // Dix minutes de cache, comme GitHub Pages : c'est là que deux versions pourraient se mélanger.
    res.writeHead(200, { "Content-Type": types[file.split(".").at(-1)] || "application/octet-stream", "Cache-Control": "max-age=600" }).end(await readFile(join(served, file)));
  } catch {
    if (!res.headersSent) res.writeHead(404);
    res.end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const url = `http://127.0.0.1:${server.address().port}/ecole-alma/`;
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright");
const browser = await launch(chromium), errors = [];
const device = async (init) => {
  const context = await browser.newContext({ viewport: { width: 800, height: 1280 }, reducedMotion: "reduce", acceptDownloads: true });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on("pageerror", (e) => errors.push(e.message));
  if (init) await page.addInitScript(init);
  await page.goto(url);
  return page;
};
const KEY = "academie.save.v2";
const raw = (page) => page.evaluate((k) => localStorage.getItem(k), KEY);
const state = async (page) => JSON.parse(await raw(page));
const act = (page, a, more = "") => page.locator(`[data-action="${a}"]${more}`).first();
// Trois leçons déjà vues, puis une mission commencée depuis l'accueil.
const begin = async (page) => {
  await page.locator(".garden-door").first().waitFor();
  await page.evaluate(async (k) => {
    const { fresh } = await import(new URL("js/core.js", document.baseURI).href), st = fresh();
    for (const id of ["tables", "multiplication", "determiner", "days"].filter((i) => st.skills[i])) st.skills[id].status = "seen";
    localStorage.setItem(k, JSON.stringify(st));
  }, KEY);
  await page.reload();
  await act(page, "start").click();
};
// Répond juste d'après le module d'exercices de la version servie.
const answer = async (page) => {
  await page.locator(".exercise").waitFor();
  // La version 0.27 ne possède pas encore le module de révisions.
  const q = (await state(page)).session.questionVariant !== undefined ? await currentQuestion(page) : await page.evaluate(async (k) => {
    const { exercise } = await import(new URL("js/exercises.js", document.baseURI).href);
    const st = JSON.parse(localStorage.getItem(k)), s = st.session, id = s.queue[s.index];
    return exercise(id, s.questionSeed, st.skills[id].level, s.index, Boolean(s.questionEase), s.questionTier ?? 1, { person: s.questionPerson, oldBank: s.questionBank !== 28 });
  }, KEY);
  if (q.type === "input") {
    await page.locator("#answer-input").fill(q.answer);
    await page.getByRole("button", { name: "Valider", exact: true }).click();
  } else if (q.type === "sortword") {
    await page.locator('.sorting').getByRole("button", { name: q.answer, exact: true }).click();
    await act(page, "sort-place").click();
  } else await page.locator(".choices").getByRole("button", { name: q.answer, exact: true }).click();
  if (await act(page, "certainty").count()) await act(page, "certainty").click();
  await nextOne(page);
};
try {
  // 1. Une partie commencée dans la 0.27 continue dans la nouvelle version, au même endroit.
  const page = await device();
  await page.locator(".garden-door").first().waitFor();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await begin(page);
  await answer(page);
  await answer(page);
  const before = await state(page), prompt = await page.locator(".exercise .question, .exercise h2").first().innerText();
  assert.equal(before.session.index, 2);
  served = now;
  await page.reload();
  await page.locator(".garden-door").first().waitFor();
  await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
  // La nouvelle version prend la main et retire l'ancien cache ; l'ouverture suivante est entièrement à jour.
  if (folder) {
    const source = await readFile(join(now, "sw.js"), "utf8");
    const revision = source.match(/CACHE_PREFIX\}([^`]+)/)[1];
    // Une boucle, et non waitForFunction : avec une fonction async, elle n'attend pas la réponse.
    let ready = false;
    for (let i = 0; i < 60 && !ready; i++) { if (i) await page.waitForTimeout(250); ready = await page.evaluate(async suffix => { const k = await caches.keys(); return k.length === 1 && k[0].endsWith(suffix); }, revision); }
    assert.ok(ready, "nouveau cache seul en place");
  }
  await page.waitForFunction(() => navigator.serviceWorker.controller?.state === "activated");
  await page.goto(url + "?maj");
  assert.ok(await page.evaluate(async () => (await (await fetch("index.html")).text()).includes("learn.css")), "nouvelle version servie");
  const after = await state(page);
  assert.equal(after.history.length, before.history.length, "réponses gardées");
  assert.deepEqual([after.session.index, after.session.questionSeed, after.stars], [2, before.session.questionSeed, before.stars]);
  await door(page, "missions");
  await act(page, "resume").click();
  assert.equal(await page.locator(".exercise .question, .exercise h2").first().innerText(), prompt, "même question après la mise à jour");
  await answer(page);
  assert.equal((await state(page)).session.index, 3);
  assert.equal(await page.evaluate(async () => (await fetch("js/learn.js")).ok), true);

  // 2. Hors ligne : la nouvelle version entière vient du cache, atelier compris.
  await page.goto(url + "?1");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.context().setOffline(true);
  await page.goto(url);
  await page.locator(".garden-door").first().waitFor();
  await door(page, "missions");
  await page.getByRole("heading", { level: 1 }).waitFor();
  assert.equal((await state(page)).session.index, 3, "mission en cours lisible hors ligne");
  await page.context().setOffline(false);

  // 3. Retour de la tablette : une page à la fois, jamais hors de l'application.
  await page.goto(url);
  await act(page, "missions").click();
  await page.locator(".subject-tile").first().click();
  await page.goBack();
  await page.locator(".subject-tile").first().waitFor();
  await page.goBack();
  await page.locator(".garden-door").first().waitFor();
  assert.ok(page.url().startsWith(url));

  // 4. Sauvegarde abîmée : rien n'est écrasé, la copie du jour rend la progression.
  const good = await state(page);
  await page.waitForFunction(() => new Promise((ok) => {
    const r = indexedDB.open("academie-secours");
    r.onsuccess = () => { try { const c = r.result.transaction("copies").objectStore("copies").count(); c.onsuccess = () => { r.result.close(); ok(c.result > 0); }; } catch { r.result.close(); ok(false); } };
  }));
  await page.evaluate((k) => localStorage.setItem(k, localStorage.getItem(k).slice(0, 200)), KEY);
  const broken = await raw(page);
  await page.reload();
  await page.getByRole("heading", { name: "Préservons ta sauvegarde" }).waitFor();
  assert.equal(await raw(page), broken, "le texte abîmé reste intact");
  page.on("dialog", (d) => d.accept());
  await act(page, "copy-restore").click();
  await page.waitForFunction((k) => { try { return JSON.parse(localStorage.getItem(k)).version === 2; } catch { return false; } }, KEY);
  const back = await state(page);
  assert.ok(back.history.length > 0 && back.history.length <= good.history.length, "progression retrouvée");
  await page.reload();
  assert.equal(await page.getByRole("heading", { name: "Préservons ta sauvegarde" }).count(), 0);

  // 5. Révision imposée pendant une mission : la mission attend puis revient, même après un rechargement.
  await page.evaluate(async ([k, saved]) => localStorage.setItem(k, saved), [KEY, JSON.stringify(good)]);
  await page.reload();
  await act(page, "parent-gate").click();
  await page.locator("#gate").fill("56");
  await page.locator("#gate-form button").click();
  await tab(page, "program");
  await page.locator('#imposed-form [name="theme"]').selectOption("times");
  for (const id of ["multiplication", "sharing"]) await page.locator(`#imposed-form [value="${id}"]`).uncheck();
  await page.locator('#imposed-form [value="strict"]').check();
  await page.locator('#imposed-form [name="goal"]').selectOption("2");
  await page.locator("#imposed-form button.primary").click();
  await page.goto(url);
  await page.locator(".garden-door").first().click();
  if (!(await page.locator(".exercise").count())) await act(page, "imposed-start").click();
  assert.equal((await state(page)).parked.index, 3, "mission rangée");
  await answer(page);
  await page.reload();
  assert.equal((await state(page)).parked.index, 3, "toujours rangée après rechargement");
  await page.locator(".garden-door").first().click();
  if (!(await page.locator(".exercise").count())) await act(page, "imposed-start").click();
  for (let s = (await state(page)).session; s && s.index < s.queue.length; s = (await state(page)).session) await answer(page);
  await act(page, "finish-home").click();
  await page.locator(".garden-door").first().waitFor();
  assert.equal(await page.locator(".garden-door.locked").count(), 0, "tout est rouvert");
  const again = await state(page);
  assert.deepEqual([again.session.index, again.session.questionSeed, again.parked], [3, good.session.questionSeed, undefined], "mission rendue au même endroit");
  await page.context().close();

  // 6. Aucun son sur l'appareil : l'application marche et la dictée le dit.
  const mute = await device(() => { delete window.speechSynthesis; Object.defineProperty(window, "speechSynthesis", { value: undefined }); window.AudioContext = window.webkitAudioContext = undefined; });
  await openLesson(mute, "number");
  await mute.getByRole("heading", { level: 1 }).waitFor();
  await mute.goto(url);
  await begin(mute);
  await answer(mute);
  assert.equal((await state(mute)).session.index, 1);
  assert.deepEqual(errors, []);
  console.log("Mise à jour 0.27, hors ligne, Retour, sauvegarde abîmée, copie de secours, mission rangée et appareil muet : OK");
} finally {
  await browser.close();
  server.close();
  rmSync(old, { recursive: true, force: true });
}
