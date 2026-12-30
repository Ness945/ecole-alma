import { imperfect } from "./curriculum-next.js";
// Après une erreur : une autre façon de comprendre (dessin, tableau, test) et, si possible, la confusion précise.
// Tout est déduit de l'énoncé. Si l'énoncé n'est pas reconnu, on retourne "" et l'explication écrite suffit.
const esc = (x) =>
  String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const bare = (t) => String(t ?? "").replace(/<[^>]*>/g, " ");
export const numsOf = (t) => (bare(t).match(/\d+/g) || []).map(Number);
export const plain = (t) => String(t ?? "").trim().toLocaleLowerCase("fr").replace(/[.!?]$/, "").replace(/'/g, "’").trim();
export const quoted = (t) => bare(t).match(/« (.*?) »/)?.[1] ?? "";
const times = (n, html) => Array(Math.max(0, n)).fill(html).join("");
// Espaces insécables : ni « : » ni « ? » seuls au début d'une ligne.
export const tidy = (t) => String(t).replace(/ ([:;!?»=])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
const say = (t) => `<p>${tidy(t)}</p>`;

/* Nombres */
const dots = (n, off = 0) => `<span class="dots">${times(n - off, "<i></i>")}${times(off, '<i class="new"></i>')}</span>`;
const groups = (g, e) => `<div class="show-groups${g * e > 36 ? " many" : ""}">${times(g, dots(e))}</div>`;
function columns(rows, mark = -1) {
  const width = Math.max(...rows.map(([, n]) => String(n).length));
  return `<table class="show-columns"><thead><tr><th></th>${["centaines", "dizaines", "unités"].slice(3 - Math.min(3, width)).map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows
    .map(([label, n]) => `<tr><th>${label}</th>${String(n).padStart(width, " ").split("").map((d, i) => `<td class="${i === mark ? "mark" : ""}">${d.trim()}</td>`).join("")}</tr>`)
    .join("")}</tbody></table>`;
}
const strip = (list, marked, from) =>
  `<div class="show-strip">${list.map((x) => `<span class="${x === marked ? "mark" : x === from ? "from" : ""}">${esc(x)}</span>`).join("")}</div>`;
const tenBlocks = (n) =>
  `<div class="show-blocks">${times(Math.floor(n / 100), '<i class="plate" title="100"></i>')}${times(Math.floor(n / 10) % 10, '<i class="bar" title="10"></i>')}${times(n % 10, '<i class="cube" title="1"></i>')}</div>`;
// Une addition ou une soustraction en barres et en cubes : le paquet de 10 est entouré, ce qu'on enlève est barré.
const pile = (n, kind, gone = 0) => times(n - gone, `<i class="${kind}"></i>`) + times(gone, `<i class="${kind} gone"></i>`);
function blockSum(a, b, plus) {
  const r = plus ? a + b : a - b;
  if (!a || !b || a > 999 || b > 999 || r < 0 || r > 999) return "";
  const [ua, ub] = [a % 10, b % 10], [ta, tb] = [Math.floor(a / 10) % 10, Math.floor(b / 10) % 10], [ha, hb] = [Math.floor(a / 100), Math.floor(b / 100)];
  const box = (label, html) => `<div class="show-pile"><small>${label}</small><div class="show-blocks">${html || "<b>0</b>"}</div></div>`;
  if (plus) {
    const u = ua + ub, made = u > 9, t = ta + tb + (made ? 1 : 0), ten = t > 9;
    const parts = [
      made ? `Avec ${u} unités, je fabrique 1 dizaine${u > 10 ? `. Il reste ${u - 10}` : ""}.` : "",
      ten ? "Avec 10 dizaines, je fabrique 1 centaine." : "",
    ].filter(Boolean).join(" ");
    return `<div class="show-sum">${ha + hb ? box("centaines", pile(ha + hb, "plate")) : ""}${ta + tb ? box("dizaines", pile(ta + tb, "bar")) : ""}${box("unités", made ? `<span class="pack">${pile(10, "cube")}</span>${pile(u - 10, "cube")}` : pile(u, "cube"))}</div>` + say(`${parts || "Je réunis les unités, puis les dizaines."} <b class="show-calc">${a} + ${b} = ${r}</b>.`);
  }
  const open = ua < ub, t = ta - (open ? 1 : 0), far = t < tb, tens = t + (far ? 10 : 0), h = ha - (far ? 1 : 0);
  const text = open && far ? "J’ouvre une centaine, puis une dizaine." : open ? `J’ouvre une dizaine : j’ai ${ua + 10} unités.` : far ? `J’ouvre une centaine : j’ai ${tens} dizaines.` : "";
  return `<div class="show-sum">${h + hb ? box("centaines", pile(h, "plate", hb)) : ""}${tens ? box("dizaines", pile(tens, "bar", tb)) : ""}${box("unités", pile(ua + (open ? 10 : 0), "cube", ub))}</div>` + say(`${text} Je barre ce que j’enlève : ${b}. Il reste ${r}.`.trim());
}
// Schéma en barres : le tout au-dessus, les deux parties au-dessous.
const bars = (whole, a, b, hidden) =>
  `<div class="show-bars"><b class="${hidden === "whole" ? "mark" : ""}">${whole}</b><div><span style="flex:${Math.max(a, whole * 0.2)}" class="${hidden === "a" ? "mark" : ""}">${a}</span><span style="flex:${Math.max(b, whole * 0.2)}" class="${hidden === "b" ? "mark" : ""}">${b}</span></div></div>`;
function comparing(list, wanted) {
  const text = list.map((n) => String(n).padStart(3, " "));
  let at = 0;
  while (at < 2 && text.every((t) => t[at] === text[0][at])) at++;
  const width = Math.max(...list.map((n) => String(n).length));
  return columns(list.map((n) => ["", n]), at - (3 - width)) + say(`On regarde les ${["centaines", "dizaines", "unités"][at]} : ${wanted}.`);
}
const DAYS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const SEASONS = ["printemps", "été", "automne", "hiver"];
function around(list, x) {
  const i = list.indexOf(x);
  return [-2, -1, 0, 1, 2].map((d) => list[(i + d + list.length) % list.length]);
}

/* Conjugaison */
const WHO = ["je", "tu", "il, elle, on", "nous", "vous", "ils, elles"];
const ER = ["e", "es", "e", "ons", "ez", "ent"];
const FIXED = {
  être: ["suis", "es", "est", "sommes", "êtes", "sont"],
  avoir: ["ai", "as", "a", "avons", "avez", "ont"],
};
// Le tableau des six personnes et la ligne attendue, ou null.
export function conjugation(q) {
  const p = bare(q.prompt), hint = bare(q.hint);
  let forms = null, verb = "";
  if (q.skill === "etre" || q.skill === "avoir") {
    verb = q.skill === "etre" ? "être" : "avoir";
    forms = FIXED[verb];
  } else if (q.skill === "present_er") {
    verb = hint.match(/Dans « (\S+?er) »/)?.[1] ?? "";
    // « manger » garde un e (mangeons), « lancer » prend une cédille ; « acheter » ou « appeler » changent trop : pas de tableau.
    if (verb && !/([eé][^aeiouyéèê]|y)er$/.test(verb)) forms = ER.map((e) => (e === "ons" ? verb.slice(0, -2).replace(/g$/, "ge").replace(/c$/, "ç") : verb.slice(0, -2)) + e);
  } else if (q.skill === "irregular") {
    const m = hint.match(/^(\S+) au présent : je (\S+), tu (\S+), il (\S+), nous (\S+), vous (\S+), ils (\S+?)\.?$/);
    if (m) [verb, forms] = [m[1], m.slice(2, 8)];
  } else if (q.skill === "futur") {
    verb = p.match(/\((\S+)\)/)?.[1] ?? "";
    const list = hint.match(/beaucoup : (.*?)\./)?.[1].split(", ");
    forms = list?.length === 6 ? list : /er$/.test(verb) ? ["ai", "as", "a", "ons", "ez", "ont"].map((e) => verb + e) : null;
  } else if (q.skill === "imparfait") {
    verb = p.match(/\((\S+)\)/)?.[1] ?? "";
    forms = verb ? imperfect(verb) : null;
  } else if (q.skill === "passe_compose") {
    verb = p.match(/\((\S+)\)/)?.[1] ?? "";
    const part = String(q.answer).split(" ").slice(1).join(" ");
    if (part) forms = FIXED.avoir.map((a) => `${a} ${part}`);
  }
  if (!forms) return null;
  // Le sujet est le dernier pronom avant les points : « Hier, Ils … ».
  // Sujet nommé (« Lina … ») : l'indice dit par quel pronom le remplacer.
  const who = (p.match(/(?:^|[\s,«])(je|j’|j'|tu|il|elle|on|nous|vous|ils|elles)\s*…/i) || hint.match(/par « (ils?|elles?) »/))?.[1].toLowerCase();
  const byPronoun = { je: 0, "j’": 0, "j'": 0, tu: 1, il: 2, elle: 2, on: 2, nous: 3, vous: 4, ils: 5, elles: 5 }[who];
  // Sans pronom, on n'accepte que si une seule personne a cette forme (« chante » : je ou il ?).
  const row = byPronoun ?? (forms.indexOf(q.answer) === forms.lastIndexOf(q.answer) ? forms.indexOf(q.answer) : -1);
  return row >= 0 && forms[row] === String(q.answer) ? { verb, forms, row, who: byPronoun === undefined ? WHO[row] : who[0] === "j" ? "je" : who } : null;
}
function conjugationTable({ verb, forms, row }) {
  return `<table class="show-verbs"><caption>${esc(verb)}</caption><tbody>${forms.map((f, i) => `<tr class="${i === row ? "mark" : ""}"><th>${i === 0 && /^[aeiouéèêh]/.test(f) ? "j’" : WHO[i]}</th><td>${esc(f)}</td></tr>`).join("")}</tbody></table>`;
}

/* Mots et phrases */
const tags = (list) => `<div class="show-tags">${list.map(([w, label, on]) => `<span class="${on ? "mark" : ""}">${esc(w)}<small>${label}</small></span>`).join("")}</div>`;
export const nounGroup = (q) => {
  const w = quoted(q.prompt).split(" ");
  return w.length === 3 ? { déterminant: w[0], adjectif: w[1], nom: w[2] } : null;
};
export function clause(q) {
  const s = quoted(q.prompt).replace(/\s*\.$/, ""), answer = String(q.answer);
  if (q.skill === "verb") return s.endsWith(" " + answer) ? { subject: s.slice(0, -answer.length - 1), verb: answer } : null;
  return s.startsWith(answer + " ") ? { subject: answer, verb: s.slice(answer.length + 1) } : null;
}
export const TESTS = {
  a: ["avait", "à"], à: ["avait", "a"], est: ["était", "et"], et: ["était", "est"],
  sont: ["étaient", "son"], son: ["mon", "sont"], ont: ["avaient", "on"], on: ["il", "ont"],
};
function homophone(q) {
  const right = String(q.answer), t = TESTS[right.toLowerCase()], phrase = quoted(q.prompt);
  if (!t || !phrase.includes("…")) return "";
  const works = !["à", "et"].includes(right.toLowerCase());
  const swap = right[0] === right[0].toUpperCase() ? t[0][0].toUpperCase() + t[0].slice(1) : t[0];
  return `<p class="show-test">${esc(phrase).replace("…", `<mark>${swap}</mark>`)} <b>${works ? "✓ Ça marche" : "✗ Ça ne marche pas"}</b></p>${say(`Je remplace par « ${t[0]} ». ${works ? "La phrase va bien" : "La phrase est bizarre"}, donc j’écris « ${esc(right)} ».`)}`;
}
const SMALL = new Set("un une le la les des du de à au en il elle son sa ses par avec dans et est".split(" "));
const stem = (w) => w.toLocaleLowerCase("fr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").slice(0, 5);
function passageLight(q) {
  const parts = bare(q.passage).match(/[^.!?]+[.!?]+[»\s]*/g);
  if (!parts || parts.length < 2) return "";
  const keys = [...new Set((String(q.answer).match(/[\p{L}]+/gu) || []).filter((w) => w.length > 2 && !SMALL.has(w.toLowerCase())).map(stem))];
  if (!keys.length) return "";
  const score = parts.map((p) => { const w = (p.match(/[\p{L}]+/gu) || []).map(stem); return keys.filter((k) => w.includes(k)).length; });
  const best = Math.max(...score);
  if (best < keys.length || score.filter((x) => x === best).length > 1) return "";
  return `<p class="show-text">${parts.map((p, i) => (i === score.indexOf(best) ? `<mark>${esc(p.trim())}</mark> ` : esc(p))).join("")}</p>${say("La réponse se cache dans la phrase en couleur.")}`;
}

function draw(q) {
  const p = bare(q.prompt), n = numsOf(p), ans = Number(q.answer);
  switch (q.skill) {
    case "addition": case "add_carry": case "subtract": case "sub_borrow": {
      const m = n.length === 2 && p.match(/\d+\s*([+−-])\s*\d+/), html = m ? blockSum(...n, m[1] === "+") : "";
      return html && (m[1] === "+" ? n[0] + n[1] : n[0] - n[1]) === ans ? html : "";
    }
    case "multiplication":
      if (n.length < 2 || n[0] * n[1] !== ans || n[0] > 10 || n[1] > 10) return "";
      return groups(n[0], n[1]) + say(`${n[0]} groupe${n[0] > 1 ? "s" : ""} de ${n[1]}. On compte tout : ${ans}.`);
    case "tables": {
      const [t, k, total] = /…/.test(p) ? [n[0], ans, n[1]] : [n[0], n[1], ans];
      if (t * k !== total || k > 10 || t > 10) return "";
      return groups(t, k) + say(`${t} groupes de ${k} : ${t} × ${k} = ${total}.${t === k ? "" : ` ${k} × ${t} donne le même résultat.`}`);
    }
    case "sharing": {
      if (n.length < 2 || n[1] * ans !== n[0] || n[0] > 60) return "";
      const packs = /paquets de/.test(p);
      return (packs ? groups(ans, n[1]) : groups(n[1], ans)) + say(packs ? `Je fais des paquets de ${n[1]} jusqu’à ${n[0]}. J’en compte ${ans}.` : `Je distribue un par un dans ${n[1]} parts. Chaque part en reçoit ${ans}.`);
    }
    case "doubles":
      return ans === n[0] * 2 && ans <= 60 ? groups(2, n[0]) + say(`Deux groupes pareils : ${n[0]} et encore ${n[0]}, ça fait ${ans}.`) : "";
    case "halves":
      return ans * 2 === n[0] && n[0] <= 60 ? groups(2, ans) + say(`Je partage ${n[0]} en deux groupes pareils : ${ans} et ${ans}.`) : "";
    case "complements": {
      const [x, target] = n;
      if (x + ans !== target) return "";
      if (target > 20) return bars(target, x, ans, "b") + say(`Le tout, c’est ${target}. J’ai déjà ${x}. La partie en couleur, c’est ${ans}.`);
      return `<div class="show-groups">${dots(target, ans)}</div>` + say(`Les points en couleur manquaient : il y en a ${ans}.`);
    }
    case "number":
    case "hundreds":
      if (!Number.isInteger(ans) || ans > 999) return "";
      return tenBlocks(ans) + columns([["", ans]]) + say("Je range chaque chiffre dans sa colonne.");
    case "compare":
      if (n.length !== 2) return "";
      return comparing(n, `${/petit/.test(p) ? Math.min(...n) : Math.max(...n)} est le plus ${/petit/.test(p) ? "petit" : "grand"}`);
    case "order": {
      const list = numsOf(q.answer);
      if (list.length < 3 || list.some((x) => x > 999)) return "";
      return strip(list, list[0]) + say(`Je cherche d’abord le plus ${/du plus grand/.test(p) ? "grand" : "petit"} : ${list[0]}. Puis je recommence avec ceux qui restent.`);
    }
    case "mental10": {
      const m = p.match(/(\d+)\s*([+−-])\s*(\d+)/);
      if (!m) return "";
      const [a, b] = [Number(m[1]), Number(m[3])], sg = m[2] === "+" ? 1 : -1;
      if (a + sg * b !== ans) return "";
      if (b % 10 === 9) {
        const mid = a + sg * (b + 1);
        return strip([a, mid, ans], ans, a) + say(`Je fais ${sg > 0 ? "+" : "−"} ${b + 1} d’abord : ${mid}. C’est 1 de trop, alors je ${sg > 0 ? "recule" : "avance"} de 1 : ${ans}.`);
      }
      if (![10, 100].includes(b) || Math.max(a, ans) > 999) return "";
      return columns([["Avant", a], ["Après", ans]], -1) + say(`Je ${sg > 0 ? "rajoute" : "retire"} une ${b === 10 ? "dizaine" : "centaine"}. Les unités ne bougent pas.`);
    }
    case "neighbors": {
      const x = n[0];
      if (n.length !== 1 || Math.abs(x - ans) !== 1) return "";
      return strip([Math.min(x, ans) - 1, Math.min(x, ans), Math.max(x, ans), Math.max(x, ans) + 1].filter((v) => v >= 0), ans, x) + say(`Avant, c’est à gauche. Après, c’est à droite. À côté de ${x}, il y a ${ans}.`);
    }
    case "count_step": {
      const list = p.match(/: ([\d…, ]+)/)?.[1].split(",").map((x) => x.trim()).filter(Boolean).map((x) => (x === "…" ? ans : Number(x)));
      const step = list && list[1] - list[0];
      if (!step || list.some((x, i) => i && x - list[i - 1] !== step)) return "";
      return strip(list, ans) + say(`Entre deux nombres, il y a toujours ${step > 0 ? "+" : "−"} ${Math.abs(step)}.`);
    }
    case "evenodd": {
      const x = n[0], odd = x % 2;
      if (n.length !== 1 || !/^(im)?pair$/.test(q.answer) || (q.answer === "impair") !== !!odd) return "";
      if (x > 30) return columns([["", x]], String(x).length - 1) + say(`Je regarde seulement les unités : ${x % 10} est ${q.answer}, donc ${x} est ${q.answer}.`);
      return `<div class="show-groups pairs">${times(Math.floor(x / 2), dots(2))}${odd ? `<span class="dots"><i class="new"></i></span>` : ""}</div>` + say(odd ? "Je fais des paires. Il en reste un tout seul : c’est impair." : "Je fais des paires. Personne n’est tout seul : c’est pair.");
    }
    case "money":
      if (/pièces de 2/.test(p) && n.length >= 4 && n[0] * 2 + n[2] === ans && n[0] + n[2] <= 24)
        return `<div class="show-coins">${times(n[0], "<b>2</b>")}${times(n[2], '<b class="one">1</b>')}</div>` + say(`Je compte la valeur de chaque pièce : ${n[0] * 2} euros, puis ${n[0] * 2 + n[2]} euros.`);
      if (/rendre/.test(p) && n[1] - n[0] === ans) return bars(n[1], n[0], ans, "b") + say(`Je pars du prix, ${n[0]}, et je monte jusqu’à ${n[1]} : il faut ${ans}.`);
      return "";
    case "problem": {
      if (n.length !== 2 || !Number.isInteger(ans)) return "";
      if (n[0] + n[1] === ans) return bars(ans, n[0], n[1], "whole") + say("Je cherche le tout : je réunis les deux parties.");
      const [big, small] = [Math.max(...n), Math.min(...n)];
      return big - small === ans ? bars(big, small, ans, "b") + say("Je connais le tout et une partie. Je cherche l’autre partie, donc j’enlève.") : "";
    }
    case "problem2": {
      const m = bare(q.hint).match(/D’abord (.*?)\. Puis (.*?)\./);
      if (!m) return "";
      return `<ol class="show-steps"><li>${esc(m[1])}</li><li>${esc(m[2])}${/=/.test(m[2]) ? "" : `, ce qui fait ${ans}`}</li></ol>` + say("Je fais un petit calcul, je note le résultat, puis je fais le deuxième.");
    }
    case "noun": case "determiner": case "adjective": {
      const g = nounGroup(q);
      if (!g || !Object.values(g).includes(String(q.answer))) return "";
      return tags(Object.entries(g).map(([k, w]) => [w, k, w === q.answer])) + say(
        q.skill === "noun" ? `On peut dire « ${esc(g.déterminant)} ${esc(g.nom)} » tout seul : c’est le nom.`
        : q.skill === "adjective" ? `Je peux l’enlever et la phrase marche encore : « ${esc(g.déterminant)} ${esc(g.nom)} ». C’est l’adjectif.`
        : `C’est le petit mot qui annonce « ${esc(g.nom)} ».`);
    }
    case "agreement": {
      const m = p.match(/: (\S+) … (\S+?)\. Utilise le mot « (\S+) »/), a = String(q.answer);
      if (!m || !a.startsWith(m[3]) || /[esx]$/.test(m[3])) return "";
      const fem = a.slice(m[3].length).includes("e"), many = a.endsWith("s") && !m[3].endsWith("s");
      return tags([[m[1], many ? "plusieurs" : "un seul", false], [a, `${m[3]}${fem ? " + e" : ""}${many ? " + s" : ""}`, true], [m[2], fem ? "féminin" : "masculin", false]]) +
        say(`« ${esc(m[2])} » est ${fem ? "féminin : j’ajoute un e" : "masculin : pas de e"}. ${many ? "Il y en a plusieurs : j’ajoute un s." : "Il n’y en a qu’un : pas de s."}`);
    }
    case "verb": case "subject": {
      const c = clause(q);
      if (!c) return "";
      const no = /^[aeiouyéèêâîôûh]/i.test(c.verb) ? "n’" : "ne ";
      return tags([[c.subject, "qui ?", q.skill === "subject"], [c.verb, "fait quoi ?", q.skill === "verb"]]) +
        say(c.verb.includes(" ") ? `Qui fait l’action « ${esc(c.verb)} » ? C’est « ${esc(c.subject)} ».` : `Je dis le contraire : « ${esc(c.subject)} ${no}<b>${esc(c.verb)}</b> pas ». Le verbe est au milieu, et le sujet est devant.`);
    }
    case "present_er": case "etre": case "avoir": case "irregular": case "futur": case "imparfait": case "passe_compose": {
      const c = conjugation(q);
      return c ? conjugationTable(c) : "";
    }
    case "homophones": return homophone(q);
    case "reading": return passageLight(q);
    case "syllables": {
      const m = bare(q.hint).match(/^(\S*-?\S+) : (\d+) syllabe/), parts = m?.[1].split("-");
      return parts?.length === ans ? strip(parts, null) + say("Je tape une fois dans mes mains pour chaque morceau.") : "";
    }
    case "calendar": case "seasons": {
      const list = [DAYS, MONTHS, SEASONS].find((l) => l.includes(q.answer));
      if (!list) return "";
      const from = list.find((x) => x !== q.answer && new RegExp(`(avant|après) (l’)?${x}`).test(p));
      return strip(list === MONTHS ? around(list, q.answer) : list, q.answer, from) + say(list === MONTHS || from ? "Avant, c’est à gauche. Après, c’est à droite. Et à la fin, on recommence." : "Les saisons reviennent toujours dans cet ordre.");
    }
    case "alphabet": {
      const words = bare(q.hint).match(/Dans l’ordre : (.*?)\.?$/)?.[1].split(", ");
      if (words?.includes(q.answer)) return strip(words, q.answer) + say("Je compare la première lettre. Si c’est la même, je passe à la suivante.");
      if (!/^[A-Z]$/.test(q.answer)) return "";
      const abc = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"], i = abc.indexOf(q.answer);
      return strip(abc.slice(Math.max(0, i - 2), i + 3), q.answer, p.match(/(?:avant|après) ([A-Z])/)?.[1]) + say("Je chante l’alphabet et je m’arrête au bon endroit.");
    }
    default: return "";
  }
}
// Avec les variantes, les valeurs viennent du générateur. L’ordre des nombres
// de la consigne peut différer de celui du calcul (erreur à corriger, inconnue…).
function drawVariant(q) {
  if (q.coachingPrompt) return draw({...q,prompt:q.coachingPrompt});
  const d = q.diagram;
  if (!d) return "";
  const answer = String(q.answer).toLowerCase();
  if (d.conjugation) return conjugationTable(d.conjugation);
  if (d.tags) return tags(d.tags.map(([word,label])=>[word,esc(label),word.toLowerCase()===answer]));
  if (d.lots) {
    const [n,k] = d.lots;
    return groups(n,k) + say("<b>"+n+" × "+k+" = "+n*k+"</b>");
  }
  if (d.parts) return bars(...d.parts) + say(d.parts[1]+" + "+d.parts[2]+" = "+d.parts[0]);
  if (d.number!==undefined) return tenBlocks(d.number) + columns([["",d.number]],d.column);
  if (d.line) {
    const mark=d.line.find(v=>String(v)===answer || q.skill==="duration" && q.variant!=="until" && v===answer+" h");
    return strip(d.line,mark) + (q.skill==="duration" ? say("Chaque pas dure une heure.") : "");
  }
  return "";
}

export function lunaShows(q) {
  try {
    const html = q.variant ? drawVariant(q) : draw(q);
    return html && !/undefined|NaN|\[object/.test(html) ? `<div class="luna-shows">${html}</div>` : "";
  } catch {
    return "";
  }
}
// La confusion précise, quand la réponse donnée la révèle.
export function confusion(q, value) {
  const v = plain(value), n = numsOf(q.prompt), x = Number(v), ans = Number(q.answer);
  if (!v || v === plain(q.answer)) return "";
  const c = conjugation(q);
  if (c) {
    if (v === c.verb) return `Tu as écrit « ${c.verb} », le nom du verbe. Il faut le changer selon la personne.`;
    const i = c.forms.findIndex((f) => plain(f) === v);
    return i >= 0 && i !== c.row ? `« ${c.forms[i]} » va avec « ${WHO[i]} ». Ici, on parle de « ${WHO[c.row]} ».` : "";
  }
  switch (q.skill) {
    case "noun": case "determiner": case "adjective": {
      const g = nounGroup(q), k = g && Object.keys(g).find((k) => plain(g[k]) === v);
      return k && g[k] !== q.answer ? `« ${g[k]} », c’est ${k === "adjectif" ? "l’adjectif" : `le ${k}`}.` : "";
    }
    case "verb": case "subject": {
      const s = clause(q);
      if (!s) return "";
      if (q.skill === "verb") return v === plain(s.subject) || plain(s.subject).split(" ").includes(v) ? "Tu as trouvé qui fait l’action. Le verbe dit ce qui est fait." : "";
      if (v === plain(s.verb)) return "Tu as trouvé le verbe. Le sujet, c’est qui fait l’action.";
      return plain(s.subject).split(" ").includes(v) ? "Tu as trouvé une partie du sujet. Garde aussi le petit mot devant." : "";
    }
    case "compare":
      return n.includes(x) && x !== ans ? `${x}, c’est le plus ${/petit/.test(q.prompt) ? "grand" : "petit"}. Relis bien la question.` : "";
    case "order": {
      const a = numsOf(value), b = numsOf(q.answer);
      return a.length === b.length && a.length > 1 && a.every((y, i) => y === b[b.length - 1 - i]) ? "Tu as rangé dans l’autre sens. Relis par lequel commencer." : "";
    }
    case "neighbors":
      return n.length === 1 && x === 2 * n[0] - ans ? "Tu as pris le voisin de l’autre côté. Avant : 1 de moins. Après : 1 de plus." : "";
    case "calendar": {
      const list = [DAYS, MONTHS].find((l) => l.includes(q.answer)), i = list?.indexOf(q.answer);
      if (!list || !list.includes(v)) return "";
      const back = /avant/.test(q.prompt) ? 2 : -2;
      return v === list[(i + back + list.length) % list.length] ? "Tu es allée dans l’autre sens : « avant » recule, « après » avance." : "";
    }
    case "count_step": {
      const step = Number(bare(q.hint).match(/(?:ajoute|enlève) (\d+)/)?.[1]);
      return step > 1 && Math.abs(x - ans) === 1 ? `Tu es tout près. Vérifie que tu as bien fait un pas de ${step}.` : "";
    }
    default: return "";
  }
}
