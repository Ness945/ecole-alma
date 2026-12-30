// Le robot dans un vrai navigateur : le trouver sur l'île, se tromper, réussir les douze parcours, tout retrouver. Profil vierge.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { launch } from "./browser-launch.mjs";
import { levels, read } from "../frontend/js/robot.js";
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright");
const browser = await launch(chromium), [w, h] = process.env.SIZE === "portrait" ? [390, 844] : [1024, 768];
const page = await (await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", deviceScaleFactor: Number(process.env.DSF) || 1 })).newPage(), errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.setDefaultTimeout(9000);
const save = () => page.evaluate(() => JSON.parse(localStorage.getItem("academie.save.v2")));
const shot = async (n) => { if (process.env.SHOTS) { await page.waitForTimeout(450); await page.screenshot({ path: `${process.env.SHOTS}/robot-${w}-${n}.png` }); } };
const key = (k) => page.locator(`.rb-keys [data-key="${k}"], .rb-loop[data-key="${k}"]`).click();
const go = () => page.locator(".rb-go").click();
const level = (l) => page.locator(".rb-levels button", { hasText: l.name }).click();
const told = (t) => page.locator(".ot-feedback", { hasText: t }).waitFor();
async function type(list) {
  for (const x of list) {
    if (typeof x === "string") { await key(x); continue; }
    await key("box");
    for (const c of x.do) await key(c);
    for (let n = 2; n < x.n; n++) await page.locator(".rb-box.open .rb-times").click();
    await key("box");
  }
}
async function island() {
  await page.locator('.garden-door[data-action="world"]').click();
  await page.waitForTimeout(900);
  if (await page.locator('[data-w="welcome"]').count()) await page.locator('[data-w="welcome"]').click();
  await page.locator('[data-w="map"]').first().click();
  await page.locator('[data-w="sail"][data-id="sky"]').click();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("academie.save.v2")).world?.placed.robot?.r === "sky");
  // L'arrivée peut prendre plus longtemps sur un ordinateur chargé : on attend que l'île réponde.
  for (let i = 0; i < 60; i++) {
    await page.waitForTimeout(300);
    if (await page.evaluate(async () => { const v = (await import("./js/world-ui.js")).worldView(); return v.scene === "sky" && !v.busy(); })) break;
  }
  await page.waitForTimeout(600);
}
try {
  await page.goto(process.argv[3] || "http://localhost:4173/");
  await page.evaluate(async () => { const s = (await import("./js/core.js")).fresh(); s.settings.sound = false; s.settings.motion = false; s.rpg.coins = 7; localStorage.setItem("academie.save.v2", JSON.stringify(s)); });
  await page.reload();
  await island();
  await shot("ile");
  await page.locator('[data-w="activities"]').first().click();
  await shot("jouer");
  await page.locator('[data-w="launch"][data-id="robot"]').click();
  await page.locator(".rb-levels").first().waitFor();
  await shot("menu");
  // Un parcours fermé le dit, une couleur aussi.
  await level(levels[5]);
  await told("Finis d’abord");
  // Se tromper trois fois, de trois façons.
  await level(levels[0]);
  await go();
  await told("Ajoute d’abord une flèche");
  await type(read("aa"));
  await go();
  await told("Il s’est arrêté avant la base");
  await type(["d", "a"]);
  await go();
  await told("il n’y a pas de nuage");
  assert.equal(await page.locator(".rb-chip.bad").getAttribute("data-at"), "3");
  await shot("erreur");
  assert.equal((await save()).robot.progs.r1, "aada", "le programme reste là pour être corrigé");
  // Corriger : enlever les deux dernières flèches, en remettre une.
  await page.locator(".rb-chip").nth(3).click();
  await page.locator(".rb-chip").nth(2).click();
  await key("a");
  await go();
  await page.getByText("Ton programme marche").waitFor();
  await page.locator(".ot-row .primary").click();
  for (const l of levels.slice(1)) {
    await page.locator("h2", { hasText: l.name }).waitFor();
    assert.ok(await page.evaluate(() => { const c = document.querySelector(".robot-card"); return c.scrollWidth <= c.clientWidth + 1; }), `débordement ${l.name}`);
    await type(read(l.solution));
    if ([7, 11].includes(l.n - 1)) await shot(`p${l.n}`);
    await go();
    await page.locator("h2", { hasText: "Bravo" }).waitFor({ timeout: 15000 });
    if (l.n % 4 === 0) { await page.getByText("Nouvelle couleur").waitFor(); await shot(`couleur${l.n}`); }
    if (l.n < 12) await page.locator(".ot-row .primary").click();
  }
  const s = await save();
  assert.equal(s.robot.done.length, 12);
  assert.equal(s.robot.color, 3);
  assert.equal(s.rpg.coins, 7);
  assert.equal(s.stars, 0);
  // Fermer, recharger : tout est là, et la touche Échap ferme aussi.
  await page.keyboard.press("Escape");
  assert.equal(await page.locator(".robot-card").count(), 0);
  await shot("ile-dore");
  await page.reload();
  await island();
  await page.locator('[data-w="activities"]').first().click();
  await page.locator('[data-w="launch"][data-id="robot"]').click();
  await page.locator(".rb-levels").first().waitFor();
  assert.equal(await page.locator(".rb-levels .done").count(), 12);
  assert.deepEqual(errors, []);
  console.log("Robot : trouvé sur l’île, trois erreurs expliquées, douze parcours finis, quatre couleurs, aucune pièce.");
} finally {
  await browser.close();
}
