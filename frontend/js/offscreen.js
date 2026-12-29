// Le défi sans écran : une petite mission à la maison, validée par un parent. Un seul par jour.
import { dayKey } from "./core.js";
export const CHALLENGES = [
  ["🪙", "Paie 17 € avec de vraies pièces et de vrais billets. Trouve deux façons de faire."],
  ["🥣", "Lis une recette à voix haute, puis aide à préparer un ingrédient."],
  ["📏", "Mesure trois objets avec une règle. Range-les du plus court au plus long."],
  ["💌", "Écris un petit mot gentil à quelqu’un, avec une majuscule et un point."],
  ["🍽️", "Mets la table. Compte combien il faut de couverts en tout."],
  ["🔎", "Trouve cinq objets dont le nom commence par la même lettre. Écris la liste."],
  ["⏰", "Regarde l’heure trois fois dans la journée et écris-la."],
  ["🧦", "Range des chaussettes par paires. Combien de chaussettes y a-t-il en tout ?"],
  ["📖", "Lis une page d’un livre à quelqu’un, en mettant le ton."],
  ["🍪", "Partage des biscuits ou des jetons en parts égales entre trois personnes."],
  ["🎲", "Lance deux dés dix fois. Additionne les points à chaque fois."],
  ["🗺️", "Dessine le plan de ta chambre, avec le lit, la porte et la fenêtre."],
  ["🛒", "Écris une liste de courses de six mots, en vérifiant les pluriels."],
  ["🌿", "Observe une plante ou un arbre. Dessine-le et écris trois mots autour."],
  ["🃏", "Prends deux cartes à jouer et multiplie-les. Fais-le huit fois."],
  ["🎭", "Raconte ta journée : d’abord, ensuite, enfin."],
  ["⚖️", "Trouve un objet plus lourd et un objet plus léger qu’un livre."],
  ["🔷", "Cherche dans la maison un carré, un rectangle, un cercle et un triangle."],
  ["📅", "Regarde un calendrier : combien de jours avant dimanche ?"],
  ["🧩", "Invente un problème avec des animaux et donne-le à résoudre à un adulte."],
  ["✏️", "Écris trois phrases avec le verbe « être »."],
  ["🏃", "Compte de 5 en 5 jusqu’à 100 en sautant à chaque nombre."],
];
const text = (t) => typeof t === "string" && t.length > 0 && t.length <= 160;
export const validOffscreen = (o) =>
  o === undefined ||
  (!!o && Number.isFinite(o.at) && Number.isInteger(o.n) && o.n >= 0 && (o.custom === "" || text(o.custom)) && Number.isFinite(o.claimed) &&
    Array.isArray(o.done) && o.done.length <= 40 && o.done.every((d) => d && text(d.text) && Number.isFinite(d.at) && (d.claimed === undefined || Number.isFinite(d.claimed))));
