// La mémoire pédagogique de Luna. Tout se recalcule à partir des réponses enregistrées ; on ne garde dans la sauvegarde
// que ce que le compagnon a appris (« pal »), pour que son souvenir survive à un historique raccourci.
import { families, ids, exampleOf, canon } from "./pal-families.js";
import { solo } from "./examples.js";
import { CHECK_AFTER, homeworkList } from "./notebook.js";
import { blocking } from "./imposed.js";
import { friendName, growth } from "./village.js";
export const DAY = 864e5;
// Les essais récents d'une difficulté : assez pour voir une erreur revenir, assez peu pour oublier les vieilles hésitations.
const RECENT = 12, WINDOW = 45 * DAY;
const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const dayOf = (t) => new Date(t).setHours(0, 0, 0, 0);
const produced = (e) => ["production", "transfer"].includes(e.dimension);

export const pages = (state) => state.pal?.pages ?? [];
export const pageOf = (state, id) => pages(state).find((p) => p.skill === id);

// Toutes les réponses liées à une difficulté, sans doublon de synchronisation, avec leur exemple.
export function tries(state, id) {
  const seen = new Set(), out = [];
  for (const e of state.history) {
    const key = exampleOf(id, e);
    if (!key) continue;
    const twin = `${e.at}|${e.skill}|${key}|${e.correct}`;
    if (!seen.has(twin)) (seen.add(twin), out.push({ e, key }));
  }
  return out.sort((a, b) => a.e.at - b.e.at);
}
export const seenKeys = (state, id) => new Set([...tries(state, id).map((t) => t.key), ...(pageOf(state, id) ? [canon(id, pageOf(state, id).ex)] : [])]);
const distinct = (list) => new Set(list.map((t) => t.key)).size;

// Les faits, comptés : jamais une conclusion tirée d'un seul échec, d'une pause, du temps ou d'un « Je ne sais pas ».
export function facts(state, id, now = Date.now()) {
  const all = tries(state, id).filter((t) => t.e.at <= now + 6e4), list = all.filter((t) => t.e.at >= now - WINDOW).slice(-RECENT), slips = new Map();
  let unclear = 0;
  for (const t of list) {
    if (t.e.correct || t.e.skip) continue;
    const codes = families[id].slips(t.e);
    // Deux explications possibles pour la même réponse : on ne tranche pas.
    if (codes.length !== 1) { if (codes.length) unclear++; continue; }
    const s = slips.get(codes[0]) ?? { code: codes[0], keys: new Set(), last: 0 };
    s.keys.add(t.key);
    s.last = t.e.at;
    slips.set(codes[0], s);
  }
  const twice = [...slips.values()].filter((s) => s.keys.size >= 2 && Object.hasOwn(families[id].codes, s.code)).sort((a, b) => b.last - a.last)[0];
  const after = (at) => list.filter((t) => t.e.at > at && solo(t.e));
  // Deux exemples différents réussis seule depuis : la confusion n'est plus d'actualité.
  const settled = twice ? distinct(after(twice.last)) >= 2 : false;
  const wrote = list.filter((t) => solo(t.e) && produced(t.e)), known = list.filter((t) => solo(t.e) && !produced(t.e));
  return {
    id, tries: list.length, examples: distinct(list),
    confusion: twice ? { code: twice.code, label: families[id].codes[twice.code], count: twice.keys.size, last: twice.last, settled } : null,
    unclear, missed: list.filter((t) => !t.e.correct && !t.e.skip).length, skipped: list.filter((t) => t.e.skip).length, aided: list.filter((t) => t.e.correct && t.e.assisted).length,
    wrote: distinct(wrote), recognised: distinct(known), alone: distinct([...wrote, ...known]),
    since: twice ? distinct(after(twice.last)) : 0,
    taught: state.history.filter((e) => e.teach && e.skill === id).length,
    lastMiss: list.findLast((t) => !t.e.correct && !t.e.skip)?.e.at ?? 0,
  };
}

// Une capacité est confirmée par une réponse écrite, seule, sur un exemple neuf, au moins trois jours après la leçon.
// N'importe quel jeu peut l'apporter : il n'y a pas de second calendrier.
function proof(state, page) {
  const known = new Set([canon(page.skill, page.ex)]);
  for (const { e, key } of tries(state, page.skill)) {
    if (e.at >= page.at + CHECK_AFTER && solo(e) && produced(e) && !e.ease && !known.has(key)) return e.at;
    known.add(key);
  }
  return null;
}
export function settlePal(state) {
  for (const p of pages(state)) if (p.kept === undefined) { const at = proof(state, p); if (at !== null) p.kept = at; }
}
export function learnPage(state, skill, ex, at = Date.now()) {
  if (!Object.hasOwn(families, skill) || state.skills[skill]?.status === "not_seen") return;
  const old = pageOf(state, skill), rest = pages(state).filter((p) => p.skill !== skill);
  state.pal = { ...state.pal, pages: [...rest, { skill, ex, at, ...(old?.kept !== undefined ? { kept: old.kept } : {}) }] };
}
export const dueAt = (page) => page.at + CHECK_AFTER;
export const isDue = (page, now = Date.now()) => Boolean(page) && page.kept === undefined && now >= dueAt(page);

