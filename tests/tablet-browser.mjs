import { door } from "./doors.mjs";
// Tablette tactile type Galaxy Tab S5e (800×1280 et 1280×800 px CSS, zoom d'agrandissement actif) :
// aucun débordement horizontal et cartes de matières de hauteur normale.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { launch } from "./browser-launch.mjs";
import { exercise } from "../frontend/js/exercises.js";
const require = createRequire(import.meta.url),
  { chromium } = require(process.argv[2] || "playwright");
const browser = await launch(chromium);
try {
  for (const [w, h] of [[800, 1280], [1280, 800]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
      page = await ctx.newPage(),
      errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(process.argv[3] || "http://localhost:4173");
    await page.getByRole("heading", { name: /^Bienvenue !/ }).waitFor();
    for (const r of ["home", "missions", "adventures", "village", "pal", "album", "story", "science"]) {
      await page.evaluate(() => document.querySelector('header [data-action="home"]')?.click());
      if (["village", "pal", "album", "story", "science"].includes(r)) await door(page, "adventures");
      if (r !== "home") await page.evaluate((r) => document.querySelector(`[data-action="${{ village: "town-open", pal: "town-pet" }[r] ?? r}"]`).click(), r);
      await page.waitForTimeout(250);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${w}×${h} ${r} : débordement`);
      if (r === "missions") {
        const hs = await page.locator(".subject-tile").evaluateAll((t) => t.map((e) => e.getBoundingClientRect().height));
        assert.equal(hs.length, 5);
        assert.ok(Math.max(...hs) < 200, `cartes de matières trop hautes : ${hs}`);
      }
    }
    // Garder de la place pour les barres du navigateur Android.
    await page.setViewportSize({ width: w, height: h - 120 });
    const tap = (action) => page.locator(`[data-action="${action}"]`).first().tap();
    await page.evaluate(() => document.querySelector('header [data-action="home"]')?.click());
    const visible = async (selector) => {
      const box = await page.locator(selector).first().boundingBox();
      assert.ok(box && box.y >= 0 && box.y + box.height <= h - 120, `${w} : ${selector} hors écran ${JSON.stringify(box)}`);
    };
    for (const d of ["mission", "learn", "world", "adventure"]) await visible(`.door-${d}`);
    await door(page, "world");
    for (const s of [".w-decor", ".w-round", ".w-purse"]) await visible(s);
    await page.locator('[data-w="leave"]').tap();
    if (await page.evaluate(() => document.fullscreenEnabled)) {
      await tap("fullscreen");
      await page.waitForFunction(() => !!document.fullscreenElement);
      await tap("fullscreen");
      await page.waitForFunction(() => !document.fullscreenElement);
    }
    await door(page, "missions");
    await tap("bilan");
    await tap("general-start");
    await visible(".challenge h2");
    await visible(".number-pad");
    await visible("#answer-form");
    const { session: s, skills } = await page.evaluate(() => JSON.parse(localStorage.getItem("academie.save.v2")));
    const q = exercise("addition", s.questionSeed, skills.addition.level, 0, false, s.questionTier, { written: true });
    const key = d => page.locator(`.number-pad [data-key="${d}"]`).tap();
    await key("0");
    await key("erase");
    assert.equal(await page.inputValue("#answer-input"), "");
    for (const d of String(q.answer)) await key(d);
    assert.equal(await page.inputValue("#answer-input"), String(q.answer));
    await page.locator("#answer-form button").tap();
    assert.equal(await page.locator(".number-pad").count(), 0);
    assert.ok(await page.locator(".star-burst i").count() > 0);
    await visible('[data-action="next"]');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  console.log("Tablette tactile portrait et paysage, huit écrans, plein écran, clavier de calcul et récompense OK.");
} finally {
  await browser.close();
}
