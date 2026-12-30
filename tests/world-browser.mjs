// « Chez Alma » joué pour de vrai, en paysage puis en portrait : de l'accueil au bouquet posé, puis fermer et rouvrir.
// SHOTS=<dossier> garde les captures. Aucun raccourci : tout passe par des touchers sur l'écran.
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { launch } from "./browser-launch.mjs";
import { door } from "./doors.mjs";
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright");
const url = process.argv[3] || "http://localhost:4173", only = process.env.SIZE;
const browser = await launch(chromium), KEY = "academie.save.v2";
const sizes = [["paysage", 1280, 800], ["portrait", 800, 1200]].filter(([n]) => !only || n === only);
if (process.env.SHOTS) mkdirSync(process.env.SHOTS, { recursive: true });
async function play([name, width, height]) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: process.env.SHOTS ? 2 : 1, hasTouch: true, isMobile: true });
  // Le jour, pour des captures comparables ; l'heure du jeu suit sinon celle de la tablette.
  await ctx.addInitScript(() => { Date.prototype.getHours = () => 14; });
  let page = await ctx.newPage();
  const errors = [];
  const watch = () => { page.on("pageerror", (e) => errors.push(e.message)); page.setDefaultTimeout(12000); };
  watch();
  const shot = async (n) => process.env.SHOTS && page.screenshot({ path: `${process.env.SHOTS}/${name}-${n}.png` });
  const save = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  const view = (fn, arg) => page.evaluate(async ([fn, arg]) => { const { worldView } = await import("./js/world-ui.js"); return new Function("v", "a", "return (" + fn + ")(v, a)")(worldView(), arg); }, [fn.toString(), arg]);
  const at = () => view((v) => ({ scene: v.scene, x: v.me.x, y: v.me.y, dir: v.me.dir, walking: v.me.walking }));
  // Attend qu'une condition du monde soit vraie.
  const until = async (fn, ms = 15000) => { for (const end = Date.now() + ms; ; ) { if (await view(fn)) return; assert.ok(Date.now() < end, "attente trop longue : " + fn); await page.waitForTimeout(120); } };
  const rest = async () => { await until((v) => !v.me.walking && !v.me.path.length && !v.busy()); await page.waitForTimeout(700); };
  const tap = async (x, y, h = 0) => {
    const [u, w] = await view((v, a) => v.toScreen(...a), [x, y, h]);
    assert.ok(u > 0 && u < width && w > 0 && w < height, `(${x}, ${y}) est hors de l’écran`);
    await page.touchscreen.tap(u, w);
  };
  // Marcher loin : toucher ce qui est visible dans la bonne direction, puis recommencer, comme le ferait un enfant.
  const walk = async (x, y) => {
    for (let n = 0; n < 6; n++) {
      const me = await at();
      if (Math.hypot(me.x - x, me.y - y) < 0.45) return;
      for (const k of [1, 0.75, 0.5, 0.3]) {
        const p = [me.x + (x - me.x) * k, me.y + (y - me.y) * k], [u, w] = await view((v, a) => v.toScreen(...a), p);
        if (u > 15 && u < width - 15 && w > 90 && w < height - 100) { await tap(...p); break; }
      }
      await rest();
    }
  };
  const press = (sel) => page.locator(sel).first().tap({ force: true });
  const pill = async (text) => { const p = page.locator(".w-pills button", { hasText: text }).first(); await p.waitFor(); await p.tap({ force: true }); };
  const choose = async (id) => { const t = page.locator(`.w-tile[data-id="${id}"]`); await t.scrollIntoViewIfNeeded(); await t.tap(); };

  await page.goto(url);
  await page.getByRole("heading", { name: /^Bienvenue/ }).waitFor();
  // Partie de 0.32 : elle avait un château, une chambre, un potager et des embellissements.
  await page.evaluate(async (k) => {
    const s = (await import("./js/core.js")).fresh();
    s.name = "Alma"; s.rpg.coins = 6; s.seeds = 3; s.completed = ["m1", "m2", "m3"];
    s.rpg.owned = ["dress-rose", "bed-cloud", "sky-rainbow"]; s.rpg.equipped.dress = "dress-rose"; s.rpg.castle.sky = "sky-rainbow"; s.rpg.room = { bed: "bed-cloud" };
    s.garden[0] = "rose"; s.gardenLevels[0] = 1; s.inventory = ["owl"]; s.pet = "owl";
    localStorage.setItem(k, JSON.stringify(s));
  }, KEY);
  await page.reload();
  await page.locator(".world-stage[data-mode=home]").waitFor();
  await page.waitForTimeout(600);
  await shot("0-accueil");

  // 1. Entrer depuis l'accueil : l'ancien décor est rendu en pièces, annoncé une seule fois.
  await door(page, "world");
  await page.locator('[data-w="welcome"]').tap();
  const purse = async () => Number((await page.locator(".w-purse b").innerText()).replace(/\D/g, ""));
  const start = await purse(), { oldCoins } = await import("../frontend/js/legacy-shop.js");
  assert.equal(start, 6 + oldCoins(await save()));
  assert.ok(start > 90, "l’ancien décor a une vraie valeur");
  assert.equal(await page.locator("#app").evaluate((e) => getComputedStyle(e).visibility), "hidden");

  // 2. La main montre le chemin ; toucher fait marcher, sans rien traverser.
  await page.locator(".w-hand").waitFor();
  await tap(8.6, 8.1);
  await page.waitForTimeout(450);
  assert.ok((await at()).walking, "elle marche vers le toucher");
  await shot("1-marche");
  await rest();
  let me = await at();
  assert.ok(Math.hypot(me.x - 8.6, me.y - 8.1) < 0.3, JSON.stringify(me));
  // Les flèches du clavier marchent aussi.
  await page.keyboard.down("ArrowLeft"); await page.waitForTimeout(350); await page.keyboard.up("ArrowLeft");
  assert.ok((await at()).x < me.x - 0.3);

  // 3. La porte.
  await rest();
  await tap(5, 4.2, 0.6);
  await until((v) => v.scene === "in" && !v.busy());
  await rest();
  await shot("2-maison");

  // 4. Une autre tenue, visible en marchant.
  await press(".w-decor");
  await page.locator('.w-head [data-id="me"]').tap();
  await choose("robe");
  await page.waitForTimeout(500);
  await shot("3-tenue");
  await page.locator('[data-w="buy"]').tap();
  let s = await save();
  assert.equal(s.world.wear.outfit, "robe");
  const { itemOf } = await import("../frontend/js/world-data.js");
  let left = start - itemOf("robe").price;
  assert.equal(await purse(), left);

  // 5. Prévisualiser, déplacer, acheter d'un double toucher : un seul débit.
  await page.locator('.w-head [data-id="in"]').tap();
  await choose("lampadaire");
  assert.equal((await save()).world.owned.includes("lampadaire"), false, "l’aperçu n’achète rien");
  await page.waitForTimeout(700);
  // Sur la table : refusé, et le bouton le dit.
  const table = (await save()).world?.placed.table ?? { x: 4.5, y: 3 };
  await tap(table.x, table.y);
  await page.waitForTimeout(300);
  assert.ok(await page.locator('[data-w="buy"]').isDisabled(), "pas de meuble dans un meuble");
  await tap(7.2, 3.6);
  await page.waitForTimeout(700);
  await shot("4-apercu");
  const box = await page.locator('[data-w="buy"]').boundingBox(), cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  await page.touchscreen.tap(cx, cy); await page.touchscreen.tap(cx, cy);
  left -= itemOf("lampadaire").price;
  s = await save();
  assert.equal(s.world.owned.filter((i) => i === "lampadaire").length, 1);
  assert.equal(await purse(), left);
  const lamp = s.world.placed.lampadaire;
  assert.ok(Math.hypot(lamp.x - 7.2, lamp.y - 3.6) < 0.4, JSON.stringify(lamp));
  // Pas assez de pièces : le prix manquant s'affiche, rien ne s'achète.
  const dear = (await import("../frontend/js/world-data.js")).catalog.filter((i) => i.tab === "in" && i.price).sort((a, b) => b.price - a.price)[0];
  if (dear.price > left) { await choose(dear.id); assert.equal(await page.locator('[data-w="buy"]').count(), 0); await page.locator(".w-short").waitFor(); await page.locator('[data-w="cancel"]').tap(); }
  // Ranger puis réinstaller est gratuit.
  await choose("tabouret"); await page.locator('[data-w="store"]').tap();
  await choose("tabouret"); await page.locator('[data-w="put"]').tap();
  assert.equal(await purse(), left);
  await page.locator('[data-w="done"]').tap();

  // 6. Sortir : elle réapparaît devant la porte.
  await rest();
  await tap(4.5, 5.9);
  await until((v) => v.scene === "out" && !v.busy());
  await rest();
  me = await at();
  assert.ok(Math.hypot(me.x - 5, me.y - 5) < 0.9, "devant la porte");

  // 7. Planter et arroser dans la même scène.
  const { plotAt } = await import("../frontend/js/world-map.js");
  await tap(...plotAt(1));
  await page.locator('[data-w="sow"]').first().waitFor();
  await page.locator('[data-w="sow"]').first().tap();
  await rest();
  await pill("Arroser");
  await page.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).world.plants[1]?.s === 1, KEY);
  await rest();
  await shot("5-pousse");

  // 8. Marcher jusqu'à la table des fleurs et composer un bouquet.
  for (const p of [[6.6, 7], [10.2, 8.6], [12.2, 9.2]]) await walk(...p);
  await tap(13.4, 9.6, 0.4);
  await page.locator('[data-w="flower"]').first().waitFor();
  for (const f of ["marguerite", "coquelicot", "bleuet"]) await page.locator(`[data-w="flower"][data-id="${f}"]`).tap();
  await shot("6-bouquet");
  await page.locator('[data-w="bouquet"]').tap();
  await rest();
  // La balle : le compagnon la rapporte.
  await tap(11.02, 9.95, 0.1);
  await page.locator('.w-bar').waitFor();
  await rest();
  await tap(10.2, 8.4);
  await until((v) => Boolean(v.ball));
  await until((v) => !v.ball && !v.pal.ball && v.carry === "ball");
  await page.locator('.w-bar [data-w="done"]').tap();

  // 9. Rentrer le poser sur la table.
  for (const p of [[8.6, 8], [6, 6]]) await walk(...p);
  await tap(5, 4.2, 0.6);
  await until((v) => v.scene === "in" && !v.busy());
  await rest();
  await tap((await save()).world.placed.table.x, (await save()).world.placed.table.y, 0.5);
  await page.waitForFunction((k) => Object.values(JSON.parse(localStorage.getItem(k)).world.placed).some((p) => p.on === "table"), KEY);
  await page.waitForTimeout(900);
  await shot("7-maison-decoree");

  // 10. Fermer, rouvrir : tenue, objets, bouquet et solde sont là. L'annonce ne revient pas.
  const before = (await save()).world;
  await page.close();
  page = await ctx.newPage();
  watch();
  await page.goto(url);
  await door(page, "world");
  assert.equal(await page.locator('[data-w="welcome"]').count(), 0);
  assert.equal(await purse(), left);
  s = await save();
  assert.deepEqual(s.world, before);
  assert.equal(s.rpg.coins, 6, "les pièces gagnées n’ont jamais été réécrites");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

  // 11. Hors ligne, le lieu s'ouvre toujours.
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await ctx.setOffline(true);
  await page.reload();
  await door(page, "world");
  await page.waitForTimeout(1500);
  assert.deepEqual(await page.evaluate(async (names) => { const m = await import("./js/world-view.js"); const ok = await Promise.all(names.map((n) => m.image(n).ready)); return names.filter((_, i) => !ok[i]); }, ["grand-jardin", "objets", "alma-outfit-robe", "maison-creme"]), [], "images du lieu hors ligne");
  await ctx.setOffline(false);

  // 12. Toutes les anciennes entrées ont disparu des autres écrans.
  await page.locator('[data-w="leave"]').tap();
  for (const d of ["missions", "adventures"]) {
    await door(page, d);
    for (const old of ["kingdom", "castle", "room", "rooms", "garden", "avatar", "collection", "wish-shop", "legacy-outfits", "map-place"]) assert.equal(await page.locator(`[data-action="${old}"]`).count(), 0, `${d} mène encore à ${old}`);
    await page.locator('header [data-action="home"]').first().tap();
  }
  await page.locator('[data-action="start"]').first().tap();
  await page.locator(".exercise, .subject-tile").first().waitFor();
  assert.deepEqual(errors, []);
  await ctx.close();
}
try {
  const done = await Promise.allSettled(sizes.map(play)), bad = done.filter((d) => d.status === "rejected");
  for (const [i, d] of done.entries()) if (d.reason) console.log(sizes[i][0], d.reason.stack);
  assert.equal(bad.length, 0, "un parcours a échoué");
  console.log("Chez Alma : accueil, marche, porte, tenue, achat, bouquet, balle, réouverture et hors ligne OK (" + sizes.map((s) => s[0]).join(", ") + ").");
} finally {
  await browser.close();
}
