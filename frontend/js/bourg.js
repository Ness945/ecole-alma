// « Le village prend vie » : les habitants, la pâtisserie d'Alma, la fête, les nouvelles du jour. Les règles, sans aucun dessin.
// Sauvegarde : state.life, au premier niveau (jamais dans « world », dont les champs inconnus sont effacés). Principes : docs/VILLAGE.md.
import { PRODUCTS, productOf, some, ofMany, dice } from "./orders.js";
import { islands, countFound } from "./islands.js";
export const VILLAGERS = {
  luna: { name: "Luna", kind: "licorne", g: "f", size: 1, fav: "muffin", trait: "rêveuse et curieuse", hello: ["Oh, te voilà !", "Regarde ce nuage, on dirait un muffin !"], hint: "J’aime les gâteaux avec une cerise tout en haut.",
    story: ["Je viens d’un nuage tout rose. Un matin, il a plu si fort que j’ai glissé jusqu’ici !", "La nuit, je compte les étoiles. J’en suis à mille deux cents. Après, je m’endors toujours.", "Ma corne brille quand quelqu’un apprend une chose nouvelle. Elle brille souvent, près de toi.", "Un jour, je retournerai voir mon nuage. Mais seulement si tu viens avec moi !"] },
  mila: { name: "Mila", kind: "chatte", g: "f", size: 1.05, fav: "croissant", trait: "généreuse et un peu étourdie", hello: ["Bonjour, ma belle !", "J’ai de la farine sur le nez ? Encore ?"], hint: "Le matin, rien ne vaut une viennoiserie en forme de lune.",
    story: ["Je me lève à quatre heures pour faire le pain. À midi, je fais la sieste sur le four tiède.", "Mon tout premier gâteau était salé. J’avais confondu le sel et le sucre !", "C’est ma grand-mère qui tenait ta boutique. Elle disait : « Un bon gâteau, ça se partage. »", "Je garde son vieux carnet de recettes. La dernière page est vide. Je crois qu’elle est pour toi."] },
  nino: { name: "Nino", kind: "lapin", g: "m", size: .97, fav: "cookie", trait: "timide et grand lecteur", hello: ["Euh… bonjour !", "Chut, j’en suis à la page la plus drôle."], hint: "J’aime ce qui est rond et qui ne tache pas les livres.",
    story: ["Je lis partout, même en marchant. C’est pour ça que je me cogne aux réverbères.", "Dans mon sac, il y a trois livres, une lampe et une carotte. On ne sait jamais.", "Avant, je n’osais parler à personne. Puis Rose m’a demandé de lui lire une histoire.", "J’écris un livre en secret. L’héroïne tient une pâtisserie. Devine à qui elle ressemble !"] },
  gaston: { name: "Gaston", kind: "ours", g: "m", size: 1.14, fav: "brioche", trait: "gourmand au grand cœur", hello: ["Salut la compagnie !", "Hum, ça sent bon par ici !"], hint: "Il me faut du moelleux, avec une petite boule dessus.",
    story: ["Je suis le jardinier du village. Je parle aux carottes. Elles poussent mieux, je te jure !", "J’ai dormi tout un hiver sans me réveiller. À mon réveil, il me manquait mes pantoufles.", "J’ai peur des papillons. Ne le dis à personne, d’accord ?", "J’ai planté un arbre pour chaque ami du village. Le tien est juste derrière ta boutique."] },
  rose: { name: "Rose", kind: "souris", g: "f", size: .92, fav: "tartelette", trait: "coquette et pleine d’idées", hello: ["Coucou, toi !", "J’adore ta tenue !"], hint: "Mon rêve : une pâte croquante et des fruits rouges.",
    story: ["Je choisis une fleur chaque matin. Si elle est jaune, la journée sera drôle.", "Je suis petite, mais je porte des bouquets deux fois plus hauts que moi !", "Autrefois, j’avais un étal de fleurs sur la place. Une tempête l’a emporté.", "Chaque fleur a un secret. La marguerite dit : « Je suis contente de te voir. »"] },
  basile: { name: "Basile", kind: "blaireau", g: "m", size: 1.02, fav: "eclair", trait: "ancien et malicieux", hello: ["Tiens, ma jeune amie !", "Quelle heure est-il ? Ah oui, l’heure du goûter !"], hint: "Du chocolat brillant, long comme ma moustache.",
    story: ["Je répare les horloges depuis cinquante ans. Mais je suis toujours en retard !", "Quand j’étais petit, la grande horloge sonnait si fort que les poules pondaient à midi pile.", "Ma montre avance d’une heure. Comme ça, je goûte deux fois.", "Je t’apprendrai le secret des horloges : la petite aiguille est patiente, la grande est pressée."] },
};
export const WHO = Object.keys(VILLAGERS);
export const nameOf = (id) => VILLAGERS[id].name;
export const START = 20, BAKE_COST = 2, CAP = { small: 12, big: 24 };
export const GEAR = [
  { id: "table", art: "table_cafe", name: "La petite table", price: 18, does: "Tes clients s’assoient, te racontent une histoire et laissent un pourboire." },
  { id: "recettes", art: "recettes", name: "Le coin des recettes", price: 24, does: "Trois nouvelles recettes : macarons, tartelettes et beignets." },
  { id: "musique", art: "musique", name: "Le poste de musique", price: 16, does: "Choisis un air : tout le monde danse, même les clients." },
  { id: "four", art: "four_grand", name: "Le grand four", price: 32, does: "Des plaques plus grandes : plus de gâteaux à chaque fournée." },
  { id: "vitrine", art: "vitrine_grande", name: "La grande vitrine", price: 28, does: "Elle garde deux fois plus de gâteaux de chaque sorte." },
];
export const WORKS = [
  { id: "fleuriste", who: "rose", name: "L’étal de Rose", price: 15, before: "Une tempête a emporté mon étal de fleurs. La place est si triste sans couleurs…", after: "Mon étal est revenu ! Il y aura toujours une fleur pour toi." },
  { id: "fontaine", who: "gaston", name: "La fontaine", price: 22, before: "La fontaine ne coule plus. Elle est pleine de feuilles mortes !", after: "Écoute ! L’eau chante à nouveau. Les oiseaux vont revenir." },
  { id: "horloge", who: "basile", name: "La grande horloge", price: 30, before: "La grande horloge s’est arrêtée. Il me faut des pièces neuves, et ton aide pour la régler.", after: "Elle donne la bonne heure, de jour comme de nuit. Merci, petite horlogère !" },
];
export const COLORS = ["Rose", "Menthe", "Lilas", "Miel"];
export const PARTY_ORDER = ["luna", "gaston", "rose", "nino", "basile", "mila"];
const AGES = { luna: 8, gaston: 10, rose: 7, nino: 9, basile: 70, mila: 30 };
export const STEPS = [
  { id: "cartes", name: "Lire les réponses", art: "tableau" }, { id: "parts", name: "Compter les gâteaux", art: "muffin" }, { id: "courses", name: "Faire les courses", art: "farine" },
  { id: "gateau", name: "Faire le grand gâteau", art: "g_base_2" }, { id: "place", name: "Décorer la place", art: "ballons_0" },
];
export const DECOR = {
  guirlande: ["Fanions", "Lampions", "Fleurs"], ballons: ["Ballons vifs", "Ballons doux", "Ballons nature"], nappe: ["Nappe rose", "Nappe bleue", "Nappe lilas"],
};
const DAYRE = /^\d{4}-\d\d-\d\d$/, isDay = (d) => typeof d === "string" && DAYRE.test(d);
const uint = (n, max, or = 0) => (Number.isInteger(n) && n >= 0 && n <= max ? n : or), obj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {}), time = (x) => (Number.isFinite(x) && x >= 0 && x < 8.64e15 ? x : 0);
export const daysBetween = (a, b) => (isDay(a) && isDay(b) ? Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 864e5) : 0);

