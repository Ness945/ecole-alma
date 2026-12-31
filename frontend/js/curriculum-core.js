// Programme CE1 élargi (v0.18) : aides communes aux générateurs d'exercices.
// Tout le contenu est original, écrit d'après les attendus du programme officiel du cycle 2.
export const rng = (seed) => {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
};
export const pick = (r, list) => list[Math.floor(r() * list.length)];
export const between = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
export const shuffled = (r, list) => [...list].sort(() => r() - 0.5);
// Réponses fausses proches pour un nombre (jamais la bonne réponse, jamais négatives, sans doublon).
export function numberOptions(answer, r, spread = [1, 2, 10]) {
  const n = Number(answer),
    out = new Set([String(n)]);
  for (const d of shuffled(r, spread.flatMap((x) => [x, -x]))) {
    if (out.size >= 4) break;
    if (n + d >= 0) out.add(String(n + d));
  }
  return [...out];
}
// Banque de questions : « question|bonne réponse|faux 1|faux 2|explication ».
// Les réponses d'un seul mot court peuvent aussi être écrites (orthographe proche acceptée).
export function parseBank(lines) {
  return lines.map((l) => {
    const [prompt, answer, w1, w2, hint] = l.split("|");
    return { prompt, answer, wrong: [w1, w2].filter(Boolean), hint: hint || "" };
  });
}
// Ajoute des questions à la fin d'une banque. `first` : la taille d'avant, pour retrouver une question en pause.
export function grow(bank, lines) {
  bank.first ??= bank.length;
  bank.push(...parseBank(lines));
  return bank;
}
// Passer la dizaine de tête. Palier 5 : 8 + 7 et 15 − 7. Palier 6 : 27 + 6 et 33 − 6.
// Les unités dépassent toujours 10 : tomber juste sur la dizaine, c'est le travail des compléments.
export function bridgePair(r, tier) {
  const sum = between(r, 11, 18), a = between(r, sum - 9, 9), b = sum - a;
  return [a + (tier === 6 ? 10 * between(r, 1, 8) : 0), b];
}
export const bridges = (x, y, minus) => y < 10 && (minus ? x > 10 && x % 10 > 0 && x % 10 < y : x % 10 + y > 10);
export function bridgeSteps(x, y, minus) {
  // 4 + 9 se calcule en partant du 9 : il est tout près de 10.
  if (!minus && x < y) [x, y] = [y, x];
  const ten = minus ? x - (x % 10) : x - (x % 10) + 10, first = Math.abs(ten - x), rest = y - first, sign = minus ? "−" : "+";
  return { from: x, by: y, ten, first, rest, text: `${x} ${sign} ${first} = ${ten}. Il reste ${rest} à ${minus ? "enlever" : "ajouter"}. ${ten} ${sign} ${rest} = ${minus ? x - y : x + y}.` };
}
export const plural = (n, word) => `${n} ${word}${n > 1 ? "s" : ""}`;
// Unités : l'enfant peut écrire « cm », « centimètre » ou « centimètres ».
const UNITS = { cm: "centimètre", m: "mètre", km: "kilomètre", g: "gramme", kg: "kilogramme", L: "litre", min: "minute", h: "heure" };
export function unitForms(u) {
  const w = UNITS[u], bare = w.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return [w, w + "s", bare, bare + "s", `le ${w}`, `en ${w}s`, ...(u === "kg" ? ["kilo", "kilos"] : [])];
}
// « 100 », « 100 cm » ou « 100 centimètres » : l'unité répétée dans la réponse est juste.
export function withUnit(n, prompt) {
  const word = String(prompt).match(/combien (?:de |d’)([\p{L}]+)/iu)?.[1];
  if (!word) return [];
  const u = Object.keys(UNITS).find((k) => word.startsWith(UNITS[k]));
  return [word, ...(u ? [u, ...unitForms(u).slice(0, 4)] : [word.replace(/s$/, "")])].flatMap((x) => [`${n} ${x}`, `${n}${x}`]);
}
const HOURS = "zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf vingt".split(" ");
// Lit une heure écrite par l'enfant et la rend en minutes, ou null : « 4h30 », « 4 heures et demie », « midi »…
export function readTime(text) {
  const s = String(text).normalize("NFC").trim().toLocaleLowerCase("fr").replace(/[.!]+$/, "").replace(/\s+/g, " ").replace(/^(il est|à) /, "").replace(/ pile$/, "");
  const m = s.match(/^(midi|minuit)(?: (.+))?$/) || s.match(/^(\d{1,2}) ?(?:(?:heures?|h|:) ?(.*))?$/) || s.match(/^([\p{L}-]+) (?:heures?|h)(?: (.*))?$/u);
  if (!m) return null;
  const word = m[1] === "une" ? "un" : m[1],
    hour = word === "midi" ? 12 : word === "minuit" ? 0 : /^\d/.test(word) ? Number(word) : HOURS.indexOf(word),
    rest = m[2] || "";
  if (hour < 0 || hour > 24) return null;
  if (/^(0?0)?$/.test(rest)) return hour * 60;
  if (/^(30( ?min(utes?)?)?|trente|(et )?demie?)$/.test(rest)) return hour * 60 + 30;
  if (/^(15( ?min(utes?)?)?|quinze|(et )?(un )?quart)$/.test(rest)) return hour * 60 + 15;
  if (/^(45( ?min(utes?)?)?|quarante[- ]cinq|(et )?trois[- ]quarts?)$/.test(rest)) return hour * 60 + 45;
  return /^moins (le |un )?quart$/.test(rest) ? (hour * 60 + 1425) % 1440 : null;
}
export function fromBank(q, bank, seed, turn, r, { writable = true, old = false } = {}) {
  const item = bank[seed % (old ? bank.first ?? bank.length : bank.length)];
  q.prompt = item.prompt;
  q.answer = item.answer;
  q.hint = item.hint || "Relis la question calmement, puis essaie encore.";
  if (q.hint.length < 24) q.hint = `${q.hint} La bonne réponse est « ${item.answer} ».`;
  q.options = [item.answer, ...item.wrong];
  const oneWord = /^[\p{L}\p{N}’'-]{1,16}$/u.test(item.answer);
  if (writable && oneWord && q.type === "input") {
    q.tolerant = true;
    q.accepted = [...(/^\d+$/.test(item.answer) ? withUnit(item.answer, item.prompt) : ["le ", "la ", "l’", "un ", "une "].map((a) => a + item.answer)), ...(Object.hasOwn(UNITS, item.answer) ? unitForms(item.answer) : [])];
  } else {
    q.type = "choice";
    q.dimension = "recognition";
  }
  return item;
}
