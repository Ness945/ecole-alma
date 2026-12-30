import test from "node:test";
import assert from "node:assert/strict";
import { fresh, validate } from "../frontend/js/core.js";
import { world, buy, wallet, place, store, itemOf, catalog } from "../frontend/js/world-data.js";
import { canPlace, freePlace, scenes } from "../frontend/js/world-map.js";
import { mergeStates, slim } from "../frontend/js/sync.js";
import { CARE } from "../frontend/js/care-atlas.js";
import { actions } from "../frontend/js/living.js";
import { CARES, care, cared, bedOf } from "../frontend/js/care.js";
const goods = catalog.filter((i) => i.pal);
test("Paniers et jouets : un dessin, une action, une place, un seul paiement", () => {
  assert.equal(goods.length, 6);
  for (const it of goods) {
    const s = fresh(), w = world(s);
    assert.ok(CARE[it.id] && actions[it.id], it.id);
    if (it.pal === "bed") assert.ok(CARE[it.id + "_av"], "la moitié avant du panier");
    s.rpg.coins = it.price - 1;
    assert.equal(buy(s, it.id), false);
    s.rpg.coins++;
    assert.ok(buy(s, it.id));
    assert.equal(buy(s, it.id), false);
    assert.equal(wallet(s), 0);
    const at = freePlace(it.id, ...scenes[it.tab].start, w.placed);
    assert.ok(at && canPlace(it.id, ...at, w.placed) && place(s, it.id, ...at), it.id);
    assert.equal(validate(structuredClone(s)).world.placed[it.id].r, it.tab);
  }
});
test("Une attention par jour et par sorte, sans toucher aux pièces", () => {
  const s = fresh();
  s.rpg.coins = 9;
  for (const c of CARES) { assert.ok(care(s, c, "2026-12-30")); assert.equal(care(s, c, "2026-12-30"), false); }
  assert.equal(care(s, "punir", "2026-12-30"), false);
  assert.deepEqual(cared(s, "2026-12-30"), CARES);
  assert.deepEqual(cared(s, "2026-12-31"), []);
  assert.ok(care(s, "lave", "2026-12-31"));
  assert.deepEqual(cared(s, "2026-12-31"), ["lave"]);
  assert.equal(wallet(s), 9);
  assert.deepEqual(validate(structuredClone(s)).world.care, { day: "2026-12-31", done: ["lave"] });
});
test("Deux appareils : les attentions du même jour s'additionnent, sinon le jour récent reste", () => {
  const base = fresh(); world(base);
  const a = structuredClone(base), b = structuredClone(base), merged = () => mergeStates(a, b, slim(base)).world.care;
  care(a, "mange", "2026-12-30"); care(b, "lave", "2026-12-30");
  assert.deepEqual(merged(), { day: "2026-12-30", done: ["mange", "lave"] });
  care(b, "joue", "2026-12-31");
  assert.deepEqual(merged(), { day: "2026-12-31", done: ["joue"] });
  delete b.world.care;
  assert.deepEqual(merged(), { day: "2026-12-30", done: ["mange"] });
});
test("Une attention abîmée est ignorée", () => {
  for (const raw of [1, "x", { day: "hier", done: ["lave"] }, { day: "2026-12-30", done: "lave" }]) {
    const s = fresh(); world(s).care = raw;
    assert.equal(validate(structuredClone(s)).world.care, undefined);
  }
  const s = fresh(); world(s).care = { day: "2026-12-30", done: ["lave", "lave", "autre"] };
  assert.deepEqual(validate(structuredClone(s)).world.care.done, ["lave"]);
});
test("Il dort dans le panier choisi, sinon le premier posé, sinon sur son coussin", () => {
  const s = fresh(), w = world(s);
  s.rpg.coins = 100;
  assert.equal(bedOf(w), null);
  buy(s, "panier_osier"); buy(s, "panier_royal");
  assert.equal(bedOf(w), null, "acheté mais pas posé");
  place(s, "panier_osier", 2.4, 4.6); place(s, "panier_royal", 6.8, 4.6);
  assert.equal(bedOf(w).id, "panier_osier");
  assert.equal(bedOf(w, "panier_royal").id, "panier_royal");
  store(s, "panier_osier");
  assert.equal(bedOf(w, "panier_osier").id, "panier_royal");
  assert.equal(bedOf(w, "lit").id, "panier_royal", "jamais dans le lit d'Alma");
});
test("Le tunnel et le cerceau ne ferment aucun passage du jardin", () => {
  const s = fresh(), w = world(s);
  s.rpg.coins = 100;
  for (const id of ["tunnel", "cerceau"]) { buy(s, id); place(s, id, ...freePlace(id, 5, 5.5, w.placed)); assert.ok(canPlace(id, w.placed[id].x, w.placed[id].y, w.placed)); assert.equal(canPlace(id, 5, 4.6, w.placed), false, "devant la porte"); }
  assert.equal(itemOf("tunnel").tab, "out");
});
