// Après une erreur, Luna fait refaire le raisonnement par petites questions.
// Chaque étape : { ask, answer, options, why }. Énoncé non reconnu ou étapes incohérentes : null, l'explication écrite suffit.
import { TESTS, bare, clause, conjugation, nounGroup, numsOf, plain, quoted, tidy } from "./luna-shows.js";
const step = (ask, answer, wrong, why) => ({ ask, answer: String(answer), wrong: wrong.map(String), why });
const num = (ask, n, why, near = [n + 1, n - 1, n + 10]) => step(ask, n, near.filter((x) => x >= 0), why);
const PLACES = [["unité", "unités"], ["dizaine", "dizaines"], ["centaine", "centaines"]];
const amount = (n, i) => `${n} ${PLACES[i][n > 1 ? 1 : 0]}`;
const digits = (n) => String(n).split("").reverse().map(Number);
const named = (d) => d.map((n, i) => (n || d.length === 1 ? amount(n, i) : "")).filter(Boolean).reverse().join(", ").replace(/, ([^,]*)$/, " et $1");
const assemble = (r) => {
  const d = digits(r);
  if (d.length === 1) return num(`Il ne reste aucune dizaine, et ${amount(r, 0)}. Quel nombre est-ce ?`, r, `Il n’y a que des unités : ${r}.`);
  return num(`${named(d)} : quel nombre est-ce ?`, r, `On écrit les ${PLACES[d.length - 1][1]} d’abord, puis le reste${d.includes(0) ? ". Le 0 garde la place vide" : ""} : ${r}.`,
    [r + 10, d[0] !== d.at(-1) ? Number(d.join("")) : r + 1, r - 1]);
};
// Une colonne à la fois, toujours des unités vers la gauche. Rien à calculer (0 et 0) : on le dit et on avance.
const opener = (out, i, empty) => `${empty.length ? `Il n’y a ${empty.length > 1 ? "ni unités, ni dizaines" : empty[0] ? "pas de dizaines" : "pas d’unités"} à calculer. ` : ""}${out.length ? "Maintenant, regarde" : "Regarde"} les ${PLACES[i][1]}.`;

