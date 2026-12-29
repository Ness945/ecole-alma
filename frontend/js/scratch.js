// Le brouillon : une feuille à côté de l'exercice, pour poser, dessiner ou manipuler avant de répondre.
// Il ne corrige rien, ne note rien et n'est jamais enregistré (docs/SCRATCH.md).
// Un élément marqué data-scratch="énoncé" suffit à le proposer sur un écran.
const CALC = new Set(["addition", "add_carry", "subtract", "sub_borrow", "multiplication", "tables", "problem", "problem2", "complements", "doubles", "halves", "money", "cents", "mental10", "sharing", "duration", "count_step", "data", "length", "mass_cap"]);
const numbers = (t) => String(t).match(/\d+/g) ?? [];
// Une question où il faut calculer : au moins deux nombres, ou le double et la moitié d'un seul.
export const needsScratch = (skill, text) => CALC.has(skill) && numbers(text).length >= (["doubles", "halves"].includes(skill) ? 1 : 2);
// « 38 + 27 » écrit tel quel : on peut ranger les nombres pour elle. Dans un problème, c'est à elle de choisir.
export function operationIn(text) {
  const m = String(text).match(/^\D*?(\d{1,3})\s*([+−-])\s*(\d{1,3})\D*$/);
  if (!m || /…|\?\s*=|=\s*\d/.test(text)) return null;
  const [a, b] = [Number(m[1]), Number(m[3])], op = m[2] === "+" ? "+" : "−";
  return op === "−" && b > a ? null : { a, b, op };
}
const COLS = ["centaines", "dizaines", "unités"], ROWS = ["keep", "top", "low", "res"];
const blank = () => ({ op: "+", cell: "top1", v: {}, cut: {} });
export function newSheet(op) {
  const g = blank();
  if (!op) return g;
  g.op = op.op;
  for (const [row, n] of [["top", op.a], ["low", op.b]]) String(n).padStart(3, " ").split("").forEach((d, i) => d !== " " && (g.v[row + i] = d));
  g.cell = "res2";
  return g;
}
// Écrire dans la case choisie, puis avancer : vers la droite pour un nombre, vers la gauche pour le résultat.
export function writeDigit(g, d) {
  const row = g.cell.slice(0, -1), c = Number(g.cell.at(-1)), old = g.v[g.cell] ?? "";
  if (row === "keep") {
    // Une petite case du haut peut recevoir 12 après un échange.
    g.v[g.cell] = old.length === 1 ? old + d : d;
    return g;
  }
  g.v[g.cell] = d;
  if (row === "res") g.cell = c ? `res${c - 1}` : g.cell;
  else if (c < 2) g.cell = row + (c + 1);
  else if (row === "top") g.cell = `low${g.v.top0 ? 0 : 1}`;
  else g.cell = "res2";
  return g;
}
export const resultOf = (g) => {
  const t = [0, 1, 2].map((c) => g.v[`res${c}`] ?? " ").join("").trim();
  return /^\d+$/.test(t) ? String(Number(t)) : "";
};

/* Cubes, barres et plaques */
const KIND = [["plaque", "plaques", 100], ["barre", "barres", 10], ["cube", "cubes", 1]], MOST = [9, 20, 30];
export const newCubes = () => [[], [], []];
export const addPiece = (p, k) => (p[k].length < MOST[k] ? (p[k].push(false), true) : false);
const left = (list) => list.filter((off) => !off).length;
export function breakPiece(p, k) {
  const i = p[k].lastIndexOf(false);
  if (k > 1 || i < 0 || p[k + 1].length + 10 > MOST[k + 1]) return false;
  p[k].splice(i, 1);
  p[k + 1].push(...Array(10).fill(false));
  return true;
}
export function groupPieces(p, k) {
  if (k < 1 || left(p[k]) < 10 || p[k - 1].length >= MOST[k - 1]) return false;
  let n = 10;
  p[k] = p[k].filter((off) => off || n-- <= 0);
  p[k - 1].push(false);
  return true;
}

