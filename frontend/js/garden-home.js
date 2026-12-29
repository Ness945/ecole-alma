// L'accueil : une scène à toucher (hamlet.js) et quatre portes. Tout le reste du royaume se trouve derrière elles.
import { avatarSvg } from "./rpg.js";
import { invitation } from "./luna-memory.js";
import { warmupReady } from "./extras.js";
import { homeScene } from "./hamlet.js";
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
  const doors = [
    lock ? ["mission", "imposed", "Ma révision", "À finir pour tout ouvrir"] : ["mission", ...missionDoor(state)],
    ["learn", "missions", "J’apprends", "Leçons, défis et mots"],
    ["kingdom", "kingdom", "Mon royaume", "Château, chambre, village"],
    ["adventure", "adventures", "Mon aventure", "Le pont, le marché, le Grand Livre"],
  ];
  // Une seule proposition, facultative : les quatre portes restent là. La première porte dit déjà « mission » et « échauffement ».
  const tip = !lock && next?.action && !["start", "resume", "warmup"].includes(next.kind) ? next : lock ? null : invitation(state);
  const bubble = tip
    ? `<button class="garden-next" data-action="${tip.action}" ${tip.attr ?? ""}><small class="garden-say">${hello} ${tip.say}</small><b>${tip.cta} →</b></button>${tip.kind === "pal" ? '<button class="garden-later" data-action="pal-later">Plus tard</button>' : ""}`
    : `<small class="garden-say" aria-live="polite">${hello} ${lock ? "D’abord <span>ta révision !</span>" : "Par quoi <span>commence-t-on ?</span>"}</small>`;
  return `<main class="garden-home">${homeScene(state, lock)}
    <h1 class="garden-title">Bienvenue dans ton royaume !</h1>
    <div class="garden-friends">${lock ? "" : '<button class="garden-map" data-action="map-open"><span aria-hidden="true">🗺️</span> Ma carte</button>'}
      <button class="hero-girl garden-girl" data-action="realm-wave" aria-label="Dire coucou à ma princesse">${avatarSvg(state.rpg, "Ta princesse", { pet: state.pet })}</button>
      <div class="garden-luna">${bubble}<button data-action="realm-talk" aria-label="Écouter Luna"><img src="./assets/luna.png" alt="" width="190" height="190"></button></div>
    </div>
    <nav class="garden-doors" aria-label="Que veux-tu faire ?">${doors
      .map(([icon, action, title, text]) => `<button class="garden-door door-${icon}${lock && icon !== "mission" ? " locked" : ""}" data-action="${action}"><img src="./assets/home-${icon}.webp" alt="" width="96" height="96"><span><strong>${title}</strong><small>${lock && icon !== "mission" ? "🔒 Après ta révision" : text}</small></span></button>`)
      .join("")}</nav>
  </main>`;
}
