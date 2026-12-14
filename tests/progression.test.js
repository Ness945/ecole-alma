import test from "node:test";
import assert from "node:assert/strict";
import { fresh, record, plan, easeFor, save, load, validate } from "../frontend/js/core.js";
import { exercise } from "../frontend/js/exercises.js";
import { mergeStates } from "../frontend/js/sync.js";
import {
  PRESENT, TIERED, maxTier, tierFor, tierLabel, probeTier, generalQueue, completePlacement,
  conjugationQueue, personFor, personalizedQueue,
} from "../frontend/js/progression.js";

function practice(state, id, count, correct, extra = {}) {
  state.skills[id].status = "seen";
  for (let i = 0; i < count; i++) {
    const at = Math.max(state.placement?.at || 0, state.history.at(-1)?.at || 0) + 1;
    record(state, id, {
      correct, assisted: false, skip: false, dimension: "production",
      fingerprint: id + at, tier: tierFor(state, id), ...extra,
    }, at);
  }
}

function begin(state, id = "bilan", started = 100) {
  return {
    id, started, queue: generalQueue(state), seed: 39, index: 0, mode: "general",
    progressive: true, contentRevision: 2, draft: "", assisted: false, feedback: "",
    confidence: "", answered: false, order: [],
  };
}

// Les observations du bilan restent séparées des preuves des missions ordinaires.
function probe(state, session, result = "auto") {
  const skill = session.queue[session.index];
  const person = personFor(state, session, skill);
  record(state, skill, {
    probe: true, mission: session.id, pos: session.index,
    fingerprint: session.id + session.index, dimension: "production",
    tier: probeTier(state, skill, session.id), ...(person === undefined ? {} : { person }),
    correct: result === "auto" || result === "helped", assisted: result === "helped" || result === "skip",
    skip: result === "skip",
  }, session.started + session.index);
  session.index++;
}

function assess(state, responses = {}, session = begin(state)) {
  const counts = {};
  for (const id of session.queue) {
    counts[id] = (counts[id] || 0) + 1;
    probe(state, session, responses[id]?.[counts[id] - 1]);
  }
  completePlacement(state, session, session.started + session.index);
}

function reload(state) {
  const data = new Map();
  const storage = { getItem: (key) => data.get(key), setItem: (key, value) => data.set(key, value) };
  save(storage, state);
  return load(storage);
}

test("La progression exige trois réussites consécutives sans aide et tient compte des difficultés persistantes", () => {
  const s = fresh();
  practice(s, "addition", 12, true, { prompt: "Combien font 2 + 5 ?", tier: undefined });
  assert.equal(tierFor(s, "addition"), 1, "les anciens petits calculs ne font pas sauter les dizaines");
  practice(s, "addition", 2, true);
  practice(s, "addition", 1, true, { assisted: true });
  practice(s, "addition", 2, true);
  assert.equal(tierFor(s, "addition"), 1);
  practice(s, "addition", 1, true);
  assert.equal(tierFor(s, "addition"), 2);
  assert.equal(tierFor(s, "subtract"), 1);
  practice(s, "addition", 2, false);
  assert.equal(tierFor(s, "addition"), 1);
  assert.ok(easeFor(s, "addition"));
  practice(s, "addition", 2, false, { ease: true, assisted: true });
  assert.equal(tierFor(s, "addition"), 0);
  practice(s, "addition", 3, true, { ease: true });
  assert.equal(tierFor(s, "addition"), 0);
});

test("Les paliers restent bornés, jusqu’aux centaines pour les calculs", () => {
  for (const id of TIERED) {
    const s = fresh();
    const max = ["addition", "subtract", "problem", "add_carry", "sub_borrow"].includes(id) ? 4 : 2;
    assert.equal(maxTier(id), max);
    for (let i = 0; i <= max; i++) assert.ok(tierLabel(id, i), id);
    practice(s, id, 15, true);
    assert.equal(tierFor(s, id), max, id);
    practice(s, id, 12, false);
    assert.equal(tierFor(s, id), 0, id);
  }
});

