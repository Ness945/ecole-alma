// Une compétence, plusieurs moyens de montrer ce qu'on a compris.
// Le premier format de chaque famille sert aussi de reprise guidée.
import { between, bridgePair, bridges, bridgeSteps, pick, plural, rng } from "./curriculum-core.js";

const sums = ["steps", "check", "reverse", "journey"];
export const mathsFormats = {
  addition: sums, subtract: sums, add_carry: sums, sub_borrow: sums,
  problem: ["steps", "before", "compare", "stock"],
  problem2: ["delivery", "harvest", "orders"],
  multiplication: ["groups", "rows", "check", "factor"],
  tables: ["groups", "jump", "factor", "extra"],
  sharing: ["groups", "boxes", "check"],
  number: ["packs", "digit", "trade", "clues"],
  hundreds: ["packs", "digit", "trade", "clues"],
  compare: ["podium", "between", "closest"],
  complements: ["fill", "jump", "check"],
  doubles: ["pairs", "mirror", "check"],
  halves: ["pairs", "mirror", "check"],
  money: ["coins", "change", "price", "exchange"],
  cents: ["coins", "change", "price"],
  neighbors: ["line", "ticket", "check"],
  count_step: ["line", "stride", "check"],
  evenodd: ["pairs", "oddone"],
  duration: ["travel", "before", "until"],
};

// En construisant les deux termes colonne par colonne, on garde le même
// nombre de retenues quand on lit l'opération à l'envers.
function terms(r, tier, focused) {
  if (tier > 4) return bridgePair(r, tier);
  const places = tier >= 3 ? 3 : tier || focused ? 2 : 1;
  const units = focused || tier === 2 || (tier === 4 && r() < .7);
  const tens = tier === 4 && (focused || !units || r() < .5);
  let a = 0, b = 0, carry = 0;
  for (let i = 0; i < places; i++) {
    const change = i === 0 ? units : i === 1 && tens;
    const low = i < places - 1 ? 0 : places === 1 ? 2 : 1;
    const max = i === 1 && tier === 0 ? 5 : i === 1 && tier === 1 ? 7 : 9;
    const total = change ? between(r, 10 - carry, 18 - carry) :
      between(r, Math.max(low * 2, focused && tier === 2 ? 5 : 0), max - carry);
    const digit = between(r, Math.max(low, total - 9), Math.min(9, total - low));
    a += digit * 10 ** i;
    b += (total - digit) * 10 ** i;
    carry = Number(change);
  }
  return [a, b];
}

function columns(x, y, minus) {
  const notes = [];
  let carry = 0;
  for (const [place, name, next] of [[1, "unités", "dizaine"], [10, "dizaines", "centaine"], [100, "centaines"]]) {
    if (place > (minus ? x : x + y)) break;
    const a = Math.floor(x / place) % 10, b = Math.floor(y / place) % 10;
    if (minus) {
      const exchange = a - carry < b;
      if (exchange) notes.push(`J’échange une ${next} contre 10 ${name}.`);
      const n = a - carry + (exchange ? 10 : 0);
      notes.push(`Aux ${name}, ${n} − ${b} = ${n - b}.`);
      carry = Number(exchange);
    } else {
      const n = a + b + carry;
      notes.push(`Aux ${name}, ${a} + ${b}${carry ? " + 1" : ""} = ${n}${n >= 10 ? ", je retiens 1 " + next : ""}.`);
      carry = Number(n >= 10);
    }
  }
  return notes.join(" ");
}

