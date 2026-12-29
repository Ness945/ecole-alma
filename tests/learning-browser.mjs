import { nextOne, unfold } from "./doors.mjs";
// Étapes de Luna, « Tu es sûre ? », échauffement, maîtresse, dictée magique, défi sans écran.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { launch } from "./browser-launch.mjs";
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright");
const shots = process.env.SHOTS, browser = await launch(chromium), errors = [];
const page = await (await browser.newContext({ viewport: { width: 1180, height: 820 }, reducedMotion: "reduce", deviceScaleFactor: shots ? 2 : 1 })).newPage();
page.setDefaultTimeout(8000);
page.on("pageerror", (e) => errors.push(e.message));
const act = (a, more = "") => page.locator(`[data-action="${a}"]${more}`).first();
const state = () => page.evaluate(() => JSON.parse(localStorage.getItem("academie.save.v2")));
const shot = async (name) => {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "débordement : " + name);
  if (shots) await page.screenshot({ path: `${shots}/${name}.png` });
};
// Prépare une sauvegarde : fn reçoit un état neuf.
const prepare = async (fn) => {
  await page.evaluate(async (src) => {
    const core = await import("/js/core.js"), s = core.fresh();
    s.settings.motion = false;
    s.settings.sound = false;
    new Function("s", "record", "DAY", src)(s, core.record, core.DAY);
    localStorage.setItem("academie.save.v2", JSON.stringify(s));
  }, fn);
  await page.reload();
  await page.locator(".garden-home").waitFor();
};
const good = (days) => `const ok = (id, n, d) => { s.skills[id].status = "seen"; for (let i = 0; i < n; i++) record(s, id, { correct: true, assisted: false, skip: false, dimension: "production", fingerprint: id + i + d }, Date.now() - d * DAY + i); };${days}`;
try {
  await page.goto(process.argv[3] || "http://localhost:4173/");
  // Échauffement proposé à l'accueil, puis la mission.
  await prepare(good('ok("doubles", 3, 5); ok("noun", 3, 4); ok("tables", 3, 3);'));
  await page.getByText("Mon échauffement").waitFor();
  await shot("accueil-echauffement");
  await page.locator('.garden-door[data-action="daily"]').click();
  for (let i = 0; i < 3; i++) {
    const q = await page.evaluate(async () => {
      const { exercise } = await import("/js/exercises.js"), st = JSON.parse(localStorage.getItem("academie.save.v2")), s = st.session, id = s.queue[s.index];
      return exercise(id, s.questionSeed, st.skills[id].level, s.index, Boolean(s.questionEase), s.questionTier ?? 1, { person: s.questionPerson });
    });
    if (q.type === "input") {
      await page.locator("#answer-input").fill(q.answer);
      await page.getByRole("button", { name: "Valider", exact: true }).click();
    } else await page.locator(".choices").getByRole("button", { name: q.answer, exact: true }).click();
    if (i === 2) {
      // « Tu es sûre ? » avant de montrer la réponse ; on peut encore changer d'avis.
      await page.locator(".certainty").waitFor();
      assert.equal(await page.locator(".feedback").count(), 0);
      await shot("tu-es-sure");
      await act("certainty-back").click();
      assert.equal(await page.locator(".certainty").count(), 0);
      if (q.type === "input") await page.getByRole("button", { name: "Valider", exact: true }).click();
      else await page.locator(".choices").getByRole("button", { name: q.answer, exact: true }).click();
      await act("certainty", '[data-value="very"]').click();
      assert.equal((await state()).history.at(-1).confidence, "very");
    } else assert.equal(await page.locator(".certainty").count(), 0);
    await nextOne(page);
  }
  await page.getByText("Échauffement terminé !").waitFor();
  await shot("echauffement-fini");
  await act("daily-next").click();
  assert.equal((await state()).session.mode, "normal");
  // Une erreur dans une soustraction : petites étapes, une erreur permise, puis un défi presque pareil.
  await prepare('s.skills.sub_borrow.status = "seen"; s.settings.length = 8;');
  await act("start").click();
  const wrongAnswer = async () => {
    const input = page.locator("#answer-input");
    if (await input.count()) {
      await input.fill("999");
      await page.getByRole("button", { name: "Valider", exact: true }).click();
    } else await act("skip").click();
  };
  await wrongAnswer();
  await page.locator(".luna-steps").waitFor();
  await shot("luna-etape-1");
  assert.ok(!(await page.locator(".feedback").innerText()).includes("Il fallait répondre"));
  for (let n = 0; (await page.locator(".step-options").count()) && n < 40; n++) {
    await page.locator(".step-options button:not([disabled])").first().click();
    if (n === 3) await shot("luna-etape-milieu");
  }
  await page.getByText(/Tu as tout refait/).waitFor();
  await page.getByText("Il fallait répondre").waitFor();
  await shot("luna-etapes-finies");
  await page.getByRole("button", { name: "Un défi presque pareil →" }).click();
  await wrongAnswer();
  await act("step-skip").click();
  await page.getByText("Il fallait répondre").waitFor();
  // Une phrase et un dessin ; les cubes attendent dans un volet fermé.
  assert.equal(await page.locator(".luna-shows .show-sum").count(), 1);
  assert.equal(await page.locator(".luna-math").isVisible(), false);
  await page.locator(".luna-cubes summary").click();
  assert.equal(await page.locator(".luna-math .cube-columns > div").count(), 2);
  await shot("luna-cubes");
  // La maîtresse
  await prepare("");
  await page.locator('.garden-door[data-action="missions"]').click();
  await shot("japprends");
  await page.locator(".play-teaser").scrollIntoViewIfNeeded();
  await shot("mini-jeux");
  await act("teacher-open").click();
  await shot("maitresse-menu");
  await act("teacher-start", '[data-copy="both"]').click();
  for (let r = 0; r < 4; r++) {
    if (!r) await shot("maitresse-chercher");
    for (let n = 0; n < 9 && !(await act("teacher-next").count()); n++) {
      if (r === 1 && n === 1) await act("teacher-hint").click();
      await page.locator('[data-action="teacher-choose"]:not([disabled])').first().click();
      if (!r && n === 3 && !(await act("teacher-next").count())) await shot("maitresse-expliquer");
    }
    if (!r) await shot("maitresse-fini");
    await act("teacher-next").click();
  }
  await page.getByText(/Merci pour tes explications|Quelle bonne maîtresse/).waitFor();
  assert.equal((await state()).history.length, 4);
  assert.equal((await state()).stars, 3);
  // Le parent écrit les mots, l'enfant fait la dictée (sans voix ici : le mot se montre puis se cache).
  const parent = async () => {
    await act("home").click();
    await act("parent-gate").click();
    await page.locator("#gate").fill("56");
    await page.locator("#gate-form button").click();
    await unfold(page);
  };
  await parent();
  await page.locator('#dictation-words textarea').fill("forêt\nl'école");
  await page.locator("#dictation-words button").click();
  assert.deepEqual((await state()).dictation.words, ["forêt", "l’école"]);
  await page.locator(".dictation-parent").scrollIntoViewIfNeeded();
  await shot("parent-dictee");
  await act("home").click();
  await page.locator('.garden-door[data-action="missions"]').click();
  await act("dictation-start").click();
  for (let r = 0; r < 2; r++) {
    const word = await page.locator(".dictation-word").innerText();
    if (!r) await shot("dictee-composer");
    for (const l of word) await page.locator('[data-action="dictation-tile"]:not([disabled])').filter({ hasText: l === "’" ? "’" : new RegExp(`^${l}$`) }).first().click();
    await page.locator("#dictation-input").waitFor();
    if (!r) {
      await page.locator("#dictation-input").fill(word.normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
      await page.locator("#dictation-form button").click();
      await page.getByText("Regarde les accents").waitFor();
      await shot("dictee-accents");
    }
    await page.locator("#dictation-input").fill(word);
    await page.locator("#dictation-form button").click();
    await act("dictation-next").click();
  }
  await page.getByText("1 mot sur 2").waitFor();
  assert.deepEqual((await state()).dictationLog.map((e) => e.ok), [false, true]);
  // Le défi sans écran : annoncé par l'enfant, validé par le parent.
  await page.locator('.play-end [data-action="missions"]').click();
  await act("offscreen-change").click();
  await page.locator(".offscreen-banner").scrollIntoViewIfNeeded();
  await shot("defi-sans-ecran");
  await act("offscreen-claim").click();
  await page.getByText("Un parent va le valider").waitFor();
  const before = (await state()).stars;
  await parent();
  await page.getByText("Un défi à valider").waitFor();
  await shot("parent-valider-defi");
  await act("offscreen-approve").click();
  assert.equal((await state()).stars, before + 3);
  await act("home").click();
  await page.locator('.garden-door[data-action="missions"]').click();
  await page.getByText("Défi validé, bravo !").waitFor();
  // Téléphone et tablette en portrait : rien ne déborde.
  for (const [width, height] of [[390, 844], [800, 1280]]) {
    await page.setViewportSize({ width, height });
    await shot(`japprends-${width}`);
    await act("dictation-start").click();
    await shot(`dictee-${width}`);
    await act("missions").click().catch(() => page.goBack());
    await act("teacher-open").click();
    await act("teacher-start").click();
    await shot(`maitresse-${width}`);
    await page.locator('.page-head button').click();
    await page.locator('.page-head button').click();
  }
  assert.deepEqual(errors, []);
  console.log("learning-browser OK");
} finally {
  await browser.close();
}
