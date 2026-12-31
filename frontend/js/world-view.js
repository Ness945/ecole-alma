// La scène de « Chez Alma » : images, caméra, marche, compagnon, lumière. Elle montre l'état, elle ne le change jamais.
import { souvenirs } from "./outings.js";
const PRIZES=Object.fromEntries(souvenirs.map(({id},i)=>[id,[i*320,0,320,320,160,250,2.1]]));
import { islands, countFound, islandWorkshop } from "./islands.js";
import { ATLAS as EXTRA } from "./extra-atlas.js";
import { LIVING } from "./living-atlas.js";
import { CARE } from "./care-atlas.js";
import { BOURG } from "./bourg-atlas.js";
import { FINDS } from "./trouvailles-atlas.js";
import { slotOf, TINTS } from "./trouvailles.js";
import { ALMA, PARURES } from "./vignettes-atlas.js";
import { bedOf, cared } from "./care.js";
import { dayKey } from "./core.js";
import { resident,details,seatHeights } from "./living-view.js";
import { ATLAS } from "./world-atlas.js";
import { itemOf, looks, styleOf, world, flowerOf } from "./world-data.js";
import { besideItem, roomSize, scenes, grid, route, slide, nearest, open, flood, plotAt, CELL, PAL_HOME } from "./world-map.js";
import { village, growth, colors } from "./village.js";
const TILT = (40 * Math.PI) / 180;
export const SIN = Math.sin(TILT), COS = Math.cos(TILT);
// Le petit robot (robot-ui.js) : une ligne de l'image par couleur.
const ROBOT={robot:[0,0,200,220,100,180,1.25]};
export const setRobotColor=(k)=>{ROBOT.robot[1]=k*220};
const PPU = 160, GIRL = { w: 208, h: 284, x: 104, y: 244, p: 200 }, PAL = { w: 224, h: 196, x: 112, y: 160, p: 200 };
const SPEED = 2.3, STRIDE = 0.86, INK = "#4a3440";
export const RIM = [6.35, 0.19, 1.1]; // rebord de la fenêtre : x, y, hauteur
const ease = (t) => t * t * (3 - 2 * t), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const heading = (dx, dy) => ((Math.round(Math.atan2(dx, dy) / (Math.PI / 4)) % 8) + 8) % 8;

