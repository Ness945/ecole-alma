// Calcul posé : additions et soustractions en colonnes, avec la vraie retenue et le vrai échange.
// Les règles sont pures ; app.js garde la partie et enregistre les réponses (docs/ACTIVITIES.md).
// Colonnes numérotées depuis la droite : 0 unités, 1 dizaines, 2 centaines.
const W = ["unité", "dizaine", "centaine"];
const D = (n, j) => Math.floor(n / 10 ** j) % 10;
const qty = (n, j) => `${n} ${W[j]}${n > 1 ? "s" : ""}`;
const list = (parts) => (parts.length > 1 ? `${parts.slice(0, -1).join(", ")} et ${parts.at(-1)}` : parts[0]);
const parts = (t) => list(t.map((n, j) => n && qty(n, j)).filter(Boolean).reverse());
const Cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

/* Calculs */
const carries = (a, b) => [1, 2, 3].filter((c) => (a % 10 ** c) + (b % 10 ** c) >= 10 ** c).length;
const breaks = (a, b) => [1, 2].some((c) => a % 10 ** c < b % 10 ** c);
// Chaque famille : bornes de a et b, puis la règle qui la distingue.
export const kinds = {
  add: { plus: true, a: [11, 88], b: [2, 88], ok: (a, b) => a + b < 100 && !carries(a, b) },
  carry: { plus: true, a: [11, 97], b: [2, 88], ok: (a, b) => a + b < 100 && carries(a, b) === 1 },
  sub: { a: [11, 99], b: [2, 98], ok: (a, b) => b < a && !breaks(a, b) },
  borrow: { a: [11, 98], b: [2, 89], ok: (a, b) => b < a && breaks(a, b) },
  add3: { plus: true, a: [101, 399], b: [12, 199], ok: (a, b) => carries(a, b) > 0 },
  sub3: { a: [110, 399], b: [12, 199], ok: (a, b) => b < a && D(a, 1) > 0 && breaks(a, b) },
  zero: { a: [100, 309], b: [2, 99], ok: (a, b) => D(a, 1) === 0 && a % 10 < b % 10 },
};
export const fits = (k, a, b) => {
  const f = Object.hasOwn(kinds, k) && kinds[k];
  return Boolean(f) && Number.isInteger(a) && Number.isInteger(b) && a >= f.a[0] && a <= f.a[1] && b >= f.b[0] && b <= f.b[1] && f.ok(a, b);
};
export const levels = [
  { name: "Additions sans retenue", ex: "34 + 25", queue: ["add", "add", "add", "add"] },
  { name: "Additions avec retenue", ex: "38 + 27", queue: [["carry", 38, 27], "carry", "carry", "carry"] },
  { name: "Soustractions simples", ex: "58 − 23", queue: ["sub", "sub", "sub", "sub"] },
  { name: "Soustractions avec échange", ex: "52 − 27", queue: [["borrow", 52, 27], "borrow", "borrow", "borrow"] },
  { name: "Avec des centaines", ex: "103 − 8", queue: [["add3", 156, 78], ["zero", 103, 8], ["zero", 204, 37], "add3", "sub3"] },
];
const EXTRAS = 3;
const between = (rng, [a, b]) => a + Math.floor(rng() * (b - a + 1));
function draw(k, queue, rng) {
  for (;;) {
    const a = between(rng, kinds[k].a), b = between(rng, kinds[k].b);
    if (fits(k, a, b) && !queue.some((x) => x.a === a && x.b === b)) return { k, a, b };
  }
}
export const plus = (x) => Boolean(kinds[x.k].plus);
export const result = (x) => (plus(x) ? x.a + x.b : x.a - x.b);
export const columns = (x) => String(x.a).length;
export const text = (x) => `${x.a} ${plus(x) ? "+" : "−"} ${x.b}`;
const skillOf = (x) => ({ add: "addition", sub: "subtract", carry: "add_carry", add3: "add_carry" })[x.k] ?? "sub_borrow";
// La retenue qui arrive dans la colonne j.
export const carryIn = (x, j) => (plus(x) && (x.a % 10 ** j) + (x.b % 10 ** j) >= 10 ** j ? 1 : 0);

