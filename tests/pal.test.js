// Alma devient maîtresse : mémoire de Luna, leçons au compagnon, carnet. Les réponses sont recalculées ici, sans le code des générateurs.
import test from "node:test";
import assert from "node:assert/strict";
import { fresh, record, validate, mastered } from "../frontend/js/core.js";
import { mergeStates } from "../frontend/js/sync.js";
import { families, ids, drawSheet, linesOf, reasonsOf, canon, rngOf } from "../frontend/js/pal-families.js";
import { candidate, cleanPal, explain, facts, invitation, pageOf, postpone, proposal, settlePal, whyCard } from "../frontend/js/luna-memory.js";
import { item, newLesson, palLesson } from "../frontend/js/pal-lesson.js";
import { actions, memoryFrame } from "../frontend/js/pal-scenes.js";
import { palBook, palCorner, palTeach, palTouch, resetPal } from "../frontend/js/pal-ui.js";
import { exercise } from "../frontend/js/exercises.js";
import { exampleKey } from "../frontend/js/examples.js";
import { addHomework, homeworkList, notebook } from "../frontend/js/notebook.js";
import { impose, imposedList } from "../frontend/js/imposed.js";
import { gardenHome } from "../frontend/js/garden-home.js";
import { nextStep } from "../frontend/js/learn.js";
import { validActivity } from "../frontend/js/activities.js";
import { tierFor } from "../frontend/js/progression.js";
import { friends } from "../frontend/js/village.js";
const DAY = 864e5, T0 = new Date(2026, 9, 5, 10).getTime();
const base = (xp = 12, name = "Milo") => {
  const s = fresh();
  s.village = { xp, friend: 0, color: 0, name, gifts: [], start: "", week: Array(7).fill(""), towns: Array(9).fill(0) };
  return s;
};
const say = (s, a, b, answer, at, extra = {}) => {
  s.skills.sub_borrow.status = "seen";
  record(s, "sub_borrow", { correct: answer === a - b, assisted: false, skip: false, dimension: "production", fingerprint: `sub_borrow:Combien font ${a} − ${b} ?:${a - b}`, prompt: `Combien font ${a} − ${b} ?`, answer: String(answer), expected: String(a - b), ...extra }, at);
};
// Joue comme app.js : enregistre la réponse, puis laisse le compagnon noter.
const play = (s, g, now) => (name, data) => {
  const r = palLesson.act(g, name, data) || {};
  if (r.entry) { const { skill, ...e } = r.entry; s.skills[skill].status = "seen"; record(s, skill, e, now); }
  palLesson.settle(s, g, now);
  assert.ok(palLesson.valid(JSON.parse(JSON.stringify(g))), `${g.f} ${g.phase} reste lisible`);
  assert.ok(palLesson.view(g, s).length > 100);
  return r;
};
function doMethod(g, act) {
  for (let i = 0; i < 40 && g.phase === "do"; i++) act("hint");
  if (g.phase === "result") { for (const c of item(g).answer) act("key", { key: c }); act("check"); }
}
function teach(s, id, now, seed = 5) {
  const g = palLesson.start(s, { f: id }, seed, now), act = play(s, g, now);
  assert.equal(g.mode, "lesson");
  act("choose", { i: g.bad });
  doMethod(g, act);
  act("choose", { i: reasonsOf(id, g).indexOf(item(g).why) });
  assert.equal(g.phase, "learned");
  return [g, act];
}
const solve = (g, act, value = families[g.f].make(g.next).answer) => {
  if (/^\d/.test(value)) { for (const c of value) act("key", { key: c }); return act("check"); }
  return act("check", { answer: value });
};

