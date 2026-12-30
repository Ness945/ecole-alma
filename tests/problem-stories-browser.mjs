import { door } from "./doors.mjs";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { launch } from "./browser-launch.mjs";
import { fresh } from "../frontend/js/core.js";
import { current, stepName, newStories } from "../frontend/js/problem-stories.js";
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright");
const shots = process.env.SHOTS;
const browser = await launch(chromium);
async function run([width, height], large = false) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: width < 1200, reducedMotion: "reduce" });
  const page = await context.newPage(), errors = [], w = `${width}${large ? "-grand" : ""}`;
  page.setDefaultTimeout(8000);
  page.on("pageerror", (e) => errors.push(e.message));
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem("academie.save.v2")));
  const game = async () => (await state()).activity.game;
  const act = (a, extra = "") => page.locator(`[data-action="act-${a}"]${extra}`).first();
  const at = (a, i) => act(a, `[data-i="${i}"]`);
  const shot = async (n) => {
    const r = await page.evaluate(() => {
      // Le zoom des tablettes change l'échelle : on compare des mesures prises à l'écran.
      const zoom = Number(getComputedStyle(document.documentElement).zoom) || 1, box = document.querySelector("main").getBoundingClientRect();
      const small = [...document.querySelectorAll("main button")].map((b) => [b.textContent, b.getBoundingClientRect()]).filter(([, r]) => r.width && (r.height < 47.5 || r.width < 47.5)).map(([t, r]) => `${t} ${Math.round(r.width)}×${Math.round(r.height)}`);
      const out = [...document.querySelectorAll("main *")].filter((e) => !e.closest("svg *") && e.getBoundingClientRect().right > box.right + 2).map((e) => e.className || e.tagName).slice(0, 5);
      return { zoom, wide: document.documentElement.scrollWidth - document.documentElement.clientWidth, small, out };
    });
    assert.ok(r.wide <= 1 && !r.out.length, `débordement ${n} ${w} ${JSON.stringify(r)}`);
    assert.deepEqual(r.small, [], `cibles trop petites ${n} ${w}`);
    if (shots) await page.screenshot({ path: `${shots}/s-${w}-${n}.png`, fullPage: Boolean(process.env.FULL) });
  };
  // Remplit le schéma d'après la partie enregistrée.
  const schema = async () => {
    const g = await game(), x = current(g), p = g.step > 5 ? 1 : 0, s = x.s[p];
    for (const i of [0, 1, 2]) {
      await at("pick", x.cards[p].indexOf(i === s.u ? "?" : s.v[i])).tap();
      await at("place", i).tap();
    }
  };
  const solve = async (stop = () => {}) => {
    for (let n = 0; n < 20; n++) {
      const g = await game(), x = current(g), p = g.step > 5 ? 1 : 0, st = stepName(g);
      if (g.solved) return;
      await stop(st, p);
      assert.ok(await page.locator(".ps-q").isVisible());
      if (st === "read") await act("read").tap();
      else if (st === "goal") await at("choose", x.goals.indexOf(x.goal)).tap();
      else if (st === "plan") await at("choose", x.plans.indexOf(x.plan[0])).tap();
      else if (st === "schema") { await schema(); await act("check").tap(); }
      else if (st === "op") await at("op", x.ops[p].findIndex((o) => o.ok)).tap();
      else {
        for (const d of String(x.s[p].v[x.s[p].u])) await act("key", `[data-key="${d}"]`).tap();
        if (p === x.s.length - 1) await at("unit", x.choices.indexOf(x.units[0])).tap();
        await act("check").tap();
      }
    }
    assert.fail("histoire sans fin");
  };
  await page.goto(process.argv[3] || "http://localhost:4173/");
  if (large) {
    const big = fresh();
    big.settings.textSize = "large";
    await page.evaluate((v) => localStorage.setItem("academie.save.v2", v), JSON.stringify(big));
    await page.reload();
  }
  await door(page, "missions");
  assert.equal(await page.evaluate(() => document.body.classList.contains("text-large")), large);
  await act("open", '[data-id="problem-stories"]').scrollIntoViewIfNeeded();
  await shot("carte");
  await act("open", '[data-id="problem-stories"]').tap();
  await shot("menu");
  // Première partie : tout juste, avec une page quittée au milieu.
  await act("start", '[data-level="0"]').tap();
  await shot("lire");
  await solve(async (st) => {
    if (st === "schema") { await page.reload(); await door(page, "missions"); await act("open", '[data-id="problem-stories"]').tap(); await shot("reprise"); await act("resume").tap(); }
    await shot(`1-${st}`);
  });
  await shot("bravo");
  await act("next").tap();
  await solve();
  await act("next").tap();
  await solve();
  await act("next").tap();
  await page.getByText("sans aide").waitFor();
  await page.getByText("Tu gagnes 3 étoiles").waitFor();
  await shot("fin");
  const s = await state();
  assert.deepEqual(s.history.slice(-3).map((e) => [e.skill, e.correct, e.assisted]), Array(3).fill(["problem", true, false]));
  assert.equal(s.activity, undefined);
  // Autres niveaux : des erreurs, des indices, la réponse écrite. Le hasard est fixé dans la page.
  for (const [level, first] of [[1, "deplus"], [2, "macarons"], [2, "cantine"], [3, "noisettes"]]) {
    const seed = Array.from({ length: 900 }, (_, i) => i).find((i) => newStories(level, i).list[0] === first);
    await act("menu").tap();
    await page.evaluate((v) => { Math.random = () => v / 4294967296; }, seed);
    await act("start", `[data-level="${level}"]`).tap();
    const g0 = await game();
    assert.equal(g0.seed, newStories(level, seed).seed);
    const before = (await state()).history.length, id = first;
    let tried = false;
    await solve(async (st, p) => {
      const g = await game(), x = current(g);
      if (st === "goal") { await at("choose", x.goals.findIndex((v) => v !== x.goal)).tap(); await page.locator(".ps-feedback.try").waitFor(); await shot(`${id}-goal`); }
      if (st === "plan") await shot(`${id}-plan`);
      if (st === "schema") {
        await act("hint").tap();
        await at("pick", 0).tap();
        await shot(`${id}-schema${p}`);
        await at("pick", 0).tap();
      }
      if (st === "op") {
        await shot(`${id}-op${p}`);
        if (!tried) {
          tried = true;
          await at("op", x.ops[p].findIndex((o) => !o.ok)).tap();
          await page.locator(".ps-slot.ghost").waitFor();
          await shot(`${id}-op-faux`);
        }
      }
      if (st === "calc") {
        await shot(`${id}-calc${p}`);
        if (p === x.s.length - 1) {
          await act("write").tap();
          assert.equal(await page.evaluate(() => document.activeElement.id), "ps-text");
          await page.locator("#ps-text").fill(`${x.answer}`);
          await page.locator(".ps-form button").tap();
          await page.getByText("quoi").waitFor();
          await shot(`${id}-unite`);
          await act("key", '[data-key="back"]').tap();
          await act("key", '[data-key="back"]').tap();
          await act("key", '[data-key="back"]').tap();
        }
      }
    });
    await shot(`${id}-bravo`);
    const h = (await state()).history;
    assert.equal(h.length, before + 1);
    assert.deepEqual([h.at(-1).correct, h.at(-1).error], [false, "operation"]);
    assert.equal(h.at(-1).skill, current(g0).skill);
  }
  // Clavier physique : lire, puis atteindre le choix sans souris.
  await act("next").tap();
  await page.keyboard.press("Enter");
  await page.locator(".ps-choices").waitFor();
  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement.dataset.action), "act-choose");
  assert.deepEqual(errors, []);
  await context.close();
}
try {
  const sizes = process.env.ONLY ? [process.env.ONLY.split("x").map(Number)] : [[390, 844], [768, 1024], [1024, 768], [1280, 800]];
  for (const s of sizes) await run(s);
  if (!process.env.ONLY) await run([768, 1024], true);
  console.log("Atelier des problèmes : histoires, erreurs, indices et reprise réussis au toucher sur quatre formats.");
} finally {
  await browser.close();
}