function calculation(ctx, id, v) {
  const { r, tier, q, ask, choose } = ctx;
  const story = id === "problem", focused = id === "add_carry" || id === "sub_borrow";
  const [a, b] = terms(r, tier, focused);
  const minus = story ? r() < .5 : id === "subtract" || id === "sub_borrow";
  const x = minus ? a + b : a, y = b, answer = minus ? a : a + b;
  const sign = minus ? "−" : "+", op = `${x} ${sign} ${y}`;
  if (!story) q.coachingPrompt = `Combien font ${op} ?`;
  const bridge = tier > 4 ? bridgeSteps(x, y, minus) : null;
  const why = `${bridge ? bridge.text : columns(x, y, minus)} ${op} = ${answer}.`;
  let prompt, hint, scope = "transfer";
  if (story) {
    q.quantities = { a, b };
    q.diagram = {parts:[a+b,a,b,minus?"a":"whole"]};
    q.problemKind = minus ? 1 : 0;
    if (v === "steps") {
      prompt = `Le magasin a ${x} cartes. ${minus ? "Il en vend" : "Il en reçoit"} ${y}. Combien en a-t-il maintenant ?`;
      hint = minus ? "Barre les cartes vendues." : "Réunis les deux lots de cartes.";
      q.visual = `${x} → ${sign} ${y} → ?`;
    } else if (v === "before") {
      prompt = `Il y a maintenant ${x} livres sur le bateau. On vient d’en ${minus ? "ajouter" : "enlever"} ${y}. Combien y en avait-il avant ?`;
      hint = minus ? "Reviens au départ en retirant les livres ajoutés." : "Remets les livres retirés pour retrouver le départ.";
    } else if (v === "compare") {
      prompt = `Luna a ${x} perles. Milo en a ${y} de ${minus ? "moins" : "plus"} que Luna. Combien de perles a Milo ?`;
      hint = minus ? "Milo a la plus petite collection. Retire la différence." : "Allonge la collection de Luna pour obtenir celle de Milo.";
    } else {
      prompt = minus ? `La salle a ${x} places. Il en reste ${y} de libres. Combien sont occupées ?`
        : `Sur la piste, ${x} luges sont rouges et ${y} sont bleues. Il n’y a que ces deux couleurs. Combien de luges en tout ?`;
      hint = minus ? "Pour trouver les places occupées, enlève les places libres du total." : "Compte les deux couleurs ensemble.";
    }
  } else if (v === "steps") {
    scope = "production";
    prompt = `Avance par étapes. Calcule ${op}.`;
    const rest = y % 10;
    q.visual = bridge ? `${bridge.from} → ${bridge.ten} → ?` : y < 10 ? "●".repeat(x) + " " + sign + " " + "●".repeat(y)
      : [x, y - rest ? sign + " " + (y - rest) : "", rest ? sign + " " + rest : "", "?"].filter(Boolean).join(" → ");
    hint = bridge ? (minus ? `Recule d’abord jusqu’à ${bridge.ten}.` : `Pars de ${bridge.from} et avance d’abord jusqu’à ${bridge.ten}.`) : y < 10 ? (minus ? "Barre les points à retirer dans le premier groupe." : "Compte les deux groupes de points.")
      : `Commence par ${minus ? "retirer" : "ajouter"} les dizaines entières, puis les unités.`;
  } else if (v === "reverse") {
    scope = "production";
    prompt = minus ? `Trouve le départ du trajet. … + ${y} = ${x}.` : `Trouve le départ du trajet. … − ${y} = ${x}.`;
    hint = minus ? "Pour annuler un ajout, retire la même quantité." : "Pour annuler un retrait, ajoute la même quantité.";
  } else if (v === "check") {
    const delta = x > 9 ? 10 : 1;
    const limit = x < 10 ? 10 : x < 100 ? 100 : 1000;
    const wrong = answer + (answer + delta >= limit || (id === "add_carry" && answer >= delta) ? -delta : delta);
    prompt = `Luna a écrit ${op} = ${wrong}. Corrige le résultat.`;
    hint = "Reprends le calcul du début. Vérifie les unités avant les dizaines.";
    q.options = choose(answer, [wrong, answer + (answer % 10 === 9 ? -1 : 1), answer - 2, answer + 2]);
  } else {
    prompt = `La navette est à la case ${x}. Elle ${minus ? "recule" : "avance"} de ${y} cases. Sur quelle case arrive-t-elle ?`;
    hint = minus ? "Reculer, c’est soustraire." : "Avancer, c’est additionner.";
  }
  q.firstHint = hint;
  const second = bridge ? `${bridge.first} pour aller à ${bridge.ten}, et il reste ${bridge.rest} à ${minus ? "enlever" : "ajouter"}.` : x < 10 ? "Tu peux utiliser tes doigts." :
    minus && x % 10 < y % 10 ? "Échange une dizaine contre dix unités." :
    !minus && x % 10 + y % 10 >= 10 ? "Avec dix unités, tu obtiens une dizaine à reporter." :
      "Au brouillon, aligne les chiffres des unités.";
  ask(prompt, answer, `${hint} ${second}`, story || v === "reverse" ? hint + " " + why : why, scope);
}

