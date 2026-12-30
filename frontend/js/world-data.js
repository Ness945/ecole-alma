// « Chez Alma » : la collection, le porte-monnaie et les règles de sauvegarde. Aucun dessin ici. Règles : docs/WORLD.md.
import { letters } from "./field-lessons.js";
import { validStamps, souvenirs, earned } from "./outings.js";
import { extras, islands, validFinds } from "./islands.js";
import { oldCoins, oldSeeds } from "./legacy-shop.js";
import { novelties, slotOf, TINTS } from "./trouvailles.js";
// w, d : place occupée au sol (en unités du monde) ; flat : on marche dessus ; light : éclaire ; top : on peut y poser un bouquet.
const I = (id, tab, name, price, more = {}) => ({ id, tab, name, price, art: id, ...more });
export const catalog = [
  I("salopette", "tenue", "Salopette corail", 0), I("robe", "tenue", "Robe marguerite", 16), I("cire", "tenue", "Ciré et bottes", 20), I("fee", "tenue", "Tutu de fée", 36), I("astronaute", "tenue", "Combinaison spatiale", 45),
  I("paille", "chapeau", "Chapeau de paille", 0), I("bonnet", "chapeau", "Bonnet à pompon", 10), I("fleurs", "chapeau", "Couronne de fleurs", 14), I("couronne", "chapeau", "Couronne dorée", 28),
  I("table", "in", "Table ronde", 0, { w: 1.1, d: 0.95, top: 0.585 }), I("tapis", "in", "Tapis rond", 0, { w: 2.2, d: 2.2, flat: true }), I("lit", "in", "Lit fleuri", 0, { w: 1.12, d: 1.8 }), I("tabouret", "in", "Tabouret", 0, { w: 0.42, d: 0.4 }),
  I("plante", "in", "Grande plante", 8, { w: 0.5, d: 0.45 }), I("veilleuse", "in", "Lampe champignon", 12, { w: 0.5, d: 0.45, light: [0.3, 2.3, "255,170,140"] }), I("lampadaire", "in", "Lampadaire doré", 18, { w: 0.42, d: 0.4, light: [1.25, 3.2, "255,214,130"] }),
  I("fauteuil", "in", "Fauteuil menthe", 22, { w: 0.92, d: 0.75 }), I("etagere", "in", "Étagère à livres", 24, { w: 1, d: 0.36 }), I("tapis_etoile", "in", "Tapis étoile", 18, { w: 2.3, d: 2.1, flat: true }), I("maisonnette", "in", "Maison de poupée", 32, { w: 0.95, d: 0.42 }),
  I("creme", "mur", "Mur crème", 0), I("fleurettes", "mur", "Mur fleuri", 16, { art: "fleurs" }), I("etoiles", "mur", "Mur étoilé", 20),
  I("banc", "out", "Banc bleu", 0, { w: 1.55, d: 0.62 }), I("pot", "out", "Pot de fleurs", 0, { w: 0.5, d: 0.45 }), I("champignons", "out", "Champignons", 10, { w: 0.75, d: 0.45 }), I("lanterne", "out", "Lanterne", 16, { w: 0.42, d: 0.4, light: [1.27, 2.7, "255,206,120"] }),
  I("arche", "out", "Arche de roses", 30, { w: 1.5, d: 0.5, gate: 0.85 }), I("fontaine", "out", "Fontaine", 40, { w: 1.55, d: 1.45 }),
  I("desk","in","Bureau menthe",16,{w:1.74,d:.84,top:.68}),
  I("terrasse","out","Table de jardin",10,{w:1.1,d:.95,top:.585,art:"table"}),
  I("easel","in","Chevalet",8,{w:1.13,d:.46}),
  I("cuisine","in","Petite cuisine",18,{w:1.63,d:.81}),
  I("scope","out","Télescope",12,{w:1.06,d:.89}),
  I("swing","out","Balançoire",16,{w:2.05,d:1.2}),
  I("jump","out","Trampoline",14,{w:1.77,d:1.77}),
  I("feeder","out","Mangeoire",6,{w:.97,d:.69}),
  // Pour le compagnon : des paniers pour dormir et des jouets (care.js).
  I("panier_osier","in","Panier en osier",10,{w:1,d:.78,pal:"bed"}), I("panier_nuage","in","Panier nuage",18,{w:1.05,d:.8,pal:"bed"}), I("panier_royal","in","Panier royal",26,{w:1,d:.78,pal:"bed"}),
  I("pelote","in","Pelote de laine",6,{w:.5,d:.36,pal:"toy"}), I("cerceau","out","Cerceau",12,{w:1.1,d:.44,pal:"toy"}), I("tunnel","out","Tunnel",20,{w:1.72,d:1.1,pal:"toy"}),
  ...extras,
  // La grande penderie et les trouvailles : trouvailles.js.
  ...novelties,
  // Offert sur l'Île des songes : on le programme (robot.js).
  I("robot","sky","Petit robot",0,{w:.6,d:.5}),
  ...souvenirs.map(({id,name})=>I(id,"in",name,0,{w:.56,d:.48,prize:true})),
];
export const itemOf = (id) => catalog.find((i) => i.id === id);
// Les quatre cadeaux de saison du village (Noël, Pâques, Été, Halloween).
export const GIFTS = ["lanterne", "fleurs", "champignons", "veilleuse"];
export const giftsOf = (state) => (state.village?.gifts ?? []).map((k) => GIFTS[k]).filter(Boolean);
const free = new Set(catalog.filter((i) => !i.price&&!i.prize).map((i) => i.id));
export const placeable = (id) => ["in", "out", ...Object.keys(islands)].includes(itemOf(id)?.tab);
// Ce qui attend Alma à sa première visite : elle peut tout déplacer.
export const START = { table: ["in", 4.6, 2.9], tapis: ["in", 4.6, 3.2], lit: ["in", 0.75, 3], tabouret: ["in", 5.6, 3.2], banc: ["out", 11.4, 6.05], pot: ["out", 6.35, 4.85] };
export const flowers = [
  ["marguerite", "Marguerite", 0], ["tulipe", "Tulipe", 0], ["tournesol", "Tournesol", 0], ["lavande", "Lavande", 3], ["rose", "Rose", 6], ["etoile", "Fleur-étoile", 10], ["coquelicot", "Coquelicot", null], ["bleuet", "Bleuet", null],
].map(([id, name, after]) => ({ id, name, after }));
export const flowerOf = (id) => flowers.find((f) => f.id === id);
export const PLOTS = 8, BOUQUETS = 4, FIRST_SEEDS = 4;
// Les graines rares s'ouvrent avec les missions : apprendre fait pousser de nouvelles fleurs.
export const seedKinds = (state) => flowers.filter((f) => f.after !== null && state.completed.length >= f.after);
export const newSeed = (state) => flowers.find((f) => f.after && f.after === state.completed.length) ?? null;
export const looks = { skins: ["#f4c7a3", "#dca578", "#b97a51", "#875039"], hairs: ["#59382e", "#a56539", "#e4bc68", "#302c39", "#c4562d", "#efe1b8", "#8a6a4a", "#7a2f2a", "#e58fb0", "#a68fd6", "#5f93d0", "#6bbf9d"], styles: [["longs", "Longs", 0], ["couettes", "Couettes", 5], ["carre", "Au carré", 4], ["chignon", "Chignon", 3], ["tresses", "Tresses", 10], ["queue", "Queue de cheval", 11], ["boucles", "Boucles", 12], ["macarons", "Macarons", 13], ["court", "Courts", 14]] };
export const STYLE_COUNT = 15;
// Dix anciennes coiffures, quatre dessins : la plus proche. Les suivantes ont chacune le leur.
export const styleOf = (n = 0) => ["longs", "couettes", "couettes", "chignon", "carre", "couettes", "chignon", "carre", "carre", "longs", "tresses", "queue", "boucles", "macarons", "court"][n] ?? "longs";

