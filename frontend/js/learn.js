// « J'apprends » : une proposition de Luna, les matières, les jeux, mes affaires. Une décision à la fois.
import { skills } from "./content.js";
import { missing, plan, ready } from "./core.js";
import { subjects } from "./lessons.js";
import { notebook } from "./notebook.js";
import { forChild } from "./tasks.js";
import { homeworkPanel } from "./tasks-ui.js";
import { dueText, hasPoem, heardStar, poemOf } from "./poetry.js";
import { dailyAvailable, reviewQueue, warmupReady } from "./extras.js";
import { weakQueue } from "./evaluation.js";
import { currentChallenge, offscreenCard } from "./offscreen.js";
import { caseCard } from "./cases.js";
import { playTeaser } from "./play-games.js";
import { invitation } from "./luna-memory.js";
import { activities, activityCards } from "./activities.js";
import { teacherCard } from "./teacher.js";
import { conjugationTeaser } from "./evaluation-ui.js";
import { realmIcon } from "./realm-icons.js";
import { conjugationQueue, personalizedQueue } from "./progression.js";
import { imposedBanner } from "./imposed.js";
import { dayTip } from "./day-ui.js";
import { isMission } from "./program.js";
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const b = (text, action, attr = "", cls = "") => `<button class="${cls}" data-action="${action}" ${attr}>${text}</button>`;
const extra = (label, action, cls = "") => `<button data-action="${action}" class="${cls}">${label}</button>`;
// Petites invitations facultatives en haut de « J’apprends » : jamais de série à tenir ni de perte.
function learnExtras(state, shown = "") {
  const due = reviewQueue(state).length,
    daily = !state.session && dailyAvailable(state),
    cards = [];
  if (!state.session) {
    cards.push(extra(`<span>${realmIcon("bilan")}</span><strong>Bilan général</strong><small>${state.placement ? "Mes résultats et mes niveaux" : "Des exercices à mon niveau"}</small>`, "bilan", "extra-card general-link"));
    if (personalizedQueue(state).length)
      cards.push(extra(`<span>${realmIcon("missions")}</span><strong>Ma mission personnalisée</strong><small>6 défis selon mes résultats</small>`, "personal-start", "extra-card"));
    if (conjugationQueue(state).length)
      cards.push(extra(`<span>${realmIcon("conjugation-start")}</span><strong>Je conjugue au présent</strong><small>Je, tu, il/elle, ils/elles</small>`, "conjugation-start", "extra-card"));
  } else if (state.session.mode === "general") {
    cards.push(extra(`<span>${realmIcon("bilan")}</span><strong>Reprendre le bilan général</strong><small>Continuer là où je me suis arrêtée</small>`, "resume", "extra-card general-link"));
  } else {
    cards.push(extra(`<span>${realmIcon("bilan")}</span><strong>Bilan général</strong><small>Mes niveaux et mes bilans</small>`, "bilan", "extra-card general-link"));
  }
  if (daily)
    cards.push(
      extra("<span>☀️</span><strong>L’échauffement du jour</strong><small>3 petites questions, une fois par jour</small>", "daily", "extra-card"),
    );
  if (due && !state.session)
    cards.push(
      extra(`<span>🦄</span><strong>Luna te repose une question</strong><small>${due} notion${due > 1 ? "s" : ""} à retrouver</small>`, "review", "extra-card"),
    );
  if (!state.session) {
    if (weakQueue(state).length)
      cards.push(extra("<span>🎯</span><strong>Points à renforcer</strong><small>6 défis choisis par Luna</small>", "weak-start", "extra-card"));
  }
  return `<section class="home-extras" aria-label="Invitations du jour">${cards.filter((c) => !shown || !c.includes(`data-action="${shown}"`)).join("")}</section>`;
}
const nameOf = (id) => skills.find((s) => s.id === id).name;

