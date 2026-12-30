// « Apprendre à mon compagnon » : une copie à corriger, un geste, une explication, puis un essai facultatif toute seule.
// Trois jours plus tard, un exemple neuf sans méthode affichée. Contrat des ateliers : docs/ACTIVITIES.md.
import { families, ids, drawSheet, linesOf, reasonsOf } from "./pal-families.js";
import { actions, esc, memoryFrame, tidy } from "./pal-scenes.js";
import { candidate, facts, hatched, isDue, learnPage, open, pageOf, pupil, seenKeys, settlePal, visited } from "./luna-memory.js";
import { mascot } from "./pal-art.js";
import { village } from "./village.js";
const b = (text, action, attr = "", cls = "") => `<button type="button" class="${cls}" data-action="act-${action}" ${attr}>${text}</button>`;
const OVER = ["learned", "after", "power"];
const LUNA = '<img class="pal-luna" src="./assets/luna.png" alt="" width="120" height="120">';
const face = (state) => (hatched(state) ? mascot(village(state)) : LUNA);
const maths = (g) => families[g.f].subject === "Mathématiques";
// L'exemple travaillé : celui de la copie, ou celui de l'essai quand on le refait ensemble.
export const item = (g) => (g.mode === "check" ? families[g.f].make(g.next) : families[g.f].make(g.key, g.code));
const trial = (g) => families[g.f].make(g.next);
const lines = (g) => linesOf(g.f, g);
const reasons = (g) => reasonsOf(g.f, g);
const right = (g) => (g.phase === "find" ? g.bad : reasons(g).indexOf(item(g).why));

