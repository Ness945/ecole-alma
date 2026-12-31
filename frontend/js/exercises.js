import { slipOf } from "./slips.js";
import { confusion } from "./luna-shows.js";
import { extraExercise, stories, sentences } from "./expansion.js";
import { between, bridgePair, bridges, bridgeSteps, plural, readTime } from "./curriculum-core.js";
const nouns = [
  ["renard", "renards", "m"],
  ["livre", "livres", "m"],
  ["jardin", "jardins", "m"],
  ["panier", "paniers", "m"],
  ["chemin", "chemins", "m"],
  ["mouton", "moutons", "m"],
  ["papillon", "papillons", "m"],
  ["maison", "maisons", "f"],
  ["pomme", "pommes", "f"],
  ["rivière", "rivières", "f"],
  ["table", "tables", "f"],
  ["porte", "portes", "f"],
  ["plante", "plantes", "f"],
  ["graine", "graines", "f"],
  ["feuille", "feuilles", "f"],
  ["chat", "chats", "m"],
  ["lapin", "lapins", "m"],
  ["dragon", "dragons", "m"],
  ["cabane", "cabanes", "f"],
  ["fleur", "fleurs", "f"],
  ["étoile", "étoiles", "f"],
];
export function rng(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export function group(seed) {
  const r = rng(seed),
    n = nouns[Math.floor(r() * nouns.length)],
    plural = r() > 0.5;
  return {
    det: plural ? "les" : n[2] === "f" ? "la" : "le",
    adj: "petit" + (n[2] === "f" ? "e" : "") + (plural ? "s" : ""),
    noun: n[plural ? 1 : 0],
    gender: n[2],
    plural,
  };
}
export const normalize = (s) =>
  String(s)
    .normalize("NFC")
    .trim()
    .toLocaleLowerCase("fr")
    .replace(/[’‘ʼ`´]/g, "'")
    .replace(/œ/g, "oe")
    .replace(/\s*[.!?]+$/, "")
    .replace(/\s+/g, " ");

// Construire a + b colonne par colonne permet de maîtriser les retenues.
// La soustraction inverse (a + b) − b demande exactement les mêmes échanges.
function calculationPair(r, tier, focused) {
  if (tier > 4) return bridgePair(r, tier);
  const places = tier === 0 ? 1 : tier <= 2 ? 2 : 3;
  const carryUnits = focused || tier === 2 || (tier === 4 && r() < 2 / 3);
  const carryTens = tier === 4 && (focused || !carryUnits || r() < 0.5);
  let a = 0, b = 0, incoming = 0;
  for (let i = 0; i < places; i++) {
    const carry = i === 0 ? carryUnits : i === 1 && carryTens;
    const min = tier === 0 ? 2 : i === places - 1 ? 1 : 0;
    const max = tier === 1 && i === 1 ? 7 : 9;
    const sum = carry ? between(r, 10 - incoming, 18) : between(r, 2 * min, max - incoming);
    const digit = between(r, Math.max(min, sum - 9), Math.min(9, sum - min));
    a += digit * 10 ** i;
    b += (sum - digit) * 10 ** i;
    incoming = carry ? 1 : 0;
  }
  return [a, b];
}

function calculationSteps(x, y, subtract) {
  const units = (n) => n % 10, tens = (n) => Math.floor(n / 10) % 10, hundreds = (n) => Math.floor(n / 100);
  const steps = [];
  if (subtract) {
    const borrowTen = units(x) < units(y), borrowHundred = x % 100 < y % 100;
    if (borrowHundred) steps.push("J’échange une centaine contre 10 dizaines.");
    if (borrowTen) steps.push("J’échange une dizaine contre 10 unités.");
    const u = units(x) + (borrowTen ? 10 : 0);
    const t = tens(x) + (borrowHundred ? 10 : 0) - (borrowTen ? 1 : 0);
    const h = hundreds(x) - (borrowHundred ? 1 : 0);
    steps.push(`Aux unités, ${u} − ${units(y)} = ${u - units(y)}.`, `Aux dizaines, ${t} − ${tens(y)} = ${t - tens(y)}.`);
    if (x >= 100) steps.push(`Aux centaines, ${h} − ${hundreds(y)} = ${h - hundreds(y)}.`);
  } else {
    let carry = 0;
    for (const [digit, place, next] of [[units, "unités", "dizaine"], [tens, "dizaines", "centaine"], [hundreds, "centaines"]]) {
      if (digit === hundreds && x + y < 100) break;
      const sum = digit(x) + digit(y) + carry;
      steps.push(`Aux ${place}, ${digit(x)} + ${digit(y)}${carry ? " + 1" : ""} = ${sum}.`);
      carry = sum >= 10 ? 1 : 0;
      if (carry) steps.push(`J’écris ${units(sum)} et je retiens 1 ${next}.`);
    }
  }
  return steps.join(" ");
}

// ease = true : l'enfant vient d'échouer deux fois sur cette notion. Nombres plus petits, matériel visible
// (niveau 1) et, pour les autres notions, un petit coup de pouce affiché d'emblée (q.support).
// Les couleurs et les animaux de la leçon d'anglais, dans l'ordre où elle les présente.
export const ENGLISH = {
  colors: [["red", "rouge"], ["blue", "bleu"], ["green", "vert"], ["yellow", "jaune"], ["black", "noir"], ["white", "blanc"], ["pink", "rose"], ["purple", "violet"], ["brown", "marron"], ["grey", "gris"], ["orange", "orange"]],
  animals: [["cat", "chat"], ["dog", "chien"], ["rabbit", "lapin"], ["bird", "oiseau"], ["fish", "poisson"], ["horse", "cheval"], ["cow", "vache"], ["duck", "canard"], ["mouse", "souris"], ["frog", "grenouille"], ["bear", "ours"], ["crab", "crabe"]],
};
export function exercise(id, seed, level = 2, turn = 0, ease = false, tier = 1, options = {}) {
  const r = rng(seed), g = group(seed);
  let a = ease ? 1 + Math.floor(r() * 4) : 2 + Math.floor(r() * 8),
    b = ease ? 1 + Math.floor(r() * 3) : 1 + Math.floor(r() * 8);
  if (ease) level = 1;
  // Question en pause : `oldBank` retrouve les anciennes listes (0.27), sans changer le reste.
  const old = Boolean(options.legacy || options.oldBank);
  const easy = ease || tier === 0;
  const focused = id === "add_carry" || id === "sub_borrow";
  const calculation = id === "addition" || id === "subtract" || id === "problem" || focused;
  if (options.legacy) {
    // Reprendre à l’identique la question déjà affichée par la version précédente.
    const r2 = rng(seed * 7 + 3);
    if (!ease && tier === 0 && (id === "addition" || id === "subtract")) [a, b] = [between(r2, 1, 5), between(r2, 1, 4)];
    if (!ease && tier === 2 && id === "addition") [a, b] = [between(r2, 10, 29), between(r2, 5, 19)];
    if (!ease && tier === 2 && id === "subtract") [a, b] = [between(r2, 3, 17), between(r2, 5, 19)];
  } else if (calculation && (!focused || tier >= 3)) {
    if (!ease || tier >= 2 || id === "problem") [a, b] = calculationPair(r, ease && tier <= 1 ? 0 : tier, focused);
  }
  const choice = calculation && !options.legacy
    ? !options.written && turn % (tier >= 2 ? 6 : 3) === 0
    : turn % 3 === 0;
  const q = {
    skill: id,
    dimension: choice ? "recognition" : "production",
    type: choice ? "choice" : "input",
    prompt: "",
    answer: "",
    options: [],
    hint: "",
    visual: "",
    audio: "",
    lang: "fr-FR",
  };
  switch (id) {
    case "multiplication": {
      const groups = tier === 2 && !ease ? [2, 3, 4, 5, 10][seed % 5] : 2 + (seed % (easy ? 2 : 4)),
        each = tier === 2 && !ease ? 2 + (Math.floor(seed / 5) % 9) : 2 + (Math.floor(seed / 4) % (easy ? 2 : 4));
      q.prompt =
        turn % 3 === 2
          ? `Pour le goûter, ${groups} paniers contiennent chacun ${each} pommes. Combien y a-t-il de pommes en tout ?`
          : `Combien font ${groups} × ${each} ?`;
      q.answer = String(groups * each);
      q.dimension =
        turn % 3 === 2 ? "transfer" : choice ? "recognition" : "production";
      q.hint = `Dessine ${groups} groupes de ${each} points. Additionne ${Array(groups).fill(each).join(" + ")}.`;
      q.visual =
        level < 3
          ? Array(groups)
              .fill("[" + "● ".repeat(each).trim() + "]")
              .join("  ")
          : "";
      break;
    }
    case "number": {
      const tens = 1 + Math.floor(r() * (easy ? 2 : tier === 2 ? 9 : 5)),
        units = Math.floor(r() * (easy ? 5 : 10));
      q.prompt = `Construis ${tens * 10 + units} avec les dizaines et les unités.`;
      q.type = "blocks";
      q.dimension = "manipulation";
      q.answer = String(tens * 10 + units);
      q.hint = "Une barre vaut 10. Un petit cube vaut 1.";
      if (turn % 3) {
        q.type = turn % 3 === 1 ? "input" : "choice";
        q.dimension = turn % 3 === 1 ? "production" : "recognition";
        q.prompt = `${tens} dizaine${tens > 1 ? "s" : ""} et ${units} unité${units > 1 ? "s" : ""} : quel nombre ?`;
        q.visual = "▰ ".repeat(tens) + " · " + "▪ ".repeat(units);
      }
      break;
    }
    case "add_carry":
    case "sub_borrow":
    case "addition":
    case "subtract": {
      if (focused && (tier <= 2 || options.legacy)) {
        extraExercise(q, id, seed, turn, tier, options);
        break;
      }
      const minus = id === "subtract" || id === "sub_borrow";
      q.prompt = minus ? `Combien font ${a + b} − ${b} ?` : `Combien font ${a} + ${b} ?`;
      q.answer = String(minus ? a : a + b);
      q.hint = minus ? `Dessine ${plural(a + b, "point")} et barre ${b > 1 ? `${b} points` : "1 point"}.` : `Pars de ${a}, puis avance de ${b}.`;
      if (!minus && level < 3 && a + b <= 20 && (tier !== 5 || ease)) q.visual = "🍎".repeat(a) + " + " + "🍎".repeat(b);
      break;
    }
    case "problem": {
      q.type = "input";
      q.dimension = "transfer";
      const kind = seed % 6;
      const large = !options.legacy && a + b >= 10;
      const variants = [
        [
          `Luna a ${a} graines. Le castor lui en offre ${b}. Combien en a-t-elle maintenant ?`,
          a + b,
          "Réunis les deux groupes de graines.",
        ],
        [
          `Le dragon a ${a + b} fruits. Il en donne ${b}. Combien lui en reste-t-il ?`,
          a,
          large ? "Le dragon donne des fruits, il lui en reste moins." : "Dessine les fruits puis barre ceux qui sont donnés.",
        ],
        [
          large ? `Deux écoles ont ${a + b} livres en tout. La première en a ${b}. Combien en a la seconde ?`
                : `Il y a ${a + b} livres sur deux étagères. La première porte ${b} livres. Combien sont sur la seconde ?`,
          a,
          "Le total est partagé en deux groupes. Cherche le groupe manquant.",
        ],
        [
          `Nora a ${a + b} billes et Milo en a ${b}. Combien Nora a-t-elle de billes de plus que Milo ?`,
          a,
          large ? "Cherche la différence entre les deux collections." : "Associe leurs billes une à une. Compte celles qui restent à Nora.",
        ],
        [
          `Le jardin contient ${tier > 4 ? a : b} fleurs rouges et ${tier > 4 ? b : a} fleurs jaunes. Combien de fleurs y a-t-il en tout ?`,
          a + b,
          "Réunis les fleurs rouges et les fleurs jaunes.",
        ],
        [
          `Luna veut ${a + b} planches pour un abri. Elle en a déjà ${b}. Combien de planches lui manque-t-il ?`,
          a,
          "Cherche ce qu’il faut ajouter à la quantité déjà trouvée.",
        ],
      ];
      const v = variants[kind];
      q.prompt = v[0];
      q.answer = String(v[1]);
      q.hint = v[2];
      q.problemKind = kind;
      q.quantities = { a, b };
      break;
    }
    case "noun":
    case "determiner":
    case "adjective": {
      const part = id === "noun" ? "noun" : id === "determiner" ? "det" : "adj";
      q.prompt = `Dans « ${g.det} ${g.adj} ${g.noun} », quel est ${id === "noun" ? "le nom" : id === "determiner" ? "le déterminant" : "l’adjectif"} ?`;
      q.answer = g[part];
      q.options = [g.det, g.adj, g.noun];
      q.hint =
        id === "noun"
          ? "Cherche l’animal ou la chose."
          : id === "determiner"
            ? "Cherche seulement le petit mot qui présente le nom."
            : "Cherche le mot qui dit comment est la chose ou l’animal.";
      break;
    }
    case "agreement":
      q.type = "input";
      q.dimension = "production";
      q.prompt = `Complète : ${g.det} … ${g.noun}. Utilise le mot « petit » en l’accordant.`;
      q.answer = g.adj;
      q.hint = `Le nom est ${g.gender === "f" ? "féminin" : "masculin"} et ${g.plural ? "pluriel" : "singulier"}.`;
      break;
    case "sentence": {
      const v = sentences[seed % (old ? 12 : sentences.length)],
        words = (v[0] + " " + v[1] + ".").split(" ");
      q.type = "order";
      q.dimension = "manipulation";
      q.prompt =
        "Remets les mots dans l’ordre pour raconter une petite histoire.";
      q.answer = words.join(" ");
      q.words = [...words.slice(1), words[0]];
      q.hint = "Commence par la majuscule. Le point termine la phrase.";
      break;
    }
    case "reading": {
      const v = stories[seed % stories.length];
      if (!options.legacy && tier !== 1) {
        const guided = tier === 0 || (turn % 6 === 0 && !options.written);
        q.type = guided ? "choice" : "input";
        q.dimension = guided ? "recognition" : "production";
      }
      q.passage = v[0];
      q.prompt = v[1];
      q.answer = v[2];
      q.options = [v[2], ...v[3]];
      q.accepted = v[4];
      q.loose = true;
      if (q.type === "input") q.tolerant = "accents";
      q.hint =
        "Relis le texte. Cherche les indices qui répondent précisément à la question.";
      break;
    }
    case "living": {
      const v = [
        ["un arbre", "vivant"],
        ["une pierre", "non-vivant"],
        ["un papillon", "vivant"],
        ["une chaise", "non-vivant"],
        ["un lapin", "vivant"],
        ["une fleur", "vivant"],
        ["un poisson", "vivant"],
        ["un nuage", "non-vivant"],
        ["une fourmi", "vivant"],
        ["un vélo", "non-vivant"],
        ["un champignon qui pousse", "vivant"],
        ["un robot", "non-vivant"],
        ["une grenouille", "vivant"],
        ["une rivière", "non-vivant"],
        ["un bébé", "vivant"],
        ["une poupée", "non-vivant"],
        ["l’herbe du pré", "vivant"],
        ["une voiture", "non-vivant"],
        ["un escargot", "vivant"],
        ["un livre", "non-vivant"],
        ["un rosier", "vivant"],
        ["le Soleil", "non-vivant"],
        ["une abeille", "vivant"],
        ["une bougie allumée", "non-vivant"],
      ].slice(0, old ? 6 : 24);
      const x = v[seed % v.length];
      q.type = "choice";
      q.dimension = "recognition";
      q.prompt = `${x[0][0].toLocaleUpperCase("fr")}${x[0].slice(1)} : vivant ou non-vivant ?`;
      q.answer = x[1];
      q.options = ["vivant", "non-vivant"];
      q.hint =
        "Un être vivant grandit et se nourrit. Il peut être immobile, comme un arbre. Une chose qui bouge ou qui brille n’est pas forcément vivante.";
      break;
    }
    case "seasons": {
      const seasons = ["printemps", "été", "automne", "hiver"],
        the = ["le printemps", "l’été", "l’automne", "l’hiver"],
        clues = [
          ["Les fleurs s’ouvrent et les bourgeons apparaissent. Quelle saison est-ce ?", 0],
          ["Les journées sont les plus longues et les plus chaudes. Quelle saison est-ce ?", 1],
          ["Les feuilles changent de couleur et tombent. Quelle saison est-ce ?", 2],
          ["Il fait très froid et il peut neiger. Quelle saison est-ce ?", 3],
        ];
      // 16 variantes (au lieu de 4) : après, avant, entre, repères dans la nature.
      const v = seed % 16,
        i = v % 4;
      if (v < 4) {
        q.prompt = `Quelle saison vient après ${the[i]} en France ?`;
        q.answer = seasons[(i + 1) % 4];
      } else if (v < 8) {
        q.prompt = `Quelle saison vient avant ${the[i]} en France ?`;
        q.answer = seasons[(i + 3) % 4];
      } else if (v < 12) {
        q.prompt = `Quelle saison vient juste après ${the[i]} et juste avant ${the[(i + 2) % 4]} ?`;
        q.answer = seasons[(i + 1) % 4];
      } else {
        q.prompt = clues[i][0];
        q.answer = seasons[clues[i][1]];
      }
      q.options = seasons;
      q.tolerant = true;
      q.hint =
        "Le cycle : 🌸 printemps → ☀️ été → 🍂 automne → ❄️ hiver, puis il recommence. Écris-le doucement : prin-temps, é-té, au-tomne, hi-ver.";
      break;
    }
    case "colors":
    case "animals": {
      const v = ENGLISH[id].slice(0, old ? 4 : undefined);
      // Écouter puis comprendre, ou retrouver le mot anglais. « orange » s'écrit pareil : écoute seulement.
      const n = v.length, k = seed % (old ? 4 : id === "colors" ? 2 * n - 1 : 2 * n),
        selected = v[k % n], back = k >= n;
      q.type = "choice";
      q.dimension = "recognition";
      const three = [1, 2 + (seed % 3), 5 + (seed % 4)].map((d) => v[(k + d) % n]);
      q.answer = selected[back ? 0 : 1];
      q.options = (old ? v : [selected, ...three]).map((x) => x[back ? 0 : 1]);
      if (back) {
        q.prompt = `Comment dit-on « ${selected[1]} » en anglais ?`;
        q.hint = `En anglais, « ${selected[1]} » se dit « ${selected[0]} ».`;
        break;
      }
      q.prompt = "Écoute le mot anglais, puis choisis ce qu’il signifie.";
      q.audio = selected[0];
      q.lang = "en-GB";
      q.hint = `Le mot entendu signifie « ${q.answer} ». Réécoute-le, puis essaie avec un autre mot.`;
      break;
    }
    default: {
      const guided = ease && !options.legacy && ["present_er", "etre", "avoir"].includes(id);
      if (!extraExercise(q, id, seed, turn, guided ? 0 : tier, options)) throw Error("Compétence inconnue");
    }
  }
  if (calculation && !options.legacy) {
    q.numeric = true;
    if (q.type === "choice" && !q.options.length) {
      const n = Number(q.answer);
      const offsets = tier === 3 || tier === 4 ? [1, 10, 100] : n >= 10 ? [1, 10] : [1, 2];
      q.options = [q.answer, ...offsets.map((d) => String(n < d || (n + d <= 999 && r() < 0.5) ? n + d : n - d))];
    }
    if (focused || a + b >= 10) {
      const minus = id === "subtract" || id === "sub_borrow" || (id === "problem" && ![0, 4].includes(q.problemKind));
      const regroup = focused || tier === 2 || tier === 4;
      const first = id === "problem" ? q.hint : "Aligne les unités sous les unités et les dizaines sous les dizaines.";
      q.firstHint = first;
      if (!regroup) q.hint = "Commence par les unités, puis passe à la colonne de gauche.";
      else if (!minus) q.hint = "Dès que tu as un groupe de 10, ajoute une retenue dans la colonne de gauche.";
      else q.hint = tier < 3 ? "Échange une dizaine contre 10 unités." : "Tu peux échanger une dizaine contre 10 unités ou une centaine contre 10 dizaines.";
      if (tier > 4) {
        const b1 = bridgeSteps(minus ? a + b : a, b, minus);
        if (id !== "problem") q.firstHint = minus ? "Recule d’abord jusqu’à la dizaine." : "Avance d’abord jusqu’à la dizaine.";
        q.hint = minus ? `Enlève ${b1.first} pour arriver à ${b1.ten}. Il reste ${b1.rest} à enlever.` : `Pars de ${b1.from}. Prends ${b1.first} dans le ${b1.by} pour arriver à ${b1.ten}. Il reste ${b1.rest} à ajouter.`;
      }
      if (id === "problem") q.hint = `${first} ${q.hint}`;
      if (ease) q.support = true;
    }
  }
  if (q.type === "choice" && !q.options.length)
    q.options = [
      q.answer,
      String(Number(q.answer) + 1),
      String(Math.max(0, Number(q.answer) - 1)),
    ];
  q.options = [...new Set(q.options)].sort(() => r() - 0.5);
  if (ease) {
    q.eased = true;
    if (!["number", "addition", "subtract", "multiplication", "problem"].includes(id) && q.hint) q.support = true;
  }
  q.fingerprint = id + ":" + (q.passage || "") + q.prompt + ":" + q.answer;
  return q;
}
// Distance d'édition (insertion, suppression, substitution) entre deux petits mots.
function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
const plain = (s) =>
  normalize(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z]/g, "");
// Pour les suites de mots (saisons, jours, mois) : la notion est la suite, pas l'orthographe.
// Une faute proche (« Vandredi », « Hivr », « Ive ») compte comme réussie ; la bonne écriture est montrée.
export function nearCheck(q, value) {
  if (!q.tolerant || q.type === "choice" || check(q, value)) return false;
  const rivals = [...(q.options || []), ...(q.confusable || [])].filter((o) => o !== q.answer);
  // « accents » : la terminaison ou le sens compte, seuls les accents et les espaces peuvent manquer.
  if (q.tolerant === "accents") {
    const v = loose(plain, value), same = (a) => loose(plain, a) === v;
    return Boolean(v) && [q.answer, ...(q.accepted || [])].some(same) && !rivals.some(same);
  }
  // Le h muet ne s'entend pas en français ; en anglais, il se prononce.
  const bare = (s) => (q.lang === "en-GB" ? plain(s) : plain(s).replace(/^h/, "")),
    got = bare(value),
    want = bare(q.answer);
  if (got.length < 3 || got[0] !== want[0]) return false;
  const best = distance(got, want);
  if (want.length <= 3 && best) return false;
  let prefix = 0;
  while (prefix < got.length && got[prefix] === want[prefix]) prefix++;
  const close = best <= Math.max(1, Math.floor(want.length * 0.4)) || (prefix >= 5 && prefix >= want.length * 0.55);
  // Jamais si le mot est au moins aussi proche d'une autre réponse possible (jeudi / lundi…).
  return close && !rivals.some((o) => distance(got, bare(o)) <= best);
}
// Compréhension : « clé », « une clé » et « c’est une clé » disent la même chose.
const loose = (key, s) =>
  key(normalize(s).replace(/^(?:parce que |parce qu'|car |c'est |ce sont |il y a )/, "").replace(/^(?:(?:un|une|des|du|de la|le|la|les) |l')/, ""));
export function check(q, value) {
  const list = [q.answer, ...(q.accepted || [])];
  let v = normalize(value);
  // « 2 000 » : l'espace des milliers est juste.
  if (/^\d+$/.test(q.answer)) v = v.replace(/^\d{1,3}(?: \d{3})+(?!\d)/, (n) => n.replace(/ /g, ""));
  if (list.some((answer) => normalize(answer) === v)) return true;
  if (q.type !== "input") return false;
  if (q.time) {
    const at = readTime(value), day = q.time.half ? 720 : 1440;
    return at !== null && at % day === q.time.at % day;
  }
  return Boolean(q.loose) && Boolean(v) && list.some((answer) => loose(String, answer) === loose(String, value));
}
// Explication ciblée après une erreur : ce qui s'est sans doute passé, pourquoi, et la bonne réponse.
// Retourne { why, slip } : `why` explique la bonne réponse ; `slip` (facultatif) nomme l'erreur probable.
function explainRaw(q, value) {
  const v = String(value ?? "").trim(),
    num = /^-?\d+$/.test(v) ? Number(v) : null,
    nums = (q.prompt.match(/\d+/g) || []).map(Number),
    ans = q.displayAnswer || q.answer,
    n = Number(q.answer);
  const out = (why, slip = "") => ({ why, slip });
  const near = num !== null && Number.isFinite(n) && Math.abs(num - n) === 1
    ? q.firstHint ? "Tu étais tout proche. Vérifie le chiffre des unités." : "Tu étais tout proche : il manque ou il y a un de trop. Recompte tranquillement, par exemple avec tes doigts ou des petits traits."
    : "";
  switch (q.skill) {
    case "add_carry":
    case "addition": {
      const [x, y] = nums;
      const steps = bridges(x, y, false) ? bridgeSteps(x, y, false).text : x >= 10 ? calculationSteps(x, y, false) : `On part de ${x} et on avance de ${y}.`;
      return out(`Additionner, c’est réunir. ${steps} ${x} + ${y} = ${ans}.`,
        num === x - y || num === y - x ? "Tu as retiré au lieu d’ajouter : le signe + veut dire qu’on réunit." : near);
    }
    case "sub_borrow":
    case "subtract": {
      const [x, y] = nums;
      const steps = bridges(x, y, true) ? bridgeSteps(x, y, true).text : x >= 10 ? calculationSteps(x, y, true) : `On part de ${x} et on recule de ${y}.`;
      return out(`Soustraire, c’est enlever. ${steps} ${x} − ${y} = ${ans}. Vérifie en calculant ${ans} + ${y} = ${x}.`,
        num === x + y ? "Tu as ajouté au lieu de retirer : le signe − veut dire qu’on enlève." : near);
    }
    case "multiplication": {
      if (/paniers/.test(q.prompt)) {
        const [g, e] = nums;
        return out(`${g} paniers avec ${e} pommes chacun : on répète ${e} ${g} fois. ${Array(g).fill(e).join(" + ")} = ${ans}.`,
          num === g + e ? `Tu as additionné ${g} et ${e}. Ici il faut répéter ${e}, ${g} fois.` : near);
      }
      const [g, e] = nums;
      return out(`${g} × ${e}, c’est ${g} groupes de ${e}. ${Array(g).fill(e).join(" + ")} = ${ans}.`,
        num === g + e ? `Tu as additionné ${g} et ${e}. Le signe × veut dire qu’on répète : ${g} fois ${e}.` : near);
    }
    case "number": {
      if (/^Construis/.test(q.prompt)) return out(`${nums[0]}, c’est ${plural(Math.floor(nums[0] / 10), "dizaine")} et ${plural(nums[0] % 10, "unité")}. Une dizaine = 10 cubes.`);
      const [t, u] = nums;
      return out(`${plural(t, "dizaine")}, cela fait ${t * 10}, et on ajoute ${plural(u, "unité")} : ${t * 10} + ${u} = ${ans}. Le chiffre des dizaines est à gauche, celui des unités à droite.`,
        num !== null && String(num) === `${u}${t}` ? "Tu as écrit les chiffres à l’envers : les dizaines vont d’abord, puis les unités." : near);
    }
    case "hundreds": {
      const [h, t, u] = nums;
      return out(`${plural(h, "centaine")} = ${h * 100}, ${plural(t, "dizaine")} = ${t * 10}, ${plural(u, "unité")} = ${u}. On les réunit : ${h * 100} + ${t * 10} + ${u} = ${ans}.`,
        num !== null && String(num).length !== 3 ? "Un nombre avec des centaines a trois chiffres : centaines, dizaines, unités." : "");
    }
    case "compare":
      return out(`On compare les centaines d’abord, puis les dizaines, puis les unités. Le plus ${/petit/.test(q.prompt) ? "petit" : "grand"} est ${ans}.`);
    case "complements": {
      const [x, target] = [nums[0], nums[1]];
      return out(`De ${x} pour arriver à ${target}, il manque ${ans} : ${x} + ${ans} = ${target}.`,
        num === target ? `Tu as écrit le total. On cherche ce qu’il faut ajouter à ${x}.` : near);
    }
    case "doubles":
      return out(`Le double, c’est deux fois le même nombre : ${nums[0]} + ${nums[0]} = ${ans}.`, num === nums[0] ? "Tu as recopié le nombre : le double, c’est le nombre deux fois." : near);
    case "halves":
      return out(`La moitié, c’est partager en deux parts égales : ${nums[0]} partagé en deux, c’est ${ans} de chaque côté. Pour vérifier : ${ans} + ${ans} = ${nums[0]}.`, num === nums[0] * 2 ? "Tu as doublé au lieu de partager en deux." : near);
    case "money":
      return /pièces/.test(q.prompt)
        ? out(`${plural(nums[0], "pièce")} de 2 euros, cela fait ${nums[0] * 2} euros. On ajoute ensuite ${plural(nums[2], "pièce")} de 1 euro : ${nums[0] * 2} + ${nums[2]} = ${ans}.`,
            num === nums[0] + nums[2] ? "Tu as compté chaque pièce pour 1 euro. Une pièce de 2 euros vaut 2 euros." : near)
        : out(`On rend la différence entre ce qu’on donne et le prix : ${nums[1]} − ${nums[0]} = ${ans} euros.`, num === nums[1] ? "Tu as écrit la somme donnée. On rend seulement ce qui dépasse le prix." : near);
    case "problem": {
      const [x, y] = nums;
      const minus = ![0, 4].includes(q.problemKind);
      if (q.problemKind === undefined || (x < 10 && !bridges(x, y, minus))) return out(`${q.hint} La réponse est ${ans}.`, near);
      return out(`${q.hint} ${bridges(x, y, minus) ? bridgeSteps(x, y, minus).text : calculationSteps(x, y, minus)} ${x} ${minus ? "−" : "+"} ${y} = ${ans}.`, near);
    }
    case "clock":
      return out("La petite aiguille donne l’heure ; la grande donne les minutes (sur 12 : heure pile, sur 6 : et demie). Ici, c’est " + ans + ".");
    case "shapes":
      return out(q.numeric ? `${q.hint} Réponse : ${ans}.` : `Un triangle a 3 côtés, un carré 4 côtés égaux, un rectangle 4 angles droits avec 2 côtés plus longs. Un cercle est tout rond. Ici, c’est un ${ans}.`);
    case "noun":
      return out(`Le nom dit de quelle chose ou de quel animal on parle : « ${ans} ». Le petit mot devant le nom, c’est le déterminant, et le mot qui décrit, c’est l’adjectif.`);
    case "determiner":
      return out(`Le déterminant est le petit mot placé juste devant le nom pour le présenter : « ${ans} ».`);
    case "adjective":
      return out(`L’adjectif dit comment est la chose ou l’animal : « ${ans} ».`);
    case "agreement":
      return out(`L’adjectif s’accorde avec le nom : ${q.hint} On écrit donc « ${ans} ».`);
    case "verb":
      return out(`Le verbe dit ce que fait le personnage : « ${ans} ».`);
    case "subject":
      return out(`Le sujet répond à la question « Qui est-ce qui fait l’action ? » : c’est « ${ans} ». On garde tous les mots qui désignent ce personnage.`);
    case "present_er":
    case "etre":
    case "avoir":
      return out(`${q.hint} Avec ce sujet, le verbe s’écrit « ${ans} ».`);
    case "living":
      return out(`Un être vivant naît, grandit, se nourrit et peut mourir. ${q.hint} Ici : ${ans}.`);
    case "seasons":
      return out(`Les saisons se suivent toujours dans le même ordre : 🌸 printemps → ☀️ été → 🍂 automne → ❄️ hiver, puis ça recommence. Ici, c’est « ${ans} ».`);
    case "calendar":
      return out(`${q.hint} Ici, c’est « ${ans} ».`);
    case "reading":
      return out(`La réponse est écrite dans le texte : « ${q.passage || ""} » On retrouve ${ans}. Relis la phrase en cherchant les mots de la question.`);
    case "colors":
    case "animals":
    case "english_numbers":
      return out(`${q.hint || ""} C’est « ${ans} ».`);
    case "sentence":
      return out("Une phrase commence par une majuscule, raconte quelque chose avec un verbe, et finit par un point.");
    default:
      return out(q.hint || "");
  }
}
export function explain(q, value) {
  if (q.why) {
    const slip = slipOf({ skill:q.skill, prompt:q.prompt, expected:q.answer, answer:value, format:q.variant });
    return {why:q.why, slip:slip?.tip || ""};
  }
  try {
    const e = explainRaw(q, value);
    if (!e.slip) e.slip = confusion(q, value);
    if (!e.slip) {
      const sl = slipOf({ skill: q.skill, prompt: String(q.prompt).replace(/<[^>]*>/g, ""), answer: value, expected: q.answer });
      // Le libellé (« Oublie la retenue ») est destiné au parent ; l’enfant reçoit le conseil.
      if (sl) e.slip = sl.tip;
    }
    // Énoncés d'aventure ou de format inattendu : jamais de texte cassé, on retombe sur l'indice.
    if (!/undefined|NaN|\[object/.test(e.why + e.slip) && e.why) return e;
  } catch {}
  return { why: q.hint || "", slip: "" };
}
export function diagnostic(q, value) {
  if (q.skill === "determiner" && normalize(value).includes(q.answer))
    return {
      code: "determiner_group",
      text: "Tu as trouvé le bon début du groupe. Cherche seulement le petit mot qui présente le nom.",
    };
  return {
    code: ["number", "addition", "subtract", "problem"].includes(q.skill)
      ? "calculation"
      : "needs_practice",
    text: q.hint,
  };
}

export function selectExercise(id, seed, level, turn, history = [], ease = false, tier = 1, options = {}) {
  const recent = new Set(
    history
      .filter((e) => e.skill === id)
      .slice(-20)
      .map((e) => e.fingerprint),
  );
  let q;
  for (let i = 0; i < 100; i++) {
    const selectedSeed = (seed + i * 104729) >>> 0;
    q = exercise(id, selectedSeed, level, turn, ease, tier, options);
    if (!recent.has(q.fingerprint)) return { q, seed: selectedSeed };
  }
  return { q: exercise(id, seed, level, turn, ease, tier, options), seed };
}
