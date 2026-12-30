// L'écran du robot : le parcours, les flèches, le programme. Règles du jeu : robot.js.
import { COLORS, STAGES, colorOpen, levelOpen, levelOf, levels, read, robot, run, size, start, win, write } from "./robot.js";
import { image, setRobotColor } from "./world-view.js";

const CELL = 180, DEPTH = 0.643, W = 200, H = 220; // une case : 180 px de large sur l'image, vue d'un peu haut
const SWATCH = ["#6db8e6", "#ee87ab", "#7ccb98", "#f0b94a"];
const FACES = ["haut", "la droite", "le bas", "la gauche"], FRAME = [2, 1, 0, 3], HAPPY = 4, OOPS = 5;
const svg = (d) => `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ICON = { a: svg("M24 41V9M11 21L24 8l13 13"), g: svg("M37 41V25a9 9 0 0 0-9-9H9M19 6L9 16l10 10"), d: svg("M11 41V25a9 9 0 0 1 9-9h19M29 6l10 10-10 10") };
const NAME = { a: "Avancer", g: "Tourner à gauche", d: "Tourner à droite" };
const plural = (n, w) => `${n} ${w}${n > 1 ? "s" : ""}`;

// ctx : root, state, motion, save(), ring(couleur), tone(notes), listen(texte), close()
export function openRobot(ctx) {
  const { root, state } = ctx, r = robot(state);
  let actions = [], level = null, list = [], open = -1, timer = 0, playing = null, bad = null, tries = 0;
  const btn = (html, fn, cls = "", attrs = "") => `<button class="${cls}" data-ot="${actions.push(fn) - 1}" ${attrs}>${html}</button>`;
  root.onclick = (e) => {
    const b = e.target.closest("[data-ot]");
    if (b && root.contains(b)) actions[+b.dataset.ot]?.(b);
  };
  const say = (t) => { const el = root.querySelector(".ot-feedback"); if (el) el.textContent = t; };
  const leave = () => { stop(); ctx.close(); };
  function frame(title, html, back) {
    root.classList.add("outing", "robot-card");
    root.hidden = false;
    root.setAttribute("aria-label", title);
    root.innerHTML = `<header>${back ? btn("‹", back, "", 'aria-label="Retour"') : ""}<h2>${title}</h2>${btn("×", leave, "", 'aria-label="Fermer"')}</header>${html()}<div role="status" class="ot-feedback"></div>`;
  }

  /* Choix du parcours */
  function menu() {
    stop();
    level = null;
    actions = [];
    frame("Mon petit robot", () => `<div class="rb-top"><canvas width="400" height="440" aria-hidden="true"></canvas><div><p>Écris un programme avec des flèches, et le robot rejoint sa base.</p><div class="rb-colors" role="group" aria-label="Couleur du robot">${COLORS.map((name, k) => {
      const ok = colorOpen(r, k);
      return btn(ok ? "" : "🔒", () => ok ? paint(k) : say(`Finis « ${STAGES[k - 1]} » pour ouvrir cette couleur.`), `rb-dot ${r.color === k ? "on" : ""}`, `style="--c:${SWATCH[k]}" aria-label="${name}${ok ? "" : ", à gagner"}" aria-pressed="${r.color === k}"`);
    }).join("")}</div></div></div>${STAGES.map((name, k) => `<h3>${name}</h3><div class="rb-levels">${levels.filter((l) => l.stage === k).map((l) => {
      const ok = levelOpen(r, l), done = r.done.includes(l.id);
      return btn(`<b>${ok ? l.n : "🔒"}</b><span>${l.name}</span>${done ? '<i aria-label="fini">⭐</i>' : ""}`, () => ok ? play(l) : say("Finis d’abord un parcours d’avant."), `${done ? "done" : ""} ${ok ? "" : "shut"}`);
    }).join("")}</div>`).join("")}`);
    root.scrollTop = 0;
    portrait(HAPPY);
  }
  function paint(k) {
    r.color = k;
    r.at = Date.now();
    setRobotColor(k);
    ctx.save();
    ctx.tone([523, 659]);
    menu();
  }
  async function portrait(f) {
    const c = root.querySelector(".rb-top canvas");
    await image("robot").ready;
    c?.getContext("2d").drawImage(image("robot").img, f * W, r.color * H, W, H, 0, 0, c.width, c.height);
  }

  /* Le parcours */
  function play(l) {
    level = l;
    list = read(r.progs[l.id]);
    open = -1;
    bad = null;
    tries = 0;
    draw();
    root.scrollTop = 0;
  }
  const keep = () => {
    const text = write(list);
    if (text) r.progs[level.id] = text;
    else delete r.progs[level.id];
    r.at = Date.now();
    ctx.save();
  };
  function change(fn) {
    if (playing) stop();
    fn();
    bad = null;
    keep();
    draw();
  }
  function add(cmd) {
    if (size(list) >= level.max) return say(level.loops ? "Le programme est plein. Qu’est-ce qui se répète ?" : "Le programme est plein. Touche une flèche pour l’enlever.");
    ctx.tone([cmd === "a" ? 523 : 440]);
    change(() => (open >= 0 ? list[open].do.push(cmd) : list.push(cmd)));
  }
  function box() {
    if (open >= 0) return change(() => (open = -1));
    if (size(list) >= level.max) return say("Le programme est plein. Touche une flèche pour l’enlever.");
    change(() => (open = list.push({ n: 2, do: [] }) - 1));
    say("Tout ce que tu ajoutes va dans la boîte. Touche le nombre pour le changer.");
  }
  const mark = (at) => (bad && at.join() === bad.join() ? "bad" : "");
  function strip() {
    if (!list.length) return '<p class="rb-empty">Touche une flèche pour commencer.</p>';
    const chip = (cmd, at, drop) => btn(ICON[cmd], () => change(drop), `rb-chip ${cmd} ${mark(at)}`, `data-at="${at.join()}" aria-label="${NAME[cmd]}, enlever"`);
    return list.map((x, i) => typeof x === "string"
      ? chip(x, [i], () => { list.splice(i, 1); if (open > i) open--; })
      : `<span class="rb-box ${open === i ? "open" : ""}">${btn(`${x.n} ×`, () => change(() => (x.n = x.n === 4 ? 2 : x.n + 1)), "rb-times", `aria-label="Répéter ${x.n} fois, changer le nombre"`)}${x.do.map((c, j) => chip(c, [i, j], () => x.do.splice(j, 1))).join("")}${open === i && !x.do.length ? '<em>vide</em>' : ""}${btn("×", () => change(() => { list.splice(i, 1); open = open === i ? -1 : open > i ? open - 1 : open; }), "rb-drop", 'aria-label="Enlever la boîte"')}</span>`).join("");
  }
  function draw() {
    actions = [];
    const l = level, held = root.contains(document.activeElement) ? document.activeElement.dataset.key : null, from = root.scrollTop;
    const left = l.map.join("").split("*").length - 1;
    frame(`${l.n} · ${l.name}`, () => `<div class="rb-play"><div class="rb-stage"><canvas role="img" aria-label="Le robot regarde vers ${FACES[l.dir]}. La base est la dalle violette avec un éclair."></canvas></div>
      <div class="rb-desk"><p>${left ? `Ramasse ${left > 1 ? `les ${left} étoiles` : "l’étoile"}, puis va sur la base.` : "Amène le robot sur sa base."}</p>
      <div class="rb-keys">${["g", "a", "d"].map((c) => btn(`${ICON[c]}<small>${{ a: "Avance", g: "Tourne à gauche", d: "Tourne à droite" }[c]}</small>`, () => add(c), `rb-key ${c}`, `data-key="${c}"`)).join("")}</div>
      ${l.loops ? btn(open >= 0 ? "✓ Fermer la boîte" : "🔁 Boîte à répéter", box, `rb-loop ${open >= 0 ? "on" : ""}`, 'data-key="box"') : ""}
      <div class="rb-program" role="group" aria-label="Mon programme">${strip()}</div><p class="rb-room">${size(list)} / ${l.max}</p>
      <div class="ot-row">${btn("▶ Lancer", launch, "primary rb-go", 'data-key="go"')}${btn("Effacer", () => change(() => { list = []; open = -1; }), "quiet")}${btn("💡 Indice", () => say(l.tip), "quiet")}${btn("🔊", () => ctx.listen(`${root.querySelector(".rb-desk p").textContent} ${root.querySelector(".ot-feedback").textContent}`), "quiet", 'aria-label="Écouter"')}</div></div></div>`, menu);
    root.scrollTop = from;
    if (held) root.querySelector(`[data-key="${held}"]`)?.focus({ preventScroll: true });
    board();
  }

  /* Le dessin : dalles, étoiles, robot, du fond vers l'avant. */
  async function board(now) {
    const c = root.querySelector(".rb-stage canvas"), l = level;
    if (!c) return;
    if (!image("robot").ok || !image("robot-sol").ok) await Promise.all([image("robot").ready, image("robot-sol").ready]);
    if (level !== l || !c.isConnected) return;
    const cols = l.map[0].length, rows = l.map.length, view = c.parentElement, dpr = Math.min(2, devicePixelRatio || 1), bw = view.clientWidth, bh = view.clientHeight;
    const s = Math.min(bw / (cols + 0.35), bh / (rows * DEPTH + 1.15), 150), g = c.getContext("2d");
    if (c.width !== Math.round(bw * dpr) || c.height !== Math.round(bh * dpr)) Object.assign(c, { width: Math.round(bw * dpr), height: Math.round(bh * dpr) });
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, bw, bh);
    g.imageSmoothingQuality = "high";
    const ox = (bw - cols * s) / 2, oy = (bh - (rows * DEPTH + 0.25) * s) / 2 + 0.36 * s;
    const X = (x) => ox + (x + 0.5) * s, Y = (y) => oy + (y + 0.5) * DEPTH * s, sol = image("robot-sol").img, k = s / CELL;
    const tile = (i, x, y) => g.drawImage(sol, i * 216, 0, 216, 270, X(x) - 108 * k, Y(y) - 135 * k, 216 * k, 270 * k);
    const me = now ?? { ...start(l), got: [], pose: FRAME[l.dir], up: 0, fade: 1 };
    l.map.forEach((row, y) => {
      [...row].forEach((v, x) => v !== " " && tile(v === "G" ? 1 : 0, x, y));
    });
    l.map.forEach((row, y) => {
      [...row].forEach((v, x) => v === "*" && !me.got.includes(`${x},${y}`) && !(Math.abs(me.x - x) < 0.45 && Math.abs(me.y - y) < 0.45) && tile(2, x, y));
      if (Math.round(me.y) === y || (y === 0 && me.y < 0) || (y === rows - 1 && me.y > y + 0.5)) robotAt();
    });
    function robotAt() {
      const q = (s / W) * 1.08;
      g.save();
      g.globalAlpha = me.fade;
      g.drawImage(image("robot").img, me.pose * W, r.color * H, W, H, X(me.x) - 100 * q, Y(me.y) - 180 * q - me.up * s, W * q, H * q);
      g.restore();
    }
  }
  function light(at) {
    for (const el of root.querySelectorAll(".rb-chip")) {
      const on = at && el.dataset.at === at.join();
      el.classList.toggle("now", Boolean(on));
      if (on) el.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    }
  }
  function stop() {
    clearTimeout(timer);
    cancelAnimationFrame(timer);
    playing = null;
  }
  function launch() {
    if (playing) return stop(), draw();
    bad = null;
    const { steps, end, at, left } = run(level, list);
    if (end === "empty") return say("Ajoute d’abord une flèche.");
    if (open >= 0) open = -1;
    draw();
    root.querySelector(".rb-go").textContent = "■ Arrêter";
    root.querySelector(".rb-stage").scrollIntoView({ block: "nearest" });
    const token = (playing = {}), fast = ctx.motion ? 430 : 300;
    let i = 0, from = { ...start(level), got: [], pose: FRAME[level.dir], up: 0, fade: 1 };
    (function step() {
      if (playing !== token || !root.isConnected || root.hidden) return;
      if (i >= steps.length) return finish(end, at, left, from);
      const to = steps[i++], turn = to.x === from.x && to.y === from.y, t0 = performance.now(), a = from;
      light(to.at);
      ctx.tone([to.fall ? 180 : turn ? 392 : 523]);
      from = { x: to.x, y: to.y, got: to.got, pose: to.fall ? OOPS : FRAME[to.dir], up: 0, fade: 1 };
      if (!ctx.motion) {
        board(to.fall ? { ...from, x: a.x, y: a.y } : from);
        return void (timer = setTimeout(step, fast));
      }
      (function slide(t) {
        if (playing !== token) return;
        const p = Math.min(1, Math.max(0, (t - t0) / fast)), e = p * p * (3 - 2 * p);
        const fall = to.fall ? { up: p < 0.6 ? 0 : -(p - 0.6) * 1.6, fade: p < 0.6 ? 1 : 1 - (p - 0.6) * 2.4 } : { up: turn ? 0 : Math.sin(p * Math.PI) * 0.07, fade: 1 };
        board({ x: a.x + (to.x - a.x) * e, y: a.y + (to.y - a.y) * e, got: p > 0.6 ? to.got : a.got, pose: from.pose, ...fall });
        timer = p < 1 ? requestAnimationFrame(slide) : setTimeout(step, 70);
      })(t0);
    })();
  }
  function finish(end, at, left, last) {
    playing = null;
    if (end === "win") return success();
    tries++;
    bad = at;
    draw();
    board(end === "hole" ? { ...start(level), got: [], pose: OOPS, up: 0, fade: 1 } : { ...last, pose: OOPS });
    ctx.tone([330, 262]);
    say({
      hole: "Oups, il n’y a pas de nuage ici ! Regarde la flèche entourée.",
      short: "Il s’est arrêté avant la base. Que faut-il ajouter ?",
      stars: `Il est sur la base, mais il reste ${plural(left, "étoile")} à ramasser.`,
    }[end] + (tries === 3 ? ` ${level.tip}` : ""));
  }
  function success() {
    const { color } = win(state, level), next = levels[level.n], l = level;
    if (color > 0) setRobotColor(color);
    ctx.save();
    ctx.ring();
    actions = [];
    frame("Bravo !", () => `<div class="rb-top rb-won"><canvas width="400" height="440" aria-hidden="true"></canvas></div><h3>${color > 0 ? `Nouvelle couleur : ${COLORS[color].toLowerCase()} !` : "Ton programme marche !"}</h3><div class="rb-program shown" aria-label="Mon programme">${strip()}</div>
      <div class="ot-row">${btn("Recommencer", () => play(l))}${btn("Les parcours", menu)}${next ? btn(`Suivant · ${next.name}`, () => play(next), "primary") : ""}</div>`, menu);
    for (const el of root.querySelectorAll(".shown button")) el.disabled = true;
    portrait(HAPPY);
    root.querySelector(".primary, .ot-row button")?.focus({ preventScroll: true });
  }
  const resized = () => (root.classList.contains("robot-card") && !root.hidden ? level && !playing && board() : removeEventListener("resize", resized));
  addEventListener("resize", resized);
  menu();
}
