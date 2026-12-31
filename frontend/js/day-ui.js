// « Mon aventure du jour » : le programme du parent, vu par l'enfant. Elle choisit l'ordre ; rien n'est perdu si elle s'arrête.
import { PLACE, COLS, ROWS } from "./aventure-atlas.js";
import { ports } from "./workshops.js";
import { stories } from "./day-missions.js";
import { blocking, imposedList, themeOf } from "./imposed.js";
import { taskOf, listTasks } from "./tasks.js";
import { complete, dayOf, gate, keyOf, labelOf, missions, readMission, required, targets, stuck } from "./program.js";
const esc = (x) => String(x ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const b = (t, action, cls = "", attr = "") => `<button class="${cls}" data-action="${action}" ${attr}>${t}</button>`;
const n = (k, one, many = one + "s") => `${k} ${k > 1 ? many : one}`;
export const art = (name, cls = "") => { const i = PLACE[name] ?? 0; return `<span class="adv-art ${cls}" aria-hidden="true" style="--x:${((i % COLS) / (COLS - 1)) * 100}%;--y:${(Math.floor(i / COLS) / (ROWS - 1)) * 100}%"></span>`; };
const backdrop=t=>t?.place ? ` style="background:linear-gradient(#fff5d506,#fff2ce55),url('./assets/world/${ports[t.place].scene}.webp') center 40%/cover"` : "";
export const GIFT = { coins: 25, stars: 5, seeds: 3 };
export const giftId = (day) => `coffre:${day}`;
export const giftReady = (state, day = keyOf()) => complete(state, day) && !state.completed.includes(giftId(day));
export function openGift(state, day = keyOf()) {
  if (!giftReady(state, day)) return false;
  state.completed.push(giftId(day));
  state.stars += GIFT.stars;
  state.seeds += GIFT.seeds;
  state.rpg.coins += GIFT.coins;
  return true;
}
export const storyOf = (state, day, id) => stories(day, dayOf(state, day)?.items ?? [], (i) => taskOf(state, i.task)).get(id);
// Ce que l'exercice fait travailler, avec des mots simples.
export function aim(state, i) {
  if (i.kind === "errors") return `${n(i.n, "question")} à retrouver`;
  if (i.kind === "words") return `Dictée, ${n(i.total ?? i.n, "mot")}`;
  if (i.kind === "task") return listTasks(state).find((t) => t.id === i.task)?.name ?? "Mon devoir";
  return `${labelOf(i)}, ${i.goal === "good" ? n(i.n, "réussite") : n(i.n, "question")}`;
}
const pips = (list) => `<p class="adv-pips" role="img" aria-label="${n(list.filter((i) => i.done).length, "mission terminée", "missions terminées")} sur ${list.length}">${list.map((i) => `<i class="${i.done ? "on" : i.count ? "half" : ""}"></i>`).join("")}</p>`;
// Une phrase, jamais un compte à rebours.
export function accessWords(state, now, used) {
  const g = gate(state, now, used), all = missions(state, keyOf(now)), left = required(all).filter((i) => !i.done).length;
  if (all.length && !required(all).length) return "Toutes ces missions sont au choix. Tu peux aussi aller jouer.";
  if (g.access === "libre") return left ? "Tu peux jouer et faire tes missions quand tu veux." : "";
  if (!left) return "Tout est ouvert pour aujourd’hui.";
  if (g.access === "alterne") return g.locked ? "Finis une mission, et un moment de jeu s’ouvre." : "C’est ton moment de jeu ! Tu peux aussi prendre une autre mission.";
  if (g.locked) return g.access === "equilibre" ? `Encore ${n(g.wait, "mission")}, et tout s’ouvre pour la journée.` : `Quand tes missions seront finies, tout s’ouvrira. Encore ${n(g.wait, "mission")} !`;
  return "Tout est ouvert pour aujourd’hui. Tes autres missions t’attendent.";
}
export function dayView(state, { now = Date.now(), used = 0, just = "", preview = false } = {}) {
  const day = keyOf(now), d = dayOf(state, day), all = missions(state, day), tale = stories(day, d?.items ?? [], (i) => taskOf(state, i.task));
  const letter = d?.note ? `<section class="adv-letter"><span aria-hidden="true">💌</span><div><h2>Un petit mot pour toi</h2><p>${esc(d.note)}</p></div>${preview ? "" : b("🔊 Écouter", "day-listen", "small", 'data-id="note"')}</section>` : "";
  if (d?.play && !all.length) return `<div class="adv">${letter}<section class="panel adv-play">${art("balloon", "big")}<h2>Aujourd’hui, c’est journée de jeu !</h2><p>Pas de mission. Amuse-toi bien !</p>${preview ? "" : b("Aller chez moi →", "world", "primary")}</section></div>`;
  if (!all.length) return `<div class="adv">${letter}<section class="panel adv-play">${art("luna", "big")}<h2>Pas de mission aujourd’hui</h2>${preview ? "" : b("Retour", "home", "primary")}</section></div>`;
  const must = targets(all), extra = all.filter((i) => !must.includes(i)), session = readMission(state.session?.id), wall = blocking(state, now);
  const theme = wall.length ? `<article class="adv-card theme">${art("luna", "who")}<div><h3>Ma révision</h3><p>${wall.map((i) => themeOf(i.theme).name).join(", ")}</p><small>${imposedList(state, now).filter((i) => wall.some((w) => w.theme === i.theme)).map((i) => `${i.good} sur ${i.total}`).join(" · ")}</small></div>${b("J’y vais", "imposed", "primary")}</article>` : "";
  const card = (i) => {
    const s = tale.get(i.id), going = session?.day === day && session.item === i.id && state.session.index < state.session.queue.length;
    const state_ = i.aside ? "Gardée pour une autre fois" : i.done ? s.thanks : s.ask;
    return `<article class="adv-card ${i.done ? "done" : ""} ${i.aside ? "aside" : ""} ${just === i.id ? "just" : ""}" data-mission="${i.id}"><div class="adv-scene"${backdrop(s)}>${art(s.art, "thing")}${art(s.who, "who")}${i.done && !i.aside ? '<b class="adv-check" aria-hidden="true">✓</b>' : ""}</div><div><h3>${s.title}</h3><p>${state_}</p><small>${esc(aim(state, i))}${i.extra ? " · au choix" : ""}</small>${!i.done && i.count ? `<progress max="${i.total}" value="${i.count}" aria-label="${i.count} sur ${i.total}"></progress>` : ""}</div>${i.done || preview ? "" : `<div class="row">${b(going || i.count ? "Continuer" : s.place ? "À l’atelier" : "C’est parti", "day-start", "primary", `data-id="${i.id}"`)}${s.place && !going && !i.forms ? b("Sur fiche","day-sheet","small",`data-id="${i.id}"`) : ""}${b("🔊", "day-listen", "small", `data-id="${i.id}" aria-label="Écouter la mission"`)}</div>`}</article>`;
  };
  const doneAll = must.every((i) => i.done), got = state.completed.includes(giftId(day)), did = must.filter((i) => i.done).length;
  const gift = `<section class="adv-gift ${doneAll && !got ? "ready" : ""} ${got ? "open" : ""}">${art(got ? "cadeaux" : "gift", "big")}<div><h2>${got ? "Bravo pour cette belle journée !" : doneAll ? "Ta surprise est prête !" : "La surprise du jour"}</h2><p>${got ? `Tu as gagné ${GIFT.coins} pièces, ${GIFT.stars} étoiles et ${GIFT.seeds} graines.` : doneAll ? "Tu as fini ton aventure. Ouvre vite !" : `Elle s’ouvre quand ${must.length > 1 ? "tes missions sont finies" : "ta mission est finie"}.`}</p></div>${doneAll && !got && !preview ? b("Ouvrir ma surprise", "day-gift", "primary") : ""}</section>`;
  const free = accessWords(state, now, used), open = !gate(state, now, used).locked && !wall.length;
  return `<div class="adv">${letter}<section class="adv-top">${pips(must)}<h2>${n(did, "mission terminée", "missions terminées")} sur ${must.length}</h2>${free ? `<p>${free}</p>` : ""}${open && !preview ? b("Aller jouer chez moi", "world", "small") : ""}</section>${doneAll ? gift : ""}<div class="adv-cards">${theme}${[...must].sort((x, y) => x.done - y.done).map(card).join("")}</div>${extra.length ? `<h2 class="adv-more">En plus, si tu en as envie</h2><div class="adv-cards">${extra.map(card).join("")}</div>` : ""}${doneAll ? "" : gift}</div>`;
}
// La porte de l'accueil et la bulle de Luna.
export function dayDoor(state, now = Date.now()) {
  const day = keyOf(now), all = missions(state, day);
  if (!all.length) return null;
  const must = targets(all), did = must.filter((i) => i.done).length;
  if (did === must.length) return giftReady(state, day) ? ["day", "Mon aventure du jour", "Ta surprise t’attend !"] : null;
  return ["day", "Mon aventure du jour", did ? `${did} mission${did > 1 ? "s" : ""} sur ${must.length}` : `${n(must.length, "mission")} t’attend${must.length > 1 ? "ent" : ""}`];
}
export function dayTip(state, now = Date.now()) {
  const day = keyOf(now), left = required(missions(state, day)).filter((i) => !i.done);
  if (giftReady(state, day)) return { kind: "day", icon: "🎁", say: "Ta surprise du jour est prête !", title: "Mon aventure du jour", cta: "Je l’ouvre", action: "day" };
  if (!left.length) return null;
  const s = storyOf(state, day, (left.find((i) => i.count) ?? left[0]).id);
  return { kind: "day", icon: "🌟", say: s.ask, title: s.title, cta: "Mon aventure", action: "day" };
}
export function ribbon(state, s) {
  const m = readMission(s.id), t = m && storyOf(state, m.day, m.item);
  return t ? `<div class="adventure-ribbon adv-ribbon">${art(t.who)}<span>${t.title}</span></div>` : "";
}
// Trois essais difficiles de suite : la mission peut attendre un autre jour. Elle ne bloque plus rien.
export function wayOut(state, s) {
  const m = readMission(s?.id);
  return m && stuck(state, m.day, m.item) ? `<div class="notice adv-out">Cette mission est difficile aujourd’hui, et ce n’est pas grave. On peut la garder pour une autre fois.${b("Garder pour une autre fois", "day-aside", "quiet")}</div>` : "";
}
export function missionEnd(state, s, { now = Date.now(), used = 0 } = {}) {
  const m = readMission(s.id), t = storyOf(state, m.day, m.item), all = missions(state, m.day), left = required(all).filter((i) => !i.done), g = gate(state, now, used), gift = giftReady(state, m.day);
  const open = !g.locked && !blocking(state, now).length;
  return `<section class="panel celebration adv-end"><div class="adv-scene big"${backdrop(t)}>${art(t?.art ?? "star", "thing")}${art(t?.who ?? "luna", "who")}</div><h2>${t ? "Mission accomplie !" : "Bravo !"}</h2><p>${t?.thanks ?? ""}</p><p>⭐ ${n(all.find((i) => i.id === m.item)?.n ?? 3, "étoile")} · 🌱 2 graines · 🪙 10 pièces</p>${pips(targets(all))}<p>${gift ? b("Voir ma surprise →", "day", "primary") : left.length ? b("Mes autres missions →", "day", open ? "secondary" : "primary") : b("Mon aventure du jour", "day", "secondary")} ${open && !gift ? b(g.access === "alterne" && left.length ? "C’est mon moment de jeu !" : "Aller jouer", "day-play", "primary") : ""}</p></section>`;
}
