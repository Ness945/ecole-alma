// Révisions imposées par le parent : tant qu'elles ne sont pas validées, le reste du royaume attend.
import { skills } from "./content.js";
export const THEMES = [
  ["numbers", "🧱", "Les nombres", ["number", "hundreds", "compare", "order", "neighbors", "evenodd", "count_step"]],
  ["add", "🍎", "Additions et soustractions", ["addition", "subtract", "mental10", "complements", "doubles", "halves", "add_carry", "sub_borrow"]],
  ["times", "🧺", "Multiplications et partages", ["multiplication", "tables", "sharing"]],
  ["problems", "🧩", "Les problèmes", ["problem", "problem2", "data"]],
  ["measures", "⏰", "Mesures, heure et monnaie", ["money", "clock", "duration", "length", "mass_cap"]],
  ["geometry", "📐", "La géométrie", ["shapes", "solids", "lines", "symmetry", "grid"]],
  ["conjugation", "⏳", "La conjugaison", ["verb", "present_er", "etre", "avoir", "irregular", "futur", "passe_compose"]],
  ["grammar", "✏️", "La grammaire", ["noun", "noun_types", "determiner", "adjective", "pronoun", "subject", "sentence", "sentence_types"]],
  ["spelling", "🔤", "L’orthographe", ["agreement", "gender", "plural", "homophones", "sounds"]],
  ["words", "📖", "Lecture et vocabulaire", ["reading", "clues", "synonyms", "antonyms", "word_family", "syllables", "alphabet"]],
  ["living", "🌿", "Le vivant et le corps", ["living", "body", "health", "animals_groups", "diet", "plants", "habitats", "growth"]],
  ["world", "🌍", "Le temps, l’espace et la matière", ["seasons", "calendar", "past", "space_loc", "sky", "environment", "france", "matter", "electricity", "materials"]],
  ["english", "👋", "L’anglais", ["colors", "animals", "english_numbers", "english_days", "english_greetings", "english_family", "english_body", "english_food"]],
  ["together", "🤝", "Vivre ensemble", ["emc_rules", "emc_respect", "emc_feelings", "emc_safety", "emc_rights"]],
].map(([id, icon, name, list]) => ({ id, icon, name, skills: list }));
export const GOALS = [2, 3, 5];
export const themeOf = (id) => THEMES.find((t) => t.id === id);
const skillOf = (id) => skills.find((s) => s.id === id);

export function validImposed(v) {
  return (
    v === undefined ||
    (!!v &&
      Number.isFinite(v.at) &&
      Array.isArray(v.items) &&
      v.items.length <= THEMES.length &&
      new Set(v.items.map((i) => i?.theme)).size === v.items.length &&
      v.items.every(
        (i) =>
          i &&
          themeOf(i.theme) &&
          GOALS.includes(i.goal) &&
          Number.isFinite(i.at) &&
          (i.done === undefined || Number.isFinite(i.done)) &&
          Array.isArray(i.skills) &&
          i.skills.length > 0 &&
          new Set(i.skills).size === i.skills.length &&
          i.skills.every((id) => themeOf(i.theme).skills.includes(id)),
      ))
  );
}
// Les réussites avec l'aide de Luna comptent : une révision obligatoire ne doit jamais devenir une impasse.
function successes(state, id, since) {
  return state.history.filter((e) => e.skill === id && e.at >= since && e.correct && !e.skip).length;
}
export function imposedList(state) {
  return (state.imposed?.items ?? []).map((i) => {
    const parts = i.skills.map((id) => ({ id, good: i.done ? i.goal : Math.min(i.goal, successes(state, id, i.at)) }));
    const good = parts.reduce((n, p) => n + p.good, 0),
      total = i.skills.length * i.goal;
    return { ...i, parts, good, total, done: Boolean(i.done) || good >= total };
  });
}
export const pending = (state) => imposedList(state).filter((i) => !i.done);
// Une validation est définitive, même quand l'historique ancien est raccourci.
export function settleImposed(state, at = Date.now()) {
  if (!state.imposed) return;
  for (const i of imposedList(state)) if (i.done) state.imposed.items.find((x) => x.theme === i.theme).done ??= at;
}
export function impose(state, { theme, skills: ids, goal }, at = Date.now()) {
  const t = themeOf(theme);
  if (!t) return "Choisissez un thème.";
  const list = t.skills.filter((id) => ids.includes(id));
  if (!list.length) return "Cochez au moins une leçon.";
  if (!GOALS.includes(goal)) return "Choisissez le nombre de réussites.";
  for (const id of list) state.skills[id].status = "seen";
  state.imposed = { at, items: [...(state.imposed?.items ?? []).filter((i) => i.theme !== theme), { theme, skills: list, goal, at }] };
  return "";
}
export function liftImposed(state, theme, at = Date.now()) {
  if (state.imposed) state.imposed = { at, items: state.imposed.items.filter((i) => i.theme !== theme) };
}
// Les leçons à finir, en alternance ; ce qui n'est pas réussi revient dans la mission suivante.
export function imposedQueue(state, max = 12) {
  const left = new Map();
  for (const i of pending(state)) for (const p of i.parts) if (p.good < i.goal) left.set(p.id, Math.max(left.get(p.id) ?? 0, i.goal - p.good));
  const queue = [];
  while (left.size && queue.length < max)
    for (const [id, n] of [...left]) {
      if (queue.length >= max) break;
      queue.push(id);
      n > 1 ? left.set(id, n - 1) : left.delete(id);
    }
  return queue;
}
export function mergeImposed(out, newer, older) {
  const a = newer.imposed,
    b = older.imposed;
  if (!a && !b) return;
  const base = !a || (b && b.at > a.at) ? b : a,
    other = base === a ? b : a;
  out.imposed = structuredClone(base);
  for (const i of out.imposed.items) {
    const twin = other?.items.find((x) => x.theme === i.theme && x.at === i.at);
    if (twin?.done) i.done = Math.min(i.done ?? twin.done, twin.done);
    // Un thème imposé sur un autre appareil doit pouvoir être travaillé ici.
    for (const id of i.skills) if (out.skills[id]) out.skills[id].status = "seen";
  }
}

