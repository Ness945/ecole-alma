// Ce qu'Alma peut apprendre à son compagnon : six difficultés, leurs exemples et leurs erreurs plausibles.
// Pur et déterministe : une « clé » (« 42-18 ») suffit à reconstruire un exemple entier.
import { exampleKey } from "./examples.js";
const tens = (n) => Math.floor(n / 10);
const of = (n, w) => `${n} ${w}${n > 1 ? "s" : ""}`;
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const calc = (e, sign) => {
  const m = new RegExp(`(\\d+)\\s*[${sign}]\\s*(\\d+)`).exec(String(e.prompt ?? ""));
  return m && !/…/.test(String(e.prompt).slice(0, m.index + m[0].length)) ? [Number(m[1]), Number(m[2])] : null;
};
const number = (t) => (/^\s*\d+\s*$/.test(String(t ?? "")) ? Number(t) : null);
const word = (t) => String(t ?? "").trim().toLowerCase();

/* Mots choisis : pluriel régulier en -s, aucun mot à élider devant « la » ou « je ». */
export const NOUNS = { lapin: "🐇", chat: "🐈", fleur: "🌸", pomme: "🍎", ballon: "🎈", livre: "📘", crayon: "✏️", sapin: "🌲", canard: "🦆", poule: "🐔", mouton: "🐑", tortue: "🐢", maison: "🏠", lampe: "💡", clé: "🔑", carotte: "🥕", cerise: "🍒", fraise: "🍓", papillon: "🦋", champignon: "🍄" };
const DETS = ["les", "des", "deux", "trois", "mes"];
const CLOTHES = { robe: "f", jupe: "f", veste: "f", cape: "f", botte: "f", ceinture: "f", casquette: "f", chaussette: "f", bonnet: "m", pantalon: "m", gilet: "m", gant: "m", sac: "m", foulard: "m", ruban: "m", collier: "m" };
export const TINTS = { vert: "#58a868", noir: "#4a4458", bleu: "#5b8fd6", brun: "#9a6b45" };
const VERBS = { sauter: "dans les flaques", danser: "sous les étoiles", chanter: "une chanson", dessiner: "un soleil", marcher: "dans la forêt", porter: "un panier", regarder: "les nuages", jouer: "au ballon", parler: "doucement", ramer: "sur le lac", pousser: "la brouette", tourner: "comme une toupie" };
const ENDS = { je: "e", tu: "es", il: "e", elle: "e", ils: "ent", elles: "ent" };

const sub = (key) => {
  const m = /^(\d\d)-(\d\d)$/.exec(key), a = Number(m?.[1]), b = Number(m?.[2]);
  return m && a <= 92 && b >= 11 && b <= 29 && a % 10 && a % 10 < b % 10 && a - b >= 10 ? [a, b] : null;
};
const add = (key) => {
  const m = /^(\d\d)\+(\d\d)$/.exec(key), a = Number(m?.[1]), b = Number(m?.[2]);
  return m && a >= 14 && b >= 12 && b <= 39 && (a % 10) + (b % 10) >= 10 && a % 10 && b % 10 && a + b <= 98 ? [a, b] : null;
};
const split = (key, size) => (typeof key === "string" && key.split(" ").length === size ? key.split(" ") : null);

