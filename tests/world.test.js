import test from "node:test";
import assert from "node:assert/strict";
import { fresh, validate, reward } from "../frontend/js/core.js";
import { mergeStates, slim } from "../frontend/js/sync.js";
import { OLD_MAP, OLD_SHOP, oldCoins } from "../frontend/js/legacy-shop.js";
import { balance, bouquetKinds, buy, catalog, compose, digUp, isPlaced, itemOf, owns, place, putBouquet, seeds, sow, START, store, wallet, water, wear, world } from "../frontend/js/world-data.js";
import { canPlace, flood, freePlace, grid, route, scenes, settle, slide, open, CELL } from "../frontend/js/world-map.js";
const copy = (x) => structuredClone(x);
const mission = (s, id) => reward(s, { id, queue: ["number"], index: 1, mode: "normal" });
const DAY1 = "2026-12-29", DAY2 = "2026-12-30";

test("achat : prix, solde, double toucher et manque de pièces", () => {
  const s = fresh();
  s.rpg.coins = 50;
  const it = itemOf("lampadaire");
  assert.ok(it.price <= 50 && !owns(s, it.id));
  assert.equal(place(s, it.id, 3, 3), false, "rien ne se pose sans être à elle");
  assert.equal(buy(s, it.id), true);
  assert.equal(buy(s, it.id), false, "double toucher");
  assert.equal(wallet(s), 50 - it.price);
  s.rpg.coins = it.price;
  const dear = catalog.find((i) => i.price && !owns(s, i.id));
  assert.equal(buy(s, dear.id), false);
  assert.equal(wallet(s), 0);
  assert.equal(owns(s, dear.id), false);
  assert.equal(buy(s, "inconnu"), false);
  assert.deepEqual(validate(copy(s)).world.owned, [it.id]);
});
test("dès la première visite : une tenue, des objets gratuits et des graines", () => {
  const s = fresh();
  assert.equal(wallet(s), 0);
  const mine = catalog.filter((i) => owns(s, i.id));
  assert.ok(mine.some((i) => i.tab === "tenue") && mine.filter((i) => i.tab === "in").length >= 3 && mine.some((i) => i.tab === "out"));
  assert.ok(seeds(s) >= 3);
});
test("ancien décor : chaque objet rend son prix, une seule fois, même rechargé", () => {
  const s = fresh();
  s.rpg.coins = 7;
  s.rpg.owned = ["dress-rose", "roof-rose", "bed-cloud"].filter((id) => OLD_SHOP[id]);
  const map = Object.keys(OLD_MAP)[0];
  s.hamlet = { owned: [map], on: {} };
  s.inventory = ["owl"];
  const worth = s.rpg.owned.reduce((n, id) => n + OLD_SHOP[id], 0) + OLD_MAP[map] + 28;
  assert.equal(oldCoins(s), worth);
  let v = validate(copy(s));
  for (let i = 0; i < 4; i++) v = validate(JSON.parse(JSON.stringify(v)));
  assert.equal(wallet(v), 7 + worth);
  assert.equal(v.rpg.coins, 7, "les pièces gagnées ne sont jamais réécrites");
  assert.ok(buy(v, "lampadaire"));
  assert.equal(wallet(validate(copy(v))), 7 + worth - itemOf("lampadaire").price);
});
test("un ancien objet abîmé est écarté sans perdre la partie", () => {
  const s = fresh();
  s.rpg.owned = ["dress-rose", "inconnu", "dress-rose"];
  s.rpg.wish = "inconnu";
  delete s.rpg.room;
  s.world = { owned: ["lampadaire", "lampadaire", "x"], placed: { fontaine: { r: "out", x: 3, y: 9 }, table: { r: "in", x: "a", y: 2 } }, plants: { 0: { k: "zzz" }, 99: { k: "rose" } }, wear: { outfit: "astronaute" } };
  const v = validate(s);
  assert.deepEqual(v.rpg.owned, ["dress-rose"]);
  assert.deepEqual(v.world.owned, ["lampadaire"]);
  assert.equal(v.world.placed.fontaine, undefined, "objet jamais acheté");
  assert.deepEqual(v.world.plants, {});
  assert.equal(v.world.wear.outfit, "salopette");
});
test("deux appareils : achats réunis, solde juste, dernier emplacement gardé", () => {
  const base = fresh();
  base.rpg.coins = 100;
  world(base);
  const a = copy(base), b = copy(base);
  buy(a, "lampadaire"); place(a, "lampadaire", 3, 3); buy(b, "robe"); wear(b, "robe");
  const ref = slim(base);
  let m = mergeStates(a, b, ref);
  assert.deepEqual([...m.world.owned].sort(), ["lampadaire", "robe"].filter((i) => itemOf(i).price).sort());
  assert.equal(balance(m), 100 - itemOf("lampadaire").price - (itemOf("robe").price ?? 0));
  assert.equal(m.world.wear.outfit, "robe");
  assert.ok(isPlaced(m, "lampadaire"));
  m = mergeStates(m, copy(m), slim(m));
  assert.equal(balance(m), 100 - itemOf("lampadaire").price - (itemOf("robe").price ?? 0), "rejouer l’échange ne change rien");
});
test("deux appareils : le même objet acheté des deux côtés n’est payé qu’une fois", () => {
  const base = fresh();
  base.rpg.coins = 60;
  const a = copy(base), b = copy(base);
  buy(a, "lampadaire"); buy(b, "lampadaire");
  assert.equal(balance(mergeStates(a, b, slim(base))), 60 - itemOf("lampadaire").price);
});
test("deux appareils sans assez de pièces pour les deux achats : aucun achat perdu, aucune dette", () => {
  const base = fresh(), dear = catalog.filter((i) => i.price >= 20).slice(0, 2);
  base.rpg.coins = Math.max(...dear.map((i) => i.price));
  const a = copy(base), b = copy(base);
  buy(a, dear[0].id); buy(b, dear[1].id);
  const m = mergeStates(a, b, slim(base));
  assert.ok(owns(m, dear[0].id) && owns(m, dear[1].id));
  assert.equal(balance(m), 0);
});
test("un appareil resté en 0.32 ne connaît pas le nouveau lieu : rien ne s’efface, rien ne se paie deux fois", () => {
  const base = fresh();
  base.rpg.coins = 100;
  const tablet = copy(base), old = copy(base);
  buy(tablet, "lampadaire"); place(tablet, "lampadaire", 3, 3);
  // Achat dans l’ancien château, fait après coup sur l’ancien appareil.
  old.rpg.owned = ["dress-rose"]; old.rpg.coins -= OLD_SHOP["dress-rose"]; old.modified = Date.now() + 5000;
  const m = mergeStates(tablet, old, slim(base));
  assert.ok(isPlaced(m, "lampadaire"));
  assert.equal(wallet(m), 100 - itemOf("lampadaire").price, "l’achat ancien est rendu à son prix");
});
test("planter, arroser, fleurir un autre jour ou après une mission ; rien ne meurt", () => {
  const s = fresh(), n = seeds(s);
  assert.ok(sow(s, 2, "marguerite", DAY1));
  assert.equal(sow(s, 2, "marguerite", DAY1), false, "emplacement pris");
  assert.equal(seeds(s), n - 1);
  assert.ok(water(s, 2, DAY1));
  assert.equal(water(s, 2, DAY1), false);
  mission(s, "m1");
  assert.ok(water(s, 2, DAY1), "une mission fait fleurir");
  assert.equal(validate(copy(s)).world.plants[2].s, 2);
  assert.ok(sow(s, 3, "marguerite", DAY1) && water(s, 3, DAY1) && water(s, 3, DAY2));
  const before = seeds(s);
  assert.ok(digUp(s, 3));
  assert.equal(seeds(s), before + 1);
});
test("bouquet : trois fleurs, posé sur la table, gardé après rechargement", () => {
  const s = fresh(), kinds = bouquetKinds(s).map((f) => f.id);
  assert.ok(kinds.length >= 3);
  assert.equal(compose(s, kinds.slice(0, 2)), null);
  const id = compose(s, kinds.slice(0, 3), 1000);
  assert.ok(putBouquet(s, id, "table"));
  const v = validate(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(v.world.placed[id], { on: "table" });
  store(v, "table");
  assert.equal(isPlaced(v, id), false);
  for (let i = 0; i < 20; i++) compose(v, kinds.slice(0, 3), 2000 + i);
  assert.ok(Object.keys(v.world.bouquets).length <= 12);
});
test("placements : jamais dans un mur, sur un passage ou l’un dans l’autre", () => {
  for (const [id, p] of Object.entries(START)) if (p.r) assert.ok(canPlace(id, p.x, p.y, Object.fromEntries(Object.entries(START).filter(([k]) => k !== id))), id);
  const [x, y] = scenes.out.spots.find((s) => s.id === "door").use;
  assert.equal(canPlace("banc", x, y, START), false);
  for (const it of catalog.filter((i) => ["in", "out"].includes(i.tab) && !START[i.id])) assert.ok(freePlace(it.id, 4, it.tab === "in" ? 3 : 9, START), it.id + " a une place");
  const both = settle({ banc: { r: "out", x: 9, y: 9 }, fontaine: { r: "out", x: 9, y: 9 } });
  assert.notDeepEqual([both.banc.x, both.banc.y], [both.fontaine?.x, both.fontaine?.y]);
});
test("marche : elle atteint chaque lieu d’action et contourne sans traverser", () => {
  for (const name of ["out", "in"]) {
    const g = grid(name, START), start = scenes[name].start, reach = flood(g, ...start);
    for (const s of scenes[name].spots) {
      const path = route(g, start, s.use);
      assert.ok(path.length, name + " " + s.id);
      assert.ok(Math.hypot(path.at(-1)[0] - s.use[0], path.at(-1)[1] - s.use[1]) < 0.4, name + " " + s.id);
      let [x, y] = start;
      for (const [tx, ty] of path) { const n = Math.ceil(Math.hypot(tx - x, ty - y) / 0.05); for (let i = 1; i <= n; i++) { const u = x + ((tx - x) * i) / n, v = y + ((ty - y) * i) / n; assert.ok([-0.02, 0.02].some((e) => open(g, u + e, v) || open(g, u, v + e)), `${name} ${s.id}`); } [x, y] = [tx, ty]; }
    }
    assert.ok(reach);
  }
  const g = grid("in", START);
  let [x, y] = scenes.in.start;
  for (let i = 0; i < 400; i++) [x, y] = slide(g, x, y, -0.05, -0.02);
  assert.ok(open(g, x, y), "les flèches glissent le long des murs");
  assert.ok(CELL > 0);
});
