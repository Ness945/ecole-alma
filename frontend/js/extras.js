// Rappel de Luna, défi du jour, album d'autocollants, bilan de la semaine, rappel de sauvegarde.
// Logique pure (aucun accès au DOM) : tout est calculé à partir de la sauvegarde locale.
import { skills } from "./content.js";
import { newSeed, isPlaced, itemOf } from "./world-data.js";
import { OLD_PETS } from "./legacy-shop.js";
import { DAY, dayKey, plan, mastered } from "./core.js";

// ───────── Rappel de Luna : les notions déjà réussies qu'il est temps de revoir ─────────
export function reviewQueue(state, now = Date.now(), max = 6) {
  return skills
    .filter((s) => {
      const k = state.skills[s.id];
      return (
        k.status === "seen" &&
        k.interval > 0 &&
        k.due <= now &&
        k.evidence.some((e) => e.correct && !e.assisted && !e.skip)
      );
    })
    .sort((a, b) => state.skills[a.id].due - state.skills[b.id].due)
    .slice(0, max)
    .map((s) => s.id);
}
// ───────── Échauffement du jour : trois petites questions sur des notions vues il y a au moins deux jours ─────────
// Les énoncés longs (textes, problèmes, tableaux) sont laissés aux missions.
const LONG = new Set(["reading", "clues", "problem", "problem2", "data", "sentence", "order", "calendar"]);
export function warmupQueue(state, now = Date.now()) {
  const last = new Map();
  for (const e of state.history) last.set(e.skill, e.at);
  const day = new Date(now).setHours(0, 0, 0, 0) - DAY;
  const old = skills
    .filter((s) => state.skills[s.id].status === "seen" && !LONG.has(s.id) && last.has(s.id) && last.get(s.id) < day)
    // Ce qu'il est temps de revoir d'abord, puis le plus ancien.
    .sort((a, b) => (state.skills[b.id].due <= now) - (state.skills[a.id].due <= now) || last.get(a.id) - last.get(b.id));
  if (old.length < 2) return [];
  const queue = [old[0]], other = old.find((s) => s.subject !== old[0].subject);
  if (other) queue.push(other);
  for (const s of old) if (queue.length < 3 && !queue.includes(s)) queue.push(s);
  return Array.from({ length: 3 }, (_, i) => queue[i % queue.length].id);
}
// Une seule fois par jour, sans série à tenir.
export const warmupReady = (state, now = Date.now()) => state.daily?.day !== dayKey(now) && warmupQueue(state, now).length > 0;
export function dailyAvailable(state, now = Date.now()) {
  return state.daily?.day !== dayKey(now) && plan(state, 3).length > 0;
}
export function dailyQueue(state, now = Date.now()) {
  const old = warmupQueue(state, now);
  return old.length ? old : plan(state, 3);
}
// ───────── Album d'autocollants : calculés à partir de la sauvegarde, rien à stocker ─────────
const chapters = (s) => s.completed.filter((id) => id.startsWith("story:")).length;
// Un autocollant gagné dans l'ancien décor reste gagné ; les suivants se gagnent chez Alma.
const planted = (s) => s.garden.filter(Boolean).length + Object.keys(s.world?.plants ?? {}).length;
const pets = (s) => s.inventory.filter((id) => Object.hasOwn(OLD_PETS, id)).length;
const oldRoom = (s) => s.rpg.owned.filter((id) => /^(wall|floor|bed|rug|window|lamp|shelf|desk|toy|deco|plant)-/.test(id)).length;
const oldLevel = (s, n) => (s.gardenLevels || []).some((l) => l >= n);
const blooms = (s) => Object.values(s.world?.plants ?? {}).filter((p) => p.s === 2).length;
const inside = (s) => Object.keys(s.world?.placed ?? {}).filter((id) => itemOf(id)?.tab === "in" && isPlaced(s, id)).length;
const bought = (s) => (s.world?.owned ?? []).length;
const lit = (s) => ["lampadaire", "veilleuse", "lanterne"].some((id) => isPlaced(s, id));
export const stickers = [
  ["first", "🌟", "Première aventure", "Terminer une mission", (s) => s.completed.length >= 1],
  ["m5", "🗺️", "Exploratrice", "5 missions terminées", (s) => s.completed.length >= 5],
  ["m10", "🧭", "Voyageuse", "10 missions terminées", (s) => s.completed.length >= 10],
  ["m25", "🏅", "Grande aventurière", "25 missions terminées", (s) => s.completed.length >= 25],
  ["m50", "🏆", "Légende des Lucioles", "50 missions terminées", (s) => s.completed.length >= 50],
  ["c1", "📖", "Première page", "Terminer un chapitre du Grand Livre", (s) => chapters(s) >= 1],
  ["c10", "📚", "Lectrice du Grand Livre", "10 chapitres terminés", (s) => chapters(s) >= 10],
  ["c25", "🦊", "Gardienne du Grand Livre", "25 chapitres terminés", (s) => chapters(s) >= 25],
  ["g1", "🌱", "Main verte", "Planter une première graine", (s) => planted(s) >= 1],
  ["g8", "🌻", "Jardin fleuri", "8 plantes dans le jardin", (s) => planted(s) >= 8],
  ["gf", "🌸", "Floraison", "Faire fleurir une plante", (s) => oldLevel(s, 1) || blooms(s) >= 1],
  ["gm", "✨", "Jardin en fête", "4 fleurs ouvertes en même temps", (s) => oldLevel(s, 2) || blooms(s) >= 4],
  ["gx", "💐", "Bouquet maison", "Composer un premier bouquet", (s) => s.garden.length > 8 || Object.keys(s.world?.bouquets ?? {}).length > 0],
  ["p1", "🐾", "Premier compagnon", "Faire éclore l’œuf magique", (s) => pets(s) >= 1 || (s.village?.xp ?? 0) >= 3],
  ["p3", "🦄", "Amis pour la vie", "Le compagnon porte son écharpe", (s) => pets(s) >= 3 || (s.village?.xp ?? 0) >= 12],
  ["r1", "🛏️", "Un coin à moi", "Un premier objet gagné pour chez toi", (s) => oldRoom(s) >= 1 || bought(s) >= 1],
  ["r10", "🏡", "Maison bien remplie", "8 meubles posés dans la maison", (s) => oldRoom(s) >= 10 || inside(s) >= 8],
  ["rc", "🎨", "Nouveaux murs", "Changer les murs de la maison", (s) => ["wall", "floor", "bed", "rug", "window"].every((k) => s.rpg.room?.[k]) || (s.world?.wall ?? "creme") !== "creme"],
  ["cs", "💡", "Lumière douce", "Poser une lampe ou une lanterne", (s) => Object.values(s.rpg.castle).some(Boolean) || lit(s)],
  ["av", "👗", "Changement de style", "Porter une nouvelle tenue", (s) => Object.values(s.rpg.equipped).filter(Boolean).length >= 4 || (s.world?.wear.outfit ?? "salopette") !== "salopette"],
  ["col", "🛍️", "Collectionneuse", "10 objets choisis pour chez toi", (s) => s.rpg.owned.length >= 20 || bought(s) >= 10],
  ["sk3", "🎯", "Trois pouvoirs", "3 notions bien comprises", (s) => Object.values(s.skills).filter((k) => k.level >= 3).length >= 3],
  ["sk5", "💎", "Maîtrise", "Une notion maîtrisée", (s) => Object.entries(s.skills).some(([id, k]) => mastered(k, id))],
  ["mem", "🧠", "Mémoire d’éléphant", "Réussir une notion revue des jours plus tard", (s) => s.history.some((e) => e.dimension === "memory" && e.correct)],
  ["day", "☀️", "Échauffement", "Finir l’échauffement du jour", (s) => s.daily?.done === true],
].map(([id, icon, name, how, test]) => ({ id, icon, name, how, test }));
export const earnedStickers = (state) => stickers.filter((s) => s.test(state)).map((s) => s.id);
export const newStickers = (state) =>
  earnedStickers(state).filter((id) => !(state.stickersSeen || []).includes(id));
