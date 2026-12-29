// Les îles jouées au doigt : décor lent à charger, trois trésors, double toucher, départ en pleine activité, puis réouverture.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { launch } from "./browser-launch.mjs";
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright");
const url = process.argv[3] || "http://localhost:4173", KEY = "academie.save.v2", browser = await launch(chromium), errors = [];
const ctx = await browser.newContext({ viewport: { width: 800, height: 1200 }, hasTouch: true, isMobile: true, serviceWorkers: "block" });
await ctx.addInitScript(() => { Date.prototype.getHours = () => 14; window.spoken = []; speechSynthesis.getVoices = () => [{ lang: "fr-FR", name: "essai", localService: true }]; speechSynthesis.speak = (u) => spoken.push(u.text); });
const page = await ctx.newPage(), wait = (ms) => page.waitForTimeout(ms), tap = (sel) => page.locator(sel).first().tap();
page.setDefaultTimeout(12000);
page.on("pageerror", (e) => errors.push(e.message));
const saved = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)).world, KEY);
const view = (fn) => page.evaluate(async (fn) => new Function("v", "return (" + fn + ")(v)")((await import("./js/world-ui.js")).worldView()), fn.toString());
const until = async (test, what) => { for (const end = Date.now() + 15000; !(await test()); await wait(150)) assert.ok(Date.now() < end, "attente trop longue : " + what); };
const still = () => until(() => view((v) => !v.busy() && !v.me.walking && !v.me.path.length), "arrêt");
// Combien de couleurs dans un carré du décor : une seule veut dire un écran vide.
const colours = () => page.evaluate(() => { const c = document.querySelector(".world-stage canvas"), d = c.getContext("2d").getImageData(c.width >> 1, (c.height * 0.2) | 0, 60, 60).data, s = new Set(); for (let i = 0; i < d.length; i += 16) s.add(d.slice(i, i + 3).join()); return s.size; });
try {
  await page.goto(url);
  await page.getByRole("heading", { name: /^Bienvenue/ }).waitFor();
  await page.evaluate(async (k) => { const s = (await import("./js/core.js")).fresh(); s.name = "Alma"; s.rpg.coins = 40; (await import("./js/world-data.js")).world(s).walked = true; localStorage.setItem(k, JSON.stringify(s)); }, KEY);
  await page.route("**/{ile-frost,maison-etoiles}.webp", async (r) => { await wait(1400); await r.continue(); });
  await page.reload();
  await tap(".garden-door[data-action=world]");
  await still();
  assert.equal(await page.evaluate(() => spoken.length), 0, "la promenade reste silencieuse");
  await tap("[data-w=help]");
  assert.equal(await page.evaluate(() => spoken.length), 1, "« ? » lit la consigne");
  // Une île lente : l'écran ne se rouvre que sur un décor complet.
  await tap("[data-w=map]");
  await tap("[data-w=sail][data-id=frost]");
  await until(() => view((v) => v.scene === "frost"), "la neige");
  await still();
  assert.ok((await colours()) > 40, "l'île est dessinée dès l'ouverture");
  // Trois trésors, trouvés en suivant la flèche.
  await until(async () => {
    const pill = page.locator(".w-pills button", { hasText: "Ramasser" }), guide = page.locator(".w-guide");
    if (await pill.isVisible()) await pill.tap().catch(() => {}); else if (await guide.isVisible() && !(await view((v) => v.me.walking))) await guide.tap().catch(() => {});
    return (await saved()).found.length === 3;
  }, "trois trésors");
  // Un achat, deux touchers.
  await still();
  await tap("[data-w=decor]");
  const tile = page.locator(".w-tile[data-id=igloo]");
  await tile.scrollIntoViewIfNeeded();
  await tile.tap();
  await page.locator("[data-w=buy]").waitFor();
  await page.evaluate(() => { const b = document.querySelector("[data-w=buy]"); b.click(); b.click(); });
  await until(async () => (await page.textContent(".w-purse b")) === "22", "solde après un seul débit");
  await tap("[data-w=done]");
  // Retour à la maison : un papier peint lent garde l'ancien mur, puis elle agrandit sa chambre.
  await tap("[data-w=map]");
  await tap("[data-w=sail][data-id=in]");
  await until(() => view((v) => v.scene === "in"), "la maison");
  await still();
  await tap("[data-w=decor]");
  await page.locator('.w-tile[data-id="etoiles"]').scrollIntoViewIfNeeded();
  await tap('.w-tile[data-id="etoiles"]');
  for (let i = 0; i < 6; i++) { assert.ok((await colours()) > 10, "jamais de mur vide"); await wait(100); }
  await tap("[data-w=cancel]");
  await tap("[data-w=done]");
  await tap("[data-w=expand]");
  await tap("[data-w=extend]");
  await until(async () => (await saved()).large, "chambre agrandie");
  // Partir en pleine activité ne laisse rien d'ouvert.
  await tap(".w-play");
  await tap("[data-w=launch][data-id=lit]");
  await page.locator(".life-inner").waitFor();
  await tap("[data-w=leave]");
  await page.locator(".garden-door[data-action=world]").tap();
  await page.locator(".w-play").waitFor();
  assert.equal(await page.locator(".life-inner").count(), 0);
  await page.reload();
  const w = await saved();
  assert.deepEqual([w.found.length, w.owned, w.placed.igloo.r, w.large], [3, ["igloo"], "frost", true]);
  assert.deepEqual(errors, []);
  console.log("Îles : décor lent, trois trésors, double toucher, chambre agrandie, départ en pleine activité et réouverture OK.");
} catch (e) { await page.screenshot({ path: "test-results/islands.png" }).catch(() => {}); throw e; } finally { await browser.close(); }
