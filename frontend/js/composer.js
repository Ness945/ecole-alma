// « Luna, prépare sa journée » : une proposition calculée ici, sur l'appareil, à partir de ses réponses et de ses devoirs.
// Chaque exercice dit pourquoi il est là. Le parent peut tout changer. Règles : docs/PROGRAMME.md.
import { skills } from "./content.js";
import { DAY, mastered, plan, ready } from "./core.js";
import { look } from "./needs.js";
import { notebook } from "./notebook.js";
import { reviewQueue } from "./extras.js";
import { weakQueue } from "./evaluation.js";
import { scheduled } from "./village.js";
import { daysTo, openTasks } from "./tasks.js";
import { exercise } from "./exercises.js";
import { mathsFormats, mathsVariant } from "./varied-maths.js";
import { frenchFormats, frenchVariant } from "./varied-french.js";
import { BUILTIN, cleanItems, dayOf, defaults, entriesOf, exams, formOf, freshId, hasDay, keyOf, MAX_ITEMS, nameOf, routine, saveDay, shift, templateOf, weekday, wordsFor } from "./program.js";

export const FIELDS = {
  maths: ["🧮", "Maths"], francais: ["✏️", "Français"], lecture: ["📖", "Lecture"], dictee: ["🪄", "Dictée"],
  poesie: ["🪶", "Poésie"], devoirs: ["🎒", "Ses devoirs"], erreurs: ["🧠", "Ses erreurs"], monde: ["🌍", "Monde et anglais"],
};
const READ = new Set(["reading", "clues"]);
const skillOf = (id) => skills.find((s) => s.id === id);
export function fieldOf(i) {
  if (i.kind === "errors") return "erreurs";
  if (i.kind === "words") return "dictee";
  if (i.kind === "task") return "devoirs";
  if (READ.has(i.skill)) return "lecture";
  const sub = skillOf(i.skill)?.subject;
  return sub === "Mathématiques" ? "maths" : sub === "Français" ? "francais" : "monde";
}

// ───────── Le temps : ses propres réponses d'abord, un repère sinon ─────────
const SECS = { reading: 60, clues: 45, problem: 50, problem2: 60, data: 40, add_carry: 45, sub_borrow: 50, sentence: 40, order: 35, duration: 40, cents: 35 };
const START = 25, FEEDBACK = 12;
export function pace(state, id) {
  const base = SECS[id] ?? 22, ms = state.history.filter((e) => e.skill === id && Number.isFinite(e.ms)).slice(-12).map((e) => e.ms / 1000).sort((a, b) => a - b);
  const mid = ms.length ? Math.max(6, Math.min(150, ms[ms.length >> 1])) : base;
  return (mid * ms.length + base * 3) / (ms.length + 3);
}
export function seconds(state, i, tasks = []) {
  if (i.kind === "words") return START + Math.min(i.n, wordsFor(state, i).length) * 50;
  if (i.kind === "task") return tasks.find((t) => t.id === i.task)?.kind === "poem" ? 240 : 420;
  return START + i.n * ((i.kind === "errors" ? 32 : pace(state, i.skill)) + FEEDBACK) * (i.goal === "good" ? 1.25 : 1);
}
export const total = (state, items) => { const t = openTasks(state); return items.reduce((n, i) => n + seconds(state, i, t), 0); };
// Une fourchette, jamais une promesse à la minute.
export function estimate(state, items) {
  if (!items.length) return "";
  const m = total(state, items) / 60, step = m > 12 ? 5 : 2, low = Math.max(step === 5 ? 10 : 1, Math.floor(m / step) * step);
  return `${low} à ${low + step} minutes`;
}

// ───────── Les formats qu'une notion propose vraiment ─────────
const cache = new Map();
import { stations } from "./workshops.js";
export function formsOf(id) {
  if (!cache.has(id)) {
    const out = new Set(), extra = mathsFormats[id] ?? frenchFormats[id] ?? [], gen = mathsFormats[id] ? mathsVariant : frenchVariant;
    for (let n = 1; n <= 24; n++) {
      const seed = n * 7919, opts = { turn: n % 3, level: n % 4, ease: false, tier: 1, oldBank: false };
      const q = [exercise(id, seed, opts.level, opts.turn, false, 1, opts), ...extra.map((v) => gen(id, seed, opts, v))];
      for (const x of q) if (x?.answer) out.add(formOf(x.type));
    }
    if(Object.hasOwn(stations,id))out.add("hands");
    cache.set(id, [...out]);
  }
  return cache.get(id);
}

