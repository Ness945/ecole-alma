// Le résumé du parent : aujourd'hui, une réussite, une difficulté, une activité de cinq minutes. Uniquement des faits comptés.
import { skills } from "./content.js";
import { DAY } from "./core.js";
import { recurringErrors, tipFor } from "./followup.js";
import { homeworkList } from "./notebook.js";
import { whyCard } from "./luna-memory.js";
import { pending } from "./imposed.js";
const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const nameOf = (id) => skills.find((s) => s.id === id)?.name ?? id;
const solo = (e) => e.correct && !e.assisted && !e.skip;
const count = (n, one, many = one + "s") => `${n} ${n > 1 ? many : one}`;
const tally = (list) => ({ tries: list.length, solo: list.filter(solo).length, aided: list.filter((e) => e.correct && !solo(e)).length, distinct: new Set(list.filter(solo).map((e) => e.fingerprint)).size });
export function digest(state, now = Date.now()) {
  const midnight = new Date(now).setHours(0, 0, 0, 0),
    today = tally(state.history.filter((e) => e.at >= midnight && !e.teach)),
    ms = state.history.filter((e) => e.at >= midnight && Number.isFinite(e.ms)).reduce((n, e) => n + e.ms, 0),
    recent = state.history.filter((e) => e.at >= now - 14 * DAY && !e.teach),
    open = (id) => state.skills[id]?.status === "seen",
    rows = [...new Set(recent.map((e) => e.skill))].filter(open).map((id) => ({ id, ...tally(recent.filter((e) => e.skill === id)), last: recent.findLast((e) => e.skill === id) }));
  // Trois exemples différents réussis seule, et une majorité nette : en dessous, on ne conclut pas.
  const win = rows.filter((r) => r.distinct >= 3 && r.solo / r.tries >= 0.75).sort((a, b) => b.last.at - a.last.at)[0] ?? null;
  const errors = recurringErrors(state, now, 14).filter((r) => open(r.skill));
  // Une difficulté qui revient : la même erreur au moins deux fois, ou moins d'une réussite sur deux après quatre essais.
  const hard = rows
    .map((r) => ({ ...r, missed: r.tries - r.solo - r.aided, error: errors.find((x) => x.skill === r.id && !["help", "other", "empty"].includes(x.code)) ?? null }))
    .filter((r) => r.id !== win?.id && (r.error || (r.tries >= 4 && r.solo / r.tries < 0.5)) && !(r.tries >= 4 && r.solo / r.tries >= 0.8))
    .sort((a, b) => b.missed - a.missed)[0] ?? null;
  return { today: { ...today, minutes: Math.round(ms / 60000) }, win, hard, enough: recent.length >= 5 };
}
export function digestPanel(state, now = Date.now()) {
  const { today, win, hard, enough } = digest(state, now),
    facts = (r) => `${count(r.solo, "réussite")} sans aide${r.aided ? `, ${r.aided} avec aide` : ""}, sur ${count(r.tries, "essai")} en deux semaines`;
  const day = today.tries
    ? `<strong>Aujourd’hui :</strong> ${count(today.tries, "défi")}, dont ${count(today.solo, "réussi")} sans aide${today.aided ? ` et ${today.aided} avec aide` : ""}${today.minutes ? `, en ${count(today.minutes, "minute")} environ` : ""}.`
    : "<strong>Aujourd’hui :</strong> pas encore de défi.";
  if (!enough)
    return `<section class="panel digest"><h2>En bref</h2><p>${day}</p><p>Il n’y a pas encore assez de réponses récentes pour dire ce qui va bien ou ce qui coince. Une mission de cinq à huit défis suffit pour commencer.</p></section>${whyCard(state, now)}`;
  const planned = hard && (homeworkList(state).some((h) => h.skill === hard.id && !h.done) || pending(state).some((i) => i.skills.includes(hard.id)));
  return `<section class="panel digest"><h2>En bref</h2><p>${day}</p><div class="digest-cards"><article><h3>🌷 Une réussite récente</h3>${
    win ? `<p><strong>${esc(nameOf(win.id))}</strong><br>${facts(win)}.</p>` : "<p>Pas encore trois exemples différents réussis seule sur une même leçon.</p>"
  }</article><article><h3>🌱 Ce qui revient</h3>${
    hard ? `<p><strong>${esc(nameOf(hard.id))}</strong><br>${facts(hard)}.${hard.error ? `<br>${esc(hard.error.label)} (${hard.error.count} fois).` : ""}</p>` : "<p>Aucune difficulté ne se répète en ce moment.</p>"
  }</article><article><h3>⏱️ Cinq minutes ensemble</h3>${
    hard
      ? `<p>${esc(tipFor(hard.id))}</p><p class="sub">Utile pour « ${esc(nameOf(hard.id))} » : la même idée, sans l’écran.</p>${planned ? "<p>✓ Cette leçon est déjà dans ses révisions.</p>" : `<button class="primary" data-action="digest-homework" data-id="${hard.id}">En faire son devoir</button>`}`
      : win ? `<p>Demandez-lui de vous expliquer « ${esc(nameOf(win.id))} » comme une maîtresse. Expliquer aide à retenir.</p>` : "<p>Laissez-la choisir une leçon et vous la montrer.</p>"
  }</article></div><p class="sub">Des observations sur ses réponses, pas un jugement. « Avec aide » : elle a demandé un indice ou suivi Luna.</p></section>${whyCard(state, now)}`;
}