/* Partie */
export const now = (g) => g.queue[g.i];
export const total = (g) => {
  const x = now(g);
  return plus(x) ? D(x.a, g.c) + D(x.b, g.c) + carryIn(x, g.c) : g.t[g.c] - D(x.b, g.c);
};
// Manque-t-il des unités (ou des dizaines) dans la colonne en cours ?
export const lacking = (g) => !plus(now(g)) && g.phase === "col" && g.t[g.c] < D(now(g).b, g.c);
export const tiles = (g) => (g.phase === "align" ? String(now(g).b) : g.phase === "carry" ? String(total(g)) : "");
export function newGame(level, rng = Math.random) {
  if (!levels[level]) return null;
  const queue = levels[level].queue.map((q) => (Array.isArray(q) ? { k: q[0], a: q[1], b: q[2] } : q));
  const known = queue.filter((q) => q.k);
  for (const [i, q] of queue.entries()) if (!q.k) known.push((queue[i] = draw(q, known, rng)));
  return deal({ level, queue, i: 0, clean: 0, finished: false });
}
function deal(g) {
  const x = now(g);
  Object.assign(g, { phase: "align", c: 0, t: [0, 1, 2].slice(0, columns(x)).map((j) => D(x.a, j)), bad: false, help: 0, sent: false, more: false });
  return step(g);
}
// Une étape neuve : rien de posé, aucun essai, aucun indice.
function step(g, phase = g.phase, msg = "") {
  Object.assign(g, { phase, tries: 0, hint: 0, draft: "", trade: null, msg });
  g.put = phase === "align" ? g.t.map(() => -1) : phase === "carry" ? [-1, -1] : [];
  g.sel = tiles(g).length === 1 ? 0 : -1;
  return g;
}
const entry = (g, correct, error = "", answer = String(result(now(g)))) => {
  g.sent = true;
  const x = now(g);
  return { skill: skillOf(x), correct, assisted: g.help > 0, skip: false, dimension: "production", fingerprint: `posed:${text(x)}`, error, prompt: `Calcul posé : ${text(x)}`, answer, expected: String(result(x)), hints: Math.min(g.help, 99) };
};
function advance(g, msg) {
  const x = now(g), end = columns(x);
  g.c++;
  // Plus rien à gauche : on n'écrit pas de zéro devant le nombre.
  const over = g.c === end || (!plus(x) && !(x.b >= 10 ** g.c) && !g.t.slice(g.c).some(Boolean));
  if (!over) return void step(g, "col", `${msg} Passe aux ${W[g.c]}s.`);
  g.c = end;
  step(g, "done", `${msg} ${text(x)} = ${result(x)}.`);
  if (!g.bad && !g.help) g.clean++;
  else if (!x.x && g.queue.filter((q) => q.x).length < EXTRAS) {
    g.queue.push({ ...draw(x.k, g.queue, Math.random), x: true });
    g.more = true;
  }
  return g.sent ? undefined : entry(g, true);
}
const done = (e) => ({ ...(e ? { entry: e } : {}), focus: ".posed-task" });
// Une erreur : on explique, l'enfant recommence ; au troisième essai on fait l'étape avec elle.
function miss(g, code, answer, msg) {
  g.tries++;
  g.bad = true;
  g.draft = "";
  const e = g.sent ? null : entry(g, false, code, answer);
  if (g.tries < 3) g.msg = msg;
  else reveal(g);
  return done(e);
}
function reveal(g) {
  const x = now(g), c = g.c;
  if (g.phase === "align") return void step(g, "col", `Regardons ensemble : ${x.b}, c’est ${parts([D(x.b, 0), D(x.b, 1), D(x.b, 2)])}. Chaque chiffre est dans sa colonne. Commence par les unités.`);
  if (g.phase === "carry") return void advance(g, `Regardons ensemble : j’écris ${total(g) % 10} en bas et je pose le petit 1 en haut des ${W[c + 1]}s.`);
  if (lacking(g)) return void trade(g, donor(g), "Regardons ensemble. ");
  const n = total(g);
  if (plus(x) && n > 9) return void step(g, "carry", `Regardons ensemble : cette colonne fait ${n}. À toi de ranger ses deux chiffres.`);
  advance(g, `Regardons ensemble : ${plus(x) ? `cette colonne fait ${n}` : `${g.t[c]} − ${D(x.b, c)} = ${n}`}.`);
}

