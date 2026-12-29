// Révisions imposées par le parent : tant qu'elles ne sont pas validées, le reste du royaume attend.
import { skills } from "./content.js";
export const THEMES = [
  ["numbers", "🧱", "Les nombres", ["number", "hundreds", "compare", "order", "neighbors", "evenodd", "count_step"]],
  ["add", "🍎", "Additions et soustractions", ["addition", "subtract", "mental10", "complements", "doubles", "halves", "add_carry", "sub_borrow"]],
  ["times", "🧺", "Multiplications et partages", ["multiplication", "tables", "sharing"]],
  ["problems", "🧩", "Les problèmes", ["problem", "problem2", "data"]],
  ["measures", "⏰", "Mesures, heure et monnaie", ["money", "cents", "clock", "clock_quarter", "duration", "length", "mass_cap"]],
  ["geometry", "📐", "La géométrie", ["shapes", "solids", "lines", "symmetry", "grid"]],
  ["conjugation", "⏳", "La conjugaison", ["verb", "present_er", "etre", "avoir", "irregular", "imparfait", "futur", "passe_compose"]],
  ["grammar", "✏️", "La grammaire", ["noun", "noun_types", "determiner", "adjective", "pronoun", "subject", "sentence", "sentence_types"]],
  ["spelling", "🔤", "L’orthographe", ["agreement", "gender", "plural", "plural_al", "homophones", "sounds"]],
  ["words", "📖", "Lecture et vocabulaire", ["reading", "clues", "synonyms", "antonyms", "word_family", "syllables", "alphabet"]],
  ["living", "🌿", "Le vivant et le corps", ["living", "body", "health", "animals_groups", "diet", "plants", "habitats", "growth"]],
  ["world", "🌍", "Le temps, l’espace et la matière", ["seasons", "calendar", "past", "space_loc", "sky", "environment", "france", "matter", "electricity", "materials"]],
  ["english", "👋", "L’anglais", ["colors", "animals", "english_numbers", "english_days", "english_greetings", "english_family", "english_body", "english_food"]],
  ["together", "🤝", "Vivre ensemble", ["emc_rules", "emc_respect", "emc_feelings", "emc_safety", "emc_rights"]],
].map(([id, icon, name, list]) => ({ id, icon, name, skills: list }));
export const GOALS = [2, 3, 5];
// Mode court : cinq défis réussis ouvrent le royaume pour la journée. Sans « mode », le thème garde le blocage strict.
export const DAY_GOAL = 5;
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
          (i.mode === undefined || i.mode === "day") &&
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
// Un thème imposé depuis un appareil dont l'horloge avance : les réussites du jour comptent quand même.
const since = (at, now) => (at > now + 6e4 ? midnight(now) : at);
export function imposedList(state, now = Date.now()) {
  return (state.imposed?.items ?? []).map((i) => {
    // Une leçon repassée « Pas encore abordé » est mise de côté : elle ne doit ni bloquer, ni valider le thème à elle seule.
    const active = i.skills.filter((id) => i.done || state.skills[id]?.status === "seen"),
      parts = active.map((id) => ({ id, good: i.done ? i.goal : Math.min(i.goal, successes(state, id, since(i.at, now))) }));
    const good = parts.reduce((n, p) => n + p.good, 0),
      total = active.length * i.goal;
    return { ...i, parts, good, total, aside: i.skills.filter((id) => !active.includes(id)), done: Boolean(i.done) || (total > 0 && good >= total) };
  });
}
export const pending = (state) => imposedList(state).filter((i) => !i.done && i.parts.length);
const midnight = (now) => new Date(now).setHours(0, 0, 0, 0);
// Réussites du jour sur les thèmes en mode court, y compris ceux validés dans la journée.
export function todayGood(state, now = Date.now()) {
  const items = (state.imposed?.items ?? []).filter((i) => i.mode === "day"),
    ids = new Set(items.flatMap((i) => i.skills)),
    // Un thème ajouté dans la journée demande sa propre part.
    from = Math.max(midnight(now), ...items.map((i) => since(i.at, now)));
  return state.history.filter((e) => e.correct && !e.skip && e.at >= from && e.at <= now + 6e4 && ids.has(e.skill)).length;
}
// Ce qui ferme vraiment le royaume : les thèmes stricts, et les thèmes courts tant que la part du jour n'est pas faite.
export function blocking(state, now = Date.now()) {
  const left = pending(state);
  if (!left.length) return left;
  const open = todayGood(state, now) >= DAY_GOAL;
  return left.filter((i) => i.mode !== "day" || !open);
}
// Une validation est définitive, même quand l'historique ancien est raccourci.
export function settleImposed(state, at = Date.now()) {
  if (!state.imposed) return;
  for (const i of imposedList(state)) if (i.done) state.imposed.items.find((x) => x.theme === i.theme).done ??= at;
}
export function impose(state, { theme, skills: ids, goal, mode }, at = Date.now()) {
  const t = themeOf(theme);
  if (!t) return "Choisissez un thème.";
  const list = t.skills.filter((id) => ids.includes(id));
  if (!list.length) return "Cochez au moins une leçon.";
  if (!GOALS.includes(goal)) return "Choisissez le nombre de réussites.";
  for (const id of list) state.skills[id].status = "seen";
  state.imposed = { at, items: [...(state.imposed?.items ?? []).filter((i) => i.theme !== theme), { theme, skills: list, goal, at, ...(mode === "day" ? { mode } : {}) }] };
  return "";
}
export function liftImposed(state, theme, at = Date.now()) {
  if (state.imposed) state.imposed = { at, items: state.imposed.items.filter((i) => i.theme !== theme) };
}
// Les leçons à finir, en alternance ; ce qui n'est pas réussi revient dans la mission suivante.
export function imposedQueue(state, max = 12, now = Date.now()) {
  const left = new Map(),
    wall = blocking(state, now),
    all = wall.length ? wall : pending(state);
  // Mode court seul : juste la part du jour, en commençant par les leçons les moins avancées.
  if (!all.some((i) => i.mode !== "day")) max = Math.min(max, wall.length ? DAY_GOAL - todayGood(state, now) : DAY_GOAL);
  for (const i of all) for (const p of [...i.parts].sort((x, y) => x.good - y.good)) if (p.good < i.goal) left.set(p.id, Math.max(left.get(p.id) ?? 0, i.goal - p.good));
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
const flowers = (n) => `<p class="day-flowers" role="img" aria-label="${n} défis réussis aujourd’hui sur ${DAY_GOAL}">${Array.from({ length: DAY_GOAL }, (_, k) => (k < n ? "🌸" : "🌱")).join(" ")}</p>`;
// Le panneau de l'enfant, dans l'accueil verrouillé et sur la page de révision.
export function imposedChildView(state, now = Date.now()) {
  const wall = blocking(state, now), list = wall.length ? wall : pending(state),
    short = !list.some((i) => i.mode !== "day"),
    good = Math.min(DAY_GOAL, todayGood(state, now));
  const intro = !wall.length
    ? "Tout est ouvert pour aujourd’hui. Tu peux avancer encore un peu, si tu en as envie."
    : short
      ? `Réussis ${DAY_GOAL} défis, et tout ton royaume s’ouvre pour la journée. Tu peux demander de l’aide à Luna autant que tu veux.`
      : "Finis cette révision, et tout ton royaume s’ouvre à nouveau. Tu peux demander de l’aide à Luna autant que tu veux.";
  return `<p>${intro}</p>${short ? flowers(good) + (wall.length ? `<p class="day-left"><strong>Encore ${DAY_GOAL - good} défi${DAY_GOAL - good > 1 ? "s" : ""} à réussir aujourd’hui.</strong></p>` : "") : list.length ? `<p class="day-left"><strong>Encore ${list.reduce((n, i) => n + i.total - i.good, 0)} réussites pour tout ouvrir.</strong> Tu peux faire une pause quand tu veux.</p>` : ""}${list
    .map((i) => {
      const t = themeOf(i.theme);
      return `<section class="panel imposed-card"><h2><span aria-hidden="true">${t.icon}</span> ${t.name}</h2>${bar(i)}<p>${i.good} réussite${i.good > 1 ? "s" : ""} sur ${i.total}</p><ul>${i.parts
        .map((p) => `<li class="${p.good >= i.goal ? "done" : ""}"><span aria-hidden="true">${p.good >= i.goal ? "🌸" : "🌱"}</span> ${skillOf(p.id).name}${p.good >= i.goal ? " : validé" : ""} ${b("La leçon", "lesson", `data-id="${p.id}"`, "small")}</li>`)
        .join("")}</ul></section>`;
    })
    .join("")}<p>${b("Commencer ma révision →", "imposed-start", "", "primary")}</p>`;
}
// Part du jour faite : une invitation à continuer, jamais une obligation.
export function imposedBanner(state, now = Date.now()) {
  const left = pending(state);
  if (!left.length || blocking(state, now).length) return "";
  return `<section class="words-banner imposed-banner"><span aria-hidden="true">🌸</span><div><p class="eyebrow">MA RÉVISION</p><h2>La part du jour est faite !</h2><p>${left.map((i) => themeOf(i.theme).name).join(", ")} : la suite demain, ou maintenant si tu en as envie.</p></div>${b("Voir ma révision →", "imposed")}</section>`;
}
// Le parent voit la quantité de travail avant d'imposer.
function effort(lessons, goal, mode) {
  const n = lessons * goal;
  if (!n) return "";
  const days = Math.ceil(n / DAY_GOAL), head = `${lessons} leçon${lessons > 1 ? "s" : ""}, soit au minimum <strong>${n} bonnes réponses</strong>`;
  if (mode === "day") return `<p class="sub" role="status">${head} en tout : environ ${days} jour${days > 1 ? "s" : ""}, à raison de ${Math.min(n, DAY_GOAL)} réussites par jour.</p>`;
  return `<p class="${n > 12 ? "notice" : "sub"}" role="status">${head} avant de retrouver les jeux.${n > 12 ? " C’est beaucoup pour une seule séance. Vous pouvez choisir « 5 défis par jour », ou garder deux ou trois leçons." : ""}</p>`;
}
export function imposedParentPanel(state, draft) {
  const list = imposedList(state),
    t = themeOf(draft?.theme),
    goal = draft?.goal ?? 3,
    mode = draft?.mode ?? "day",
    today = Math.min(DAY_GOAL, todayGood(state));
  return `<section class="panel imposed-parent"><p class="eyebrow">Obligatoire</p><h2>Imposer un thème</h2><p>Votre enfant commence par ce thème. Les jeux, le royaume et les aventures attendent.</p><form id="imposed-form"><label>Thème <select name="theme"><option value="">Choisir…</option>${THEMES.map((x) => `<option value="${x.id}" ${x.id === t?.id ? "selected" : ""}>${x.name}</option>`).join("")}</select></label>${
    t
      ? `<fieldset><legend>Leçons à valider</legend>${t.skills
          .map((id) => `<label><input type="checkbox" name="skills" value="${id}" ${draft.skills.includes(id) ? "checked" : ""}> ${skillOf(id).name}</label>`)
          .join("")}</fieldset><fieldset class="imposed-mode"><legend>Quand rouvrir les jeux ?</legend><label><input type="radio" name="mode" value="day" ${mode === "day" ? "checked" : ""}> Après ${DAY_GOAL} défis réussis, pour la journée. La révision reprend le lendemain.</label><label><input type="radio" name="mode" value="strict" ${mode === "strict" ? "checked" : ""}> Seulement quand tout le thème est validé.</label></fieldset><label>Pour valider chaque leçon <select name="goal">${GOALS.map((n) => `<option value="${n}" ${n === goal ? "selected" : ""}>${n} réussites</option>`).join("")}</select></label><p class="sub">Décochez les leçons qui n’ont pas encore été vues en classe. L’aide de Luna est permise.</p>${effort(draft.skills.length, goal, mode)}<button class="primary">Imposer ce thème</button>`
      : ""
  }</form>${
    list.length
      ? `<ul class="imposed-list">${list
          .map((i) => `<li><strong>${themeOf(i.theme).name}</strong> : ${i.done ? "validé 🌸" : `${i.good} réussite${i.good > 1 ? "s" : ""} sur ${i.total}. ${i.mode === "day" ? `Aujourd’hui : ${today} défi${today > 1 ? "s" : ""} sur ${DAY_GOAL}` : "Blocage jusqu’à la validation"}`}<br><small>${i.parts.map((p) => `${skillOf(p.id).name} ${p.good}/${i.goal}`).join(" · ")}</small>${i.aside.length ? `<br><small>Mis de côté, car « Pas encore abordé » : ${i.aside.map((id) => skillOf(id).name).join(", ")}.</small>` : ""}<br>${b(i.done ? "Retirer de la liste" : "Lever l’obligation", "imposed-lift", `data-theme="${i.theme}"`, "small")}</li>`)
          .join("")}</ul>`
      : ""
  }</section>`;
}
