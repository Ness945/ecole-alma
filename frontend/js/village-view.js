// Ce qui se dessine en plus sur la place et dans la pâtisserie : habitants, façade, équipements, vitrine, fête. Montre l'état, ne le change jamais.
import { BOURG } from "./bourg-atlas.js";
import { PRODUCTS } from "./orders.js";
import { VILLAGERS, ageOf, cap, decorated, goods, has, nameOf, partyDay, price, shopOf, stock } from "./bourg.js";
export const HAB = { w: 176, h: 250, x: 88, y: 217.6, p: 160 };
export const SPOTS = { shop: [4.4, 4.6], clock: [10, 4.46], board: [7.25, 5.15], luna: [15.6, 4.75], fountain: [16.5, 9.15], flowers: [3.5, 9.75], table: [10, 8.1], home: [1.15, 6.5], street: [18.85, 6.5], bench: [12.75, 5.0] };
export const LAMPS = [[5.9, 6.1], [14.1, 6.1], [5.9, 10.3], [14.1, 10.3]];
export const IN = { oven: [1.5, 0.95], case: [1.5, 3.35], counter: [4.6, 3.3], me: [3.72, 3.2], customer: [5.62, 3.25], recipes: [3.05, 0.5], music: [5.62, 0.55], board: [6.8, 0.02], table: [8.05, 5.25], door: [8.7, 0.75] };
const INKS = ["#b0365c", "#1f6f63", "#5d46a0", "#a3620c"];
export function drawVillager(g, sheet, X, Y, scale, dir, frame, size = 1) {
  const q = (scale / HAB.p) * size, flip = dir > 4, row = flip ? 8 - dir : dir;
  g.save(); g.translate(X, Y); if (flip) g.scale(-1, 1);
  g.drawImage(sheet, frame * HAB.w, row * HAB.h, HAB.w, HAB.h, -HAB.x * q, -HAB.y * q, HAB.w * q, HAB.h * q);
  g.restore();
}
function text(g, t, x, y, size, color, max, squash = 0.8, weight = 800) {
  g.save(); g.translate(x, y); g.scale(1, squash); g.font = `${weight} ${size}px Baloo, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = color;
  const w = g.measureText(t).width; if (w > max) g.scale(max / w, max / w);
  g.fillText(t, 0, 0); g.restore();
}
// Un fil qui pend entre deux points, et ce qu'on y accroche.
function garland(c, from, to, sag, kind, t) {
  const { g, s, item } = c, at = (q) => [from[0] + (to[0] - from[0]) * q, from[1] + (to[1] - from[1]) * q + sag * 4 * q * (1 - q)], long = Math.hypot(to[0] - from[0], to[1] - from[1]) / s, n = Math.max(3, Math.round(long / 0.46));
  g.strokeStyle = "#8a6a52"; g.lineWidth = s * 0.018; g.beginPath(); for (let i = 0; i <= 24; i++) g.lineTo(...at(i / 24)); g.stroke();
  for (let i = 0; i < n; i++) { const [x, y] = at((i + 0.5) / n); g.save(); g.translate(x, y); g.rotate(Math.sin(t * 1.5 + i * 0.8) * 0.07); item(g, `${["fanion", "lampion", "fleurette"][kind]}_${i % 4}`, 0, 0, s * 1.08); g.restore(); }
}
// Le grand gâteau, couche par couche, puis ses bougies. « lit » : combien brûlent encore.
export function drawCake(g, item, x, y, s, cake, candles = 0, lit = 0, t = 0, big = false) {
  item(g, "g_base_" + cake[0], x, y, s); if (cake[1] >= 0) item(g, "g_creme_" + cake[1], x, y, s); if (cake[2] >= 0) item(g, "g_garni_" + cake[2], x, y, s);
  const top = 0.59 * 0.766 * s, order = [...Array(candles).keys()].map((i) => { const a = (i / Math.max(1, candles)) * Math.PI * 2 - Math.PI / 2, r = candles > 1 ? 0.15 : 0; return [Math.cos(a) * r, Math.sin(a) * r * 0.643, i]; }).sort((a, b) => a[1] - b[1]);
  for (const [dx, dy, i] of order) {
    const px = x + dx * s, py = y - top + dy * s; item(g, "bougie", px, py, s * (big ? 1.25 : 1));
    if (i < lit) { const h = 0.045 * s * (1 + Math.sin(t * 11 + i * 2) * 0.14), fy = py - 0.185 * s * (big ? 1.25 : 1); g.fillStyle = "#ffd75e66"; g.beginPath(); g.arc(px, fy, h * 2.2, 0, 7); g.fill(); g.fillStyle = "#ffae3b"; g.beginPath(); g.ellipse(px, fy, h * 0.55, h, 0, 0, 7); g.fill(); g.fillStyle = "#fff6c9"; g.beginPath(); g.ellipse(px, fy + h * 0.25, h * 0.27, h * 0.5, 0, 0, 7); g.fill(); }
  }
}
export const candlesOf = (who) => (ageOf(who) >= 20 ? ageOf(who) / 10 : ageOf(who));
const dance = (t, i) => Math.abs(Math.sin(t * 5.2 + i));

export function drawPlace(c, scene) {
  const { g, s, X, Y, put, flat, item, pic, state, day, now, motion } = c, t = motion ? now / 1000 : 0, l = state.life, shop = shopOf(state), at = ([x, y], art, k = 1) => put(y, () => item(g, art, X(x), Y(y), s * k));
  const [sx, sy] = SPOTS.shop;
  put(sy - 0.05, () => {
    item(g, shop ? "boutique_" + shop.color : "boutique_vieille", X(sx), Y(sy), s);
    if (shop?.name) text(g, shop.name, X(sx), Y(sy + 0.42, 2.62), s * 0.40, INKS[shop.color], s * 2.35);
    if (shop && c.night > 0.3) { g.save(); g.globalCompositeOperation = "soft-light"; for (const u of [-1.34, 1.34]) { g.fillStyle = `rgba(255,214,120,${0.9 * c.night})`; g.fillRect(X(sx + u - 0.5), Y(sy + 0.1, 1.7), s, s * 0.85); } g.restore(); }
  });
  // La grande horloge : arrêtée sur midi, puis à l'heure vraie une fois réparée.
  flat.push(() => {
    const ok = l?.works.includes("horloge"), d = new Date(), h = ok ? d.getHours() + d.getMinutes() / 60 : 12, m = ok ? d.getMinutes() : 0, hand = (a, r, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); g.stroke(); };
    g.save(); g.translate(X(SPOTS.clock[0]), Y(SPOTS.clock[1], 2.66)); g.scale(1, 0.766); hand((h % 12) * Math.PI / 6, s * 0.24, s * 0.055, "#4a3440"); hand(m * Math.PI / 30, s * 0.37, s * 0.036, "#c2496b"); g.fillStyle = "#ffc933"; g.beginPath(); g.arc(0, 0, s * 0.04, 0, 7); g.fill(); g.restore();
  });
  at(SPOTS.board, "tableau"); at(SPOTS.bench, "banc"); LAMPS.forEach((p) => at(p, "reverbere", 1.12));
  at(SPOTS.fountain, l?.works.includes("fontaine") ? "fontaine" : "fontaine_seche");
  if (l?.works.includes("fontaine") && motion) put(SPOTS.fountain[1] + 0.9, () => { for (let i = 0; i < 9; i++) { const q = (t * 0.9 + i / 9) % 1, a = i * 2.4; g.globalAlpha = 0.75 * (1 - q); g.fillStyle = "#e8fbff"; g.beginPath(); g.arc(X(SPOTS.fountain[0] + Math.cos(a) * (0.1 + q * 0.55)), Y(SPOTS.fountain[1] + Math.sin(a) * 0.3 * q, 1.62 + q * 0.35 - q * q * 1.55), s * 0.022, 0, 7); g.fill(); } g.globalAlpha = 1; });
  if (l?.works.includes("fleuriste")) at(SPOTS.flowers, "fleuriste");
  for (const [p, label, flip] of [[SPOTS.home, "Maison", true], [SPOTS.street, "Boutiques", false]]) put(p[1], () => { g.save(); g.translate(X(p[0]), Y(p[1])); if (flip) g.scale(-1, 1); item(g, "panneau", 0, 0, s * 1.25); g.restore(); text(g, label, X(p[0] + (flip ? -0.02 : 0.02)), Y(p[1] + 0.16, 1.19), s * 0.21, "#5a3a26", s * 0.88); });
  // Les décorations choisies par Alma, dès qu'elle les a posées et jusqu'au soir de la fête.
  const p = scene.photo ?? scene.preview ?? decorated(state, day), hung = scene.photo || scene.preview || p?.done.includes("place"), fete = scene.photo || (p && !scene.preview && partyDay(state, day)), [tx, ty] = SPOTS.table;
  if (p && hung) {
    const [a, b, e, f] = LAMPS.map(([x, y]) => [X(x), Y(y, 1.92)]), k = p.decor.guirlande;
    put(LAMPS[0][1] + 0.02, () => garland(c, a, b, s * 0.55, k, t)); put(LAMPS[2][1] - 1.6, () => { garland(c, a, e, s * 0.32, k, t + 2); garland(c, b, f, s * 0.32, k, t + 4); });
    put(ty, () => { item(g, "buffet_" + p.decor.nappe, X(tx), Y(ty), s); if (fete) drawCake(g, item, X(tx), Y(ty - 0.08, 0.76), s * 1.05, p.cake, candlesOf(p.who), scene.lit ?? 0, t); });
    for (const [x, y, i] of [[7.7, 7.9, 0], [12.35, 7.7, 1], [6.6, 9.9, 2], [13.4, 9.9, 3]]) put(y, () => { g.save(); g.translate(X(x), Y(y)); g.rotate(Math.sin(t * 1.2 + i) * 0.035); item(g, "ballons_" + p.decor.ballons, 0, 0, s); g.restore(); });
    if (fete) {
      at([12.75, 9.35], "cadeaux", 1.1);
      put(LAMPS[0][1] + 0.03, () => {
        const w = s * 5.4, h = s * 0.62, x = X(10) - w / 2, y = Y(LAMPS[0][1], 2.75);
        g.save(); g.fillStyle = "#fffaf0"; g.strokeStyle = ["#ee5a7f", "#4a9fd6", "#8d68d8"][p.decor.nappe]; g.lineWidth = s * 0.05; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(X(10), y + h * 0.45, x + w, y); g.lineTo(x + w, y + h); g.quadraticCurveTo(X(10), y + h * 1.45, x, y + h); g.closePath(); g.fill(); g.stroke(); g.restore();
        text(g, `Joyeux anniversaire ${nameOf(p.who)} !`, X(10), y + h * 0.73, s * 0.46, INKS[[0, 1, 2][p.decor.nappe]] ?? INKS[0], w * 0.92, 0.9);
      });
    }
  }
}
export function drawShop(c, scene) {
  const { g, s, X, Y, put, item, state, now, motion } = c, t = motion ? now / 1000 : 0, at = ([x, y], art, k = 1) => put(y, () => item(g, art, X(x), Y(y), s * k)), list = goods(state);
  put(0.02, () => {
    const [x] = IN.board, y = 0.05, h = 1.62; item(g, "ardoise", X(x), Y(y, h), s * 1.12);
    list.slice(0, 8).forEach((p, i) => { const px = X(x - 0.45 + (i % 4) * 0.3), py = Y(y, h + (list.length > 4 ? (i < 4 ? 0.17 : -0.23) : 0)); item(g, p.id, px, py, s * 0.62); text(g, price(state, p.id) + " €", px, py + s * 0.085, s * 0.115, "#fffbe8", s * 0.28, 1); });
  });
  at(IN.oven, has(state, "four") ? "four_grand" : "four");
  if (scene.baking) put(IN.oven[1] + 0.01, () => { for (let i = 0; i < 6; i++) { const q = ((now / 1000) * 0.7 + i / 6) % 1; g.globalAlpha = 0.5 * Math.sin(q * Math.PI); g.fillStyle = "#fff"; g.beginPath(); g.arc(X(IN.oven[0] + 0.3 + Math.sin(q * 6 + i) * 0.1), Y(IN.oven[1], 1.9 + q * 0.9), s * (0.06 + q * 0.12), 0, 7); g.fill(); } g.globalAlpha = 1; });
  if (has(state, "recettes")) at(IN.recipes, "recettes");
  if (has(state, "musique")) put(IN.music[1], () => { const b = scene.music ? 1 + Math.sin(t * 11) * 0.015 : 1; g.save(); g.translate(X(IN.music[0]), Y(IN.music[1])); g.scale(1, b); item(g, "musique", 0, 0, s); g.restore(); });
  if (has(state, "table")) at(IN.table, "table_cafe");
  // La vitrine montre le vrai stock : on voit d'un coup d'œil ce qui manque.
  const big = has(state, "vitrine"), [vx, vy] = IN.case, full = cap(state);
  put(vy, () => {
    item(g, big ? "vitrine_grande" : "vitrine", X(vx), Y(vy), s);
    [...list].map((p, i) => [p, i]).sort((a, b) => b[1] - a[1]).forEach(([p, i]) => {
      const n = stock(state, p.id), row = i < 4 ? 1 : 0, shown = Math.min(3, Math.ceil((n / full) * 3)); if (!n) return;
      for (let k = 0; k < shown; k++) item(g, p.id, X(vx - 0.63 + (i % 4) * 0.42 + (k - (shown - 1) / 2) * 0.10), Y(vy + 0.16 - row * 0.08 + (k % 2) * 0.05, 0.47 + row * (big ? 0.36 : 0.34)), s * 0.72);
    });
  });
  at(IN.counter, "comptoir");
  scene.onCounter?.(c);
}
export { dance };
export const artOf = (id) => BOURG[id];
export const isProduct = (id) => PRODUCTS.some((p) => p.id === id);
export const sizeOf = (id) => VILLAGERS[id].size;
