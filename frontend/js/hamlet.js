// La carte de l'accueil : six lieux à toucher, et des embellissements payés avec les pièces du jeu.
// Tout se dessine dans le repère de l'illustration (1536 × 1024). Règles : docs/MAP.md.
const W = 1536, H = 1024;
// Couleurs peintes : une découpe de l'illustration, posée exactement à sa place.
const PAINT = { toit: [111, 0, 580, 206], porte: [465, 218, 111, 150], auvent: [1100, 202, 436, 130], pommes: [1279, 10, 257, 154] };
const item = (id, slot, name, price, icon) => ({ id, slot, name, price, icon });
export const places = [
  {
    id: "maison", icon: "🏡", name: "Ma maison", go: "room", cta: "Entrer dans ma chambre", box: [115, 0, 575, 415], pin: [330, 400],
    say: "C’est ta maison ! Tu peux changer sa couleur ou entrer.",
    items: [
      item("porte-rose", "porte", "Porte rose", 8, "#f27fc0"), item("porte-soleil", "porte", "Porte soleil", 8, "#f4d338"), item("porte-violet", "porte", "Porte violette", 8, "#9a6fe0"),
      item("toit-bleu", "toit", "Toit bleu", 15, "#3f8fe8"), item("toit-violet", "toit", "Toit violet", 15, "#8c62cf"), item("toit-vert", "toit", "Toit vert", 15, "#2f9b73"),
      item("guirlande", "guirlande", "Guirlande de lumières", 12, "💡"), item("chat", "chat", "Chat du jardin", 20, "🐈"),
    ],
  },
  {
    id: "marche", icon: "🧺", name: "Le marché", go: "market-open", cta: "Aider Rose au marché", box: [1090, 195, 446, 385], pin: [1290, 495],
    say: "Voici l’étal de Rose. Elle a souvent besoin d’aide pour compter.",
    items: [
      item("auvent-rose", "auvent", "Toile rose", 12, "#f277b8"), item("auvent-bleu", "auvent", "Toile bleue", 12, "#2f8ee0"), item("auvent-vert", "auvent", "Toile verte", 12, "#3aa66b"),
      item("ballons", "ballons", "Ballons", 8, "🎈"), item("fanions", "fanions", "Fanions de fête", 12, "🚩"),
    ],
  },
  {
    id: "potager", icon: "🍓", name: "Le potager", go: "garden", cta: "Aller dans mon jardin", box: [0, 450, 405, 265], pin: [200, 640],
    say: "Mmm, des fraises ! Ton jardin est juste derrière.",
    items: [item("papillons", "papillons", "Papillons", 8, "🦋"), item("moulin", "moulin", "Moulins à vent", 10, "🌀"), item("epouvantail", "epouvantail", "Épouvantail rigolo", 15, "👒")],
  },
  {
    id: "ruisseau", icon: "🦆", name: "Le ruisseau", go: "bridge", cta: "Aller au pont du castor", box: [880, 590, 656, 434], pin: [1385, 655],
    say: "Écoute, l’eau chante ! Le castor construit un pont un peu plus loin.",
    items: [item("nenuphars", "nenuphars", "Nénuphars en fleur", 8, "🪷"), item("canards", "canards", "Famille canard", 12, "🦆"), item("pont", "pont", "Petit pont de bois", 25, "🌉")],
  },
  {
    id: "mer", icon: "⛵", name: "La mer", go: "book", cta: "Ouvrir le Grand Livre", box: [690, 60, 500, 190], pin: [850, 235],
    say: "Que cache la mer ? Le Grand Livre raconte peut-être son secret.",
    items: [item("voilier", "voilier", "Voilier", 15, "⛵"), item("phare", "phare", "Lumière du phare", 18, "🔦"), item("baleine", "baleine", "Baleine", 30, "🐋")],
  },
  {
    id: "pommier", icon: "🍎", name: "Le pommier", go: "play-open", attr: 'data-game="hedgehogs"', cta: "Jouer avec les hérissons", box: [1195, 0, 341, 195], pin: [1310, 170],
    say: "Les hérissons adorent les pommes. Tu viens jouer avec eux ?",
    items: [item("oiseaux", "oiseaux", "Oiseaux bleus", 10, "🐦"), item("pommes-or", "pommes", "Pommes d’or", 20, "#f4b52c")],
  },
];
export const items = places.flatMap((p) => p.items);
const byId = (id) => items.find((i) => i.id === id);
const slots = [...new Set(items.map((i) => i.slot))];
export const placeById = (id) => places.find((p) => p.id === id);

