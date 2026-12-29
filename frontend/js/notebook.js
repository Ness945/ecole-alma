// Cahier à réparer : déduit de l'historique, sans rien ajouter à la sauvegarde.
// Devoirs : leçons choisies par le parent, avec une date facultative.
import { skills } from "./content.js";
import { exampleKey } from "./examples.js";
export const REPAIRS = 2;
// Une page réparée est vérifiée quelques jours plus tard : une réussite sans aide montre que c'est retenu.
export const CHECK_AFTER = 3 * 864e5;
export const HOMEWORK_GOAL = 5;
const skillOf = (id) => skills.find((s) => s.id === id);
const solo = (e) => e.correct && !e.assisted && !e.skip;
// Les exemples travaillés pendant une réparation (les quatre derniers suffisent : certaines leçons en ont peu).
const KNOWN = 4;
const remember = (list = [], key) => [...list.filter((k) => k !== key), key].slice(-KNOWN);
// Une notion entre dans le cahier après une erreur et en sort après deux réussites sans aide, sur des exemples différents.
export function notebook(state, now = Date.now()) {
  const pages = new Map(), repaired = new Map();
  for (const e of state.history) {
    if (!skillOf(e.skill) || e.teach) continue;
    const key = exampleKey(e), page = pages.get(e.skill);
    if (!e.correct) {
      const mistakes = (page?.mistakes ?? []).filter((m) => m.prompt !== e.prompt);
      if (e.prompt && e.expected) mistakes.push({ prompt: e.prompt, answer: e.skip ? "" : (e.answer ?? ""), expected: e.expected });
      pages.set(e.skill, { skill: e.skill, at: e.at, good: [], known: remember(page?.known ?? repaired.get(e.skill)?.known, key), missed: remember(page?.missed, key), count: (page?.count ?? 0) + 1, mistakes: mistakes.slice(-2) });
      repaired.delete(e.skill);
    } else if (!page && solo(e) && repaired.has(e.skill)) {
      const r = repaired.get(e.skill);
      // Refaire un exemple déjà vu pendant la réparation ne prouve pas qu'on s'en souvient.
      if (e.at - r.at >= CHECK_AFTER && !r.known.includes(key)) r.kept = true;
    } else if (page && solo(e) && !page.good.includes(key) && !page.missed.includes(key)) {
      page.good.push(key);
      page.known = remember(page.known, key);
      if (page.good.length >= REPAIRS) {
        pages.delete(e.skill);
        repaired.set(e.skill, { at: e.at, kept: false, known: page.known });
      }
    }
  }
  const open = (id) => state.skills[id]?.status === "seen";
  const list = [...pages.values()]
    .filter((p) => open(p.skill))
    .sort((a, b) => b.count - a.count || b.at - a.at);
  const fixed = [...repaired].filter(([id]) => open(id));
  return {
    pages: list,
    repaired: fixed.map(([id]) => id),
    checks: fixed.filter(([, r]) => !r.kept && now - r.at >= CHECK_AFTER).map(([id]) => id),
    kept: fixed.filter(([, r]) => r.kept).map(([id]) => id),
  };
}
// Jusqu'à trois notions alternées : assez pour réparer sans lasser.
export function repairQueue(state, id = null) {
  if (id && notebook(state).checks.includes(id)) return [id, id];
  if (id) return notebook(state).pages.some((p) => p.skill === id) ? Array(4).fill(id) : [];
  const ids = notebook(state).pages.slice(0, 3).map((p) => p.skill);
  return ids.length ? Array.from({ length: ids.length * 2 }, (_, i) => ids[i % ids.length]) : [];
}