/* État */
const num = (x, lo, hi) => (Number.isFinite(x) ? Math.min(hi, Math.max(lo, Math.round(x * 100) / 100)) : null);
const obj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
export const SLOTS = ["table","desk","rebord"];
const supports = {table:["cake","radio","veilleuse","panda","plante","boule_neige","boite_musique","globe","peluche_lapin","peluche_dino"],desk:["cake","radio","veilleuse","panda","plante","fish","boule_neige","boite_musique","globe","peluche_lapin","peluche_dino"],terrasse:["pot","cactus","duck","bee","pumpkin","champignons"]};
export function fits(id,on){return (itemOf(id)?.prize&&["table","desk"].includes(on))||Object.hasOwn(supports,on)&&supports[on].includes(id)}
export function available(w,id,on){
  return (w.bouquets[id]?SLOTS.includes(on):fits(id,on)) && (on==="rebord"||!!w.placed[on]?.r) &&
    !Object.entries(w.placed).some(([k,p])=>k!==id&&p.on===on);
}
export function onTable(state,id,on){
  const w=world(state);
  if(!owns(state,id)||!available(w,id,on))return false;
  w.placed[id]={on};return true;
}
// Ce qui se porte en plus de la tenue : une seule chose par place. « ami » habille le compagnon.
export const EXTRAS = ["hat", "face", "cou", "dos", "ami"];
export function newWorld() {
  return { found: [], owned: [], wear: { outfit: "salopette", ...Object.fromEntries(EXTRAS.map((k) => [k, ""])) }, wall: "creme", placed: Object.fromEntries(Object.entries(START).map(([id, [r, x, y]]) => [id, { r, x, y }])), plants: {}, bouquets: {}, sown: 0, off: {}, tints: {} };
}
// Une donnée abîmée est retirée, jamais bloquante : le décor ne doit pas empêcher d'ouvrir les leçons.
export function cleanWorld(raw, gifts = []) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const w = { owned: [...new Set(Array.isArray(raw.owned) ? raw.owned : [])].filter((id) => itemOf(id)?.price) };
  if(typeof raw.drawing==="string"&&/^[0-9ab]{144}$/.test(raw.drawing))w.drawing=raw.drawing;
  if(Array.isArray(raw.song)&&raw.song.length>0&&raw.song.length<=96&&raw.song.every(n=>Array.isArray(n)&&n.length===2&&Number.isInteger(n[0])&&n[0]>=0&&n[0]<13&&Number.isInteger(n[1])&&n[1]>=0&&n[1]<=2500))w.song=raw.song.map(n=>[...n]);
  if(Number.isInteger(raw.record)&&raw.record>0&&raw.record<10000)w.record=raw.record;
  if(raw.large===true)w.large=true;
  if(raw.letters?.length)w.letters=letters(raw.letters);
  if(raw.stamps?.length)w.stamps=validStamps(raw.stamps);
  w.found = validFinds.filter(k=>Array.isArray(raw.found) && raw.found.includes(k));
  const has = (id) => free.has(id) || earned(w,id) || w.owned.includes(id) || gifts.includes(id), mine = (id, tab) => itemOf(id)?.tab === tab && has(id);
  w.wear = { outfit: mine(raw.wear?.outfit, "tenue") ? raw.wear.outfit : "salopette" };
  for (const k of EXTRAS) { const id = raw.wear?.[k]; w.wear[k] = slotOf(itemOf(id)) === k && has(id) ? id : ""; }
  // La couleur choisie pour chaque vêtement ; 0, la couleur d'origine, ne se garde pas.
  const tints = Object.entries(obj(raw.tints)).filter(([id, n]) => ["tenue", "chapeau", "accessoire"].includes(itemOf(id)?.tab) && has(id) && Number.isInteger(n) && n > 0 && n < TINTS.length);
  w.tints = Object.fromEntries(tints);
  w.wall = mine(raw.wall, "mur") ? raw.wall : "creme";
  w.bouquets = {};
  for (const [id, b] of Object.entries(obj(raw.bouquets)).sort((a, b) => (a[1]?.at ?? 0) - (b[1]?.at ?? 0)).slice(-BOUQUETS)) if (/^b[\w-]{1,40}$/.test(id) && Array.isArray(b?.f) && b.f.length === 3 && b.f.every(flowerOf)) w.bouquets[id] = { f: [...b.f], at: num(b.at, 0, 1e14) ?? 0 };
  w.placed = {};

  for (const [id, p] of Object.entries(obj(raw.placed)).sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    if(p?.on)continue;
    if (!placeable(id) || !has(id)) continue;
    const x = num(p?.x, 0, 22), y = num(p?.y, 0, 16);
    w.placed[id] = p?.r === itemOf(id).tab && x !== null && y !== null ? { r: p.r, x, y } : { r: "" };
  }
  for(const [id,p] of Object.entries(obj(raw.placed))) {
    if(typeof p?.on==="string"&&(Object.hasOwn(w.bouquets,id)||has(id))&&available(w,id,p.on))w.placed[id]={on:p.on};
  }
  w.plants = {};
  for (let i = 0; i < PLOTS; i++) {
    const p = obj(raw.plants)[i];
    if (p && flowerOf(p.k)) w.plants[i] = { k: p.k, s: [0, 1, 2].includes(p.s) ? p.s : 0, day: /^\d{4}-\d\d-\d\d$/.test(p.day) ? p.day : "", c: num(p.c, 0, 1e6) ?? 0 };
  }
  w.sown = Number.isSafeInteger(raw.sown) && raw.sown >= 0 ? raw.sown : 0;
  w.off = Object.fromEntries(Object.keys(obj(raw.off)).filter((id) => itemOf(id)?.light && raw.off[id] === true).map((id) => [id, true]));
  if (/^\d{4}-\d\d-\d\d$/.test(raw.care?.day) && Array.isArray(raw.care.done)) w.care = { day: raw.care.day, done: ["mange", "lave", "joue", "caline"].filter((k) => raw.care.done.includes(k)) };
  if (raw.told === true) w.told = true;
  if (raw.walked === true) w.walked = true;
  return w;
}
export const world = (state) => (state.world ??= newWorld());
export const owns = (state, id) => free.has(id) || earned(state.world,id) || Boolean(state.world?.owned.includes(id)) || giftsOf(state).includes(id);