/* Ranger des chiffres : aligner le second nombre, ou poser la retenue */
function pick(g, i) {
  if (!tiles(g)[i]) return {};
  g.put = g.put.map((p) => (p === i ? -1 : p));
  g.sel = i;
  g.msg = "";
  return { focus: ".posed-paper button" };
}
function place(g, c) {
  if (!tiles(g) || !(c in g.put)) return {};
  if (g.sel < 0) {
    if (g.put[c] >= 0) return pick(g, g.put[c]);
    g.msg = "Touche d’abord un chiffre, puis sa place.";
    return { focus: ".posed-tiles button" };
  }
  g.put[c] = g.sel;
  g.msg = "";
  const left = [...tiles(g)].map((_, i) => i).filter((i) => !g.put.includes(i));
  g.sel = left.length === 1 ? left[0] : -1;
  return { focus: left.length === 1 ? ".posed-paper button" : left.length ? ".posed-tiles button" : '[data-action="act-check"]' };
}
const shown = (g, c) => (g.put[c] >= 0 ? tiles(g)[g.put[c]] : "");
function checkTiles(g) {
  const x = now(g), all = tiles(g);
  if ([...all].some((_, i) => !g.put.includes(i))) {
    g.msg = "Il reste un chiffre à placer.";
    return done();
  }
  // Deux chiffres identiques peuvent échanger leur place : seule la valeur compte.
  const right = g.put.map((_, c) => shown(g, c) === (all.at(-1 - c) ?? ""));
  if (right.every(Boolean)) {
    if (g.phase === "align") return (step(g, "col", "Bien rangé ! On commence toujours par les unités."), done());
    const n = total(g);
    return done(advance(g, `Oui ! ${qty(n, g.c)}, c’est toujours ${parts(Array(g.c).fill(0).concat(n % 10, 1))}.`));
  }
  const carry = g.phase === "carry", n = total(g);
  const r = miss(g, carry ? "carry" : "alignment", carry ? "retenue mal placée" : "chiffres mal rangés",
    carry ? `Pas encore. Dans ${n}, le 1 vaut dix ${W[g.c]}s : cela fait 1 ${W[g.c + 1]}. Où vont les ${W[g.c + 1]}s ?`
      : g.tries ? `Pas encore. ${x.b}, c’est ${parts([D(x.b, 0), D(x.b, 1), D(x.b, 2)])}. Regarde le nom des colonnes.`
      : `Pas encore. Dans ${x.b}, le chiffre des unités est le dernier, à droite. Où doit-il aller ?`);
  if (r && g.tries) {
    g.put = g.put.map((p, c) => (right[c] ? p : -1));
    const left = [...all].map((_, i) => i).filter((i) => !g.put.includes(i));
    g.sel = left.length === 1 ? left[0] : -1;
  }
  return r;
}

/* L'échange : une barre devient dix cubes, une plaque devient dix barres */
const donor = (g) => g.t.findIndex((n, j) => j > g.c && n > 0);
function trade(g, j, intro = "") {
  const from = [...g.t], x = now(g);
  g.t[j]--;
  g.t[j - 1] += 10;
  step(g, "col", `${intro}1 ${W[j]} devient 10 ${W[j - 1]}s. C’est toujours ${x.a} : ${parts(g.t)}.`);
  g.trade = from;
}
function breakOne(g, j) {
  if (plus(now(g)) || g.phase !== "col" || !(j > g.c && j < g.t.length)) return {};
  const need = D(now(g).b, g.c), w = `${W[g.c]}s`;
  g.draft = "";
  if (!lacking(g)) {
    if (g.trade) g.msg = `Tu as déjà ${qty(g.t[g.c], g.c)}. Écris ce qui reste.`;
    else return miss(g, "exchange", "échange en trop", need ? `Regarde : tu as ${qty(g.t[g.c], g.c)} et tu en enlèves ${need}. En as-tu assez sans rien casser ?` : `Ici, il n’y a rien à enlever. Tu peux garder tes ${w}.`);
  } else if (!g.t[j]) g.msg = `Il n’y a pas de ${W[j]} seule à casser. Regarde plus à gauche !`;
  else if (j !== donor(g)) g.msg = `Une ${W[j]}, c’est trop gros : il te manque des ${w}. Casse quelque chose de plus petit.`;
  else trade(g, j);
  return done();
}

