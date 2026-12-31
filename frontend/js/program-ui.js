// L'onglet « Programme » de l'espace parent : le calendrier, la journée à préparer, le bilan. Pensé d'abord pour un téléphone.
import { skills } from "./content.js";
import { easeFor } from "./core.js";
import { tierFor } from "./progression.js";
import { chooseQuestion, questionAt } from "./revision.js";
import { listTasks, taskOf, openTasks } from "./tasks.js";
import { longDay as plainDay } from "./tasks-ui.js";
import { stationFor } from "./workshops.js";
import { compose, dayFrom, estimate, fieldOf, FIELDS, fillWeek, formsOf, total } from "./composer.js";
import { dayView } from "./day-ui.js";
import { adviceText, report } from "./program-report.js";
import { ACCESS, sameWork, cleanItems, dayOf, defaults, DURATIONS, exams, FIRST, FORMS, FREE, freshId, hasDay, keyOf, labelOf, levelName, levelsOf, lunaOnly, MAX_ITEMS, MAX_N, missionId, missions, nameOf, openGames, removeDay, removeExam, removeTemplate, routine, saveDay, saveExam, saveTemplate, setRoutine, shift, TABLES, templateOf, templates, weekday, wishOf } from "./program.js";
const esc = (x) => String(x ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const b = (t, action, cls = "", attr = "") => `<button type="button" class="${cls}" data-action="prog-${action}" ${attr}>${t}</button>`;
const n = (k, one, many = one + "s") => `${k} ${k > 1 ? many : one}`;
const longDay = (at, now) => plainDay(at, now).replace(/ 1 /, " 1er ");
// Les guillemets restent collés à leur mot en fin de ligne.
const tight = (t) => t.replace(/« /g, "«\u00a0").replace(/ »/g, "\u00a0»");
const LETTERS = ["D", "L", "M", "M", "J", "V", "S"], NAMES = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"], ORDER = [1, 2, 3, 4, 5, 6, 0];
const monday = (day) => shift(day, -((weekday(day) + 6) % 7));
const words = (day, now) => { const t = keyOf(now), date = longDay(new Date(day + "T12:00:00"), now); return day === t ? `Aujourd’hui, ${date}` : day === shift(t, 1) ? `Demain, ${date}` : day === shift(t, -1) ? `Hier, ${date}` : date[0].toUpperCase() + date.slice(1); };
const short = (day, now) => {
  const t = keyOf(now);
  if (day === t) return "aujourd’hui";
  if (day === shift(t, 1)) return "demain";
  // La semaine qui vient se dit par son jour ; plus loin, avec la date.
  return day > t && day < shift(t, 7) ? NAMES[weekday(day)] : "le " + new Date(day + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }).replace(/ 1 /, " 1er ");
};

const blankUi = () => ({ day: keyOf(), week: monday(keyOf()), draft: null, control: "semi", minutes: 0, fields: [], focus: [], open: "", preview: false, keep: false, exam: { title: "", date: "", skills: [] } });
let ui = blankUi();
export const resetProgramUi = () => { ui = blankUi(); };
export const editing = () => Boolean(ui.draft || ui.exam.title || ui.exam.skills.length);
export function showDay(state, day) { Object.assign(ui, { day, week: monday(day), draft: null, preview: false, open: "", keep: false }); }

