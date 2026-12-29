// La démonstration, jouée comme le ferait un parent : leçon, trois jours plus tard, capacité. Et rien de tout cela dans la vraie partie.
import { spawn } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { launch } from "./browser-launch.mjs";
import { game, lesson, save, solution, typeIt } from "./pal-play.mjs";
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright"), root = fileURLToPath(new URL("../", import.meta.url));
for (const f of ["index.html", "sw.js", ...readdirSync(root + "frontend/js").map((x) => "js/" + x)]) assert.doesNotMatch(readFileSync(root + "frontend/" + f, "utf8"), /demo\.shift|demo-bar|test\.shift/, f);
const run = (...args) => {
  const child = spawn(process.execPath, [root + "tools/essai.mjs", ...args, "--sans-navigateur"], { env: { ...process.env, PORT: "4391" } });
  let out = "";
  child.stdout.on("data", (d) => (out += d));
  return { child, ready: async () => { for (let i = 0; i < 80 && !/prête? :|déjà lancée|est pris/.test(out); i++) await new Promise((r) => setTimeout(r, 100)); return out; } };
};
const server = run("demo"), browser = await launch(chromium), errors = [];
try {
  assert.match(await server.ready(), /Démonstration prête/);
  assert.equal((await fetch("http://localhost:4391/")).status, 200, "l'annonce vient après la première réponse");
  const twin = run("demo");
  assert.match(await twin.ready(), /déjà lancée/, "deuxième lancement");
  const page = await (await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: "reduce" })).newPage();
  page.setDefaultTimeout(8000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("http://localhost:4391/");
  await page.locator("#demo-bar").waitFor();
  const real = Date.now(), shot = (n) => process.env.SHOTS && page.screenshot({ path: `${process.env.SHOTS}/${n}.png` });
  assert.match(await page.locator(".garden-next").innerText(), /Milo a besoin de toi/);
  await shot("demonstration");
  await page.locator(".garden-next").click();
  await lesson(page);
  await page.locator('[data-action="act-finish"]').first().click();
  // Le bouton marche aussi quand on est ailleurs que sur l'accueil.
  await page.locator("[data-days]").click();
  await page.locator(".garden-next", { hasText: "chercher toute seule" }).click();
  assert.equal((await game(page)).mode, "check");
  await typeIt(page, await solution(page));
  assert.ok((await save(page)).pal.pages[0].kept > real + 2 * 864e5);
  await page.locator('[data-action="act-finish"][data-to="pal"]').click();
  await page.locator(".pal-power.sub_borrow").click();
  await page.locator("#demo-bar", { hasText: "3 sur 3" }).waitFor();
  await page.locator("[data-again]").click();
  await page.locator("#demo-bar", { hasText: "1 sur 3" }).waitFor();
  assert.equal((await save(page)).pal, undefined);
  assert.ok(Math.abs((await page.evaluate(() => Date.now())) - Date.now()) < 5000, "la date revient");
  assert.deepEqual(errors, []);
  console.log("demo-browser OK");
} finally {
  await browser.close();
  server.child.kill();
}
