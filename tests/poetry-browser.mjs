import { door, unfold, tab } from "./doors.mjs";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { launch } from "./browser-launch.mjs";
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright");
const shots = process.env.SHOTS;
const text = Array.from({ length: 12 }, (_, i) => `Un petit vers bien rangé, le numéro${i + 1}`);
const browser = await launch(chromium);
try {
  for (const [width, height] of [[1280, 800], [800, 1280], [390, 844]]) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: "reduce" });
    const page = await context.newPage(), errors = [];
    page.setDefaultTimeout(8000);
    page.on("pageerror", (e) => errors.push(e.message));
    const state = () => page.evaluate(() => JSON.parse(localStorage.getItem("academie.save.v2")));
    const act = (a, extra = "") => page.locator(`[data-action="${a}"]${extra}`).first();
    const shot = async (n) => {
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `débordement ${n} ${width}`);
      if (shots) await page.screenshot({ path: `${shots}/p-${width}-${n}.png`, fullPage: true });
    };
    await page.goto(process.argv[3] || "http://localhost:4173/");
    // Sans saisie du parent : la poésie offerte.
    await door(page, "missions");
    await act("poem-open").click();
    await page.getByText("Un petit nuage blanc").waitFor();
    // Le parent saisit la poésie ; un autre réglage ne fait pas perdre le brouillon.
    await act("parent-gate").click();
    await page.locator("#gate").fill("56");
    await page.locator("#gate-form button").click();
    await tab(page, "school");
    await page.locator(".task-add").click();
    await page.locator('[data-kind="poem"]').click();
    const form = page.locator("#task-form");
    const due = await page.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 7); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-"); });
    await form.locator('[name="title"]').fill("Ma ronde");
    await form.locator('[name="due"]').fill(due);
    await form.locator('[name="text"]').fill(text.join("\n"));
    await page.locator('[data-tab="settings"]').click();
    await page.locator("#motion").click();
    await tab(page, "school");
    assert.equal(await form.locator('[name="title"]').inputValue(), "Ma ronde");
    assert.equal((await form.locator('[name="text"]').inputValue()).split("\n").length, 12);
    await shot("parent");
    await form.locator("button.primary").click();
    assert.equal((await state()).poem.title, "Ma ronde");
    await page.reload();
    await door(page, "missions");
    await page.getByText("encore 7 jours").waitFor();
    await shot("apprends");
    await act("poem-open").click();
    await shot("menu");
    const stars = (await state()).stars;
    for (const kind of ["order", "words"]) {
      await act("poem-start", `[data-game="${kind}"]`).click();
      for (let round = 0; round < 3; round++) {
        if (round === 0) await shot(kind);
        if (kind === "order") {
          for (let i = 0; i < 4; i++)
            await page.locator(".poem-piece").filter({ hasText: new RegExp(`numéro${round * 4 + i + 1}$`) }).click();
        } else {
          await act("poem-place").click();
          if (round === 0) await shot("words-1");
          while (!(await act("poem-next").count())) await act("poem-hint").click();
        }
        if (round === 0) await shot(kind + "-ok");
        await act("poem-next").click();
      }
      await page.getByText("Tu gagnes 3 étoiles").waitFor();
      await act("poem-open", ".primary").click();
    }
    await act("poem-start", '[data-game="show"]').click();
    await act("poem-next").click();
    await act("poem-reveal").click();
    assert.equal(await page.locator(".poem-page mark").count(), 1);
    await shot("show");
    await act("poem-next").click();
    await shot("show-3");
    await act("poem-next").click();
    await shot("fin");
    // Rejouer le même jour ne redonne pas d'étoiles.
    await act("poem-start").click();
    for (let i = 0; i < 3; i++) await act("poem-next").click();
    await page.getByText("Tu as déjà gagné").waitFor();
    const s = await state();
    assert.equal(s.stars, stars + 9);
    assert.deepEqual(s.poemLog.map((e) => [e.game, e.helped]), [["order", false], ["words", true], ["show", false], ["show", false]]);
    // Flèche de retour : jeu, menu, J'apprends.
    await page.locator(".page-head button").click();
    await page.locator(".poem-games").waitFor();
    await page.locator(".page-head button").click();
    await act("poem-open").waitFor();
    assert.deepEqual(errors, []);
    await context.close();
  }
  console.log("Poésie : saisie du parent, trois jeux, récompense et retours réussis sur trois formats.");
} finally {
  await browser.close();
}