function add(a, b) {
  if (a > 999 || b > 999 || a + b > 999 || !a || !b) return null;
  if (a < 10 && b < 10) {
    if (a + b <= 10) return null;
    const [big, small] = [Math.max(a, b), Math.min(a, b)], gap = 10 - big;
    return [
      num(`Je pars de ${big}. Combien faut-il pour arriver à 10 ?`, gap, `${big} + ${gap} = 10.`),
      num(`J’ai pris ${gap} dans le ${small}. Combien en reste-t-il à ajouter ?`, small - gap, `${small}, c’est ${gap} et encore ${small - gap}.`),
      num(`Et maintenant, 10 + ${small - gap} ?`, a + b, `10 et ${small - gap}, ça fait ${a + b}.`),
    ];
  }
  const x = digits(a), y = digits(b), out = [], empty = [];
  let carry = 0, traded = false;
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const [p, q] = [x[i] ?? 0, y[i] ?? 0], sum = p + q + carry, [one, name] = PLACES[i];
    // Un seul des deux nombres a cette colonne et rien n'a été fabriqué : elle ne change pas.
    const alone = !(i in x) || !(i in y);
    if (!sum) empty.push(i);
    else if (alone || (!p && !q)) {
      if (carry) out.push(num(p + q ? `Les ${name} : il y en a ${p + q}, et celle que tu as fabriquée. Combien en tout ?` : `Les ${name} : il n’y en avait pas, et tu en as fabriqué une. Combien en tout ?`, sum, `${p + q} + 1 = ${sum}.`));
    } else
      out.push(num(`${opener(out, i, empty.splice(0))} Combien font ${p} + ${q}${carry ? `, avec la ${one} que tu as fabriquée` : ""} ?`, sum, `${p} + ${q}${carry ? " + 1" : ""} = ${sum}.`));
    carry = sum > 9 ? 1 : 0;
    if (!carry || i > 1) continue;
    const up = PLACES[i + 1][0];
    // Le premier échange est détaillé, le second est rappelé dans l'explication.
    if (traded) out.at(-1).why += ` ${amount(10, i)}, c’est ${amount(1, i + 1)}.`;
    else out.push(step(`${sum} ${name} : peux-tu fabriquer une ${up} ?`, `Oui : ${amount(1, i + 1)} et ${amount(sum - 10, i)}`, [`Non, je garde ${sum} ${name}`, `Oui : ${amount(1, i + 1)} et ${amount(sum - 9, i)}`], `10 ${name}, c’est 1 ${up}. ${sum - 10 ? `Il reste ${amount(sum - 10, i)}.` : "Il ne reste rien à côté."}`));
    traded = true;
  }
  return [...out, assemble(a + b)];
}
function subtract(a, b) {
  if (a > 999 || b >= a || b === 0) return null;
  const u = a % 10;
  if (a < 10) return null;
  if (a < 20 && b < 10 && b > u) return [
    ...(u ? [num(`Je pars de ${a}. Combien faut-il enlever pour arriver à 10 ?`, u, `${a} − ${u} = 10.`),
    num(`J’ai déjà enlevé ${u}. Il fallait enlever ${b}. Combien reste-t-il à enlever ?`, b - u, `${b}, c’est ${u} et encore ${b - u}.`)] : []),
    num(`Et maintenant, 10 − ${b - u} ?`, a - b, `10 − ${b - u} = ${a - b}.`),
  ];
  const x = digits(a), y = digits(b), out = [], empty = [];
  let traded = false;
  for (let i = 0; i < y.length; i++) {
    const q = y[i], name = PLACES[i][1];
    if (x[i] >= q) {
      if (!x[i]) empty.push(i);
      else out.push(num(`${opener(out, i, empty.splice(0))} Combien font ${x[i]} − ${q} ?`, x[i] - q, q ? `${x[i]} − ${q} = ${x[i] - q}.` : `On n’enlève rien : il reste ${x[i]}.`));
      continue;
    }
    const up = PLACES[i + 1], ten = x[i] + 10, left = ten - q;
    // Le premier échange est détaillé, le second va plus vite.
    if (traded) {
      out.push(num(`Les ${name} : ${x[i]} − ${q}, il faut encore un échange. J’ouvre une ${up[0]}. Combien font ${ten} − ${q} ?`, left, `${ten} − ${q} = ${left}. ${x[i + 1] > 1 ? `Et il reste ${amount(x[i + 1] - 1, i + 1)}.` : `Il ne reste plus de ${up[0]}.`}`));
      x[i] = ten;
      x[i + 1]--;
      continue;
    }
    traded = true;
    out.push(step(`${opener(out, i, empty.splice(0))} Peux-tu enlever ${q} à ${x[i]} ?`, "Non, il faut un échange", [`Oui, il reste ${q - x[i]}`], `${x[i]}, c’est plus petit que ${q}. On ne retourne pas la soustraction : on fait un échange.`));
    // Aucune dizaine à ouvrir : on passe d'abord par la centaine.
    const far = !x[i + 1];
    if (far) {
      out.push(step("Il n’y a pas de dizaine à ouvrir. Que peux-tu ouvrir ?", "Une centaine", ["Une unité"], `Une centaine, c’est 10 dizaines. ${x[i + 2] > 1 ? `Il reste ${amount(x[i + 2] - 1, i + 2)}.` : "Il ne reste plus de centaine entière."}`));
      x[i + 2]--;
      x[i + 1] = 10;
    }
    const of = name === "unités" ? "d’unités" : `de ${name}`;
    out.push(x[i] ? num(`J’ouvre une ${up[0]} : elle devient 10 ${name}. Avec ${x[i] > 1 ? `les ${x[i]}` : "celle"} que j’avais, combien ${of} ai-je ?`, ten, `10 + ${x[i]} = ${ten}.`, [10, ten - 1, ten + 1])
      : num(`J’ouvre une ${up[0]}. Combien ${of} est-ce que ça donne ?`, 10, `1 ${up[0]}, c’est 10 ${name}.`, [1, 9, 100]));
    out.push(num(`Maintenant, ${ten} − ${q} ?`, left, `${ten} − ${q} = ${left}.`));
    out.push(num(`Il y avait ${amount(x[i + 1], i + 1)}. J’en ai ouvert une. Combien en reste-t-il ?`, x[i + 1] - 1, `${x[i + 1]} − 1 = ${x[i + 1] - 1}.`, [x[i + 1], x[i + 1] + 1]));
    x[i] = ten;
    x[i + 1]--;
  }
  return [...out, assemble(a - b)];
}
// Multiplier : g × e, c'est g groupes de e. Partout la même lecture, avec le rappel que e × g donne pareil.
const twin = (g, e) => (g === e ? "" : ` Et ${e} × ${g} donne le même résultat.`);
function groupsOf(g, e) {
  if (g < 2 || g > 10 || e < 2 || e > 10) return null;
  if (g === 10) return [step(`10 × ${e}, c’est pareil que…`, `${e} × 10`, [`10 + ${e}`, `${e} + ${e}`], `10 groupes de ${e}, ou ${e} groupes de 10 : il y en a autant.`), num(`${e} groupes de 10, c’est ${e} dizaines. Combien est-ce que ça fait ?`, 10 * e, `${e} dizaines, c’est ${10 * e}.`, [10 + e, 10 * e + e, 10 * e - 10])];
  if (g === 2) return [step(`2 groupes de ${e}, c’est…`, `${e} + ${e}`, [`${e} + 2`, `${e} − 2`], `Il y a deux groupes, et ${e} dans chacun.`), num(`Combien font ${e} + ${e} ?`, 2 * e, `${e} + ${e} = ${2 * e}.${twin(g, e)}`)];
  const first = g > 5 ? 5 : 2, rest = g - first;
  return [
    num(`${g} × ${e}, c’est ${g} groupes de ${e}. Commence par ${first} groupes de ${e}. Combien est-ce que ça fait ?`, first * e, `${Array(first).fill(e).join(" + ")} = ${first * e}.`, [first * e + e, first + e, first * e - 1]),
    rest === 1 ? num(`Il manque encore 1 groupe de ${e}. J’ajoute combien ?`, e, `Un groupe, c’est ${e}.`) : num(`Il manque encore ${rest} groupes de ${e}. Combien est-ce que ça fait ?`, rest * e, `${Array(rest).fill(e).join(" + ")} = ${rest * e}.`, [rest * e + 1, rest * e + e, rest + e]),
    num(`On réunit tout : ${first * e} + ${rest * e} ?`, g * e, `${first * e} + ${rest * e} = ${g * e}.${twin(g, e)}`),
  ];
}
// t × … = total : on avance par bonds de t et on compte les bonds.
function missingFactor(t, k, total) {
  if (t * k !== total || t < 2 || k < 2 || k > 10) return null;
  const first = k > 5 ? 5 : k > 2 ? 2 : 1, rest = k - first, from = first * t, s = (n) => (n > 1 ? "s" : "");
  return [
    num(`Je compte de ${t} en ${t} pour arriver à ${total}. Après ${first} bond${s(first)}, où suis-je ?`, from, first === 1 ? `Un bond de ${t}, c’est ${t}.` : `${Array(first).fill(t).join(" + ")} = ${from}.`, [from + 1, from + t, first + t]),
    num(`De ${from} à ${total}, il manque combien ?`, total - from, `${from} + ${total - from} = ${total}.`),
    num(`${total - from}, c’est combien de bonds de ${t} ?`, rest, `${Array(rest).fill(t).join(" + ")} = ${total - from}.`),
    num(`${first} bond${s(first)} et encore ${rest}. Combien de bonds en tout ?`, k, `${t} × ${k} = ${total}.${twin(t, k)}`),
  ];
}
// De x à la cible : d'abord jusqu'à la dizaine, puis le reste.
function climb(x, target) {
  const ten = Math.ceil(x / 10) * 10, gap = target - x;
  if (gap < 1) return null;
  if (ten === x || ten >= target) return [num(`Je pars de ${x} et j’avance jusqu’à ${target}. Combien de pas est-ce que je fais ?`, gap, `${x} + ${gap} = ${target}.`)];
  return [num(`De ${x} à ${ten}, combien ?`, ten - x, `${x} + ${ten - x} = ${ten}.`), num(`De ${ten} à ${target}, combien ?`, target - ten, `${ten} + ${target - ten} = ${target}.`), num(`En tout, ${ten - x} + ${target - ten} ?`, gap, `${ten - x} + ${target - ten} = ${gap}.`)];
}
function compared(a, b, small) {
  const x = String(a).padStart(3, "0"), y = String(b).padStart(3, "0"), out = [];
  if (a === b) return null;
  for (let i = 3 - Math.max(String(a).length, String(b).length); i < 3; i++) {
    const name = PLACES[2 - i][1], same = x[i] === y[i];
    out.push(step(`Regarde les ${name} de ${a} et de ${b} : ${x[i]} et ${y[i]}. Sont-elles pareilles ?`, same ? "Oui, je passe à la colonne suivante" : "Non, je peux décider", [same ? "Non, je peux décider" : "Oui, je passe à la colonne suivante"], same ? `${x[i]} et ${y[i]}, c’est pareil : on regarde plus loin.` : `${x[i]} et ${y[i]}, c’est différent : on sait déjà.`));
    if (!same) break;
  }
  const right = small ? Math.min(a, b) : Math.max(a, b);
  return [...out, step(`Alors, quel est le plus ${small ? "petit" : "grand"} ?`, right, [a + b - right], `Le plus ${small ? "petit" : "grand"} est ${right}.`)];
}
const lower = (w) => w[0].toLocaleLowerCase("fr") + w.slice(1);