// ───────── Les notions, dans la liste du téléphone ─────────
const SUBJECTS = [...new Set(skills.map((s) => s.subject))];
const NOTE = { unknown: " (à vérifier)", not_seen: " (pas encore vue)" };
const options = (state, skip = []) => SUBJECTS.map((sub) => `<optgroup label="${esc(sub)}">${skills.filter((s) => s.subject === sub && !skip.includes(s.id)).map((s) => `<option value="skill:${s.id}">${esc(s.name)}${NOTE[state.skills[s.id].status] ?? ""}</option>`).join("")}</optgroup>`).join("");
function addList(state) {
  const have = ui.draft.items, tasks = openTasks(state).filter((t) => !t.skill && !have.some((i) => i.task === t.id));
  return `<label class="prog-add"><span class="sr-only">Ajouter un exercice</span><select id="prog-add" ${have.length >= MAX_ITEMS ? "disabled" : ""}><option value="">＋ Ajouter un exercice</option><optgroup label="Luna choisit">${have.some((i) => i.kind === "errors") ? "" : '<option value="errors">Ses erreurs précédentes</option>'}${have.some((i) => i.kind === "words") ? "" : '<option value="words">Dictée : les mots de la semaine</option>'}</optgroup>${tasks.length ? `<optgroup label="Ses devoirs">${tasks.map((t) => `<option value="task:${esc(t.id)}">${esc(t.name)}</option>`).join("")}</optgroup>` : ""}${options(state, have.filter((i) => i.skill && !i.table).map((i) => i.skill))}</select></label>`;
}
const iconOf = (i, state) => (i.kind === "skill" ? skills.find((s) => s.id === i.skill).icon : i.kind === "errors" ? "🧠" : i.kind === "words" ? "🪄" : (listTasks(state).find((t) => t.id === i.task)?.icon ?? "🎒"));
const titleOf = (i, state) => (i.kind === "errors" ? "Ses erreurs précédentes" : i.kind === "words" ? `Dictée${taskOf(state, i.task)?.title ? ` : ${taskOf(state, i.task).title}` : " : les mots de la semaine"}` : i.kind === "task" ? (listTasks(state).find((t) => t.id === i.task)?.name ?? "Devoir retiré") : labelOf(i));
const unit = (i) => (i.kind === "words" ? n(i.n, "mot") : i.goal === "good" ? n(i.n, "bonne réponse", "bonnes réponses") : n(i.n, "question"));
const detail = (i) => [FIELDS[fieldOf(i)][1], i.kind === "skill" || i.kind === "errors" ? levelName(i) : "", i.forms ? i.forms.map((f) => FORMS[f]).join(" ou ") : "", i.extra ? "facultatif" : ""].filter(Boolean).join(" · ");
function row(state, i, k, all) {
  const at = `data-id="${i.id}"`, field = (label, html) => `<label>${label}${html}</label>`, sel = (name, list, value) => `<select data-prog="${name}" ${at}>${list.map(([v, t]) => `<option value="${v}" ${String(v) === String(value) ? "selected" : ""}>${t}</option>`).join("")}</select>`;
  const forms = i.kind === "skill" ? formsOf(i.skill) : [], more = ui.open === i.id;
  return `<li class="prog-item ${i.extra ? "extra" : ""}" ${at}><div class="prog-line"><span class="prog-icon" aria-hidden="true">${iconOf(i, state)}</span><div class="prog-name"><strong>${esc(titleOf(i, state))}</strong><small>${esc(detail(i))}</small></div>${i.kind === "task" ? "" : `<div class="prog-step" role="group" aria-label="Quantité">${b("−", "less", "", `${at} aria-label="Moins" ${i.n <= 1 ? "disabled" : ""}`)}<output aria-label="${unit(i)}">${i.n}</output>${b("+", "more", "", `${at} aria-label="Plus" ${i.n >= MAX_N ? "disabled" : ""}`)}</div>`}</div>${i.why ? `<p class="prog-why">🦄 ${tight(esc(i.why))}</p>` : ""}${b(more ? "Fermer" : "Régler", "open", "small quiet", `${at} aria-expanded="${more}"`)}${
    more
      ? `<div class="prog-set">${i.kind === "skill" ? field("Difficulté", sel("level", [["", "Automatique, selon ses réponses"], ...levelsOf(i.skill)], i.level ?? "")) : ""}${["tables", "multiplication"].includes(i.skill) ? field("Table", sel("table", [["", "Toutes les tables vues"], ...TABLES.map((t) => [t, `Uniquement la table de ${t}`])], i.table ?? "")) : ""}${["skill", "errors"].includes(i.kind) ? field("Le nombre compte", sel("goal", [["", "Les questions posées"], ["good", "Les bonnes réponses, aide permise"]], i.goal ?? "")) : ""}${
          forms.length > 1 ? `<fieldset><legend>Façons de répondre</legend>${forms.map((f) => `<label class="prog-check"><input type="checkbox" data-prog="form" ${at} value="${f}" ${!i.forms || i.forms.includes(f) ? "checked" : ""}> ${FORMS[f]}${f==="hands"&&stationFor({...i,forms:null})?" en atelier":""}</label>`).join("")}</fieldset>` : ""
        }<label class="prog-check"><input type="checkbox" data-prog="extra" ${at} ${i.extra ? "checked" : ""}> Facultatif : elle le fait si elle en a envie</label><div class="row">${b("↑ Monter", "up", "small", `${at} ${k ? "" : "disabled"}`)}${b("↓ Descendre", "down", "small", `${at} ${k < all.length - 1 ? "" : "disabled"}`)}${b("Retirer", "drop", "small", at)}</div></div>`
      : ""
  }</li>`;
}
// ───────── Quand les jeux s'ouvrent ─────────
function accessForm(d) {
  const pick = (name, list, value, t) => `<label>${t[0]} <select data-prog="${name}">${list.map((v) => `<option value="${v}" ${v === value ? "selected" : ""}>${t[1](v)}</option>`).join("")}</select></label>`;
  return `<fieldset class="prog-access"><legend>Quand les jeux s’ouvrent</legend>${Object.entries(ACCESS).map(([id, a]) => `<label class="${d.access === id ? "on" : ""}"><input type="radio" name="prog-access" data-prog="access" value="${id}" ${d.access === id ? "checked" : ""}><span><strong>${a.icon} ${a.name}</strong><small>${a.text}</small></span></label>`).join("")}</fieldset>${d.access === "equilibre" ? pick("first", FIRST, d.first, ["Les jeux s’ouvrent après", (v) => n(v, "mission")]) : d.access === "alterne" ? pick("free", FREE, d.free, ["Moment de jeu gagné par mission", (v) => `${v} minutes`]) : ""}${d.access === "alterne" ? '<p class="sub">Elle ne voit aucun compte à rebours. Le temps compte seulement quand elle joue, et elle finit toujours ce qu’elle a commencé.</p>' : d.access === "obligatoire" ? '<p class="sub">Après trois essais difficiles de suite, elle peut garder une mission pour une autre fois : elle ne reste jamais bloquée. Vous le verrez dans le bilan.</p>' : ""}`;
}
const minutesRow = (value) => `<div class="prog-chips" role="group" aria-label="Durée">${DURATIONS.map((m) => b(`${m} min`, "minutes", "", `data-value="${m}" aria-pressed="${m === value}"`)).join("")}</div>`;
const lastMinutes = (state) => { const d = Object.entries(state.program?.days ?? {}).filter(([, x]) => x.by === "parent" && x.minutes).sort((a, b) => b[1].at - a[1].at)[0]?.[1]; return d?.minutes ?? defaults.minutes; };
const lastRules = (state) => { const d = Object.values(state.program?.days ?? {}).filter((x) => x.by === "parent" && x.access && !x.play).sort((a, b) => b.at - a.at)[0]; return { access: d?.access ?? defaults.access, first: d?.first ?? defaults.first, free: d?.free ?? defaults.free }; };
function maker(state, now) {
  const minutes = ui.minutes || lastMinutes(state), auto = routine(state, weekday(ui.day)), t = auto && !hasDay(state, ui.day) ? templateOf(state, auto) : null;
  const ways = [["semi", "Semi-automatique", "Vous choisissez les matières et la durée, Luna compose."], ["auto", "Automatique", "Luna choisit tout, selon ses résultats et ses devoirs."], ["hand", "À la main", "Vous choisissez chaque exercice et chaque quantité."]], way = ways.find(([id]) => id === ui.control);
  return `<section class="panel prog-maker">${t ? `<p class="notice">🔁 Ce ${NAMES[weekday(ui.day)]}, « ${esc(t.name)} » se préparera tout seul. Vous pouvez aussi composer cette journée maintenant.</p>` : ""}<div class="prog-ways" role="group" aria-label="Façon de préparer">${ways.map(([id, name]) => b(name, "control", "", `data-value="${id}" aria-pressed="${id === ui.control}"`)).join("")}</div><p class="sub">${way[2]}</p>${
    ui.control === "hand" ? "" : `<h3>Combien de temps ?</h3>${minutesRow(minutes)}`
  }${
    ui.control === "semi"
      ? `<h3>Quelles matières ?</h3><div class="prog-chips" role="group" aria-label="Matières">${Object.entries(FIELDS).map(([id, [icon, name]]) => b(`${icon} ${name}`, "field", "", `data-value="${id}" aria-pressed="${ui.fields.includes(id)}"`)).join("")}</div><p class="sub">${ui.fields.length ? "" : "Sans choix, Luna équilibre toutes les matières."}</p>${ui.focus.map((id) => b(`${esc(nameOf(id))} ✕`, "unfocus", "small", `data-value="${id}" aria-label="Ne plus insister sur ${esc(nameOf(id))}"`)).join(" ")}${ui.focus.length < 3 ? `<label>Insister sur une notion (facultatif) <select id="prog-focus"><option value="">Aucune en particulier</option>${options(state, ui.focus)}</select></label>` : ""}`
      : ""
  }${ui.control === "hand" ? b("Commencer une liste vide", "empty", "primary wide") : b("🦄 Luna, prépare sa journée", "compose", "primary wide")}${ui.control === "auto" ? `<h3>Tous les jours, sans y penser</h3><p class="sub">Les jours cochés se prépareront seuls, avec ${minutes} minutes de missions.</p>${weekRow(state, `luna-${minutes}`)}` : ""}</section>`;
}
const weekRow = (state, tpl) => `<div class="prog-week" role="group" aria-label="Répéter chaque semaine">${ORDER.map((wd) => b(LETTERS[wd], "repeat", "", `data-tpl="${tpl}" data-value="${wd}" aria-label="${NAMES[wd]}" aria-pressed="${routine(state, wd) === tpl}"`)).join("")}</div>`;
// ───────── Prévisualiser : l'écran de l'enfant, et une vraie question par exercice ─────────
function sample(state, day, i, seed) {
  if (i.kind !== "skill") return "";
  const s = { workshop: !!stationFor(i), id: missionId(day, i.id, "apercu"), queue: [i.skill], index: 0, seed, mode: "normal", contentRevision: 2, progressive: true, questionBank: 28 }, w = wishOf(state, s);
  s.questionEase = w?.ease ?? easeFor(state, i.skill);
  s.questionTier = w?.tier ?? Math.max(w?.minTier ?? 0, tierFor(state, i.skill));
  chooseQuestion(state, s, seed);
  const q = questionAt(state, s);
  return `${String(q.passage ? `${q.passage} ` : "").replace(/<[^>]*>/g, " ").slice(0, 160)}${String(q.prompt).replace(/<[^>]*>/g, "")}`;
}
function previewPanel(state) {
  const day = ui.day, fake = { ...state, session: null, imposed: undefined, program: { days: { [day]: { ...ui.draft, items: cleanItems(ui.draft.items) } } } };
  const lines = ui.draft.items.map((i, k) => [i, sample(fake, day, i, 7919 * (k + 3))]).filter(([, t]) => t);
  return `<section class="panel prog-preview" id="prog-preview"><h2>👁 Ce qu’elle verra</h2><div class="prog-frame" inert>${dayView(fake, { now: +new Date(day + "T12:00:00"), preview: true })}</div>${lines.length ? `<h3>Un exemple de question</h3><ul class="today-list">${lines.map(([i, t]) => `<li><span><strong>${esc(titleOf(i, state))}</strong><small>${esc(t)}</small></span></li>`).join("")}</ul><p class="sub">Les questions changent à chaque fois.</p>` : ""}${b("Fermer l’aperçu", "preview", "small")}</section>`;
}
function editor(state, now) {
  const d = ui.draft, time = estimate(state, d.items), over = d.items.length && total(state, d.items) > d.minutes * 60 * 1.35;
  return `<section class="panel prog-edit"><h2>${words(ui.day, now)}</h2>${d.items.length ? `<p class="prog-time">⏱️ Durée estimée : <strong>${time}</strong></p>` : `<p>${d.play ? "Journée de jeu : aucune mission, tout est ouvert." : "La liste est vide. Ajoutez un premier exercice."}</p>`}${over ? '<p class="sub">C’est plus long que la durée choisie. Vous pouvez en rendre facultatifs.</p>' : ""}<ol class="prog-list">${d.items.map((i, k) => row(state, i, k, d.items)).join("")}</ol>${addList(state)}<div class="row">${b("🎲 Autre proposition", "again", "small", d.recipe ? "" : "hidden")}</div>${d.play ? "" : accessForm(d)}<label>Un petit mot pour elle (facultatif)<textarea data-prog="note" rows="2" maxlength="240" placeholder="Bonne journée ma puce, on lit une histoire ce soir !">${esc(d.note)}</textarea></label><div class="prog-save">${b("💾 Enregistrer", "save", "primary")}${b(ui.preview ? "Fermer l’aperçu" : "👁 Prévisualiser", "preview")}${b("✕", "cancel", "quiet", 'aria-label="Annuler"')}</div>${keepForm(d)}</section>${ui.preview && (d.items.length || d.play) ? previewPanel(state) : ""}`;
}
function keepForm(d) {
  if (!d.items.length) return "";
  if (!ui.keep) return b("⭐ Garder comme modèle", "keep", "small quiet");
  return `<form id="prog-keep" class="prog-keep"><label>Nom du modèle <input name="name" type="text" maxlength="40" required placeholder="Mardi, après la danse"></label><label class="prog-check"><input type="radio" name="how" value="fixed" checked> Toujours ces exercices, avec de nouvelles questions</label><label class="prog-check"><input type="radio" name="how" value="mix"> Luna change les notions, avec les mêmes matières et la même durée</label><button class="primary small">Garder ce modèle</button></form>`;
}