/* Contrôles indépendants : on relit la ligne écrite, sans regarder la réponse prévue. */
const FEM = new Set(["robe", "jupe", "veste", "cape", "botte", "ceinture", "casquette", "chaussette"]), MASC = new Set(["bonnet", "pantalon", "gilet", "gant", "sac", "foulard", "ruban", "collier"]);
const truth = {
  sub_borrow: (l) => { const [, a, b, r] = /^(\d+) − (\d+) = (\d+)$/.exec(l).map(Number); return a - b === r; },
  add_carry: (l) => { const [, a, b, r] = /^(\d+) \+ (\d+) = (\d+)$/.exec(l).map(Number); return a + b === r; },
  number: (l) => { const [, n, t, u] = /^(\d+), c’est (\d) dizaines? et (\d) unités?\.$/.exec(l).map(Number); assert.equal(/1 dizaine /.test(l), t === 1); assert.equal(/ 1 unité\./.test(l), u === 1); return t * 10 + u === n; },
  plural: (l) => /^(les|des|deux|trois|mes) [a-zé]+s$/.test(l),
  agreement: (l) => {
    const [det, noun, adj] = l.split(" "), many = det === "les", one = many ? noun.slice(0, -1) : noun;
    assert.ok(FEM.has(one) || MASC.has(one), one);
    if (!many) assert.ok(FEM.has(one));
    return ["vert", "noir", "bleu", "brun"].some((x) => adj === x + (FEM.has(one) ? "e" : "") + (many ? "s" : ""));
  },
  present_er: (l) => { const m = /^(Je|Tu|Il|Elle|Ils|Elles) ([a-z]+?)(e|es|ent) .+\.$/.exec(l); return m && m[3] === { Je: "e", Tu: "es", Il: "e", Elle: "e", Ils: "ent", Elles: "ent" }[m[1]]; },
};
test("copies : une seule ligne fausse, trois exemples différents, une seule bonne explication, sur 1 000 graines par erreur", () => {
  for (const id of ids)
    for (const code of Object.keys(families[id].codes)) {
      const variety = new Set();
      for (let seed = 0; seed < 1000; seed++) {
        const g = drawSheet(id, code, [], seed), lines = linesOf(id, g), reasons = reasonsOf(id, g), keys = [g.key, ...g.others, g.next].map((k) => canon(id, k));
        assert.equal(new Set(lines).size, 3);
        assert.deepEqual(lines.map((l) => truth[id](l)).filter((x) => !x).length, 1, lines.join(" | "));
        assert.equal(truth[id](lines[g.bad]), false);
        assert.equal(new Set(keys).size, 4, "l’essai porte sur un exemple neuf");
        assert.equal(new Set(reasons).size, 3);
        assert.equal(reasons.filter((r) => r === families[id].make(g.key, code).why).length, 1);
        assert.ok(families[id].make(g.next).prompt.length <= 140);
        variety.add(g.key);
      }
      assert.ok(variety.size >= 30, `${id}/${code} : ${variety.size}`);
    }
});
test("explications : la bonne est vraie, les deux autres sont fausses", () => {
  for (const key of families.sub_borrow.pool()) {
    const [a, b] = key.split("-").map(Number), x = families.sub_borrow.make(key, "inverse");
    assert.ok(b % 10 > a % 10, "il faut vraiment ouvrir un panier");
    assert.equal(x.why, `Il faut donner ${b % 10} pommes et je n’en ai que ${a % 10} hors des paniers : j’ouvre un panier.`);
    assert.match(x.said, new RegExp(`${Math.floor(a / 10) - 1} paniers? et ${(a % 10) + 10} pommes. J’en donne ${b}, il en reste ${a - b}\\.`));
  }
  for (const key of families.agreement.pool()) for (const code of ["fem", "plur"]) {
    const x = families.agreement.make(key, code);
    if (!x) continue;
    const fem = FEM.has(x.noun), many = x.good.startsWith("les "), right = (t) => (/féminin/.test(t) ? fem : /masculin/.test(t) ? !fem : /plusieurs/.test(t) ? many : !many);
    assert.ok(right(x.why));
    for (const w of x.notWhy) assert.ok(!right(w), `${x.good} : ${w}`);
  }
  for (const key of families.add_carry.pool()) { const [a, b] = key.split("+").map(Number); assert.ok((a % 10) + (b % 10) >= 10 && a + b < 100); }
});
test("la même graine donne la même copie ; tout déjà vu : une solution de repli, sans boucle", () => {
  assert.deepEqual(drawSheet("sub_borrow", "inverse", [], 42), drawSheet("sub_borrow", "inverse", [], 42));
  for (const id of ids) {
    const all = families[id].pool().map((k) => canon(id, k)), g = drawSheet(id, undefined, all, 3);
    assert.ok(families[id].make(g.key, g.code) && families[id].make(g.next));
    const rare = drawSheet(id, undefined, all.slice(4).filter((k) => k !== all[0]), 9);
    assert.ok(rare.key);
  }
  const r = rngOf(1);
  for (let i = 0; i < 1000; i++) { const v = r(); assert.ok(v >= 0 && v < 1); }
});
test("les exercices des missions sont reconnus, et une erreur doit coller aux valeurs", () => {
  for (const id of ids) {
    let n = 0;
    for (let seed = 0; seed < 300; seed++) {
      const q = exercise(id, seed * 7919 + 3, 2, seed % 5, false, seed % 3, {}), e = { skill: id, prompt: q.prompt, expected: q.answer, answer: q.answer, fingerprint: q.fingerprint };
      if (families[id].of(e)) n++;
      assert.deepEqual(families[id].slips(e), [], "une bonne réponse n’est jamais une erreur");
    }
    assert.ok(n > 200, `${id} : ${n} exemples reconnus`);
  }
  const sub = (p, a) => families.sub_borrow.slips({ prompt: p, answer: a });
  assert.deepEqual(sub("Combien font 42 − 18 ?", "36"), ["inverse"]);
  assert.deepEqual(sub("Combien font 42 − 18 ?", "34"), ["forget"]);
  assert.deepEqual(sub("Combien font 53 − 28 ?", "35"), ["inverse", "forget"], "deux explications possibles");
  assert.deepEqual(sub("Combien font 42 − 18 ?", "23"), []);
  assert.equal(families.sub_borrow.of({ skill: "subtract", prompt: "Combien font 48 − 12 ?" }), null, "sans échange, la leçon n’est pas concernée");
  assert.deepEqual(families.agreement.slips({ expected: "petites", answer: "petit" }), ["fem", "plur"]);
  assert.deepEqual(families.agreement.slips({ expected: "petites", answer: "petits" }), ["fem"]);
  assert.deepEqual(families.agreement.slips({ expected: "petites", answer: "petite" }), ["plur"]);
  assert.deepEqual(families.present_er.slips({ expected: "sautes", answer: "saute" }), ["ending"]);
});

