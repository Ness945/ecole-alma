// La dictée magique : l'enfant entend un mot (voix de l'appareil ou adulte), le compose avec des lettres, puis l'écrit de mémoire.
export const DICTATION_WORDS = 5;
export const MAX_WORDS = 30;
export const defaultWords = ["maison", "jardin", "lapin", "école", "cheval", "fleur", "ballon", "hiver", "neige", "samedi", "bonjour", "soleil", "livre", "route", "mouton", "princesse", "château", "gâteau", "forêt", "dimanche"];
const WORD = /^\p{L}[\p{L}’ -]{0,23}$/u;
// Apostrophes, tirets et espaces insécables des claviers et des copier-coller reviennent à une seule forme.
export const tidy = (w) => String(w).normalize("NFC").replace(/[\u00ad\u200b-\u200d\ufeff]/g, "").replace(/['ʼ`´‘‛′]/g, "’").replace(/[‐‑‒–−]/g, "-").replace(/\s+/g, " ").trim();
const lower = (w) => tidy(w).toLocaleLowerCase("fr");
// Comparaison : majuscules, « oe » pour « œ » et espaces autour d'un tiret ne sont pas des fautes d'orthographe.
const key = (w) => lower(w).replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/ ?- ?/g, "-");
export const wordsOf = (state) => (state.dictation?.words.length ? state.dictation.words : defaultWords);
export function saveWords(state, text, at = Date.now()) {
  const clean = (w) => tidy(w).replace(/^[-•*] /, "").replace(/ ?\.$/, "");
  const list = [...new Map(String(text).split(/[\n,;]+/).map(clean).filter(Boolean).map((w) => [key(w), w])).values()];
  const glued = list.find((w) => / -|- /.test(w));
  if (glued) return `« ${glued.slice(0, 30)} » : un seul mot par ligne, sans espace autour du trait d’union.`;
  const bad = list.find((w) => !WORD.test(w) || w.length < 2);
  if (bad) return `« ${bad.slice(0, 30)} » ne convient pas : des lettres seulement, de 2 à 24 caractères.`;
  if (list.length > MAX_WORDS) return `${MAX_WORDS} mots au maximum.`;
  state.dictation = { at, words: list };
  return "";
}
export const validDictation = (d) =>
  d === undefined || (!!d && Number.isFinite(d.at) && Array.isArray(d.words) && d.words.length <= MAX_WORDS && d.words.every((w) => typeof w === "string" && WORD.test(w)));
// Facultatifs : hear (mal entendu), slip (tapé à côté), help (mot regardé), skip (mot passé), miss (sorte de faute).
const FLAGS = ["hear", "slip", "help", "skip"];
export const validDictationLog = (l) =>
  l === undefined || (Array.isArray(l) && l.length <= 200 && l.every((e) => e && typeof e.word === "string" && e.word.length <= 24 && typeof e.ok === "boolean" && Number.isFinite(e.at) &&
    FLAGS.every((k) => e[k] === undefined || e[k] === true) && (e.miss === undefined || (typeof e.miss === "string" && e.miss.length <= 12))));
export function mergeDictation(out, newer, older) {
  if (older.dictation && (!newer.dictation || older.dictation.at > newer.dictation.at)) out.dictation = structuredClone(older.dictation);
  if (!older.dictationLog) return;
  const seen = new Set();
  out.dictationLog = [...(newer.dictationLog ?? []), ...older.dictationLog]
    .filter((e) => !seen.has(`${e.word}|${e.at}`) && seen.add(`${e.word}|${e.at}`))
    .sort((a, b) => a.at - b.at || (a.word < b.word ? -1 : 1)).slice(-200).map((e) => ({ ...e }));
}
// Un essai gêné par l'écoute ou la saisie, sans faute ni aide, ne dit rien de l'orthographe.
const neutral = (e) => Boolean((e.hear || e.slip) && !e.miss && !e.help);
export function wordStats(state, words = wordsOf(state)) {
  const log = state.dictationLog ?? [];
  return words.map((word) => {
    const tries = log.filter((e) => key(e.word) === key(word)), real = tries.filter((e) => !neutral(e)), recent = tries.slice(-2);
    let row = 0;
    for (let i = real.length - 1; i >= 0 && real[i].ok; i--) row++;
    const has = (k) => recent.some((e) => e[k]);
    return { word, tries: tries.length, real: real.length, row, last: tries.at(-1)?.at ?? 0, hear: has("hear"), slip: has("slip"), miss: [...real].reverse().find((e) => e.miss)?.miss ?? "" };
  });
}
// true ou false si l'appareil a répondu ; null tant que la liste des voix est vide.
export const hasVoice = (voices, lang = "fr-FR") => (voices?.length ? [...voices].some((v) => String(v.lang).toLowerCase().startsWith(lang.slice(0, 2).toLowerCase())) : null);
function shuffle(rng, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
// Les mots les moins sûrs d'abord, puis ceux qu'elle n'a pas revus depuis longtemps.
// mode : « voice » (voix de l'appareil), « adult » (un adulte lit), « look » (regarder, puis cacher).
export function newDictation(state, rng = Math.random, voice = true, count = DICTATION_WORDS) {
  const words = shuffle(rng, wordStats(state)).sort((a, b) => a.row - b.row || a.last - b.last).slice(0, count).map((w) => w.word);
  const g = { words, round: 0, clean: 0, written: 0, mode: voice ? "voice" : "look", trouble: "", finished: false };
  if (state.dictation?.words.length && state.dictation.task) Object.assign(g, { task: state.dictation.task, title: state.dictation.title });
  deal(g, rng);
  return g;
}
const EXTRA = { e: "é", é: "e", è: "é", s: "c", c: "s", o: "a", a: "o", m: "n", n: "m", i: "y", t: "d", d: "t", b: "p", p: "b" };
function deal(g, rng) {
  const word = g.words[g.round], letters = [...word];
  // Deux lettres intruses proches, pour qu'il faille vraiment écouter.
  const extra = [...new Set(letters.map((l) => EXTRA[l]).filter((l) => l && !letters.includes(l)))].slice(0, 2);
  Object.assign(g, { word, phase: "build", tiles: shuffle(rng, [...letters, ...extra]), placed: [], fixed: 0, errors: 0, misses: [], hear: false, slip: false, ask: false, helped: false, skipped: false, peek: g.mode === "look", adult: g.mode === "adult" ? "give" : "", draft: "", note: "" });
}
export function setMode(g, mode) {
  if (g.finished || !["voice", "adult", "look"].includes(mode)) return;
  Object.assign(g, { mode, trouble: "" });
  if (g.phase === "solved") return;
  g.peek = mode === "look" && g.phase === "build";
  g.adult = mode === "adult" ? "give" : "";
}
// L'adulte : « give » (mot absent de l'écran), « show » (il le lit), puis "" (à l'enfant). Jamais une aide.
export function adultStep(g, step) {
  if (g.mode !== "adult" || g.finished || g.phase === "solved" || !["give", "show", ""].includes(step)) return;
  g.adult = step;
  g.peek = false;
}
export function placeTile(g, i) {
  if (g.phase !== "build" || g.adult || !(i in g.tiles) || g.placed.includes(i) || g.placed.length >= [...g.word].length) return;
  g.placed.push(i);
  g.note = "";
  const letters = [...g.word];
  if (g.placed.length < letters.length) return;
  let wrong = letters.findIndex((l, k) => g.tiles[g.placed[k]] !== l);
  if (wrong >= 0) {
    g.errors++;
    g.placed = g.placed.slice(0, wrong);
    const again = g.mode === "look" ? "Regarde" : "Réécoute";
    g.note = wrong ? `Le début « ${letters.slice(0, wrong).join("")} » est juste. ${again} la suite.` : `${again} bien le début du mot.`;
    if (g.errors >= 2) g.peek = true;
    // Dès le troisième essai, Luna pose une lettre : même au hasard, le mot se termine toujours.
    if (g.errors >= 3) {
      g.placed.push(g.tiles.findIndex((l, k) => l === letters[wrong] && !g.placed.includes(k)));
      wrong++;
      g.note = "Luna a posé la lettre suivante. Continue !";
    }
    g.fixed = wrong;
    if (wrong < letters.length) return;
  }
  Object.assign(g, { phase: "write", peek: false, errors: 0, note: "Bravo ! Maintenant, écris-le de mémoire." });
}
export function takeTile(g) {
  if (g.phase === "build" && g.placed.length > g.fixed) g.placed.pop();
}
export function peekWord(g) {
  if (g.phase === "solved" || g.finished || g.adult) return;
  g.peek = !g.peek;
  if (g.peek && g.phase === "write") g.helped = true;
}
const strip = (w) => w.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const single = (w) => w.replace(/([bcdfghj-np-tv-xz])\1/g, "$1");
const SIGNS = [["-", "Regarde le trait d’union."], ["’", "Regarde l’apostrophe."], [" ", "Regarde l’espace entre les mots."]];
const count = (w, c) => w.split(c).length;
// La sorte de faute la plus probable, et une phrase qui la dit sans donner la solution.
export function missOf(word, text) {
  const want = key(word), mine = key(text);
  if (strip(mine) === strip(want)) return ["accent", mine.replace(/ç/g, "c") === want.replace(/ç/g, "c") ? "Presque ! Regarde le c : il lui faut peut-être une cédille." : "Presque ! Regarde les accents."];
  const bare = (w) => w.replace(/[ ’-]/g, "");
  if (bare(mine) === bare(want)) return ["sign", `Presque ! ${SIGNS.find(([c]) => count(mine, c) !== count(want, c))?.[1] ?? "Regarde les petits signes."}`];
  if (single(mine) === single(want))
    return ["double", mine.length < want.length ? "Presque ! Une consonne s’écrit en double." : mine.length > want.length ? "Presque ! Une consonne en double est en trop." : "Presque ! Regarde les consonnes en double."];
  const lost = (i) => want.slice(0, i) + want.slice(i + 1) === mine;
  for (let i = 0; i < want.length; i++) {
    if (!lost(i)) continue;
    if (/[tdspxzeg]/.test(want[i]) && /^($|[ ’-])/.test(want.slice(i + 1))) return ["silent", "Presque ! Il manque une lettre à la fin d’un mot. On ne l’entend pas toujours."];
    if (want[i] === "h" && !/[cp]/.test(want[i - 1] ?? "")) return ["silent", "Presque ! Il manque un h : on ne l’entend pas."];
  }
  if (mine.startsWith(want)) return mine.length === want.length + 1 ? ["silent", "Presque ! Il y a une lettre en trop à la fin."] : ["other", "Il y a des lettres en trop à la fin."];
  return ["other", ""];
}
const entryOf = (g, ok) => ({
  word: g.word, ok,
  ...Object.fromEntries([["hear", g.hear], ["slip", g.slip], ["help", g.helped], ["skip", g.skipped]].filter(([, on]) => on)),
  ...(g.misses.length ? { miss: g.misses.find((m) => m !== "other") ?? "other" } : {}),
});
// Retourne l'entrée du carnet quand le mot est écrit.
export function writeWord(g, text) {
  if (g.phase !== "write" || g.adult || !tidy(text)) return null;
  const mine = lower(text), want = lower(g.word);
  g.ask = false;
  if (key(text) === key(g.word)) {
    const ok = !g.helped && !g.errors;
    Object.assign(g, { phase: "solved", peek: false });
    g.written++;
    if (ok) g.clean++;
    g.note = ok && !g.hear && !g.slip ? "Parfait, écrit toute seule !" : "Oui, c’est bien écrit !";
    if (/œ/.test(want) && !/œ/.test(mine)) g.note += " Dans un livre, le o et le e sont collés : œ.";
    else if (g.word !== want && tidy(text) === want) g.note += " Dans ta liste, ce mot a une majuscule.";
    return entryOf(g, ok);
  }
  const [miss, note] = missOf(g.word, text);
  g.errors++;
  g.misses.push(miss);
  g.ask = true;
  g.draft = tidy(text);
  let same = 0;
  while (same < mine.length && mine[same] === want[same]) same++;
  g.note = note || (same ? `Le début « ${g.word.slice(0, same)} » est juste. Vérifie la suite.` : g.mode === "look" ? "Repense au mot, puis recommence." : "Réécoute le mot et recommence.");
  if (g.errors >= 2) g.note += " Tu peux regarder le mot, le cacher, puis l’écrire.";
  return null;
}
// « hear » : pas bien entendu ; « slip » : tapé à côté. L'essai ne compte plus comme une faute.
export function excuse(g, why) {
  if (!g.ask || g.phase !== "write" || !["hear", "slip"].includes(why)) return;
  Object.assign(g, { ask: false, errors: g.errors - 1, [why]: true });
  g.misses.pop();
  if (why === "hear") {
    g.draft = "";
    if (g.mode === "adult") g.adult = "give";
  }
  g.note = why === "hear" ? "D’accord. Écoute encore, puis écris le mot." : "D’accord. Corrige ton mot tranquillement.";
}
// Une sortie toujours possible : le mot s'affiche, puis on passe au suivant.
export function skipWord(g) {
  if (g.phase === "solved" || g.finished) return null;
  Object.assign(g, { phase: "solved", skipped: true, peek: false, adult: "", ask: false, note: "Voici le mot. On le reverra une autre fois." });
  return entryOf(g, false);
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
const glyph = (l) => (l === " " ? "<small>espace</small>" : esc(l));
const NAMES = { " ": "espace", "-": "trait d’union", "’": "apostrophe" };
export function dictationTeaser(state) {
  const own = state.dictation?.words.length;
  return `<section class="words-banner dictation-banner"><span aria-hidden="true">🪄</span><div><p class="eyebrow">LA DICTÉE MAGIQUE</p><h2>${own ? "Les mots de l’école" : "Écris les mots de Luna"}</h2><p>Écoute, compose avec les lettres, puis écris de mémoire.</p></div>${b("Commencer la dictée →", "start")}</section>`;
}
const seat = (g) => `<p class="eyebrow">${g.title ? `${esc(g.title)} · ` : ""}Mot ${g.round + 1} sur ${g.words.length}</p>`;
const mode = (g, to, text) => b(text, "mode", `data-mode="${to}"`, "quiet");
function adultView(g) {
  const show = g.adult === "show";
  return `<section class="play-page dictation dictation-adult">${seat(g)}<div class="panel"><p class="play-say">${show ? "Lisez ce mot à voix haute." : "Donne la tablette à un adulte."}</p>${
    show ? `<p class="dictation-word">${esc(g.word)}</p><p>Lisez-le deux fois, sans montrer l’écran. Ensuite, le mot se cache et l’enfant écrit.</p>` : "<p>Pour l’adulte : un mot va s’afficher. Lisez-le à l’enfant sans lui montrer l’écran.</p>"
  }<div class="play-actions">${show ? b("J’ai lu le mot", "read", "", "primary") : b("Montrer le mot à l’adulte", "show", "", "primary")}</div></div><div class="play-actions dictation-other">${mode(g, "voice", "Avec la voix de Luna")}${mode(g, "look", "Je regarde le mot, puis je le cache")}</div></section>`;
}
const TROUBLE = {
  sound: "Le son est coupé.",
  voice: "Il n’y a pas de voix française sur cet appareil.",
};
export function dictationView(g) {
  if (g.finished)
    return `<section class="panel play-end"><p class="dictation-star" aria-hidden="true">🪄</p><h2>${g.clean === g.words.length ? "Tous les mots, toute seule !" : "Bravo, la dictée est finie !"}</h2><p>${g.clean} mot${g.clean > 1 ? "s" : ""} sur ${g.words.length} écrit${g.clean > 1 ? "s" : ""} de mémoire, sans aide.</p><p>${g.gift ? "Tu gagnes 3 étoiles, 2 graines et 10 pièces." : g.written ? "Tu as déjà gagné tes étoiles pour la dictée aujourd’hui." : "Tu as vu les mots. Tu peux essayer de les écrire quand tu veux."}</p><div class="play-actions">${b("Encore une dictée", "start")}<button class="primary" data-action="missions">Retour</button></div></section>`;
  if (g.adult) return adultView(g);
  const letters = [...g.word], building = g.phase === "build", writing = g.phase === "write", solved = g.phase === "solved";
  const spelled = g.placed.map((t) => NAMES[g.tiles[t]] ?? g.tiles[t]).join(", ");
  const body = building
    ? `<p class="play-say">Compose le mot avec les lettres. Attention, il y a peut-être des intruses !</p><div class="dictation-slots" role="img" aria-label="Ton mot : ${esc(spelled || "vide")}. ${letters.length} places.">${letters.map((_, i) => `<span class="${i < g.fixed ? "good" : ""}">${i < g.placed.length ? glyph(g.tiles[g.placed[i]]) : ""}</span>`).join("")}</div><div class="dictation-tiles">${g.tiles.map((l, i) => b(glyph(l), "tile", `data-i="${i}" ${NAMES[l] ? `aria-label="${NAMES[l]}"` : ""} ${g.placed.includes(i) ? "disabled" : ""}`)).join("")}</div>`
    : writing
      ? `<p class="play-say">Écris le mot de mémoire.</p>${g.peek ? "" : `<form id="dictation-form" class="answer"><label class="sr-only" for="dictation-input">Ton mot</label><input id="dictation-input" lang="fr" maxlength="40" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done" value="${esc(g.draft)}"><button class="primary">Valider</button></form>`}`
      : `<p class="dictation-word">${esc(g.word)}</p>`;
  const hear = g.mode === "voice" ? b("🔊 Écouter le mot", "listen", "", building ? "primary" : "") + b("🐢 Écouter lentement", "slow") : g.mode === "adult" && !solved ? b("🗣️ Faire relire le mot", "reread") : "";
  const why = g.ask ? `<div class="dictation-why"><p>Que s’est-il passé ? Tu peux aussi corriger ton mot.</p><div class="play-actions">${g.mode === "look" ? "" : b("👂 Je n’avais pas bien entendu", "hear")}${b("👆 J’ai tapé à côté", "slip")}</div></div>` : "";
  const other = solved ? "" : `<div class="play-actions dictation-other">${g.mode === "adult" ? "" : mode(g, "adult", "Un adulte me lit les mots")}${g.mode === "voice" ? "" : mode(g, "voice", "Avec la voix de Luna")}${b("Passer ce mot", "skip", "", "quiet")}</div>`;
  return `<section class="play-page dictation">${seat(g)}${g.trouble && !solved ? `<p class="notice">${TROUBLE[g.trouble]} Regarde le mot, puis cache-le. Un adulte peut aussi te lire les mots.</p>` : ""}<div class="play-actions">${hear}${solved ? "" : b(g.peek ? "🙈 Cacher le mot" : "👁 Voir le mot", "peek", "", g.peek && writing ? "primary" : "")}</div>${g.peek ? `<p class="dictation-word">${esc(g.word)}</p>` : ""}${body}<p class="play-feedback" role="status">${esc(g.note)}</p>${why}<div class="play-actions">${solved ? b(g.round === g.words.length - 1 ? "Terminer" : "Le mot suivant →", "next", "", "primary") : building && g.placed.length > g.fixed ? b("⌫ Retirer", "back") : ""}</div>${other}</section>`;
}
const MISS = { accent: "accent", sign: "trait d’union, apostrophe ou espace", double: "consonne double", silent: "lettre muette" };
// Mots sus et mots à revoir : dans « Ses progrès », sous les bilans détaillés.
export function dictationReport(state) {
  const stats = state.dictation?.words.length || state.dictationLog?.length ? wordStats(state, [...new Set([...(state.dictation?.words ?? []), ...(state.dictationLog ?? []).map((e) => e.word)])]).filter((w) => w.tries) : [];
  const list = (words, more = () => "") => words.map((w) => esc(w.word) + (more(w) ? ` (${more(w)})` : "")).join(", ");
  const known = stats.filter((w) => w.row >= 2), learning = stats.filter((w) => w.real && w.row < 2), hard = stats.filter((w) => w.hear || w.slip);
  return `<section class="panel dictation-parent"><h2>Dictée : mots sus et à revoir</h2>${!stats.length ? "<p>Les mots apparaîtront après la première dictée.</p>" : `<p>🌷 <strong>Sus :</strong> ${list(known) || "pas encore"}.</p><p>🌱 <strong>À revoir :</strong> ${list(learning, (w) => (Object.hasOwn(MISS, w.miss) ? MISS[w.miss] : "")) || "aucun"}.</p>${hard.length ? `<p>👂 <strong>Écoute ou saisie difficile :</strong> ${list(hard, (w) => [w.hear && "mal entendu", w.slip && "tapé à côté"].filter(Boolean).join(", "))}. Ce n’est pas compté comme une faute.</p>` : ""}<p class="sub">Un mot est su après deux dictées de suite écrites de mémoire, sans aide et du premier coup. Réécouter n’est pas une aide.</p>`}</section>`;
}
