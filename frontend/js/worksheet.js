// Le passage au papier : une fiche courte à imprimer et son corrigé, fabriqués sur l'appareil.
// Rien n'est enregistré : le numéro de version contient les notions, les paliers et la graine.
import { skills } from "./content.js";
import { exercise } from "./exercises.js";
import { homeworkList, notebook } from "./notebook.js";
import { pending, themeOf } from "./imposed.js";
import { tierFor, weakScores } from "./evaluation.js";
export const MAX_SKILLS = 4;
// Ces leçons reposent sur l'écoute d'un mot : elles n'ont pas de sens sur papier.
const ORAL = new Set(["colors", "animals", "english_numbers"]);
// Notions où l'on écrit la réponse ; ailleurs, on coche. Une réponse en chiffres s'écrit toujours.
const WRITTEN = new Set(["noun", "determiner", "adjective", "agreement", "verb", "subject", "present_er", "etre", "avoir", "irregular", "futur", "passe_compose", "plural", "gender", "calendar", "seasons", "reading", "order", "clock", "clock_quarter", "cents", "imparfait", "plural_al", "grid"]);
const LONG = new Set(["problem", "problem2", "reading", "data", "sentence"]);
const OFF_PAPER = /écran|emoji|tablette|smartphone|cliqu|appuie|clavier|^(écoute|touche|construis)\b/i;
const skillOf = (id) => skills.find((s) => s.id === id);
export const printable = (id) => Boolean(skillOf(id)) && !ORAL.has(id);

