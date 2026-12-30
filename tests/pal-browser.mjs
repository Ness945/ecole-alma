// « Alma devient maîtresse » dans un vrai navigateur : leçon de maths et de français, rappel trois jours plus tard,
// capacité, carnet, reprise, double-clic, œuf, thème strict, reports, export et import, tailles d'écran, clavier.
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { launch } from "./browser-launch.mjs";
import { tab } from "./doors.mjs";
import { CLOCK, MISSES, find, game, handle, later, lesson, missed, pupil, save, seed, solution, total, typeIt, why } from "./pal-play.mjs";
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright"), url = process.argv[3] || "http://localhost:4173", shots = process.env.SHOTS;
const browser = await launch(chromium), errors = [];
const VILLAGE = (() => { const s = {}; pupil(s); return s.village; })();
const device = async (options = {}) => {
  const context = await browser.newContext({ viewport: { width: 820, height: 1180 }, reducedMotion: "reduce", serviceWorkers: "block", acceptDownloads: true, ...options });
  await context.addInitScript(CLOCK);
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(url);
  return page;
};
const act = (page, a, more = "") => page.locator(`[data-action="${a}"]${more}`).first();
const phase = async (page) => (await game(page))?.phase;
const flat = async (page, name) => {
  const o = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(o <= 0, `${name} : déborde de ${o}px`);
  // Chaque bouton de la leçon reste une vraie cible pour un doigt.
  const small = await page.evaluate(() => [...document.querySelectorAll(".pal-lesson button, .pal-book button, .pal-corner button, .garden-later, .garden-next")].filter((b) => b.offsetParent && (b.offsetWidth < 44 || b.offsetHeight < 44)).map((b) => `${b.textContent} ${b.offsetWidth}×${b.offsetHeight}`));
  assert.deepEqual(small, [], name);
};
const shot = (page, name) => (shots ? page.screenshot({ path: `${shots}/${name}.png` }) : null);
const parent = async (page) => {
  await page.locator('[data-action="parent-gate"]').first().click();
  await page.locator("#gate").fill("56");
  await page.getByRole("button", { name: "Ouvrir", exact: true }).click();
};
const start = (page) => seed(page, missed, { fresh: true, village: VILLAGE, skill: "sub_borrow", list: MISSES.sub_borrow });

