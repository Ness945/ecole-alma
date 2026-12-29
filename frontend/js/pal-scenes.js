// Les petites scènes : la leçon jouée par l'enfant, et le souvenir du compagnon, étape par étape.
import { families, NOUNS } from "./pal-families.js";
import { PLAY_DEFS, apple, basket, box, crystal, cube, emptyBasket, garment, ten } from "./pal-art.js";
export const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
// Espaces insécables : ni signe ni guillemet seul en début de ligne.
export const tidy = (t) => esc(t).replace(/ (?=[:?!;»+−=])/g, "\u00a0").replace(/(?<=[«+−=]) /g, "\u00a0");
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const D = (n) => Math.floor(n / 10);
const group = (html, cls = "") => (html ? `<div class="pal-group ${cls}">${html}</div>` : "");
const picture = (html, label, cls = "") => `<div class="pal-picture ${cls}" role="img" aria-label="${esc(label)}">${html}</div>`;
const label = (t) => `<span class="pal-label">${tidy(t)}</span>`;
export const nounPicture = (noun, n) => many(n, () => `<span class="pal-noun" aria-hidden="true">${NOUNS[noun]}</span>`);

// Image de l'étape i (0, 1 ou 2) d'un souvenir. Le texte de l'étape la décrit aussi.
export function memoryFrame(id, key, i) {
  const x = families[id].make(key), text = x.frames[i];
  let html = "";
  if (id === "sub_borrow") {
    const r = x.a - x.b, [t, u] = [[D(x.a), x.a % 10], [D(x.a) - 1, (x.a % 10) + 10], [D(r), r % 10]][i];
    html = PLAY_DEFS + group(many(t, basket) + (i === 1 ? emptyBasket() : "")) + group(many(u, apple));
  } else if (id === "add_carry") {
    const u = (x.a % 10) + (x.b % 10), t = D(x.a) + D(x.b);
    html = group(many(i ? t + 1 : t, () => box())) + group(many(i ? u - 10 : u, crystal));
  } else if (id === "number") html = group(many(x.t, ten), "stack") + (i ? group(many(x.u, cube)) : "");
  else if (id === "plural") html = group(nounPicture(x.noun, i ? (x.det === "deux" ? 2 : 3) : 1)) + label(i > 1 ? x.good : i ? `${x.det} …` : x.noun);
  else if (id === "agreement") html = group(many(x.many ? 2 : 1, () => garment(x.noun, x.adj, !i))) + label(i > 1 ? x.good : `${x.det} ${x.name}`);
  else html = label(i > 1 ? x.good : i ? `${x.who} ${x.stem}… + ${x.end}` : x.who);
  return `<figure class="pal-frame">${picture(html, text, id)}<figcaption>${tidy(text)}</figcaption></figure>`;
}