/* Porte-monnaie. On ne « migre » jamais les pièces : le solde se calcule. Ce qu'elle a gagné, plus la valeur de tout l'ancien
   décor, moins ce qu'elle a acheté ici. Recharger, rejouer une copie ou ouvrir un second appareil ne peut donc rien compter deux fois. */
const spent = (state) => (state.world?.owned ?? []).reduce((n, id) => n + (giftsOf(state).includes(id) ? 0 : itemOf(id)?.price ?? 0), 0);
export const balance = (state) => state.rpg.coins + oldCoins(state) - spent(state);
export const wallet = (state) => Math.max(0, balance(state));
export const seeds = (state) => Math.max(0, state.seeds + oldSeeds(state) + FIRST_SEEDS - (state.world?.sown ?? 0));
export const refund = oldCoins;

/* Actions : chacune répond true ou false, et ne change rien quand elle refuse. */
export function buy(state, id) {
  const it = itemOf(id);
  if (!it?.price || owns(state, id) || wallet(state) < it.price) return false;
  world(state).owned.push(id);
  return true;
}
export function wear(state, id) {
  const it = itemOf(id), w = world(state);
  if (!it || !owns(state, id)) return false;
  if (it.tab === "mur") return (w.wall = id), true;
  const slot = slotOf(it);
  if (!slot) return false;
  w.wear[slot] = slot !== "outfit" && w.wear[slot] === id ? "" : id;
  return true;
}
export const tintable = (it) => ["tenue", "chapeau", "accessoire"].includes(it?.tab);
export function tint(state, id, n) {
  if (!tintable(itemOf(id)) || !owns(state, id) || !Number.isInteger(n) || n < 0 || n >= TINTS.length) return false;
  const w = world(state);
  w.tints ??= {};
  if (n) w.tints[id] = n; else delete w.tints[id];
  return true;
}
// Une tenue surprise, seulement avec ce qu'elle possède déjà. Le compagnon garde la sienne.
export function surprise(state, random = Math.random) {
  const w = world(state), mine = catalog.filter((i) => slotOf(i) && i.tab !== "parure" && owns(state, i.id)), of = (slot) => mine.filter((i) => slotOf(i) === slot).map((i) => i.id), any = (list) => list[Math.floor(random() * list.length)];
  const other = of("outfit").filter((id) => id !== w.wear.outfit);
  w.wear.outfit = any(other.length ? other : of("outfit"));
  w.wear.hat = any(of("hat"));
  for (const k of ["face", "cou", "dos"]) w.wear[k] = any(["", ...of(k)]);
  return w.wear;
}
export function place(state, id, x, y) {
  if (!placeable(id) || !owns(state, id)) return false;
  world(state).placed[id] = { r: itemOf(id).tab, x: num(x, 0, 22), y: num(y, 0, 16) };
  return true;
}
export function store(state, id) {
  const w = world(state);
  if (!w.placed[id]) return false;
  if (w.bouquets[id]) delete w.placed[id];
  else w.placed[id] = { r: "" };
  // Sans table, le bouquet qu'elle portait revient dans le tiroir.
  if (itemOf(id)?.top) for (const [b, p] of Object.entries(w.placed)) if (p.on === id) delete w.placed[b];
  return true;
}
export const isPlaced = (state, id) => { const p = state.world?.placed[id]; return Boolean(p && (p.on || p.r)); };
export function sow(state, plot, kind, day) {
  const w = world(state);
  if (!Number.isInteger(plot) || plot < 0 || plot >= PLOTS || w.plants[plot] || seeds(state) < 1 || !seedKinds(state).some((f) => f.id === kind)) return false;
  w.plants[plot] = { k: kind, s: 0, day, c: state.completed.length };
  w.sown++;
  return true;
}
// Premier arrosage : la pousse sort. Fleur : un autre jour, ou après une mission. Rien ne meurt, rien ne recule.
export const thirsty = (state, p, day) => Boolean(p) && (p.s === 0 || (p.s === 1 && (p.day !== day || state.completed.length > p.c)));
export function water(state, plot, day) {
  const p = world(state).plants[plot];
  if (!thirsty(state, p, day)) return false;
  Object.assign(p, { s: p.s + 1, day, c: state.completed.length });
  return true;
}
export function digUp(state, plot) {
  const w = world(state);
  if (!w.plants[plot]) return false;
  delete w.plants[plot];
  w.sown = Math.max(0, w.sown - 1);
  return true;
}
// Les fleurs sauvages du massif, et toutes celles qui ont fleuri dans son potager.
export const bouquetKinds = (state) => flowers.filter((f) => f.after === null || f.id === "marguerite" || Object.values(state.world?.plants ?? {}).some((p) => p.k === f.id && p.s === 2));
export function compose(state, three, now = Date.now()) {
  const w = world(state), ok = bouquetKinds(state).map((f) => f.id);
  if (!Array.isArray(three) || three.length !== 3 || !three.every((k) => ok.includes(k))) return null;
  const list = Object.keys(w.bouquets).sort((a, b) => w.bouquets[a].at - w.bouquets[b].at);
  if (list.length >= BOUQUETS) { const old = list.find((b) => !w.placed[b]) ?? list[0]; delete w.bouquets[old]; delete w.placed[old]; }
  const id = "b" + now.toString(36);
  w.bouquets[id] = { f: [...three], at: now };
  return id;
}
export function putBouquet(state, id, on) {
  const w = world(state);
  if (!w.bouquets[id] || !SLOTS.includes(on) || (on !== "rebord" && w.placed[on]?.r !== "in") || Object.entries(w.placed).some(([k,p])=>p.on===on&&!w.bouquets[k])) return false;
  for (const b of Object.keys(w.bouquets)) if (w.placed[b]?.on === on) delete w.placed[b];
  w.placed[id] = { on };
  return true;
}