/* Images : chargées à la demande, gardées ensuite. */
const images = new Map();
export function image(name) {
  if (!images.has(name)) {
    const img = new Image();
    img.src = `./assets/world/${name}.webp`;
    const e = { img, ok: false };
    e.ready = img.decode().then(() => (e.ok = true)).catch(() => (img.complete && img.naturalWidth ? (e.ok = true) : (setTimeout(() => images.delete(name), 4000), false))); // image lue mais préparée trop tard : elle sert quand même ; hors ligne : on réessaie plus tard, sans insister
    images.set(name, e);
  }
  return images.get(name);
}
const pic = (name) => { const e = image(name); return e.ok ? e.img : null; };
const paper = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
// Couche claire teintée d'une couleur (peau, cheveux, compagnon), sans toucher à sa transparence.
function tinted(name, color) {
  const src = pic(name), c = paper(src.width, src.height), g = c.getContext("2d");
  g.drawImage(src, 0, 0);
  g.globalCompositeOperation = "multiply";
  g.fillStyle = color;
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = "destination-in";
  g.drawImage(src, 0, 0);
  return c;
}
const light = (hex, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - t) + 255 * t).toString(16).padStart(2, "0")).join("");
export function lookOf(state, wear = world(state).wear, tints = world(state).tints) {
  const l = state.rpg.look ?? {}, { ami, ...worn } = wear;
  return { skin: looks.skins[l.skin] ?? looks.skins[0], hair: looks.hairs[l.hair] ?? looks.hairs[0], style: styleOf(l.style), ...worn, tints: tints ?? {} };
}
// Le navigateur sait-il tourner une couleur ? Sinon les vêtements gardent celle d'origine, et le bouton n'apparaît pas.
export const canTint = (() => { let ok; return () => (ok ??= (() => { const g = paper(1, 1).getContext("2d"); return typeof g.filter === "string"; })()); })();
const TIED = ["couettes", "chignon", "tresses", "queue"], BASE = ["skin", "face", "eyes", "blink"];
// Ce qu'elle porte, du dessous vers le dessus : [couche, vêtement]. Vu de face, ce qui est dans le dos passe sous la tenue.
export function clothesOf(k, front) {
  const dos = k.dos ? [["acc-" + k.dos, k.dos]] : [], face = [k.face, k.cou].filter(Boolean).map((id) => ["acc-" + id, id]);
  return [...(front ? dos : []), ["outfit-" + k.outfit, k.outfit], ...(front ? [] : dos), ...face, ["hair-" + k.style, null], ...(TIED.includes(k.style) ? [["tie-" + k.style, null]] : []), ...(k.hat ? [["hat-" + k.hat, k.hat]] : [])];
}
const turned = (g, k, id, draw) => { const n = id && k.tints?.[id]; if (n && canTint()) { g.filter = `hue-rotate(${TINTS[n]}deg)`; draw(); g.filter = "none"; } else draw(); };
const lookLayers = (k) => [...BASE, ...clothesOf(k, true).map(([n]) => n)].map((n) => "alma-" + n);
export const loadLook = (k) => Promise.all(lookLayers(k).map((n) => image(n).ready));
const dressed = new Map();
// La planche complète d'Alma habillée : assemblée une fois par tenue, puis simplement recopiée à chaque image.
export function girlSheet(k) {
  const key = JSON.stringify(k);
  if (dressed.has(key)) return dressed.get(key);
  if (!lookLayers(k).every((n) => pic(n))) return void loadLook(k);
  const open = paper(GIRL.w * 11, GIRL.h * 8), g = open.getContext("2d");
  const skin = tinted("alma-skin", k.skin), hair = tinted("alma-hair-" + k.style, light(k.hair, 0.06));
  g.drawImage(skin, 0, 0);
  g.drawImage(pic("alma-face"), 0, 0);
  // Onzième colonne : le même repos, yeux fermés.
  g.drawImage(skin, 0, 0, GIRL.w, open.height, GIRL.w * 10, 0, GIRL.w, open.height);
  g.drawImage(pic("alma-face"), 0, 0, GIRL.w, open.height, GIRL.w * 10, 0, GIRL.w, open.height);
  g.drawImage(pic("alma-blink"), GIRL.w * 10, 0);
  g.drawImage(pic("alma-eyes"), 0, 0);
  // Une bande par groupe de directions : de face (7, 0, 1), puis de profil et de dos (2 à 6).
  for (const [front, y, h] of [[true, 0, 2], [false, 2, 5], [true, 7, 1]])
    for (const [n, id] of clothesOf(k, front)) {
      const l = n.startsWith("hair-") ? hair : pic("alma-" + n), Y = y * GIRL.h, H = h * GIRL.h;
      turned(g, k, id, () => { g.drawImage(l, 0, Y, l.width, H, 0, Y, l.width, H); g.drawImage(l, 0, Y, GIRL.w, H, GIRL.w * 10, Y, GIRL.w, H); });
    }
  if (dressed.size > 3) dressed.delete(dressed.keys().next().value);
  dressed.set(key, open);
  // Les vêtements sont maintenant dans la planche : on rend la mémoire de leurs grandes images.
  for (const [n] of clothesOf(k, true)) images.delete("alma-" + n);
  return open;
}
// Portrait (tête) ou silhouette entière, pour l'en-tête, le tiroir et les boutiques : des vignettes, jamais les grandes planches.
export async function portrait(canvas, k, whole = false) {
  await image("vignettes").ready;
  const src = pic("vignettes");
  if (!src) return;
  // Toujours habillée, même si une tenue venait à manquer dans la planche.
  if (!ALMA["outfit-" + k.outfit]) k = { ...k, outfit: "salopette" };
  const cell = paper(GIRL.w, GIRL.h), c = cell.getContext("2d");
  for (const [n, id] of [["skin"], ["face"], ["eyes"], ...clothesOf(k, true)]) {
    const at = ALMA[n];
    if (!at) continue;
    const one = paper(GIRL.w, GIRL.h), o = one.getContext("2d"), color = n === "skin" ? k.skin : n.startsWith("hair") ? light(k.hair, 0.06) : null, put = () => o.drawImage(src, at[0], at[1], GIRL.w, GIRL.h, 0, 0, GIRL.w, GIRL.h);
    put();
    if (color) { o.globalCompositeOperation = "multiply"; o.fillStyle = color; o.fillRect(0, 0, GIRL.w, GIRL.h); o.globalCompositeOperation = "destination-in"; put(); }
    turned(c, k, id, () => c.drawImage(one, 0, 0));
  }
  const g = canvas.getContext("2d"), [x, y, w, h] = whole ? [0, 0, GIRL.w, GIRL.h] : [14, 6, 180, 180], f = Math.min(canvas.width / w, canvas.height / h);
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.imageSmoothingQuality = "high";
  g.drawImage(cell, x, y, w, h, (canvas.width - w * f) / 2, (canvas.height - h * f) / 2, w * f, h * f);
}
const palSheets = new Map();
export const palOf = (state, wear = state.world?.wear) => { const v = village(state); return { kind: growth(v) ? ["dragon", "licorne", "renard"][v.friend] : "oeuf", color: colors[v.color], deco: wear?.ami || "" }; };
// Sa parure : une image par compagnon, huit directions puis ses quatre poses de face.
export const decoName = ({ kind, deco }) => `par-${kind}-${deco.replace("pal_", "")}`;
const keep = (key, c) => { if (palSheets.size > 9) palSheets.delete(palSheets.keys().next().value); palSheets.set(key, c); return c; };
function palSheet(who) {
  const { kind, color, deco } = who, key = kind + color + (deco ?? "");
  if (palSheets.has(key)) return palSheets.get(key);
  if (![`ami-${kind}-body`, `ami-${kind}-detail`].every((n) => pic(n))) return;
  // Sa parure se charge encore : il reste visible sans elle.
  const extra = deco && pic(decoName(who));
  if (deco && !extra) return palSheet({ kind, color });
  const c = paper(PAL.w * 5, PAL.h * 8), g = c.getContext("2d");
  g.drawImage(tinted(`ami-${kind}-body`, light(color, 0.22)), 0, 0);
  g.drawImage(pic(`ami-${kind}-detail`), 0, 0);
  if (extra) g.drawImage(extra, 0, 0);
  return keep(key, c);
}
// Ses poses de face : il mange, il croque, il dort, il est content. Une ligne par compagnon.
export function palPose(kind, color, deco = "") {
  const key = "pose" + kind + color + deco;
  if (palSheets.has(key)) return palSheets.get(key);
  if (!pic("soins-body") || !pic("soins-detail")) return;
  const extra = deco && pic(decoName({ kind, deco }));
  if (deco && !extra) return palPose(kind, color);
  const c = paper(PAL.w * 4, PAL.h), y = -["oeuf", "dragon", "licorne", "renard"].indexOf(kind) * PAL.h, g = c.getContext("2d");
  g.drawImage(tinted("soins-body", light(color, 0.22)), 0, y);
  g.drawImage(pic("soins-detail"), 0, y);
  if (extra) g.drawImage(extra, 0, PAL.h * 8, PAL.w * 4, PAL.h, 0, 0, PAL.w * 4, PAL.h);
  return keep(key, c);
}
export async function palThumb(canvas, { kind, color, deco }) {
  await Promise.all([image("soins-body").ready, image("soins-detail").ready, image("parures").ready]);
  const s = palPose(kind, color), g = canvas.getContext("2d"), at = deco && PARURES[kind + "-" + deco.replace("pal_", "")];
  if (!s) return;
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.drawImage(s, PAL.w * 3 + 34, 20, 156, 156, 0, 0, canvas.width, canvas.height);
  if (at && pic("parures")) g.drawImage(pic("parures"), at[0] + 34, at[1] + 20, 156, 156, 0, 0, canvas.width, canvas.height);
}
// La vignette de ce qui se porte, sur elle ou sur son compagnon. Ce qui va dans le dos se montre seul, vu de derrière.
export async function wearThumb(canvas, state, id) {
  const it = itemOf(id), slot = slotOf(it), base = { ...lookOf(state), dos: "" };
  if (slot === "ami") return palThumb(canvas, { ...palOf(state), deco: id });
  if (slot === "outfit") return portrait(canvas, { ...base, hat: "", cou: "", [slot]: id }, true);
  if (slot !== "dos") return portrait(canvas, { ...base, ...(slot === "hat" ? {} : { hat: "" }), [slot]: id });
  await image("vignettes").ready;
  const src = pic("vignettes"), at = ALMA["dos-" + id], g = canvas.getContext("2d"), f = canvas.height / GIRL.h;
  if (!src || !at) return;
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.imageSmoothingQuality = "high";
  turned(g, base, id, () => g.drawImage(src, at[0], at[1], GIRL.w, GIRL.h, (canvas.width - GIRL.w * f) / 2, 0, GIRL.w * f, canvas.height));
}
// Un objet de la planche, point au sol en (px, py).
export function drawItem(g, art, px, py, scale, alpha = 1) {
  const s = pic(FINDS[art]?"trouvailles":BOURG[art]?"bourg":ROBOT[art]?"robot":PRIZES[art]?"souvenirs":CARE[art]?"soins":LIVING[art]?"living":EXTRA[art]?"collection":"objets"), a = FINDS[art]??BOURG[art]??ROBOT[art]??PRIZES[art]??CARE[art]??LIVING[art]??EXTRA[art]??ATLAS[art];
  if (!s || !a) return;
  const k = scale / PPU / (a[6] ?? 1);
  if (alpha < 1) g.globalAlpha *= alpha;
  g.drawImage(s, a[0], a[1], a[2], a[3], px - a[4] * k, py - a[5] * k, a[2] * k, a[3] * k);
  if (alpha < 1) g.globalAlpha /= alpha;
}
export function drawBouquet(g, f, px, py, scale, vase = true) {
  const order = [[0, -0.42], [2, 0.42], [1, 0]];
  for (const [i, turn] of order) {
    if (!f[i]) continue;
    g.save();
    g.translate(px + turn * 0.05 * scale, py - (vase ? 0.1 : 0.02) * scale);
    g.rotate(turn);
    drawItem(g, "tige_" + f[i], 0, 0, scale * 1.02);
    g.restore();
  }
  if (vase) drawItem(g, "vase", px, py, scale * 1.05);
}
// Vignette d'un objet, cadrée sur sa forme.
export async function thumb(canvas, draw) {
  await Promise.all([image("robot").ready,image("souvenirs").ready,image("objets").ready,image("collection").ready,image("living").ready,image("soins").ready,image("bourg").ready,image("trouvailles").ready]);
  const g = canvas.getContext("2d");
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.imageSmoothingQuality = "high";
  draw(g, canvas.width, canvas.height);
}
export function drawThumb(g, art, W, H) {
  const a = FINDS[art]??BOURG[art]??ROBOT[art]??PRIZES[art]??CARE[art]??LIVING[art]??EXTRA[art]??ATLAS[art];
  if (!a) return;
  const k = Math.min(W / a[2], H / a[3], (/^(tige|fleur|pousse)/.test(art) ? 2 : 0.9) * (W / 100)) * 0.94, px = (W - a[2] * k) / 2 + a[4] * k, py = (H - a[3] * k) / 2 + a[5] * k;
  drawItem(g, art, px, py, k * PPU * (a[6] ?? 1));
  if(art==="swing")details(g,art,px,py,k*PPU,{motion:false},{},drawItem);
}

