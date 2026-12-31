// Le palier choisit un exercice. Il est indépendant de la maîtrise et des récompenses.
export const PRESENT = ["present_er", "etre", "avoir"];
export const PERSONS = ["je / j’", "tu", "il / elle", "ils / elles"];
const arithmetic = ["addition", "subtract", "problem", "add_carry", "sub_borrow"];
export const TIERED = new Set([
  ...arithmetic, ...PRESENT, "reading", "multiplication", "number", "count_step",
  "neighbors", "order", "evenodd", "mental10", "tables", "sharing", "problem2",
  "clock_quarter", "cents", "imparfait",
]);
export const TIER_LABELS = ["Pas à pas", "Normal", "Défi"];
// Un palier garde toujours le même numéro : les sauvegardes et les programmes du parent s'y réfèrent.
// L'échelle donne l'ordre. 5 et 6 (passer la dizaine de tête) ont été ajoutés après coup et se glissent entre les autres.
const BRIDGED = ["addition", "subtract", "problem"];
export const ladder = (id) => BRIDGED.includes(id) ? [0, 5, 1, 6, 2, 3, 4] : arithmetic.includes(id) ? [0, 1, 2, 3, 4] : [0, 1, 2];
export const rank = (id, tier) => ladder(id).indexOf(tier);
export const maxTier = (id) => Math.max(...ladder(id));
// Un barreau plus haut ou plus bas, sans sortir de l'échelle.
export const step = (id, tier, by) => {
  const list = ladder(id);
  return list[Math.max(0, Math.min(list.length - 1, list.indexOf(tier) + by))];
};
export function tierLabel(id, tier) {
  if (PRESENT.includes(id)) return ["Choisir la forme", "Conjuguer avec un pronom", "Conjuguer en contexte"][tier];
  if (id === "reading") return ["Choix de réponses", "Choix et réponses écrites", "Réponses écrites"][tier];
  if (id === "neighbors") return ["Petits nombres", "Passages de dizaines", "Centaines"][tier];
  if (id === "add_carry" || id === "sub_borrow")
    return ["Petites dizaines", "Dizaines", "Grandes dizaines", "Centaines · un échange", "Centaines · deux échanges"][tier];
  if (tier === 5) return id === "subtract" ? "Repasser sous 10" : id === "problem" ? "Autour de 10" : "Passer la dizaine";
  if (tier === 6) return "Franchir une dizaine";
  if (arithmetic.includes(id)) {
    const change = id === "subtract" ? "échange" : id === "problem" ? "regroupement" : "retenue";
    return ["Unités", `Dizaines sans ${change}`, `Dizaines avec ${change}`, `Centaines sans ${change}`, `Centaines avec ${change}`][tier];
  }
  if (id === "clock_quarter") return ["Et quart", "Et quart, moins le quart", "Avancer d’un quart d’heure"][tier];
  if (id === "cents") return ["Sous un euro", "Euros et centimes", "Prix à virgule"][tier];
  if (id === "imparfait") return ["Je, tu, il", "Verbes en -er", "Être, avoir et manger"][tier];
  return TIER_LABELS[tier];
}

// Quatre courtes séries alternent maths et français. Les exclusions parentales sont respectées.
const general = [
  "addition", "subtract", "neighbors", "addition", "subtract",
  "present_er", "present_er", "reading", "present_er", "present_er",
  "problem", "addition", "subtract", "neighbors", "problem",
  "etre", "avoir", "reading", "etre", "avoir",
];
export const inGeneral = (id) => general.includes(id);
export const generalQueue = (state) => general.filter((id) => state.skills[id].status !== "not_seen");
export function conjugationQueue(state) {
  const verbs = ["present_er", "etre", "avoir", "present_er", "avoir", "present_er", "etre", "present_er"]
    .filter((id) => state.skills[id].status !== "not_seen");
  return verbs.length ? Array.from({ length: 8 }, (_, i) => verbs[i % verbs.length]) : [];
}

