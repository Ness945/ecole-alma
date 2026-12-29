// Compléments de programme (0.29) : quarts d'heure, centimes, imparfait, et pluriels en -al en approfondissement.
// Sources et choix : docs/CURRICULUM.md. Paliers : 0 pas à pas, 1 normal, 2 défi.
import { between, numberOptions, parseBank, fromBank, pick, plural, withUnit } from "./curriculum-core.js";

// ───────── Horloge à aiguilles, à la minute donnée ─────────
export function clockFace(hour, minutes) {
  const at = (deg, r) => [100 + r * Math.sin((deg * Math.PI) / 180), 100 - r * Math.cos((deg * Math.PI) / 180)].map((v) => Math.round(v * 100) / 100).join(" ");
  const numbers = Array.from({ length: 12 }, (_, i) => {
    const a = ((i + 1) * Math.PI) / 6;
    return `<text x="${100 + 72 * Math.sin(a)}" y="${106 - 72 * Math.cos(a)}" text-anchor="middle" font-size="16" fill="#454058">${i + 1}</text>`;
  }).join("");
  return `<svg viewBox="0 0 200 200" class="learning-clock" role="img" aria-label="Horloge à lire"><circle cx="100" cy="100" r="91" fill="#fffaf0" stroke="#80719e" stroke-width="7"/>${numbers}<path d="M100 100L${at((hour % 12) * 30 + minutes / 2, 40)}" stroke="#765788" stroke-width="8" stroke-linecap="round"/><path d="M100 100L${at(minutes * 6, 60)}" stroke="#438c8b" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="100" r="6" fill="#454058"/></svg>`;
}
const text = (m) => `${Math.floor(m / 60)}h${m % 60 || ""}`;
const hours = (h) => plural(h, "heure");
const next = (h) => (h % 12) + 1;
// L'heure dite avec des mots : « 4 heures et quart », « 5 heures moins le quart ».
const spoken = (h, m) => (m === 15 ? `${hours(h)} et quart` : m === 30 ? `${hours(h)} et demie` : m === 45 ? `${hours(next(h))} moins le quart` : hours(h));

const choose = (q, answer, wrong) => {
  q.type = "choice";
  q.dimension = "recognition";
  q.answer = String(answer);
  q.options = [...new Set([answer, ...wrong].map(String))];
};
const number = (q, answer, r, spread) => {
  q.answer = String(answer);
  q.options = numberOptions(answer, r, spread);
  q.numeric = true;
  q.accepted = withUnit(answer, q.prompt);
};