const read = (state) => state.offscreen ?? { at: 0, n: 0, custom: "", claimed: 0, done: [] };
export function currentChallenge(state) {
  const o = read(state), [icon, words] = o.custom ? ["🌟", o.custom] : CHALLENGES[o.n % CHALLENGES.length];
  return { icon, text: words, custom: Boolean(o.custom), claimed: o.claimed };
}
// Le défi compte pour le jour où l'enfant l'a annoncé, même si le parent le valide le lendemain.
const dayOf = (d) => dayKey(d.claimed ?? d.at);
const doneOn = (done, at) => done.some((d) => dayOf(d) === dayKey(at));
export const doneToday = (state, now = Date.now()) => doneOn(read(state).done, now);
export function changeChallenge(state, at = Date.now()) {
  const o = read(state);
  if (!o.claimed && !o.custom) state.offscreen = { ...o, at, n: o.n + 1 };
}
export function claimChallenge(state, at = Date.now()) {
  const o = read(state);
  if (!o.claimed && !doneToday(state, at)) state.offscreen = { ...o, at, claimed: at };
}
export function refuseChallenge(state, at = Date.now()) {
  state.offscreen = { ...read(state), at, claimed: 0 };
}
export function setChallenge(state, words, at = Date.now()) {
  const custom = String(words).replace(/\s+/g, " ").trim();
  if (!custom) return "Écrivez le défi.";
  if (custom.length > 160) return "160 caractères au maximum.";
  state.offscreen = { ...read(state), at, custom, claimed: 0 };
  return "";
}
// Retourne l'identifiant de la récompense, ou "" si aucun défi n'attend ou si ce jour a déjà le sien.
export function approveChallenge(state, at = Date.now()) {
  const o = read(state);
  if (!o.claimed) return "";
  if (doneOn(o.done, o.claimed)) return refuseChallenge(state, at), "";
  const id = `offscreen:${o.claimed}`, c = currentChallenge(state);
  state.offscreen = { at, n: o.custom ? o.n : o.n + 1, custom: "", claimed: 0, done: [...o.done, { text: c.text, at, claimed: o.claimed }].slice(-40) };
  return id;
}
export function mergeOffscreen(out, newer, older) {
  if (!older.offscreen) return;
  const a = newer.offscreen, base = !a || older.offscreen.at > a.at ? older.offscreen : a, seen = new Set();
  // La même annonce validée sur deux appareils ne fait qu'un seul défi.
  const id = (d) => d.claimed ?? d.at;
  out.offscreen = structuredClone(base);
  out.offscreen.done = [...(a?.done ?? []), ...older.offscreen.done].sort((x, y) => x.at - y.at).filter((d) => !seen.has(id(d)) && seen.add(id(d))).slice(-40).map((d) => ({ ...d }));
  if (base.claimed && doneOn(out.offscreen.done, base.claimed)) out.offscreen.claimed = 0;
}
const esc = (x) =>
  String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const b = (t, action, attr = "", cls = "") => `<button class="${cls}" data-action="offscreen-${action}" ${attr}>${t}</button>`;
export function offscreenCard(state) {
  const c = currentChallenge(state);
  if (doneToday(state) && !c.claimed)
    return `<section class="words-banner offscreen-banner"><span aria-hidden="true">🏡</span><div><p class="eyebrow">LE DÉFI SANS ÉCRAN</p><h2>Défi validé, bravo !</h2><p>Tu as gagné tes étoiles. Le prochain arrive demain.</p></div></section>`;
  const last = read(state).done.at(-1), news = last && dayKey(last.at) === dayKey() && !c.claimed;
  return `<section class="words-banner offscreen-banner"><span aria-hidden="true">${c.icon}</span><div><p class="eyebrow">LE DÉFI SANS ÉCRAN</p><h2>${esc(c.text)}</h2>${news ? "<p><strong>Ton défi d’avant est validé, bravo !</strong></p>" : ""}<p>${c.claimed ? "C’est noté ! Un parent va le valider, et tu gagneras tes étoiles." : "Pose la tablette, fais ton défi, puis reviens me le dire."}</p></div>${c.claimed ? "" : `<div class="offscreen-actions">${b("J’ai fini !", "claim")}${c.custom ? "" : b("Un autre défi", "change", "", "quiet small")}</div>`}</section>`;
}
export function offscreenParentPanel(state) {
  const o = read(state), c = currentChallenge(state);
  return `<section class="panel offscreen-parent"><p class="eyebrow">Sans écran</p><h2>${c.claimed ? "Un défi à valider" : "Le défi à la maison"}</h2><p>${c.icon} ${esc(c.text)}</p>${
    c.claimed ? `<div class="row">${b("Valider le défi", "approve", "", "primary")}${b("Pas encore fait", "refuse")}</div><p class="sub">La validation donne 3 étoiles, 2 graines et 10 pièces.</p>` : '<p class="sub">Quand votre enfant l’annonce terminé, vous le validez ici.</p>'
  }<form id="offscreen-form"><label>Proposer votre propre défi <input name="text" type="text" maxlength="160" autocomplete="off"></label><button>Remplacer le défi</button></form>${o.done.length ? `<p class="sub">Derniers défis validés : ${o.done.slice(-3).reverse().map((d) => `${esc(d.text)} (${new Date(d.claimed ?? d.at).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })})`).join(" ")}</p>` : ""}</section>`;
}
