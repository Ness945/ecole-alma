import { extraDemos } from "./expansion.js";
export const subjects = [
  {
    name: "Mathématiques",
    title: "L’atelier des nombres",
    icon: "🔢",
    className: "math",
    text: "Compter, calculer et résoudre des énigmes.",
  },
  {
    name: "Français",
    title: "La bibliothèque magique",
    icon: "📚",
    className: "french",
    text: "Lire, jouer avec les mots et écrire.",
  },
  {
    name: "Questionner le monde",
    title: "Le jardin des découvertes",
    icon: "🌍",
    className: "discover-world",
    text: "Observer le vivant, le temps et les saisons.",
  },
  {
    name: "Anglais",
    title: "L’île aux nouveaux mots",
    icon: "🎧",
    className: "english",
    text: "Écouter et découvrir les mots anglais.",
  },
  {
    name: "Vivre ensemble",
    title: "La place du respect",
    icon: "🤝",
    className: "emc",
    text: "Règles, respect, émotions et sécurité.",
  },
];
// Une addition et sa soustraction inverse illustrent les mêmes groupements.
const calculations = {
  1: {
    parts: [24, 13],
    add: "4 + 3 font 7 unités. 2 dizaines et 1 dizaine font 3 dizaines.",
    subtract: "J’enlève 3 unités sur 7, il en reste 4. J’enlève 1 dizaine sur 3, il en reste 2.",
  },
  5: {
    parts: [8, 7],
    add: "Je prends 2 dans le 7 pour arriver à 10. Il reste 5 à ajouter. 10 + 5 = 15.",
    subtract: "J’enlève 5 pour arriver à 10. Il reste 2 à enlever. 10 − 2 = 8.",
  },
  6: {
    parts: [27, 6],
    add: "Je prends 3 dans le 6 pour arriver à 30. Il reste 3 à ajouter. 30 + 3 = 33.",
    subtract: "J’enlève 3 pour arriver à 30. Il reste 3 à enlever. 30 − 3 = 27.",
  },
  2: {
    parts: [38, 24],
    add: "8 + 4 font 12 unités. Je garde 2 unités et je reporte 1 dizaine. Avec la retenue, j’ai 3 + 2 + 1 = 6 dizaines.",
    subtract: "Pour enlever 4 unités, j’échange 1 dizaine contre 10 unités. Il me reste 5 dizaines et 12 unités. 12 − 4 = 8 unités et 5 − 2 = 3 dizaines.",
  },
  3: {
    parts: [324, 153],
    add: "4 + 3 font 7 unités. 2 + 5 font 7 dizaines. 3 + 1 font 4 centaines.",
    subtract: "7 − 3 font 4 unités. 7 − 5 font 2 dizaines. 4 − 1 font 3 centaines.",
  },
  4: {
    parts: [268, 157],
    add: "8 + 7 font 15 unités. Je garde 5 unités et je reporte 1 dizaine. 6 + 5 + 1 font 12 dizaines. Je garde 2 dizaines et je reporte 1 centaine. 2 + 1 + 1 font 4 centaines.",
    subtract: "J’échange 1 dizaine pour avoir 15 unités. 15 − 7 = 8. Il reste 1 dizaine. J’échange 1 centaine pour avoir 11 dizaines. 11 − 5 = 6. Il reste 3 centaines et j’en enlève 1.",
  },
};

export function lessonIntro(id, tier = 0) {
  if (!Object.hasOwn(calculations, tier)) return "";
  if (id === "problem")
    return "Imagine la scène. Luna réunit deux groupes de graines ou elle en donne une partie ? Choisis ton calcul avant de regarder la réponse.";
  if (id !== "addition" && id !== "subtract") return "";
  if (tier > 4)
    return id === "addition"
      ? "Avance d’abord jusqu’à la dizaine, puis ajoute ce qui reste."
      : "Recule d’abord jusqu’à la dizaine, puis enlève ce qui reste.";
  const start = tier < 3
    ? "Commence par les unités, puis passe aux dizaines."
    : "Commence par les unités, puis passe aux dizaines et enfin aux centaines.";
  if (tier === 1 || tier === 3) return start;
  return start + (id === "addition"
    ? " Dès que tu as un groupe de dix, reporte-le dans la colonne de gauche."
    : " S’il te manque des unités, échange une dizaine contre dix unités.");
}

