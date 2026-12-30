// Missions de français. Chaque tirage est reproductible à partir de la graine,
// du format et des options, même si une mission est reprise un autre jour.
import { imperfect } from "./curriculum-next.js";

const classes = ["classify", "intruder", "copy"];
const actions = ["classify", "copy", "replace"];
const conjugation = ["dialogue", "repair", "transform"];
const spelling = ["labels", "repair", "transform"];
const wordPairs = ["replace", "intruder"];
export const frenchFormats = {
  noun: classes, determiner: classes, adjective: classes,
  agreement: spelling, plural: spelling, gender: spelling,
  sentence: ["puzzle", "negation", "question", "groups"],
  reading: ["detective", "sequence", "delivery", "riddle"],
  clues: ["detective", "delivery"],
  verb: actions, subject: actions, pronoun: ["replace", "detective"],
  present_er: conjugation, avoir: conjugation, etre: conjugation,
  imparfait: conjugation, futur: conjugation, passe_compose: conjugation,
  synonyms: wordPairs, antonyms: wordPairs,
  alphabet: ["shelf", "missing"], homophones: ["labels", "repair"],
  sentence_types: ["intent", "replace"], noun_types: ["classify", "detective"],
  word_family: ["intruder", "replace"], syllables: ["echo", "missing"],
  sounds: ["echo", "intruder"], irregular: conjugation, plural_al: spelling,
};

