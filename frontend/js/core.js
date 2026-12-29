import { validPoem, validPoemLog } from "./poetry.js";
import { validHomework } from "./notebook.js";
import { validImposed } from "./imposed.js";
import { validDictation, validDictationLog } from "./dictation.js";
import { validOffscreen } from "./offscreen.js";
import { validActivity } from "./activities.js";
import { skills, items } from "./content.js";
import { defaultRpg, validRpg, defaultRoom, roomSlots, shop, castleNewSlots } from "./rpg.js";
import { extraSkills } from "./expansion.js";
import { validMarket } from "./market.js";
import { validWordGame } from './word-workshop.js';
import { validDiscovery } from "./discovery-model.js";
import { validChapterSession } from "./story-data.js";
import { maxTier, personalizedQueue, validPlacement, inGeneral } from "./progression.js";
import { cleanPal } from "./luna-memory.js";
import { cleanHamlet } from "./hamlet.js";
import { adoptTasks } from "./tasks.js";
import { gain, scheduled, validVillage } from "./village.js";
export const DAY = 86400000;
// Durées de mission proposées aux parents (nombre de petits défis).
export const SESSION_LENGTHS = [5, 8, 12];
// Jour local au format AAAA-MM-JJ (le défi du jour change à minuit, heure de l'appareil).
export const dayKey = (now = Date.now()) => {
  const d = new Date(now);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
// Toutes les 5 missions terminées, un objet de chambre est offert (le moins cher pas encore possédé).
export const ROOM_GIFT_EVERY = 5;
// Le jardin s'agrandit par paliers de 4 parcelles, payés en pièces.
export const GARDEN_SIZES = [8, 12, 16, 20, 24];
export const EXPAND_COST = { 8: 15, 12: 25, 16: 35, 20: 50 };
// Une plante peut fleurir (niveau 1) puis devenir magique (niveau 2).
export const UPGRADE_COST = [10, 20];
export const PLANT_LEVELS = ["Pousse", "Fleurie", "Magique"];
export const dimensions = [
  "recognition",
  "manipulation",
  "production",
  "transfer",
  "memory",
];
export function fresh() {
  return {
    version: 2,
    rpg: defaultRpg(),
    name: "Aventurière",
    settings: { sound: true, motion: true },
    skills: Object.fromEntries(
      skills.map((s) => [
        s.id,
        { status: "unknown", level: 0, evidence: [], due: 0, interval: 0 },
      ]),
    ),
    stars: 0,
    seeds: 0,
    inventory: [],
    garden: Array(GARDEN_SIZES[0]).fill(null),
    gardenLevels: Array(GARDEN_SIZES[0]).fill(0),
    outfit: null,
    pet: null,
    completed: [],
    history: [],
    session: null,
  };
}
// Détails conservés par réponse pour le suivi parent (tous facultatifs : anciennes sauvegardes valides).
export const DETAIL_KEYS = ["prompt", "answer", "expected", "ms", "hints", "ease", "mission", "pos", "tier", "person", "probe", "teach"];
function lastPractice(state, id) {
  const since = state.placement?.results.some((r) => r.skill === id) ? state.placement.at : -1;
  return state.history.filter((e) => e.skill === id && !e.probe && !e.teach && e.at > since).slice(-3);
}
// Adaptation : deux échecs de suite (ou « Je ne sais pas ») sur une notion → exercice plus simple, avec soutien.
export function easeFor(state, id) {
  const h = lastPractice(state, id);
  let n = 0;
  for (let i = h.length - 1; i >= 0 && !h[i].correct; i--) n++;
  return n >= 2;
}
// Trois échecs de suite : on revoit d'abord un prérequis déjà abordé (le premier non solide).
export function recallFor(state, id) {
  const h = lastPractice(state, id);
  if (h.length < 3 || h.some((e) => e.correct)) return null;
  return missing(state, id).find((p) => state.skills[p].status === "seen") || null;
}
export function evidence(s, dimension) {
  return s.evidence.filter(
    (e) => e.dimension === dimension && !e.assisted && !e.skip,
  );
}
// Types de réponses que les missions proposent vraiment pour chaque notion.
// Par défaut : reconnaître et produire. On n'exige jamais une preuve qu'aucun exercice ne permet d'apporter.
const MISSION_DIMENSIONS = {
  number: ["recognition", "manipulation", "production"],
  problem: ["transfer"],
  problem2: ["recognition", "transfer"],
  agreement: ["production"],
  clock: ["production"],
  sentence: ["manipulation"],
};
for (const id of ["multiplication", "money", "present_er", "etre", "avoir"])
  MISSION_DIMENSIONS[id] = ["recognition", "production", "transfer"];
for (const id of ["living", "colors", "animals", "english_numbers", "symmetry", "sentence_types", "clues", "pronoun", "homophones", "noun_types", "sounds", "synonyms", "antonyms", "word_family", "body", "health", "animals_groups", "diet", "plants", "habitats", "growth", "matter", "electricity", "materials", "past", "space_loc", "sky", "environment", "france", "emc_rules", "emc_respect", "emc_feelings", "emc_safety", "emc_rights"])
  MISSION_DIMENSIONS[id] = ["recognition"];
export const missionDimensions = (id) => MISSION_DIMENSIONS[id] || ["recognition", "production"];
// Réussites sans aide parmi les cinq derniers essais de chaque type demandé.
function solid(s, wanted) {
  return wanted.every((d) => {
    const good = evidence(s, d).slice(-5).filter((e) => e.correct),
      examples = new Set(good.map((e) => e.fingerprint)).size;
    // Un seul type de réponse : on demande plus de réussites, pour écarter la chance.
    return wanted.length === 1 ? good.length >= 4 && examples >= 3 : examples >= 2;
  });
}
export function ready(s, id) {
  const all = missionDimensions(id),
    base = ["recognition", "production"];
  return solid(s, base.every((d) => all.includes(d)) ? base : all);
}
// Exemples différents réussis sans aide au moins trois jours après une première réussite.
function remembered(s) {
  const good = s.evidence.filter((e) => e.correct && !e.assisted && !e.skip);
  return new Set(
    good
      .filter((e) => e.dimension === "memory" || good.some((p) => e.at - p.at >= 3 * DAY && p.fingerprint !== e.fingerprint))
      .map((e) => e.fingerprint),
  ).size;
}
export function mastered(s, id) {
  return (
    ready(s, id) &&
    solid(s, missionDimensions(id)) &&
    remembered(s) >= 2 &&
    new Set(
      s.evidence
        .filter((e) => e.correct && !e.assisted && !e.skip)
        .map((e) => Math.floor(e.at / DAY)),
    ).size >= 3
  );
}
export function missing(state, id) {
  return skills
    .find((s) => s.id === id)
    .pre.filter((p) => !ready(state.skills[p], p));
}
export function eligible(state) {
  return skills.filter((s) => !s.optional && state.skills[s.id].status === "seen");
}
export function plan(state, count = 5, now = Date.now()) {
  const id = scheduled(state, now);
  const queue = regularPlan(state, count, now);
  if (!id) return queue;
  // Une priorité du jour, tout en conservant les rappels espacés.
  return queue.map((skill,i) => i % 3 === 0 ? id : skill);
}
function regularPlan(state, count, now) {
  let pool = eligible(state).sort(
    (a, b) => (state.skills[a.id].due || 0) - (state.skills[b.id].due || 0),
  );
  const focus = personalizedQueue(state, count);
  if (focus.length) {
    // Deux défis adaptés puis un rappel ou une autre notion déjà travaillée.
    const others = pool.filter((s) => !focus.includes(s.id));
    if (others.length) {
      let next = 0, review = 0;
      return focus.map((_, i) => i % 3 === 2 ? others[review++ % others.length].id : focus[next++]);
    }
    return focus;
  }
  const discovering = pool.find((s) => state.skills[s.id].level < 2);
  if (discovering) pool = [discovering];
  if (!pool.length) return [];
  return Array.from({ length: count }, (_, i) => pool[i % pool.length].id);
}
const levelOf = (s, id) =>
  mastered(s, id) ? 5
  : ready(s, id) ? (evidence(s, "transfer").some((e) => e.correct) ? 4 : 3)
  : s.evidence.some((e) => e.correct && !e.assisted) ? 2 : 1;
export function record(state, id, result, now = Date.now()) {
  const s = state.skills[id];
  // Le bilan observe sans accorder de maîtrise ni déplacer les rappels.
  if (result.probe && s && s.status !== "not_seen") {
    if (result.correct && !result.skip) gain(state, id);
    state.history.push({ skill: id, ...result, at: now });
    state.history = state.history.slice(-1000);
    return;
  }
  if (s.status !== "seen") throw Error("Notion non abordée");
  if (result.correct && !result.skip) gain(state, id);
  const prior = s.evidence.filter((e) => e.correct && !e.assisted && !e.skip);
  const memory =
    result.correct &&
    !result.assisted &&
    !result.skip &&
    prior.some(
      (e) => now - e.at >= 3 * DAY && e.fingerprint !== result.fingerprint,
    );
  const e = { ...result, at: now };
  // Le détail (énoncé, réponse donnée…) ne sert qu'au suivi parent : il reste dans l'historique,
  // pas dans les preuves par notion, pour garder la sauvegarde légère.
  const slim = { ...e };
  for (const k of DETAIL_KEYS) delete slim[k];
  s.evidence.push(slim);
  const all = missionDimensions(id);
  if (memory && (result.dimension === "production" || (!all.includes("production") && result.dimension === all.at(-1))))
    s.evidence.push({ ...slim, dimension: "memory" });
  s.evidence = s.evidence.slice(-200);
  // Une leçon donnée au compagnon est accompagnée : elle ne déplace pas le prochain rappel.
  if (!result.skip && !result.teach) {
    if (result.correct && !result.assisted) {
      if (!s.interval || now >= s.due) {
        s.interval = [1, 3, 7, 14, 30].find((n) => n > s.interval) || 30;
        s.due = now + s.interval * DAY;
      }
    } else {
      s.interval = 0;
      s.due = now + DAY;
    }
  }
  s.level = levelOf(s, id);
  state.history.push({ skill: id, ...e });
  state.history = state.history.slice(-1000);
}
export function reward(state, session) {
  if (
    state.completed.includes(session.id) ||
    session.index < session.queue.length
  )
    return false;
  state.completed.push(session.id);
  state.stars += session.queue.length;
  state.seeds += 2;
  state.rpg.coins += 10;
  if (session.mode === "daily") state.daily = { day: dayKey(), done: true };
  if (state.completed.length % ROOM_GIFT_EVERY === 0) {
    const gift = shop
      .filter((i) => i.kind === "room" && !state.rpg.owned.includes(i.id))
      .sort((a, b) => a.price - b.price)[0];
    if (gift) {
      state.rpg.owned.push(gift.id);
      state.newRoomGift = gift.id;
    }
  }
  const gifts = items.filter(
    (i) => i.kind !== "garden" && !i.price && !state.inventory.includes(i.id),
  );
  const gift = gifts[0];
  if (gift) state.inventory.push(gift.id);
  const wearable =
    gift?.id === "hat"
      ? "head-hat"
      : gift?.id === "crown"
        ? "head-crown"
        : null;
  if (wearable && !state.rpg.owned.includes(wearable))
    state.rpg.owned.push(wearable);
  return gift?.id || true;
}
export function plant(state, id, slot) {
  const item = items.find((i) => i.id === id && i.kind === "garden");
  const coins = item?.coins || 0;
  if (
    !item ||
    !Number.isInteger(slot) ||
    slot < 0 ||
    slot >= state.garden.length ||
    state.garden[slot] ||
    state.seeds < item.cost ||
    state.rpg.coins < coins
  )
    return false;
  state.seeds -= item.cost;
  state.rpg.coins -= coins;
  state.garden[slot] = id;
  state.gardenLevels ??= Array(state.garden.length).fill(0);
  state.gardenLevels[slot] = 0;
  if (!state.inventory.includes(id)) state.inventory.push(id);
  return true;
}
export const nextGardenSize = (state) =>
  GARDEN_SIZES[GARDEN_SIZES.indexOf(state.garden.length) + 1] || null;
export function expandGarden(state) {
  const next = nextGardenSize(state),
    cost = EXPAND_COST[state.garden.length];
  if (!next || state.rpg.coins < cost) return false;
  state.rpg.coins -= cost;
  state.gardenLevels ??= Array(state.garden.length).fill(0);
  while (state.garden.length < next) {
    state.garden.push(null);
    state.gardenLevels.push(0);
  }
  return true;
}
export const plantLevel = (state, slot) => state.gardenLevels?.[slot] ?? 0;
export function upgradePlant(state, slot) {
  const level = plantLevel(state, slot),
    cost = UPGRADE_COST[level];
  if (
    !Number.isInteger(slot) ||
    !state.garden[slot] ||
    cost === undefined ||
    state.rpg.coins < cost
  )
    return false;
  state.rpg.coins -= cost;
  state.gardenLevels ??= Array(state.garden.length).fill(0);
  state.gardenLevels[slot] = level + 1;
  return true;
}
// Adopter un compagnon avec des pièces (il rejoint l'inventaire, l'équiper reste libre).
export function adopt(state, id) {
  const pet = items.find((i) => i.id === id && i.kind === "pet" && i.price);
  if (!pet || state.inventory.includes(id) || state.rpg.coins < pet.price)
    return false;
  state.rpg.coins -= pet.price;
  state.inventory.push(id);
  return true;
}
// Avant la version 0.26, le petit détective et la commande de Rose comptaient comme « Comprendre une histoire ».
// Leurs réponses rejoignent leur propre notion ; aucune n'est perdue.
function separateClues(raw) {
  const wrong = (e) => typeof e?.fingerprint === "string" && /^(play:detective:|market:0:)/.test(e.fingerprint);
  if (Array.isArray(raw.history)) for (const e of raw.history) if (e?.skill === "reading" && wrong(e)) e.skill = "clues";
  const from = raw.skills?.reading, to = raw.skills?.clues;
  if (!Array.isArray(from?.evidence) || !Array.isArray(to?.evidence)) return;
  const moved = from.evidence.filter(wrong);
  if (!moved.length) return;
  from.evidence = from.evidence.filter((e) => !wrong(e));
  to.evidence = [...to.evidence, ...moved].sort((a, b) => a.at - b.at).slice(-200);
  if (to.status === "unknown") to.status = "seen";
  if (!from.evidence.length) Object.assign(from, { due: 0, interval: 0 });
  from.level = from.evidence.length ? levelOf(from, "reading") : 0;
  to.level = levelOf(to, "clues");
}
// Trace d'une leçon au compagnon : essais ratés par étape, aides demandées, explication dite à voix haute.
const validTeach = (t) => Boolean(t) && typeof t === "object" && ["find", "do", "why", "help"].every((k) => Number.isInteger(t[k]) && t[k] >= 0 && t[k] < 100) && typeof t.said === "boolean";
const integer = (x) => Number.isSafeInteger(x) && x >= 0;
function validSession(raw, s) {
  if (!s || typeof s !== "object" || typeof s.id !== "string") return false;
  if (s?.contentRevision !== undefined && s.contentRevision !== 2) return false;
  if (s?.questionPerson !== undefined && (!integer(s.questionPerson) || s.questionPerson > 3)) return false;
  if (s?.questionTier !== undefined && (!integer(s.questionTier) || s.questionTier > maxTier(s.queue?.[s.index]))) return false;
  if (s?.progressive !== undefined && typeof s.progressive !== "boolean") return false;
  if (
    s?.questionSeed !== undefined &&
    (!integer(s.questionSeed) || s.questionSeed > 4294967295)
  )
    return false;
  if (
    s.adventure !== undefined &&
    (![0, 1, 2].includes(s.adventure) ||
      !s.id?.startsWith(`bridge:${s.adventure}:`) ||
      !Array.isArray(s.queue) ||
      s.queue.some(
        (id) => id !== ["number", "noun", "determiner"][s.adventure],
      ))
  )
    return false;
  if (s && typeof s.id === "string" && !validChapterSession(s)) return false;
  if (
    !s ||
    typeof s.id !== "string" ||
    !Array.isArray(s.queue) ||
    s.queue.length < 1 ||
    s.queue.length > 30 ||
    (s.mode === "general"
      ? !s.progressive || s.queue.some((id) => !inGeneral(id))
      : s.queue.some((id) => !raw.skills[id] || raw.skills[id].status !== "seen")) ||
    !integer(s.index) ||
    s.index > s.queue.length ||
    !integer(s.seed) ||
    !integer(s.started) ||
    !["normal", "discovery", "mini", "daily", "review", "bilan", "weak", "mix", "general", "conjugation", "personal"].includes(s.mode) ||
    typeof s.draft !== "string" ||
    s.draft.length > 500 ||
    typeof s.assisted !== "boolean" ||
    typeof s.feedback !== "string" ||
    !["", "unsure", "sure", "very"].includes(s.confidence) ||
    typeof s.answered !== "boolean" ||
    !Array.isArray(s.order) ||
    s.order.some((x) => !integer(x) || x > 20)
  )
    return false;
  if (s.questionBank !== undefined && s.questionBank !== 28) return false;
  return true;
}
export function validate(raw) {
  const fail = () => {
    throw Error("Sauvegarde invalide ou version non prise en charge.");
  };
  if (!raw || ![1, 2].includes(raw.version)) fail();
  raw = structuredClone(raw);
  if (raw.skills)
    for (const skill of extraSkills) {
      if (raw.skills[skill.id] === undefined)
        raw.skills[skill.id] = {
          status: "unknown",
          level: 0,
          evidence: [],
          due: 0,
          interval: 0,
        };
    }
  separateClues(raw);
  if (raw.version === 1) {
    raw = structuredClone(raw);
    if (!raw.skills || !Number.isSafeInteger(raw.stars) || raw.stars < 0)
      fail();
    raw.skills.multiplication ??= {
      status: "unknown",
      level: 0,
      evidence: [],
      due: 0,
      interval: 0,
    };
    raw.rpg = defaultRpg(raw.stars);
    if (raw.inventory?.includes("crown")) {
      raw.rpg.owned.push("head-crown");
      if (raw.outfit === "crown") raw.rpg.equipped.head = "head-crown";
    }
    if (raw.inventory?.includes("hat")) {
      raw.rpg.owned.push("head-hat");
      if (raw.outfit === "hat") raw.rpg.equipped.head = "head-hat";
    }
    raw.version = 2;
  }
  if (!validVillage(raw.village)) fail();
  if (!validRpg(raw.rpg)) fail();
  // Chambre : sauvegardes antérieures sans chambre.
  for (const k of castleNewSlots) raw.rpg.castle[k] ??= null;
  raw.rpg.room ??= defaultRoom();
  for (const s of roomSlots) raw.rpg.room[s] ??= null;
  if (!validMarket(raw.market)) fail();
  if (!validWordGame(raw.wordGame)) fail();
  if (!validHomework(raw.homework)) fail();
  if (!validImposed(raw.imposed)) fail();
  if (!validDictation(raw.dictation) || !validDictationLog(raw.dictationLog) || !validOffscreen(raw.offscreen)) fail();
  if (!validPoem(raw.poem) || !validPoemLog(raw.poemLog)) fail();
  // Devoirs : l'ancienne poésie, les anciens mots et les anciennes leçons rejoignent la liste.
  adoptTasks(raw);
  // Une partie en pause devenue illisible ne doit jamais bloquer la sauvegarde.
  if (!validActivity(raw.activity)) delete raw.activity;
  const pal = cleanPal(raw.pal);
  if (pal) raw.pal = pal;
  else delete raw.pal;
  const hamlet = cleanHamlet(raw.hamlet);
  if (hamlet) raw.hamlet = hamlet;
  else delete raw.hamlet;
  if (!validDiscovery(raw.discovery)) fail();
  if (!validPlacement(raw.placement)) fail();
  if (
    raw.marketDecor !== undefined &&
    !["rose", "sage", "gold"].includes(raw.marketDecor)
  )
    fail();
  const base = fresh();
  const ids = items.map((x) => x.id);
  const validEvidence = (e) =>
    e &&
    typeof e.correct === "boolean" &&
    typeof e.assisted === "boolean" &&
    typeof e.skip === "boolean" &&
    dimensions.includes(e.dimension) &&
    Number.isFinite(e.at) &&
    e.at >= 0 &&
    typeof e.fingerprint === "string" &&
    e.fingerprint.length < 500;
  // Détails de suivi parent : facultatifs, jamais bloquants (valeurs invalides simplement retirées).
  if (Array.isArray(raw.history))
    for (const e of raw.history) {
      if (!e || typeof e !== "object") continue;
      for (const k of ["prompt", "answer", "expected", "mission"])
        if (k in e) typeof e[k] === "string" ? (e[k] = e[k].slice(0, k === "prompt" ? 140 : 80)) : delete e[k];
      if ("ms" in e && !(Number.isFinite(e.ms) && e.ms >= 0)) delete e.ms;
      else if ("ms" in e) e.ms = Math.min(e.ms, 600000);
      for (const k of ["hints", "pos"]) if (k in e && !(Number.isInteger(e[k]) && e[k] >= 0 && e[k] < 100)) delete e[k];
      if ("ease" in e && typeof e.ease !== "boolean") delete e.ease;
      if ("tier" in e && (!integer(e.tier) || e.tier > maxTier(e.skill))) delete e.tier;
      if ("person" in e && (!integer(e.person) || e.person > 3)) delete e.person;
      if ("teach" in e && !validTeach(e.teach)) delete e.teach;
      if ("probe" in e && (typeof e.probe !== "boolean" || e.tier === undefined)) delete e.probe;
    }
  if (
    typeof raw.name !== "string" ||
    raw.name.length > 40 ||
    !integer(raw.stars) ||
    !integer(raw.seeds) ||
    !Array.isArray(raw.inventory) ||
    raw.inventory.some((x) => !ids.includes(x)) ||
    !Array.isArray(raw.completed) ||
    raw.completed.some((x) => typeof x !== "string") ||
    !Array.isArray(raw.history) ||
    raw.history.length > 1000 ||
    raw.history.some((e) => !validEvidence(e) || !base.skills[e.skill])
  )
    fail();
  if (
    !Array.isArray(raw.garden) ||
    !GARDEN_SIZES.includes(raw.garden.length) ||
    raw.garden.some(
      (x) =>
        x !== null && !items.some((i) => i.id === x && i.kind === "garden"),
    )
  )
    fail();
  // Niveaux des plantes : absents des sauvegardes antérieures (tous à 0).
  raw.gardenLevels ??= Array(raw.garden.length).fill(0);
  if (
    !Array.isArray(raw.gardenLevels) ||
    raw.gardenLevels.length !== raw.garden.length ||
    raw.gardenLevels.some(
      (x, i) => !Number.isInteger(x) || x < 0 || x > 2 || (x > 0 && !raw.garden[i]),
    )
  )
    fail();
  for (const id of Object.keys(base.skills)) {
    const s = raw.skills?.[id];
    if (
      !s ||
      !["unknown", "seen", "not_seen"].includes(s.status) ||
      !integer(s.level) ||
      s.level > 5 ||
      !integer(s.interval) ||
      !Number.isFinite(s.due) ||
      s.due < 0 ||
      !Array.isArray(s.evidence) ||
      s.evidence.length > 200 ||
      s.evidence.some((e) => !validEvidence(e))
    )
      fail();
  }
  if (
    !raw.settings ||
    typeof raw.settings.sound !== "boolean" ||
    typeof raw.settings.motion !== "boolean"
  )
    fail();
  // Réglages et suivis ajoutés après coup : tous facultatifs.
  const st = raw.settings;
  if (st.pin !== undefined && !(typeof st.pin === "string" && /^\d{4}$/.test(st.pin))) fail();
  if (
    (st.length !== undefined && !SESSION_LENGTHS.includes(st.length)) ||
    (st.textSize !== undefined && !["normal", "large"].includes(st.textSize)) ||
    (st.slow !== undefined && typeof st.slow !== "boolean") ||
    (st.lastExport !== undefined && !(Number.isFinite(st.lastExport) && st.lastExport >= 0)) ||
    (st.exportSnooze !== undefined && !(Number.isFinite(st.exportSnooze) && st.exportSnooze >= 0))
  )
    fail();
  if (
    raw.daily !== undefined &&
    !(
      typeof raw.daily?.day === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(raw.daily.day) &&
      typeof raw.daily.done === "boolean"
    )
  )
    fail();
  if (
    raw.stickersSeen !== undefined &&
    !(
      Array.isArray(raw.stickersSeen) &&
      raw.stickersSeen.length <= 100 &&
      raw.stickersSeen.every((x) => typeof x === "string" && x.length < 40)
    )
  )
    fail();
  if (
    raw.newRoomGift !== undefined &&
    !shop.some((i) => i.id === raw.newRoomGift && i.kind === "room")
  )
    fail();
  for (const [key, kind] of [
    ["outfit", "outfit"],
    ["pet", "pet"],
  ])
    if (
      raw[key] !== null &&
      (!raw.inventory.includes(raw[key]) ||
        !items.some((i) => i.id === raw[key] && i.kind === kind))
    )
      fail();
  if (raw.session !== null && !validSession(raw, raw.session)) fail();
  // Mission rangée le temps d'une révision imposée : si elle n'est plus lisible, on la laisse partir.
  if (raw.parked !== undefined && (!raw.parked || !validSession(raw, raw.parked))) delete raw.parked;
  return structuredClone(raw);
}
export const LEGACY_KEY = "academie.save.v1";
export const KEY = "academie.save.v2";
export function load(storage) {
  const current = storage.getItem(KEY);
  const text = current || storage.getItem(LEGACY_KEY);
  if (!text) return fresh();
  try {
    const raw = JSON.parse(text),
      state = validate(raw);
    if (raw.version === 1 && !storage.getItem(KEY + ".backup-before-v2"))
      storage.setItem(KEY + ".backup-before-v2", text);
    if (!current) storage.setItem(KEY, JSON.stringify(state));
    return state;
  } catch {
    throw Error(
      "La sauvegarde locale ne peut pas être lue. Exportez-la avant toute réinitialisation.",
    );
  }
}
export function save(storage, state) {
  validate(state);
  storage.setItem(KEY, JSON.stringify(state));
}
