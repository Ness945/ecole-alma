// Illustrations du royaume. Chaque dessin ne charge que les dégradés qu’il utilise.
const colors = {
  gold: ["#fff7b5", "#ffda53", "#ffa830", "#de6629"],
  satin: ["#fff9c7", "#ffd054", "#ffed89", "#ffa633", "#f58932"],
  rose: ["#ffd7ea", "#ff8ab4", "#e84e91", "#a53177"],
  lilac: ["#ecd9ff", "#ba99fa", "#8863d6", "#6550b8"],
  violet: ["#9579da", "#654eb0", "#483279"],
  teal: ["#cffef9", "#6ae7dc", "#1bbcc0", "#1486a4"],
  sky: ["#dcffff", "#91e9ff", "#63b9f4"],
  leaf: ["#d0f895", "#75d89e", "#22a68a", "#188176"],
  pearl: ["#fffef7", "#fff2dd", "#f4d0dc", "#d0a6ce"],
  paper: ["#fffde0", "#ffefba", "#f9c77c"],
  wood: ["#ffd484", "#ed945a", "#ba5954", "#9b4148"],
  ink: ["#725ca4", "#493167", "#2f234e"],
};

const glint = (x, y, r = 6, color = "#fffbe1") =>
  `<path transform="translate(${x} ${y}) scale(${r / 10})" fill="${color}" stroke="none" d="M0-10Q1-1 8 0 1 1 0 10Q-1 1-8 0-1-1 0-10Z"/>`;
const star = (x, y, scale = 1, angle = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
    <path fill="@gold" d="M-5-17Q0-28 5-17L10-9 20-7Q30-5 22 3L15 10 16 19Q17 28 8 23L0 19-9 23Q-18 28-16 18L-15 10-22 3Q-30-5-20-7L-10-9Z"/>
    <path fill="#fff5aa" stroke="none" d="M0-18 5-5 19-4 5 1 0 12-4 1-18-4-5-5Z"/>
    <path fill="none" stroke="#fffde1" d="M-6-9-1-17"/>
  </g>`;
const gem = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})">
    <path fill="@rose" d="M-11-3-5-11H5L11-3 0 12Z"/>
    <path fill="#ffb5d5" stroke="none" d="M-9-3-4-9H4L-1-3Z"/><path fill="#a82a75" stroke="none" d="M-1 8 2-3H9Z"/>
    ${glint(-3, -5, 5)}
  </g>`;
const orb = (x, y, r, color = "gold") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="@${color}"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.27}" fill="#fffde0" stroke="none"/>`;
const tower = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-11 0H11V39H-11Z" fill="@pearl"/>
    <path d="M5 0H10V38H5Z" fill="#be89bb" stroke="none" opacity=".5"/>
    <path d="M-16 0Q-5-14 0-28Q5-14 16 0Z" fill="@lilac"/>
    <path d="M-8-4-1-18" fill="none" stroke="#fce4ff" stroke-width="2.5"/>
    <rect x="-15" y="-2" width="30" height="6" rx="3" fill="@gold"/>
    <path fill="@sky" d="M-4 23V15Q0 6 4 15V23Z"/>
    ${orb(0, -26, 3.8)}
  </g>`;
const flower = (x, y, color, size, angle) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">
    <path fill="@${color}" d="M-9-13C-10-28 10-28 9-13C23-19 29 1 15 5C29 16 8 30 0 16C-7 30-29 17-15 5C-29 1-23-19-9-13Z"/>
    <path fill="none" stroke="#fff9ee" stroke-width="3" d="M-4-14Q-3-18 1-18M-17 1-14-2"/>
    ${orb(0, 0, 8)}
  </g>`;

