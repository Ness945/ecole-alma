// Le programme du jour : ce que le parent prépare, ce qui est fait, et quand les jeux s'ouvrent. Règles : docs/PROGRAMME.md.
// Rien n'est compté à part : une mission porte son nom (« prog:jour:exercice:… ») et tout se relit dans l'historique,
// déjà réuni entre les appareils.
import { skills } from "./content.js";
import { maxTier, TIERED, tierLabel } from "./progression.js";
import { isDate, taskOf } from "./tasks.js";
import { defaultWords, tidy } from "./dictation.js";
import { textKey } from "./poetry.js";

export const ACCESS = {
  libre: { icon: "🟢", name: "Libre", text: "Elle joue et révise quand elle veut." },
  equilibre: { icon: "🟡", name: "Équilibré", text: "Quelques missions, puis les jeux s’ouvrent pour la journée." },
  alterne: { icon: "🟠", name: "Alterné", text: "Chaque mission terminée ouvre un moment de jeu." },
  obligatoire: { icon: "🔴", name: "Obligatoire", text: "Tout le programme d’abord, les jeux ensuite." },
};
export const DURATIONS = [10, 15, 20, 30, 45], FREE = [10, 15, 20, 30], FIRST = [1, 2, 3], TABLES = [2, 3, 4, 5, 10];
export const FORMS = { choice: "Choisir (QCM)", input: "Écrire", hands: "Manipuler" };
export const MAX_ITEMS = 10, MAX_N = 12;
const KEEP_DAYS = 45, KEEP = 30, MIN = 6e4;
const skillOf = (id) => skills.find((s) => s.id === id);
export const nameOf = (id) => skillOf(id)?.name ?? id;
// « La table de 3 » plutôt que le nom de toute la leçon.
export const labelOf = (i) => (i.table ? (i.skill === "tables" ? `La table de ${i.table}` : `Multiplier par ${i.table}`) : nameOf(i.skill));
export const formOf = (type) => (["choice", "input"].includes(type) ? type : "hands");
export const keyOf = (now = Date.now()) => { const d = new Date(now); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
export const shift = (day, n) => { const [y, m, d] = day.split("-").map(Number); return keyOf(new Date(y, m - 1, d + n, 12)); };
export const weekday = (day) => new Date(day + "T12:00:00").getDay();
export const defaults = { minutes: 20, access: "alterne", first: 2, free: 15 };

// ───────── Lecture d'une sauvegarde : ce qui est illisible est écarté, jamais toute la sauvegarde ─────────
const text = (t, max) => (typeof t === "string" ? t.replace(/\r/g, "").trim().slice(0, max) : "");
const when = (t) => (Number.isFinite(t) && t >= 0 ? t : 0);
const oneOf = (list, v, other) => (list.includes(v) ? v : other);
const ident = (id) => typeof id === "string" && /^[a-z0-9_-]{1,24}$/i.test(id);
const obj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
export function cleanItem(i) {
  if (!i || !ident(i.id) || !["skill", "errors", "words", "task"].includes(i.kind)) return null;
  const n = Number.isInteger(i.n) ? Math.max(1, Math.min(MAX_N, i.n)) : 3, out = { id: i.id, kind: i.kind, n: i.kind === "task" ? 1 : n };
  if (i.kind === "skill") {
    if (!skillOf(i.skill)) return null;
    out.skill = i.skill;
    const top = TIERED.has(i.skill) ? maxTier(i.skill) : 1;
    if (Number.isInteger(i.level) && i.level >= 0 && i.level <= top) out.level = i.level;
    if (["tables", "multiplication"].includes(i.skill) && TABLES.includes(i.table)) out.table = i.table;
    const forms = Object.keys(FORMS).filter((f) => Array.isArray(i.forms) && i.forms.includes(f));
    if (forms.length && forms.length < 3) out.forms = forms;
  }
  if (["skill", "errors"].includes(i.kind) && i.goal === "good") out.goal = "good";
  if (["words", "task"].includes(i.kind) && typeof i.task === "string" && i.task && i.task.length <= 80) out.task = i.task;
  if (i.kind === "task" && !out.task) return null;
  if (i.extra === true) out.extra = true;
  const why = text(i.why, 200);
  if (why) out.why = why;
  return out;
}
export function cleanItems(list) {
  const seen = new Set();
  return (Array.isArray(list) ? list : []).map(cleanItem).filter((i) => i && !seen.has(i.id) && seen.add(i.id)).slice(0, MAX_ITEMS);
}
const rules = (d) => ({ access: Object.hasOwn(ACCESS, d.access) ? d.access : defaults.access, first: oneOf(FIRST, d.first, defaults.first), free: oneOf(FREE, d.free, defaults.free) });
function cleanDay(d) {
  if (!d || typeof d !== "object" || !Number.isFinite(d.at)) return null;
  const by = d.by === "auto" ? "auto" : "parent";
  if (d.gone === true) return { at: d.at, by, gone: true };
  const note = text(d.note, 240), out = { at: d.at, by, ...rules(d), minutes: oneOf(DURATIONS, d.minutes, defaults.minutes), items: cleanItems(d.items) };
  if (note) out.note = note;
  if (d.play === true) out.play = true;
  if (ident(d.from)) out.from = d.from;
  if (when(d.open)) out.open = d.open;
  return out;
}
const FIELD_IDS = ["maths", "francais", "lecture", "dictee", "poesie", "devoirs", "erreurs", "monde"];
export const cleanMix = (m) => ({
  fields: FIELD_IDS.filter((f) => Array.isArray(m?.fields) && m.fields.includes(f)),
  focus: [...new Set((Array.isArray(m?.focus) ? m.focus : []).filter(skillOf))].slice(0, 3),
  ...(["exam", "weak", "light", "holiday", "play"].includes(m?.style) ? { style: m.style } : {}),
});
function cleanTpl(t) {
  if (!t || !ident(t.id) || !Number.isFinite(t.at)) return null;
  if (t.gone === true) return { id: t.id, at: t.at, gone: true };
  const name = text(t.name, 40), items = cleanItems(t.items);
  if (!name) return null;
  return { id: t.id, at: t.at, name, icon: text(t.icon, 8) || "⭐", minutes: oneOf(DURATIONS, t.minutes, defaults.minutes), ...rules(t), ...(items.length ? { items } : { mix: cleanMix(t.mix) }) };
}
function cleanExam(e) {
  if (!e || !ident(e.id) || !Number.isFinite(e.at)) return null;
  if (e.gone === true) return { id: e.id, at: e.at, gone: true };
  const list = [...new Set((Array.isArray(e.skills) ? e.skills : []).filter(skillOf))].slice(0, 8);
  return isDate(e.date) && list.length ? { id: e.id, at: e.at, title: text(e.title, 60) || "Évaluation", date: e.date, skills: list } : null;
}
const list = (raw, clean) => {
  const seen = new Set(), all = (Array.isArray(raw) ? raw : []).map(clean).filter((x) => x && !seen.has(x.id) && seen.add(x.id));
  return all.sort((a, b) => b.at - a.at || (a.id < b.id ? -1 : 1)).slice(0, KEEP).sort((a, b) => (a.id < b.id ? -1 : 1));
};
export function cleanProgram(p) {
  if (!p || typeof p !== "object" || Array.isArray(p)) return;
  const out = {}, days = {}, marks = {}, week = {};
  for (const k of Object.keys(obj(p.days)).filter(isDate).sort().slice(-KEEP_DAYS)) { const d = cleanDay(p.days[k]); if (d) days[k] = d; }
  for (const k of Object.keys(obj(p.marks)).filter((k) => days[k])) {
    const m = {};
    for (const [id, x] of Object.entries(obj(p.marks[k]))) if (ident(id) && when(x?.at)) m[id] = { at: x.at, ...(x.aside === true ? { aside: true } : {}) };
    if (Object.keys(m).length) marks[k] = m;
  }
  for (let i = 0; i < 7; i++) { const w = obj(p.week)[i]; if (w && Number.isFinite(w.at) && (w.tpl === "" || ident(w.tpl))) week[i] = { at: w.at, tpl: w.tpl }; }
  const tpls = list(p.tpls, cleanTpl), exams = list(p.exams, cleanExam);
  if (Object.keys(days).length) out.days = days;
  if (Object.keys(marks).length) out.marks = marks;
  if (Object.keys(week).length) out.week = week;
  if (tpls.length) out.tpls = tpls;
  if (exams.length) out.exams = exams;
  if (Object.keys(out).length) return out;
}

// ───────── Deux appareils : le choix du parent le plus récent, et rien de ce qui est fait n'est perdu ─────────
export function mergeProgram(out, newer, older) {
  const a = newer.program, b = older.program;
  if (!a && !b) return;
  const days = {}, marks = {}, week = {}, byId = (x = [], y = []) => {
    const all = new Map();
    for (const i of [...x, ...y]) { const t = all.get(i.id); if (!t || i.at > t.at || (i.at === t.at && JSON.stringify(i) > JSON.stringify(t))) all.set(i.id, i); }
    return [...all.values()];
  };
  for (const k of new Set([...Object.keys(a?.days ?? {}), ...Object.keys(b?.days ?? {})])) {
    const x = a?.days?.[k], y = b?.days?.[k];
    // Une journée préparée par le parent passe devant une journée préparée toute seule, même plus récente.
    // Deux journées préparées toutes seules : la première, pour ne pas changer les missions en cours.
    const first = !y || !x ? !y : x.by !== y.by ? x.by === "parent" : x.at === y.at ? JSON.stringify(x) >= JSON.stringify(y) : (x.at > y.at) === (x.by === "parent");
    days[k] = first ? x : y;
  }
  for (const src of [a, b]) for (const [k, m] of Object.entries(src?.marks ?? {})) for (const [id, x] of Object.entries(m)) {
    const was = (marks[k] ??= {})[id];
    if (!was || (was.aside && !x.aside) || (Boolean(was.aside) === Boolean(x.aside) && x.at < was.at)) marks[k][id] = x;
  }
  for (let i = 0; i < 7; i++) { const x = a?.week?.[i], y = b?.week?.[i], w = !x || (y && (y.at > x.at || (y.at === x.at && y.tpl > x.tpl))) ? y : x; if (w) week[i] = w; }
  const p = cleanProgram(structuredClone({ days, marks, week, tpls: byId(a?.tpls, b?.tpls), exams: byId(a?.exams, b?.exams) }));
  if (p) out.program = p;
  else delete out.program;
}

// ───────── Lire et écrire une journée ─────────
const program = (state) => (state.program ??= {});
export const dayOf = (state, day = keyOf()) => { const d = state.program?.days?.[day]; return d && !d.gone ? d : null; };
export const hasDay = (state, day) => Boolean(state.program?.days?.[day]);
// Un numéro de mission désigne une consigne précise, même après synchronisation.
export const sameWork = (a,b) => ["kind","skill","task","table","level","goal"].every(k => a[k] === b[k])
  && String(a.forms ?? "") === String(b.forms ?? "");
export function saveDay(state, day, draft, at = Date.now()) {
  if (!isDate(day)) return "Cette date n’existe pas.";
  const was = state.program?.days?.[day], d = cleanDay({ ...draft, at: Math.max(at, (was?.at ?? 0) + 1) });
  if (d.by === "auto") d.items = d.items.filter(i => !i.skill || state.skills[i.skill]?.status === "seen");
  if (!d.items.length && !d.play) return "Ajoutez au moins un exercice.";
  const reserved = new Set(Object.keys(state.program?.marks?.[day] ?? {}));
  for (const e of entriesOf(state,day)) reserved.add(readMission(e.mission)?.item);
  const current = readMission(state.session?.id);
  if (current?.day===day) reserved.add(current.item);
  for (const i of d.items) {
    const prev = was?.items?.find(x => x.id===i.id);
    // Garder les réponses en cas de réordonnancement ou de changement de note.
    if ((prev && (!sameWork(prev,i) || prev.n!==i.n)) || (!prev && reserved.has(i.id))) {
      i.id = freshId([...d.items,...Array.from(reserved,id=>({id}))], "m"+d.at.toString(36));
    }
    if (i.skill && d.by==="parent") state.skills[i.skill].status="seen";
  }
  if (!was?.open) delete d.open;
  (program(state).days ??= {})[day] = d;
  return "";
}
export function removeDay(state, day, at = Date.now()) {
  const was = state.program?.days?.[day];
  (program(state).days ??= {})[day] = { at: Math.max(at, (was?.at ?? 0) + 1), by: "parent", gone: true };
}
export function openGames(state, day, at = Date.now()) {
  const d = dayOf(state, day);
  if (d) Object.assign(d, { open: at, by: "parent", at: Math.max(at, d.at + 1) });
}
export const freshId = (items, base = "x") => {
  const stem = String(base).replace(/[^a-z0-9_-]/gi, "").slice(0, 20) || "x";
  let id = stem;
  for (let k = 2; items.some((i) => i.id === id); k++) id = `${stem}-${k}`;
  return id;
};

// ───────── Avancement ─────────
const solo = (e) => e.correct && !e.assisted && !e.skip;
export const missionId = (day, item, rand) => `prog:${day}:${item}:${rand}`;
export function readMission(id) {
  const m = /^prog:(\d{4}-\d\d-\d\d):([a-z0-9_-]{1,24}):/i.exec(id ?? "");
  return m ? { day: m[1], item: m[2] } : null;
}
export const isMission = (s) => Boolean(s && readMission(s.id));
const span = (day) => { const [y, m, d] = day.split("-").map(Number); return [+new Date(y, m - 1, d), +new Date(y, m - 1, d + 1)]; };
export const entriesOf = (state, day, item) => { const head = `prog:${day}:${item ? item + ":" : ""}`; return state.history.filter((e) => e.mission?.startsWith(head)); };
export const wordsFor = (state, item) => {
  const t = item.task && taskOf(state, item.task);
  return t?.words ?? (state.dictation?.words?.length ? state.dictation.words : defaultWords);
};
const low = (w) => tidy(w).toLocaleLowerCase("fr");
export function wordEntries(state, day, item) {
  const [from, to] = span(day), set = new Set(wordsFor(state, item).map(low));
  return (state.dictationLog ?? []).filter((e) => e.at >= from && e.at < to && set.has(low(e.word)));
}
// Une mission ne devient jamais une impasse : au bout de deux fois plus d'essais que prévu, elle est faite.
export const cap = (i) => Math.min(30, i.n * 2 + 2);
export function progressOf(state, day, i) {
  const mark = state.program?.marks?.[day]?.[i.id], base = { tries: 0, good: 0, total: i.n, aside: Boolean(mark?.aside), at: mark?.at ?? 0 };
  let p;
  if (i.kind === "words") {
    const log = wordEntries(state, day, i), total = Math.min(i.n, wordsFor(state, i).length);
    p = { ...base, tries: log.length, good: log.filter((e) => e.ok).length, total, count: Math.min(log.length, total), done: log.length >= total };
  } else if (i.kind === "task") {
    const t = taskOf(state, i.task), [from, to] = span(day);
    const ok = !t ? false : t.kind === "poem" ? (state.poemLog ?? []).some((e) => e.at >= from && e.at < to && (e.text ? e.text === textKey(t) : e.title === t.title)) : Boolean(t.mark?.done || t.mark?.claimed);
    p = { ...base, count: Number(ok), done: ok };
  } else {
    const es = entriesOf(state, day, i.id), good = es.filter((e) => e.correct && !e.skip).length, need = i.goal === "good";
    p = { ...base, tries: es.length, good, count: Math.min(i.n, need ? good : es.length), done: need ? good >= i.n || es.length >= cap(i) : es.length >= i.n, hard: need && good < i.n && es.length >= cap(i) };
  }
  // Une mission finie le reste, même quand l'historique ancien est raccourci.
  if (mark) return { ...p, done: true, ...(mark.aside ? {} : { count: p.total }) };
  return p;
}
// Une notion repassée « Pas encore abordé », ou un devoir retiré : la mission s'efface sans bloquer.
export function missions(state, day = keyOf()) {
  return (dayOf(state, day)?.items ?? [])
    .filter((i) => (i.kind === "skill" ? state.skills[i.skill]?.status !== "not_seen" : i.kind !== "task" || taskOf(state, i.task)))
    .map((i) => ({ ...i, ...progressOf(state, day, i) }));
}
export const required = list => list.filter(i=>!i.extra);
// Pour une journée entièrement facultative, compter les activités pour le coffre uniquement.
export const targets = list => list.some(i=>!i.extra) ? required(list) : list;
export const complete = (state, day = keyOf()) => { const l = missions(state, day); return l.length > 0 && targets(l).every((i) => i.done); };
// À chaque enregistrement : les missions tout juste finies sont notées. Rend leurs identifiants.
export function settleProgram(state, now = Date.now()) {
  const day = keyOf(now), out = [];
  for (const i of missions(state, day)) if (i.done && !i.at) {
    ((program(state).marks ??= {})[day] ??= {})[i.id] = { at: now };
    out.push(i.id);
  }
  return out;
}
export function setAside(state, day, id, now = Date.now()) {
  if (missions(state, day).some((i) => i.id === id && !i.done)) ((program(state).marks ??= {})[day] ??= {})[id] = { at: now, aside: true };
}
export const stuck = (state, day, id) => { const l = entriesOf(state, day, id).slice(-3); return l.length === 3 && l.every((e) => !e.correct || e.skip); };

// ───────── Quand les jeux s'ouvrent ─────────
// « used » : temps de jeu déjà pris aujourd'hui sur cet appareil. Il ne descend jamais d'un compte à rebours affiché.
export function gate(state, now = Date.now(), used = 0) {
  const day = keyOf(now), d = dayOf(state, day), open = { locked: false, access: d?.access ?? "libre" };
  if (!d || d.access === "libre" || d.open) return open;
  const all = missions(state, day), need = required(all), left = need.filter((i) => !i.done), did = all.filter((i) => i.done).length;
  if (!left.length) return open;
  if (d.access === "equilibre") { const goal = Math.min(d.first, need.length); return { ...open, locked: did < goal, wait: Math.max(0, goal - did) }; }
  if (d.access === "alterne") { const credit = did * d.free * MIN; return { ...open, locked: used >= credit, credit, wait: 1 }; }
  return { ...open, locked: true, wait: left.length };
}
const FREE_KEY = "academie.jeu.v1";
export function readPlayed(storage, now = Date.now()) {
  try { const x = JSON.parse(storage.getItem(FREE_KEY)); if (x?.day === keyOf(now) && Number.isFinite(x.used) && x.used >= 0) return x; } catch {}
  return { day: keyOf(now), used: 0 };
}
export function writePlayed(storage, x) { try { storage.setItem(FREE_KEY, JSON.stringify(x)); } catch {} }

// ───────── Ce que l'exercice demande : niveau, table, façons de répondre ─────────
export function wishOf(state, s) {
  const m = readMission(s?.id), i = m && dayOf(state, m.day)?.items.find((x) => x.id === m.item);
  if (!i || i.kind !== "skill" || s.queue[s.index] !== i.skill) return null;
  const wish = {};
  if (i.level !== undefined) {
    if (TIERED.has(i.skill)) Object.assign(wish, { tier: Math.min(maxTier(i.skill), i.level), ease: false });
    else wish.ease = i.level === 0;
  }
  if (i.table) wish.table = i.table;
  // Les petites tables du premier niveau ne contiennent que 2, 5 et 10.
  if (i.skill === "tables" && [3, 4].includes(i.table)) wish.minTier = 1;
  if (i.forms) wish.forms = i.forms;
  return Object.keys(wish).length ? wish : null;
}
const LEVELS = ["Facile", "Normal", "Difficile", "Très difficile", "Le plus difficile"];
export const levelsOf = (id) => (TIERED.has(id)
  ? Array.from({ length: maxTier(id) + 1 }, (_, n) => { const t = tierLabel(id, n); return [n, ["Pas à pas", "Normal", "Défi"].includes(t) ? LEVELS[n] : `${LEVELS[n]} : ${t.toLowerCase()}`]; })
  : [[0, "Facile, avec un coup de pouce"], [1, "Normal"]]);
export const levelName = (i) => (i.kind === "errors" ? "Adaptée" : i.level === undefined ? "Automatique" : LEVELS[i.level]);

// ───────── Évaluations, modèles et jours répétés ─────────
const put = (state, key, x) => { const p = program(state); p[key] = [...(p[key] ?? []).filter((i) => i.id !== x.id), x].sort((a, b) => (a.id < b.id ? -1 : 1)); };
const stamp = (state, key, id, at) => Math.max(at, ((state.program?.[key] ?? []).find((i) => i.id === id)?.at ?? 0) + 1);
export const exams = (state, now = Date.now()) => (state.program?.exams ?? []).filter((e) => !e.gone && e.date >= keyOf(now)).sort((a, b) => a.date.localeCompare(b.date));
export function saveExam(state, { title, date, skills: ids }, at = Date.now()) {
  if (!isDate(date)) return "Choisissez la date de l’évaluation.";
  if (date < keyOf(at)) return "Cette date est déjà passée.";
  const e = cleanExam({ id: "e" + at.toString(36), at, title, date, skills: ids });
  if (!e) return "Choisissez au moins une notion.";
  for (const id of e.skills) state.skills[id].status = "seen";
  put(state, "exams", e);
  return "";
}
export const removeExam = (state, id, at = Date.now()) => put(state, "exams", { id, at: stamp(state, "exams", id, at), gone: true });
const T = (id, icon, name, minutes, hint, mix, more = {}) => ({ id, icon, name, minutes, hint, builtin: true, ...defaults, ...more, minutes, mix: cleanMix(mix) });
export const BUILTIN = [
  T("ecole", "🏫", "Journée d’école", 15, "Les devoirs d’abord, puis une courte révision", {}),
  T("mercredi", "📚", "Mercredi révisions", 30, "Maths et français en alternance", {}),
  T("vacances", "🌴", "Vacances", 20, "Se souvenir de ce qui est déjà appris, avec un peu de découverte", { style: "holiday" }),
  T("evaluation", "📝", "Préparation d’évaluation", 20, "Les notions de la prochaine évaluation", { style: "exam" }),
  T("consolider", "🧠", "Consolider ses difficultés", 20, "Ce qui coince en ce moment, en petites quantités", { style: "weak" }),
  T("jeu", "🎲", "Journée entièrement ludique", 10, "Aucune mission, tout est ouvert", { style: "play" }, { access: "libre" }),
  T("legere", "😴", "Journée légère", 10, "Deux ou trois missions faciles pour garder le rythme", { style: "light" }, { access: "equilibre", first: 1 }),
];
export const templates = (state) => [...BUILTIN, ...(state.program?.tpls ?? []).filter((t) => !t.gone).sort((a, b) => a.name.localeCompare(b.name, "fr"))];
// « Luna choisit tout » : une recette par durée, que l'on peut répéter comme un modèle.
export const lunaOnly = (minutes) => ({ ...T(`luna-${minutes}`, "🦄", `Luna choisit, ${minutes} minutes`, minutes, "", {}) });
export const templateOf = (state, id) => { const m = /^luna-(\d+)$/.exec(id ?? ""); return m && DURATIONS.includes(+m[1]) ? lunaOnly(+m[1]) : templates(state).find((t) => t.id === id); };
export function saveTemplate(state, { name, icon, ...rest }, at = Date.now()) {
  const t = cleanTpl({ ...rest, id: "m" + at.toString(36), at, name, icon });
  if (!t) return "Donnez un nom à ce modèle.";
  if ((state.program?.tpls ?? []).filter((x) => !x.gone).length >= 12) return "Douze modèles au maximum : supprimez-en un d’abord.";
  put(state, "tpls", t);
  return "";
}
export const routine = (state, wd) => state.program?.week?.[wd]?.tpl || "";
export function setRoutine(state, wd, tpl, at = Date.now()) {
  const w = (program(state).week ??= {});
  w[wd] = { at: Math.max(at, (w[wd]?.at ?? 0) + 1), tpl: templateOf(state, tpl) ? tpl : "" };
}
export function removeTemplate(state, id, at = Date.now()) {
  put(state, "tpls", { id, at: stamp(state, "tpls", id, at), gone: true });
  for (let i = 0; i < 7; i++) if (routine(state, i) === id) setRoutine(state, i, "", at);
}