// La prochaine action utile, et une seule. L'ordre : ce qui est commencé, ce que le parent attend, puis la mémoire.
export function nextStep(state, now = Date.now()) {
  const day = dayTip(state, now), going = state.session && state.session.index < state.session.queue.length;
  if (day && (!going || isMission(state.session))) return day;
  if (going)
    return { kind: "resume", icon: "🌸", say: "On reprend là où tu t’étais arrêtée ?", title: "Ta mission t’attend", cta: "Reprendre", action: "resume" };
  if (state.activity && activities[state.activity.id].allowed?.(state, state.activity.game) !== false) return { kind: "activity", icon: "🌸", say: "Ton jeu est resté en pause. On le finit ?", title: activities[state.activity.id].title, cta: "Continuer", action: "act-open", attr: `data-id="${state.activity.id}"` };
  // Une poésie ou une dictée déjà travaillée aujourd'hui laisse la place à la suite, jusqu'à demain.
  const midnight = new Date(now).setHours(0, 0, 0, 0), work = forChild(state, now).find((i) => i.skill || i.last < midnight);
  if (work?.skill) return { kind: "homework", icon: "🎒", say: "Tu as un devoir. On commence par lui ?", title: work.name, cta: "Faire mon devoir", action: "homework-start", attr: `data-id="${work.skill}"` };
  if (work?.kind === "poem") return { kind: "poem", icon: "🪶", say: "On répète ta poésie ?", title: work.name, cta: "Ma poésie", action: "task-open", attr: `data-id="${esc(work.id)}"` };
  if (work) return { kind: "homework", icon: "🎒", say: work.kind === "dictation" ? "On s’entraîne pour ta dictée ?" : "Tu as un devoir. On le regarde ?", title: work.name, cta: work.kind === "dictation" ? "Ma dictée" : "Voir mon devoir", action: "task-open", attr: `data-id="${esc(work.id)}"` };
  // Un seul rappel : celui du compagnon vérifie aussi la page du cahier sur la même leçon.
  const pal = invitation(state, now);
  if (pal?.why === "due") return pal;
  const { checks, pages } = notebook(state, now);
  if (checks.length) return { kind: "check", icon: "🌟", say: "T’en souviens-tu encore ? On vérifie ?", title: nameOf(checks[0]), cta: "Je vérifie", action: "notebook-start", attr: `data-id="${checks[0]}"` };
  if (pal?.why === "confusion") return pal;
  if (warmupReady(state, now)) return { kind: "warmup", icon: "☀️", say: "On réveille ta mémoire avec 3 questions ?", title: "Mon échauffement", cta: "C’est parti", action: "daily" };
  if (reviewQueue(state, now).length) return { kind: "review", icon: "🦄", say: "J’ai une question à te reposer. Tu viens ?", title: "Des notions à retrouver", cta: "C’est parti", action: "review" };
  if (pages.length) return { kind: "notebook", icon: "📔", say: "On répare une page de ton cahier ?", title: nameOf(pages[0].skill), cta: "Je répare", action: "notebook-start", attr: `data-id="${pages[0].skill}"` };
  if (weakQueue(state).length) return { kind: "weak", icon: "🎯", say: "Et si on s’entraînait un peu ?", title: "6 défis choisis pour toi", cta: "C’est parti", action: "weak-start" };
  if (plan(state, 1, now).length) return { kind: "start", icon: "⭐", say: "Prête pour une nouvelle mission ?", title: "Ma mission du jour", cta: "C’est parti", action: "start" };
  return { kind: "new", icon: "⭐", say: "Choisis une matière, on découvre ensemble !", title: "Ta première leçon" };
}
function lunaCard(state) {
  const n = nextStep(state);
  return `<section class="luna-next"><img src="./assets/luna.png" alt="" width="96" height="96"><div><p>${n.say}</p><h2><span aria-hidden="true">${n.icon}</span> ${esc(n.title)}</h2></div>${n.action ? b(`${n.cta} →`, n.action, n.attr, "primary") : ""}${n.kind === "pal" ? b("Plus tard", "pal-later", "", "quiet small") : ""}${n.kind === "resume" ? b("Ranger cette mission", "park-session", "", "quiet small") : ""}</section>`;
}
const gameCard = (cls, icon, title, text, action) => b(`<span class="play-emoji" aria-hidden="true">${icon}</span><strong>${title}</strong><small>${text}</small>`, action, "", `play-card ${cls}`);
function belongings(state) {
  const { pages, checks } = notebook(state), n = pages.length + checks.length;
  const tile = (icon, title, text, action, attr = "") => b(`<span aria-hidden="true">${icon}</span><strong>${title}</strong><small>${text}</small>`, action, attr, "my-tile");
  return `<div class="my-things">${tile("🪶", "Ma poésie", `${hasPoem(state) ? `${esc(poemOf(state).title)}${dueText(state) ? `<br>${dueText(state)}` : ""}` : "L’apprendre en jouant"}${heardStar(state) ? "<br>⭐ Tu l’as récitée à un adulte." : ""}`, "poem-open")}${tile("📔", "Mon cahier", n ? `${n} page${n > 1 ? "s" : ""} à reprendre` : "Tout est réparé", "notebook")}${tile("🗺️", "Mes bilans", "Ce que je sais déjà", "bilan")}</div>`;
}
export function learnHome(state) {
  const todo = forChild(state).length > 0 && nextStep(state).kind !== "day", resume = state.session && state.session.index < state.session.queue.length;
  return `${imposedBanner(state)}${todo && !resume ? homeworkPanel(state) : lunaCard(state)}
<h2 class="learn-title">Mes matières</h2><div class="subject-tiles">${subjects.map((s) => b(`<span aria-hidden="true">${s.icon}</span><strong>${s.name}</strong>`, "subject", `data-subject="${s.name}"`, `subject-tile ${s.className}`)).join("")}</div>
<h2 class="learn-title">Je joue avec Luna</h2>${playTeaser(caseCard(state) + activityCards() + teacherCard() + gameCard("dictation", "🪄", "La dictée magique", "J’écoute et j’écris", "dictation-start") + gameCard("words", "🧩", "L’atelier des mots", "Mots à trous et mots fléchés", "words-open"))}
<h2 class="learn-title">Mes affaires</h2>${belongings(state)}${todo && !resume ? "" : homeworkPanel(state)}${offscreenCard(state)}
<details class="more-missions"><summary>D’autres missions</summary>${learnExtras(state, todo && !resume ? "" : nextStep(state).action)}</details>`;
}
// Une page par matière : ce que je travaille, ce que je découvre, puis ce que je sais déjà.
export function subjectView(state, subject) {
  const info = subjects.find((s) => s.name === subject) || subjects[0], list = skills.filter((s) => s.subject === info.name);
  const st = (s) => state.skills[s.id], known = (s) => st(s).status === "seen" && ready(st(s), s.id);
  const card = (s) => {
    const tag = st(s).status === "unknown" && missing(state, s.id).length ? "À préparer d’abord" : "";
    return `<button class="course-card" data-action="lesson" data-id="${s.id}"><span class="course-icon" aria-hidden="true">${s.icon}</span><span><strong>${s.name}</strong>${tag ? `<small class="course-tag">${tag}</small>` : ""}</span></button>`;
  };
  const group = (title, items) => (items.length ? `<h2 class="learn-title">${title}</h2><div class="course-grid">${items.map(card).join("")}</div>` : "");
  const fold = (title, items) => (items.length ? `<details class="course-fold"><summary>${title} (${items.length})</summary><div class="course-grid">${items.map(card).join("")}</div></details>` : "");
  const busy = state.session && state.session.index < state.session.queue.length;
  return `<div class="subject-heading ${info.className}"><p>${info.icon} ${info.title}. ${info.text}</p></div>${busy ? `<div class="notice">Une mission est en pause. ${b("La reprendre", "resume", "", "small primary")} ${b("Ranger cette mission", "park-session", "", "quiet small")}</div>` : ""}${info.name === "Français" ? conjugationTeaser(state) : ""}${group("Je continue", list.filter((s) => st(s).status === "seen" && !known(s)))}${group("Je découvre", list.filter((s) => !s.optional && st(s).status === "unknown"))}${fold("Je sais déjà", list.filter(known))}${fold("Pour aller plus loin, si tu veux", list.filter((s) => s.optional && st(s).status === "unknown"))}${fold("Pour plus tard", list.filter((s) => st(s).status === "not_seen"))}`;
}