/* Sauvegarde : une page illisible est retirée, jamais toute la progression. */
const time = (x) => Number.isFinite(x) && x >= 0 && x < 8.64e15;
export function cleanPal(raw) {
  if (!raw || typeof raw !== "object") return undefined;
  const seen = new Set(), list = (Array.isArray(raw.pages) ? raw.pages : [])
    .filter((p) => p && typeof p.skill === "string" && Object.hasOwn(families, p.skill) && !seen.has(p.skill) && time(p.at) && typeof p.ex === "string" && families[p.skill].make(p.ex) && seen.add(p.skill))
    .map((p) => ({ skill: p.skill, ex: p.ex, at: p.at, ...(time(p.kept) ? { kept: p.kept } : {}) }));
  return list.length || time(raw.later) ? { pages: list, ...(time(raw.later) ? { later: raw.later } : {}) } : undefined;
}
// Deux appareils : chaque méthode apprise reste, la leçon la plus récente l'emporte, une capacité confirmée ne se perd jamais.
export function mergePal(out, a, b) {
  const list = new Map();
  for (const p of [...pages(a), ...pages(b)]) {
    const q = list.get(p.skill);
    if (!q) { list.set(p.skill, { ...p }); continue; }
    const last = p.at > q.at || (p.at === q.at && p.ex > q.ex) ? p : q, kept = [p.kept, q.kept].filter((k) => k !== undefined);
    list.set(p.skill, { skill: p.skill, ex: last.ex, at: last.at, ...(kept.length ? { kept: Math.min(...kept) } : {}) });
  }
  const later = Math.max(a.pal?.later ?? 0, b.pal?.later ?? 0);
  delete out.pal;
  if (list.size || later) out.pal = { pages: ids.filter((id) => list.has(id)).map((id) => list.get(id)), ...(later ? { later } : {}) };
  settlePal(out);
}

/* Que proposer ? Une seule chose, et la raison. */
export const open = (state, id) => state.skills[id]?.status !== "not_seen";
export const visited = (state, id) => open(state, id) && (state.skills[id]?.status === "seen" || tries(state, id).length > 0);
export function candidate(state, now = Date.now()) {
  const list = ids.filter((id) => open(state, id));
  const due = pages(state).filter((p) => open(state, p.skill) && isDue(p, now)).sort((a, b) => a.at - b.at)[0];
  if (due) return { id: due.skill, mode: "check", why: "due" };
  // Une leçon par jour suffit : le compagnon digère.
  if (pages(state).some((p) => dayOf(p.at) === dayOf(now))) return null;
  const all = list.filter((id) => visited(state, id)).map((id) => facts(state, id, now)), waiting = (f) => { const p = pageOf(state, f.id); return p && p.at > f.lastMiss; };
  const slip = all.filter((f) => f.confusion && !f.confusion.settled && !waiting(f)).sort((a, b) => b.confusion.last - a.confusion.last)[0];
  if (slip) return { id: slip.id, mode: "lesson", why: "confusion", code: slip.confusion.code };
  const free = (id) => !pageOf(state, id);
  const good = all.filter((f) => free(f.id) && f.alone >= 2).sort((a, b) => b.alone - a.alone)[0];
  if (good) return { id: good.id, mode: "lesson", why: "strengthen" };
  const next = list.find((id) => free(id) && state.skills[id].status === "seen") ?? (!all.length && !pages(state).length ? list.find((id) => id === "number") : undefined);
  return next ? { id: next, mode: "lesson", why: "new" } : null;
}
// Ce qui passe avant : la partie commencée, la révision imposée, les devoirs, et « Plus tard ».
export function waiting(state, now = Date.now()) {
  if (blocking(state, now).length) return "imposed";
  if (state.session && !(state.session.index >= state.session.queue?.length)) return "session";
  if (state.activity) return "activity";
  if (homeworkList(state).some((h) => !h.done)) return "homework";
  return (state.pal?.later ?? 0) > now ? "later" : "";
}
export const proposal = (state, now = Date.now()) => (waiting(state, now) ? null : candidate(state, now));
export function postpone(state, days, now = Date.now()) {
  const d = new Date(dayOf(now));
  d.setDate(d.getDate() + days);
  state.pal = { pages: [], ...state.pal, later: d.getTime() };
}
export const hatched = (state) => Boolean(state.village && growth(state.village));
// Tant que l'œuf n'a pas éclos, Luna tient la copie et l'œuf écoute.
export const pupil = (state) => (hatched(state) ? friendName(state.village) : "Luna");
export function invitation(state, now = Date.now()) {
  const c = proposal(state, now);
  if (!c) return null;
  const f = families[c.id], name = pupil(state), egg = !hatched(state), attr = `data-id="pal" data-f="${c.id}"${c.code ? ` data-code="${c.code}"` : ""}`;
  const say = c.mode === "check" ? "J’ai un petit problème pour toi. Tu veux chercher toute seule ?" : egg ? `J’ai besoin de toi ${f.needMe}. Tu veux me montrer ?` : `${name} a besoin de toi ${f.need}. Tu veux lui montrer ?`;
  return { kind: "pal", why: c.why, icon: c.mode === "check" ? "🌟" : "🐾", say: esc(say), title: c.mode === "check" ? "Un problème tout neuf" : f.title, cta: c.mode === "check" ? "Je cherche" : egg ? "Je te montre" : "Je lui montre", action: "act-open", attr };
}

