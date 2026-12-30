// Les cinq parcours de l'espace parent : profil inventé, téléphone (390 × 844) et tablettes (800 × 1200, 1280 × 800).
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { launch } from "./browser-launch.mjs";
import { addTask, tab } from "./doors.mjs";
const url = process.argv[3] || "http://localhost:4173/", KEY = "academie.save.v2", out = process.env.SHOTS;
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright");
const browser = await launch(chromium);
const iso = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-"); };
// La date demandée tant qu'elle est à venir ; ensuite, une date proche garde le parcours valable.
const JAN4 = iso(0) <= "2027-01-04" ? "2027-01-04" : iso(6);
const VERSES = ["Premier vers inventé pour l’essai,", "Deuxième vers inventé tout frais,", "Troisième vers sous le grand vent,", "Quatrième vers en attendant."].join("\n");
async function run(name, width, height) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: out ? 2 : 1, reducedMotion: "reduce", acceptDownloads: true });
  const page = await context.newPage(), errors = [];
  page.setDefaultTimeout(8000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => d.accept());
  const state = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  const act = (a, more = "") => page.locator(`[data-action="${a}"]${more}`).first();
  const check = async (step) => {
    const bad = await page.evaluate(() => ({
      wide: document.documentElement.scrollWidth - innerWidth,
      small: [...document.querySelectorAll(".parent-space :is(button, summary, select, input:not([type=checkbox]):not([type=radio])), .parent-tabs button")].filter((x) => x.offsetHeight && x.offsetHeight < 44).map((x) => x.textContent || x.name),
    }));
    assert.ok(bad.wide <= 1, `${name} ${step} : déborde de ${bad.wide}px`);
    assert.deepEqual(bad.small, [], `${name} ${step} : cibles trop petites`);
    if (out) await page.screenshot({ path: `${out}/${name}-${step}.png`, fullPage: true });
  };
  const parent = async () => {
    await page.locator('[data-action="parent-gate"]').first().click();
    if (await page.locator("#gate").count()) { await page.locator("#gate").fill("56"); await page.locator("#gate-form button").click(); }
    await page.locator(".parent-tabs").waitFor();
  };
  const today = () => page.locator('.parent-tabs [data-tab="today"]').click();
  const load = async (edit) => { await page.evaluate(edit); await page.reload(); };
  await page.goto(url);
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  // 1. Profil vide : la porte protège, l'accueil se comprend, la poésie s'ouvre dans son atelier.
  await page.locator('[data-action="parent-gate"]').first().click();
  await page.locator("#gate").fill("12"); await page.locator("#gate-form button").click();
  assert.equal(await page.locator(".parent-tabs").count(), 0, "mauvaise réponse : la porte reste fermée");
  await parent();
  await page.getByRole("heading", { name: "Aucun devoir prévu" }).waitFor();
  assert.equal(await page.locator(".today-review").count(), 0, "aucune révision inventée");
  await act("today-mission").waitFor();
  await check("1-vide");
  await act("task-new").click();
  assert.equal(await page.locator("#task-form").count(), 0, "le type d'abord");
  await check("1-type");
  await act("task-kind", '[data-kind="dictation"]').click();
  assert.deepEqual(await page.locator("#task-form [name]").evaluateAll((l) => l.map((x) => x.name)), ["title", "words", "due"]);
  await act("task-new").click(); await act("task-kind", '[data-kind="poem"]').click();
  assert.deepEqual(await page.locator("#task-form [name]").evaluateAll((l) => l.map((x) => x.name)), ["title", "author", "text", "due"]);
  await check("1-formulaire");
  await act("task-cancel").click();
  await addTask(page, "poem", { title: "La Ronde des mois", author: "Texte inventé", text: VERSES, due: JAN4 });
  await today();
  const card = page.locator(".today-card").first();
  await card.getByRole("heading", { name: "La Ronde des mois" }).waitFor();
  if (JAN4 === "2027-01-04") assert.match(await card.innerText(), /lundi 4 janvier/);
  const launchAt = await card.locator(".primary").boundingBox();
  assert.ok(launchAt.y + launchAt.height <= height, `${name} : le bouton se voit sans défiler`);
  await check("1-aujourdhui");
  await card.getByRole("button", { name: "Commencer la poésie" }).click();
  await page.getByText("Troisième vers sous le grand vent,").waitFor();
  await check("1-atelier");
  await act("poem-start", '[data-game="order"]').click();
  for (const v of VERSES.split("\n")) await page.locator(".poem-piece").filter({ hasText: v }).click();
  await act("poem-next").click();
  await page.getByText("Bravo, la poésie est réparée").waitFor();

  // 2. Trois contenus séparés, après rechargement ; l'échéance et « Terminé » changent la priorité.
  await page.reload();
  await parent();
  await page.locator(".today-card").first().getByRole("button", { name: "Reprendre la poésie" }).waitFor();
  await addTask(page, "poem", { title: "Le vent d’essai", text: "Le vent passe\nLe vent file", due: iso(9) });
  await addTask(page, "dictation", { title: "Mots de la semaine", words: "chat\nchien\npomme", due: iso(12) });
  await page.reload();
  await parent();
  await tab(page, "school");
  assert.deepEqual(await page.locator(".task-card h3").evaluateAll((l) => l.map((x) => x.textContent.replace(/^\S+ /, ""))), ["La Ronde des mois", "Le vent d’essai", "Mots de la semaine"]);
  await check("2-ecole");
  const mine = (title) => page.locator(".task-card").filter({ hasText: title });
  const first = async () => { await today(); return (await page.locator(".today-card h2").first().innerText()).replace(/^\S+\s/, ""); };
  await mine("Mots de la semaine").getByRole("button", { name: "Modifier" }).click();
  await page.locator('#task-form [name="due"]').fill(iso(1));
  await page.locator("#task-form button.primary").click();
  assert.equal(await first(), "Mots de la semaine");
  await page.getByRole("button", { name: "Lancer la dictée" }).click();
  await page.getByText("Mots de la semaine · Mot 1 sur 3").waitFor();
  assert.deepEqual((await state()).dictation.words, ["chat", "chien", "pomme"]);
  await parent(); await tab(page, "school");
  await mine("Mots de la semaine").getByRole("button", { name: "Terminé", exact: true }).click();
  await page.getByText("Terminés (1)").waitFor();
  assert.equal(await first(), "La Ronde des mois");
  await tab(page, "school");
  await mine("Le vent d’essai").getByRole("button", { name: "Commencer la poésie" }).click();
  await page.getByText("Le vent file").waitFor();
  await act("task-open").click();
  await page.getByText("Premier vers inventé pour l’essai,").waitFor();
  await parent();
  // Un retard reste visible avec sa date ; une lecture simple va jusqu'au bout.
  await addTask(page, "reading", { title: "Le livre du loup", text: "Lire les pages 12 à 14.", due: iso(-3) });
  await today();
  await page.locator(".today-list .late").filter({ hasText: "Le livre du loup" }).filter({ hasText: "en retard" }).getByRole("button").click();
  await page.getByText("Lire les pages 12 à 14.").waitFor();
  await check("2-lecture");
  await act("task-claim").click();
  await page.getByText("C’est noté !").waitFor();
  await parent();
  await page.getByText("Elle indique avoir fini « Le livre du loup »").waitFor();
  await check("2-alerte");
  await act("task-done").click();
  assert.equal(await page.locator(".alert").count(), 0);
  await tab(page, "school");
  await page.getByText("Terminés (2)").waitFor();
  await page.locator(".task-done-list li").filter({ hasText: "loup" }).getByRole("button", { name: "Supprimer" }).click();
  await page.getByText("Terminés (1)").waitFor();

  // 3. Ancien profil, puis export et réimport.
  await load(async () => {
    const c = await import("/js/core.js"), p = await import("/js/poetry.js"), d = await import("/js/dictation.js"), s = c.fresh(), now = Date.now(), D = 864e5;
    p.savePoem(s, { title: "Ancienne poésie", text: "Un vieux vers\nEncore un vers", due: "" }, now - 9 * D);
    d.saveWords(s, "maison\nforêt", now - 8 * D);
    s.poemLog = [{ game: "order", title: "Ancienne poésie", helped: false, errors: 0, at: now - 8 * D }];
    s.homework = { at: now - D, items: [{ skill: "tables", due: "", at: now - D }] };
    s.stars = 77; s.completed = ["a", "b"];
    const play = (id, at, more = {}) => { s.skills[id].status = "seen"; c.record(s, id, { correct: true, assisted: false, skip: false, dimension: "production", fingerprint: id + at, prompt: "12 + 5", answer: "17", expected: "17", ...more }, at); };
    for (const n of [9, 5, 1]) play("addition", now - n * D);
    play("tables", now - 3600e3);
    play("doubles", now - D);
    play("compare", now - D, { assisted: true, hints: 1 });
    play("subtract", now - D, { correct: false, prompt: "52 − 17", answer: "45", expected: "35" });
    s.skills.clock.status = "not_seen";
    localStorage.setItem("academie.save.v2", JSON.stringify(s));
  });
  await parent();
  await tab(page, "school");
  const olds = async () => (await page.locator(".task-card h3").allInnerTexts()).map((x) => x.replace(/^\S+\s/, "")).sort();
  const before = await olds();
  assert.equal(before.length, 3); assert.ok(before.includes("Ancienne poésie") && before.includes("Les mots de la dictée"));
  await mine("Ancienne poésie").getByText("Les vers mélangés").waitFor();
  await tab(page, "settings");
  await check("4-reglages");
  const [file] = await Promise.all([page.waitForEvent("download"), act("export").click()]), path = await file.path();
  assert.equal(JSON.parse(readFileSync(path)).tasks.items.length, 3);
  for (let i = 0; i < 2; i++) {
    await page.locator("#import-file").setInputFiles({ name: "sauvegarde.json", mimeType: "application/json", buffer: readFileSync(path) });
    await page.waitForTimeout(400);
  }
  await page.reload(); await parent(); await tab(page, "school");
  assert.deepEqual(await olds(), before, "réimporter ne crée pas de double");
  assert.deepEqual([(await state()).stars, (await state()).history.length], [77, 7]);

  // 4. Ses progrès : seule, avec aide, à revoir, avec leurs preuves ; aucune fausse alerte.
  await today();
  const review = page.locator(".today-review");
  await review.locator("summary").click();
  assert.match(await review.innerText(), /52 − 17[\s\S]*45[\s\S]*35/);
  await check("4-revision");
  await page.locator('.parent-tabs [data-tab="progress"]').click();
  const group = (g) => page.locator(`.group-${g}`);
  await group("solo").locator('[data-proof="addition"]').getByText("Acquis confirmé").waitFor();
  await group("solo").locator('[data-proof="doubles"]').getByText("Réussite ponctuelle").waitFor();
  await group("help").locator('[data-proof="compare"] > summary').click();
  await group("help").getByText("1 indice").waitFor();
  await group("again").locator('[data-proof="subtract"] > summary').click();
  await group("again").getByText("Attendu : « 35 »").waitFor();
  assert.equal(await page.locator('.week-board [data-proof="clock"]').count(), 0);
  assert.equal(await page.locator(".week-board .proof").count(), 5, "rien d'autre que ce qui a été travaillé");
  await check("4-progres");

  // 5. Les rubriques d'avant restent là, les ateliers aussi, et le thème imposé n'est jamais levé en silence.
  await tab(page, "progress");
  for (const c of ["digest", "week-panel", "week-report", "general-panel", "map-report", "follow-report", "attempts-report", "dictation-parent", "poem-parent"]) assert.equal(await page.locator(`section.${c}`).count(), 1, c);
  await tab(page, "school");
  for (const c of ["lessons-parent", "sheet-parent", "offscreen-parent"]) assert.equal(await page.locator(`section.${c}`).count(), 1, c);
  await check("5-ecole");
  await tab(page, "program");
  for (const c of ["imposed-parent", "planner"]) assert.equal(await page.locator(`section.${c}`).count(), 1, c);
  await check("5-programme");
  await page.locator('#imposed-form [name="theme"]').selectOption("times");
  await page.locator('#imposed-form [value="strict"]').check();
  await page.locator("#imposed-form button.primary").click();
  await today();
  assert.equal(await page.locator(".today-card .primary").count(), 1);
  await page.getByText("Passe en premier").waitFor();
  await check("5-impose");
  await page.locator(".today-card .primary").click();
  await page.locator(".exercise").waitFor();
  assert.ok((await state()).session.imposed);
  await page.reload();
  await page.locator('[data-action="parent-gate"]').first().click();
  await page.locator("#gate").waitFor();
  assert.deepEqual(errors, []);
  await context.close();
  console.log(name + " : réussi");
}
await Promise.all([run("telephone", 390, 844), run("tablette", 800, 1200), run("paysage", 1280, 800)]);
await browser.close();