test("profil vierge : une découverte neutre, sans difficulté supposée", () => {
  const s = base(), c = candidate(s, T0);
  assert.deepEqual([c.id, c.why, c.code], ["number", "new", undefined]);
  assert.match(whyCard(s, T0), /Aucune réponse récente.*sans supposer de difficulté/);
  assert.match(gardenHome(s), /Milo a besoin de toi pour construire sa tour/);
});
test("une erreur, deux erreurs semblables, puis deux réussites : la proposition et la carte du parent suivent les faits", () => {
  const s = base();
  say(s, 42, 18, 36, T0);
  assert.equal(facts(s, "sub_borrow", T0).confusion, null, "un seul échec ne prouve rien");
  assert.match(whyCard(s, T0), /Aucune erreur ne se répète/);
  assert.notEqual(candidate(s, T0).why, "confusion");
  say(s, 42, 18, 36, T0 + 1000);
  assert.equal(facts(s, "sub_borrow", T0 + 2000).confusion, null, "deux fois le même exemple ne compte qu’une fois");
  say(s, 71, 34, 43, T0 + 3000);
  const f = facts(s, "sub_borrow", T0 + 4000);
  assert.deepEqual([f.confusion.code, f.confusion.count, f.examples], ["inverse", 2, 2]);
  assert.deepEqual(candidate(s, T0 + 4000), { id: "sub_borrow", mode: "lesson", why: "confusion", code: "inverse" });
  assert.match(whyCard(s, T0 + 4000), /Sur 2 exemples différents.*0 réussite écrite sans aide.*3 erreurs.*sur 2 exemples différents : elle a inversé les unités/s);
  assert.equal(nextStep(s, T0 + 4000).kind, "pal");
  say(s, 63, 27, 36, T0 + 5000);
  assert.equal(candidate(s, T0 + 6000).why, "confusion");
  assert.match(whyCard(s, T0 + 6000), /Depuis, 1 nouvel exemple réussi sans aide/);
  say(s, 63, 27, 36, T0 + 6000);
  assert.equal(facts(s, "sub_borrow", T0 + 7000).since, 1, "répéter le même exemple ne suffit pas");
  say(s, 84, 38, 46, T0 + 8000);
  assert.equal(facts(s, "sub_borrow", T0 + 9000).confusion.settled, true);
  assert.equal(candidate(s, T0 + 9000).why, "strengthen", "une réussite à consolider");
  assert.doesNotMatch(gardenHome(s) + whyCard(s, T0 + 9000), /toujours cette erreur/);
});
test("temps, pause et « Je ne sais pas » ne créent pas de difficulté ; deux explications possibles non plus", () => {
  const s = base();
  for (const [i, [a, b]] of [[42, 18], [71, 34], [63, 27]].entries()) say(s, a, b, "", T0 + i * 1000, { correct: false, skip: true, ms: 500000 });
  assert.equal(facts(s, "sub_borrow", T0 + DAY).confusion, null);
  const t = base();
  say(t, 53, 28, 35, T0);
  say(t, 64, 29, 45, T0 + 1000);
  const f = facts(t, "sub_borrow", T0 + DAY);
  assert.deepEqual([f.confusion, f.unclear], [null, 2]);
  assert.match(whyCard(t, T0 + DAY), /révision générale/);
});
test("doublons de synchronisation : une réponse reçue deux fois ne compte qu’une fois", () => {
  const s = base();
  say(s, 42, 18, 36, T0);
  s.history.push(structuredClone(s.history[0]));
  assert.equal(facts(s, "sub_borrow", T0 + 1).tries, 1);
});

