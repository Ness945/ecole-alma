// Le village dans un vrai navigateur : la clé, le ménage, la fournée, quatre clients, les cinq préparatifs, puis la fête le lendemain. Profil vierge, horloge avancée d'un jour.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { launch } from "./browser-launch.mjs";
const { chromium } = createRequire(import.meta.url)(process.argv[2] || "playwright");
const browser = await launch(chromium), [w, h] = process.env.SIZE === "portrait" ? [390, 844] : [1024, 768], url = process.argv[3] || "http://localhost:4173/";
const context = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", deviceScaleFactor: Number(process.env.DSF) || 1 });
// « Demain » : la page croit seulement que la date a avancé. Rien de tel n'existe dans le jeu.
await context.addInitScript(() => { const ahead = Number(sessionStorage.getItem("test.days") ?? 0) * 864e5; if (!ahead) return; const Real = Date, now = () => Real.now() + ahead; window.Date = class extends Real { constructor(...a) { a.length ? super(...a) : super(now()); } static now() { return now(); } }; });
const page = await context.newPage(), errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.setDefaultTimeout(12000);
const save = () => page.evaluate(() => JSON.parse(localStorage.getItem("academie.save.v2")));
const shot = async (n) => { if (process.env.SHOTS) { await page.waitForTimeout(500); await page.screenshot({ path: `${process.env.SHOTS}/bourg-${w}-${n}.png` }); } };
const v = (name, more = "") => page.locator(`.village [data-v=${name}]${more}`), said = (t) => page.locator(".village", { hasText: t }).waitFor(), next = (t) => page.locator(".village footer button", { hasText: t }).click();
const fits = async () => assert.ok(await page.evaluate(() => { const r = document.querySelector(".w-tray.village"), b = r.getBoundingClientRect(); return r.scrollWidth <= r.clientWidth + 1 && b.left >= -1 && b.right <= innerWidth + 1; }), "le panneau tient dans l'écran");
const digits = async (n) => { for (const c of String(n)) await v("key", `[data-k="${c}"]`).click(); await v("ok").click(); };
async function garden() { await page.locator('.garden-door[data-action="world"]').click(); await page.waitForTimeout(700); if (await page.locator('[data-w="welcome"]').count()) await page.locator('[data-w="welcome"]').click(); await page.locator(".w-tour", { hasText: "Village" }).click(); await page.locator(".w-title", { hasText: "La place" }).waitFor({ state: "attached" }); }
// Répond juste à la commande affichée, quelle qu'elle soit ; « miss » se trompe d'abord.
async function answer(miss = false) {
  await fits();
  const sum = (await page.locator(".village .v-sum").count()) ? await page.locator(".village .v-sum").first().innerText() : "", m = sum.match(/(\d+) ([+−×]) (\d+)/);
  if (await page.locator(".village .v-pad").count()) { const n = { "+": +m[1] + +m[3], "−": m[1] - m[3], "×": m[1] * m[3] }[m[2]]; if (miss) { await digits(n + 1); await said("Pas tout à fait"); } return digits(n); }
  if (await page.locator(".village .v-coins").count()) { const tags = (await page.locator(".village .v-tag b").allInnerTexts()).map((t) => parseInt(t)).reduce((a, b) => a + b, 0), given = await page.locator(".village .v-given i").count() ? parseInt(await page.locator(".village .v-given i").innerText()) : 0; let rest = given ? given - tags : tags; for (const n of [10, 5, 2, 1]) while (rest >= n) { await v("coin", `[data-n="${n}"]`).click(); rest -= n; } return v("ok").click(); }
  if (await page.locator(".village .v-friends").count()) { const n = await v("plate").count(); for (let i = 0; !(await page.locator(".village .v-pile", { hasText: "Tout est donné" }).count()); i++) await v("plate").nth(i % n).click(); return v("ok").click(); }
  if (await page.locator(".village .v-labels").count()) { for (let i = 0; i < 12 && (await page.locator(".village .v-labels").count()); i++) { const n = await page.locator(".village .v-goods img").count(), list = await v("label").allInnerTexts(); let ok = list.findIndex((t) => (n > 1 ? /^(des|les) (petits )?\S+s( \S+s)?$/ : /^(un|une|le|la) (petit )?\S+[^s]( \S+[^s])?$/).test(t)); await v("label").nth(Math.max(0, ok)).click(); await page.waitForTimeout(60); } return; }
  if (await v("cake").count()) { const text = await page.locator(".village .v-words p").innerText(), names = await v("cake").evaluateAll((l) => l.map((b) => b.getAttribute("aria-label"))); for (let i = 0; i < names.length && (await v("cake").count()); i++) { await v("cake").nth(i).click(); await v("ok").click(); await page.waitForTimeout(60); if (await v("fine").count()) break; } if (await v("fine").count()) await v("fine").click(); return assert.ok(text); }
  if (await page.locator(".village .v-clock").count()) { const t = await page.locator(".village .v-words p").innerText(), a = t.match(/(\d+) heures?( et demie)?/); let hour = +a[1] + (/dans une heure/.test(t) ? 1 : 0); for (let i = 0; i < hour % 12; i++) await v("hour", '[data-n="1"]').click(); if (a[2]) await v("half").click(); return v("ok").click(); }
  await v("take").first().click(); return v("ok").click();
}
async function serve(count = 4) {
  let won = 0;
  for (let i = 0; i < 80 && won < count; i++) {
    await page.locator(".village :is(footer button, .v-pad, .v-label)").first().waitFor();
    if (await v("sure").count()) { await v("sure").click(); continue; }
    if (await page.locator(".village footer button", { hasText: "Au revoir" }).count()) { await fits(); await next("Au revoir"); won++; await page.waitForTimeout(80); continue; }
    if (await page.locator(".village .v-game").count() && !(await v("fine").count())) { await answer(i === 2); await page.waitForTimeout(80); continue; }
    if (await v("take").count()) { await v("take").first().click(); continue; }
    await page.locator(".village footer button").first().click(); await page.waitForTimeout(60);
  }
}
try {
  await page.goto(url);
  await page.evaluate(async () => { const s = (await import("./js/core.js")).fresh(); s.settings.sound = false; s.settings.motion = false; s.rpg.coins = 11; for (const k of ["addition", "add_carry", "sub_borrow", "tables", "money", "clock", "reading", "plural", "sharing", "clues", "problem", "sentence"]) s.skills[k].status = "seen"; localStorage.setItem("academie.save.v2", JSON.stringify(s)); });
  await page.reload();
  await page.locator(".door-world", { hasText: "Mila a retrouvé la clé" }).waitFor();
  await garden();
  // Jour 1 : les nouvelles s'ouvrent seules, une fois.
  await said("La vieille boutique"); await fits(); await shot("nouvelles"); await next("C’est parti");
  assert.ok((await save()).life.read);
  await page.locator(".w-guide", { hasText: "Mila" }).click();
  await said("Moi, c’est Mila"); await shot("mila");
  for (let i = 0; i < 3; i++) await next("Suite");
  await next("Oh oui"); await said("grand ménage"); await shot("menage");
  for (let i = 0; i < 9; i++) await v("sweep").click();
  await said("Choisis sa couleur"); await fits(); await v("color").nth(2).click(); await page.locator(".v-name input").fill("Chez <Alma> & Co"); await shot("enseigne"); await next("Ouvrir ma pâtisserie");
  await said("Ma grand-mère serait si fière"); let s = await save(); assert.equal(s.life.shop.color, 2); assert.doesNotMatch(s.life.shop.name, /[<>]/); await shot("ouverte");
  await next("Suite"); await next("Suite"); await next("On entre");
  // La première fournée, puis quatre clients.
  await said("Avant d’ouvrir"); await next("Au four"); await v("take").first().click(); await fits(); await shot("plaque"); await answer(); await next("En vitrine");
  s = await save(); assert.ok(s.life.shop.stock.croissant >= 4); assert.equal(s.history.at(-1).skill, "tables"); assert.equal(s.history.at(-1).correct, true);
  await next("J’ouvre la boutique"); await serve();
  await said("clients servis"); await fits(); await shot("bilan"); await next("Fermer la boutique");
  s = await save(); assert.equal(s.life.total, 4); assert.equal(s.rpg.coins, 11, "aucune pièce gagnée ni dépensée"); assert.ok(s.life.met.length >= 4); assert.ok(s.life.memo.some((m) => m.item));
  assert.ok(s.history.every((e) => e.mission.startsWith("boutique:"))); assert.equal(await page.locator(".w-purse").innerText().then((t) => /€/.test(t)), true);
  // Fermer au milieu d'une commande ne casse rien.
  await page.locator(".w-play", { hasText: "Ma boutique" }).click(); await fits(); await shot("menu"); await v("price").click(); await v("more").first().click(); await fits(); await next("C’est écrit"); assert.equal((await save()).life.shop.prices.croissant, 3);
  await v("book").click(); await fits(); await next("Retour"); await v("serve").click(); await page.keyboard.press("Escape"); await page.waitForTimeout(900); assert.equal(await page.locator(".w-tray:not([hidden])").count(), 0);
  await page.locator(".w-tour", { hasText: "Sortir" }).click();
  // Les cinq préparatifs de l'anniversaire.
  await page.locator(".w-guide:not([hidden])", { hasText: "Mila" }).click(); await said("fête surprise"); await next("Oui"); await fits(); await shot("etapes");
  await next("Lire les réponses"); await fits(); await shot("cartes");
  const total = await page.evaluate(async () => { const V = await import("./js/bourg.js"); return V.headcount(JSON.parse(localStorage.getItem("academie.save.v2")).life.party); });
  await digits(total + 1); await said("Une carte après l’autre"); await digits(total); await next("Suite");
  await next("Compter les gâteaux"); await answer(); await next("Suite");
  await next("Faire les courses"); const want = await page.evaluate(async () => { const V = await import("./js/bourg.js"); return V.groceries(JSON.parse(localStorage.getItem("academie.save.v2")).life.party).want; });
  await v("ok").click(); await said("Relis la liste"); for (const id of want) await v("take", `[data-n="${id}"]`).click(); await fits(); await shot("courses"); await v("ok").click(); await answer();
  await page.waitForTimeout(200); if (await page.locator(".village footer button", { hasText: "Suite" }).count()) await next("Suite");
  await next("Faire le grand gâteau"); await v("take").nth(2).click(); await v("next").click(); await v("take").nth(0).click(); await v("next").click(); await v("take").nth(1).click(); await v("next").click(); for (let i = 0; i < 8; i++) await v("more").click(); await fits(); await shot("gateau"); await v("next").click(); await next("Suite");
  // Elle s'arrête, revient plus tard : on reprend au même point.
  await next("Plus tard"); assert.equal((await save()).life.party.done.length, 4); await page.reload(); await garden(); await page.waitForTimeout(1400);
  await page.locator(".w-guide:not([hidden])", { hasText: "Mila" }).click(); await next("Décorer la place");
  await v("take").nth(1).click(); await shot("deco"); await v("next").click(); await v("take").nth(2).click(); await v("next").click(); await v("take").nth(1).click(); await v("next").click();
  for (const t of ["Joyeux", "anniversaire", "Luna !"]) await page.locator(".village .v-label", { hasText: t }).click(); await fits(); await next("Accrocher"); await next("Suite"); await next("À demain");
  s = await save(); assert.deepEqual(s.life.party.decor, { guirlande: 1, ballons: 2, nappe: 1 }); assert.deepEqual(s.life.party.cake, [2, 0, 1]); assert.equal(s.life.parties.length, 0, "pas de fête le jour même");
  // Le même jour, rien ne se déclenche.
  await page.reload(); await page.locator(".door-world", { hasText: "Demain, c’est la fête de Luna" }).waitFor();
  // Jour 2.
  await page.evaluate(() => sessionStorage.setItem("test.days", "1")); await page.reload();
  await page.locator(".door-world", { hasText: "C’est la fête de Luna" }).waitFor(); await garden();
  await said("pour moi"); await shot("surprise"); await next("Joyeux anniversaire"); await next("Avec tout le village"); await shot("bougies"); for (let i = 0; i < 8; i++) await v("blow").click();
  await answer(); await said("tout le monde danse"); await shot("danse"); await next("Prendre une photo"); await page.waitForTimeout(700); await fits(); await shot("photo"); await next("Continuer à danser");
  s = await save(); assert.equal(s.life.parties.length, 1); assert.deepEqual(s.life.parties[0].decor, { guirlande: 1, ballons: 2, nappe: 1 });
  await page.locator(".w-play", { hasText: "Nouvelles" }).click(); await said("Tu as servi 4 clients"); await v("album").click(); await said("Mes souvenirs de fête"); await fits(); await v("close").first().click();
  // Tout est encore là après un rechargement, et l'accueil ne réclame rien.
  await page.reload(); s = await save(); assert.equal(s.life.party.held, s.life.parties[0].day);
  assert.deepEqual(errors, []);
  console.log(`Village : boutique, clients, préparatifs et fête (${w}×${h}) OK`);
} catch (e) { if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/bourg-${w}-erreur.png` }); throw e; } finally { await browser.close(); }
