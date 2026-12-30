import test from "node:test";
import assert from "node:assert/strict";
import { fresh, validate } from "../frontend/js/core.js";
import { mergeStates, slim } from "../frontend/js/sync.js";
import { GRACE, cleanPause, endRest, ideas, over, pauseOn, pausePanel, progress, readClock, resting, restView, startRest, tick, writeClock } from "../frontend/js/pause.js";
const M = 60000, T = 1_800_000_000_000, set = { play: 15, rest: 10 };
const clock = (now = T) => ({ used: 0, seen: now, touched: now, due: 0, from: 0, until: 0 });
// Avance seconde par seconde ; « touch » : elle joue vraiment.
function run(c, from, ms, { touch = true, active = true, calm = false, s = set } = {}) {
  for (let now = from + 1000; now <= from + ms; now += 1000) {
    if (touch) c.touched = now;
    const r = tick(c, s, { now, active, calm });
    if (r) return [r, now - from];
  }
  return ["", ms];
}
test("sans réglage, aucune pause", () => {
  const s = fresh();
  assert.equal(pauseOn(s), false);
  assert.deepEqual(run(clock(), T, 200 * M, { s: { play: 0, rest: 10 } }), ["", 200 * M]);
  assert.match(pausePanel(s), /Pas de pause/);
});
test("le temps écoulé prévient, attend la fin de la question, puis s’impose après trois minutes", () => {
  const c = clock();
  assert.deepEqual(run(c, T, 60 * M), ["soon", 15 * M]);
  assert.deepEqual(run(c, T + 15 * M, 60 * M), ["rest", GRACE]);
  assert.equal(c.until - c.from, 10 * M);
  const d = clock();
  run(d, T, 60 * M);
  assert.deepEqual(run(d, T + 15 * M, 60 * M, { calm: true }), ["rest", 1000], "question finie : la pause vient tout de suite");
});
test("écran éteint, tablette posée ou espace parent : le temps ne compte pas ; un vrai repos remet à zéro", () => {
  const c = clock();
  run(c, T, 10 * M);
  assert.equal(c.used, 10 * M);
  run(c, T + 10 * M, 5 * M, { touch: false });
  assert.equal(c.used, 12 * M, "deux minutes sans toucher, puis arrêt");
  const p = clock();
  assert.deepEqual(run(p, T, 60 * M, { active: false }), ["", 60 * M]);
  run(c, T + 15 * M, 10 * M, { touch: false });
  assert.equal(c.used, 0);
  const far = clock();
  far.used = 14 * M;
  tick(far, set, { now: T + 60 * M, active: true, calm: true });
  assert.equal(far.used, 0, "revenue une heure après");
});
test("fermer et rouvrir ne raccourcit pas la pause ; changer l’heure ne la rallonge pas", () => {
  const store = new Map(), storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const c = startRest(clock(), 10, T);
  writeClock(storage, c);
  const again = readClock(storage);
  assert.ok(resting(again) && !over(again, T + 9 * M) && over(again, T + 10 * M));
  assert.equal(progress(again, T + 5 * M), 0.5);
  tick(again, set, { now: T - 500 * M, active: true, calm: true });
  assert.ok(over(again, T - 490 * M));
  assert.ok(!resting(endRest(again, T)));
  store.set("academie.pause.v1", "{abîmé");
  assert.equal(resting(readClock(storage)), false);
  assert.equal(resting(readClock({ getItem() { throw Error(); } })), false);
});
test("le réglage voyage entre appareils et une valeur inconnue ne bloque rien", () => {
  const a = fresh(), b = structuredClone(a), base = slim(a);
  a.settings.pause = { play: 30, rest: 5 };
  b.settings.slow = true;
  const out = mergeStates(a, b, base);
  assert.deepEqual([out.settings.pause, out.settings.slow], [{ play: 30, rest: 5 }, true]);
  for (const bad of [4, null, { play: 1, rest: 5 }, { play: 15 }]) assert.equal(validate({ ...JSON.parse(JSON.stringify(a)), settings: { ...a.settings, pause: bad } }).settings.pause, undefined);
  assert.deepEqual(cleanPause({ play: 20, rest: 15, x: 1 }), { play: 20, rest: 15 });
});
test("l’écran de pause propose une idée sans écran, et la porte des adultes", () => {
  const c = startRest(clock(), 10, T);
  assert.ok(ideas.some((i) => restView(c, T).includes(i)));
  assert.match(restView(c, T), /Encore 10 minutes/);
  assert.match(restView(c, T + 9.5 * M), /Encore 1 minute</);
  assert.match(restView(c, T, { gate: true, pin: true }), /Votre code parent/);
  assert.match(restView(c, T + 10 * M), /Je reprends/);
});
