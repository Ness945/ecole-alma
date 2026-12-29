// La carte de l'accueil et le brouillon de calcul, avec un profil inventé.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { launch } from "./browser-launch.mjs";
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright");
const url = process.argv[3] || "http://localhost:4173/";
const browser = await launch(chromium);
const KEY = "academie.save.v2";
try {
  for (const [w, h] of [[1280, 800], [1024, 768], [800, 1280], [390, 844]]) {
    const label = `${w}×${h}`;
    const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => r.status() >= 400 && errors.push(r.url()));
    const save = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
    const fits = async (what) => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${label} : ${what} déborde`);
    await page.goto(url);
    await page.evaluate(async (k) => {
      const c = await import("./js/core.js"), s = c.fresh();
      s.rpg.coins = 30;
      for (const x of Object.values(s.skills)) x.status = "seen";
      s.session = { contentRevision: 2, progressive: true, id: "essai", queue: ["add_carry", "problem", "sub_borrow", "reading"], index: 0, seed: 5, started: Date.now(), mode: "normal", draft: "", assisted: false, feedback: "", confidence: "", answered: false, order: [] };
      localStorage.setItem(k, JSON.stringify(s));
    }, KEY);
    await page.reload();

    /* La carte */
    await fits("l’accueil");
    const doors = await page.locator(".garden-door").evaluateAll((l) => l.every((d) => d.getBoundingClientRect().bottom <= innerHeight));
    assert.ok(doors, `${label} : les quatre portes restent visibles`);
    await page.locator('[data-action="map-open"]').tap();
    await fits("la carte");
    assert.equal(await page.locator(".map-pin").count(), 6);
    await page.locator('.map-pin[data-place="maison"]').tap();
    await page.locator('.map-item[data-id="toit-vert"]').tap();
    assert.equal(await page.locator('.map-scene img[src*="toit-vert"]').count(), 1, "essai visible avant l'achat");
    assert.equal((await save()).rpg.coins, 30, "essayer est gratuit");
    await page.locator('[data-action="map-cancel"]').tap();
    assert.equal(await page.locator('.map-scene img[src*="toit-vert"]').count(), 0);
    await page.locator('.map-item[data-id="toit-vert"]').tap();
    await page.locator('[data-action="map-buy"]').tap();
    let s = await save();
    assert.equal(s.rpg.coins, 15);
    assert.equal(s.hamlet.on.toit, "toit-vert");
    await page.locator('.map-item[data-id="chat"]').tap();
    assert.equal(await page.locator('[data-action="map-buy"]').count(), 0, "20 pièces, elle en a 15");
    await page.getByText("Il te manque 5 pièces").waitFor();
    await page.locator('[data-action="map-all"]').tap();
    await page.locator('.map-pin[data-place="marche"]').tap();
    await page.locator('.map-panel [data-action="market-open"]').tap();
    await page.getByRole("heading", { name: "Le marché du royaume" }).waitFor();
    for (const [place, title] of [["maison", /chambre/i], ["potager", /jardin/i], ["ruisseau", /pont/i], ["mer", /Grand Livre/i], ["pommier", /./]]) {
      await page.reload();
      await page.locator('[data-action="map-open"]').tap();
      await page.locator(`.map-pin[data-place="${place}"]`).tap();
      await page.locator(".map-panel .primary").tap();
      assert.match(await page.locator("h1").first().innerText(), title);
      assert.equal(await page.locator(".map-page").count(), 0, `${place} mène ailleurs`);
    }
    await page.reload();
    assert.equal(await page.locator('.home-scene img[src*="toit-vert"]').count(), 1, "l'accueil garde le toit");
    if (w === 1280) {
      await page.locator('.home-scene .map-pin[data-place="marche"]').tap();
      await page.getByRole("heading", { name: "Le marché", exact: false }).first().waitFor();
      await page.reload();
    }

    /* Le brouillon */
    await page.locator('.garden-door[data-action="resume"]').tap();
    const question = await page.locator(".challenge h2").innerText(), [a, b] = question.match(/\d+/g).map(Number);
    await page.locator(".scratch-open-button").tap();
    await page.locator(".scratch").waitFor();
    await fits("le brouillon");
    const q = await page.locator(".challenge h2").boundingBox(), sheet = await page.locator(".scratch").boundingBox();
    assert.ok(q.y >= 0 && (q.x + q.width <= sheet.x + 1 || q.y + q.height <= sheet.y + 1), `${label} : la question reste lisible ${JSON.stringify([q, sheet])}`);
    const digits = await page.locator(".s-top, .s-low").allInnerTexts();
    assert.equal(digits.map((t) => t.trim()).join(""), `${a}${b}`, "les nombres sont rangés");
    assert.equal((await page.locator(".s-res").allInnerTexts()).join("").trim(), "", "la réponse n'est pas donnée");
    for (const d of String(a + b).split("").reverse()) await page.locator(`[data-s="digit"][data-d="${d}"]`).tap();
    assert.equal((await page.locator(".s-res").allInnerTexts()).join("").trim(), String(a + b));
    await page.locator('[data-t="cubes"]').tap();
    await page.locator('[data-s="add"][data-k="1"]').tap();
    await page.locator('[data-s="break"][data-k="1"]').tap();
    assert.equal(await page.locator(".k2 button").count(), 10);
    await page.locator('[data-t="draw"]').tap();
    const c = await page.locator(".s-canvas").boundingBox();
    await page.mouse.move(c.x + 30, c.y + 30);
    await page.mouse.down();
    await page.mouse.move(c.x + 120, c.y + 90, { steps: 5 });
    await page.mouse.up();
    const inked = () => page.locator("canvas").last().evaluate((e) => e.getContext("2d").getImageData(0, 0, e.width, e.height).data.some((v, i) => i % 4 === 3 && v));
    assert.ok(await inked(), "le trait est dessiné");
    // Demander un indice redessine l'exercice : la feuille ne bouge pas.
    await page.locator('[data-s="close"]').tap();
    await page.locator('[data-action="hint"]').first().tap();
    await page.locator(".scratch-open-button").tap();
    assert.ok(await inked(), "le dessin reste après un indice");
    s = await save();
    assert.equal(s.history.length, 0, "le brouillon n'enregistre aucune réponse");
    assert.ok(!JSON.stringify(s).includes("scratch"));
    // Question suivante : une feuille neuve. Notion sans calcul : plus de brouillon.
    await page.evaluate(async (k) => {
      const s = JSON.parse(localStorage.getItem(k));
      Object.assign(s.session, { index: 1, hints: 0, assisted: false, feedback: "" });
      for (const x of ["questionSeed", "questionTier", "questionEase", "questionPerson", "questionBank"]) delete s.session[x];
      localStorage.setItem(k, JSON.stringify(s));
    }, KEY);
    await page.reload();
    await page.locator('.garden-door[data-action="resume"]').tap();
    await page.locator(".scratch-open-button").tap();
    await page.locator('[data-t="pose"]').tap();
    assert.equal((await page.locator(".s-top, .s-low").allInnerTexts()).join("").trim(), "", "dans un problème, c'est à elle de choisir les nombres");
    if (await page.locator("#answer-input").count()) {
      await page.locator('[data-s="cell"][data-c="res2"]').tap();
      await page.locator('[data-s="digit"][data-d="7"]').tap();
      await page.locator('[data-s="fill"]').tap();
      assert.equal(await page.locator("#answer-input").inputValue(), "7");
      assert.equal((await save()).history.length, 0, "recopier ne valide pas");
    }
    await page.evaluate((k) => {
      const s = JSON.parse(localStorage.getItem(k));
      s.session.index = 3;
      for (const x of ["questionSeed", "questionTier", "questionEase", "questionPerson", "questionBank"]) delete s.session[x];
      localStorage.setItem(k, JSON.stringify(s));
    }, KEY);
    await page.reload();
    await page.locator('.garden-door[data-action="resume"]').tap();
    await page.locator(".challenge").waitFor();
    assert.equal(await page.locator(".scratch-open-button").count(), 0);
    assert.deepEqual(errors, [], label);
    await page.close();
    console.log("map-browser", label, "OK");
  }
} finally {
  await browser.close();
}