for (const id of ids)
  test(`leçon complète : ${families[id].title}`, () => {
    const s = base(), before = s.history.length, [g, act] = teach(s, id, T0);
    assert.equal(s.history.length, before + 1, "une leçon n’est qu’une ligne, pas trois exercices");
    const e = s.history.at(-1);
    assert.deepEqual([e.assisted, e.dimension, e.teach.why, e.teach.said], [true, "recognition", 0, false]);
    assert.equal(pageOf(s, id).ex, g.key);
    assert.equal(pageOf(s, id).kept, undefined);
    assert.match(palBook(s), /Tu me l’as appris le/);
    assert.doesNotMatch(palBook(s), /toute seule le/);
    assert.equal(palCorner(s), "", "pas de capacité avant le rappel");
    act("choose", { i: 0 });
    act("adult");
    assert.equal(s.history.length, before + 1, "un double geste n’ajoute rien");
    act("try");
    const shown = palLesson.view(g, s).split('class="play-actions"')[0].replace(/<form.*?<\/form>/s, ""), x = families[id].make(g.next);
    if (id !== "number") assert.ok(!shown.includes(x.good) && !shown.includes(`>${x.answer}<`), "la réponse n’est pas affichée");
    solve(g, act);
    assert.equal(g.phase, "after");
    const t = s.history.at(-1);
    assert.deepEqual([t.correct, t.assisted, t.dimension], [true, false, "production"]);
    assert.equal(s.history.length, before + 2);
    assert.equal(act("finish", { to: "pal-book" }).go, "pal-book");
    assert.equal(pageOf(s, id).kept, undefined, "réussir le jour même ne confirme pas la mémoire");
    // Trois jours plus tard, un exemple neuf, sans méthode.
    const later = T0 + 3 * DAY, c = palLesson.start(s, { f: id }, 77, later);
    assert.equal(c.mode, "check");
    assert.ok(![g.key, g.next, ...g.others].slice(0, 2).map((k) => canon(id, k)).includes(canon(id, c.next)));
    const view = palLesson.view(c, s), y = families[id].make(c.next);
    assert.ok(!view.includes(y.why) && !view.includes(y.said) && !/pal-frame|pal-stock/.test(view), "aucune méthode avant l’essai");
    assert.ok(!palLesson.speech(c).split(/[ .,»]+/).includes(y.answer) || id === "number");
    solve(c, play(s, c, later));
    assert.equal(c.phase, "power");
    assert.equal(pageOf(s, id).kept, later);
    resetPal();
    const still = palCorner(s);
    palTouch("power", id);
    assert.notEqual(palCorner(s), still, "une capacité rejouable");
    assert.match(palBook(s), /Tu l’as retrouvé toute seule/);
    for (let i = 0; i < 3; i++) assert.match(memoryFrame(id, g.key, i), /role="img" aria-label="[^"]+"/);
  });

