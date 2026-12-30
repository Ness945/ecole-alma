// Ce qui reste de l'ancien personnage dans la sauvegarde : les pièces, l'apparence, et la liste de ce qu'Alma possédait.
// Les cases vides gardent la partie lisible par un appareil encore sur la version 0.32.
import { OLD_SHOP } from "./legacy-shop.js";
import { looks, STYLE_COUNT } from "./world-data.js";
export function defaultRpg(coins = 0) {
  return {
    coins,
    owned: [],
    look: { skin: 0, hair: 0, style: 0 },
    equipped: { head: null, face: null, neck: null, back: null, cape: null, dress: null, feet: null, hand: null },
    castle: { roof: null, flags: null, garden: null, fountain: null, sky: null, ground: null },
    room: {},
  };
}
const known = (n, max) => (Number.isInteger(n) && n >= 0 && n < max ? n : 0);
// Seules les pièces sont exigées ; un ancien objet abîmé est écarté, jamais bloquant.
export function cleanRpg(r) {
  if (!r || typeof r !== "object" || !Number.isSafeInteger(r.coins) || r.coins < 0) return null;
  const base = defaultRpg(r.coins), group = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
  const owned = [...new Set(Array.isArray(r.owned) ? r.owned : [])].filter((id) => Object.hasOwn(OLD_SHOP, id));
  const only = (g, def) => Object.fromEntries(Object.entries({ ...def, ...group(g) }).map(([k, v]) => [k, owned.includes(v) ? v : null]));
  const out = { ...r, ...base, owned, equipped: only(r.equipped, base.equipped), castle: only(r.castle, base.castle), room: only(r.room, {}) };
  const l = group(r.look);
  out.look = { ...l, skin: known(l.skin, looks.skins.length), hair: known(l.hair, looks.hairs.length), style: known(l.style, STYLE_COUNT) };
  if (out.wish !== undefined && !Object.hasOwn(OLD_SHOP, out.wish)) delete out.wish;
  return out;
}
