// Les devoirs de l'école : une seule liste, autant de poésies, de dictées, de lectures et d'exercices que nécessaire.
// Les ateliers lisent toujours « state.poem » et « state.dictation » : ces deux champs montrent le devoir ouvert en dernier.
// Format, reprise des anciennes sauvegardes et fusion entre appareils : docs/TASKS.md.
import { skills } from "./content.js";
import { savePoem, textKey, versesOf } from "./poetry.js";
import { saveWords, tidy, wordStats } from "./dictation.js";

export const KINDS = {
  poem: { icon: "🪶", name: "Poésie", hint: "Un texte à apprendre par cœur" },
  dictation: { icon: "🪄", name: "Dictée", hint: "Des mots à savoir écrire" },
  reading: { icon: "📖", name: "Lecture", hint: "Des pages ou un texte à lire" },
  exercise: { icon: "✏️", name: "Exercice", hint: "Une consigne, ou une leçon de l’application" },
};
// Une leçon donnée en devoir est prête après cinq réussites sans aide, sur des exemples différents.
export const HOMEWORK_GOAL = 5;
export const MAX_OPEN = 40;
const KEEP_DONE = 60, KEEP_GONE = 60;
const skillOf = (id) => skills.find((s) => s.id === id);
const text = (t, max) => (typeof t === "string" ? t.slice(0, max) : "");
export const isDate = (d) => {
  if (typeof d !== "string" || !/^\d{4}-\d\d-\d\d$/.test(d)) return false;
  const t = new Date(d + "T00:00:00Z");
  return !Number.isNaN(+t) && t.toISOString().startsWith(d);
};
const dateOr = (d) => (isDate(d) ? d : "");
const hash = (s) => {
  let n = 5381;
  for (const c of s) n = (Math.imul(n, 33) ^ c.codePointAt(0)) >>> 0;
  return n.toString(36);
};
const wordsKey = (words) => hash(words.map((w) => tidy(w).toLocaleLowerCase("fr")).sort().join("/"));
const itemsOf = (state) => state.tasks?.items ?? [];
export const taskOf = (state, id) => itemsOf(state).find((i) => i.id === id && !i.gone);