function build(q) {
  const p = bare(q.prompt), n = numsOf(p), ans = Number(q.answer), a = String(q.answer);
  switch (q.skill) {
    case "addition": case "add_carry": return n.length === 2 && /\+/.test(p) ? add(...n) : null;
    case "subtract": case "sub_borrow": return n.length === 2 && /[−-]/.test(p) ? subtract(...n) : null;
    case "problem": {
      if (n.length !== 2) return null;
      const [big, small] = [Math.max(...n), Math.min(...n)], whole = big + small === ans;
      if (!whole && big - small !== ans) return null;
      const calc = whole ? add(...n) : subtract(big, small);
      return [
        step("Relis l’histoire. Qu’est-ce qu’on cherche ?", whole ? "Le tout : je réunis" : "Une partie ou un écart : j’enlève", [whole ? "Une partie ou un écart : j’enlève" : "Le tout : je réunis"], whole ? "On met ensemble les deux quantités." : "On connaît déjà la plus grande quantité. Le résultat sera plus petit."),
        ...(calc ?? [num(`Combien font ${whole ? n.join(" + ") : `${big} − ${small}`} ?`, ans, `${whole ? n.join(" + ") : `${big} − ${small}`} = ${ans}.`)]),
      ];
    }
    case "problem2": {
      const m = bare(q.hint).match(/D’abord (\d+) ([+−×]) (\d+) = (\d+)\. Puis (?:(\d+) ([+−]) (\d+)|on (ajoute|enlève) (\d+))/);
      if (!m) return null;
      // « 3 paniers de 5 » se lit toujours 3 × 5, quel que soit l'ordre de l'indice.
      const each = m[2] === "×" ? bare(q.prompt).match(/contient (\d+)/)?.[1] : null, flip = each && m[1] === each && m[3] !== each;
      const [x, op, y, mid] = [flip ? m[3] : m[1], m[2], flip ? m[1] : m[3], Number(m[4])], sign = m[6] ?? (m[8] === "ajoute" ? "+" : "−"), last = m[7] ?? m[9];
      if (m[5] && Number(m[5]) !== mid) return null;
      return [
        step("Relis le début de l’histoire. Quel calcul fais-tu en premier ?", `${x} ${op} ${y}`, ["+", "−", "×"].filter((o) => o !== op && (o !== "−" || Number(x) >= Number(y))).map((o) => `${x} ${o} ${y}`), op === "×" ? "Ce sont des groupes pareils : on multiplie." : op === "+" ? "On met ensemble, ou on reçoit : on ajoute." : "On perd ou on donne : on enlève."),
        num(`Combien font ${x} ${op} ${y} ?`, mid, `${x} ${op} ${y} = ${mid}.`),
        num(`L’histoire continue. Combien font ${mid} ${sign} ${last} ?`, sign === "+" ? mid + Number(last) : mid - Number(last), `${mid} ${sign} ${last} = ${ans}.`),
      ];
    }
    case "multiplication": return n.length === 2 ? groupsOf(n[0], n[1]) : null;
    case "tables": return n.length !== 2 ? null : /^\s*\d+ × … = \d+/.test(p) ? missingFactor(n[0], ans, n[1]) : /…/.test(p) ? null : groupsOf(n[0], n[1]);
    case "sharing": {
      if (n.length !== 2 || n[1] * ans !== n[0] || ans < 2) return null;
      const packs = /paquets de/.test(p), d = n[1], first = ans > 2 ? 2 : 1, given = first * d;
      if (!packs && !/entre/.test(p)) return null;
      return [
        num(packs ? `${first} paquet${first > 1 ? "s" : ""} de ${d}, combien est-ce que ça fait ?` : `Je donne ${first} à chacune des ${d} parts. Combien en ai-je donné ?`, given, packs ? `${first} × ${d} = ${given}.` : `${d} × ${first} = ${given}.`),
        num(`Il y en a ${n[0]}. Combien en reste-t-il à ranger ?`, n[0] - given, `${n[0]} − ${given} = ${n[0] - given}.`),
        num(`On continue jusqu’à ${n[0]}. ${packs ? "Combien de paquets en tout ?" : "Combien dans chaque part ?"}`, ans, `${packs ? `${ans} × ${d}` : `${d} × ${ans}`} = ${n[0]}.`, [ans + 1, ans - 1]),
      ];
    }
    case "mental10": {
      const m = p.match(/(\d+)\s*([+−-])\s*(\d+)/);
      if (!m) return null;
      const [x, b] = [Number(m[1]), Number(m[3])], plus = m[2] === "+", sg = plus ? 1 : -1, sign = plus ? "+" : "−";
      if (b % 10 === 9 && x + sg * (b + 1) >= 0) {
        const mid = x + sg * (b + 1);
        return [num(`${b}, c’est presque ${b + 1}. Combien font ${x} ${sign} ${b + 1} ?`, mid, `${x} ${sign} ${b + 1} = ${mid}.`), num(`J’ai ${plus ? "ajouté" : "enlevé"} 1 de trop. Je corrige : ${mid} ${plus ? "−" : "+"} 1 ?`, ans, `${mid} ${plus ? "−" : "+"} 1 = ${ans}.`)];
      }
      const i = { 10: 1, 100: 2 }[b], d = digits(x)[i] ?? 0;
      if (!i || x < 10 || ans < 10 || Math.max(x, ans) > 999) return null;
      // On franchit une centaine : il faut l'échange complet, colonne par colonne.
      if (d + sg < 0 || d + sg > 9) return plus ? add(x, b) : subtract(x, b);
      const name = PLACES[i];
      return [num(`Regarde ${x}. Quel est le chiffre des ${name[1]} ?`, d, `${x}, c’est ${named(digits(x))}.`, digits(x).filter((_, k) => k !== i).concat(d + 1, d + 2)), num(`${plus ? "J’ajoute" : "J’enlève"} 1 ${name[0]} : ${d} ${sign} 1 ?`, d + sg, `Seul le chiffre des ${name[1]} change : ${d + sg}.`, [d, d + 2 * sg, d + 3]), assemble(ans)];
    }
    case "complements": {
      const [x, target] = n;
      if (n.length !== 2 || x + ans !== target) return null;
      const steps = climb(x, target);
      return steps?.length === 1 ? [num(`${x} + … = ${target}. Quel nombre veux-tu atteindre ?`, target, `On part de ${x} et on doit arriver à ${target}.`, [x, x + target]), ...steps] : steps;
    }
    case "doubles": case "halves": {
      const x = n[0], half = q.skill === "halves", [u, t] = [x % 10, x - (x % 10)], f = (v) => (half ? v / 2 : v * 2), word = half ? "La moitié" : "Le double";
      if (n.length !== 1 || !x || f(x) !== ans) return null;
      if (x > 10 && u && Number.isInteger(f(t) / (half ? 5 : 10)) && Number.isInteger(f(u)))
        return [num(`${x}, c’est ${t} et ${u}. ${word} de ${t} ?`, f(t), half ? `${f(t)} + ${f(t)} = ${t}.` : `${t} + ${t} = ${f(t)}.`), num(`${word} de ${u} ?`, f(u), half ? `${f(u)} + ${f(u)} = ${u}.` : `${u} + ${u} = ${f(u)}.`), num(`On réunit : ${f(t)} + ${f(u)} ?`, f(x), `${f(t)} + ${f(u)} = ${f(x)}.`)];
      return half
        ? [step(`Je partage ${x} en deux. Comment doivent être les deux parts ?`, "Pareilles", ["Une grande et une petite"], "La moitié, c’est deux parts égales."), num(`Quel nombre faut-il écrire deux fois : … + … = ${x} ?`, ans, `${ans} + ${ans} = ${x}.`)]
        : [step(`Le double de ${x}, c’est…`, `${x} + ${x}`, [`${x} + 2`, `${x} + 10`], "Le double, c’est deux fois le même nombre."), num(`Combien font ${x} + ${x} ?`, ans, `${x} + ${x} = ${ans}.`)];
    }
    case "number": case "hundreds": {
      const parts = [...p.matchAll(/(\d+) (centaine|dizaine|unité)s?/g)].map((m) => ({ text: m[0], n: Number(m[1]), kind: m[2], v: Number(m[1]) * { centaine: 100, dizaine: 10, unité: 1 }[m[2]] }));
      const full = parts.filter((x) => x.v).map((x) => x.v), big = parts.filter((x) => x.kind !== "unité");
      if (parts.length < 2 || new Set(parts.map((x) => x.kind)).size !== parts.length || parts.some((x) => x.n > 9) || parts.reduce((s, x) => s + x.v, 0) !== ans || !big.length) return null;
      return [
        ...big.map((x) => x.v ? num(`${x.text}, combien est-ce que ça vaut ?`, x.v, `Une ${x.kind} vaut ${x.kind === "dizaine" ? 10 : 100}. Donc ${x.text}, c’est ${x.v}.`, [x.n, x.n * (x.kind === "dizaine" ? 100 : 10)])
          : step(`Il n’y a pas de ${x.kind}. Quel chiffre garde sa place ?`, 0, [1, 10], `On écrit 0 dans la colonne des ${x.kind}s.`)),
        full.length > 1 ? num(`On réunit : ${full.join(" + ")} ?`, ans, `Ça fait ${ans}.`, [Number(full.map((v) => String(v).replace(/0+$/, "")).join("")), ans + 10, ans + 1].filter((v) => v !== ans))
          : step("Il n’y a pas d’unité seule. Quel nombre écris-tu ?", ans, [Number(String(ans)[0]), ans * 10], `On écrit ${ans} : les 0 gardent les places vides.`),
      ];
    }
    case "compare": return n.length === 2 && (Math.max(...n) === ans || Math.min(...n) === ans) && (/petit/.test(p) || /grand/.test(p)) ? compared(...n, /petit/.test(p)) : null;
    case "order": {
      const down = /du plus grand au plus petit/.test(p), list = numsOf(a), sorted = [...n].sort((x, y) => (down ? y - x : x - y));
      if (n.length < 3 || n.length > 5 || new Set(n).size !== n.length || list.join() !== sorted.join() || (!down && !/du plus petit au plus grand/.test(p))) return null;
      const word = down ? "grand" : "petit";
      return [
        step(`On commence par le plus ${word}. Lequel est-ce ?`, sorted[0], [sorted.at(-1), sorted[1]], `Le plus ${word} de tous, c’est ${sorted[0]}.`),
        ...sorted.slice(1, -1).map((x, i) => step(`J’ai déjà ${sorted.slice(0, i + 1).join(", ")}. Quel est le plus ${word} parmi ceux qui restent ?`, x, sorted.slice(i + 2).reverse(), `Après ${sorted[i]}, je place ${x}.`)),
        step("Et le dernier nombre, où va-t-il ? Choisis la liste rangée.", a, [[...sorted].reverse().join(", "), [sorted[1], sorted[0], ...sorted.slice(2)].join(", ")], `Du plus ${word} au plus ${down ? "petit" : "grand"} : ${a}.`),
      ];
    }
    case "neighbors": {
      const x = n[0], after = /après/.test(p), last = x % 10;
      if (n.length !== 1 || after === /avant/.test(p) || ans !== x + (after ? 1 : -1)) return null;
      return [
        step(`« Juste ${after ? "après" : "avant"} » : que fais-tu ?`, after ? "J’ajoute 1" : "J’enlève 1", [after ? "J’enlève 1" : "J’ajoute 1"], after ? "Après, on avance d’un pas." : "Avant, on recule d’un pas."),
        ...(after && last === 9 ? [num("Regarde les unités : 9 + 1 ?", 10, "10 unités, c’est une dizaine de plus.")] : !after && !last ? [num("Il n’y a pas d’unité à enlever. J’ouvre une dizaine : 10 − 1 ?", 9, "Il restera 9 unités, et une dizaine de moins.")] : []),
        num(`Alors, ${x} ${after ? "+" : "−"} 1 ?`, ans, `${x} ${after ? "+" : "−"} 1 = ${ans}.`, [after ? x - 1 : x + 1, after ? x + 10 : Math.max(0, x - 10)]),
      ];
    }
    case "evenodd": {
      const x = n[0], u = x % 10, odd = x % 2 === 1;
      if (n.length !== 1 || a !== (odd ? "impair" : "pair")) return null;
      const last = step(`Alors, ${x} est…`, a, [odd ? "pair" : "impair"], odd ? "Il en reste un tout seul : c’est impair." : "Personne n’est tout seul : c’est pair.");
      if (x < 10) return [step(x ? `Je range ${x} jeton${x > 1 ? "s" : ""} deux par deux. Est-ce qu’il en reste un tout seul ?` : "Avec 0 jeton, est-ce qu’il en reste un tout seul ?", odd ? "Oui" : "Non", [odd ? "Non" : "Oui"], odd ? "Il en reste un sans copain." : "Aucun n’est tout seul."), last];
      return [step(`Quel est le chiffre des unités de ${x} ?`, u, [...digits(x).slice(1), (u + 1) % 10], `C’est le chiffre tout à droite : ${u}.`), step(`${u} est-il dans la liste 0, 2, 4, 6, 8 ?`, odd ? "Non" : "Oui", [odd ? "Oui" : "Non"], odd ? "Les nombres pairs finissent par un chiffre de cette liste." : "Tous les nombres qui finissent comme ça sont pairs."), last];
    }
    case "clock": case "clock_quarter": {
      const m = a.match(/^(\d+)h(00|15|30|45)?$/), h = Number(m?.[1]);
      if (!m || !q.visual || h < 1 || h > 12) return null;
      const min = Number(m[2] ?? 0), at = (v) => `Sur le ${v}`, big = min / 5 || 12, next = (v) => (v % 12) + 1, prev = (v) => (v === 1 ? 12 : v - 1);
      return [
        step("Regarde la grande aiguille. Où est-elle ?", at(big), [12, 6, 3].filter((v) => v !== big).map(at), "C’est elle qui montre les minutes."),
        step(`Grande aiguille sur le ${big} : combien de minutes ?`, min ? `${min} minutes` : "0 minute : l’heure pile", [min === 30 ? "0 minute : l’heure pile" : "30 minutes", `${big} minutes`], min === 30 ? "Elle a fait la moitié du tour : 30 minutes." : min ? `De 5 en 5 jusqu’au ${big} : ${min} minutes.` : "Elle est tout en haut : c’est l’heure pile."),
        min ? step("Regarde la petite aiguille. Entre quels nombres est-elle ?", `Entre ${h} et ${next(h)}`, [`Entre ${next(h)} et ${next(next(h))}`, `Entre ${prev(h)} et ${h}`], `Elle a dépassé ${h}, mais elle n’est pas encore à ${next(h)}.`)
          : step("Regarde la petite aiguille. Que montre-t-elle ?", `Le ${h}`, [`Le ${next(h)}`, `Le ${prev(h)}`], "C’est elle qui montre l’heure."),
        step("Alors, quelle heure est-il ?", a, min ? [`${next(h)}h${m[2]}`, `${big}h`] : [`${next(h)}h`, `${h}h30`], `Il est ${a}.`),
      ];
    }
    case "duration": {
      if (/^\s*30 minutes/.test(p) && a === "une demi-heure")
        return [num("1 heure, combien de minutes ?", 60, "La grande aiguille fait un tour complet : 60 minutes.", [30, 100, 10]), step("30 minutes, c’est quelle partie du tour ?", "La moitié du tour", ["Le tour entier"], "30 + 30 = 60 : c’est la moitié."), step("Alors, 30 minutes, c’est…", a, ["une heure", "un quart d’heure"], "La moitié d’une heure s’appelle une demi-heure.")];
      const m = p.match(/Il est (\d+)h\. Quelle heure sera-t-il dans (\d+) heures? \?/) || p.match(/commence à (\d+)h et dure (\d+) heures?\. À quelle heure finit-il \?/);
      if (!m) return null;
      const [h, d] = [Number(m[1]), Number(m[2])], hrs = (v) => `${v}h`, s = d > 2 ? "s" : "";
      if (hrs(h + d) !== a || h + d > 24 || !d) return null;
      return [
        step("Le temps passe. Que fais-tu sur l’horloge ?", `J’avance de ${d} heure${d > 1 ? "s" : ""}`, [`Je recule de ${d} heure${d > 1 ? "s" : ""}`], "Plus tard, c’est toujours en avançant."),
        ...(d > 1 ? [step(`1 heure après ${h}h, quelle heure est-il ?`, hrs(h + 1), [hrs(h), hrs(h + 2)], `${h} + 1 = ${h + 1}.`)] : []),
        step(d > 1 ? `Encore ${d - 1} heure${s} après ${h + 1}h ?` : `1 heure après ${h}h, quelle heure est-il ?`, a, [hrs(h + d + 1), hrs(h + d - 1)], `${h} + ${d} = ${h + d}. Il sera ${a}.`),
      ];
    }
    case "count_step": {
      const list = p.match(/: ([\d…, ]+)/)?.[1].split(",").map((x) => x.trim()).filter(Boolean), hole = list?.indexOf("…");
      const pair = list?.findIndex((x, i) => i && x !== "…" && list[i - 1] !== "…");
      if (!(hole >= 0) || !(pair > 0)) return null;
      const [x, y] = [Number(list[pair - 1]), Number(list[pair])], d = y - x, word = d > 0 ? "J’ajoute" : "J’enlève";
      const from = hole ? Number(list[hole - 1]) : null;
      return [step(`Pour aller de ${x} à ${y}, que fait-on ?`, `${word} ${Math.abs(d)}`, [`${word} ${Math.abs(d) + 1}`, `${d > 0 ? "J’enlève" : "J’ajoute"} ${Math.abs(d)}`], `Entre ${x} et ${y}, il y a ${Math.abs(d)}.`),
        hole ? num(`Je fais pareil : ${from} ${d > 0 ? "+" : "−"} ${Math.abs(d)} ?`, from + d, `C’est toujours le même bond.`) : num(`Le trou est juste avant ${list[1]}. Je recule d’un bond : ${list[1]} ${d > 0 ? "−" : "+"} ${Math.abs(d)} ?`, Number(list[1]) - d, "On fait le bond à l’envers.")];
    }
    case "cents": {
      if (!/te rend-on/.test(p) || 100 - n[0] !== ans) return null;
      return [num("1 euro, c’est combien de centimes ?", 100, "Cent centimes font un euro.", [1, 10, 50]), ...climb(n[0], 100)];
    }
    case "money": {
      if (/rendre/.test(p)) {
        if (n.length !== 2 || n[1] - n[0] !== ans || ans < 1) return null;
        return [step("Tu donnes plus que le prix. Que doit-on te rendre ?", "Ce qui dépasse le prix", ["Tout ce que tu as donné", "Le prix"], `Le prix, c’est ${n[0]} euros. On te rend ce qui est en plus.`), ...climb(n[0], n[1])];
      }
      if (!/pièces? de 2/.test(p) || n.length !== 4 || n[1] !== 2 || n[3] !== 1 || n[0] * 2 + n[2] !== ans || !n[0] || !n[2]) return null;
      return [num(`${n[0]} pièce${n[0] > 1 ? "s" : ""} de 2 euros : combien d’euros ?`, n[0] * 2, `${n[0]} × 2 = ${n[0] * 2}.`, [n[0], n[0] + 2, n[0] * 2 + 1]), num(`J’ajoute ${n[2]} pièce${n[2] > 1 ? "s" : ""} de 1 euro : ${n[0] * 2} + ${n[2]} ?`, ans, `${n[0] * 2} + ${n[2]} = ${ans}.`, [ans + 1, ans - 1, n[0] + n[2]])];
    }
    case "etre": case "avoir": case "irregular": {
      const c = conjugation(q), said = [...p.matchAll(/([^.«:]*?)\s*…/g)].at(-1)?.[1].trim();
      if (!c || !said) return null;
      const me = /^j[’']$/i.test(said) ? "je" : c.who, named = !/^(j[’']|je|tu|ils?|elles?|on|nous|vous)$/i.test(said);
      const forms = [...new Set(c.forms)].filter((f) => f !== a), near = [c.forms[(c.row + 1) % 6], c.forms[(c.row + 5) % 6], ...forms].filter((f) => f !== a);
      const people = ["je", "tu", "il", "elle", "nous", "vous", "ils", "elles"].filter((w) => w !== me && w !== { il: "elle", elle: "il", on: "il", ils: "elles", elles: "ils" }[me]);
      return [
        named ? step(`« ${said} » : par quel petit mot peut-on remplacer ?`, me, [me.endsWith("s") ? me.slice(0, -1) : `${me}s`, "nous"], `On parle de « ${said} » : on dit « ${me} ».`)
          : step("Regarde juste avant les points. Trouve le sujet.", me, [people[c.row % people.length], people[(c.row + 3) % people.length]], `Le sujet, c’est « ${me} ».`),
        step(`« ${c.verb} » au présent, avec « ${me} » ?`, a, near, me === "je" && /^[aeiouyéèê]/.test(a) ? `On dit « j’${a} ».` : `On dit « ${me} ${a} ».`),
      ];
    }
    case "present_er": case "futur": case "imparfait": case "passe_compose": {
      const c = conjugation(q);
      if (!c || !/er$/.test(c.verb)) return null;
      const who = c.who, others = (l, x) => [...new Set(l)].filter((y) => y !== x).slice(0, 2);
      if (q.skill === "passe_compose") {
        const aux = ["ai", "as", "a", "avons", "avez", "ont"], past = a.split(" ").slice(1).join(" ");
        return [step(`Au passé composé, il faut d’abord « avoir » au présent. Avec « ${who} » ?`, aux[c.row], others([aux[(c.row + 1) % 6], aux[(c.row + 4) % 6]], aux[c.row]), c.row ? `Avec « ${who} », on dit « ${aux[c.row]} ».` : "On dit « j’ai »."), step(`Comment finit « ${c.verb} » au passé composé ?`, past, [c.verb, past.slice(0, -1) + "e"], `Le son « é » s’écrit « é » : ${past}.`), step("On met tout ensemble.", a, others([`${aux[c.row]} ${c.verb}`, `${aux[(c.row + 1) % 6]} ${past}`], a), `${aux[c.row]} + ${past} = ${a}.`)];
      }
      const futur = q.skill === "futur", when = futur ? "au futur" : q.skill === "imparfait" ? "à l’imparfait" : "au présent", stem = futur ? c.verb : c.verb.slice(0, -2), ends = c.forms.map((f) => f.slice(stem.length));
      if (c.forms.some((f) => !f.startsWith(stem))) return null;
      return [step(`Quelle partie de « ${c.verb} » garde-t-on ${when} ?`, stem, futur ? [c.verb.slice(0, -2)] : [c.verb], futur ? `Au futur, on garde tout le verbe : ${stem}.` : `On enlève « er » : il reste ${stem}.`), step(`Avec « ${who} », quelle fin faut-il ?`, `-${ends[c.row]}`, others([ends[(c.row + 1) % 6], ends[(c.row + 5) % 6], ends[(c.row + 3) % 6]], ends[c.row]).map((e) => `-${e}`), `Avec « ${who} », la fin est « -${ends[c.row]} ».`), step(`On colle : ${stem} + ${ends[c.row]} ?`, a, others([c.forms[(c.row + 1) % 6], c.forms[(c.row + 5) % 6], c.forms[(c.row + 3) % 6]], a), `${stem} + ${ends[c.row]} = ${a}.`)];
    }
    case "agreement": {
      const m = p.match(/: (\S+) … (\S+?)\. Utilise le mot « (\S+) »/);
      // « rouge », « gros » : la fin du mot ne dit plus tout, l'explication écrite suffit.
      if (!m || !a.startsWith(m[3]) || /[esx]$/.test(m[3])) return null;
      const base = m[3], end = a.slice(base.length), fem = end.includes("e"), many = end.endsWith("s");
      if (base + (fem ? "e" : "") + (many ? "s" : "") !== a || /[sx]$/.test(m[2]) !== many) return null;
      return [step(`« ${m[2]} » : est-ce masculin ou féminin ?`, fem ? "Féminin" : "Masculin", [fem ? "Masculin" : "Féminin"], fem ? "On dit « une »." : "On dit « un »."), step(`« ${m[1]} ${m[2]} » : il y en a…`, many ? "Plusieurs" : "Un seul ou une seule", [many ? "Un seul ou une seule" : "Plusieurs"], `Le petit mot « ${m[1]} » nous le dit.`), step(`Alors, comment écrit-on « ${base} » ?`, a, [base, base + "e", base + "s", base + "es"].filter((x) => x !== a).slice(0, 2), `${base}${fem ? " + e" : ""}${many ? " + s" : ""} = ${a}.`)];
    }
    case "plural": case "plural_al": {
      const w = quoted(p), kind = /(eau|eu)$/.test(w) ? "x" : /al$/.test(w) ? "aux" : /[sxz]$/.test(w) ? "" : "s";
      if (!w || w.includes(" ") || (kind === "aux" ? w.slice(0, -1) + "ux" : w + kind) !== a) return null;
      const ends = ["-eau ou -eu", "-al", "-s, -x ou -z", "Une autre fin"], at = ["x", "aux", "", "s"].indexOf(kind), does = ["J’ajoute un x", "-al devient -aux", "Je ne change rien", "J’ajoute un s"];
      return [step(`Regarde la fin de « ${w} ». Comment finit ce mot ?`, ends[at], ends.filter((_, i) => i !== at && (i || at !== 3)), at === 3 ? "Ce n’est pas une fin spéciale." : `On voit bien ${ends[at]} à la fin.`),
        step("Que fait-on au pluriel avec cette fin ?", does[at], [at === 3 ? does[0] : does[3], at === 2 ? does[0] : does[2]], ["Les noms en -eau et -eu prennent un x.", "Un -al, des -aux.", "Le mot a déjà la bonne fin.", "La plupart des noms prennent un s."][at]),
        step(`Alors, comment écrit-on « ${w} » quand il y en a plusieurs ?`, a, [w, `${w}s`, `${w}x`], `Au pluriel : ${a}.`)];
    }
    case "gender": {
      const w = quoted(p), twice = a === `${w}${w.at(-1)}e`;
      if (!/féminin de/.test(p) || !w || (!twice && a !== `${w}e`) || /[eé]$/.test(w)) return null;
      return [step(`« ${w} » finit par ${w.at(-1)}. Que fait-on ici au féminin ?`, twice ? `Je double le ${w.at(-1)} et j’ajoute un e` : "J’ajoute un e", [twice ? "J’ajoute seulement un e" : "J’ajoute un s", "Je ne change rien"], twice ? `La fin s’écrit « ${w.at(-1)}${w.at(-1)}e ».` : "Souvent, le féminin s’écrit avec un e à la fin."), step("Alors, quel est le mot au féminin ?", a, [w, twice ? `${w}e` : `${w}s`], `Au masculin « ${w} », au féminin « ${a} ».`)];
    }
    case "homophones": {
      const t = TESTS[a.toLowerCase()], phrase = p.match(/« (.*) »/)?.[1];
      if (!t || !phrase?.includes("…")) return null;
      const works = !["à", "et"].includes(a.toLowerCase()), swap = a[0] !== a[0].toLowerCase() ? t[0][0].toUpperCase() + t[0].slice(1) : t[0], other = a[0] !== a[0].toLowerCase() ? t[1][0].toUpperCase() + t[1].slice(1) : t[1];
      return [step(`Dis tout haut : « ${phrase.replace("…", swap)} ». Est-ce que ça va ?`, works ? "Oui, ça va bien" : "Non, c’est bizarre", [works ? "Non, c’est bizarre" : "Oui, ça va bien"], works ? "La phrase a du sens." : "La phrase n’a pas de sens."), step(`${works ? "Ça marche" : "Ça ne marche pas"} avec « ${t[0]} ». Quel mot faut-il ?`, a, [other], `J’écris « ${a} » ${works ? "quand" : "quand on ne peut pas dire"} ${works ? `je peux dire « ${t[0]} »` : `« ${t[0]} »`}.`)];
    }
    case "verb": case "subject": {
      const c = clause(q);
      if (!c) return null;
      const who = step("De qui parle la phrase ?", c.subject, [c.verb], `On parle de « ${c.subject} ».`), what = step(`Que fait « ${lower(c.subject)} » ?`, c.verb, [c.subject], `L’action, c’est « ${c.verb} ».`);
      return q.skill === "verb"
        ? [who, { ...what, wrong: [c.subject, ...c.subject.split(" ").slice(-1)] }]
        : [step("Quel mot dit l’action ?", c.verb, [c.subject.split(" ").at(-1)], `L’action, c’est « ${c.verb} ».`), step(`Qui fait l’action « ${c.verb} » ? Garde tous les mots.`, c.subject, [c.subject.split(" ").at(-1), c.verb].filter((x) => x !== c.subject), `C’est « ${c.subject} », avec le petit mot devant.`)];
    }
    case "noun": case "determiner": case "adjective": {
      const g = nounGroup(q);
      if (!g) return null;
      const all = Object.values(g), rest = (w) => all.filter((x) => x !== w);
      const ask = {
        determiner: step("Quel petit mot annonce le nom ?", g.déterminant, rest(g.déterminant), `« ${g.déterminant} » est toujours devant : c’est le déterminant.`),
        noun: step("Quel mot nomme la chose, l’animal ou la personne ?", g.nom, rest(g.nom), `« ${g.nom} » : c’est le nom.`),
        adjective: step("Quel mot dit comment c’est ?", g.adjectif, rest(g.adjectif), `« ${g.adjectif} » dit comment est « ${g.nom} » : c’est l’adjectif.`),
      };
      return [...["determiner", "noun", "adjective"].filter((k) => k !== q.skill).map((k) => ask[k]), ask[q.skill]];
    }
    default: return null;
  }
}
// Place des réponses : stable pour un même énoncé, mais pas toujours la même.
function mix(s, i, seed) {
  const options = [s.answer, ...[...new Set(s.wrong)].filter((x) => x !== s.answer).slice(0, 2)], at = (seed + i * 7) % options.length;
  return { ask: s.ask, answer: s.answer, why: s.why, options: [...options.slice(at), ...options.slice(0, at)] };
}
export function lunaSteps(q) {
  try {
    const list = build(q);
    if (!list || list.length < 2 || plain(list.at(-1).answer) !== plain(q.answer)) return null;
    const seed = [...bare(q.prompt)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7);
    const out = list.map((s, i) => mix(s, i, seed));
    return out.some((s) => s.options.length < 2 || /undefined|NaN|null|\[object/.test(JSON.stringify(s))) ? null : out;
  } catch {
    return null;
  }
}

/* Le parcours affiché après une erreur (jamais enregistré : il recommence si la page est rechargée) */
const esc = (x) =>
  String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export function newCoaching(key, q) {
  const list = lunaSteps(q);
  return list && { key, list, at: 0, wrong: [], done: false, skipped: false, note: "" };
}
// Une erreur laisse réessayer une fois ; ensuite Luna donne l'étape et on avance. Retourne true quand tout est refait.
export function tryStep(c, value) {
  const s = c.list[c.at];
  if (!s || c.done || c.wrong.includes(value)) return false;
  const good = value === s.answer;
  if (!good && !c.wrong.length && s.options.length > 2) {
    c.wrong.push(value);
    c.note = "Pas encore. Essaie une autre réponse.";
    return false;
  }
  c.note = `${good ? "Oui !" : `La réponse était « ${s.answer} ».`} ${s.why}`;
  c.wrong = [];
  c.done = ++c.at === c.list.length;
  return c.done;
}
export function stepsView(c) {
  const past = c.list.slice(0, c.at).map((s) => `<li><span>${tidy(esc(s.ask))}</span> <b>${tidy(esc(s.answer))}</b></li>`).join("");
  const s = c.list[c.at];
  return `<div class="luna-steps">${past ? `<ol>${past}</ol>` : ""}${c.note ? `<p class="step-note" role="status">${tidy(esc(c.note))}</p>` : ""}${
    s
      ? `<p class="step-ask"><small>Étape ${c.at + 1} sur ${c.list.length}</small>${tidy(esc(s.ask))}</p><div class="step-options">${s.options
          .map((o) => `<button data-action="step-answer" data-value="${esc(o)}" ${c.wrong.includes(o) ? "disabled" : ""}>${tidy(esc(o))}</button>`)
          .join("")}</div><button class="quiet small" data-action="step-skip">Voir l’explication</button>`
      : '<p class="step-ask">Tu as tout refait ! Essaie maintenant avec un défi presque pareil.</p>'
  }</div>`;
}
