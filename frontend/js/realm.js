// Le royaume se joue sans chronomètre. Seul le souhait est enregistré dans la sauvegarde.
import { shop, itemArt, phaseNow } from "./rpg.js";
import { realmIcon } from "./realm-icons.js";

const hide = 'aria-hidden="true"';
export const luna = '<img class="luna-art" src="./assets/luna.png" alt="" width="128" height="128">';
export const crownSrc = "data:image/svg+xml," + encodeURIComponent(realmIcon("crown"));
const moves = { wave: 2000, dance: 2800, magic: 2400 };
const fireflies = [
  [[33, 30], [84, 36], [70, 72]],
  [[20, 33], [74, 26], [43, 62]],
  [[40, 35], [88, 59], [34, 73]],
];
let found = new Set(), round = 0, time = "auto", greeting = 0;
const complete = () => found.size === 3;
export const realmTime = () => time === "auto" ? undefined : time;

export function currentWish(state) {
  const { wish, owned } = state.rpg;
  return wish && !owned.includes(wish) ? shop.find((i) => i.id === wish) : null;
}
export function toggleWish(state, id) {
  if (state.rpg.owned.includes(id) || !shop.some((i) => i.id === id)) return;
  if (state.rpg.wish === id) delete state.rpg.wish;
  else state.rpg.wish = id;
}
export function wishButton(state, item) {
  if (!item || state.rpg.owned.includes(item.id)) return "";
  const chosen = item.id === state.rpg.wish;
  return `<button class="wish-button" data-action="wish-toggle" data-id="${item.id}" aria-pressed="${chosen}">${chosen ? "♥ Retirer mon souhait" : "♡ En faire mon souhait"}</button>`;
}

export function wishCard(state) {
  const wish = currentWish(state);
  if (!wish)
    return `<button class="wish-card" data-action="wish-shop"><span class="wish-picture">${realmIcon("collection")}</span>
      <span><strong>Choisir mon souhait</strong><small>Je gagne 10 pièces par mission.</small></span><b ${hide}>›</b></button>`;
  const missing = Math.max(0, wish.price - state.rpg.coins);
  return `<button class="wish-card" data-action="wish-preview" data-id="${wish.id}"><span class="wish-picture">${itemArt(wish.id)}</span>
    <span><small>Mon souhait · ${wish.price} pièces</small><strong>${wish.name}</strong>
    <progress value="${Math.min(state.rpg.coins, wish.price)}" max="${wish.price}" aria-label="Pièces réunies"></progress>
    <small>${missing ? `Encore ${missing} pièce${missing > 1 ? "s" : ""} à gagner` : "Tu as assez de pièces !"}</small></span><b ${hide}>›</b></button>`;
}
export function wishShop(state) {
  return `<section class="panel wish-shop"><div>${luna}<div><h2>Qu’est-ce qui te ferait plaisir ?</h2>
    <p>Choisis un objet, puis touche « En faire mon souhait ». Je t’aiderai à suivre tes pièces. Tu pourras changer de souhait quand tu voudras.</p></div></div>
    ${currentWish(state) ? wishCard(state) : ""}
    <nav class="wish-places">${[["avatar", "Ma princesse"], ["castle", "Mon château"], ["room", "Ma chambre"]].map(([action, label]) =>
      `<button data-action="${action}">${realmIcon(action)}${label}</button>`).join("")}</nav>
    <p class="sub">Choisir un souhait est gratuit. Seul le bouton « Acheter » utilise les pièces du jeu.</p></section>`;
}
function huntButton() {
  return `${realmIcon("firefly")}<span>${complete() ? "Rejouer" : `Lucioles · ${found.size}/3`}</span>`;
}
export function realmControls() {
  const t = realmTime() || phaseNow();
  return `<button class="hunt-counter" data-action="realm-hunt" aria-label="${complete() ? "Rejouer avec les lucioles" : "Un indice pour trouver une luciole"}">${huntButton()}</button>
    <button class="sky-switch" data-action="realm-time" aria-label="Changer le ciel" title="Changer le ciel">${{ day: "☀️ Jour", night: "🌙 Nuit", dusk: "🌅 Soir" }[t]} <span ${hide}>↻</span></button>
    ${fireflies[round].map(([x,y], i) => `<button class="firefly" style="--x:${x}%;--y:${y}%;--delay:-${i * 1.17}s" data-action="realm-firefly" data-index="${i}" aria-label="Attraper la luciole ${i+1}" ${found.has(i) ? "hidden" : ""}>${realmIcon("firefly")}</button>`).join("")}
    <div class="realm-rainbow" aria-hidden="true"></div>
    <div class="stage-actions">
      <button data-action="realm-dance"><span class="dance-note" ${hide}>♫</span> Danser</button>
      <button data-action="realm-magic">${realmIcon("wand")} Magie</button>
      <button data-action="garden">${realmIcon("garden")} Mon jardin</button>
    </div>`;
}