// ───────── Lecture d'une sauvegarde : un devoir illisible est écarté, jamais toute la sauvegarde ─────────
function cleanItem(i) {
  if (!i || typeof i !== "object" || typeof i.id !== "string" || !i.id || i.id.length > 80 || !Object.hasOwn(KINDS, i.kind) || !Number.isFinite(i.at) || !Number.isFinite(i.created)) return null;
  const base = { id: i.id, kind: i.kind, title: text(i.title, 80), due: dateOr(i.due), created: i.created, at: i.at };
  if (i.gone === true) return { ...base, title: "", due: "", gone: true };
  if (i.kind === "poem") {
    if (versesOf(i).length < 2) return null;
    Object.assign(base, { text: text(i.text, 3000), author: text(i.author, 80) });
  } else if (i.kind === "dictation") {
    const probe = {};
    if (!Array.isArray(i.words) || !i.words.length || saveWords(probe, i.words.join("\n")) || !probe.dictation.words.length) return null;
    base.words = probe.dictation.words;
  } else {
    base.text = text(i.text, 3000);
    if (i.kind === "exercise" && skillOf(i.skill)) base.skill = i.skill;
    if (!base.text && !base.skill) return null;
  }
  const m = i.mark;
  if (m && typeof m.done === "boolean" && Number.isFinite(m.at)) base.mark = { done: m.done, at: m.at, ...(m.claimed === true && !m.done ? { claimed: true } : {}) };
  return base;
}
function trim(items) {
  const last = (list, n, at) => new Set([...list].sort((a, b) => at(b) - at(a) || (a.id < b.id ? -1 : 1)).slice(0, n));
  const gone = last(items.filter((i) => i.gone), KEEP_GONE, (i) => i.at), done = last(items.filter((i) => !i.gone && i.mark?.done), KEEP_DONE, (i) => i.mark.at);
  return items.filter((i) => (i.gone ? gone.has(i) : i.mark?.done ? done.has(i) : true));
}
// Même ordre sur tous les appareils : deux sauvegardes identiques ne se renvoient pas sans fin.
const store = (state, items) => {
  const list = trim(items).sort((a, b) => a.created - b.created || (a.id < b.id ? -1 : 1));
  if (list.length) state.tasks = { items: list };
  else delete state.tasks;
};
// Reprise d'une ancienne sauvegarde. Les identifiants viennent du contenu : la relancer, réimporter
// ou recevoir la même donnée d'un autre appareil retrouve le même devoir au lieu d'en créer un second.
export function adoptTasks(state) {
  const seen = new Set(), items = (Array.isArray(state.tasks?.items) ? state.tasks.items : []).map(cleanItem).filter((i) => i && !seen.has(i.id) && seen.add(i.id));
  for (const h of state.homework?.items ?? []) {
    const id = `lesson:${h.skill}:${h.at}`;
    if (!items.some((i) => i.id === id)) items.push({ id, kind: "exercise", title: "", due: h.due, created: h.at, at: h.at, text: "", skill: h.skill });
  }
  delete state.homework;
  // « task » absent : une poésie ou des mots venus d'une version qui ne connaissait qu'un seul contenu.
  const adopt = (kind, was, key, same, content) => {
    let item = items.find((i) => i.id === `${kind}:${key}`) ?? items.find((i) => i.kind === kind && !i.gone && same(i));
    if (!item) items.push((item = { id: `${kind}:${key}`, kind, created: was.at, at: was.at, ...content }));
    else if (was.at > item.at) {
      Object.assign(item, content, { at: was.at });
      delete item.gone;
    }
    was.task = item.id;
  };
  const p = state.poem, d = state.dictation;
  if (p && !p.task && versesOf(p).length > 1) adopt("poem", p, textKey(p), (i) => textKey(i) === textKey(p), { title: p.title, due: p.due, text: p.text, author: text(p.author, 80) });
  if (d && !d.task && d.words.length) adopt("dictation", d, wordsKey(d.words), (i) => wordsKey(i.words) === wordsKey(d.words), { title: text(d.title, 80) || "Les mots de la dictée", due: "", words: [...d.words] });
  store(state, items);
  syncActive(state);
}
export function mergeTasks(out, newer, older) {
  const all = new Map();
  for (const i of [...itemsOf(newer), ...itemsOf(older)]) {
    const twin = all.get(i.id);
    if (!twin) all.set(i.id, structuredClone(i));
    else {
      // Le contenu et « terminé » se suivent à part : changer une date ici n'efface pas « terminé » noté là-bas.
      const text = (x) => JSON.stringify({ ...x, mark: 0 }), pick = i.at > twin.at || (i.at === twin.at && text(i) > text(twin)) ? i : twin;
      const marks = [i.mark, twin.mark].filter(Boolean).sort((a, b) => b.at - a.at || b.done - a.done), next = structuredClone(pick);
      delete next.mark;
      if (marks[0] && !next.gone) next.mark = { ...marks[0] };
      all.set(i.id, next);
    }
  }
  store(out, [...all.values()]);
  // Un devoir reçu d'un autre appareil doit pouvoir être joué ici.
  for (const i of itemsOf(out)) if (i.skill && !i.gone && !i.mark?.done && out.skills[i.skill]?.status === "unknown") out.skills[i.skill].status = "seen";
}