function calculationActivity(id, step, tier) {
  const example = calculations[tier];
  const [a, b] = example.parts;
  const problem = id === "problem";
  const subtract = id === "subtract" || (problem && tier % 2 === 0);
  const from = subtract ? a + b : a;
  const result = subtract ? a : a + b;
  const story = subtract
    ? `Luna a ${from} graines. Elle en donne ${b} au dragon. Combien lui en reste-t-il ?`
    : `Luna a ${from} graines. Le dragon lui en offre ${b}. Combien en a-t-elle en tout ?`;
  const operation = subtract ? "Luna en donne, je soustrais." : "Luna en reçoit, j’additionne.";
  return `<div class="lesson-play"><p class="eyebrow">${problem ? "🌱 Les graines de Luna" : "À toi de calculer"}</p>
    ${problem ? `<p>${story}</p>` : ""}
    ${problem && step ? `<p>${operation}</p>` : ""}
    ${!problem || step ? `<p class="math-formula">${from} ${subtract ? "−" : "+"} ${b} = ${step ? result : "?"}</p>` : ""}
    ${step ? `<p>${subtract ? example.subtract : example.add}</p>` : ""}
    ${problem && step ? `<p><strong>Luna a maintenant ${result} graines.</strong></p>` : ""}
    <button data-action="lesson-step" class="primary">${step ? "Recommencer" : "Voir le calcul de Luna"}</button></div>`;
}