/* Écrire le nombre de la colonne */
function type(g, key) {
  if (g.phase !== "col") return {};
  if (key === "back") g.draft = g.draft.slice(0, -1);
  else if (/^\d$/.test(key) && g.draft.length < 2) g.draft += key;
  return done();
}
function checkNumber(g) {
  if (!g.draft) return done();
  const x = now(g), c = g.c, v = Number(g.draft), up = plus(x) ? D(x.a, c) : g.t[c], down = D(x.b, c), n = total(g), p = 10 ** c;
  if (plus(x)) {
    if (v === n) {
      if (n < 10) return done(advance(g, `Oui, ${qty(n, c)}.`));
      step(g, "carry", `Oui, ${qty(n, c)} ! Mais il n’y a de la place que pour un chiffre par case.`);
      return done();
    }
    const near = String(Math.max(0, result(x) + (v - n) * p));
    if (n > 9 && v === n - 10) return miss(g, "carry", String(result(x) - 10 * p), `${v}, c’est seulement une partie. Compte toute la colonne : tu as plus de dix ${W[c]}s.`);
    if (carryIn(x, c) && v === n - 1) return miss(g, "carry", near, "Regarde tout en haut de la colonne : le petit 1 compte aussi.");
    if (down && v === Math.abs(up - down)) return miss(g, "op", near, "Le signe + veut dire qu’on réunit. Ajoute les deux chiffres.");
    return miss(g, "calculation", near, Math.abs(v - n) === 1 ? "Tu es tout près ! Recompte doucement." : "Pas encore. Pars du plus grand chiffre, puis avance un par un.");
  }
  const rest = g.t.reduce((s, m, j) => s + (j > c ? (m - D(x.b, j)) * 10 ** j : 0), 0) + (result(x) % p);
  if (lacking(g)) {
    // Trouvé de tête sans montrer l'échange : une seule remarque, sans compter d'erreur.
    // À l'envers : 7 − 2 au lieu de 2 − 7.
    if (v === down - up) return miss(g, "borrow", String(Math.max(0, rest + v * p)), `Attention au sens : ${down} − ${up}, c’est à l’envers. Tu pars de ${up} et tu veux en enlever ${down}. ${g.tries ? "Il en manque : casse ce qu’il faut pour en avoir plus." : "En as-tu assez ?"}`);
    if (v === up + 10 - down && !g.tries) return (g.tries++, (g.draft = ""), (g.msg = `Tu as de l’idée ! Mais avec ${qty(up, c)}, on ne peut pas en enlever ${down}. Montre d’abord comment tu en obtiens plus.`), done());
    return miss(g, v === up + down ? "op" : "borrow", String(Math.max(0, rest + v * p)), g.tries ? `Tu as ${qty(up, c)}. Pour en enlever ${down}, il en manque : casse ce qu’il faut.` : `Pas encore. Tu as ${qty(up, c)} et tu dois en enlever ${down}. En as-tu assez ?`);
  }
  if (v === n) return done(advance(g, n ? `Oui, il reste ${qty(n, c)}.` : `Oui, il ne reste aucune ${W[c]}.`));
  const near = String(Math.max(0, rest + v * p));
  if (down && v === up + down) return miss(g, "op", near, "Le signe − veut dire qu’on enlève.");
  if (up < D(x.a, c) && v === D(x.a, c) - down) return miss(g, "borrow", near, `Tu as cassé une ${W[c]} : il en reste ${up}, plus ${D(x.a, c)}.`);
  if (up > 9 && v === Math.abs(up - 10 - down)) return miss(g, "borrow", near, `Tu as maintenant ${qty(up, c)}. Compte aussi celles de l’échange.`);
  return miss(g, "calculation", near, Math.abs(v - n) === 1 ? "Tu es tout près ! Recompte doucement." : `Pas encore. Pars de ${up} et recule de ${down}.`);
}