const solo = (e) => e.correct && !e.assisted && !e.skip;
// Le bilan général n'a que trois essais par calcul : il saute le barreau 6 pour situer plus vite.
const probes = (id) => ladder(id).filter((t) => t !== 6);
const near = (id, tier, by) => {
  const list = probes(id), at = tier === 6 ? list.indexOf(2) - (by > 0 ? 1 : 0) : list.indexOf(tier);
  return list[Math.max(0, Math.min(list.length - 1, at + by))];
};
// Les essais du bilan explorent les paliers voisins. Une réponse aidée ne déclenche pas de hausse.
export function probeTier(state, id, run) {
  const previous = state.history.findLast((e) => e.probe && e.mission === run && e.skill === id);
  if (previous) return near(id, previous.tier, solo(previous) ? 1 : -1);
  const tier = tierFor(state, id);
  return tier === 6 ? 2 : tier;
}

// Une photo compacte du dernier bilan terminé reste disponible même après 1 000 réponses.
export function completePlacement(state, session, at = Date.now()) {
  const results = state.history.filter((e) => e.probe && e.mission === session.id)
    .map(({ skill, tier, correct, assisted, skip, person }) => ({
      skill, tier, result: skip ? "skip" : !correct ? "wrong" : assisted ? "helped" : "auto",
      ...(person !== undefined ? { person } : {}),
    }));
  if (session.index !== session.queue.length || results.length !== session.queue.length) return;
  state.placement = { run: session.id, at, results };
  for (const { skill } of results) {
    if (state.skills[skill].status === "unknown") state.skills[skill].status = "seen";
  }
}
export function validPlacement(p) {
  return p === undefined || (
    p && typeof p.run === "string" && p.run.length <= 60 &&
    Number.isFinite(p.at) && p.at >= 0 && Array.isArray(p.results) &&
    p.results.length > 0 && p.results.length <= general.length &&
    p.results.every((r) => r && general.includes(r.skill) &&
      Number.isInteger(r.tier) && rank(r.skill, r.tier) >= 0 &&
      ["auto", "helped", "wrong", "skip"].includes(r.result) &&
      (PRESENT.includes(r.skill) ? Number.isInteger(r.person) && r.person >= 0 && r.person < PERSONS.length : r.person === undefined))
  );
}