// ───────── Bilan de la semaine pour l'adulte ─────────
const startOfDay = (t) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
export function weekSummary(state, now = Date.now()) {
  const today = startOfDay(now),
    days = Array.from({ length: 7 }, (_, i) => ({ start: today - (6 - i) * DAY, answered: 0 })),
    from = days[0].start,
    perSkill = {};
  let answered = 0,
    solo = 0;
  for (const e of state.history) {
    if (e.at < from || e.skip || e.teach) continue;
    const d = days.find((x) => e.at >= x.start && e.at < x.start + DAY + 3600000 * 2);
    if (d) d.answered++;
    answered++;
    const ok = e.correct && !e.assisted;
    if (ok) solo++;
    const p = (perSkill[e.skill] ??= { skill: e.skill, tries: 0, solo: 0 });
    p.tries++;
    if (ok) p.solo++;
  }
  const rows = Object.values(perSkill).sort((a, b) => b.tries - a.tries);
  return {
    days,
    answered,
    solo,
    missions: state.history.length ? state.completed.length : 0,
    solid: rows.filter((r) => r.tries >= 3 && r.solo / r.tries >= 0.75),
    toRevisit: rows.filter((r) => r.tries >= 3 && r.solo / r.tries < 0.5),
    rows,
  };
}
// ───────── Rappel de sauvegarde : doux, une fois toutes les deux semaines ─────────
export function exportDue(state, now = Date.now()) {
  if (state.completed.length < 3) return false;
  const { lastExport, exportSnooze } = state.settings;
  if (exportSnooze !== undefined && now - exportSnooze < 7 * DAY) return false;
  return lastExport === undefined || now - lastExport >= 14 * DAY;
}
// ───────── Une nouvelle graine s'ouvre à la 3e, à la 6e et à la 10e mission ─────────
export function giftNote(state) {
  const f = newSeed(state);
  return f ? `<div class="notice gift-note">🎁 <strong>Une nouvelle graine :</strong> ${f.name} ! <button data-action="world" class="small secondary">Aller la planter</button></div>` : "";
}
