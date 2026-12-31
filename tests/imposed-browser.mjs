import { nextOne, unfold, tab, addTask } from "./doors.mjs";
// Thème imposé : tout est bloqué jusqu'à validation, puis tout s'ouvre. Code parent. Reprise sur un second appareil par le service du NAS.
import { createRequire } from "node:module";
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { launch, currentQuestion } from "./browser-launch.mjs";
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright");
const shots = process.env.SHOTS;
const browser = await launch(chromium);
const errors = [];
const device = async (viewport = { width: 1280, height: 800 }) => {
  const page = await (await browser.newContext({ viewport, reducedMotion: "reduce", deviceScaleFactor: shots ? 2 : 1, permissions: ["clipboard-read", "clipboard-write"] })).newPage();
  page.setDefaultTimeout(10000);
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(process.argv[3] || "http://localhost:4173/");
  return page;
};
const act = (page, a, more = "") => page.locator(`[data-action="${a}"]${more}`).first();
const state = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("academie.save.v2")));
const shot = (page, name) => shots && page.screenshot({ path: `${shots}/${name}.png` });
const flat = async (page, name) => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "débordement : " + name);
const open = async (page, code = "56") => {
  await act(page, "parent-gate").click();
  await page.locator("#gate").fill(code);
  await page.locator("#gate-form button").click();
};
// Répond juste en lisant la bonne réponse dans le module d'exercices.
const answer = async (page) => {
  await page.locator(".exercise").waitFor();
  const q = await currentQuestion(page);
  if (q.type === "input") {
    await page.locator("#answer-input").fill(q.answer);
    await page.getByRole("button", { name: "Valider", exact: true }).click();
  } else await page.locator(".choices").getByRole("button", { name: q.answer, exact: true }).click();
  if (await act(page, "certainty").count()) await act(page, "certainty").click();
  await nextOne(page);
};
let php;
try {
  const page = await device();
  await open(page);
  for (const t of ["today", "progress", "settings", "school", "program"]) {
    await act(page, "parent-tab", `[data-tab="${t}"]`).click();
    await flat(page, t);
  }
  await unfold(page);
  const theme = page.locator('#imposed-form [name="theme"]');
  await theme.selectOption("add");
  await page.getByText("24 bonnes réponses").waitFor();
  assert.ok(await page.locator('#imposed-form [value="day"]').isChecked(), "mode court proposé d'office");
  await shot(page, "parent-effort");
  await page.locator('#imposed-form [value="strict"]').check();
  await page.getByText("C’est beaucoup pour une seule séance").waitFor();
  await theme.selectOption("times");
  await page.locator('#imposed-form [value="multiplication"]').uncheck();
  await page.locator('#imposed-form [value="sharing"]').uncheck();
  await page.locator('#imposed-form [name="goal"]').selectOption("2");
  await shot(page, "parent-imposer");
  await page.locator("#imposed-form button.primary").click();
  assert.deepEqual((await state(page)).imposed.items[0].skills, ["tables"]);
  await shot(page, "parent-suivi-theme");
  await act(page, "home").click();
  assert.equal(await page.locator(".garden-door.locked").count(), 3);
  await shot(page, "accueil-bloque");
  for (const d of ["missions", "world", "adventures"]) {
    await page.locator(`.garden-door[data-action="${d}"]`).click();
    await page.getByRole("heading", { name: "Ma révision" }).waitFor();
    await act(page, "home").click();
  }
  await act(page, "imposed").click();
  await shot(page, "revision-enfant");
  await flat(page, "révision");
  assert.equal(await act(page, "world").count(), 0, "le jardin attend la fin de la révision");
  // Le retour à l'espace parent redemande le code.
  await act(page, "parent-gate").click();
  await page.locator("#gate").waitFor();
  await act(page, "home").click();
  await act(page, "imposed").click();
  await act(page, "lesson", '[data-id="tables"]').click();
  assert.equal(await act(page, "lesson-start").count(), 0);
  await act(page, "imposed-start").click();
  // « Je ne sais pas » ne valide rien et ne bloque rien.
  await page.getByRole("button", { name: /Je ne sais pas/ }).click();
  await nextOne(page);
  await answer(page);
  // La séance garde sa longueur. La réussite manquante est demandée à la suivante.
  await page.getByText("Tu avances bien !").waitFor();
  await page.getByText(/1 réussite sur 2/).waitFor();
  assert.equal(await act(page, "world").count(), 0);
  await act(page, "imposed-next").click();
  assert.deepEqual((await state(page)).session.queue, ["tables"]);
  await answer(page);
  await page.getByText("Révision validée !").waitFor();
  await shot(page, "revision-validee");
  await act(page, "finish-home").click();
  assert.equal(await page.locator(".garden-door.locked").count(), 0);
  await page.locator('.garden-door[data-action="world"]').click();
  await page.locator(".world-stage[data-mode=play]").waitFor();
  await page.locator('[data-w="leave"]').click();
  // Mode court : cinq défis réussis ouvrent tout, même si le thème n'est pas fini.
  await open(page);
  await tab(page, "program");
  await theme.selectOption("add");
  await page.locator("#imposed-form button.primary").click();
  await act(page, "home").click();
  assert.equal(await page.locator(".garden-door.locked").count(), 3);
  await act(page, "imposed").click();
  await shot(page, "revision-courte");
  await act(page, "imposed-start").click();
  assert.equal((await state(page)).session.queue.length, 5);
  while ((await state(page)).session.index < (await state(page)).session.queue.length) await answer(page);
  await page.getByText("Ta part du jour est faite !").waitFor();
  await shot(page, "part-du-jour");
  await act(page, "finish-home").click();
  assert.equal(await page.locator(".garden-door.locked").count(), 0);
  await page.locator('.garden-door[data-action="missions"]').click();
  await page.locator(".imposed-banner").waitFor();
  await act(page, "home").click();
  // Code parent
  await open(page);
  await act(page, "parent-tab", '[data-tab="settings"]').click();
  await page.locator('#pin-form [name="pin"]').fill("2580");
  await page.locator("#pin-form button.primary").click();
  await shot(page, "parent-reglages");
  await act(page, "home").click();
  await open(page, "56");
  await page.locator("#gate").waitFor();
  await page.locator("#gate").fill("2580");
  await page.locator("#gate-form button").click();
  await page.locator(".parent-tabs").waitFor();
  await act(page, "home").click();
  await act(page, "parent-gate").click();
  await act(page, "pin-rescue").click();
  const [x, y] = (await page.locator("main").innerText()).match(/(\d+) × (\d+)/).slice(1).map(Number);
  await page.locator("#gate").fill(String(x * y));
  await page.locator("#gate-form button").click();
  await page.locator(".parent-tabs").waitFor();
  // Reprise par le service du NAS, avec un lien pour l'autre appareil
  if (spawnSync("php", ["-v"]).status === 0) {
    php = spawn("php", ["-S", "localhost:4192", "-t", "nas"], { env: { ...process.env, ACADEMIE_DATA: mkdtempSync(join(tmpdir(), "nas-")), ACADEMIE_ORIGIN: new URL(process.argv[3] || "http://localhost:4173").origin }, stdio: "ignore" });
    await page.waitForTimeout(700);
    await act(page, "parent-tab", '[data-tab="settings"]').click();
    await page.locator("#sync-url").fill("localhost:4192/academie-sync.php");
    await act(page, "sync-gen").click();
    await act(page, "sync-on").click();
    await page.getByText(/Synchronisé à/).first().waitFor();
    await page.locator("[data-sync-badge]").filter({ hasText: /Sauvegardé à/ }).waitFor();
    await page.context().setOffline(true);
    await act(page, "sync-now").click();
    await page.locator("[data-sync-badge]").filter({ hasText: /En attente/ }).waitFor();
    await shot(page, "parent-attente");
    await page.context().setOffline(false);
    await act(page, "sync-now").click();
    await page.locator("[data-sync-badge]").filter({ hasText: /Sauvegardé à/ }).waitFor();
    await act(page, "sync-link").click();
    const link = await page.evaluate(() => navigator.clipboard.readText());
    const other = await device({ width: 390, height: 844 });
    await other.goto("about:blank");
    await other.goto(link);
    await other.getByText("Retrouver la même partie ici ?").waitFor();
    assert.ok(!other.url().includes("relier"), "le code disparaît de l'adresse");
    await flat(other, "lien");
    await act(other, "link-accept").click();
    await other.waitForFunction((n) => JSON.parse(localStorage.getItem("academie.save.v2"))?.history.length === n, (await state(page)).history.length);
    assert.equal((await state(other)).settings.pin, "2580");
    await open(other, "2580");
    // Le programme préparé sur le téléphone arrive sur la tablette ; ce qu'elle fait revient dans le bilan du téléphone.
    const nudge = (p) => p.evaluate(() => window.dispatchEvent(new Event("online")));
    await act(other, "prog-go").click();
    await act(other, "prog-control", '[data-value="hand"]').click();
    await act(other, "prog-empty").click();
    await other.locator("#prog-add").selectOption("skill:tables");
    await act(other, "prog-open").click();
    await other.locator('[data-prog="form"][value="choice"]').uncheck();
    await other.locator('[data-prog="form"][value="hands"]').uncheck();
    for (let i = 0; i < 3; i++) await act(other, "prog-less").click();
    await act(other, "prog-save").click();
    await act(other, "parent-tab", '[data-tab="today"]').click();
    await act(page, "home").click();
    await other.waitForTimeout(5000);
    await nudge(page);
    await page.getByText("1 mission t’attend").waitFor({ timeout: 15000 });
    await shot(page, "programme-recu");
    await act(page, "day").click();
    await act(page, "day-start").click();
    await answer(page);
    await act(page, "day-gift").or(act(page, "day")).first().click();
    await page.waitForTimeout(6000);
    await nudge(other);
    await other.locator(".prog-report").getByText("1 / 1").first().waitFor({ timeout: 15000 });
    await shot(other, "bilan-telephone");
    // Le téléphone impose un thème : la tablette se bloque toute seule à l'accueil.
    await addTask(other, "poem", { title: "Venue du téléphone", text: "Un vers ici\nUn vers là" });
    await tab(other, "program");
    await other.locator('#imposed-form [name="theme"]').selectOption("english");
    await flat(other, "thèmes sur téléphone");
    await other.locator("#imposed-form button.primary").click();
    await other.waitForTimeout(6000);
    await act(page, "home").click();
    await page.evaluate(() => window.dispatchEvent(new Event("online")));
    await page.locator(".garden-door.locked").first().waitFor({ timeout: 15000 });
    assert.equal((await state(page)).tasks.items[0].title, "Venue du téléphone", "le devoir ajouté sur le téléphone arrive sur la tablette");
    await flat(other, "téléphone");
  }
  assert.deepEqual(errors, []);
  console.log("imposed-browser OK");
} finally {
  php?.kill();
  await browser.close();
}
