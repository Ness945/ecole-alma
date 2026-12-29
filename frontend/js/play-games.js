// Mini-jeux repris d'École Alma : hérissons et grenouille (calcul), petit détective (lecture).
// Les règles sont pures ; app.js garde la partie en cours et enregistre les réponses.
import { slipOf } from "./slips.js";
import { PLAY_DEFS, svg, G, pomme, panier, chariot, nenuphar, herisson, grenouille, compagnon } from "./play-art.js";
export const ROUNDS = 4;
export const playGames = {
  hedgehogs: {
    title: "Le goûter des hérissons",
    short: "Donne les pommes, ouvre les paniers",
    levels: ["Sans ouvrir de panier", "Ouvrir un panier", "Le grand chariot"],
  },
  frog: {
    title: "Les sauts de la grenouille",
    short: "Saute sur la ligne des nombres",
    levels: ["Petits sauts", "Sauts de 10 et de 1", "Franchir une dizaine"],
  },
  detective: {
    title: "Le petit détective",
    short: "Lis les indices, trouve qui se cache",
    levels: ["4 suspects", "6 suspects", "La file des suspects"],
  },
};
const between = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
const pick = (rng, list) => list[Math.floor(rng() * list.length)];
function shuffle(rng, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
// big : deux chiffres à enlever ou ajouter ; cross : il faut ouvrir ou former une dizaine.
export function calculation(rng, minus, big, cross) {
  for (;;) {
    const a = minus ? (big ? between(rng, 34, 89) : between(rng, 14, 62)) : between(rng, 14, 68),
      b = big ? between(rng, 12, minus ? 46 : 29) : between(rng, 3, 9),
      ua = a % 10,
      ub = b % 10,
      r = minus ? a - b : a + b;
    if (!ua || !ub || ua === ub || r < 5 || r > 98) continue;
    if ((minus ? ub > ua : ua + ub > 9) !== cross) continue;
    return { a, b, r, op: minus ? "−" : "+", skill: minus ? (cross ? "sub_borrow" : "subtract") : cross ? "add_carry" : "addition" };
  }
}
export function steps({ a, b, r, op }) {
  const sign = op === "−" ? -1 : 1;
  if (b >= 10) {
    const tens = b - (b % 10);
    return `${a} ${op} ${tens} = ${a + sign * tens}, puis ${a + sign * tens} ${op} ${b % 10} = ${r}.`;
  }
  const first = op === "−" ? a % 10 : 10 - (a % 10);
  if (first < b)
    return `${a} ${op} ${first} = ${a + sign * first}, puis ${a + sign * first} ${op} ${b - first} = ${r}.`;
  return `${a % 10} ${op} ${b} = ${(a % 10) + sign * b} pour les unités, donc ${a} ${op} ${b} = ${r}.`;
}

/* Le petit détective */
const SPECIES = ["chat", "renard", "lapin", "panda", "dragon"];
const WEAR = {
  couronne: "une couronne",
  sorcier: "un chapeau de sorcier",
  marin: "un bonnet de marin",
  echarpe: "une écharpe",
  noeud: "un nœud papillon",
};
const CASES = [
  "Qui a goûté la tarte aux fraises ?",
  "Qui a caché la clé du château ?",
  "Qui a peint la porte en rose ?",
  "Qui a emprunté le parapluie de Luna ?",
  "Qui a laissé des traces dans le jardin ?",
  "Qui a chanté toute la nuit ?",
];
// Un suspect garde son numéro (n) dans la file : les indices d'ordre et de comparaison s'en servent.
export const fits = (c, s) =>
  c.k === "or" ? c.v.includes(s.species)
  : c.k === "notSpecies" ? s.species !== c.v
  : c.k === "glasses" ? s.glasses === c.v
  : c.k === "none" ? !s[c.v]
  : c.k === "wears" ? has(s, c.v)
  : c.k === "both" ? c.v.every((v) => has(s, v))
  : c.k === "neither" ? !c.v.some((v) => has(s, v))
  : c.k === "more" ? s.n > c.v
  : c.k === "less" ? s.n < c.v
  : c.k === "before" ? s.n < c.n
  : c.k === "after" ? s.n > c.n
  : !has(s, c.v);
const has = (s, v) => (v === "lunettes" ? s.glasses : s.head === v || s.neck === v);
const NAMED = { ...WEAR, lunettes: "des lunettes" };
export const say = (c) =>
  c.k === "or" ? `C’est un ${c.v[0]} ou un ${c.v[1]}.`
  : c.k === "notSpecies" ? `Ce n’est pas un ${c.v}.`
  : c.k === "glasses" ? (c.v ? "Il porte des lunettes." : "Il ne porte pas de lunettes.")
  : c.k === "none" ? (c.v === "head" ? "Il n’a rien sur la tête." : "Il n’a rien autour du cou.")
  : c.k === "wears" ? `Il porte ${WEAR[c.v]}.`
  : c.k === "both" ? `Il porte ${NAMED[c.v[0]]} et ${NAMED[c.v[1]]}.`
  : c.k === "neither" ? `Il n’a ni ${c.v.map((v) => NAMED[v].replace(/^(une?|des) /, "")).join(", ni ")}.`
  : c.k === "more" ? `Son numéro est plus grand que ${c.v}.`
  : c.k === "less" ? `Son numéro est plus petit que ${c.v}.`
  : c.k === "before" ? `Il est avant le ${c.v}.`
  : c.k === "after" ? `Il est après le ${c.v}.`
  : `Il ne porte pas ${WEAR[c.v].replace(/^une? /, "de ").replace("de é", "d’é")}.`;
export const suspectName = (s) =>
  [s.species, s.head && WEAR[s.head], s.glasses && "des lunettes", s.neck && WEAR[s.neck]].filter(Boolean).join(", ");
const NOT = ["notSpecies", "notWears", "none", "neither"], PLACE = ["more", "less", "before", "after"];
// Ce que chaque niveau fait travailler, une nouveauté à la fois : affirmations, deux critères, « ne… pas », puis ordre et comparaison.
function wanted(level, round) {
  const no = (c) => NOT.includes(c.k) || (c.k === "glasses" && !c.v), place = (c) => PLACE.includes(c.k), two = (c) => ["both", "neither", "or"].includes(c.k);
  return level === 0 ? (round > 1 ? [two] : []) : level === 1 ? (round > 1 ? [no, two] : [no]) : round > 1 ? [no, place, two] : [place];
}
const leftWith = (suspects, clues) => suspects.filter((s) => clues.every((c) => fits(c, s)));
export function investigation(rng, level, round = 0) {
  const size = level ? 6 : 4;
  for (;;) {
    const suspects = [], seen = new Set();
    while (suspects.length < size) {
      const s = {
        species: pick(rng, SPECIES),
        head: pick(rng, [null, "couronne", "sorcier", "marin"]),
        glasses: rng() < 0.5,
        neck: pick(rng, [null, "echarpe", "noeud"]),
      }, k = JSON.stringify(s);
      if (!seen.has(k)) (seen.add(k), suspects.push({ ...s, n: suspects.length + 1 }));
    }
    const culprit = Math.floor(rng() * size), x = suspects[culprit], worn = [x.head, x.neck, x.glasses && "lunettes"].filter(Boolean);
    let pool = [
      ...(level || x.glasses ? [{ k: "glasses", v: x.glasses }] : []),
      ...(x.head ? [{ k: "wears", v: x.head }] : level ? [{ k: "none", v: "head" }] : []),
      ...(x.neck ? [{ k: "wears", v: x.neck }] : level ? [{ k: "none", v: "neck" }] : []),
      { k: "or", v: shuffle(rng, [x.species, pick(rng, SPECIES.filter((e) => e !== x.species))]) },
    ];
    if (round > 1 && worn.length > 1) pool.push({ k: "both", v: shuffle(rng, worn).slice(0, 2) });
    // « Ne… pas » et « rien » demandent une lecture plus attentive : réservés aux deux derniers niveaux.
    if (level) {
      const absent = Object.keys(WEAR).filter((v) => !worn.includes(v));
      pool.push(...SPECIES.filter((e) => e !== x.species).map((v) => ({ k: "notSpecies", v })), ...absent.map((v) => ({ k: "notWears", v })));
      if (round > 1) pool.push({ k: "neither", v: shuffle(rng, absent).slice(0, 2) });
    }
    if (level === 2) {
      // Un repère n'est donné que s'il n'y a qu'un seul animal de cette espèce dans la file.
      const marks = suspects.filter((s) => s !== x && suspects.filter((o) => o.species === s.species).length === 1);
      pool = pool.filter((c) => c.k !== "wears");
      pool.push(
        ...(x.n > 2 ? [{ k: "more", v: between(rng, 1, x.n - 1) }] : []), ...(x.n < size - 1 ? [{ k: "less", v: between(rng, x.n + 1, size) }] : []),
        ...marks.map((s) => ({ k: s.n > x.n ? "before" : "after", v: s.species, n: s.n })),
      );
    }
    let left = suspects;
    const clues = [], need = wanted(level, round), order = shuffle(rng, pool);
    // Les indices que le niveau fait travailler passent d'abord, les autres complètent.
    for (const c of [...need.map((f) => order.find(f)).filter(Boolean), ...order]) {
      const next = left.filter((s) => fits(c, s));
      if (next.length < left.length && (next.length > 1 || clues.length)) (clues.push(c), (left = next));
      if (left.length === 1) break;
    }
    if (left.length !== 1 || clues.length < (level === 2 ? 3 : 2) || clues.length > 4 || !need.every((f) => clues.some(f))) continue;
    // Chaque indice sert : si on en cache un seul, il reste plusieurs suspects.
    if (clues.some((c) => leftWith(suspects, clues.filter((o) => o !== c)).length === 1)) continue;
    return { suspects, culprit, clues: shuffle(rng, clues), title: pick(rng, CASES), skill: "clues" };
  }
}

/* Partie */
export function newPlay(game, level = 0, rng = Math.random) {
  if (!Object.hasOwn(playGames, game) || ![0, 1, 2].includes(level)) return null;
  const g = { game, level, round: 0, clean: 0, finished: false, last: "" };
  deal(g, rng);
  return g;
}
function deal(g, rng) {
  let key;
  // Jamais deux fois de suite la même question.
  do {
    g.x = g.game === "detective" ? investigation(rng, g.level, g.round)
      : g.game === "frog" ? calculation(rng, g.round % 2 === 0, g.level > 0, g.level === 2)
      : calculation(rng, true, g.level === 2, g.level > 0);
    key = JSON.stringify(g.x);
  } while (key === g.last);
  g.last = key;
  Object.assign(g, {
    solved: false, shown: false, wrong: 0, hints: 0, feedback: "", draft: "", count: false,
    tens: Math.floor(g.x.a / 10), units: g.x.a % 10, given: 0, jumps: [], out: [], clue: -1,
    // Trois réussites sans aide avec les pommes : la dernière se fait de tête.
    mental: g.game === "hedgehogs" && g.round === ROUNDS - 1 && g.clean === ROUNDS - 1,
  });
  if (!g.round && g.game === "hedgehogs") g.feedback = "Touche une pomme ou un panier pour les donner.";
  if (!g.round && g.game === "frog") g.feedback = "Choisis tes sauts. Tu peux dépasser, puis revenir.";
}
export function nextPlay(g, rng = Math.random) {
  if (!g.solved || g.finished) return;
  if (++g.round === ROUNDS) return void (g.finished = true);
  deal(g, rng);
}
const plural = (n, word) => `${n} ${word}${n > 1 ? "s" : ""}`;
export const toGive = (g) => g.x.b - g.given;
export function openBasket(g) {
  if (g.solved || !g.tens || !toGive(g)) return;
  if (g.units >= 10) return void (g.feedback = "Il y a déjà beaucoup de pommes sorties. Donne-les d’abord !");
  g.tens--;
  g.units += 10;
  g.feedback = `J’ouvre un panier : ça donne 10 pommes seules. C’est toujours le même nombre : ${g.tens * 10 + g.units} pommes !`;
}
export function giveApple(g) {
  if (g.solved || !g.units || !toGive(g)) return;
  g.units--;
  g.given++;
  g.feedback = !toGive(g) ? "Merci ! Combien de pommes reste-t-il ?"
    : !g.units && toGive(g) < 10 ? "Plus de pommes seules ! Touche un panier pour l’ouvrir." : "";
}
export function useBasket(g) {
  if (g.solved || !g.tens || !toGive(g)) return;
  if (toGive(g) < 10) return openBasket(g);
  g.tens--;
  g.given += 10;
  g.feedback = toGive(g) ? "Un panier entier : 10 pommes d’un coup !" : "Merci ! Combien de pommes reste-t-il ?";
}
const direction = (g) => (g.x.op === "−" ? -1 : 1);
export const frogAt = (g) => g.x.a + direction(g) * g.jumps.reduce((s, n) => s + n, 0);
export function frogRange({ a, r }) {
  // La mare laisse la place de dépasser jusqu'au prochain saut de 10, puis de revenir.
  const sg = r < a ? -1 : 1, far = a + sg * Math.ceil(Math.abs(r - a) / 10) * 10;
  return [Math.max(0, Math.floor((Math.min(a, r, far) - 3) / 10) * 10), Math.ceil((Math.max(a, r, far) + 3) / 10) * 10];
}
// Un saut négatif revient en arrière. Tous les chemins qui arrivent au bon endroit sont justes.
const JUMPS = [10, 5, 1, -1], MAX_JUMPS = 40;
export function jump(g, n) {
  if (g.solved || !JUMPS.includes(n)) return;
  if (g.jumps.length >= MAX_JUMPS) return void (g.feedback = "Que de sauts ! Efface les derniers avec ↶, ou essaie un saut de 10.");
  const at = frogAt(g) + direction(g) * n, [lo, hi] = frogRange(g.x);
  if (at < lo || at > hi) return void (g.feedback = "Plouf ! C’est trop loin par là.");
  g.jumps.push(n);
  g.feedback = "";
}
// Le chemin de l'enfant en calcul : les sauts pareils qui se suivent sont réunis (« 38 + 20 + 7 = 65 »).
export function pathText({ a, op }, jumps) {
  const back = op === "−" ? "+" : "−", runs = [];
  for (const n of jumps) runs.at(-1)?.n === n ? runs.at(-1).k++ : runs.push({ n, k: 1 });
  const end = a + (op === "−" ? -1 : 1) * jumps.reduce((s, n) => s + n, 0);
  return `${a}${runs.map(({ n, k }) => ` ${n > 0 ? op : back} ${Math.abs(n) * k}`).join("")} = ${end}`;
}
// Le plus petit nombre de sauts : par en dessous, ou en dépassant un peu puis en revenant.
export function shortPath({ b }) {
  const under = [...Array(Math.floor(b / 10)).fill(10), ...(b % 10 > 4 ? [5] : []), ...Array((b % 10) % 5).fill(1)], over = [...Array(Math.ceil(b / 10)).fill(10), ...Array((10 - (b % 10)) % 10).fill(-1)];
  return over.length < under.length ? over : under;
}
export function undoJump(g) {
  if (g.solved) return;
  g.jumps.pop();
  g.feedback = "";
}
export function toggleSuspect(g, i) {
  if (g.solved || !(i in g.x.suspects)) return;
  g.out = g.out.includes(i) ? g.out.filter((x) => x !== i) : [...g.out, i];
}
export function typeDigit(g, key) {
  if (g.solved || !canAnswer(g)) return;
  if (key === "back") g.draft = g.draft.slice(0, -1);
  else if (/^\d$/.test(key) && g.draft.length < 3) g.draft += key;
}
const canAnswer = (g) => g.game !== "hedgehogs" || g.mental || !toGive(g);
const question = (g) =>
  g.game === "detective" ? `${g.x.title} ${g.x.clues.map(say).join(" ")}` : `${g.x.a} ${g.x.op} ${g.x.b}`;
const solution = (g) => (g.game === "detective" ? suspectName(g.x.suspects[g.x.culprit]) : String(g.x.r));
// Valide la réponse en cours. Retourne l'entrée à enregistrer : premier essai, puis réussite aidée.
export function submitPlay(g) {
  if (g.solved || g.finished) return null;
  let value, correct, accused = -1;
  if (g.game === "detective") {
    if (g.out.length !== g.x.suspects.length - 1) return null;
    accused = g.x.suspects.findIndex((_, i) => !g.out.includes(i));
    value = suspectName(g.x.suspects[accused]);
    correct = accused === g.x.culprit;
  } else {
    if (g.game === "frog" ? !g.jumps.length : !g.draft || !canAnswer(g)) return null;
    value = g.game === "frog" ? String(frogAt(g)) : String(Number(g.draft));
    correct = Number(value) === g.x.r;
  }
  const helped = g.wrong > 0 || g.hints > 0;
  const entry = {
    skill: g.x.skill,
    correct,
    assisted: helped,
    skip: false,
    dimension: g.mental ? "production" : g.game === "detective" ? "recognition" : "manipulation",
    fingerprint: `play:${g.game}:${question(g)}`.slice(0, 300),
    prompt: `${playGames[g.game].title} : ${question(g)}`.slice(0, 140),
    answer: value.slice(0, 80),
    expected: solution(g).slice(0, 80),
    error: correct ? "" : g.game === "detective" ? "needs_practice" : "calculation",
  };
  if (correct) {
    g.solved = true;
    g.count = true;
    if (!helped) g.clean++;
    g.feedback = g.game === "detective" ? "Bien vu ! Tous les indices correspondent." : `Bravo ! ${question(g)} = ${g.x.r}.`;
    return entry;
  }
  g.wrong++;
  g.draft = "";
  if (g.wrong >= 3) reveal(g);
  else if (g.game === "detective") {
    g.clue = g.x.clues.findIndex((c) => !fits(c, g.x.suspects[accused]));
    g.out = [];
    g.feedback = `Relis cet indice : « ${say(g.x.clues[g.clue])} » Il ne correspond pas à ton choix.`;
  } else {
    const slip = slipOf({ skill: g.x.op === "−" ? "sub_borrow" : "add_carry", prompt: question(g), answer: value, expected: String(g.x.r) });
    g.feedback = `Pas encore. ${slip ? slip.tip : g.game === "frog" ? jumpAdvice(g) : "Compte d’abord les paniers : 10, 20, 30… puis les pommes seules."}`;
    if (g.wrong === 2) g.count = true;
  }
  return g.wrong === 1 ? entry : null;
}
const jumpAdvice = (g) => {
  const done = g.jumps.reduce((s, n) => s + n, 0);
  if (done <= 0) return `La grenouille doit ${g.x.op === "−" ? "reculer" : "avancer"} de ${g.x.b}. Repars de ${g.x.a}.`;
  return `La grenouille a fait ${done} en tout. Elle doit ${g.x.op === "−" ? "reculer" : "avancer"} de ${g.x.b}.`;
};
function reveal(g) {
  g.solved = g.shown = g.count = true;
  if (g.game === "detective") {
    g.out = g.x.suspects.map((_, i) => i).filter((i) => i !== g.x.culprit);
    g.feedback = `Regardons ensemble : c’était ce personnage (${suspectName(g.x.suspects[g.x.culprit])}).`;
    return;
  }
  if (g.game === "frog") g.jumps = perfectJumps(g);
  else {
    g.given = g.x.b;
    g.tens = Math.floor(g.x.r / 10);
    g.units = g.x.r % 10;
  }
  g.feedback = `Regardons ensemble : ${steps(g.x)}`;
}
const perfectJumps = (g) => [...Array(Math.floor(g.x.b / 10)).fill(10), ...Array(g.x.b % 10).fill(1)];
// Aide en trois temps : un conseil, un coup de main, puis la solution expliquée.
export function hintPlay(g) {
  if (g.solved || g.finished) return;
  g.hints++;
  if (g.hints >= 3) return reveal(g);
  if (g.game === "detective") {
    if (g.hints === 1) {
      g.clue = 0;
      g.feedback = "Prends un seul indice à la fois. Commence par le premier.";
    } else {
      g.clue = 0;
      g.out = g.x.suspects.map((_, i) => i).filter((i) => !fits(g.x.clues[0], g.x.suspects[i]));
      g.feedback = "J’ai écarté ceux qui ne vont pas avec le premier indice. À toi !";
    }
  } else if (g.game === "frog") {
    if (g.hints === 1)
      g.feedback = g.x.b > 9
        ? `${g.x.b}, c’est ${plural(Math.floor(g.x.b / 10), "saut")} de 10 et ${plural(g.x.b % 10, "saut")} de 1.`
        : `Fais ${g.x.b} petits sauts. Compte-les à voix haute.`;
    else {
      g.jumps = g.x.b > 9 ? perfectJumps(g).filter((n) => n === 10) : [1];
      g.feedback = g.x.b > 9 ? `J’ai fait les sauts de 10. Il reste ${plural(g.x.b % 10, "saut")} de 1.` : `J’ai fait le premier saut. Encore ${g.x.b - 1}.`;
    }
  } else if (g.mental) {
    if (g.hints === 1) {
      const u = g.x.a % 10;
      g.feedback = g.x.b > 9 ? `Enlève d’abord ${g.x.b - (g.x.b % 10)}, puis ${g.x.b % 10}.`
        : u < g.x.b ? `Enlève d’abord ${u} pour arriver à une dizaine, puis le reste.` : "Enlève les pommes aux unités.";
    } else {
      g.mental = false;
      g.feedback = "Voici les pommes. Donne-les, puis compte ce qui reste.";
    }
  } else if (g.hints === 1)
    g.feedback = toGive(g)
      ? "Donne les pommes seules. S’il n’y en a plus assez, ouvre un panier de 10."
      : "Compte d’abord les paniers : 10, 20, 30… puis les pommes seules.";
  else {
    g.given = g.x.b;
    g.tens = Math.floor(g.x.r / 10);
    g.units = g.x.r % 10;
    g.count = true;
    g.feedback = "Les pommes sont données. Regarde les dizaines et les unités qui restent.";
  }
}

/* Affichage */
const esc = (x) =>
  String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const b = (text, action, attr = "", cls = "") => `<button class="${cls}" data-action="play-${action}" ${attr}>${text}</button>`;
const ART = {
  hedgehogs: () => svg(herisson("joie"), "0 0 92 80"),
  frog: () => svg(grenouille("joie", false), "0 20 100 80"),
  detective: () => svg(compagnon("chat", 2, ["marin", "lunettes"]), "0 -4 120 126"),
};
export function playTeaser(more = "") {
  return `<section class="play-teaser">${PLAY_DEFS}<p class="eyebrow">LES MINI-JEUX</p><div class="play-cards">${Object.entries(playGames)
    .map(([id, p]) => `<button class="play-card ${id}" data-action="play-open" data-game="${id}">${ART[id]()}<strong>${p.title}</strong><small>${p.short}</small></button>`)
    .join("")}${more}</div></section>`;
}
// Sans choix : le premier niveau jamais terminé.
export const nextLevel = (state, game) => {
  const i = [0, 1, 2].findIndex((n) => !state.completed.some((id) => id.startsWith(`play:${game}:${n}:`)));
  return i < 0 ? 2 : i;
};
export function playMenu(state, game) {
  const next = nextLevel(state, game);
  return `<section class="panel play-menu ${game}">${PLAY_DEFS}<div class="play-hero">${ART[game]()}</div><h2>Choisis ta partie</h2><div class="play-levels">${playGames[game].levels
    .map((name, i) => b(`${"⭐".repeat(i + 1)}<strong>${name}</strong>`, "start", `data-level="${i}"`, i === next ? "suggested" : ""))
    .join("")}</div></section>`;
}
function keypad(g) {
  if (!canAnswer(g) || g.solved) return "";
  return `<div class="play-pad" role="group" aria-label="Clavier de nombres">${[1, 2, 3, 4, 5, 6, 7, 8, 9]
    .map((n) => b(n, "key", `data-key="${n}"`))
    .join("")}${b("⌫", "key", 'data-key="back" aria-label="Effacer"')}${b(0, "key", 'data-key="0"')}${b("OK", "check", g.draft ? "" : "disabled", "primary")}</div>`;
}
const equation = (g, value) => `<p class="play-sum">${g.x.a} ${g.x.op} ${g.x.b} = <b>${value || "?"}</b></p>`;
const countText = (g) => `${plural(g.tens, "panier")} de 10 et ${plural(g.units, "pomme")}`;
function hedgehogsView(g) {
  const { a, b: n } = g.x, small = n < 10;
  if (g.mental)
    return `<p class="play-say">Cette fois, à toi de calculer !</p><div class="play-story">${svg(panier, "0 0 100 92")}<p>Il y a <b>${a}</b> pommes. Les hérissons en mangent <b>${n}</b>. Combien en reste-t-il ?</p></div><div class="play-answer">${equation(g, g.solved ? g.x.r : g.draft)}${keypad(g)}</div>`;
  const off = g.solved || !toGive(g) ? "disabled" : "";
  const guests = small
    ? Array.from({ length: n }, (_, i) => `<span class="guest">${svg(herisson(i < g.given ? "joie" : ""), "0 0 92 80")}${i < g.given ? `<i>${svg(pomme, "0 0 40 40")}</i>` : ""}</span>`).join("")
    : `<span class="cart">${svg(chariot, "0 0 140 96")}</span><b>${g.given} sur ${n} pommes</b>`;
  return `<p class="play-say">${small ? `Donne une pomme à chacun des ${n} hérissons.` : `Charge ${n} pommes dans le chariot des hérissons.`} Puis dis combien il en reste.</p><div class="play-field"><div class="play-ground">${b(svg(panier, "0 0 100 92"), "basket", `aria-label="Panier de 10 pommes" ${off}`, "basket").repeat(g.tens)}${b(svg(pomme, "0 0 40 40"), "apple", `aria-label="Une pomme" ${off}`, "apple").repeat(g.units)}${g.count ? `<p class="play-count">${countText(g)}</p>` : ""}</div><div class="play-guests">${guests}</div></div><div class="play-answer">${equation(g, g.solved ? g.x.r : g.draft)}${keypad(g)}</div>`;
}
function pond(g) {
  const [lo, hi] = frogRange(g.x), px = (v) => 40 + ((v - lo) / (hi - lo)) * 920, sg = direction(g);
  let v = g.x.a, arcs = "", ticks = "";
  for (const n of g.jumps) {
    const w = v + sg * n, x1 = px(v), x2 = px(w), size = Math.abs(n), h = { 10: 70, 5: 44, 1: 24 }[size], back = n < 0;
    // Un retour en arrière est en pointillés, pour se voir sans la couleur.
    arcs += `<path d="M${x1} 196Q${(x1 + x2) / 2} ${196 - h * 2} ${x2} 196" fill="none" stroke="${back ? "#8a5a00" : size === 10 ? "#ea5f55" : size === 5 ? "#2f7f68" : "#9a7bd0"}" stroke-width="5" stroke-linecap="round" ${back ? 'stroke-dasharray="4 9"' : ""}/>${size > 1 ? `<text x="${(x1 + x2) / 2}" y="${188 - h}" text-anchor="middle" font-size="26" fill="${back ? "#8a5a00" : size === 10 ? "#c2413b" : "#1f6450"}">${w > v ? "+" : "−"}${size}</text>` : ""}`;
    v = w;
  }
  for (let i = lo; i <= hi; i++) {
    const ten = i % 10 === 0, five = i % 5 === 0;
    ticks += `<path d="M${px(i)} ${ten ? 204 : five ? 208 : 212}V${ten ? 238 : five ? 232 : 226}" stroke="#fff" stroke-width="${ten ? 5 : 3}" stroke-linecap="round"/>`;
    if (ten) ticks += `${G(px(i) - 36, 246, 1.2, nenuphar)}<text x="${px(i)}" y="308" text-anchor="middle" font-size="34" fill="#2b1f45">${i}</text>`;
  }
  const at = px(frogAt(g));
  return `<svg class="pond" viewBox="0 0 1000 320" role="img" aria-label="Ligne des nombres de ${lo} à ${hi}, départ ${g.x.a}"><path d="M0 196H1000V320H0Z" fill="url(#play-eau)"/><path d="M30 220H970" stroke="#fff" stroke-width="6" stroke-linecap="round"/>${ticks}${arcs}<circle cx="${px(g.x.a)}" cy="220" r="11" fill="#ffd65c" stroke="#3b2a5c" stroke-width="3"/><rect x="${px(g.x.a) - 28}" y="234" width="56" height="36" rx="12" fill="#ffd65c"/><text x="${px(g.x.a)}" y="263" text-anchor="middle" font-size="30" font-weight="700" fill="#2b1f45">${g.x.a}</text>${G(at - 46, 104, 0.92, grenouille("joie", false))}${g.count ? `<text x="${at}" y="92" text-anchor="middle" font-size="46" font-weight="700" fill="#2b1f45">${frogAt(g)}</text>` : ""}</svg>`;
}
function frogView(g) {
  const back = g.x.op === "−" ? "+" : "−", key = (n) => b(`${n > 0 ? g.x.op : back} ${Math.abs(n)}`, "jump", `data-n="${n}" aria-label="${n > 0 ? "Saut" : "Retour en arrière"} de ${Math.abs(n)}"`, n < 0 ? "back" : "");
  return `<p class="play-say">La grenouille est sur ${g.x.a}. Fais-la ${g.x.op === "−" ? "reculer" : "avancer"} de ${g.x.b}.</p><div class="play-pond">${pond(g)}</div><div class="play-answer">${equation(g, g.solved ? g.x.r : "")}${g.solved ? pathView(g) : `<div class="play-jumps">${[10, 5, 1, -1].map(key).join("")}${b("↶", "undo", `aria-label="Annuler le dernier saut" ${g.jumps.length ? "" : "disabled"}`)}${b("J’y suis !", "check", g.jumps.length ? "" : "disabled", "primary")}</div>`}</div>`;
}
function pathView(g) {
  if (g.shown) return "";
  const short = shortPath(g.x), long = g.jumps.length > short.length + 2;
  return `<p class="play-path">Ton chemin : <b>${pathText(g.x, g.jumps)}</b>${long ? `<small>Il est juste ! En voici un plus court : <b>${pathText(g.x, short)}</b></small>` : ""}</p>`;
}
function detectiveView(g) {
  const { suspects, clues, title, culprit } = g.x, left = suspects.length - g.out.length;
  return `<p class="play-say">${title}</p><ol class="play-clues">${clues.map((c, i) => `<li class="${i === g.clue && !g.solved ? "mark" : ""}">${say(c)}</li>`).join("")}</ol><p class="sub">Touche ceux qui ne correspondent pas aux indices.</p><div class="play-suspects">${suspects
    .map((s, i) => b(`<span class="rank" aria-hidden="true">${s.n}</span>${svg(compagnon(s.species, 2, [s.head, s.neck, s.glasses && "lunettes"].filter(Boolean)), "0 -26 120 148")}`, "suspect", `data-i="${i}" aria-pressed="${g.out.includes(i)}" aria-label="Numéro ${s.n} : ${esc(suspectName(s))}${g.out.includes(i) ? ", écarté" : ""}" ${g.solved ? "disabled" : ""}`, `${g.out.includes(i) ? "out" : ""} ${g.solved && i === culprit ? "found" : ""}`))
    .join("")}</div>${g.solved ? "" : left === 1 ? b("C’est lui !", "check", "", "primary") : `<p class="play-left" role="status">${left ? `Il en reste encore ${left}.` : "Tu les as tous écartés. Touche un suspect pour le reprendre."}</p>`}`;
}
export function playView(g) {
  if (g.finished)
    return `<section class="panel play-end">${PLAY_DEFS}<div class="play-hero">${ART[g.game]()}</div><h2>${g.clean === ROUNDS ? "Quatre sur quatre, sans aide !" : "Bravo, partie terminée !"}</h2><p>${g.gift ? "Tu gagnes 3 étoiles, 2 graines et 10 pièces." : "Tu as déjà gagné tes étoiles pour cette partie aujourd’hui."}</p><div class="play-actions">${b("Rejouer", "start", `data-level="${g.level}"`)}${b("Changer de partie", "open", `data-game="${g.game}"`, "primary")}</div></section>`;
  const view = { hedgehogs: hedgehogsView, frog: frogView, detective: detectiveView }[g.game];
  return `<section class="play-page ${g.game}">${PLAY_DEFS}<p class="eyebrow">${playGames[g.game].levels[g.level]} · ${g.round + 1} sur ${ROUNDS}</p>${view(g)}<p class="play-feedback" role="status" ${g.game === "detective" ? "" : `data-scratch="${g.x.a} ${g.x.op ?? "−"} ${g.x.b}" data-scratch-key="${g.round}"`}>${esc(g.feedback)}</p><div class="play-actions">${g.solved ? b(g.round === ROUNDS - 1 ? "Terminer" : "La suite →", "next", "", "primary") : `${b("💡 Aide de Luna", "hint")}${b("🔊 Écouter", "listen")}`}</div></section>`;
}
export const playSpeech = (g) =>
  g.game === "detective" ? question(g)
  : g.game === "frog" ? `La grenouille est sur ${g.x.a}. Fais-la ${g.x.op === "−" ? "reculer" : "avancer"} de ${g.x.b}.`
  : `Il y a ${g.x.a} pommes. Les hérissons en prennent ${g.x.b}. Combien en reste-t-il ?`;