function groups(ctx, id, v) {
  const { r, tier, q, ask, choose, int } = ctx;
  const table = id === "tables", share = id === "sharing";
  const n = table ? int(tier === 2 ? 6 : 2, tier === 0 ? 5 : 10) :
    !share && tier === 2 ? pick(r, [2, 3, 4, 5, 10]) : int(2, tier === 0 ? 3 : 5);
  const m = table ? pick(r, tier === 0 ? [2, 5, 10] : [2, 3, 4, 5, 10]) :
    share ? int(tier === 2 ? 5 : 2, [4, 6, 9][tier]) : int(2, [3, 5, 10][tier]);
  const total = n * m;
  q.diagram = {lots:[n,m]};
  const why = `${n} paquets de ${m} donnent ${Array(n).fill(m).join(" + ")} = ${total}. Donc ${n} × ${m} = ${total}.`;
  const hint = `Avance de ${m} en ${m}.`;
  if (share) {
    if (v === "boxes") return ask(`Avec ${total} noix, on prépare des sacs de ${m} noix. Combien de sacs pleins ?`, n,
      `Retire ${m} noix à chaque tour et compte les tours.`, why);
    if (v === "groups") q.visual = Array(n).fill("[ ? ]").join("  ");
    if (v === "check") q.options = choose(m, [m - 1, m + 1, total]);
    return ask(`Pour ${total} roses, on prépare ${n} bouquets égaux. ${v === "check" ? "Luna propose " + (m + 1) + " roses par bouquet. Corrige-la." : "Combien de roses par bouquet ?"}`,
      m, "Distribue une rose à chaque bouquet et recommence jusqu’à épuiser les roses.", why);
  }
  if (v === "factor") return ask(`… × ${m} = ${total}. Combien de groupes de ${m} faut-il ?`, n, hint + " Compte tes bonds.", why, "production");
  if (v === "check") {
    const error = n + m === total ? total - 1 : n + m;
    q.options = choose(total, [error, total + m, total - m]);
    return ask(`Pour ${n} lots de ${m} billes, Luna prépare ${error} billes. Quel total faut-il vraiment ?`,
      total, `Dessine ${n} groupes identiques.`, why);
  }
  if (v === "groups") {
    q.visual = total <= 30 ? Array(n).fill("[ " + "●".repeat(m) + " ]").join(" ") : Array(n).fill(m).join(" + ");
    return ask(`Il y a ${n} sacs de ${m} coquillages. Combien de coquillages en tout ?`, total, hint, why);
  }
  if (v === "extra") return ask(`Tu sais que ${n - 1} × ${m} = ${total - m}. Combien font ${n} × ${m} ?`,
    total, "Ajoute encore un groupe.", `${total - m} + ${m} = ${total}. ${why}`, "production");
  return ask(v === "rows" ? `Il y a ${n} rangées de ${m} sièges au théâtre. Combien de sièges ?`
    : `Une grenouille part de zéro. Elle fait ${n} bonds de ${m} cases en avant. Quelle case atteint-elle ?`, total, hint, why);
}

function placeValue({ tier, q, ask, choose, int, written }, id, v) {
  const big = id === "hundreds", h = big ? int(1, 9) : 0;
  const t = int(big ? 0 : v === "trade" ? 2 : 1, big ? 9 : [2, 5, 9][tier]);
  const u = int(0, tier === 0 && !big ? 4 : 9), total = h * 100 + t * 10 + u;
  const why = `${big ? h * 100 + " + " : ""}${t * 10} + ${u} = ${total}.`;
  const hint = "Une boîte contient dix objets. Chaque objet seul vaut une unité.";
  q.diagram = {number:total};
  if (v === "digit") {
    const i = int(0, big ? 2 : 1);
    q.diagram.column = (big ? 2 : 1) - i;
    const place = ["unités", "dizaines", "centaines"][i], digit = [u, t, h][i];
    return ask(`Sur le billet n° ${total}, quel est le chiffre des ${place} ?`, digit,
      `Lis le ${["premier", "deuxième", "troisième"][i]} chiffre en partant de la droite.`,
      `${why} Le chiffre des ${place} est ${digit}.`, "production");
  }
  if (v === "trade") {
    const boxes = (h * 10 + t) - 1;
    return ask(`Il y a ${plural(boxes, "boîte")} de dix craies et ${u + 10} craies en vrac. Combien de craies au total ?`,
      total, "Fabrique une boîte de plus avec dix craies en vrac.",
      `On obtient ${plural(boxes + 1, "boîte")} de dix et ${plural(u, "craie")} en vrac. ${why}`);
  }
  if (v === "clues") {
    const base = h * 100 + t * 10;
    q.options = choose(total, [base + (u + 2) % 10, base + (u + 7) % 10, base + (u + 5) % 10]);
    return ask(`Pars de ${base}. Ajoute ${plural(u, "unité")}. Quel nombre obtiens-tu ?`,
      total, "Seul le chiffre des unités peut changer.", `${base} + ${u} = ${total}.`, "production");
  }
  if (!big && !written) q.type = "blocks";
  q.visual = (big ? "▣ ".repeat(h) : "") + "▰ ".repeat(t) + "▪ ".repeat(u);
  return ask(`${big ? plural(h, "carton") + " de cent, " : ""}${plural(t, "boîte")} de dix et ${plural(u, "jouet")} à côté. ${big || written ? "Combien de jouets ?" : "Construis le total."}`,
    total, hint, why);
}