test("Un défi écrit est nécessaire pour passer aux retenues ou au changement de sujet", () => {
  for (const id of ["addition", "subtract", ...PRESENT]) {
    const s = fresh();
    practice(s, id, 6, true, { dimension: "recognition" });
    assert.equal(tierFor(s, id), 1);
    practice(s, id, 1, true);
    assert.equal(tierFor(s, id), 2);
    practice(s, id, 3, true, { tier: 1 });
    assert.equal(tierFor(s, id), 2, "les réussites sur un palier inférieur ne font pas progresser");
  }
});

test("Un élève déjà à l’aise conserve des occasions de reconnaissance et de production", () => {
  for (const id of ["addition", "subtract", "reading", ...PRESENT]) {
    const dims = new Set(Array.from({ length: 6 }, (_, turn) => exercise(id, 853 + turn, 2, turn, false, maxTier(id)).dimension));
    assert.ok(dims.has("recognition") && dims.has("production"), id);
  }
});

test("Les notions écartées par le parent restent hors du bilan et des missions adaptées", () => {
  const s = fresh();
  assert.deepEqual(personalizedQueue(s), []);
  const ids = generalQueue(s);
  assert.equal(ids.length, 20);
  s.skills.subtract.status = s.skills.etre.status = "not_seen";
  assert.throws(() => record(s, "subtract", { probe: true }));
  assert.deepEqual(generalQueue(s), ids.filter((id) => !["subtract", "etre"].includes(id)));
  assert.ok(!conjugationQueue(s).includes("etre"));
  assess(s);
  for (const id of ["subtract", "etre"]) {
    assert.equal(s.skills[id].status, "not_seen");
    assert.ok(!personalizedQueue(s).includes(id));
  }
  for (const id of ids) s.skills[id].status = "not_seen";
  assert.deepEqual(generalQueue(s), []);
  assert.deepEqual(conjugationQueue(s), []);
  assert.deepEqual(personalizedQueue(s), []);
});

test("Le bilan explore chaque notion séparément et retient le dernier niveau réussi sans aide", () => {
  const s = fresh();
  practice(s, "subtract", 2, false);
  const before = structuredClone(s.skills.subtract);
  assess(s, {
    subtract: ["wrong", "skip", "wrong"], problem: ["auto", "wrong"], neighbors: ["helped", "auto"],
    present_er: ["auto", "wrong", "auto", "auto"], avoir: ["auto", "helped"],
  });
  const trace = (id) => s.placement.results.filter((r) => r.skill === id);
  assert.deepEqual(trace("addition").map((r) => r.tier), [1, 2, 3]);
  assert.deepEqual(trace("neighbors").map((r) => r.tier), [1, 0]);
  assert.deepEqual(trace("present_er").map((r) => r.tier), [1, 2, 1, 2]);
  assert.deepEqual(trace("subtract").map((r) => r.result), ["wrong", "skip", "wrong"]);
  assert.deepEqual(trace("avoir").map((r) => r.result), ["auto", "helped"]);
  assert.deepEqual(new Set(trace("present_er").map((r) => r.person)), new Set([0, 1, 2, 3]));
  for (const [id, tier] of Object.entries({ addition: 3, subtract: 0, problem: 1, neighbors: 0, present_er: 2, avoir: 1 })) {
    assert.equal(tierFor(s, id), tier, id);
    assert.equal(s.skills[id].status, "seen", id);
  }
  assert.equal(easeFor(s, "subtract"), false, "les anciennes erreurs ne déclenchent plus l’aide");
  assert.equal(s.skills.addition.level, 0, "le bilan ne confère pas la maîtrise");
  assert.deepEqual(s.skills.subtract, before, "le bilan ne déplace pas les rappels ni les preuves");
  practice(s, "addition", 3, true);
  assert.equal(tierFor(reload(s), "addition"), 4);
});