/* La feuille à l'écran */
const btn = (label, act, attr = "", cls = "") => `<button type="button" data-s="${act}" class="${cls}" ${attr}>${label}</button>`;
const COLORS = ["#392958", "#d6336c", "#1f78c8"];
let root, slot, ctx = null, open = false, tab = "pose", sheet = blank(), cubes = newCubes(), strokes = [], pen = 0;
const poseView = () => {
  const g = sheet, r = resultOf(g);
  const cell = (row, c) => btn(g.cut[row + c] ? `<s>${g.v[row + c]}</s>` : g.v[row + c] ?? "", "cell", `data-c="${row}${c}" aria-label="${{ keep: "Petite case du haut", top: "Premier nombre", low: "Deuxième nombre", res: "Résultat" }[row]}, ${COLS[c]}${g.v[row + c] ? ` : ${g.v[row + c]}` : ", vide"}" aria-pressed="${g.cell === row + c}"`, `s-${row} c${c}`);
  const line = (row, sign) => `<span class="s-sign">${sign}</span>${[0, 1, 2].map((c) => cell(row, c)).join("")}`;
  return `<div class="s-pose"><div class="s-grid" role="group" aria-label="Opération posée en colonnes"><span></span>${["c", "d", "u"].map((t, i) => `<abbr title="${COLS[i]}" class="c${i}">${t}</abbr>`).join("")}${line("keep", "")}${line("top", "")}${line("low", btn(g.op, "op", `aria-label="Signe ${g.op === "+" ? "plus" : "moins"}, toucher pour changer"`))}<hr>${line("res", "")}</div><div class="s-pad" role="group" aria-label="Chiffres">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => btn(n, "digit", `data-d="${n}"`)).join("")}${btn("⌫", "erase", 'aria-label="Effacer la case"')}${btn(0, "digit", 'data-d="0"')}${btn("<s>8</s>", "cut", 'aria-label="Barrer le chiffre de la case" title="Barrer"')}</div></div><p class="s-tip">Touche une case, puis un chiffre. Commence le résultat par les unités.</p><div class="s-foot">${ctx.fill && r ? btn(`Écrire ${r} dans ma réponse`, "fill", "", "primary") : ""}${ctx.op ? btn(`Remettre ${ctx.op.a} ${ctx.op.op} ${ctx.op.b}`, "again") : ""}${btn("Tout effacer", "clear")}</div>`;
};
const drawView = () => `<canvas class="s-canvas" aria-label="Feuille pour dessiner avec le doigt"></canvas><div class="s-foot">${COLORS.map((c, i) => btn(`<i style="background:${c}"></i>`, "pen", `data-i="${i}" aria-pressed="${pen === i}" aria-label="Crayon ${["violet", "rouge", "bleu"][i]}"`, "s-pen")).join("")}${btn("Gomme", "pen", `data-i="-1" aria-pressed="${pen < 0}"`)}${btn("↶", "undo", 'aria-label="Annuler le dernier trait"')}${btn("Tout effacer", "clear")}</div>`;
const cubesView = () => `<div class="s-cubes">${KIND.map(([one, many], k) => {
  const n = left(cubes[k]);
  return `<section><header><b>${n} ${n > 1 ? many : one}</b>${btn("+ 1", "add", `data-k="${k}" aria-label="Ajouter 1 ${one}"`)}${k < 2 ? btn(k ? "Casser en 10 cubes" : "Casser en 10 barres", "break", `data-k="${k}" ${n ? "" : "disabled"}`) : ""}${k && n >= 10 ? btn(k > 1 ? "10 cubes → 1 barre" : "10 barres → 1 plaque", "group", `data-k="${k}"`) : ""}</header><div class="s-pile k${k}">${cubes[k].map((off, i) => btn("", "piece", `data-k="${k}" data-i="${i}" aria-pressed="${off}" aria-label="${one} ${i + 1}${off ? ", barré" : ""}"`)).join("")}</div></section>`;
}).join("")}</div><p class="s-tip">Touche un dessin pour le barrer, quand tu enlèves.</p><div class="s-foot">${btn("Tout effacer", "clear")}</div>`;
function paint(focus) {
  root.innerHTML = `<div class="s-head"><strong>✏️ Mon brouillon</strong>${btn("Fermer", "close", 'aria-label="Fermer le brouillon"')}</div><nav class="s-tabs" aria-label="Façons de chercher">${[["pose", "Je pose"], ["draw", "Je dessine"], ["cubes", "Cubes"]].map(([id, t]) => btn(t, "tab", `data-t="${id}" aria-pressed="${tab === id}"`)).join("")}</nav><div class="s-body">${{ pose: poseView, draw: drawView, cubes: cubesView }[tab]()}</div>`;
  if (tab === "draw") mountCanvas();
  if (focus) root.querySelector(focus)?.focus({ preventScroll: true });
}
function mountCanvas() {
  const el = root.querySelector("canvas"), pen2 = el.getContext("2d");
  const redraw = () => {
    const box = el.getBoundingClientRect();
    if (!box.width) return;
    const k = devicePixelRatio || 1;
    el.width = Math.round(box.width * k);
    el.height = Math.round(box.height * k);
    pen2.scale(k, k);
    pen2.lineCap = pen2.lineJoin = "round";
    for (const s of strokes) {
      pen2.globalCompositeOperation = s.c < 0 ? "destination-out" : "source-over";
      pen2.strokeStyle = COLORS[Math.max(0, s.c)];
      pen2.lineWidth = s.c < 0 ? 30 : 4.5;
      pen2.beginPath();
      s.p.forEach(([x, y], i) => (i ? pen2.lineTo(x, y) : pen2.moveTo(x, y)));
      if (s.p.length === 1) pen2.lineTo(s.p[0][0] + 0.1, s.p[0][1]);
      pen2.stroke();
    }
  };
  let now = null;
  const at = (e) => { const b = el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  el.onpointerdown = (e) => {
    if (!e.isPrimary || e.button) return;
    el.setPointerCapture(e.pointerId);
    strokes.push((now = { c: pen, p: [at(e)] }));
    redraw();
  };
  el.onpointermove = (e) => {
    if (!now || !e.isPrimary) return;
    for (const m of e.getCoalescedEvents?.() ?? [e]) now.p.push(at(m));
    redraw();
  };
  el.onpointerup = el.onpointercancel = () => (now = null);
  redraw();
  new ResizeObserver(redraw).observe(el);
}
function act(b) {
  const d = b.dataset, a = d.s;
  let focus = `[data-s="${a}"]${["c", "d", "t", "k", "i"].filter((k) => d[k] !== undefined).map((k) => `[data-${k}="${d[k]}"]`).join("")}`;
  if (a === "close") return show(false);
  if (a === "tab") tab = d.t;
  if (a === "cell") sheet.cell = d.c;
  if (a === "digit") writeDigit(sheet, d.d);
  if (a === "erase") (delete sheet.v[sheet.cell], delete sheet.cut[sheet.cell]);
  if (a === "cut" && sheet.v[sheet.cell]) sheet.cut[sheet.cell] = !sheet.cut[sheet.cell];
  if (a === "op") sheet.op = sheet.op === "+" ? "−" : "+";
  if (a === "again") sheet = newSheet(ctx.op);
  if (a === "fill") return ctx.fill(resultOf(sheet));
  if (a === "pen") pen = Number(d.i);
  if (a === "undo") strokes.pop();
  if (a === "add") addPiece(cubes, Number(d.k));
  if (a === "break") breakPiece(cubes, Number(d.k));
  if (a === "group") groupPieces(cubes, Number(d.k));
  if (a === "piece") cubes[d.k][d.i] = !cubes[d.k][d.i];
  if (a === "clear") tab === "pose" ? (sheet = blank()) : tab === "draw" ? (strokes = []) : (cubes = newCubes());
  paint(focus);
}
function show(on) {
  open = on && Boolean(ctx);
  document.body.classList.toggle("scratch-open", open);
  root.hidden = !open;
  slot?.setAttribute("aria-expanded", String(open));
  if (open) {
    paint('[aria-pressed="true"]');
    // En portrait, la feuille prend le bas : la question remonte pour rester lisible.
    slot?.previousElementSibling?.scrollIntoView({ block: "start", behavior: "instant" });
  } else slot?.focus({ preventScroll: true });
}
function build() {
  root = document.createElement("aside");
  root.className = "scratch";
  root.setAttribute("aria-label", "Mon brouillon");
  root.hidden = true;
  document.body.append(root);
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-s]");
    if (b && !b.disabled) act(b);
  });
  root.addEventListener("keydown", (e) => {
    e.stopPropagation();
    if (e.key === "Escape") return show(false);
    if (tab !== "pose" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^\d$/.test(e.key)) writeDigit(sheet, e.key);
    else if (e.key === "Backspace") (delete sheet.v[sheet.cell], delete sheet.cut[sheet.cell]);
    else return;
    e.preventDefault();
    paint(`[data-c="${sheet.cell}"]`);
  });
}
// À appeler après chaque affichage : propose le brouillon si l'écran a un calcul, garde la feuille tant que la question reste la même.
export function syncScratch(app, fill) {
  const el = app.querySelector("[data-scratch]");
  if (!el) {
    if (root && open) show(false);
    ctx = slot = null;
    document.body.classList.remove("scratch-open");
    return;
  }
  if (!root) build();
  const text = el.dataset.scratch, key = el.dataset.scratchKey || text, op = operationIn(text);
  if (last !== key) {
    sheet = newSheet(op);
    cubes = newCubes();
    strokes = [];
    tab = /[×]|fois|chacun|partage|paquets/.test(text) ? "draw" : "pose";
  } else if (op && !ctx?.op && !ROWS.some((r) => [0, 1, 2].some((c) => sheet.v[r + c]))) (sheet = newSheet(op)), (tab = "pose");
  last = key;
  ctx = { key, op, fill: fill() };
  slot = document.createElement("button");
  slot.type = "button";
  slot.className = "scratch-open-button";
  slot.innerHTML = op ? "✏️ Poser le calcul" : "✏️ Mon brouillon";
  slot.setAttribute("aria-expanded", String(open));
  slot.onclick = () => show(!open);
  el.after(slot);
  if (open) paint();
}
let last = "";
