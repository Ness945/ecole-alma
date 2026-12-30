// Le petit robot de l'Île des songes : douze parcours, un programme fait de flèches. Aucun écran ici. Règles : docs/ROBOT.md.
// Programme en texte : a avance, g tourne à gauche, d tourne à droite, 3(aad) répète trois fois.
export const COLORS = ["Bleu", "Rose", "Vert", "Doré"];
export const STAGES = ["Premiers pas", "Les étoiles", "La boîte à répéter"];
const MOVE = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // haut, droite, bas, gauche
// Carte : S départ, G base, . nuage, * étoile, espace vide. « max » : nombre de flèches et de boîtes permis.
const L = (name, dir, max, map, solution, tip) => ({ name, dir, max, map, solution, tip });
export const levels = [
  L("Tout droit", 1, 5, ["S..G"], "aaa", "Compte les nuages entre le robot et la base."),
  L("Un virage", 1, 7, ["S..", "  .", "  G"], "aadaa", "Au coin, le robot tourne d’abord sur place. Ensuite, il avance."),
  L("L’autre côté", 1, 7, ["  G", "  .", "S.."], "aagaa", "Mets-toi à la place du robot : de quel côté tourne-t-il ?"),
  L("Le zigzag", 1, 9, ["S.  ", " .  ", " ..G"], "adaagaa", "Suis le chemin avec ton doigt. Il y a deux virages."),
  L("Une étoile au passage", 0, 10, [".*.", ". .", "S G"], "aadaadaa", "Le robot regarde vers le haut. Il ramasse l’étoile en passant dessus."),
  L("Le bon chemin", 1, 9, ["*..G", ".   ", "S..."], "gaadaaa", "L’étoile est tout en haut. Tourne avant d’avancer."),
  L("Demi-tour", 1, 14, ["  *  ", "  .  ", "S*..G"], "aagaaddaagaa", "Pour revenir en arrière, il faut tourner deux fois."),
  L("Le grand tour", 0, 16, ["*..*", ".  .", "S  .", "G.*."], "aadaaadaaadaaa", "À chaque coin, le robot tourne toujours du même côté."),
  L("La boîte magique", 1, 3, ["S....G"], "4(a)a", "Mets une flèche dans la boîte, et règle le nombre."),
  L("Deux boîtes", 1, 5, ["S....", "    .", "    .", "    .", "    G"], "4(a)d4(a)", "Une boîte, un virage, une autre boîte."),
  L("Le grand carré", 1, 5, ["S..*", "   .", "   .", "G..*"], "3(aaad)", "Trouve ce qui se répète à chaque côté. Le virage va aussi dans la boîte."),
  L("L’escalier", 1, 5, ["S.   ", " *.  ", "  .. ", "   *.", "    G"], "4(adag)", "Programme une seule marche, puis répète-la."),
].map((l, i) => ({ ...l, id: `r${i + 1}`, n: i + 1, stage: Math.floor(i / 4), loops: i > 7 }));
export const levelOf = (id) => levels.find((l) => l.id === id);

