// Synchronisation facultative et chiffrée entre appareils.
// Le « code famille » ne quitte jamais l'appareil : on en dérive (PBKDF2) un identifiant opaque
// et une clé AES-GCM. Le serveur ne reçoit que du texte chiffré.
import { mergeCases } from "./cases-data.js";
import { mergePoems } from "./poetry.js";
import { mergeTasks } from "./tasks.js";
import { mergeProgram } from "./program.js";
import { mergeFlags } from "./flags.js";
import { mergeRobot } from "./robot.js";
import { mergeLife } from "./bourg.js";
import { mergeImposed } from "./imposed.js";
import { mergeDictation } from "./dictation.js";
import { mergeOffscreen } from "./offscreen.js";
import { mergePal } from "./luna-memory.js";
import { forgive, mergeWorld } from "./world-data.js";
import { settle } from "./world-map.js";
import { validate } from "./core.js";

export const SYNC_KEY = "academie.sync.v1";
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const SALT = new TextEncoder().encode("academie-des-aventuriers/sync/v1");
const enc = new TextEncoder();
// Par blocs : une vraie sauvegarde (plusieurs dizaines de Ko) ferait dépasser la pile avec un « ... » géant.
const b64 = (u8) => {
  let out = "";
  for (let i = 0; i < u8.length; i += 8192) out += String.fromCharCode.apply(null, u8.subarray(i, i + 8192));
  return btoa(out);
};
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const hex = (u8) => [...u8].map((x) => x.toString(16).padStart(2, "0")).join("");

export function newCode(random = crypto.getRandomValues.bind(crypto)) {
  const bytes = random(new Uint8Array(20));
  const chars = [...bytes].map((b) => ALPHABET[b % 32]);
  return [0, 5, 10, 15].map((i) => chars.slice(i, i + 5).join("")).join("-");
}
export const normalizeCode = (c) => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
export const codeValid = (c) => normalizeCode(c).length >= 16;

export async function derive(code) {
  const base = await crypto.subtle.importKey("raw", enc.encode(normalizeCode(code)), "PBKDF2", false, ["deriveBits"]);
  const bits = new Uint8Array(
    await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: SALT, iterations: 200000 }, base, 512),
  );
  const key = await crypto.subtle.importKey("raw", bits.slice(0, 32), "AES-GCM", false, ["encrypt", "decrypt"]);
  return { id: hex(bits.slice(32)), key };
}
const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
// Octet 1 = JSON compressé (gzip) : une sauvegarde chargée reste bien sous la limite du service.
export async function encrypt(key, state) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const packed = await pipe(enc.encode(JSON.stringify(state)), new CompressionStream("gzip"));
  const plain = new Uint8Array(packed.length + 1);
  plain[0] = 1;
  plain.set(packed, 1);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plain));
  const all = new Uint8Array(iv.length + body.length);
  all.set(iv);
  all.set(body, iv.length);
  return b64(all);
}
export async function decrypt(key, text) {
  const all = unb64(text);
  const plain = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: all.slice(0, 12) }, key, all.slice(12)));
  const json = plain[0] === 1 ? await pipe(plain.slice(1), new DecompressionStream("gzip")) : plain;
  return JSON.parse(new TextDecoder().decode(json));
}