export function createView(getState) {
  const canvas = document.createElement("canvas"), g = canvas.getContext("2d", { alpha: false });
  canvas.className = "w-canvas";
  const view = { canvas, scene: "out", me: { x: 6.9, y: 7.05, dir: 1, gone: 0, path: [], pose: 0 }, pal: { x: 7.8, y: 7.4, dir: 7, path: [], hop: 0, gone: 0, wait: 0 }, cam: null, wear: null, wall: null, ghost: null, carry: null, ball: null, hint: null, mark: null, home: true, hour: null, fx: [], keys: new Set(), motion: true };
  const { me, pal } = view;
  let raf = 0, last = 0, iris = null, shade = null, cachedGrid = null, onArrive = null, zoom = 0, blink = 3, idle = 0;
  const st = () => getState(), placed = () => (view.ghost ? { ...world(st()).placed, [view.ghost.id]: view.ghost.bouquet ? { r: "" } : { r: "" } } : world(st()).placed);
  view.placed = placed;
  view.grid = () => {
    const key = view.scene + scenes[view.scene].w + (scenes[view.scene].extra?.length ?? "") + JSON.stringify(placed());
    if (cachedGrid?.key !== key) cachedGrid = { key, g: grid(view.scene, placed()) };
    return cachedGrid.g;
  };
  /* Déplacements */
  view.go = (x, y, done, mark = true) => {
    const path = route(view.grid(), [me.x, me.y], [x, y]);
    onArrive = done ?? null;
    me.path = path;
    if (mark && path.length) view.mark = { x: path.at(-1)[0], y: path.at(-1)[1], t: 0 };
    if (!path.length) arrive();
    return path.length > 0;
  };
  view.stop = () => { me.path = []; onArrive = null; view.mark = null; };
  view.face = (d) => (me.dir = d);
  // Un geste bref (creuser, arroser, lancer) : promesse tenue à la fin.
  view.gesture = (ms = 600) => new Promise((ok) => { me.pose = ms / 1000; me.posed = ok; });
  // Un objet vient d'être posé sur elle : elle fait un pas de côté.
  view.unstick = () => {
    const G = view.grid(), reach = flood(G, ...scenes[view.scene].start), c = nearest(G, me.x, me.y, reach);
    if (c && (!open(G, me.x, me.y) || !reach[Math.round(me.y / CELL) * G.nx + Math.round(me.x / CELL)])) [me.x, me.y] = [c[0] * CELL, c[1] * CELL];
    const p = nearest(G, pal.x, pal.y, reach);
    if (p && !open(G, pal.x, pal.y)) [pal.x, pal.y] = [p[0] * CELL, p[1] * CELL];
    pal.path = [];
  };
  function arrive() {
    me.path = [];
    const f = onArrive;
    onArrive = null;
    f?.();
  }
  function stepMe(dt) {
    let dx = 0, dy = 0;
    const k = view.keys;
    if (k.size && !iris) {
      dx = (k.has("ArrowRight") ? 1 : 0) - (k.has("ArrowLeft") ? 1 : 0);
      dy = (k.has("ArrowDown") ? 1 : 0) - (k.has("ArrowUp") ? 1 : 0);
      if (dx || dy) {
        view.stop();
        const n = Math.hypot(dx, dy), [x, y] = slide(view.grid(), me.x, me.y, (dx / n) * SPEED * dt, (dy / n) * SPEED * dt), moved = Math.hypot(x - me.x, y - me.y);
        me.dir = heading(dx, dy);
        [me.x, me.y] = [x, y];
        me.gone += moved;
        return moved > 0.0005;
      }
    }
    let left = SPEED * dt, moved = false;
    while (left > 0 && me.path.length) {
      const [tx, ty] = me.path[0], d = Math.hypot(tx - me.x, ty - me.y);
      if (d > 0.02) me.turn = heading(tx - me.x, ty - me.y);
      if (d <= left) { [me.x, me.y] = me.path.shift(); left -= d; me.gone += d; moved ||= d > 0; if (!me.path.length) { me.dir = me.turn ?? me.dir; arrive(); break; } }
      else { me.x += ((tx - me.x) / d) * left; me.y += ((ty - me.y) / d) * left; me.gone += left; left = 0; moved = true; }
    }
    if (moved && me.turn !== undefined) {
      // Elle tourne par huitièmes de tour, sans jamais se retourner d'un coup.
      me.lag = (me.lag ?? 0) - dt;
      const diff = ((me.turn - me.dir + 12) % 8) - 4;
      if (diff && me.lag <= 0) { me.dir = (me.dir + Math.sign(diff) + 8) % 8; me.lag = 0.035; }
    }
    return moved;
  }
  function stepPal(dt) {
    pal.think = (pal.think ?? 0) - dt;
    const errand = pal.errand, d = Math.hypot(me.x - pal.x, me.y - pal.y);
    if (view.scene !== "in" && me.walking && !view.home) pal.mud = Math.min(1, (pal.mud ?? 0) + dt / 45);
    if (!errand && !pal.hold && pal.think <= 0) {
      pal.think = 0.35;
      const G = view.grid(), rest = view.scene === "in" && idle > 3.5;
      if (rest && !pal.resting) {
        const bed = bedOf(world(st()), pal.bedId), to = bed ? [bed.x, bed.y] : PAL_HOME;
        pal.gate = bed ? besideItem(G, bed.id, bed, [me.x, me.y]) ?? [pal.x, pal.y] : [7.15, 1.85];
        pal.path = [...route(G, [pal.x, pal.y], pal.gate), to]; pal.resting = true; pal.restBed = bed?.id ?? "";
      }
      else if (!rest) {
        if (pal.resting) { pal.resting = false; pal.inBed = null; pal.path = [pal.gate ?? [7.15, 1.85]]; }
        else if (d > 1.25) {
          const back = [me.x - Math.sin((me.dir * Math.PI) / 4) * 0.75 + 0.2, me.y - Math.cos((me.dir * Math.PI) / 4) * 0.7];
          pal.path = route(G, [pal.x, pal.y], back);
        }
      }
    }
    const v = (errand ? 3.4 : d > 2.4 ? 3.2 : 2.35) * dt, [tx, ty] = pal.path[0] ?? [];
    if (tx === undefined) {
      if (errand) { pal.errand = null; errand(); }
      if (pal.hop % 1 > 0.02) pal.hop = Math.min(Math.ceil(pal.hop), pal.hop + dt * 3.4);
      if (!pal.resting && !pal.hold && d < 2 && !pal.path.length) pal.dir = heading(me.x - pal.x, me.y - pal.y + 0.4);
      // Arrivé dans son panier, il s'endort tout seul.
      if (pal.resting) { pal.dir = 7; pal.inBed = pal.restBed; }
      return;
    }
    const l = Math.hypot(tx - pal.x, ty - pal.y);
    if (l > 0.03) pal.dir = heading(tx - pal.x, ty - pal.y);
    if (l <= v) { [pal.x, pal.y] = pal.path.shift(); } else { pal.x += ((tx - pal.x) / l) * v; pal.y += ((ty - pal.y) / l) * v; }
    pal.hop += dt * (errand ? 4.4 : 3.4);
  }
  view.home0 = PAL_HOME;
  view.palKind = () => palOf(st()).kind;
  view.palGo = (x, y) => new Promise((ok) => { pal.resting = false; pal.inBed = null; pal.path = route(view.grid(), [pal.x, pal.y], [x, y]); pal.errand = ok; });
  view.palJump = () => { pal.hop = Math.floor(pal.hop) + 0.05; };
  /* Passage d'un lieu à l'autre : le rond se referme sur elle, puis s'ouvre dans l'autre lieu. */
  const backdrop = (wall, to = view.scene) => (to==="rue"?"rue":to==="place"?"place":to==="boutique"?"dedans-"+(st().life?.shop?.color??0):islands[to] ? "ile-" + to : to === "out" ? "grand-jardin" : (st().world?.large ? "grande-" : "maison-") + wall);
  view.travel = (to, then) => {
    if (iris) return;
    view.stop();
    iris = { t: 0, to, then, wait: 0 };
  };
  view.setScene = (to, x, y, dir) => {
    view.toy=null;view.fx=[];
    view.scene = to;
    [me.x, me.y, me.dir] = [x, y, dir];
    [pal.x, pal.y] = to === "in" ? [x + 0.55, y - 0.1] : [x + 0.7, y + 0.3];
    Object.assign(pal, { path: [], errand: null, resting: false, inBed: null, dir });
    me.path = [];
    view.cam = null;
  };
  view.busy = () => Boolean(iris) || me.pose > 0;
  /* Effets : gouttes, étoiles, cœurs, poussière. */
  view.burst = (kind, x, y, h = 0.3, n = 8) => {
    if (!view.motion && kind !== "goutte") n = Math.min(n, 3);
    for (let i = 0; i < n; i++) view.fx.push({ kind, x: x + (Math.random() - 0.5) * 0.5, y, h: h + Math.random() * 0.25, vx: (Math.random() - 0.5) * (kind === "goutte" ? 0.5 : 0.9), vh: kind === "goutte" ? 0.2 : 0.8 + Math.random() * 0.8, t: -i * 0.03, life: kind === "coeur" ? 1.2 : 0.8, r: 0.5 + Math.random() * 0.6 });
  };
  /* Caméra */
  const S = () => view.cam.s;
  view.toScreen = (x, y, h = 0) => { const r = canvas.width / (canvas.clientWidth || 1); return [((x - view.cam.x) * S()) / r, ((y * SIN - h * COS - view.cam.y) * S()) / r]; };
  view.toWorld = (clientX, clientY) => {
    const b = canvas.getBoundingClientRect(), u = ((clientX - b.left) / b.width) * canvas.width / S() + view.cam.x, v = ((clientY - b.top) / b.height) * canvas.height / S() + view.cam.y;
    return { x: u, y: v / SIN, v };
  };
  function wanted() {
    const W = canvas.width, H = canvas.height, b = scenes[view.scene].view, tall = H > W;
    let s = !["in","boutique"].includes(view.scene) ? Math.max(W / (tall ? 7.2 : 11.6), H / 10.2, W / 15.8) : Math.max(Math.min(W / 9.9, H / 6.6), tall ? W / 6 : 0);
    if(view.scene==="rue")s=Math.max(W/(tall?5.8:12.5),H/10.25);
    if(islands[view.scene]&&!view.pad)s=Math.max(W/(tall?8.3:13.9),H/10.25);
    if (view.scene === "boutique") s = Math.max(Math.min(W / 10.5, H / 6.75), tall ? W / 6 : 0);
    if (view.home) s = Math.max(W / (tall ? 9.6 : 13.6), H / 10.25, W / 15.8);
    const drawer = view.pad ? (view.pad * W) / (canvas.clientWidth || W) : 0, vw = W / s, vh = (H - drawer) / s;
    let fx = me.x, fy = me.y * SIN - (islands[view.scene]&&!drawer?1.27:.55);
    if (view.ghost && !view.ghost.bouquet) [fx, fy] = [view.ghost.x * 0.6 + me.x * 0.4, view.ghost.y * SIN * 0.8 + (me.y * SIN) * 0.2 - 0.85];
    if(view.ghost?.on && slot(view.ghost.on)){
      const [x,y,h]=slot(view.ghost.on);
      fx=x;fy=y*SIN-h*COS-.28;
    }
    if(view.scene==="rue")fy=2.15;
    if (view.wall) fy = -0.4;
    if(st().world?.large && view.scene==="in"&&!tall&&!view.closer)s=Math.min(W/15.1,H/6.65);
    if (view.closer) s *= 1.45;
    if (view.home) [fx, fy] = tall ? [7.5, 3.6] : [7.6, 2.55];
    const a=view.activity;
    if(a){
      const size=a.size??(a.id==="fish"?2.9:a.id==="lit"?4.4:5.35);
      s=Math.max(s,Math.min(W/size,(H-drawer)/(a.high??(a.id==="fish"?2.0:3.35))));
      fx=a.x;fy=a.y*SIN-(a.base||0)*COS-(a.id==="lit"?.46:a.id==="fish"?.3:a.id==="jump"?1.03:a.id==="pal"?.42:.7);
    }
    const VW = W / s, VH = (H - drawer) / s, pin = (c, size, lo, span) => (size >= span ? lo + (span - size) / 2 : clamp(c - size / 2, lo, lo + span - size));
    return { s, x: pin(fx, VW, b.x + 0.02, b.w - 0.04), y: view.scene === "boutique" && VH > b.h ? b.y : pin(fy, VH, b.y + 0.02, b.h - 0.04) };
  }
  function moveCam(dt) {
    const w = wanted();
    if (!view.cam) return void (view.cam = w);
    const k = view.motion ? 1 - Math.exp(-dt * (zoom > 0 ? 3.2 : 5)) : 1;
    zoom = Math.max(0, zoom - dt);
    for (const p of ["s", "x", "y"]) view.cam[p] += (w[p] - view.cam[p]) * k;
  }
  view.enter = () => { view.home = false; zoom = 2; };
  /* Dessin */
  const X = (x) => (x - view.cam.x) * S(), Y = (y, h = 0) => (y * SIN - h * COS - view.cam.y) * S();
  function oval(x, y, rx, color, h = 0) { g.fillStyle = color; g.beginPath(); g.ellipse(X(x), Y(y, h), rx * S(), rx * S() * SIN, 0, 0, 7); g.fill(); }
  function drawGirl() {
    if (me.hidden) return;
    const k = lookOf(st(), view.wear ?? undefined, view.tints ?? undefined);
    let sheet = girlSheet(k) ?? view.lastSheet;
    // Vêtement introuvable hors ligne : au bout de quatre secondes, elle apparaît dans sa salopette.
    if (!sheet && last - (view.waiting ??= last) > 4000) sheet = girlSheet({ ...k, outfit: "salopette", hat: "", face: "", cou: "", dos: "", tints: {} });
    if (!sheet) return;
    view.lastSheet = sheet;
    const f = me.pose > 0 || me.arm ? 9 : me.walking ? 1 + (Math.floor((me.gone / STRIDE) * 8) % 8) : blink < 0.13 ? 10 : 0, q = S() / GIRL.p, breath = me.walking || !view.motion ? 0 : Math.sin(last / 620) * 0.006;
    oval(me.x + 0.05, me.y + 0.005, 0.25, "#26313a55");
    const d = view.spin ?? me.dir, h = GIRL.h * q * (1 + breath);
    const carry = () => {
      const a = (d * Math.PI) / 4, cx = X(me.x + Math.sin(a) * 0.2), cy = Y(me.y + Math.cos(a) * 0.16, 0.36);
      if (view.carry?.f) drawBouquet(g, view.carry.f, cx, cy, S() * 0.8, false);
      if (view.carry === "ball" && !view.ball) drawItem(g, "balle", cx, cy, S());
      if (view.carry === "arrosoir") drawItem(g, "arrosoir", cx, cy, S() * 0.95);
    };
    const behind = [3, 4, 5].includes(d);
    if (behind) carry();
    g.drawImage(sheet, f * GIRL.w, d * GIRL.h, GIRL.w, GIRL.h, X(me.x) - GIRL.x * q, Y(me.y, me.up || 0) - (GIRL.y / GIRL.h) * h, GIRL.w * q, h);
    if (!behind) carry();
  }
  function drawResident(){
    const a=view.activity,src=pic("poses"),k=lookOf(st());
    if(!a||!src)return drawGirl();
    const drawStanding=(x,y,h,f)=>{
      const sheet=girlSheet(k)??view.lastSheet,q=S()/GIRL.p;
      if(sheet)g.drawImage(sheet,f*GIRL.w,0,GIRL.w,GIRL.h,X(x)-GIRL.x*q,Y(y,h)-GIRL.y*q,GIRL.w*q,GIRL.h*q);
    };
    resident({g,s:S(),X,Y,v:view,k,src,item:drawItem,drawStanding,blink,clothes:(front)=>clothesOf(k,front),strip:(n)=>pic("pose-"+n),turned});
  }
  function drawPal() {
    const who = palOf(st(), view.wear ?? undefined), sheet = palSheet(who), asleep = pal.inBed != null && pal.resting, poses = asleep || pal.pose != null ? palPose(who.kind, who.color, who.deco) : null;
    if (!sheet || pal.hidden) return;
    const p = pal.hop % 1, f = pal.frame ?? (p < 0.04 ? 0 : 1 + Math.min(3, Math.floor(p * 4))), q = S() / PAL.p, up = Math.sin(p * Math.PI) * 0.13, h = up + (pal.h || (asleep ? 0.08 : 0)), pose = asleep ? 2 : pal.pose;
    if (pal.inBed == null && !view.activity?.tub) oval(pal.x + 0.04, pal.y, 0.2, "#26313a50");
    g.save();
    g.translate(X(pal.x), Y(pal.y, h));
    if (pal.tilt) g.rotate(pal.tilt);
    if (pose === 2 && view.motion) g.scale(1, 1 + Math.sin(last / 700) * 0.018);
    poses ? g.drawImage(poses, pose * PAL.w, 0, PAL.w, PAL.h, -PAL.x * q, -PAL.y * q, PAL.w * q, PAL.h * q) : g.drawImage(sheet, f * PAL.w, pal.dir * PAL.h, PAL.w, PAL.h, -PAL.x * q, -PAL.y * q, PAL.w * q, PAL.h * q);
    g.restore();
    if (pal.mud >= 1 && pose !== 2) for (const [dx, dh, r] of [[-0.1, 0.17, 0.05], [0.08, 0.13, 0.04], [0.03, 0.24, 0.028]]) { g.globalAlpha = 0.6; g.fillStyle = "#7a5236"; g.beginPath(); g.ellipse(X(pal.x + dx), Y(pal.y, h + dh), r * S(), r * S() * 0.75, dx * 4, 0, 7); g.fill(); g.globalAlpha = 1; }
    if (pose === 2) { g.save(); g.fillStyle = "#fffbe4"; g.strokeStyle = "#4c386c"; g.lineWidth = S() * 0.014; g.lineJoin = "round"; g.textAlign = "center"; for (let i = 0; i < 3; i++) { const z = view.motion ? (last / 2600 + i / 3) % 1 : (i + 1) / 4; g.globalAlpha = Math.sin(z * Math.PI); g.font = `800 ${S() * (0.1 + z * 0.08)}px Baloo, sans-serif`; g.strokeText("z", X(pal.x + 0.22 + z * 0.25), Y(pal.y, 0.5 + z * 0.45)); g.fillText("z", X(pal.x + 0.22 + z * 0.25), Y(pal.y, 0.5 + z * 0.45)); } g.restore(); }
    if (pal.ball) drawItem(g, "balle", X(pal.x + Math.sin((pal.dir * Math.PI) / 4) * 0.27), Y(pal.y + Math.cos((pal.dir * Math.PI) / 4) * 0.25, 0.28 + up), S());
  }
  // Ce qui n'existe que pendant qu'elle s'occupe de lui : baquet, mousse, éponge, gamelle, pelote qui roule.
  function drawCare(a, put) {
    const s = S(), t = view.now / 1000;
    if (a.tub) {
      put(pal.y - 0.05, () => drawItem(g, "baquet", X(a.tub.x), Y(a.tub.y), s));
      put(pal.y + 0.03, () => {
        for (const b of a.foam) { const r = b.r * s * Math.min(1, (view.now - b.t) / 160 + 0.3), x = X(pal.x + b.dx), y = Y(pal.y, b.h); g.fillStyle = "#ffffff"; g.strokeStyle = "#cfe6f5"; g.lineWidth = s * 0.008; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#e9f6ff"; g.beginPath(); g.arc(x + r * 0.25, y + r * 0.25, r * 0.5, 0, 7); g.fill(); }
        drawItem(g, "baquet_av", X(a.tub.x), Y(a.tub.y), s);
        if (a.sponge) drawItem(g, "eponge", X(a.sponge.x), (a.sponge.v - view.cam.y) * s + s * 0.06, s * 1.1);
        if (a.rain) { g.save(); g.translate(X(pal.x - 0.42), Y(pal.y, 1.0)); g.rotate(0.5 + (view.motion ? Math.sin(t * 7) * 0.05 : 0)); drawItem(g, "arrosoir", 0, 0, s * 0.95); g.restore(); }
      });
    }
    if (a.bowl) put(a.bowl.y, () => {
      const b = a.bowl, x = X(b.x), y = Y(b.y);
      drawItem(g, "gamelle", x, y, s);
      if (b.left > 0) { g.save(); g.beginPath(); g.ellipse(x, y - s * 0.1, s * 0.18, s * 0.3, 0, 0, 7); g.clip(); drawItem(g, b.food, x, y - s * (0.035 + 0.02 * b.left), s * (0.55 + 0.45 * b.left)); g.restore(); }
      if (b.fly) drawItem(g, b.food, X(b.fly.x), Y(b.fly.y, b.fly.h), s);
    });
    if (a.roll) put(a.roll.y, () => {
      const o = a.roll;
      g.strokeStyle = "#f28fae"; g.lineWidth = s * 0.02; g.beginPath(); g.moveTo(X(o.from[0]), Y(o.from[1])); g.quadraticCurveTo(X((o.from[0] + o.x) / 2), Y((o.from[1] + o.y) / 2 + 0.16), X(o.x), Y(o.y)); g.stroke();
      oval(o.x + 0.03, o.y, 0.13, "#26313a44");
      g.save(); g.translate(X(o.x), Y(o.y, 0.15 + (o.h ?? 0))); g.rotate(o.turn); drawItem(g, "pelote_roule", 0, 0.115 * s, s); g.restore();
    });
  }
  // Une envie, dans une bulle : une invitation, jamais un reproche.
  function drawWish() {
    const s = S(), x = X(pal.x + 0.34), y = Y(pal.y, 0.98) + (view.motion ? Math.sin(last / 420) * s * 0.015 : 0), r = s * 0.23;
    g.fillStyle = "#fffaf0"; g.strokeStyle = "#e8d5b7"; g.lineWidth = s * 0.018;
    for (const [dx, dy, q] of [[-0.24, 0.34, 0.035], [-0.17, 0.25, 0.055]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, q * s, 0, 7); g.fill(); g.stroke(); }
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
    const art = { mange: "pomme", lave: "eponge", joue: "pelote_roule" }[view.wish], c = CARE[art];
    if (c) { const k = (r * 1.35) / Math.max(c[2], c[3]), sheet = pic("soins"); if (sheet) g.drawImage(sheet, c[0], c[1], c[2], c[3], x - (c[2] * k) / 2, y - (c[3] * k) / 2, c[2] * k, c[3] * k); }
    else { const k = r * 0.5; g.fillStyle = "#f2557f"; g.beginPath(); g.moveTo(x, y + k); g.bezierCurveTo(x - k * 1.6, y - k * 0.1, x - k * 0.7, y - k * 1.2, x, y - k * 0.35); g.bezierCurveTo(x + k * 0.7, y - k * 1.2, x + k * 1.6, y - k * 0.1, x, y + k); g.fill(); }
  }
  let wishAt = 9;
  function stepWish(dt) {
    if (view.home || view.activity || view.pad || pal.resting || view.life) { view.wish = null; return; }
    if ((wishAt -= dt) > 0) return;
    if (view.wish) { view.wish = null; wishAt = 40; return; }
    const done = cared(st(), dayKey()), left = ["mange", "lave", "joue", "caline"].filter((k) => !done.includes(k));
    view.wish = pal.mud >= 1 && left.includes("lave") ? "lave" : left[0] ?? null;
    wishAt = view.wish ? 9 : 60;
  }
  function drawFx(dt) {
    view.fx = view.fx.filter((e) => (e.t += dt) < e.life);
    for (const e of view.fx) {
      if (e.t < 0) continue;
      e.x += e.vx * dt; e.h += e.vh * dt; e.vh -= (e.kind === "goutte" ? 5 : e.kind === "coeur" ? 0 : 1.6) * dt;
      const a = clamp(((e.life - e.t) / e.life) * 1.6, 0, 1), x = X(e.x), y = Y(e.y, Math.max(0, e.h)), r = e.r * S() * 0.07;
      g.globalAlpha = a;
      if (e.kind === "goutte") { g.fillStyle = "#8fd8f5"; g.beginPath(); g.ellipse(x, y, r * 0.45, r * 0.75, 0, 0, 7); g.fill(); }
      if (e.kind === "terre" || e.kind === "poussiere") { g.fillStyle = e.kind === "terre" ? "#7a4c33" : "#f3ead2"; g.globalAlpha = a * (e.kind === "terre" ? 1 : 0.55); g.beginPath(); g.arc(x, y, r * (e.kind === "terre" ? 0.5 : 0.8 + e.t), 0, 7); g.fill(); }
      if (e.kind === "miette") { g.fillStyle = "#e3b877"; g.beginPath(); g.arc(x, y, r * 0.28, 0, 7); g.fill(); }
      if (e.kind === "bulle") { g.fillStyle = "#ffffff55"; g.strokeStyle = "#ffffffdd"; g.lineWidth = S() * 0.012; g.beginPath(); g.arc(x, y, r * 0.9, 0, 7); g.fill(); g.stroke(); }
      if (e.kind === "etoile") { g.fillStyle = e.r > 0.8 ? "#fff6c9" : "#ffd75e"; g.beginPath(); for (let i = 0; i < 8; i++) { const R = i % 2 ? r * 0.35 : r * 1.25, q = (i * Math.PI) / 4 + e.t; g.lineTo(x + Math.cos(q) * R, y + Math.sin(q) * R); } g.fill(); }
      if (e.kind === "coeur") { const k = r * 1.4; g.fillStyle = "#f2557f"; g.beginPath(); g.moveTo(x, y + k * 0.75); g.bezierCurveTo(x - k * 1.4, y - k * 0.2, x - k * 0.6, y - k * 1.1, x, y - k * 0.35); g.bezierCurveTo(x + k * 0.6, y - k * 1.1, x + k * 1.4, y - k * 0.2, x, y + k * 0.75); g.fill(); }
    }
    g.globalAlpha = 1;
  }
  const flies = [[8.6, 6.2, "#ffffff", 0], [13.2, 6.7, "#ffd166", 2.1], [4.2, 8.1, "#b79af0", 4.4]];
  function drawAir(t) {
    // Papillons et fumée : le jardin respire même quand elle ne bouge pas.
    for (const [bx, by, c, p] of flies) {
      const x = bx + Math.sin(t * 0.31 + p) * 1.3 + Math.sin(t * 0.9 + p) * 0.3, y = by + Math.cos(t * 0.27 + p) * 0.6, h = 0.75 + Math.sin(t * 1.3 + p) * 0.2, w = 0.35 + 0.65 * Math.abs(Math.sin(t * 9 + p)), k = S() * 0.075;
      oval(x, y, 0.05, "#26313a30");
      g.fillStyle = c;
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(X(x) + s * k * 0.55 * w, Y(y, h) - k * 0.25, k * 0.6 * w, k * 0.8, s * 0.5, 0, 7); g.ellipse(X(x) + s * k * 0.4 * w, Y(y, h) + k * 0.4, k * 0.4 * w, k * 0.45, 0, 0, 7); g.fill(); }
      g.fillStyle = INK; g.beginPath(); g.ellipse(X(x), Y(y, h), k * 0.12, k * 0.6, 0, 0, 7); g.fill();
    }
    for (let i = 0; i < 5; i++) { const q = (t * 0.16 + i / 5) % 1; g.globalAlpha = 0.42 * Math.sin(q * Math.PI); g.fillStyle = "#fff"; g.beginPath(); g.arc(X(6.7 + Math.sin(q * 5 + i) * 0.12 + q * 0.55), Y(2.15, 4.75 + q * 1.5), S() * (0.08 + q * 0.2), 0, 7); g.fill(); }
    g.globalAlpha = 1;
  }
  const night = () => { if(view.activity?.night)return 1;const h = view.hour ?? new Date().getHours() + new Date().getMinutes() / 60, d = h < 12 ? clamp((8.2 - h) / 1.4, 0, 1) : clamp((h - 16.8) / 2, 0, 1); return ease(d); };
  function lights() {
    const n = night(), out = view.scene === "out", dark = view.life ? view.life.dark(n) : view.scene==="rue"?n*.18:islands[view.scene] ? n*.23 : out ? n * 0.52 : 0.13 + n * 0.38, w = world(st()), on = [];
    for (const [id, p] of Object.entries(placed())) { const l = itemOf(id)?.light; if (l && p.r === view.scene && !w.off[id]) on.push([p.x, p.y, ...l]);if(l&&p.on&&slot(p.on)&&!w.off[id]){const [x,y,h]=slot(p.on);on.push([x,y,h+l[0],l[1],l[2]]);} }
    if(view.ghost?.on&&slot(view.ghost.on)&&itemOf(view.ghost.id)?.light){const [x,y,h]=slot(view.ghost.on),[dh,r,c]=itemOf(view.ghost.id).light;on.push([x,y,h+dh,r,c]);}
    if (view.ghost && !view.ghost.on && itemOf(view.ghost.id)?.light) on.push([view.ghost.x, view.ghost.y, ...itemOf(view.ghost.id).light]);
    if (out && n > 0.05) for (const x of [3.3, 5, 6.7]) on.push([x, 4.15, x === 5 ? 1.2 : 0.9, 1.5, "255,205,120"]);
    if (view.life) on.push(...view.life.lamps(n));
    if (dark < 0.02) return;
    const W = Math.ceil(canvas.width / 6), H = Math.ceil(canvas.height / 6);
    if (!shade || shade.width !== W || shade.height !== H) shade = paper(W, H);
    const c = shade.getContext("2d");
    c.globalCompositeOperation = "copy";
    c.fillStyle = `rgba(${out || islands[view.scene] || view.scene === "place" ? "28,30,84" : "46,30,74"},${dark})`;
    c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = "destination-out";
    const spot = (ctx, k, [x, y, h, r], stops) => { const px = X(x) * k, fy = Y(y) * k, R = r * S() * k; ctx.save(); ctx.translate(px, fy); ctx.scale(1, SIN * 1.12); const q = ctx.createRadialGradient(0, 0, 0, 0, 0, R); stops.forEach((s, i) => q.addColorStop(i / (stops.length - 1), s)); ctx.fillStyle = q; ctx.fillRect(-R, -R, 2 * R, 2 * R); ctx.restore(); };
    for (const l of on) spot(c, 1 / 6, l, ["#000f", "#000d", "#0007", "#0000"]);
    if (view.scene==="in") for(const windowX of (w.large?[6.6,11.5]:[6.6])) spot(c, 1 / 6, [windowX, 1.6, 0, 2.4], [`rgba(0,0,0,${0.75 * (1 - n)})`, `rgba(0,0,0,${0.35 * (1 - n)})`, "#0000"]);
    g.drawImage(shade, 0, 0, canvas.width, canvas.height);
    g.globalCompositeOperation = "soft-light";
    for (const l of on) spot(g, 1, l, [`rgba(${l[4]},.95)`, `rgba(${l[4]},.55)`, `rgba(${l[4]},0)`]);
    g.globalCompositeOperation = "source-over";
    for (const [x, y, h, , c2] of on) { const R = S() * 0.55, q = g.createRadialGradient(X(x), Y(y, h), 0, X(x), Y(y, h), R); q.addColorStop(0, `rgba(${c2},${.16+n*.39})`); q.addColorStop(1, `rgba(${c2},0)`); g.fillStyle = q; g.fillRect(X(x) - R, Y(y, h) - R, 2 * R, 2 * R); }
  }
  function slot(on) {
    if(on==="rebord")return view.scene==="in"?RIM:null;
    const it=itemOf(on);
    if(!it?.top || it.tab!==view.scene)return null;
    const t=view.ghost?.id===on?view.ghost:placed()[on];
    return t&&(t.r===view.scene||t===view.ghost)?[t.x,t.y-.02,it.top]:null;
  }
  view.slot = slot;
  function draw(dt) {
    const t = last / 1000, w = world(st()), s = S(), out = view.scene === "out", b = scenes[view.scene].view;
    g.imageSmoothingQuality = "medium";
    g.fillStyle = islands[view.scene]?.ground ?? (out || view.scene === "place" ? "#5d9a45" : view.scene === "boutique" ? "#efd9c4" : "#3b2a3d");
    g.fillRect(0, 0, canvas.width, canvas.height);
    const wall=itemOf(view.wall??w.wall).art;
    // Le temps qu'un papier peint arrive, on garde l'ancien : jamais d'écran vide.
    const key = view.scene + b.w, bg = pic(backdrop(wall)) ?? (view.lastBack?.key === key ? view.lastBack.bg : null);
    if (bg) view.lastBack = { key, bg };
    if (bg) g.drawImage(bg, (b.x - view.cam.x) * s, (b.y - view.cam.y) * s, b.w * s, b.h * s);
    // Sous un grand panneau, le décor continue : le carrelage se raccorde tous les deux carreaux, la haie se répète en miroir.
    if (bg && view.life) {
      const shop = view.scene === "boutique", band = Math.round(bg.height * (shop ? 478 / 1035 : 0.15)), h = (band / bg.width) * b.w;
      for (let y = b.y + b.h - 0.01, flip = !shop; y < view.cam.y + canvas.height / s; y += h - 0.01) {
        g.save();
        g.translate((b.x - view.cam.x) * s, (y - view.cam.y + (flip ? h : 0)) * s);
        if (flip) g.scale(1, -1);
        g.drawImage(bg, 0, bg.height - band, bg.width, band, 0, 0, b.w * s, h * s);
        g.restore();
        if (!shop) flip = !flip;
      }
    }
    if (out) {
      const d = Math.hypot(me.x - 5, me.y - 4.3), leaf = view.home ? null : d < 0.8 ? "porte-2" : d < 1.55 ? "porte-1" : null;
      if (leaf && pic(leaf)) g.drawImage(pic(leaf), (4.2 - view.cam.x) * s, (0.9 - view.cam.y) * s, 1.6 * s, 2.2 * s);
    }
    const furniture=(id,it,x,y,alpha=1,preview=false)=>{
      drawItem(g,id==="fish"?"tank":it.art,x,y,s,alpha);
      details(g,id,x,y,s,view,w,drawItem,preview);
    };
    const list = [], put = (y, f) => list.push([y, f]), all = placed(), flat = [];
    if (out) {
      put(4.6, () => { const under = me.y < 4.5 && me.y > 1.2 && Math.abs(me.x - 12.6) < 1.9; view.tree = (view.tree ?? 1) + ((under ? 0.45 : 1) - (view.tree ?? 1)) * Math.min(1, dt * 6); drawItem(g, "arbre", X(12.6), Y(4.6), s, view.tree); });
      put(7.3, () => drawItem(g, "massif", X(14.2), Y(7.3), s));
      put(9.45, () => drawItem(g, "atelier", X(13.4), Y(9.45), s));
      put(9.95, () => drawItem(g, "panier", X(11.02), Y(9.95), s));
      if (view.carry !== "arrosoir") put(8.62, () => drawItem(g, "arrosoir", X(6.42), Y(8.62), s));
      for (const [i, p] of Object.entries(w.plants)) {
        const [x, y] = plotAt(+i), wet = p.s === 1 && p.day === view.day && p.c >= st().completed.length || (p.s === 2) || view.wet === +i;
        flat.push(() => drawItem(g, wet ? "humide" : "sec", X(x), Y(y, 0.05), s * 1.25));
        const pop = view.pop?.plot === +i ? clamp((last - view.pop.at) / 420, 0, 1) : 1, k = pop < 1 ? Math.sin(pop * 2.1) * 1.14 : 1, sway = view.motion ? Math.sin(t * 1.4 + i * 1.7) * 0.025 : 0;
        if (p.s) put(y, () => { g.save(); g.translate(X(x), Y(y, 0.08)); g.rotate(sway); drawItem(g, p.s === 2 ? "fleur_" + p.k : "pousse", 0, 0, s * k * (p.s === 1 ? 1.35 : 1.05)); g.restore(); });
      }
      if (view.hole !== undefined && view.hole !== null) { const [x, y] = plotAt(view.hole); flat.push(() => { drawItem(g, "sec", X(x), Y(y, 0.05), s * 1.25); oval(x, y, 0.1, "#3f2618", 0.09); }); }
    } else if (view.scene==="in" && !bedOf(w)) put(PAL_HOME[1] - 0.12, () => drawItem(g, "coussin", X(PAL_HOME[0]), Y(PAL_HOME[1] - 0.05), s));
    for (const [id, p] of Object.entries(all)) {
      const it = itemOf(id);
      const support=p.on && it && slot(p.on);
      const [px,py,base]=support||[p.x,p.y,0];
      if (support || p.r === view.scene) it.flat ? flat.push(() => drawItem(g, it.art, X(px), Y(py), s)) : put(py+(support ? .045 : 0), () => {
        if (view.activity?.away === id) return;
        if (view.activity?.squash && id === "tunnel") { g.save(); g.translate(X(px), Y(py)); g.scale(1 + view.activity.squash, 1 - view.activity.squash); drawItem(g, it.art, 0, 0, s); g.restore(); return; }
        const toy=view.toy;
        if(!toy||toy.id!==id)return furniture(id,it,X(px),Y(py,base));
        const q=Math.min(1,(view.now-toy.start)/(toy.height>1?1600:820));
        const lift=Math.sin(q*Math.PI)*toy.height;
        g.save();g.translate(X(px),Y(py,base+lift));g.rotate(Math.sin(q*4*Math.PI)*.11);
        drawItem(g,it.art,0,0,s);g.restore();
        if(q>=1)view.toy=null;
      });
      if (view.scene==="in" && w.bouquets[id] && slot(p.on)) { const [x, y, h] = slot(p.on); put(y + 0.03, () => drawBouquet(g, w.bouquets[id].f, X(x), Y(y, h), s * 0.92)); }
    }
    const gh = view.ghost;
    if (gh) {
      const it = itemOf(gh.id);
      if (gh.on && !gh.bouquet && slot(gh.on)) {
        const [x,y,h]=slot(gh.on);
        put(y+.05,()=>furniture(gh.id,it,X(x),Y(y,h+.025),1,true));
      } else if (gh.bouquet) { const q = slot(gh.on); if (q) put(q[1] + 0.05, () => drawBouquet(g, gh.bouquet, X(q[0]), Y(q[1], q[2]), s * 0.92)); }
      else {
        flat.push(() => {
          // Grille discrète et socle vert ou rouge : on voit tout de suite si l'objet tient là.
          g.fillStyle = "#ffffff66";
          for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const x = Math.round(gh.x * 2) / 2 + i * 0.5, y = Math.round(gh.y * 2) / 2 + j * 0.5; if (x > 0.2 && x < scenes[view.scene].w - 0.2 && y > 0.5 && y < scenes[view.scene].h - 0.3) { g.globalAlpha = Math.max(0, 1 - Math.hypot(i, j) / 5.5); g.beginPath(); g.ellipse(X(x), Y(y), s * 0.028, s * 0.02, 0, 0, 7); g.fill(); } }
          g.globalAlpha = 1;
          const W = (it.w + 0.3) * s, H = (it.d + 0.3) * SIN * s;
          g.fillStyle = gh.ok ? "#6fe08a88" : "#ff5a4f88"; g.strokeStyle = gh.ok ? "#f4fff2" : "#fff0ee"; g.lineWidth = s * 0.035; g.setLineDash([s * 0.12, s * 0.08]);
          g.beginPath(); g.roundRect(X(gh.x) - W / 2, Y(gh.y) - H / 2, W, H, s * 0.16); g.fill(); g.stroke(); g.setLineDash([]);
        });
        const lift = view.motion ? 0.05 + Math.sin(t * 4) * 0.02 : 0.05, f = () => furniture(gh.id,it,X(gh.x),Y(gh.y,lift),gh.ok?1:.6,true);
        it.flat ? flat.push(f) : put(gh.y, f);
      }
    }
    view.life?.draw({ g, s, X, Y, put, flat, item: (c, art, x, y, k, alpha) => drawItem(c, art, x, y, k, alpha), pic, oval, state: st(), day: view.day, now: view.now, motion: view.motion, night: night(), dt });
    if (view.mark) { const m = view.mark, q = view.motion ? (m.t % 0.9) / 0.9 : 0.5; m.t += dt; flat.push(() => { g.lineWidth = s * 0.04; g.strokeStyle = `rgba(255,255,255,${0.95 - q * 0.75})`; g.beginPath(); g.ellipse(X(m.x), Y(m.y), s * (0.12 + q * 0.2), s * (0.12 + q * 0.2) * SIN, 0, 0, 7); g.stroke(); oval(m.x, m.y, 0.085, "#ffcf4a"); }); if (!me.path.length) view.mark = null; }
    flat.forEach((f) => f());
    const act=view.activity;
    if(act&&Object.hasOwn(seatHeights,act.id))put(act.y+.1,drawResident);
    else put(me.y,drawGirl);
    if (act?.id === "pal") drawCare(act, put);
    else if (view.wish && !act) put(pal.y + 0.002, drawWish);
    if (pal.inBed) put(pal.y + 0.012, () => drawItem(g, pal.inBed + "_av", X(pal.x), Y(pal.y), s));
    if(!act?.friend)put(pal.y + 0.001, drawPal);
    else put(act.y+.12,()=>{const sheet=palSheet(palOf(st())),q=s/PAL.p;if(sheet)g.drawImage(sheet,0,0,PAL.w,PAL.h,X(act.x+.41)-PAL.x*q,Y(act.y+.07,.396)-PAL.y*q,PAL.w*q,PAL.h*q);});
    if (view.ball) { const o = view.ball; put(o.y, () => { oval(o.x, o.y, 0.09, "#26313a44"); drawItem(g, "balle", X(o.x), Y(o.y, o.h), s); }); }
    if (view.drop) { const o = view.drop; put(o.y + 0.02, () => { g.fillStyle = "#6b4a2b"; g.beginPath(); g.ellipse(X(o.x), Y(o.y, o.h), s * 0.035, s * 0.05, 0.4, 0, 7); g.fill(); }); }
    if(islands[view.scene]){
      for(const {at:[x,y],key} of scenes[view.scene].spots){
        if(!w.found.includes(key))continue;
        const [icon]=islandWorkshop(view.scene,key);
        put(y-.03,()=>{
          g.save();
          g.translate(X(x),Y(y));
          g.fillStyle="#67442545";
          g.beginPath();g.ellipse(0,0,.42*s,.13*s,0,0,7);g.fill();
          g.translate(-.53*s,-.96*s+(view.motion?Math.sin(t*2+x)*s*.035:0));
          drawThumb(g,icon,s*1.06,s*1.06);
          g.restore();
        });
      }
    }
    list.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
    if (out && view.motion) drawAir(t);
    if(islands[view.scene]){
      for(const {at:[x,y],key} of scenes[view.scene].spots) if(!w.found.includes(key))
        {
          const px=X(x),py=Y(y,.15)+(view.motion?Math.sin(t*3+x)*s*.055:0);
          const glow=g.createRadialGradient(px,py-.25*s,0,px,py-.25*s,.57*s);
          glow.addColorStop(0,"#fff6a9");glow.addColorStop(1,"#fff7b100");g.fillStyle=glow;
          g.fillRect(px-.6*s,py-.86*s,s*1.2,s*1.2);
          drawItem(g,"gem-"+view.scene,px,py,s);
        }
      if(view.motion) for(let j=0;j<42;j++){
        const snow=view.scene==="frost", x=(j*5.31+t*.12)%16,y=snow?(j*3.1+t*.48)%13:6+j%7+Math.sin(j+t)*.55;
        g.fillStyle=view.scene==="grove"?"#fff99a":"#ffffffaa";
        g.beginPath();g.arc(X(x),Y(y),s*(.019+.013*Math.sin(t*2+j)),0,7);g.fill();
      }
    }
    view.life?.air({ g, s, X, Y, now: view.now });
    lights();
    drawFx(dt);
    view.life?.over({ g, s, X, Y, now: view.now, motion: view.motion });
    if (iris) {
      const r = Math.hypot(canvas.width, canvas.height) * 0.55, q = iris.t < 1 ? 1 - ease(iris.t) : ease(iris.t - 1), cx = X(me.x), cy = Y(me.y, 0.5);
      g.fillStyle = "#3b2a3d"; g.beginPath(); g.rect(0, 0, canvas.width, canvas.height); g.arc(cx, cy, Math.max(0.01, q * r * 1.35), 0, 7, true); g.fill("evenodd");
    }
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    view.now = now;
    roomSize(st().world?.large);
    const r = Math.min(window.devicePixelRatio || 1, 2), k = Math.min(1, Math.sqrt(2.6e6 / (canvas.clientWidth * canvas.clientHeight * r * r || 1))), W = Math.round(canvas.clientWidth * r * k), H = Math.round(canvas.clientHeight * r * k);
    if (!W || !H) return;
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; view.cam = null; }
    if (iris) {
      const before = iris.t;
      // L'écran reste fermé tant que le décor d'arrivée n'est pas là, trois secondes au plus.
      if (iris.there && iris.wait < 3 && !pic(backdrop(itemOf(world(st()).wall).art))) iris.wait += dt;
      else iris.t += dt / 0.42;
      if (before < 1 && iris.t >= 1) { const i = iris; i.t = 1; i.there = true; i.to(); i.then?.(); }
      if (iris.t >= 2) iris = null;
    }
    const before = Math.floor((me.gone / STRIDE) * 2);
    me.walking = me.pose > 0 ? false : stepMe(dt);
    if (me.pose > 0 && (me.pose -= dt) <= 0) { me.pose = 0; const f = me.posed; me.posed = null; f?.(); }
    idle = me.walking || view.ghost ? 0 : idle + dt;
    blink = blink < 0 ? 2 + Math.random() * 3 : blink - dt;
    if (me.walking && Math.floor((me.gone / STRIDE) * 2) !== before) { if (view.motion) { view.burst("poussiere", me.x, me.y, 0.02, 1); if ((view.wear ?? world(st()).wear).outfit === "fee" || (islands[view.scene] && countFound(world(st()),view.scene)===3)) view.burst("etoile", me.x, me.y, 0.5, 2); } view.onStep?.(); }
    if(!view.activity?.friend)stepPal(dt);
    stepWish(dt);
    moveCam(dt);
    draw(dt);
    view.onFrame?.(dt);
  }
  view.start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  view.pause = () => { cancelAnimationFrame(raf); raf = 0; view.keys.clear(); };
  view.running = () => raf !== 0;
  view.night = night;
  return view;
}