// ───────── Le bilan ─────────
const STATUS = (i) => (i.aside ? ["🌙", "gardée pour une autre fois"] : i.done ? ["🟢", i.hard ? "faite, encore difficile" : "terminée"] : i.count ? ["🟡", `${i.count} sur ${i.total}`] : ["⚪", "pas commencée"]);
export function dayReport(state, day, now = Date.now(), { edit = true } = {}) {
  const r = report(state, day, now), d = dayOf(state, day);
  if (!r) return "";
  const today = day === keyOf(now), past = day < keyOf(now), line = (t, v) => `<tr><th scope="row">${t}</th><td>${v}</td></tr>`;
  const list = `<ul class="prog-status">${r.all.map((i) => { const [dot, t] = STATUS(i); return `<li><span aria-hidden="true">${dot}</span> <span>${esc(titleOf(i, state))}<small>${t}${i.extra ? ", facultatif" : ""}</small></span></li>`; }).join("")}</ul>`;
  if (d.play && !r.all.length) return `<section class="panel prog-report"><p class="eyebrow">${past ? "Le bilan" : "Le programme"}</p><h2>${words(day, now)}</h2><p>Journée de jeu : aucune mission, tout est ouvert.</p>${edit && !past ? b("Modifier", "edit") : ""}</section>`;
  const locked = today && d.access !== "libre" && !d.open && r.left.some(i=>!i.extra), later = r.left.length && (past || (today && r.started));
  return `<section class="panel prog-report"><p class="eyebrow">Programme du jour</p><h2>${words(day, now)}</h2>${d.by === "auto" ? `<p class="sub">Préparée toute seule${d.from && templateOf(state, d.from) ? `, avec « ${esc(templateOf(state, d.from).name)} »` : ""}.</p>` : ""}<progress max="100" value="${r.pct}" aria-label="Progression du programme : ${r.pct} %"></progress>${list}${
    r.started
      ? `<table class="prog-table"><caption class="sr-only">Bilan de la journée</caption><tbody>${line("Missions terminées", `${r.done} / ${r.must.length}${r.extra ? ` et ${r.extra} en plus` : ""}`)}${line("Temps de travail actif", `environ ${Math.max(1, r.minutes)} min`)}${line("Bonnes réponses toute seule", `${r.alone} / ${r.tries}`)}${line("Réussites avec aide", r.aided)}${line("Erreurs restantes", r.open.length + r.lost.length ? `${r.open.length + r.lost.length} <small>${esc([...r.open.map(nameOf), ...r.lost.map((w) => `« ${w} »`)].join(", "))}</small>` : "aucune")}${line("Progression du programme", `${r.pct} %`)}</tbody></table>`
      : `<p>${past ? "Elle n’a pas commencé ce programme. Rien n’est perdu." : `Durée estimée : ${estimate(state, d.items)}. ${ACCESS[d.access].icon} Mode ${ACCESS[d.access].name.toLowerCase()}.`}</p>`
  }${r.started ? `<div class="prog-luna"><h3>🦄 Le conseil de Luna</h3><p>${tight(esc(adviceText(state, r)))}</p>${r.hard ? b("＋ Ajouter au programme de demain", "tomorrow", "small", `data-id="${r.hard.id}"`) : ""}</div>` : ""}<div class="row">${later ? b(`Reporter ce qui reste à ${past ? "aujourd’hui" : "demain"}`, "postpone", "small", `data-day="${day}"`) : ""}${locked ? b("Ouvrir les jeux pour aujourd’hui", "unlock", "small") : ""}${d.open && today ? '<span class="sub">Vous avez ouvert les jeux pour aujourd’hui.</span>' : ""}${past ? "" : edit ? `${b("Modifier", "edit", "small")}${b("Retirer", "remove", "small quiet")}` : b("Voir ou modifier le programme", "go", "small", `data-day="${day}"`)}</div></section>`;
}
// Dans « Aujourd'hui » : le bilan s'il y a un programme, sinon l'invitation à en préparer un.
export function todayProgram(state, now = Date.now()) {
  const day = keyOf(now), next = shift(day, 1);
  if (dayOf(state, day)) return dayReport(state, day, now, { edit: false }) + (hasDay(state, next) || routine(state, weekday(next)) ? "" : `<p class="today-facts">${b("Préparer demain", "go", "small", `data-day="${next}"`)}</p>`);
  return `<section class="panel prog-invite"><h2>🗓️ Programme du jour</h2><p>Choisissez une durée, Luna propose les exercices, et votre enfant découvre ses missions.</p>${b("Préparer sa journée", "go", "wide", `data-day="${day}"`)}</section>`;
}

