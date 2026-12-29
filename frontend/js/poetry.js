import { dayKey } from "./core.js";
// Ma poésie : trois jeux pour apprendre un texte par cœur, repris d'École Alma.
// Le texte vient du parent et reste dans la sauvegarde : aucun poème sous droits dans le dépôt.
export const defaultPoem = {
  title: "Le petit nuage",
  text: "Un petit nuage blanc\nSe promène avec le vent.\nIl salue la montagne,\nLa rivière et la campagne.\nPuis il pleure, sans raison,\nTout au-dessus des maisons.\nLes jardins lui disent merci :\nMille fleurs ont grandi ici !",
};
export const poemGames = {
  order: {
    title: "Les vers mélangés",
    icon: "🧵",
    short: "Remets les vers dans l’ordre.",
  },
  words: {
    title: "Les mots envolés",
    icon: "🍃",
    short: "Remets les mots partis avec le vent.",
  },
  show: {
    title: "Le grand spectacle",
    icon: "🎭",
    short: "Récite avec de moins en moins de mots.",
  },
};
const MAX_ROUNDS = 4;
export const versesOf = (p) =>
  String(p?.text ?? "")
    .split("\n")
    .map((v) => v.trim())
    .filter(Boolean);
export const hasPoem = (state) => versesOf(state.poem).length > 1;
export const poemOf = (state) => (hasPoem(state) ? state.poem : defaultPoem);
// Un mot sans la ponctuation qui l'entoure ; « l’hiver » et « arc-en-ciel » restent entiers.
export function splitWord(token) {
  const [, before, word, after] = token.match(
    /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u,
  );
  return { before, word, after };
}
function shuffle(list, rng) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
// Les strophes écrites par le parent, séparées par une ligne vide, sont respectées.
// Une strophe de plus de six vers, ou un texte sans ligne vide, se travaille par quatre vers.
export function stanzas(poem) {
  const blocks = String(poem?.text ?? "").split(/\n[^\S\n]*\n/).map((text) => versesOf({ text })).filter((v) => v.length);
  const out = [];
  for (const block of blocks) {
    const parts = block.length > (blocks.length > 1 ? 6 : 4) ? byFour(block) : [block];
    // Un vers isolé rejoint la strophe précédente : seul, il n'a rien à remettre en ordre.
    if (parts[0].length === 1 && out.length) out.at(-1).push(...parts.shift());
    out.push(...parts);
  }
  if (out.length > 1 && out[0].length === 1) out[1].unshift(...out.shift());
  return out;
}
function byFour(verses) {
  const out = [];
  for (let i = 0; i < verses.length; i += 4) out.push(verses.slice(i, i + 4));
  if (out.length > 1 && out.at(-1).length === 1) {
    const last = out.pop();
    out.at(-1).push(...last);
  }
  return out;
}
// Deux vers qui ne diffèrent que par la ponctuation ou une majuscule sont interchangeables pour l'enfant.
const plain = (v) => v.toLocaleLowerCase("fr").normalize("NFC").replace(/[^\p{L}\p{N}]+/gu, " ").trim() || v;
const fits = (g, option, slot) => {
  const r = g.rounds[g.round], a = r.options[option], b = r.answers[slot];
  return option !== null && (a === b || (g.kind === "order" && plain(a) === plain(b)));
};
function orderRound(verses, rng) {
  // Un refrain seul (« La la la » deux fois) n'a pas d'ordre à retrouver.
  if (new Set(verses.map(plain)).size < 2) return null;
  let options = shuffle(verses, rng);
  if (options.every((v, i) => plain(v) === plain(verses[i])))
    options = [...options.slice(1), options[0]];
  return { answers: verses, options };
}
function wordsRound(verses, rng) {
  const lines = verses.map((v) => v.split(/\s+/).map(splitWord));
  const pick = (min) => {
    const found = [];
    for (const c of shuffle(
      lines.flatMap((l, line) => l.map((w, at) => ({ line, at, word: w.word }))),
      rng,
    ))
      if (
        found.length < 3 &&
        c.word.length >= min &&
        !found.some(
          (f) =>
            f.line === c.line ||
            f.word.toLocaleLowerCase("fr") === c.word.toLocaleLowerCase("fr"),
        )
      )
        found.push(c);
    return found;
  };
  let holes = pick(4);
  if (holes.length < 2) holes = pick(2);
  if (holes.length < 2) return null;
  holes.sort((a, b) => a.line - b.line || a.at - b.at);
  const answers = holes.map((h) => h.word);
  return {
    lines,
    holes: holes.map(({ line, at }) => ({ line, at })),
    answers,
    options: shuffle(answers, rng),
  };
}
// Empreinte courte du texte : elle change avec les mots, pas avec la ponctuation.
export function textKey(poem) {
  let n = 5381;
  for (const c of versesOf(poem).map(plain).join("/")) n = (Math.imul(n, 33) ^ c.codePointAt(0)) >>> 0;
  return n.toString(36);
}
export function newPoemGame(state, kind, rng = Math.random) {
  if (!Object.hasOwn(poemGames, kind)) return null;
  const poem = poemOf(state),
    verses = versesOf(poem);
  const base = {
    kind,
    title: poem.title,
    text: textKey(poem),
    round: 0,
    helped: false,
    errors: 0,
    solved: false,
    finished: false,
    feedback: "",
  };
  if (kind === "show")
    return { ...base, verses, rounds: [0, 0.5, 1], seen: [] };
  const make = kind === "order" ? orderRound : wordsRound;
  const all = stanzas(poem)
    .map((v) => make(v, rng))
    .filter(Boolean);
  if (!all.length) return null;
  // Une longue poésie se joue en plusieurs fois : la partie suivante reprend plus loin, sauf si le texte a changé.
  const mine = (e) => e.game === kind && e.title === poem.title && (e.text === undefined ? e.at >= (poem.at ?? 0) : e.text === base.text);
  const played = (state.poemLog ?? []).filter(mine), last = played.at(-1)?.from;
  const next = last === undefined ? (played.length * MAX_ROUNDS) % all.length : last + MAX_ROUNDS;
  const from = all.length > MAX_ROUNDS && next < all.length ? next : 0;
  const g = { ...base, from, rounds: all.slice(from, from + MAX_ROUNDS) };
  resetSlots(g);
  return g;
}
function resetSlots(g) {
  const n = g.rounds[g.round].answers.length;
  g.placed = Array(n).fill(null);
  g.fixed = Array(n).fill(false);
  g.target = null;
}
const free = (g) =>
  g.target !== null && g.placed[g.target] === null
    ? g.target
    : g.placed.indexOf(null);