function money(ctx, id, v) {
  const { int, tier, q, ask } = ctx;
  if (id === "cents") {
    const euros = tier ? int(1, tier === 2 ? 9 : 4) : 0, cents = int(1, 18) * 5;
    const value = euros * 100 + cents, bill = (euros + 1) * 100;
    const price = (e, c) => tier === 2 ? `${e},${String(c).padStart(2, "0")} €`
      : (e ? e + " € et " : "") + c + " centimes";
    if(v==="change")q.diagram={parts:[100,cents,100-cents,"b"]};
    if (v === "change") return ask(`Un cahier coûte ${price(euros, cents)}. Tu donnes ${euros + 1} €. Combien de centimes récupères-tu ?`,
      bill - value, "Complète la partie en centimes jusqu’à un euro.", `Il manque ${bill - value} centimes, car ${cents} + ${bill - value} = 100.`);
    if (v === "coins") {
      const twenties = Math.floor(cents / 20), fives = (cents % 20) / 5;
      // Une sorte de pièces absente n'est pas nommée : « 0 pièce de 20 centimes » embrouillait.
      const pile = [twenties && `${plural(twenties, "pièce")} de 20 centimes`, fives && `${plural(fives, "pièce")} de 5 centimes`].filter(Boolean).join(" et ");
      q.visual = [euros && price(euros, 0), ...Array(twenties).fill("20 c"), ...Array(fives).fill("5 c")].filter(Boolean).join(" + ");
      return ask(`Je réunis ${euros ? euros + " € avec " : ""}${pile}. Combien de centimes en tout ?`,
        value, "Un euro vaut cent centimes. Compte chaque groupe de pièces.", `${[euros * 100, twenties * 20, fives * 5].filter(Boolean).join(" + ")} = ${value} centimes.`);
    }
    if (!euros) return ask(`Un ruban coûte ${cents} centimes. Le plus long coûte 5 centimes de plus. Combien de centimes coûte le plus long ?`,
      cents + 5, "Ajoute une pièce de 5 centimes.", `${cents} + 5 = ${cents + 5} centimes.`);
    return ask(`Le ruban coûte ${price(euros, cents)}. L’étiquette doit tout indiquer en centimes. Quel nombre écrire ?`,
      value, "Convertis les euros en centimes.", `${euros} × 100 + ${cents} = ${value} centimes.`);
  }
  const n = int(2, 5), u = int(1, 5), value = n * 2 + u;
  if (v === "coins") {
    q.visual = Array(n).fill("②").join(" ") + "    " + Array(u).fill("①").join(" ");
    return ask(`Tu réunis ${n} pièces de 2 € et ${plural(u, "pièce")} de 1 €. Combien d’euros as-tu ?`,
      value, "Compte de deux en deux, puis ajoute les pièces de 1 €.", `${n} pièces de 2 € valent ${n * 2} €. ${n * 2} + ${u} = ${value} €.`, "production");
  }
  if (v === "exchange") return ask(`On échange ${n * 2} pièces de 1 € contre des pièces de 2 €. Combien de pièces reçoit-on ?`, n,
    "Range les euros par deux.", `${n} pièces de 2 € ont la même valeur, car ${n} × 2 = ${n * 2}.`);
  const bill = int(0, 1) ? 10 : 20, price = int(2, bill - 1), change = bill - price;
  q.diagram={parts:[bill,price,change,v==="price"?"a":"b"]};
  if (v === "price") return ask(`Je donne ${bill} € au marchand et il me rend ${change} €. Combien d’euros coûte le hibou en bois ?`, price,
    "Retire la somme que tu as reçue.", `Le prix est ce que le marchand garde. ${bill} − ${change} = ${price} €.`);
  return ask(`Un cerceau coûte ${price} €. Alma donne ${bill} €. Combien d’euros lui rend la vendeuse ?`, change,
    "Pars du prix et compte jusqu’au montant du billet.", `La monnaie vaut ${bill} − ${price} = ${change} €.`);
}