const cap = text => text[0].toUpperCase() + text.slice(1);
const choose = (list, seed) => list[seed % list.length];
function shuffle(list, seed) {
  const values = [...list];
  seed = Math.imul(seed ^ (seed >>> 16), 0x45d9f3b);
  for (let i = values.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor(seed / 4294967296 * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}
function respond(q, answer, choices, hint, why, input = false) {
  q.answer = answer;
  q.hint = hint;
  q.why = why;
  q.type = input ? "input" : "choice";
  q.dimension = input ? "production" : "recognition";
  q.options = input ? [] : [...new Set([answer, ...choices])];
}
function classify(q, destination) {
  q.words = q.options;
  q.options = [];
  q.destination = destination;
  q.type = "sortword";
}

// Les deux formes au singulier permettent d’utiliser aussi les adjectifs
// qui changent de radical, comme « léger » et « légère ».
const stock = [
  ["ruban", "m", "bleu", "bleue"], ["écharpe", "f", "doré", "dorée"],
  ["panier", "m", "rond", "ronde"], ["botte", "f", "vert", "verte"],
  ["bouquet", "m", "parfumé", "parfumée"], ["jupe", "f", "court", "courte"],
  ["manteau", "m", "blanc", "blanche"], ["veste", "f", "blanc", "blanche"],
  ["sac", "m", "léger", "légère"], ["valise", "f", "léger", "légère"],
  ["chapeau", "m", "noir", "noire"], ["ceinture", "f", "noir", "noire"],
  ["vélo", "m", "vert", "verte"], ["bougie", "f", "parfumé", "parfumée"],
  ["gâteau", "m", "doré", "dorée"], ["assiette", "f", "rond", "ronde"],
  ["pantalon", "m", "court", "courte"], ["chemise", "f", "bleu", "bleue"],
  ["collier", "m", "brillant", "brillante"], ["bague", "f", "brillant", "brillante"],
];
const pluralOf = n => /[sxz]$/.test(n) ? n : n + (n.endsWith("eau") ? "x" : "s");
function article(seed, plural, female) {
  const group = plural ? ["des", "les", "mes", "ses", "nos", "ces"] :
    female ? ["une", "la", "ma", "sa", "notre", "cette"] : ["un", "le", "mon", "son", "notre", "ce"];
  return choose(group, seed);
}
function goods(seed) {
  const [base, gender, m, f] = choose(stock, seed);
  const female = gender === "f", plural = Math.floor(seed / stock.length) % 2 !== 0;
  const noun = plural ? pluralOf(base) : base;
  // « l’écharpe » / « mon écharpe » se lisent autrement. Pour cette ligne,
  // préférer le déterminant indéfini sans introduire l’élision.
  const det = article(base === "écharpe" || base === "assiette" ? 0 : Math.floor(seed / (stock.length * 2)), plural, female);
  const adj = (female ? f : m) + (plural ? "s" : "");
  const other = (female ? f : m) + (plural ? "" : "s");
  return { base, noun, det, adj, other, female, plural, m, f, phrase: det + " " + noun + " " + adj };
}
function grammar(q, seed, variant, written) {
  const { noun, adj, det, phrase, female, plural, other, m, base } = goods(seed);
  q.diagram = { tags:[[det,"déterminant"],[noun,"nom"],[adj,"adjectif"]] };
  if (q.skill === "agreement") {
    const prompt = {
      labels: `Au marché, complète l’étiquette « ${det} ${noun} … ». Accorde le mot « ${m} ».`,
      repair: `Luna a écrit « ${det} ${noun} ${other} ». Corrige seulement l’adjectif.`,
      transform: `Change le nombre de « ${plural ? female ? "une" : "un" : "des"} ${plural ? base : pluralOf(base)} ${other} ». Complète « ${det} ${noun} … » avec l’adjectif.`,
    };
    q.prompt = prompt[variant];
    const clue = `« ${noun} » est ${female ? "féminin" : "masculin"} ${plural ? "pluriel" : "singulier"}.`;
    respond(q, adj, [], "Regarde le genre et le nombre du nom.", `${clue} L’adjectif s’accorde avec lui. On lit « ${phrase} ».`, true);
    q.accepted = [phrase, noun + " " + adj];
    q.tolerant = "accents";
    return;
  }
  const lines = {
    noun: ["le nom", noun, [adj, det], "le mot qui désigne l’objet", "Noms"],
    determiner: ["le déterminant", det, [noun, adj], "le petit mot qui présente le nom", "Déterminants"],
    adjective: ["l’adjectif", adj, [noun, det], "le mot qui décrit l’objet", "Adjectifs"],
  };
  const [part, target, others, clue, bin] = lines[q.skill];
  if (variant === "intruder") {
    const decoys = {
      noun: ["rapide", "mince", "joyeux", "immense", "élégante", "minuscule"],
      determiner: ["lapin", "chemise", "fleur", "cartable", "bol", "ruban"],
      adjective: ["bouton", "bague", "bonnet", "flocon", "veste", "cahier"],
    }[q.skill];
    q.prompt = `Une étiquette a été rangée dans le mauvais tiroir. Retrouve ${part}.`;
    respond(q, target, shuffle(decoys, seed).slice(0, 3), `Cherche ${clue}.`, `Dans « ${phrase} », « ${target} » est ${part}.`);
  } else {
    q.prompt = variant === "classify" && !written ? `Dépose ${part} de « ${phrase} » dans sa boîte.` : `Sur l’étiquette « ${phrase} », recopie seulement ${part}.`;
    respond(q, target, others, `Cherche ${clue}.`, `« ${det} » présente le nom « ${noun} ». « ${adj} » le décrit. On cherchait « ${target} ».`, variant === "copy" || written);
    if (q.type === "input") q.tolerant = "accents";
    else classify(q, bin);
  }
}

const actors = [
  ["La marchande", "décore", "la vitrine", "elle"],
  ["Le marin", "répare", "son bateau", "il"],
  ["Les renards", "visitent", "la boutique", "ils"],
  ["Les abeilles", "butinent", "une fleur", "elles"],
  ["La boulangère", "prépare", "une brioche", "elle"],
  ["Le chat", "déroule", "la pelote", "il"],
  ["Les enfants", "ramassent", "des coquillages", "ils"],
  ["Les voisines", "partagent", "une galette", "elles"],
  ["La jardinière", "plante", "des tulipes", "elle"],
  ["Le pilote", "regarde", "la lune", "il"],
  ["Les lutins", "portent", "un panier", "ils"],
  ["Les souris", "grignotent", "du pain", "elles"],
  ["La tortue", "traverse", "la plage", "elle"],
  ["Le hibou", "surveille", "la forêt", "il"],
  ["Les robots", "rangent", "les jouets", "ils"],
  ["Les musiciennes", "cherchent", "le piano", "elles"],
  ["La fillette", "brosse", "son poney", "elle"],
  ["Le manchot", "pousse", "la luge", "il"],
  ["Les pirates", "cachent", "le trésor", "ils"],
  ["Les fées", "dessinent", "des étoiles", "elles"],
];
function clause(q, seed, variant, written) {
  const [subject, verb, object, pronoun] = choose(actors, seed);
  const phrase = `${subject} ${verb} ${object}.`;
  q.diagram = { tags:[[subject,"sujet"],[verb,"verbe"],[object,"complément"]] };
  if (q.skill === "sentence") {
    // « Des tulipes » devient « pas de tulipes », « des étoiles » devient « pas d’étoiles ».
    const negated = object.replace(/^(un|une|des|du) (?=[aàâeéèêiîoôuûy])/u,"d’").replace(/^(un|une|des|du) /,"de ");
    const [prompt, words] = {
      puzzle: ["Remets ces mots dans l’ordre pour raconter ce qui se passe.", phrase.split(" ")],
      negation: ["Forme une phrase qui dit le contraire avec « ne » et « pas ».", [subject, "ne", verb, "pas", negated + "."]],
      question: ["Construis la question qui commence par « Est-ce que ».", ["Est-ce", "que", subject.toLowerCase(), verb, object + " ?"]],
      groups: ["Remets ensemble le groupe sujet, le verbe et son complément.", [subject, verb, object + "."]],
    }[variant];
    if (variant === "negation") q.passage = phrase;
    q.type = "order";
    q.dimension = "manipulation";
    q.prompt = prompt;
    q.words = shuffle(words, seed);
    q.answer = words.join(" ");
    q.diagram = { line:words };
    if (q.words.join(" ") === q.answer) q.words.reverse();
    q.hint = variant === "negation" ? "Le verbe se glisse entre « ne » et « pas »." : "Cherche d’abord la majuscule, puis le groupe qui fait l’action.";
    q.why = `« ${subject} » fait l’action. Le verbe est « ${verb} ». La phrase complète est « ${q.answer} ».`;
    return;
  }
  if (q.skill === "pronoun") {
    q.diagram = { tags:[[subject,"groupe sujet"],[pronoun,"pronom"]] };
    if (variant === "detective") {
      q.passage = `Au village, la fête commence. ${cap(pronoun)} ${verb} ${object}.`;
      q.prompt = `Qui peut remplacer « ${cap(pronoun)} » dans la seconde phrase ?`;
      const candidates = actors.filter((a, i) => Math.floor(i / 4) === Math.floor((seed % actors.length) / 4)).map(a => a[0]);
      respond(q, subject, candidates, "Cherche le même genre et le même nombre.", `« ${cap(pronoun)} » peut désigner « ${subject.toLowerCase()} ». On obtient « ${phrase} ».`);
    } else {
      q.prompt = `« ${phrase} » Quel pronom pourrait remplacer « ${subject} » ?`;
      respond(q, pronoun, ["il", "elle", "ils", "elles"], "Cherche le genre et le nombre du sujet.", `On peut dire « ${cap(pronoun)} ${verb} ${object} ».`);
    }
    return;
  }
  const isVerb = q.skill === "verb", target = isVerb ? verb : subject;
  const part = isVerb ? "le verbe" : "le sujet complet";
  if (variant === "replace") {
    q.passage = phrase;
    q.prompt = isVerb ? `Dis la même phrase avec « ${cap(pronoun)} ». Recopie uniquement le verbe.` :
      `On peut aussi dire « ${cap(pronoun)} ${verb} ${object} ». Retrouve le sujet complet remplacé par « ${pronoun} ».`;
  } else q.prompt = `« ${phrase} » ${variant === "copy" || written ? "Recopie" : "Dépose"} ${part}.`;
  respond(q, target, [subject, verb, object], isVerb ? "Quel mot exprime l’action ?" : "Qui fait l’action ? Garde tous les mots du sujet.", `« ${subject} » fait l’action. Le verbe est « ${verb} ».`, variant !== "classify" || written);
  if (q.type === "input") q.tolerant = "accents";
  else classify(q, isVerb ? "Verbes" : "Sujets");
}

const verbs = [
  ["dessiner", "la lune"], ["visiter", "le phare"], ["planter", "des graines"],
  ["préparer", "le goûter"], ["trouver", "le trésor"], ["pousser", "la luge"],
  ["regarder", "la fusée"], ["fermer", "la boutique"], ["réparer", "le bateau"],
  ["compter", "les jouets"], ["décorer", "le sapin"], ["porter", "le panier"],
  ["gonfler", "le ballon"], ["laver", "les pommes"], ["chercher", "le chat"],
];
const tails = {
  etre: ["au village", "en vacances", "sur la lune", "près du moulin", "à la plage", "au marché", "chez Luna", "dans le jardin", "sur la piste", "à la fête", "au sommet", "en retard"],
  avoir: ["un vélo", "une luge", "faim", "une idée", "une fusée", "un panier", "un trésor", "un ballon", "un voilier", "un chat", "envie de lire", "une boussole"],
};
const tenses = { imparfait: "à l’imparfait", futur: "au futur", passe_compose: "au passé composé", irregular: "au présent" };
const irregular = [
  ["aller", "au village", ["vais","vas","va","allons","allez","vont"]],
  ["faire", "du vélo", ["fais","fais","fait","faisons","faites","font"]],
  ["dire", "bonjour", ["dis","dis","dit","disons","dites","disent"]],
  ["venir", "au marché", ["viens","viens","vient","venons","venez","viennent"]],
];
const future = ["ai", "as", "a", "ons", "ez", "ont"];
const past = ["ais", "ais", "ait", "ions", "iez", "aient"];
const have = ["ai", "as", "a", "avons", "avez", "ont"];
const be = ["suis", "es", "est", "sommes", "êtes", "sont"];
const er = ["e", "es", "e", "ons", "ez", "ent"];
const pronouns = ["Je", "Tu", "Il", "Nous", "Vous", "Ils"];
function conjugate(q, seed, variant, options) {
  const present = !tenses[q.skill], tense = tenses[q.skill] ?? "au présent";
  let i = seed % 6;
  if (present) {
    q.person = [0,1,2,3].includes(options.person) ? options.person : seed % 4;
    i = [0,1,2,5][q.person];
  } else if (q.skill === "imparfait" && options.tier === 0) i = seed % 3;
  const n = Math.floor(seed / (present ? 4 : 6));
  const [inf, tail, irregularForms] = q.skill === "irregular" ? choose(irregular, n) :
    q.skill === "imparfait" && options.tier===2 ? choose([["être","au village"],["avoir","un vélo"],["manger","une pomme"]],n) :
    tails[q.skill] ? [q.skill === "etre" ? "être" : "avoir", choose(tails[q.skill], n)] : choose(verbs, n);
  const stem = inf.slice(0, -2);
  const forms = irregularForms || (q.skill === "etre" ? be : q.skill === "avoir" ? have :
    q.skill === "futur" ? future.map(end => inf + end) :
    q.skill === "imparfait" ? imperfect(inf) :
    q.skill === "passe_compose" ? have.map(a => a + " " + stem + "é") : er.map(end => stem + end));
  q.diagram = { conjugation: {verb:inf+" "+tense, forms, row:i} };
  const name = choose(actors.filter(a => a[3] === (i === 2 ? "elle" : "ils")), Math.floor(n / 2))[0];
  const who = (k) => k === 0 && /^[aeéiou]/.test(forms[k]) ? "J’" : pronouns[k] + " ";
  const named = present && options.tier === 2 && (i === 2 || i === 5);
  const subject = named ? name + " " : who(i), answer = forms[i];
  const all = present ? [forms[0],forms[1],forms[2],forms[5]] : forms;
  const wrong = [...new Set(all)].filter(v => v !== answer);
  const choice = options.tier === 0 && present || options.ease || (!options.written && options.turn % (options.tier === 2 ? 6 : 3) === 0);
  const gap = subject + "… " + tail + ".";
  if (variant === "transform") {
    const ref = q.skill === "imparfait" && options.tier === 0 ? (i === 2 ? 0 : 2) : i === 5 ? 2 : 5;
    q.passage = who(ref) + forms[ref] + " " + tail + ".";
    q.prompt = `Change le sujet et garde le verbe ${tense}. ${gap}`;
  } else if (variant === "repair") {
    q.passage = subject + choose(wrong, n) + " " + tail + ".";
    q.prompt = `Luna s’est trompée. Corrige seulement le verbe « ${inf} » ${tense}.`;
  } else {
    q.prompt = `Complète le message avec « ${inf} » ${tense}. « ${gap} »`;
  }
  const cue = named ? `« ${name} » peut être remplacé par « ${i === 2 ? "elle" : "ils"} ».` : "Regarde le sujet et le temps demandé.";
  const detail = q.skill === "passe_compose" ? "Cherche les deux mots du verbe." : "Pense aux lettres qu’on n’entend pas.";
  const how = q.skill === "passe_compose" ? `On écrit « ${have[i]} » puis le participe « ${stem}é ».` :
    tails[q.skill] || irregularForms ? `Le verbe « ${inf} » prend la forme « ${answer} ».` :
    `La terminaison est « ${q.skill === "imparfait" ? past[i] : q.skill === "futur" ? future[i] : er[i]} ».`;
  respond(q, answer, shuffle(wrong, seed).slice(0, options.tier === 0 ? 1 : 2), cue + " " + detail,
    `${how} On obtient « ${subject}${answer} ${tail}. »`, !choice);
  if (!choice) {
    q.accepted = [subject + answer];
    if (named) q.accepted.push((i === 2 ? "elle " : "ils ") + answer);
    if (present && options.tier === 2) q.dimension = "transfer";
  }
}

const names = ["Milo", "Zoé", "Alma", "Nora", "Jules", "Tao", "Rose", "Sami", "Léo", "Anna"];
const adventures = [
  ["au marché", "des pommes", "la pesée", "les paniers"],
  ["à la plage", "des coquillages", "la baignade", "les parasols"],
  ["au port", "des cordes", "la traversée", "les voiliers"],
  ["à la montagne", "des skis", "la descente", "les pistes"],
  ["au jardin", "des graines", "la récolte", "les arrosoirs"],
  ["à l’école", "des crayons", "la récréation", "les cahiers"],
  ["à la ferme", "des œufs", "la traite", "les tracteurs"],
  ["à la piscine", "des bouées", "la leçon de natation", "les plongeoirs"],
];
const riddles = [
  ["phare", "bateau", "soleil", "Je suis une tour au bord de la mer. La nuit, ma lumière guide les marins.", "Une tour qui éclaire la mer est un phare."],
  ["ruche", "fleur", "pomme", "Les abeilles entrent et sortent de chez moi. Elles y gardent leur miel.", "La maison des abeilles est la ruche."],
  ["boulangerie", "jardinerie", "librairie", "Derrière la vitre, je vois des baguettes et des croissants. Une odeur de pain chaud me donne faim.", "Le pain et les croissants se vendent à la boulangerie."],
  ["neige", "pluie", "glace", "Je tombe du ciel en flocons. On peut me rouler en boules pour faire un bonhomme.", "Les flocons sont des petits morceaux de neige."],
  ["livre", "crayon", "sac", "J’ai une couverture et beaucoup de pages. On me lit du début à la fin.", "Une couverture et des pages forment un livre."],
  ["clé", "serrure", "poignée", "Je tiens dans la poche. Glisse-moi dans la serrure et tourne-moi pour ouvrir le coffre.", "La clé entre dans la serrure."],
  ["luge", "pelle", "boule", "Assieds-toi sur moi. Je glisse sur la neige, et une ficelle permet de me tirer.", "La luge sert à glisser assis sur la neige."],
  ["bateau", "phare", "vélo", "J’ai une coque et une voile. Quand le vent souffle, je file sur les vagues.", "Une coque et une voile permettent au bateau d’avancer."],
  ["fusée", "lune", "planète", "Je décolle dans un grand bruit. Je transporte des astronautes dans l’espace.", "On voyage dans l’espace à bord d’une fusée."],
  ["étoile", "lune", "nuage", "Dans le ciel de nuit, je scintille. Je fais partie d’une constellation.", "Une constellation est un groupe d’étoiles."],
];
function reading(q, seed, variant, options) {
  const [a,b,c] = shuffle(names, seed);
  const [first,second,third] = shuffle([a,b,c], seed+31);
  const [where, items, event, props] = choose(adventures, seed);
  const choice = q.skill === "clues" || options.ease || options.tier === 0 || (options.tier < 2 && !options.written && options.turn % 3 === 0);
  let answer, rivals, hint, why;
  if (variant === "riddle") {
    const [key, x, y, text, solution] = choose(riddles, seed);
    q.passage = text;
    q.prompt = `${key === "boulangerie" ? "Devant quelle boutique suis-je ?" : "Qui suis-je ?"} ${choice ? "" : "Écris un mot."}`.trim();
    answer = key;
    rivals = [x,y];
    hint = "Cherche ce qui va avec les deux indices.";
    why = solution;
    if (key === "fusée") q.accepted = ["navette spatiale", "navette"];
    if (key === "clé") q.accepted = ["clef"];
    if (key === "bateau") q.accepted = ["voilier", "navire"];
  } else {
    rivals = [a,b,c];
    if (variant === "detective") {
      const [x,y] = choose([["un sac","une casquette"],["une veste","un bonnet"],["une écharpe","un sac"],["une montre","une bague"]], Math.floor(seed/2));
      q.passage = `${first}, ${second} et ${third} vont ${where}. ${a} et ${c} portent ${x}. ${c} et ${b} portent ${y}, mais pas ${a}.`;
      q.diagram = {tags:[[a,x],[c,x+" et "+y],[b,y]]};
      const both = seed % 2 === 0;
      q.prompt = both ? `Qui porte ${x} et ${y} ? Donne son prénom.` : `Qui porte ${x} sans ${y.split(" ")[1]} ? Donne son prénom.`;
      answer = both ? c : a;
      hint = `Cherche les deux enfants qui ont ${x}. Regarde ensuite le deuxième indice.`;
      why = `${a} et ${c} ont ${x}. Parmi ces deux enfants, ${c} porte aussi ${y}. La réponse est ${answer}.`;
    } else if (variant === "sequence") {
      q.passage = choose([
        `${a} va ${where} avant ${b}. ${c} y va après ${b}.`,
        `${c} va ${where} après ${b}. ${a} y va avant ${b}.`,
        `${b} va ${where} avant ${c}, mais après ${a}.`,
        `${a} part ${where}. Puis c’est le tour de ${b}. Enfin, ${c} part aussi.`,
      ],Math.floor(seed/3));
      q.diagram = {line:rivals};
      const pos = seed % 3;
      q.prompt = ["Qui y va en premier ?", "Qui passe entre les deux autres ?", "Qui y va en dernier ?"][pos] + " Donne son prénom.";
      answer = rivals[pos];
      hint = "Dessine une flèche pour aller du premier au dernier.";
      why = `Dans l’ordre, on trouve ${a}, puis ${b}, puis ${c}.`;
    } else {
      q.passage = `Après ${event}, ${first} retrouve ${second} et ${third} près des ${props.slice(4)}. ${a} donne ${items} à ${b}. Puis ${b} donne tout à ${c}.`;
      q.diagram = {line:rivals};
      const last = Math.floor(seed / adventures.length) % 2 === 0;
      q.prompt = (last ? `Qui a ${items} à la fin ?` : `Qui reçoit ${items} en premier ?`) + " Donne son prénom.";
      answer = last ? c : b;
      hint = "Suis les objets en traçant des flèches entre les prénoms.";
      why = `Les objets passent de ${a} à ${b}, puis de ${b} à ${c}. On cherche ${answer}.`;
    }
  }
  respond(q, answer, rivals, hint, why, !choice);
  if (!choice) { q.loose = true; q.tolerant = "accents"; }
}

const professions = [
  ["boulanger", "boulangère"], ["jardinier", "jardinière"], ["marchand", "marchande"],
  ["voisin", "voisine"], ["pâtissier", "pâtissière"], ["berger", "bergère"],
  ["chat", "chatte"], ["lapin", "lapine"], ["lion", "lionne"], ["ours", "ourse"],
  ["danseur", "danseuse"], ["nageur", "nageuse"], ["chanteur", "chanteuse"],
  ["musicien", "musicienne"], ["magicien", "magicienne"], ["chien", "chienne"],
  ["cousin", "cousine"], ["vendeur", "vendeuse"], ["cuisinier", "cuisinière"], ["ami", "amie"],
];
const nouns = [...stock.map(row=>row[0]), "cadeau", "bateau", "tapis", "nez", "souris", "oiseau", "noix", "bras", "prix"];
const nounsAl = ["animal","cheval","journal","bocal","hôpital","canal","signal","chacal","bal","festival","régal","carnaval"];
const alExceptions = new Set(["chacal","bal","festival","régal","carnaval"]);
function spellingTask(q, seed, variant, write) {
  const female = q.skill === "gender", al = q.skill === "plural_al";
  const item = choose(al ? nounsAl : nouns, seed);
  const [base, target] = female ? choose(professions, seed) : [item, al && !alExceptions.has(item) ? item.slice(0,-2)+"aux" : pluralOf(item)];
  q.diagram = { tags:[[base,female?"masculin":"singulier"],[target,female?"féminin":"pluriel"]] };
  const det = female ? "une" : "des", topic = female ? "féminin" : "pluriel";
  const feminineBase = stock.some(row=>row[0] === base && row[1] === "f") || ["souris","noix"].includes(base);
  const article = !female && feminineBase ? "une" : "un";
  const fake = female ? [base, base + "e", base + "s"] : [base, base + "s", al ? base.slice(0,-2)+"aux" : base + "x"];
  const wrong = [...new Set(fake)].filter(w => w !== target);
  q.prompt = {
    labels: `L’étiquette de la boutique doit être au ${topic}. Complète « ${det} … » avec le mot « ${base} » transformé.`,
    repair: `Dans le carnet, « ${det} ${wrong[0]} » est mal écrit. Corrige seulement le nom « ${base} » au ${topic}.`,
    transform: `Passe de « ${article} ${base} » à « ${det} … ». Donne le nom au ${topic}.`,
  }[variant];
  const rule = female ? "Regarde comment la fin du nom change au féminin." :
    al ? target.endsWith("aux") ? "La fin « al » devient « aux »." : "Ce mot garde « al » et prend un s." :
    /[sxz]$/.test(base) ? "Ce nom finit déjà par s, x ou z. Il ne change pas au pluriel." :
    base.endsWith("eau") ? "Au pluriel, les noms en « eau » prennent un x." : "On ajoute un s à la fin de ce nom.";
  respond(q, target, wrong, female ? "Prononce le mot avec « une »." : "Observe les dernières lettres du nom.",
    `${rule} On passe de « ${article} ${base} » à « ${det} ${target} ».`, write);
  if (write) {
    q.accepted = [det + " " + target, (!female ? "les " : /^[ao]/.test(target) ? "l’" : "la ") + target];
    q.tolerant = "accents";
  }
}
const relations = [
  ["Le marin est …", "heureux", "content", "triste"],
  ["Le renard est …", "rapide", "vif", "lent"],
  ["Le coffre est …", "énorme", "immense", "minuscule"],
  ["Le pré est …", "grand", "vaste", "petit"],
  ["Le travail est …", "facile", "simple", "difficile"],
  ["Le dragon est …", "courageux", "brave", "peureux"],
  ["Le panier est …", "plein", "rempli", "vide"],
  ["Le spectacle est …", "court", "bref", "long"],
  ["Le goûter est …", "délicieux", "savoureux", "mauvais"],
  ["Le chat est …", "calme", "tranquille", "agité"],
  ["Le lutin est …", "gentil", "aimable", "méchant"],
  ["Le château est …", "vieux", "ancien", "neuf"],
];
function vocabulary(q, seed, variant) {
  const [frame,a,b,c] = choose(relations, seed);
  const reverse = q.skill === "antonyms";
  const source = Math.floor(seed / relations.length) % 2 ? a : b;
  const target = reverse ? c : source === a ? b : a;
  const same = "presque la même idée", opposite = "l’idée contraire";
  if (variant === "intruder") {
    const relation = reverse ? "des contraires" : "des synonymes";
    const good = reverse ? [a, c] : [a, b];
    const other = choose(relations, seed + 3);
    const distractors = reverse ? [[a,b], [other[1],other[2]]] : [[a,c], [other[1],other[3]]];
    const pair = words => words.join(" et ");
    q.prompt = `Luna trie les cartes par deux. Quelle paire contient ${relation} ?`;
    respond(q, pair(good), distractors.map(pair), "Essaie chaque mot dans une phrase.", `« ${good[0]} » et « ${good[1]} » expriment ${reverse ? opposite : same}.`);
  } else {
    q.passage = frame.replace("…", source) + ".";
    q.prompt = `Remplace « ${source} » pour exprimer ${reverse ? opposite : same}.`;
    respond(q, target, [reverse ? (source === a ? b : a) : c, "violet"], "Essaie chaque proposition à la place du mot.", `« ${source} » et « ${target} » expriment ${reverse ? opposite : same}.`);
  }
}
const pairs = [
  ["a","à","avait","a trouvé un coquillage","va à la plage"],
  ["est","et","était","est près du phare","lave le bateau et la voile"],
  ["ont","on","avaient","ont préparé une tarte","on regarde le ciel"],
  ["sont","son","étaient","sont dans le jardin","range son panier"],
];
function spellingSound(q, seed, variant) {
  const [verb,other,test,left,right] = choose(pairs, seed);
  const name = choose(names, Math.floor(seed / 8)), mustVerb = Math.floor(seed / 4) % 2 === 0;
  const prefix = mustVerb && ["ont","sont"].includes(verb) ? name + " et Luna " : !mustVerb && other === "on" ? "Ce soir, " : name + " ";
  const line = mustVerb ? left : right, target = mustVerb ? verb : other, wrong = mustVerb ? other : verb;
  const lineWith = word => prefix + line.split(" ").map(w=>w===target?word:w).join(" ") + ".";
  q.prompt = variant === "repair" ? `Luna a confondu deux mots. Corrige celui entre crochets. « ${lineWith("[" + wrong + "]")} »` : `Retrouve le mot effacé du message. « ${lineWith("…")} »`;
  q.diagram = {tags:[[lineWith(test),mustVerb?"Ça marche":"Ça ne marche pas"],[target,"mot à écrire"]]};
  respond(q, target, [wrong], `Essaie de mettre « ${test} » à la place du mot.`,
    `Le remplacement par « ${test} » ${mustVerb ? "fonctionne" : "ne fonctionne pas"}. On écrit « ${lineWith(target)} ».`, variant === "repair");
}
const shelves = [
  ["abricot","banane","cerise","datte"],["bague","bonnet","botte","boucle"],
  ["cabane","cadeau","camion","canard"],["fée","feuille","fleur","forêt"],
  ["galet","gâteau","glace","grotte"],["lapin","lion","livre","lune"],
  ["maison","manteau","moulin","mouton"],["panda","panier","parasol","perle"],
  ["rat","renard","robe","ruban"],["sac","singe","soleil","souris"],
  ["table","tapis","tasse","tente"],["valise","vélo","veste","voile"],
];
function alphabet(q, seed, variant, write) {
  const words = choose(shelves, seed), index = Math.floor(seed / shelves.length) % 2 + 1;
  q.diagram = {line:words};
  const answer = words[index];
  if (variant === "missing") {
    q.prompt = `Quel mot manque sur cette étagère rangée par ordre alphabétique ? ${words.map((w,i)=>i===index?"…":w).join(" · ")}`;
    const other = shelves.flat().filter(x => x.localeCompare(words[0], "fr") < 0 || x.localeCompare(words[3], "fr") > 0);
    respond(q, answer, shuffle(other,seed).slice(0,2), "Compare les mots avant et après le trou.", `Dans l’ordre, on lit « ${words.join(", ")} ».`);
  } else {
    const shuffled = shuffle(words,seed);
    if (shuffled.join() === words.join()) shuffled.reverse();
    q.passage = shuffled.join(" · ");
    q.prompt = `Range ces mots comme dans le dictionnaire. Quel mot sera en ${index === 1 ? "deuxième" : "troisième"} position ?`;
    respond(q, answer, words, "Compare les lettres une à une, de gauche à droite.", `Dans l’ordre, on lit « ${words.join(", ")} ».`, write);
    if (write) q.tolerant = "accents";
  }
}

// Des exemples lus à haute voix peuvent aussi être résolus avec les mots affichés.
const phonemes=[
  ["ou","mouton","bouche","poule"],["on","ballon","pont","melon"],["in","lapin","matin","chemin"],
  ["oi","poire","toit","étoile"],["ch","chat","chou","chaise"],["é","vélo","bébé","fusée"],
  ["an","ruban","gant","volant"],["au","bateau","chapeau","cadeau"],["ai","lait","balai","craie"]
];
const families=[
  ["lait","laitier","laiterie"],["jardin","jardinage","jardinier"],["danse","danser","danseuse"],
  ["pêche","pêcher","pêcheur"],["dent","dentiste","dentifrice"],["chant","chanteur","chanter"],
  ["neige","neiger","enneigé"],["fleur","fleuriste","fleurir"],["glace","glacier","glacé"]
];
const beats=["ba-teau","pa-pa","cha-peau","do-mi-no","ca-na-pé","pé-da-lo","vé-lo","pa-ra-sol","bi-jou","ta-pis","ca-ra-mel","cho-co-lat"];

const things=["vélo","poney","livre","panier","ballon","bateau","chat","robot"];
function wordLab(q,seed,v){
  const n=seed%8;
  if(q.skill==="syllables"){
    const parts=choose(beats,seed).split("-"), i=Math.floor(seed/beats.length)%parts.length;
    q.diagram={line:parts};
    const word=parts.join("");
    if(v==="echo"){
      q.prompt=`Dis « ${word} » en frappant dans tes mains. Combien de syllabes entends-tu ?`;
      respond(q,String(parts.length),["1","2","3","4"],"Frappe une fois pour chaque morceau entendu.",`On entend ${parts.join(" · ")}, soit ${parts.length} syllabes.`);
    }else{
      q.prompt=`Quel morceau manque pour écrire « ${word} » ? ${parts.map((p,j)=>j===i?"…":p).join(" · ")}`;
      respond(q,parts[i],["tu","li","sa"],"Redis le mot doucement.",`Le mot se construit ainsi · ${parts.join(" · ")}.`);
    }
  }else if(q.skill==="word_family"){
    const [root,a,b]=choose(families,seed), other=choose(families,seed+1)[1];
    q.diagram={line:[root,a,b]};
    const odd=v==="intruder";
    q.prompt=odd?`Quel mot ne fait pas partie de la famille de « ${root} » ?`:`Retrouve un mot de la famille de « ${root} ».`;
    respond(q,odd?other:b,odd?[a,b]:[other,choose(families,seed+2)[2]],"Cherche une partie commune et un lien de sens.",`« ${root} », « ${a} » et « ${b} » sont de la même famille.`);
  }else if(q.skill==="sounds"){
    const [sound,a,b,c]=choose(phonemes,seed), odd=v==="intruder";
    // Choisir des mots dont les sons ne se recouvrent pas.
    const extras=[["vélo","lapin"],["fusée","lapin"],["bateau","poire"],["chat","matin"],["vélo","ballon"],["chat","pont"],["matin","fusée"],["poire","lapin"],["chat","mouton"]][seed%phonemes.length];
    q.prompt=odd?`Quel mot n’a pas le son « ${sound} » de « ${a} » ?`:`Où entends-tu le son « ${sound} » de « ${a} » ?`;
    respond(q,odd?extras[0]:b,odd?[b,c]:extras,"Prononce chaque mot à voix basse.",`On entend le son de « ${a} » dans « ${b} » et « ${c} ».`);
  }else if(q.skill==="noun_types"){
    const proper=v==="detective", name=names[n], thing=things[n];
    q.passage=`Au marché, ${name} cherche un ${thing}.`;
    q.prompt=proper?"Retrouve le nom propre dans ce message.":"Trouve le nom commun placé après « un ».";
    respond(q,proper?name:thing,[proper?thing:name,"cherche"],"Le nom propre désigne ici une personne précise.",`« ${name} » est un prénom. « ${thing} » est un nom commun.`);
    if(!proper)classify(q,"Nom commun");
  }else{
    const phrase=`${names[n]} cherche son ${things[n]}`, kind=Math.floor(seed/8)%3;
    if(v==="intent"){
      q.passage=[`Est-ce que ${phrase} ?`,`${phrase}.`,`${names[n]}, cherche ton ${things[n]} !`][kind];
      q.prompt="Que fait cette phrase ?";
      const intents=["Elle pose une question","Elle donne une information","Elle donne un ordre"];
      const why=["On demande une réponse. C’est une question.","On raconte ce que fait le personnage.","On demande au personnage de chercher quelque chose."];
      respond(q,intents[kind],intents,"Cherche si on attend une réponse, un geste ou si on raconte quelque chose.",why[kind]);
    }else{
      q.prompt=`Transforme « ${phrase}. » en question.`;
      respond(q,`Est-ce que ${phrase} ?`,[`${phrase}.`,`Bravo, ${names[n]} !`],"Une question peut commencer par « Est-ce que ».", "La question demande une réponse et se termine par un point d’interrogation.");
    }
  }
}

export function frenchVariant(id, seed, options = {}, variant) {
  if (!Object.hasOwn(frenchFormats, id) || !frenchFormats[id].includes(variant)) return null;
  seed >>>= 0;
  const { tier = 1, turn = 0, ease = false, written = false } = options;
  const write = !ease && (written || turn % 3 !== 0);
  const q = { skill:id, tier, variant, options:[], visual:"", audio:"", lang:"fr-FR" };
  switch (id) {
    case "noun": case "adjective": case "determiner": case "agreement":
      grammar(q, seed, variant, written && !ease);
      break;
    case "subject": case "verb": case "pronoun": case "sentence":
      clause(q, seed, variant, written && !ease);
      break;
    case "reading": case "clues":
      reading(q, seed, variant, {tier, turn, ease, written});
      break;
    case "sentence_types": case "noun_types": case "sounds": case "syllables": case "word_family":
      wordLab(q,seed,variant);break;
    case "gender": case "plural": case "plural_al":
      spellingTask(q, seed, variant, write || variant === "repair");
      break;
    case "synonyms": case "antonyms":
      vocabulary(q, seed, variant);
      break;
    case "alphabet":
      alphabet(q, seed, variant, write);
      break;
    case "homophones":
      spellingSound(q, seed, variant);
      break;
    default:
      conjugate(q, seed, variant, {tier, turn, ease, written, person:options.person});
  }
  if (q.type === "choice") q.options = shuffle(q.options, seed);
  if (q.type === "sortword") q.words = shuffle(q.words, seed);
  if (ease) { q.eased = true; q.support = true; }
  q.fingerprint = [id, q.passage || "", q.prompt, q.answer].join(":");
  return q;
}