/* Trois paliers d'indices, sans jamais dire la réponse ni si un échange est utile */
export function hints(g) {
  const x = now(g), c = g.c, w = W[c], down = D(x.b, c);
  if (g.phase === "align")
    return [x.b < 10 ? `${x.b}, est-ce ${x.b} petits cubes ou ${x.b} barres de dix ?` : `Lis ${x.b}. Que compte son dernier chiffre, à droite ?`, "Les unités vont sous les unités. Les dizaines vont sous les dizaines.", "Commence par la colonne des unités, tout à droite. Lis le nombre en partant de la droite."];
  if (g.phase === "carry") return ["Dans chaque case, il n’y a de la place que pour un seul chiffre.", `Dans ${total(g)}, quel chiffre compte les paquets de dix ?`, `Dix ${w}s font 1 ${W[c + 1]}. Elle rejoint les autres ${W[c + 1]}s, en haut de leur colonne.`];
  if (plus(x)) {
    const top = Math.max(D(x.a, c), down), low = Math.min(D(x.a, c), down);
    return ["Compte tout ce qui est dans la colonne claire, de haut en bas.", !low ? "Zéro ne change rien au nombre." : top + low > 10 ? `Va d’abord jusqu’à 10 : ${top} et combien font 10 ? Ajoute ensuite le reste.` : `Pars de ${top}, puis avance de ${low}.`, "Compte le dessin de la colonne, un par un, avec ton doigt."];
  }
  if (g.trade && !lacking(g)) return [`Tu as maintenant ${qty(g.t[c], c)}. Enlèves-en ${down}.`, g.t[c] > 10 ? `Enlève d’abord ${g.t[c] - 10} pour arriver à 10. Enlève ensuite le reste.` : `De ${down}, combien faut-il pour aller jusqu’à 10 ?`, "Compte le dessin de la colonne : cache avec ton doigt ce que tu enlèves."];
  return [down ? `Regarde le dessin : tu as ${qty(g.t[c], c)}. Peux-tu en enlever ${down} ?` : "Il n’y a rien à enlever dans cette colonne.", c + 1 < g.t.length ? "S’il y en a assez, écris ce qui reste. S’il en manque, casse quelque chose plus à gauche." : down ? `Pars de ${g.t[c]} et recule de ${down}.` : `Tu gardes toutes tes ${w}s.`, "Pose ton doigt sur chaque dessin à enlever. Regarde s’il y en a jusqu’au bout."];
}
function hint(g) {
  if (g.phase === "done") return {};
  if (g.hint < 3) (g.hint++, g.help++);
  g.msg = hints(g)[g.hint - 1];
  return done();
}
function next(g) {
  if (g.phase !== "done") return {};
  if (g.i + 1 === g.queue.length) g.finished = true;
  else (g.i++, deal(g));
  return done();
}
const check = (g) => (g.phase === "done" ? next(g) : g.phase === "col" ? checkNumber(g) : checkTiles(g));
function act(g, name, data = {}) {
  if (name === "pick") return pick(g, Number(data.i));
  if (name === "place") return place(g, Number(data.c));
  if (name === "key") return type(g, data.key);
  if (name === "break") return breakOne(g, Number(data.c));
  if (name === "check") return check(g);
  if (name === "hint") return hint(g);
  if (name === "next") return next(g);
  return {};
}
// Clavier : chiffres, Retour arrière, Entrée ; U, D, C pour une colonne ; ↑ et ↓ pour la retenue.
function key(g, k) {
  if (k === "Enter") return check(g);
  const col = "udc".indexOf(k.toLowerCase());
  if (g.phase === "col") {
    if (/^\d$/.test(k)) return type(g, k);
    if (k === "Backspace") return type(g, "back");
    return k.length === 1 && col > g.c && col < g.t.length && !plus(now(g)) ? breakOne(g, col) : null;
  }
  if (!tiles(g)) return null;
  let r = null;
  if (/^\d$/.test(k)) {
    const all = [...tiles(g)], free = all.findIndex((d, i) => d === k && !g.put.includes(i)), i = free < 0 ? all.indexOf(k) : free;
    if (i >= 0) r = pick(g, i);
  } else if (k === "Backspace") {
    g.put = g.put.map(() => -1);
    g.sel = tiles(g).length === 1 ? 0 : -1;
    r = {};
  } else if (g.phase === "align" && k.length === 1 && col >= 0 && col < g.t.length) r = place(g, col);
  else if (g.phase === "carry" && ["ArrowDown", "ArrowUp"].includes(k)) r = place(g, k === "ArrowUp" ? 1 : 0);
  // Au clavier, le repère reste sur la consigne : « Entrée » valide toujours.
  return r && done();
}

/* Reprise : on recalcule tout ce qui peut l'être */
const int = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;
function valid(g) {
  if (!g || !int(g.level, 0, levels.length - 1) || !Array.isArray(g.queue)) return false;
  const base = levels[g.level].queue, q = g.queue;
  if (!int(q.length, base.length, base.length + EXTRAS) || !q.every((x, i) => x && fits(x.k, x.a, x.b) && (i < base.length ? x.x === undefined && x.k === (Array.isArray(base[i]) ? base[i][0] : base[i]) : x.x === true && base.flat().includes(x.k)))) return false;
  if (!int(g.i, 0, q.length - 1) || !int(g.clean, 0, g.i + 1) || typeof g.finished !== "boolean") return false;
  const x = now(g), n = columns(x), digits = (t) => Array.isArray(t) && t.length === n && t.every((d) => int(d, 0, 19)) && t.reduce((s, d, j) => s + d * 10 ** j, 0) === x.a;
  if (!["align", "col", "carry", "done"].includes(g.phase) || !(g.phase === "done" ? g.c === n : int(g.c, 0, g.phase === "align" ? 0 : n - 1))) return false;
  if (!digits(g.t) || (plus(x) && g.t.some((d) => d > 9)) || (g.trade !== null && !digits(g.trade))) return false;
  if (!plus(x) && !g.t.every((d, j) => j >= g.c || d - D(x.b, j) === D(result(x), j))) return false;
  if (g.phase === "carry" && !(plus(x) && total(g) > 9 && g.c < n - 1)) return false;
  const all = tiles(g), size = g.phase === "align" ? n : g.phase === "carry" ? 2 : 0;
  if (!Array.isArray(g.put) || g.put.length !== size || !g.put.every((p) => int(p, -1, all.length - 1)) || !int(g.sel, -1, all.length - 1)) return false;
  const used = g.put.filter((p) => p >= 0);
  if (new Set(used).size !== used.length || used.includes(g.sel)) return false;
  return int(g.tries, 0, 2) && int(g.hint, 0, 3) && int(g.help, 0, 200) && [g.bad, g.sent, g.more].every((v) => typeof v === "boolean") && typeof g.msg === "string" && g.msg.length <= 400 && typeof g.draft === "string" && /^\d{0,2}$/.test(g.draft);
}

