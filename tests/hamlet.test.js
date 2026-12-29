import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fresh, validate } from "../frontend/js/core.js";
import { mergeStates, slim } from "../frontend/js/sync.js";
import { buy, cleanHamlet, homeScene, items, mapView, places, toggle, worn } from "../frontend/js/hamlet.js";

const rich = (coins = 100) => Object.assign(fresh(), { rpg: { ...fresh().rpg, coins } });
test("acheter dépense les pièces une seule fois et met l'objet en place", () => {
  const s = rich(20);
  assert.equal(buy(s, "toit-bleu"), true);
  assert.equal(s.rpg.coins, 5);
  assert.ok(worn(s, "toit-bleu"));
  assert.equal(buy(s, "toit-bleu"), false);
  assert.equal(buy(s, "porte-rose"), false, "pas assez de pièces");
  assert.equal(buy(s, "inconnu"), false);
  assert.equal(s.rpg.coins, 5);
});
test("un seul toit à la fois ; ranger et remettre sont gratuits", () => {
  const s = rich();
  buy(s, "toit-bleu");
  buy(s, "toit-vert");
  assert.ok(worn(s, "toit-vert") && !worn(s, "toit-bleu"));
  const coins = s.rpg.coins;
  toggle(s, "toit-bleu");
  assert.ok(worn(s, "toit-bleu"));
  toggle(s, "toit-bleu");
  assert.ok(!worn(s, "toit-bleu") && !worn(s, "toit-vert"));
  assert.equal(toggle(s, "chat"), false, "pas encore à elle");
  assert.equal(s.rpg.coins, coins);
});
test("une ancienne sauvegarde reste valide, une carte abîmée ne bloque jamais", () => {
  assert.equal("hamlet" in validate(fresh()), false);
  for (const bad of ["x", [], 4, null]) assert.equal(validate({ ...fresh(), hamlet: bad }).hamlet, undefined);
  assert.deepEqual(cleanHamlet({ owned: ["chat", "chat", "zzz", 3], on: { chat: "chat", toit: "toit-bleu", porte: "chat", autre: "chat" } }), { owned: ["chat"], on: { chat: "chat" } });
});
test("deux appareils : tous les achats restent, les pièces s'additionnent justement", () => {
  const base = rich(100);
  buy(base, "chat");
  const a = structuredClone(base), b = structuredClone(base);
  buy(a, "toit-bleu");
  toggle(b, "chat");
  buy(b, "canards");
  for (const [x, y] of [[a, b], [b, a]]) {
    const m = mergeStates(x, y, slim(base));
    assert.deepEqual([...m.hamlet.owned].sort(), ["canards", "chat", "toit-bleu"]);
    assert.deepEqual(m.hamlet.on, { chat: "", toit: "toit-bleu", canards: "canards" });
    assert.equal(m.rpg.coins, 100 - 20 - 15 - 12);
  }
});
test("premier échange, ou appareil resté en 0.30 : la carte ne se perd pas", () => {
  const a = rich(), b = rich();
  buy(a, "ballons");
  b.completed.push("m1");
  for (const m of [mergeStates(a, b), mergeStates(b, a)]) assert.deepEqual(m.hamlet, { owned: ["ballons"], on: { ballons: "ballons" } });
  assert.equal(mergeStates(rich(), rich()).hamlet, undefined);
});
test("chaque objet se dessine, chaque couleur a son image", () => {
  assert.equal(new Set(items.map((i) => i.id)).size, items.length);
  for (const p of places)
    for (const it of p.items) {
      const html = mapView(rich(), p.id, it.id);
      if (it.icon.startsWith("#")) {
        assert.ok(html.includes(`map-${it.id}.webp`));
        assert.ok(existsSync(new URL(`../frontend/assets/map-${it.id}.webp`, import.meta.url)));
      } else assert.ok(html.includes('class="map-new"'), it.id);
      assert.ok(!/undefined|NaN/.test(html));
    }
});
test("pendant une révision imposée, la carte se voit mais ne s'ouvre pas", () => {
  assert.ok(homeScene(rich(), false).includes("map-place"));
  assert.ok(!homeScene(rich(), true).includes("data-action"));
});
