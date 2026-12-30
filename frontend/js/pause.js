// La pause : après un temps de jeu choisi par le parent, l'écran se repose un moment. Règles : docs/PAUSE.md.
// Le réglage voyage avec la sauvegarde ; le compteur reste sur l'appareil.
const KEY = "academie.pause.v1", MIN = 60000;
export const PLAY = [0, 15, 20, 30, 45], REST = [5, 10, 15];
export const IDLE = 2 * MIN, GRACE = 3 * MIN;
export const ideas = [
  "Regarde par la fenêtre et trouve trois choses rouges.",
  "Bois un grand verre d’eau.",
  "Fais dix sauts de grenouille.",
  "Dessine ton compagnon avec un chapeau rigolo.",
  "Marche sans bruit, comme un chat.",
  "Ferme les yeux et compte cinq bruits autour de toi.",
  "Range trois objets qui traînent.",
  "Tiens sur un pied et compte jusqu’à vingt. Change de pied !",
  "Raconte à quelqu’un ce que tu as fait aujourd’hui.",
  "Étire-toi très haut, puis touche tes orteils.",
  "Construis une tour avec ce que tu trouves.",
  "Fais un câlin à quelqu’un de ta maison.",
];
export function cleanPause(raw) {
  if (!raw || !PLAY.includes(raw.play) || !REST.includes(raw.rest)) return;
  return { play: raw.play, rest: raw.rest };
}
export const settingOf = (state) => cleanPause(state.settings.pause) ?? { play: 0, rest: 10 };
export const pauseOn = (state) => settingOf(state).play > 0;

/* Le compteur, sans écran ni horloge : tout passe par « now ». */
const num = (v) => (Number.isFinite(v) && v >= 0 ? v : 0);
export function readClock(storage) {
  let raw = {};
  try { raw = JSON.parse(storage.getItem(KEY)) || {}; } catch {}
  return { used: num(raw.used), seen: num(raw.seen), touched: num(raw.touched), due: num(raw.due), from: num(raw.from), until: num(raw.until) };
}
export function writeClock(storage, c) {
  try { storage.setItem(KEY, JSON.stringify(c)); } catch {}
}
export const resting = (c) => c.until > 0;
export const over = (c, now) => resting(c) && now >= c.until;
export const progress = (c, now) => (c.until > c.from ? Math.min(1, Math.max(0, (now - c.from) / (c.until - c.from))) : 1);
const reset = (c, now) => Object.assign(c, { used: 0, due: 0, from: 0, until: 0, seen: now });
export const endRest = (c, now) => reset(c, now);
export function startRest(c, rest, now) {
  return Object.assign(c, { used: 0, due: 0, from: now, until: now + rest * MIN, seen: now });
}
// À appeler souvent. « active » : page visible, hors espace parent. « calm » : rien n'est en cours à l'écran.
// Rend "rest" quand la pause commence, "soon" quand le temps est écoulé mais qu'elle finit sa question.
export function tick(c, { play, rest }, { now, active, calm }) {
  if (resting(c)) {
    // Heure de l'appareil reculée : la pause ne dure jamais plus longtemps que prévu.
    if (now < c.from) Object.assign(c, { from: now, until: now + Math.min(c.until - c.from, 15 * MIN) });
    return "";
  }
  if (!play) return void reset(c, now) ?? "";
  // Un vrai repos pris d'elle-même, écran éteint ou tablette posée, compte comme une pause.
  const away = now - Math.max(c.touched, 0);
  if (c.used && (away >= rest * MIN + IDLE || now < c.seen - MIN)) reset(c, now);
  if (active && away <= IDLE) c.used += Math.min(5000, Math.max(0, now - c.seen));
  c.seen = now;
  if (c.used < play * MIN || !active) return "";
  if (calm || (c.due && c.used - c.due >= GRACE)) return startRest(c, rest, now) && "rest";
  if (c.due) return "";
  c.due = c.used;
  return "soon";
}

/* Écrans */
const options = (list, now, name) => list.map((n) => `<option value="${n}" ${n === now ? "selected" : ""}>${name(n)}</option>`).join("");
export function pausePanel(state) {
  const { play, rest } = settingOf(state);
  return `<section class="panel settings"><h2>Pause</h2><p>Après un temps de jeu, l’écran se repose et votre enfant fait autre chose. Sa question ou son jeu l’attend.</p><label>Temps de jeu avant la pause <select id="pause-play">${options(PLAY, play, (n) => (n ? `${n} minutes` : "Pas de pause"))}</select></label>${
    play ? `<label>Durée de la pause <select id="pause-rest">${options(REST, rest, (n) => `${n} minutes`)}</select></label><p class="sub">Le compteur s’arrête quand la tablette est posée ou éteinte. Votre code permet de finir une pause plus tôt.</p>` : ""}</section>`;
}
const minutes = (ms) => Math.max(1, Math.ceil(ms / MIN));
export const leftWords = (c, now) => { const n = minutes(c.until - now); return `encore ${n} minute${n > 1 ? "s" : ""}`; };
export function pauseBanner(c, now) {
  return resting(c) && !over(c, now) ? `<div class="alert" role="note"><span>🌙 Pause en cours, ${leftWords(c, now)}.</span><button class="small" data-action="pause-end">Finir la pause</button></div>` : "";
}
export function restView(c, now, { gate = false, wrong = false, pin = false, sound = true } = {}) {
  const done = over(c, now), idea = ideas[Math.floor(c.until / 1000) % ideas.length];
  return `<div class="rest-sky" aria-hidden="true"><i class="rest-moon"></i></div><div class="rest-card"><canvas width="520" height="360" aria-hidden="true"></canvas>
    <h1 tabindex="-1">${done ? "La pause est finie !" : "On se repose un peu"}</h1>
    ${done ? `<p>Ton compagnon est réveillé. Tout est resté à sa place.</p><button class="primary" data-rest="go">Je reprends</button>`
      : `<p class="rest-idea">${idea}</p><p class="rest-left" role="status">${leftWords(c, now)[0].toUpperCase() + leftWords(c, now).slice(1)}</p><div class="row">${sound ? '<button class="quiet" data-rest="listen">🔊 Écouter</button>' : ""}<button class="quiet small" data-rest="gate" aria-expanded="${gate}">⚙ Je suis un adulte</button></div>${
        gate ? `<form class="answer rest-gate"><label for="rest-code">${pin ? "Votre code parent" : "Combien font 7 × 8 ?"}</label><input id="rest-code" inputmode="numeric" maxlength="4" autocomplete="off"><button class="primary">Ouvrir</button>${wrong ? '<p role="alert">Ce n’est pas la réponse attendue.</p>' : ""}</form>` : ""}`}</div>`;
}
export const ideaOf = (c) => ideas[Math.floor(c.until / 1000) % ideas.length];