test("La reprise préserve la question et un bilan inachevé ne remplace jamais le dernier bilan complet", () => {
  const s = fresh();
  assess(s);
  const previous = structuredClone(s.placement);
  const session = begin(s, "reprise", 200);
  s.session = session;
  for (let i = 0; i < 5; i++) probe(s, session, "wrong");
  const id = session.queue[session.index];
  session.questionTier = probeTier(s, id, session.id);
  session.questionPerson = personFor(s, session, id);
  session.questionSeed = 205;
  session.draft = "chant";
  const resumed = reload(s);
  assert.deepEqual(resumed.session, session);
  const question = (q) => exercise(q.queue[q.index], q.questionSeed, 2, q.index, false, q.questionTier, {
    person: q.questionPerson, written: true,
  });
  assert.deepEqual(question(resumed.session), question(session));
  assert.equal(probeTier(resumed, "addition", session.id), 1);
  completePlacement(resumed, resumed.session, 210);
  assert.deepEqual(resumed.placement, previous);
  assert.equal(tierFor(resumed, "addition"), 3);
  assert.throws(() => validate({ ...s, session: { ...session, questionPerson: 4 } }));
  assert.throws(() => validate({ ...s, session: { ...session, questionTier: 3 } }));
});

test("La synchronisation conserve le bilan le plus récent même si l’autre appareil a plus de missions", () => {
  const older = fresh(), newer = fresh();
  assess(older, {}, begin(older, "premier", 100));
  assess(newer, { addition: ["wrong", "wrong", "wrong"] }, begin(newer, "second", 200));
  older.completed.push("autre-mission");
  for (const pair of [[older, newer], [newer, older]]) {
    const merged = reload(mergeStates(...pair));
    assert.deepEqual(merged.placement, newer.placement);
    assert.equal(tierFor(merged, "addition"), 0);
    assert.ok(merged.completed.includes("autre-mission"));
  }
  const bad = structuredClone(newer);
  bad.placement.results[0].tier = 5;
  assert.throws(() => validate(bad));
  practice(newer, "number", 1000, true);
  assert.ok(!newer.history.some((e) => e.probe));
  assert.equal(tierFor(reload(newer), "addition"), 0);
});

test("Chaque groupe de quatre varie les personnes, les trois missions couvrent les douze combinaisons", () => {
  const s = fresh();
  for (let i = 0; i < 3; i++) {
    const session = { id: "conjugaison-" + i, mode: "conjugation" };
    const people = conjugationQueue(s).map((id) => {
      const person = personFor(s, session, id);
      practice(s, id, 1, true, { person, mission: session.id });
      return person;
    });
    for (const start of [0, 4]) assert.deepEqual(new Set(people.slice(start, start + 4)), new Set([0, 1, 2, 3]));
  }
  for (const id of PRESENT) assert.equal(new Set(s.history.filter((e) => e.skill === id).map((e) => e.person)).size, 4, id);
  practice(s, "avoir", 1, false, { person: 2, mission: "rappel" });
  assert.equal(personFor(s, { id: "suite" }, "avoir"), 2);
});

test("La mission personnalisée cible les difficultés, puis évolue avec les nouveaux résultats", () => {
  const s = fresh();
  assess(s, { subtract: ["wrong", "wrong", "wrong"], problem: ["wrong", "auto"], avoir: ["helped", "auto"] });
  const queue = personalizedQueue(s);
  assert.equal(queue.length, 6);
  assert.equal(queue[0], "subtract");
  assert.ok(queue.includes("avoir") && queue.includes("problem"));
  assert.deepEqual(plan(s, 5).slice(0, 2), queue.slice(0, 2));
  practice(s, "subtract", 5, true);
  assert.notEqual(personalizedQueue(s)[0], "subtract");
  s.skills.avoir.status = "not_seen";
  assert.ok(!personalizedQueue(s).includes("avoir"));
  assert.ok(!plan(s, 8).includes("avoir"));
});