const drawings = {
  missions: `
    <g transform="rotate(-9 48 48)">
      <path fill="@wood" d="M10 23Q12 11 22 17L85 26V80Q85 88 71 81L15 74Z"/>
      <path fill="@paper" d="M14 15 40 22 65 15 82 20 85 33 80 37 85 40V82L66 74 40 82 19 75 13 61 8 58 11 34Z"/>
      <path fill="#d87943" opacity=".22" stroke="none" d="M40 23 65 17 66 73 40 80Z"/>
      <path fill="none" stroke="#cc8b58" stroke-width="2" d="M40 27V75M65 20V69"/>
      <path fill="@leaf" d="M19 48 27 31 33 41 37 36 45 49Z"/>
      <path fill="none" stroke="#9e4c54" stroke-width="4" stroke-dasharray="3 7" d="M25 57C53 80 70 52 54 48S60 31 68 35"/>
      <path fill="none" stroke="#df365d" stroke-width="6" d="m60 26 15 16M74 27 60 41"/>
      <path fill="@satin" d="M10 72V23C10 10 26 14 26 23V29H20V72Q19 81 10 72ZM69 75V67H81V27C81 19 89 19 89 26V77C89 90 69 84 69 75Z"/>
      <path fill="none" stroke-width="2" d="M69 72H78Q84 72 79 78"/>
    </g>
    ${star(20, 75, 0.49, -10)}${glint(49, 12, 9, "#ffbd4a")}`,







  bilan: `
    <g transform="rotate(12 48 53)">
      <circle cx="48" cy="12" r="9" fill="@gold"/>
      <circle cx="48" cy="12" r="3" fill="@violet"/>
      <circle cx="48" cy="54" r="39" fill="@gold"/>
      <circle cx="48" cy="53" r="31" fill="@sky"/>
      <g transform="translate(48 53)">
        ${Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45})" fill="#326e93" stroke="none" d="${i % 2 ? "M-2-29H2L0-21Z" : "M-4-29H4L0-14Z"}"/>`).join("")}
        <g transform="rotate(22)">
          <path fill="@rose" d="M-10 0 0-28 10 0 0 6Z"/>
          <path fill="#fff3da" stroke="none" d="M-7-2 0-22V-4Z"/>
          <path fill="@violet" d="M-10 0H10L0 28Z"/>
          <path fill="#ac96fb" stroke="none" d="M0 5 7 3 0 20Z"/>
          ${orb(0, 0, 6)}
        </g>
      </g>
      <path d="M15 48Q18 32 31 25" stroke="#fff6c0" fill="none"/>
    </g>
    ${glint(23, 28, 8)}${glint(77, 74, 6)}`,

  "conjugation-start": `
    <path fill="@teal" d="M20 59C6 63 4 76 10 84Q31 92 56 84C64 76 58 61 46 59Z"/>
    <path fill="@violet" d="M12 72Q24 77 38 72Q50 68 55 74L53 82Q34 88 13 81Z"/>
    <path d="M17 69 20 66" stroke="#e9fff7" stroke-width="4"/>
    <path fill="@gold" d="M16 51H49V63Q34 67 16 63Z"/>
    <ellipse cx="32.5" cy="52" rx="17" ry="5" fill="@ink"/>
    <path fill="@lilac" d="M37 48C34 29 47 17 51 16L52 24 59 12Q72 5 90 6L84 26 70 33 82 32Q79 40 71 44L59 45 66 49Q54 54 37 48Z"/>
    <path fill="#b09dfa" stroke="none" d="M46 45 86 8 64 37Z"/>
    <path fill="none" stroke="#faf2fa" stroke-width="3" d="M44 34 47 29M62 17 71 13"/>
    <path d="M32 54Q52 32 79 15" stroke-width="6" fill="none"/>
    <path d="M32 54Q52 32 79 15" stroke="#ffe188" stroke-width="3" fill="none"/>
    ${glint(33, 77, 8)}${glint(21, 29, 11, "#ffb72b")}${glint(76, 62, 9, "#f4699c")}`,


  crown: `
    <path fill="#b13d77" d="M15 54 28 29 47 49 69 29 81 53 73 70H23Z"/>
    <path fill="@gold" d="M8 32 25 46Q31 51 35 44L48 16 61 44Q65 51 71 46L88 32 79 74Q48 80 17 74Z"/>
    <path fill="#ffef93" stroke="none" d="M12 37 21 55 25 68H18ZM38 45 48 22 49 39Z"/>
    <path fill="@satin" d="M17 65Q48 58 79 65Q85 66 83 73L81 79Q48 73 15 79L13 73Q11 66 17 65Z"/>
    <path stroke="#fff7c0" stroke-width="2.5" fill="none" d="M18 69Q48 62 78 69"/>
    ${orb(48, 14, 8)}${orb(9, 31, 6)}${orb(87, 31, 6)}
    ${orb(26, 56, 5, "teal")}${orb(70, 56, 5, "teal")}
    <path fill="@satin" d="M32 51 48 34 64 51 48 69Z"/>
    ${gem(48, 52)}${glint(76, 43)}${glint(38, 70, 4)}`,


};

// Les identifiants SVG sont communs au document, même si la même icône apparaît deux fois.
let instance = 0;
export function realmIcon(id) {
  if (!Object.hasOwn(drawings, id)) return "";
  const prefix = `realm-${++instance}-`;
  const used = new Set();
  const body = drawings[id].replace(/@(\w+)/g, (_, key) => {
    used.add(key);
    return `url(#${prefix}${key})`;
  });
  const defs = [...used].map((key) => {
    const palette = colors[key];
    const stops = palette.map((c, i) => `<stop offset="${i / (palette.length - 1)}" stop-color="${c}"/>`).join("");
    return `<linearGradient id="${prefix}${key}" x2="28%" y2="100%">${stops}</linearGradient>`;
  }).join("");
  return `<svg class="realm-icon" viewBox="0 0 96 96" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs><g stroke="#573352" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
}