// ───────── Le calendrier, les modèles, les évaluations ─────────
function calendar(state, now) {
  const today = keyOf(now), tests = exams(state, now);
  const cell = (day) => {
    const d = dayOf(state, day), list = missions(state, day), did = list.filter((i) => i.done).length, tpl = !hasDay(state, day) && day >= today && routine(state, weekday(day)), exam = tests.some((e) => e.date === day);
    const mark = d?.play ? "🎲" : list.length ? (day <= today && did ? `${did}/${list.length}` : `${list.length}`) : tpl ? "🔁" : "";
    const say = d?.play ? "journée de jeu" : list.length ? n(list.length, "mission") + (did ? `, ${did} faites` : "") : tpl ? "se prépare seule" : "vide";
    return b(`<small>${LETTERS[weekday(day)]}</small><strong>${Number(day.slice(8))}</strong><i>${exam ? "📝" : ""}${mark}</i>`, "day", `${day === today ? "today" : ""} ${list.length && did === list.length ? "full" : ""}`, `data-day="${day}" aria-label="${longDay(new Date(day + "T12:00:00"), now)}, ${say}${exam ? ", évaluation" : ""}" ${day === ui.day ? 'aria-current="date"' : ""}`);
  };
  const days = Array.from({ length: 7 }, (_, i) => shift(ui.week, i)), empty = days.filter((d) => d >= today && !hasDay(state, d) && !routine(state, weekday(d)));
  const month = new Date(ui.week + "T12:00:00").toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  return `<section class="prog-cal" aria-label="Calendrier"><div class="prog-cal-head">${b("‹", "week", "", `data-value="-7" aria-label="Semaine précédente" ${ui.week <= shift(monday(today), -28) ? "disabled" : ""}`)}<h2>${month[0].toUpperCase() + month.slice(1)}</h2>${b("›", "week", "", `data-value="7" aria-label="Semaine suivante" ${ui.week >= shift(monday(today), 28) ? "disabled" : ""}`)}</div><div class="prog-days">${days.map(cell).join("")}</div>${!ui.draft && empty.length > 1 ? b(`🦄 Préparer les ${empty.length} jours vides de la semaine`, "fill", "small wide") : ""}</section>`;
}
function templatesPanel(state, now) {
  const usable = ui.day >= keyOf(now);
  return `<section class="panel prog-models"><h2>Modèles et répétitions</h2><p>Un modèle prépare une journée en un geste. Cochez des jours pour le répéter chaque semaine : les questions changent à chaque fois.</p><ul>${templates(state).map((t) => `<li><div><strong>${esc(t.icon)} ${esc(t.name)}</strong><small>${t.mix?.style === "play" ? "" : `${t.minutes} minutes. `}${esc(t.hint ?? (t.items ? `${n(t.items.length, "exercice")} choisis par vous.` : "Luna change les notions."))}</small></div>${b(`Utiliser pour ${short(ui.day, now)}`, "use", "small", `data-tpl="${t.id}" ${usable ? "" : "disabled"}`)}${weekRow(state, t.id)}${t.builtin ? "" : b("Supprimer ce modèle", "tpl-remove", "small quiet", `data-tpl="${t.id}"`)}</li>`).join("")}</ul></section>`;
}
function examsPanel(state, now) {
  const list = exams(state, now), e = ui.exam;
  return `<section class="panel prog-exams"><h2>Évaluations à venir</h2><p>Luna prépare ces notions un peu chaque jour, surtout dans les dix jours qui précèdent.</p>${list.length ? `<ul class="today-list">${list.map((x) => `<li><span><strong>📝 ${esc(x.title)}</strong><small>${longDay(new Date(x.date + "T12:00:00"), now)} : ${esc(x.skills.map(nameOf).join(", "))}</small></span>${b("Supprimer", "exam-remove", "small quiet", `data-id="${x.id}"`)}</li>`).join("")}</ul>` : ""}<form id="prog-exam"><label>Titre <input name="title" type="text" maxlength="60" value="${esc(e.title)}" placeholder="Contrôle de maths"></label><label>Date <input name="date" type="date" min="${keyOf(now)}" value="${esc(e.date)}"></label><div class="row">${e.skills.map((id) => b(`${esc(nameOf(id))} ✕`, "exam-drop", "small", `data-value="${id}" aria-label="Retirer ${esc(nameOf(id))}"`)).join("")}</div>${e.skills.length < 8 ? `<label>Notions <select id="prog-exam-skill"><option value="">＋ Ajouter une notion</option>${options(state, e.skills)}</select></label>` : ""}<button class="primary">Ajouter l’évaluation</button></form></section>`;
}
export function programPanel(state, extra = "", now = Date.now()) {
  const past = ui.day < keyOf(now), d = dayOf(state, ui.day);
  const body = ui.draft ? editor(state, now) : d ? dayReport(state, ui.day, now) : past ? `<section class="panel"><h2>${words(ui.day, now)}</h2><p>Pas de programme ce jour-là.</p></section>` : `<h2 class="parent-title">${words(ui.day, now)}</h2>${maker(state, now)}`;
  return `<div class="prog">${calendar(state, now)}${body}</div>${ui.draft ? "" : `<h2 class="parent-title">Préparer plus loin</h2>${templatesPanel(state, now)}${examsPanel(state, now)}${extra}`}`;
}

