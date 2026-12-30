// Le terrain de « Chez Alma » : ce qui bloque, où l'on marche, comment on contourne, où un objet peut se poser.
// x va vers la droite, y vers le bas de l'écran, en unités du monde (Alma mesure un peu plus d'une unité). Rien ne dessine ici.
import { shops } from "./outings.js";
import { islands } from "./islands.js";
import { itemOf, PLOTS } from "./world-data.js";
export const CELL = 0.25;
const RX = 0.26, RY = 0.17; // demi-largeur et demi-profondeur d'Alma au sol
const box = (x0, y0, x1, y1) => ({ x0, y0, x1, y1 });
export const plotAt = (i) => [1.9 + (i % 4) * 1.15, 8.0 + Math.floor(i / 4) * 1.15];
export const PAL_HOME = [7.95, 1.3];
// use : où Alma se place, look : vers où elle se tourne, hit : la zone à toucher (en unités d'écran autour du point).
export const scenes = {
  rue: {
    w:26,h:12,view:{x:0,y:-2.5,w:26,h:10.3},start:[13,6.65],
    walls:[box(0,0,26,4.78),box(0,8.94,26,12),box(0,0,1.22,12),box(24.78,0,26,12)],
    spots:shops.map(({x,index})=>({id:"shop",index,at:[x,4.45],use:[x,5.25],near:.88,look:4}))
  },
  // La place du village et la pâtisserie d'Alma : leurs gestes sont dans village-scene.js. « extra » : ce qui s'y ajoute avec le temps.
  place: {
    w: 20, h: 12, view: { x: 0, y: -2.5, w: 20, h: 10.3 }, start: [2.1, 6.6], extra: [],
    walls: [box(0, 0, 20, 4.8), box(0, 10.75, 20, 12), box(0, 0, 0.7, 12), box(19.3, 0, 20, 12), box(6.55, 4.8, 7.95, 5.3), box(12.05, 4.8, 13.45, 5.2), box(15.35, 8.6, 17.65, 9.65), box(5.75, 6.0, 6.05, 6.2), box(13.95, 6.0, 14.25, 6.2), box(5.75, 10.2, 6.05, 10.4), box(13.95, 10.2, 14.25, 10.4)],
    spots: [
      { id: "v-shop", at: [4.4, 4.7], use: [4.4, 5.25], look: 4, near: 0.95 }, { id: "v-board", at: [7.25, 5.15], use: [7.25, 5.7], look: 4, near: 0.75 },
      { id: "v-fountain", at: [16.5, 9.15], use: [16.5, 10.05], look: 4, near: 0.8 }, { id: "v-flowers", at: [3.5, 9.75], use: [3.5, 10.35], look: 4, near: 0.8 },
      { id: "v-home", at: [1.15, 6.5], use: [1.25, 6.95], look: 6, near: 0.6 }, { id: "v-street", at: [18.85, 6.5], use: [18.75, 6.95], look: 2, near: 0.6 },
    ],
  },
  boutique: {
    w: 10, h: 6, view: { x: -0.4, y: -2.4, w: 10.8, h: 6.9 }, start: [8.7, 1.5], extra: [],
    walls: [box(-1, -1, 11, 0.45), box(-1, 0, 0.05, 6), box(9.95, 0, 11, 6), box(-1, 5.9, 11, 7), box(0.75, 0, 2.3, 1.0), box(0.65, 3.0, 2.35, 3.6), box(4.15, 2.25, 5.05, 4.35)],
    spots: [
      { id: "v-exit", at: [8.7, 0.7], use: [8.7, 0.95], look: 4, near: 0.6 }, { id: "v-oven", at: [1.5, 1.0], use: [1.5, 1.55], look: 4, near: 0.85 },
      { id: "v-case", at: [1.5, 3.4], use: [1.5, 4.0], look: 4, near: 0.8 }, { id: "v-counter", at: [4.6, 3.3], use: [3.72, 3.2], look: 2, near: 0.75 },
    ],
  },
  out: {
    w: 22, h: 16, view: { x: 0, y: -2.5, w: 22, h: 12.9 }, start: [6.9, 7.05],
    walls: [box(0, 0, 0.72, 16), box(21.28, 0, 22, 16), box(0, 0, 22, 1.15), box(0, 0, 8.25, 4.18), box(2.2, 0, 3.35, 4.55), box(6.65, 0, 7.75, 4.55), box(0, 15.62, 8.55, 16), box(10.45, 15.62, 22, 16), box(8.55,15.95,10.45,16),
      box(1.2, 7.35, 6.04, 9.82), box(12.3, 4.4, 12.92, 4.78), box(13.05, 7.0, 15.4, 7.65), box(12.85, 9.15, 13.95, 9.7), box(10.75, 9.75, 11.3, 10.1), box(0, 5.1, 1.35, 6.65), box(20.8, 4.65, 22, 5.15), box(20.85, 14.65, 22, 15.2), box(0, 10.85, 1.32, 11.4)],
    spots: [
      { id: "door", at: [5, 3.95], use: [5, 4.4], look: 4, near: 0.95 },
      { id: "gate", at: [9.5, 16], use: [9.5, 15.6], look: 0, near: 0.6 },
      { id: "massif", at: [14.2, 7.3], use: [13.75, 7.95], look: 4, near: 0.85 },
      { id: "atelier", at: [13.4, 9.45], use: [13.4, 9.98], look: 4, near: 0.8 },
      { id: "panier", at: [11.02, 9.92], use: [11.0, 10.35], look: 4, near: 0.75 },
      ...Array.from({ length: PLOTS }, (_, i) => { const [x, y] = plotAt(i); return { id: "plot", plot: i, at: [x, y], use: i < 4 ? [x, 7.15] : [x, 10.05], look: i < 4 ? 0 : 4, near: 0.62 }; }),
    ],
  },
  in: {
    w: 9, h: 6, view: { x: -0.6, y: -2.45, w: 10.2, h: 6.75 }, start: [4.5, 5.25],
    walls: [box(-1, -1, 9.5, 0.28), box(0.7, 0, 2.42, 0.82), box(-1, 0, 0.06, 6), box(8.94, 0, 10, 6), box(-1, 5.8, 3.75, 7), box(5.25, 5.8, 10, 7), box(3.75, 5.95, 5.25, 7), box(7.45, 0.9, 8.45, 1.62)],
    spots: [
      { id: "exit", at: [4.5, 5.6], use: [4.5, 5.62], look: 0, near: 0.55 },
      { id: "armoire", at: [1.55, 0.7], use: [1.55, 1.12], look: 4, near: 0.8 },
    ],
  },
};
for (const [id, island] of Object.entries(islands)) {
  scenes[id] = {
    w:16, h:12, view: { x:0,y:-2.5,w:16,h:10.3 }, start:[8,7],
    walls:[box(0,0,1.08,12),box(14.92,0,16,12),box(0,0,16,2),box(0,10.96,16,12)],
    spots:island.spots.map((at,i)=>({id:"find", key:id+i, at, use:at, look:0, near:.88}))
  };
}
const compact=scenes.in;
const spacious={...compact,w:14,view:{...compact.view,w:15.2},walls:compact.walls.map(b=>({...b,x0:b.x0>8.5?b.x0+5:b.x0,x1:b.x1>8.5?b.x1+5:b.x1}))};
export function roomSize(large){scenes.in=large?spacious:compact;}
// Place occupée au sol par un objet posé ; une arche laisse passer en son milieu.
export function footprint(id, x, y) {
  const it = itemOf(id);
  if (!it || it.flat) return [];
  const h = it.d / 2;
  if (it.gate) return [box(x - it.w / 2, y - h, x - it.gate / 2, y + h), box(x + it.gate / 2, y - h, x + it.w / 2, y + h)];
  return [box(x - it.w / 2, y - h, x + it.w / 2, y + h)];
}
const hits = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
const obstacles = (scene, placed, skip) => [...scenes[scene].walls, ...(scenes[scene].extra ?? []), ...Object.entries(placed).filter(([id, p]) => p.r === scene && id !== skip).flatMap(([id, p]) => footprint(id, p.x, p.y))];
export function grid(scene, placed = {}, skip) {
  const s = scenes[scene], nx = Math.round(s.w / CELL) + 1, ny = Math.round(s.h / CELL) + 1, free = new Uint8Array(nx * ny).fill(1), walls = obstacles(scene, placed, skip);
  const g = { scene, nx, ny, free, walls };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (!open(g, i * CELL, j * CELL)) free[j * nx + i] = 0;
  return g;
}
// Alma tient-elle debout ici ?
export const open = (g, x, y) => !g.walls.some((b) => x > b.x0 - RX && x < b.x1 + RX && y > b.y0 - RY && y < b.y1 + RY);
const cell = (g, x, y) => [Math.max(0, Math.min(g.nx - 1, Math.round(x / CELL))), Math.max(0, Math.min(g.ny - 1, Math.round(y / CELL)))];
// Toutes les cases qu'on peut rejoindre depuis un point.
export function flood(g, x, y) {
  const seen = new Uint8Array(g.nx * g.ny), start = nearest(g, x, y);
  if (!start) return seen;
  const q = [start[1] * g.nx + start[0]];
  seen[q[0]] = 1;
  for (let h = 0; h < q.length; h++) {
    const i = q[h] % g.nx, j = (q[h] - i) / g.nx;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const u = i + a, v = j + b, k = v * g.nx + u;
      if (u >= 0 && v >= 0 && u < g.nx && v < g.ny && g.free[k] && !seen[k]) (seen[k] = 1), q.push(k);
    }
  }
  return seen;
}
// Case libre la plus proche (et, si « among » est donné, parmi celles qu'on peut rejoindre).
export function nearest(g, x, y, among) {
  let best = null, d = Infinity;
  for (let j = 0; j < g.ny; j++) for (let i = 0; i < g.nx; i++) {
    const k = j * g.nx + i;
    if (!g.free[k] || (among && !among[k])) continue;
    const e = (i * CELL - x) ** 2 + ((j * CELL - y) * 1.2) ** 2;
    if (e < d) (d = e), (best = [i, j]);
  }
  return best;
}
const straight = (g, a, b) => {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.06);
  for (let k = 1; k <= n; k++) if (!open(g, a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n)) return false;
  return true;
};
// Chemin d'un point à un autre : on contourne ce qui bloque ; un endroit inaccessible mène au point libre le plus proche.
export function route(g, from, to) {
  const s = nearest(g, ...from);
  if (!s) return [];
  const reach = flood(g, ...from), exact = open(g, ...to) && reach[cell(g, ...to)[1] * g.nx + cell(g, ...to)[0]], t = exact ? cell(g, ...to) : nearest(g, ...to, reach);
  if (!t) return [];
  const end = exact ? to : [t[0] * CELL, t[1] * CELL];
  if (straight(g, from, end)) return [end];
  const id = (c) => c[1] * g.nx + c[0], cost = new Float32Array(g.nx * g.ny).fill(Infinity), prev = new Int32Array(g.nx * g.ny).fill(-1), done = new Uint8Array(g.nx * g.ny), goal = id(t);
  const heap = [[0, id(s)]];
  cost[id(s)] = 0;
  while (heap.length) {
    let m = 0;
    for (let k = 1; k < heap.length; k++) if (heap[k][0] < heap[m][0]) m = k;
    const [, c] = heap[m];
    heap[m] = heap[heap.length - 1];
    heap.pop();
    if (done[c]) continue;
    if (c === goal) break;
    done[c] = 1;
    const i = c % g.nx, j = (c - i) / g.nx;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      const u = i + a, v = j + b, k = v * g.nx + u;
      if ((!a && !b) || u < 0 || v < 0 || u >= g.nx || v >= g.ny || !g.free[k] || done[k]) continue;
      if (a && b && (!g.free[j * g.nx + u] || !g.free[v * g.nx + i])) continue;
      const e = cost[c] + (a && b ? 1.414 : 1);
      if (e < cost[k]) (cost[k] = e), (prev[k] = c), heap.push([e + Math.hypot(u - t[0], v - t[1]), k]);
    }
  }
  const cells = [];
  for (let c = goal; c >= 0; c = prev[c]) cells.unshift([(c % g.nx) * CELL, Math.floor(c / g.nx) * CELL]);
  if (cells.length) cells[cells.length - 1] = end;
  // On tend la corde : des lignes droites plutôt qu'un escalier.
  const path = [];
  let at = from;
  for (let k = 0; k < cells.length; ) {
    let far = k;
    for (let q = cells.length - 1; q > k; q--) if (straight(g, at, cells[q])) { far = q; break; }
    path.push((at = cells[far]));
    k = far + 1;
  }
  return path;
}
// Un pas au clavier : on glisse le long de ce qui bloque.
export function slide(g, x, y, dx, dy) {
  if (open(g, x + dx, y + dy)) return [x + dx, y + dy];
  if (dx && open(g, x + dx, y)) return [x + dx, y];
  if (dy && open(g, x, y + dy)) return [x, y + dy];
  return [x, y];
}
// L'endroit d'où l'on se sert d'un objet posé (table, lampe) : la place libre la plus proche, devant de préférence.
export function besideItem(g, id, p, from) {
  const it = itemOf(id), reach = flood(g, ...from), front = nearest(g, p.x, p.y + it.d / 2 + 0.3, reach);
  return front && [front[0] * CELL, front[1] * CELL];
}
// Peut-on poser cet objet ici ? Jamais sur un autre, jamais au point de fermer un passage.
export function canPlace(id, x, y, placed) {
  const it = itemOf(id), s = scenes[it.tab], hw = it.w / 2, hd = it.d / 2;
  if (it.flat) {
    if (it.tab === "in" && (x - hw < 0.05 || x + hw > s.w-.05 || y - hd < 0.1 || y + hd > 5.8)) return false;
    return !Object.entries(placed).some(([o, p]) => o !== id && p.r === it.tab && itemOf(o).flat && Math.hypot(p.x - x, p.y - y) < 1.6);
  }
  if (islands[it.tab] && s.spots.some(({at:[a,b]})=>Math.abs(x-a)<hw+.48 && Math.abs(y-b)<hd+.48)) return false;
  const low = it.tab === "in" ? 0.12 : 1.2;
  if (x - hw < 0.05 || x + hw > s.w - 0.05 || y - hd < low || y + hd > (it.tab === "in" ? 5.75 : s.h-.4)) return false;
  const mine = footprint(id, x, y), rest = s.walls.slice(it.tab === "in" ? 1 : 0);
  if (rest.some((w) => mine.some((m) => hits(m, w)))) return false;
  for (const [o, p] of Object.entries(placed)) if (o !== id && p.r === it.tab && footprint(o, p.x, p.y).some((f) => mine.some((m) => hits(m, f)))) return false;
  const next = { ...placed, [id]: { r: it.tab, x, y } }, g = grid(it.tab, next), reach = flood(g, ...s.start);
  if (!open(g, ...s.start)) return false;
  const near = ([a, b], far) => { const c = nearest(g, a, b, reach); return c && Math.hypot(c[0] * CELL - a, c[1] * CELL - b) <= far; };
  if (!s.spots.every((p) => near(p.use, 0.36)) || (it.tab === "in" && !near([7.15, 1.85], 0.5))) return false;
  // Aucun recoin fermé : toute place libre reste accessible.
  let shut = 0;
  for (let k = 0; k < g.free.length; k++) if (g.free[k] && !reach[k]) shut++;
  return shut - closedCells(it.tab, placed, id) <= 2;
}
function closedCells(scene, placed, skip) {
  const g = grid(scene, placed, skip), reach = flood(g, ...scenes[scene].start);
  let n = 0;
  for (let k = 0; k < g.free.length; k++) if (g.free[k] && !reach[k]) n++;
  return n;
}
// Place libre la plus proche pour un objet, sur une grille d'un quart d'unité.
export function freePlace(id, x, y, placed) {
  const list = [];
  const s = scenes[itemOf(id).tab];
  for (let j = 0; j <= s.h / 0.5; j++) for (let i = 0; i <= s.w / 0.5; i++) list.push([i * 0.5, j * 0.5]);
  list.sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y));
  return list.find(([a, b]) => canPlace(id, a, b, placed)) ?? null;
}
// Après une fusion de deux appareils, deux objets peuvent vouloir la même place : le second revient dans le tiroir.
export function settle(placed,large=scenes.in===spacious) {
  const previous=scenes.in;roomSize(large);
  const out = {};
  for (const [id, p] of Object.entries(placed)) out[id] = p.r && !canPlace(id, p.x, p.y, out) ? { r: "" } : p;
  for(const [key,p] of Object.entries(out))if(p.on&&p.on!=="rebord"&&!out[p.on]?.r)delete out[key];
  scenes.in=previous;
  return out;
}
