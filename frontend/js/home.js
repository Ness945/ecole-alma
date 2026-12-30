// L'accueil : le vrai jardin d'Alma derrière, quatre portes devant. Le décor est dessiné par world-ui.js.
import { invitation } from "./luna-memory.js";
import { newStickers, warmupReady } from "./extras.js";
import { village, growth, friendName } from "./village.js";
import { mascot } from "./pal-art.js";
import { homeNews } from "./bourg.js";
import { dayKey } from "./core.js";
import { dayDoor } from "./day-ui.js";
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
function missionDoor(state) {
  const { session } = state;
  if (!session && warmupReady(state)) return ["daily", "Mon échauffement", "3 questions pour se souvenir"];
  if (!session) return ["start", "Ma mission du jour", "Des défis choisis par Luna"];
  if (session.mode === "general") return ["resume", "Reprendre mon bilan", "Là où je me suis arrêtée"];
  return ["resume", "Reprendre ma mission", "Là où je me suis arrêtée"];
}
export function gardenHome(state, lock = false, next = null) {
  const name = state.name.trim(),
    hello = name && name !== "Aventurière" ? `Bonjour ${esc(name)} !` : "Bonjour !";
  // Un thème imposé ferme tout sauf la révision ; le programme du jour ne ferme que les jeux.
  const wall = Boolean(lock) && lock !== "day", day = dayDoor(state), shut = (icon) => lock && icon !== "mission" && (wall || icon !== "learn");
  const doors = [
    wall && !day ? ["mission", "imposed", "Ma révision", "À finir pour tout ouvrir"] : ["mission", ...(day ?? missionDoor(state))],
    ["learn", "missions", "J’apprends", "Leçons, défis et mots"],
    ["world", "world", "Chez moi", homeNews(state, dayKey())],
    ["adventure", "adventures", "Mon aventure", "Le village, le marché, le Grand Livre"],
  ];
  // Une seule proposition, facultative : les quatre portes restent là. La première porte dit déjà « mission » et « échauffement ».
  const tip = !lock && next?.action && !["start", "resume", "warmup", "day"].includes(next.kind) ? next : lock || day ? null : invitation(state);
  const bubble = tip
    ? `<button class="garden-next" data-action="${tip.action}" ${tip.attr ?? ""}><small class="garden-say">${hello} ${tip.say}</small><b>${tip.cta} →</b></button>${tip.kind === "pal" ? '<button class="garden-later" data-action="pal-later">Plus tard</button>' : ""}`
    : `<small class="garden-say" aria-live="polite">${hello} ${wall ? "D’abord <span>ta révision !</span>" : lock || day ? "Ton aventure <span>t’attend !</span>" : "Par quoi <span>commence-t-on ?</span>"}</small>`;
  return `<main class="garden-home">
    <h1 class="garden-title">Bienvenue !</h1>
    <div class="garden-friends">${lock ? "" : '<button class="garden-enter" data-action="world" aria-label="Aller dans mon jardin"></button>'}
      <div class="garden-luna">${bubble}<button data-action="realm-talk" aria-label="Écouter Luna"><img src="./assets/luna.png" alt="" width="190" height="190"></button></div>
    </div>
    <nav class="garden-doors" aria-label="Que veux-tu faire ?">${doors
      .map(([icon, action, title, text]) => `<button class="garden-door door-${icon}${shut(icon) ? " locked" : ""}" data-action="${action}"><img src="./assets/home-${icon}.webp" alt="" width="96" height="96"><span><strong>${title}</strong><small>${shut(icon) ? `🔒 Après ta ${wall ? "révision" : "mission"}` : text}</small></span></button>`)
      .join("")}</nav>
  </main>`;
}
// « Mon aventure » : les lieux qui passaient par l'ancien royaume gardent ici leur entrée.
export function places(state) {
  const v = village(state), fresh = newStickers(state).length;
  const card = (art, action, title, text, attr = "") => `<button class="place-card" data-action="${action}" ${attr}><span aria-hidden="true">${art}</span><strong>${title}</strong><small>${text}</small></button>`;
  return `<nav class="place-cards" aria-label="Le village et mes souvenirs">
    ${card("🏘️", "town-open", "Mon village", `${v.towns.filter((n) => n >= 3).length} / 9 maisons construites`)}
    ${card(mascot(v), "town-pet", growth(v) ? esc(friendName(v)) : "Mon œuf magique", growth(v) ? "Lui apprendre, jouer" : "Il éclot après 3 défis")}
    ${card("🏷️", "album", "Mon album", fresh ? `${fresh} nouveau${fresh > 1 ? "x" : ""} !` : "Mes autocollants")}
    ${card("🌱", "story", "La petite graine", "Une histoire à écouter")}
    ${card("🔭", "science", "L’observatoire", "Regarder la nature")}
  </nav>`;
}
