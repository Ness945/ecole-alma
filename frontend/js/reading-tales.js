// « Je lis une histoire » : l'enfant lit seule, répond, puis touche la phrase qui prouve sa réponse.
// Règles pures : app.js garde la partie en cours et enregistre les réponses (voir docs/ACTIVITIES.md).
import { tales } from "./reading-tales-data.js";
const b = (text, action, attr = "", cls = "") => `<button class="${cls}" data-action="act-${action}" ${attr}>${text}</button>`;
// Espaces insécables : ni « ? » ni guillemet seul en début ou en fin de ligne.
const esc = (x) => String(x).replace(/ (?=[?!:;»])/g, "\u00a0").replace(/« /g, "«\u00a0").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const LEVELS = ["", "Petites histoires", "Histoires moyennes", "Grandes histoires"];
const KINDS = { info: "Je cherche dans le texte", order: "Je remets dans l’ordre", pronoun: "De qui, de quoi parle-t-on ?", infer: "Je réfléchis avec les indices", word: "Je comprends un mot" };
const PROOF = { info: "Quelle phrase te l’a dit ? Touche-la.", infer: "Quelle phrase t’a aidée à trouver ? Touche-la.", pronoun: "Quelle phrase dit de qui ou de quoi on parle ? Touche-la.", word: "Quelle phrase t’aide à comprendre ce mot ? Touche-la." };
export const taleOf = (g) => tales.find((t) => t.id === g?.tale);
export const sentences = (t) => t.text.flat();
export const questionOf = (g) => taleOf(g).q[g.k];
// Le réglage de lecture choisi reste le même d'une histoire à l'autre, jusqu'à la fermeture.
let comfort = { big: false, ruler: false };
function shuffled(n, rng, avoidSorted) {
  const out = Array.from({ length: n }, (_, i) => i);
  do
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
  while (avoidSorted && out.every((v, i) => v === i));
  return out;
}
const setQuestion = (g, k, rng) => {
  const q = taleOf(g).q[k];
  return Object.assign(g, { phase: "ask", k, mix: shuffled(q.a.length, rng, q.t === "order"), pick: [], tries: 0, out: [], proofs: [], hints: 0, spoke: false, result: "", pane: "question" });
};
// Lignes courtes, coupées entre deux mots, pour suivre le texte ligne à ligne.
export const linesOf = (t, big = false) => {
  const out = [], max = big ? 25 : 30;
  t.text.forEach((para, p) => {
    let line = "";
    for (const word of para.join(" ").split(/ (?![?!:;»–])(?<!« )/)) {
      if (line && line.length + 1 + word.length > max) {
        out.push({ p, text: line });
        line = word;
      } else line += (line ? " " : "") + word;
    }
    out.push({ p, text: line });
  });
  return out;
};
export const readTimes = (state, id) => state.completed.filter((c) => c.startsWith(`act:reading-tales:${id}:`)).length;
// Première histoire jamais lue ; si tout est lu, celle qui l'a été le moins souvent.
export const nextTale = (state) => {
  const times = tales.map((t) => readTimes(state, t.id));
  return tales[times.indexOf(Math.min(...times))];
};
function start(state, data, rng = Math.random) {
  const t = tales.find((x) => x.id === data.tale);
  if (!t) return null;
  return { ...setQuestion({ tale: t.id }, 0, rng), phase: "read", pane: "text", heard: false, good: 0, line: 0, ...comfort };
}
const assisted = (g) => g.heard || g.spoke || g.hints > 0;
const marked = (g) => g.phase !== "read" && g.phase !== "proof" && (g.hints > 1 || g.tries > 0 || g.phase === "done");
function entryOf(g, right, error = "") {
  const t = taleOf(g), q = questionOf(g), list = (l) => l.map((i) => q.a[i]).join(" ").slice(0, 80);
  return {
    skill: "reading", correct: right, assisted: assisted(g), skip: false,
    // Ranger des étapes n'est ni reconnaître ni écrire : c'est une manipulation.
    dimension: q.t === "order" ? "manipulation" : "recognition",
    fingerprint: `tale:${t.id}:${g.k}`, error, hints: g.hints,
    prompt: `${t.title} — ${q.q}`.slice(0, 140), answer: list(g.pick), expected: q.t === "order" ? q.a.join(" ").slice(0, 80) : q.a[0],
  };
}
function check(g) {
  const q = questionOf(g), sort = q.t === "order";
  if (g.pick.length !== (sort ? q.a.length : 1)) return {};
  const right = g.pick.every((v, i) => v === i), first = g.tries === 0;
  if (right) {
    if (first && !assisted(g)) g.good++;
    g.result = first ? "first" : "second";
    // La phrase est déjà montrée après un essai manqué ou une aide complète : inutile de la redemander.
    const prove = first && !sort && g.hints < 2;
    g.phase = prove ? "proof" : "done";
    return { ...(first && !prove ? { entry: entryOf(g, true) } : {}), focus: prove ? ".tale-proof button" : ".tale-go" };
  }
  const entry = first ? { entry: entryOf(g, false, `reading_${q.t}`) } : {};
  if (first) {
    g.tries = 1;
    if (sort) g.pick = g.pick.slice(0, g.pick.findIndex((v, i) => v !== i));
    else (g.out = [...g.pick]), (g.pick = []);
    return { ...entry, focus: ".tale-choices button:not(:disabled)" };
  }
  Object.assign(g, { tries: 2, result: "shown", phase: "done", pick: sort ? q.a.map((_, i) => i) : [0] });
  return { focus: ".tale-go" };
}
function proof(g, i) {
  const q = questionOf(g);
  if (g.phase !== "proof" || !Number.isInteger(i) || i < 0 || i >= sentences(taleOf(g)).length || g.proofs.includes(i)) return {};
  g.proofs.push(i);
  const ok = q.p.includes(i);
  if (!ok && g.proofs.length < 2) return { focus: ".tale-proof button:not(:disabled)" };
  g.phase = "done";
  g.pane = "question";
  // Une preuve manquée deux fois est signalée, sans changer la réussite de la réponse.
  return { entry: entryOf(g, true, ok ? "" : "reading_proof"), focus: ".tale-go" };
}
function act(g, name, data = {}, rng = Math.random) {
  const t = taleOf(g), q = questionOf(g), i = Number(data.i);
  if (name === "size" || name === "ruler") {
    const key = name === "size" ? "big" : "ruler";
    g[key] = !g[key];
    g.line = 0;
    comfort = { big: g.big, ruler: g.ruler };
    return { focus: `[data-action="act-${name}"]` };
  }
  if (name === "line" && g.ruler) {
    g.line = Math.max(0, Math.min(linesOf(t, g.big).length - 1, g.line + (Number(data.by) < 0 ? -1 : 1)));
    return { focus: `[data-action="act-line"][data-by="${Number(data.by) < 0 ? -1 : 1}"]:not(:disabled)` };
  }
  if (name === "pane" && g.phase !== "read") {
    g.pane = data.pane === "text" ? "text" : "question";
    return { focus: `[data-pane="${g.pane}"]` };
  }
  if (name === "hear" && ["read", "ask"].includes(g.phase)) {
    if (data.what === "question" && g.phase === "ask") g.spoke = true;
    else g.heard = true;
    return { say: data.what === "question" && g.phase === "ask" ? [q.q, ...g.mix.map((m) => q.a[m])].join(" ") : sentences(t).join(" ") };
  }
  if (name === "go" && g.phase === "read") return (g.phase = "ask"), (g.pane = "question"), { focus: ".tale-choices button" };
  if (name === "proof") return proof(g, i);
  if (name === "next" && g.phase === "done") {
    if (g.k === t.q.length - 1) return (g.finished = true), {};
    setQuestion(g, g.k + 1, rng);
    return { focus: ".tale-choices button" };
  }
  if (g.phase !== "ask") return {};
  if (name === "pick" && g.mix.includes(i) && !g.out.includes(i)) {
    if (q.t !== "order") g.pick = [i];
    else g.pick = g.pick.includes(i) ? g.pick.filter((v) => v !== i) : [...g.pick, i];
    return { focus: `.tale-choices [data-i="${i}"]` };
  }
  if (name === "hint" && g.hints < 2) return g.hints++, { focus: g.hints < 2 ? '[data-action="act-hint"]' : ".tale-choices button:not(:disabled)" };
  return name === "check" ? check(g) : {};
}
function key(g, k) {
  if (g.ruler && ["ArrowDown", "ArrowUp"].includes(k) && g.phase === "read") return act(g, "line", { by: k === "ArrowUp" ? -1 : 1 });
  if (g.phase === "ask" && /^[1-4]$/.test(k) && g.mix[k - 1] !== undefined) return act(g, "pick", { i: g.mix[k - 1] });
  return null;
}
/* Affichage */
// Dans une citation, les guillemets de l'histoire deviennent des guillemets simples.
const quote = (g, i) => `«\u00a0${esc(sentences(taleOf(g))[i].replace(/« ?/g, "“").replace(/ ?»/g, "”"))}\u00a0»`;
function lunaSays(g) {
  const q = questionOf(g), sort = q.t === "order";
  if (g.phase === "proof") return g.proofs.length ? `Cette phrase ne suffit pas. ${esc(q.h)}` : esc(`Oui, c’est ça ! ${PROOF[q.t]}`);
  if (g.phase === "done") {
    const missed = g.proofs.length && !q.p.includes(g.proofs.at(-1)),
      start = { first: g.proofs.length && !missed ? "Bravo, bonne preuve !" : missed ? "Ta réponse est juste." : "Oui, c’est ça !", second: "Bravo, tu as trouvé en relisant !", shown: sort ? "Voici le bon ordre." : `${esc(`La réponse est : « ${q.a[0].replace(/\.$/, "")} ».`)}` }[g.result];
    return `${start} ${esc(q.w)}${missed ? ` La phrase qui aide, c’est\u00a0: ${quote(g, q.p[0])}` : ""}`;
  }
  if (g.tries) {
    if (!sort) return `Pas encore. Relis bien cette phrase\u00a0: ${quote(g, q.p[0])}`;
    return g.pick.length || g.hints > 1 ? "Regarde les phrases surlignées dans le texte. Elles t’aident à trouver la suite." : "Pas encore. Relis les phrases surlignées dans le texte : que se passe-t-il en premier ?";
  }
  if (g.hints > 1) return sort ? "Regarde les phrases surlignées dans le texte." : `Relis bien cette phrase\u00a0: ${quote(g, q.p[0])}`;
  return g.hints ? esc(q.h) : "";
}
function textView(g, state) {
  const t = taleOf(g), q = questionOf(g), marks = marked(g) ? (q.t === "order" ? q.p : g.phase === "done" && q.p.includes(g.proofs.at(-1)) ? [g.proofs.at(-1)] : [q.p[0]]) : [];
  let n = 0;
  const lines = g.ruler && !marks.length ? linesOf(t, g.big) : null;
  const body = lines
    ? `<div class="tale-lines">${lines.map((l, i) => `<span class="${i === g.line ? `now ${g.phase === "read" ? "act-feedback" : ""}` : ""} ${i && lines[i - 1].p !== l.p ? "para" : ""}" ${i === g.line ? 'aria-current="true"' : ""}>${esc(l.text)}</span>`).join("")}</div><div class="tale-ruler">${b("▲", "line", `data-by="-1" aria-label="Ligne d’avant" ${g.line ? "" : "disabled"}`)}${b("▼ Ligne suivante", "line", `data-by="1" ${g.line < lines.length - 1 ? "" : "disabled"}`)}</div>`
    : t.text.map((para) => `<p>${para.map((s) => (marks.includes(n++) ? `<mark>${esc(s)}</mark>` : esc(s))).join(" ")}</p>`).join("");
  const listen = ["read", "ask"].includes(g.phase) ? b("🔊 Écouter", state.settings.sound ? "hear" : "listen", 'data-what="text" aria-label="Écouter l’histoire"', "tale-tool") : "";
  return `<article class="panel tale-text ${g.big ? "big" : ""}"><h2><span aria-hidden="true">${t.icon}</span> ${esc(t.title)}</h2><div class="tale-tools" role="group" aria-label="Réglages de lecture">${b("<b>A+</b> Plus grand", "size", `aria-pressed="${g.big}"`, "tale-tool")}${b("☰ Ligne à ligne", "ruler", `aria-pressed="${g.ruler}"`, "tale-tool")}${listen}</div>${body}${g.heard && listen ? '<p class="tale-note">Tu as écouté l’histoire : c’est une lecture avec aide.</p>' : ""}</article>`;
}
function choicesView(g) {
  const q = questionOf(g), sort = q.t === "order", done = g.phase !== "ask";
  const list = sort && done ? q.a.map((_, i) => i) : g.mix;
  return `<div class="tale-choices" role="group" aria-label="${sort ? "Étapes à ranger" : "Réponses"}">${list
    .map((i) => {
      const at = g.pick.indexOf(i), on = at >= 0, out = g.out.includes(i), sign = sort ? (on ? at + 1 : "") : done && on ? "✓" : out ? "✕" : on ? "●" : "";
      return b(`<i aria-hidden="true">${sign}</i><span>${esc(q.a[i])}</span>`, "pick", `data-i="${i}" ${sort ? `aria-label="${esc(q.a[i])}${on ? ` Numéro ${at + 1}.` : ""}"` : ""} aria-pressed="${on}" ${done || out ? "disabled" : ""}`, `${on ? "on" : ""} ${done && on ? "right" : ""} ${out ? "out" : ""}`);
    })
    .join("")}</div>`;
}
function askView(g, state) {
  const t = taleOf(g), q = questionOf(g), sort = q.t === "order", done = g.phase === "done", say = lunaSays(g);
  const luna = say || !done ? `<p class="tale-luna ${say ? "act-feedback" : ""}" role="status">${say ? `<span aria-hidden="true">🦄</span> ${say}` : ""}</p>` : "";
  const buttons = done
    ? b(g.k === t.q.length - 1 ? "J’ai fini l’histoire" : "Question suivante →", "next", "", "primary tale-go")
    : `${b("Je valide", "check", g.pick.length === (sort ? q.a.length : 1) ? "" : "disabled", "primary")}${g.hints < 2 && !g.tries ? b(g.hints ? "💡 Montre-moi la phrase" : "💡 Aide de Luna", "hint") : ""}${b("🔊 La question", state.settings.sound ? "hear" : "listen", 'data-what="question" aria-label="Écouter la question"')}`;
  return `<section class="panel tale-ask"><p class="tale-kind">Question ${g.k + 1} sur ${t.q.length} · ${KINDS[q.t]}</p><h2>${esc(q.q)}</h2>${sort && !done ? '<p class="tale-note">Touche les étapes, de la première à la dernière.</p>' : ""}${choicesView(g)}${luna}<div class="play-actions">${buttons}</div></section>`;
}
function proofView(g) {
  const t = taleOf(g), q = questionOf(g);
  let n = 0;
  return `<section class="panel tale-proof ${g.big ? "big" : ""}"><p class="tale-kind">Question ${g.k + 1} sur ${t.q.length} · Je prouve ma réponse</p><h2>${esc(q.q)}</h2><p class="tale-answer"><span aria-hidden="true">✓</span> ${esc(q.a[0])}</p><p class="tale-luna act-feedback" role="status"><span aria-hidden="true">🦄</span> ${lunaSays(g)}</p><div class="tale-sentences" role="group" aria-label="Phrases de l’histoire">${t.text
    .map((para) => `<div>${para.map((s) => { const i = n++, out = g.proofs.includes(i); return b(`${out ? "✕ " : ""}${esc(s)}`, "proof", `data-i="${i}" ${out ? "disabled" : ""}`); }).join("")}</div>`)
    .join("")}</div></section>`;
}
function view(g, state) {
  if (g.phase === "proof") return `<div class="tale-page">${proofView(g)}</div>`;
  if (g.phase === "read") return `<div class="tale-page reading">${textView(g, state)}<div class="play-actions">${b("J’ai lu, je réponds →", "go", "", "primary")}</div></div>`;
  const tab = (pane, text) => b(text, "pane", `data-pane="${pane}" aria-pressed="${g.pane === pane}"`);
  return `<div class="tale-page asking show-${g.pane}"><div class="tale-tabs" role="group" aria-label="Que veux-tu voir ?">${tab("text", "📖 Le texte")}${tab("question", "💬 La question")}</div>${textView(g, state)}${askView(g, state)}</div>`;
}
function menu(state, paused) {
  const next = nextTale(state), count = tales.filter((t) => readTimes(state, t.id)).length;
  const card = (t) => {
    const read = readTimes(state, t.id) > 0, now = t === next;
    return b(`<span class="tale-icon" aria-hidden="true">${t.icon}</span><strong>${esc(t.title)}</strong><small>${esc(t.kind)}</small>${now ? "<em>★ À lire maintenant</em>" : read ? "<em>✓ Lue</em>" : ""}`, "start", `data-tale="${t.id}"`, `${now ? "suggested" : ""} ${read ? "read" : ""}`);
  };
  const resume = taleOf(paused);
  return `<section class="panel tale-menu"><h2>Quelle histoire veux-tu lire ?</h2><p>Lis à ton rythme, puis réponds à Luna. Tu peux relire quand tu veux.</p>${count ? `<p class="tale-count">${count === tales.length ? "Tu as lu toutes les histoires. Tu peux les relire !" : `${count} histoire${count > 1 ? "s" : ""} lue${count > 1 ? "s" : ""} sur ${tales.length}.`}</p>` : ""}${resume ? `<div class="play-actions">${b(`Continuer « ${esc(resume.title)} » →`, "resume", "", "primary")}</div>` : ""}${[1, 2, 3].map((l) => `<h3>${LEVELS[l]}</h3><div class="tale-list">${tales.filter((t) => t.level === l).map(card).join("")}</div>`).join("")}</section>`;
}
const art = () => `<svg viewBox="0 0 130 112" aria-hidden="true"><ellipse cx="65" cy="101" rx="50" ry="7" fill="#3b2a5c" opacity=".14"/><path d="M12 34Q40 24 65 38Q90 24 118 34V92Q90 82 65 96Q40 82 12 92Z" fill="#8a5fc7"/><path d="M18 30Q42 20 65 34V89Q42 76 18 86Z" fill="#fffdf6"/><path d="M112 30Q88 20 65 34V89Q88 76 112 86Z" fill="#fff6df"/><path d="M27 42Q42 36 56 43M27 53Q42 47 56 54M27 64Q42 58 56 65M74 65Q88 58 103 64" fill="none" stroke="#a394bd" stroke-width="3.5" stroke-linecap="round"/><path d="M74 54Q88 47 103 53" fill="none" stroke="#f0b93a" stroke-width="7" stroke-linecap="round"/><path d="M89 6l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z" fill="#ffcf4a" stroke="#3b2a5c" stroke-width="2" stroke-linejoin="round"/><circle cx="42" cy="13" r="4" fill="#ff8f9c"/><circle cx="57" cy="20" r="3" fill="#6cc7e0"/></svg>`;
// Une partie sauvegardée doit pouvoir reprendre exactement où elle en était.
function valid(g) {
  const t = taleOf(g), q = t?.q?.[g.k], n = q?.a.length, sort = q?.t === "order";
  const ints = (l, max, len) => Array.isArray(l) && l.length <= len && new Set(l).size === l.length && l.every((v) => Number.isInteger(v) && v >= 0 && v < max);
  const upTo = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
  if (!q || !["read", "ask", "proof", "done"].includes(g.phase) || !["text", "question"].includes(g.pane)) return false;
  if (![g.heard, g.spoke, g.big, g.ruler].every((v) => typeof v === "boolean")) return false;
  if (!ints(g.mix, n, n) || g.mix.length !== n || !ints(g.pick, n, sort ? n : 1) || !ints(g.out, n, 1) || g.out.includes(0) || g.pick.some((v) => g.out.includes(v))) return false;
  if (!ints(g.proofs, sentences(t).length, 2) || !upTo(g.tries, 2) || !upTo(g.hints, 2) || !upTo(g.good, g.k + 1) || !upTo(g.line, linesOf(t, g.big).length - 1)) return false;
  if (g.phase === "read") return g.k === 0 && !g.tries && !g.result;
  if (g.phase === "ask") return g.tries < 2 && !g.result && !g.proofs.length;
  if (g.pick.length !== (sort ? n : 1) || g.pick.some((v, i) => v !== i)) return false;
  if (g.phase === "proof") return !sort && !g.tries && g.hints < 2 && g.result === "first" && g.proofs.length < 2 && !g.proofs.some((i) => q.p.includes(i));
  return ["first", "second", "shown"].includes(g.result);
}
export const readingTales = {
  id: "reading-tales",
  title: "Je lis une histoire",
  short: "Lis, réponds et trouve la preuve",
  art, menu, start, act, key, view, valid,
  // Le bouton « Écouter » passe par « hear », qui note l'aide ; ceci sert quand le son est coupé.
  speech: (g) => (g.phase === "read" ? sentences(taleOf(g)).join(" ") : questionOf(g).q),
  flag(g) {
    if (g.phase === "read") return null;
    const q = questionOf(g), sort = q.t === "order";
    return { prompt: `${taleOf(g).title} : ${q.q}`, options: g.mix.map((i) => q.a[i]), expected: sort ? q.a.join(" puis ") : q.a[0] };
  },
  rewardId: (g) => g.tale,
  praise: (g) => (g.good === taleOf(g).q.length ? "Tout juste du premier coup !" : g.good > 1 ? `Bravo, ${g.good} réponses trouvées toute seule !` : "Bravo, histoire terminée !"),
};