const union = (a = [], b = []) => [...new Set([...a, ...b])];
const lastAt = (s) => s.evidence.reduce((m, e) => Math.max(m, e.at || 0), 0);
// Comparaison insensible à l'ordre des champs : deux sauvegardes identiques ne se renvoient pas sans fin.
const sorted = (_, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, v[k]])) : v);
const same = (a, b) => JSON.stringify(a, sorted) === JSON.stringify(b, sorted);
// Ce qu'on retient du dernier échange pour savoir quel appareil a changé quoi (sans l'historique, déjà réuni à part).
export function slim(state) {
  const { history, skills, ...rest } = state;
  return structuredClone({ ...rest, status: Object.fromEntries(Object.entries(skills).map(([id, s]) => [id, s.status])) });
}
const MERGED = ["version", "skills", "history", "cases", "flags", "robot", "life", "modified", "completed", "inventory", "poem", "poemLog", "homework", "tasks", "program", "imposed", "dictation", "dictationLog", "offscreen", "pal", "hamlet", "world", "stars", "seeds", "garden", "gardenLevels", "rpg", "village", "settings", "status"];
// Deux jardins cultivés chacun de son côté : le plus grand terrain, et chaque plante payée reste en terre.
function bothGardens(local, remote, out) {
  const other = same(out.garden, local.garden) ? remote : local,
    garden = [...out.garden],
    levels = [...(out.gardenLevels ?? garden.map(() => 0))];
  while (garden.length < other.garden.length) (garden.push(null), levels.push(0));
  const homeless = [];
  other.garden.forEach((id, i) => {
    const lv = other.gardenLevels?.[i] ?? 0;
    if (!id) return;
    if (!garden[i]) ((garden[i] = id), (levels[i] = lv));
    else if (garden[i] === id) levels[i] = Math.max(levels[i], lv);
    else homeless.push([id, lv]);
  });
  for (const [id, lv] of homeless) {
    const i = garden.indexOf(null);
    if (i < 0) break;
    garden[i] = id;
    levels[i] = lv;
  }
  return [garden, levels];
}
function threeWay(out, local, remote, base) {
  // Un seul appareil a changé cette donnée : son choix l'emporte. Les deux : la règle générale (déjà dans « out »).
  const pick = (l, r, b, both) => (same(l, r) || same(r, b) ? l : same(l, b) ? r : both);
  const set = (target, k, value) => (value === undefined ? delete target[k] : (target[k] = structuredClone(value)));
  const each = (target, l = {}, r = {}, b = {}, skip = []) => {
    for (const k of new Set([...Object.keys(l), ...Object.keys(r)])) if (!skip.includes(k)) set(target, k, pick(l[k], r[k], b[k], target[k]));
  };
  // Ce qui se gagne et se dépense s'additionne : 10 pièces ici et 10 pièces là font 20.
  const count = (l = 0, r = 0, b = 0) => Math.max(0, l + r - b);
  each(out, local, remote, base, MERGED);
  each(out.settings, local.settings, remote.settings, base.settings);
  each(out.rpg, local.rpg, remote.rpg, base.rpg, ["owned", "coins"]);
  out.rpg.coins = count(local.rpg.coins, remote.rpg.coins, base.rpg.coins);
  for (const k of ["stars", "seeds"]) out[k] = count(local[k], remote[k], base[k]);
  const plot = (s) => [s.garden, s.gardenLevels];
  const [garden, levels] = pick(plot(local), plot(remote), plot(base), bothGardens(local, remote, out));
  set(out, "garden", garden);
  set(out, "gardenLevels", levels);
  if (local.village && remote.village) {
    const v = out.village, b = base.village;
    each(v, local.village, remote.village, b, ["xp", "towns", "gifts"]);
    if (b) {
      v.xp = count(local.village.xp, remote.village.xp, b.xp);
      v.towns = v.towns.map((_, i) => count(local.village.towns[i], remote.village.towns[i], b.towns[i]));
    }
  }
  for (const [id, s] of Object.entries(out.skills)) s.status = pick(local.skills[id].status, remote.skills[id].status, base.status[id], s.status);
}
// Fusion prudente : rien de ce qu'un enfant a appris ou gagné n'est perdu ; le reste suit l'appareil le plus récent.
export function mergeStates(local, remote, base = null) {
  // La base est la sauvegarde la plus avancée (jamais une sauvegarde neuve, même plus récente) ; à égalité, la plus récente.
  const progress = (x) => x.completed.length * 50 + x.history.length + x.rpg.owned.length * 5 + x.inventory.length * 5;
  const pl = progress(local),
    pr = progress(remote);
  const remoteNewer = pr !== pl ? pr > pl : (remote.modified || 0) > (local.modified || 0);
  const newer = remoteNewer ? remote : local,
    older = remoteNewer ? local : remote;
  const out = structuredClone(newer);
  if (older.village) {
    if (!out.village) out.village = structuredClone(older.village);
    else {
      const v = out.village;
      v.xp = Math.max(v.xp, older.village.xp);
      v.towns = v.towns.map((n,i)=>Math.max(n,older.village.towns[i]));
      v.gifts = [...new Set([...v.gifts, ...older.village.gifts])];
      if ((older.modified || 0) > (newer.modified || 0)) {
        for (const k of ["week","start","friend","color","name"]) v[k] = structuredClone(older.village[k]);
      }
    }
  }
  out.modified = Math.max(local.modified || 0, remote.modified || 0);
  for (const id of Object.keys(out.skills)) {
    const a = newer.skills[id],
      b = older.skills?.[id];
    if (!b) continue;
    const ta = lastAt(a),
      tb = lastAt(b);
    if (tb > ta || (tb === ta && a.status === "unknown" && b.status !== "unknown")) out.skills[id] = structuredClone(b);
    // La même leçon travaillée des deux côtés : toutes les preuves sont gardées.
    const known = new Set();
    out.skills[id].evidence = [...a.evidence, ...b.evidence]
      .filter((e) => {
        const k = `${e.at}|${e.fingerprint}|${e.dimension}|${e.correct}`;
        return !known.has(k) && known.add(k);
      })
      .sort((x, y) => x.at - y.at)
      .slice(-200);
  }
  const seen = new Set(),
    hist = [];
  for (const e of [...older.history, ...newer.history]) {
    const k = `${e.skill}|${e.at}|${e.fingerprint ?? ""}|${e.correct}`;
    if (!seen.has(k)) (seen.add(k), hist.push(e));
  }
  out.history = hist.sort((x, y) => x.at - y.at).slice(-1000);
  if (older.placement && (!newer.placement || older.placement.at > newer.placement.at))
    out.placement = structuredClone(older.placement);
  // La photo des paliers la plus ancienne : les réponses des deux appareils sont rejouées depuis là.
  // Un appareil neuf (photo vide, datée de 0) ne fait jamais oublier celle d'un appareil déjà utilisé.
  const photos = [newer.levels, older.levels].filter(Boolean).sort((x, y) => (x.at || Infinity) - (y.at || Infinity));
  if (photos.length) out.levels = structuredClone(photos[0]);
  if (newer.assessment || older.assessment) {
    out.assessment = { ...(older.assessment || {}) };
    for (const [id, v] of Object.entries(newer.assessment || {})) if (!out.assessment[id] || v.at >= out.assessment[id].at) out.assessment[id] = v;
  }
  out.completed = union(newer.completed, older.completed);
  out.inventory = union(newer.inventory, older.inventory);
  if (out.rpg && older.rpg) out.rpg.owned = union(newer.rpg.owned, older.rpg.owned);
  if (base) threeWay(out, local, remote, base);
  // Une même mission commencée ici et poursuivie là-bas : on garde la plus avancée ; terminée, elle ne revient pas.
  const [m, n] = [local.session, remote.session];
  if (m && n && m.id === n.id) out.session = structuredClone(m.index > n.index || (m.index === n.index && m.answered) ? m : n);
  if (out.session && !(m && n && m.id === n.id) && out.completed.includes(out.session.id)) out.session = null;
  // Une mission rangée d'un côté et finie de l'autre ne revient pas.
  out.parked ??= structuredClone(older.parked);
  if (!out.parked || out.completed.includes(out.parked.id) || out.parked.id === out.session?.id) delete out.parked;
  mergeCases(out, newer, older);
  mergePoems(out, newer, older);
  mergeTasks(out, newer, older);
  mergeProgram(out, newer, older);
  mergeFlags(out, newer, older);
  mergeRobot(out, newer, older);
  mergeLife(out, newer, older);
  mergeImposed(out, newer, older);
  mergeDictation(out, newer, older);
  mergeOffscreen(out, newer, older);
  mergePal(out, newer, older);
  // Anciens achats de la carte : réunis, leur valeur est comptée une seule fois dans le porte-monnaie.
  if (newer.hamlet || older.hamlet) out.hamlet = { on: {}, ...older.hamlet, ...newer.hamlet, owned: union(newer.hamlet?.owned, older.hamlet?.owned) };
  mergeWorld(out, newer, older, base);
  if (out.world) out.world.placed = settle(out.world.placed,!!out.world.large);
  forgive(out);
  try {
    return validate(out);
  } catch {
    out.session = null;
  }
  try {
    return validate(out);
  } catch {
    return structuredClone(newer);
  }
}

