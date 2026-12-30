import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fresh, validate } from "../frontend/js/core.js";
import { mergeStates, slim } from "../frontend/js/sync.js";
import { actions } from "../frontend/js/living.js";
import { shops } from "../frontend/js/outings.js";
import { FINDS } from "../frontend/js/trouvailles-atlas.js";
import { ALMA, PARURES } from "../frontend/js/vignettes-atlas.js";
import { accessories, clock, finds, finery, hats, novelties, outfits, riddles, roles, season, slotOf, TINTS, today, walls } from "../frontend/js/trouvailles.js";
import { balance, buy, catalog, fits, itemOf, looks, newWorld, onTable, owns, place, styleOf, surprise, tint, tintable, wallet, wear, world } from "../frontend/js/world-data.js";
import { canPlace, scenes } from "../frontend/js/world-map.js";
const copy = (x) => structuredClone(x), img = (n) => existsSync(new URL(`../frontend/assets/world/${n}.webp`, import.meta.url));
const rich = (...ids) => { const s = fresh(); s.rpg.coins = 900; for (const id of ids) assert.ok(buy(s, id), id); return s; };

test("beaucoup de choix : noms uniques, prix à portée, tout se trouve en boutique ou dans le tiroir", () => {
  assert.equal(new Set(catalog.map((i) => i.id)).size, catalog.length);
  assert.deepEqual([outfits, hats, accessories, finery, finds, walls].map((l) => l.length), [14, 14, 10, 8, 29, 4]);
  for (const i of novelties) assert.ok(i.price >= 6 && i.price <= 36 && i.name.length < 24, i.id);
  const sold = new Set(shops.flatMap((s) => s.shelf));
  for (const id of sold) assert.ok(itemOf(id), id);
  for (const i of novelties) if (i.tab !== "mur") assert.ok(sold.has(i.id), `${i.id} n’est dans aucune boutique`);
});
test("chaque image existe : marche, repos, vignette, parure des quatre compagnons, objets et murs", () => {
  const layers = [...outfits.map((i) => "outfit-" + i.id), ...hats.map((i) => "hat-" + i.id), ...accessories.map((i) => "acc-" + i.id), "hair-tresses", "hair-queue", "hair-boucles", "hair-macarons", "hair-court", "tie-tresses", "tie-queue"];
  for (const n of layers) assert.ok(img("alma-" + n) && img("pose-" + n) && ALMA[n], n);
  for (const i of accessories) if (i.slot === "dos") assert.ok(ALMA["dos-" + i.id], i.id);
  for (const k of ["oeuf", "dragon", "licorne", "renard"]) for (const i of finery) { const n = `${k}-${i.id.slice(4)}`; assert.ok(img("par-" + n) && PARURES[n], n); }
  for (const i of finds) assert.ok(FINDS[i.art], i.id);
  for (const i of walls) assert.ok(img("maison-" + i.art) && img("grande-" + i.art), i.id);
});
test("chaque meuble a une vraie fonction, et une place où tenir", () => {
  for (const i of finds) {
    assert.ok(roles[i.id] || actions[i.id] || i.light, `${i.id} ne sert à rien`);
    let ok = false;
    for (let x = 0.5; x < scenes[i.tab].w && !ok; x += 0.5) for (let y = 0.5; y < scenes[i.tab].h && !ok; y += 0.5) ok = canPlace(i.id, x, y, {});
    assert.ok(ok, i.id);
  }
  for (const [id, r] of Object.entries(roles)) {
    assert.ok(itemOf(id) && r.label.length < 26, id);
    if (r.play) for (let n = 0; n < 12; n++) { const o = r.play(n, new Date(2026, 11, 30, 17, 30)); assert.ok(o.notes?.length || o.say, id); assert.ok(!/undefined|NaN/.test(o.say ?? ""), id); }
  }
  assert.ok(fits("globe", "table") && fits("peluche_lapin", "desk") && !fits("cheval", "table"));
});
test("les accessoires se cumulent, un par place, et s’enlèvent", () => {
  const s = rich("lunettes", "coeurs", "echarpe", "cape", "chat", "pirate", "pal_noeud");
  for (const id of ["lunettes", "echarpe", "cape", "chat", "pirate", "pal_noeud"]) assert.ok(wear(s, id));
  assert.deepEqual(world(s).wear, { outfit: "pirate", hat: "chat", face: "lunettes", cou: "echarpe", dos: "cape", ami: "pal_noeud" });
  wear(s, "coeurs"); wear(s, "cape"); wear(s, "pirate");
  assert.deepEqual([s.world.wear.face, s.world.wear.dos, s.world.wear.outfit], ["coeurs", "", "pirate"], "la tenue ne s’enlève pas, elle se change");
  assert.equal(wear(s, "princesse"), false, "rien ne se porte sans être à elle");
  assert.deepEqual(validate(copy(s)).world.wear, s.world.wear);
});
test("les couleurs : gratuites, seulement sur ses vêtements, et jamais bloquantes", () => {
  const s = rich("pirate"), before = wallet(s);
  assert.ok(tint(s, "pirate", 3) && tint(s, "salopette", 1));
  assert.equal(tint(s, "princesse", 2), false);
  assert.equal(tint(s, "pirate", TINTS.length), false);
  assert.equal(tintable(itemOf("table")), false);
  assert.equal(wallet(s), before);
  s.world.tints.table = 2; s.world.tints.princesse = 2; s.world.tints.robe = "x";
  assert.deepEqual(validate(copy(s)).world.tints, { pirate: 3, salopette: 1 });
  tint(s, "pirate", 0);
  assert.deepEqual(validate(copy(s)).world.tints, { salopette: 1 });
});
test("une sauvegarde d’avant garde tout, et ce qui est abîmé est écarté", () => {
  const s = fresh();
  s.world = { ...newWorld(), wear: { outfit: "salopette", hat: "paille" } };
  delete s.world.tints;
  const v = validate(copy(s));
  assert.deepEqual(v.world.wear, { outfit: "salopette", hat: "paille", face: "", cou: "", dos: "", ami: "" });
  s.world.wear = { outfit: "chat", hat: "cape", face: "echarpe", cou: 4, dos: "cape", ami: "pal_noeud" };
  assert.deepEqual(validate(copy(s)).world.wear, { outfit: "salopette", hat: "", face: "", cou: "", dos: "", ami: "" });
});
test("deux appareils : un appareil resté sur l’ancienne version n’efface ni accessoire ni couleur", () => {
  const base = rich("cape", "pirate", "globe"); wear(base, "cape"); tint(base, "pirate", 2); base.updated = 1;
  const old = copy(base); old.updated = 3; old.world.wear = { outfit: "salopette", hat: "paille" }; delete old.world.tints;
  const now = copy(base); now.updated = 2; wear(now, "pirate");
  const out = mergeStates(now, old, slim(base));
  assert.equal(out.world.wear.dos, "cape");
  assert.equal(out.world.wear.hat, "paille");
  assert.deepEqual(out.world.tints, { pirate: 2 });
  assert.ok(owns(out, "globe"));
  // Deux appareils à jour : enlever ou recolorer d'un côté est respecté.
  const a = copy(base), b = copy(base); a.updated = 5; b.updated = 6; wear(a, "cape"); tint(a, "pirate", 0); b.world.wear.hat = "paille";
  const both = mergeStates(b, a, slim(base));
  assert.deepEqual([both.world.wear.dos, both.world.wear.hat, both.world.tints], ["", "paille", {}]);
});
test("la malle : une surprise, seulement avec ce qu’elle possède", () => {
  const s = rich("pirate", "tricorne", "cape", "pal_noeud"); wear(s, "pal_noeud");
  const coins = balance(s);
  for (let n = 0; n < 40; n++) { const was = s.world.wear.outfit, w = surprise(s); assert.notEqual(w.outfit, was); for (const id of Object.values(w)) assert.ok(!id || owns(s, id)); assert.equal(w.ami, "pal_noeud"); }
  assert.equal(balance(s), coins);
  assert.deepEqual(validate(copy(s)).world.wear, s.world.wear);
});
test("les coiffures : les anciennes restent, les nouvelles ont leur numéro", () => {
  assert.deepEqual([0, 3, 4, 5].map(styleOf), ["longs", "chignon", "carre", "couettes"]);
  for (const [id, , n] of looks.styles) assert.equal(styleOf(n), id);
  const s = fresh(); s.rpg.look.style = 14;
  assert.equal(validate(copy(s)).rpg.look.style, 14);
});
test("l’heure, le jour et les devinettes se disent bien", () => {
  const at = (h, m) => clock(new Date(2026, 11, 30, h, m));
  assert.equal(at(17, 30), "Il est 5 heures et demie de l’après-midi.");
  assert.equal(at(12, 30), "Il est midi et demi.");
  assert.equal(at(1, 0), "Il est 1 heure du matin.");
  assert.equal(at(20, 15), "Il est 8 heures et quart du soir.");
  assert.equal(today(new Date(2026, 11, 30)), "Nous sommes mercredi 30 décembre. C’est l’hiver.");
  assert.equal(today(new Date(2027, 4, 1)), "Nous sommes samedi 1er mai. C’est le printemps.");
  assert.deepEqual([[6, 14], [9, 1], [2, 25]].map(([m, d]) => season(new Date(2026, m, d))), ["l’été", "l’automne", "le printemps"]);
  assert.equal(roles.nain.play(0).say, riddles[0][0]);
  assert.equal(roles.nain.play(1).say, riddles[0][1]);
});
test("sur une table, un objet se pose comme les autres", () => {
  const s = rich("globe"); world(s);
  assert.ok(onTable(s, "globe", "table"));
  assert.equal(validate(copy(s)).world.placed.globe.on, "table");
  assert.ok(slotOf(itemOf("globe")) === null && place(s, "globe", 3, 3));
});
