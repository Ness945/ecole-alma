// Écrans du bilan, des points faibles et du rapport parent. Les textes parlent d'« à découvrir »,
// jamais d'échec : la carte n'est pas une note.
import { skills } from "./content.js";
import {
  assessmentBatches,
  assessmentProgress,
  mapStatus,
  sureness,
  SURENESS,
  MAP_LABELS,
  weakScores,
  weakQueue,
  fluency,
  FLUENCY_LABELS,
  tierFor,
  TIERED,
  weeklyReport,
  skillName,
} from "./evaluation.js";
import { generalQueue, personalizedQueue, conjugationQueue, levelOf, tierLabel, PERSONS, PRESENT } from "./progression.js";

const esc = (x) => String(x ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const btn = (label, action, cls = "", extra = "") => `<button data-action="${action}" class="${cls}" ${extra}>${label}</button>`;
const pct = (x) => `${Math.round(x * 100)} %`;

export function conjugationTeaser(state) {
  if (state.session || !conjugationQueue(state).length) return "";
  return `<section class="bilan-teaser"><div><p class="eyebrow">Le présent · 8 défis</p>
    <h3>Je, tu, il ou elle, ils ou elles</h3><p>Choisis la bonne forme, puis écris le verbe dans une phrase.</p></div>
    ${btn("Je conjugue au présent →", "conjugation-start", "primary")}</section>`;
}

function nextPractice(state) {
  const ids = [...new Set(personalizedQueue(state))];
  if (!ids.length) return "";
  return `<div class="next-practice"><h3>Ta prochaine mission</h3>
    <ul>${ids.map((id) => `<li><strong>${esc(skillName(id))}</strong> · ${tierLabel(id, tierFor(state, id))}</li>`).join("")}</ul>
    ${btn("Ma mission personnalisée →", "personal-start", "primary")} <small>6 défis</small></div>`;
}

function placementReport(state) {
  const { at, results } = state.placement;
  const ids = [...new Set(results.map((r) => r.skill))];
  const solo = (rows) => rows.filter((r) => r.result === "auto").length;
  const row = (id) => {
    const attempts = results.filter((r) => r.skill === id);
    const active = state.skills[id].status === "seen";
    return `<li><div><strong>${esc(skillName(id))}</strong><small>${active ? tierLabel(id, tierFor(state, id)) : "Hors des missions automatiques"}</small></div>
      <span>${solo(attempts)}/${attempts.length}</span></li>`;
  };
  const group = (name, keys) => keys.length ? `<div><h3>${name}</h3><ul>${keys.map(row).join("")}</ul></div>` : "";
  const french = (id) => PRESENT.includes(id) || id === "reading";
  const persons = PERSONS.map((label, person) => {
    const rows = results.filter((r) => r.person === person);
    return rows.length ? `<span class="bilan-chip"><strong>${label}</strong> · ${solo(rows)}/${rows.length}</span>` : "";
  }).join("");
  return `<div class="placement-report"><p>Bilan du ${new Date(at).toLocaleDateString("fr-FR")} · ${results.length} défis</p>
    <p>Les nombres indiquent les réponses justes sans aide pendant le bilan. Sous chaque notion figure le niveau des prochains exercices. Il évolue au fil des missions.</p>
    <div class="placement-columns">${group("Mathématiques", ids.filter((id) => !french(id)))}${group("Français", ids.filter(french))}</div>
    ${persons ? `<h3>Le présent par personne</h3><div class="bilan-chips">${persons}</div>` : ""}
    <p class="sub">Luna repart du dernier niveau réussi sans aide pour chaque notion. Si aucune réponse n’a été trouvée seule, elle propose une étape plus simple. Ces quelques essais donnent un point de départ à confirmer en s’entraînant.</p></div>`;
}

function generalPanel(state, parent = false) {
  const queue = generalQueue(state);
  const active = state.session;
  const last = state.placement;
  const action = active
    ? btn(active.mode === "general" ? "Reprendre le bilan →" : "Reprendre ma mission →", "resume", "secondary")
    : queue.length ? btn(last ? "Refaire le bilan général" : "Commencer le bilan général →", "general-start", last ? "secondary" : "primary")
    : "<p>Les notions du bilan sont toutes indiquées comme non abordées dans l’espace parent.</p>";
  return `<section class="panel general-panel">
    <p class="eyebrow">CE1 · Maths et français</p>
    <h2>${parent ? "Bilan général" : "Mon bilan général"}</h2>
    ${last ? (parent ? placementReport(state) : `<details><summary>Voir mes résultats et mes niveaux</summary>${placementReport(state)}</details>`)
      : `<p>Les questions changent selon tes réponses. À la fin, Luna choisit les prochains exercices pour toi.</p>
        <div class="placement-path">${[["🔢", "Nombres et calculs", ["addition", "subtract", "neighbors"]], ["✍️", "Conjugaison", PRESENT], ["🌱", "Problèmes", ["problem"]], ["📖", "Lecture", ["reading"]]]
          .filter(([, , keys]) => keys.some((id) => queue.includes(id)))
          .map(([icon, label]) => `<span><b aria-hidden="true">${icon}</b>${label}</span>`).join("")}</div>`}
    ${!active && last && !parent ? nextPractice(state) : ""}
    <div class="row">${action}
      ${active ? `<small>${active.mode === "general" ? `Défi ${Math.min(active.index + 1, active.queue.length)} sur ${active.queue.length}` : "Une mission est en cours. Termine-la ou range-la avant de commencer le bilan."}</small>`
        : queue.length ? `<small>${queue.length} défis · Tu peux faire une pause et reprendre plus tard.</small>` : ""}</div>
    ${parent ? '<p class="sub">Les notions marquées « Pas encore abordé » sont écartées. Le bilan ne modifie ni les dates de révision ni les preuves de maîtrise.</p>' : ""}
  </section>`;
}

export function generalFinish(state) {
  return `<section class="panel general-panel"><p class="eyebrow">Bravo, tu as terminé !</p>
    <h2>Tes exercices sont prêts</h2><p>Luna a choisi la difficulté de chaque exercice d’après tes réponses.</p>
    ${nextPractice(state)}
    <p>⭐ ${state.session.queue.length} étoiles d’aventure · 🌱 2 graines · 🪙 10 pièces</p>
    <div class="row">${btn("Voir mon bilan", "bilan-back", "secondary")}${btn("Retour au menu principal", "finish-home", "quiet")}</div></section>`;
}

// Page enfant : le bilan par séries + la mission « points faibles ».
export function bilanView(state) {
  const batches = assessmentBatches(),
    prog = assessmentProgress(state),
    weak = weakQueue(state).length;
  const sets = batches
    .map((b) => {
      const done = b.skills.filter((id) => state.assessment?.[id]).length;
      return `<article class="course-card bilan-set"><span class="course-tag">${done === b.skills.length ? "Terminé" : done ? `${done}/${b.skills.length}` : "À faire"}</span><h3>${esc(b.subject)}${b.parts > 1 ? ` · partie ${b.part}` : ""}</h3><p>${b.skills.length} petites questions, une par pouvoir. Pas de note : c’est pour que Luna te propose les bonnes missions.</p><div class="bilan-chips">${b.skills
        .map((id) => {
          const [ic, label] = MAP_LABELS[mapStatus(state, id)];
          return `<span class="bilan-chip map-${mapStatus(state, id)}" title="${esc(label)}">${ic} ${esc(skillName(id))}</span>`;
        })
        .join("")}</div>${state.session ? btn("Reprendre ma mission", "resume", "secondary") : btn(done === b.skills.length ? "Refaire ce bilan" : "Commencer →", "bilan-start", "secondary", `data-batch="${b.id}"`)}</article>`;
    })
    .join("");
  return generalPanel(state) + `<section class="panel bilan-intro"><p class="eyebrow">🦄 Les bilans par matière</p><h2>Où en es-tu vraiment ?</h2><p>Une petite question pour chaque pouvoir, par séries de 8 environ. Tu peux en faire une aujourd’hui, une autre demain. « Je ne sais pas » est une bonne réponse : ça aide Luna à te proposer les bons défis.</p><p class="sub">${prog.done} pouvoirs explorés sur ${prog.total}.</p><div class="legend">${Object.entries(MAP_LABELS)
    .map(([k, [ic, label]]) => `<span class="bilan-chip map-${k}">${ic} ${label}</span>`)
    .join("")}</div>${weak ? `<div class="notice weak-note">${btn("🎯 Ma mission « points à renforcer »", "weak-start", "primary")}<small>6 défis sur ce qui demande encore un peu d’entraînement.</small></div>` : ""}</section><div class="course-grid">${sets}</div>${btn("← Toutes les missions", "missions", "quiet")}`;
}
// Fin d'une série de bilan : la carte des résultats, en douceur.
export function bilanFinish(state, session) {
  const ids = [...new Set(session.queue)];
  const rows = ids
    .map((id) => {
      const st = mapStatus(state, id),
        [ic, label] = MAP_LABELS[st];
      return `<li class="map-${st}">${ic} <strong>${esc(skillName(id))}</strong> — ${label}${st === "low" || st === "mid" ? ` ${btn("Voir la leçon", "lesson", "small quiet", `data-id="${id}"`)}` : ""}</li>`;
    })
    .join("");
  return `<section class="panel celebration"><div class="emoji">🗺️</div><h2>Ta carte est prête</h2><p>Luna a dessiné ta carte. « À confirmer » : une seule question ne suffit pas, elle t’en reposera une autre un autre jour. Les pouvoirs « à découvrir » ne sont pas des échecs : ce sont tes prochaines aventures.</p><ul class="bilan-result">${rows}</ul><p>⭐ ${session.queue.length} étoiles d’aventure · 🌱 2 graines · 🪙 10 pièces</p><p>${btn("Retour au bilan", "bilan-back", "primary")} ${btn("Retour au menu principal", "finish-home", "secondary")} ${btn("Planter mes graines", "finish", "quiet")}</p></section>`;
}
// Petite carte d'invitation sur la page des missions.
export function bilanTeaser(state) {
  const prog = assessmentProgress(state),
    weak = weakQueue(state).length;
  return `<section class="bilan-teaser"><div><p class="eyebrow">🦄 Luna t’aide à choisir</p><h3>Bilan général et bilans par matière</h3><p>${prog.done ? `${prog.done} pouvoirs explorés sur ${prog.total}.` : "Découvre les exercices qui te conviennent."}</p></div><div>${btn(prog.done ? "Ouvrir ma carte →" : "Faire le bilan →", "bilan", "secondary")} ${weak && !state.session ? btn("🎯 Points à renforcer", "weak-start", "primary") : ""}</div></section>`;
}

// ───────── Espace parent ─────────
const fmtMin = (ms) => (ms < 60000 ? `${Math.max(1, Math.round(ms / 1000))} s` : `${Math.round(ms / 60000)} min`);
function delta(cur, prev) {
  if (cur === null || prev === null) return "";
  const d = Math.round((cur - prev) * 100);
  return d === 0 ? " (stable)" : d > 0 ? ` (+${d} points)` : ` (${d} points)`;
}
export function weeklyReportView(state, now = Date.now()) {
  const r = weeklyReport(state, now);
  if (!r.cur.answered) return `<section class="panel week-report"><p class="eyebrow">Rapport de la semaine</p><h2>Pas encore de défis cette semaine.</h2><p>Une mission de 5 défis suffit pour recommencer doucement.</p></section>`;
  const li = (items, f) => (items.length ? `<ul>${items.map((x) => `<li>${f(x)}</li>`).join("")}</ul>` : "<p class=\"muted\">Rien de particulier cette semaine.</p>");
  return `<section class="panel week-report" id="week-report"><p class="eyebrow">Rapport de la semaine</p><h2>${r.cur.answered} défis sur ${r.cur.days} jour${r.cur.days > 1 ? "s" : ""}, ${pct(r.cur.rate)} réussis sans aide${delta(r.cur.rate, r.prev.rate)}</h2><p>${r.cur.missions} mission${r.cur.missions > 1 ? "s" : ""}${r.cur.ms ? ` · environ ${fmtMin(r.cur.ms)} de travail` : ""}${r.prev.answered ? ` · semaine précédente : ${r.prev.answered} défis, ${pct(r.prev.rate)}` : ""}.</p>
<div class="week-cols"><div><h3>🌷 Trois forces</h3>${li(r.strengths, (x) => `<strong>${esc(skillName(x.id))}</strong> — ${x.solo}/${x.tries} sans aide`)}${r.progress.length ? `<h4>📈 En progrès</h4>${li(r.progress, (x) => esc(skillName(x.id)))}` : ""}</div>
<div><h3>🌱 À renforcer</h3>${li(r.weak, (w) => `<strong>${esc(skillName(w.id))}</strong>${w.reasons.length ? ` — ${esc(w.reasons.slice(0, 2).join(", "))}` : ""}`)}</div></div>
<h3>🏠 À faire à la maison (5 minutes, sans écran)</h3>${li(r.home, (h) => `<strong>${esc(skillName(h.id))}</strong> : ${esc(h.tip)}`)}</section>`;
}
export function mapParentView(state) {
  const prog = assessmentProgress(state);
  const subjects = [...new Set(skills.map((s) => s.subject))];
  return `<section class="panel map-report"><p class="eyebrow">Carte des petits pouvoirs</p><h2>${prog.done ? `${prog.done} pouvoirs explorés au bilan sur ${prog.total}` : "Les bilans par matière restent à faire"}</h2><p>🌷 acquis · 🌿 à consolider · 🔎 à confirmer · 🌱 à découvrir ou revoir · ◻︎ pas encore vu.</p><p><strong>Acquis</strong> demande des réussites sans aide sur des exemples différents, trois jours au moins, avec un rappel réussi trois jours plus tard. Une seule bonne réponse, ou une seule erreur, reste <strong>à confirmer</strong>.</p><p class="sub">Les points indiquent la confiance dans nos observations, pas le niveau : ●○○○ très faible (1 ou 2 essais), ●●○○ faible, ●●●○ moyenne, ●●●● forte (7 essais variés ou plus, sur trois jours).</p>${subjects
    .map(
      (sub) =>
        `<h3>${esc(sub)}</h3><div class="bilan-chips">${skills
          .filter((s) => s.subject === sub)
          .map((s) => {
            const st = mapStatus(state, s.id),
              [ic, label] = MAP_LABELS[st],
              sure = sureness(state, s.id);
            return `<span class="bilan-chip map-${st}" title="${esc(`${label} · confiance ${SURENESS[sure.level].toLowerCase()}`)}">${ic} ${esc(s.name)}${sure.level ? `<span class="sr-only"> : ${esc(label)}, confiance ${SURENESS[sure.level].toLowerCase()}</span><span class="sure" aria-hidden="true">${"●".repeat(sure.level)}${"○".repeat(4 - sure.level)}</span>` : ""}</span>`;
          })
          .join("")}</div>`,
    )
    .join("")}${prog.done ? "" : btn("Lancer le bilan avec elle", "bilan", "secondary")}</section>`;
}
export function fluencyView(state) {
  const rows = skills
    .map((s) => ({ s, f: fluency(state, s.id), tier: TIERED.has(s.id) ? tierFor(state, s.id) : null }))
    .filter((x) => x.f || (x.tier !== null && state.history.some((e) => e.skill === x.s.id)));
  if (!rows.length) return "";
  return `<section class="panel fluency-report"><p class="eyebrow">Rapidité et difficulté</p><h2>Ce qui devient automatique</h2><p class="sub">Le temps est mesuré sans que l’enfant voie de chrono. Une réponse juste mais lente signale une notion pas encore automatique, pas une erreur. Quatre réussites sans aide sur cinq ouvrent un essai au palier supérieur. Deux réussites sur trois, un autre jour, le confirment. Le palier ne redescend qu’après trois erreurs sur quatre, réparties sur deux jours. Après deux erreurs de suite, l’exercice suivant est seulement allégé.</p><div class="follow-table">${rows
    .map(({ s, f, tier }) => {
      const [ic, label] = f ? FLUENCY_LABELS[f.level] : ["…", "Peu de données"];
      return `<div class="follow-row"><span class="follow-name">${esc(s.name)}</span><span class="chip ${f?.level === "slow" ? "warn" : f?.level === "auto" ? "good" : "mid"}">${ic} ${label}</span><small>${f ? `${f.median.toFixed(1).replace(".", ",")} s en médiane` : ""}${tier !== null ? `${f ? " · " : ""}palier ${tierLabel(s.id, tier)}${levelOf(state, s.id).trial ? ` · essai ouvert : ${tierLabel(s.id, levelOf(state, s.id).trial.tier)}` : ""}` : ""}</small></div>`;
    })
    .join("")}</div></section>`;
}
export function evaluationParentView(state, now = Date.now()) {
  return generalPanel(state, true) + weeklyReportView(state, now) + mapParentView(state) + fluencyView(state);
}
export { weakScores };
