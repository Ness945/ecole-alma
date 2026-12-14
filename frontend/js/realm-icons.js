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

  avatar: `
    <path fill="@rose" d="M31 13C12 13 12 38 29 34L34 20ZM65 13C84 13 84 38 67 34L62 20Z"/>
    <path fill="none" stroke="#fff2e4" d="M19 26Q19 21 24 19M71 18Q75 20 76 24"/>
    <path fill="@lilac" d="M34 41Q14 61 7 79Q18 89 32 84Q48 95 64 84Q78 89 89 79Q82 61 62 41Z"/>
    <path fill="@rose" d="M36 40C21 52 15 56 7 73Q20 82 32 78Q48 87 64 78Q76 82 89 73Q79 55 60 40Z"/>
    <path fill="@pearl" d="M39 42Q37 63 21 76Q29 82 34 80Q49 87 62 80Q72 82 75 76Q59 63 57 42Z"/>
    <path fill="@rose" d="M43 40Q43 60 34 79Q48 87 62 79Q53 60 53 40Z"/>
    <path fill="none" stroke="#ffdc70" stroke-width="3.5" d="M11 70Q31 65 37 46M85 70Q64 65 59 46"/>
    <path fill="@rose" d="M36 40 26 14 34 7Q48 24 62 7L70 14 60 40Z"/>
    <path fill="none" stroke="#fff1cd" stroke-width="4" d="M31 15Q48 32 65 15"/>
    <path fill="@gold" d="M33 36 48 39 63 36 65 44 48 48 31 44Z"/>
    ${gem(48, 41, 0.78)}${glint(48, 62, 8)}${glint(22, 56, 6)}${glint(69, 53, 5)}
    ${glint(9, 40, 8, "#ffb72b")}${glint(87, 30, 8, "#f7b02f")}`,

  castle: `
    <path fill="@rose" d="M48 4Q58 0 72 10Q59 9 48 15Z"/>
    <path d="M48 3V23"/>
    ${tower(48, 42, 1.04)}
    <path fill="@pearl" d="M14 86V54H29V50H37V55H44V50H52V55H59V50H67V54H82V86Z"/>
    <path d="M27 60H69" stroke="#c593b1"/>
    ${tower(19, 52, 0.89)}${tower(77, 52, 0.89)}
    <path fill="@gold" d="M34 87V76Q34 67 48 62Q62 67 62 76V87Z"/>
    <path fill="@rose" d="M40 87V76Q40 71 48 68Q56 71 56 76V87Z"/>
    <path stroke-width="2" d="M48 70V86"/>
    <path fill="@lilac" d="M8 83H31V89H8ZM65 83H88V89H65Z"/>
    ${glint(13, 14, 8, "#ffb438")}${glint(28, 24, 5, "#e971a8")}${glint(86, 17, 7, "#ffb438")}`,

  room: `
    <path fill="@violet" d="M15 20Q48 9 81 20V70H15Z"/>
    <path fill="@rose" d="M15 20H39Q36 42 21 47Q28 53 30 67H15ZM81 20H57Q60 42 75 47Q68 53 66 67H81Z"/>
    <path stroke="#ffd28c" d="M17 46H23M73 46H79" stroke-width="5"/>
    <path fill="@rose" d="M9 35Q13 17 48 9Q83 17 87 35Q76 41 66 33Q48 44 30 33Q20 41 9 35Z"/>
    <path stroke="#ffd588" stroke-width="3" fill="none" d="M15 32Q24 35 29 28Q48 39 67 28Q72 35 81 32"/>
    ${orb(48, 10, 5)}
    <path fill="@pearl" d="M24 50Q27 46 44 48Q48 49 48 52Q49 47 54 48Q70 46 72 50L75 63H21Z"/>
    <path fill="@lilac" d="M20 57Q48 61 76 57L85 76H11Z"/>
    <path fill="@wood" d="M12 72Q48 78 84 72V82H12Z"/>
    <path fill="@gold" d="M7 56H15V89H7ZM81 56H89V89H81Z"/>
    ${orb(11, 55, 6)}${orb(85, 55, 6)}
    ${star(48, 70, 0.44)}${glint(27, 65, 5)}${glint(68, 64, 5)}${glint(42, 22, 7)}`,

  garden: `
    <path stroke="#286766" fill="none" stroke-width="5" d="M48 83V30M50 81Q24 74 21 50M46 81Q72 74 76 51"/>
    <path fill="@leaf" d="M47 86Q20 91 8 66Q37 61 47 86ZM49 86Q76 91 88 66Q59 61 49 86ZM45 70Q26 57 35 42Q50 49 45 70ZM51 70Q70 57 61 42Q46 49 51 70Z"/>
    <path stroke="#2d886b" fill="none" stroke-width="2" d="M25 74Q34 77 39 82M71 74Q62 77 57 82"/>
    ${flower(21, 47, "lilac", 0.76, -13)}${flower(75, 47, "teal", 0.76, 19)}${flower(48, 30, "rose", 1.09, 6)}
    ${glint(15, 17, 9, "#f9a62f")}${glint(80, 14, 7, "#f9a62f")}`,

  collection: `
    <path fill="@wood" d="M10 52 7 28Q7 17 21 17H75Q89 17 89 28L86 52Z"/>
    <path fill="@gold" d="M15 51 9 29Q9 20 20 20H76Q87 20 87 29L81 51Z"/>
    <path fill="@ink" d="M20 50 17 31Q17 27 21 27H75Q79 27 79 31L76 50Z"/>
    ${orb(23, 45, 10)}${orb(37, 49, 12)}${orb(73, 47, 11)}${orb(59, 43, 14)}
    <path fill="@teal" d="M22 40 31 30 43 32 48 43 35 56Z"/>
    <path fill="#d2fff5" stroke="none" d="M26 40 32 32 41 34 35 41Z"/>
    ${gem(62, 42, 0.9)}
    <path fill="@wood" d="M9 49Q48 54 87 49L83 84H13Z"/>
    <path fill="none" stroke="#984353" stroke-width="2.5" d="M13 68H83M14 76H82"/>
    <path fill="@satin" d="M11 54H22L25 84H13ZM74 54H85L83 84H71Z"/>
    <path fill="@gold" d="M7 47Q48 52 89 47L88 57Q48 62 8 57Z"/>
    <path fill="@satin" d="M35 51H61V66Q60 76 48 79Q36 76 35 66Z"/>
    <path fill="#4a2d4d" stroke="none" d="M45 64A5 5 0 1 1 51 64L53 72H43Z"/>
    <path stroke="#fff9c9" d="M16 52 30 53M67 53 73 52"/>
    ${glint(30, 34, 8)}${glint(65, 16, 11, "#ffbb40")}${glint(38, 8, 7, "#f29c34")}`,

  book: `
    <path fill="@teal" d="M5 33Q31 32 48 42Q65 32 91 33V81Q69 78 54 87H42Q27 78 5 81Z"/>
    <path fill="@gold" d="M9 38H87V75Q66 73 48 82Q29 73 9 75Z"/>
    <path fill="@paper" d="M11 26Q30 24 48 36Q66 24 85 26V69Q65 66 48 79Q30 66 11 69Z"/>
    <path fill="#fffae5" stroke="none" d="M50 38Q67 27 83 28V62Q65 60 50 71Z"/>
    <path fill="none" d="M48 38V75"/>
    <path fill="none" stroke="#cc8b6a" d="M18 45Q28 44 39 50M18 54Q26 53 33 57M58 50Q65 45 77 44M58 59Q67 54 77 53"/>
    <path fill="@rose" d="M21 62Q27 61 34 64V87L28 82 21 88Z"/>
    ${star(48, 23, 0.7, 9)}${glint(24, 16, 10, "#e9679c")}${glint(72, 10, 7, "#8c59d3")}${glint(69, 33, 6, "#e39c30")}`,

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

  album: `
    <g transform="rotate(-9 48 48)">
      <path fill="@violet" d="M14 21Q14 12 26 12H79V86H24Q14 86 14 77Z"/>
      <path fill="@paper" d="M21 66H77V81H23Q12 73 21 66Z"/>
      <path fill="@rose" d="M56 68H69V91L62 86 56 91Z"/>
      <path fill="@lilac" d="M14 74V18Q14 7 25 7H78V68H24Q17 68 14 74Z"/>
      <path fill="@violet" d="M14 74V18Q14 7 25 7H29V68H24Q17 68 14 74Z"/>
      <path fill="@gold" d="M14 20H29V28H14ZM14 48H29V56H14ZM63 7 78 22V7ZM63 68 78 53V68Z"/>
      ${star(53, 37, 0.75, 4)}${glint(38, 17, 7)}${glint(65, 57, 6)}
      <path d="M26 75H49" stroke="#edb380"/>
    </g>`,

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

  firefly: `
    <g fill="none" stroke-width="4">
      <path d="M42 25Q40 11 31 10M54 25Q56 11 65 10M35 64 27 68M61 64 69 68"/>
    </g>
    ${orb(30, 10, 4)}${orb(66, 10, 4)}
    ${[false, true].map((flip) => `<g class="realm-wing-${flip ? "right" : "left"}" transform="${flip ? "translate(96) scale(-1 1)" : "translate(0)"}">
      <path fill="@teal" d="M36 58Q7 51 8 71Q11 85 25 76Q32 70 36 58Z"/>
      <path fill="@sky" d="M38 61C22 66-2 53 5 36 11 23 30 29 38 61Z"/>
      <path fill="none" stroke="#fbffff" stroke-width="3" d="M9 43Q9 32 18 36M14 69 17 66"/>
    </g>`).join("")}
    <path fill="@gold" d="M29 60C29 47 67 47 67 60Q68 83 48 92Q28 83 29 60Z"/>
    <path fill="@ink" d="M29 60Q48 65 67 60L66 68Q47 75 30 68Z"/>
    <ellipse cx="48" cy="40" rx="26" ry="23" fill="@ink"/>
    <path fill="@paper" d="M48 33C30 17 18 47 35 55Q48 62 61 55C78 47 66 17 48 33Z"/>
    <g stroke="none" fill="#362347"><ellipse cx="38" cy="41" rx="3.9" ry="5.6"/><ellipse cx="58" cy="41" rx="3.9" ry="5.6"/>
      <g fill="white"><circle cx="37" cy="39" r="1.6"/><circle cx="57" cy="39" r="1.6"/></g>
      <g fill="#fa8494"><ellipse cx="33" cy="48" rx="4" ry="2.8"/><ellipse cx="63" cy="48" rx="4" ry="2.8"/></g>
    </g>
    <path fill="none" stroke-width="2.7" d="M44 48Q48 55 52 48"/>
    ${glint(46, 79, 7)}${glint(80, 19, 8, "#ffdc59")}`,

  wand: `
    <path fill="@lilac" d="M56 31 9 80Q5 85 10 89Q14 93 19 89L68 42Z"/>
    <path stroke="#ffed9c" stroke-width="4" d="m18 75 12 1m-2-12 12 2m-2-13 12 3"/>
    <path fill="@rose" d="M53 41C41 57 29 37 12 59L13 45 5 43Q17 32 30 37T53 41Z"/>
    <path fill="@teal" d="M56 46C52 66 70 65 75 80L64 78 60 88C59 73 36 71 48 44Z"/>
    ${star(61, 34, 1.20, 16)}${gem(61, 35, 0.85)}
    ${glint(23, 18, 12, "#ffa731")}${glint(36, 8, 6, "#e676a4")}${glint(84, 64, 10, "#ffaa27")}${orb(13, 85, 6)}`,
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
