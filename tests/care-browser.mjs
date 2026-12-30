// S'occuper du compagnon, au doigt : nourrir, frotter, rincer, câliner, acheter un cerceau et un panier, jouer, dormir, puis réouverture.
// SHOTS=<dossier> garde les captures ; SIZE=portrait joue en 800 × 1200.
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { launch } from "./browser-launch.mjs";
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright");
const url = process.argv[3] || "http://localhost:4173", KEY = "academie.save.v2", browser = await launch(chromium), errors = [];
const viewport = process.env.SIZE === "portrait" ? { width: 800, height: 1200 } : { width: 1280, height: 800 };
const ctx = await browser.newContext({ viewport, deviceScaleFactor: process.env.SHOTS ? 2 : 1, hasTouch: true, isMobile: true, serviceWorkers: "block" });
await ctx.addInitScript(() => { Date.prototype.getHours = () => 14; });
if (process.env.SHOTS) mkdirSync(process.env.SHOTS, { recursive: true });
const page = await ctx.newPage(), wait = (ms) => page.waitForTimeout(ms), tap = (sel) => page.locator(sel).first().tap(), shot = async (n) => process.env.SHOTS && page.screenshot({ path: `${process.env.SHOTS}/${n}.png` });
page.setDefaultTimeout(15000);
page.on("pageerror", (e) => errors.push(e.message));
const saved = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
const view = (fn, arg) => page.evaluate(async ([fn, arg]) => new Function("v", "a", "return (" + fn + ")(v, a)")((await import("./js/world-ui.js")).worldView(), arg), [fn.toString(), arg]);
const until = async (test, what, ms = 15000) => { for (const end = Date.now() + ms; !(await test()); await wait(100)) assert.ok(Date.now() < end, "attente trop longue : " + what); };
const pal = () => view((v) => v.toScreen(v.pal.x, v.pal.y, 0.28));
const ready = () => until(() => page.evaluate(() => Boolean(document.querySelector(".life [data-do]:not([data-do=end]):not([disabled])"))), "la fin de l'animation");
// Il trotte et la vue glisse : on attend qu'il soit immobile à l'écran avant de le toucher.
const still = async () => { let last = await pal(); await until(async () => { await wait(250); const now = await pal(), ok = Math.hypot(now[0] - last[0], now[1] - last[1]) < 2; last = now; return ok; }, "le compagnon immobile"); };
const open = async () => { await until(async () => { if (await page.locator(".life-inner").count()) return true; await still(); await page.touchscreen.tap(...(await pal())); await wait(1100); return false; }, "le tiroir du compagnon"); await ready(); };
const done = async () => (await saved()).world.care?.done ?? [];
try {
  await page.goto(url);
  await page.getByRole("heading", { name: /^Bienvenue/ }).waitFor();
  await page.evaluate(async (k) => { const s = (await import("./js/core.js")).fresh(), v = (await import("./js/village.js")).village(s), w = (await import("./js/world-data.js")).world(s); s.name = "Alma"; s.rpg.coins = 23; v.xp = 20; v.friend = 0; v.name = "Prune"; w.walked = true; localStorage.setItem(k, JSON.stringify(s)); }, KEY);
  await page.reload();
  await tap(".garden-door[data-action=world]");
  await until(() => view((v) => !v.busy() && Boolean(v.cam)), "le jardin");
  await wait(900);
  await open();
  // Deux touchers sur une friandise : un seul repas.
  await tap("[data-do=feed]");
  await page.evaluate(() => { const b = document.querySelector("[data-value=myrtilles]"); b.click(); b.click(); });
  await until(() => view((v) => v.activity.bowl?.left === 0.75), "la première bouchée");
  await shot("repas");
  await until(async () => /préfère/.test(await page.textContent(".life-msg")), "sa préférée");
  await ready();
  assert.deepEqual(await done(), ["mange"]);
  // Le bain : de vrais frottements sur lui, puis l'eau.
  await tap("[data-do=menu]");
  await tap("[data-do=wash]");
  assert.ok(await page.locator("[data-do=rinse]").isHidden());
  await wait(700);
  const touch = await ctx.newCDPSession(page), send = (type, pts) => touch.send("Input.dispatchTouchEvent", { type, touchPoints: pts });
  await until(async () => {
    const [x, y] = await pal();
    await send("touchStart", [{ x, y }]);
    for (let i = 0; i < 14; i++) await send("touchMove", [{ x: x + Math.sin(i * 1.3) * 30, y: y + Math.cos(i * 2.1) * 34 }]);
    if (await page.locator("[data-do=rinse]").isVisible()) await shot("bain");
    await send("touchEnd", []);
    return page.locator("[data-do=rinse]").isVisible();
  }, "assez de mousse");
  await tap("[data-do=rinse]");
  await until(async () => (await done()).includes("lave"), "tout propre");
  await ready();
  await tap("[data-do=hug]");
  await until(async () => (await done()).includes("caline"), "un câlin");
  await ready();
  // Un jouet acheté depuis « Jouer » : un seul débit, puis on s'en sert.
  await tap("[data-do=toys]");
  await tap("[data-value=cerceau]");
  await page.locator("[data-w=buy]").waitFor();
  await page.evaluate(() => { const b = document.querySelector("[data-w=buy]"); b.click(); b.click(); });
  await until(async () => (await page.textContent(".w-purse b")) === "11", "un seul débit");
  await tap("[data-w=done]");
  await open();
  await tap("[data-do=toys]");
  await tap("[data-value=cerceau]");
  await ready();
  await tap("[data-do=go]");
  await until(() => view((v) => v.pal.frame === 2 && v.pal.h > 0.33), "le saut");
  await shot("cerceau");
  await until(async () => (await done()).length === 4, "les quatre cœurs");
  await ready();
  // Trop cher : pas d'achat, pas de dette. Puis le panier, posé dans la maison.
  await tap("[data-do=menu]");
  await tap("[data-do=toys]");
  await tap("[data-value=tunnel]");
  await page.locator(".w-short").waitFor();
  assert.equal(await page.locator("[data-w=buy]:not([disabled])").count(), 0);
  await tap("[data-w=done]");
  await open();
  await tap("[data-do=sleep]");
  await page.locator("[data-do=basket]").waitFor();
  await ready();
  await tap("[data-do=basket]");
  await tap("[data-w=buy]");
  await until(async () => (await saved()).world.placed.panier_osier?.r === "in", "le panier posé");
  await tap("[data-w=done]");
  await open();
  await tap("[data-do=sleep]");
  await until(() => view((v) => v.pal.inBed === "panier_osier" && v.pal.pose === 2), "il dort");
  await wait(900);
  await shot("dodo");
  await ready();
  await tap("[data-do=wake]");
  await until(() => page.locator("[data-do=feed]").isVisible(), "réveillé");
  await ready();
  // Partir en plein repas ne laisse rien derrière.
  await tap("[data-do=feed]");
  await tap("[data-value=pomme]");
  await wait(900);
  await tap("[data-w=leave]");
  await tap(".garden-door[data-action=world]");
  await wait(1200);
  assert.ok(await view((v) => !v.activity && !v.pal.hold && v.pal.pose === null && !v.pal.hidden));
  // Il finit par s'endormir tout seul dans son panier.
  await tap("[data-w=map]");
  await tap("[data-w=sail][data-id=in]");
  await until(() => view((v) => v.scene === "in" && v.pal.resting && v.pal.inBed === "panier_osier"), "la sieste", 25000);
  await page.reload();
  const s = await saved();
  assert.deepEqual([s.rpg.coins, s.world.owned.sort(), s.world.care.done.length], [23, ["cerceau", "panier_osier"], 4]);
  assert.deepEqual(errors, []);
  console.log("Compagnon : repas, bain, câlin, cerceau, panier, sieste, départ en plein repas et réouverture OK.");
} catch (e) { mkdirSync("test-results", { recursive: true }); await page.screenshot({ path: "test-results/care.png" }).catch(() => {}); throw e; } finally { await browser.close(); }
