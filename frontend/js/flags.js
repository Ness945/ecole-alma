// « Cette question est bizarre » : l'enfant signale, un adulte relit. Rien ne part ailleurs que dans la sauvegarde.
// Format et règles : docs/FLAGS.md.
const MAX = 60;
const text = (x, n) => String(x ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const button = (t, action, cls = "", attr = "") => `<button class="${cls}" data-action="${action}" ${attr}>${t}</button>`;
const items = (state) => state.flags?.items ?? [];
function hash(s) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return (h >>> 0).toString(36);
}
const str = (v, n) => typeof v === "string" && v.length <= n;
const time = (v) => Number.isFinite(v) && v >= 0;
const valid = (i) => Boolean(i) && typeof i === "object" && /^[\w-]{1,30}:[0-9a-z]{1,7}$/.test(i.id) && time(i.at) && time(i.done) && str(i.from, 60) && str(i.prompt, 700) && str(i.expected, 160) && str(i.answer, 160) && str(i.ref, 200) && Array.isArray(i.options) && i.options.length <= 8 && i.options.every((o) => str(o, 100));
const FIELDS = ["id", "at", "done", "from", "prompt", "options", "expected", "answer", "ref"];
// Une question signalée plusieurs fois ne fait qu'une ligne. Ce qui attend un adulte passe devant ce qui est réglé.
export function cleanFlags(raw) {
  if (!Array.isArray(raw?.items)) return;
  const all = new Map();
  for (const i of raw.items) if (valid(i) && !all.has(i.id)) all.set(i.id, Object.fromEntries(FIELDS.map((k) => [k, k === "options" ? [...i.options] : i[k]])));
  const list = [...all.values()].sort((a, b) => Boolean(a.done) - Boolean(b.done) || b.at - a.at || (a.id < b.id ? -1 : 1)).slice(0, MAX);
  return list.length ? { items: list } : undefined;
}
// « q » : ce que l'écran montre. « kind » : une notion ou un atelier, « from » : son nom lisible.
export function flagId(kind, q) {
  return `${kind}:${hash([text(q.passage, 400), text(q.prompt, 400), ...(q.options ?? []).map((o) => text(o, 100)).sort()].join("|"))}`;
}
export const flagged = (state, id) => items(state).some((i) => i.id === id && !i.done);
export function addFlag(state, kind, from, q, { answer = "", ref = "", now = Date.now() } = {}) {
  const id = flagId(kind, q), passage = text(q.passage, 380);
  const item = { id, at: now, done: 0, from: text(from, 60), prompt: `${passage ? passage + " " : ""}${text(q.prompt, 300)}`, options: (q.options ?? []).slice(0, 8).map((o) => text(o, 100)), expected: text(q.expected, 160), answer: text(answer, 160), ref: text(ref, 200) };
  state.flags = cleanFlags({ items: [item, ...items(state).filter((i) => i.id !== id)] });
  return id;
}
// Sa réponse arrive parfois après le signalement.
export function answerFlag(state, id, answer) {
  const i = items(state).find((x) => x.id === id && !x.done);
  if (i) i.answer = text(answer, 160);
}
export function settleFlag(state, id, now = Date.now()) {
  const i = items(state).find((x) => x.id === id);
  if (i && !i.done) i.done = Math.max(now, i.at + 1);
}
export const openFlags = (state) => items(state).filter((i) => !i.done);
// Réglée sur un appareil : elle ne revient pas de l'autre. Signalée de nouveau plus tard : elle revient.
export function mergeFlags(out, newer, older) {
  const all = new Map(), last = (i) => Math.max(i.at, i.done);
  for (const i of [...items(newer), ...items(older)]) {
    const twin = all.get(i.id);
    if (!twin || last(i) > last(twin)) all.set(i.id, structuredClone(i));
  }
  const kept = cleanFlags({ items: [...all.values()] });
  if (kept) out.flags = kept;
  else delete out.flags;
}

/* Écrans */
export function flagButton(state, id) {
  return flagged(state, id)
    ? `<p class="flag-line" role="status"><span>🚩 Merci ! Un adulte va la relire.</span>${button("Annuler", "flag-undo", "quiet small", `data-id="${id}"`)}</p>`
    : `<p class="flag-line">${button("🚩 Cette question est bizarre", "flag", "quiet small")}</p>`;
}
const plural = (n) => `${n} question${n > 1 ? "s signalées" : " signalée"}`;
export function flagsAlert(state) {
  const n = openFlags(state).length;
  return n ? `<div class="alert" role="note"><span>🚩 ${plural(n)}</span>${button("Voir", "flags-open", "small")}</div>` : "";
}
const when = (at) => new Date(at).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
export function flagsPanel(state) {
  const list = openFlags(state);
  if (!list.length) return "";
  const line = (label, v) => (v ? `<p><span>${label} :</span> ${esc(v)}</p>` : "");
  return `<section class="panel flags" id="flags"><h2 tabindex="-1">🚩 ${plural(list.length)}</h2><p>Elle a trouvé ces questions bizarres. Vérifiez l’énoncé et la réponse attendue.</p><ul>${list
    .map((i) => `<li><p class="eyebrow">${esc(i.from)}, ${when(i.at)}</p><p class="flag-prompt">${esc(i.prompt)}</p>${line("Choix proposés", i.options.join(" ; "))}${line("Réponse attendue", i.expected)}${line("Sa réponse", i.answer)}${button("C’est réglé", "flag-done", "small", `data-id="${i.id}"`)}</li>`)
    .join("")}</ul>${button("Copier la liste", "flags-copy", "quiet")}<p class="sub">La copie ne contient ni prénom ni code. Vous pouvez l’envoyer à la personne qui corrige le jeu.</p></section>`;
}
export const flagsText = (state) =>
  openFlags(state).map((i) => [`[${i.from}] ${i.prompt}`, i.options.length && `Choix : ${i.options.join(" ; ")}`, i.expected && `Attendu : ${i.expected}`, i.answer && `Répondu : ${i.answer}`, `Repère : ${i.id}${i.ref ? ` ${i.ref}` : ""}`].filter(Boolean).join("\n")).join("\n\n");