const huntLines = [
  "Trois lucioles se cachent près du château. Touche-les pour les réunir !",
  "En voilà une ! Cherche les deux autres près du château.",
  "Plus qu’une luciole à trouver. Où se cache-t-elle ?",
  "Tu les as toutes trouvées ! L’arc-en-ciel est apparu grâce à toi.",
];
export function lunaGuide() {
  return `<button class="luna-talk" data-action="realm-talk" aria-label="Écouter Luna">
      ${luna}<span><strong>Le défi de Luna</strong><small aria-live="polite">${huntLines[found.size]}</small></span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4zM16 9q3 3 0 6M19 6q6 6 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>`;
}
export function stageActions(kind) {
  if (kind === "room") return "";
  const dance = kind === "avatar" ? '<button data-action="realm-wave">Coucou</button><button data-action="realm-dance">♫ Danser</button>' : "";
  return `<div class="stage-actions studio-actions">${dance}<button data-action="realm-magic">${realmIcon("wand")} ${kind === "castle" ? "Illuminer le château" : "Magie"}</button></div><div class="studio-reaction" role="status"></div>`;
}

// Les sons ne sont créés qu’à la suite d’un geste volontaire de l’enfant.
let audio;
function chime(state, notes) {
  if (!state.settings.sound || !window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") audio.resume().catch(() => {});
    notes.forEach((hz, i) => {
      const t = audio.currentTime + 0.13*i, osc = audio.createOscillator(), gain = audio.createGain();
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.055, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t + 0.65);
    });
  } catch { /* Les réactions visuelles fonctionnent aussi sans audio. */ }
}

const timers = new WeakMap();
function temporary(element, cls, duration) {
  if (!element) return;
  const previous = timers.get(element);
  if (previous) {
    clearTimeout(previous.timer);
    element.classList.remove(previous.cls);
    void element.offsetWidth;
  }
  element.classList.add(cls);
  timers.set(element, { cls, timer: setTimeout(() => {
    element.classList.remove(cls);
    timers.delete(element);
  }, duration) });
}
function message(text) {
  const speech = document.querySelector(".luna-talk small, .garden-say");
  if (speech) speech.textContent = text;
  const reply = document.querySelector(".studio-reaction");
  if (reply) {
    reply.textContent = text;
    temporary(reply, "speaking", 2500);
  }
}
function celebrate(state, pose, text, fromCastle = false) {
  message(text);
  const girl = document.querySelector(".hero-girl, .dressing-stage");
  temporary(girl, "princess-" + pose, moves[pose]);
  const stage = document.querySelector(".rpg-world, .studio-stage");
  const castle = stage?.querySelector(".castle3d");
  if (pose === "magic") {
    if (!fromCastle) castle?.dispatchEvent(new Event("castle-magic"));
    temporary(castle, "glowing", 2300);
  }
  if (pose !== "wave" && stage) {
    stage.querySelector(".sparkles")?.remove();
    const stars = document.createElement("div");
    stars.className = "sparkles";
    stars.setAttribute("aria-hidden", "true");
    for (let i=0; i<20; i++) {
      const dot = document.createElement("i");
      dot.textContent = i%2 ? "✦" : "✧";
      dot.style.cssText = `left:${4 + (i*37)%92}%;top:${14 + (i*19)%72}%;animation-delay:${i*35}ms`;
      stars.append(dot);
    }
    stage.append(stars);
    setTimeout(() => stars.remove(), 2200);
  }
  chime(state, pose === "wave" ? [660,880] : pose === "dance" ? [523,659,784,659,880] : [659,784,988,1319]);
}
export function castleTouched(state) {
  celebrate(state, "magic", "Les tours s’illuminent ! Fais glisser le château pour en faire le tour.", true);
}

function catchFirefly(b, state) {
  const i = Number(b.dataset.index);
  if (found.has(i)) return;
  found.add(i);
  b.hidden = true;
  const counter = document.querySelector(".hunt-counter");
  counter.innerHTML = huntButton();
  if (complete()) {
    counter.setAttribute("aria-label", "Rejouer avec les lucioles");
    temporary(document.querySelector(".realm-rainbow"), "visible", 5000);
    celebrate(state, "magic", huntLines[3]);
  } else {
    message(huntLines[found.size]);
    chime(state, found.size === 1 ? [523,659] : [659,784]);
  }
  if (b.matches(":focus-visible")) counter.focus({ preventScroll: true });
}

export function realmAction(b, state, render, speak) {
  switch (b.dataset.action) {
    case "realm-wave": {
      const replies = ["Coucou ! Tu peux me faire danser en touchant la note de musique.", "Essaie le bouton Magie pour faire apparaître des étoiles !", "Quelle tenue allons-nous choisir aujourd’hui ?"];
      celebrate(state, "wave", replies[greeting++ % replies.length]);
      break;
    }
    case "realm-dance":
      celebrate(state, "dance", "Un, deux, trois… Fais un pas de danse avec moi !");
      break;
    case "realm-magic":
      celebrate(state, "magic", "Poussière d’étoiles, fais briller le royaume !");
      break;
    case "realm-talk":
      speak((b.querySelector("small") ?? document.querySelector(".garden-say")).textContent);
      break;
    case "realm-time":
      time = ({ day: "dusk", dusk: "night", night: "day" })[realmTime() || phaseNow()];
      render();
      document.querySelector(".sky-switch")?.focus({ preventScroll:true });
      break;
    case "realm-firefly":
      catchFirefly(b, state);
      break;
    case "realm-hunt":
      if (complete()) {
        found.clear();
        round = (round + 1) % fireflies.length;
        render();
        document.querySelector(".hunt-counter")?.focus({ preventScroll:true });
      } else {
        message(huntLines[found.size]);
        const target = document.querySelector(".firefly:not([hidden])");
        temporary(target, "hinted", 2000);
        target?.focus({ preventScroll: true });
      }
      break;
  }
}