function quarter(q, seed, r, tier) {
  const h = 1 + (seed % 12), m = tier === 0 ? 15 : [15, 45][Math.floor(seed / 12) % 2], v = Math.floor(seed / 24) % 10;
  if (v < 5) {
    q.prompt = "Quelle heure indique cette horloge ? Écris par exemple 2h30.";
    q.visual = clockFace(h, m);
    q.answer = text(h * 60 + m);
    q.time = { at: h * 60 + m, half: true };
    // Les erreurs habituelles : lire l'heure d'après, ou lire le nombre montré par la grande aiguille.
    q.options = [q.answer, text(next(h) * 60 + m), text(h * 60 + (m === 15 ? 45 : 15)), `${h}h0${m / 5}`];
    q.hint = m === 15
      ? "La grande aiguille est sur le 3 : un quart d’heure est passé, donc 15 minutes. La petite aiguille a un peu dépassé l’heure."
      : `La grande aiguille est sur le 9 : trois quarts d’heure sont passés, donc 45 minutes. La petite aiguille n’est pas encore arrivée sur le ${next(h)}.`;
  } else if (v === 5) {
    q.prompt = `Il est ${text(h * 60 + m)}. Comment peut-on le dire aussi ?`;
    choose(q, spoken(h, m), m === 15 ? [spoken(h, 30), `${hours(h)} moins le quart`] : [spoken(h, 15), `${hours(h)} moins le quart`]);
    q.hint = m === 15 ? `15 minutes après ${hours(h)}, on dit « et quart ».` : `Dans 15 minutes, il sera ${hours(next(h))}. On dit « moins le quart ».`;
  } else if (v === 6) {
    const [ask, n, why] = [
      ["Un quart d’heure, c’est combien de minutes ?", 15, "Une heure dure 60 minutes. On la partage en 4 parts égales : 15 minutes."],
      ["Trois quarts d’heure, c’est combien de minutes ?", 45, "15 + 15 + 15 = 45 minutes."],
      ["Deux quarts d’heure, c’est combien de minutes ?", 30, "15 + 15 = 30 minutes : c’est une demi-heure."],
      ["Combien de quarts d’heure y a-t-il dans une heure ?", 4, "15 + 15 + 15 + 15 = 60 minutes : il y a 4 quarts d’heure."],
    ][seed % 4];
    q.prompt = ask;
    number(q, n, r, n === 4 ? [1, 2] : [5, 10, 15]);
    q.hint = why;
  } else if (v === 7) {
    const from = tier === 2 ? [0, 15, 30, 45][Math.floor(seed / 5) % 4] : tier === 1 ? [0, 30][seed % 2] : 0, start = h * 60 + from, end = start + 15;
    q.prompt = `Il est ${text(start)}. Quelle heure sera-t-il dans un quart d’heure ?`;
    q.answer = text(end);
    q.time = { at: end, half: true };
    q.options = [end, start + 30, start + 75].map(text);
    q.hint = from === 45 ? `45 + 15 = 60 minutes : une heure entière. Il sera ${text(end)}.` : `Un quart d’heure, c’est 15 minutes : ${from} + 15 = ${from + 15}. Il sera ${text(end)}.`;
  } else if (v === 8) {
    q.prompt = `Il est ${text(h * 60 + m)}. Sur quel nombre est la grande aiguille ?`;
    number(q, m / 5, r, [1, 3]);
    q.accepted = [`le ${m / 5}`, `sur le ${m / 5}`];
    q.hint = `On compte de 5 en 5 en partant du 12 : ${m} minutes, c’est sur le ${m / 5}.`;
  } else {
    q.prompt = `Il est ${spoken(h, m)}. Comment l’écrit-on ?`;
    q.answer = text(h * 60 + m);
    q.time = { at: h * 60 + m, half: true };
    q.options = [q.answer, m === 15 ? text(h * 60 + 45) : text(next(h) * 60 + 45), m === 15 ? text(h * 60 + 30) : text(next(h) * 60 + 15)];
    q.hint = m === 15 ? `« Et quart », c’est 15 minutes de plus : ${q.answer}.` : `« Moins le quart », c’est 15 minutes avant ${hours(next(h))} : ${q.answer}.`;
  }
}