/* Matériel de base dix */
const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const b = (label, action, attr = "", cls = "") => `<button type="button" class="${cls}" data-action="act-${action}" ${attr}>${label}</button>`;
const LINES = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `M0 ${i * 10}H10`).join("");
const GRID = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `M0 ${i * 10}H100M${i * 10} 0V100`).join("");
const PIECE = [
  '<rect width="11" height="11" rx="2"/>',
  `<rect width="10" height="100" rx="2"/><path d="${LINES}"/>`,
  `<rect width="100" height="100" rx="3"/><path d="${GRID}"/>`,
];
const spot = (j, i) => (j === 0 ? [(i % 5) * 15, Math.floor(i / 5) * 15 + (i > 9 ? 7 : 0)] : j === 1 ? [(i % 10) * 13, Math.floor(i / 10) * 108] : [i * 9, i * 7]);
// groups : [[combien, classe], …] ; les pièces se suivent dans l'ordre.
function pieces(j, groups) {
  let i = 0, out = "", w = [71, 0, 0][j], h = 0;
  for (const [n, cls] of groups)
    for (let k = 0; k < n; k++, i++) {
      const [x, y] = spot(j, i);
      w = Math.max(w, x + [11, 10, 100][j]);
      h = Math.max(h, y + [11, 100, 100][j]);
      out += `<g class="${cls}" transform="translate(${x} ${y})">${PIECE[j]}${cls === "gone" ? `<path class="cross" d="${["M0 0L11 11M11 0L0 11", "M-1 30L11 70M11 30L-1 70", "M10 10L90 90M90 10L10 90"][j]}"/>` : ""}</g>`;
    }
  return i ? `<svg style="--w:${w + 4}" viewBox="-2 -2 ${w + 4} ${h + 4}" aria-hidden="true">${out}</svg>` : '<span class="posed-none" aria-hidden="true">rien</span>';
}
const mini = (t) => `<span class="posed-mini">${t.map((n, j) => (n ? pieces(j, [[n, `c${j}`]]) : "")).reverse().join("")}</span>`;
function zone(g, j) {
  const x = now(g), solved = j < g.c, need = D(x.b, j), cls = `c${j}`;
  let groups, label;
  if (plus(x)) {
    const up = D(x.a, j), one = carryIn(x, j) && j <= g.c, n = up + need + carryIn(x, j);
    if (solved) (groups = [[n % 10, cls]], label = qty(n % 10, j));
    else if (g.phase === "carry" && j === g.c) (groups = [[10, "pack"], [n - 10, cls]], label = `${n} ${W[j]}s`);
    else (groups = [[up, cls], [need, "second"], [one ? 1 : 0, "new"]], label = list([up, need, one ? 1 : 0].filter((v, i) => v || i < 1)) + ` ${W[j]}${up + need + one > 1 ? "s" : ""}`);
  } else {
    const extra = g.trade && g.t[j] > g.trade[j] ? 10 : 0;
    groups = solved ? [[g.t[j] - need, cls], [need, "gone"]] : [[g.t[j] - extra, cls], [extra, "new"]];
    label = solved ? `reste ${g.t[j] - need}` : qty(g.t[j], j);
  }
  const inner = `<b>${label}</b>${pieces(j, groups)}`, on = j === g.c && g.phase !== "done" ? "active" : "";
  return !plus(x) && g.phase === "col" && j > g.c ? b(`${inner}<i>🔨 Casser 1 ${W[j]}</i>`, "break", `data-c="${j}"`, `posed-zone ${on}`) : `<div class="posed-zone ${on}">${inner}</div>`;
}
function board(g) {
  const x = now(g), all = g.t.map((_, j) => zone(g, j)).reverse().join("");
  const before = g.trade ? `<div class="posed-before"><strong>Avant</strong>${mini(g.trade)}<span>${parts(g.trade)}</span></div><p class="posed-same"><strong>Après</strong> ${parts(g.t)}&nbsp;: toujours ${x.a}&nbsp;!</p>` : "";
  return `<div class="posed-board" role="group" aria-label="Cubes, barres de dix et plaques de cent">${before}<div class="posed-zones n${g.t.length}">${all}</div></div>`;
}