/* Règles */
// Une donnée abîmée ou inconnue est retirée, jamais bloquante : la carte ne doit pas empêcher d'ouvrir la partie.
export function cleanHamlet(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const owned = [...new Set(Array.isArray(raw.owned) ? raw.owned : [])].filter(byId);
  const on = {};
  for (const s of slots) {
    const id = raw.on?.[s];
    if (id === "" || (owned.includes(id) && byId(id).slot === s)) on[s] = id;
  }
  return { owned, on };
}
export const hamlet = (state) => state.hamlet ?? { owned: [], on: {} };
export const owns = (state, id) => hamlet(state).owned.includes(id);
export const worn = (state, id) => hamlet(state).on[byId(id)?.slot] === id;
export function buy(state, id) {
  const it = byId(id);
  if (!it || owns(state, id) || state.rpg.coins < it.price) return false;
  state.rpg.coins -= it.price;
  state.hamlet = { owned: [...hamlet(state).owned, id], on: { ...hamlet(state).on, [it.slot]: id } };
  return true;
}
// Un objet possédé se met et se range autant de fois qu'on veut, gratuitement.
export function toggle(state, id) {
  if (!owns(state, id)) return false;
  state.hamlet = { owned: [...hamlet(state).owned], on: { ...hamlet(state).on, [byId(id).slot]: worn(state, id) ? "" : id } };
  return true;
}
// Deux appareils : tous les achats sont gardés ; pour chaque endroit, le dernier choix l'emporte.
export function mergeHamlet(out, newer, older, local, remote, base) {
  if (!newer.hamlet && !older.hamlet) return void delete out.hamlet;
  const [n, o, l, r, b] = [newer, older, local, remote, base ?? {}].map(hamlet), on = {};
  for (const s of slots) {
    const v = base ? (l.on[s] === r.on[s] || r.on[s] === b.on[s] ? l.on[s] : l.on[s] === b.on[s] ? r.on[s] : n.on[s]) : n.on[s] ?? o.on[s];
    if (v !== undefined) on[s] = v;
  }
  out.hamlet = cleanHamlet({ owned: [...n.owned, ...o.owned], on });
}