const b = (text, action, attr = "", cls = "") => `<button class="${cls}" data-action="${action}" ${attr}>${text}</button>`;
const bar = (i) => `<progress max="${i.total}" value="${i.good}" aria-label="${i.good} réussites sur ${i.total}"></progress>`;
// Le panneau de l'enfant, dans l'accueil verrouillé et sur la page de révision.
export function imposedChildView(state) {
  const list = pending(state);
  return `<p>Finis cette révision, et tout ton royaume s’ouvre à nouveau. Tu peux demander de l’aide à Luna autant que tu veux.</p>${list
    .map((i) => {
      const t = themeOf(i.theme);
      return `<section class="panel imposed-card"><h2><span aria-hidden="true">${t.icon}</span> ${t.name}</h2>${bar(i)}<p>${i.good} réussite${i.good > 1 ? "s" : ""} sur ${i.total}</p><ul>${i.parts
        .map((p) => `<li class="${p.good >= i.goal ? "done" : ""}"><span aria-hidden="true">${p.good >= i.goal ? "🌸" : "🌱"}</span> ${skillOf(p.id).name}${p.good >= i.goal ? " : validé" : ""} ${b("La leçon", "lesson", `data-id="${p.id}"`, "small")}</li>`)
        .join("")}</ul></section>`;
    })
    .join("")}<p>${b("Commencer ma révision →", "imposed-start", "", "primary")}</p>`;
}
// Le parent voit la quantité de travail avant d'imposer ; au-delà de douze réussites, un conseil pour l'alléger.
function effort(lessons, goal) {
  const n = lessons * goal;
  if (!n) return "";
  return `<p class="${n > 12 ? "notice" : "sub"}" role="status">${lessons} leçon${lessons > 1 ? "s" : ""}, soit au minimum <strong>${n} bonnes réponses</strong> avant de retrouver les jeux.${n > 12 ? " C’est beaucoup pour une seule séance. Vous pouvez garder deux ou trois leçons aujourd’hui et imposer les autres un autre jour." : ""}</p>`;
}
export function imposedParentPanel(state, draft) {
  const list = imposedList(state),
    t = themeOf(draft?.theme),
    goal = draft?.goal ?? 3;
  return `<section class="panel imposed-parent"><p class="eyebrow">Obligatoire</p><h2>Imposer un thème</h2><p>Tant que le thème n’est pas validé, seules sa révision et ses leçons sont ouvertes. Les jeux, le royaume et les aventures attendent.</p><form id="imposed-form"><label>Thème <select name="theme"><option value="">Choisir…</option>${THEMES.map((x) => `<option value="${x.id}" ${x.id === t?.id ? "selected" : ""}>${x.name}</option>`).join("")}</select></label>${
    t
      ? `<fieldset><legend>Leçons à valider</legend>${t.skills
          .map((id) => `<label><input type="checkbox" name="skills" value="${id}" ${draft.skills.includes(id) ? "checked" : ""}> ${skillOf(id).name}</label>`)
          .join("")}</fieldset><label>Pour valider chaque leçon <select name="goal">${GOALS.map((n) => `<option value="${n}" ${n === goal ? "selected" : ""}>${n} réussites</option>`).join("")}</select></label><p class="sub">Décochez les leçons qui n’ont pas encore été vues en classe. L’aide de Luna est permise.</p>${effort(draft.skills.length, goal)}<button class="primary">Imposer ce thème</button>`
      : ""
  }</form>${
    list.length
      ? `<ul class="imposed-list">${list
          .map((i) => `<li><strong>${themeOf(i.theme).name}</strong> : ${i.done ? "validé 🌸" : `${i.good} réussite${i.good > 1 ? "s" : ""} sur ${i.total}`}<br><small>${i.parts.map((p) => `${skillOf(p.id).name} ${p.good}/${i.goal}`).join(" · ")}</small><br>${b(i.done ? "Retirer de la liste" : "Lever l’obligation", "imposed-lift", `data-theme="${i.theme}"`, "small")}</li>`)
          .join("")}</ul>`
      : ""
  }</section>`;
}