const isDate = (d) => {
  if (!/^\d{4}-\d\d-\d\d$/.test(d)) return false;
  const t = new Date(d + "T00:00:00Z");
  return !Number.isNaN(+t) && t.toISOString().startsWith(d);
};
export function validHomework(h) {
  return (
    h === undefined ||
    (!!h &&
      typeof h === "object" &&
      Number.isFinite(h.at) &&
      Array.isArray(h.items) &&
      h.items.length <= 10 &&
      new Set(h.items.map((i) => i?.skill)).size === h.items.length &&
      h.items.every((i) => i && skillOf(i.skill) && (i.due === "" || (typeof i.due === "string" && isDate(i.due))) && Number.isFinite(i.at)))
  );
}
export function addHomework(state, { skill, due = "" }, at = Date.now()) {
  if (!skillOf(skill)) return "Choisissez une leçon.";
  const items = (state.homework?.items ?? []).filter((i) => i.skill !== skill);
  if (items.length >= 10) return "Dix devoirs au maximum : retirez-en un d’abord.";
  // La choisir en devoir indique que la leçon a été vue en classe.
  state.skills[skill].status = "seen";
  state.homework = { at, items: [...items, { skill, due: isDate(due) ? due : "", at }] };
  return "";
}
export function removeHomework(state, skill, at = Date.now()) {
  if (state.homework) state.homework = { at, items: state.homework.items.filter((i) => i.skill !== skill) };
}
export function mergeHomework(out, newer, older) {
  if (older.homework && (!newer.homework || older.homework.at > newer.homework.at)) out.homework = structuredClone(older.homework);
  // Un devoir reçu d'un autre appareil doit pouvoir être joué ici.
  for (const i of out.homework?.items ?? []) if (out.skills[i.skill]) out.skills[i.skill].status = "seen";
}
export function homeworkList(state) {
  return (state.homework?.items ?? [])
    .map((i) => {
      const tries = state.history.filter((e) => e.skill === i.skill && e.at >= i.at && !e.teach),
        good = new Set(tries.filter(solo).map((e) => e.fingerprint || e.at)).size; // refaire le même exemple ne compte qu'une fois
      return { ...i, tries: tries.length, good, done: good >= HOMEWORK_GOAL };
    })
    .sort((a, b) => a.done - b.done || (a.due || "9").localeCompare(b.due || "9"));
}
const esc = (x) =>
  String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const b = (text, action, attr = "", cls = "") => `<button class="${cls}" data-action="${action}" ${attr}>${text}</button>`;
const gauge = (n, total, label) =>
  `<span class="gauge" role="img" aria-label="${label}">${Array.from({ length: total }, (_, i) => `<i class="${i < n ? "on" : ""}">${i < n ? "🌸" : "🌱"}</i>`).join("")}</span>`;