// ───────── Monter et descendre ─────────
// Règles : docs/NIVEAUX.md. Rien n'est stocké : tout se recalcule à partir des réponses.
export const RULES = { window: 5, up: 4, tryWindow: 3, tryUp: 2, downWindow: 4, down: 3 };
const day = (at) => { const d = new Date(at); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const needsWriting = (id, tier) => rank(id, tier) > 0 && (arithmetic.includes(id) || PRESENT.includes(id) || id === "reading");

// D'où repartir : le bilan général le plus récent, ou la photo prise à la mise à jour des règles.
function origin(state, id) {
  const found = state.placement?.results.filter((r) => r.skill === id) ?? [], photo = state.levels;
  if (found.length && !(photo && photo.at >= state.placement.at))
    return { tier: found.findLast((r) => r.result === "auto")?.tier ?? near(id, found.at(-1).tier, -1), since: state.placement.at };
  if (photo) return { tier: photo.tiers[id] ?? 1, since: photo.at };
  return { tier: 1, since: -Infinity };
}
const counted = (state, id, since) => state.history.filter((e) => e.skill === id && !e.probe && !e.teach && e.at > since &&
  // Les anciens petits calculs ne justifient pas de sauter directement aux dizaines.
  !(arithmetic.includes(id) && e.tier === undefined && e.prompt));

// La lecture complète d'une notion : son palier, l'essai éventuel au palier supérieur et les derniers résultats.
export function levelOf(state, id) {
  if (!TIERED.has(id)) return { tier: 1, trial: null, recent: [] };
  const start = origin(state, id);
  let tier = start.tier, recent = [], trial = null;
  const move = (to) => { tier = to; recent = []; trial = null; };
  for (const e of counted(state, id, start.since)) {
    // Sans palier noté (jeux, anciennes réponses), la réponse compte au palier courant.
    // Une série par matière est posée au palier 1 : elle ne valide pas un palier supérieur.
    const at = e.tier === undefined ? 0 : rank(id, e.tier) - rank(id, tier), won = solo(e) && !e.ease, when = day(e.at);
    if (at > 0 && trial && when > trial.day) {
      trial.tries.push(won);
      if (trial.tries.filter(Boolean).length >= RULES.tryUp) move(trial.tier);
      // L'essai n'est pas concluant : on consolide encore, sans rien perdre du palier actuel.
      else if (trial.tries.length >= RULES.tryWindow) { trial = null; recent = []; }
      continue;
    }
    // Réussir plus facile ne prouve rien ; rater plus difficile non plus.
    if (won ? at < 0 : at > 0) continue;
    recent.push({ won, failed: !e.correct || e.skip, day: when, written: e.dimension === "production" || e.dimension === "transfer" });
    recent = recent.slice(-RULES.window);
    const last = recent.slice(-RULES.downWindow), missed = last.filter((r) => r.failed), wins = recent.filter((r) => r.won);
    // Une mauvaise soirée ne fait jamais descendre : il faut des difficultés sur deux jours.
    if (missed.length >= RULES.down && new Set(missed.map((r) => r.day)).size > 1) move(step(id, tier, -1));
    else if (!trial && wins.length >= RULES.up && step(id, tier, 1) !== tier && (!needsWriting(id, tier) || wins.some((r) => r.written)))
      trial = { tier: step(id, tier, 1), day: when, tries: [] };
  }
  return { tier, trial, recent };
}
export const tierFor = (state, id) => levelOf(state, id).tier;

// Les règles d'avant (3 réussites de suite, 2 échecs de suite). Elles servent une seule fois, pour la photo de départ.
function formerTier(state, id) {
  const { tier: from, since } = origin(state, id), old = arithmetic.includes(id) ? 4 : 2, clamp = (t) => Math.max(0, Math.min(old, t));
  let tier = from > 4 ? 1 : from, ok = 0, ko = 0, written = false;
  for (const e of counted(state, id, since)) {
    if (e.tier !== undefined && (solo(e) ? e.tier < tier : e.tier > tier)) continue;
    if (e.correct && (e.ease || !solo(e))) { ok = ko = 0; written = false; continue; }
    if (solo(e)) {
      ko = 0;
      if (e.dimension === "production" || e.dimension === "transfer") written = true;
      if (++ok >= 3 && (!needsWriting(id, tier) || written)) { tier = clamp(tier + 1); ok = 0; written = false; }
    } else {
      ok = 0;
      written = false;
      if (++ko >= 2) { tier = clamp(tier - 1); ko = 0; }
    }
  }
  return tier;
}
// À la mise à jour, chaque notion déjà travaillée garde son palier ; les nouvelles règles commencent ensuite.
export function upgradeLevels(state, now = Date.now()) {
  if (state.levels) return false;
  // Un profil neuf suit les nouvelles règles dès sa première réponse.
  if (!state.history.length) return (state.levels = { at: 0, tiers: {} }, true);
  const tiers = {};
  for (const id of TIERED) if (state.history.some((e) => e.skill === id)) tiers[id] = formerTier(state, id);
  state.levels = { at: now, tiers };
  return true;
}
export function cleanLevels(x) {
  if (!x || typeof x !== "object" || !Number.isFinite(x.at) || x.at < 0 || !x.tiers || typeof x.tiers !== "object") return null;
  return { at: x.at, tiers: Object.fromEntries(Object.entries(x.tiers).filter(([id, t]) => TIERED.has(id) && rank(id, t) >= 0)) };
}

// ───────── Une séance équilibrée ─────────
// Commencer et finir par du connu, garder le plus difficile pour le milieu.
export function slotOf(i, length) {
  if (length < 4) return "fit";
  if (i === 0 || i === length - 1 || (i % 6 === 0 && length - i > 3)) return "easy";
  return i % 6 === 3 ? "hard" : "fit";
}
const BALANCED = ["normal", "mini", "weak", "mix", "personal", "discovery"];
const balanced = (s) => BALANCED.includes(s.mode) && s.adventure === undefined && s.chapter === undefined;
// Trois difficultés sur les quatre derniers défis, dans deux notions au moins : c'est la fatigue, pas une notion.
export function tired(state, s) {
  const last = state.history.filter((e) => e.mission === s.id).slice(-4), hard = last.filter((e) => !solo(e));
  return hard.length >= 3 && new Set(hard.map((e) => e.skill)).size > 1;
}
// Après deux échecs de suite, un vrai allègement. Depuis « 14 + 11 », les petits nombres avec le matériel ;
// depuis « 27 + 6 », le même passage avec deux petits nombres.
const gentler = (id, tier) => (tier === 1 ? 0 : tier === 6 ? 5 : step(id, tier, -1));
// Le palier de la question à poser maintenant : la place dans la séance compte autant que le niveau.
export function servedTier(state, s, id, ease = false, now = Date.now()) {
  if (!TIERED.has(id)) return 1;
  const { tier, trial, recent } = levelOf(state, id);
  if (ease) return gentler(id, tier);
  const next = trial && day(now) > trial.day ? trial.tier : tier;
  if (!balanced(s)) return next;
  const slot = tired(state, s) ? "easy" : slotOf(s.index, s.queue.length);
  if (slot === "easy") return step(id, tier, -1);
  const last = recent.slice(-3);
  if (slot === "hard" && last.length === 3 && last.filter((r) => r.won).length > 1) return step(id, tier, 1);
  return next;
}
// Ranger les mêmes défis autrement : le plus sûr aux extrémités, le plus solide des calculs au milieu.
// Jamais deux fois de suite la même notion si la mission de départ l'évitait.
export function balance(state, queue) {
  if (queue.length < 4 || new Set(queue).size < 3) return queue;
  const sure = new Map([...new Set(queue)].map((id) => {
    const last = state.history.filter((e) => e.skill === id && !e.teach).slice(-5);
    return [id, (last.filter(solo).length + 1) / (last.length + 2)];
  }));
  const cost = (list) => list.reduce((sum, id, i) => {
    const slot = slotOf(i, list.length), known = sure.get(id);
    return sum + (id === list[i - 1] ? 20 : 0) + (slot === "easy" ? 2 * (1 - known) : slot === "hard" ? (TIERED.has(id) ? 0 : 1) + (1 - known) : 0);
  }, 0);
  const out = [...queue];
  for (let best = cost(out), again = true; again;) {
    again = false;
    for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) {
      [out[i], out[j]] = [out[j], out[i]];
      const c = cost(out);
      if (c < best - 1e-9) { best = c; again = true; } else [out[i], out[j]] = [out[j], out[i]];
    }
  }
  return out;
}