/* La feuille de calcul */
function paper(g) {
  const x = now(g), n = columns(x), js = [2, 1, 0].slice(3 - n), sign = plus(x) ? "+" : "−", align = g.phase === "align", carry = g.phase === "carry", over = g.phase === "done";
  const cell = (j, cls, html) => `<span class="${cls} ${j === g.c && !align ? "on" : ""}">${html}</span>`;
  const slot = (j, c, name, cls) => b(shown(g, c) || "", "place", `data-c="${c}" aria-label="${name}${shown(g, c) ? ` : ${shown(g, c)}` : ", case vide"}"`, `slot ${cls} ${g.sel >= 0 && !shown(g, c) ? "ready" : ""} ${j === g.c && !align ? "on" : ""}`);
  const row = (label, f) => `<span class="sign">${label}</span>${js.map(f).join("")}`;
  const head = row("", (j) => cell(j, "head", `${j === g.c && !align ? "▼ " : ""}${W[j]}s`));
  const carries = plus(x) ? row("", (j) => (carry && j === g.c + 1 ? slot(j, 1, `En haut des ${W[j]}s`, "small") : cell(j, "keep", j <= g.c && j && carryIn(x, j) ? "<b>1</b>" : ""))) : "";
  const top = row("", (j) => cell(j, "digit", g.t[j] === D(x.a, j) ? g.t[j] : `<s>${D(x.a, j)}</s><b class="${g.t[j] > 9 ? "wide" : ""}">${g.t[j]}</b>`));
  const low = row(sign, (j) => (align ? slot(j, j, `Colonne des ${W[j]}s`, "") : cell(j, "digit", x.b >= 10 ** j ? D(x.b, j) : "")));
  const r = result(x), bottom = row("", (j) => (carry && j === g.c ? slot(j, 0, `En bas des ${W[j]}s`, "") : cell(j, "digit res", j < g.c ? (over && r < 10 ** j ? "" : D(r, j)) : j === g.c && g.phase === "col" ? esc(g.draft) || "?" : "")));
  return `<div class="posed-paper n${n}" role="group" aria-label="${text(x)}, posé en colonnes">${head}${carries}${top}${low}<hr>${bottom}</div>`;
}
const pad = (g) => `<div class="play-pad" role="group" aria-label="Clavier de chiffres">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => b(n, "key", `data-key="${n}"`)).join("")}${b("⌫", "key", 'data-key="back" aria-label="Effacer"')}${b(0, "key", 'data-key="0"')}${b("OK", "check", g.draft ? "" : "disabled", "primary")}</div>`;
const tray = (g) => `<div class="posed-tiles" role="group" aria-label="Chiffres à placer">${[...tiles(g)].map((d, i) => b(d, "pick", `data-i="${i}" aria-pressed="${g.sel === i}" aria-label="Chiffre ${d}${g.put.includes(i) ? ", placé" : ""}"`, `${g.sel === i ? "picked" : ""} ${g.put.includes(i) ? "used" : ""}`)).join("")}${b("C’est rangé !", "check", [...tiles(g)].every((_, i) => g.put.includes(i)) ? "" : "disabled", "primary")}</div>`;
export function task(g) {
  const x = now(g), c = g.c, w = `${Cap(W[c] ?? "")}s`;
  if (g.phase === "align") return [`Range ${x.b} sous ${x.a}.`, x.b > 9 ? "Touche un chiffre, puis sa colonne." : "Touche la bonne colonne."];
  if (g.phase === "carry") return [`Range les deux chiffres de ${total(g)}.`, "Touche un chiffre, puis sa place."];
  if (g.phase === "done") return [`${text(x)} = ${result(x)}`, g.more ? "Bien travaillé ! Un autre calcul du même genre viendra plus tard." : g.bad || g.help ? "Bien travaillé, tu es allée jusqu’au bout !" : "Bravo, tu as réussi toute seule !"];
  if (plus(x)) return [`${w} : combien en tout ?`, "Compte toute la colonne, puis valide."];
  const down = D(x.b, c);
  return [down ? `${w} : tu en as ${g.t[c]}, tu en enlèves ${down}.` : `${w} : il n’y a rien à enlever.`, c + 1 < g.t.length && !(g.trade && !lacking(g)) ? "Écris ce qui reste. S’il en manque, fais d’abord un échange." : "Combien en reste-t-il ?"];
}
const KEYS = { align: "Au clavier : le chiffre, puis U (unités), D (dizaines) ou C (centaines), et Entrée.", carry: "Au clavier : le chiffre, puis ↑ (en haut) ou ↓ (en bas), et Entrée." };
// Espaces insécables : ni signe ni nombre seul en début de ligne.
const tidy = (t) => esc(t).replace(/ (?=[:?!;»+−=])/g, "\u00a0").replace(/(?<=[«+−=]) /g, "\u00a0");
function view(g) {
  const [say, more] = task(g), over = g.phase === "done", x = now(g);
  const keys = KEYS[g.phase] ?? (!over && !plus(x) && g.c + 1 < g.t.length ? `Au clavier : ${g.t.length > 2 && g.c < 1 ? "D casse une dizaine, C casse une centaine" : g.t.length > 2 ? "C casse une centaine" : "D casse une dizaine"}.` : "");
  return `<section class="posed-page"><p class="eyebrow">${levels[g.level].name} · ${g.i + 1} sur ${g.queue.length}${x.x ? " · encore un pareil" : ""}</p><div class="posed-task" tabindex="-1"><p class="play-say">${tidy(say)}</p><p>${tidy(more)}</p></div><div class="posed-work">${paper(g)}<div class="posed-side"><p class="play-feedback act-feedback" role="status">${tidy(g.msg)}</p>${g.phase === "col" ? pad(g) : over ? "" : tray(g)}</div>${g.phase === "align" ? "" : board(g)}<div class="posed-more"><div class="play-actions">${over ? b(g.i + 1 === g.queue.length ? "Terminer" : "Calcul suivant →", "next", "", "primary") : b("💡 Aide de Luna", "hint")}${b("🔊 Écouter", "listen")}</div>${keys ? `<p class="posed-keys">${keys}</p>` : ""}</div></div></section>`;
}