export function placeOption(g, option) {
  if (g.kind === "show" || g.solved || g.finished) return;
  const r = g.rounds[g.round];
  if (!(option in r.options) || g.placed.includes(option)) return;
  const slot = free(g);
  g.placed[slot] = option;
  g.target = null;
  g.feedback = "";
  if (g.placed.includes(null)) return;
  g.placed.forEach((o, i) => {
    g.fixed[i] = fits(g, o, i);
  });
  settle(g);
}
function settle(g) {
  if (g.fixed.every(Boolean)) {
    g.solved = true;
    g.feedback = "Bravo, tout est à sa place !";
    return;
  }
  if (g.placed.includes(null)) return;
  g.errors++;
  g.placed = g.placed.map((o, i) => (g.fixed[i] ? o : null));
  const ok = g.fixed.filter(Boolean).length;
  g.feedback = `${ok ? `${ok === 1 ? "Un morceau est déjà" : `${ok} morceaux sont déjà`} bien placé${ok > 1 ? "s" : ""}. ` : ""}Relis à voix haute et essaie encore.`;
}
export function touchSlot(g, slot) {
  if (g.kind === "show" || g.solved || !(slot in g.placed) || g.fixed[slot])
    return;
  g.placed[slot] = null;
  g.target = slot;
}
export function poemHint(g) {
  if (g.finished || g.solved) return;
  g.helped = true;
  if (g.kind === "show") {
    const hidden = hiddenWords(g).filter((k) => !g.seen.includes(k));
    g.seen.push(...hidden.filter((_, i) => i % 2 === 0));
    g.feedback = "Voilà quelques mots pour t’aider.";
    return;
  }
  // Un morceau posé au mauvais endroit laisse la place au bon.
  const slot = g.placed.findIndex((o, i) => !fits(g, o, i));
  const option = g.rounds[g.round].options.findIndex((_, o) => fits(g, o, slot) && !g.placed.some((p, i) => p === o && fits(g, p, i)));
  g.placed = g.placed.map((o) => (o === option ? null : o));
  g.placed[slot] = option;
  g.fixed[slot] = true;
  g.target = null;
  g.feedback = "Luna en a remis un à sa place. À toi pour la suite !";
  if (g.placed.includes(null)) return;
  // Le plateau est plein : les morceaux justes restent, les autres reviennent, sans compter d'erreur.
  g.fixed = g.placed.map((o, i) => fits(g, o, i));
  if (g.fixed.every(Boolean)) return settle(g);
  g.placed = g.placed.map((o, i) => (g.fixed[i] ? o : null));
  g.feedback = "Luna en a remis un à sa place. Replace ceux qui sont revenus.";
}
// Clés « vers-mot » des mots cachés à cette étape du spectacle.
export function hiddenWords(g) {
  const part = g.rounds[g.round];
  if (!part) return [];
  let n = 0;
  return g.verses.flatMap((v, i) =>
    v.split(/\s+/).flatMap((t, j) => {
      const { word } = splitWord(t);
      if (!word) return [];
      if (part === 1) return [`${i}-${j}`];
      return word.length > 2 && n++ % 2 ? [`${i}-${j}`] : [];
    }),
  );
}
export function revealWord(g, key) {
  if (g.kind !== "show" || g.seen.includes(key) || !hiddenWords(g).includes(key))
    return;
  g.seen.push(key);
  if (g.seen.length > 2) g.helped = true;
}
export function nextRound(g) {
  if (g.finished || (g.kind !== "show" && !g.solved)) return;
  g.feedback = "";
  if (g.round === g.rounds.length - 1) {
    g.finished = true;
    return;
  }
  g.round++;
  g.solved = false;
  if (g.kind === "show") g.seen = [];
  else resetSlots(g);
}
export function logPoem(state, g, at = Date.now()) {
  state.poemLog = [
    ...(state.poemLog ?? []),
    {
      game: g.kind,
      title: g.title,
      helped: g.helped,
      errors: Math.min(g.errors, 99),
      at,
      text: g.text,
      ...(g.from === undefined ? {} : { from: g.from }),
    },
  ].slice(-60);
}
const isDate = (d) => {
  if (!/^\d{4}-\d\d-\d\d$/.test(d)) return false;
  const t = new Date(d + "T00:00:00Z");
  return !Number.isNaN(+t) && t.toISOString().startsWith(d);
};
// Retourne un message d'erreur, ou enregistre et retourne "".
export function savePoem(state, { title, text, due }, at = Date.now()) {
  const poem = {
    title: String(title).trim().slice(0, 80) || "Ma poésie",
    text: String(text).replace(/\r/g, "").trim(),
    due: isDate(due) ? due : "",
    at,
    ...keptHeard(state),
  };
  if (poem.text.length > 3000)
    return "Le texte est trop long : 3 000 caractères au maximum.";
  const verses = versesOf(poem);
  if (verses.length < 2)
    return "Écrivez au moins deux vers, un par ligne.";
  if (new Set(verses).size < 2)
    return "Écrivez au moins deux vers différents, un par ligne.";
  state.poem = poem;
  return "";
}
// Un texte vide et daté : la suppression se transmet aussi aux autres appareils.
export function removePoem(state, at = Date.now()) {
  state.poem = { title: "", text: "", due: "", at, ...keptHeard(state) };
}
// Récitations constatées par un adulte : un fait daté, sans récompense ni maîtrise. Une seule par jour et par texte.
const keptHeard = (state) => (state.poem?.heard ? { heard: state.poem.heard } : {});
const oncePerDay = (list) => {
  const days = new Map();
  for (const h of [...list].sort((a, b) => a.at - b.at || Number(a.alone) - Number(b.alone))) days.set(`${h.text}|${dayKey(h.at)}`, h);
  return [...days.values()].sort((a, b) => a.at - b.at || (a.text < b.text ? -1 : 1)).slice(-40).map((h) => ({ ...h }));
};
export function hearPoem(state, alone, at = Date.now()) {
  const p = poemOf(state), heard = { title: p.title, text: textKey(p), alone: Boolean(alone), at };
  // Date nulle : la poésie offerte ne remplacera jamais un texte saisi sur un autre appareil.
  state.poem ??= { title: "", text: "", due: "", at: 0 };
  state.poem.heard = oncePerDay([...(state.poem.heard ?? []), heard]);
}
export const wasHeard = (state) => (state.poem?.heard ?? []).some((h) => h.text === textKey(poemOf(state)));
const shortText = (t, max) => typeof t === "string" && t.length <= max;
export function validPoem(p) {
  return (
    p === undefined ||
    (!!p &&
      typeof p === "object" &&
      typeof p.title === "string" &&
      p.title.length <= 80 &&
      typeof p.text === "string" &&
      p.text.length <= 3000 &&
      (p.due === "" || (typeof p.due === "string" && isDate(p.due))) &&
      Number.isFinite(p.at) &&
      (p.heard === undefined ||
        (Array.isArray(p.heard) &&
          p.heard.length <= 40 &&
          p.heard.every((h) => h && shortText(h.title, 80) && shortText(h.text, 12) && typeof h.alone === "boolean" && Number.isFinite(h.at)))))
  );
}
export function validPoemLog(log) {
  return (
    log === undefined ||
    (Array.isArray(log) &&
      log.length <= 60 &&
      log.every(
        (e) =>
          e &&
          Object.hasOwn(poemGames, e.game) &&
          typeof e.title === "string" &&
          e.title.length <= 80 &&
          typeof e.helped === "boolean" &&
          Number.isInteger(e.errors) &&
          e.errors >= 0 &&
          e.errors <= 99 &&
          Number.isFinite(e.at) &&
          (e.text === undefined || shortText(e.text, 12)) &&
          (e.from === undefined || (Number.isInteger(e.from) && e.from >= 0 && e.from <= 3000)),
      ))
  );
}
export function mergePoems(out, newer, older) {
  if (older.poem && (!newer.poem || older.poem.at > newer.poem.at))
    out.poem = structuredClone(older.poem);
  const heard = [...(newer.poem?.heard ?? []), ...(older.poem?.heard ?? [])];
  if (heard.length) out.poem.heard = oncePerDay(heard);
  if (older.poemLog) {
    const seen = new Set();
    out.poemLog = [...(newer.poemLog ?? []), ...older.poemLog]
      .filter((e) => {
        const k = `${e.game}|${e.at}`;
        return !seen.has(k) && seen.add(k);
      })
      .sort((a, b) => a.at - b.at)
      .slice(-60)
      .map((e) => ({ ...e }));
  }
}
export function daysLeft(due, now = new Date()) {
  if (!due) return null;
  const [y, m, d] = due.split("-").map(Number);
  return Math.round(
    (Date.UTC(y, m - 1, d) -
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) /
      864e5,
  );
}
export const isDueSoon = (state, now = new Date()) =>
  hasPoem(state) && (daysLeft(state.poem.due, now) ?? -1) >= 0;

