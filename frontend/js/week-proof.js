// Le bilan de la semaine : ce qu'elle réussit seule, avec aide, et ce qui est à revoir. Chaque ligne montre ses preuves.
import { skills } from "./content.js";
import { DAY, dayKey } from "./core.js";
import { poemGames } from "./poetry.js";
const esc = (x) => String(x ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const n = (k, one, many = one + "s") => `${k} ${k > 1 ? many : one}`;
const solo = (e) => e.correct && !e.assisted && !e.skip;
// Trois jours différents réussis sans aide : à partir de là, on parle d'acquis.
export const CONFIRMED = 3;
const aid = (e) => (e.skip ? "elle a dit « Je ne sais pas »" : e.hints ? `avec ${n(e.hints, "indice")}` : e.assisted ? "avec l’aide de Luna" : "sans aide");
// Les trois derniers essais de la semaine : le dernier compte le plus, un seul raté ancien n'efface pas la suite.
function place(list) {
  const last = list.slice(-3), end = last.at(-1);
  if (!end.ok || last.filter((e) => !e.ok).length >= 2) return "again";
  return end.alone && last.filter((e) => e.ok && e.alone).length >= last.filter((e) => e.ok && !e.alone).length ? "solo" : "help";
}
export function weekProof(state, now = Date.now()) {
  const from = new Date(now).setHours(0, 0, 0, 0) - 6 * DAY, groups = { solo: [], help: [], again: [] }, unsure = [];
  // Les questions du bilan qui cherchent sa limite, et les leçons données au compagnon, ne disent rien d'une difficulté.
  const real = state.history.filter((e) => e.at >= from && e.at <= now + 6e4 && !e.teach && !e.probe);
  for (const id of new Set(real.map((e) => e.skill))) {
    const status = state.skills[id]?.status, skill = skills.find((s) => s.id === id);
    if (!skill || status === "not_seen") continue;
    const tries = real.filter((e) => e.skill === id).map((e) => ({ at: e.at, ok: e.correct && !e.skip, alone: solo(e), aid: aid(e), prompt: e.prompt, answer: e.skip ? "" : e.answer, expected: e.expected }));
    const days = new Set([...state.skills[id].evidence, ...state.history.filter((e) => e.skill === id && !e.teach)].filter((e) => solo(e) && e.at <= now + 6e4).map((e) => dayKey(e.at))).size;
    const row = { id, icon: skill.icon, name: skill.name, tries, days }, where = place(tries);
    // Rien ne dit que la notion a été vue en classe : on ne la range pas parmi les difficultés.
    if (where === "again" && status !== "seen") unsure.push(row);
    else groups[where].push(row);
  }
  const words = (state.dictationLog ?? []).filter((e) => e.at >= from && !((e.hear || e.slip) && !e.miss && !e.help));
  const byWord = { solo: [], help: [], again: [] };
  for (const w of new Set(words.map((e) => e.word))) {
    const tries = words.filter((e) => e.word === w).map((e) => ({ at: e.at, ok: !e.skip && !e.miss, alone: e.ok, aid: e.skip ? "mot passé" : e.help ? "mot regardé" : e.miss ? "écrit après une erreur" : e.ok ? "écrit de mémoire" : "écrit avec aide", prompt: `le mot « ${w} »` }));
    byWord[place(tries)].push({ w, tries });
  }
  for (const [k, list] of Object.entries(byWord)) if (list.length) groups[k].push({ id: `words-${k}`, icon: "🪄", name: `${n(list.length, "mot")} de dictée : ${list.map((x) => x.w).join(", ")}`, tries: list.map((x) => x.tries.at(-1)), days: 0 });
  const poems = [
    ...(state.poemLog ?? []).filter((e) => e.game !== "show").map((e) => ({ at: e.at, title: e.title, ok: true, alone: !e.helped, aid: e.helped ? "avec l’aide de Luna" : e.errors ? `sans aide, ${n(e.errors, "essai")} à reprendre` : "sans aide", prompt: `le jeu « ${poemGames[e.game].title} »` })),
    ...(state.poem?.heard ?? []).map((h) => ({ at: h.at, title: h.title, ok: true, alone: h.alone, aid: h.alone ? "récitée seule devant vous" : "récitée avec un peu d’aide", prompt: "la récitation" })),
  ].filter((e) => e.at >= from).sort((a, b) => a.at - b.at);
  for (const title of new Set(poems.map((e) => e.title))) {
    const tries = poems.filter((e) => e.title === title);
    groups[place(tries)].push({ id: `poem-${title}`, icon: "🪶", name: `Poésie « ${title} »`, tries, days: 0 });
  }
  for (const list of [...Object.values(groups), unsure]) list.sort((a, b) => b.tries.at(-1).at - a.tries.at(-1).at);
  return { groups, unsure, answered: real.length, days: new Set(real.map((e) => dayKey(e.at))).size };
}
export const steadiness = (days) =>
  days >= CONFIRMED ? ["ok", "Acquis confirmé", `Réussi seule ${days} jours différents.`]
    : days === 2 ? ["mid", "À confirmer", "Réussi seule 2 jours différents. Un troisième jour le confirmera."]
      : days === 1 ? ["one", "Réussite ponctuelle", "Réussi seule un seul jour pour l’instant. À revoir un autre jour pour confirmer."] : null;
const date = (at) => new Date(at).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
function proof(row, k) {
  const s = k === "solo" ? steadiness(row.days) : null, shown = row.tries.slice(-4).reverse();
  return `<details class="proof" data-proof="${esc(row.id)}"><summary><span>${row.icon} ${esc(row.name)}</span>${s ? `<em class="${s[0]}">${s[1]}</em>` : ""}</summary>${s ? `<p>${s[2]}</p>` : k !== "solo" && row.days ? `<p>Déjà réussi seule ${n(row.days, "jour")}.</p>` : ""}<ul>${shown
    .map((e) => `<li><strong>${date(e.at)}</strong> : ${e.prompt ? esc(e.prompt) : "énoncé non enregistré"}<br>${e.ok ? "Réussi" : "Pas encore réussi"}, ${esc(e.aid)}.${!e.ok && e.answer ? ` Sa réponse : « ${esc(e.answer)} ».` : ""}${!e.ok && e.expected ? ` Attendu : « ${esc(e.expected)} ».` : ""}</li>`)
    .join("")}</ul>${row.tries.length > shown.length ? `<p class="sub">${n(row.tries.length, "essai")} cette semaine, les ${shown.length} derniers sont affichés.</p>` : ""}</details>`;
}
const GROUPS = [["solo", "🌷", "Réussi seule", "Rien de réussi seule cette semaine."], ["help", "🤝", "Réussi avec aide", "Rien ici cette semaine."], ["again", "🌱", "À revoir", "Rien à revoir cette semaine."]];
export function weekBoard(state, now = Date.now()) {
  const { groups, unsure, answered, days } = weekProof(state, now), any = Object.values(groups).some((l) => l.length) || unsure.length;
  const last = state.history.at(-1)?.at;
  if (!any) return `<section class="week-board"><h2 class="parent-title">Sa semaine</h2><section class="panel"><p>Pas encore d’essai ces sept derniers jours.${last ? ` Le dernier date du ${date(last)}.` : ""} Il n’y a donc rien à en conclure.</p></section></section>`;
  const list = (rows, k) => rows.slice(0, 5).map((r) => proof(r, k)).join("") + (rows.length > 5 ? `<details class="proof-more"><summary>Voir les ${rows.length - 5} autres</summary>${rows.slice(5).map((r) => proof(r, k)).join("")}</details>` : "");
  return `<section class="week-board"><h2 class="parent-title">Sa semaine</h2><p>${answered ? `${n(answered, "défi")} sur ${n(days, "jour")}. ` : ""}Touchez une notion pour voir ses essais.</p><div class="week-groups">${GROUPS.map(([k, icon, title, none]) => `<section class="panel group-${k}"><h3>${icon} ${title} <span>${groups[k].length}</span></h3>${groups[k].length ? list(groups[k], k) : `<p class="sub">${none}</p>`}</section>`).join("")}</div>${
    unsure.length ? `<details class="parent-fold"><summary>Essayé, sans savoir si c’est vu en classe (${unsure.length})</summary><p>Ce ne sont pas des difficultés. Indiquez dans « École et devoirs », rubrique « Notions vues en classe », si ces leçons ont été abordées.</p>${unsure.map((r) => proof(r, "unsure")).join("")}</details>` : ""
  }<p class="sub">Le classement regarde les trois derniers essais des sept derniers jours. « Acquis confirmé » demande des réussites sans aide sur ${CONFIRMED} jours différents.</p></section>`;
}