/* Carte et menu */
const art = () => `<svg viewBox="0 0 130 112" aria-hidden="true"><rect x="8" y="8" width="78" height="96" rx="14" fill="#fffdf6" stroke="#7b4fc9" stroke-width="4"/><rect x="50" y="14" width="28" height="84" rx="8" fill="#fff0ba"/><g fill="#2b1f45" font-family="Segoe UI, system-ui, sans-serif" font-size="27" font-weight="700" text-anchor="middle"><text x="38" y="40">3</text><text x="64" y="40">8</text><text x="38" y="66">2</text><text x="64" y="66">7</text><text x="20" y="66">+</text></g><path d="M16 73H78" stroke="#2b1f45" stroke-width="3" stroke-linecap="round"/><g stroke="#27598f" stroke-width="1.5" fill="#8fb8ea"><rect x="94" y="14" width="10" height="70" rx="2"/><rect x="107" y="14" width="10" height="70" rx="2"/><path d="M94 21h10M94 28h10M94 35h10M94 42h10M94 49h10M94 56h10M94 63h10M94 70h10M94 77h10M107 21h10M107 28h10M107 35h10M107 42h10M107 49h10M107 56h10M107 63h10M107 70h10M107 77h10"/></g><g fill="#f5b95c" stroke="#8a5a10" stroke-width="1.5"><rect x="94" y="91" width="11" height="11" rx="2"/><rect x="109" y="91" width="11" height="11" rx="2"/></g></svg>`;
export const suggested = (state) => {
  const i = levels.findIndex((_, n) => !state.completed.some((id) => id.startsWith(`act:posed:${n}:`)));
  return i < 0 ? levels.length - 1 : i;
};
function menu(state, paused) {
  const best = suggested(state);
  return `<section class="panel play-menu posed-menu"><div class="play-hero">${art()}</div><h2>Choisis ta partie</h2>${paused ? `<div class="play-actions">${b(`Reprendre : ${text(now(paused))}`, "resume", "", "primary")}</div>` : ""}<div class="play-levels">${levels.map((l, i) => b(`<strong>${l.name}</strong><span>${l.ex}</span>${i === best ? "<small>⭐ Pour toi</small>" : ""}`, "start", `data-level="${i}"`, i === best ? "suggested" : "")).join("")}</div></section>`;
}
export const posed = {
  id: "posed",
  title: "Calcul posé",
  short: "Pose tes calculs en colonnes",
  art,
  menu,
  start: (state, data) => newGame(Number(data.level)),
  act,
  key,
  view,
  valid,
  speech: (g) => [...task(g), g.msg].join(" ").replaceAll("−", "moins").replaceAll("+", "plus").replaceAll("=", "égale"),
  flag: (g) => ({ prompt: `Poser ${text(now(g))}`, expected: String(result(now(g))) }),
  rewardId: (g) => String(g.level),
  praise: (g) => (g.clean === g.queue.length ? "Tous tes calculs réussis sans aide !" : "Bravo, tu poses tes calculs !"),
};