// ───────── Le devoir ouvert dans chaque atelier ─────────
const mirror = {
  poem: (state, i, at) => ({ title: i.title, text: i.text, due: i.due, at, ...(i.author ? { author: i.author } : {}), task: i.id, ...(state.poem?.heard ? { heard: state.poem.heard } : {}) }),
  dictation: (_, i, at) => ({ at, words: [...i.words], title: i.title, task: i.id }),
};
const blank = {
  poem: (state) => ({ title: "", text: "", due: "", at: state.poem.at, ...(state.poem.heard ? { heard: state.poem.heard } : {}) }),
  dictation: (state) => ({ at: state.dictation.at, words: [] }),
};
export function syncActive(state) {
  for (const kind of ["poem", "dictation"]) {
    const was = state[kind], mine = itemsOf(state).filter((i) => i.kind === kind && !i.gone), now = mine.find((i) => i.id === was?.task);
    // Terminé : un autre devoir du même atelier prend la place, sinon le contenu reste à rejouer.
    const next = now && !now.mark?.done ? now : (byDue(mine.filter((i) => !i.mark?.done))[0] ?? now);
    if (next) state[kind] = mirror[kind](state, next, next === now ? was.at : Math.max(was?.at ?? 0, next.at, next.mark?.at ?? 0));
    else if (was?.task) state[kind] = blank[kind](state);
  }
}
export function openTask(state, id, at = Date.now()) {
  const i = taskOf(state, id);
  if (i && mirror[i.kind]) state[i.kind] = mirror[i.kind](state, i, at);
  return i;
}

// ───────── Ajouter, modifier, terminer ─────────
// Retourne { problem } ou { id }.
export function saveTask(state, draft, at = Date.now()) {
  const { kind } = draft, was = draft.id ? taskOf(state, draft.id) : null;
  if (!Object.hasOwn(KINDS, kind)) return { problem: "Choisissez Poésie, Dictée, Lecture ou Exercice." };
  if (draft.id && !was) return { problem: "Ce devoir a été retiré entre-temps." };
  if (draft.due && !isDate(draft.due)) return { problem: "Cette date n’existe pas." };
  if (!was && itemsOf(state).filter((i) => !i.gone && !i.mark?.done).length >= MAX_OPEN) return { problem: `${MAX_OPEN} devoirs à faire au maximum : terminez-en un d’abord.` };
  const title = String(draft.title ?? "").trim().slice(0, 80), item = { id: was?.id ?? "", kind, title, due: dateOr(draft.due), created: was?.created ?? at, at };
  if (kind === "poem") {
    const probe = {}, problem = savePoem(probe, { title, text: draft.text ?? "", due: item.due }, at);
    if (problem) return { problem };
    Object.assign(item, { title: probe.poem.title, text: probe.poem.text, author: String(draft.author ?? "").trim().slice(0, 80) });
  } else if (kind === "dictation") {
    const probe = {}, problem = saveWords(probe, draft.words ?? "", at);
    if (problem) return { problem };
    if (!probe.dictation.words.length) return { problem: "Écrivez au moins un mot." };
    Object.assign(item, { title: title || "Les mots de la dictée", words: probe.dictation.words });
  } else {
    item.text = String(draft.text ?? "").replace(/\r/g, "").trim();
    if (item.text.length > 3000) return { problem: "La consigne est trop longue : 3 000 caractères au maximum." };
    if (kind === "exercise" && skillOf(draft.skill)) item.skill = draft.skill;
    if (!item.text && !item.skill) return { problem: kind === "reading" ? "Écrivez ce qu’il faut lire." : "Écrivez la consigne, ou choisissez une leçon." };
    if (!item.skill) item.title = title || KINDS[kind].name;
  }
  // La donner en devoir indique que la leçon a été vue en classe.
  if (item.skill) state.skills[item.skill].status = "seen";
  if (was?.mark) item.mark = was.mark;
  let id = was?.id ?? (item.skill ? `lesson:${item.skill}:${at}` : `${kind}:${at.toString(36)}`);
  for (let n = 2; !was && itemsOf(state).some((i) => i.id === id); n++) id = `${kind}:${at.toString(36)}-${n}`;
  item.id = id;
  store(state, [...itemsOf(state).filter((i) => i.id !== id), item]);
  syncActive(state);
  return { id };
}
export function removeTask(state, id, at = Date.now()) {
  if (!taskOf(state, id)) return;
  // Une trace vide : la suppression se transmet aussi aux autres appareils.
  store(state, itemsOf(state).map((i) => (i.id === id ? cleanItem({ ...i, at: Math.max(at, i.at + 1), gone: true }) : i)));
  syncActive(state);
}
export function markTask(state, id, done, at = Date.now(), claimed = false) {
  const i = taskOf(state, id);
  if (!i) return;
  i.mark = { done, at: Math.max(at, (i.mark?.at ?? 0) + 1), ...(claimed && !done ? { claimed: true } : {}) };
  syncActive(state);
}
// L'enfant dit avoir fini : le parent vérifie, puis termine le devoir.
export const claimTask = (state, id, at = Date.now()) => markTask(state, id, false, at, true);
// Une leçon prête reste prête, même quand l'historique ancien est raccourci.
export function settleTasks(state, now = Date.now()) {
  for (const i of listTasks(state, now)) if (i.auto) taskOf(state, i.id).mark = { done: true, at: i.doneAt };
}

