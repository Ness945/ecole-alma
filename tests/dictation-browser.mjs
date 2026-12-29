// Dictée magique et constats du parent : voix simulée, voix absente, adulte qui lit, excuses, sorties, récitation, défi.
import { door, unfold, tab } from "./doors.mjs";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { launch } from "./browser-launch.mjs";
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright");
const shots = process.env.SHOTS, url = process.argv[3] || "http://localhost:4173/", browser = await launch(chromium);
// Voix simulée : window.__voices (langues), window.__mode (« ok », « error », « mute »), window.__said.
const fakeVoice = () => {
  window.__said = [];
  window.__voices = ["fr-FR"];
  window.__mode = "ok";
  const synth = new EventTarget();
  let now = null;
  synth.getVoices = () => window.__voices.map((lang) => ({ lang }));
  synth.cancel = () => { const u = now; now = null; u?.onerror?.({ error: "interrupted" }); };
  synth.speak = (u) => {
    window.__said.push([u.text, u.rate]);
    now = u;
    if (window.__mode === "ok") setTimeout(() => u.onstart?.({}), 5);
    if (window.__mode === "error") setTimeout(() => u.onerror?.({ error: "synthesis-failed" }), 5);
  };
  Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
};
try {
  for (const [width, height] of [[390, 844], [768, 1024], [1024, 768], [1280, 800]]) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: "reduce" });
    const page = await context.newPage(), errors = [];
    page.setDefaultTimeout(8000);
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(fakeVoice);
    const state = () => page.evaluate(() => JSON.parse(localStorage.getItem("academie.save.v2")));
    const act = (a, extra = "") => page.locator(`[data-action="${a}"]${extra}`).first();
    const shot = async (n) => {
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `débordement ${n} ${width}`);
      const small = await page.evaluate(() => [...document.querySelectorAll(".dictation button, .poem-page button")].filter((b) => b.offsetHeight && (b.offsetHeight < 48 || b.offsetWidth < 48)).map((b) => b.textContent));
      assert.deepEqual(small, [], `cibles trop petites ${n} ${width}`);
      if (shots) await page.screenshot({ path: `${shots}/d-${width}-${n}.png`, fullPage: true });
    };
    const parent = async () => {
      await act("parent-gate").click();
      await page.locator("#gate").fill("56");
      await page.locator("#gate-form button").click();
      await unfold(page);
    };
    // Tant que index.html ne relie pas la feuille, le parcours l'ajoute lui-même.
    const style = async () => { if (!(await page.locator('link[href*="dictation.css"]').count())) await page.addStyleTag({ url: "/css/dictation.css" }); };
    const compose = async (word) => {
      for (const l of word) await page.locator('[data-action="dictation-tile"]:not([disabled])').filter({ hasText: new RegExp(`^${l === " " ? "espace" : l}$`) }).first().click();
      await page.locator("#dictation-input").waitFor();
    };
    const send = async (text) => { await page.locator("#dictation-input").fill(text); await page.locator("#dictation-form button").click(); };
    const words = async (list) => { await page.locator('.parent-tabs [data-tab="school"]').click(); await page.locator(".task-add").click(); await page.locator('[data-kind="dictation"]').click(); await page.locator('#task-form [name="words"]').fill(list); await page.locator("#task-form button.primary").click(); };
    const said = () => page.evaluate(() => window.__said);
    await page.goto(url);
    await page.evaluate(async () => { const s = (await import("/js/core.js")).fresh(); s.settings.motion = false; s.settings.sound = true; localStorage.setItem("academie.save.v2", JSON.stringify(s)); });
    await page.reload();
    await style();
    await parent();
    await words("un ballon");
    await act("home").click();
    await door(page, "missions");
    // 1. Avec une voix : écoutes libres, excuse, réussite sans faute.
    await act("dictation-start").click();
    await shot("voix-composer");
    await act("dictation-slow").click();
    await act("dictation-listen").click();
    await act("dictation-listen").click();
    assert.deepEqual((await said()).map(([, r]) => r), [0.85, 0.45, 0.85, 0.85]);
    assert.equal(await page.getByText("pas de voix").count(), 0, "une écoute coupée par la suivante n'est pas une panne");
    assert.equal(await page.locator(".dictation-word").count(), 0);
    await compose("un ballon");
    await send("un balon");
    await page.getByText("Une consonne s’écrit en double").waitFor();
    assert.equal(await page.evaluate(() => document.activeElement.id), "dictation-input");
    await shot("voix-erreur");
    await act("dictation-hear").click();
    assert.equal((await said()).length, 5, "le mot est relu");
    await send("Un Ballon");
    await page.getByText("bien écrit").waitFor();
    await shot("voix-bien");
    let log = (await state()).dictationLog;
    assert.deepEqual([log[0].ok, log[0].hear, log[0].help, log[0].miss], [true, true, undefined, undefined]);
    await act("dictation-next").click();
    await page.getByText("Tu gagnes 3 étoiles").waitFor();
    // 2. Un adulte lit : le mot n'apparaît qu'à sa demande.
    await act("dictation-start").click();
    await act("dictation-mode", '[data-mode="adult"]').click();
    assert.ok(!(await page.locator("main").innerHTML()).includes("un ballon"));
    await shot("adulte-donner");
    await act("dictation-show").click();
    assert.equal(await page.locator(".dictation-word").innerText(), "un ballon");
    await shot("adulte-lire");
    await act("dictation-read").click();
    assert.equal(await page.locator(".dictation-word").count(), 0);
    await compose("un ballon");
    await act("dictation-reread").click();
    await act("dictation-show").click();
    await act("dictation-read").click();
    await send("un ballon");
    await page.getByText("écrit toute seule").waitFor();
    await act("dictation-next").click();
    // 3. La voix tombe en panne, puis aucune voix française : le mot se regarde, sans blocage.
    await page.evaluate(() => (window.__mode = "error"));
    await act("dictation-start").click();
    await page.getByText("pas de voix française").waitFor();
    assert.equal(await page.locator(".dictation-word").innerText(), "un ballon");
    await shot("sans-voix");
    await page.evaluate(() => { window.__mode = "ok"; window.__voices = []; });
    await act("dictation-mode", '[data-mode="voice"]').click();
    assert.equal(await page.locator(".dictation-word").count(), 0);
    await page.evaluate(() => { window.__voices = ["en-US"]; speechSynthesis.dispatchEvent(new Event("voiceschanged")); });
    await page.getByText("pas de voix française").waitFor();
    await act("dictation-skip").click();
    await page.getByText("On le reverra une autre fois").waitFor();
    await shot("passer");
    await act("dictation-next").click();
    log = (await state()).dictationLog;
    assert.deepEqual([log[2].ok, log[2].skip], [false, true]);
    // 4. Appareil muet, liste de voix vide : au bout de cinq secondes, une autre solution est proposée.
    if (width === 390) {
      await page.evaluate(() => { window.__voices = []; window.__mode = "mute"; });
      await act("dictation-start").click();
      await page.getByText("pas de voix française").waitFor();
      await act("dictation-skip").click();
      await act("dictation-next").click();
    }
    // 5. Le parent : trois sortes de mots, récitation constatée, défi annoncé hier soir.
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem("academie.save.v2")), d = new Date(); d.setDate(d.getDate() - 1); d.setHours(18, 0, 0, 0);
      s.dictation = { at: Date.now(), words: ["un ballon", "forêt", "lune", "plume"] };
      s.dictationLog = [["forêt", { ok: false, miss: "accent" }], ["lune", { ok: true }], ["lune", { ok: true }], ["plume", { ok: true, hear: true }]].map(([word, e], i) => ({ word, at: 1000 + i, ...e }));
      s.offscreen = { at: +d, n: 0, custom: "", claimed: +d, done: [] };
      localStorage.setItem("academie.save.v2", JSON.stringify(s));
    });
    await page.reload();
    await style();
    await parent();
    await tab(page, "progress");
    await page.getByText("forêt (accent)").waitFor();
    await page.getByText("plume (mal entendu)").waitFor();
    const before = await state();
    await act("poem-heard", '[data-alone="1"]').click();
    const after = await state();
    assert.equal(after.poem.heard.length, 1);
    for (const k of ["stars", "seeds", "completed", "skills", "history", "rpg"]) assert.deepEqual(after[k], before[k]);
    await shot("parent");
    await page.locator('.parent-tabs [data-tab="today"]').click();
    await act("offscreen-approve").click();
    assert.equal((await state()).stars, before.stars + 3);
    await act("home").click();
    await door(page, "missions");
    await page.getByText("Ton défi d’avant est validé").waitFor();
    await act("offscreen-claim").click();
    await page.getByText("Un parent va le valider").waitFor();
    assert.equal((await state()).stars, before.stars + 3, "l'annonce seule ne rapporte rien");
    await page.getByText("Tu l’as récitée à un adulte").waitFor();
    await shot("apprends");
    await act("poem-open").click();
    await shot("poesie-etoile");
    assert.deepEqual(errors, []);
    await context.close();
  }
  console.log("Dictée, récitation et défi : quatre formats réussis.");
} finally {
  await browser.close();
}
