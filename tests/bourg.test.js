// Le village : caisse, stock, souvenirs, fête du lendemain, nouvelles, sauvegarde et fusion ; commandes justes ; choix des révisions.
import test from "node:test";
import assert from "node:assert/strict";
import { fresh, dayKey, record, validate } from "../frontend/js/core.js";
import { mergeStates as merge } from "../frontend/js/sync.js";
import * as V from "../frontend/js/bourg.js";
import { order, PRODUCTS, trace, productOf } from "../frontend/js/orders.js";
import { KINDS, look, profile, nextKind, newShift, after, needsReport } from "../frontend/js/needs.js";
import { difficulty } from "../frontend/js/revision.js";
const DAY = 864e5, NOW = Date.parse("2026-12-30T12:00:00"), D = (n) => dayKey(NOW + n * DAY), copy = (x) => JSON.parse(JSON.stringify(x));
const player = (...seen) => { const s = fresh(); for (const id of seen) s.skills[id].status = "seen"; return s; };
const keeper = () => { const s = player("tables", "money"); V.openShop(s, D(0), "Au Petit Nuage", 1); return s; };
const answers = (s, id, list, at = NOW - DAY) => list.forEach((r, i) => record(s, id, { correct: true, assisted: false, skip: false, dimension: "production", fingerprint: id + i, ms: 5000, ...r }, at + i * 1000));