function when(due, now = new Date()) {
  if (!due) return "";
  const [y, m, d] = due.split("-").map(Number),
    left = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
  return left < 0 ? "date passée" : left === 0 ? "pour aujourd’hui" : left === 1 ? "pour demain"
    : `pour ${new Date(y, m - 1, d).toLocaleDateString("fr-FR", left < 7 ? { weekday: "long" } : { weekday: "long", day: "numeric", month: "long" })}`;
}
export function homeworkPanel(state) {
  const list = homeworkList(state);
  if (!list.length) return "";
  return `<section class="homework"><p class="eyebrow">MES DEVOIRS</p>${list
    .map((h) => {
      const s = skillOf(h.skill);
      return `<article class="${h.done ? "done" : ""}"><span aria-hidden="true">${s.icon}</span><div><h2>${s.name}</h2><p>${h.done ? "C’est prêt, bravo !" : when(h.due) ? `${when(h.due)[0].toUpperCase()}${when(h.due).slice(1)}` : "Choisi par ton parent"}</p>${gauge(Math.min(h.good, HOMEWORK_GOAL), HOMEWORK_GOAL, `${Math.min(h.good, HOMEWORK_GOAL)} réussites sur ${HOMEWORK_GOAL}`)}</div>${b("La leçon", "lesson", `data-id="${h.skill}"`)}${b(h.done ? "Encore un peu" : "Je m’entraîne", "homework-start", `data-id="${h.skill}"`, "primary")}</article>`;
    })
    .join("")}</section>`;
}
export function notebookCard(state) {
  const { pages, checks } = notebook(state), n = pages.length;
  if (!n && checks.length)
    return `<section class="words-banner notebook-banner"><span aria-hidden="true">🌟</span><div><p class="eyebrow">MON CAHIER À RÉPARER</p><h2>T’en souviens-tu encore ?</h2><p>Tu avais réparé une page il y a quelques jours. Montre à Luna que tu t’en souviens.</p></div>${b("Ouvrir mon cahier →", "notebook")}</section>`;
  return n
    ? `<section class="words-banner notebook-banner"><span aria-hidden="true">📔</span><div><p class="eyebrow">MON CAHIER À RÉPARER</p><h2>${n} page${n > 1 ? "s" : ""} à réparer</h2><p>Reprends ce qui était difficile. Deux réussites et la page est réparée.</p></div>${b("Ouvrir mon cahier →", "notebook")}</section>`
    : "";
}
// Cinq pages d'un coup d'œil : les plus utiles d'abord, les autres repliées.
const SHOWN = 5;
export function notebookView(state) {
  const { pages, repaired, checks, kept } = notebook(state);
  const review = checks.length
    ? `<h2>T’en souviens-tu encore ?</h2><div class="notebook-pages">${checks.map((id) => `<article class="panel"><h2><span aria-hidden="true">${skillOf(id).icon}</span> ${skillOf(id).name}</h2><p>Tu as réparé cette page il y a quelques jours. Elle revient aujourd’hui pour voir si tu t’en souviens encore : une réussite sans aide, et tu gagnes ton étoile de mémoire.</p><div class="row">${b("Je vérifie", "notebook-start", `data-id="${id}"`, "primary")}</div></article>`).join("")}</div>`
    : "";
  const memory = kept.length ? `<p class="sub">🌟 ${kept.length} notion${kept.length > 1 ? "s" : ""} dont tu te souviens plusieurs jours après : ${kept.map((id) => skillOf(id).name).join(", ")}.</p>` : "";
  if (!pages.length && !checks.length)
    return `<section class="panel notebook-empty"><span aria-hidden="true">🌟</span><h2>Ton cahier est tout réparé !</h2><p>Quand un défi sera difficile, il viendra se ranger ici pour que tu puisses le reprendre.</p>${b("Retour", "missions", "", "primary")}${memory}</section>`;
  if (!pages.length) return review + memory;
  const cards = pages.map((p) => {
    const s = skillOf(p.skill), m = p.mistakes.at(-1);
    return `<article class="panel"><h2><span aria-hidden="true">${s.icon}</span> ${s.name}</h2>${gauge(p.good.length, REPAIRS, `${p.good.length} réussite${p.good.length > 1 ? "s" : ""} sur ${REPAIRS}`)}<p class="sub">Cette page est là parce que ${p.count > 1 ? `tu t’es trompée ${p.count} fois sur cette notion` : "cette notion t’a posé un problème"}. ${p.good.length ? "Encore une réussite et elle est réparée." : "Deux réussites sur des exemples différents et elle est réparée."}</p>${m ? `<p class="mistake">${esc(m.prompt)}<br>${m.answer ? `Tu avais répondu : ${esc(m.answer)}<br>` : ""}<b>La réponse : ${esc(m.expected)}</b></p>` : ""}<div class="row">${b("Je répare", "notebook-start", `data-id="${p.skill}"`, "primary")}${b("Revoir la leçon", "lesson", `data-id="${p.skill}"`)}</div></article>`;
  });
  return `<p>Se tromper aide à apprendre. Choisis une page et répare-la avec deux réussites sans aide.</p>${pages.length > 1 ? `<p>${b("Réparer plusieurs pages", "notebook-all", "", "primary")}</p>` : ""}<div class="notebook-pages">${cards.slice(0, SHOWN).join("")}</div>${cards.length > SHOWN ? `<details class="notebook-more"><summary>Les autres pages (${cards.length - SHOWN})</summary><div class="notebook-pages">${cards.slice(SHOWN).join("")}</div></details>` : ""}${review}${repaired.length ? `<p class="sub">🌸 ${repaired.length} page${repaired.length > 1 ? "s" : ""} déjà réparée${repaired.length > 1 ? "s" : ""}.</p>` : ""}${memory}`;
}
export function homeworkParentPanel(state) {
  const list = homeworkList(state), chosen = new Set(list.map((h) => h.skill)), locked = state.session && state.session.index < state.session.queue.length;
  return `<section class="panel homework-parent"><p class="eyebrow">Mode devoirs</p><h2>La leçon à réviser</h2><p>Choisissez la leçon vue en classe. Elle apparaît en haut de « J’apprends » avec la leçon et un entraînement. Un devoir est prêt après ${HOMEWORK_GOAL} réussites sans aide, sur des exemples différents.</p><form id="homework-form"><label>Leçon <select name="skill"><option value="">Choisir…</option>${[...new Set(skills.map((s) => s.subject))]
    .map((sub) => `<optgroup label="${esc(sub)}">${skills.filter((s) => s.subject === sub && !chosen.has(s.id)).map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join("")}</optgroup>`)
    .join("")}</select></label><label>Pour le (facultatif) <input type="date" name="due"></label><button class="primary">Ajouter ce devoir</button></form>${
    list.length
      ? `<ul>${list.map((h) => `<li><strong>${esc(skillOf(h.skill).name)}</strong>${h.due ? `, ${when(h.due)}` : ""} : ${h.tries ? `${h.good} réussite${h.good > 1 ? "s" : ""} sans aide sur ${h.tries} essai${h.tries > 1 ? "s" : ""}` : "pas encore commencé"}${h.done ? ", prêt 🌸" : ""}. ${b("Retirer", "homework-remove", `data-id="${h.skill}"`, "small")}</li>`).join("")}</ul>`
      : ""
  }${locked && list.length ? '<p class="sub">Une mission est en cours : l’enfant la terminera avant de commencer ses devoirs.</p>' : ""}</section>`;
}