// ───────── Centimes ─────────
function coins(list) {
  const gap = 66, w = list.length * gap + 8;
  return `<svg viewBox="0 0 ${w} 70" class="learning-coins" style="width:100%;max-width:${Math.round(w * 1.3)}px;letter-spacing:0" role="img" aria-label="Pièces : ${list.map((c) => (c >= 100 ? plural(c / 100, "euro") : `${c} centimes`)).join(", ")}">${list
    .map((c, i) => {
      const x = 37 + i * gap, euro = c >= 100, copper = c <= 5;
      return `<circle cx="${x}" cy="35" r="${copper ? 25 : 30}" fill="${euro ? "#e6d9a8" : copper ? "#e3b08c" : "#f0d48a"}" stroke="${copper ? "#a06a45" : "#a5822f"}" stroke-width="3"/><text x="${x}" y="41" text-anchor="middle" font-size="17" font-weight="700" fill="#3d3553">${euro ? `${c / 100} €` : `${c} c`}</text>`;
    })
    .join("")}</svg>`;
}
const comma = (e, c) => `${e},${String(c).padStart(2, "0")}`;
const COINS = [5, 10, 20, 50];
function cents(q, seed, r, tier) {
  const v = seed % 7, e = between(r, 1, tier === 2 ? 9 : 4), c = 5 * between(r, tier === 0 ? 2 : 1, 19);
  if (v < 2) {
    // Un total qui reste sous un euro ; au palier « défi », il peut le dépasser.
    let list, sum;
    do {
      list = Array.from({ length: tier === 0 ? 2 : 3 }, () => pick(r, COINS)).sort((a, b) => b - a);
      sum = list.reduce((a, b) => a + b, 0);
    } while (tier < 2 && sum > 95);
    q.prompt = "Combien de centimes y a-t-il en tout ?";
    q.visual = coins(list);
    number(q, sum, r, [5, 10, 20]);
    q.accepted = [...q.accepted, `${sum} c`, `${sum}c`];
    q.hint = `On commence par les plus grandes pièces : ${list.join(" + ")} = ${sum}.`;
    q.dimension = q.type === "choice" ? "recognition" : "production";
  } else if (v === 2) {
    const price = 10 * between(r, 1, 9) + (tier === 2 ? 5 * between(r, 0, 1) : 0);
    q.prompt = `Un bonbon coûte ${price} centimes. Tu donnes une pièce de 1 euro. Combien de centimes te rend-on ?`;
    number(q, 100 - price, r, [5, 10, 20]);
    q.hint = `1 euro, c’est 100 centimes. De ${price} pour aller à 100, il faut ${100 - price}.`;
  } else if (v === 3) {
    const cash = tier === 0 ? 0 : c;
    q.prompt = cash ? `${plural(e, "euro")} et ${cash} centimes, c’est combien de centimes ?` : `${plural(e, "euro")}, c’est combien de centimes ?`;
    number(q, e * 100 + cash, r, [10, 90, 100]);
    q.hint = `1 euro, c’est 100 centimes. ${e > 1 ? `${e} euros, c’est ${e * 100} centimes. ` : ""}${cash ? `${e * 100} + ${cash} = ${e * 100 + cash}.` : ""}`.trim();
  } else if (v === 4) {
    // Sous un euro au début ; ensuite, au-dessus ou au-dessous.
    const cent = tier === 0 ? between(r, 2, 9) * 10 : pick(r, [between(r, 2, 9) * 10, 100 + between(r, 1, 9) * 10, tier === 2 ? 100 + between(r, 1, 9) : 150, 100]);
    q.prompt = `Qu’est-ce qui vaut le plus : 1 euro ou ${cent} centimes ?`;
    choose(q, cent > 100 ? `${cent} centimes` : cent < 100 ? "1 euro" : "C’est pareil", ["1 euro", `${cent} centimes`, "C’est pareil"]);
    q.hint = `1 euro, c’est 100 centimes. On compare 100 et ${cent}.`;
  } else if (tier < 2) {
    const list = [...(e > 2 ? [200, ...(e === 3 ? [100] : [200])] : [e * 100]), ...(tier === 0 ? [pick(r, [10, 20, 50])] : [50, pick(r, [5, 10, 20])])], small = list.filter((x) => x < 100).reduce((a, b) => a + b, 0);
    q.prompt = "Combien d’argent y a-t-il ?";
    q.visual = coins(list);
    choose(q, `${plural(e, "euro")} et ${small} centimes`, [`${plural(e + 1, "euro")} et ${small} centimes`, `${e + small} euros`, `${e + small} centimes`]);
    q.hint = `On compte d’abord les euros : ${e}. Puis les centimes : ${small}.`;
  } else if (v === 5) {
    q.prompt = `Sur une étiquette, on lit ${comma(e, c)} €. Cela veut dire…`;
    choose(q, `${plural(e, "euro")} et ${c} centimes`, [`${plural(e, "centime")} et ${c} euros`, `${e * 100 + c} euros`, `${plural(e, "euro")} et ${c === 5 ? 50 : c - 5} centimes`]);
    q.hint = `Avant la virgule, les euros : ${e}. Après la virgule, les centimes : ${c}.`;
  } else {
    q.prompt = `Écris avec une virgule : ${plural(e, "euro")} et ${c} centimes.`;
    q.answer = `${comma(e, c)} €`;
    q.accepted = [comma(e, c), comma(e, c).replace(",", "."), `${comma(e, c)}€`, `${comma(e, c)} euros`, ...(e === 1 ? [`${comma(e, c)} euro`] : [])];
    q.options = [q.answer, `${comma(c, e)} €`, `${e * 100 + c} €`, `${comma(e, c === 5 ? 50 : c - 5)} €`];
    q.hint = `Les euros avant la virgule, les centimes après, toujours avec deux chiffres : ${q.answer}.`;
  }
}

// ───────── Imparfait : être, avoir et les verbes en -er ─────────
const REGULAR = ["chanter", "jouer", "danser", "regarder", "parler", "dessiner", "sauter", "marcher", "porter", "écouter", "aimer", "habiter"];
const PRON = ["je", "tu", "il", "nous", "vous", "ils"], ENDS = ["ais", "ais", "ait", "ions", "iez", "aient"];
export function imperfect(verb) {
  if (verb === "être") return ENDS.map((x) => "ét" + x);
  if (verb === "avoir") return ENDS.map((x) => "av" + x);
  const stem = verb.slice(0, -2);
  // « manger » garde un e devant a : je mangeais, mais nous mangions.
  return ENDS.map((x) => stem + (stem.endsWith("g") && x[0] === "a" ? "e" : "") + x);
}
const vowel = (w) => /^[aeiouyéèêh]/i.test(w);
const subject = (i, form) => (i === 0 && vowel(form) ? "j’" : PRON[i] + " ");
const TIMES = [["imparfait", "Autrefois"], ["présent", "En ce moment"], ["futur", "Demain"]];
function past(q, seed, r, tier) {
  const i = tier === 0 ? [0, 1, 2][seed % 3] : seed % 6, k = Math.floor(seed / 6);
  if (k % 5 === 4) {
    const verb = pick(r, REGULAR.slice(0, 9)), t = Math.floor(k / 5) % 3, stem = verb.slice(0, -2);
    const form = [imperfect(verb)[i], stem + ["e", "es", "e", "ons", "ez", "ent"][i], verb + ["ai", "as", "a", "ons", "ez", "ont"][i]][t];
    q.prompt = `« ${PRON[i][0].toUpperCase() + PRON[i].slice(1)} ${form}. » À quel temps est le verbe ?`;
    choose(q, TIMES[t][0], TIMES.map((x) => x[0]));
    q.hint = `On peut dire « ${TIMES[t][1]}, ${PRON[i]} ${form} » : c’est ${t === 0 ? "l’imparfait" : `le ${TIMES[t][0]}`}.`;
    return;
  }
  const verb = tier === 2 ? pick(r, ["être", "avoir", "manger", "être", "avoir", ...REGULAR.slice(0, 4)]) : pick(r, REGULAR), forms = imperfect(verb), answer = forms[i];
  q.prompt = `Autrefois, ${subject(i, answer)}… (${verb}). Écris le verbe à l’imparfait.`;
  q.answer = answer;
  q.options = [answer, ...new Set([forms[(i + 2) % 6], forms[(i + 3) % 6], forms[(i + 5) % 6]])].slice(0, 4);
  q.confusable = forms.filter((f) => f !== answer);
  q.accepted = [`${subject(i, answer)}${answer}`, ...(i === 2 ? [`elle ${answer}`, `on ${answer}`] : i === 5 ? [`elles ${answer}`] : [])];
  if (q.type === "choice") q.prompt = q.prompt.replace("Écris le verbe à l’imparfait.", "Quelle forme va à l’imparfait ?");
  q.hint = `À l’imparfait, ${verb} fait : ${forms.join(", ")}. Avec « ${PRON[i]} », la fin est « -${ENDS[i]} ».`;
}

// ───────── Pluriels en -al, pour aller plus loin (CE2) ─────────
const al = parseBank([
  ...["cheval", "animal", "journal", "hôpital", "bocal", "canal", "général", "signal", "métal", "cristal", "tribunal", "local"].map((w) => `Écris au pluriel : « ${w} ».|${w.slice(0, -1)}ux|${w}s|${w}x|Beaucoup de noms en -al font -aux : un ${w}, des ${w.slice(0, -1)}ux.`),
  ...["bal", "carnaval", "festival"].map((w) => `Écris au pluriel : « ${w} ».|${w}s|${w.slice(0, -1)}ux|${w}|C’est une exception : un ${w}, des ${w}s.`),
  ...["cheval", "animal", "journal", "bocal", "signal", "cristal"].map((w) => `Écris au singulier : « ${w.slice(0, -1)}ux ».|${w}|${w.slice(0, -1)}u|${w.slice(0, -1)}il|Des ${w.slice(0, -1)}ux, un ${w}.`),
]);

export const nextIds = ["clock_quarter", "cents", "imparfait", "plural_al"];
export function nextExercise(q, id, seed, turn, r, tier = 1) {
  tier = Math.min(2, tier);
  if (id === "clock_quarter") quarter(q, seed, r, tier);
  else if (id === "cents") cents(q, seed, r, tier);
  else if (id === "imparfait") past(q, seed, r, tier);
  else {
    fromBank(q, al, seed, turn, r);
    if (q.type === "input") {
      q.tolerant = "accents";
      q.accepted = (/pluriel/.test(q.prompt) ? ["des ", "les "] : ["un ", "le ", "l’"]).map((a) => a + q.answer);
    }
  }
}