// ───────── Ce qui mérite d'être proposé, et pourquoi ─────────
const long = (d) => new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }).replace(" 1 ", " 1er ");
const ago = (at, now) => { const n = Math.round((new Date(now).setHours(12, 0, 0, 0) - new Date(at).setHours(12, 0, 0, 0)) / DAY); return n <= 0 ? "aujourd’hui" : n === 1 ? "hier" : `il y a ${n} jours`; };
const COUNT = { reading: 2, clues: 3, problem: 3, problem2: 2, data: 3, sentence: 3, add_carry: 5, sub_borrow: 4 };
// Une notion jamais observée peut être proposée au début, clairement signalée au parent.
const FIRST_STEPS = ["addition", "noun", "subtract", "reading", "number", "plural", "clock"];
export function candidates(state, day, { focus = [], fields = [], style = "" } = {}, now = Date.now(), avoid = []) {
  const at = Math.max(now, +new Date(day + "T12:00:00")), left = (d) => daysTo(d, at), all = new Map();
  const status = (id) => state.skills[id]?.status, last = (id) => state.history.findLast((e) => e.skill === id && !e.teach)?.at ?? 0;
  const add = (c) => { const key = c.skill ?? c.kind + (c.task ?? ""), was = all.get(key); if (!was) all.set(key, c); else { if (c.w > was.w) Object.assign(was, c, { w: was.w }); was.w += Math.max(1, Math.min(c.w, was.w) * 0.35, c.w > was.w ? c.w - was.w : 0); } };
  const skill = (id, w, why, more = {}) => status(id) !== "not_seen" && add({ kind: "skill", skill: id, n: COUNT[id] ?? 4, w, why, ...more });
  for (const id of focus) skill(id, 40, "Vous avez choisi cette notion.");
  const own = scheduled(state, at);
  if (own) skill(own, 24, `Priorité choisie par vous pour ce ${new Date(at).toLocaleDateString("fr-FR", { weekday: "long" })}.`);
  // L'évaluation la plus proche d'abord, de plus en plus fort à l'approche.
  for (const e of exams(state, at)) {
    const n = left(e.date);
    if (n > (style === "exam" ? 30 : 10)) continue;
    for (const id of e.skills) skill(id, (style === "light" ? 0.4 : 1) * ((style === "exam" ? 34 : 20) - n * 0.8 - (mastered(state.skills[id], id) ? 6 : 0)), `Évaluation « ${e.title} » ${n === 0 ? "ce jour-là" : n === 1 ? "le lendemain" : "le " + long(e.date)}.`);
  }
  const midnight = new Date(now).setHours(0, 0, 0, 0), today = day === keyOf(now);
  for (const t of openTasks(state, at)) {
    if (t.aside || t.claimed) continue;
    const w = t.left === null ? 7 : t.late ? 16 : Math.max(5, 22 - t.left * 2.4), why = t.left === null ? "Un devoir sans date." : t.late ? "Un devoir en retard." : `Devoir ${t.left === 0 ? "pour ce jour-là" : "pour le " + long(t.due)}.`;
    if (t.skill) skill(t.skill, w, why, { n: 5 });
    else if (t.kind === "dictation") t.known < t.total && add({ kind: "words", task: t.id, n: Math.min(5, t.total), w: w + (today && t.last >= midnight ? -12 : 0), why: `${why} ${t.total - t.known} mot${t.total - t.known > 1 ? "s" : ""} encore à apprendre.` });
    else add({ kind: "task", task: t.id, n: 1, w: w + (today && t.last >= midnight ? -12 : 0), why, name: t.name, poem: t.kind === "poem" });
  }
  const { pages, checks } = notebook(state, now), fresh = pages.filter((p) => p.at >= now - 21 * DAY);
  // Une seule notion en cause : autant la nommer.
  const several = fresh.length > 1 || (fresh.length && fields.includes("erreurs"));
  if (fresh.length && !several) skill(fresh[0].skill, 15, "Une erreur récente, pas encore refaite sans aide.");
  if (several) add({ kind: "errors", n: Math.min(5, 1 + fresh.length * 2), w: (15 + Math.min(4, fresh.length)) * (style === "light" ? 0.4 : 1), why: `Ses dernières erreurs : ${fresh.slice(0, 3).map((p) => nameOf(p.skill)).join(", ")}.` });
  for (const id of checks.slice(0, 3)) skill(id, 11, "Une ancienne erreur réparée : s’en souvient-elle encore ?", { n: 3 });
  const due = new Set(reviewQueue(state, at, 60));
  for (const { id } of skills) {
    if (status(id) !== "seen") continue;
    const l = look(state, id, now), w = { piege: 17, fragile: 14, oubli: 11, hesite: 9, aisance: 3, decouverte: 5 }[l.why], when = last(id);
    const why = l.why === "piege" ? `Une erreur revient : ${l.slip.label.toLowerCase()}.` : l.why === "fragile" ? "Au moins deux erreurs sur ses quatre derniers essais."
      : due.has(id) ? `Réussie, vue ${ago(when, now)}. Un rappel aide à ne pas l’oublier.` : l.why === "hesite" ? "Réussie, mais avec hésitation." : l.why === "aisance" ? "À l’aise : une mission pour prendre confiance." : when ? `Pas revue depuis ${Math.max(1, Math.round((now - when) / DAY))} jours.` : "Vue en classe, encore jamais essayée ici.";
    const weight = (due.has(id) && !["piege", "fragile"].includes(l.why) ? 11 : w) + (when ? Math.min(3, (now - when) / DAY / 6) : 0);
    if (style === "weak" && !["piege", "fragile", "hesite"].includes(l.why)) skill(id, weight * 0.15, why);
    else if (style === "light") skill(id, l.why === "aisance" || ready(state.skills[id], id) ? 16 : weight * 0.4, why, { n: 3 });
    else if (style === "holiday") skill(id, weight + (due.has(id) || mastered(state.skills[id], id) ? 6 : 0), why, { n: 3 });
    else skill(id, weight, why);
  }
  // Profil neuf ou presque : de petites bases, à vérifier ensemble.
  if ([...all.values()].filter((c) => c.kind === "skill").length < 4) for (const [k, id] of FIRST_STEPS.entries()) if (status(id) === "unknown") skill(id, 2 - k * 0.1, "Pas encore observée : à garder si elle a été vue en classe.", { n: 3 });
  return [...all.values()].map((c) => {
    // Déjà beaucoup travaillée le jour même ou la veille : on laisse respirer, sauf choix du parent.
    const recent = c.skill ? state.history.filter((e) => e.skill === c.skill && e.at >= +new Date(shift(day, -1) + "T00:00:00") && !e.teach).length : 0;
    return { ...c, w: c.w - (c.w < 20 ? Math.min(6, recent * 0.8) : 0) - (avoid.includes(c.skill ?? c.kind) ? 9 : 0) };
  }).sort((a, b) => b.w - a.w || ((a.skill ?? a.kind) < (b.skill ?? b.kind) ? -1 : 1));
}
const SIZE = { 10: 3, 15: 4, 20: 5, 30: 6, 45: 8 };
export function compose(state, { day = keyOf(), minutes = defaults.minutes, mix = {}, now = Date.now(), avoid = [], seenOnly = false } = {}) {
  if (mix.style === "play") return [];
  const wanted = mix.fields?.length ? mix.fields : Object.keys(FIELDS), focus = new Set(mix.focus ?? []);
  const tasks = openTasks(state, now), fields = (c) => (c.poem ? ["poesie", "devoirs"] : c.kind === "words" ? ["dictee", "devoirs"] : [fieldOf(c)]);
  let pool = candidates(state, day, mix, now, avoid).filter((c) => focus.has(c.skill) || fields(c).some((f) => wanted.includes(f)));
  // Matière demandée sans devoir : la dictée a ses propres mots, les erreurs se choisissent au départ de la mission.
  if (mix.fields?.includes("dictee") && !pool.some((c) => c.kind === "words")) pool.push({ kind: "words", n: 5, w: 10, why: "Les mots de l’application : ajoutez ceux de l’école dans « École et devoirs »." });
  if (mix.fields?.includes("erreurs") && !pool.some((c) => c.kind === "errors") && plan(state, 1, now).length) pool.push({ kind: "errors", n: 3, w: 9, why: "Pas d’erreur récente : Luna choisira ce qu’il est temps de revoir." });
  // Une matière demandée sans notion déjà vue : quelques bases, à vérifier.
  for (const f of mix.fields ?? []) if (["maths", "francais", "lecture", "monde"].includes(f) && !pool.some((c) => fields(c).includes(f)))
    for (const s of skills.filter((s) => !s.optional && state.skills[s.id].status === "unknown" && fieldOf({ kind: "skill", skill: s.id }) === f).slice(0, 2)) pool.push({ kind: "skill", skill: s.id, n: 3, w: 3, why: "Pas encore observée : à garder si elle a été vue en classe." });
  // Réserver le temps aux notions déjà vues avant de répartir les minutes.
  if(seenOnly)pool=pool.filter(i=>!i.skill || state.skills[i.skill]?.status==="seen");
  const budget = minutes * 60, max = Math.min(MAX_ITEMS, SIZE[minutes] ?? 5, mix.style === "light" ? 3 : 99), out = [], used = {};
  const secs = (i) => seconds(state, i, tasks), sum = () => out.reduce((n, i) => n + secs(i), 0);
  while (out.length < max && pool.length) {
    // Alterner les matières ; une matière demandée et pas encore servie passe devant.
    const score = (c) => { const f = fieldOf(c); return c.w - (used[f] ?? 0) * 5 - (fieldOf(out.at(-1) ?? { kind: "" }) === f ? 3 : 0) + (mix.fields?.some((x) => fields(c).includes(x) && !used[x]) ? 12 : 0); };
    pool.sort((a, b) => score(b) - score(a));
    let pick = pool.find((c) => sum() + secs(c) <= budget * 1.12);
    if (!pick && !out.length) pick = { ...pool[0], n: Math.min(pool[0].n, 3) };
    if (!pick) break;
    pool = pool.filter((c) => c !== pick && (c.skill ?? c) !== pick.skill);
    for (const f of fields(pick)) used[f] = (used[f] ?? 0) + 1;
    // Déjà dans « Ses erreurs » : la même notion n'a pas besoin d'une deuxième mission.
    if (pick.kind === "errors") { const own = notebook(state, now).pages.slice(0, 3).map((p) => p.skill); pool = pool.filter((c) => !own.includes(c.skill) || c.w >= 20); }
    out.push({ ...pick, id: freshId(out, pick.skill ?? (pick.kind === "errors" ? "erreurs" : pick.kind === "words" ? "mots" : "devoir")) });
  }
  // Le temps restant : une question de plus, à tour de rôle, sans dépasser une petite série.
  for (let again = true; again; ) {
    again = false;
    for (const i of out) if (["skill", "errors"].includes(i.kind) && i.n < (READ.has(i.skill) ? 3 : mix.style === "light" ? 4 : 7) && sum() + secs({ ...i, n: i.n + 1 }) - secs(i) <= budget) { i.n++; again = true; }
  }
  return cleanItems(out);
}
// Une journée prête à enregistrer, à partir d'un modèle ou d'une recette.
export function dayFrom(state, t, { day = keyOf(), now = Date.now(), avoid = [], seenOnly = false } = {}) {
  const play = t.mix?.style === "play", fixed = t.items?.length ? structuredClone(t.items) : null;
  return { access: play ? "libre" : t.access, first: t.first, free: t.free, minutes: t.minutes, items: fixed ?? compose(state, { day, minutes: t.minutes, mix: t.mix ?? {}, now, avoid, seenOnly }), ...(play ? { play: true } : {}), ...(t.id ? { from: t.id } : {}) };
}
// Le jour venu, une journée répétée se prépare seule, avec ses dernières réponses. Un choix du parent n'est jamais remplacé.
export function ensureDay(state, now = Date.now()) {
  const day = keyOf(now);
  if (hasDay(state, day)) return false;
  const t = templateOf(state, routine(state, weekday(day)));
  if (!t) return false;
  const items = dayFrom(state, t, { day, now, seenOnly:true });
  if (!items.items.length && !items.play) return false;
  return !saveDay(state, day, { ...items, by: "auto" }, now);
}
// Toute la semaine d'un coup : seulement les jours encore vides, avec des notions qui tournent.
export function fillWeek(state, days, recipe, now = Date.now()) {
  const avoid = [], done = [];
  for (const day of days) {
    if (day < keyOf(now)) continue;
    const d = dayOf(state, day) ?? (hasDay(state, day) || routine(state, weekday(day)) ? { items: [] } : null);
    if (!d) {
      const next = dayFrom(state, recipe, { day, now, avoid: avoid.slice(-8), seenOnly:true });
      next.items = next.items.filter(i => !i.skill || state.skills[i.skill]?.status==="seen");
      if (!saveDay(state, day, { ...next, by: "parent" }, now)) done.push(day);
    }
    avoid.push(...(dayOf(state, day)?.items ?? []).map((i) => i.skill ?? i.kind));
  }
  return done;
}
// « Ses erreurs » : choisies au moment de jouer, jusqu'à trois notions alternées, sinon ce qu'il est temps de revoir.
export function errorsQueue(state, n, now = Date.now()) {
  const { pages, checks } = notebook(state, now);
  let ids = pages.slice(0, 3).map((p) => p.skill);
  if (!ids.length) ids = checks.slice(0, 3);
  if (!ids.length) ids = reviewQueue(state, now, 3);
  if (!ids.length) ids = [...new Set(weakQueue(state))].slice(0, 3);
  if (!ids.length) ids = [...new Set(plan(state, n, now))].slice(0, 3);
  return ids.length ? Array.from({ length: n }, (_, i) => ids[i % ids.length]) : [];
}
export { BUILTIN, entriesOf };