/* La méthode jouée par l'enfant. w : l'état de la manipulation ; chaque geste répond { msg, wrong?, done? }. */
const b = (text, act, attr = "", cls = "") => `<button type="button" class="${cls}" data-action="act-${act}" ${attr}>${text}</button>`;
const plur = (n, w, s = "s") => `${n} ${w}${n > 1 ? s : ""}`;
const gems = (n) => `${n} ${n > 1 ? "cristaux" : "cristal"}`;
const WORDS = {
  start: () => ({ s: 0, out: [] }),
  valid: (x, w) => [0, 1].includes(w.s) && Array.isArray(w.out) && w.out.length <= 3 && w.out.every((i) => [0, 1, 2, 3].includes(i)),
  task: (x, w) => (w.s ? x.ask2 : x.ask),
  tap(x, w, data) {
    const i = Number(data.i);
    if (!Number.isInteger(i) || w.out.includes(i)) return null;
    if (!w.s) {
      if (!(i in x.words)) return null;
      if (i !== x.first) return (w.out.push(i), { wrong: true, msg: x.notFirst });
      Object.assign(w, { s: 1, out: [] });
      return { msg: `Oui ! ${x.link}` };
    }
    if (!(i in x.ends)) return null;
    if (x.ends[i] !== x.end) return (w.out.push(i), { wrong: true, msg: `Pas encore. ${x.link}` });
    return { done: true, msg: `Oui : « ${x.topic} ».` };
  },
  help: (x, w) => WORDS.tap(x, w, { i: w.s ? x.ends.indexOf(x.end) : x.first }),
  view(x, w) {
    if (!w.s) return `<div class="pal-words">${x.words.map((t, i) => b(esc(t), "do", `data-i="${i}" ${w.out.includes(i) ? "disabled" : ""}`)).join("")}</div>`;
    return `<p class="pal-stem" aria-live="polite">${esc(x.words.slice(0, x.who ? 1 : -1).join(" "))} <b>${esc(x.stem)}<i>…</i></b>${x.who ? ` ${esc(x.rest)}` : ""}</p><div class="pal-words ends">${x.ends.map((t, i) => b(t ? `-${t}` : "rien", "do", `data-i="${i}" ${w.out.includes(i) ? "disabled" : ""}`)).join("")}</div>`;
  },
};
export const actions = {
  sub_borrow: {
    result: true,
    start: () => ({ open: false, t: 0, u: 0 }),
    valid: (x, w) => typeof w.open === "boolean" && Number.isInteger(w.t) && Number.isInteger(w.u) && w.t >= 0 && w.u >= 0 && w.t <= D(x.b) && w.u <= (w.open ? x.b % 10 : 0),
    task: (x, w) => (w.open ? `Donne ${x.b} pommes : ${plur(D(x.b), "panier")} et ${plur(x.b % 10, "pomme")}.` : `Il faut donner ${plur(x.b % 10, "pomme")} et ${plur(D(x.b), "panier")}. Que peux-tu ouvrir ?`),
    tap(x, w, { k }) {
      const [tb, ub] = [D(x.b), x.b % 10];
      if (k === "basket") {
        if (!w.open) return ((w.open = true), { msg: `J’ouvre un panier : ${plur(D(x.a) - 1, "panier")} et ${(x.a % 10) + 10} pommes. C’est toujours ${x.a} !` });
        if (w.t >= tb) return { msg: "Les paniers sont donnés. Il manque des pommes." };
        w.t++;
      } else if (k === "apple") {
        if (!w.open) return { wrong: true, msg: `Il faut en donner ${ub}, et il n’y en a que ${x.a % 10} hors des paniers. Touche un panier pour l’ouvrir.` };
        if (w.u >= ub) return { msg: "Les pommes sont données. Il manque un panier." };
        w.u++;
      } else return null;
      if (w.t === tb && w.u === ub) return { done: true, msg: "Tout est donné ! Combien de pommes reste-t-il ?" };
      return { msg: `Donné : ${plur(w.t, "panier")} et ${plur(w.u, "pomme")}.` };
    },
    help(x, w) { return this.tap(x, w, { k: !w.open || w.t < D(x.b) ? "basket" : "apple" }); },
    view(x, w, still) {
      const t = D(x.a) - (w.open ? 1 : 0) - w.t, u = (x.a % 10) + (w.open ? 10 : 0) - w.u, put = (k, art, name) => (still ? art : b(art, "do", `data-k="${k}" aria-label="${name}"`, "pal-piece"));
      return `${PLAY_DEFS}<div class="pal-stock">${group(many(t, () => put("basket", basket(), w.open ? "Donner un panier" : "Ouvrir un panier")) + (w.open ? emptyBasket() : ""), "tens")}${group(many(u, (i) => put("apple", apple(), "Donner une pomme").replace("pal-piece", `pal-piece${w.open && !w.u && !w.t && i >= x.a % 10 ? " new" : ""}`)), "ones")}</div><p class="pal-count">${tidy(`${plur(t, "panier")} et ${plur(u, "pomme")}`)}</p>`;
    },
  },
  add_carry: {
    result: true,
    start: () => ({ n: 0 }),
    valid: (x, w) => Number.isInteger(w.n) && w.n >= 0 && w.n <= 10,
    task: () => "Touche les cristaux pour en ranger 10 dans la boîte.",
    tap(x, w, { k }) {
      if (k !== "crystal" || w.n > 9) return null;
      return ++w.n === 10 ? { done: true, msg: "10 cristaux : une boîte pleine, une dizaine de plus ! Combien de cristaux en tout ?" } : { msg: `${gems(w.n)} dans la boîte.` };
    },
    help(x, w) { return this.tap(x, w, { k: "crystal" }); },
    view(x, w, still) {
      const t = D(x.a) + D(x.b), u = (x.a % 10) + (x.b % 10) - w.n;
      return `<div class="pal-stock">${group(many(t, () => box()) + box(w.n), "tens")}${group(many(u, () => (still ? crystal() : b(crystal(), "do", 'data-k="crystal" aria-label="Ranger un cristal"', "pal-piece"))), "ones")}</div><p class="pal-count">${tidy(`${t} boîte${t > 1 ? "s pleines" : " pleine"} et ${gems(u)} hors des boîtes`)}</p>`;
    },
  },
  number: {
    start: () => ({ t: 0, u: 0 }),
    valid: (x, w) => [w.t, w.u].every((n) => Number.isInteger(n) && n >= 0 && n <= 9),
    task: (x) => `Construis ${x.n} avec des barres de dix et des cubes.`,
    tap(x, w, { k }) {
      const [part, step] = { "t+": ["t", 1], "t-": ["t", -1], "u+": ["u", 1], "u-": ["u", -1] }[k] ?? [];
      if (part) {
        if (w[part] + step < 0 || w[part] + step > 9) return null;
        w[part] += step;
        return { msg: `${plur(w.t, "dizaine")} et ${plur(w.u, "unité")}.` };
      }
      if (k !== "ok") return null;
      if (w.t === x.t && w.u === x.u) return { done: true, msg: `Oui ! ${x.good}` };
      return { wrong: true, msg: w.t === x.u && w.u === x.t ? `Tu as construit ${w.t * 10 + w.u}. Dans ${x.n}, le chiffre de gauche compte les dizaines.` : `Tu as construit ${w.t * 10 + w.u}. Il faut ${x.n}.` };
    },
    help(x, w) { return this.tap(x, w, { k: w.t < x.t ? "t+" : w.t > x.t ? "t-" : w.u < x.u ? "u+" : w.u > x.u ? "u-" : "ok" }); },
    view(x, w, still) {
      const row = (p, name, one, n) => `<div class="pal-make"><strong>${name}</strong>${b("−", "do", `data-k="${p}-" aria-label="Retirer ${one}" ${n ? "" : "disabled"}`)}<b>${n}</b>${b("+", "do", `data-k="${p}+" aria-label="Ajouter ${one}" ${n > 8 ? "disabled" : ""}`)}</div>`;
      return `<div class="pal-stock tower">${group(many(w.t, ten), "stack")}${group(many(w.u, cube), "ones")}</div>${still ? "" : `<div class="pal-makers">${row("t", "Dizaines", "une dizaine", w.t)}${row("u", "Unités", "une unité", w.u)}</div>${b("C’est construit !", "do", 'data-k="ok"', "primary")}`}`;
    },
  },
  plural: WORDS, agreement: WORDS, present_er: WORDS,
};