const esc = (x) =>
  String(x).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const b = (text, action, attr = "", cls = "") =>
  `<button class="${cls}" data-action="poem-${action}" ${attr}>${text}</button>`;
const longDate = (due) =>
  new Date(due + "T12:00:00").toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
export function dueText(state) {
  if (!isDueSoon(state)) return "";
  const n = daysLeft(state.poem.due);
  return n === 0
    ? "C’est aujourd’hui que tu la récites !"
    : n === 1
      ? "C’est pour demain !"
      : `Pour le ${longDate(state.poem.due)} : encore ${n} jours.`;
}
export const heardStar = (state) => (wasHeard(state) ? '<p class="poem-heard"><span aria-hidden="true">⭐</span> Tu l’as récitée à un adulte.</p>' : "");
export function poemTeaser(state) {
  const p = poemOf(state);
  return `<section class="words-banner poem-banner"><span aria-hidden="true">🪶</span><div><p class="eyebrow">MA POÉSIE</p><h2>${esc(p.title)}</h2><p>${dueText(state) || "Trois jeux pour l’apprendre par cœur."}</p>${heardStar(state)}</div>${b("Apprendre ma poésie →", "open")}</section>`;
}
export function poemMenu(state) {
  const p = poemOf(state);
  return `<div class="poem-page">${dueText(state) ? `<p class="notice">${dueText(state)}</p>` : ""}<div class="poem-games">${Object.entries(
    poemGames,
  )
    .map(
      ([id, g]) =>
        `<button class="poem-card" data-action="poem-start" data-game="${id}"><span aria-hidden="true">${g.icon}</span><strong>${g.title}</strong><small>${g.short}</small></button>`,
    )
    .join("")}</div><article class="panel poem-sheet"><h2>${esc(p.title)}</h2>${heardStar(state)}<p>${stanzas(p).map((s) => s.map(esc).join("<br>")).join("</p><p>")}</p>${b("🔊 Écouter la poésie", "listen", "", "small")}</article>${hasPoem(state) ? "" : '<p class="sub">Un parent peut ajouter la poésie de l’école dans l’espace parent.</p>'}</div>`;
}
function slot(g, i, cls = "") {
  const o = g.placed[i],
    r = g.rounds[g.round];
  return `<button class="poem-slot ${cls} ${g.fixed[i] ? "good" : ""} ${free(g) === i ? "next" : ""}" data-action="poem-slot" data-index="${i}" ${g.fixed[i] ? "disabled" : ""} aria-label="Place ${i + 1} : ${o === null ? "vide" : esc(r.options[o])}">${o === null ? "&nbsp;" : esc(r.options[o])}</button>`;
}
function board(g) {
  const r = g.rounds[g.round];
  const rest = r.options
    .map((o, i) =>
      g.placed.includes(i) ? "" : b(esc(o), "place", `data-index="${i}"`, "poem-piece"),
    )
    .join("");
  if (g.kind === "order")
    return `<p class="poem-say">Touche les vers un par un, dans l’ordre de la poésie.</p><ol class="poem-order">${r.answers.map((_, i) => `<li>${slot(g, i)}</li>`).join("")}</ol><div class="poem-pieces lines">${rest}</div>`;
  return `<p class="poem-say">Touche un mot pour le remettre à sa place.</p><div class="panel poem-sheet"><p>${r.lines
    .map((l, line) =>
      l
        .map((w, at) => {
          const i = r.holes.findIndex((h) => h.line === line && h.at === at);
          return `${esc(w.before)}${i < 0 ? esc(w.word) : slot(g, i, "gap")}${esc(w.after)}`;
        })
        .join(" "),
    )
    .join("<br>")}</p></div><div class="poem-pieces">${rest}</div>`;
}
function stage(g) {
  const hidden = hiddenWords(g);
  return `<p class="poem-say">${["Lis la poésie à voix haute, en mettant le ton.", "Des mots se cachent. Récite quand même !", "Sans regarder : c’est ton spectacle !"][g.round]}${g.round ? " Si tu bloques, touche un mot caché." : ""}</p><div class="panel poem-sheet"><p>${g.verses
    .map((v, i) =>
      v
        .split(/\s+/)
        .map((t, j) => {
          const key = `${i}-${j}`;
          if (!hidden.includes(key) || g.seen.includes(key))
            return hidden.includes(key) ? `<mark>${esc(t)}</mark>` : esc(t);
          const w = splitWord(t);
          return `${esc(w.before)}<button class="poem-veil" data-action="poem-reveal" data-key="${key}" aria-label="Mot caché">${"•".repeat(Math.min(6, Math.max(2, w.word.length)))}</button>${esc(w.after)}`;
        })
        .join(" "),
    )
    .join("<br>")}</p></div>`;
}
export function poemView(g) {
  if (g.finished)
    return `<section class="panel poem-page poem-end"><span aria-hidden="true">🌟</span><h2>${g.kind === "show" ? "Quel beau spectacle !" : "Bravo, la poésie est réparée !"}</h2><p>${g.gift ? "Tu gagnes 3 étoiles, 2 graines et 10 pièces." : "Tu as déjà gagné tes étoiles pour ce jeu aujourd’hui. Rejouer aide ta mémoire !"}</p><div class="poem-actions">${b("Rejouer", "start", `data-game="${g.kind}"`)}${b("Choisir un autre jeu", "open", "", "primary")}</div></section>`;
  const last = g.round === g.rounds.length - 1;
  return `<div class="poem-page"><p class="eyebrow">${esc(g.title)} · ${g.round + 1} sur ${g.rounds.length}</p>${g.kind === "show" ? stage(g) : board(g)}<p class="word-feedback" role="status">${g.feedback}</p><div class="poem-actions">${g.kind === "show" ? b(g.round ? "J’ai récité !" : "J’ai lu !", "next", "", "primary") : g.solved ? b(last ? "Terminer" : "La suite →", "next", "", "primary") : ""}${g.solved || (g.kind === "show" && !g.round) ? "" : b("💡 Aide de Luna", "hint")}</div></div>`;
}
export function poemParentPanel(state, draft) {
  const p = draft ?? (hasPoem(state) ? state.poem : { title: "", text: "", due: "" });
  const log = (state.poemLog ?? []).slice(-5).reverse(), heard = (state.poem?.heard ?? []).slice(-5).reverse();
  const day = (at) => new Date(at).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
  return `<section class="panel poem-parent"><p class="eyebrow">Poésie de l’école</p><h2>La poésie à apprendre</h2><p>Copiez le texte avec un vers par ligne et une ligne vide entre les strophes. Il sert aux trois jeux de « Ma poésie » et reste dans la sauvegarde.</p><form id="poem-form"><label>Titre <input name="title" type="text" maxlength="80" value="${esc(p.title)}"></label><label>À savoir pour le <input name="due" type="date" value="${esc(p.due)}"></label><label>Texte <textarea name="text" rows="9" maxlength="3000">${esc(p.text)}</textarea></label><div class="poem-actions"><button class="primary">Enregistrer la poésie</button>${hasPoem(state) ? b("Retirer cette poésie", "remove", 'type="button"') : ""}</div></form><h3>Je l’ai entendue réciter</h3><p>« ${esc(poemOf(state).title)} », aujourd’hui :</p><div class="poem-actions">${b("Avec un peu d’aide", "heard", 'data-alone="0"')}${b("Toute seule", "heard", 'data-alone="1"')}</div>${heard.length ? `<ul>${heard.map((h) => `<li>${day(h.at)} : ${esc(h.title)}, ${h.alone ? "toute seule" : "avec un peu d’aide"}.</li>`).join("")}</ul>` : ""}<p class="sub">C’est votre constat, gardé à part des jeux. L’enfant voit une petite étoile, sans autre gain.</p>${
    log.length
      ? `<h3>Les jeux</h3><ul>${log.map((e) => `<li>${day(e.at)} : ${poemGames[e.game].title}, ${esc(e.title)}. ${e.helped ? "Avec de l’aide" : e.errors ? `Sans aide, ${e.errors} essai${e.errors > 1 ? "s" : ""} à reprendre` : "Sans aide"}.</li>`).join("")}</ul><p class="sub">Pour « Le grand spectacle », l’enfant indique avoir récité : l’application n’écoute pas.</p>`
      : ""
  }</section>`;
}
