// Jouer une leçon au compagnon comme une enfant : on lit l'état sauvegardé, puis on touche les vrais boutons.
import assert from "node:assert/strict";
const KEY = "academie.save.v2";
// Horloge décalable : la date de la machine n'est jamais changée, seulement celle que lit la page.
export const CLOCK = () => {
  const Real = Date, shift = () => Number(localStorage.getItem("test.shift")) || 0;
  globalThis.Date = class extends Real {
    constructor(...a) { a.length ? super(...a) : super(Real.now() + shift()); }
    static now() { return Real.now() + shift(); }
  };
};
export const save = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
export const game = async (page) => (await save(page)).activity?.game;
export const later = async (page, days) => {
  await page.evaluate((d) => localStorage.setItem("test.shift", (Number(localStorage.getItem("test.shift")) || 0) + d * 864e5), days);
  await page.reload();
  await page.locator("main").waitFor();
};
// Une sauvegarde fictive, modifiée par une fonction qui reçoit l'état, les modules et des données.
export const seed = async (page, change, data = {}) => {
  await page.locator("main").waitFor();
  await page.evaluate(async ([k, body, d]) => {
    const at = (p) => import(new URL(p, document.baseURI).href), core = await at("js/core.js");
    const st = localStorage.getItem(k) && !d.fresh ? JSON.parse(localStorage.getItem(k)) : core.fresh();
    await new Function("return (" + body + ")")()(st, { core, at }, d);
    localStorage.setItem(k, JSON.stringify(st));
  }, [KEY, String(change), data]);
  await page.reload();
  await page.locator("main").waitFor();
};
export const pupil = (s) => { s.village = { xp: 14, friend: 0, color: 0, name: "Pilou", gifts: [], start: "", week: Array(7).fill(""), towns: Array(9).fill(0) }; };
// Deux fois la même erreur, sur deux exemples différents, hier.
export const MISSES = {
  sub_borrow: [["Combien font 42 − 18 ?", "36", "24"], ["Combien font 71 − 34 ?", "43", "37"]],
};
export const missed = (s, { core }, d) => {
  s.village = d.village;
  s.skills[d.skill].status = "seen";
  d.list.forEach(([prompt, answer, expected], i) => core.record(s, d.skill, { correct: false, assisted: false, skip: false, dimension: "production", fingerprint: `${d.skill}:${prompt}:${expected}`, prompt, answer, expected, error: "needs_practice" }, Date.now() - 864e5 + i * 1000));
};
const make = (page, id, key, code) => page.evaluate(async ([i, k, c]) => {
  const { families } = await import(new URL("js/pal-families.js", document.baseURI).href), { NOUNS, codes, ...x } = families[i].make(k, c);
  return { answer: x.answer, why: x.why, first: x.first, ends: x.ends, end: x.end, t: x.t, u: x.u, b: x.b, bad: x.bad, good: x.good };
}, [id, key, code]);
const act = (page, a, more = "") => page.locator(`[data-action="act-${a}"]${more}`).first();
export const typeIt = async (page, text) => {
  if (await page.locator("#pal-answer").count()) {
    await page.locator("#pal-answer").fill(text);
    return page.locator(".pal-form button.primary").click();
  }
  for (const d of text) await act(page, "key", `[data-key="${d}"]`).click();
  await act(page, "check").click();
};
export const find = async (page) => {
  const g = await game(page);
  await act(page, "choose", `[data-i="${g.bad}"]`).click();
};
// Le geste, avec de vrais boutons, jusqu'à la phase suivante.
export const handle = async (page) => {
  for (let i = 0; i < 40; i++) {
    const g = await game(page);
    if (g.phase !== "do") return;
    const x = await make(page, g.f, g.mode === "check" ? g.next : g.key, g.code), w = g.w;
    const at = {
      sub_borrow: () => `[data-k="${!w.open || w.t < Math.floor(x.b / 10) ? "basket" : "apple"}"]`,
      add_carry: () => '[data-k="crystal"]',
      number: () => `[data-k="${w.t < x.t ? "t+" : w.u < x.u ? "u+" : "ok"}"]`,
    }[g.f] ?? (() => `[data-i="${w.s ? x.ends.indexOf(x.end) : x.first}"]`);
    await act(page, "do", at()).click();
  }
  assert.fail("le geste ne se termine pas");
};
export const total = async (page) => {
  const g = await game(page);
  if (g.phase === "result") await typeIt(page, (await make(page, g.f, g.mode === "check" ? g.next : g.key, g.code)).answer);
};
export const why = async (page) => {
  const g = await game(page), x = await make(page, g.f, g.key, g.code);
  const list = await page.evaluate(async (h) => (await import(new URL("js/pal-families.js", document.baseURI).href)).reasonsOf(h.f, h), g);
  await act(page, "choose", `[data-i="${list.indexOf(x.why)}"]`).click();
};
export const lesson = async (page) => { await find(page); await handle(page); await total(page); await why(page); };
export const solution = async (page) => { const g = await game(page); return (await make(page, g.f, g.next)).answer; };