/* Dessins */
const INK = "#5a3a2c";
const along = (pts, f) => pts.map(([x, y], i) => f(x, y, i)).join("");
const lights = [[168, 196], [215, 176], [265, 165], [318, 164], [372, 178], [428, 196], [486, 199], [545, 203], [602, 209], [655, 208]];
const flags = [[728, 262], [772, 283], [818, 299], [866, 309], [914, 312], [962, 309], [1010, 300], [1056, 285]];
const pinwheel = (x, y, a, c, d) => `<g transform="translate(${x} ${y})"><path d="M0 0V96" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M0 0V96" stroke="#b98a5a" stroke-width="5" stroke-linecap="round"/><g class="map-spin" style="--d:${d}s">${[0, 90, 180, 270].map((r) => `<g transform="rotate(${r})"><path d="M0 0C4-22 20-38 40-36C38-18 22-4 0 0Z" fill="${a}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M0 0C14-10 28-22 40-36C24-30 8-18 0 0Z" fill="${c}"/></g>`).join("")}<circle r="6" fill="#ffe07a" stroke="${INK}" stroke-width="2.5"/></g></g>`;
const butterfly = (x, y, c, k, d) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="map-flutter" style="--d:${d}s"><g class="map-wings"><path d="M0 0C-8-26-38-30-36-8C-35 6-14 6 0 0ZM0 0C-16 4-30 16-20 26C-10 32-2 16 0 0Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/><path d="M0 0C8-26 38-30 36-8C35 6 14 6 0 0ZM0 0C16 4 30 16 20 26C10 32 2 16 0 0Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/><g fill="#fff" opacity=".75"><circle cx="-24" cy="-12" r="5"/><circle cx="24" cy="-12" r="5"/></g></g><path d="M0-12V18" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M0-12Q-6-24-11-24M0-12Q6-24 11-24" fill="none" stroke="${INK}" stroke-width="2"/></g></g>`;
const duck = (x, y, k, body, d) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="map-bob" style="--d:${d}s"><ellipse cx="4" cy="25" rx="56" ry="9" fill="#fff" opacity=".45"/><path d="M-44 0Q-58-16-52-24Q-34-12-10-14Q6-14 14-22Q4-50 28-54Q54-54 50-30Q46-18 44-10Q50 24 8 26Q-38 26-44 0Z" fill="${body}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-26 0Q-8-10 14-2Q6 16-14 14Q-26 10-26 0Z" fill="#0001" stroke="${INK}" stroke-width="2.5"/><path d="M50-40Q70-38 70-32Q62-26 49-29Z" fill="#f59a2f" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="37" cy="-39" r="4" fill="${INK}"/><circle cx="38.500" cy="-40.500" r="1.300" fill="#fff"/></g></g>`;
const lotus = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="#b34f83" stroke-width="2.500" stroke-linejoin="round"><path d="M0 4C-34 4-46-10-44-18C-28-18-12-10 0 4C12-10 28-18 44-18C46-10 34 4 0 4Z" fill="#f59ac4"/><path d="M0 4C-22-4-28-22-22-34C-10-28-2-14 0 4C2-14 10-28 22-34C28-22 22-4 0 4Z" fill="#fbbcd9"/><path d="M0 4C-12-12-10-32 0-42C10-32 12-12 0 4Z" fill="#ffe0ee"/><path d="M-8 2Q0-8 8 2" fill="#ffd34d" stroke="#d39a1f"/></g>`;
const bird = (x, y, flip, d) => `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)"><g class="map-hop" style="--d:${d}s"><path d="M-30 4Q-44 8-50 2Q-36-8-24-12Q-16-34 4-34Q24-34 24-14Q24 10-2 12Q-20 12-30 4Z" fill="#5aa9ea" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M4 10Q24 8 23-10Q8-10 4 10Z" fill="#fff3d0"/><path d="M-22-4Q-8-14 4-4Q-6 8-22-4Z" fill="#2f77c4"/><path d="M23-20L36-15L23-11Z" fill="#f5a63a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="-20" r="3.500" fill="${INK}"/><path d="M-4 12V22M6 11V21" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g></g>`;
const PROPS = {
  guirlande: () => `<path d="M140 206Q190 178 265 162Q330 158 400 186Q470 200 560 202L682 204" fill="none" stroke="#4a5a3a" stroke-width="4"/>${along(lights, (x, y, i) => `<g transform="translate(${x} ${y + 12})"><circle r="19" fill="${["#ffe06b", "#ff9ec6", "#9fe0ff", "#c9f08a"][i % 4]}" opacity=".45" class="map-glow" style="--d:${-i * 0.4}s"/><path d="M-4-10H4V-5H-4Z" fill="#4a5a3a"/><ellipse cy="3" rx="8" ry="10" fill="${["#ffd84a", "#ff7fb2", "#69c8f5", "#aee05a"][i % 4]}" stroke="${INK}" stroke-width="2"/><ellipse cx="-2.500" cy="0" rx="2" ry="3.500" fill="#fff" opacity=".85"/></g>`)}`,
  chat: () => `<g transform="translate(735 440) scale(.82)"><ellipse cy="6" rx="52" ry="11" fill="#3c6b1f" opacity=".3"/><g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path class="map-tail" d="M28-4Q66-4 62-38Q60-52 50-48" fill="none" stroke="#e58f3c" stroke-width="13"/><path d="M-30 4Q-38-44-12-56H14Q38-40 34 4Q0 12-30 4Z" fill="#f2a553"/><path d="M-10 4Q-14-28 2-32Q18-28 14 4Z" fill="#fff4df" stroke="none"/><path d="M-34-78L-32-108L-14-96H14L32-108L34-78Q36-48 0-46Q-36-48-34-78Z" fill="#f2a553"/><path d="M-27-98L-18-91M27-98L18-91" stroke="#f9c3b0" stroke-width="5"/><path d="M0-96V-86M-9-95V-88M9-95V-88" stroke="#c9742c"/><path d="M-20-72Q-14-80-8-72M8-72Q14-80 20-72" fill="none"/><path d="M-4-64H4L0-60Z" fill="#d9617d" stroke-width="2"/><path d="M-9-57Q-4-52 0-58Q4-52 9-57" fill="none" stroke-width="2.500"/><path d="M-26-62H-44M-26-57L-42-52M26-62H44M26-57L42-52" stroke-width="1.800"/><path d="M-22-46Q0-38 22-46" fill="none" stroke="#7044b7" stroke-width="6"/></g><circle cy="-39" r="5.500" fill="#ffd84a" stroke="${INK}" stroke-width="2"/></g>`,
  fanions: () => `<path d="M690 232Q900 392 1108 254" fill="none" stroke="#fff" stroke-width="6"/><path d="M690 232Q900 392 1108 254" fill="none" stroke="${INK}" stroke-width="3"/>${along(flags, (x, y, i) => `<path class="map-flag" style="--d:${-i * 0.3}s" d="M${x - 17} ${y - 7}Q${x} ${y - 1} ${x + 17} ${y - 6}L${x} ${y + 38}Z" fill="${["#f277b8", "#ffd34d", "#5ab8ee", "#8fd06a"][i % 4]}" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/>`)}`,
  ballons: () => `<g class="map-sway"><path d="M1150 470Q1120 400 1092 360M1150 470Q1138 390 1140 338M1150 470Q1172 400 1186 366" fill="none" stroke="#6b5a4a" stroke-width="2.500"/>${[[1090, 325, "#f0609a"], [1142, 298, "#ffcf3d"], [1190, 330, "#4fb0ea"]].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><path d="M0 40L-6 48H6Z" fill="${c}" stroke="${INK}" stroke-width="2"/><ellipse rx="31" ry="39" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M-17-14Q-14-27-4-29" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/></g>`).join("")}</g>`,
  papillons: () => butterfly(120, 440, "#8c7bea", 1.05, 0) + butterfly(330, 468, "#ff9b4a", 0.85, -1.3) + butterfly(405, 610, "#57b9e8", 0.8, -2.1),
  moulin: () => pinwheel(58, 520, "#f277b8", "#ffc4e0", 0) + pinwheel(292, 495, "#4fb0ea", "#bfe5ff", -2),
  epouvantail: () => `<g transform="translate(436 560)"><ellipse cy="60" rx="46" ry="9" fill="#3c6b1f" opacity=".3"/><path d="M0 60V-60M-62-42H62" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M0 60V-60M-62-42H62" stroke="#b98a5a" stroke-width="8" stroke-linecap="round"/><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-56-55H56V-31H31L35 18Q0 28-35 18L-31-31H-56Z" fill="#5f9ed8"/><path d="M-12 24V-52M12 24V-52" stroke="#3f78b0"/><path d="M8-22H28V-4H8Z" fill="#ffd34d" stroke-dasharray="5 4"/><path d="M-62-50L-76-55M-62-43L-79-42M-62-36L-75-29M62-50L76-55M62-43L79-42M62-36L75-29" stroke="#e6b83f" stroke-width="5" stroke-linecap="round"/><circle cy="-84" r="29" fill="#f6dba4"/><path d="M-44-99Q0-86 44-99Q34-110 22-110Q18-140 0-140Q-18-140-22-110Q-34-110-44-99Z" fill="#e6b83f"/><path d="M-22-111Q0-103 22-111" fill="none" stroke="#d6455f" stroke-width="7"/></g><g fill="${INK}"><circle cx="-10" cy="-84" r="4"/><circle cx="10" cy="-84" r="4"/></g><path d="M-13-72Q0-60 13-72" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><g fill="#f49a8a" opacity=".8"><circle cx="-19" cy="-75" r="5"/><circle cx="19" cy="-75" r="5"/></g></g>`,
  nenuphars: () => `<g fill="#6fbf55" stroke="#3f7f3a" stroke-width="2.500"><path d="M1118 868l34-9a36 13 0 1 0 2 12Z"/><path d="M1430 742l28-8a30 11 0 1 0 2 10Z"/></g>${lotus(1276, 806, 0.95)}${lotus(1112, 864, 0.62)}${lotus(1424, 736, 0.55)}`,
  canards: () => duck(1330, 742, 0.85, "#fffdf4", 0) + duck(1236, 768, 0.45, "#ffd95e", -0.8) + duck(1180, 790, 0.42, "#ffd95e", -1.6),
  pont: () => `<g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M905 905Q1040 770 1210 905L1210 940Q1040 815 905 940Z" fill="#a8703f"/>${Array.from({ length: 10 }, (_, i) => { const t = (i + 0.5) / 10, x = 905 + 305 * t, y = 905 - 4 * 66 * t * (1 - t); return `<path d="M${x - 13} ${y - 8}L${x + 13} ${y - 8}L${x + 13} ${y + 26}L${x - 13} ${y + 26}Z" fill="${i % 2 ? "#d79d63" : "#e3ae76"}"/>`; }).join("")}${[0, 0.25, 0.5, 0.75, 1].map((t) => { const x = 905 + 305 * t, y = 905 - 4 * 66 * t * (1 - t); return `<path d="M${x - 7} ${y - 62}Q${x} ${y - 72} ${x + 7} ${y - 62}V${y + 22}H${x - 7}Z" fill="#c98d55"/>`; }).join("")}<path d="M905 860Q1057 728 1210 860" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M905 860Q1057 728 1210 860" fill="none" stroke="#e3ae76" stroke-width="9" stroke-linecap="round"/></g>`,
  voilier: () => `<g transform="translate(985 196)"><g class="map-sail"><path d="M-46 10H46L32 30H-32Z" fill="#c8553d" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M0 8V-66" stroke="${INK}" stroke-width="4"/><path d="M5-62Q42-34 40 0H5Z" fill="#fffdf4" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-5-52Q-30-26-32 0H-5Z" fill="#ffd34d" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M0-66L18-72L0-79Z" fill="#7044b7"/><path d="M-60 33Q-45 26-30 33T0 33T30 33T60 33" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/></g></g>`,
  phare: () => `<defs><linearGradient id="beam-l" x1="1" x2="0"><stop stop-color="#fff3a8"/><stop offset="1" stop-color="#fff3a8" stop-opacity="0"/></linearGradient><linearGradient id="beam-r"><stop stop-color="#fff3a8"/><stop offset="1" stop-color="#fff3a8" stop-opacity="0"/></linearGradient></defs><g class="map-beam"><path d="M1082 90L860 72V122Z" fill="url(#beam-l)"/><path d="M1092 90L1210 78V106Z" fill="url(#beam-r)"/></g><circle cx="1087" cy="92" r="24" fill="#fff6b8" opacity=".7" class="map-glow"/><circle cx="1087" cy="92" r="6" fill="#ffd84a"/>`,
  baleine: () => `<g transform="translate(775 214) scale(.8)"><g class="map-whale"><g fill="none" stroke="#dff6ff" stroke-width="7" stroke-linecap="round"><path d="M-14-44Q-16-66-32-70M-14-44Q-12-66 4-70M-14-44V-74"/></g><path d="M-66 14Q-66-38-10-38Q36-36 50-6Q60-20 58-34Q72-38 78-26Q88-36 100-28Q96-10 80-6Q74 14 58 18Z" fill="#4f86d6" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/><path d="M-66 14Q-30-6 20 18Z" fill="#dbe9fb"/><circle cx="-38" cy="-10" r="4.500" fill="${INK}"/><path d="M-56 0Q-48 8-38 4" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M-84 19Q-66 10-48 19T-12 19T24 19T60 19T90 19" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85"/></g></g>`,
  oiseaux: () => bird(1262, 184, false, 0) + bird(1352, 182, true, -1.2),
};
const box = ([x, y, w, h]) => `left:${(x / W) * 100}%;top:${(y / H) * 100}%;width:${(w / W) * 100}%;height:${(h / H) * 100}%`;
// « tryOn » : l'objet essayé avant l'achat, montré seulement ici.
function art(state, tryOn) {
  const on = { ...hamlet(state).on };
  if (tryOn) on[tryOn.slot] = tryOn.id;
  const ids = Object.values(on).filter(byId);
  const paint = ids.filter((id) => PAINT[byId(id).slot]).map((id) => `<img src="./assets/map-${id}.webp" alt="" style="${box(PAINT[byId(id).slot])}">`).join("");
  // Du plus loin au plus proche.
  const order = Object.keys(PROPS), far = ["phare", "baleine", "voilier", "pont", "canards", "nenuphars"];
  const props = [...far, ...order.filter((id) => !far.includes(id))].filter((id) => ids.includes(id)).map((id) => `<g class="${tryOn?.id === id ? "map-new" : ""}">${PROPS[id]()}</g>`).join("");
  return `<img class="map-ground" src="./assets/garden-home.webp" alt="" width="${W}" height="${H}">${paint}<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${props}</svg>`;
}
const spots = (chosen) => places
  .map((p) => `<button class="map-spot" data-action="map-place" data-place="${p.id}" style="${box(p.box)}" tabindex="-1" aria-hidden="true"></button>`).join("") + places
  .map((p) => `<button class="map-pin" data-action="map-place" data-place="${p.id}" style="left:${(p.pin[0] / W) * 100}%;top:${(p.pin[1] / H) * 100}%" ${chosen === undefined ? "" : `aria-pressed="${chosen === p.id}"`}><span aria-hidden="true">${p.icon}</span> ${p.name}</button>`).join("");