/* Programme : une liste de « a », « g », « d » ou { n, do: [...] } */
const SHAPE = /^(?:[agd]|[234]\([agd]{0,8}\)){0,16}$/;
export const read = (text) => {
  if (typeof text !== "string" || !SHAPE.test(text)) return [];
  return [...text.matchAll(/([234])\(([agd]*)\)|[agd]/g)].map((m) => (m[1] ? { n: Number(m[1]), do: [...m[2]] } : m[0]));
};
export const write = (list) => list.map((x) => (typeof x === "string" ? x : `${x.n}(${x.do.join("")})`)).join("");
export const size = (list) => list.reduce((n, x) => n + 1 + (typeof x === "string" ? 0 : x.do.length), 0);
export function unroll(list) {
  const out = [];
  list.forEach((x, i) => {
    if (typeof x === "string") out.push({ cmd: x, at: [i] });
    else for (let n = 0; n < x.n; n++) x.do.forEach((cmd, j) => out.push({ cmd, at: [i, j], turn: n + 1 }));
  });
  return out;
}
export function start(level) {
  const y = level.map.findIndex((r) => r.includes("S"));
  return { x: level.map[y].indexOf("S"), y, dir: level.dir };
}
const cell = (level, x, y) => level.map[y]?.[x] ?? " ";
export const starsOf = (level) => level.map.join("").split("*").length - 1;
// Tout le trajet, pas à pas, et comment il finit : "win", "hole" (plus de nuage), "stars" (étoile oubliée), "short", "empty".
export function run(level, list) {
  const me = start(level), got = [], steps = [];
  const arrived = () => cell(level, me.x, me.y) === "G" && got.length === starsOf(level);
  for (const { cmd, at, turn } of unroll(list)) {
    if (cmd !== "a") me.dir = (me.dir + (cmd === "d" ? 1 : 3)) % 4;
    else {
      const x = me.x + MOVE[me.dir][0], y = me.y + MOVE[me.dir][1];
      if (cell(level, x, y) === " ") {
        steps.push({ x, y, dir: me.dir, at, turn, got: [...got], fall: true });
        return { steps, end: "hole", at };
      }
      Object.assign(me, { x, y });
      const key = `${x},${y}`;
      if (cell(level, x, y) === "*" && !got.includes(key)) got.push(key);
    }
    steps.push({ ...me, at, turn, got: [...got] });
    if (arrived()) return { steps, end: "win", at };
  }
  const end = !steps.length ? "empty" : cell(level, me.x, me.y) === "G" ? "stars" : "short";
  return { steps, end, at: steps.at(-1)?.at ?? null, left: starsOf(level) - got.length };
}

/* Sauvegarde : { done: ["r1"], progs: { r1: "aaa" }, color, at }, au premier niveau, jamais dans « world ». */
export function cleanRobot(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return;
  const done = levels.map((l) => l.id).filter((id) => Array.isArray(raw.done) && raw.done.includes(id)), progs = {};
  for (const l of levels) {
    const list = read(raw.progs?.[l.id]);
    if (list.length && size(list) <= l.max) progs[l.id] = write(list);
  }
  const out = { done, progs, color: 0, at: Number.isFinite(raw.at) && raw.at >= 0 ? raw.at : 0 };
  if (Number.isInteger(raw.color) && raw.color >= 0 && raw.color < COLORS.length && colorOpen(out, raw.color)) out.color = raw.color;
  return out;
}
export const robot = (state) => (state.robot ??= { done: [], progs: {}, color: 0, at: 0 });
const stageDone = (r, k) => levels.filter((l) => l.stage === k).every((l) => r.done.includes(l.id));
// Le bleu est là dès le début ; chaque étape terminée donne une couleur de plus.
export const colorOpen = (r, k) => k === 0 || stageDone(r, k - 1);
// Deux parcours d'avance : on peut toujours laisser celui qui résiste pour plus tard.
export const levelOpen = (r, l) => l.n <= r.done.length + 2 || r.done.includes(l.id);
export function win(state, level, now = Date.now()) {
  const r = robot(state), first = !r.done.includes(level.id), before = COLORS.map((_, k) => colorOpen(r, k));
  if (first) r.done.push(level.id);
  r.at = now;
  const color = COLORS.findIndex((_, k) => !before[k] && colorOpen(r, k));
  if (color > 0) r.color = color;
  return { first, color };
}
export function mergeRobot(out, newer, older) {
  const n = newer.robot, o = older.robot;
  if (!n && !o) return void delete out.robot;
  const [late, early] = (o?.at ?? 0) > (n?.at ?? 0) ? [o, n] : [n, o];
  out.robot = cleanRobot({ ...(late ?? early), done: [...(n?.done ?? []), ...(o?.done ?? [])], progs: { ...early?.progs, ...late?.progs } });
}
export const robotSummary = (state) => (state.robot?.done.length ? `Robot à programmer · ${state.robot.done.length} parcours sur ${levels.length}` : "");
