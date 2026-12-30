// Le bilan d'une journée, pour le parent : uniquement des faits comptés dans ses réponses.
import { mastered } from "./core.js";
import { difficulty } from "./revision.js";
import { dayOf, entriesOf, missions, nameOf, required, wordEntries } from "./program.js";
const solo = (e) => e.correct && !e.assisted && !e.skip;
export function report(state, day, now = Date.now()) {
  const d = dayOf(state, day);
  if (!d) return null;
  const all = missions(state, day), must = required(all), es = entriesOf(state, day), words = all.filter((i) => i.kind === "words").flatMap((i) => wordEntries(state, day, i));
  const alone = es.filter(solo).length + words.filter((w) => w.ok).length, aided = es.filter((e) => e.correct && !solo(e)).length + words.filter((w) => !w.ok && !w.skip).length, tries = es.length + words.length;
  // Dictée : un mot écrit après une aide ou une correction compte « avec aide » ; seul un mot passé reste à revoir.
  // Une erreur « restante » : le dernier essai du jour sur cette notion n'est pas réussi.
  const last = new Map();
  for (const e of es) last.set(e.skill, e);
  const open = [...last.values()].filter((e) => !e.correct).map((e) => e.skill), lost = words.filter((w, k) => w.skip && !words.slice(k + 1).some((x) => x.word === w.word && !x.skip)).map((w) => w.word);
  // Temps de réponse mesuré ; une réponse très lente, non chronométrée, compte pour une minute ; un mot de dictée pour quarante secondes.
  const ms = es.reduce((n, e) => n + (Number.isFinite(e.ms) ? e.ms : 6e4) + 8000, 0) + words.length * 4e4;
  const share = must.length ? must.reduce((n, i) => n + (i.done ? 1 : i.count / Math.max(1, i.total)), 0) / must.length : 0;
  return { all, must, done: must.filter((i) => i.done).length, extra: all.filter((i) => i.extra && !must.includes(i) && i.done).length, aside: all.filter((i) => i.aside), hard: all.filter((i) => i.hard && !i.aside), left: must.filter((i) => !i.done), alone, aided, tries, open, lost: [...new Set(lost)], minutes: Math.round(ms / 6e4), pct: Math.round(share * 100), started: tries > 0 || must.some((i) => i.done), ...advice(state, day, es, now) };
}
// Deux constats au plus, et une suite possible. En dessous de trois réponses sur une notion, on ne conclut pas.
function advice(state, day, es, now) {
  const rows = [...new Set(es.map((e) => e.skill))].map((id) => {
    const mine = es.filter((e) => e.skill === id), slip = difficulty(state.history, id, now);
    return { id, tries: mine.length, alone: mine.filter(solo).length, missed: mine.filter((e) => !e.correct).length, slip };
  });
  const good = rows.filter((r) => r.tries >= 3 && r.alone / r.tries >= 0.75 && !r.slip).sort((a, b) => b.alone - a.alone)[0] ?? null;
  const hard = rows.filter((r) => r.id !== good?.id && r.missed && (r.missed >= 2 || r.slip || r.tries < 3)).sort((a, b) => b.missed - a.missed)[0] ?? null;
  return { good, hard };
}
const quote = (id) => `« ${nameOf(id)} »`;
export function adviceText(state, r) {
  const out = [];
  if (r.good) out.push(mastered(state.skills[r.good.id], r.good.id) ? `Elle maîtrise ${quote(r.good.id)}.` : `Elle réussit bien ${quote(r.good.id)} : ${r.good.alone} sans aide sur ${r.good.tries}.`);
  if (r.hard) out.push(`Elle hésite encore sur ${quote(r.hard.id)}${r.hard.slip ? ` (${r.hard.slip.label.toLowerCase()})` : ""}. Je vous propose de reprendre cette notion demain, avec trois exercices différents.`);
  else if (r.aside.length) out.push("Une mission était trop difficile aujourd’hui. Elle peut revenir un autre jour, plus courte.");
  else if (r.good) out.push("Rien à reprendre de particulier pour demain.");
  if (!out.length) return r.tries ? "Il faut encore quelques réponses pour dire ce qui va bien ou ce qui coince." : "Le conseil arrivera après ses premières réponses.";
  return out.join(" ");
}
