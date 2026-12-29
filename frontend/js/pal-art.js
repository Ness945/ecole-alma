// Le compagnon du village et les objets de ses leçons. Dessins seulement : aucun état, aucune règle.
import { colors, growth } from "./village.js";
import { TINTS } from "./pal-families.js";
import { F, PLAY_DEFS, panier, pomme, svg } from "./play-art.js";
export { PLAY_DEFS };
export function mascot(v, stage = growth(v)) {
  const c = colors[v.color],
    f = v.friend;
  const ears =
    f === 0
      ? "M30 46L12 13Q40 14 49 34M90 46L108 13Q80 14 71 34"
      : "M22 56L21 8L52 37M98 56L99 8L68 37";
  const egg = `<path fill="#fffbed" d="M60 10C36 10 18 58 22 82C27 122 93 122 98 82C102 58 84 10 60 10Z"/><path fill="${c}" d="M23 63L42 75L60 57L78 75L97 63Q103 109 60 110Q17 109 23 63"/><path d="M60 26L64 36L75 40L64 44L60 54L56 44L45 40L56 36Z" fill="#ffd663"/>`;
  return `<svg class="pal-art" viewBox="0 0 120 124" aria-hidden="true" stroke="#503959" stroke-width="3" stroke-linejoin="round"><ellipse cx="60" cy="114" rx="43" ry="6" fill="#69478424" stroke="none"/>
  ${
    !stage
      ? egg
      : `<g fill="${c}">
    ${stage >= 3 ? '<path fill="#fff" d="M46 96Q-8 96 4 51L39 75M74 96Q128 96 116 51L81 75"/>' : ""}
    <rect x="34" y="52" width="52" height="62" rx="25"/><ellipse cx="60" cy="93" rx="17" ry="18" fill="#fff0d6"/>
    <path d="${ears}"/><rect x="16" y="26" width="88" height="59" rx="29" fill="${f === 1 ? "#fffbef" : c}"/>
    ${f === 1 ? `<path d="M33 35Q41 9 88 23L60 42Z"/><path d="M51 31L61 3L69 31Z" fill="#ffd366"/>` : f === 2 ? '<path fill="ivory" d="M19 54Q46 53 60 73Q74 53 101 54Q93 86 60 86Q26 86 19 54"/>' : '<path d="M42 34L60 12L78 34" fill="#aee897"/>'}
    <g fill="#402c53"><circle cx="40" cy="54" r="6"/><circle cx="80" cy="54" r="6"/></g>
    <g fill="white" stroke="none"><circle cx="38" cy="52" r="2.6"/><circle cx="78" cy="52" r="2.6"/></g>
    <path d="M52 65Q60 76 68 65" fill="none" stroke-linecap="round"/>
    ${stage >= 2 ? '<path d="M38 81Q60 90 82 81L77 92L46 92Z" fill="#fc899a"/>' : ""}
    ${stage >= 4 ? '<path d="M40 23L35 4L51 13L60 2L69 13L85 4L80 23Z" fill="#ffdb63"/>' : ""}
    </g>`
  }</svg>`;
}
/* Objets des leçons */
const INK = "#3b2a5c";
const line = (d, w = 2.5) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const apple = () => svg(pomme, "0 0 40 42", "pal-apple");
export const basket = () => svg(panier, "0 0 100 96", "pal-basket");
export const emptyBasket = () => svg('<path d="M13 44Q14 6 50 6T87 44" fill="none" stroke="#b5733f" stroke-width="6.5"/>' + F('<path d="M5 44Q50 52 95 44L86 82Q50 94 14 82Z"/>', "#e6c39a") + line("M8 56Q50 65 92 56M11 69Q50 79 89 69", 2), "0 0 100 96", "pal-basket open");
export const crystal = () => svg(`<path d="M20 3L35 15L20 39L5 15Z" fill="#86cdf0" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M5 15H35M20 3L13 15L20 39L27 15Z" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/>`, "0 0 40 42", "pal-crystal");
const gem = (x, y) => `<path d="M${x} ${y - 6}l6 5-6 9-6-9Z" fill="#86cdf0" stroke="${INK}" stroke-width="1.2"/>`;
export const box = (n = 10) => svg(`<rect x="3" y="12" width="94" height="48" rx="8" fill="${n >= 10 ? "#f3d27c" : "#fbf0d2"}" stroke="${INK}" stroke-width="3"/>${Array.from({ length: 10 }, (_, i) => (i < n ? gem(15 + (i % 5) * 17.5, 26 + Math.floor(i / 5) * 21) : `<circle cx="${15 + (i % 5) * 17.5}" cy="${26 + Math.floor(i / 5) * 21}" r="5" fill="none" stroke="#a9966a" stroke-dasharray="2 2"/>`)).join("")}`, "0 0 100 64", `pal-box ${n >= 10 ? "full" : ""}`);
export const ten = () => svg(`<rect x="1.5" y="1.5" width="117" height="13" rx="3" fill="#8fb8ea" stroke="#27598f" stroke-width="2"/><path d="${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `M${1.5 + i * 11.7} 2V14`).join("")}" stroke="#27598f"/>`, "0 0 120 16", "pal-ten");
export const cube = () => svg('<rect x="1.5" y="1.5" width="13" height="13" rx="3" fill="#f5b95c" stroke="#8a5a10" stroke-width="2"/>', "0 0 16 16", "pal-cube");
const WEAR = {
  robe: "M22 6H38L42 22L54 54H6L18 22Z", jupe: "M18 12H42L54 50H6Z", veste: "M20 8L30 14L40 8L55 18L50 34L43 30V54H17V30L10 34L5 18Z", cape: "M24 6H36L54 54Q30 46 6 54Z", botte: "M18 6H36V36L54 44V54H18Z", ceinture: "M4 24H56V38H4ZM24 20H38V42H24Z",
  casquette: "M10 36Q10 12 32 12T50 34L58 42H10Z", chaussette: "M22 6H42V32L22 54Q8 56 8 44L22 30Z", bonnet: "M10 40Q10 14 30 14T50 40V50H10ZM30 14V6", pantalon: "M14 6H46L50 54H36L30 24L24 54H10Z", gilet: "M18 6L30 26L42 6L50 12V54H10V12Z", gant: "M16 54V28L8 20L14 14L20 20V8H27V18H30V6H37V18H40V10H47V54Z",
  sac: "M10 22H50V54H10ZM20 22Q20 6 30 6T40 22", foulard: "M8 12Q30 24 52 12L48 24L40 26L46 52H34L30 28L14 24Z", ruban: "M30 26L10 12V40L30 28L50 40V12ZM28 30L18 54M32 30L42 54", collier: "M10 8Q10 44 30 44T50 8M30 44L36 52L30 58L24 52Z",
};
export const garment = (noun, adj, bare = false) => svg(`<path d="${WEAR[noun]}" fill="${noun === "collier" ? "none" : bare ? "#fff" : TINTS[adj]}" stroke="${noun === "collier" && !bare ? TINTS[adj] : INK}" stroke-width="${noun === "collier" ? 5 : 3}" stroke-linejoin="round"/>`, "0 0 60 60", "pal-wear");
