// Les ateliers : chacun vit dans son module et suit le même contrat (voir docs/ACTIVITIES.md).
import { posed } from "./posed.js";
import { problemStories } from "./problem-stories.js";
import { readingTales } from "./reading-tales.js";
import { palLesson } from "./pal-lesson.js";
export const activities = Object.fromEntries([palLesson, posed, problemStories, readingTales].map((a) => [a.id, a]));

// La partie en cours est gardée dans la sauvegarde (« activity ») : on la retrouve après une pause ou ailleurs.
export function validActivity(v) {
  if (v === undefined) return true;
  try {
    return (
      Boolean(v) &&
      Object.hasOwn(activities, v.id) &&
      Number.isFinite(v.at) &&
      Boolean(v.game) &&
      typeof v.game === "object" &&
      JSON.stringify(v.game).length <= 6000 &&
      !v.game.finished &&
      Boolean(activities[v.id].valid(v.game))
    );
  } catch {
    return false;
  }
}
export const b = (text, action, attr = "", cls = "") => `<button class="${cls}" data-action="act-${action}" ${attr}>${text}</button>`;
export const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
// Carte de « J'apprends », au même format que les mini-jeux.
export const activityCards = () =>
  Object.values(activities)
    .map((a) => b(`${a.art()}<strong>${a.title}</strong><small>${a.short}</small>`, "open", `data-id="${a.id}"`, `play-card ${a.id}`))
    .join("");
export function activityEnd(state, a, game) {
  return `<section class="panel play-end"><div class="play-hero">${a.art()}</div><h2>${esc(a.praise?.(game) || "Bravo, partie terminée !")}</h2><p>${game.gift ? "Tu gagnes 3 étoiles, 2 graines et 10 pièces." : "Tu as déjà gagné tes étoiles pour cette partie aujourd’hui."}</p><div class="play-actions">${b("Choisir une autre partie", "menu", "", "primary")}</div></section>`;
}
