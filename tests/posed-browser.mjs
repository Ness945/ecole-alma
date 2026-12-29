import { door } from "./doors.mjs";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { launch } from "./browser-launch.mjs";
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright");
const shots = process.env.SHOTS;
const browser = await launch(chromium);
async function run([width, height]) {
  const touch = width < 1200;
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, reducedMotion: "reduce" });
  const page = await context.newPage(), errors = [];
  page.setDefaultTimeout(8000);
  page.on("pageerror", (e) => errors.push(e.message));
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem("academie.save.v2")));
  const act = (a, extra = "") => page.locator(`[data-action="act-${a}"]${extra}`).first();
  const hit = (a, extra) => (touch ? act(a, extra).tap() : act(a, extra).click());
  const say = (t) => page.locator(".posed-page").getByText(t).first().waitFor();
  const shot = async (n) => {
    const seen = await page.evaluate((width) => ({
      wide: document.documentElement.scrollWidth - width,
      small: [...document.querySelectorAll('main [data-action^="act-"]')].map((e) => [e.getBoundingClientRect(), e.outerHTML.slice(0, 90)]).filter(([r]) => r.width < 47.5 || r.height < 47.5).map((x) => x[1]),
      cut: [...document.querySelectorAll(".posed-page button, .posed-page span, .posed-zone")].filter((e) => e.scrollWidth > e.clientWidth + 2 && e.clientWidth).map((e) => e.outerHTML.slice(0, 90)),
    }), width);
    assert.ok(seen.wide <= 1, `débordement ${n} ${width}`);
    assert.deepEqual(seen.small, [], `cibles trop petites ${n} ${width}`);
    assert.deepEqual(seen.cut, [], `texte coupé ${n} ${width}`);
    if (shots) await page.screenshot({ path: `${shots}/p-${width}-${n}.png` });
  };
  const type = async (n) => {
    if (!touch) return await page.keyboard.type(String(n)), await page.keyboard.press("Enter");
    for (const d of String(n)) await hit("key", `[data-key="${d}"]`);
    await hit("check");
  };
  const put = async (i, c) => (await hit("pick", `[data-i="${i}"]`), await hit("place", `[data-c="${c}"]`));
  const align = async (n) => {
    if (n > 9) (await put(0, 1), await put(1, 0));
    else await hit("place", '[data-c="0"]');
    await hit("check");
  };
  const open = async (level) => {
    await hit("start", `[data-level="${level}"]`);
    await page.locator(".posed-page").waitFor();
  };
  await page.goto(process.argv[3] || "http://localhost:4173/");
  await door(page, "missions");
  await act("open", '[data-id="posed"]').scrollIntoViewIfNeeded();
  await shot("0-carte");
  await hit("open", '[data-id="posed"]');
  await shot("1-menu");

  // 38 + 27 : mal rangé, puis bien ; la retenue posée à la main.
  await open(1);
  await say("Range 27 sous 38.");
  await shot("2-aligner");
  await put(0, 0);
  await put(1, 1);
  await hit("check");
  await say("le chiffre des unités est le dernier");
  await shot("3-aligner-erreur");
  await align(27);
  await shot("4-unites");
  await type(15);
  await say("Range les deux chiffres de 15.");
  await put(0, 1);
  await shot("5-retenue");
  await hit("place", '[data-c="0"]');
  await hit("check");
  await say("c’est toujours 1 dizaine et 5 unités");
  await shot("6-dizaines");
  await type(5);
  await say("le petit 1 compte aussi");
  // Fermer et revenir : la partie reprend au même endroit.
  await page.reload();
  await door(page, "missions");
  await hit("open", '[data-id="posed"]');
  await shot("7-pause");
  await hit("resume");
  await type(6);
  await say("38 + 27 = 65");
  await shot("8-fini");
  let h = (await state()).history;
  assert.deepEqual(h.map((e) => [e.skill, e.correct, e.error, e.fingerprint]), [["add_carry", false, "alignment", "posed:38 + 27"]]);

  // 52 − 27 : à l'envers, puis la dizaine cassée.
  await page.locator(".page-head button").click();
  await open(3);
  await align(27);
  await shot("9-decider");
  await type(5);
  await say("c’est à l’envers");
  await shot("10-envers");
  await hit("break", '[data-c="1"]');
  await say("C’est toujours 52 : 4 dizaines et 12 unités.");
  await shot("11-echange");
  await type(5);
  await type(2);
  await say("52 − 27 = 25");
  h = (await state()).history;
  assert.deepEqual([h.at(-1).skill, h.at(-1).error, h.at(-1).answer, h.length], ["sub_borrow", "borrow", "35", 2]);

  // Les centaines, sans aucune faute.
  await page.locator(".page-head button").click();
  await open(4);
  const carry = async () => (await put(0, 1), await hit("place", '[data-c="0"]'), await hit("check"));
  await align(78);
  await type(14);
  await carry();
  await shot("12-156");
  await type(13);
  await carry();
  await type(2);
  await say("156 + 78 = 234");
  await hit("next");
  await align(8);
  await hit("break", '[data-c="1"]');
  await say("Il n’y a pas de dizaine seule");
  await hit("break", '[data-c="2"]');
  await shot("13-103-centaine");
  await hit("break", '[data-c="1"]');
  await say("C’est toujours 103 : 9 dizaines et 13 unités.");
  await shot("14-103-dizaine");
  await type(5);
  await type(9);
  await say("103 − 8 = 95");
  await shot("15-103-fini");
  await hit("next");
  await align(37);
  await hit("break", '[data-c="2"]');
  await hit("break", '[data-c="1"]');
  await type(7);
  await type(6);
  await type(1);
  await say("204 − 37 = 167");
  h = (await state()).history.slice(-3);
  assert.deepEqual(h.map((e) => [e.skill, e.correct, e.assisted, e.dimension]), [["add_carry", true, false, "production"], ["sub_borrow", true, false, "production"], ["sub_borrow", true, false, "production"]]);

  // Une partie entière, en lisant les nombres à l'écran.
  await page.locator(".page-head button").click();
  await open(0);
  for (let i = 0; i < 4; i++) {
    const { a, b } = (await state()).activity.game.queue[i];
    if (!i) {
      for (let n = 0; n < 3; n++) await hit("hint");
      await shot("16-aide");
    }
    await align(b);
    await type((a % 10) + (b % 10));
    await type(Math.floor(a / 10) + Math.floor(b / 10));
    await say(`${a} + ${b} = ${a + b}`);
    await hit("next");
  }
  // Le premier calcul a été aidé : un autre du même genre est venu s'ajouter.
  await say("encore un pareil");
  const { a, b } = (await state()).activity.game.queue[4];
  await align(b);
  await type((a % 10) + (b % 10));
  await type(Math.floor(a / 10) + Math.floor(b / 10));
  await hit("next");
  await page.getByText("Tu gagnes 3 étoiles").waitFor();
  await shot("17-bravo");
  const end = await state();
  assert.equal(end.stars, 3);
  assert.equal(end.activity, undefined);
  assert.equal(end.history.filter((e) => e.skill === "addition").length, 5);
  if (!touch) {
    // Tout au clavier, sans la souris.
    await hit("menu");
    await open(3);
    for (const k of ["2", "d", "7", "u", "Enter", "d", "5", "Enter", "2", "Enter"]) await page.keyboard.press(k);
    await say("52 − 27 = 25");
    await page.keyboard.press("Enter");
    await say("2 sur 4");
    assert.equal((await state()).history.at(-1).correct, true);
  }
  assert.deepEqual(errors, []);
  await context.close();
}
try {
  for (const pair of [[[390, 844], [768, 1024]], [[1024, 768], [1280, 800]]]) await Promise.all(pair.map(run));
  console.log("Calcul posé : aligner, retenue, échange, reprise et clavier réussis sur quatre formats.");
} finally {
  await browser.close();
}
