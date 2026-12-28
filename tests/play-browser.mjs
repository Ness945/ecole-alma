import { door } from "./doors.mjs";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { launch } from "./browser-launch.mjs";
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright");
const shots = process.env.SHOTS;
const browser = await launch(chromium);
async function run([width, height]) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: "reduce" });
  const page = await context.newPage(), errors = [];
  page.setDefaultTimeout(8000);
  page.on("pageerror", (e) => errors.push(e.message));
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem("academie.save.v2")));
  const act = (a, extra = "") => page.locator(`[data-action="play-${a}"]${extra}`).first();
  const shot = async (n) => {
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `débordement ${n} ${width}`);
    if (shots) await page.screenshot({ path: `${shots}/g-${width}-${n}.png` });
  };
  const sum = async () => (await page.locator(".play-sum").innerText()).match(/\d+|[−+]/g);
  const type = async (n) => { for (const d of String(n)) await act("key", `[data-key="${d}"]`).tap(); await act("check").tap(); };
  await page.goto(process.argv[3] || "http://localhost:4173/");
  await door(page, "missions");
  await page.locator(".play-teaser").scrollIntoViewIfNeeded();
  await shot("cartes");
  // Hérissons : grand chariot, puis de tête à la quatrième.
  await act("open", '[data-game="hedgehogs"]').tap();
  await shot("menu");
  await act("start", '[data-level="1"]').tap();
  for (let i = 0; i < 4; i++) {
    const [a, , b] = await sum();
    if (i < 3) {
      if (i === 0) await shot("herissons");
      while (!(await act("key").count())) await ((await act("apple").count()) ? act("apple") : act("basket")).tap();
      if (i === 0) await shot("herissons-2");
    } else await page.getByText("calcule dans ta tête").waitFor();
    await type(a - b);
    await page.getByText("Bravo !").waitFor();
    await act("next").tap();
  }
  await page.getByText("Tu gagnes 3 étoiles").waitFor();
  await act("open").tap();
  await act("start", '[data-level="2"]').tap();
  await shot("chariot");
  while (!(await act("key").count())) await ((await act("basket").count()) && /^0|sur/.test(await page.locator(".play-guests b").innerText()) && !(await act("apple").count()) ? act("basket") : act("apple")).tap();
  // Grenouille : une erreur, puis la bonne réponse, enregistrées comme il faut.
  await page.locator(".page-head button").tap();
  await page.locator(".page-head button").tap();
  await act("open", '[data-game="frog"]').tap();
  await act("start", '[data-level="2"]').tap();
  const [, , n] = await sum();
  await act("jump", '[data-n="10"]').tap();
  await act("check").tap();
  await page.getByText("Pas encore.").waitFor();
  await shot("grenouille");
  for (let i = 1; i < Math.floor(n / 10); i++) await act("jump", '[data-n="10"]').tap();
  for (let i = 0; i < n % 10; i++) await act("jump", '[data-n="1"]').tap();
  await act("check").tap();
  await page.getByText("Bravo !").waitFor();
  await shot("grenouille-ok");
  const h = (await state()).history.slice(-2);
  assert.deepEqual(h.map((e) => [e.skill, e.correct, e.assisted]), [["sub_borrow", false, false], ["sub_borrow", true, true]]);
  // Détective : l'aide en trois temps mène à la solution.
  await page.locator(".page-head button").tap();
  await page.locator(".page-head button").tap();
  await act("open", '[data-game="detective"]').tap();
  await act("start", '[data-level="1"]').tap();
  await act("suspect").tap();
  await shot("detective");
  for (let i = 0; i < 3; i++) await act("hint").tap();
  assert.equal(await page.locator(".play-suspects .found").count(), 1);
  await shot("detective-ok");
  await page.reload();
  assert.equal((await state()).stars, 3);
  assert.deepEqual(errors, []);
  await context.close();
}
try {
  await Promise.all([[1280, 800], [800, 1280], [390, 844]].map(run));
  console.log("Mini-jeux : hérissons, grenouille et détective réussis au toucher sur trois formats.");
} finally {
  await browser.close();
}
