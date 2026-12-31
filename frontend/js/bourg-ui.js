// « Le village prend vie » côté gestes : la place, ses habitants, la pâtisserie, les préparatifs et la fête.
// Règles dans bourg.js, commandes dans orders.js, dessin dans village-view.js. Principes : docs/VILLAGE.md.
import { record, dayKey } from "./core.js";
import { newShift, nextKind, after, profile } from "./needs.js";
import { order, trace, dice, PRODUCTS, productOf, some, ofMany, CAKE } from "./orders.js";
import { solve, keypad, bakeOrder, payOrder } from "./pastry-ui.js";
import * as V from "./bourg.js";
import { drawVillager, drawPlace, drawShop, drawCake, candlesOf, artOf, SPOTS, IN } from "./village-view.js";
import { scenes, route, nearest, CELL } from "./world-map.js";
import { drawItem, image, portrait, lookOf, SIN, COS } from "./world-view.js";
const { VILLAGERS, WHO, nameOf } = V;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const btn = (v, text, attr = "") => `<button data-v="${v}" ${attr}>${text}</button>`;
const heading = (dx, dy) => ((Math.round(Math.atan2(dx, dy) / (Math.PI / 4)) % 8) + 8) % 8;
const STROLL = [[2.6, 6.3], [5.0, 6.7], [8.7, 6.2], [11.3, 6.4], [13.1, 6.7], [16.3, 6.0], [17.8, 7.8], [15.0, 10.4], [12.2, 9.5], [8.1, 9.8], [7.0, 8.0], [4.6, 7.9], [2.4, 8.2], [10.6, 9.6]];
// La personne fêtée d'abord, près d'Alma ; les autres autour de la table, visage vers nous.
const RING = [[8.7, 9.0], [9.0, 7.1], [11.0, 7.1], [7.85, 7.9], [12.15, 7.75], [11.55, 9.0]], toTable = (x, y) => heading(10 - x, Math.max(0.9, 8.3 - y));
const AIRS = { valse: [[523, 659, 784, 659], [494, 587, 784, 587], [440, 523, 659, 523], [392, 494, 587, 784]], ronde: [[523, 523, 587, 659], [587, 523, 659, 587], [523, 659, 784, 1047], [784, 659, 587, 523]], reve: [[392, 523, 659, 784], [440, 523, 698, 880], [392, 494, 587, 784], [523, 659, 784, 1047]] };
const WHERE = { luna: "sur la place", mila: "près de la vieille boutique" };