test("la caisse se calcule, en euros, et ne touche jamais aux pièces des missions", () => {
  const s = keeper(), coins = s.rpg.coins;
  assert.equal(V.till(s), 20);
  V.earn(s, D(0), 12); assert.equal(V.till(s), 32);
  assert.ok(V.buyGear(s, "recettes")); assert.equal(V.till(s), 8);
  assert.equal(V.buyGear(s, "recettes"), false, "jamais payé deux fois");
  assert.equal(V.buyGear(s, "four"), false, "pas assez");
  assert.equal(s.rpg.coins, coins); assert.equal(s.stars, fresh().stars);
});
test("les jours anciens sont repliés sans changer le solde", () => {
  const s = keeper();
  for (let i = 0; i < 80; i++) { V.earn(s, D(i), 5); V.spend(s, D(i), 2); }
  assert.ok(Object.keys(s.life.days).length <= 46); assert.equal(V.till(s), 20 + 80 * 3); assert.equal(s.life.total, 80);
});
test("on ne reste jamais bloqué : sans argent, la farine est offerte", () => {
  const s = keeper(); V.spend(s, D(0), 20);
  assert.equal(V.till(s), 0);
  assert.deepEqual(V.bake(s, D(0), "cookie", 6), { gift: true, stock: 6 });
  assert.equal(V.till(s), 0);
});
test("chaque équipement a une fonction", () => {
  const s = keeper(); V.earn(s, D(0), 200);
  const small = V.batch(s, 5), n = V.goods(s).length; assert.equal(V.cap(s), 12);
  for (const g of V.GEAR) assert.ok(V.buyGear(s, g.id));
  assert.ok(V.batch(s, 5).rows * V.batch(s, 5).cols > small.rows * small.cols); assert.equal(V.goods(s).length, n + 3); assert.equal(V.cap(s), 24);
  V.bake(s, D(0), "cookie", 99); assert.equal(V.stock(s, "cookie"), 24);
  assert.equal(V.sell(s, "cookie", 30), 24); assert.equal(V.stock(s, "cookie"), 0);
});
test("la fête a lieu le lendemain, pas le jour même, et attend si Alma ne revient pas", () => {
  const s = keeper(); assert.equal(V.startParty(s, D(0), 5), null, "il faut d'abord servir quelques clients");
  for (let i = 0; i < 3; i++) V.earn(s, D(0), 5);
  const p = V.startParty(s, D(0), 5); assert.equal(p.who, "luna");
  assert.equal(V.finishPrep(s, "gateau", D(0)), false, "dans l'ordre");
  for (const step of V.STEPS) { assert.equal(V.partyDay(s, D(1)), false); assert.ok(V.finishPrep(s, step.id, D(0))); }
  assert.equal(V.partyDay(s, D(0)), false); assert.equal(V.holdParty(s, D(0)), false);
  assert.equal(V.partyDay(s, D(1)), true); assert.equal(V.partyDay(s, D(9)), true, "aucune punition");
  assert.match(V.nextStep(s, D(1)).text, /fête de Luna/);
  assert.ok(V.holdParty(s, D(9))); assert.equal(V.holdParty(s, D(9)), false); assert.equal(s.life.parties.length, 1);
  assert.equal(V.partyDue(s, D(10)), null); assert.equal(V.partyDue(s, D(14)), "gaston");
  assert.match(V.news(s, D(10), dayKey).map((n) => n.title).join(), /fête magnifique/);
});
test("le nombre d'invités correspond aux cartes, et la liste des courses est sans piège caché", () => {
  for (let seed = 0; seed < 300; seed++) for (const who of V.WHO) {
    const p = { who, seed: seed * 7919 }, r = V.replies(p); assert.equal(r.length, 4); assert.ok(!r.some((x) => x.who === who)); assert.equal(V.headcount(p), 2 + r.reduce((t, x) => t + x.n, 0));
    const g = V.groceries(p); assert.equal(new Set(g.want).size, 5); assert.equal(g.shelf.length, 8); assert.doesNotMatch(g.text, /de les|du de|d’de|undefined/); for (const id of g.want) assert.ok(g.text.includes(V.groceryName(id).replace(/^(des|du|de la) /, "")));
  }
});
test("les nouvelles parlent de ce qu'Alma a vraiment fait", () => {
  const s = keeper(), text = (d) => V.news(s, d, dayKey).map((n) => n.title + n.text).join(" ");
  assert.doesNotMatch(text(D(1)), /Tu as servi/);
  V.earn(s, D(0), 7); V.taste(s, "nino", "cookie", NOW); assert.match(text(D(1)), /servi 1 client .*7 €.*Nino/);
  for (let i = 0; i < 400; i++) { const n = V.news(s, D(i), dayKey); assert.ok(n.length >= 2 && n.length <= 4); for (const x of n) assert.ok(V.VILLAGERS[x.who] && x.text); }
});
test("les habitants se souviennent, à partir du lendemain", () => {
  const s = keeper(); V.taste(s, "rose", "tartelette", NOW);
  assert.match(V.recall(s, "rose", dayKey, NOW + DAY), /Ta tartelette, hier/); assert.ok(s.life.favs.includes("rose"));
  assert.ok(V.hearTale(s, "rose", dayKey, NOW)); assert.equal(V.hearTale(s, "rose", dayKey, NOW), false, "un chapitre par jour"); assert.ok(V.hearTale(s, "rose", dayKey, NOW + DAY));
});
test("une sauvegarde abîmée ou ancienne reste lisible", () => {
  const s = keeper(); V.earn(s, D(0), 9);
  assert.deepEqual(copy(validate(copy(s)).life), copy(s.life));
  assert.equal(validate(copy(fresh())).life, undefined);
  for (const bad of [3, "x", [], null]) assert.equal(V.cleanLife(bad), undefined);
  const odd = V.cleanLife({ shop: { opened: "2026-12-30", name: "<b>Miam</b>".repeat(9), color: 88, gear: ["four", "or"], stock: { cookie: 1e9, lune: 3 } }, days: { hier: {}, "2026-12-30": { in: -4 } }, party: { who: "loup" }, memo: [{ who: "luna" }, 4], total: 1.5 });
  assert.ok(odd.shop.name.length <= 22 && !/[<>]/.test(odd.shop.name)); assert.deepEqual(odd.shop.gear, ["four"]); assert.deepEqual(odd.shop.stock, {}); assert.equal(odd.party, undefined); assert.deepEqual(odd.memo, []);
});
test("deux appareils : rien de construit ni de fêté ne se perd", () => {
  const base = keeper(); for (let i = 0; i < 3; i++) V.earn(base, D(0), 20);
  const a = copy(base), b = copy(base);
  V.buyGear(a, "four"); V.earn(a, D(1), 8); a.modified = 2000; a.life.at = 2000;
  V.restore(b, "fontaine"); V.meet(b, "gaston"); V.startParty(b, D(1), 3); V.finishPrep(b, "cartes", D(1)); b.modified = 1000; b.life.at = 1000;
  for (const m of [merge(copy(a), copy(b)), merge(copy(b), copy(a))]) { const s = m.state ?? m; assert.deepEqual(s.life.shop.gear, ["four"]); assert.deepEqual(s.life.works, ["fontaine"]); assert.ok(s.life.met.includes("gaston")); assert.equal(s.life.party.done.length, 1); assert.equal(s.life.days[D(1)].in, 8); }
  const old = copy(base); delete old.life; const kept = merge(copy(old), copy(a)); assert.equal((kept.state ?? kept).life.shop.name, "Au Petit Nuage");
});
test("toutes les commandes sont justes et à la portée du CE1", () => {
  for (const kind of [...Object.keys(KINDS), "libre"]) for (let level = 0; level < 3; level++) for (let seed = 0; seed < 400; seed++) {
    const o = order(kind, level, seed * 7919 + 3, { skill: KINDS[kind]?.skills[seed % KINDS[kind].skills.length] ?? "", goods: PRODUCTS.map((p) => p.id) });
    assert.ok(o.say && o.task && o.pay > 0); assert.doesNotMatch(o.say + o.task + (o.help ?? ""), /undefined|NaN|de éc|\b1 [a-zé]+s /);
    if (kind === "dizaines") { assert.equal(o.answer, o.a + o.b); assert.ok(o.answer < 100 && (o.a % 10) + (o.b % 10) >= 10, "avec retenue"); }
    if (kind === "echange") { assert.equal(o.answer, o.a - o.b); assert.ok(o.answer > 0 && o.a % 10 < o.b % 10, "avec échange"); }
    if (kind === "tables") { assert.equal(o.answer, o.n * o.each); assert.ok(o.n <= 9 && o.each <= 10); }
    if (kind === "monnaie") { assert.equal(o.answer, o.give - o.sum); assert.ok(o.answer > 0, JSON.stringify(o)); }
    if (kind === "partage") assert.equal(o.n * o.answer, o.total);
    if (kind === "heure") assert.ok(o.answer >= 2 && o.answer <= 25);
    if (kind === "lecture") { assert.equal(new Set(o.cakes.map(String)).size, 4); assert.ok(o.answer >= 0); }
    if (kind === "etiquettes") { assert.equal(o.trays.filter((t) => t.n === 1).length, 1); for (const t of o.trays) { assert.ok(t.options.includes(t.good)); assert.equal(new Set(t.options).size, t.options.length); assert.equal(/s$/.test(t.good.split(" ")[1]), t.n > 1); } }
  }
});
test("oublier ses retenues au magasin fait revenir les boîtes de dix", () => {
  const s = player("add_carry", "plural", "tables"); answers(s, "tables", Array(6).fill({}), NOW - 2 * DAY);
  for (const [a, b] of [[27, 15], [38, 24], [46, 27]]) { const o = { ...order("dizaines", 1, 1), a, b, answer: a + b, prompt: `${a} + ${b}`, skill: "add_carry" }; record(s, "add_carry", { ...trace(o, a + b - 10, { ms: 9000 }) }, NOW - 3600e3 + a); }
  assert.ok(difficulty(s.history, "add_carry", NOW), "l'erreur est reconnue"); assert.equal(look(s, "add_carry", NOW).why, "piege");
  assert.equal(nextKind(s, newShift(), 4, NOW).kind, "dizaines"); assert.match(needsReport(s, (id) => id, NOW)[0].name, /add_carry/);
});
test("deux difficultés de suite : un client sans calcul", () => {
  const s = player("tables", "money", "plural"), t = newShift();
  after(t, "tables", { correct: false }); after(t, "monnaie", { correct: false }); assert.equal(nextKind(s, t, 3, NOW).kind, "libre");
});
test("une notion pas encore vue en classe n'est ni demandée ni notée", () => {
  const s = player("tables"); s.skills.sharing.status = "not_seen"; assert.ok(!profile(s, NOW).some((p) => p.kind === "partage"));
  const m = profile(s, NOW).find((p) => p.kind === "monnaie"); assert.equal(m.counted, false); assert.equal(m.level, 0);
});
test("une notion oubliée revient, et l'aisance fait grandir les commandes", () => {
  const s = player("money", "clock"); answers(s, "money", [{}, {}], NOW - 12 * DAY); s.skills.money.due = NOW - DAY; assert.equal(look(s, "money", NOW).why, "oubli");
  answers(s, "clock", Array(6).fill({})); s.skills.clock.due = NOW + DAY; assert.equal(look(s, "clock", NOW).why, "aisance"); assert.ok(look(s, "clock", NOW).level >= 1);
  const u = player("clock"); answers(u, "clock", [{ confidence: "unsure" }, {}, { confidence: "unsure" }, {}]); u.skills.clock.due = NOW + DAY; assert.equal(look(u, "clock", NOW).why, "hesite");
});
test("le tour des clients varie les matières", () => {
  const s = player("tables", "money", "plural", "reading", "add_carry", "clock", "sharing");
  for (let k = 0; k < 60; k++) { const t = newShift(), seen = []; for (let i = 0; i < 8; i++) { const n = nextKind(s, t, k * 131 + i, NOW); seen.push(n); after(t, n.kind, { correct: true }); } assert.ok(new Set(seen.map((n) => n.kind)).size >= 5); assert.ok(seen.some((n) => n.field === "français") && seen.some((n) => n.field === "maths")); seen.forEach((n, i) => i && assert.notEqual(n.kind, seen[i - 1].kind)); }
});
test("chaque habitant a une histoire et un gâteau préféré différent", () => {
  assert.equal(new Set(V.WHO.map((k) => V.VILLAGERS[k].fav)).size, 6); for (const k of V.WHO) { assert.ok(productOf(V.VILLAGERS[k].fav)); assert.equal(V.VILLAGERS[k].story.length, 4); }
});