// Le décor de l'accueil. Pendant une révision imposée, on le voit mais il ne s'ouvre pas.
export const homeScene = (state, lock) => `<div class="home-view"><div class="map-scene home-scene">${art(state)}${lock ? "" : spots()}</div></div>`;

/* Page « Ma carte » */
const tile = (state, it, tryId) => {
  const own = owns(state, it.id), on = worn(state, it.id);
  const pic = it.icon.startsWith("#") ? `<i class="map-dot" style="background:${it.icon}"></i>` : `<span class="map-emoji" aria-hidden="true">${it.icon}</span>`;
  return `<button class="map-item ${on ? "on" : ""} ${tryId === it.id ? "trying" : ""}" data-action="map-item" data-id="${it.id}" aria-pressed="${own ? on : tryId === it.id}">${pic}<strong>${it.name}</strong><small>${own ? (on ? "✓ En place" : "À moi") : `🪙 ${it.price}`}</small></button>`;
};
export function mapView(state, placeId, tryId) {
  const p = placeById(placeId), it = byId(tryId), coins = state.rpg.coins, short = it && it.price - coins;
  const panel = !p
    ? `<section class="panel map-panel"><h2>Où veux-tu aller ?</h2><p>Touche un endroit de la carte. Tu peux y entrer, ou l’embellir avec tes pièces.</p><p class="sub">Tu gagnes 10 pièces à la fin de chaque mission.</p></section>`
    : `<section class="panel map-panel"><h2><span aria-hidden="true">${p.icon}</span> ${p.name}</h2><p class="map-say" role="status">${it ? (short > 0 ? `Il te manque ${short} pièce${short > 1 ? "s" : ""} pour «\u00a0${it.name}\u00a0». Une mission en rapporte 10.` : `Voilà ce que ça donne ! Tu veux garder «\u00a0${it.name}\u00a0» ?`) : p.say}</p>${it
        ? `<div class="row">${short > 0 ? "" : `<button class="primary" data-action="map-buy" data-id="${it.id}">Acheter · 🪙 ${it.price}</button>`}<button data-action="map-cancel">${short > 0 ? "D’accord" : "Non merci"}</button></div>`
        : `<div class="row"><button class="primary" data-action="${p.go}" ${p.attr ?? ""}>${p.cta} →</button></div>`}<h3>Embellir</h3><div class="map-items">${p.items.map((x) => tile(state, x, tryId)).join("")}</div></section>`;
  return `<div class="map-page"><div class="map-frame"><div class="map-scene ${p ? "near" : ""}" ${p ? `style="--ox:${Math.round(((p.box[0] + p.box[2] / 2) / W) * 100)}%;--oy:${Math.round(((p.box[1] + p.box[3] / 2) / H) * 100)}%"` : ""}>${art(state, it)}${spots(placeId || "")}</div>${p ? '<button class="map-all" data-action="map-all">🗺️ Toute la carte</button>' : ""}</div>${panel}</div>`;
}
