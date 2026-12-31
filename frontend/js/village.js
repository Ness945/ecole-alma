// La réussite d’un exercice compte aussi hors du village.
import { skills } from "./content.js";
export const places = [
  [
    "addition",
    "🥐",
    "Boulangerie",
    "Mila",
    "Prépare mes paniers de croissants.",
  ],
  [
    "reading",
    "📚",
    "Bibliothèque",
    "Nino",
    "Retrouve les indices de mon enquête.",
  ],
  [
    "present_er",
    "🐉",
    "École de magie",
    "Plume",
    "Complète mes formules au présent.",
  ],
  ["money", "🛒", "Supermarché", "Lili", "Prépare la somme exacte."],
  ["mass_cap", "🧁", "Pâtisserie", "Pomme", "Pèse les ingrédients du gâteau."],
  [
    "hundreds",
    "🚂",
    "Gare des nombres",
    "Hugo",
    "Remplis les wagons du train.",
  ],
  ["clock", "🕰️", "Horloge magique", "Tic", "Règle les aiguilles."],
  [
    "sentence",
    "🧩",
    "Atelier des phrases",
    "Rose",
    "Remets les mots en ordre.",
  ],
  [
    "multiplication",
    "🎈",
    "Fête des ballons",
    "Pico",
    "Touche le ballon qui donne le bon résultat.",
  ],
];
export const levels = [3, 8, 16];
export const friends = ["Dragon", "Licorne", "Renard"];
export const friendName = (v) => v.name || ["Prune", "Étoile", "Roux"][v.friend];
export const colors = ["#9f72db", "#319c90", "#db6486", "#d47936"];
export const seasons = [
  ["Noël", "🎄"],
  ["Pâques", "🐣"],
  ["Été", "🌞"],
  ["Halloween", "🎃"],
];
export const season = (month = new Date().getMonth()) =>
  Math.floor(((month + 1) % 12) / 3);
