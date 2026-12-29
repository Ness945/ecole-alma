import { door, unfold, tab } from "./doors.mjs";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { launch } from "./browser-launch.mjs";
import { mkdir } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)(
  process.argv[2] || "playwright",
);
const browser = await launch(chromium);
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 700 },
    reducedMotion: "reduce",
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  page.setDefaultTimeout(15000);
  const tap = (action, v) =>
    page
      .locator(
        `[data-action="${action}"]${v === undefined ? "" : '[data-v="' + v + '"]'}`,
      )
      .first()
      .tap();
  const state = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("academie.save.v2")));
  await page.goto(process.argv[3] || process.env.VILLAGE_URL || "http://localhost:4173");
  await door(page, "kingdom");
  await tap("town-open");
  await mkdir("test-results", { recursive: true });
  await page.screenshot({ path: "test-results/village.png", scale: "css" });
  for (const [width, height] of [
    [390, 830],
    [800, 1160],
    [1280, 700],
  ]) {
    await page.setViewportSize({ width, height });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  for (const i of [1, 2, 8]) {
    await tap("town-game", i);
    const options = await page
      .locator(".game-options button")
      .allTextContents();
    for (let n = 0; n < 3 && !(await page.locator(".solved").count()); n++)
      await tap("town-pick", n);
    assert.ok(await page.locator(".solved").count(), options.join(","));
    await door(page, "kingdom");
    await tap("town-open");
  }
  await tap("town-game", 5);
  await tap("town-check");
  const digits = (await page.locator(".town-game h2").innerText()).match(
    /\d{3}/,
  )[0];
  for (let i = 0; i < 3; i++)
    for (let n = 0; n < Number(digits[i]); n++) await tap("town-more", i);
  await tap("town-check");
  const last = (await state()).history.at(-1);
  assert.ok(last.correct && last.assisted);
  await door(page, "kingdom");
  await tap("town-open");
  for (const i of [0, 3, 4, 6, 7]) {
    await tap("town-game", i);
    await tap("town-check");
    assert.ok(await page.locator(".town-game .notice").count());
    await door(page, "kingdom");
    await tap("town-open");
  }
  await door(page, "kingdom");
  await tap("town-pet");
  await tap("town-friend", 2);
  await tap("town-color", 1);
  await page.fill("#pal-form input", "Noisette");
  await page.locator("#pal-form button").tap();
  await tap("town-bounce");
  await tap("town-snack");
  await page.reload();
  await door(page, "kingdom");
  await tap("town-pet");
  assert.equal(await page.inputValue("#pal-form input"), "Noisette");
  await door(page, "kingdom");
  await tap("town-open");
  await tap("town-gift");
  await page.locator('[data-iris="2"]').tap();
  assert.equal((await state()).rpg.look.iris, 2);
  await tap("home");
  await door(page, "kingdom");
  await tap("room");
  const bed = page.locator('[data-furniture="bed"]').first();
  await bed.scrollIntoViewIfNeeded();
  const box = await bed.boundingBox(),
    x = box.x + box.width / 2,
    y = box.y + box.height * 0.7;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 60, y + 10);
  await page.mouse.up();
  assert.ok((await state()).rpg.layout?.bed[0] < 0);
  await tap("room-reset");
  assert.ok(!(await state()).rpg.layout);
  await tap("parent-gate");
  await page.fill("#gate", "56");
  await page.locator("#gate-form button").tap();
  await tab(page, "school");
  await page.selectOption('[data-school-day="0"]', "reading");
  assert.equal((await state()).village.week[0], "reading");
  await tap("home");
  await door(page, "missions");
  await tap("bilan");
  await tap("general-start");
  await page.fill("#answer-input", "9999");
  await page.locator("#answer-form button").tap();
  if (await page.locator('[data-action="step-skip"]').count()) await page.locator('[data-action="step-skip"]').tap();
  if (!(await page.locator('[data-trade="reset"]').isVisible())) await page.locator("details:has([data-trade]) > summary").tap();
  await page.locator('[data-trade="reset"]').tap();
  assert.deepEqual(errors, []);
  console.log(
    "Village, neuf jeux, compagnon, chambre, parent et cubes de Luna OK.",
  );
} finally {
  await browser.close();
}