export function newLesson(id, { seen = [], seed = 1, code, mode = "lesson" } = {}) {
  const s = drawSheet(id, code, seen, seed);
  return { mode, f: id, ...s, phase: mode === "check" ? "try" : "find", w: actions[id].start(), out: [], draft: "", msg: "", miss: 0, tr: { find: 0, do: 0, why: 0, help: 0 }, said: false, asked: 0, sent: false, alone: false, saved: false, finished: false };
}
function step(g, phase, msg = "") {
  Object.assign(g, { phase, msg, out: [], miss: 0, draft: "" });
  return { focus: ".pal-task" };
}
const bump = (g, k) => (g.tr[k] = Math.min(99, g.tr[k] + 1));
const taught = (g) => {
  const x = item(g);
  return { skill: g.f, correct: true, assisted: true, skip: false, dimension: "recognition", fingerprint: `pal:lecon:${g.f}:${g.key}`, prompt: `Leçon au compagnon : ${x.topic}`.slice(0, 140), answer: x.topic.slice(0, 80), expected: x.topic.slice(0, 80), error: "", hints: Math.min(99, g.tr.help), teach: { ...g.tr, said: g.said } };
};
// Même empreinte que dans les missions : un exemple déjà vu ailleurs reste le même exemple.
const attempt = (g, answer, skip = false) => {
  const x = trial(g), correct = !skip && same(answer, x.answer);
  g.sent = true;
  return { skill: g.f, correct, assisted: g.asked > 0, skip, dimension: "production", fingerprint: `${g.f}:${x.prompt}:${x.answer}`, prompt: x.prompt.slice(0, 140), answer: String(answer).slice(0, 80), expected: x.answer, error: correct ? "" : skip ? "dont_know" : "needs_practice", hints: g.asked };
};
const clean = (t) => String(t ?? "").trim().toLowerCase().normalize("NFC");
const same = (a, x) => clean(a) === clean(x);
const bare = (t) => clean(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function learned(g, msg = "") {
  return step(g, "learned", msg);
}
function afterDo(g, msg) {
  if (actions[g.f].result) return step(g, "result", msg);
  return afterResult(g, msg);
}
const afterResult = (g, msg) => (g.mode === "check" ? learned(g) : step(g, "why", `${msg} Mais pourquoi ma ligne était-elle fausse ?`));

function choose(g, i) {
  const list = g.phase === "find" ? lines(g) : reasons(g);
  if (!(i in list) || g.out.includes(i)) return {};
  if (i !== right(g)) {
    bump(g, g.phase);
    g.out.push(i);
    g.miss++;
    g.msg = g.phase === "find" ? "Celle-ci est juste. Regarde les deux autres." : "Hum, avec mes objets, ça ne marche pas. Tu as une autre idée ?";
    return {};
  }
  if (g.phase === "find") return step(g, "do", g.tr.find ? "Oui, c’est bien celle-là. Tu peux me montrer ?" : "Tu as l’œil ! Tu peux me montrer comment faire ?");
  return { ...learned(g), entry: taught(g) };
}
function manipulate(g, data) {
  const r = actions[g.f].tap(item(g), g.w, data);
  if (!r) return {};
  g.msg = r.msg;
  if (r.done) return afterDo(g, r.msg);
  if (r.wrong) {
    bump(g, "do");
    // Après trois essais, Luna montre calmement le geste.
    if (++g.miss >= 3) {
      const h = actions[g.f].help(item(g), g.w);
      g.miss = 0;
      if (h?.done) return afterDo(g, `Regardons ensemble. ${h.msg}`);
      g.msg = `Regardons ensemble. ${h?.msg ?? ""}`;
    }
  }
  return {};
}
function type(g, key) {
  if (key === "back") g.draft = g.draft.slice(0, -1);
  else if (/^\d$/.test(key) && g.draft.length < 3) g.draft += key;
  return {};
}
function result(g) {
  if (!g.draft) return {};
  const x = item(g);
  if (same(g.draft, x.answer)) return afterResult(g, `Oui, ${x.good} !`);
  bump(g, "do");
  g.draft = "";
  g.miss++;
  if (g.miss >= 3) return afterResult(g, `Comptons ensemble : ${x.good}.`);
  g.msg = g.f === "sub_borrow" ? "Pas encore. Compte les paniers de dix en dix, puis les pommes." : "Pas encore. Compte les boîtes de dix en dix, puis les cristaux.";
  return {};
}
// L'essai toute seule : une seule réponse enregistrée, la première validée.
function answer(g, value) {
  const text = clean(value), x = trial(g);
  if (!text) return {};
  if (!same(text, x.answer) && bare(text) === bare(x.answer)) return ((g.draft = String(value).slice(0, 30)), (g.msg = "Presque : regarde bien les accents."), {});
  const entry = g.sent ? null : attempt(g, text);
  const send = (r) => ({ ...r, ...(entry ? { entry } : {}) });
  if (same(text, x.answer)) {
    g.alone = Boolean(entry && !entry.assisted);
    if (g.mode === "check") return send(g.alone ? step(g, "power") : learned(g, "Tu as trouvé avec un indice. On en refera un autre dans quelques jours."));
    return send(step(g, "after", g.alone ? "Tu as trouvé toute seule !" : "Bravo, tu y es arrivée !"));
  }
  if (g.mode === "check") return send(together(g));
  if (++g.miss >= 2) return send(step(g, "after", `On le regarde ensemble : ${x.good}`));
  g.draft = "";
  g.msg = x.hint;
  g.asked = Math.min(9, g.asked + 1);
  return send({});
}
function together(g) {
  g.w = actions[g.f].start();
  return step(g, "do", "Ce n’est pas grave du tout. On le refait ensemble, avec les objets.");
}
function unsure(g) {
  const entry = g.sent ? null : attempt(g, "", true), r = g.mode === "check" ? together(g) : step(g, "after", `On le regarde ensemble : ${trial(g).good}`);
  return { ...r, ...(entry ? { entry } : {}) };
}
function help(g) {
  if (g.phase === "try") {
    g.asked = Math.min(9, g.asked + 1);
    g.msg = trial(g).hint;
    return {};
  }
  bump(g, "help");
  if (g.phase === "do") {
    const r = actions[g.f].help(item(g), g.w);
    if (r?.done) return afterDo(g, r.msg);
    g.msg = r?.msg ?? g.msg;
  } else if (g.phase === "result") g.msg = "Compte d’abord les paquets de dix : 10, 20, 30… Ajoute ensuite ce qui reste.";
  else {
    const i = [0, 1, 2].find((k) => k !== right(g) && !g.out.includes(k));
    if (i !== undefined) g.out.push(i);
    g.msg = i === undefined ? "Il n’en reste qu’une. À toi de la toucher !" : g.phase === "find" ? "Luna a vérifié une ligne : elle est juste." : "Luna enlève une explication qui ne va pas.";
  }
  return {};
}
const PLACES = ["world", "pal", "pal-book"];
function act(g, name, data = {}) {
  if (g.finished) return {};
  if (name === "finish" && OVER.includes(g.phase)) {
    g.finished = true;
    return { go: PLACES.includes(data.to) ? data.to : "world" };
  }
  if (name === "try" && g.phase === "learned" && g.mode === "lesson") return step(g, "try", "À ton tour de chercher. Je te regarde sans rien dire.");
  if (OVER.includes(g.phase)) return {};
  if (name === "hint") return help(g);
  if (name === "choose" && ["find", "why"].includes(g.phase)) return choose(g, Number(data.i));
  if (name === "adult" && g.phase === "why") return ((g.said = true), { ...learned(g), entry: taught(g) });
  if (name === "do" && g.phase === "do") return manipulate(g, data);
  if (name === "key" && (g.phase === "result" || (g.phase === "try" && maths(g)))) return type(g, data.key);
  if (name === "check") return g.phase === "result" ? result(g) : g.phase === "try" ? answer(g, maths(g) ? g.draft : data.answer) : {};
  if (name === "unsure" && g.phase === "try") return unsure(g);
  return {};
}
function key(g, k) {
  const typing = g.phase === "result" || (g.phase === "try" && maths(g));
  if (typing && /^\d$/.test(k)) return type(g, k);
  if (typing && k === "Backspace") return type(g, "back");
  if (typing && k === "Enter") return act(g, "check");
  if (["find", "why"].includes(g.phase) && /^[123]$/.test(k)) return choose(g, Number(k) - 1);
  return null;
}

const int = (n, a, z) => Number.isInteger(n) && n >= a && n <= z;
function valid(g) {
  if (!g || !Object.hasOwn(families, g.f) || !["lesson", "check"].includes(g.mode)) return false;
  const f = families[g.f], a = actions[g.f];
  if (!Object.hasOwn(f.codes, g.code) || !f.make(g.key, g.code) || !f.make(g.next) || !Array.isArray(g.others) || g.others.length !== 2 || !g.others.every((k) => typeof k === "string" && f.make(k))) return false;
  if (!["find", "do", "result", "why", "try", ...OVER].includes(g.phase) || (g.phase === "result" && !a.result) || (g.mode === "check" && ["find", "why", "after"].includes(g.phase))) return false;
  if (!int(g.bad, 0, 2) || !int(g.turn, 0, 2) || !int(g.miss, 0, 9) || !int(g.asked, 0, 9) || !g.w || !a.valid(item(g), g.w)) return false;
  if (!Array.isArray(g.out) || !g.out.every((i) => int(i, 0, 2)) || (["find", "why"].includes(g.phase) && g.out.includes(right(g)))) return false;
  if (!g.tr || !["find", "do", "why", "help"].every((k) => int(g.tr[k], 0, 99))) return false;
  return [g.said, g.sent, g.alone, g.saved, g.finished].every((x) => typeof x === "boolean") && typeof g.msg === "string" && g.msg.length <= 400 && typeof g.draft === "string" && g.draft.length <= 30;
}

/* Affichage */
const PAD = (g) => `<div class="play-pad" role="group" aria-label="Clavier de chiffres">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => b(n, "key", `data-key="${n}"`)).join("")}${b("⌫", "key", 'data-key="back" aria-label="Effacer"')}${b(0, "key", 'data-key="0"')}${b("OK", "check", g.draft ? "" : "disabled", "primary")}</div>`;
const typed = (g, text) => `<p class="pal-typed" aria-live="polite">${tidy(text)} = <b>${esc(g.draft) || "?"}</b></p>${PAD(g)}`;
const choices = (g, list, cls) => `<div class="pal-choices ${cls}">${list.map((t, i) => b(tidy(t), "choose", `data-i="${i}" ${g.out.includes(i) ? "disabled" : ""}`)).join("")}</div>`;
export function task(g) {
  const x = item(g);
  return { find: "Une ligne est fausse. Laquelle ?", do: actions[g.f].task(x, g.w), result: `Combien font ${x.topic} ?`, why: "Explique-moi pourquoi.", try: trial(g).prompt, learned: "C’est toi qui me l’as appris !", after: trial(g).good, power: "Tu as trouvé toute seule !" }[g.phase];
}
const opening = (g, state) => (g.mode === "check" ? "Je cherche de mon côté, sans rien dire." : hatched(state) ? "J’ai fait trois lignes. Tu peux regarder ma copie ?" : "J’ai fait trois lignes. L’œuf nous écoute. Tu regardes ma copie ?");
function board(g, state) {
  const x = item(g);
  if (g.phase === "find") return choices(g, lines(g), "sheet");
  if (g.phase === "do") return `${g.mode === "lesson" ? `<p class="pal-fault"><s>${tidy(x.bad)}</s></p>` : `<p class="pal-fault">${tidy(x.prompt)}</p>`}${actions[g.f].view(x, g.w)}`;
  if (g.phase === "result") return `${actions[g.f].view(x, g.w, true)}${typed(g, x.topic)}`;
  if (g.phase === "why") return `${choices(g, reasons(g), "")}<div class="play-actions">${b("🗣️ Je l’explique à un adulte", "adult")}</div>`;
  if (g.phase === "try")
    return maths(g) ? (g.f === "number" ? typed(g, "Le nombre") : typed(g, trial(g).topic))
      : `<form class="answer pal-form" data-act="check"><input id="pal-answer" name="answer" aria-label="Ta réponse" value="${esc(g.draft)}" maxlength="30" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><button class="primary">Valider</button></form>`;
  const ex = g.phase === "power" || g.phase === "after" || g.mode === "check" ? g.next : g.key;
  return memoryFrame(g.f, ex, 2);
}
function buttons(g) {
  const home = (cls = "") => b("Retour chez moi", "finish", 'data-to="world"', cls);
  if (g.phase === "learned") return g.mode === "lesson" ? b("À moi d’essayer", "try", "", "primary") + home() : home("primary");
  if (g.phase === "after") return home("primary") + b("Voir son carnet", "finish", 'data-to="pal-book"');
  if (g.phase === "power") return b("Voir ce qu’il sait faire", "finish", 'data-to="pal"', "primary") + home();
  if (g.phase === "try") return b("💡 Un indice", "hint") + b("Je ne sais pas", "unsure");
  return b("💡 Aide-moi", "hint");
}
function says(g, state) {
  const x = item(g), name = pupil(state);
  if (g.phase === "learned") return `${g.msg} ${x.said}`.trim();
  if (g.phase === "power") return hatched(state) ? `Moi aussi, je sais refaire : ${families[g.f].method}. Je m’en souviendrai toujours !` : "Bravo ! L’œuf a tout entendu. Il te le montrera en sortant de sa coquille.";
  return g.msg || opening(g, state, name);
}
function view(g, state) {
  const over = OVER.includes(g.phase), steps = g.mode === "check" ? null : ["find", "do", "why"], at = { find: 0, do: 1, result: 1, why: 2 }[g.phase];
  const dots = steps && at !== undefined ? `<p class="pal-steps" role="img" aria-label="Étape ${at + 1} sur 3">${steps.map((_, i) => `<i class="${i <= at ? "on" : ""}"></i>`).join("")}</p>` : "";
  return `<section class="pal-lesson ${g.phase}">${dots}<div class="pal-desk"><div class="pal-face ${over ? "happy" : ""}">${face(state)}</div><p class="play-feedback act-feedback" role="status"><b>${esc(pupil(state))}</b> ${tidy(says(g, state))}</p></div><div class="pal-task" tabindex="-1"><p class="play-say">${tidy(task(g))}</p></div>${board(g, state)}<div class="play-actions">${buttons(g)}${b("🔊 Écouter", "listen", "", "quiet")}</div></section>`;
}
const speech = (g) => `${g.phase === "learned" ? item(g).said : g.msg} ${task(g)} ${g.phase === "why" ? reasons(g).join(" ") : ""}`.replace(/−/g, "moins").replace(/…/g, " ");

const art = () => `<svg viewBox="0 0 130 112" aria-hidden="true"><rect x="52" y="8" width="70" height="60" rx="10" fill="#4d7a5c" stroke="#3b2a5c" stroke-width="4"/><path d="M64 24H110M64 38H100M64 52H92" stroke="#fff" stroke-width="4" stroke-linecap="round"/><g transform="translate(0 32) scale(.62)">${mascot({ xp: 12, color: 0, friend: 0 }).replace(/^<svg[^>]*>|<\/svg>$/g, "").replace(/^/, '<g stroke="#503959" stroke-width="3" stroke-linejoin="round">')}</g></g></svg>`;
function menu(state, paused) {
  const best = candidate(state)?.id, name = pupil(state), list = ids.filter((id) => open(state, id)), near = list.filter((id) => visited(state, id) || id === "number"), far = list.filter((id) => !near.includes(id));
  const card = (id) => {
    const p = pageOf(state, id), f = families[id], due = isDue(p);
    const tag = due ? "🌟 Un problème neuf t’attend" : p?.kept !== undefined ? "🌟 Il sait le refaire" : p ? "📖 Dans son carnet" : id === best ? "⭐ Pour toi" : "";
    return b(`<span aria-hidden="true">${f.icon}</span><strong>${f.title}</strong><small>${f.method}</small>${tag ? `<small>${tag}</small>` : ""}`, "start", `data-f="${id}"`, id === best ? "suggested" : "");
  };
  if (!list.length) return '<section class="panel play-menu"><p>Ces leçons viendront plus tard.</p></section>';
  return `<section class="panel play-menu pal-menu"><div class="pal-face">${face(state)}</div><h2>${hatched(state) ? `Que veux-tu apprendre à ${esc(name)} ?` : "Que veux-tu montrer à Luna ?"}</h2>${hatched(state) ? "" : "<p>Dans son œuf, ton compagnon écoute déjà. Il s’en souviendra.</p>"}${paused ? `<div class="play-actions">${b(`Reprendre : ${families[paused.f].title}`, "resume", "", "primary")}</div>` : ""}<div class="play-levels">${near.map(card).join("")}</div>${far.length ? `<details class="course-fold"><summary>D’autres leçons (${far.length})</summary><div class="play-levels">${far.map(card).join("")}</div></details>` : ""}</section>`;
}
export const palLesson = {
  id: "pal",
  title: "Apprendre à mon compagnon",
  short: "Montre-lui comment faire",
  art, menu, act, key, view, speech, valid,
  start(state, data = {}, seed = Math.floor(Math.random() * 2 ** 32), now = Date.now()) {
    const best = candidate(state, now), id = data.f ?? best?.id;
    if (!Object.hasOwn(families, id ?? "") || !open(state, id)) return null;
    const mode = isDue(pageOf(state, id), now) ? "check" : "lesson", slip = facts(state, id, now).confusion;
    return newLesson(id, { seen: seenKeys(state, id), seed, mode, code: slip && !slip.settled ? slip.code : undefined });
  },
  // Une leçon devenue « pas encore abordée » ne se reprend pas.
  allowed: (state, g) => open(state, g.f),
  // Le compagnon note ce qu'il vient d'apprendre ; la suite se déduit des réponses.
  settle(state, g, now = Date.now()) {
    if (g.phase === "learned" && !g.saved) {
      learnPage(state, g.f, g.mode === "check" ? g.next : g.key, now);
      g.saved = true;
    }
    settlePal(state);
  },
  closable: (g) => OVER.includes(g.phase),
  flag(g) {
    const x = OVER.includes(g.phase) ? null : g.phase === "try" ? trial(g) : item(g);
    return x && { prompt: g.phase === "try" ? x.prompt : `Copie du compagnon : ${x.bad ?? x.prompt}`, expected: x.answer, step: g.phase };
  },
  rewardId: () => "lecon",
};