export const families = {
  sub_borrow: {
    skill: "sub_borrow", from: ["subtract"], subject: "Mathématiques", icon: "🧺",
    title: "Ouvrir un panier", method: "la soustraction avec échange", plural: "soustractions avec échange", need: "pour compter ses pommes", needMe: "pour compter mes pommes",
    codes: { inverse: "a inversé les unités", forget: "a oublié de retirer la dizaine échangée" },
    two: "Posez 3 paquets de dix pâtes et 2 pâtes seules. Demandez-lui d’en donner 15 : que faut-il ouvrir ?",
    pool: () => range(31, 92).flatMap((a) => range(11, 29).map((b) => `${a}-${b}`)).filter(sub),
    fits: (key, code) => { const [a, b] = sub(key); return b % 10 - a % 10 !== 5 || !code; },
    of: (e) => { const p = calc(e, "−-"); return p && p[0] % 10 < p[1] % 10 ? `${p[0]}-${p[1]}` : null; },
    slips(e) {
      const p = calc(e, "−-"), v = number(e.answer);
      if (!p || v === null || p[0] > 99) return [];
      const [a, b] = p, r = a - b;
      return [(tens(a) - tens(b)) * 10 + (b % 10) - (a % 10) === v && "inverse", r + 10 === v && "forget", a + b === v && "op"].filter(Boolean);
    },
    make(key, code) {
      const p = sub(key);
      if (!p) return null;
      const [a, b] = p, ua = a % 10, ub = b % 10, r = a - b, bad = code === "forget" ? r + 10 : (tens(a) - tens(b)) * 10 + ub - ua;
      return {
        a, b, answer: String(r), good: `${a} − ${b} = ${r}`, bad: `${a} − ${b} = ${bad}`, prompt: `Combien font ${a} − ${b} ?`, topic: `${a} − ${b}`,
        why: code === "forget" ? "Quand j’ouvre un panier, il me reste un panier plein de moins." : `Il faut donner ${ub} pommes et je n’en ai que ${ua} hors des paniers : j’ouvre un panier.`,
        notWhy: ["J’ai assez de pommes hors des paniers : je n’ouvre rien.", "Quand j’ouvre un panier, j’ai 10 pommes de plus en tout."],
        said: `Ah ! J’ouvre un panier : j’ai ${of(tens(a) - 1, "panier")} et ${ua + 10} pommes. J’en donne ${b}, il en reste ${r}.`,
        frames: [`J’ai ${a} pommes : ${of(tens(a), "panier")} de dix et ${of(ua, "pomme")}.`, `J’ouvre un panier : ${of(tens(a) - 1, "panier")} et ${ua + 10} pommes. C’est toujours ${a}.`, `J’en donne ${b}. Il reste ${of(tens(r), "panier")} et ${of(r % 10, "pomme")} : ${a} − ${b} = ${r}.`],
        hint: `As-tu assez de pommes hors des paniers pour en enlever ${ub} ? Pense à ce que tu pourrais ouvrir.`,
      };
    },
  },
  add_carry: {
    skill: "add_carry", from: ["addition"], subject: "Mathématiques", icon: "💎",
    title: "Remplir une boîte", method: "l’addition avec retenue", plural: "additions avec retenue", need: "pour ranger ses cristaux", needMe: "pour ranger mes cristaux",
    codes: { forget: "a oublié la dizaine fabriquée", glue: "a écrit deux chiffres dans les unités" },
    two: "Avec des pâtes : 18 et 15. Combien de paquets de dix peut-elle faire avec celles qui restent seules ?",
    pool: () => range(14, 69).flatMap((a) => range(12, 39).map((b) => `${a}+${b}`)).filter(add),
    fits: () => true,
    of: (e) => { const p = calc(e, "+"); return p && (p[0] % 10) + (p[1] % 10) >= 10 ? p.sort((x, y) => x - y).join("+") : null; },
    same: (key) => add(key).sort((x, y) => x - y).join("+"),
    slips(e) {
      const p = calc(e, "+"), v = number(e.answer);
      if (!p || v === null || p[0] > 99 || p[1] > 99) return [];
      const [a, b] = p;
      return [a + b - 10 === v && "forget", Number(`${tens(a) + tens(b)}${(a % 10) + (b % 10)}`) === v && "glue", Math.abs(a - b) === v && "op"].filter(Boolean);
    },
    make(key, code) {
      const p = add(key);
      if (!p) return null;
      const [a, b] = p, ua = a % 10, ub = b % 10, u = ua + ub, r = a + b, boxes = tens(a) + tens(b), bad = code === "glue" ? `${boxes}${u}` : r - 10;
      return {
        a, b, answer: String(r), good: `${a} + ${b} = ${r}`, bad: `${a} + ${b} = ${bad}`, prompt: `Combien font ${a} + ${b} ?`, topic: `${a} + ${b}`,
        why: code === "glue" ? `${u} ne tient pas dans les unités : je range 10 cristaux dans une boîte.` : `${ua} + ${ub} font ${u} cristaux : 10 vont dans une boîte, et cela fait une dizaine de plus.`,
        notWhy: [`Avec ${u} cristaux seuls, je ne peux pas remplir une boîte de 10.`, "Quand je remplis une boîte, il faut enlever une dizaine."],
        said: `J’ai compris comment faire un paquet de dix ! ${ua} + ${ub} = ${u} : une boîte pleine et ${u - 10 ? of(u - 10, "cristal").replace("cristals", "cristaux") : "aucun cristal seul"}. En tout, ${r}.`,
        frames: [`${of(boxes, "boîte")} de dix, et ${ua} + ${ub} = ${u} cristaux seuls.`, `Je range 10 cristaux dans une boîte : ${boxes + 1} boîtes${u - 10 ? ` et ${u - 10 > 1 ? `${u - 10} cristaux` : "1 cristal"}` : ""}.`, `${a} + ${b} = ${r}.`],
        hint: "Commence par les unités. Peux-tu faire un paquet de dix ?",
      };
    },
  },
  number: {
    skill: "number", from: [], subject: "Mathématiques", icon: "🗼",
    title: "Bâtir une tour", method: "les dizaines et les unités", plural: "nombres", need: "pour construire sa tour", needMe: "pour construire ma tour",
    codes: { swap: "a échangé les dizaines et les unités" },
    two: "Dites « 3 paquets de dix et 5 » : elle écrit le nombre. Puis échangez les rôles.",
    pool: () => range(12, 69).filter((n) => n % 10 && tens(n) !== n % 10).map(String),
    fits: () => true,
    of: (e) => (e.skill === "number" && number(e.expected) !== null ? String(number(e.expected)) : null),
    slips(e) {
      const x = number(e.expected), v = number(e.answer);
      return x !== null && v !== null && x > 9 && x < 100 && x !== v && (x % 10) * 10 + tens(x) === v ? ["swap"] : [];
    },
    make(key) {
      const n = /^\d\d$/.test(key) ? Number(key) : 0, t = tens(n), u = n % 10;
      if (n < 12 || n > 69 || !u || t === u) return null;
      const say = (d, v) => `${n}, c’est ${of(d, "dizaine")} et ${of(v, "unité")}.`;
      return {
        n, t, u, answer: String(n), good: say(t, u), bad: say(u, t), prompt: `${of(t, "dizaine")} et ${of(u, "unité")} : quel nombre ?`, topic: String(n),
        why: `Dans ${n}, le ${t} est à gauche : il compte les dizaines.`,
        notWhy: [`Dans ${n}, le ${u} est à droite : il compte les dizaines.`, `Dans ${n}, il y a ${t + u} dizaines.`],
        said: `Merci ! Dans ${n}, le ${t} compte ${t > 1 ? "les paquets" : "le paquet"} de dix et le ${u} compte ce qui reste.`,
        frames: [`${of(t, "dizaine")} : ${range(1, t).map((i) => i * 10).join(", ")}.`, `J’ajoute ${of(u, "unité")}.`, `${of(t, "dizaine")} et ${of(u, "unité")} : ${n}.`],
        hint: "Le chiffre des dizaines s’écrit à gauche, celui des unités à droite.",
      };
    },
  },
  plural: {
    skill: "plural", from: [], subject: "Français", icon: "🏷️",
    title: "Écrire les étiquettes", method: "le pluriel des noms avec un s", plural: "mots au pluriel", need: "pour écrire ses étiquettes", needMe: "pour écrire mes étiquettes",
    codes: { mark: "a oublié la marque du pluriel", x: "a mis un x au lieu d’un s" },
    two: "Montrez un objet, puis plusieurs : « une cuillère, trois cuillères ». Elle écrit le deuxième mot.",
    pool: () => Object.keys(NOUNS).flatMap((n) => DETS.map((d) => `${d} ${n}`)),
    fits: () => true,
    of: (e) => (e.skill === "plural" && e.expected ? word(e.expected) : null),
    same: (key) => `${key.split(" ")[1]}s`,
    slips(e) {
      const x = word(e.expected), v = word(e.answer);
      return [/[sx]$/.test(x) && x.slice(0, -1) === v && "mark", x.endsWith("s") && `${x.slice(0, -1)}x` === v && "x"].filter(Boolean);
    },
    make(key, code) {
      const [det, noun] = split(key, 2) ?? [];
      if (!DETS.includes(det) || !Object.hasOwn(NOUNS, noun)) return null;
      const many = `${noun}s`;
      return {
        det, noun, answer: many, good: `${det} ${many}`, bad: `${det} ${noun}${code === "x" ? "x" : ""}`, prompt: `Écris au pluriel : « ${noun} ».`, topic: `${det} ${many}`,
        words: [det, noun], first: 0, ask: "Quel petit mot dit qu’il y en a plusieurs ?", notFirst: `« ${noun} » est le nom. Cherche le petit mot placé devant.`,
        link: `« ${det} » en annonce plusieurs.`, stem: noun, ends: ["", "s", "x"], end: "s", ask2: `Que faut-il ajouter à « ${noun} » ?`,
        why: code === "x" ? "Au pluriel, ce nom prend un s, pas un x." : `« ${det} » en annonce plusieurs : le nom prend un s.`,
        notWhy: [`« ${det} » en annonce un seul : le nom ne change pas.`, "Au pluriel, ce nom ne change jamais."],
        said: `Merci ! « ${det} » en annonce plusieurs, alors j’écris « ${many} » avec un s.`,
        frames: [`Un seul : ${noun}.`, `« ${det} » en annonce plusieurs.`, `J’ajoute un s : ${det} ${many}.`],
        hint: "Quand il y en a plusieurs, que voit-on souvent à la fin du nom ?",
      };
    },
  },
  agreement: {
    skill: "agreement", from: [], subject: "Français", icon: "👗",
    title: "Ranger la garde-robe", method: "l’accord de l’adjectif", plural: "adjectifs à accorder", need: "pour ranger sa garde-robe", needMe: "pour ranger ma garde-robe",
    codes: { fem: "a oublié le e du féminin", plur: "a oublié le s du pluriel" },
    two: "Dans l’armoire : « un pull vert, une jupe verte, des jupes vertes ». Elle dit ce qui s’ajoute à la fin.",
    pool: () => Object.entries(CLOTHES).flatMap(([n, g]) => Object.keys(TINTS).flatMap((c) => (g === "f" ? [`la ${n} ${c}`, `les ${n} ${c}`] : [`les ${n} ${c}`]))),
    fits: (key, code) => (code === "fem" ? CLOTHES[key.split(" ")[1]] === "f" : code === "plur" ? key.startsWith("les ") : true),
    of: (e) => {
      if (e.skill !== "agreement") return null;
      const m = /: (?:le|la|les|un|une|des|l’)\s?… ([^\s.]+)|(?:la|les) ([^\s]+) …/.exec(String(e.prompt ?? ""));
      return m && e.expected ? `${m[1] || m[2]} ${word(e.expected)}` : exampleKey(e);
    },
    same: (key) => { const x = families.agreement.make(key); return `${x.name} ${x.answer}`; },
    slips(e) {
      const x = word(e.expected), v = word(e.answer), fem = /es?$/.test(x), many = x.endsWith("s"), base = x.replace(/s$/, "").replace(fem ? /e$/ : /$^/, "");
      if (!v || v === x) return [];
      // « petit » pour « petites » : il manque les deux marques, on ne tranche pas.
      if (fem && many && v === base) return ["fem", "plur"];
      return [fem && v === base + (many ? "s" : "") && "fem", many && v === x.slice(0, -1) && "plur"].filter(Boolean);
    },
    make(key, code) {
      const [det, noun, adj] = split(key, 3) ?? [], g = Object.hasOwn(CLOTHES, noun ?? "") ? CLOTHES[noun] : "", many = det === "les", fem = g === "f";
      if (!g || !Object.hasOwn(TINTS, adj) || !(many || (fem && det === "la"))) return null;
      const type = code ?? (fem ? "fem" : "plur");
      if ((type === "fem" && !fem) || (type === "plur" && !many)) return null;
      const name = noun + (many ? "s" : ""), end = (fem ? "e" : "") + (many ? "s" : ""), wrong = type === "fem" ? (many ? "s" : "") : fem ? "e" : "";
      const one = fem ? "une seule" : "un seul";
      return {
        det, noun, name, adj, many, fem, answer: adj + end, good: `${det} ${name} ${adj}${end}`, bad: `${det} ${name} ${adj}${wrong}`, topic: `${det} ${name} ${adj}${end}`,
        prompt: `Complète : ${det} ${name} … Utilise le mot « ${adj} » en l’accordant.`,
        words: [det, name, adj], first: 1, ask: `Quel nom est décrit par « ${adj} » ?`, notFirst: "Cherche le nom du vêtement.",
        link: many ? `« ${name} » : un nom ${fem ? "féminin" : "masculin"}, et il y en a plusieurs.` : `« ${name} » : un nom féminin, et il y en a une seule.`, stem: adj, ends: ["", "e", "s", "es"], end, ask2: `Que faut-il ajouter à « ${adj} » ?`,
        why: type === "fem" ? `« ${noun} » est un nom féminin : il faut un e.` : `Il y a plusieurs ${name} : il faut un s.`,
        notWhy: [type === "fem" ? `« ${noun} » est un nom masculin : pas de e.` : `Il y a ${one} ${noun} : pas de s.`, type === "fem" ? (many ? `Il y a ${one} ${noun} : pas de s.` : `Il y a plusieurs ${noun}s : il faut un s.`) : fem ? `« ${noun} » est un nom masculin : pas de e.` : `« ${noun} » est un nom féminin : il faut un e.`],
        said: `Merci ! Je regarde le nom : « ${name} » est ${fem ? "féminin" : "masculin"}${many ? " pluriel" : ""}. J’écris « ${adj}${end} ».`,
        frames: [`Je cherche le nom : ${name}.`, `C’est un nom ${fem ? "féminin" : "masculin"}. Il y en a ${many ? "plusieurs" : one}.`, `J’écris : ${det} ${name} ${adj}${end}.`],
        hint: "Regarde le nom : est-il féminin ? Y en a-t-il plusieurs ?",
      };
    },
  },
  present_er: {
    skill: "present_er", from: [], subject: "Français", icon: "🎭",
    title: "Jouer au mime", method: "le présent des verbes en -er", plural: "verbes au présent", need: "pour préparer son mime", needMe: "pour préparer mon mime",
    codes: { ending: "a pris la fin d’une autre personne" },
    two: "Mimez un verbe chacun votre tour : « je saute, tu sautes, ils sautent ». Elle écrit une des formes.",
    pool: () => Object.keys(VERBS).flatMap((v) => Object.keys(ENDS).map((p) => `${p} ${v}`)),
    fits: () => true,
    of: (e) => {
      if (e.skill !== "present_er") return null;
      const m = /(?:^|présent\. )([^.…]+) …/.exec(String(e.prompt ?? ""));
      return m && e.expected ? `${word(m[1])} ${word(e.expected)}` : exampleKey(e);
    },
    same: (key) => { const x = families.present_er.make(key); return `${x.who} ${x.answer}`; },
    slips(e) {
      const x = word(e.expected), v = word(e.answer), end = /(ent|es|e)$/;
      return end.test(x) && end.test(v) && x !== v && x.replace(end, "") === v.replace(end, "") ? ["ending"] : [];
    },
    make(key) {
      const [who, verb] = split(key, 2) ?? [];
      if (!Object.hasOwn(ENDS, who ?? "") || !Object.hasOwn(VERBS, verb ?? "")) return null;
      const rest = VERBS[verb], stem = verb.slice(0, -2), end = ENDS[who], others = ["e", "es", "ent"].filter((x) => x !== end), wrong = { e: "es", es: "e", ent: "e" }[end], write = (x) => `${cap(who)} ${stem}${x} ${rest}.`;
      return {
        who, verb, stem, rest, answer: stem + end, good: write(end), bad: write(wrong), topic: `${who} ${stem}${end}`,
        prompt: `Complète avec le verbe « ${verb} » au présent. ${cap(who)} … ${rest}.`,
        words: [cap(who), stem + "…", rest], first: 0, ask: "Qui fait l’action ?", notFirst: `Cherche le petit mot placé devant le verbe « ${verb} ».`,
        link: `Le verbe s’accorde avec « ${who} ».`, ends: ["e", "es", "ent"], end, ask2: `Avec « ${who} », comment finit le verbe ?`,
        why: `Avec « ${who} », ce verbe finit par -${end}.`, notWhy: others.map((x) => `Avec « ${who} », ce verbe finit par -${x}.`),
        said: `Merci ! Avec « ${who} », j’écris -${end} à la fin : ${who} ${stem}${end}.`,
        frames: [`Je cherche qui fait l’action : « ${who} ».`, `Avec « ${who} », le verbe finit par -${end}.`, write(end)],
        hint: "Regarde le petit mot devant le verbe. Quelle fin va avec lui ?",
      };
    },
  },
};
export const ids = Object.keys(families);
export const canon = (id, key) => families[id].same?.(key) ?? key;
// L'exemple d'une réponse enregistrée, ou null si cette réponse ne concerne pas la difficulté (une soustraction sans échange, par exemple).
export const exampleOf = (id, e) => ((e.skill === id || families[id].from.includes(e.skill)) && !e.teach ? families[id].of(e) : null);

