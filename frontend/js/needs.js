// Ce qu'il est utile de faire revoir maintenant, calculé en silence à partir des réponses déjà enregistrées.
// Le village s'en sert pour choisir la prochaine commande. Rien n'est stocké ici, rien n'est montré à l'enfant. Règles : docs/VILLAGE.md.
import { difficulty } from "./revision.js";
import { maxTier, tierFor } from "./progression.js";
const DAY = 864e5, WINDOW = 45 * DAY;
export const solo = (e) => e.correct && !e.assisted && !e.skip;
// Une famille de commandes par stratégie, et les notions qu'elle fait travailler, de la plus précise à la plus simple.
export const KINDS = {
  dizaines: { skills: ["add_carry", "addition"], field: "maths" },
  echange: { skills: ["sub_borrow", "subtract"], field: "maths" },
  tables: { skills: ["tables", "multiplication"], field: "maths" },
  monnaie: { skills: ["money"], field: "maths" },
  partage: { skills: ["sharing"], field: "maths" },
  heure: { skills: ["clock"], field: "maths" },
  etiquettes: { skills: ["plural", "agreement"], field: "français" },
  lecture: { skills: ["reading", "clues"], field: "français" },
};
export const WHY = {
  piege: "Une erreur revient sur plusieurs exemples", fragile: "Encore fragile", oubli: "À revoir après quelques jours",
  hesite: "Réussit, mais hésite", aisance: "À l’aise : commandes plus grandes", decouverte: "Pas encore observé ici",
};
const WEIGHT = { piege: 6, fragile: 4.5, oubli: 3.6, hesite: 2.8, decouverte: 1.6, aisance: 1.4 };
const status = (state, id) => state.skills[id]?.status ?? "unknown";
const median = (list) => { const s = [...list].sort((a, b) => a - b); return s[s.length >> 1] ?? 0; };

// La lecture d'une notion : pourquoi la proposer, et à quelle hauteur.
export function look(state, id, now = Date.now()) {
  const list = state.history.filter((e) => e.skill === id && !e.probe && !e.teach && !e.assessment && e.at >= now - WINDOW && e.at <= now + 6e4).slice(-8), last = list.slice(-4);
  const slip = difficulty(state.history, id, now), s = state.skills[id], good = list.filter(solo), out = { id, tries: list.length, slip };
  const top = maxTier(id), tier = Math.min(tierFor(state, id), top), high = Math.max(0, Math.round((tier / top) * 2));
  // Hésiter, c'est réussir en doutant, avec un indice, ou très lentement. Une seule fois ne veut rien dire.
  const unsure = last.filter((e) => e.correct && (e.confidence === "unsure" || e.assisted || e.hints > 0)).length, slow = good.length >= 4 && median(good.map((e) => e.ms ?? 0)) > 45000;
  if (slip) return { ...out, why: "piege", level: 0 };
  if (last.length >= 2 && last.filter((e) => !e.correct || e.skip).length >= 2) return { ...out, why: "fragile", level: 0 };
  if (list.length && s?.due && s.due <= now) return { ...out, why: "oubli", level: Math.min(1, high) };
  if (unsure >= 2 || slow) return { ...out, why: "hesite", level: Math.max(0, high - 1) };
  if (list.length >= 4 && good.length / list.length >= 0.8) return { ...out, why: "aisance", level: Math.max(1, high) };
  return { ...out, why: "decouverte", level: list.length ? Math.min(1, high) : 0 };
}
// Une notion que le parent a marquée « pas encore vue » n'est jamais proposée. Une notion inconnue peut l'être, au plus simple, sans être notée.
export function profile(state, now = Date.now()) {
  return Object.entries(KINDS).flatMap(([kind, { skills, field }]) => {
    const open = skills.filter((id) => status(state, id) !== "not_seen");
    if (!open.length) return [];
    const seen = open.filter((id) => status(state, id) === "seen").map((id) => look(state, id, now)).sort((a, b) => WEIGHT[b.why] - WEIGHT[a.why]);
    const best = seen[0] ?? { id: open.at(-1), why: "decouverte", level: 0, tries: 0, slip: null };
    return [{ kind, field, skill: best.id, why: best.why, level: best.level, slip: best.slip ?? null, counted: seen.length > 0, weight: WEIGHT[best.why] - (seen.length ? 0 : 0.6) }];
  }).sort((a, b) => b.weight - a.weight);
}
export const newShift = () => ({ kinds: [], misses: 0, streak: 0, calm: 0 });
// Après deux difficultés de suite, on la laisse tranquille : un client sans calcul. Une respiration aussi tous les quatre clients.
export function nextKind(state, shift, seed = 0, now = Date.now(), only = null) {
  if (!only && (shift.misses >= 2 || shift.kinds.length % 4 === 3) && shift.kinds.at(-1) !== "libre") return { kind: "libre", field: "libre", why: "respiration", level: 0, counted: false };
  const list = profile(state, now).filter((p) => !only || only.includes(p.kind)), last = shift.kinds.filter((k) => k !== "libre").slice(-2);
  if (!list.length) return { kind: "libre", field: "libre", why: "respiration", level: 0, counted: false };
  const field = (k) => KINDS[k]?.field, same = last.length === 2 && field(last[0]) === field(last[1]) ? field(last[0]) : null;
  const score = (p, i) => p.weight - shift.kinds.filter((k) => k === p.kind).length * 1.5 - (last.at(-1) === p.kind ? 6 : 0) - (last[0] === p.kind ? 1.5 : 0) - (same === p.field ? 4 : 0) + ((((seed >>> 0) % 97) * (i + 3)) % 11) / 11;
  const best = list.map((p, i) => [score(p, i), p]).sort((a, b) => b[0] - a[0])[0][1];
  // Trois réussites de suite : on monte d'un cran. Une erreur : on redescend.
  return { ...best, level: Math.max(0, Math.min(2, best.level + (shift.streak >= 3 && best.why !== "piege" ? 1 : 0) - (shift.misses ? 1 : 0))) };
}
export function after(shift, kind, result) {
  shift.kinds.push(kind);
  if (kind === "libre") { shift.misses = 0; return shift; }
  if (result.correct && !result.assisted) { shift.streak++; shift.misses = 0; } else { shift.streak = 0; shift.misses += result.correct ? 0 : 1; }
  return shift;
}
// Pour le parent : ce que le village a retenu, en clair.
export function needsReport(state, names, now = Date.now()) {
  return profile(state, now).filter((p) => p.counted && ["piege", "fragile", "oubli", "hesite"].includes(p.why)).slice(0, 3).map((p) => ({ name: names(p.skill), why: p.slip ? p.slip.label : WHY[p.why] }));
}