export const numberIn = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;
export function validVillage(v) {
  if (v === undefined) return true;
  return (
    !!v &&
    typeof v === "object" &&
    !Array.isArray(v) &&
    numberIn(v.xp, 1e8) &&
    numberIn(v.friend, 2) &&
    numberIn(v.color, 3) &&
    typeof v.name === "string" &&
    v.name.length <= 20 &&
    Array.isArray(v.towns) &&
    v.towns.length === places.length &&
    v.towns.every((n) => numberIn(n, 1e8)) &&
    Array.isArray(v.gifts) &&
    v.gifts.every((n) => numberIn(n, 3)) &&
    Array.isArray(v.week) &&
    v.week.length === 7 &&
    v.week.every((id) => id === "" || skills.some((s) => s.id === id)) &&
    typeof v.start === "string" &&
    (!v.start || /^\d{4}-\d{2}-\d{2}$/.test(v.start))
  );
}
export function village(state) {
  return (state.village ??= {
    xp: 0,
    friend: 0,
    color: 0,
    name: "",
    gifts: [],
    start: "",
    week: Array(7).fill(""),
    towns: places.map(
      ([id]) =>
        state.history.filter((e) => e.skill === id && e.correct && !e.skip)
          .length,
    ),
  });
}
export function gain(state, id) {
  const v = village(state);
  v.xp++;
  const i = places.findIndex((p) => p[0] === id);
  if (i >= 0) v.towns[i]++;
}
export function monday(now) {
  const d = new Date(now);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function scheduled(state, now) {
  const v = state.village;
  if (!v || v.start !== monday(now)) return;
  const id = v.week[(new Date(now).getDay() + 6) % 7];
  if (state.skills[id]?.status === "seen") return id;
}
export function growth(v) {
  return [3, 12, 30, 60].filter((n) => v.xp >= n).length;
}

// Même défi pendant une tentative, nouvelles données à la manche suivante.
export function puzzle(i, seed, tier = 0) {
  let x = seed >>> 0;
  const r = (n) => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return Math.floor((x / 4294967296) * n);
  };
  const pick = (arr) => arr[r(arr.length)];
  const shuffle = (arr) => {
    for (let k = arr.length - 1; k > 0; k--) {
      const j = r(k + 1);
      [arr[k], arr[j]] = [arr[j], arr[k]];
    }
    return arr;
  };
  const choice = (prompt, answer, options, why, art = "") => ({
    prompt,
    answer: String(answer),
    options: shuffle(options.map(String)),
    why,
    art,
  });
  const amount = (prompt, n, steps, unit, why) => ({
    prompt,
    answer: String(n),
    steps,
    unit,
    why,
  });
  if (i === 0) {
    const scale = tier === 3 || tier === 4 ? 100 : tier && tier !== 5 ? 10 : 1;
    // Palier 5 : passer 10 avec deux petits nombres.
    const a = tier === 5 ? 6 + r(4) : scale + r(4 * scale),
      b = tier === 5 ? 11 - a + r(a - 1) : 1 + r(4 * scale);
    return amount(
      `J’ai ${a} croissants. J’en cuis ${b} de plus. Combien en tout ?`,
      a + b,
      [100, 10, 1].filter((n) => n <= a + b),
      "🥐",
      `On réunit les paniers. ${a} + ${b} = ${a + b}.`,
    );
  }
  if (i === 1) {
    const who = shuffle(["Mina", "Jules", "Léo", "Zoé", "Tom", "Aya"]).slice(
      0,
      3,
    );
    const where = shuffle([
      "au jardin",
      "au moulin",
      "au lac",
      "au château",
      "au marché",
    ]).slice(0, 3);
    const k = r(3);
    const story =
      tier === 0
        ? where.map((l, j) => `${who[j]} va ${l}.`).join(" ")
        : `${who[0]} accompagne ${who[1]} ${where[1]}. Puis ${who[0]} part ${where[0]}. ${who[2]} reste ${where[2]}.`;
    return choice(
      `${story} Qui est ${where[k]} à la fin ?`,
      who[k],
      who,
      `À la fin, ${who[k]} est ${where[k]}.`,
    );
  }
  if (i === 2) {
    const p = seed % 4,
      stem = pick([
        "chant",
        "dans",
        "vol",
        "march",
        "saut",
        "dessin",
        "parl",
        "rêv",
      ]);
    const pronoun = ["Je", "Tu", pick(["Il", "Elle"]), pick(["Ils", "Elles"])][
      p
    ];
    const end = ["e", "es", "e", "ent"][p];
    return choice(
      `${pronoun} … dans le château. (${stem}er)`,
      stem + end,
      ["e", "es", "ent"].map((e) => stem + e),
      `Avec « ${pronoun.toLowerCase()} », la terminaison est « ${end} ».`,
    );
  }
  if (i === 3) {
    const n = 3 + r(tier ? 33 : 8);
    return amount(
      `Le panier coûte ${n} €. Prépare le prix exact.`,
      n,
      [5, 2, 1],
      "€",
      `${Math.floor(n / 5)} × 5 € + ${Math.floor((n % 5) / 2)} × 2 € + ${(n % 5) % 2} × 1 € = ${n} €.`,
    );
  }
  if (i === 4) {
    const a = 50 * (1 + r(8)),
      b = 50 * (1 + r(6));
    return amount(
      `Il faut ${a + b} g de farine. J’ai déjà ${a} g. Combien de grammes manquent ?`,
      b,
      [200, 100, 50],
      "g",
      `${a} g + ${b} g = ${a + b} g.`,
    );
  }
  if (i === 5) {
    const h = 1 + r(9),
      t = r(10),
      u = r(10),
      n = h * 100 + t * 10 + u;
    return amount(
      `Compose ${n} avec les trois wagons.`,
      n,
      [100, 10, 1],
      "🚂",
      `${h} centaines, ${t} dizaines et ${u} unités.`,
    );
  }
  if (i === 6) {
    const h = 1 + r(12),
      m = r(2) * 30;
    return {
      prompt: `Place les aiguilles sur ${h} h ${m || "00"}.`,
      answer: `${h} h ${m || "00"}`,
      clock: true,
      why: `La grande aiguille pointe sur le ${m ? 6 : 12}, la petite ${m ? "entre " + h + " et " + ((h % 12) + 1) : "sur le " + h}.`,
    };
  }
  if (i === 7) {
    const words = [
      pick(["Luna", "Alma", "Lina", "Mila"]),
      pick(["observe", "dessine", "cherche", "trouve"]),
      pick(["une", "la"]),
      pick(["rose.", "licorne.", "étoile.", "couronne."]),
    ];
    const tiles = shuffle([...words]);
    if (tiles.join(" ") === words.join(" ")) tiles.reverse();
    return {
      prompt: "Reconstruis la phrase.",
      answer: words.join(" "),
      tiles,
      why: "Cherche la majuscule, puis le verbe. Le point termine la phrase.",
    };
  }
  const a = pick(tier ? [2, 3, 4, 5, 10] : [2, 5]),
    b = 2 + r(tier ? 9 : 4),
    n = a * b;
  return choice(
    `${b} bouquets de ${a} ballons. Combien font ${b} × ${a} ?`,
    n,
    [n - a, n, n + a],
    `${Array(b).fill(a).join(" + ")} = ${n}.`,
    "balloons",
  );
}

export function gameAnswer(q, values) {
  if (q.tiles) return values.map((i) => q.tiles[i]).join(" ");
  if (q.clock) return `${values[0]} h ${values[1] ? "30" : "00"}`;
  if (q.steps)
    return String(q.steps.reduce((sum, n, i) => sum + n * values[i], 0));
  return q.options[values[0]] ?? "";
}
