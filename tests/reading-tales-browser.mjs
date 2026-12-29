import { door } from "./doors.mjs";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { launch } from "./browser-launch.mjs";
import { tales } from "../frontend/js/reading-tales-data.js";
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright");
const shots = process.env.SHOTS;
const browser = await launch(chromium);
async function run([width, height]) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: "reduce" });
  const page = await context.newPage(), errors = [], tabs = width < 900;
  page.setDefaultTimeout(8000);
  page.on("pageerror", (e) => errors.push(e.message));
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem("academie.save.v2")));
  const act = (a, extra = "") => page.locator(`[data-action="act-${a}"]${extra}`).first();
  const shot = async (n) => {
    const seen = await page.evaluate(() => ({
      wide: document.documentElement.scrollWidth - innerWidth,
      small: [...document.querySelectorAll("main button")].filter((b) => b.offsetParent && b.offsetHeight < 48).map((b) => b.innerText),
    }));
    assert.ok(seen.wide <= 1, `débordement ${n} ${width}`);
    assert.deepEqual(seen.small, [], `cibles trop petites ${n} ${width}`);
    if (shots) await page.screenshot({ path: `${shots}/t-${width}-${n}.png` });
  };
  const t = tales.find((x) => x.id === "tomate"), list = t.text.flat();
  await page.goto(process.argv[3] || "http://localhost:4173/");
  await door(page, "missions");
  await act("open", '[data-id="reading-tales"]').scrollIntoViewIfNeeded();
  await shot("carte");
  await act("open", '[data-id="reading-tales"]').tap();
  await page.getByText("À lire maintenant").waitFor();
  await shot("menu");
  await act("start", '[data-tale="tomate"]').tap();
  await page.getByText(list[0]).waitFor();
  await shot("lecture");
  // Réglages : plus grand, ligne à ligne, puis retour au texte simple.
  await act("ruler").tap();
  await act("size").tap();
  await act("line", '[data-by="1"]').tap();
  assert.equal(await page.locator('.tale-lines [aria-current="true"]').count(), 1);
  assert.ok(await page.evaluate(() => [...document.querySelectorAll(".tale-lines span")].every((s) => s.getClientRects().length === 1 && s.offsetHeight < parseFloat(getComputedStyle(s).lineHeight) * 1.5)), "une ligne reste une seule ligne");
  await shot("lignes");
  const row = page.locator(".tale-lines .now");
  for (let i = 0; i < 14; i++) await act("line", '[data-by="1"]').tap();
  const [line, bar] = [await row.boundingBox(), await page.locator(".tale-ruler").boundingBox()];
  assert.ok(line.y >= 0 && line.y + line.height <= bar.y + 1 && bar.y + bar.height <= height + 1, `la ligne suivie et ses boutons restent visibles ensemble ${JSON.stringify({ width, line, bar, later: await page.waitForTimeout(500).then(async () => [await row.boundingBox(), await page.locator(".tale-ruler").boundingBox(), await page.evaluate(() => [scrollY, innerHeight, document.documentElement.scrollHeight])]) })}`);
  await shot("lignes-2");
  await act("ruler").tap();
  await act("size").tap();
  await act("go").tap();
  // Première question : une erreur, Luna renvoie à la phrase ; puis la bonne réponse.
  await act("pick", '[data-i="1"]').tap();
  await shot("question");
  await act("check").tap();
  await page.getByText("Pas encore.").waitFor();
  await shot("relire");
  if (tabs) {
    await act("pane", '[data-pane="text"]').tap();
    await page.locator("mark").waitFor();
    await shot("texte");
    await act("pane", '[data-pane="question"]').tap();
  }
  await act("pick", '[data-i="0"]').tap();
  await act("check").tap();
  await act("next").tap();
  // Deuxième : réponse juste, preuve manquée une fois puis trouvée. La partie survit à une page rechargée.
  await act("pick", '[data-i="0"]').tap();
  await act("check").tap();
  await page.getByText("Touche-la").waitFor();
  await shot("preuve");
  await page.reload();
  await door(page, "missions");
  await act("open", '[data-id="reading-tales"]').tap();
  await act("resume").tap();
  await act("proof", '[data-i="6"]').tap();
  await page.getByText("Cette phrase ne suffit pas").waitFor();
  await act("proof", `[data-i="${t.q[1].p[0]}"]`).tap();
  await page.getByText("bonne preuve").waitFor();
  await shot("reussi");
  // Fin au clavier : question, rangement, dernière question.
  for (let k = 2; k < 5; k++) {
    await page.keyboard.press("Enter");
    await page.getByText(`Question ${k + 1} sur 5`).waitFor();
    const q = t.q[k];
    for (const i of q.t === "order" ? q.a.keys() : [0]) {
      const at = await page.locator(`.tale-choices button`).evaluateAll((l, x) => l.findIndex((e) => e.dataset.i === x) + 1, String(i));
      await page.keyboard.press(String(at));
    }
    if (q.t === "order") await shot("ordre");
    await act("check").focus();
    await page.keyboard.press("Enter");
    if (q.t !== "order") {
      await act("proof", `[data-i="${q.p[0]}"]`).focus();
      await page.keyboard.press("Enter");
    }
    await act("next").waitFor();
    if (q.t === "order") await shot("ordre-ok");
  }
  await page.keyboard.press("Enter");
  await page.getByText("Tu gagnes 3 étoiles").waitFor();
  await shot("fin");
  const s = await state(), h = s.history.filter((e) => e.fingerprint.startsWith("tale:"));
  assert.deepEqual(h.map((e) => [e.skill, e.correct, e.assisted]), [false, true, true, true, true].map((c) => ["reading", c, false]));
  assert.equal(s.activity, undefined);
  await act("menu").tap();
  await page.getByText("✓ Lue").waitFor();
  assert.equal(await act("start", ".suggested").getAttribute("data-tale"), "bonnet");
  // Écouter rend la réponse aidée.
  await act("start", '[data-tale="bonnet"]').tap();
  await act("hear").tap();
  await page.getByText("lecture avec aide").waitFor();
  await act("go").tap();
  await act("pick", '[data-i="0"]').tap();
  await act("check").tap();
  await act("proof", '[data-i="1"]').tap();
  assert.equal((await state()).history.at(-1).assisted, true);
  assert.deepEqual(errors, []);
  await context.close();
}
try {
  for (const size of [[390, 844], [768, 1024], [1024, 768], [1280, 800]]) await run(size);
  console.log("Je lis une histoire : lecture, réponse, preuve, reprise et clavier vérifiés sur quatre formats.");
} finally {
  await browser.close();
}