function twoSteps({ tier, int, ask, q }, v) {
  const a = int([4, 6, 15][tier], [9, 15, 40][tier]), b = int([1, 2, 4][tier], [4, 6, 12][tier]);
  const c = int([1, 1, 3][tier], [3, 5, 9][tier]);
  if(v==="delivery")q.diagram={line:[a,a-c,a-c+b]};
  if(v==="harvest")q.diagram={line:[a,a+b,a+b-c]};
  if (v === "delivery") return ask(`Le bateau emporte ${a} colis. Il en dépose ${c} et en prend ${b}. Combien de colis à bord à la fin ?`,
    a - c + b, "Enlève les colis déposés avant de charger les nouveaux.", `${a} − ${c} = ${a - c}. On charge les nouveaux colis. ${a - c} + ${b} = ${a - c + b}.`);
  if (v === "harvest") return ask(`On récolte ${a} pommes et ${plural(b, "poire")}. On garde ${plural(c, "fruit")} pour le goûter. Combien de fruits reste-t-il à vendre ?`,
    a + b - c, "Compte tous les fruits puis retire la part du goûter.", `${a} + ${b} = ${a + b}. Pour la vente, il reste ${a + b} − ${c} = ${a + b - c} fruits.`);
  const boxes = int(2, tier === 0 ? 2 : 4);
  q.diagram={line:[boxes+" × "+b,boxes*b,boxes*b+" + "+c,boxes*b+c]};
  return ask(`La boulangerie prépare ${boxes} lots de ${plural(b, "brioche")} et ${plural(c, "brioche")} à part. Combien de brioches en tout ?`,
    boxes * b + c, "Calcule d’abord le nombre de brioches dans les lots.", `${boxes} × ${b} = ${boxes * b}. Puis ${boxes * b} + ${c} = ${boxes * b + c}.`);
}

function pairs({ q, tier, choose, ask, r, int }, id, v) {
  const n = tier === 2 ? pick(r, [int(4, 15), 20, 25, 30]) : int(2, tier ? 15 : 10);
  const half = id === "halves", answer = half ? n : n * 2;
  q.diagram = {lots:[2,n]};
  const hint = half ? "Partage le total en deux parts égales." : "Réunis deux groupes de même taille.";
  const why = `${n} + ${n} = ${n * 2}. ${half ? "La moitié de " + n * 2 : "Le double de " + n} est ${answer}.`;
  if (v === "pairs") {
    q.visual = half ? `[ ? ] + [ ? ] = ${n * 2}` : `[ ${n} ] + [ ${n} ] = ?`;
    return ask(half ? `Deux manchots se partagent ${n * 2} poissons en parts égales. Combien pour chacun ?`
      : `Deux oiseaux ont chacun ${n} graines. Combien en ont-ils ensemble ?`, answer, hint, why);
  }
  if (v === "mirror") return ask(half ? `Le double de mon nombre est ${n * 2}. Quel est mon nombre ?`
    : `La moitié de mon nombre est ${n}. Quel est mon nombre ?`, answer, hint, why, "production");
  q.options = choose(answer, [answer + 1, answer - 1, half ? n * 2 : n]);
  return ask(`Milo pense que ${half ? "la moitié de " + n * 2 : "le double de " + n} vaut ${answer + 1}. Corrige le résultat.`, answer, hint, why);
}