/* Sauvegarde : chaque morceau illisible est laissé de côté, jamais toute la partie. */
const cleanDecor = (d) => ({ guirlande: uint(d?.guirlande, 2), ballons: uint(d?.ballons, 2), nappe: uint(d?.nappe, 2) });
const cleanCake = (c) => (Array.isArray(c) && c.length === 3 ? c.map((v) => uint(v, 2)) : [0, 1, 0]);
export function cleanLife(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return;
  const pick = (list, all) => all.filter((k) => Array.isArray(list) && list.includes(k)), s = obj(raw.shop), out = { at: time(raw.at), met: pick(raw.met, WHO), favs: pick(raw.favs, WHO), works: pick(raw.works, WORKS.map((w) => w.id)), tales: {}, days: {}, memo: [], parties: [] };
  for (const k of WHO) if (uint(obj(raw.tales)[k], 99)) out.tales[k] = raw.tales[k];
  if (isDay(raw.read)) out.read = raw.read;
  if (isDay(s.opened)) {
    out.shop = { opened: s.opened, name: typeof s.name === "string" ? s.name.replace(/[<>&"]/g, "").replace(/\s+/g, " ").trim().slice(0, 22) : "", color: uint(s.color, 3), gear: pick(s.gear, GEAR.map((g) => g.id)), stock: {}, prices: {} };
    for (const p of PRODUCTS) { const n = uint(obj(s.stock)[p.id], CAP.big), c = uint(obj(s.prices)[p.id], 9); if (n) out.shop.stock[p.id] = n; if (c) out.shop.prices[p.id] = c; }
  }
  for (const [d, v] of Object.entries(obj(raw.days)).filter(([d]) => isDay(d)).sort().slice(-60)) out.days[d] = { in: uint(v?.in, 99999), out: uint(v?.out, 99999), n: uint(v?.n, 999) };
  out.kept = Number.isInteger(raw.kept) && Math.abs(raw.kept) < 1e6 ? raw.kept : 0;
  out.total = uint(raw.total, 1e6);
  out.memo = (Array.isArray(raw.memo) ? raw.memo : []).filter((m) => m && time(m.at) && WHO.includes(m.who) && ["achat", "favori", "aide", "conte"].includes(m.what) && (m.item === undefined || productOf(m.item))).map(({ at, who, what, item }) => ({ at, who, what, ...(item ? { item } : {}) })).sort((a, b) => a.at - b.at).slice(-60);
  const p = raw.party;
  if (p && WHO.includes(p.who) && isDay(p.day)) out.party = { who: p.who, day: p.day, seed: uint(p.seed, 4294967295), done: pick(p.done, STEPS.map((x) => x.id)), decor: cleanDecor(p.decor), cake: cleanCake(p.cake), ...(isDay(p.ready) ? { ready: p.ready } : {}), ...(isDay(p.held) ? { held: p.held } : {}) };
  out.parties = (Array.isArray(raw.parties) ? raw.parties : []).filter((q) => q && WHO.includes(q.who) && isDay(q.day)).map((q) => ({ who: q.who, day: q.day, decor: cleanDecor(q.decor), cake: cleanCake(q.cake) })).sort((a, b) => (a.day < b.day ? -1 : 1)).slice(-24);
  return out;
}
export const life = (state) => (state.life ??= cleanLife({}));
export const shopOf = (state) => state.life?.shop ?? null;
export const has = (state, id) => Boolean(state.life?.shop?.gear.includes(id));
export const touch = (state, now = Date.now()) => { life(state).at = now; };

/* La caisse : des euros de jeu, qui ne se mélangent jamais aux pièces gagnées en mission. Elle se calcule, comme le porte-monnaie. */
const priceOf = (list, ids) => list.filter((g) => ids.includes(g.id)).reduce((t, g) => t + g.price, 0);
export function till(state) {
  const l = state.life;
  if (!l?.shop) return 0;
  return Math.max(0, START + l.kept + Object.values(l.days).reduce((t, d) => t + d.in - d.out, 0) - priceOf(GEAR, l.shop.gear) - priceOf(WORKS, l.works));
}
function dayOf(state, day) {
  const l = life(state);
  l.days[day] ??= { in: 0, out: 0, n: 0 };
  // Les jours anciens sont repliés dans « kept » : la sauvegarde reste légère, le solde ne bouge pas.
  for (const d of Object.keys(l.days).sort().slice(0, -45)) { l.kept += l.days[d].in - l.days[d].out; delete l.days[d]; }
  return l.days[day];
}
export const today = (state, day) => state.life?.days[day] ?? { in: 0, out: 0, n: 0 };
export function earn(state, day, euros, customer = true) { const d = dayOf(state, day); d.in += euros; if (customer) { d.n++; life(state).total++; } touch(state); }
export function spend(state, day, euros) { if (till(state) < euros) return false; dayOf(state, day).out += euros; touch(state); return true; }
export function openShop(state, day, name, color) { const l = life(state); l.shop ??= { opened: day, name: "", color: 0, gear: [], stock: {}, prices: {} }; Object.assign(l.shop, { name: cleanLife({ shop: { opened: day, name } }).shop.name || "Ma pâtisserie", color: uint(color, 3) }); touch(state); }
export function buyGear(state, id) { const g = GEAR.find((x) => x.id === id), s = shopOf(state); if (!g || !s || s.gear.includes(id) || till(state) < g.price) return false; s.gear.push(id); touch(state); return true; }
export function restore(state, id) { const w = WORKS.find((x) => x.id === id), l = life(state); if (!w || l.works.includes(id) || till(state) < w.price) return false; l.works.push(id); touch(state); return true; }

/* Stock, prix, fournées */
export const goods = (state) => PRODUCTS.filter((p) => !p.extra || has(state, "recettes"));
export const cap = (state) => (has(state, "vitrine") ? CAP.big : CAP.small);
export const stock = (state, id) => state.life?.shop?.stock[id] ?? 0;
export const price = (state, id) => state.life?.shop?.prices[id] ?? productOf(id).price;
export const prices = (state) => Object.fromEntries(PRODUCTS.map((p) => [p.id, price(state, p.id)]));
export function setPrice(state, id, n) { if (!productOf(id) || !shopOf(state)) return; shopOf(state).prices[id] = Math.max(1, Math.min(9, n)); touch(state); }
export const sellable = (state) => goods(state).filter((p) => stock(state, p.id) > 0).map((p) => p.id);
export function batch(state, seed, level = 0) {
  const d = dice(seed), big = has(state, "four");
  return { rows: big ? 3 + d.r(2) : 2 + d.r(2), cols: big ? 4 + d.r(level ? 3 : 2) : level ? 3 + d.r(3) : d.pick([2, 5, 3]) };
}
// Sans argent pour la farine, Mila l'offre : on ne peut jamais rester bloquée.
export function bake(state, day, id, n) {
  const s = shopOf(state);
  if (!s || !goods(state).some((p) => p.id === id)) return null;
  const gift = !spend(state, day, BAKE_COST);
  s.stock[id] = Math.min(cap(state), stock(state, id) + n); touch(state);
  return { gift, stock: s.stock[id] };
}
export function sell(state, id, n = 1) { const s = shopOf(state), k = Math.min(n, stock(state, id)); if (!s || !k) return 0; s.stock[id] -= k; if (!s.stock[id]) delete s.stock[id]; touch(state); return k; }

/* Souvenirs des habitants */
export function remember(state, who, what, item, now = Date.now()) { const l = life(state); l.memo = [...l.memo, { at: now, who, what, ...(item ? { item } : {}) }].slice(-60); l.at = now; }
export function meet(state, who) { const l = life(state); if (l.met.includes(who)) return false; l.met.push(who); touch(state); return true; }
export function taste(state, who, item, now = Date.now()) {
  const l = life(state), fav = VILLAGERS[who].fav === item, first = fav && !l.favs.includes(who);
  if (first) l.favs.push(who);
  remember(state, who, fav ? "favori" : "achat", item, now);
  return { fav, first };
}
const ago = (at, now, dayKey) => daysBetween(dayKey(at), dayKey(now));
const when = (n) => (n <= 0 ? "tout à l’heure" : n === 1 ? "hier" : n < 7 ? "l’autre jour" : "il y a longtemps");
// Ce qu'un habitant se rappelle : d'abord ce qu'ils ont vécu ensemble, sinon une aventure d'Alma ailleurs dans le jeu.
export function recall(state, who, dayKey, now = Date.now()) {
  const l = life(state), mine = l.memo.filter((m) => m.who === who && ago(m.at, now, dayKey) > 0).at(-1), v = VILLAGERS[who], lines = [];
  const party = l.parties.at(-1), since = party ? daysBetween(party.day, dayKey(now)) : 99;
  if (party && since > 0 && since < 6) lines.push(party.who === who ? "Je repense encore à ma fête. C’était le plus beau jour de l’année, grâce à toi !" : `Quelle fête pour ${nameOf(party.who)} ! Je me souviens de tes ${["fanions", "lampions", "fleurs"][party.decor.guirlande]} au-dessus de la place.`);
  if (mine) {
    const t = when(ago(mine.at, now, dayKey)), p = mine.item && productOf(mine.item);
    if (mine.what === "favori") lines.push(`${p.g === "f" ? "Ta" : "Ton"} ${p.name}, ${t}… un délice ! Tu connais mes goûts, maintenant.`);
    if (mine.what === "achat") lines.push(`${p.g === "f" ? "La" : "Le"} ${p.name} que tu m’as ${p.g === "f" ? "choisie" : "choisi"} ${t}, je m’en souviens encore.`);
    if (mine.what === "aide") lines.push(`Merci encore pour ton aide, ${t} !`);
  }
  return lines[0] ?? adventures(state)[(WHO.indexOf(who) + dayKey(now).slice(-2) * 1) % Math.max(1, adventures(state).length)] ?? null;
}
// Des faits réels de sa partie, jamais inventés.
export function adventures(state) {
  const w = state.world, out = [];
  if (w) for (const [id, isle] of Object.entries(islands)) { const n = countFound(w, id); if (n === 3) out.push(`On raconte que tu as trouvé les trois trésors : ${isle.name}. Quelle aventurière !`); else if (n) out.push(`Tu explores une île, paraît-il. ${isle.name}, c’est bien ça ?`); }
  if (state.robot?.done?.length) out.push("Le petit robot de l’Île des songes parle de toi à tout le monde !");
  if ((w?.stamps?.length ?? 0) >= 3) out.push(`Ton passeport a déjà ${w.stamps.length} tampons ? Moi, je n’en ai qu’un !`);
  if (Object.values(w?.plants ?? {}).some((p) => p.s === 2)) out.push("J’ai regardé par-dessus ta barrière. Tes fleurs sont magnifiques !");
  if (state.completed?.length >= 5) out.push("Tu travailles bien, tu sais. Luna nous le dit tout le temps.");
  return out;
}
export function nextTale(state, who) { const n = life(state).tales[who] ?? 0, s = VILLAGERS[who].story; return { n: Math.min(n, s.length - 1), text: s[Math.min(n, s.length - 1)], fresh: n < s.length }; }
// Un chapitre par jour et par habitant.
export function hearTale(state, who, dayKey, now = Date.now()) {
  const l = life(state), last = l.memo.findLast((m) => m.who === who && m.what === "conte");
  if (last && dayKey(last.at) === dayKey(now)) return false;
  l.tales[who] = Math.min(99, (l.tales[who] ?? 0) + 1); remember(state, who, "conte", undefined, now); return true;
}

/* La fête : cinq préparatifs, puis le vrai jour, à partir du lendemain. Si elle revient plus tard, la fête l'attend. */
export const ageOf = (who) => AGES[who];
export const guests = (who) => WHO.filter((k) => k !== who);
export const partyDue = (state, day) => {
  const l = state.life, p = l?.party;
  if (!l?.shop || l.total < 3) return null;
  if (p && !p.held) return p.who;
  const last = l.parties.at(-1);
  if (last && daysBetween(last.day, day) < 5) return null;
  return PARTY_ORDER[l.parties.length % PARTY_ORDER.length];
};
export function startParty(state, day, seed) {
  const l = life(state), who = partyDue(state, day);
  if (!who) return null;
  if (!l.party || l.party.held) { l.party = { who, day, seed: seed >>> 0, done: [], decor: { guirlande: 0, ballons: 0, nappe: 0 }, cake: [0, 1, 0] }; touch(state); }
  return l.party;
}
export const nextPrep = (p) => STEPS.find((s) => !p.done.includes(s.id)) ?? null;
export function finishPrep(state, id, day) {
  const p = life(state).party;
  if (!p || p.done.includes(id) || nextPrep(p)?.id !== id) return false;
  p.done.push(id);
  if (!nextPrep(p)) p.ready = day;
  touch(state);
  return true;
}
export const partyDay = (state, day) => { const p = state.life?.party; return Boolean(p?.ready && !p.held && daysBetween(p.ready, day) > 0) || p?.held === day; };
export const decorated = (state, day) => { const p = state.life?.party; return p && (p.done.includes("place") || p.done.includes("gateau")) && (!p.held || p.held === day) ? p : null; };
export function holdParty(state, day) {
  const l = life(state), p = l.party;
  if (!p || p.held || !partyDay(state, day)) return false;
  p.held = day; l.parties.push({ who: p.who, day, decor: { ...p.decor }, cake: [...p.cake] }); touch(state);
  return true;
}
const REPLIES = {
  mila: [["Je viendrai toute seule, avec mon plus beau tablier.", 1], ["Je viendrai avec mon cousin Tigrou.", 2]], nino: [["Je viendrai avec mes deux petites sœurs.", 3], ["Je viendrai seul, mais j’apporte un livre.", 1]],
  gaston: [["Ma sœur et moi, nous arriverons les premiers !", 2], ["Je viens tout seul, mais je mange pour deux !", 1]], rose: [["J’arrive avec mon frère. Ma cousine, elle, est malade et restera au lit.", 2], ["Je viens avec mes deux cousines.", 3]],
  basile: [["Je serai là, si mon réveil sonne à l’heure !", 1], ["Je viens avec ma voisine, la tortue.", 2]], luna: [["Je viendrai avec mon amie la chouette.", 2], ["Bien sûr que je viens ! Toute seule, en galopant.", 1]],
};
export function replies(party) { const d = dice(party.seed + 7); return d.mix(guests(party.who)).slice(0, 4).map((who) => { const [text, n] = d.pick(REPLIES[who]); return { who, text, n }; }); }
// Avec Alma et la personne fêtée.
export const headcount = (party) => replies(party).reduce((t, r) => t + r.n, 0) + 2;
const SHOPPING = [["oeufs", "des œufs"], ["farine", "de la farine"], ["lait", "du lait"], ["beurre", "du beurre"], ["sucre", "du sucre"], ["fraises", "des fraises"], ["chocolat", "du chocolat"], ["bougies", "des bougies"]];
export const groceryName = (id) => SHOPPING.find((s) => s[0] === id)[1];
export function groceries(party) {
  const d = dice(party.seed + 31), list = d.mix(SHOPPING), want = list.slice(0, 5), not = list[5];
  const names = want.map((s) => s[1]);
  return { want: want.map((s) => s[0]), shelf: d.mix(SHOPPING).map((s) => s[0]), text: `Pour le gâteau, il me faut ${names.slice(0, 3).join(", ")} et ${names[3]}. Ne prends pas ${not[1].replace(/^(des|du) /, "de ").replace(/^de (œ)/, "d’$1").replace("de la ", "de ")}, j’en ai déjà. Et surtout, n’oublie pas ${names[4].replace(/^des /, "les ").replace(/^du /, "le ").replace(/^de la /, "la ")} !`, cost: 6 + d.r(5) };
}

/* Les nouvelles du jour : au plus quatre, toujours vraies. */
const SMALL = [
  ["gaston", "Gaston a parlé à ses carottes. Il dit qu’une lui a répondu."], ["nino", "Nino s’est cogné dans un réverbère en lisant. Le livre va bien."], ["rose", "Rose cherche une fleur bleue à pois. Personne n’en a jamais vu."], ["basile", "Basile est arrivé en avance. C’est la première fois en dix ans !"],
  ["mila", "Mila a mis du sucre dans la salière. Attention à la soupe !"], ["luna", "Luna a compté les étoiles et s’est endormie à la quarante-deuxième."], ["gaston", "Gaston a croisé un papillon. Il court encore."], ["nino", "Nino a lu une histoire aux escargots. Ils sont restés jusqu’au bout."],
  ["rose", "Rose a donné un nom à chaque pavé de la place. Le tien s’appelle Étoile."], ["basile", "Basile a retrouvé ses lunettes. Elles étaient sur son nez."], ["mila", "Mila a dormi sur le four. Elle sent la brioche."], ["luna", "Luna a vu un nuage en forme de parapluie. Il a plu juste après."],
];
const SEASON = [["Il fait froid. Le chocolat chaud de Mila fume sur la place."], ["Les bourgeons s’ouvrent. Rose danse autour des arbres."], ["Il fait chaud. Tout le monde cherche l’ombre des arbres."], ["Les feuilles tombent. Gaston fait des tas, et saute dedans."]];
export function news(state, day, dayKey) {
  const l = life(state), out = [], add = (who, title, text) => out.push({ who, title, text }), p = l.party, yesterday = Object.keys(l.days).filter((d) => d < day).sort().at(-1), y = yesterday && l.days[yesterday];
  if (partyDay(state, day) && !p.held) add(p.who, `C’est le jour de la fête !`, `Tout le village attend sur la place. ${nameOf(p.who)} ne se doute de rien.`);
  else if (p?.ready && !p.held) add(p.who, "La fête, c’est demain", "Tout est prêt. Il ne reste plus qu’à dormir une nuit !");
  if (!l.shop) add("mila", "La vieille boutique", "Personne n’est entré dans la vieille boutique depuis des années. Mila en a retrouvé la clé !");
  const last = l.parties.at(-1);
  if (last && daysBetween(last.day, day) === 1) add(last.who, "Une fête magnifique", `On parle encore de l’anniversaire de ${nameOf(last.who)} et de ton grand gâteau.`);
  if (y?.n && daysBetween(yesterday, day) < 8) {
    const buys = l.memo.filter((m) => m.item && dayKey(m.at) === yesterday), m = buys.at(-1);
    add(m?.who ?? "mila", daysBetween(yesterday, day) === 1 ? "Hier, à la pâtisserie" : "À la pâtisserie", `Tu as servi ${y.n} client${y.n > 1 ? "s" : ""} et gagné ${y.in} €.${m ? ` ${nameOf(m.who)} raconte à tout le monde que ${productOf(m.item).g === "f" ? "ta" : "ton"} ${productOf(m.item).name} est un délice.` : ""}`);
  }
  const due = partyDue(state, day);
  if (due && !(p && !p.held)) add(due === "mila" ? "luna" : "mila", `L’anniversaire de ${nameOf(due)} approche`, `${nameOf(due)} aura bientôt ${ageOf(due)} ans. Et si tu préparais une surprise ?`);
  const w = WORKS.find((x) => !l.works.includes(x.id));
  if (l.shop && l.total >= 3 && w && out.length < 3) add(w.who, w.name, `${nameOf(w.who)} aimerait que tout redevienne comme avant. La caisse de ta pâtisserie pourrait aider.`);
  const n = Math.abs(daysBetween("2026-01-01", day)), small = SMALL[n % SMALL.length];
  if (out.length < 4) add(small[0], "Petite nouvelle", small[1]);
  if (out.length < 3) add("rose", "Le temps qu’il fait", SEASON[Math.floor(((Number(day.slice(5, 7)) % 12)) / 3)][0]);
  return out.slice(0, 4);
}
// Une seule prochaine étape, pour la flèche et pour l'accueil.
export function nextStep(state, day) {
  const l = state.life, p = l?.party;
  if (!l?.shop) return { id: "cle", who: "mila", text: "Mila a retrouvé la clé de la vieille boutique." };
  if (partyDay(state, day) && !p.held) return { id: "fete", who: p.who, text: `C’est la fête de ${nameOf(p.who)}, sur la place !` };
  if (l.total < 3) return { id: "service", who: null, text: "Des clients t’attendent à la pâtisserie." };
  const due = partyDue(state, day);
  if (due && !(p && p.ready && !p.held)) return { id: "prep", who: due === "mila" ? "luna" : "mila", text: `Il faut préparer l’anniversaire de ${nameOf(due)}.` };
  if (p?.ready && !p.held) return { id: "demain", who: null, text: `Demain, c’est la fête de ${nameOf(p.who)} !` };
  return { id: "libre", who: null, text: "Va voir ce qui se passe sur la place." };
}
export const homeNews = (state, day) => nextStep(state, day).text;

/* Deux appareils : tout ce qui est construit, appris ou fêté reste ; le reste suit l'appareil le plus récent. */
export function mergeLife(out, newer, older) {
  const n = newer.life, o = older.life;
  if (!n && !o) return void delete out.life;
  if (!n || !o) return void (out.life = cleanLife(structuredClone(n ?? o)));
  const [a, b] = (o.at ?? 0) > (n.at ?? 0) ? [o, n] : [n, o], both = (k) => [...(a[k] ?? []), ...(b[k] ?? [])], uniq = (list, key) => [...new Map(list.map((x) => [key(x), x])).values()];
  const days = { ...b.days, ...a.days };
  for (const d of Object.keys(days)) if (a.days[d] && b.days[d]) days[d] = { in: Math.max(a.days[d].in, b.days[d].in), out: Math.max(a.days[d].out, b.days[d].out), n: Math.max(a.days[d].n, b.days[d].n) };
  const tales = { ...b.tales };
  for (const [k, v] of Object.entries(a.tales ?? {})) tales[k] = Math.max(v, tales[k] ?? 0);
  const far = (p) => (p ? (p.held ? 100 : 0) + (p.ready ? 50 : 0) + p.done.length : -1), same = a.party && b.party && a.party.who === b.party.who && a.party.day === b.party.day;
  const shop = a.shop && b.shop ? { ...a.shop, opened: a.shop.opened < b.shop.opened ? a.shop.opened : b.shop.opened, gear: [...a.shop.gear, ...b.shop.gear] } : a.shop ?? b.shop;
  out.life = cleanLife(structuredClone({ ...a, met: both("met"), favs: both("favs"), works: both("works"), tales, days, shop, total: Math.max(a.total, b.total), kept: a.kept, memo: uniq(both("memo"), (m) => [m.at, m.who, m.what, m.item].join("|")), parties: uniq(both("parties"), (p) => p.who + p.day),
    party: same ? (far(b.party) > far(a.party) ? b.party : a.party) : a.party && b.party ? (a.party.day >= b.party.day ? a.party : b.party) : a.party ?? b.party, read: [a.read, b.read].filter(Boolean).sort().at(-1) }));
}
export const lifeSummary = (state) => { const l = state.life; if (!l?.shop) return ""; const b = l.parties.length; return `Sa pâtisserie · ${l.total} client${l.total > 1 ? "s" : ""} servi${l.total > 1 ? "s" : ""}${b ? ` · ${b} fête${b > 1 ? "s" : ""}` : ""}`; };
