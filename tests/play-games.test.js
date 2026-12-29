import test from "node:test";
import assert from "node:assert/strict";
import { fresh, record, validate } from "../frontend/js/core.js";
import { calculation, fits, frogAt, frogRange, giveApple, hintPlay, investigation, jump, newPlay, nextPlay, openBasket, pathText, playGames, playView, ROUNDS, say, shortPath, steps, submitPlay, suspectName, toggleSuspect, toGive, typeDigit, undoJump, useBasket } from "../frontend/js/play-games.js";
const seeded = (n) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646;
const type = (g, n) => String(n).split("").forEach((d) => typeDigit(g, d));
function serve(g) {
  let guard = 0;
  while (toGive(g) && guard++ < 200) g.units && toGive(g) < 10 || !g.tens ? giveApple(g) : useBasket(g);
  assert.equal(toGive(g), 0);
}
function play(g, good = true) {
  if (g.game === "detective") {
    const keep = good ? g.x.culprit : (g.x.culprit + 1) % g.x.suspects.length;
    g.x.suspects.forEach((_, i) => { if ((i !== keep) !== g.out.includes(i)) toggleSuspect(g, i); });
  } else if (g.game === "frog") {
    g.jumps = [];
    for (let i = 0; i < Math.floor(g.x.b / 10); i++) jump(g, 10);
    for (let i = 0; i < g.x.b % 10; i++) jump(g, 1);
    if (!good) g.jumps.pop();
  } else {
    if (!g.mental) serve(g);
    type(g, good ? g.x.r : g.x.r + 1);
  }
  return submitPlay(g);
}
test("calculs : passage de dizaine conforme au niveau, résultat et étapes exacts", () => {
  for (const minus of [true, false]) for (const big of [true, false]) for (const cross of [true, false]) {
    const rng = seeded(7 + big * 2 + cross);
    for (let i = 0; i < 800; i++) {
      const x = calculation(rng, minus, big, cross), { a, b, r } = x;
      assert.equal(r, minus ? a - b : a + b);
      assert.equal(minus ? b % 10 > a % 10 : (a % 10) + (b % 10) >= 10, cross);
      assert.equal(b > 9, big);
      for (const [, p, op, q, z] of steps(x).matchAll(/(\d+) ([−+]) (\d+) = (\d+)/g))
        assert.equal(Number(z), op === "−" ? p - q : +p + +q, steps(x));
      assert.match(steps(x), new RegExp(`= ${r}\\.$`));
      const [lo, hi] = frogRange(x);
      assert.ok(lo <= Math.min(a, r) && hi >= Math.max(a, r));
    }
  }
});
test("enquêtes : un seul coupable, chaque indice utile et bien écrit", () => {
  for (const level of [0, 1, 2]) {
    const rng = seeded(level + 11);
    for (let i = 0; i < 1500; i++) {
      const x = investigation(rng, level);
      let left = x.suspects;
      for (const c of x.clues) {
        const next = left.filter((s) => fits(c, s));
        assert.ok(next.length < left.length);
        left = next;
        assert.doesNotMatch(say(c), /undefined|de é|de une|null/);
        if (!level) assert.ok(!c.k.startsWith("not"));
      }
      assert.deepEqual(left, [x.suspects[x.culprit]]);
    }
  }
});
test("chaque jeu se termine sans aide ; la dernière partie des hérissons se fait de tête", () => {
  for (const game of Object.keys(playGames)) for (const level of [0, 1, 2]) for (let n = 1; n < 25; n++) {
    const rng = seeded(n), g = newPlay(game, level, rng);
    for (let i = 0; i < ROUNDS; i++) {
      assert.equal(g.mental, game === "hedgehogs" && i === 3);
      const e = play(g);
      assert.ok(e.correct && !e.assisted && g.solved, `${game} ${level}`);
      if (game === "hedgehogs" && i < 3) assert.equal(g.tens * 10 + g.units, g.x.r);
      if (game === "frog") assert.equal(frogAt(g), g.x.r);
      assert.doesNotMatch(playView(g), /undefined|NaN/);
      nextPlay(g, rng);
    }
    assert.ok(g.finished && g.clean === ROUNDS);
  }
});
test("erreurs : premier essai noté, réussite ensuite aidée, solution montrée au troisième", () => {
  for (const game of Object.keys(playGames)) for (let n = 1; n < 40; n++) {
    const g = newPlay(game, 1, seeded(n));
    const first = play(g, false);
    assert.ok(!first.correct && !first.assisted && g.feedback);
    const g2 = structuredClone(g), second = play(g2);
    assert.ok(second.correct && second.assisted);
    assert.equal(play(g, false), null);
    assert.equal(play(g, false), null);
    assert.ok(g.solved && g.shown && g.clean === 0);
    assert.doesNotMatch(g.feedback + first.prompt + first.expected, /undefined|NaN|null|false/);
  }
});
test("l'aide mène à la solution en trois temps, à tout moment", () => {
  for (const game of Object.keys(playGames)) for (const level of [0, 1, 2]) for (let n = 1; n < 20; n++) {
    const g = newPlay(game, level, seeded(n));
    if (game === "hedgehogs") giveApple(g);
    for (let i = 0; i < 2; i++) { hintPlay(g); assert.ok(!g.solved && g.feedback); }
    const solo = structuredClone(g);
    assert.equal(play(solo).assisted, true);
    hintPlay(g);
    assert.ok(g.solved && g.shown);
  }
});
test("les réponses entrent dans le suivi sans casser la sauvegarde", () => {
  const s = fresh();
  for (const game of Object.keys(playGames)) {
    const { skill, ...e } = play(newPlay(game, 2, seeded(5)));
    s.skills[skill].status = "seen";
    record(s, skill, e);
  }
  assert.deepEqual(validate(structuredClone(s)).history.map((e) => e.skill), ["sub_borrow", "sub_borrow", "clues"]);
});
// Relit la phrase de l'indice, sans utiliser les règles du jeu.
const WORDS = { couronne: ["head", "couronne"], "chapeau de sorcier": ["head", "sorcier"], "bonnet de marin": ["head", "marin"], écharpe: ["neck", "echarpe"], "nœud papillon": ["neck", "noeud"], lunettes: ["glasses", true] };
function reads(text, s, all) {
  const place = (sp) => { const l = all.filter((o) => o.species === sp); assert.equal(l.length, 1, `repère ambigu : ${text}`); return all.indexOf(l[0]); };
  const at = all.indexOf(s), worn = Object.entries(WORDS).filter(([, [k, v]]) => s[k] === v).map(([w]) => w), named = Object.keys(WORDS).filter((w) => text.includes(w));
  let m;
  if ((m = text.match(/^C’est un (\S+) ou un (\S+)\.$/))) return m.slice(1).includes(s.species);
  if ((m = text.match(/^Ce n’est pas un (\S+)\.$/))) return s.species !== m[1];
  if ((m = text.match(/^Son numéro est plus (grand|petit) que (\d)\.$/))) return m[1] === "grand" ? at + 1 > +m[2] : at + 1 < +m[2];
  if ((m = text.match(/^Il est (avant|après) le (\S+)\.$/))) return m[1] === "avant" ? at < place(m[2]) : at > place(m[2]);
  if (/rien sur la tête/.test(text)) return !s.head;
  if (/rien autour du cou/.test(text)) return !s.neck;
  assert.ok(named.length, text);
  if (/^Il porte /.test(text)) return named.every((w) => worn.includes(w));
  assert.match(text, /^Il (ne porte pas|n’a ni) /);
  return !named.some((w) => worn.includes(w));
}
test("enquêtes : la phrase lue seule désigne un unique suspect ; sans un indice, il en reste plusieurs", () => {
  const seen = new Set();
  for (const level of [0, 1, 2]) for (const round of [0, 1, 2, 3]) {
    const rng = seeded(level * 10 + round + 3);
    for (let i = 0; i < 1200; i++) {
      const x = investigation(rng, level, round), texts = x.clues.map(say), left = (l) => x.suspects.filter((s) => l.every((t) => reads(t, s, x.suspects)));
      assert.deepEqual(left(texts), [x.suspects[x.culprit]], texts.join(" "));
      for (const t of texts) {
        assert.ok(left(texts.filter((o) => o !== t)).length > 1, `indice inutile : ${t}`);
        assert.ok(t.split(" ").length <= 13, t);
      }
      assert.deepEqual(x.suspects.map((s) => s.n), x.suspects.map((_, k) => k + 1));
      assert.equal(new Set(x.suspects.map(suspectName)).size, x.suspects.length);
      const kinds = x.clues.map((c) => c.k), no = texts.some((t) => /\bne |n’/.test(t)), place = kinds.some((k) => ["more", "less", "before", "after"].includes(k));
      if (!level) assert.ok(!no && !place);
      if (level === 1) assert.ok(no && !place);
      if (level === 2) assert.ok(place && x.clues.length >= 3);
      if (round > 1) assert.ok(kinds.some((k) => ["both", "neither", "or"].includes(k)));
      kinds.forEach((k) => seen.add(k));
    }
  }
  assert.equal(seen.size, 12, [...seen].join());
});
test("détective : le texte dit combien il en reste, sans faux bouton", () => {
  const g = newPlay("detective", 1, seeded(4));
  assert.match(playView(g), /Il en reste encore 6\./);
  assert.doesNotMatch(playView(g), /data-action="play-check"|innocents/);
  toggleSuspect(g, 0);
  assert.match(playView(g), /Il en reste encore 5\./);
  for (let i = 1; i < 6; i++) toggleSuspect(g, i);
  assert.match(playView(g), /Touche un suspect pour le reprendre/);
  assert.equal(submitPlay(g), null);
  toggleSuspect(g, 3);
  assert.match(playView(g), /C’est lui !/);
});
test("ouvrir un panier garde le même nombre de pommes, au dessin comme dans la phrase", () => {
  let opened = 0;
  const total = (g) => { const h = playView(g); return (h.match(/class="basket"/g) || []).length * 10 + (h.match(/class="apple"/g) || []).length; };
  for (const level of [0, 1, 2]) for (let n = 1; n < 250; n++) {
    const rng = seeded(n), g = newPlay("hedgehogs", level, rng);
    assert.equal(total(g), g.x.a);
    for (let guard = 0; toGive(g) && guard < 90; guard++) {
      const before = total(g), given = g.given, tens = g.tens, move = between(rng, 0, 2);
      (move === 0 ? openBasket : move === 1 ? useBasket : giveApple)(g);
      assert.equal(total(g) + g.given, g.x.a, "aucune pomme perdue ni ajoutée");
      if (g.tens === tens || g.given !== given) continue;
      opened++;
      assert.equal(total(g), before);
      assert.match(g.feedback, new RegExp(`toujours le même nombre : ${before} pommes`));
    }
    if (!toGive(g)) assert.equal(total(g), g.x.r);
  }
  assert.ok(opened > 300);
});
const between = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
const frogOn = (a, op, b) => Object.assign(newPlay("frog", 2, seeded(1)), { x: { a, b, r: op === "+" ? a + b : a - b, op, skill: op === "+" ? "add_carry" : "sub_borrow" } });
const go = (g, list) => (list.forEach((n) => jump(g, n)), submitPlay(g));
test("grenouille : tous les chemins justes sont acceptés, puis écrits en calcul", () => {
  for (const [path, text] of [
    [[10, 10, 1, 1, 1, 1, 1, 1, 1], "38 + 20 + 7 = 65"], [[10, 10, 5, 1, 1], "38 + 20 + 5 + 2 = 65"], [[10, 10, 10, -1, -1, -1], "38 + 30 − 3 = 65"],
    [[1, 1, 10, 10, 5], "38 + 2 + 20 + 5 = 65"], [Array(27).fill(1), "38 + 27 = 65"],
  ]) {
    const g = frogOn(38, "+", 27), e = go(g, path);
    assert.ok(e.correct && !e.assisted && g.clean === 1, text);
    assert.equal(pathText(g.x, g.jumps), text);
    assert.ok(playView(g).includes(text));
    assert.equal(/un plus court/.test(playView(g)), path.length > 7, text);
    assert.doesNotMatch(playView(g), /faux|erreur/i);
  }
  const g = frogOn(52, "−", 18);
  assert.ok(go(g, [10, 10, -1, -1]).correct);
  assert.equal(pathText(g.x, g.jumps), "52 − 20 + 2 = 34");
});
test("grenouille : chemin court toujours juste et possible dans la mare ; pas de saut sans fin", () => {
  const rng = seeded(9);
  for (let i = 0; i < 3000; i++) {
    const x = calculation(rng, i % 2 === 0, i % 3 > 0, i % 5 > 2), g = frogOn(x.a, x.op, x.b);
    for (const n of shortPath(x)) { const k = g.jumps.length; jump(g, n); assert.equal(g.jumps.length, k + 1, `${x.a} ${x.op} ${x.b} : ${shortPath(x)}`); }
    assert.equal(frogAt(g), x.r);
    assert.ok(pathText(x, g.jumps).endsWith(`= ${x.r}`));
  }
  const g = frogOn(38, "+", 27);
  for (let i = 0; i < 80; i++) jump(g, i % 2 ? -1 : 1);
  assert.equal(g.jumps.length, 40);
  assert.match(g.feedback, /Que de sauts/);
  undoJump(g);
  assert.ok(g.jumps.length === 39 && !g.feedback);
  jump(g, 7);
  assert.equal(g.jumps.length, 39);
});
test("aide ou essai raté : jamais compté comme une réussite seule", () => {
  for (const game of Object.keys(playGames)) for (const level of [0, 1, 2]) for (let n = 1; n < 12; n++) {
    const helped = newPlay(game, level, seeded(n));
    hintPlay(helped);
    const e = play(helped);
    assert.ok(e.correct && e.assisted && helped.clean === 0);
    const retry = newPlay(game, level, seeded(n));
    play(retry, false);
    const f = play(retry);
    assert.ok(f.correct && f.assisted && retry.clean === 0);
    // La partie suivante repart sans aide.
    nextPlay(retry, seeded(n + 50));
    assert.equal(play(retry).assisted, false);
  }
});