function series({ q, tier, ask, int, r, choose }, id, v) {
  const neighbor = id === "neighbors";
  const step = neighbor ? 1 : pick(r, [2, 5, 10]);
  const down = neighbor ? int(0, 1) : tier && int(0, 1);
  const jump = down ? -step : step;
  const start = neighbor ? (tier === 0 ? int(11, 45) : int(tier === 1 ? 2 : 11, tier === 1 ? 10 : 99) * 10 - (down ? 0 : 1))
    : step * int(tier ? 5 : 0, [4, 8, 15][tier]);
  q.diagram = {line:Array.from({length:neighbor?3:v==="stride"?4:5},(_,i)=>start+i*jump)};
  const sign = down ? "−" : "+";
  if (v === "stride") {
    const sequence = [start, start + jump, start + 2 * jump, start + 3 * jump];
    q.options = choose(step, [1, 2, 5, 10]);
    return ask(`Observe ces cases. ${sequence.join(", ")}. De combien de cases est chaque bond ?`,
      step, "Compte les cases entre le premier et le deuxième arrêt, sans compter le départ.",
      `On ${down ? "retire" : "ajoute"} ${step} à chaque bond. ${start} ${sign} ${step} = ${start + jump}.`);
  }
  const index = neighbor ? 1 : int(1, 3), target = start + index * jump;
  let prompt;
  if (v === "ticket") prompt = `Luna a le ticket ${start}. Les tickets se suivent. Quel numéro vient juste ${down ? "avant" : "après"} ?`;
  else {
    const error = target + (down ? -1 : 1) * (neighbor ? 3 : 1);
    const list = Array.from({ length: neighbor ? 3 : 5 }, (_, i) => i !== index ? start + jump * i : v === "line" ? "…" : error);
    const rule = `De ${step} en ${step} ${down ? "en reculant" : "en avançant"}`;
    prompt = v === "line" ? `${rule}, complète la piste. ${list.join(", ")}.`
      : `${rule}, Luna a écrit ${list.join(", ")}. Quel nombre doit remplacer ${error} ?`;
    if (v === "check") q.options = choose(target, [error, target - jump, target + jump, target + 2]);
  }
  return ask(prompt, target, `${down ? "Retire" : "Ajoute"} ${step} à chaque pas.`, `${target - jump} ${sign} ${step} = ${target}.`, "production");
}

function shortProblems(ctx, id, v) {
  const { ask, q, int, tier, r, choose } = ctx;
  if (id === "complements") {
    const total = tier === 0 || int(0, 1) ? 10 : 20, n = int(1, total - 1), left = total - n;
    q.diagram = {parts:[total,n,left,"b"]};
    if (v === "fill") q.visual = "● ".repeat(n) + "○ ".repeat(left);
    if (v === "check") q.options = choose(left, [left + 1, left - 1, total, left + 2]);
    const prompt = v === "fill" ? `Sur ${total} places, ${n} sont prises. Combien sont libres ?` :
      v === "jump" ? `Sur la piste, avance de la case ${n} à la case ${total}. De combien de cases avances-tu ?` :
        `Il manque ${left + 1} pour passer de ${n} à ${total}, dit Luna. Corrige-la.`;
    return ask(prompt, left, `Pars de ${n} et compte les pas jusqu’à ${total}.`, `${n} + ${left} = ${total}.`);
  }
  if (id === "compare") {
    const a = int(100, 977), b = a + int(2, 9), c = b + int(2, 9);
    q.diagram = {line:v==="podium"?[c,b,a]:[a,b,c]};
    if (v === "podium") {
      q.options = choose(b, [a, c]);
      return ask(`Les scores sont ${a}, ${c} et ${b}. Quel est le deuxième meilleur score ?`, b, "Range les scores du plus grand au plus petit.", `Dans l’ordre décroissant, on a ${c}, ${b}, ${a}. Le deuxième est ${b}.`);
    }
    if (v === "between") {
      q.options = choose(b, [a - 1, c + 1]);
      return ask(`Parmi ${q.options.length ? q.options.join(", ") : [a - 1, b, c + 1].join(", ")}, quel numéro est entre ${a} et ${c} ?`,
        b, "Ton nombre doit dépasser la première borne et rester sous la seconde.", `${b} est plus grand que ${a} et plus petit que ${c}.`);
    }
    return ask(`On avance depuis ${a} vers les bornes ${c} et ${b}. Quel numéro atteint-on en premier ?`, b,
      "Cherche le plus petit numéro après le départ.", `En avançant, on passe par ${a}, puis ${b}, puis ${c}.`);
  }
  if (id === "evenodd") {
    const n = int(tier === 2 ? 100 : 2, [17, 96, 996][tier]);
    if (v === "oddone") {
      const odd = pick(r, [true, false]), start = n - n % 2 + Number(!odd);
      q.options = choose(start + 1, [start, start + 2]);
      return ask(`Parmi ${q.options.length ? q.options.join(", ") : [start, start + 1, start + 2].join(", ")}, quel est le seul nombre ${odd ? "impair" : "pair"} ?`,
        start + 1, "Regarde le chiffre des unités.", `${start + 1} finit par ${(start + 1) % 10}. C’est le seul nombre ${odd ? "impair" : "pair"}.`);
    }
    return ask(`On range ${n} gants par paires. Combien de gants restent seuls ?`, n % 2,
      "Un nombre pair permet de tout ranger deux par deux.", `${n} est ${n % 2 ? "impair. Il reste 1 gant" : "pair. Il reste 0 gant"}.`);
  }
  const start = int(8, 15), delay = int(1, 3), end = start + delay;
  q.diagram = {line:Array.from({length:delay+1},(_,i)=>(start+i)+" h")};
  if (v === "before") return ask(`Le train arrive à ${end} h après ${plural(delay, "heure")} de trajet. À quelle heure est-il parti ? Écris le nombre d’heures.`,
    start, "Recule de la durée du trajet.", `${end} − ${delay} = ${start}. Le départ était à ${start} h.`);
  if (v === "until") return ask(`La boutique ouvre à ${start} h et ferme à ${end} h. Combien d’heures reste-t-elle ouverte ?`,
    delay, "Compte les heures entre l’ouverture et la fermeture.", `${end} − ${start} = ${delay}. La boutique reste ouverte ${plural(delay, "heure")}.`);
  return ask(`Le bateau part à ${start} h et navigue pendant ${plural(delay, "heure")}. À quelle heure arrive-t-il ? Écris le nombre d’heures.`,
    end, "Avance d’une heure à chaque étape.", `${start} + ${delay} = ${end}. Le bateau arrive à ${end} h.`);
}

