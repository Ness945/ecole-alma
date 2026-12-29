// Les devoirs à l'écran : la page de l'enfant, puis « Aujourd'hui » et « École et devoirs » pour le parent.
import { skills } from "./content.js";
import { DAY } from "./core.js";
import { digest } from "./digest.js";
import { blocking, imposedList, themeOf } from "./imposed.js";
import { reviewQueue } from "./extras.js";
import { gauge, HOMEWORK_GOAL, notebook } from "./notebook.js";
import { poemGames } from "./poetry.js";
import { daysTo, KINDS, listTasks, openTasks, priorities } from "./tasks.js";
import { scheduled } from "./village.js";
const esc = (x) => String(x ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const b = (t, action, cls = "", attr = "") => `<button class="${cls}" data-action="${action}" ${attr}>${t}</button>`;
const n = (k, one, many = one + "s") => `${k} ${k > 1 ? many : one}`;
const upper = (t) => t[0].toLocaleUpperCase("fr") + t.slice(1);
const nameOf = (id) => skills.find((s) => s.id === id)?.name ?? id;
const lines = (t) => esc(t).replace(/\n/g, "<br>");
export const longDay = (at, now = Date.now()) => new Date(at).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", ...(new Date(at).getFullYear() === new Date(now).getFullYear() ? {} : { year: "numeric" }) });
// L'échéance en clair, toujours avec sa date pour le parent.
export function dueWords(due, now = Date.now()) {
  if (!due) return "sans date";
  const left = daysTo(due, now), day = longDay(new Date(due + "T12:00:00"), now);
  return left < 0 ? `en retard, c’était pour le ${day}` : left === 0 ? `pour aujourd’hui, ${day}` : left === 1 ? `pour demain, ${day}` : `pour le ${day}`;
}
const LAUNCH = { poem: ["Commencer la poésie", "Reprendre la poésie"], dictation: ["Lancer la dictée", "Reprendre la dictée"], reading: ["Ouvrir la lecture", "Ouvrir la lecture"], exercise: ["Ouvrir l’exercice", "Ouvrir l’exercice"] };
const launch = (i) => (i.skill ? ["Commencer l’exercice", "Reprendre l’exercice"] : LAUNCH[i.kind])[Number(i.started)];
const opener = (i, cls, label = launch(i)) => (i.skill ? b(label, "homework-start", cls, `data-id="${i.skill}"`) : b(label, "task-open", cls, `data-id="${esc(i.id)}"`));
function fact(i) {
  if (i.kind === "poem") {
    const heard = i.heard.at(-1), games = i.games.map((g) => poemGames[g].title);
    return [games.length ? `Jeux déjà faits : ${games.join(", ")}.` : "Pas encore commencée.", heard ? `Récitée ${heard.alone ? "seule" : "avec un peu d’aide"} le ${longDay(heard.at)}.` : ""].filter(Boolean).join(" ");
  }
  if (i.kind === "dictation") return `${n(i.total, "mot")}, ${i.started ? `${n(i.known, "mot su", "mots sus")} pour l’instant` : "pas encore commencée"}.`;
  if (i.skill) return i.tries ? `${n(Math.min(i.good, HOMEWORK_GOAL), "réussite")} sans aide sur ${HOMEWORK_GOAL}, en ${n(i.tries, "essai")}.` : `Pas encore commencé. Prêt après ${HOMEWORK_GOAL} réussites sans aide.`;
  return "";
}

// ───────── L'enfant ─────────
function childDue(i, now) {
  if (i.left === null) return "Choisi par ton parent";
  if (i.late) return "À finir quand tu peux";
  return i.left === 0 ? "Pour aujourd’hui" : i.left === 1 ? "Pour demain" : `Pour ${new Date(i.due + "T12:00:00").toLocaleDateString("fr-FR", i.left < 7 ? { weekday: "long" } : { weekday: "long", day: "numeric", month: "long" })}`;
}
// Une leçon tout juste prête reste affichée deux jours : le bravo se voit, puis la place se libère.
export const childTasks = (state, now = Date.now()) => listTasks(state, now).filter((i) => (i.done ? i.skill && i.doneAt > now - 2 * DAY : !i.aside)).sort((a, b) => a.done - b.done);
export function homeworkPanel(state, now = Date.now()) {
  const list = childTasks(state, now);
  if (!list.length) return "";
  const card = (i) => `<article class="${i.done ? "done" : ""}"><span aria-hidden="true">${i.icon}</span><div><h2>${esc(i.name)}</h2><p>${i.done ? "C’est prêt, bravo !" : i.claimed ? "C’est noté ! Montre-le à un parent." : `${i.skill ? "" : `${KINDS[i.kind].name}. `}${childDue(i, now)}`}</p>${i.skill ? gauge(Math.min(i.good, HOMEWORK_GOAL), HOMEWORK_GOAL, `${Math.min(i.good, HOMEWORK_GOAL)} réussites sur ${HOMEWORK_GOAL}`) : ""}${i.skill && i.text ? `<p>${lines(i.text)}</p>` : ""}</div>${i.skill ? b("La leçon", "lesson", "", `data-id="${i.skill}"`) : ""}${opener(i, "primary", i.done ? "Encore un peu" : i.skill ? "Je m’entraîne" : i.kind === "poem" ? "Ma poésie" : i.kind === "dictation" ? "Ma dictée" : "Voir mon devoir")}</article>`;
  return `<section class="homework"><p class="eyebrow">MES DEVOIRS</p>${list.slice(0, 3).map(card).join("")}${list.length > 3 ? `<details class="notebook-more"><summary>Mes autres devoirs (${list.length - 3})</summary>${list.slice(3).map(card).join("")}</details>` : ""}</section>`;
}
export function taskPage(i, now = Date.now()) {
  return `<section class="panel task-page"><p class="eyebrow">${KINDS[i.kind].name.toLocaleUpperCase("fr")} · ${esc(i.done ? "TERMINÉ" : childDue(i, now))}</p><h2>${esc(i.name)}</h2><p class="task-text">${lines(i.text)}</p><div class="row">${b("🔊 Écouter la consigne", "task-listen", "", `data-id="${esc(i.id)}"`)}${i.done ? "" : i.claimed ? "" : b("J’ai fini !", "task-claim", "primary", `data-id="${esc(i.id)}"`)}</div>${i.claimed ? "<p><strong>C’est noté !</strong> Montre ton travail à un parent, qui le validera.</p>" : ""}</section>`;
}

// ───────── Quelle révision proposer, et pourquoi ─────────
// Une seule, et seulement sur un fait : un choix du parent, une erreur réelle récente, ou un rappel déjà prévu.
export function revision(state, now = Date.now()) {
  const wall = blocking(state, now);
  if (wall.length) {
    const i = imposedList(state, now).find((x) => x.theme === wall[0].theme);
    return { kind: "imposed", title: themeOf(i.theme).name, why: `Vous avez imposé ce thème le ${longDay(i.at, now)}. Elle a ${n(i.good, "réussite")} sur ${i.total}. Les jeux et les devoirs s’ouvrent ensuite.`, label: "Commencer la révision", action: "imposed-start", attr: "" };
  }
  const busy = new Set(openTasks(state, now).map((i) => i.skill).filter(Boolean)), open = (id) => state.skills[id]?.status === "seen" && !busy.has(id);
  const midnight = new Date(now).setHours(0, 0, 0, 0), chosen = scheduled(state, now);
  if (chosen && open(chosen) && !state.history.some((e) => e.skill === chosen && e.at >= midnight && !e.teach))
    return { kind: "chosen", skill: chosen, title: nameOf(chosen), why: `Vous avez choisi cette notion pour le ${new Date(now).toLocaleDateString("fr-FR", { weekday: "long" })}, dans les priorités de la semaine.`, label: "Lancer 4 petits défis", action: "revise-start", attr: `data-id="${chosen}"` };
  const wrong = (id) => state.history.findLast((e) => e.skill === id && !e.correct && !e.teach && !e.probe && e.at <= now);
  const page = notebook(state, now).pages.filter((p) => open(p.skill)).map((p) => ({ ...p, e: wrong(p.skill) })).filter((p) => p.e && p.e.at >= now - 14 * DAY)[0];
  if (page) {
    const { e } = page, said = e.skip ? "elle a répondu « Je ne sais pas »" : e.answer ? `elle a répondu « ${e.answer} »` : "sa réponse n’était pas la bonne";
    return { kind: "mistake", skill: page.skill, title: nameOf(page.skill), why: `Le ${longDay(e.at, now)}${e.prompt ? `, à la question « ${e.prompt} »` : ""}, ${said}.${e.expected ? ` La réponse attendue était « ${e.expected} ».` : ""} Elle n’a pas encore refait deux exemples sans aide depuis.`, label: "Lancer 4 petits défis", action: "notebook-start", attr: `data-id="${page.skill}"` };
  }
  const due = reviewQueue(state, now, 60).find(open);
  if (due) {
    const s = state.skills[due], last = s.evidence.findLast((e) => e.correct && !e.assisted && !e.skip);
    return { kind: "due", skill: due, title: nameOf(due), why: `Elle l’a réussie sans aide le ${longDay(last.at, now)}. Un rappel était prévu le ${longDay(s.due, now)}, pour vérifier qu’elle s’en souvient.`, label: "Lancer 4 petits défis", action: "revise-start", attr: `data-id="${due}"` };
  }
  return null;
}

// ───────── Le parent : Aujourd'hui ─────────
const paused = (state) => Boolean(state.session && state.session.index < state.session.queue.length);
// Les guillemets restent collés à leur mot en fin de ligne.
const tight = (t) => t.replace(/« /g, "«\u00a0").replace(/ »/g, "\u00a0»");
export function todayPanel(state, { alerts = [], now = Date.now() } = {}) {
  const [first, ...rest] = priorities(state, now), rev = revision(state, now), wall = rev?.kind === "imposed", pause = paused(state) && !wall;
  const resume = b("Reprendre la mission en cours", "resume", "primary"), claimed = openTasks(state, now).filter((i) => i.claimed);
  const next = rest.filter((i) => !i.late).slice(0, 2), late = rest.filter((i) => i.late);
  const work = first
    ? `<section class="panel today-card ${first.late ? "late" : ""}"><p class="eyebrow">${first.late ? "Devoir en retard" : "Le prochain devoir"}</p><h2><span aria-hidden="true">${first.icon}</span> ${esc(first.name)}</h2><p class="today-due">${KINDS[first.kind].name}, ${esc(dueWords(first.due, now))}</p>${fact(first) ? `<p>${esc(fact(first))}</p>` : ""}${
        wall ? '<p class="sub">Le thème imposé passe d’abord. Ce devoir s’ouvrira ensuite.</p>' : pause && first.skill ? `<p class="sub">Une mission est commencée : elle passe d’abord.</p>${resume}` : opener(first, "primary")
      }${late.length ? `<ul class="today-list">${late.slice(0, 3).map((i) => `<li class="late"><span><strong>${esc(i.name)}</strong><small>${KINDS[i.kind].name}, ${esc(dueWords(i.due, now))}</small></span>${wall ? "" : opener(i, "small", i.started ? "Reprendre" : "Ouvrir")}</li>`).join("")}</ul>` : ""}${
        next.length ? `<p class="sub">Ensuite : ${next.map((i) => `${esc(i.name)}, ${esc(dueWords(i.due, now))}`).join(" ; ")}.</p>` : ""
      }${rest.length ? b(`Voir les ${rest.length + 1} devoirs`, "parent-tab", "quiet small", 'data-to="school"') : ""}</section>`
    : `<section class="panel today-card"><h2>${claimed.length ? "Un devoir à vérifier" : "Aucun devoir prévu"}</h2><p>${claimed.length ? "Le reste est fait." : rev ? "Vous pouvez en ajouter un, ou lancer la révision proposée." : "Vous pouvez en ajouter un, ou lancer la mission habituelle."}</p><div class="row">${b("Ajouter un devoir", "task-new", rev ? "" : "primary")}${rev ? "" : b(pause ? "Reprendre la mission en cours" : "Lancer la mission habituelle", pause ? "resume" : "today-mission")}</div></section>`;
  const review = rev
    ? `<section class="panel today-card today-review"><p class="eyebrow">${wall ? "Passe en premier" : "Une révision courte"}</p><h2>${esc(rev.title)}</h2>${pause ? `<p class="sub">Une mission est commencée : elle passe d’abord.</p>${resume}` : b(rev.label, rev.action, first && !wall ? "" : "primary", rev.attr)}<details><summary>Pourquoi cette révision ?</summary><p>${tight(esc(rev.why))}</p></details></section>`
    : "";
  const checks = claimed.map((i) => `<div class="alert" role="note"><span>✅ Elle indique avoir fini ${tight(`« ${esc(i.name)} »`)}.</span>${b("Marquer comme terminé", "task-done", "small", `data-id="${esc(i.id)}"`)}${b("Pas encore fini", "task-reopen", "small quiet", `data-id="${esc(i.id)}"`)}</div>`);
  const { today } = digest(state, now);
  return `<div class="today">${wall ? review + work : work + review}</div>${[...checks, ...alerts].join("")}<p class="today-facts">${
    today.tries ? `Aujourd’hui : ${n(today.tries, "défi")}, dont ${n(today.solo, "réussi")} sans aide${today.aided ? ` et ${today.aided} avec aide` : ""}.` : "Aujourd’hui : pas encore de défi."
  } ${b("Voir ses progrès", "parent-tab", "quiet small", 'data-to="progress"')}</p>`;
}

// ───────── Le parent : École et devoirs ─────────
export const draftOf = (i) => ({ id: i.id, kind: i.kind, title: i.title, due: i.due, text: i.text ?? "", author: i.author ?? "", words: (i.words ?? []).join("\n"), skill: i.skill ?? "" });
function taskForm(state, d) {
  if (!d) return b("＋ Ajouter un devoir", "task-new", "primary task-add");
  if (!d.kind)
    return `<section class="panel task-new" id="task-panel"><h2>Quel devoir ?</h2><div class="task-kinds">${Object.entries(KINDS).map(([id, k]) => b(`<span aria-hidden="true">${k.icon}</span><strong>${k.name}</strong><small>${k.hint}</small>`, "task-kind", "", `data-kind="${id}"`)).join("")}</div>${b("Annuler", "task-cancel", "quiet")}</section>`;
  const field = (label, html, note = "") => `<label>${label}${html}${note ? `<small>${note}</small>` : ""}</label>`;
  const input = (name, more = "") => `<input name="${name}" type="text" maxlength="80" autocomplete="off" value="${esc(d[name])}" ${more}>`;
  const area = (name, rows, max, more = "") => `<textarea name="${name}" rows="${rows}" maxlength="${max}" ${more}>${esc(d[name])}</textarea>`;
  const body = {
    poem: () => field("Titre", input("title", 'placeholder="La Ronde des mois"')) + field("Auteur (facultatif)", input("author")) + field("Texte", area("text", 9, 3000), "Un vers par ligne, une ligne vide entre les strophes."),
    dictation: () => field("Titre (facultatif)", input("title", 'placeholder="Mots de la semaine"')) + field("Mots à apprendre", area("words", 6, 900, 'autocapitalize="none" autocorrect="off"'), "Un mot par ligne ou séparés par des virgules, 30 au maximum."),
    reading: () => field("Titre", input("title", 'placeholder="Le livre de la semaine"')) + field("Ce qu’il faut lire", area("text", 5, 3000), "Les pages du livre, ou le texte lui-même."),
    exercise: () => field("Titre (facultatif)", input("title", 'placeholder="Fiche de maths"')) + field("Consigne", area("text", 4, 3000)) +
      field("S’entraîner sur une leçon de l’application (facultatif)", `<select name="skill"><option value="">Aucune, c’est un exercice sur papier</option>${[...new Set(skills.map((s) => s.subject))].map((sub) => `<optgroup label="${esc(sub)}">${skills.filter((s) => s.subject === sub).map((s) => `<option value="${s.id}" ${d.skill === s.id ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</optgroup>`).join("")}</select>`, `Le devoir sera prêt après ${HOMEWORK_GOAL} réussites sans aide.`),
  }[d.kind]();
  return `<section class="panel task-new" id="task-panel"><h2>${KINDS[d.kind].icon} ${d.id ? "Modifier" : "Ajouter"} ${{ poem: "une poésie", dictation: "une dictée", reading: "une lecture", exercise: "un exercice" }[d.kind]}</h2><form id="task-form">${body}${field("Pour le (facultatif)", `<input name="due" type="date" value="${esc(d.due)}">`)}<div class="row"><button class="primary">Enregistrer</button>${b("Annuler", "task-cancel", "quiet", 'type="button"')}${d.id ? "" : b("Changer de type", "task-new", "quiet", 'type="button"')}</div></form></section>`;
}
export function schoolPanel(state, draft, now = Date.now()) {
  const list = listTasks(state, now), todo = list.filter((i) => !i.done), done = list.filter((i) => i.done).sort((a, b) => b.doneAt - a.doneAt), wall = blocking(state, now).length > 0;
  const id = (i) => `data-id="${esc(i.id)}"`;
  const more = (i) => `<details class="task-more"><summary>${i.kind === "poem" ? "Texte et récitation" : i.kind === "dictation" ? "Voir les mots" : "Voir la consigne"}</summary>${i.kind === "dictation" ? `<p>${esc(i.words.join(", "))}</p>` : i.text ? `<p class="task-text">${lines(i.text)}</p>` : ""}${i.author ? `<p class="sub">${esc(i.author)}</p>` : ""}${i.kind === "poem" ? `<p>Je l’ai entendue réciter aujourd’hui :</p><div class="row">${b("Avec un peu d’aide", "poem-heard", "small", `data-alone="0" ${id(i)}`)}${b("Toute seule", "poem-heard", "small", `data-alone="1" ${id(i)}`)}</div>` : ""}${b("Supprimer ce devoir", "task-remove", "small quiet", id(i))}</details>`;
  const card = (i) => `<li class="task-card ${i.late ? "late" : ""}" ${id(i)}><h3><span aria-hidden="true">${i.icon}</span> ${esc(i.name)}</h3><p class="today-due">${KINDS[i.kind].name}, ${esc(dueWords(i.due, now))}</p>${i.claimed ? "<p><strong>Elle indique avoir fini.</strong></p>" : ""}${i.aside ? "<p>Mis de côté : la leçon est marquée « Pas encore abordé ».</p>" : fact(i) ? `<p>${esc(fact(i))}</p>` : ""}<div class="row">${i.aside ? "" : opener(i, wall ? "" : "primary")}${b("Modifier", "task-edit", "", id(i))}${b("Terminé", "task-done", "", id(i))}</div>${more(i)}</li>`;
  return `${taskForm(state, draft)}<h2 class="parent-title">À faire${todo.length ? ` (${todo.length})` : ""}</h2>${wall && todo.length ? '<p class="sub">Un thème imposé est en cours : les devoirs s’ouvriront ensuite.</p>' : ""}${todo.length ? `<ul class="task-list">${todo.map(card).join("")}</ul>` : "<p>Aucun devoir prévu.</p>"}${
    done.length ? `<details class="parent-fold task-done-list"><summary>Terminés (${done.length})</summary><ul class="today-list">${done.map((i) => `<li ${id(i)}><span><strong>${i.icon} ${esc(i.name)}</strong><small>${KINDS[i.kind].name}, terminé le ${longDay(i.doneAt, now)}${i.due ? `, ${esc(dueWords(i.due, now).replace(/^en retard, c’était /, ""))}` : ""}</small></span>${b("Rouvrir", "task-reopen", "small", id(i))}${b("Supprimer", "task-remove", "small quiet", id(i))}</li>`).join("")}</ul></details>` : ""
  }`;
}