/* Deux appareils. Les achats sont réunis ; pour chaque objet, le dernier choix l'emporte ; une plante garde son plus bel état.
   Un appareil resté sur l'ancienne version ne connaît pas ce champ : son silence n'efface rien. */
export function mergeWorld(out, newer, older, base) {
  const n = newer.world, o = older.world, b = base?.world;
  if (!n && !o) return void delete out.world;
  if (!n || !o) return void (out.world = cleanWorld(structuredClone(n ?? o), giftsOf(out)));
  const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
  const pick = (x, y, z) => (!b ? x ?? y : same(x, z) ? y : x);
  const each = (k) => {
    const r = {};
    for (const id of new Set([...Object.keys(n[k]), ...Object.keys(o[k])])) { const v = pick(n[k][id], o[k][id], b?.[k]?.[id]); if (v !== undefined) r[id] = v; }
    return r;
  };
  const w = { ...n, large:n.large||o.large, found: [...(n.found ?? []), ...(o.found ?? [])], owned: [...n.owned, ...o.owned], wall: pick(n.wall, o.wall, b?.wall), told: n.told || o.told, walked: n.walked || o.walked };
  for(const key of ["drawing","song"])w[key]=pick(n[key],o[key],b?.[key]);
  w.letters=letters([...(n.letters??[]),...(o.letters??[])]);
  w.stamps=validStamps([...(n.stamps??[]),...(o.stamps??[])]);
  w.record=Math.max(n.record||0,o.record||0);
  // Les attentions du même jour s'additionnent ; sinon, le jour le plus récent.
  w.care = n.care && o.care ? (n.care.day === o.care.day ? { day: n.care.day, done: [...n.care.done, ...o.care.done] } : n.care.day > o.care.day ? n.care : o.care) : n.care ?? o.care;
  // Un appareil resté sur l'ancienne version ne connaît ni les accessoires ni les couleurs : son silence n'efface rien.
  w.wear = Object.fromEntries(["outfit", ...EXTRAS].map((k) => [k, n.wear[k] === undefined || o.wear[k] === undefined ? n.wear[k] ?? o.wear[k] ?? "" : pick(n.wear[k], o.wear[k], b?.wear[k])]));
  const tints = !n.tints || !o.tints ? { ...(n.tints ?? o.tints) } : null;
  for (const k of ["placed", "bouquets", "off", "plants"]) w[k] = each(k);
  w.tints = tints ?? each("tints");
  for (const i of Object.keys(w.plants)) { const p = n.plants[i], q = o.plants[i]; if (p && q && p.k === q.k && q.s !== p.s) w.plants[i] = p.s > q.s ? p : q; }
  w.sown = b ? Math.max(0, n.sown + o.sown - b.sown) : Math.max(n.sown, o.sown);
  out.world = cleanWorld(structuredClone(w), giftsOf(out));
  // Deux achats faits chacun de leur côté avec les mêmes pièces : on les lui laisse, sans dette cachée.
}
export function forgive(out) {
  const debt = -balance(out);
  if (debt > 0) out.rpg.coins += debt;
}