export function mathsVariant(id, seed, options = {}, variant) {
  if (!Object.hasOwn(mathsFormats, id) || !mathsFormats[id].includes(variant) || options.legacy || options.oldBank) return null;
  const { tier = 1, written = false, ease = false } = options;
  const r = rng(Math.imul(seed, 2654435761)), int = (lo, hi) => between(r, lo, hi);
  const q = { skill: id, tier, variant, numeric: true, type: "input", options: [], visual: "", audio: "", lang: "fr-FR" };
  const choose = (answer, wrong) => {
    if (written) return [];
    const list = [...new Set([answer, ...wrong].filter(n => n >= 0 && n <= 999))].slice(0, 3).map(String);
    for (let i = list.length - 1; i; i--) {
      const j = int(0, i);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  const ask = (prompt, answer, hint, why, dimension = "transfer") => {
    if (q.options.length) q.type = "choice";
    q.dimension = q.type === "choice" ? "recognition" : q.type === "blocks" ? "manipulation" : dimension;
    Object.assign(q, { prompt, answer: String(answer), hint, why, fingerprint: id + ":" + prompt + ":" + answer });
    const units = id === "money" ? (variant === "exchange" ? ["pièces"] : ["€", "euros", "euro"]) :
      id === "cents" ? ["c", "centimes"] : id === "duration" ? ["h", "heure", "heures"] : null;
    if (units) q.accepted = units.flatMap(unit => [answer + unit, answer + " " + unit]);
    if (ease) q.eased = q.support = true;
  };
  const ctx = { tier, written, q, r, int, choose, ask };
  if (mathsFormats[id] === sums || id === "problem") calculation(ctx, id, variant);
  else if (id === "problem2") twoSteps(ctx, variant);
  else if (["multiplication", "tables", "sharing"].includes(id)) groups(ctx, id, variant);
  else if (["number", "hundreds"].includes(id)) placeValue(ctx, id, variant);
  else if (["money", "cents"].includes(id)) money(ctx, id, variant);
  else if (["doubles", "halves"].includes(id)) pairs(ctx, id, variant);
  else if (["count_step", "neighbors"].includes(id)) series(ctx, id, variant);
  else shortProblems(ctx, id, variant);
  return q;
}