test("avant trois jours : la capacité attend ; deux semaines d’absence : un seul rappel, rien de perdu", () => {
  const s = base();
  teach(s, "sub_borrow", T0);
  say(s, 91, 45, 46, T0 + 3 * DAY - 1000);
  settlePal(s);
  assert.equal(pageOf(s, "sub_borrow").kept, undefined);
  assert.equal(palLesson.start(s, { f: "sub_borrow" }, 1, T0 + 2 * DAY).mode, "lesson");
  const back = T0 + 14 * DAY, c = proposal(s, back);
  assert.deepEqual([c.id, c.mode], ["sub_borrow", "check"]);
  assert.equal(nextStep(s, back).kind, "pal");
  assert.equal((gardenHome(s).match(/garden-next/g) ?? []).length <= 1, true);
  assert.equal(s.village.xp >= 12, true);
  assert.match(explain(s, back).next, /maintenant/);
});
test("indice, élimination, réponse montrée ou « Je ne sais pas » : jamais de validation autonome, même récompense", () => {
  for (const how of ["hint", "wrong", "unsure"]) {
    const s = base(), [g] = teach(s, "sub_borrow", T0), now = T0 + 4 * DAY, c = palLesson.start(s, { f: "sub_borrow" }, 12, now), act = play(s, c, now);
    if (how === "hint") (act("hint"), solve(c, act));
    if (how === "wrong") solve(c, act, "99");
    if (how === "unsure") act("unsure");
    if (how !== "hint") {
      assert.equal(c.phase, "do");
      assert.match(c.msg, /Ce n’est pas grave/);
      doMethod(c, act);
    }
    assert.equal(c.phase, "learned", how);
    assert.equal(pageOf(s, "sub_borrow").kept, undefined, how);
    assert.equal(pageOf(s, "sub_borrow").at, now, "un nouveau rendez-vous, dans trois jours");
    assert.equal(s.history.length, 2, "une leçon, un essai");
    assert.equal(act("finish", {}).go, "kingdom");
    assert.equal(palLesson.rewardId(c), palLesson.rewardId(g));
    // La même question, refaite plus tard, ne prouve rien non plus.
    const [a, b] = c.next.split("-").map(Number);
    say(s, a, b, a - b, now + 4 * DAY);
    settlePal(s);
    assert.equal(pageOf(s, "sub_borrow").kept, undefined, "exemple déjà vu");
    say(s, 91, 22 + 1, 68, now + 4 * DAY + 1000, { dimension: "recognition" });
    settlePal(s);
    assert.equal(pageOf(s, "sub_borrow").kept, undefined, "choisir parmi plusieurs ne suffit pas");
  }
});
test("n’importe quel jeu peut confirmer : pas de second calendrier", () => {
  const s = base();
  teach(s, "sub_borrow", T0);
  say(s, 81, 47, 34, T0 + 5 * DAY);
  settlePal(s);
  assert.equal(pageOf(s, "sub_borrow").kept, T0 + 5 * DAY);
  assert.notEqual(candidate(s, T0 + 5 * DAY)?.mode, "check");
});
test("rechute après confirmation : une proposition, et la capacité reste", () => {
  const s = base();
  teach(s, "sub_borrow", T0);
  say(s, 81, 47, 34, T0 + 4 * DAY);
  settlePal(s);
  say(s, 42, 18, 36, T0 + 9 * DAY);
  say(s, 73, 26, 53, T0 + 9 * DAY + 1000);
  assert.equal(candidate(s, T0 + 9 * DAY + 2000).why, "confusion");
  assert.equal(pageOf(s, "sub_borrow").kept, T0 + 4 * DAY);
  assert.match(palCorner(s), /Le panier de pommes/);
  const [, ] = teach(s, "sub_borrow", T0 + 10 * DAY);
  assert.equal(pageOf(s, "sub_borrow").kept, T0 + 4 * DAY);
});
test("historique tronqué à 1 000 réponses : la capacité survit", () => {
  const s = base();
  teach(s, "sub_borrow", T0);
  say(s, 81, 47, 34, T0 + 4 * DAY);
  settlePal(s);
  s.skills.addition.status = "seen";
  for (let i = 0; i < 1005; i++) record(s, "addition", { correct: true, assisted: false, skip: false, dimension: "production", fingerprint: `a${i}` }, T0 + 5 * DAY + i);
  assert.ok(!s.history.some((e) => e.skill === "sub_borrow"));
  settlePal(s);
  assert.equal(pageOf(validate(s), "sub_borrow").kept, T0 + 4 * DAY);
});
test("une leçon ne déplace ni le rappel, ni le palier, ni la maîtrise, et ne termine pas un devoir", () => {
  const s = base();
  say(s, 81, 47, 34, T0 - 10 * DAY);
  addHomework(s, { skill: "sub_borrow" }, T0 - DAY);
  const { due, interval, level } = s.skills.sub_borrow, tier = tierFor(s, "sub_borrow");
  teach(s, "sub_borrow", T0);
  assert.deepEqual([s.skills.sub_borrow.due, s.skills.sub_borrow.interval, s.skills.sub_borrow.level], [due, interval, level]);
  assert.equal(tierFor(s, "sub_borrow"), tier);
  assert.equal(mastered(s.skills.sub_borrow, "sub_borrow"), false);
  assert.deepEqual([homeworkList(s)[0].good, homeworkList(s)[0].tries], [0, 0]);
});
test("priorités : thème imposé, mission en pause, devoir, exclusion et « Plus tard »", () => {
  const s = base();
  say(s, 42, 18, 36, T0);
  say(s, 71, 34, 43, T0 + 1000);
  const now = T0 + 2000;
  assert.ok(invitation(s, now));
  for (const mode of ["strict", "day"]) {
    const t = structuredClone(s);
    impose(t, { theme: "conjugation", skills: ["present_er"], goal: 3, mode }, now);
    assert.equal(proposal(t, now), null, mode);
    assert.match(gardenHome(t, true, nextStep(t, now)), /D’abord/);
    assert.match(whyCard(t, now), /thème imposé passe d’abord/);
    assert.equal(imposedList(t, now)[0].good, 0);
  }
  const h = structuredClone(s);
  addHomework(h, { skill: "addition" }, now);
  assert.equal(proposal(h, now), null);
  assert.equal(nextStep(h, now).kind, "homework");
  const p = structuredClone(s);
  p.session = { index: 0, queue: ["addition"] };
  assert.equal(proposal(p, now), null);
  const x = structuredClone(s);
  x.skills.sub_borrow.status = "not_seen";
  assert.notEqual(candidate(x, now)?.id, "sub_borrow");
  assert.equal(palLesson.start(x, { f: "sub_borrow" }, 1, now), null);
  assert.doesNotMatch(palLesson.menu(x, null), /data-f="sub_borrow"/);
  const g = palLesson.start(s, { f: "sub_borrow" }, 1, now);
  assert.equal(palLesson.allowed(x, g), false, "une partie en pause ne contourne pas l’exclusion");
  postpone(s, 1, now);
  assert.equal(proposal(s, now + 3600e3), null);
  assert.equal(proposal(s, now + DAY).id, "sub_borrow");
  postpone(s, 3, now);
  assert.match(whyCard(s, now), /Reporté au/);
  assert.equal(proposal(s, now + 2 * DAY), null);
});
test("compagnon : œuf, couronne, nom et apparence changés, anciennes sauvegardes", () => {
  const egg = base(0, "");
  assert.match(gardenHome(egg), /J’ai besoin de toi pour construire ma tour/);
  egg.village.xp = 0;
  const [g] = teach(egg, "sub_borrow", T0);
  assert.match(palLesson.view(g, egg), /assets\/luna\.png/);
  assert.equal(pageOf(egg, "sub_borrow").ex, g.key);
  const king = base(400, "Étoile <b>");
  teach(king, "plural", T0);
  king.pal.pages[0].kept = T0 + 4 * DAY;
  const page = JSON.stringify(king.pal);
  for (let i = 0; i < friends.length; i++) {
    Object.assign(king.village, { friend: i, color: i, name: `N${i}` });
    assert.equal(JSON.stringify(validate(king).pal), page);
    assert.match(palCorner(king), new RegExp(`N${i} sait le refaire`));
  }
  king.village.name = "<b>x";
  assert.doesNotMatch(palTeach(king) + palBook(king) + palCorner(king) + gardenHome(king) + whyCard(king), /<b>x/);
  const old = fresh();
  assert.equal(validate(old).pal, undefined, "une sauvegarde 0.27 ou 0.28 n’est pas modifiée");
});
test("sauvegarde : pages abîmées écartées sans perdre le reste, aller-retour identique", () => {
  const s = base();
  teach(s, "sub_borrow", T0);
  const ok = structuredClone(s.pal.pages[0]);
  assert.deepEqual(validate(JSON.parse(JSON.stringify(s))).pal, s.pal);
  s.pal.pages.push({ ...ok }, { skill: "constructor", at: 1, ex: "x" }, { skill: "plural", at: 1, ex: "les chevals" }, null, { skill: "number", at: "x", ex: "34" });
  assert.deepEqual(validate(s).pal.pages, [ok]);
  for (const bad of [null, 3, "x", { pages: 4 }, { pages: [], later: "x" }]) assert.equal(cleanPal(bad), undefined);
  s.history[0].teach = { find: "x" };
  assert.equal(validate(s).history[0].teach, undefined);
});
test("partie en pause : une position impossible est refusée", () => {
  const g = newLesson("sub_borrow", { seed: 4 }), wrap = (x) => validActivity({ id: "pal", at: 1, game: x });
  assert.ok(wrap(g));
  for (const bad of [{ f: "toString" }, { key: "42-12" }, { phase: "power2" }, { w: { open: false, t: 5, u: 3 } }, { out: [g.bad] }, { others: [1, 2] }, { code: "constructor" }]) assert.equal(wrap({ ...structuredClone(g), ...bad }), false, JSON.stringify(bad));
  assert.ok(JSON.stringify(g).length < 1500);
});
test("deux appareils : leçons réunies, capacité jamais perdue, même résultat dans les deux sens, sans doublon", () => {
  const a = base(), b = structuredClone(a);
  teach(a, "sub_borrow", T0);
  teach(b, "sub_borrow", T0 + DAY, 9);
  teach(b, "plural", T0 + 2 * DAY);
  say(a, 81, 47, 34, T0 + 3 * DAY + 5000);
  settlePal(a);
  a.modified = T0 + 5 * DAY;
  b.modified = T0 + 6 * DAY;
  const x = mergeStates(a, b), y = mergeStates(b, a);
  assert.deepEqual(x.pal, y.pal);
  assert.equal(x.pal.pages.length, 2);
  assert.equal(pageOf(x, "sub_borrow").kept, T0 + 3 * DAY + 5000);
  assert.equal(pageOf(x, "sub_borrow").at, T0 + DAY);
  assert.deepEqual(mergeStates(x, b).pal, x.pal);
  // La preuve peut naître de la réunion : leçon ici, réussite là-bas.
  const c = base(), d = structuredClone(c);
  teach(c, "sub_borrow", T0);
  say(d, 81, 47, 34, T0 + 4 * DAY);
  assert.equal(pageOf(mergeStates(c, d), "sub_borrow").kept, T0 + 4 * DAY);
});
test("cahier : à J+3, refaire l’exemple de la réparation ne suffit plus", () => {
  const s = base();
  say(s, 42, 18, 36, T0);
  say(s, 42, 18, 24, T0 + 1000);
  assert.equal(notebook(s, T0 + 2000).pages[0].good.length, 0, "la réponse venait d’être montrée");
  say(s, 63, 27, 36, T0 + 3000);
  say(s, 84, 38, 46, T0 + 4000);
  assert.deepEqual(notebook(s, T0 + 5000).repaired, ["sub_borrow"]);
  say(s, 84, 38, 46, T0 + 4 * DAY, { fingerprint: "posed:84 − 38", prompt: "Calcul posé : 84 − 38" });
  assert.deepEqual(notebook(s, T0 + 4 * DAY + 1).checks, ["sub_borrow"], "même exemple, autre jeu");
  say(s, 92, 45, 47, T0 + 4 * DAY + 1000);
  assert.deepEqual(notebook(s, T0 + 4 * DAY + 2000).kept, ["sub_borrow"]);
  assert.equal(exampleKey({ skill: "add_carry", prompt: "Combien font 38 + 27 ?" }), exampleKey({ skill: "addition", prompt: "27 + 38 = ?" }));
});
test("gestes : ouvrir un panier garde la quantité, et l’aide mène toujours au bout", () => {
  for (const key of families.sub_borrow.pool()) {
    const x = families.sub_borrow.make(key), w = actions.sub_borrow.start(), left = () => Number(/(\d+) paniers? et/.exec(actions.sub_borrow.view(x, w))?.[1] ?? 0) * 10 + Number(/et (\d+)/.exec(actions.sub_borrow.view(x, w).split("pal-count")[1].replace(/\u00a0/g, " "))[1]);
    assert.equal(left(), x.a);
    actions.sub_borrow.tap(x, w, { k: "basket" });
    assert.equal(left(), x.a, "toujours la même quantité");
    let r;
    for (let i = 0; i < 30 && !r?.done; i++) r = actions.sub_borrow.help(x, w);
    assert.ok(r.done);
    assert.equal(left(), x.a - x.b);
  }
});
test("après plusieurs erreurs, Luna montre calmement et la leçon continue", () => {
  const s = base(), g = palLesson.start(s, { f: "plural" }, 6, T0), act = play(s, g, T0);
  for (const i of [0, 1, 2]) if (i !== g.bad) act("choose", { i });
  act("choose", { i: g.bad });
  assert.equal(g.tr.find, 2);
  act("do", { i: 1 });
  act("do", { i: 0 });
  assert.match(palLesson.view(g, s), /Que faut-il ajouter/);
  act("do", { i: 0 });
  act("do", { i: 2 });
  act("do", { i: 1 });
  assert.equal(g.phase, "why");
  act("adult");
  assert.equal(s.history.at(-1).teach.said, true);
  assert.deepEqual([s.history.length, g.phase], [1, "learned"]);
  assert.doesNotMatch(palLesson.view(g, s), /entendu|écouté/);
});