const cases = {
  async "maths : leçon, essai, trois jours, capacité, puis reprises"() {
    const page = await device();
    await start(page);
    assert.equal(await page.locator(".garden-next").count(), 1, "une seule invitation");
    assert.match(await page.locator(".garden-next").innerText(), /Pilou a besoin de toi/);
    await page.locator(".garden-next").click();
    let g = await game(page);
    assert.ok(!["42-18", "71-34"].includes(g.key), "exemple inédit");
    // Rechargement en pleine leçon : on reprend au même geste.
    await find(page);
    await act(page, "act-do", '[data-k="basket"]').click();
    await page.reload();
    await act(page, "missions").click();
    await act(page, "act-open", '[data-id="pal"]').click();
    await act(page, "act-resume").click();
    assert.equal((await game(page)).w.open, true);
    assert.match(await page.locator(".act-feedback").innerText(), /C.est toujours/);
    await handle(page);
    assert.equal(await phase(page), "result");
    await total(page);
    await why(page);
    let s = await save(page);
    assert.equal(s.pal.pages.length, 1);
    assert.equal(s.pal.pages[0].kept, undefined, "un souvenir accompagné n'est pas une capacité");
    assert.equal(s.history.filter((e) => e.teach).length, 1);
    assert.equal(s.stars, 0, "pas de récompense avant la fin");
    await act(page, "act-try").click();
    // Double-clic sur OK : une seule réponse enregistrée.
    const n = (await save(page)).history.length, right = await solution(page);
    for (const d of right) await act(page, "act-key", `[data-key="${d}"]`).click();
    await act(page, "act-check").dblclick();
    s = await save(page);
    assert.equal(s.history.length, n + 1);
    assert.ok(s.history.at(-1).correct && !s.history.at(-1).assisted);
    assert.equal(s.pal.pages[0].kept, undefined, "réussir le jour même ne suffit pas");
    await act(page, "act-finish", '[data-to="world"]').dblclick();
    s = await save(page);
    assert.deepEqual([s.stars, s.rpg.coins], [3, 10]);
    assert.equal(s.activity, undefined);
    // Le lendemain : pas encore de contrôle. Trois jours après : un problème neuf, sans méthode affichée.
    await later(page, 1);
    assert.doesNotMatch(await page.locator(".garden-stage, main").first().innerText(), /chercher toute seule/);
    await later(page, 2.1);
    assert.match(await page.locator(".garden-next").innerText(), /chercher toute seule/);
    await page.locator(".garden-next").click();
    g = await game(page);
    assert.equal(g.mode, "check");
    assert.ok(![...["42-18", "71-34"], ...s.history.map((e) => (e.prompt.match(/(\d+) − (\d+)/) ?? []).slice(1).join("-"))].includes(g.next), "un exemple jamais vu");
    assert.equal(await page.locator(".pal-stock, .pal-frame, .pal-choices").count(), 0, "rien ne montre la méthode");
    await typeIt(page, await solution(page));
    assert.equal(await phase(page), "power");
    assert.ok((await save(page)).pal.pages[0].kept > 0);
    await act(page, "act-finish", '[data-to="pal"]').click();
    const power = page.locator(".pal-power.sub_borrow");
    assert.match(await power.innerText(), /panier fermé/);
    await power.click();
    assert.match(await power.innerText(), /panier ouvert/);
    const before = (await save(page)).history.length;
    await power.click();
    assert.equal((await save(page)).history.length, before, "jouer dans le village n'est pas une réponse");
    // Le nom, la couleur et l'apparence changent : le souvenir reste.
    await page.locator("#pal-form input").first().fill("Zéphyr");
    await page.locator("#pal-form button").first().click();
    assert.match(await page.locator(".pal-corner h2").innerText(), /Zéphyr/);
    await act(page, "town-open").click();
    assert.equal(await page.locator(".pal-corner .pal-power").count(), 1, "la capacité est aussi au village");
    await page.context().close();
  },
  async "français : pluriel, puis hésitation accompagnée sans perte"() {
    const page = await device();
    await seed(page, (s, m, d) => { s.village = d.village; s.skills.plural.status = "seen"; }, { fresh: true, village: VILLAGE });
    await act(page, "missions").click();
    await act(page, "act-open", '[data-id="pal"]').click();
    await act(page, "act-start", '[data-f="plural"]').click();
    await lesson(page);
    await act(page, "act-try").click();
    // Une erreur : un indice, puis la réussite est notée avec aide seulement.
    await typeIt(page, "zzz");
    assert.match(await page.locator(".act-feedback").innerText(), /plusieurs|s/);
    await typeIt(page, await solution(page));
    let s = await save(page);
    assert.equal(s.history.at(-1).correct, false, "la première réponse fait foi");
    await act(page, "act-finish", '[data-to="pal-book"]').click();
    assert.equal(await page.locator(".pal-page").count(), 1);
    await act(page, "pal-show").click();
    await act(page, "pal-next").click();
    await act(page, "pal-next").click();
    assert.equal(await page.locator(".pal-page .pal-label").count(), 1);
    const stars = (await save(page)).stars;
    // Deux semaines d'absence, puis « Je ne sais pas » : on refait ensemble, rien n'est perdu.
    await later(page, 14);
    await page.locator(".garden-next").click();
    await act(page, "act-unsure").click();
    assert.equal(await phase(page), "do");
    await handle(page);
    await total(page);
    assert.equal(await phase(page), "learned");
    await act(page, "act-finish").click();
    s = await save(page);
    assert.equal(s.pal.pages.length, 1, "pas de page en double");
    assert.equal(s.pal.pages[0].kept, undefined);
    assert.ok(s.stars >= stars, "aucune récompense perdue");
    // Nouveau rendez-vous trois jours plus tard, avec encore un autre exemple.
    await later(page, 3.1);
    await page.locator(".garden-next").click();
    await typeIt(page, await solution(page));
    assert.equal(await phase(page), "power");
    await page.context().close();
  },
  async "les six leçons se jouent jusqu'au bout"() {
    const page = await device({ viewport: { width: 1024, height: 768 } });
    await seed(page, (s, m, d) => { s.village = d.village; for (const id of d.ids) s.skills[id].status = "seen"; }, { fresh: true, village: VILLAGE, ids: ["sub_borrow", "add_carry", "number", "plural", "agreement", "present_er"] });
    for (const id of ["add_carry", "number", "agreement", "present_er", "plural", "sub_borrow"]) {
      await act(page, "missions").click();
      await act(page, "act-open", '[data-id="pal"]').click();
      await act(page, "act-start", `[data-f="${id}"]`).click();
      await lesson(page);
      await flat(page, id);
      await act(page, "act-try").click();
      await typeIt(page, await solution(page));
      assert.match(await page.locator(".act-feedback").innerText(), /toute seule/, id);
      await act(page, "act-finish", '[data-to="world"]').click();
      await page.locator('[data-w="leave"]').click();
    }
    const s = await save(page);
    assert.equal(s.pal.pages.length, 6);
    assert.equal(s.stars, 3, "une récompense par jour, pas une par leçon");
    await page.context().close();
  },
  async "clavier seul, et l'aide mène toujours au bout"() {
    const page = await device();
    await start(page);
    await page.locator(".garden-next").focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press(String((await game(page)).bad + 1));
    assert.equal(await phase(page), "do");
    for (let i = 0; i < 20 && (await phase(page)) === "do"; i++) {
      const w = (await game(page)).w, tens = Number((await game(page)).key.split("-")[1][0]);
      await act(page, "act-do", `[data-k="${!w.open || w.t < tens ? "basket" : "apple"}"]`).focus();
      await page.keyboard.press("Space");
    }
    assert.equal(await phase(page), "result");
    const [a, b] = (await game(page)).key.split("-").map(Number);
    await page.keyboard.type(String(a - b));
    await page.keyboard.press("Enter");
    assert.equal(await phase(page), "why");
    await act(page, "act-hint").click();
    await act(page, "act-hint").click();
    await page.locator('.pal-choices button:not([disabled])').click();
    assert.equal(await phase(page), "learned");
    assert.equal((await save(page)).history.at(-1).teach.said, false);
    await page.context().close();
  },
  async "l'œuf, « J'explique à un adulte », profil vierge et « Plus tard »"() {
    const page = await device();
    await page.locator("main").waitFor();
    await act(page, "missions").click();
    await page.goto(url);
    assert.ok((await page.locator(".garden-next").count()) <= 1);
    await seed(page, missed, { fresh: true, skill: "sub_borrow", list: MISSES.sub_borrow });
    assert.match(await page.locator(".garden-next").innerText(), /besoin de toi/);
    await page.locator(".garden-later").click();
    assert.doesNotMatch(await page.locator("main").innerText(), /besoin de toi/);
    await later(page, 1);
    await page.locator(".garden-next").click();
    assert.match(await page.locator(".pal-desk").innerText(), /Luna/);
    await find(page); await handle(page); await total(page);
    await act(page, "act-adult").click();
    const e = (await save(page)).history.at(-1);
    assert.ok(e.teach.said && e.assisted, "dit à un adulte : jamais compté comme vérifié");
    await page.context().close();
  },
  async "thème strict : aucun contournement"() {
    const page = await device();
    await start(page);
    await page.locator(".garden-next").click();
    await find(page);
    await seed(page, async (s, { at }) => { const m = await at("js/imposed.js"); const said = m.impose(s, { theme: m.THEMES[0].id, skills: m.THEMES[0].skills, goal: 2 }); if (said) throw new Error(said); if (!m.blocking(s).length) throw new Error("le thème de test ne bloque pas"); });
    assert.equal(await page.locator(".garden-later").count(), 0);
    for (const attr of ['data-action="act-open" data-id="pal" data-f="sub_borrow"', 'data-action="act-open" data-id="pal"', 'data-action="pal-book"', 'data-action="town-pet"', 'data-action="act-resume"', 'data-action="act-start" data-f="number"']) {
      await page.evaluate((h) => { document.querySelector("#forged")?.remove(); document.querySelector("#app").insertAdjacentHTML("beforeend", `<button id="forged" ${h}>x</button>`); document.querySelector("#forged").click(); }, attr);
      assert.equal(await page.locator(".pal-lesson, .pal-book, .pal-corner, .pal-menu").count(), 0, attr);
    }
    assert.equal(await phase(page), "do", "la leçon en pause attend, intacte");
    await page.context().close();
  },
  async "parent : la raison, le report, l'export et l'import"() {
    const page = await device();
    await start(page);
    await parent(page);
    await tab(page, "progress");
    const card = page.locator(".pal-why");
    assert.equal(await card.count(), 1);
    const text = await card.innerText();
    assert.match(text, /2 exemples différents/);
    assert.match(text, /même erreur/);
    assert.doesNotMatch(text, /toujours/);
    if (shots) await card.screenshot({ path: `${shots}/parent-pourquoi.png` });
    await act(page, "pal-postpone").click();
    assert.match(await card.innerText(), /Reporté/);
    await page.goto(url);
    assert.doesNotMatch(await page.locator("main").innerText(), /besoin de toi/);
    await seed(page, (s) => { s.pal = { pages: [{ skill: "sub_borrow", ex: "42-18", at: Date.now() - 9e8, kept: Date.now() - 5e8 }] }; s.village.xp = 400; });
    // Compagnon couronné : il montre encore ce qu'il sait.
    await act(page, "adventures").click();
    await act(page, "town-pet").click();
    assert.equal(await page.locator(".pal-power").count(), 1);
    await page.goto(url);
    await parent(page);
    await page.locator('[data-tab="settings"]').click();
    const [file] = await Promise.all([page.waitForEvent("download"), act(page, "export").click()]), kept = (await save(page)).pal;
    const other = await device();
    await parent(other);
    await other.locator('[data-tab="settings"]').click();
    other.on("dialog", (d) => d.accept());
    await other.locator("#import-file").setInputFiles({ name: "essai.json", mimeType: "application/json", buffer: await readFile(await file.path()) });
    await other.waitForFunction((k) => JSON.parse(localStorage.getItem(k))?.pal, "academie.save.v2").catch(async (e) => { throw new Error(`import : ${(await other.locator("main").innerText()).slice(0, 300)} ${e.message}`); });
    assert.deepEqual((await save(other)).pal, kept);
    await other.context().close();
    await page.context().close();
  },
  async "hors ligne, sous le service worker"() {
    const page = await device({ serviceWorkers: "allow" });
    await start(page);
    await page.evaluate(() => navigator.serviceWorker.ready);
    // Une boucle, et non waitForFunction : avec une fonction async, elle n'attend pas la réponse.
    for (let i = 0; i < 60; i++) {
      if (await page.evaluate(async () => { for (const n of await caches.keys()) if ((await (await caches.open(n)).keys()).some((r) => r.url.endsWith("/js/pal-lesson.js"))) return true; return false; })) break;
      await page.waitForTimeout(250);
    }
    await page.reload();
    await page.context().setOffline(true);
    await page.reload();
    await page.locator(".garden-next").click();
    await lesson(page);
    assert.equal((await save(page)).pal.pages.length, 1);
    await page.context().close();
  },
  async "quatre tailles, grand texte, et animations"() {
    for (const [width, height] of [[390, 844], [768, 1024], [1024, 768], [1280, 800]]) {
      const page = await device({ viewport: { width, height }, reducedMotion: "no-preference", deviceScaleFactor: shots ? 2 : 1 }), n = `${width}x${height}`;
      await start(page);
      await seed(page, (s, m, d) => { s.settings.textSize = d.size; }, { size: shots ? "normal" : "large" });
      const see = async (name) => { await flat(page, `${name} ${n}`); if (shots) await page.waitForTimeout(900); await shot(page, `${name}-${n}`); };
      await see("accueil");
      await page.locator(".garden-next").click();
      await see("copie");
      await find(page);
      await act(page, "act-do", '[data-k="basket"]').click();
      await see("panier");
      await handle(page); await total(page);
      await see("pourquoi");
      await why(page);
      await see("souvenir");
      await act(page, "act-finish").click();
      await page.locator('[data-w="leave"]').click();
      await page.locator('.garden-door[data-action="adventures"]').click();
      await act(page, "town-pet").first().click();
      await act(page, "pal-book").click();
      await see("carnet");
      await later(page, 3.1);
      await page.locator(".garden-next").click();
      await see("rappel");
      await typeIt(page, await solution(page));
      await see("capacite");
      await act(page, "act-finish", '[data-to="pal"]').click();
      await page.locator(".pal-power").click();
      await page.locator(".pal-corner").scrollIntoViewIfNeeded();
      await see("village");
      await page.context().close();
    }
  },
};
let failed = 0;
const only = process.env.ONLY;
await Promise.all(Object.entries(cases).filter(([n]) => !only || n.includes(only)).map(async ([name, run]) => {
  try { await run(); console.log("ok :", name); } catch (e) { failed++; console.log("ÉCHEC :", name, "\n", e.stack.split("\n").slice(0, 9).join("\n")); }
}));
await browser.close();
assert.deepEqual(errors, [], "erreurs de console");
assert.equal(failed, 0);
console.log("pal-browser OK");