// ───────── Quelles notions, et pourquoi ─────────
const day = (due) => new Date(due + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
const upper = (t) => t[0].toLocaleUpperCase("fr") + t.slice(1);
export function proposals(state, now = Date.now()) {
  const book = notebook(state, now), open = (id) => printable(id) && state.skills[id]?.status !== "not_seen";
  const sources = [
    homeworkList(state).filter((h) => !h.done).map((h) => [h.skill, h.due ? `Devoir pour le ${day(h.due)}` : "Devoir en cours"]),
    pending(state).flatMap((i) => i.parts.filter((p) => p.good < i.goal).map((p) => [p.id, `Thème imposé : ${themeOf(i.theme).name}`])),
    book.pages.map((p) => [p.skill, `Dans le cahier à réparer : ${p.count} réponse${p.count > 1 ? "s" : ""} à reprendre`]),
    weakScores(state, now).map((w) => [w.id, w.reasons.length ? upper(w.reasons[0]) : "Notion encore fragile ces dernières semaines"]),
    book.checks.map((id) => [id, "Page du cahier réparée il y a quelques jours : à vérifier"]),
  ].map((list) => list.filter(([id]) => open(id)));
  // Chaque source propose à son tour ; une notion citée deux fois garde ses deux raisons.
  const order = [];
  for (let i = 0; sources.some((s) => i < s.length); i++) for (const s of sources) if (s[i] && !order.includes(s[i][0])) order.push(s[i][0]);
  const items = order.slice(0, MAX_SKILLS).map((id) => ({ id, need: true, why: sources.flatMap((s) => s.filter((x) => x[0] === id).slice(0, 1).map((x) => x[1])).slice(0, 2).join(". ") }));
  const needs = items.length;
  if (needs < 3) {
    const recent = [...state.history].reverse().map((e) => e.skill), seen = skills.map((s) => s.id).filter((id) => state.skills[id]?.status === "seen");
    for (const id of new Set([...recent, ...seen])) {
      if (items.length >= 3) break;
      if (!open(id) || items.some((x) => x.id === id)) continue;
      items.push({ id, need: false, why: recent.includes(id) ? "Déjà travaillée ici, sans difficulté repérée" : "Marquée comme vue en classe" });
    }
  }
  return { items, needs };
}

// ───────── Numéro de version : graine, notions et paliers, contrôle ─────────
const ABC = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
export const SEEDS = 32 ** 3;
// Les paliers 5 et 6 sont arrivés après : ils ont leur propre plage, les anciens numéros gardent leur sens.
const EXTRA = 512;
const codeOf = ({ id, tier }) => { const n = skills.findIndex((s) => s.id === id); return tier > 4 ? EXTRA + n * 2 + tier - 5 : n * 5 + tier; };
const pack = (n, size) => Array.from({ length: size }, (_, i) => ABC[Math.floor(n / 32 ** (size - 1 - i)) % 32]).join("");
const unpack = (t) => [...t].reduce((n, c) => n * 32 + ABC.indexOf(c), 0);
function hash(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
function dice(text) {
  let n = 0;
  return () => hash(`${text}:${n++}`) / 4294967296;
}
function mix(r, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
// Le contrôle porte sur les questions elles-mêmes : un numéro ne peut jamais ressortir une autre fiche.
const seal = (questions) => pack(hash(questions.map((q) => `${q.passage}|${q.prompt}|${q.answer}|${q.options}|${q.words}`).join("\n")) % 1024, 2);
export function findSheet(code) {
  const raw = String(code).toUpperCase().replace(/O/g, "0").replace(/[IL]/g, "1").replace(/[^0-9A-Z]/g, "");
  if (![7, 9, 11, 13].includes(raw.length) || [...raw].some((c) => !ABC.includes(c))) return { problem: "Ce numéro est incomplet. Recopiez-le en entier, par exemple 7K2-0A4F-9C." };
  const plan = raw.slice(3, -2).match(/../g).map(unpack).map((n) => (n >= EXTRA ? { id: skills[(n - EXTRA) >> 1]?.id, tier: 5 + ((n - EXTRA) & 1) } : { id: skills[Math.floor(n / 5)]?.id, tier: n % 5 }));
  if (plan.some((p) => !printable(p.id)) || new Set(plan.map((p) => p.id)).size !== plan.length) return { problem: "Ce numéro ne correspond à aucune fiche. Vérifiez-le sur la feuille." };
  const sheet = makeSheet(plan, unpack(raw.slice(0, 3)));
  return sheet.code.replaceAll("-", "") === raw ? { sheet } : { problem: "Ces questions ne peuvent pas être retrouvées à l’identique : vérifiez le numéro. Il vient peut-être d’un autre appareil ou d’une version plus ancienne de l’application." };
}

// ───────── De l'exercice à la question de papier ─────────
const hour = (t) => t.replace(/(\d)h(\d*)$/, (_, h, m) => `${h} h${m ? ` ${m}` : ""}`);
const tidy = (t) =>
  upper(String(t))
    .replace(/\b([01]) (centaine|dizaine|unité)s/g, "$1 $2")
    .replace(/^(Demain|Hier), ([JTINV])/, (_, d, c) => `${d}, ${c.toLowerCase()}`)
    .replace("….", "…")
    .replace("le point rouge", "le point noir")
    .replace(/(\d)h(\d*)/g, (_, h, m) => `${h} h${m ? ` ${m}` : ""}`)
    .replace(/ ([?!:;»])/g, "\u00a0$1")
    .replace(/« /g, "«\u00a0");
// Le schéma est gardé en noir sur blanc.
const ink = (svg) => svg.replace(/fill="#(?:f|e)[0-9a-f]{5}"/g, 'fill="#fff"').replace(/(fill|stroke)="#(?!fff")[0-9a-f]{6}"/g, '$1="#111"').replace(/ class="[^"]*"/, "");
function pictogram(html) {
  const rows = [...html.matchAll(/<strong>(.*?)<\/strong> (\S+)/g)].map((m) => [m[1], [...m[2]].length]);
  return `<table class="ws-picto"><tbody>${rows.map(([name, n]) => `<tr><th scope="row">${name}</th><td aria-label="${n} ronds"><span aria-hidden="true">${"<i></i>".repeat(n)}</span></td></tr>`).join("")}</tbody></table>`;
}
// On pose l'opération quand il y a une retenue ou un échange, ou des centaines.
export function posedOf(q) {
  const m = ["addition", "subtract", "add_carry", "sub_borrow"].includes(q.skill) && q.prompt.match(/^Combien font (\d+) ([+−]) (\d+) \?$/);
  if (!m) return null;
  const [x, y] = [Number(m[1]), Number(m[3])], plus = m[2] === "+";
  if (Math.max(x, y) < 20 && Math.min(x, y) < 10) return null;
  const regroup = plus ? (x % 10) + (y % 10) >= 10 || (x % 100) + (y % 100) >= 100 : x % 10 < y % 10 || x % 100 < y % 100;
  return regroup || x >= 100 || y >= 100 ? [x, m[2], y] : null;
}
function also(q) {
  const [h, half] = q.answer.split("h").map(Number);
  switch (q.skill) {
    case "clock": return [`${h} heure${h > 1 ? "s" : ""}${half ? " et demie" : ""}`, `${h === 12 ? (half ? "midi et demi, minuit et demi" : "midi, minuit") : `${h + 12} h${half ? " 30" : ""}`}`];
    case "duration": return /h$/.test(q.answer) ? [`${h} heures`] : [];
    case "reading": return [...q.accepted, "une phrase qui dit la même chose"];
    case "present_er": case "etre": case "avoir": return q.type === "input" ? [`« ${q.accepted[0]} »`] : [];
    case "passe_compose": return [`« ${q.accepted[0]} »`];
    case "irregular": case "futur": case "imparfait": return ["la forme écrite avec son sujet"];
    case "order": return ["des espaces ou des tirets entre les nombres"];
    case "calendar": case "seasons": return ["une petite faute d’orthographe"];
    case "plural": case "plural_al": return /^Écris au singulier/.test(q.prompt) ? [`« un ${q.answer} »`] : [`« des ${q.answer} »`];
    case "noun": case "verb": case "determiner": case "adjective": case "subject": return ["la réponse entourée dans la phrase"];
    default: return [];
  }
}
function toPaper(q, r) {
  if (q.audio || q.type === "blocks" || OFF_PAPER.test([q.prompt, q.passage, ...q.options].join(" ")) || OFF_PAPER.test(q.prompt)) return null;
  const number = /^\d+$/.test(q.answer) && q.skill !== "compare", posed = posedOf(q), nums = q.prompt.match(/\d+/g) || [];
  let kind = q.type === "order" ? "order" : posed ? "posed" : ["problem", "problem2"].includes(q.skill) ? "work" : q.skill === "clock" || (q.skill === "clock_quarter" && q.visual) ? "clock"
    : number || (WRITTEN.has(q.skill) && !(q.type === "choice" && ["present_er", "etre", "avoir", "reading", "clock_quarter", "cents", "imparfait"].includes(q.skill))) ? "write" : "choice";
  if (kind === "choice" && q.options.length < 2) return null;
  const simple = !posed && q.prompt.match(/^Combien font (.+) \?$/);
  let prompt = kind === "posed" ? `Calcule ${posed.join(" ")}.` : simple ? `Calcule : ${simple[1]} =` : tidy(q.prompt);
  if (kind === "order") prompt = "Remets les mots dans l’ordre pour écrire une phrase.";
  if (kind === "clock") prompt = "Quelle heure est-il ?";
  if (q.skill === "grid") prompt = "Dans quelle case est le point noir ? Écris la lettre, puis le numéro.";
  let words = "";
  if (kind === "order") {
    const list = q.answer.split(" ");
    let bag = mix(r, list);
    while (bag.join(" ") === q.answer) bag = mix(r, list);
    words = bag.join("   /   ");
  }
  // Une phrase d'explication seulement quand le résultat ne suffit pas au parent.
  const minus = ![0, 4].includes(q.problemKind);
  const how = q.skill === "problem" ? `${nums[0]} ${minus ? "−" : "+"} ${nums[1]} = ${q.answer}` : q.skill === "problem2" ? q.hint.replace(/^Fais.*?l’autre\. /, "") : "";
  return {
    skill: q.skill, kind, prompt, posed, words, number, simple: Boolean(simple) || (q.skill === "data" && number),
    passage: q.passage || (q.skill === "data" ? "Chaque enfant a choisi son fruit préféré. 1 rond = 1 enfant." : ""),
    figure: ["clock", "clock_quarter", "cents", "shapes", "grid"].includes(q.skill) && q.visual ? ink(q.visual).replaceAll('font-size="16" fill="#111">', q.skill === "grid" ? 'font-size="24" fill="#111">' : 'font-size="18" fill="#111">') : q.skill === "data" ? pictogram(q.visual) : "",
    options: kind === "choice" ? mix(r, [...q.options].sort()).map((o) => tidy(o)[0].toLowerCase() === o[0].toLowerCase() ? hour(o) : o) : [],
    answer: hour(q.answer), also: kind === "choice" ? [] : also(q), how,
  };
}
// Les questions longues sont moins nombreuses, pour tenir sur une page : à quatre notions, une longue sur deux n'est posée qu'une fois.
function countFor(id, plan) {
  if (!LONG.has(id)) return [8, 4, 3, 2][plan.length - 1];
  return plan.length < 4 ? [6, 3, 2][plan.length - 1] : 2 - (plan.filter((p) => LONG.has(p.id)).findIndex((p) => p.id === id) % 2);
}
// plan : [{ id, tier }], une à quatre notions. La même graine redonne la même fiche.
export function makeSheet(plan, seed) {
  const questions = [], used = new Set();
  for (const { id, tier } of plan) {
    const r = dice(`${seed}:${id}:${tier}`), answers = new Set(), goal = countFor(id, plan);
    let got = 0;
    for (let i = 0; i < 400 && got < goal; i++) {
      const q = toPaper(exercise(id, Math.floor(r() * 4294967296), 3, Math.floor(r() * 6), false, tier, { written: true }), r);
      // Avec d'autres notions, les formes dessinées suffisent : les questions sans dessin prennent toute la largeur.
      if (!q || (id === "shapes" && plan.length > 1 && !q.figure)) continue;
      const key = [q.passage, q.prompt, q.words && q.answer, q.figure, [...q.options].sort()].join("|");
      // D'abord des réponses variées ; ensuite, seulement des questions différentes.
      if (used.has(key) || (i < 60 && answers.has(q.answer))) continue;
      used.add(key);
      answers.add(q.answer);
      questions.push(q);
      got++;
    }
  }
  const body = plan.map((p) => pack(codeOf(p), 2)).join("").match(/.{1,4}/g).join("-");
  return { seed, plan, questions, code: `${pack(seed, 3)}-${body}-${seal(questions)}` };
}

// ───────── La feuille et son corrigé ─────────
const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const rule = (n = 1) => '<span class="ws-line"></span>'.repeat(n);
function posedTable([x, sign, y]) {
  const size = Math.max(String(x).length, String(y).length), row = (t, first = "") => `<tr><td>${first}</td>${[...String(t).padStart(size)].map((c) => `<td>${c.trim()}</td>`).join("")}</tr>`;
  return `<table class="ws-posed" aria-label="Opération posée">${row("").replace("<tr>", '<tr class="carry">')}${row(x)}${row(y, sign)}${row("").replace("<tr>", '<tr class="total">')}</table>`;
}
const squares = '<svg class="ws-squares" aria-hidden="true"><defs><pattern id="ws-p" width="19" height="19" patternUnits="userSpaceOnUse"><path d="M19 0H0V19" fill="none" stroke="#aaa" stroke-width="1"/></pattern></defs><rect width="100%" height="100%" fill="url(#ws-p)"/></svg>';
function space(q) {
  if (q.kind === "posed") return posedTable(q.posed);
  if (q.kind === "choice") return `<ul class="ws-choices">${q.options.map((o) => `<li><span class="ws-box" aria-hidden="true"></span>${esc(o)}</li>`).join("")}</ul>`;
  if (q.kind === "order") return `<p class="ws-words">${esc(q.words)}</p>${rule()}`;
  if (q.kind === "clock") return '<p class="ws-hour"><span></span> h <span></span></p>';
  if (q.kind === "work") return `<div class="ws-work"><div><small>Mon calcul</small>${squares}</div><div><small>Ma réponse</small>${rule()}</div></div>`;
  return q.simple ? "" : rule();
}
const narrow = (q) => q.kind === "posed" || Boolean(q.figure) || (q.kind === "write" && !q.passage && !q.figure && q.prompt.length <= 90);
// Ne reçoit jamais la réponse : seule la question est dessinée.
export function sheetHtml({ code, questions }) {
  const posed = questions.some((q) => q.kind === "posed"), tick = questions.some((q) => q.kind === "choice");
  return `<article class="ws-paper ws-sheet"><header><p class="ws-id"><span>Prénom : <i></i></span><span>Date : <i></i></span></p><div class="ws-title"><h2>Fiche d’entraînement</h2><p class="ws-code">Version ${code}</p></div><p class="ws-intro">Lis chaque consigne, puis réponds au crayon.${tick ? " Quand il y a des cases, coche une seule réponse." : ""}${posed ? " Dans les opérations, la ligne du haut est pour les retenues et les échanges." : ""}</p></header><ol>${questions
    .map((q, i) => `<li class="ws-q ${narrow(q) ? "half" : ""} ${q.kind}${q.figure && !/table/.test(q.figure) ? " drawn" : ""}"><b class="ws-n">${i + 1}</b><div>${q.passage ? `<p class="ws-passage">${esc(q.passage)}</p>` : ""}${/table/.test(q.figure) ? q.figure : ""}<p class="ws-prompt">${esc(q.prompt).replace(/\S+-t-\S+/g, (t) => `<span class="ws-word">${t}</span>`)}${q.simple && q.kind === "write" ? ' <span class="ws-gap"></span>' : ""}</p>${/svg/.test(q.figure) ? `<div class="ws-fig">${q.figure}<div>${space(q)}</div></div>` : space(q)}</div></li>`)
    .join("")}</ol></article>`;
}
// Le début de la leçon suffit : une ou deux phrases à redire.
export function reminder(id) {
  let out = "";
  for (const s of skillOf(id).lesson.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)\s*/g) || []) {
    if (/écoute|^touche/i.test(s)) continue;
    if (out.length > 60 && (out + s).length > 170) break;
    out += s;
  }
  return out.trim();
}
export function keyHtml({ code, questions, plan }) {
  const parts = plan.map(({ id }) => {
    const list = questions.map((q, i) => ({ ...q, n: i + 1 })).filter((q) => q.skill === id), same = list.length > 1 && new Set(list.map((q) => q.also.join())).size === 1 ? list[0].also : [];
    return `<section class="ws-part"><h3>${esc(skillOf(id).name)}</h3><ul>${list
      .map((q) => `<li><b class="ws-n">${q.n}</b><div><p>${q.passage && q.skill !== "data" ? `<small>${esc(q.passage)}</small><br>` : ""}<span class="ws-asked">${esc(q.kind === "order" ? "Phrase à écrire :" : q.prompt)}</span> <strong>${esc(q.answer)}</strong>${q.how ? ` <small>(${esc(q.how)})</small>` : ""}</p>${q.also.length && !same.length ? `<p class="ws-also">Acceptez aussi : ${esc(q.also.join(" ; "))}.</p>` : ""}</div></li>`)
      .join("")}</ul>${same.length ? `<p class="ws-also">Acceptez aussi : ${esc(same.join(" ; "))}.</p>` : ""}<p class="ws-help"><b>Si elle hésite,</b> redites-lui : «&nbsp;${esc(reminder(id))}&nbsp;»</p></section>`;
  });
  return `<article class="ws-paper ws-key"><header><div class="ws-title"><h2>Corrigé pour le parent</h2><p class="ws-code">Version ${code}</p></div><p class="ws-intro">Pour la fiche qui porte le même numéro de version. Un nombre seul suffit, sans unité ni phrase. Laissez-la chercher d’abord, puis reprenez ensemble une ou deux réponses.</p></header>${parts.join("")}</article>`;
}

// ───────── Espace parent ─────────
let current = null, shown = "sheet", chosen = null;
const b = (t, action, cls = "", attr = "") => `<button class="${cls}" data-action="sheet-${action}" ${attr}>${t}</button>`;
const box = (id, on, why = "") => `<label class="sheet-pick"><input type="checkbox" name="sheet" value="${id}" ${on ? "checked" : ""}><span><strong>${esc(skillOf(id).name)}</strong>${why ? `<small>${esc(why)}</small>` : ""}</span></label>`;
export function worksheetPanel(state, now = Date.now()) {
  const { items, needs } = proposals(state, now), on = (id, first) => (chosen ? chosen.includes(id) : first);
  const others = skills.filter((s) => printable(s.id) && state.skills[s.id]?.status !== "not_seen" && !items.some((x) => x.id === s.id));
  const word = !items.length ? "Aucune notion n’a encore été travaillée. Cochez ci-dessous une à quatre notions vues en classe."
    : !needs ? "Il n’y a pas encore assez de réponses pour repérer un besoin. Voici des notions déjà vues."
      : needs < 3 && items.length > needs ? `${needs === 1 ? "Un seul besoin est repéré" : "Deux besoins sont repérés"} pour le moment. Des notions déjà vues complètent la fiche.` : "Ces notions viennent de ses devoirs, de son cahier et de ses réponses récentes.";
  return `<section class="panel sheet-parent"><p class="eyebrow">Sur papier</p><h2>Une fiche à imprimer</h2><p>Une page courte, environ dix minutes, avec son corrigé à part. ${word}</p><fieldset><legend>Notions de la fiche (${MAX_SKILLS} au plus)</legend>${items.map((x) => box(x.id, on(x.id, true), x.why)).join("")}</fieldset><details ${!items.length || chosen?.some((id) => !items.some((x) => x.id === id)) ? "open" : ""}><summary>Choisir d’autres notions</summary>${[...new Set(others.map((s) => s.subject))]
    .map((sub) => `<fieldset><legend>${esc(sub)}</legend>${others.filter((s) => s.subject === sub).map((s) => box(s.id, on(s.id, false))).join("")}</fieldset>`)
    .join("")}</details><div class="row">${b("Préparer la fiche", "make", "primary")}${current ? b("Revoir la dernière fiche", "open") : ""}</div><form id="sheet-form"><label>Retrouver une version <input name="code" type="text" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="7K2-0A4F-9C"></label><button>Retrouver</button></form><p class="sub">Le numéro est imprimé en haut de la fiche et du corrigé. Une fiche faite sur papier ne change ni les étoiles ni la progression : elle vous sert à observer.</p></section>`;
}
export function worksheetView() {
  if (!current) return `<section class="panel"><p>Aucune fiche n’est prête.</p><button class="primary" data-action="parent-gate">Choisir les notions</button></section>`;
  const key = shown === "key";
  return `<section class="panel sheet-tools"><div class="row">${key ? b("Voir la fiche", "show", "", 'data-doc="sheet"') : b("Voir le corrigé", "show", "", 'data-doc="key"')}${b("🖨️ Imprimer la fiche", "print", key ? "" : "primary", 'data-doc="sheet"')}${b("🖨️ Imprimer le corrigé", "print", key ? "primary" : "", 'data-doc="key"')}${b("Autre version", "again")}</div><p class="sub" role="status">${key ? "Corrigé" : "Fiche"} version <strong>${current.code}</strong>. ${key ? "À garder pour vous." : `${current.questions.length} questions, environ dix minutes.`}</p></section>${key ? keyHtml(current) : sheetHtml(current)}`;
}
const draw = () => Math.floor(Math.random() * SEEDS);
// Retourne { toast?, go?, render?, print? } ; app.js affiche.
export function worksheetAct(state, action, data = {}) {
  if (action === "make") {
    const ids = [...new Set(data.ids)].filter(printable);
    if (!ids.length || ids.length > MAX_SKILLS) return { toast: ids.length ? `Gardez ${MAX_SKILLS} notions au plus : vous en avez coché ${ids.length}.` : "Cochez au moins une notion." };
    chosen = ids;
    current = makeSheet(ids.map((id) => ({ id, tier: tierFor(state, id) })), draw());
    shown = "sheet";
    return { go: "worksheet" };
  }
  if (action === "find") {
    const { sheet, problem } = findSheet(data.code);
    if (problem) return { toast: problem };
    current = sheet;
    shown = "sheet";
    return { go: "worksheet" };
  }
  if (action === "open") return { go: "worksheet" };
  if (!current) return {};
  if (action === "again") {
    let seed = draw();
    if (seed === current.seed) seed = (seed + 1) % SEEDS;
    current = makeSheet(current.plan, seed);
    return { render: true, toast: `Nouvelle version : ${current.code}` };
  }
  if (action === "show" || action === "print") {
    shown = data.doc === "key" ? "key" : "sheet";
    return { render: true, print: action === "print" };
  }
  return {};
}