/* La carte du parent : les faits, le prochain contrôle, deux minutes à deux. */
const n = (k, one, many = one + "s") => `${k} ${k > 1 ? many : one}`;
const date = (t) => new Date(t).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
const WAIT = { imposed: "Le thème imposé passe d’abord.", session: "La mission commencée passe d’abord.", activity: "Le jeu en pause passe d’abord.", homework: "Les devoirs passent d’abord." };
export function explain(state, now = Date.now()) {
  const c = candidate(state, now), later = pages(state).filter((p) => p.kept === undefined && open(state, p.skill)).sort((a, b) => a.at - b.at)[0], id = c?.id ?? later?.skill;
  if (!id) return null;
  const f = families[id], x = facts(state, id, now), page = pageOf(state, id), lines = [];
  if (!x.tries) lines.push("Aucune réponse récente sur cette leçon : Luna propose une découverte guidée, sans supposer de difficulté.");
  else {
    lines.push(`Sur ${n(x.examples, "exemple différent", "exemples différents")} (${f.plural}) : ${n(x.wrote, "réussite écrite sans aide", "réussites écrites sans aide")}${x.recognised ? `, ${n(x.recognised, "bonne réponse choisie sans aide", "bonnes réponses choisies sans aide")} parmi plusieurs` : ""}${x.aided ? `, ${n(x.aided, "réussite")} avec aide` : ""}${x.missed ? `, ${n(x.missed, "erreur")}` : ""}${x.skipped ? `, ${x.skipped} « Je ne sais pas »` : ""}.`);
    if (x.confusion) lines.push(`La même erreur sur ${x.confusion.count} exemples différents : elle ${x.confusion.label}.${x.since ? ` Depuis, ${n(x.since, "nouvel exemple réussi", "nouveaux exemples réussis")} sans aide.` : ""}`);
    else if (x.missed) lines.push(x.unclear ? "Les erreurs peuvent s’expliquer de plusieurs façons : Luna propose une révision générale." : "Aucune erreur ne se répète : pas de difficulté à en conclure.");
  }
  if (page) lines.push(`Leçon donnée au compagnon le ${date(page.at)}, avec l’aide de Luna.${page.kept !== undefined ? ` Méthode retrouvée seule le ${date(page.kept)}.` : ""}`);
  const next = page && page.kept === undefined ? (isDue(page, now) ? "Prochain contrôle : maintenant, sur un exemple neuf et sans méthode affichée." : `Prochain contrôle : à partir du ${date(dueAt(page))}, sur un exemple neuf.`) : c ? "Prochain contrôle : trois jours après la leçon, sur un exemple neuf." : "";
  const w = waiting(state, now), hold = w === "later" ? `Reporté au ${date(state.pal.later)}.` : c && w ? WAIT[w] : "";
  return { id, title: f.method, lines, next, two: f.two, hold, active: Boolean(c), confirmed: pages(state).filter((p) => p.kept !== undefined).map((p) => families[p.skill].method) };
}
export function whyCard(state, now = Date.now()) {
  const x = explain(state, now);
  if (!x) return "";
  return `<section class="panel pal-why"><p class="eyebrow">${esc(x.title)}</p><h2>Pourquoi Luna propose ça ?</h2>${x.lines.map((l) => `<p>${esc(l)}</p>`).join("")}<p><strong>${esc(x.next)}</strong></p><p><strong>Deux minutes ensemble :</strong> ${esc(x.two)}</p>${x.confirmed.length ? `<p>🌟 Retrouvé seule après trois jours ou plus : ${esc(x.confirmed.join(", "))}.</p>` : ""}${x.hold ? `<p class="sub">${esc(x.hold)}</p>` : ""}${x.active && !x.hold.startsWith("Reporté") ? '<button data-action="pal-postpone">Reporter de trois jours</button>' : ""}</section>`;
}