// Chaque groupe de quatre couvre toutes les personnes. On reprend en priorité les accords hésitants.
export function personFor(state, session, id) {
  if (!PRESENT.includes(id)) return undefined;
  const history = state.history.filter((e) => e.person !== undefined && PRESENT.includes(e.skill));
  const done = history.filter((e) => e.mission === session.id);
  if (session.mode === "general") return (done.length + session.seed) % 4;
  const used = done.slice(done.length - done.length % 4).map((e) => e.person);
  const candidates = PERSONS.map((_, i) => i).filter((i) => !used.includes(i));
  const priority = (i) => {
    const last = history.findLast((e) => e.skill === id && e.person === i);
    if (last && !solo(last)) return 0;
    if (!last) return 1;
    return 2;
  };
  return candidates.sort((a, b) => priority(a) - priority(b) ||
    history.findLastIndex((e) => e.skill === id && e.person === a) - history.findLastIndex((e) => e.skill === id && e.person === b) ||
    history.findLastIndex((e) => e.person === a) - history.findLastIndex((e) => e.person === b))[0];
}

// Une mission personnalisée cible les besoins récents tout en alternant les domaines.
export function personalizedQueue(state, count = 6) {
  if (!state.placement) return [];
  const { results, at } = state.placement;
  const ranked = [...new Set(results.map((r) => r.skill))]
    .filter((id) => state.skills[id].status === "seen")
    .map((id) => {
      const recent = state.history.filter((e) => e.skill === id && !e.probe && e.at > at).slice(-5);
      const attempts = results.filter((r) => r.skill === id).map((r) => r.result === "auto")
        .concat(recent.map(solo)).slice(-5);
      return { id, rate: attempts.filter(Boolean).length / attempts.length, last: recent.at(-1)?.at ?? 0 };
    })
    .sort((a, b) => a.rate - b.rate || a.last - b.last);
  const french = (id) => PRESENT.includes(id) || id === "reading";
  const priority = ranked.map((r) => r.id);
  if (!priority.length) return [];
  const other = priority.findIndex((id) => french(id) !== french(priority[0]));
  if (other > 1) priority.splice(1, 0, ...priority.splice(other, 1));
  const focus = priority.slice(0, 3);
  // Décaler le second passage pour ne pas réserver tous les QCM à la même notion.
  const cycle = focus.length === 3 ? [...focus, focus[1], focus[0], focus[2]] : focus;
  return Array.from({ length: count }, (_, i) => cycle[i % cycle.length]);
}
