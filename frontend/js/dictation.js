// La dictée magique : Luna dit un mot, l'enfant le compose avec des lettres, puis l'écrit de mémoire.
export const DICTATION_WORDS = 5;
export const MAX_WORDS = 30;
export const defaultWords = ["maison", "jardin", "lapin", "école", "cheval", "fleur", "ballon", "hiver", "neige", "samedi", "bonjour", "soleil", "livre", "route", "mouton", "princesse", "château", "gâteau", "forêt", "dimanche"];
const WORD = /^\p{L}[\p{L}’ -]{0,23}$/u;
export const tidy = (w) => String(w).normalize("NFC").replace(/['ʼ`]/g, "’").replace(/\s+/g, " ").trim();
const lower = (w) => tidy(w).toLocaleLowerCase("fr");
export const wordsOf = (state) => (state.dictation?.words.length ? state.dictation.words : defaultWords);
export function saveWords(state, text, at = Date.now()) {
  const list = [...new Map(String(text).split(/[\n,;]+/).map(tidy).filter(Boolean).map((w) => [lower(w), w])).values()];
  const bad = list.find((w) => !WORD.test(w) || w.length < 2);
  if (bad) return `« ${bad.slice(0, 30)} » ne convient pas : des lettres seulement, de 2 à 24 caractères.`;
  if (list.length > MAX_WORDS) return `${MAX_WORDS} mots au maximum.`;
  state.dictation = { at, words: list };
  return "";
}
export const validDictation = (d) =>
  d === undefined || (!!d && Number.isFinite(d.at) && Array.isArray(d.words) && d.words.length <= MAX_WORDS && d.words.every((w) => typeof w === "string" && WORD.test(w)));
export const validDictationLog = (l) =>
  l === undefined || (Array.isArray(l) && l.length <= 200 && l.every((e) => e && typeof e.word === "string" && e.word.length <= 24 && typeof e.ok === "boolean" && Number.isFinite(e.at)));
export function mergeDictation(out, newer, older) {
  if (older.dictation && (!newer.dictation || older.dictation.at > newer.dictation.at)) out.dictation = structuredClone(older.dictation);
  if (!older.dictationLog) return;
  const seen = new Set();
  out.dictationLog = [...(newer.dictationLog ?? []), ...older.dictationLog]
    .filter((e) => !seen.has(`${e.word}|${e.at}`) && seen.add(`${e.word}|${e.at}`))
    .sort((a, b) => a.at - b.at).slice(-200).map((e) => ({ ...e }));
}
export function wordStats(state) {
  const log = state.dictationLog ?? [];
  return wordsOf(state).map((word) => {
    const tries = log.filter((e) => lower(e.word) === lower(word));
    let row = 0;
    for (let i = tries.length - 1; i >= 0 && tries[i].ok; i--) row++;
    return { word, tries: tries.length, row, last: tries.at(-1)?.at ?? 0 };
  });
}
function shuffle(rng, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
// Les mots les moins sûrs d'abord, puis ceux qu'elle n'a pas revus depuis longtemps.
export function newDictation(state, rng = Math.random, voice = true) {
  const words = shuffle(rng, wordStats(state)).sort((a, b) => a.row - b.row || a.last - b.last).slice(0, DICTATION_WORDS).map((w) => w.word);
  const g = { words, round: 0, clean: 0, voice, finished: false };
  deal(g, rng);
  return g;
}
const EXTRA = { e: "é", é: "e", è: "é", s: "c", c: "s", o: "a", a: "o", m: "n", n: "m", i: "y", t: "d", d: "t", b: "p", p: "b" };
function deal(g, rng) {
  const word = g.words[g.round], letters = [...word];
  // Deux lettres intruses proches, pour qu'il faille vraiment écouter.
  const extra = [...new Set(letters.map((l) => EXTRA[l]).filter((l) => l && !letters.includes(l)))].slice(0, 2);
  Object.assign(g, { word, phase: "build", tiles: shuffle(rng, [...letters, ...extra]), placed: [], fixed: 0, errors: 0, helped: false, peek: !g.voice, draft: "", note: "" });
}
export function placeTile(g, i) {
  if (g.phase !== "build" || !(i in g.tiles) || g.placed.includes(i) || g.placed.length >= [...g.word].length) return;
  g.placed.push(i);
  g.note = "";
  const letters = [...g.word];
  if (g.placed.length < letters.length) return;
  const wrong = letters.findIndex((l, k) => g.tiles[g.placed[k]] !== l);
  if (wrong < 0) {
    g.phase = "write";
    g.peek = false;
    g.errors = 0;
    g.note = "Bravo ! Maintenant, écris-le de mémoire.";
    return;
  }
  g.errors++;
  g.placed = g.placed.slice(0, wrong);
  g.fixed = wrong;
  g.note = wrong ? `Le début « ${g.word.slice(0, wrong)} » est juste. Réécoute la suite.` : "Réécoute bien le début du mot.";
  if (g.errors >= 2) g.peek = true;
}
export function takeTile(g) {
  if (g.phase === "build" && g.placed.length > g.fixed) g.placed.pop();
}
export function peekWord(g) {
  if (g.phase === "solved" || g.finished) return;
  g.peek = !g.peek;
  if (g.peek && g.phase === "write") g.helped = true;
}
// Retourne l'entrée du carnet quand le mot est écrit.
export function writeWord(g, text) {
  if (g.phase !== "write") return null;
  const mine = lower(text), want = lower(g.word);
  if (!mine) return null;
  if (mine === want) {
    g.phase = "solved";
    g.peek = false;
    const ok = !g.helped && !g.errors;
    if (ok) g.clean++;
    g.note = ok ? "Parfait, écrit toute seule !" : "Oui, c’est bien écrit !";
    return { word: g.word, ok };
  }
  g.errors++;
  g.draft = tidy(text);
  let same = 0;
  while (same < mine.length && mine[same] === want[same]) same++;
  const strip = (w) => w.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  g.note = strip(mine) === strip(want) ? "Presque ! Regarde les accents."
    : same ? `Le début « ${g.word.slice(0, same)} » est juste. Vérifie la suite.` : "Réécoute le mot et recommence.";
  if (g.errors >= 2) {
    g.peek = g.helped = true;
    g.note += " Regarde le mot, cache-le, puis écris-le.";
  }
  return null;
}
export function logWord(state, entry, at = Date.now()) {
  state.dictationLog = [...(state.dictationLog ?? []), { ...entry, at }].slice(-200);
}
export function nextWordIn(g, rng = Math.random) {
  if (g.phase !== "solved" || g.finished) return;
  if (++g.round === g.words.length) return void (g.finished = true);
  deal(g, rng);
}
const esc = (x) =>
  String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const b = (text, action, attr = "", cls = "") => `<button class="${cls}" data-action="dictation-${action}" ${attr}>${text}</button>`;
const glyph = (l) => (l === " " ? "␣" : esc(l));
export function dictationTeaser(state) {
  const own = state.dictation?.words.length;
  return `<section class="words-banner dictation-banner"><span aria-hidden="true">🪄</span><div><p class="eyebrow">LA DICTÉE MAGIQUE</p><h2>${own ? "Les mots de l’école" : "Écris les mots de Luna"}</h2><p>Écoute, compose avec les lettres, puis écris de mémoire.</p></div>${b("Commencer la dictée →", "start")}</section>`;
}
export function dictationView(g) {
  if (g.finished)
    return `<section class="panel play-end"><p class="dictation-star" aria-hidden="true">🪄</p><h2>${g.clean === g.words.length ? "Tous les mots, toute seule !" : "Bravo, la dictée est finie !"}</h2><p>${g.clean} mot${g.clean > 1 ? "s" : ""} sur ${g.words.length} écrit${g.clean > 1 ? "s" : ""} de mémoire du premier coup.</p><p>${g.gift ? "Tu gagnes 3 étoiles, 2 graines et 10 pièces." : "Tu as déjà gagné tes étoiles pour la dictée aujourd’hui."}</p><div class="play-actions">${b("Encore une dictée", "start")}<button class="primary" data-action="missions">Retour</button></div></section>`;
  const letters = [...g.word];
  const body = g.phase === "build"
    ? `<p class="play-say">Compose le mot avec les lettres. Attention, il y a peut-être des intruses !</p><div class="dictation-slots" aria-label="Ton mot">${letters.map((_, i) => `<span class="${i < g.fixed ? "good" : ""}">${i < g.placed.length ? glyph(g.tiles[g.placed[i]]) : ""}</span>`).join("")}</div><div class="dictation-tiles">${g.tiles.map((l, i) => b(glyph(l), "tile", `data-i="${i}" ${g.placed.includes(i) ? "disabled" : ""}`)).join("")}</div>`
    : g.phase === "write"
      ? `<p class="play-say">Écris le mot de mémoire.</p>${g.peek ? "" : `<form id="dictation-form" class="answer"><label class="sr-only" for="dictation-input">Ton mot</label><input id="dictation-input" maxlength="24" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" value="${esc(g.draft)}"><button class="primary">Valider</button></form>`}`
      : `<p class="dictation-word">${esc(g.word)}</p>`;
  return `<section class="play-page dictation"><p class="eyebrow">Mot ${g.round + 1} sur ${g.words.length}</p><div class="play-actions">${g.voice ? b("🔊 Écouter le mot", "listen", "", "primary") : ""}${g.phase === "solved" ? "" : b(g.peek ? "🙈 Cacher le mot" : "👁 Voir le mot", "peek")}</div>${g.peek ? `<p class="dictation-word">${esc(g.word)}</p>` : ""}${body}<p class="play-feedback" role="status">${esc(g.note)}</p><div class="play-actions">${g.phase === "solved" ? b(g.round === g.words.length - 1 ? "Terminer" : "Le mot suivant →", "next", "", "primary") : g.phase === "build" && g.placed.length > g.fixed ? b("⌫ Retirer", "back") : ""}</div></section>`;
}
export function dictationParentPanel(state, draft) {
  const stats = state.dictation?.words.length || state.dictationLog?.length ? wordStats(state).filter((w) => w.tries) : [];
  const known = stats.filter((w) => w.row >= 2), learning = stats.filter((w) => w.row < 2);
  return `<section class="panel dictation-parent"><p class="eyebrow">Dictée magique</p><h2>Les mots à apprendre</h2><p>Écrivez les mots de l’école, un par ligne ou séparés par des virgules. Sans liste, Luna dicte des mots courants du CE1.</p><form id="dictation-words"><label>Mots <textarea name="words" rows="5" maxlength="900">${esc(draft ?? (state.dictation?.words ?? []).join("\n"))}</textarea></label><button class="primary">Enregistrer les mots</button></form>${stats.length ? `<p>🌷 <strong>Sus :</strong> ${known.map((w) => esc(w.word)).join(", ") || "pas encore"}.</p><p>🌱 <strong>À revoir :</strong> ${learning.map((w) => esc(w.word)).join(", ") || "aucun"}.</p><p class="sub">Un mot est su après deux dictées de suite écrites de mémoire, sans aide et du premier coup.</p>` : ""}</section>`;
}
