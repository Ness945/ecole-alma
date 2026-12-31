// Le programme du jour : préparé sur un téléphone, joué sur une tablette, relu par le parent. node tests/programme-browser.mjs [playwright] [adresse]
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { launch, currentQuestion } from "./browser-launch.mjs";
import { explained, tab, unfold } from "./doors.mjs";
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright");
const url = process.argv[3] || "http://localhost:4173/", shots = process.env.SHOTS, KEY = "academie.save.v2";
const SIZES = { portrait: { width: 800, height: 1280 }, paysage: { width: 1280, height: 800 } };
const browser = await launch(chromium), errors = [];
async function device(size) {
  const page = await (await browser.newContext({ viewport: size, reducedMotion: "reduce", deviceScaleFactor: shots ? 2 : 1 })).newPage();
  page.setDefaultTimeout(8000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => d.accept());
  await page.goto(url);
  return page;
}
const on = (page) => ({
  page,
  act: (a, more = "") => page.locator(`[data-action="${a}"]${more}`).first(),
  click: (a, more = "") => page.locator(`[data-action="${a}"]${more}`).first().click(),
  state: () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY),
  title: (t) => page.getByRole("heading", { level: 1, name: t }).waitFor(),
  shot: (name, more = {}) => shots && page.screenshot({ path: `${shots}/${name}.png`, ...more }),
  async flat(name) { assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "débordement : " + name); },
  async parent() { await this.click("parent-gate"); await page.fill("#gate", "56"); await page.locator("#gate-form button").click(); },
  // Modifie la sauvegarde comme le ferait un autre appareil, puis relit.
  async edit(fn, arg) { await page.evaluate(async ([k, f, a]) => { const s = JSON.parse(localStorage.getItem(k)) ?? (await import(new URL("./js/core.js", location.href).href)).fresh(); new Function("s", "a", `(${f})(s, a)`)(s, a); localStorage.setItem(k, JSON.stringify(s)); }, [KEY, fn.toString(), arg]); await page.reload(); },
  // Répond juste, ou faux, puis passe à la suite.
  async answer(right = true) {
    await page.locator(".exercise").waitFor();
    const q = await currentQuestion(page);
    if (!right) await this.click("skip");
    else if (q.type === "input") { await page.fill("#answer-input", q.answer); await page.getByRole("button", { name: "Valider", exact: true }).click(); }
    else await page.locator(".choices").getByRole("button", { name: q.answer, exact: true }).click();
    if (await this.act("certainty").count()) await this.click("certainty");
    await page.locator(".challenge .feedback").waitFor();
    return q;
  },
  // Quitte « Chez moi », en passant la première visite s'il le faut.
  async leave() { const hi = page.locator('[data-w="welcome"]'); if (await hi.count()) await hi.click(); await page.locator('[data-w="leave"]').first().click(); },
  async next() { await explained(page); await this.click("next"); },
});
const day = await (async () => { const p = await device(SIZES.paysage), d = await p.evaluate(() => { const x = new Date(); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; }); await p.context().close(); return d; })();
const program = (items, more = {}) => ({ days: { [day]: { at: 1, by: "parent", access: "alterne", first: 2, free: 15, minutes: 20, items, ...more } } });
const seed = (s, p) => { s.program = p; for (const i of Object.values(p.days)[0].items) if (i.skill) s.skills[i.skill].status = "seen"; };
const add = (id, n, more = {}) => ({ id, kind: "skill", skill: "tables", n, table: 3, forms: ["input"], ...more });
const step = async (name, run) => { await run(); console.log("ok", name); };
try {
  // ───────── Le parent, sur un téléphone ─────────
  const phone = on(await device({ width: 390, height: 844 }));
  await step("parent : une journée préparée en quelques gestes", async () => {
    await phone.parent();
    await phone.flat("aujourd’hui");
    await phone.click("prog-go");
    await phone.flat("programme");
    assert.equal(await phone.act("prog-control", '[data-value="semi"]').getAttribute("aria-pressed"), "true", "semi-automatique au départ");
    await phone.click("prog-minutes", '[data-value="20"]');
    await phone.click("prog-field", '[data-value="maths"]');
    await phone.click("prog-field", '[data-value="francais"]');
    await phone.click("prog-compose");
    assert.ok(await phone.page.locator(".prog-item").count() >= 3);
    assert.ok(await phone.page.locator('[data-prog="access"][value="alterne"]').isChecked(), "alterné au départ");
    await phone.flat("proposition");
    await phone.shot("programme-parent");
  });
  await step("parent : réglages précis, aperçu et enregistrement", async () => {
    while (await phone.page.locator(".prog-item").count() > 1) {
      if (!(await phone.act("prog-drop").count())) await phone.click("prog-open");
      await phone.click("prog-drop");
    }
    await phone.page.selectOption("#prog-add", "skill:tables");
    const row = phone.page.locator(".prog-item").last(), id = await row.getAttribute("data-id");
    await row.locator('[data-action="prog-open"]').click();
    await phone.page.selectOption(`[data-prog="table"][data-id="${id}"]`, "3");
    await phone.page.locator(`[data-prog="form"][value="choice"][data-id="${id}"]`).uncheck();
    await phone.page.locator(`[data-prog="form"][value="hands"][data-id="${id}"]`).uncheck();
    await phone.page.selectOption(`[data-prog="goal"][data-id="${id}"]`, "good");
    await phone.page.selectOption("#prog-add", "words");
    await phone.page.locator('[data-prog="note"]').fill("Bonne journée <b>ma puce</b> !");
    await phone.click("prog-preview");
    await phone.page.locator("#prog-preview .adv-card").first().waitFor();
    assert.equal(await phone.page.locator("#prog-preview .adv-card").count(), 3);
    assert.match(await phone.page.locator("#prog-preview .today-list").innerText(), /3/);
    await phone.flat("aperçu");
    assert.equal(await phone.page.locator('[data-prog="note"]').inputValue(), "Bonne journée <b>ma puce</b> !", "le petit mot survit à l’aperçu");
    await phone.click("prog-save");
    const d = (await phone.state()).program.days[day];
    assert.equal(d.items.length, 3);
    assert.deepEqual([d.items[1].table, d.items[1].forms, d.items[1].goal], [3, ["input"], "good"]);
    await phone.page.locator(".prog-report").waitFor();
    await phone.flat("enregistré");
  });
  await step("parent : semaine, modèle répété, évaluation, anciens réglages réunis", async () => {
    await phone.click("prog-week", '[data-value="7"]');
    await phone.page.locator('[data-action="prog-day"]').first().click();
    await phone.click("prog-minutes", '[data-value="15"]');
    await phone.click("prog-fill");
    assert.equal(Object.keys((await phone.state()).program.days).length, 8, "sept jours de plus");
    await unfold(phone.page);
    await phone.flat("modèles");
    await phone.click("prog-repeat", '[data-tpl="mercredi"][data-value="3"]');
    assert.equal((await phone.state()).program.week[3].tpl, "mercredi");
    await phone.page.fill('#prog-exam [name="title"]', "Contrôle de maths");
    await phone.page.fill('#prog-exam [name="date"]', await phone.page.locator('[data-action="prog-day"]').nth(4).getAttribute("data-day"));
    await phone.page.selectOption("#prog-exam-skill", "skill:add_carry");
    await phone.page.locator("#prog-exam > button.primary").click();
    assert.equal((await phone.state()).program.exams[0].title, "Contrôle de maths");
    for (const c of ["imposed-parent", "planner"]) assert.equal(await phone.page.locator(`section.${c}`).count(), 1, c);
    await tab(phone.page, "school");
    for (const c of ["imposed-parent", "planner"]) assert.equal(await phone.page.locator(`section.${c}`).count(), 0, c + " n’est plus en double");
  });

  // ───────── Alma, sur la tablette ─────────
  for (const [name, size] of Object.entries(SIZES).filter(([n]) => !process.env.SIZE || n === process.env.SIZE)) await step(`Alma : alterné, but en bonnes réponses, surprise (${name})`, async () => {
    const t = on(await device(size));
    await t.edit(seed, program([add("un", 2, { goal: "good" }), { id: "deux", kind: "skill", skill: "addition", n: 1, forms: ["input"], level: 0 }, { id: "plus", kind: "skill", skill: "noun", n: 1, extra: true }], { note: "Bonne journée !" }));
    assert.equal(await t.page.locator(".garden-door.locked").count(), 2, "seuls les jeux attendent");
    await t.page.locator('.garden-door[data-action="world"]').click();
    await t.title("Mon aventure du jour");
    assert.equal(await t.page.locator(".adv-card").count(), 3);
    await t.flat("missions");
    await t.shot(`aventure-${name}`);
    // Le travail reste ouvert, pas les jeux.
    await t.click("home"); await t.click("missions"); await t.title("J’apprends");
    await t.click("dictation-start"); await t.title("La dictée magique");
    await t.click("home"); await t.click("day");
    await t.click("day-start", '[data-id="un"]');
    const q = await t.answer(false);
    assert.match(String(q.prompt), /3/);
    assert.equal((await t.state()).session.queue.length, 3, "une erreur ajoute une question");
    await t.next();
    // Elle part et revient : le compte est gardé.
    await t.answer(); await t.click("day");
    assert.match(await t.page.locator('[data-mission="un"]').innerText(), /Continuer/);
    await t.click("day-start", '[data-id="un"]');
    await t.next();
    const before = (await t.state()).rpg.coins;
    await t.answer();
    assert.equal((await t.state()).rpg.coins, before + 10);
    await t.next();
    await t.page.getByText("Mission accomplie !").first().waitFor();
    await t.shot(`mission-finie-${name}`);
    await t.click("day-play");
    await t.page.locator(".world-page").waitFor({ state: "attached" });
    // Le moment de jeu se termine : jamais d'un coup.
    await t.page.evaluate((d) => localStorage.setItem("academie.jeu.v1", JSON.stringify({ day: d, used: 15 * 60000 - 1500 })), day);
    await t.page.reload(); await t.page.locator('.garden-door[data-action="world"]').click(); await t.page.locator(".world-page").waitFor({ state: "attached" });
    await t.page.getByText("se termine doucement").waitFor();
    assert.equal(await t.page.locator(".world-page").count(), 1, "elle finit ce qu’elle fait");
    await t.leave(); await t.page.locator('.garden-door[data-action="world"]').click();
    await t.title("Mon aventure du jour");
    await t.click("day-start", '[data-id="deux"]'); await t.answer(); await t.next();
    await t.click("day");
    const stars = (await t.state()).stars;
    await t.click("day-gift");
    await t.page.getByText("Bravo pour cette belle journée").waitFor();
    assert.equal((await t.state()).stars, stars + 5);
    await t.page.reload(); await t.click("parent-gate");
    await t.page.fill("#gate", "56"); await t.page.locator("#gate-form button").click();
    const text = await t.page.locator(".prog-report").innerText();
    assert.match(text, /2 \/ 2/); assert.match(text, /100 %/); assert.match(text, /3 \/ 4/);
    await t.shot(`bilan-${name}`);
    assert.equal(await t.act("home").count() > 0, true);
    await t.click("home"); await t.page.locator('.garden-door[data-action="world"]').click(); await t.page.locator(".world-page").waitFor({ state: "attached" });
    await t.page.context().close();
  });
  await step("modes : libre, équilibré, obligatoire et sortie si c’est trop dur", async () => {
    const t = on(await device(SIZES.paysage));
    await t.edit(seed, program([add("a", 3), add("b", 1, { skill: "addition", table: undefined })], { access: "libre" }));
    assert.equal(await t.page.locator(".garden-door.locked").count(), 0);
    await t.edit((s, d) => { s.program.days[d].access = "equilibre"; s.program.days[d].first = 1; }, day);
    assert.equal(await t.page.locator(".garden-door.locked").count(), 2);
    await t.click("day"); await t.click("day-start", '[data-id="b"]'); await t.answer(); await t.next();
    await t.click("home");
    assert.equal(await t.page.locator(".garden-door.locked").count(), 0, "une mission suffit");
    await t.edit((s, d) => { s.program.days[d].access = "obligatoire"; s.program.days[d].items[0].n = 5; }, day);
    assert.equal(await t.page.locator(".garden-door.locked").count(), 2);
    await t.click("day"); await t.click("day-start", '[data-id="a"]');
    for (let i = 0; i < 3; i++) { await t.answer(false); if (i < 2) await t.next(); }
    await t.click("day-aside");
    await t.title("Mon aventure du jour");
    await t.click("home");
    assert.equal(await t.page.locator(".garden-door.locked").count(), 0, "plus rien ne bloque");
    await t.parent();
    assert.match(await t.page.locator(".prog-report").innerText(), /gardée pour une autre fois/);
    await t.click("prog-tomorrow");
    assert.equal(Object.keys((await t.state()).program.days).length, 2);
    await t.page.context().close();
  });
  await step("parent : ouvrir les jeux, thème imposé qui passe devant", async () => {
    const t = on(await device(SIZES.paysage));
    await t.edit(seed, program([add("a", 2)], { access: "obligatoire" }));
    await t.parent(); await t.click("prog-unlock"); await t.click("home");
    assert.equal(await t.page.locator(".garden-door.locked").count(), 0);
    await t.edit((s) => { s.imposed = { items: [{ theme: "times", skills: ["sharing"], goal: 2, at: Date.now() - 1000 }], at: Date.now() - 1000 }; s.skills.sharing.status = "seen"; });
    assert.equal(await t.page.locator(".garden-door.locked").count(), 3);
    await t.click("day");
    await t.page.locator(".adv-card.theme").waitFor();
    await t.click("day-start", '[data-id="a"]'); await t.answer();
    await t.page.context().close();
  });
  assert.deepEqual(errors, []);
  console.log("Programme du jour : tout est bon.");
} catch (e) {
  for (const c of browser.contexts()) for (const p of c.pages()) await p.screenshot({ path: `/tmp/programme-echec-${c.pages().indexOf(p)}.png` }).catch(() => {});
  throw e;
} finally {
  await browser.close();
}