export function readConfig(storage) {
  try {
    const c = JSON.parse(storage.getItem(SYNC_KEY));
    return c && c.url && c.code ? c : null;
  } catch {
    return null;
  }
}
export const writeConfig = (storage, c) =>
  c ? storage.setItem(SYNC_KEY, JSON.stringify(c)) : storage.removeItem(SYNC_KEY);

// Adresse acceptée : https partout, http seulement pour un appareil de la maison (NAS), que le navigateur autorise à part.
export function serviceUrl(text) {
  let url = String(text || "").trim();
  if (!url) return null;
  const privateHost = /^(localhost|[^./]+\.local|10(\.\d{1,3}){3}|192\.168(\.\d{1,3}){2}|172\.(1[6-9]|2\d|3[01])(\.\d{1,3}){2})$/i;
  if (!/^https?:\/\//i.test(url)) url = (privateHost.test(url.split(/[:/]/)[0]) ? "http://" : "https://") + url;
  let u;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.protocol === "http:" && !privateHost.test(u.hostname)) return null;
  return (u.origin + u.pathname).replace(/\/+$/, "");
}
export const isHome = (url) => /^http:/i.test(url) && !/^http:\/\/localhost[:/]/i.test(url);
const endpoint = (url, id) => (/\.php$/i.test(url) ? `${url}?id=${id}` : `${url.replace(/\/+$/, "")}/v1/${id}`);

