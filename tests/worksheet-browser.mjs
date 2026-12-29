import { unfold, tab } from "./doors.mjs";
// Le passage au papier : choix du parent, fiche, corrigé, numéro de version et impression réelle (PDF).
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { launch } from "./browser-launch.mjs";
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright");
const shots = process.env.SHOTS, base = process.argv[3] || "http://localhost:4173/";
const browser = await launch(chromium), errors = [];
const pages = (pdf) => (pdf.toString("latin1").match(/\/Type\s*\/Page\b/g) || []).length;
const save = (page) => page.evaluate(() => localStorage.getItem("academie.save.v2"));
async function open([width, height], seedState) {
  const page = await (await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" })).newPage();
  page.setDefaultTimeout(10000);
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => { window.printed = []; window.print = () => window.printed.push(document.querySelector(".ws-paper")?.className ?? "autre"); });
  await page.goto(base);
  if (seedState) {
    await page.evaluate(async () => {
      const { fresh, save } = await import("./js/core.js"), { addHomework } = await import("./js/notebook.js");
      const s = fresh(), now = Date.now();
      for (const id of ["add_carry", "sub_borrow", "clock", "present_er", "problem"]) s.skills[id].status = "seen";
      addHomework(s, { skill: "sub_borrow" }, now - 1000);
      const e = (skill, correct, i) => ({ skill, correct, assisted: false, skip: false, dimension: "production", at: now - 864e5 + i * 1000, fingerprint: skill + i, error: correct ? "" : "needs_practice", prompt: "Combien font 38 + 27 ?", answer: correct ? "65" : "55", expected: "65" });
      s.history = [e("add_carry", false, 1), e("add_carry", false, 2), e("add_carry", false, 3), e("clock", false, 4), e("clock", true, 5)];
      save(localStorage, s);
    });
    await page.reload();
  }
  await page.locator('[data-action="parent-gate"]').first().click();
  await page.locator("#gate").fill("56");
  await page.locator("#gate-form button").click();
  await tab(page, "school");
  await page.locator(".sheet-parent").waitFor();
  return page;
}
const act = (page, a, more = "") => page.locator(`[data-action="sheet-${a}"]${more}`).first();
const check = async (page, name) => {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "débordement : " + name);
  const small = await page.locator(".sheet-parent button, .sheet-parent summary, .sheet-pick:visible, .sheet-tools button").evaluateAll((l) => l.filter((x) => x.offsetHeight && x.offsetHeight < 48).map((x) => x.textContent));
  assert.deepEqual(small, [], "cibles trop petites : " + name);
  if (shots) await page.screenshot({ path: `${shots}/ws-${name}.png`, fullPage: true });
};
try {
  for (const size of [[390, 844], [768, 1024], [1024, 768], [1280, 800]]) {
    const page = await open(size, true), w = size[0], before = await save(page);
    const panel = page.locator(".sheet-parent");
    await panel.getByText("Devoir en cours").waitFor();
    await panel.getByText("Dans le cahier à réparer : 3 réponses à reprendre").waitFor();
    if (shots) await panel.screenshot({ path: `${shots}/ws-${w}-panneau.png` });
    await check(page, `${w}-parent`);
    // Trop de notions : un message, rien d'autre.
    await panel.locator("summary").click();
    for (const id of ["problem", "present_er"]) await panel.locator(`[value="${id}"]`).check();
    await act(page, "make").click();
    await page.getByText("Gardez 4 notions au plus").waitFor();
    await panel.locator('[value="problem"]').uncheck();
    await act(page, "make").click();
    await page.locator(".ws-sheet").waitFor();
    const n = await page.locator(".ws-q").count();
    assert.ok(n >= 6 && n <= 10);
    await check(page, `${w}-fiche`);
    const code = (await page.locator(".ws-code").innerText()).replace("Version ", "");
    await act(page, "show", '[data-doc="key"]').click();
    assert.equal(await page.locator(".ws-key li").count(), n);
    assert.ok((await page.locator(".ws-key").innerText()).includes(code), "même numéro sur le corrigé");
    await check(page, `${w}-corrige`);
    // Imprimer la fiche depuis le corrigé n'imprime jamais les réponses.
    await act(page, "print", '[data-doc="sheet"]').click();
    await act(page, "print", '[data-doc="key"]').click();
    assert.deepEqual(await page.evaluate(() => window.printed), ["ws-paper ws-sheet", "ws-paper ws-key"]);
    await act(page, "again").click();
    await act(page, "show", '[data-doc="sheet"]').click();
    assert.notEqual(await page.locator(".ws-code").innerText(), "Version " + code);
    // Retour, puis la première version retrouvée d'après son numéro.
    await page.locator(".page-head button").click();
    assert.ok(await page.locator('.sheet-parent [value="present_er"]').isChecked(), "les choix sont gardés");
    await page.locator('#sheet-form [name="code"]').fill("ABC");
    await page.locator("#sheet-form button").click();
    await page.getByText("Ce numéro est incomplet").waitFor();
    await page.locator('#sheet-form [name="code"]').fill(code.toLowerCase().replaceAll("-", " "));
    await page.keyboard.press("Enter");
    await page.locator(".ws-sheet").waitFor();
    assert.equal(await page.locator(".ws-code").innerText(), "Version " + code);
    assert.equal(await save(page), before, "la sauvegarde ne change pas");
    // La porte parent protège le corrigé.
    await page.locator('[data-action="home"]').first().click();
    await page.locator('[data-action="parent-gate"]').first().click();
    await page.locator("#gate").waitFor();
    await page.context().close();
  }
  // Sauvegarde neuve : le manque de données est dit.
  const page = await open([768, 1024], false);
  assert.match(await page.locator(".sheet-parent").innerText(), /pas encore assez de réponses|Aucune notion/);
  // PDF : une page par fiche, seule la feuille est imprimée.
  const plans = [["add_carry", "sub_borrow", "clock"], ["problem", "problem2", "reading", "data"], ["add_carry"], ["problem"], ["data"], ["reading", "problem"], ["grid", "clock"], ["emc_safety", "emc_respect", "sentence_types", "clues"], ["sentence", "present_er", "shapes"], ["clues"], ["grid", "shapes", "clock"], ["sub_borrow", "problem", "data", "clues"], ["problem2", "reading", "sentence_types"]];
  const ids = await page.evaluate(async () => { const { skills } = await import("./js/content.js"), { printable } = await import("./js/worksheet.js"); return skills.map((s) => s.id).filter(printable); });
  // ALL=1 : chaque notion seule. ALL=2 : soixante mélanges.
  if (process.env.ALL === "1") for (const id of ids) plans.push([id]);
  if (process.env.ALL === "2") for (let k = 0; k < 60; k++) plans.push(Array.from({ length: 2 + (k % 3) }, (_, i) => (k % 5 ? ids : ["problem", "problem2", "reading", "data", "sentence", "clues", "money"])).map((l, i) => l[(k * 7 + i * (l === ids ? 17 : 2)) % l.length]));
  const long = [];
  for (const [k, plan] of plans.entries()) {
    for (const seed of process.env.ALL ? [4242, 20001] : [4242]) {
      await page.evaluate(async ([plan, seed]) => {
        const { makeSheet, worksheetAct } = await import("./js/worksheet.js");
        const tier = seed % 5;
        const { maxTier, TIERED } = await import("./js/progression.js");
        window.code = makeSheet(plan.map((id) => ({ id, tier: TIERED.has(id) ? Math.min(maxTier(id), tier) : 1 })), seed).code;
      }, [plan, seed]);
      if (await page.locator("#sheet-form").count() === 0) await page.locator(".page-head button").click();
      await page.locator('#sheet-form [name="code"]').fill(await page.evaluate(() => window.code));
      await page.locator("#sheet-form button").click();
      await page.locator(".ws-sheet").waitFor();
      for (const doc of ["sheet", "key"]) {
        if (doc === "key") await act(page, "show", '[data-doc="key"]').click();
        const pdf = await page.pdf({ preferCSSPageSize: true, ...(shots && k < 13 && seed === 4242 ? { path: `${shots}/ws-${k}-${doc}.pdf` } : {}) });
        if (pages(pdf) !== 1) long.push(`${plan} ${doc} ${seed} : ${pages(pdf)} pages`);
      }
    }
  }
  assert.deepEqual(long, []);
  await page.emulateMedia({ media: "print" });
  assert.deepEqual(await page.locator(".topbar, .footer, .page-head, .sheet-tools, .toast").evaluateAll((l) => l.filter((x) => x.offsetHeight).map((x) => x.className)), []);
  // Les impressions déjà en place restent entières.
  const report = await open([1024, 768], true);
  await report.locator('[data-tab="progress"]').click();
  await unfold(report);
  await report.locator('[data-action="followup-print"]').click();
  assert.equal(await report.evaluate(() => window.printed.at(-1)), "autre");
  await report.emulateMedia({ media: "print" });
  assert.ok(await report.locator(".follow-report").first().isVisible());
  assert.ok(!(await report.locator(".topbar").isVisible()));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
