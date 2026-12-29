// Deux « appareils » reliés par le vrai fichier du NAS (PHP local, données fictives) : leçon, carnet, atelier en pause,
// rappel trois jours plus tard, et une très longue partie. Sauté si PHP est absent.
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { launch } from "./browser-launch.mjs";
import { CLOCK, MISSES, find, game, handle, later, missed, pupil, save, seed, solution, total, typeIt, why } from "./pal-play.mjs";
if (spawnSync("php", ["-v"]).status !== 0) {
  console.log("PHP absent : essai du NAS sauté.");
  process.exit(0);
}
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright"), base = process.argv[3] || "http://localhost:4173/";
const data = mkdtempSync(join(tmpdir(), "academie-nas-")), nas = "http://localhost:4192/academie-sync.php";
const php = spawn("php", ["-S", "127.0.0.1:4192", "-t", fileURLToPath(new URL("../nas", import.meta.url))], { env: { ...process.env, ACADEMIE_DATA: data, ACADEMIE_ORIGIN: new URL(base).origin }, stdio: "ignore" });
const browser = await launch(chromium), errors = [];
const device = async () => {
  const context = await browser.newContext({ viewport: { width: 1000, height: 900 }, reducedMotion: "reduce", serviceWorkers: "block" });
  await context.addInitScript(CLOCK);
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base);
  return page;
};
const act = (page, a, more = "") => page.locator(`[data-action="${a}"]${more}`).first();
const settings = async (page) => {
  await page.goto(base);
  await act(page, "parent-gate").click();
  await page.locator("#gate").fill("56");
  await page.getByRole("button", { name: "Ouvrir", exact: true }).click();
  await page.locator('[data-tab="settings"]').click();
};
const sync = async (page) => {
  await settings(page);
  const answer = page.waitForResponse((r) => r.url().includes("academie-sync") && r.request().method() === "POST" && r.ok(), { timeout: 8000 }).catch(() => null);
  await page.getByRole("button", { name: "Synchroniser maintenant" }).click();
  await answer;
  await page.getByText(/Synchronisé à/).first().waitFor();
};
const link = async (page, code) => {
  await settings(page);
  await page.locator("#sync-url").fill(nas);
  if (code) await page.locator("#sync-code").fill(code);
  else await page.getByRole("button", { name: "Créer un code" }).click();
  const used = await page.locator("#sync-code").inputValue();
  await page.getByRole("button", { name: "Activer", exact: true }).click();
  await page.getByText(/Synchronisé à/).first().waitFor().catch(async (e) => { throw new Error((await page.locator("main").innerText()).slice(0, 1500) + e.message); });
  return used;
};
const VILLAGE = (() => { const s = {}; pupil(s); return s.village; })();
try {
  for (let i = 0; i < 40 && !(await fetch(nas.replace("localhost", "127.0.0.1")).catch(() => null)); i++) await new Promise((r) => setTimeout(r, 100));
  const a = await device();
  await seed(a, missed, { fresh: true, village: VILLAGE, skill: "sub_borrow", list: MISSES.sub_borrow });
  const code = await link(a);
  // Une leçon commencée sur la tablette, laissée après le premier geste.
  await a.goto(base);
  await act(a, "act-open", '[data-id="pal"]').click();
  await find(a);
  await act(a, "act-do", '[data-k="basket"]').click();
  const left = await game(a);
  await sync(a);
  // Reprise sur l'ordinateur, au même geste, puis terminée.
  const b = await device();
  await link(b, code);
  assert.deepEqual(await game(b), left, "l'atelier en pause suit");
  await b.goto(base);
  await act(b, "act-open", '[data-id="pal"]').click();
  if (await act(b, "act-resume").count()) await act(b, "act-resume").click();
  await handle(b); await total(b); await why(b);
  await act(b, "act-finish").click();
  await sync(b);
  await sync(a);
  let [sa, sb] = [await save(a), await save(b)];
  assert.deepEqual(sa.pal, sb.pal, "le carnet suit");
  assert.equal(sa.history.filter((e) => e.teach).length, 1);
  assert.equal(sa.activity, undefined, "la leçon finie ne revient pas");
  assert.deepEqual([sa.stars, sa.rpg.coins], [3, 10], "récompense une seule fois");
  // Trois jours plus tard sur la tablette : la capacité arrive sur l'ordinateur.
  await later(a, 3.1);
  await a.goto(base);
  await a.locator(".garden-next").click();
  await typeIt(a, await solution(a));
  await act(a, "act-finish").click();
  await sync(a);
  await later(b, 3.1);
  await sync(b);
  [sa, sb] = [await save(a), await save(b)];
  assert.ok(sb.pal.pages[0].kept > 0, "la capacité suit");
  assert.deepEqual(sa.pal, sb.pal);
  // Une très longue partie passe encore par le NAS.
  await seed(a, (s, { core }) => { s.skills.add_carry.status = "seen"; for (let i = 0; i < 6000; i++) core.record(s, "add_carry", { correct: true, assisted: false, skip: false, dimension: "production", fingerprint: `add_carry:Combien font ${i} + 27 ?:${i + 27}`, prompt: `Combien font ${i} + 27 ?`, answer: String(i + 27), expected: String(i + 27), error: "", ms: 4000 + i }, Date.now() - 6e6 + i * 900); });
  const kept = (await save(a)).history.length;
  await sync(a);
  await sync(b);
  assert.equal((await save(b)).history.length, kept, "longue partie");
  const file = readdirSync(data).find((f) => /^[0-9a-f]{64}\.php$/.test(f)), text = readFileSync(join(data, file), "utf8");
  assert.ok(!/Pilou|sub_borrow|pages/.test(text), "le NAS ne voit que du chiffré");
  console.log(`nas-browser OK (${kept} réponses, ${Math.round(text.length / 1000)} ko sur 400)`);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  php.kill();
  rmSync(data, { recursive: true, force: true });
}