// Suite pseudo-aléatoire reproductible.
export function rngOf(seed) {
  let x = seed >>> 0;
  return () => {
    x = (x + 0x6d2b79f5) >>> 0;
    let t = Math.imul(x ^ (x >>> 15), 1 | x);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle(rng, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
// Un exemple jamais vu si possible. La liste est finie : on la parcourt une fois, sans jamais boucler.
export function drawKey(id, code, avoid, rng) {
  const f = families[id], all = shuffle(rng, f.pool()).filter((k) => f.fits(k, code) && f.make(k, code));
  return all.find((k) => !avoid.has(canon(id, k))) ?? all[0];
}
// Une copie : trois exemples différents, une seule ligne fausse.
export function drawSheet(id, code, seen, seed) {
  const rng = rngOf(seed), kind = Object.hasOwn(families[id].codes, code ?? "") ? code : Object.keys(families[id].codes)[0], avoid = new Set(seen), keys = [];
  // La faute, deux lignes justes, puis l'exemple à faire seule.
  for (let i = 0; i < 4; i++) {
    const k = drawKey(id, i ? undefined : kind, avoid, rng);
    keys.push(k);
    avoid.add(canon(id, k));
  }
  return { code: kind, key: keys[0], others: [keys[1], keys[2]], next: keys[3], bad: Math.floor(rng() * 3), turn: Math.floor(rng() * 3) };
}
export function linesOf(id, g) {
  const good = g.others.map((k) => families[id].make(k).good);
  good.splice(g.bad, 0, families[id].make(g.key, g.code).bad);
  return good;
}
export function reasonsOf(id, g) {
  const x = families[id].make(g.key, g.code), list = [x.why, ...x.notWhy];
  return list.map((_, i) => list[(i + g.turn) % 3]);
}