// Lien à ouvrir sur l'autre appareil. Ce qui suit « # » n'est jamais envoyé à un serveur.
export const linkFor = (page, c) => `${page.split("#")[0]}#relier=${encodeURIComponent(c.url)}~${normalizeCode(c.code)}`;
export function readLink(hash) {
  const m = /^#relier=([^~]+)~([A-Z0-9]{16,40})$/.exec(hash);
  if (!m) return null;
  let url = null;
  try {
    url = serviceUrl(decodeURIComponent(m[1]));
  } catch {
    /* lien abîmé */
  }
  return url ? { url, code: m[2].match(/.{1,5}/g).join("-") } : null;
}

const covers = (seen, v) => Object.entries(v).every(([k, n]) => (seen[k] ?? 0) >= n);
const SERVICE_ERRORS = {
  permission: "Le NAS ne peut pas écrire : donnez au groupe « http » le droit d’écriture sur le dossier « web ».",
  storage: "La sauvegarde du NAS est illisible. Une copie de secours se trouve dans « academie-donnees/copies ».",
  full: "Le NAS garde déjà trop de codes famille différents.",
};
// Un échange complet : lire, fusionner, écrire. « memo » retient l'état commun au dernier échange ; « keep » l'enregistre.
// Retourne { state, changed (local modifié), pushed, settle(applied) } ; settle est à appeler après avoir appliqué, ou non, l'état reçu.
export async function syncOnce(current, config, rawFetch = (...a) => fetch(...a), memo = {}, keep = () => {}) {
  // Délai maximal : un service injoignable ne doit jamais bloquer les synchronisations suivantes.
  // targetAddressSpace : Chrome demande alors l'autorisation de parler à un appareil de la maison, même sans https.
  const fetchFn = (url, init = {}) => rawFetch(url, { ...init, ...(isHome(config.url) ? { targetAddressSpace: "local" } : {}), signal: AbortSignal.timeout(isHome(config.url) ? 30000 : 12000) });
  const { id, key } = await derive(config.code);
  const url = endpoint(config.url, id),
    php = /\.php$/i.test(config.url);
  // Photo de départ : l'enfant peut continuer à jouer pendant l'échange.
  const local = structuredClone(current);
  memo.device ??= hex(crypto.getRandomValues(new Uint8Array(6)));
  const settle = (merged, seen) => (applied) => {
    memo.base = { seen, state: slim(applied ? merged : local) };
    delete memo.next;
    keep(memo);
  };
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetchFn(url, { cache: "no-store" });
    if (res.status !== 200 && res.status !== 404) throw Error("Serveur de synchronisation indisponible.");
    let merged = local,
      rev = 0,
      seen = {};
    const remote = res.status === 200 ? await res.json().catch(() => ({ error: "format" })) : {};
    if (remote.error) throw Error(SERVICE_ERRORS[remote.error] || "Cette adresse ne répond pas comme prévu. Vérifiez-la dans l’espace parent.");
    if (remote.data) {
      rev = remote.rev;
      let theirs;
      try {
        const { sync, ...raw } = await decrypt(key, remote.data);
        seen = sync && typeof sync === "object" ? sync : {};
        theirs = validate(raw);
      } catch {
        throw Error("Code famille incorrect ou données illisibles.");
      }
      // Le dernier état commun ne sert que si la sauvegarde reçue en descend vraiment (sinon : fusion prudente).
      const common = [memo.next, memo.base].find((m) => m && covers(seen, m.seen));
      merged = mergeStates(local, theirs, common?.state);
      if (same(merged, theirs)) return { state: merged, changed: !same(merged, local), pushed: false, rev, settle: settle(merged, seen) };
    }
    const mine = { ...seen, [memo.device]: Math.max(seen[memo.device] ?? 0, memo.base?.seen[memo.device] ?? 0) + 1 };
    // Noté avant l'envoi : si la réponse se perd, le prochain échange saura que ces gains sont déjà comptés.
    memo.next = { seen: mine, state: slim(local) };
    keep(memo);
    const put = await fetchFn(url, {
      method: php ? "POST" : "PUT",
      headers: { "Content-Type": php ? "text/plain" : "application/json" },
      body: JSON.stringify({ base: rev, data: await encrypt(key, { ...merged, sync: mine }) }),
    });
    if (put.status === 409) continue;
    const answer = put.ok ? await put.json().catch(() => ({ error: "format" })) : { error: "refused" };
    if (answer.conflict) continue;
    if (answer.error) throw Error(SERVICE_ERRORS[answer.error] || "Envoi refusé par le serveur de synchronisation.");
    return { state: merged, changed: !same(merged, local), pushed: true, rev: answer.rev, settle: settle(merged, mine) };
  }
  throw Error("Conflit de synchronisation, nouvel essai plus tard.");
}
