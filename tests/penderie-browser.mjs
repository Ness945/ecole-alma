// La grande penderie et les trouvailles : essayer, changer de couleur, cumuler, habiller le compagnon, utiliser les nouveaux objets.
// SHOTS=<dossier> garde les captures. Profil vierge et sauvegarde fictive.
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { launch } from "./browser-launch.mjs";
import { door } from "./doors.mjs";
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright");
const url = process.argv[3] || "http://localhost:4173", KEY = "academie.save.v2", only = process.env.SIZE;
const browser = await launch(chromium);
if (process.env.SHOTS) mkdirSync(process.env.SHOTS, { recursive: true });
async function play([name, width, height]) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: process.env.SHOTS ? 2 : 1, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => { Date.prototype.getHours = () => 14; });
  const page = await ctx.newPage(), errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  page.setDefaultTimeout(15000);
  const shot = async (n) => process.env.SHOTS && page.screenshot({ path: `${process.env.SHOTS}/${name}-${n}.png` });
  const save = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  const view = (fn, arg) => page.evaluate(async ([fn, arg]) => { const { worldView } = await import("./js/world-ui.js"); return new Function("v", "a", "return (" + fn + ")(v, a)")(worldView(), arg); }, [fn.toString(), arg]);
  const until = async (test, what, ms = 20000) => { for (const end = Date.now() + ms; ; ) { if (await test()) return; assert.ok(Date.now() < end, "attente trop longue : " + what); await page.waitForTimeout(120); } };
  const still = () => until(() => view((v) => !v.me.walking && !v.me.path.length && !v.busy()), "elle s’arrête");
  const purse = async () => Number((await page.locator(".w-purse b").innerText()).replace(/\D/g, ""));
  const choose = async (id) => { const t = page.locator(`.w-tile[data-id="${id}"]`); await t.scrollIntoViewIfNeeded(); await t.tap(); await page.locator(`.w-tile[data-id="${id}"][aria-pressed=true]`).waitFor(); };
  const press = (sel) => page.locator(sel).first().tap({ force: true });
  const sail = async (id) => { await press("[data-w=map]"); await page.locator(`.w-card [data-w=sail][data-id=${id}]`).tap(); await until(() => view((v, a) => v.scene === a && !v.busy(), id), "arriver"); await page.waitForTimeout(500); };
  const tap = async (x, y, h = 0) => { const [u, w] = await view((v, a) => v.toScreen(...a), [x, y, h]); assert.ok(u > 0 && u < width && w > 0 && w < height, `(${x}, ${y}) est hors de l’écran`); await page.touchscreen.tap(u, w); };
  const bubble = (re) => until(async () => re.test(await page.locator(".w-bubble").textContent()), String(re));
  // La couleur dominante d'Alma à l'écran : elle change quand la teinte change.
  const sheetKey = () => view((v) => { const c = v.lastSheet; return c ? [...c.getContext("2d").getImageData(80, 170, 48, 60).data].reduce((h, n) => (h * 31 + n) >>> 0, 7) : 0; });

  await page.goto(url);
  await page.getByRole("heading", { name: /^Bienvenue/ }).waitFor();
  await page.evaluate(async (k) => {
    const s = (await import("./js/core.js")).fresh(), { newWorld } = await import("./js/world-data.js");
    s.name = "Alma"; s.rpg.coins = 500; s.completed = ["m1", "m2", "m3"];
    s.world = { ...newWorld(), walked: true, told: true, owned: ["coucou", "malle", "miroir", "marelle", "puits"] };
    Object.assign(s.world.placed, { coucou: { r: "in", x: 7.4, y: 0.6 }, malle: { r: "in", x: 7.6, y: 2.6 }, miroir: { r: "in", x: 5.9, y: 1 }, marelle: { r: "out", x: 7.6, y: 9.2 }, puits: { r: "out", x: 9.6, y: 8.2 } });
    localStorage.setItem(k, JSON.stringify(s));
  }, KEY);
  await page.reload();
  await page.locator(".world-stage[data-mode=home]").waitFor();
  await door(page, "world");
  await until(() => view((v) => !!v.lastSheet), "Alma habillée");

  // 1. Dehors : le puits et la marelle répondent, sans toucher aux pièces.
  const coins = await purse();
  await tap(9.6, 8.2, 0.5); await bubble(/vœu/); await still();
  await tap(7.6, 9.4); await bubble(/^De 2 en 2 : 2, 4, 6/);
  await until(() => view((v) => v.me.up > 0.1), "elle saute");
  await shot("1-marelle");
  await until(() => view((v) => !v.me.up), "elle a fini de sauter");
  await still();
  await sail("in");

  // 2. L'horloge et la malle.
  await tap(7.4, 0.6, 1); await bubble(/^Coucou ! Il est 2 heures/); await still();
  await tap(7.6, 2.6, 0.4); await bubble(/^Surprise/); await still();
  assert.equal(await purse(), coins, "jouer ne coûte rien");

  // 3. Le miroir ouvre la penderie ; les rayons mènent droit au bon endroit.
  await tap(5.9, 1, 0.9);
  await page.locator('.w-row[data-tab="me"]').waitFor();
  for (const t of ["chapeau", "accessoire", "cheveux", "parure"]) {
    await press(`.w-shelves [data-id=${t}]`);
    await until(() => page.evaluate((t) => { const r = document.querySelector(".w-row"), s = r.querySelector(`[data-shelf=${t}]`).getBoundingClientRect(), b = r.getBoundingClientRect(); return s.left < b.right - 60 && s.right > b.left + 60; }, t), "rayon " + t);
  }
  await shot("2-rayons");

  // 4. Essayer, changer la couleur, acheter : la couleur choisie avant l'achat est gardée.
  await choose("princesse");
  await until(() => view((v) => v.wear?.outfit === "princesse"), "essayage");
  await page.waitForTimeout(900);
  const blue = await sheetKey();
  await press("[data-w=dye]"); await press("[data-w=dye]");
  await until(async () => (await sheetKey()) !== blue, "la couleur change");
  assert.equal((await save()).world.owned.includes("princesse"), false, "essayer n’achète rien");
  assert.deepEqual((await save()).world.tints ?? {}, {});
  await shot("3-princesse");
  await press("[data-w=buy]");
  assert.equal(await purse(), coins - 30);
  let w = (await save()).world;
  assert.deepEqual([w.wear.outfit, w.tints.princesse], ["princesse", 2]);

  // 5. Chapeau, lunettes, écharpe et ailes ensemble ; et le compagnon.
  for (const id of ["diademe", "lunettes", "echarpe", "papillon", "pal_couronne"]) { await choose(id); await page.waitForTimeout(150); await press("[data-w=buy]"); }
  w = (await save()).world;
  assert.deepEqual(w.wear, { outfit: "princesse", hat: "diademe", face: "lunettes", cou: "echarpe", dos: "papillon", ami: "pal_couronne" });
  await page.locator('[data-w=look][data-k=style][data-n="10"]').tap();
  assert.equal((await save()).rpg.look.style, 10);
  await page.waitForTimeout(900); await shot("4-tout");
  // Annuler un essai rend sa tenue ; toucher à nouveau enlève l'accessoire.
  await choose("dino"); await press("[data-w=cancel]");
  assert.equal((await save()).world.wear.outfit, "princesse");
  await choose("echarpe"); await page.locator(".w-buy", { hasText: "Enlever" }).waitFor(); await press("[data-w=put]");
  assert.equal((await save()).world.wear.cou, "");
  await press("[data-w=done]");

  // 6. Un nouveau mur, un nouvel objet ; elle s'assoit avec ses nouveaux habits.
  await press(".w-decor");
  if (await page.locator('.w-row[data-tab="me"]').count()) await press('.w-head [data-id="in"]');
  await choose("nuages"); await press("[data-w=buy]");
  assert.equal((await save()).world.wall, "nuages");
  await choose("globe"); await page.locator("[data-w=buy]:not([disabled])").waitFor(); await press("[data-w=buy]");
  assert.ok((await save()).world.placed.globe);
  await press("[data-w=done]"); await page.waitForTimeout(900); await shot("5-maison");
  await tap(5.6, 3.2, 0.2); await page.locator(".life-title", { hasText: "tabouret" }).waitFor();
  await page.waitForTimeout(900); await shot("6-assise");
  await press("[data-do=end]");

  // 7. Fermer et rouvrir : tout est resté.
  const before = (await save()).world;
  await page.reload();
  await page.locator(".world-stage[data-mode=home]").waitFor();
  await until(() => view((v) => !!v.lastSheet), "Alma habillée au retour");
  await page.waitForTimeout(900); await shot("7-accueil");
  assert.deepEqual((await save()).world.wear, before.wear);
  assert.deepEqual((await save()).world.tints, before.tints);

  // 8. La boutique montre et vend les nouveautés.
  await door(page, "world"); await sail("rue");
  await press("[data-w=activities]");
  await page.locator(".w-card button", { hasText: "La penderie" }).first().tap();
  await page.locator(".ot-grid button", { hasText: "Costume de dinosaure" }).scrollIntoViewIfNeeded();
  await page.waitForTimeout(500); await shot("8-boutique");
  await page.locator(".ot-grid button", { hasText: "Costume de dinosaure" }).tap();
  await page.locator(".w-card button", { hasText: "Acheter" }).tap();
  await page.locator(".w-card button", { hasText: "Porter" }).tap();
  assert.equal((await save()).world.wear.outfit, "dino");
  assert.deepEqual(errors, []);
  await ctx.close();
  console.log(`penderie ${name} : ok`);
}
await Promise.all([["paysage", 1280, 800], ["portrait", 800, 1200]].filter(([n]) => !only || n === only).map(play));
await browser.close();
