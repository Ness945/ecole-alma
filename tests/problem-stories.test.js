import test from "node:test";
import assert from "node:assert/strict";
import { activities, validActivity } from "../frontend/js/activities.js";
import { fresh, record, validate, missionDimensions } from "../frontend/js/core.js";
import { LEVELS, ROUNDS, templates, buildStory, operations, calcHelp, absurd, newStories, current, stepName, actStory, keyStory, viewStory, validStory, advised, unitOf, count, sameUnit, opLabel } from "../frontend/js/problem-stories.js";
const a = activities["problem-stories"], SEEDS = 400;
const each = (f) => { for (const id in templates) for (let s = 0; s < SEEDS; s++) f(buildStory(id, s * 7919 + 3), id, s); };
const nums = (t) => (t.match(/\d+/g) || []).map(Number);

// Réponses recalculées à partir du seul texte, sans regarder le schéma.
const SOLVE = {
  cadeau: ([p, q]) => p + q, bus: ([p, q]) => p - q, bouquet: ([p, q]) => p + q, crepes: ([p, q]) => p - q, classe: ([p, q]) => p - q, tirelire: ([p, q]) => p + q, oiseaux: ([p, q]) => p - q, etageres: ([p, q]) => p + q, ballon: ([p, q]) => p + q,
  perdu: ([p, q]) => p + q, fete: ([p, q]) => q - p, plage: ([p, q]) => q - p, chocolats: ([p, q]) => p - q, deplus: ([p, q]) => p - q, demoins: ([p, q]) => p + q, album: ([p, q]) => p + q, tours: ([p, q]) => p - q, match: ([p, q]) => p - q, rubans: ([p, q]) => p - q, manque: ([p, q]) => p - q, wagon: ([p, q]) => p + q,
  colliers: ([, p, q]) => p + q, ferme: ([p, , q]) => p - q, cinema: ([, p, q]) => p - q, lecture: ([p, , q]) => p - q, cahiers: ([, p, q]) => p + q, trains: ([, p, q]) => p - q, macarons: ([k, m]) => k * m, manege: ([, k, m]) => k * m, jetons: ([t, k]) => t / k, cerises: ([, t, k]) => t / k, roses: ([t, m]) => t / m, cantine: ([t, m]) => t / m,
  journee: ([p, q, c]) => p + q - c, arrets: ([p, q, c]) => p - q + c, librairie: ([p, q, c]) => p - q - c, sachets: ([k, m, c]) => k * m + c, collection: ([p, g]) => 2 * p + g, verger: ([p, g]) => 2 * p - g, noisettes: ([p, c, k]) => (p - c) / k, chaises: ([p, q, c]) => p - q - c, tickets: ([p, k, m]) => p - k * m,
};
test("au moins 24 modèles, quatre niveaux, structures et pièges variés", () => {
  const all = Object.values(templates);
  assert.ok(all.length >= 24);
  assert.deepEqual(Object.keys(templates).sort(), Object.keys(SOLVE).sort());
  LEVELS.forEach((_, l) => assert.ok(all.filter((m) => m.level === l).length >= 6));
  const one = Object.keys(templates).map((id) => buildStory(id, 5));
  assert.ok(one.filter((x) => x.trap).length >= 8);
  assert.ok(one.filter((x) => x.extra).length >= 6);
  const kinds = new Set(one.flatMap((x) => x.s.map((s) => s.k + s.u)));
  for (const k of ["w0", "w1", "w2", "c0", "c1", "c2", "g0", "g1", "g2"]) assert.ok(kinds.has(k), k);
});
test("réponses recalculées depuis le texte, valeurs positives, schémas cohérents", () => {
  each((x, id, seed) => {
    const where = `${id}/${seed} ${x.t.join(" ")}`, n = nums([...x.t, x.q].join(" "));
    assert.equal(x.answer, SOLVE[id](n), where);
    for (const s of x.s) {
      const [A, B, C] = s.v;
      assert.ok(s.v.every((v) => Number.isInteger(v) && v >= 2 && v <= 100), where);
      assert.equal(A, s.k === "g" ? B * C : B + C, where);
      if (s.k === "c") assert.ok(B > C);
      assert.equal(s.l.length, 3);
    }
    // Tout nombre du schéma vient du texte, du premier calcul, ou est cherché ; les intrus sont annoncés.
    const mids = x.s.map((s) => s.v[s.u]);
    x.s.forEach((s, p) => s.v.forEach((v, i) => assert.ok(i === s.u || n.includes(v) || (p === 1 && v === mids[0]), where)));
    const unused = n.filter((v) => !x.s.some((s) => s.v.includes(v)));
    assert.deepEqual(unused, x.extra ? [x.extra] : [], where);
    x.s.forEach((s, p) => {
      const given = s.v.filter((_, i) => i !== s.u);
      assert.ok(given.every((v) => x.cards[p].includes(v)) && x.cards[p].filter((c) => c === "?").length === 1);
      assert.equal(new Set(x.cards[p]).size, x.cards[p].length);
    });
    assert.equal(templates[id].skill, x.level === 3 ? "problem2" : x.s[0].k !== "g" ? "problem" : x.s[0].u ? "sharing" : "multiplication");
    assert.ok(missionDimensions(x.skill).includes(x.skill === "sharing" ? "production" : "transfer"));
  });
});
test("opérations : au moins une juste et une fausse, résultats exacts, image du mauvais calcul vraie", () => {
  const value = (o) => ({ "+": o.x + o.y, "−": o.x - o.y, "→": o.y - o.x, "×": o.x * o.y, r: o.x * o.y, p: o.x / o.y, q: o.x / o.y, "×?": o.x / o.y, "?×": o.x / o.y })[o.k];
  each((x) => x.s.forEach((s) => {
    const list = operations(s);
    assert.ok(list.some((o) => o.ok) && list.some((o) => !o.ok));
    assert.equal(new Set(list.map(opLabel)).size, list.length);
    for (const o of list) {
      assert.equal(value(o), o.val);
      assert.ok(o.val > 0);
      assert.equal(o.ok, o.val === s.v[s.u]);
      if (o.ok) {
        const h = calcHelp(o);
        assert.equal(h.length, 3);
        assert.ok(h.every((t) => !/undefined|NaN|-\d/.test(t)));
        assert.ok(nums(h[2]).includes(o.val));
        // Les deux premiers conseils ne donnent jamais le résultat.
        for (const t of h.slice(0, 2)) assert.ok(!new RegExp(`(= |en tout : |vaut )${o.val}\\b`, "i").test(t), `${opLabel(o)} : ${t}`);
      } else {
        const t = absurd(s, o);
        assert.ok(!/undefined|NaN/.test(t) && t.includes(String(o.val)));
        if (s.k !== "g") assert.ok(s.u ? o.val > s.v[0] : o.val < Math.max(s.v[1], s.v[2]));
        else if (s.u) assert.ok(o.k === "+" ? o.val > s.v[0] : o.val * s.v[3 - s.u] > s.v[0], t);
      }
    }
  }));
});
test("langue : accords, élisions, pronoms, typographie", () => {
  const FEM = ["Zoé", "Inès", "Jade", "Lina", "Élise", "Clara"], MASC = ["Tom", "Hugo", "Malo", "Sami", "Arthur", "Nino"];
  each((x, id, seed) => {
    const lines = [...x.t, x.q, x.say(x.answer), x.say(1), ...x.goals, ...(x.plans || []), ...x.s.flatMap((s) => s.l), x.trap || ""], all = lines.join(" \n "), where = `${id}/${seed} ${all}`;
    assert.ok(!/undefined|NaN|\[object|\$\{|'| {2}\S|\.\./.test(all.replace(/ \n /g, "\n")), where);
    assert.ok(!/\b(de|que|le|la|ce|se|ne) (?=[aeiouyéèêœAEIOUYÉÈ])/.test(all), "élision " + where);
    assert.ok(!/(d|qu|l)’(?![aeiouyéèêœhâAEIOUYÉÈÀ])/i.test(all), "élision en trop " + where);
    // Pluriel après tout nombre supérieur à 1, singulier après 1.
    for (const [, n, w] of [x.t.join(" "), x.q, x.say(x.answer), x.say(1)].join(" ").matchAll(/(\d+) (?!de |dans |en )([a-zàâéèêîôœç-]+)/g))
      assert.equal(/s$/.test(w), Number(n) > 1, `${n} ${w} ${where}`);
    // Une phrase commence par une majuscule et finit par un point ; la question par « ? ».
    for (const t of x.t.concat(x.say(x.answer))) assert.match(t, /^[A-ZÀÉ].*\.$/, where);
    assert.match(x.q, /^[A-Z].* \?$/);
    assert.ok(x.t.join(" ").split(/[.?] /).every((t) => t.split(" ").length <= 14), "phrase longue " + where);
    // Un seul personnage : le pronom suit le prénom.
    const story = [...x.t, x.q].join(" "), who = [...FEM, ...MASC].filter((n) => new RegExp(`(^|[ ’])${n}(?![a-z])`).test(story));
    if (who.length === 1 && !/une? |sa /.test(x.t[0].replace(who[0], ""))) {
      const own = story.replace(/reste-t-il|manque-t-il|[Ii]l (lui )?en reste|[Ii]l (lui )?reste|y a-t-il|y avait-il|[Ii]l y a/g, "");
      assert.ok(!(FEM.includes(who[0]) ? /\bil\b/i : /\belle\b/i).test(own), "pronom " + where);
    }
    assert.equal(new Set(x.goals).size, 3);
    assert.equal(new Set(x.choices).size, 3);
  });
  assert.equal(count(1, "billes"), "1 bille");
  assert.equal(count(2, "billes"), "2 billes");
  assert.equal(unitOf(0, "œufs"), "œuf");
  assert.ok(sameUnit("Bille", "billes") && sameUnit("etage", "étages") && sameUnit("€", "euros") && sameUnit("cm.", "centimètres") && !sameUnit("boîtes", "billes"));
});

// Hasard de bonne qualité pour le joueur maladroit (mulberry32).
const dice = (a) => () => {
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/* Joueurs simulés : la partie est relue depuis son JSON après chaque geste. */
const save = (g) => {
  const copy = JSON.parse(JSON.stringify(g));
  assert.ok(g.finished || validActivity({ id: "problem-stories", at: 1, game: copy }), `non valide : ${JSON.stringify(g)}`);
  if (!g.finished) {
    const html = viewStory(copy);
    assert.ok(!/undefined|NaN|\[object/.test(html), html);
    assert.ok(html.includes(current(g).q.replace(" ?", "\u00a0?")), "le problème reste visible");
  }
  return copy;
};
const right = (g) => {
  const x = current(g), st = stepName(g), p = g.step > 5 ? 1 : 0, s = x.s[p];
  if (g.solved) return ["next"];
  if (st === "read") return ["read"];
  if (st === "goal") return ["choose", { i: String(x.goals.indexOf(x.goal)) }];
  if (st === "plan") return ["choose", { i: String(x.plans.indexOf(x.plan[0])) }];
  if (st === "schema") {
    const slot = g.placed.indexOf(-1);
    if (slot < 0) return ["check"];
    return g.pick < 0 ? ["pick", { i: String(x.cards[p].indexOf(slot === s.u ? "?" : s.v[slot])) }] : ["place", { i: String(slot) }];
  }
  if (st === "op") return ["op", { i: String(x.ops[p].findIndex((o) => o.ok)) }];
  const want = String(s.v[s.u]), last = p === x.s.length - 1;
  if (g.draft !== want) return ["key", { key: want.startsWith(g.draft) ? want[g.draft.length] : "back" }];
  if (last && x.choices[g.unit] !== x.units[0]) return ["unit", { i: String(x.choices.indexOf(x.units[0])) }];
  return ["check"];
};
const play = (g, next, limit = 4000) => {
  const entries = [];
  let n = 0;
  for (; !g.finished && n < limit; n++) {
    const [name, data] = next(g), r = actStory(g, name, data) || {};
    if (r.entry) entries.push({ ...r.entry, round: g.round });
    g = save(g);
  }
  assert.ok(g.finished, `partie sans fin : ${JSON.stringify(g)}`);
  return { g, entries, n };
};
test("joueur parfait : une réussite autonome par histoire, tous niveaux", () => {
  for (let l = 0; l < 4; l++) for (let seed = 0; seed < 60; seed++) {
    const { g, entries } = play(newStories(l, seed * 3571), right);
    assert.equal(entries.length, ROUNDS);
    assert.ok(entries.every((e) => e.correct && !e.assisted && !e.error && e.prompt.length <= 140 && e.answer === e.expected));
    assert.equal(g.clean, ROUNDS);
    assert.match(a.praise(g), /sans aide/);
    assert.equal(new Set(g.list).size, ROUNDS);
  }
});
test("chaque modèle est jouable du début à la fin", () => {
  for (const id in templates) for (let seed = 0; seed < 25; seed++) play({ ...newStories(templates[id].level, seed * 977), list: [id, id, id] }, right);
});
test("joueur maladroit : la partie finit toujours, une seule entrée par histoire", () => {
  const mistakes = new Set();
  for (let l = 0; l < 4; l++) for (let seed = 0; seed < 60; seed++) {
    const r = dice(seed * 104729 + l), rnd = (n) => Math.floor(r() * n);
    const clumsy = (g) => {
      if (g.solved) return ["next"];
      if (stepName(g) === "read") return ["read"];
      const i = { i: String(rnd(5)) }, st = stepName(g);
      // Parfois un geste hors de propos, sinon un geste au hasard de l'étape.
      if (!rnd(8)) return [["next"], ["inconnu"], ["pick"], ["place", { i: "9" }], ["choose", i], ["op", i], ["key", {}], ["write"]][rnd(8)];
      if (!rnd(9)) return ["hint"];
      if (st === "goal" || st === "plan") return ["choose", i];
      if (st === "schema") return g.placed.includes(-1) ? [["pick", i], ["place", i]][rnd(2)] : ["check"];
      if (st === "op") return ["op", i];
      return [["key", { key: String(rnd(10)) }], ["unit", i], ["check"], ["answer", { text: ["12", "7 billes", "", "zzz", "40 euros"][rnd(5)] }]][rnd(4)];
    };
    const { entries } = play(newStories(l, seed * 911), clumsy, 20000);
    assert.equal(entries.length, ROUNDS);
    assert.deepEqual(entries.map((e) => e.round), [0, 1, 2]);
    for (const e of entries) if (!e.correct) (mistakes.add(e.error), assert.notEqual(e.answer, e.expected));
  }
  assert.deepEqual([...mistakes].sort(), ["calculation", "operation", "unit"]);
});
test("toujours faux : trois essais au plus par étape, puis on regarde ensemble", () => {
  const wrong = (g) => {
    const x = current(g), st = stepName(g), p = g.step > 5 ? 1 : 0, s = x.s[p], bad = (list, ok) => String(list.findIndex((v, i) => !ok(v, i)));
    if (g.solved) return ["next"];
    if (st === "read") return ["read"];
    if (st === "goal") return ["choose", { i: bad(x.goals, (v) => v === x.goal) }];
    if (st === "plan") return ["choose", { i: bad(x.plans, (v) => v === x.plan[0]) }];
    if (st === "schema") {
      const slot = g.placed.indexOf(-1);
      if (slot < 0) return ["check"];
      if (g.pick >= 0) return ["place", { i: String(slot) }];
      const free = x.cards[p].map((_, i) => i).filter((i) => !g.placed.includes(i));
      return ["pick", { i: String(free.find((i) => x.cards[p][i] !== (slot === s.u ? "?" : s.v[slot])) ?? free[0]) }];
    }
    if (st === "op") return ["op", { i: bad(x.ops[p], (o, i) => o.ok || (i === g.trial && x.ops[p].filter((q) => !q.ok).length > 1)) }];
    return ["check"];
  };
  for (let l = 0; l < 4; l++) for (let seed = 0; seed < 40; seed++) {
    let g = newStories(l, seed * 17 + 5), logged = 0;
    for (let n = 0; !g.finished; n++) {
      assert.ok(n < 400, "bloqué");
      const x = current(g), st = stepName(g);
      let [name, data] = wrong(g);
      // Un seul calcul faux, déjà essayé : on demande une aide jusqu'à voir l'étape.
      if (name === "op" && g.trial === Number(data.i)) name = "hint";
      if (st === "calc" && !g.solved) { if (!g.draft) [name, data] = ["key", { key: "9" }]; else if (g.draft.length < 3) [name, data] = ["key", { key: "9" }]; else if (g.unit < 0) [name, data] = ["unit", { i: "0" }]; if (g.step < (x.plan ? 8 : 4) && g.draft.length === 3) [name, data] = ["check"]; }
      const r = actStory(g, name, data);
      if (r.entry) (logged++, assert.equal(r.entry.correct, false));
      g = save(g);
    }
    assert.equal(logged, ROUNDS);
    assert.equal(g.clean, 0);
  }
});
const upTo = (g, step) => { while (stepName(g) !== step) actStory(g, ...right(g)); return g; };
const game = (id, seed = 11) => ({ ...newStories(templates[id].level, seed), list: [id, id, id] });
test("mauvaise opération : on voit ce que cela donne, sans la solution, puis on réessaie", () => {
  for (const id in templates) {
    const g = upTo(game(id), "op"), x = current(g), i = x.ops[0].findIndex((o) => !o.ok), o = x.ops[0][i], r = actStory(g, "op", { i });
    assert.deepEqual([r.entry.correct, r.entry.error, r.entry.skill], [false, "operation", x.skill]);
    assert.ok(g.feedback.includes(String(o.val)) && !nums(g.feedback).includes(x.s[0].v[x.s[0].u]), g.feedback);
    assert.match(viewStory(g), /ghost/);
    assert.equal(stepName(g), "op");
    while (!g.solved) assert.ok(!actStory(g, ...right(g)).entry);
  }
  const g = upTo(game("deplus"), "op"), x = current(g);
  actStory(g, "op", { i: x.ops[0].findIndex((o) => !o.ok) });
  assert.match(g.feedback, /« de plus » ne veut pas toujours dire/);
});
test("formulations équivalentes acceptées, unités au singulier ou au pluriel, unité oubliée non pénalisée", () => {
  for (const id of ["deplus", "macarons", "jetons", "roses"]) current(game(id)).ops[0].forEach((o, i) => {
    const g = upTo(game(id), "op"), r = actStory(g, "op", { i });
    assert.equal(stepName(g) === "calc", o.ok);
    assert.equal(Boolean(r.entry), !o.ok);
  });
  for (const f of [(n) => `${n} billes`, (n) => ` ${n}  Bille. `, (n) => `${n}bille`]) {
    const seed = Array.from({ length: 300 }, (_, i) => i).find((i) => current(game("deplus", i)).units[0] === "billes"), g = upTo(game("deplus", seed), "calc"), x = current(g);
    actStory(g, "write");
    const r = actStory(g, "answer", { text: f(x.answer) });
    assert.ok(g.solved && r.entry.correct && !r.entry.assisted);
  }
  const g = upTo(game("roses"), "calc"), x = current(g);
  assert.equal(actStory(g, "answer", { text: String(x.answer) }).entry, undefined);
  assert.match(g.feedback, /quoi \? Choisis/);
  assert.equal(g.slips, 0);
  const r = actStory(g, "answer", { text: `${x.answer} roses` });
  assert.deepEqual([r.entry.error, r.entry.answer], ["unit", `${x.answer} roses`]);
});
test("indices progressifs : pas de solution avant un essai, réussite notée « aidée »", () => {
  for (const id of ["cadeau", "perdu", "cerises", "journee"]) for (const st of ["goal", "schema", "op", "calc"]) {
    const g = upTo(game(id), st);
    for (let i = 0; i < 6; i++) actStory(g, "hint");
    assert.equal(stepName(g), st);
    assert.match(g.feedback, /Essaie une réponse/);
    let entry;
    while (!g.solved) entry = actStory(g, ...right(g)).entry || entry;
    assert.deepEqual([entry.correct, entry.assisted, entry.hints], [true, true, 2]);
  }
});
test("clavier, écoute, niveau conseillé, enregistrement dans la sauvegarde", () => {
  const g = newStories(0, 42);
  keyStory(g, "Enter");
  assert.equal(stepName(g), "goal");
  assert.equal(keyStory(g, "5"), null);
  upTo(g, "calc");
  assert.ok(keyStory(g, "5") && keyStory(g, "Backspace") && g.draft === "");
  assert.match(a.speech(g), /\?$/);
  assert.ok(actStory(g, "hear").say.length > 10);
  const state = fresh();
  assert.equal(advised(state), 0);
  state.skills.problem.status = "seen";
  for (const e of play(newStories(0, 7), right).entries) { const { skill, round, ...rest } = e; record(state, skill, rest); }
  assert.equal(advised(state), 1);
  state.activity = { id: "problem-stories", at: Date.now(), game: a.start(state, { level: "3" }) };
  assert.deepEqual(validate(JSON.parse(JSON.stringify(state))).activity, state.activity);
  assert.equal(a.start(state, { level: "9" }), null);
  assert.match(a.menu(state, state.activity.game), /act-resume/);
  state.skills.sharing.status = state.skills.multiplication.status = "not_seen";
  for (let s = 0; s < 60; s++) assert.ok(newStories(2, s, state).list.every((id) => templates[id].skill === "problem"));
});
test("parties abîmées refusées sans erreur", () => {
  const g = upTo(newStories(1, 9), "op");
  assert.ok(validStory(g));
  for (const bad of [{ v: 2 }, { level: 7 }, { seed: -1 }, { list: ["x", "y", "z"] }, { list: ["toString", "cadeau", "bus"] }, { round: 3 }, { step: 5 }, { step: 4 }, { placed: [0, 0, 1] }, { placed: null }, { draft: "abc" }, { unit: 3 }, { ops: [9, -1] }, { wrong: 8 }, { feedback: 3 }, { tone: "x" }, { solved: true }, { helps: 1.5 }])
    assert.equal(validActivity({ id: "problem-stories", at: 1, game: { ...g, ...bad } }), false, JSON.stringify(bad));
});