// ───────── Lecture : échéance, avancement, priorité ─────────
export function daysTo(due, now = Date.now()) {
  if (!due) return null;
  const [y, m, d] = due.split("-").map(Number), t = new Date(now);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5);
}
const byDue = (list) => [...list].sort((a, b) => (a.due || "9").localeCompare(b.due || "9") || a.created - b.created || (a.id < b.id ? -1 : 1));
const solo = (e) => e.correct && !e.assisted && !e.skip;
function progress(state, i) {
  if (i.kind === "poem") {
    const key = textKey(i), mine = (state.poemLog ?? []).filter((e) => (e.text ? e.text === key : e.title === i.title && e.at >= i.created)), heard = (state.poem?.heard ?? []).filter((h) => h.text === key);
    return { games: [...new Set(mine.map((e) => e.game))], heard, last: Math.max(0, ...mine.map((e) => e.at), ...heard.map((h) => h.at)) };
  }
  if (i.kind === "dictation") {
    const stats = wordStats(state, i.words);
    return { known: stats.filter((w) => w.row >= 2).length, total: stats.length, last: Math.max(0, ...stats.map((w) => w.last)) };
  }
  if (!i.skill) return { last: 0 };
  // Rouvert par le parent : on recompte à partir de là.
  const since = i.mark && !i.mark.done ? i.mark.at : i.created, tries = state.history.filter((e) => e.skill === i.skill && e.at >= since && !e.teach), first = new Map();
  // Refaire le même exemple ne compte qu'une fois.
  for (const e of tries.filter(solo)) if (!first.has(e.fingerprint || e.at)) first.set(e.fingerprint || e.at, e.at);
  return { tries: tries.length, good: first.size, readyAt: [...first.values()].sort((a, b) => a - b)[HOMEWORK_GOAL - 1] ?? 0, last: tries.at(-1)?.at ?? 0 };
}
export function listTasks(state, now = Date.now()) {
  return byDue(itemsOf(state).filter((i) => !i.gone)).map((i) => {
    const p = progress(state, i), auto = !i.mark?.done && Boolean(p.readyAt), left = daysTo(i.due, now), done = Boolean(i.mark?.done) || auto;
    return {
      ...i, ...p, auto, done, left,
      name: i.title || skillOf(i.skill)?.name || KINDS[i.kind].name,
      icon: i.skill ? skillOf(i.skill).icon : KINDS[i.kind].icon,
      doneAt: i.mark?.done ? i.mark.at : p.readyAt || 0,
      claimed: !done && Boolean(i.mark?.claimed),
      late: !done && left !== null && left < 0,
      started: p.last > 0,
      // « Pas encore abordé en classe » : le devoir est gardé, sans être proposé.
      aside: Boolean(i.skill) && state.skills[i.skill]?.status === "not_seen",
    };
  });
}
export const openTasks = (state, now = Date.now()) => listTasks(state, now).filter((i) => !i.done);
// L'ordre de la page « Aujourd'hui » : le plus proche à venir, puis les retards, puis ce qui n'a pas de date.
export function priorities(state, now = Date.now()) {
  const list = openTasks(state, now).filter((i) => !i.aside && !i.claimed);
  return [...list.filter((i) => i.left !== null && !i.late), ...list.filter((i) => i.late), ...list.filter((i) => i.left === null)];
}
// Ce que Luna propose d'elle-même : les leçons données en devoir, et ce qui est daté sans être passé.
export const forChild = (state, now = Date.now()) => priorities(state, now).filter((i) => i.skill || (i.left ?? -1) >= 0);