export function createLife(kit) {
  const { view, st, $, tone, save, open, finish, purse, wait, anim } = kit, day = () => dayKey(), l = () => V.life(st());
  const people = new Map(), scene = { preview: null, lit: 0, music: null, baking: false, photo: null };
  let act = null, dust = null, guests = [], bubbles = [], swept = 0, moving = false, spoken = "", danced = 0;
  const seed = () => (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0, here = (s = view.scene) => s === "place" || s === "boutique";

  /* Images : les habitants se chargent en arrivant, jamais à l'accueil. */
  const load = () => Promise.all(["bourg", ...WHO.map((k) => "hab-" + k)].map((n) => image(n).ready));
  const sprites = new Map();
  function sprite(art) {
    if (sprites.has(art)) return sprites.get(art);
    const c = Object.assign(document.createElement("canvas"), { width: 96, height: 96 });
    if (!image("bourg").ok) return "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
    fit(c, art); sprites.set(art, c.toDataURL()); return sprites.get(art);
  }
  // Une vignette bien remplie : on cherche les bords du dessin, puis on l'agrandit.
  function fit(c, art) {
    const [x, y, w, h] = artOf(art), t = Object.assign(document.createElement("canvas"), { width: w, height: h }), q = t.getContext("2d", { willReadFrequently: true }); q.drawImage(image("bourg").img, x, y, w, h, 0, 0, w, h);
    const px = q.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i += 2) if (px[(j * w + i) * 4 + 3] > 150) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
    const W = x1 - x0 + 4, H = y1 - y0 + 4, k = Math.min(c.width / W, c.height / H) * 0.94, g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.clearRect(0, 0, c.width, c.height);
    g.drawImage(t, x0 - 2, y0 - 2, W, H, (c.width - W * k) / 2, (c.height - H * k) / 2, W * k, H * k);
  }
  function face(c, who) {
    const g = c.getContext("2d"), draw = () => { const e = image("hab-" + who); g.clearRect(0, 0, c.width, c.height); g.imageSmoothingQuality = "high"; g.drawImage(e.img, 24, who === "nino" ? 2 : 22, 128, 128, 0, 0, c.width, c.height); };
    image("hab-" + who).ready.then((ok) => ok && draw());
  }
  function cakeOn(c, cake, candles = 0) { image("bourg").ready.then((ok) => { if (!ok) return; const g = c.getContext("2d"); g.clearRect(0, 0, c.width, c.height); drawCake(g, (...a) => drawItem(...a), c.width / 2, c.height * 0.80, c.width * 1.02, cake, candles, 0); }); }

  /* Le panneau : qui parle, ce que cette personne dit, ce qu'on fait. */
  function begin({ x = view.me.x, y = view.me.y, size = 5.2, high = 3.35, close } = {}) {
    if (act) return act;
    act = { id: "bourg", x, y, size, high, base: 0, close: () => { act = null; close?.(); quiet(); }, step: () => { view.pad = root().offsetHeight; }, key, touch: (p, t) => act.onTouch?.(p, t) };
    open(act);
    root().addEventListener("click", click);
    return act;
  }
  const root = () => $(".w-tray");
  const frame = (x, y, size = 5.2, high = 3.35) => act && Object.assign(act, { x, y, size, high });
  let on = {};
  function click(e) { const b = e.target.closest("[data-v]"); if (b && act && !b.disabled) fire(b.dataset.v, b.dataset, b); }
  function fire(v, d, b) { if (v === "close") return finish(); if (v === "say") return kit.speak(spoken); on[v]?.(d, b); }
  function key(e) {
    if (e.key === "Escape") return finish();
    if (/INPUT/.test(e.target.tagName)) return;
    if (on.key && /^\d$/.test(e.key)) on.key({ k: e.key }); else if (on.key && e.key === "Backspace") on.key({ k: "back" });
    else if (e.key === "Enter" && on.key && !e.target.closest?.("button")) on.ok?.({});
  }
  function panel({ who = null, title = "", text = "", body = "", foot = "", on: events = {}, wide = false }) {
    if (!act) return;
    on = events;
    const r = root(), at = document.activeElement?.dataset?.v && r.contains(document.activeElement) ? [document.activeElement.dataset.v, document.activeElement.dataset.n ?? document.activeElement.dataset.k] : null, scroll = r.scrollTop;
    r.classList.toggle("wide-game", wide);
    r.innerHTML = `<div class="v-panel"><header>${who === "moi" ? '<canvas width="140" height="140" data-me></canvas>' : who ? `<canvas width="140" height="140" data-face="${who}"></canvas>` : ""}<div class="v-words"><h3>${title || (who && who !== "moi" ? nameOf(who) : "")}</h3>${text ? `<p>${text}</p>` : ""}</div>${text || body.includes("v-task") ? btn("say", "🔊", 'class="v-ear" aria-label="Écouter"') : ""}${btn("close", "✕", 'class="v-x" aria-label="Fermer"')}</header>${body ? `<div class="v-body">${body}</div>` : ""}${foot ? `<footer>${foot}</footer>` : ""}</div>`;
    r.querySelectorAll("canvas[data-face]").forEach((c) => face(c, c.dataset.face));
    r.querySelectorAll("canvas[data-me]").forEach((c) => portrait(c, lookOf(st())).catch(() => {}));
    r.querySelectorAll("canvas[data-cake]").forEach((c) => cakeOn(c, [...c.dataset.cake.slice(0, 3)].map(Number), Number(c.dataset.candles ?? 0)));
    r.querySelectorAll("canvas[data-thumb]").forEach((c) => image("bourg").ready.then((ok) => ok && fit(c, c.dataset.thumb)));
    r.scrollTop = scroll;
    spoken = [...r.querySelectorAll(".v-words p,.v-task,.v-note,.v-cards p")].map((e) => e.textContent).join(" ");
    if (at) [...r.querySelectorAll("[data-v]")].find((b) => b.dataset.v === at[0] && (b.dataset.n ?? b.dataset.k) === at[1])?.focus({ preventScroll: true });
    else if (!r.contains(document.activeElement)) r.querySelector("footer .primary")?.focus({ preventScroll: true });
    view.pad = r.offsetHeight;
  }
  // Une phrase, puis un choix. Si le panneau se ferme, on n'attend plus rien.
  const ask = (who, text, choices = [["ok", "D’accord"]], more = {}) => new Promise((ok) => panel({ who, text, ...more, foot: choices.map(([v, t, cls], i) => btn("pick", t, `data-n="${v}" class="${cls ?? (i ? "" : "primary")}"`)).join(""), on: { ...more.on, pick: ({ n }) => { tone([587], 0, 0.04); ok(n); } } }));
  const talk = async (who, lines, last = "Suite") => { for (const [i, t] of lines.entries()) await ask(who, t, [["ok", i === lines.length - 1 ? last : "Suite"]]); };
  const ui = { panel, sprite, tone };
  // Une petite attente. Si Alma a fermé le panneau entre-temps, la suite n'a pas lieu.
  const never = () => new Promise(() => {}), hold = (ms) => { const host = act; return wait(ms).then(() => (act === host ? undefined : never())); };
  const euros = (n) => `<b class="v-euro">${n} €</b>`;
  // Ce qu'elle a répondu rejoint le même historique que ses missions, seulement pour une notion vue en classe.
  function keep(o, r, counted) {
    if (!counted || !o.skill || st().skills[o.skill]?.status !== "seen") return;
    const list = r.results ? r.results.map((x) => ({ correct: x.correct, assisted: false, skip: false, dimension: "recognition", fingerprint: `boutique:etiquettes:${x.tray.n}:${x.tray.good}`, prompt: `Étiquette pour ${x.tray.n} (${productOf(x.tray.art)?.name ?? ""})`, answer: x.value, expected: x.tray.good, ms: x.ms, hints: 0, mission: visit(), format: "shop-etiquettes" })) : [{ ...trace(o, r.value, r), mission: visit(), ...(r.confidence ? { confidence: r.confidence } : {}) }];
    for (const t of list) record(st(), o.skill, t);
  }
  // Une « mission » par jour pour le suivi parent : jamais un seul bloc qui grossit.
  const visit = () => "boutique:" + day();
  const need = (kinds) => profile(st()).find((p) => kinds.includes(p.kind));
  async function challenge(o, opts = {}) { const r = await solve(ui, o, opts); keep(o, r, opts.counted ?? true); save(); return r; }

  /* Les habitants sur la place */
  function gather() {
    const party = V.partyDay(st(), day()), step = V.nextStep(st(), day()), d = dice(Number(day().replaceAll("-", "")) + 5), spots = d.mix(STROLL);
    people.clear();
    WHO.forEach((id, i) => {
      const special = party ? RING[id === l().party.who ? 0 : 1 + WHO.filter((k) => k !== l().party.who).indexOf(id)] : id === step.who ? (step.id === "cle" ? [3.35, 5.65] : [11.3, 6.3]) : null, [x, y] = special ?? spots[i];
      people.set(id, { id, x, y, dir: party ? toTable(x, y) : 0, path: [], gone: 0, wait: 2 + d.r(9), blink: d.r(40) / 10, still: Boolean(special), pose: 0, hi: false });
    });
  }
  function layout() {
    const s = l(), extra = [];
    if (s.works.includes("fleuriste")) extra.push({ x0: 2.65, y0: 9.3, x1: 4.4, y1: 9.95 });
    const p = scene.preview ? s.party : s.party; if (p && (p.done.includes("place") && (!p.held || p.held === day()))) extra.push({ x0: 8.85, y0: 7.7, x1: 11.15, y1: 8.35 });
    scenes.place.extra = extra;
    const shop = [];
    if (V.has(st(), "table")) shop.push({ x0: 7.2, y0: 4.95, x1: 8.95, y1: 5.45 });
    if (V.has(st(), "recettes")) shop.push({ x0: 2.55, y0: 0.4, x1: 3.55, y1: 0.75 });
    if (V.has(st(), "musique")) shop.push({ x0: 5.3, y0: 0.4, x1: 5.95, y1: 0.75 });
    scenes.boutique.extra = shop;
  }
  function walkTo(p, to, speed = 1.15) { p.speed = speed; p.path = to; return new Promise((ok) => (p.done = ok)); }
  function stepOne(p, dt) {
    p.blink = p.blink < -0.13 ? 2 + Math.random() * 4 : p.blink - dt;
    p.pose = Math.max(0, p.pose - dt);
    let left = (p.speed ?? 1.15) * dt; p.walking = false;
    while (left > 0 && p.path.length) {
      const [x, y] = p.path[0], d = Math.hypot(x - p.x, y - p.y);
      if (d > 0.03) p.turn = heading(x - p.x, y - p.y);
      if (d <= left) { [p.x, p.y] = p.path.shift(); left -= d; p.gone += d; if (!p.path.length) { const f = p.done; p.done = null; f?.(); } } else { p.x += ((x - p.x) / d) * left; p.y += ((y - p.y) / d) * left; p.gone += left; left = 0; }
      p.walking = true;
    }
    if (p.walking) { p.lag = (p.lag ?? 0) - dt; const diff = ((p.turn - p.dir + 12) % 8) - 4; if (diff && p.lag <= 0) { p.dir = (p.dir + Math.sign(diff) + 8) % 8; p.lag = 0.05; } }
  }
  function step(dt) {
    if (!here()) return;
    bubbles = bubbles.filter((b) => (b.t -= dt) > 0);
    if (scene.music) playAir(dt);
    if (view.scene === "boutique") { guests.forEach((p) => stepOne(p, dt)); return; }
    if (!people.size) gather();
    const { x, y } = view.me, dancing = danced > view.now;
    for (const p of people.values()) {
      const d = Math.hypot(p.x - x, p.y - y), close = d < 1.25 && !dancing && !act;
      if (act && !p.talking && !p.still && d < 1.5 && !p.path.length) p.wait = 0;
      if (close || p.talking) {
        // Elle s'approche : on s'arrête, on se tourne vers elle, et on la salue une fois.
        if (!p.held) { p.held = p.path; p.path = []; }
        p.turn = heading(x - p.x, y - p.y + 0.3); p.lag = (p.lag ?? 0) - dt;
        const diff = ((p.turn - p.dir + 12) % 8) - 4; if (diff && p.lag <= 0) { p.dir = (p.dir + Math.sign(diff) + 8) % 8; p.lag = 0.06; }
        if (!p.hi) { p.hi = true; p.pose = 0.9; tone([784, 988], 0.08, 0.025); }
      } else {
        if (p.held) { p.path = p.held; p.held = null; }
        if (!p.path.length && !p.still && !dancing && view.motion && (p.wait -= dt) < 0) {
          const free = STROLL.filter(([a, b]) => Math.hypot(a - x, b - y) > 1.2 && ![...people.values()].some((o) => o !== p && (Math.hypot(o.x - a, o.y - b) < 1.1 || (o.path.length && Math.hypot(o.path.at(-1)[0] - a, o.path.at(-1)[1] - b) < 0.8))));
          if (free.length) p.path = route(view.grid(), [p.x, p.y], free[Math.floor(Math.random() * free.length)]);
          p.wait = 5 + Math.random() * 10;
        }
        if (!p.path.length && !p.still && p.dir && Math.random() < dt * 0.4) p.dir = 0;
      }
      stepOne(p, dt);
    }
  }
  const frameOf = (p, dancing) => (p.sit ? (p.blink < 0 ? 10 : 11) : p.walking ? 1 + (Math.floor((p.gone / 0.8) * 8) % 8) : p.joy > view.now ? 11 : dancing ? (Math.floor(view.now / 260 + p.id.length) % 2 ? 11 : 9) : p.pose > 0 ? 9 : p.blink < 0 ? 10 : 0);
  function drawPeople(c, list) {
    const { g, s, X, Y, put, pic, oval, motion } = c, dancing = danced > view.now;
    for (const p of list) put(p.y, () => {
      const sheet = pic("hab-" + p.id); if (!sheet) return;
      const hop = dancing && motion ? Math.abs(Math.sin(view.now / 190 + p.id.length)) * 0.11 : 0, breath = p.walking || !motion ? 0 : Math.sin(view.now / 640 + p.id.length) * 0.004;
      if (!p.sit) oval(p.x + 0.05, p.y, 0.27, "#26313a50");
      g.save(); g.translate(X(p.x), Y(p.y, hop + (p.sit ?? 0))); g.scale(1, 1 + breath);
      if (dancing && motion) g.rotate(Math.sin(view.now / 190 + p.id.length) * 0.05);
      drawVillager(g, sheet, 0, 0, s, p.dir, frameOf(p, dancing), VILLAGERS[p.id].size); g.restore();
    });
  }
  /* Accroches du moteur d'affichage */
  const layer = {
    dark: (n) => (view.scene === "place" ? n * 0.42 : 0.04 + n * 0.22),
    lamps: (n) => (view.scene === "place" ? (n > 0.05 ? [[5.9, 6.1, 1.9, 2.2, "255,214,130"], [14.1, 6.1, 1.9, 2.2, "255,214,130"], [5.9, 10.3, 1.9, 2, "255,214,130"], [14.1, 10.3, 1.9, 2, "255,214,130"], [4.4, 4.9, 1, 1.9, "255,205,120"], [15.6, 4.9, 1.2, 1.4, "255,205,120"], ...(scenes.place.extra.some((b) => b.x0 === 8.85) ? [[10, 8.2, 1.2, 2.9, "255,214,140"]] : [])] : []) : [[2, 2.6, 2.6, 2.9, "255,226,170"], [6.9, 2.6, 2.6, 3.2, "255,226,170"]]),
    draw: (c) => {
      layout();
      if (view.scene === "place") { drawPlace(c, scene); drawPeople(c, people.values()); if (dust) drawDust(c); }
      else { drawShop(c, scene); drawPeople(c, guests); }
    },
    air: (c) => view.scene === "place" && view.motion && season(c),
    over: (c) => {
      for (const b of bubbles) bubble(c, b);
      if (view.scene !== "place" || act) return;
      const step = V.nextStep(st(), day()), p = step.who && people.get(step.who);
      if (p) mark(c, p.x, p.y, 1.75 * VILLAGERS[p.id].size); else if (step.id === "service") mark(c, 4.4, 5.2, 2.2);
      if (l().read !== day() && !V.partyDay(st(), day())) mark(c, 7.25, 5.15, 1.62);
    },
  };
  function mark({ g, s, X, Y, now, motion }, x, y, h) {
    const px = X(x), py = Y(y, h + (motion ? Math.sin(now / 260) * 0.05 : 0)), r = s * 0.17;
    g.fillStyle = "#ffcf4a"; g.strokeStyle = "#fffaf0"; g.lineWidth = s * 0.035; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#6a3f12"; g.font = `800 ${s * 0.26}px Baloo, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("!", px, py + s * 0.015);
  }
  function bubble({ g, s, X, Y }, b) {
    const p = b.p, x = X(p.x + 0.42), y = Y(p.y, 1.75 * VILLAGERS[p.id].size), r = s * 0.27;
    g.fillStyle = "#fffaf0"; g.strokeStyle = "#e8d5b7"; g.lineWidth = s * 0.018;
    for (const [dx, dy, q] of [[-0.3, 0.36, 0.035], [-0.2, 0.28, 0.055]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, q * s, 0, 7); g.fill(); g.stroke(); }
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
    if (b.art) { const k = Math.min(1.25, 66 / artOf(b.art)[2]); drawItem(g, b.art, x, y + s * 0.09, s * k); } else { g.fillStyle = b.color ?? "#e2557a"; g.font = `800 ${s * 0.3}px Baloo, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(b.text, x, y + s * 0.02); }
  }
  const pop = (p, what, t = 2.2) => { bubbles = bubbles.filter((b) => b.p !== p); bubbles.push({ p, t, ...what }); };
  // Le temps du dehors suit le calendrier : flocons, pétales, papillons d'été, feuilles.
  function season({ g, s, X, Y, now }) {
    const t = now / 1000, k = Math.floor((new Date().getMonth() % 11.99 + 1) % 12 / 3), color = [["#ffffff"], ["#ffc9dc", "#fff3f7"], [], ["#e08a3a", "#d05a3a", "#e8b84a"]][k]; if (!color.length) return;
    for (let i = 0; i < 26; i++) { const x = (i * 4.37 + Math.sin(t * 0.5 + i) * 0.6 + t * (k === 3 ? 0.35 : 0.12)) % 20, y = 4.8 + (i * 1.93) % 6, h = 3.4 - ((t * (k ? 0.42 : 0.3) + i * 0.71) % 3.4); g.globalAlpha = Math.min(1, h * 2) * 0.85; g.fillStyle = color[i % color.length]; g.save(); g.translate(X(x), Y(y, h)); g.rotate(t + i); g.beginPath(); g.ellipse(0, 0, s * (k ? 0.045 : 0.026), s * 0.026, 0, 0, 7); g.fill(); g.restore(); }
    g.globalAlpha = 1;
  }

  /* Arriver, repartir */
  function enter(id) {
    act = null; guests = []; bubbles = []; dust = null; scene.preview = null; scene.lit = 0; scene.music = null; danced = 0;
    view.life = here(id) ? layer : null; view.me.arm = false; view.me.hidden = false;
    if (!here(id)) return;
    load(); layout();
    if (id === "place") gather();
  }
  function quiet() { scene.preview = null; scene.baking = false; scene.lit = 0; dust = null; view.me.arm = false; view.closer = false; if (view.scene === "boutique") { guests.filter((p) => !p.leaving).forEach(leave); } for (const p of people.values()) p.talking = false; layout(); purse(); }
  async function arrived() {
    if (view.scene === "place") {
      if (V.partyDay(st(), day()) && !l().party.held) { view.go(10, 9.4, () => party(), false); return; }
      if (V.partyDay(st(), day())) dance(6000);
      if (l().read !== day()) return journal();
    } else if (view.scene === "boutique") { view.go(7.4, 2.0, () => { view.face(7); if (!l().total) firstDay(); }, false); }
  }
  /* Le journal */
  function journal() {
    if (kit.busy() || act) return;
    begin({ x: 7.25, y: 5.6 });
    const list = V.news(st(), day(), dayKey), first = l().read !== day();
    if (first) { l().read = day(); V.touch(st()); save(); tone([523, 659, 784]); }
    panel({ title: "Les nouvelles du village", wide: true, text: "", body: `<div class="v-news">${list.map((n) => `<article><canvas width="120" height="120" data-face="${n.who}"></canvas><div><h4>${n.title}</h4><p>${n.text}</p></div></article>`).join("")}</div>`,
      foot: `${btn("hear", "🔊 Écouter")}${btn("workshops","Les ateliers")}${l().parties.length ? btn("album", "Mes souvenirs") : ""}${btn("close", "C’est parti !", 'class="primary"')}`, on: { workshops:()=>{finish();kit.workshops()}, hear: () => kit.speak(list.map((n) => `${n.title}. ${n.text}`).join(" ")), album } });
  }
  function album() {
    const all = [...l().parties].reverse();
    panel({ title: "Mes souvenirs de fête", wide: true, body: `<div class="v-album">${all.map((p, i) => `<figure><canvas width="560" height="380" data-photo="${i}"></canvas><figcaption>L’anniversaire de ${nameOf(p.who)}<small>${new Date(p.day + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}</small></figcaption></figure>`).join("")}</div>`, foot: btn("close", "Fermer", 'class="primary"') });
    root().querySelectorAll("canvas[data-photo]").forEach((c) => photo(c, all[c.dataset.photo]));
  }
  // La photo est redessinée avec les décorations choisies ce jour-là : rien d'autre qu'un petit code dans la sauvegarde.
  async function photo(c, p) {
    await Promise.all([load(), image("place").ready]);
    const g = c.getContext("2d"), s = c.width / 6.6, x0 = 6.7, y0 = 8.9 * SIN - 3.05, X = (x) => (x - x0) * s, Y = (y, h = 0) => (y * SIN - h * COS - y0) * s, list = [], put = (y, f) => list.push([y, f]), flat = [], pic = (n) => image(n).img, b = scenes.place.view;
    g.imageSmoothingQuality = "high"; g.drawImage(pic("place"), (b.x - x0) * s, (b.y - y0) * s, b.w * s, b.h * s);
    const ctx = { g, s, X, Y, put, flat, item: drawItem, pic, state: st(), day: p.day, now: 0, motion: false, night: 0 };
    drawPlace(ctx, { photo: p, lit: 0 });
    WHO.forEach((id) => { const [x, y] = RING[id === p.who ? 0 : 1 + WHO.filter((k) => k !== p.who).indexOf(id)]; put(y, () => drawVillager(g, pic("hab-" + id), X(x), Y(y), s, toTable(x, y), 11, VILLAGERS[id].size)); });
    flat.forEach((f) => f()); list.sort((a, q) => a[0] - q[0]).forEach(([, f]) => f());
    const me = Object.assign(document.createElement("canvas"), { width: 208, height: 284 }); await portrait(me, lookOf(st()), true, 0).catch(() => {}); const k = (s / 200) * 1; g.drawImage(me, X(10.95) - 104 * k, Y(9.65) - 244 * k, 208 * k, 284 * k);
  }

  /* Parler */
  async function meet(id) {
    const p = people.get(id); if (!p || kit.busy() || act) return;
    const step = V.nextStep(st(), day());
    if (step.id === "fete") return party();
    p.talking = true;
    begin({ x: (p.x + view.me.x) / 2, y: Math.max(p.y, view.me.y), size: 5 });
    const v = VILLAGERS[id];
    if (V.meet(st(), id)) { save(); await talk(id, [`Bonjour ! Moi, c’est ${v.name}. On dit que je suis ${v.trait}.`]); }
    if (step.who === id && step.id === "cle") return key1(id);
    if (step.who === id && step.id === "prep") return prepare(id);
    if (V.partyDay(st(), day())) return cheers(id);
    const line = V.recall(st(), id, dayKey) ?? v.hello[Number(day().slice(-1)) % 2], work = V.shopOf(st()) && l().total >= 3 && V.WORKS.find((w) => w.who === id && !l().works.includes(w.id));
    for (let text = line; ;) {
      const c = await ask(id, text, [["conte", "Raconte-moi quelque chose"], ...(work && !l().works.includes(work.id) ? [["travaux", "Tu as l’air embêté·e ?".replace("embêté·e", v.g === "f" ? "embêtée" : "embêté")]] : []), ["fin", "À bientôt !"]]);
      if (c === "fin") return finish();
      if (c === "travaux") return works(id, work);
      const t = V.nextTale(st(), id), fresh = V.hearTale(st(), id, dayKey); save();
      p.pose = 0.9; pop(p, { text: "♥" });
      text = fresh ? t.text : `${v.hint} Le reste de mon histoire, ce sera pour demain !`;
    }
  }
  async function cheers(id) { await talk(id, [id === l().party.who ? "C’est la plus belle fête de ma vie. Merci, merci, merci !" : `Quelle fête ! J’ai repris du gâteau. Deux fois.`], "On danse ?"); finish(); dance(8000); }
  async function works(id, w) {
    const has = V.till(st());
    const c = await ask(id, `${w.before}`, has >= w.price ? [["oui", `Réparer pour ${w.price} €`], ["non", "Plus tard"]] : [["non", "Je reviendrai"]], { body: `<p class="v-task">${w.name} : ${euros(w.price)}. Ta caisse : ${euros(has)}.</p>` });
    if (c !== "oui") return finish();
    if (w.id === "horloge") {
      const n = need(["heure"]) ?? { level: 0, skill: "clock", counted: false }, o = { ...order("heure", Math.min(1, n.level), seed(), { skill: n.skill }), say: "" }, h = Math.floor(o.answer / 2), txt = `Règle-la sur ${h} heure${h > 1 ? "s" : ""}${o.half ? " et demie" : ""}, pour voir si elle marche !`;
      await challenge({ ...o, task: "Règle la grande horloge." }, { who: id, lead: txt, counted: n.counted });
    }
    if (!V.restore(st(), w.id)) return finish();
    V.remember(st(), id, "aide"); save(); purse();
    const at = { fleuriste: SPOTS.flowers, fontaine: SPOTS.fountain, horloge: [10, 5] }[w.id];
    panel({ who: id, text: "Regarde…" }); frame(at[0], at[1], 5.6, 3.6); layout(); view.unstick();
    for (let i = 0; i < 3; i++) { view.burst("etoile", at[0], at[1], 1 + i * 0.5, 14); tone([[523, 659], [659, 784], [784, 1047]][i], 0.1); await hold(420); }
    await talk(id, [w.after], "Avec plaisir !"); finish();
  }
  /* La vieille boutique : on la nettoie, on la peint, on lui donne un nom. */
  async function key1(id) {
    await talk(id, ["Tu vois cette vieille boutique ? C’était la pâtisserie de ma grand-mère.", "J’ai retrouvé sa clé ce matin, au fond d’un pot de farine !"]);
    const c = await ask(id, "Moi, j’ai déjà ma boulangerie. Et si cette pâtisserie devenait la tienne ?", [["oui", "Oh oui !"], ["non", "Plus tard"]]);
    if (c !== "oui") return finish();
    restoreShop();
  }
  async function restoreShop() {
    const d = dice(12), [sx, sy] = SPOTS.shop;
    frame(sx, sy + 0.55, 6.2, 3.9);
    dust = Array.from({ length: 9 }, (_, i) => ({ x: sx - 1.6 + (i % 3) * 1.55 + (d.r(10) - 5) / 30, h: 0.55 + Math.floor(i / 3) * 0.95 + (d.r(10) - 5) / 40, kind: i % 3 }));
    const draw = () => panel({ who: "mila", text: "D’abord, un grand ménage ! Touche la poussière, les feuilles et les toiles d’araignée.", body: `<div class="v-bar"><i style="width:${(1 - dust.length / 9) * 100}%"></i></div>`, foot: btn("sweep", "Un coup de balai"), on: { sweep: () => clean(dust[0]) } });
    let ok; const done = new Promise((r) => (ok = r));
    function clean(q) { if (!q || !dust) return; dust = dust.filter((o) => o !== q); view.burst("poussiere", q.x, sy + 0.1, q.h, 9); view.burst("etoile", q.x, sy + 0.1, q.h, 3); tone([660 + (9 - dust.length) * 55], 0, 0.04); draw(); if (!dust.length) ok(); }
    act.onTouch = (p) => { const hit = dust?.map((q) => [Math.hypot(q.x - p.x, (sy * SIN - q.h * COS) - p.v), q]).sort((a, b) => a[0] - b[0])[0]; if (hit?.[0] < 0.62) clean(hit[1]); };
    draw(); await done; act.onTouch = null; await hold(350);
    dust = null;
    await signShop(false);
  }
  async function signShop(again) {
    const me = st().name.trim(), own = me && me !== "Aventurière" ? me : "", s = V.shopOf(st()), ideas = [own ? `Chez ${own}` : "Chez moi", "Au Petit Nuage", "Miam Miam", "La Bonne Étoile"];
    let color = s?.color ?? 0, name = s?.name || ideas[0];
    await new Promise((ok) => {
      const draw = () => panel({ who: again ? null : "mila", title: again ? "Ma façade" : "", text: again ? "" : "Elle brille ! Choisis sa couleur, et écris son nom sur l’enseigne.", wide: true,
        body: `<div class="v-line v-fronts">${V.COLORS.map((c, i) => btn("color", `<canvas width="150" height="140" data-thumb="boutique_${i}"></canvas>`, `data-n="${i}" aria-pressed="${color === i}" aria-label="${c}"`)).join("")}</div><label class="v-name">Le nom de ta pâtisserie<input type="text" maxlength="22" autocomplete="off" value="${esc(name)}"></label><div class="v-line">${ideas.map((t, i) => btn("idea", esc(t), `data-n="${i}"`)).join("")}</div>`,
        foot: btn("done", again ? "C’est joli !" : "Ouvrir ma pâtisserie !", 'class="primary"'), on: { color: ({ n }) => { read(); color = Number(n); tone([523 + n * 80]); draw(); }, idea: ({ n }) => { name = ideas[n]; draw(); }, done: () => { read(); ok(); } } });
      const read = () => (name = root().querySelector("input").value.trim() || ideas[0]);
      draw();
    });
    V.openShop(st(), day(), name, color); image("dedans-" + color); save(); purse();
    if (again) return shopMenu();
    panel({ who: "mila", text: "Oh…" });
    for (let i = 0; i < 4; i++) { view.burst("etoile", 3.2 + i * 0.8, 4.8, 1 + (i % 2) * 1.4, 14); tone([[523, 659], [587, 740], [659, 880], [784, 1047]][i], 0.09); await hold(330); }
    await talk("mila", [`« ${esc(V.shopOf(st()).name)} » ! Ma grand-mère serait si fière.`, `Voici ${V.START} € pour commencer. Cet argent reste dans la caisse de ta pâtisserie.`]);
    if (await ask("mila", "On entre ?", [["oui", "On entre !"], ["non", "Pas tout de suite"]]) === "oui") { finish(); kit.sail("boutique"); } else finish();
  }
  function drawDust({ g, s, X, Y, put }) {
    put(4.62, () => { for (const q of dust) { const x = X(q.x), y = Y(4.6, q.h), r = s * 0.27; g.save(); g.translate(x, y); g.globalAlpha = 0.92;
      if (q.kind === 0) { g.fillStyle = "#cdbfae"; for (const [a, b, c] of [[-0.5, 0.1, 0.6], [0.4, 0.15, 0.55], [0, -0.3, 0.62]]) { g.beginPath(); g.arc(a * r, b * r, c * r, 0, 7); g.fill(); } g.fillStyle = "#e3d8c9"; g.beginPath(); g.arc(-0.1 * r, -0.25 * r, 0.36 * r, 0, 7); g.fill(); }
      else if (q.kind === 1) { for (const [a, b, c, col] of [[-0.45, 0.1, 0.6, "#c9783a"], [0.4, -0.1, -0.5, "#dba04a"], [0, 0.4, 0.1, "#a9592f"]]) { g.save(); g.translate(a * r, b * r); g.rotate(c); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, r * 0.55, r * 0.28, 0, 0, 7); g.fill(); g.strokeStyle = "#7a4526"; g.lineWidth = s * 0.012; g.beginPath(); g.moveTo(-r * 0.5, 0); g.lineTo(r * 0.5, 0); g.stroke(); g.restore(); } }
      else { g.strokeStyle = "#ffffff"; g.lineWidth = s * 0.02; for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.stroke(); } for (const k of [0.4, 0.75]) { g.beginPath(); for (let i = 0; i <= 6; i++) g.lineTo(Math.cos((i * Math.PI) / 3) * r * k, Math.sin((i * Math.PI) / 3) * r * k); g.stroke(); } }
      g.restore(); } });
  }

  /* Dans la pâtisserie */
  const stockLeft = () => V.sellable(st()).reduce((t, id) => t + V.stock(st(), id), 0);
  const inside = () => begin({ x: 4.6, y: 3.5, size: 6.6, high: 3.7 });
  async function firstDay() {
    inside();
    panel({ who: "moi", text: "" });
    await ask("moi", "La vitrine est vide. Avant d’ouvrir, il faut cuire quelque chose !", [["ok", "Au four !"]], { title: "Ma pâtisserie" });
    if (await bakeFlow()) { if (await ask("moi", "Ça sent bon ! Des clients attendent déjà dehors.", [["ok", "J’ouvre la boutique"], ["non", "Plus tard"]], { title: "Ma pâtisserie" }) === "ok") return shift(); }
    finish();
  }
  function shopMenu() {
    if (kit.busy()) return;
    inside();
    const card = (v, art, t, small) => btn(v, `<canvas width="130" height="130" data-thumb="${art}"></canvas><span><b>${t}</b><small>${small}</small></span>`), n = stockLeft(), t = V.today(st(), day());
    panel({ title: esc(V.shopOf(st()).name), wide: true, body: `<div class="life-list v-menu">${card("serve", "boite", "Ouvrir la boutique", "Quatre clients")}${card("bake", V.has(st(), "four") ? "four_grand" : "four", "Cuire une fournée", n ? `${n} gâteau${n > 1 ? "x" : ""} en vitrine` : "La vitrine est vide")}${card("price", "ardoise", "Mes prix", "L’ardoise")}${card("gear", "table_cafe", "Agrandir", `Ma caisse : ${V.till(st())} €`)}${card("book", "recettes", "Mon carnet", t.n ? `${t.n} client${t.n > 1 ? "s" : ""} aujourd’hui` : "Mes comptes")}${V.has(st(), "musique") ? card("music", "musique", "Musique", "Tout le monde danse") : card("front", "boutique_" + V.shopOf(st()).color, "Ma façade", "Nom et couleur")}</div>`,
      foot: V.has(st(), "musique") ? btn("front", "Changer ma façade") : "", on: { serve: shift, bake: async () => { await bakeFlow(); shopMenu(); }, price: pricing, gear, book, music: airs, front: () => signShop(true) } });
  }
  async function bakeFlow() {
    frame(1.9, 1.7, 5.4, 3.3);
    const list = V.goods(st()), n = need(["tables"]) ?? { level: 0, skill: "tables", counted: false };
    const id = await new Promise((ok) => panel({ title: "Que veux-tu cuire ?", body: `<p class="v-task">La farine et le sucre coûtent ${euros(V.BAKE_COST)}. Ta caisse : ${euros(V.till(st()))}</p><div class="v-cakes">${list.map((p) => { const k = V.stock(st(), p.id), full = k >= V.cap(st()); return btn("take", `<img src="${sprite(p.id)}" alt=""><b>${p.name}</b><small>${full ? "Vitrine pleine" : k + " en vitrine"}</small>`, `data-n="${p.id}" ${full ? "disabled" : ""}`); }).join("")}</div>`, foot: "", on: { take: ({ n: k }) => ok(k) } }));
    const item = productOf(id), b = V.batch(st(), seed(), n.level), o = { ...bakeOrder(item, b.rows, b.cols, n.level), skill: n.skill };
    await challenge(o, { who: null, lead: "", counted: n.counted, sure: n.why === "hesite" });
    scene.baking = true; panel({ title: "Au four…", body: `<div class="v-game"><p class="v-note">Ça gonfle, ça dore… et ça sent bon !</p></div>` });
    tone([392, 440, 494], 0.3, 0.03); const host = act; await wait(1700); scene.baking = false; tone([1047, 1319], 0.12); view.burst("etoile", 1.6, 1.2, 1, 12);
    const r = V.bake(st(), day(), id, o.answer); save(); purse();
    if (act !== host) return never();
    return await ask(r.gift ? "mila" : null, r.gift ? "Ta caisse est presque vide ? Tiens, je t’offre la farine et le sucre !" : "", [["ok", "En vitrine !"]], { title: r.gift ? "" : `${some(r.stock, item)} en vitrine`, body: `<div class="v-goods">${`<img class="v-big" src="${sprite(id)}" alt="">`.repeat(3)}</div>` });
  }
  function pricing() {
    inside(); frame(6.4, 1.2, 5, 3.2);
    const draw = () => panel({ title: "Mes prix", text: "Un petit prix ? Les clients en prennent deux. Un grand prix rapporte plus, mais ils en prennent un seul.", wide: true, body: `<div class="v-prices">${V.goods(st()).map((p) => `<div><img src="${sprite(p.id)}" alt=""><span>${p.name}</span>${btn("less", "−", `data-n="${p.id}" aria-label="Baisser"`)}<b>${V.price(st(), p.id)} €</b>${btn("more", "+", `data-n="${p.id}" aria-label="Monter"`)}</div>`).join("")}</div>`, foot: btn("back", "C’est écrit !", 'class="primary"'),
      on: { less: ({ n }) => { V.setPrice(st(), n, V.price(st(), n) - 1); save(); tone([440], 0, 0.04); draw(); }, more: ({ n }) => { V.setPrice(st(), n, V.price(st(), n) + 1); save(); tone([587], 0, 0.04); draw(); }, back: shopMenu } });
    draw();
  }
  function gear() {
    inside();
    const draw = (note = "") => panel({ title: "Agrandir ma pâtisserie", wide: true, body: `<p class="v-task">Ta caisse : ${euros(V.till(st()))} ${note}</p><div class="v-gear">${V.GEAR.map((g) => { const mine = V.has(st(), g.id), left = V.till(st()) - g.price; return `<article class="${mine ? "mine" : ""}"><canvas width="130" height="110" data-thumb="${g.art}"></canvas><div><h4>${g.name}</h4><p>${g.does}</p></div>${mine ? "<strong>✓</strong>" : btn("buy", `${g.price} €`, `data-n="${g.id}" class="primary" ${left < 0 ? "disabled" : ""}`)}</article>`; }).join("")}</div>`, foot: btn("back", "Retour"),
      on: { back: shopMenu, buy: ({ n }) => { if (!V.buyGear(st(), n)) return; save(); purse(); layout(); view.unstick(); tone([523, 659, 784, 1047]); const at = { table: IN.table, recettes: IN.recipes, musique: IN.music, four: IN.oven, vitrine: IN.case }[n]; view.burst("etoile", at[0], at[1], 0.9, 18); draw("C’est installé !"); } } });
    draw();
  }
  function book() {
    inside();
    const days = Object.entries(l().days).filter(([, d]) => d.n || d.in || d.out).sort().slice(-5).reverse(), t = V.today(st(), day()), favs = l().favs;
    panel({ title: "Mon carnet", wide: true, body: `<div class="v-book"><div class="v-line"><span>Gagné aujourd’hui ${euros(t.in)}</span><span>Dépensé ${euros(t.out)}</span><span>${t.in >= t.out ? "Bénéfice" : "Il manque"} ${euros(Math.abs(t.in - t.out))}</span></div>${days.length > 1 ? `<table><thead><tr><th>Jour</th><th>Clients</th><th>Gagné</th><th>Dépensé</th></tr></thead><tbody>${days.map(([d, v]) => `<tr><td>${d === day() ? "Aujourd’hui" : new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric" })}</td><td>${v.n}</td><td>${v.in} €</td><td>${v.out} €</td></tr>`).join("")}</tbody></table>` : ""}<h4>Leurs gâteaux préférés</h4><div class="v-line">${WHO.map((k) => `<span class="v-fav"><canvas width="90" height="90" data-face="${k}"></canvas>${favs.includes(k) ? `<img src="${sprite(VILLAGERS[k].fav)}" alt="${productOf(VILLAGERS[k].fav).name}">` : "<b>?</b>"}</span>`).join("")}</div></div>`, foot: btn("back", "Retour", 'class="primary"'), on: { back: shopMenu } });
  }
  function airs() {
    inside();
    panel({ title: "Quel air ?", body: `<div class="v-line">${btn("air", "La valse des croissants", 'data-n="valse"')}${btn("air", "La ronde du four", 'data-n="ronde"')}${btn("air", "Le rêve de sucre", 'data-n="reve"')}</div>`, foot: `${btn("stop", "Arrêter")}${btn("back", "Retour", 'class="primary"')}`, on: { air: ({ n }) => dance(12000, n), stop: () => { scene.music = null; danced = 0; view.me.arm = false; }, back: shopMenu } });
  }
  function dance(ms = 8000, air = "ronde") { scene.music = { air, t: 0, i: 0, end: view.now + ms }; danced = view.now + ms; }
  function playAir(dt) {
    const m = scene.music; if (view.now > m.end) { scene.music = null; view.me.arm = false; return; }
    if (view.motion) { view.me.arm = Math.floor(view.now / 260) % 2 === 0; if (Math.random() < dt * 2) { const list = view.scene === "place" ? [...people.values()] : [view.me, ...guests], p = list[Math.floor(Math.random() * list.length)]; if (p) view.burst(Math.random() < 0.5 ? "coeur" : "etoile", p.x, p.y, 1.4, 1); } }
    if ((m.t -= dt) > 0) return;
    m.t = 0.24; const bar = AIRS[m.air][Math.floor(m.i / 4) % 4]; tone([bar[m.i % 4]], 0, 0.035, "triangle"); if (m.i % 4 === 0) tone([bar[0] / 2], 0, 0.04); m.i++;
  }
  function leave(p) { p.leaving = true; p.sit = undefined; p.dir = 4; walkTo(p, [[Math.min(p.x, 7.2), 2.6], [8.55, 1.25], [8.7, 0.75]], 1.6).then(() => (guests = guests.filter((o) => o !== p))); }
  async function shift() {
    inside();
    if (stockLeft() < 4) { await ask("moi", "Il n’y a presque plus rien en vitrine. Je cuis d’abord une fournée.", [["ok", "Au four !"]], { title: "Ma vitrine" }); await bakeFlow(); }
    const d = dice(seed()), turn = newShift(), host = act, queue = d.mix(WHO).slice(0, 4); let won = 0;
    frame(4.7, 3.55, 5, 3.4); view.go(3.72, 3.25, () => view.face(2), false); panel({ title: "La boutique est ouverte !", body: '<p class="v-task">La clochette tinte…</p>' });
    for (const [i, who] of queue.entries()) {
      if (act !== host) return;
      const p = { id: who, x: 8.7, y: 0.8, dir: 0, path: [], gone: 0, blink: 2, pose: 0 }; guests.push(p);
      tone([1319, 1047], 0.14, 0.04); view.me.x > 4.2 && view.go(3.72, 3.25, () => view.face(2), false);
      await walkTo(p, [[8.55, 1.3], [6.6, 2.9], [...IN.customer]], 2.1);
      if (act !== host) return;
      p.dir = 6; p.pose = 0.9; view.face(2); frame(4.7, 3.55, 5, 3.4);
      won += await customer(p, turn, i, d);
      if (act !== host) return;
      if (V.has(st(), "table") && i === queue.length - 1) won += await seated(p);
      if (act !== host) return;
      leave(p); if (i < queue.length - 1) panel({ title: "La boutique est ouverte !", body: '<p class="v-task">La clochette tinte…</p>' }); await wait(350);
    }
    if (V.has(st(), "musique")) dance(5000, d.pick(Object.keys(AIRS)));
    const t = V.today(st(), day()), step = V.nextStep(st(), day());
    const next = await ask("moi", "", [["fin", "Fermer la boutique"], ...(V.GEAR.some((g) => !V.has(st(), g.id) && g.price <= V.till(st())) ? [["gear", "Agrandir"]] : []), ["encore", "Encore des clients"]], { title: `${queue.length} clients servis !`, body: `<div class="v-line v-recap"><span>Gagné ${euros(won)}</span><span>Ta caisse ${euros(V.till(st()))}</span></div>${["prep", "fete"].includes(step.id) ? `<p class="v-note">On t’attend sur la place. ${step.text}</p>` : t.n >= 12 ? '<p class="v-note">Tu as bien travaillé. Et si tu allais te promener sur la place ?</p>' : ""}` });
    if (next === "encore") return shift(); if (next === "gear") return gear(); finish();
  }
  async function customer(p, turn, i, d) {
    const who = p.id, v = VILLAGERS[who], s = seed();
    if (V.meet(st(), who)) await talk(who, [`Bonjour ! Moi, c’est ${v.name}. Ta pâtisserie est magnifique !`]);
    else if (i === 0 || d.r(3) === 0) { const r = V.recall(st(), who, dayKey); if (r) await talk(who, [r]); }
    let n = nextKind(st(), turn, s), goods = V.sellable(st());
    if (["libre", "monnaie"].includes(n.kind) && !goods.length) { await ask("moi", "La vitrine est vide ! Vite, une fournée.", [["ok", "Au four !"]], { title: "Ma vitrine" }); await bakeFlow(); frame(4.7, 3.55, 5, 3.4); goods = V.sellable(st()); }
    let o;
    // Une vente de vitrine ne demande que ce qui s'y trouve vraiment.
    for (let level = n.level, k = 0; ; k++) {
      o = order(n.kind, level, s + k * 7919, { skill: n.skill, prices: V.prices(st()), goods: ["monnaie", "tables"].includes(n.kind) && goods.length ? goods : V.goods(st()).map((g) => g.id), trap: n.slip?.kind ?? "", stock: (id) => V.stock(st(), id) });
      const want = {}; for (const x of o.kind === "monnaie" ? o.list : []) want[x.id] = (want[x.id] ?? 0) + 1;
      if (Object.entries(want).every(([id, q]) => V.stock(st(), id) >= q) || k > 8) break;
      level = Math.max(0, level - 1);
    }
    if (o.kind === "libre") return free(p, turn);
    pop(p, { art: o.item?.id ?? o.list?.[0].id ?? (o.kind === "lecture" ? "boite" : o.trays[0].art) }, 3);
    tone([659, 784], 0.08, 0.03);
    const r = await challenge(o, { who, counted: n.counted, sure: n.why === "hesite" });
    after(turn, o.kind, { correct: r.correct, assisted: r.helped });
    for (const x of o.kind === "monnaie" ? o.list : o.sale ? Array(o.n).fill(o.item) : []) V.sell(st(), x.id);
    const item = o.item?.id ?? o.list?.[0].id; if (item) V.taste(st(), who, item);
    return paid(p, o.pay, r.correct ? d.pick(["Parfait ! Tu comptes comme une vraie pâtissière.", "Merci beaucoup ! C’est exactement ça.", "Bravo, et merci !"]) : "Merci d’avoir pris le temps. Le compte est bon, maintenant !");
  }
  // Un client sans calcul : elle choisit pour lui, et découvre peu à peu ses goûts.
  async function free(p, turn) {
    const who = p.id, v = VILLAGERS[who], choices = V.sellable(st()).map((id) => ({ ...productOf(id), price: V.price(st(), id) })), known = l().favs.includes(who);
    const r = await solve(ui, { kind: "libre", choices, answer: null, task: "Choisis pour cette personne." }, { who, lead: known ? "Tu connais mes goûts. Je te laisse choisir !" : `Je n’arrive pas à choisir ! ${v.hint}` });
    const id = r.last, item = productOf(id), low = V.price(st(), id) <= item.price, sold = V.sell(st(), id, low ? 2 : 1), t = V.taste(st(), who, id);
    after(turn, "libre", {});
    pop(p, { text: "♥" });
    return paid(p, sold * V.price(st(), id) + (t.first ? 3 : 0), t.fav ? `Mmmh ! ${item.g === "f" ? "Une" : "Un"} ${item.name}, mon gâteau préféré !${t.first ? " Tiens, un pourboire !" : " Tu t’en souviens toujours."}` : sold > 1 ? `À ce prix-là, j’en prends deux !` : `Bon choix ! Je prends ${item.g === "f" ? "cette" : "ce"} ${item.name}.`.replace("ce éclair", "cet éclair"));
  }
  async function paid(p, pay, text) {
    V.earn(st(), day(), pay); save(); purse(1); p.joy = view.now + 1500; tone([784, 988, 1319], 0.07); view.burst("etoile", 4.6, 3.4, 1, 8);
    await ask(p.id, text, [["ok", "Au revoir !"]], { body: `<div class="v-line v-recap"><span>+ ${euros(pay)}</span></div>` });
    return pay;
  }
  async function seated(p) {
    await walkTo(p, [[6.6, 3.9], [7.55, 4.75]], 1.7); p.dir = 0; frame(7.4, 4.9, 5, 3.2); view.go(6.5, 5.2, () => view.face(2), false);
    const t = V.nextTale(st(), p.id), fresh = V.hearTale(st(), p.id, dayKey); pop(p, { text: "♪" }, 4);
    await ask(p.id, fresh ? t.text : "Cette petite table est parfaite. Je pourrais rester là tout l’après-midi !", [["ok", "Merci pour l’histoire !"]]);
    V.earn(st(), day(), 2, false); save(); purse(1); tone([1047, 1319], 0.08);
    return 2;
  }

  /* L'anniversaire : cinq préparatifs, puis une vraie nuit. */
  async function prepare(host) {
    const p = V.startParty(st(), day(), seed()); if (!p) return finish(); save();
    const name = nameOf(p.who);
    if (!p.done.length) { const c = await ask(host, `Chut ! ${name} aura bientôt ${V.ageOf(p.who)} ans. On lui prépare une fête surprise ?`, [["oui", "Oui !"], ["non", "Plus tard"]]); if (c !== "oui") return finish(); }
    for (;;) {
      const s = V.nextPrep(p); if (!s) break;
      const c = await ask(host, p.done.length ? "On continue les préparatifs ?" : "Il y a cinq choses à faire. Tu peux t’arrêter quand tu veux.", [["oui", s.name], ["non", "Plus tard"]], { body: `<ol class="v-steps">${V.STEPS.map((x) => `<li class="${p.done.includes(x.id) ? "done" : x === s ? "now" : ""}"><canvas width="90" height="90" data-thumb="${x.art}"></canvas>${x.name}</li>`).join("")}</ol>` });
      if (c !== "oui") return finish();
      await PREP[s.id](host, p);
      V.finishPrep(st(), s.id, day()); V.touch(st()); save(); tone([523, 659, 784]); view.burst("etoile", view.me.x, view.me.y, 1.2, 12);
    }
    layout();
    await talk(host, [`Tout est prêt ! Demain, on fait la surprise à ${name}.`, "Pas un mot, d’accord ? Bonne nuit, et à demain !"], "À demain !");
    finish();
  }
  const PREP = {
    async cartes(host, p) {
      const list = V.replies(p), total = V.headcount(p), who = nameOf(p.who), n = st().skills.problem?.status === "seen" ? "problem" : "reading";
      const o = { kind: "cartes", skill: n, level: 1, answer: total, prompt: `Combien d’invités ? ${list.map((r) => r.n).join(" + ")} + 2`, dimension: "production", help: `Une carte après l’autre : ${list.map((r) => `${nameOf(r.who)}, ${r.n}`).join(" ; ")}. Ajoute ${who} et toi.` };
      let v = "", first = null, note = "", hints = 0; const start = performance.now();
      const ok = await new Promise((done) => {
        const draw = () => panel({ who: host, text: `Voici les réponses des invités. Combien serons-nous, avec ${who} et toi ?`, wide: true, body: `${note ? `<p class="v-note" role="status">${note}</p>` : ""}<div class="v-game"><div class="v-cards">${list.map((r) => `<article><canvas width="90" height="90" data-face="${r.who}"></canvas><p>${r.text}</p></article>`).join("")}</div>${keypad(v)}</div>`, on: {
          key: ({ k }) => { v = k === "back" ? v.slice(0, -1) : (v + k).slice(0, 2); draw(); },
          ok: () => { if (!v) return; if (Number(v) === total) return done(true); first ??= v; note = hints++ ? `${list.map((r) => r.n).join(" + ")} + 2 = ${total}. Écris ${total}.` : o.help; v = ""; tone([330, 294], 0.12, 0.03); draw(); } } });
        draw();
      });
      if (ok && st().skills[n]?.status === "seen") record(st(), n, { correct: !hints, assisted: false, skip: false, dimension: "production", fingerprint: `boutique:cartes:${p.seed}`, prompt: o.prompt, answer: String(first ?? total), expected: String(total), ms: Math.round(performance.now() - start), hints: 0, mission: visit(), format: "shop-cartes" });
      await talk(host, [`${total}, c’est bien ça ! Ça va être une grande fête.`]);
    },
    async parts(host, p) {
      const n = V.headcount(p), item = productOf(VILLAGERS[p.who].fav), prof = need(["tables"]);
      await challenge({ kind: "tables", item, n, each: 2, level: n > 8 ? 1 : 0, answer: n * 2, prompt: `${n} × 2`, skill: prof?.skill ?? "tables", task: `Combien ${ofMany(item)} en tout ?`, help: `${n} + ${n} : le double de ${n}.`, dimension: "production" }, { who: host, lead: `Nous serons ${n}. Chacun aura ${some(2, item)}, les préférés de ${nameOf(p.who)}.`, counted: Boolean(prof?.counted) });
      await talk(host, [`${n * 2} ${item.many} ! Ta boutique va tourner toute la nuit.`]);
    },
    async courses(host, p) {
      const list = V.groceries(p), picked = new Set(); let note = "", misses = 0;
      await new Promise((ok) => {
        const draw = () => panel({ who: host, text: list.text, wide: true, body: `${note ? `<p class="v-note" role="status">${note}</p>` : ""}<div class="v-cakes v-shelf">${list.shelf.map((id) => btn("take", `<img src="${sprite(id)}" alt=""><small>${V.groceryName(id).replace(/^(des|du|de la) /, "")}</small>`, `data-n="${id}" aria-pressed="${picked.has(id)}"`)).join("")}</div>`, foot: `<span>${picked.size} dans le panier</span>${btn("ok", "J’ai tout !", 'class="primary"')}`, on: {
          take: ({ n }) => { picked.has(n) ? picked.delete(n) : picked.add(n); tone([picked.has(n) ? 659 : 440], 0, 0.04); draw(); },
          ok: () => { const miss = list.want.filter((k) => !picked.has(k)), more = [...picked].filter((k) => !list.want.includes(k)); if (!miss.length && !more.length) return ok(); misses++; note = miss.length && misses > 1 ? `Il manque ${miss.map(V.groceryName).join(" et ")}.` : miss.length ? "Relis la liste : il manque quelque chose." : "Relis bien : il y a quelque chose en trop."; if (!miss.length && misses > 1) note = `On n’a pas besoin de cela : ${more.map(V.groceryName).join(", ")}.`; draw(); } } });
        draw();
      });
      if (st().skills.clues?.status === "seen") record(st(), "clues", { correct: !misses, assisted: false, skip: false, dimension: "recognition", fingerprint: `boutique:courses:${p.seed}`, prompt: list.text.slice(0, 140), answer: misses ? "à relire" : "panier juste", expected: "panier juste", ms: 0, hints: 0, mission: visit(), format: "shop-courses" });
      const prof = need(["monnaie"]), rich = V.till(st()) >= list.cost;
      await challenge({ ...payOrder(list.want.slice(0, 3).map((id, i) => ({ id, price: i < 2 ? Math.floor(list.cost / 3) : list.cost - 2 * Math.floor(list.cost / 3) })), list.cost), skill: "money", level: 0 }, { who: host, lead: `Au marché, cela fait ${list.cost} € en tout. À toi de payer !`, counted: prof?.counted ?? false });
      if (rich) V.spend(st(), day(), list.cost); save(); purse();
      if (!rich) await talk(host, ["Garde tes sous, ta caisse est trop légère. C’est moi qui offre !"]);
    },
    async gateau(host, p) {
      const age = candlesOf(p.who), tens = V.ageOf(p.who) >= 20, name = nameOf(p.who); let part = 0, candles = 0, note = ""; p.cake = [...p.cake];
      const keys = ["base", "creme", "garni"], titles = ["Quel parfum ?", "Quelle crème ?", "Que mets-tu dessus ?"];
      await new Promise((ok) => {
        const pic = () => `<canvas class="v-cake" width="340" height="300" data-cake="${p.cake.map((c, i) => (i > part ? 9 : c)).join("")}" data-candles="${candles}"></canvas>`;
        const draw = () => { panel({ who: host, wide: true, text: part < 3 ? titles[part] : tens ? `${name} aura ${V.ageOf(p.who)} ans. On met une bougie pour dix ans. Combien de bougies ?` : `L’an dernier, ${name} avait ${V.ageOf(p.who) - 1} ans. Combien de bougies faut-il cette année ?`, body: `${note ? `<p class="v-note" role="status">${note}</p>` : ""}<div class="v-game v-bake"><canvas class="v-cake" width="340" height="300"></canvas>${part < 3 ? `<div class="v-cakes">${CAKE[keys[part]].map((c, i) => btn("take", `<canvas width="120" height="110" data-thumb="g_${keys[part]}_${i}"></canvas><small>${c[1].replace(/^(de la|des|à la|au) /, "")}</small>`, `data-n="${i}" aria-pressed="${p.cake[part] === i}"`)).join("")}</div>` : `<div class="v-line">${btn("less", "−", 'aria-label="Enlever une bougie"')}<strong class="v-sum">${candles}</strong>${btn("more", "+", 'aria-label="Ajouter une bougie"')}</div>`}</div>`, foot: btn("next", part < 3 ? "Suite" : "C’est prêt !", 'class="primary"'), on: {
          take: ({ n }) => { p.cake[part] = Number(n); tone([587 + n * 70], 0, 0.04); draw(); }, more: () => { candles = Math.min(12, candles + 1); tone([700 + candles * 40], 0, 0.03); draw(); }, less: () => { candles = Math.max(0, candles - 1); draw(); },
          next: () => { note = ""; if (part < 3) { part++; return draw(); } if (candles === age) return ok(); note = tens ? "Compte de dix en dix : une bougie à chaque fois." : `${V.ageOf(p.who) - 1} ans, et un an de plus.`; tone([330, 294], 0.12, 0.03); draw(); } } });
          const c = root().querySelector(".v-cake"); image("bourg").ready.then(() => { const g = c.getContext("2d"); g.clearRect(0, 0, 340, 300); drawCake(g, drawItem, 170, 226, 262, [p.cake[0], part > 0 ? p.cake[1] : -1, part > 1 ? p.cake[2] : -1], candles); }); };
        draw();
      });
      await talk(host, ["Quel gâteau ! On le cache au frais jusqu’à demain."]);
    },
    async place(host, p) {
      scene.preview = p; frame(10, 7.6, 8.6, 4.6);
      for (const [k, title, art] of [["guirlande", "Que pend-on entre les réverbères ?", ["fanion_0", "lampion_1", "fleurette_2"]], ["ballons", "Quels ballons ?", ["ballons_0", "ballons_1", "ballons_2"]], ["nappe", "Et la nappe ?", ["buffet_0", "buffet_1", "buffet_2"]]])
        await new Promise((ok) => { const draw = () => panel({ who: host, text: title, body: `<div class="v-cakes">${V.DECOR[k].map((t, i) => btn("take", `<canvas width="120" height="110" data-thumb="${art[i]}"></canvas><small>${t}</small>`, `data-n="${i}" aria-pressed="${p.decor[k] === i}"`)).join("")}</div>`, foot: btn("next", "C’est beau !", 'class="primary"'), on: { take: ({ n }) => { p.decor[k] = Number(n); V.touch(st()); view.burst("etoile", 10, 7, 1.6, 8); tone([587 + n * 80]); draw(); }, next: () => ok() } }); draw(); });
      // La banderole : des mots à remettre dans l'ordre.
      const good = ["Joyeux", "anniversaire", `${nameOf(p.who)} !`], d = dice(p.seed + 3); let words = d.mix(good), put = [], note = "", misses = 0; if (words[0] === "Joyeux" && words[1] === "anniversaire") words = [words[2], words[0], words[1]];
      await new Promise((ok) => { const draw = () => panel({ who: host, text: "La banderole est tombée, et ses mots sont mélangés ! Tu les remets dans l’ordre ?", body: `${note ? `<p class="v-note" role="status">${note}</p>` : ""}<div class="v-banner">${good.map((_, i) => (put[i] ? btn("off", put[i], `data-n="${i}"`) : "<span></span>")).join("")}</div><div class="v-line">${words.map((w, i) => btn("on", w, `data-n="${i}" class="v-label" ${put.includes(w) ? "disabled" : ""}`)).join("")}</div>`, foot: btn("ok", "Accrocher !", `class="primary" ${put.length < 3 ? "disabled" : ""}`), on: {
        on: ({ n }) => { if (put.length < 3) put.push(words[n]); tone([587], 0, 0.04); draw(); }, off: ({ n }) => { put.splice(n, 1); draw(); }, ok: () => { if (put.join() === good.join()) return ok(); misses++; put = []; note = "Une phrase commence par une majuscule. Et le prénom se place à la fin."; tone([330, 294], 0.12, 0.03); draw(); } } }); draw(); });
      if (st().skills.sentence?.status === "seen") record(st(), "sentence", { correct: !misses, assisted: false, skip: false, dimension: "recognition", fingerprint: `boutique:banderole:${p.who}`, prompt: "Remettre la banderole dans l’ordre", answer: misses ? "à revoir" : good.join(" "), expected: good.join(" "), ms: 0, hints: 0, mission: visit(), format: "shop-banderole" });
      scene.preview = null;
    },
  };
  /* Le jour de la fête */
  async function party() {
    const p = l().party; if (!p || p.held || act || kit.busy() || !V.partyDay(st(), day())) return;
    const n = candlesOf(p.who), name = nameOf(p.who), star = people.get(p.who), v = VILLAGERS[p.who];
    begin({ x: 10, y: 8.6, size: 7.4, high: 4.3 }); view.face(4); view.me.pose = 0;
    danced = view.now + 2600; tone([523, 659, 784, 1047], 0.12); for (const q of people.values()) q.joy = view.now + 2600;
    await ask(p.who, `Oh ! Tout ça, c’est… pour moi ?`, [["ok", "Joyeux anniversaire !"]], { title: "Surprise !" });
    star.pose = 1.2; view.burst("coeur", star.x, star.y, 1.4, 8);
    await talk(p.who, [`${["Des fanions", "Des lampions", "Des fleurs"][p.decor.guirlande]} partout… et ce gâteau ! C’est toi qui as tout préparé ?`], "Avec tout le village !");
    scene.lit = n; frame(10, 8.2, 3.7, 2.5);
    await new Promise((ok) => {
      const blow = () => { if (!scene.lit) return; scene.lit--; tone([500 + scene.lit * 50], 0, 0.04); view.burst("poussiere", 10, 8.1, 1.45, 2); draw(); if (!scene.lit) ok(); };
      const draw = () => panel({ who: p.who, text: "Aide-moi à souffler les bougies ! Touche le gâteau.", body: `<div class="v-line"><strong class="v-sum">${scene.lit}</strong><small>bougie${scene.lit > 1 ? "s" : ""} encore allumée${scene.lit > 1 ? "s" : ""}</small></div>`, foot: btn("blow", "Fff…", 'class="primary"'), on: { blow } });
      act.onTouch = (q, t) => t === "down" && Math.abs(q.x - 10) < 0.9 && blow(); draw();
    });
    act.onTouch = null; frame(10, 8.6, 7.4, 4.3); for (const q of people.values()) q.joy = view.now + 2500; tone([784, 988, 1175, 1568], 0.1); for (let i = 0; i < 5; i++) view.burst("etoile", 8 + i, 8, 2, 8);
    const prof = need(["partage"]), d = dice(p.seed + 99), kids = 3 + d.r(2), each = 2 + d.r(2), item = productOf(v.fav);
    await challenge({ kind: "partage", item, n: kids, total: kids * each, answer: each, skill: "sharing", level: 0, prompt: `${kids * each} ÷ ${kids}`, task: "Partage tout, en parts égales.", help: "Donne un gâteau à chacun, puis recommence jusqu’au dernier.", dimension: "production" }, { who: p.who === "mila" ? "luna" : "mila", lead: `Il reste ${some(kids * each, item)} pour ${kids} gourmands. Tu partages ?`, counted: prof?.counted ?? false });
    V.holdParty(st(), day()); V.remember(st(), p.who, "aide"); save();
    dance(16000, "ronde");
    await ask(p.who, "Et maintenant… tout le monde danse !", [["photo", "Prendre une photo"]]);
    tone([1568], 0, 0.05); frame(10, 8.6, 7.4, 4.3);
    panel({ title: `L’anniversaire de ${name}`, wide: true, body: '<div class="v-album one"><figure><canvas width="700" height="470" data-photo></canvas></figure></div><p class="v-task">Ta photo est gardée au tableau des nouvelles.</p>', foot: btn("end", "Continuer à danser", 'class="primary"'), on: { end: () => { finish(); dance(12000, "valse"); } } });
    photo(root().querySelector("canvas[data-photo]"), l().parties.at(-1));
  }

  /* Ce que la scène propose */
  const spots = {
    "v-home": () => [["Mon jardin", () => kit.sail("out"), 1.9]], "v-street": () => [["Les boutiques", () => kit.sail("rue"), 1.9]], "v-exit": () => [["Sortir", () => leaveShop(), 2.2]],
    "v-board": () => [["Les nouvelles", journal, 1.75]], "v-oven": () => [["Cuire", async () => { inside(); await bakeFlow(); finish(); }, 1.9]], "v-case": () => [["Ma vitrine", shopMenu, 1.45]], "v-counter": () => [["Ouvrir la boutique", shift, 1.6]],
    "v-shop": () => (V.shopOf(st()) ? [["Entrer", () => kit.sail("boutique"), 2.2]] : [["Une vieille boutique", () => kit.say("Elle est fermée. Mila cherche quelqu’un pour la rouvrir !"), 2.2]]),
    "v-fountain": () => (l().works.includes("fontaine") ? [["Faire un vœu", () => { view.burst("goutte", 16.5, 9.3, 1.2, 14); view.burst("etoile", 16.5, 9.3, 1.4, 10); tone([1047, 1319, 1568], 0.12); }, 1.9]] : [["Regarder", () => kit.say("Elle ne coule plus… Gaston sait peut-être pourquoi."), 1.5]]),
    "v-flowers": () => (l().works.includes("fleuriste") ? [["Sentir les fleurs", () => { view.burst("coeur", 3.5, 9.6, 1.1, 8); tone([784, 988], 0.1); const f = ["la rose dit merci", "la tulipe dit bonjour", "le tournesol dit bravo", "la pâquerette dit je suis là"]; kit.say(`Aujourd’hui, ${f[Number(day().slice(-1)) % 4]}.`); }, 1.7]] : []),
  };
  function leaveShop() { kit.sail("place", null, [4.4, 5.35, 0]); }
  const actions = (s) => (spots[s.id]?.() ?? []).map(([label, run, h]) => ({ label, run, x: s.at[0], y: s.at[1], h }));
  function near(x, y) {
    if (view.scene !== "place") return [];
    return [...people.values()].map((p) => [Math.hypot(p.x - x, p.y - y), p]).filter(([d]) => d < 1.15).map(([d, p]) => [d - 0.35, () => [{ label: "Parler à " + nameOf(p.id), run: () => meet(p.id), x: p.x, y: p.y, h: 1.72 * VILLAGERS[p.id].size }]]);
  }
  function talkTo(p) {
    const side = view.me.x < p.x ? -1 : 1, g = view.grid(), c = nearest(g, p.x + side * 0.8, p.y + 0.1); p.talking = true;
    const walking = view.go(c[0] * CELL, c[1] * CELL, () => { view.face(side < 0 ? 2 : 6); p.talking = false; meet(p.id); }, false);
    if (walking) setTimeout(() => !act && (p.talking = false), 6000);
  }
  function tap(p, hit) {
    if (!here()) return false;
    if (view.scene === "place") {
      const who = [...people.values()].sort((a, b) => b.y - a.y).find((q) => hit(q.x, q.y, 0.42, 1.45, 0.1)); if (who) { talkTo(who); return true; }
      for (const [id, x, y, w, h] of [["v-shop", 4.4, 4.6, 1.95, 3.4], ["v-board", 7.25, 5.15, 0.7, 1.3], ["v-fountain", 16.5, 9.15, 1.2, 1.7], ["v-flowers", 3.5, 9.75, 1, 1.6], ["v-home", 1.15, 6.5, 0.6, 1.3], ["v-street", 18.85, 6.5, 0.6, 1.3]]) if (hit(x, y, w, h, 0.25) && spots[id]().length) { kit.visit(scenes.place.spots.find((s) => s.id === id)); return true; }
      if (hit(10, 4.46, 0.9, 3.4)) { const d = new Date(), h = d.getHours() % 12 || 12, m = d.getMinutes(); kit.say(l().works.includes("horloge") ? `Il est ${h} heure${h > 1 ? "s" : ""}${m ? ` ${m}` : " pile"} !` : "La grande horloge est arrêtée. Basile saura peut-être la réparer."); return true; }
      return false;
    }
    for (const [id, [x, y], w, h] of [["v-exit", [8.7, 0.6], 0.7, 1.9], ["v-oven", IN.oven, 0.9, 1.7], ["v-case", IN.case, 1.05, 1.3], ["v-counter", IN.counter, 0.6, 1.1]]) if (hit(x, y, w, h, 0.3)) { kit.visit(scenes.boutique.spots.find((s) => s.id === id)); return true; }
    if (V.has(st(), "musique") && hit(...IN.music, 0.5, 1.1)) { airs(); return true; }
    return false;
  }
  // La flèche mène à la suite de l'histoire, si elle le veut.
  function goal() {
    if (view.scene !== "place" || act) return null;
    const step = V.nextStep(st(), day()), p = step.who && people.get(step.who); if (p) return { x: p.x, y: p.y, label: nameOf(p.id), run: () => talkTo(p) };
    return step.id === "service" ? { x: 4.4, y: 5.2, label: "Ma pâtisserie", run: () => kit.visit(scenes.place.spots[0]) } : null;
  }
  return { enter, arrived, step, tap, actions, near, goal, journal, shopMenu, here, till: () => V.till(st()), people, scene, active: () => Boolean(act), leaveShop };
}