export function lessonActivity(id, step = 0, tier = 0) {
  if (id === "multiplication") {
    const n = Math.min(3, step + 1);
    return `<div class="lesson-play"><p class="eyebrow">Le goûter des petits dragons</p><div class="basket-row">${Array(n).fill('<div class="apple-basket"><span>🍎 🍎</span><small>2 pommes</small></div>').join("")}</div><p class="math-formula">${Array(n).fill("2").join(" + ")} = ${n * 2}</p><p>${n} panier${n > 1 ? "s" : ""} de 2 pommes, c’est <strong>${n} × 2 = ${n * 2}</strong>.</p><button data-action="lesson-step" class="primary">${n === 3 ? "Recommencer avec un panier" : "Ajouter un panier de 2 pommes"}</button><p class="sub">Chaque panier contient la même quantité. On compte tous les groupes.</p></div>`;
  }
  if (["noun", "determiner", "adjective", "agreement"].includes(id)) {
    const word =
      id === "noun" ? "dragon" : id === "determiner" ? "le" : "petit";
    return `<div class="lesson-play"><p class="eyebrow">Les mots ont chacun leur rôle</p><div class="grammar-dragon">🐉</div><div class="grammar-words">${["le", "petit", "dragon"].map((w) => `<button data-action="lesson-token" data-word="${w}" class="${step && w === word ? "revealed" : ""}">${w}</button>`).join("")}</div><p>${step ? `<strong>${word}</strong> ${id === "noun" ? "nomme l’animal : c’est le nom." : id === "determiner" ? "présente le nom dragon : c’est le déterminant." : "donne une précision sur le dragon : c’est l’adjectif."}` : `Touche ${id === "noun" ? "le mot qui nomme l’animal" : id === "determiner" ? "le petit mot qui présente le nom" : "le mot qui nous dit comment est le dragon"}.`}</p>${id === "agreement" ? "<p>Au pluriel : <strong>les petits dragons</strong>. Les trois mots changent ensemble.</p>" : ""}<p class="sub">C’est un essai accompagné, sans note ni récompense.</p></div>`;
  }
  if (id === "number")
    return `<div class="lesson-play"><p class="eyebrow">Le coffre des dizaines</p><div class="ten-bars">${Array(
      step + 1,
    )
      .fill(
        '<div class="ten-bar">' + Array(10).fill("<i></i>").join("") + "</div>",
      )
      .join(
        "",
      )}<div class="loose-cubes"><i></i><i></i><i></i></div></div><p class="math-formula">${step + 1} dizaine${step ? "s" : ""} + 3 unités = ${(step + 1) * 10 + 3}</p><button data-action="lesson-step" class="primary">${step === 2 ? "Revenir à une dizaine" : "Ajouter une dizaine"}</button><p class="sub">Une barre représente toujours dix petits cubes.</p></div>`;
  if (["addition", "subtract", "problem"].includes(id)) {
    if (Object.hasOwn(calculations, tier)) return calculationActivity(id, step, tier);
    const subtract = id !== "addition";
    return `<div class="lesson-play"><p class="eyebrow">Les provisions de Luna</p><div class="lesson-objects">${"🍎 ".repeat(step ? (subtract ? 3 : 5) : subtract ? 5 : 3)}</div><p class="math-formula">${step ? (subtract ? "5 − 2 = 3" : "3 + 2 = 5") : subtract ? "5 pommes" : "3 pommes"}</p><button data-action="lesson-step" class="primary">${step ? "Recommencer" : subtract ? "Donner deux pommes au dragon" : "Recevoir deux pommes"}</button><p>${subtract ? "Quand on en donne, il en reste moins." : "Quand on réunit les deux groupes, il y en a davantage."}</p></div>`;
  }
  const demos = {
    sentence: [
      "🦊 📖",
      "Le renard lit.",
      "Une majuscule au début. Un point à la fin.",
    ],
    reading: [
      "🧚 🌷",
      "La fée pose une fleur près du pont.",
      "Que pose la fée ? Une fleur. On retrouve cette information dans le texte.",
    ],
    living: [
      "🌳 🪨",
      "Un arbre et une pierre.",
      "L’arbre grandit et se nourrit : il est vivant. La pierre n’est pas vivante.",
    ],
    seasons: [
      "🌸 printemps → ☀️ été → 🍂 automne → ❄️ hiver → 🌸 …",
      "Quatre saisons qui tournent en rond",
      "Le printemps, les fleurs. L’été, la plage. L’automne, les feuilles qui tombent. L’hiver, le froid. Après l’hiver, le printemps revient : le cycle recommence. Pour écrire : prin-temps, é-té, au-tomne, hi-ver.",
    ],
    colors: [
      "🔴 🔵 🟢 🟡 ⚫ ⚪ 🟣 🟤",
      "Red · blue · green · yellow · black · white · purple · brown",
      "Rouge · bleu · vert · jaune · noir · blanc · violet · marron. Et aussi : pink, rose ; grey, gris ; orange, orange.",
    ],
    animals: [
      "🐱 🐶 🐰 🐦 🐟 🐴 🐮 🦆",
      "Cat · dog · rabbit · bird · fish · horse · cow · duck",
      "Chat · chien · lapin · oiseau · poisson · cheval · vache · canard. Et aussi : mouse, souris ; frog, grenouille ; bear, ours ; crab, crabe.",
    ],
  };
  const d = demos[id] || extraDemos[id];
  if (!d) throw Error("Leçon manquante : " + id);
  return `<div class="lesson-play"><div class="lesson-objects">${d[0]}</div><h3>${d[1]}</h3>${step ? `<p>${d[2]}</p>` : '<button data-action="lesson-step" class="primary">Luna, montre-moi !</button>'}${["colors", "animals", "english_numbers"].includes(id) ? `<button data-action="lesson-english" class="quiet">🔊 Écouter les mots anglais</button>` : ""}</div>`;
}