// ───────── Les gestes ─────────
const draftFrom = (state, d) => ({ ...lastRules(state), minutes: lastMinutes(state), note: "", ...structuredClone(d), note: d.note ?? "" });
const item = (id) => ui.draft?.items.find((i) => i.id === id);
function addItem(state, value) {
  const [kind, ...rest] = value.split(":"), id = rest.join(":"), list = ui.draft.items;
  if (!kind || list.length >= MAX_ITEMS) return;
  const next = kind === "errors" ? { kind, n: 3 } : kind === "words" ? { kind, n: 5, ...(state.dictation?.task ? { task: state.dictation.task } : {}) } : kind === "task" ? (taskOf(state, id)?.kind === "dictation" ? { kind: "words", task: id, n: Math.min(5, taskOf(state, id).words.length) } : { kind: "task", task: id, n: 1 }) : { kind: "skill", skill: id, n: ["reading", "clues"].includes(id) ? 1 : 4 };
  list.push({ ...next, id: freshId(list, next.skill ?? next.kind) });
  delete ui.draft.play;
  delete ui.draft.from;
}
function putLater(state, day, items, now) {
  // Une journée répétée se compose d'abord, puis reçoit l'exercice : rien n'est remplacé.
  const was = dayOf(state, day), t = !was && !hasDay(state, day) ? templateOf(state, routine(state, weekday(day))) : null;
  const base = was ? structuredClone(was) : t ? dayFrom(state, t, { day, now, seenOnly:true }) : { ...lastRules(state), minutes: lastMinutes(state), items: [] };
  if(t)base.items=base.items.filter(i=>!i.skill || state.skills[i.skill]?.status==="seen");
  // Chaque ligne déjà présente couvre au plus une demande identique.
  const available = [...base.items];
  let added = 0, missing = 0;
  for (const i of items) {
    const match = available.findIndex(x=>sameWork(x,i) && x.n>=i.n && (!x.extra || i.extra));
    if (match>=0) { available.splice(match,1); continue; }
    if (base.items.length>=MAX_ITEMS) { missing++; continue; }
    base.items.push({...i,id:freshId(base.items,i.skill ?? i.kind)});
    added++;
  }
  if (!added) return {added,problem:missing?"Journée complète. Libérez une place avant de réessayer.":""};
  delete base.play;
  return {problem:saveDay(state,day,{...base,by:"parent"},now),added,missing};
}
// ctx : { state, persist, render, toast, tab(id), focus(selecteur) }
export function programAct(ctx, what, data) {
  const { state } = ctx, now = Date.now(), d = ui.draft, i = item(data.id), say = (t) => ctx.toast(t);
  const again = (sel) => { ctx.render(); if (sel) ctx.focus(sel); };
  if (what === "day" || what === "go") {
    if (d && what === "day" && !confirm("Quitter sans enregistrer ce programme ?")) return;
    showDay(state, data.day);
    if (what === "go") return ctx.tab("program");
    return again();
  }
  if (what === "week") { ui.week = shift(ui.week, Number(data.value)); return again(); }
  if (what === "control") { ui.control = data.value; return again(); }
  if (what === "minutes") { ui.minutes = Number(data.value); return again(); }
  if (what === "field") { ui.fields = ui.fields.includes(data.value) ? ui.fields.filter((f) => f !== data.value) : [...ui.fields, data.value]; return again(); }
  if (what === "unfocus") { ui.focus = ui.focus.filter((f) => f !== data.value); return again("#prog-focus"); }
  if (what === "compose" || what === "again") {
    const recipe = what === "again" ? d.recipe : { minutes: ui.minutes || lastMinutes(state), mix: ui.control === "semi" ? { fields: ui.fields, focus: ui.focus } : {} };
    const avoid = what === "again" ? d.items.map((x) => x.skill ?? x.kind) : [], items = compose(state, { day: ui.day, ...recipe, now, avoid });
    if (!items.length) return say("Luna ne trouve pas encore d’exercice. Indiquez quelques notions vues en classe, ou composez à la main.");
    ui.draft = what === "again" ? { ...d, items } : draftFrom(state, { ...lastRules(state), minutes: recipe.minutes, items, recipe });
    ui.open = "";
    return again();
  }
  if (what === "empty") { ui.draft = draftFrom(state, { items: [] }); return again("#prog-add"); }
  if (what === "use") {
    const t = templateOf(state, data.tpl), next = dayFrom(state, t, { day: ui.day, now });
    if (!next.items.length && !next.play) return say(t.mix?.style === "exam" ? "Ajoutez d’abord une évaluation à venir." : "Luna ne trouve pas encore d’exercice pour ce modèle.");
    ui.draft = draftFrom(state, { ...next, ...(t.items ? {} : { recipe: { minutes: t.minutes, mix: t.mix } }) });
    again();
    return ctx.top();
  }
  if (what === "edit") { ui.draft = draftFrom(state, dayOf(state, ui.day)); return again(); }
  if (what === "cancel") { Object.assign(ui, { draft: null, preview: false, open: "", keep: false }); return again(); }
  if (what === "preview") { ui.preview = !ui.preview; again(); return ui.preview && ctx.show("#prog-preview"); }
  if (what === "keep") { ui.keep = true; return again('#prog-keep [name="name"]'); }
  if (what === "save") {
    const unseen = [...new Set(d.items.filter(x=>x.skill && state.skills[x.skill]?.status!=="seen").map(x=>nameOf(x.skill)))];
    if (unseen.length && !confirm("Confirmez-vous que ces notions ont été vues en classe ?\n"+unseen.join(", "))) return;
    const problem = saveDay(state, ui.day, { ...d, by: "parent" }, now);
    if (problem) return say(problem);
    Object.assign(ui, { draft: null, preview: false, open: "", keep: false });
    if (ctx.persist()) say(`Programme enregistré pour ${short(ui.day, now)}.`);
    again();
    return ctx.top();
  }
  if (what === "remove") {
    if (!confirm("Retirer ce programme ? Ses réponses restent dans ses progrès.")) return;
    removeDay(state, ui.day, now);
    ctx.persist();
    return again();
  }
  if (what === "unlock") { openGames(state, keyOf(now), now); ctx.persist(); say("Les jeux sont ouverts pour aujourd’hui."); return again(); }
  if (what === "tomorrow") {
    const day = shift(keyOf(now), 1), { problem, added } = putLater(state, day, [{ kind: "skill", skill: data.id, n: 3, why: `Reprise conseillée après le ${longDay(now)}.` }], now);
    if (problem) return say(problem);
    ctx.persist();
    say(added ? "Ajouté au programme de demain." : "Cette notion est déjà au programme de demain.");
    return again();
  }
  if (what === "postpone") {
    const day = data.day < keyOf(now) ? keyOf(now) : shift(keyOf(now), 1), left = report(state, data.day, now).left.map(({ id, kind, skill, task, n: k, count, level, table, forms, goal, extra }) => ({ id, kind, skill, task, extra, n: Math.max(1, k - (kind === "skill" || kind === "errors" ? count : 0)), level, table, forms, goal, why: "Reporté, sans se presser." }));
    const { problem, added, missing } = putLater(state, day, left, now);
    if (problem) return say(problem);
    ctx.persist();
    if (missing) return say(n(added,"exercice ajouté","exercices ajoutés")+". Il manque "+n(missing,"place")+". Libérez de la place et relancez le report.");
    say(added ? `Ajouté au programme ${day === keyOf(now) ? "d’aujourd’hui" : "de demain"}.` : "Tout y est déjà.");
    return again();
  }
  if (what === "fill") {
    const days = Array.from({ length: 7 }, (_, k) => shift(ui.week, k)), minutes = ui.minutes || lastMinutes(state), rules = lastRules(state);
    const done = fillWeek(state, days, { ...lunaOnly(minutes), ...rules, id: undefined, mix: { fields: ui.control === "semi" ? ui.fields : [], focus: [] } }, now);
    if (!done.length) return say("Vérifiez les jours disponibles et les notions vues en classe.");
    ctx.persist();
    say(`${n(done.length, "journée préparée", "journées préparées")}, ${minutes} minutes chacune. Touchez un jour pour l’ajuster.`);
    return again();
  }
  if (what === "repeat") {
    const wd = Number(data.value), on = routine(state, wd) === data.tpl;
    setRoutine(state, wd, on ? "" : data.tpl, now);
    ctx.persist();
    say(on ? `Le ${NAMES[wd]} ne se répète plus.` : `Chaque ${NAMES[wd]}, « ${templateOf(state, data.tpl).name} » se préparera tout seul.`);
    return again();
  }
  if (what === "tpl-remove") { if (confirm("Supprimer ce modèle ? Les journées déjà préparées restent.")) { removeTemplate(state, data.tpl, now); ctx.persist(); again(); } return; }
  if (what === "exam-remove") { removeExam(state, data.id, now); ctx.persist(); return again(); }
  if (what === "exam-drop") { ui.exam.skills = ui.exam.skills.filter((x) => x !== data.value); return again("#prog-exam-skill"); }
  if (!i) return;
  const k = d.items.indexOf(i);
  if (what === "open") ui.open = ui.open === i.id ? "" : i.id;
  if (what === "less") i.n = Math.max(1, i.n - 1);
  if (what === "more") i.n = Math.min(MAX_N, i.n + 1);
  if (what === "drop") d.items.splice(k, 1);
  if (what === "up" && k > 0) d.items.splice(k - 1, 0, ...d.items.splice(k, 1));
  if (what === "down") d.items.splice(k + 1, 0, ...d.items.splice(k, 1));
  again(what === "drop" ? "#prog-add" : "");
}
export function programInput(ctx, el) {
  const { state } = ctx, name = el.dataset.prog, d = ui.draft, i = item(el.dataset.id);
  if (el.form?.id === "prog-exam" && el.name) { ui.exam[el.name] = el.value; return true; }
  if (!["prog-add", "prog-focus", "prog-exam-skill"].includes(el.id) && !name) return false;
  if (el.id === "prog-add"){
    if(el.value && d.items.length>=MAX_ITEMS){
      ctx.toast("Journée complète. Retirez un exercice pour en ajouter un autre.");
      el.value="";
      return true;
    }
    addItem(state,el.value);
  }
  else if (el.id === "prog-focus") { if (el.value) ui.focus.push(el.value.slice(6)); }
  else if (el.id === "prog-exam-skill") { if (el.value) ui.exam.skills.push(el.value.slice(6)); }
  else if (name === "note") { d.note = el.value; return true; }
  else if (name === "access") d.access = el.value;
  else if (name === "first" || name === "free") d[name] = Number(el.value);
  else if (i && ["level", "table"].includes(name)) el.value === "" ? delete i[name] : (i[name] = Number(el.value));
  else if (i && name === "goal") el.value ? (i.goal = el.value) : delete i.goal;
  else if (i && name === "extra") el.checked ? (i.extra = true) : delete i.extra;
  else if (i && name === "form") {
    const all = formsOf(i.skill), now = all.filter((f) => (f === el.value ? el.checked : !i.forms || i.forms.includes(f)));
    if (!now.length) ctx.toast("Gardez au moins une façon de répondre.");
    else if (now.length === all.length) delete i.forms;
    else i.forms = now;
  }
  ctx.render();
  ctx.focus(el.id ? "#" + el.id : `[data-prog="${name}"]${el.dataset.id ? `[data-id="${el.dataset.id}"]` : ""}${["form", "access"].includes(name) ? `[value="${el.value}"]` : ""}`);
  return true;
}
export function programSubmit(ctx, form) {
  const { state } = ctx, now = Date.now(), data = new FormData(form);
  if (form.id === "prog-exam") {
    const problem = saveExam(state, { ...ui.exam, title: data.get("title"), date: data.get("date") }, now);
    if (problem) return ctx.toast(problem);
    ui.exam = blankUi().exam;
    ctx.persist();
    ctx.toast("L’évaluation est notée. Luna en tiendra compte.");
    return ctx.render();
  }
  const d = ui.draft, fixed = data.get("how") === "fixed";
  const problem = saveTemplate(state, { name: data.get("name"), icon: "⭐", minutes: d.minutes, access: d.access, first: d.first, free: d.free, ...(fixed ? { items: d.items.map(({ why, ...x }) => x) } : { mix: d.recipe?.mix?.fields?.length || d.recipe?.mix?.style ? d.recipe.mix : { fields: [...new Set(d.items.map(fieldOf))] } }) }, now);
  if (problem) return ctx.toast(problem);
  ui.keep = false;
  ctx.persist();
  ctx.toast("Modèle gardé, dans « Modèles et répétitions ».");
  ctx.render();
}
