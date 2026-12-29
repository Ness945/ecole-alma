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
export const maxTier = (id) => arithmetic.includes(id) ? 4 : 2;
export function tierLabel(id, tier) {
  if (PRESENT.includes(id)) return ["Choisir la forme", "Conjuguer avec un pronom", "Conjuguer en contexte"][tier];
  if (id === "reading") return ["Choix de réponses", "Choix et réponses écrites", "Réponses écrites"][tier];
  if (id === "neighbors") return ["Petits nombres", "Passages de dizaines", "Centaines"][tier];
  if (id === "add_carry" || id === "sub_borrow")
    return ["Petites dizaines", "Dizaines", "Grandes dizaines", "Centaines · un échange", "Centaines · deux échanges"][tier];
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
const clamp = (id, tier) => Math.max(0, Math.min(maxTier(id), tier));
// Les essais du bilan explorent les paliers voisins. Une réponse aidée ne déclenche pas de hausse.
export function probeTier(state, id, run) {
  const previous = state.history.findLast((e) => e.probe && e.mission === run && e.skill === id);
  return previous ? clamp(id, previous.tier + (solo(previous) ? 1 : -1)) : tierFor(state, id);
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
      Number.isInteger(r.tier) && r.tier >= 0 && r.tier <= maxTier(r.skill) &&
      ["auto", "helped", "wrong", "skip"].includes(r.result) &&
      (PRESENT.includes(r.skill) ? Number.isInteger(r.person) && r.person >= 0 && r.person < PERSONS.length : r.person === undefined))
  );
}

// Repartir du dernier palier réussi seule, sans prendre un essai du palier supérieur pour un acquis.
export function tierFor(state, id) {
  if (!TIERED.has(id)) return 1;
  const probes = state.placement?.results.filter((r) => r.skill === id);
  const placed = probes?.length > 0;
  let tier = placed ? probes.findLast((r) => r.result === "auto")?.tier ?? clamp(id, probes.at(-1).tier - 1) : 1;
  let ok = 0, ko = 0, written = false;
  for (const e of state.history) {
    if (e.skill !== id || e.probe || e.teach || (placed && e.at <= state.placement.at)) continue;
    // Les anciens petits calculs ne justifient pas de sauter directement aux centaines.
    if (arithmetic.includes(id) && e.tier === undefined && e.prompt) continue;
    // Une série par matière reste au palier 1 et ne valide pas un palier supérieur.
    if (e.tier !== undefined && (solo(e) ? e.tier < tier : e.tier > tier)) continue;
    if (e.correct && (e.ease || !solo(e))) {
      ok = ko = 0;
      written = false;
      continue;
    }
    if (solo(e)) {
      ko = 0;
      if (e.dimension === "production" || e.dimension === "transfer") written = true;
      const needsWriting = tier > 0 && (arithmetic.includes(id) || PRESENT.includes(id) || id === "reading");
      if (++ok >= 3 && (!needsWriting || written)) {
        tier = clamp(id, tier + 1);
        ok = 0;
        written = false;
      }
    } else {
      ok = 0;
      written = false;
      if (++ko >= 2) {
        tier = clamp(id, tier - 1);
        ko = 0;
      }
    }
  }
  return tier;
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
