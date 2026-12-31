import { skills, chapters } from "./content.js";
import { validPuzzle, wordModes, newWordGame, wordMenu, wordView, wordTeaser, writeGrid, gridFor, cellsFor, selectedWord, arrowPuzzles, answerWord, nextWord } from './word-workshop.js';
import { hearPoem, logPoem, newPoemGame, nextRound, placeOption, poemGames, poemHint, poemMenu, poemOf, poemReport, poemView, revealWord, touchSlot } from './poetry.js';
import { giveApple, hintPlay, jump, newPlay, nextPlay, playGames, playMenu, playSpeech, playTeaser, playView, submitPlay, toggleSuspect, typeDigit, undoJump, useBasket } from './play-games.js';
import { lunaShows } from './luna-shows.js';
import { chooseTeacher, hintTeacher, newTeacher, nextSheet, teacherCard, teacherMenu, teacherView } from './teacher.js';
import { adultStep, dictationReport, dictationView, excuse, hasVoice, logWord, newDictation, nextWordIn, peekWord, placeTile, setMode, skipWord, takeTile, writeWord } from './dictation.js';
import { approveChallenge, changeChallenge, claimChallenge, currentChallenge, offscreenParentPanel, refuseChallenge, setChallenge } from './offscreen.js';
import { lunaSteps, newCoaching, stepsView, tryStep } from './luna-steps.js';
import { blocking, impose, imposedBanner, imposedChildView, imposedParentPanel, imposedQueue, liftImposed, pending, settleImposed, themeOf } from "./imposed.js";
import { addHomework, homeworkList, notebookView, repairQueue } from './notebook.js';
import { claimTask, listTasks, markTask, openTask, openTasks, removeTask, saveTask, settleTasks, taskOf } from "./tasks.js";
import { draftOf, schoolPanel, taskPage, todayPanel } from "./tasks-ui.js";
import { cap, dayOf, gate, isMission, keyOf, missionId, missions, readMission, readPlayed, setAside, settleProgram, wishOf, writePlayed } from "./program.js";
import { ensureDay, errorsQueue } from "./composer.js";
import { FREE_HANDS, situation, stationFor, moveCargo, cargoValue, cargoOf, thinksFirst } from "./workshops.js";
import { delivered, fieldBoard, sceneHeader, situationText, thinkBoard, updateBoard } from "./workshop-ui.js";
import { art, dayView, missionEnd, openGift, ribbon as dayRibbon, storyOf, wayOut } from "./day-ui.js";
import { editing, programAct, programInput, programPanel, programSubmit, resetProgramUi, todayProgram } from "./program-ui.js";
import { weekBoard } from "./week-proof.js";
import { worksheetAct, worksheetPanel, worksheetView } from "./worksheet.js";
import { activities, activityCards, activityEnd } from "./activities.js";
import {
  marketView,
  marketTeaser,
  marketCount,
  marketStages,
  newMarket,
  marketQuestion,
  answerMarket,
  advanceMarket,
  learningReport,
} from "./market.js";
import {
  discoveryTeaser,
  discoveryParentSummary,
  discoveryView,
  discoveryParentView,
  discoveryAction,
  discoveryInput,
  discoverySubmit,
  resetDiscoveryScreen,
} from "./discovery-ui.js";
import { upgradeDiscovery } from "./discovery.js";
import {
  fresh,
  load,
  save,
  validate,
  KEY,
  LEGACY_KEY,
  plan,
  missing,
  record,
  reward,
  ready,
  mastered,
  evidence,
  easeFor,
  recallFor,
  dayKey,
} from "./core.js";
import { keepCopy, listCopies, readCopy } from "./backups.js";
import { caseAct, casesView, caseSummary } from "./cases.js";
import { scheduled } from "./village.js";
import { chooseQuestion, questionAt, trace, canChange, supportAdvice } from "./revision.js";
import { varietyReport } from "./revision-report.js";
import { revisit } from "./revision-plan.js";
import { ENGLISH, check, nearCheck, diagnostic, explain } from "./exercises.js";
import { exercise as legacyExercise } from "./exercises-v03.js";
import { palBook, palTouch, resetPal } from "./pal-ui.js";
import { postpone, settlePal } from "./luna-memory.js";
import { learnHome, nextStep, subjectView } from "./learn.js";
import { digest, digestPanel } from "./digest.js";
import { pauseBanner, pausePanel, settingOf } from "./pause.js";
import { createPause } from "./pause-ui.js";
import { robotSummary } from "./robot.js";
import { lifeSummary } from "./bourg.js";
import { needsReport } from "./needs.js";
import { addFlag, answerFlag, flagButton, flagId, flagsAlert, flagsPanel, flagsText, settleFlag } from "./flags.js";
import { storyTeaser } from "./story-ui.js";
import { gardenHome, places } from "./home.js";
import { mountWorld, paintPortraits } from "./world-ui.js";
import { wallet, seeds, world, newSeed } from "./world-data.js";
import { needsScratch, syncScratch } from "./scratch.js";
import { crownSrc, luna } from "./realm.js";
import {
  reviewQueue,
  dailyQueue,
  dailyAvailable,
  stickers,
  earnedStickers,
  newStickers,
  weekSummary,
  giftNote,
  exportDue,
} from "./extras.js";
import { followupView } from "./followup.js";
import { bilanView, bilanFinish, bilanTeaser, evaluationParentView, generalFinish, conjugationTeaser } from "./evaluation-ui.js";
import { tierFor, batchById, recordAssessment, outcomeOf, weakQueue, mixQueue } from "./evaluation.js";
import { balance, generalQueue, conjugationQueue, personalizedQueue, probeTier, personFor, completePlacement, rank, servedTier, tierLabel, TIERED, upgradeLevels } from "./progression.js";
import { syncOnce, readConfig, writeConfig, newCode, codeValid, normalizeCode, serviceUrl, isHome, linkFor, readLink } from "./sync.js";
import { subjects, lessonActivity, lessonIntro } from "./lessons.js";
import {
  stages,
  stageDone,
  bridgeCount,
  nextStage,
  createAdventure,
  adventureExercise,
  bridgeScene,
} from "./adventure.js";
import {
  chapterById,
  chapterDone,
  nextChapter,
  createChapter,
  BRIDGE_CHAPTERS,
} from "./story.js";
import { bookView, chapterView, chapterFinish } from "./story-ui.js";
const app = document.querySelector("#app");
const esc = (x) =>
  String(x).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
let state,
  route = "home",
  fatal = "",
  storageError = "",
  lessonId = null,
  parentUnlocked = false,
  parentTab = "today",
  imposedDraft = null,
  rescue = null,
  poemGame = null,
  taskDraft = null,
  taskId = "",
  play = null,
  playGame = "hedgehogs",
  teacher = null,
  dictation = null,
  asking = null,
  activityId = "posed",
  activityGame = null,
  rest = null,
  movedAt = 0,
  fromDay = false,
  justDone = "",
  grace = 0;
const played = readPlayed(localStorage);
let selectedSubject = "Mathématiques",
  lessonStep = 0,
  selectedBook = null,
  chapterId = null;
try {
  state = load(localStorage);
  // Les deux mises à jour se font toujours, avant un seul enregistrement.
  if ([upgradeDiscovery(state), upgradeLevels(state)].some(Boolean)) save(localStorage, state);
} catch (e) {
  fatal = e.message;
  state = fresh();
}

// Synchronisation chiffrée facultative (voir docs/SYNC.md) : hors ligne, tout continue de fonctionner.
let syncStatus = "",
  syncMood = "",
  syncTimer = 0,
  syncBusy = false,
  syncAgain = false;
function syncSoon(delay = 4000) {
  if (!readConfig(localStorage)) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(runSync, delay);
}
async function runSync(manual = false) {
  const config = readConfig(localStorage);
  if (!config || fatal) return;
  // Un échange est déjà en cours : on en refera un juste après, pour ne rien laisser en attente.
  if (syncBusy) return void (syncAgain = true);
  if (!navigator.onLine) {
    syncStatus = "Hors ligne : la synchronisation reprendra seule.";
    syncMood = "wait";
    showSync();
    return;
  }
  syncBusy = true;
  showSync();
  const started = state.modified || 0;
  try {
    const local = state;
    const r = await syncOnce(local, config, undefined, readMemo(), keepMemo);
    // Une mission en pause sur l'accueil peut recevoir la suite jouée ailleurs ; jamais pendant qu'on y répond.
    // Un simple changement de page garde le même état : seule une nouvelle réponse reporte l'échange.
    const apply = r.changed && state === local && (state.modified || 0) === started && ["home", "parent", "imposed", "link", "day"].includes(route);
    const before = dayOf(state)?.at;
    if (apply) state = r.state;
    r.settle(apply || !r.changed);
    if (apply) {
      upgradeDiscovery(state);
      upgradeLevels(state);
      save(localStorage, state);
      prepareDay();
      const d = dayOf(state);
      if (["home", "imposed", "day"].includes(route)) {
        render();
        if (d && d.at !== before && d.by === "parent") toast(d.open ? "Les jeux sont ouverts pour aujourd’hui !" : "Ton programme du jour est arrivé !");
      } else if (route === "parent" && parentUnlocked && ["today", "program"].includes(parentTab) && !editing() && !app.querySelector("details[open]") && !document.activeElement?.closest?.("input, select, textarea")) render();
      // Garder les résultats dépliés et les champs en cours : le prochain
      // changement de page affichera les données reçues.
    }
    // Désactivée entre-temps : on ne la rallume pas.
    if (readConfig(localStorage)?.code === config.code) writeConfig(localStorage, { ...config, last: Date.now() });
    syncMood = "ok";
    syncStatus = "Synchronisé à " + new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) + ".";
  } catch (err) {
    const away = /Failed to fetch|aborted|timed out|NetworkError|Load failed/i.test(err.message);
    syncMood = away ? "wait" : "error";
    syncStatus = away ? (isHome(config.url) ? "NAS injoignable pour le moment : la progression reste sur cet appareil et partira au prochain contact." : "Serveur injoignable pour le moment.") : err.message;
  } finally {
    syncBusy = false;
    if (syncAgain) {
      syncAgain = false;
      syncSoon(500);
    }
    showSync();
  }
}
// L'état de la reprise, visible sur chaque onglet de l'espace parent.
function syncBadge() {
  const c = readConfig(localStorage);
  if (!c) return ["off", "Reprise sur un autre appareil : pas encore activée"];
  const home = isHome(c.url);
  if (syncBusy) return ["busy", "Récupération en cours, attendez avant de commencer"];
  if (syncMood === "wait") return ["wait", `En attente ${home ? "du Wi-Fi de la maison" : "du réseau"} : tout est gardé sur cet appareil`];
  if (syncMood === "error") return ["error", `Reprise impossible : ${syncStatus}`];
  if (!c.last) return ["busy", "Premier échange en attente"];
  const d = new Date(c.last), today = d.toDateString() === new Date().toDateString();
  return ["ok", `Sauvegardé ${today ? "" : `le ${d.toLocaleDateString("fr-FR", { day: "numeric", month: "long" })} `}à ${d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }).replace(":", " h ")}`];
}
const SYNC_DOTS = { ok: "🟢", wait: "🟠", error: "🔴", busy: "🔵", off: "⚪" };
const syncBadgeHtml = () => {
  const [mood, text] = syncBadge();
  return `<span aria-hidden="true">${SYNC_DOTS[mood]}</span> ${esc(text)}`;
};
function showSync() {
  document.querySelectorAll("[data-sync-status]").forEach((el) => { el.textContent = syncStatus; });
  document.querySelectorAll("[data-sync-badge]").forEach((el) => { el.innerHTML = syncBadgeHtml(); });
}
const MEMO_KEY = "academie.sync.memo.v1";
function readMemo() {
  try {
    return JSON.parse(localStorage.getItem(MEMO_KEY)) || {};
  } catch {
    return {};
  }
}
const keepMemo = (memo) => localStorage.setItem(MEMO_KEY, JSON.stringify(memo));
function connect(url, code) {
  const old = readConfig(localStorage);
  if (old?.url !== url || normalizeCode(old.code) !== normalizeCode(code)) localStorage.removeItem(MEMO_KEY);
  writeConfig(localStorage, { url, code: normalizeCode(code).match(/.{1,5}/g).join("-") });
  syncStatus = "Synchronisation en cours…";
}
let incoming = null;
// Le lien reçu est lu puis retiré de l'adresse, pour que le code famille n'y reste pas.
function takeLink() {
  if (!location.hash.startsWith("#relier=")) return false;
  incoming = readLink(location.hash);
  history.replaceState(null, "", location.pathname + location.search);
  if (incoming) route = "link";
  else toast("Ce lien est incomplet. Copiez-le de nouveau depuis l’autre appareil.");
  return Boolean(incoming);
}
takeLink();
window.addEventListener("hashchange", () => takeLink() && render());
function linkPage() {
  if (!incoming) return home();
  return page("Relier cet appareil", `<section class="panel"><h2>Retrouver la même partie ici ?</h2><p>Cet appareil et les autres garderont la même progression, grâce au service <strong>${esc(new URL(incoming.url).host)}</strong>. Rien de ce qui a déjà été fait ici ne sera perdu.</p>${isHome(incoming.url) ? "<p>Restez connecté au Wi-Fi de la maison. Si le navigateur demande l’accès aux appareils du réseau local, choisissez « Autoriser ».</p>" : ""}<div class="row">${button("Relier cet appareil", "link-accept", "primary")}${button("Annuler", "link-cancel")}</div></section>`);
}
function syncPanel() {
  const c = readConfig(localStorage);
  const body = c
    ? `<p>La reprise est <strong>active</strong>. <span data-sync-status role="status">${esc(syncStatus || (c.last ? "Dernier échange réussi : " + new Date(c.last).toLocaleString("fr-FR") + "." : ""))}</span></p><h3>Ajouter un autre appareil</h3><p>Envoyez-vous ce lien, puis ouvrez-le sur l’autre appareil. Il contient votre code famille : ne le partagez pas en dehors de la famille.</p><div class="row">${button("Copier le lien", "sync-link", "primary")}</div><p class="sub">Ou saisissez là-bas l’adresse <strong>${esc(c.url)}</strong> et le code famille <strong>${esc(c.code)}</strong>. Notez ce code : sans lui, la sauvegarde du service est illisible.</p><div class="row">${button("Synchroniser maintenant", "sync-now", "ghost")}${button("Désactiver sur cet appareil", "sync-off", "ghost")}</div>`
    : `<p>Tout ce que fait votre enfant se retrouve sur ses autres appareils : missions, poésie, devoirs, thèmes imposés, cahier, maison, jardin et réglages. La sauvegarde est <strong>chiffrée sur l’appareil</strong> avant d’être envoyée sur votre NAS.</p><label>Adresse du service<input id="sync-url" type="text" inputmode="url" placeholder="http://192.168.1.20/academie-sync.php" autocomplete="off" autocapitalize="off" spellcheck="false"></label><label>Code famille<input id="sync-code" type="text" placeholder="XXXXX-XXXXX-XXXXX-XXXXX" autocomplete="off"></label><p class="sub">Premier appareil : appuyez sur « Créer un code » et notez-le. Autres appareils : saisissez le même code. Si le navigateur demande l’accès au réseau local, choisissez « Autoriser ».</p><div class="row">${button("Créer un code", "sync-gen", "ghost")}${button("Activer", "sync-on")}</div>`;
  return `<section class="panel settings"><p class="eyebrow">Plusieurs appareils</p><h2>Reprendre sur un autre appareil</h2>${body}</section>`;
}
function persist() {
  try {
    if (fatal) return false;
    settleImposed(state);
    settleTasks(state);
    settlePal(state);
    missionsDone(settleProgram(state));
    dailyCopy();
    state.modified = Date.now();
    save(localStorage, state);
    syncSoon();
    storageError = "";
    return true;
  } catch {
    storageError =
      "La sauvegarde est indisponible. Gardez cette page ouverte et exportez votre progression dans l’espace parent.";
    return false;
  }
}
// Une mission du programme finie : sa récompense, une seule fois, où qu'elle ait été terminée.
function missionsDone(ids) {
  const day = keyOf();
  for (const id of ids) {
    const i = dayOf(state, day).items.find((x) => x.id === id), n = ["skill", "errors"].includes(i.kind) ? i.n : 3;
    const won = reward(state, { id: `prog:${day}:${id}`, index: n, queue: Array(n).fill("noun") });
    justDone = id;
    if (won && route !== "mission") setTimeout(() => toast(`Mission accomplie : ${storyOf(state, day, id)?.title ?? "bravo"} ! Tu gagnes ${n} étoiles, 2 graines et 10 pièces.`));
  }
}
const atHome = () => route === "home" && !fatal;
const button = (text, action, cls = "", extra = "") =>
  `<button class="${cls}" data-action="${action}" ${extra}>${text}</button>`;
const item = (id) => items.find((x) => x.id === id);
function toast(text) {
  document.querySelector(".toast")?.remove();
  const el = document.createElement("div");
  el.className = "toast";
  el.role = "status";
  el.textContent = text;
  document.body.append(el);
  setTimeout(() => el.remove(), 5000);
}
const voices = () => window.speechSynthesis?.getVoices?.() ?? [];
let speakTurn = 0;
// « fail » : ce que l'écran fait si aucune voix ne répond ; sinon, un message court.
function speak(text, lang = "fr-FR", { rate = state.settings.slow ? 0.65 : 0.85, fail } = {}) {
  if (!state.settings.sound) return toast("Le son est coupé. Touche 🔇 pour le remettre.");
  const missing = fail ?? (() => toast(lang.startsWith("en") ? "Il n’y a pas de voix anglaise ici. Demande à un adulte de te lire le mot." : "Il n’y a pas de voix française ici. Demande à un adulte de te lire le texte."));
  if (!("speechSynthesis" in window) || hasVoice(voices(), lang) === false) return missing();
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text), turn = ++speakTurn;
  u.lang = lang;
  u.rate = rate;
  // Certains appareils se taisent sans prévenir : sans début de lecture, on propose autre chose.
  const timer = fail && setTimeout(() => turn === speakTurn && missing(), 5000);
  u.onstart = u.onend = () => clearTimeout(timer);
  u.onerror = (e) => {
    clearTimeout(timer);
    // Une lecture coupée par la suivante n'est pas une panne.
    if (turn === speakTurn && !["canceled", "interrupted"].includes(e.error)) missing();
  };
  speechSynthesis.speak(u);
}
// Dictée : la voix manque, le mot peut être regardé ou lu par un adulte.
const canSay = () => state.settings.sound && "speechSynthesis" in window && hasVoice(voices()) !== false;
function voiceMissing(g) {
  if (g !== dictation || g.mode !== "voice" || g.finished) return;
  setMode(g, "look");
  g.trouble = "voice";
  if (route === "dictation") showDictation();
}
const sayWord = (rate) => {
  const g = dictation;
  if (g?.mode === "voice" && !g.finished) speak(g.word, "fr-FR", { ...(rate && { rate }), fail: () => voiceMissing(g) });
};
function showDictation() {
  render();
  const g = dictation, next = g.finished ? "" : g.phase === "solved" ? '[data-action="dictation-next"]' : g.adult ? ".dictation-adult .primary" : g.phase === "build" ? ".dictation-tiles button:not(:disabled)" : "#dictation-input";
  if (next) app.querySelector(next)?.focus({ preventScroll: true });
}
voices();
window.speechSynthesis?.addEventListener?.("voiceschanged", () => dictation && hasVoice(voices()) === false && voiceMissing(dictation));
// Retour d'une page vers la porte de l'accueil qui y mène.
const DOOR = {
  ...Object.fromEntries(["album", "village", "pal", "story", "science"].map((r) => [r, "adventures"])),
  ...Object.fromEntries(["book", "clearing", "bridge", "chapter"].map((r) => [r, "adventures"])),
  ...Object.fromEntries(["cases", "lesson", "words", "bilan", "poem", "play", "notebook", "teacher", "dictation", "activity", "subject", "task"].map((r) => [r, "missions"])),
  "poem-game": "poem",
  "word-game": "words",
  market: "adventures",
  worksheet: "parent-gate",
  "play-game": "play",
  "teacher-game": "teacher",
  "pal-book": "pal",
};
function homeHeader() {
  return `<header class="topbar"><div class="brand"><img src="${crownSrc}" alt=""><div>L’Académie <span>des Aventuriers</span></div></div><div class="top-actions">${screenButton()}${resources()}${button(state.settings.sound ? "🔊" : "🔇", "sound", "home-tool", `aria-label="${state.settings.sound ? "Couper le son" : "Activer le son"}"`)}${button("Parents", "parent-gate", "home-tool")}</div></header>`;
}
const resources = () => `<div class="resources"><span title="Étoiles de progression">⭐ ${state.stars}</span><span title="Pièces à dépenser">🪙 ${wallet(state)}</span><span title="Graines à planter">🌱 ${seeds(state)}</span></div>`;
function header() {
  if (atHome()) return homeHeader();
  return `<header class="topbar"><button class="brand quiet" data-action="home" aria-label="Retour à l’accueil"><img src="${crownSrc}" alt=""><div>L’Académie <span>des Aventuriers</span></div></button><div class="top-actions">${screenButton()}${resources()}${locked() ? "" : '<button data-action="world" class="header-girl" aria-label="Aller chez moi"><canvas data-portrait width="120" height="120"></canvas></button>'}</div></header>`;
}
// Pages qui dessinent leur propre titre : même flèche de retour qu'ailleurs.
const backTo = (to, html) => html.replace(/(<main[^>]*>)/, `$1<div class="page-head">${button("←", to, "quiet", 'aria-label="Revenir"')}</div>`);
function footer() {
  return `<footer class="footer"><span>À petits pas, de grandes découvertes. <br>${readConfig(localStorage) ? "☁️ " + (syncStatus.startsWith("Synchronisé") ? syncStatus : "Reprise active sur les autres appareils.") : "Progression enregistrée sur cet appareil."}</span>${atHome() ? "" : `<div>${button(state.settings.sound ? "🔊 Son" : "🔇 Son", "sound", "quiet small")}${button("⚙ Espace parent", "parent-gate", "quiet small")}</div>`}</footer>`;
}
function page(title, body) {
  return `<main class="page"><div class="page-head">${button("←", route === "activity" && activityGame ? "act-menu" : fromDay && FROM_DAY.includes(route) ? "day" : route === "lesson" && !themed() ? "subject" : DOOR[route] || "home", "quiet", `aria-label="${DOOR[route] ? "Revenir" : "Retour à l’accueil"}"${route === "lesson" ? ` data-subject="${skills.find((x) => x.id === lessonId)?.subject}"` : ""}`)}<h1>${title}</h1></div>${fromDay && FROM_DAY.includes(route) ? `<div class="adventure-ribbon adv-ribbon">${art("luna")}<span>Une mission de mon aventure du jour</span>${button("Mes missions", "day", "small")}</div>` : ""}${body}</main>`;
}
const FROM_DAY = ["dictation", "poem", "poem-game", "task"];
import { milestone, townAction, townView, petView, resetTown, namePet, parentPlanner, setDay } from "./village-ui.js";
import { coach, mountCoach } from "./manipulation.js";

// Deux portes possibles : un thème imposé, qui passe devant tout, et le programme du jour, qui ne ferme que les jeux.
const themed = () => !fatal && blocking(state).length > 0;
const gated = () => !fatal && gate(state, Date.now(), played.used).locked;
const locked = () => themed() || gated();
const toWall = () => (themed() ? go("imposed") : (toast(gate(state, Date.now(), played.used).access === "alterne" ? "Finis d’abord une mission, et un moment de jeu s’ouvre." : "Finis d’abord tes missions, et les jeux s’ouvrent."), go("day")));
// Travailler reste toujours permis : leçons, devoirs, poésie, dictée. Seuls les jeux et les promenades attendent.
const WORK = ["home", "day", "imposed", "parent", "worksheet", "discovery-parent", "link", "missions", "discover", "subject", "lesson", "mission", "notebook", "bilan", "dictation", "poem", "poem-game", "task"];
// Une fin de moment de jeu laisse finir ce qui est commencé.
const lingering = () => grace > Date.now() && !WORK.includes(route) && route === graceRoute;
let graceRoute = "";
// Pendant un thème imposé, les missions préparées par le parent restent ouvertes.
function inProgram() {
  const list = missions(state).filter((i) => !i.done);
  if (route === "day") return missions(state).length > 0;
  if (route === "mission") return isMission(state.session);
  if (route === "lesson") return list.some((i) => i.skill === lessonId);
  if (route === "dictation") return Boolean(dictation?.program);
  return fromDay && ["poem", "poem-game", "task"].includes(route);
}
// Ce qui reste ouvert pendant une révision imposée : l'accueil, la révision, ses leçons et l'espace parent.
function allowedWhileLocked() {
  if (["home", "imposed", "parent", "worksheet", "discovery-parent", "link"].includes(route) || inProgram()) return true;
  if (route === "lesson") return pending(state).some((i) => i.skills.includes(lessonId));
  return route === "mission" && Boolean(state.session?.imposed);
}
// Copies de secours du jour (backups.js) : la première partie de la journée garde l'état de la veille.
let openSubject = "Mathématiques", copies = null, copiedDay = "";
function dailyCopy() {
  if (fatal || copiedDay === dayKey()) return;
  copiedDay = dayKey();
  keepCopy(copiedDay, state).catch(() => {});
}
function rescuePanel() {
  if (!copies) {
    copies = [];
    listCopies().then((list) => {
      copies = list;
      if (list.length && (fatal || (route === "parent" && parentTab === "settings"))) render();
    }).catch(() => {});
  }
  if (!copies.length) return "";
  return `<section class="panel settings rescue"><h2>Copies de secours</h2><p>L’application garde seule une copie par jour sur cet appareil, pendant sept jours. En cas de souci, vous pouvez revenir à l’une d’elles.</p><ul>${copies
    .map((c) => `<li>${new Date(c.day + "T12:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })} : ${c.missions} aventure${c.missions > 1 ? "s" : ""}, ⭐ ${c.stars} ${button("Revenir à cette copie", "copy-restore", "small", `data-day="${c.day}"`)}</li>`)
    .join("")}</ul></section>`;
}
// Remplace toute la progression, après avoir téléchargé celle qui va partir.
function replaceState(imported) {
  // Sauvegarde illisible : c'est le texte d'origine qu'il faut garder, pas l'état vide affiché.
  download(fatal ? localStorage.getItem(KEY) || localStorage.getItem(LEGACY_KEY) || "" : JSON.stringify(state), "academie-avant-import.json");
  fatal = "";
  state = imported;
  // La sauvegarde importée ne descend pas du dernier échange.
  localStorage.removeItem(MEMO_KEY);
  upgradeDiscovery(state);
  upgradeLevels(state);
  resetDiscoveryScreen();
  poemGame = teacher = dictation = play = activityGame = taskDraft = null;
  persist();
  render();
}
// Une révision imposée passe devant la mission en cours, qui attend son retour sans rien perdre.
function park() {
  const s = state.session;
  if (!s || s.imposed) return;
  // Une mission du programme se retrouve d'elle-même : ses réponses sont comptées une à une.
  if (s.index < s.queue.length && !isMission(s)) state.parked = s;
  state.session = null;
}
function unpark() {
  if (!state.parked || state.session || themed() || fatal) return;
  state.session = state.parked;
  delete state.parked;
  persist();
}
function startImposed() {
  if (themed()) park();
  if (state.session) return go("mission");
  const queue = imposedQueue(state, state.settings.length ?? 12);
  if (!queue.length) return go("home");
  start("normal", null, 5, queue, true);
}
// Le jour venu, une journée répétée se prépare toute seule. Une mission terminée ou retirée du programme ne traîne pas.
function prepareDay() {
  if (fatal) return;
  let changed = false;
  if (route !== "parent" || !editing()) changed = ensureDay(state);
  const s = state.session, m = s && readMission(s.id);
  if (m && route !== "mission" && (s.index >= s.queue.length || m.day !== keyOf() || !missions(state).some((i) => i.id === m.item && !i.done))) {
    state.session = null;
    changed = true;
  }
  if (changed) persist();
}
function startDay(id, workshop = true) {
  const day = keyOf(), i = missions(state, day).find((x) => x.id === id);
  if (!i || i.done) return go("day");
  if (i.kind === "words" || i.kind === "task") {
    const t = i.task ? openTask(state, i.task) : null;
    fromDay = true;
    if (t?.kind === "poem") {
      poemGame = null;
      persist();
      return go("poem");
    }
    if (i.kind === "task") {
      taskId = i.task;
      persist();
      return go("task");
    }
    if (dictation?.program !== id || dictation.finished) {
      newDictationGame(Math.max(1, i.total - i.tries));
      dictation.program = id;
    }
    persist();
    go("dictation");
    return sayWord();
  }
  const m = readMission(state.session?.id);
  if (m?.day === day && m.item === id && state.session.index < state.session.queue.length) return go("mission");
  const left = Math.max(1, Math.min(i.goal === "good" ? i.n - i.good : i.n - i.tries, cap(i) - i.tries)), queue = i.kind === "errors" ? errorsQueue(state, left) : Array(left).fill(i.skill);
  if (!queue.length) {
    setAside(state, day, id);
    persist();
    toast("Il n’y a rien à retrouver aujourd’hui. Bravo !");
    return go("day");
  }
  park();
  state.session = {
    contentRevision: 2, progressive: true, workshop: workshop && !!stationFor(i), id: missionId(day, id, crypto.randomUUID().slice(0, 8)), queue, index: 0, seed: crypto.getRandomValues(new Uint32Array(1))[0], started: Date.now(), mode: "normal",
    draft: "", assisted: false, feedback: "", confidence: "", answered: false, order: [],
  };
  persist();
  go("mission");
}
// But « bonnes réponses » : une erreur ajoute une question, sans jamais dépasser une limite raisonnable.
function topUp(s) {
  const m = readMission(s.id), i = m && missions(state, m.day).find((x) => x.id === m.item);
  if (!i || i.goal !== "good" || i.done) return;
  const need = Math.min(i.n - i.good, cap(i) - i.tries), ahead = s.queue.length - s.index - 1;
  for (let k = ahead; k < need; k++) s.queue.push(s.queue[s.index]);
}
const home = () => gardenHome(state, themed() ? "imposed" : gated() ? "day" : "", nextStep(state));
const adventures = () => page("Mon aventure", places(state) + storyTeaser(state) + marketTeaser(state) + discoveryTeaser(state));
// Les anciens écrans de décoration (château, chambre, potager, carte, boutique, souhaits) mènent tous au nouveau lieu.
const MOVED = new Set(["kingdom", "castle", "room", "rooms", "garden", "avatar", "collection", "wish-shop", "legacy-outfits", "map"]);

function current() {
  const s = state.session;
  if (s.adventure !== undefined) return adventureExercise(s);
  const id = s.queue[s.index],
    seed = (s.seed + s.index * 7919) >>> 0;
  if (s.contentRevision !== 2)
    return legacyExercise(id, seed, state.skills[id].level, s.index);
  if (s.questionSeed === undefined) {
    // On ne change de génération qu’à la question suivante, même pour une ancienne sauvegarde.
    s.progressive = true;
    s.questionEase = s.mode !== "general" && s.mode !== "bilan" && easeFor(state, id);
    s.questionTier = s.mode === "general" ? probeTier(state, id, s.id) : s.mode === "bilan" ? 1 : servedTier(state, s, id, s.questionEase);
    // Le programme du parent peut fixer la difficulté de cet exercice.
    const wish = wishOf(state, s);
    if (wish) {
      s.questionEase = wish.ease ?? s.questionEase;
      s.questionTier = wish.tier ?? Math.max(wish.minTier ?? 0, s.questionTier);
    }
    s.stretch = !wish && s.mode !== "general" && s.mode !== "bilan" && TIERED.has(id) && rank(id, s.questionTier) > rank(id, tierFor(state, id));
    s.questionPerson = personFor(state, s, id);
    // Une question déjà posée avant la mise à jour garde son énoncé ; les suivantes viennent des nouvelles listes.
    s.questionBank = 28;
    chooseQuestion(state,s,seed);
    s.qStart = Date.now();
    persist();
  }
  return questionAt(state,s);
}
function bridge() {
  const n = nextStage(state),
    count = bridgeCount(state),
    prep = n === 1 && stageDone(state, 1),
    stage = stages[n];
  return page(
    "Le pont des petits pouvoirs",
    `${bridgeScene(count)}<div class="adventure-steps">${stages.map((s, i) => `<div class="${stageDone(state, i) ? "done" : ""}"><span>${stageDone(state, i) ? "✓" : i + 1}</span>${s.title}</div>`).join("")}</div><section class="panel"><p class="eyebrow">🦄 ${prep ? "Un petit pouvoir à préparer" : count === 3 ? "Le chemin est ouvert" : "Une aventure, à ton rythme"}</p><h2>${stage?.title || "Bienvenue de l’autre côté !"}</h2><p class="intro-lesson">${prep ? "Nous avons posé la deuxième partie du pont. Avant les déterminants, retrouvons encore quelques noms sans aide. Tout ce que tu as construit reste en place." : stage?.story || "Grâce à tes aventures, le passage est réparé. Le renard a une histoire pour toi."}</p>${stage ? `<div class="notice">${stage.lesson}</div>${button("🔊 Écouter Luna", "bridge-audio")} ${button(state.session ? "Reprendre ma mission →" : prep ? "Préparer mon pouvoir →" : "Essayer avec Luna →", state.session ? "resume" : "bridge-start", "primary")}` : button("Traverser →", "clearing", "primary")}<p class="sub">Tu peux faire une seule partie aujourd’hui et revenir quand tu veux.</p></section>`,
  );
}
function clearing() {
  if (bridgeCount(state) < 3) return bridge();
  return page(
    "La clairière des histoires",
    `<section class="clearing-scene"><span>🌲</span><span>🦊</span><span>🌳</span><h2>Tu as trouvé mon petit refuge !</h2></section><article class="panel"><p class="eyebrow">Un nouveau lieu dans ton aventure</p><h2>Le renard et les trois passages</h2><p class="passage">Le renard attendait près de la rivière. « Je voyais le château, mais je ne pouvais pas le rejoindre. »<br>Luna lui montre le pont : « Nous avons compté, cherché les mots et essayé encore. »<br>Le renard pose une petite graine dans sa main. « Alors, plantons une histoire ensemble. »</p>${button("🔊 Écouter l’histoire", "clearing-audio")} ${button("Retrouver mon jardin", "world", "primary")}</article>`,
  );
}
function start(mode = "normal", id = null, count = 5, forced = null, imposed = false) {
  if (themed() && !forced) return startImposed();
  if (state.session) {
    route = "mission";
    render();
    return;
  }
  const queue = forced
    ? forced
    : id
    ? Array(count).fill(id)
    : mode === "review"
      ? reviewQueue(state)
      : mode === "daily"
        ? dailyQueue(state)
        : mode === "weak"
          ? weakQueue(state)
          : mode === "mix"
            ? mixQueue(state)
        : plan(state, mode === "mini" ? 5 : (state.settings.length ?? 12));
  const evened = !imposed && !themed() && !id && ["normal", "mini", "weak", "mix", "personal"].includes(mode) ? balance(state, queue) : queue;
  if (!queue.length) {
    route = "discover";
    render();
    return;
  }
  state.session = {
    contentRevision: 2,
    progressive: true,
    id: crypto.randomUUID(),
    queue: evened,
    index: 0,
    seed: crypto.getRandomValues(new Uint32Array(1))[0],
    started: Date.now(),
    mode,
    draft: "",
    assisted: false,
    feedback: "",
    confidence: "",
    answered: false,
    order: [],
    ...(!forced && !id && ["normal","mini"].includes(mode) ? {mixedPlan:true,priority:scheduled(state,Date.now())} : {}),
    ...(imposed || themed() ? { imposed: true } : {}),
  };
  persist();
  go("mission");
}
let albumNew = [];
function album() {
  const got = earnedStickers(state);
  return page(
    "Mon album d’autocollants",
    `<p class="sub">${got.length} autocollant${got.length > 1 ? "s" : ""} sur ${stickers.length}. Ils se collent tout seuls quand tu accomplis quelque chose de beau.</p><div class="album">${stickers
      .map((s) => {
        const has = got.includes(s.id);
        return `<div class="sticker ${has ? "got" : "locked"} ${albumNew.includes(s.id) ? "fresh" : ""}"><span class="sticker-icon" aria-hidden="true">${has ? s.icon : "◇"}</span><strong>${has ? s.name : "À découvrir"}</strong><small>${s.how}</small>${albumNew.includes(s.id) ? '<i class="sticker-new">Nouveau !</i>' : ""}</div>`;
      })
      .join("")}</div>`,
  );
}
function discover() {
  return page("J’apprends", learnHome(state));
}
const pausedActivity = (id) => (state.activity?.id === id && activities[id].allowed?.(state, state.activity.game) !== false ? state.activity.game : null);
// Fin d'une partie : la récompense du jour, puis plus rien en pause.
function closeActivity(a, g) {
  g.finished = true;
  delete state.activity;
  g.gift = Boolean(reward(state, { id: `act:${a.id}:${a.rewardId(g)}:${dayKey()}`, index: 3, queue: Array(3).fill("noun") }));
}
function activityPage() {
  const a = activities[activityId], g = activityGame;
  return page(a.title, !g ? a.menu(state, pausedActivity(a.id)) : g.finished ? activityEnd(state, a, g) : a.view(g, state) + flagLine());
}
// La question à l'écran, telle qu'un adulte devra la relire (flags.js).
function shownQuestion() {
  const s = state.session;
  if (route === "mission" && s && s.index < s.queue.length) {
    const q = current(), order = q.type === "order" && s.order.length ? s.order.map((n) => q.words[n]).join(" ") : "";
    return { kind: q.skill, from: skills.find((x) => x.id === q.skill).name, answer: s.answered ? s.draft || order : "", ref: `graine ${s.questionSeed ?? s.seed}, niveau ${s.questionTier ?? "-"}, forme ${s.questionVariant ?? "-"}`,
      q: { prompt: q.audio ? `${q.prompt} (mot entendu : ${q.audio})` : q.prompt, passage: q.passage, options: q.options ?? q.words, expected: q.displayAnswer || q.answer } };
  }
  const a = activities[activityId], g = activityGame, q = route === "activity" && g && !g.finished ? a.flag?.(g) : null;
  return q ? { kind: a.id, from: a.title, q, answer: "", ref: q.step ?? "" } : null;
}
function flagLine() {
  const x = shownQuestion();
  return x ? flagButton(state, flagId(x.kind, x.q)) : "";
}
// Un geste dans un atelier : le module répond, l'application enregistre.
// Jusqu'à Chrome 140 au moins, « nearest » ignore scroll-margin quand l'élément est déjà à l'écran, même caché sous une barre collée.
function reveal(el) {
  if (!el) return;
  el.scrollIntoView({ block: "nearest" });
  const box = el.getBoundingClientRect(), css = getComputedStyle(el), over = box.top - parseFloat(css.scrollMarginTop), under = box.bottom + parseFloat(css.scrollMarginBottom) - innerHeight;
  if (over < 0) scrollBy({ top: over, behavior: "instant" });
  else if (under > 0) scrollBy({ top: Math.min(under, over), behavior: "instant" });
}
function activityDo(name, data, viaKey = false) {
  if (name === "open") {
    if (!Object.hasOwn(activities, data.id)) return;
    activityId = data.id;
    activityGame = null;
    // Une leçon précise est demandée : on y va tout droit, sauf si une partie attend déjà.
    if (!data.f || pausedActivity(data.id)) return go("activity");
    name = "start";
  }
  const a = activities[activityId];
  if (name === "menu") {
    activityGame = null;
    return go("activity");
  }
  if (name === "start" || name === "resume") {
    if (locked()) return toWall();
    const game = name === "resume" ? pausedActivity(a.id) : a.start(state, data);
    if (!game) return go("activity");
    activityGame = game;
    state.activity = { id: a.id, at: Date.now(), game };
    persist();
    return go("activity");
  }
  const g = activityGame;
  if (!g || g.finished) return;
  if (name === "listen") return speak(a.speech(g));
  const r = viaKey ? a.key?.(g, name) : a.act(g, name, data) || {};
  if (!r) return;
  if (r.entry && state.skills[r.entry.skill].status !== "not_seen") {
    const { skill, ...result } = r.entry;
    state.skills[skill].status = "seen";
    record(state, skill, result);
  }
  a.settle?.(state, g);
  if (g.finished) closeActivity(a, g);
  else state.activity = { id: a.id, at: Date.now(), game: g };
  persist();
  if (r.go) {
    activityGame = null;
    go(r.go);
    if (g.gift) toast("Tu gagnes 3 étoiles, 2 graines et 10 pièces !");
    return true;
  }
  if (g.finished) return go("activity");
  render();
  if (r.focus) app.querySelector(r.focus)?.focus({ preventScroll: true });
  reveal(app.querySelector(".act-feedback:not(:empty)"));
  if (r.say) speak(r.say);
  return true;
}
function bilanPage() {
  return page("Le bilan de Luna", bilanView(state));
}
function lesson() {
  const skill = skills.find((s) => s.id === lessonId);
  const tier = tierFor(state, lessonId);
  const blocked =
    state.skills[lessonId].status === "seen" ? [] : missing(state, lessonId);
  const first = blocked.length ? skills.find((s) => s.id === blocked[0]) : null;
  const seen = state.skills[lessonId].status === "seen";
  return page(
    skill.name,
    `<div class="lesson-path"><span>1 · Je découvre</span><span>2 · J’essaie</span><span>3 · Je pars en mission</span></div><section class="panel ludic-lesson"><p class="eyebrow">${skill.icon} ${skill.subject} · AVEC LUNA</p><h2>Un petit pouvoir à comprendre.</h2>${first ? `<div class="notice prep-advice">🦄 Luna te conseille de commencer par « ${first.name} », mais c’est toi qui choisis. ${themed() ? "" : button("Préparer : " + first.name, "lesson", "small", `data-id="${first.id}"`)}</div>` : ""}<p class="intro-lesson">${lessonIntro(lessonId, tier) || skill.lesson}</p>${button("🔊 Écouter", "lesson-audio")}${lessonActivity(lessonId, lessonStep, tier)}<div class="lesson-launch"><div><h3>Prête à essayer ?</h3><p>5 petits défis · des indices si tu en as besoin · 🪙 10 pièces</p></div>${themed() ? (inProgram() ? button("Retour à mes missions →", "day", "primary") : button("Retour à ma révision →", "imposed-start", "primary")) : button(state.session ? "Reprendre ma mission →" : "À moi d’essayer →", state.session ? "resume" : "lesson-start", "primary")}${seen && !state.session && !themed() ? button("S’entraîner davantage →", "practice", "secondary", `data-id="${lessonId}"`) : ""}</div>${button("← Toutes les leçons", "subject", "quiet", `data-subject="${skill.subject}"`)}</section>`,
  );
}
function bookPage() {
  return page("Le Grand Livre des Lucioles", bookView(state, selectedBook || undefined));
}
function chapterPage() {
  const c = chapterById(chapterId);
  if (!c || chapterDone(state, c.n)) return bookPage();
  return page(c.title, chapterView(state, c.n, lessonStep));
}
function mission() {
  const s = state.session;
  if (!s) return home();
  if (s.index >= s.queue.length) return finish();
  const q = current(),
    skill = skills.find((x) => x.id === q.skill),
    pct = (s.index / s.queue.length) * 100;
  const ribbon = s.mode === "general" ? "Bilan général · CE1"
    : s.mode === "conjugation" ? "Je conjugue au présent"
    : s.mode === "personal" ? "Ma mission personnalisée" : "";
  const daily = isMission(s), exit = daily ? wayOut(state, s) : "";
  const levelLabel = s.progressive && TIERED.has(q.skill) && s.mode !== "general" && !q.eased
    ? ` · ${tierLabel(q.skill, s.questionTier)}${s.stretch && !s.questionGuided ? " · ✨ petit défi" : ""}` : "";
  let input = "";
  if (q.type === "exchange") {
    const exchanged = s.draft === "1,3";
    input = `<div class="exchange-board"><div><strong>${exchanged ? "Une dizaine" : "Les clous à regrouper"}</strong><div class="cube-tray ${exchanged ? "bundled" : ""}">${Array.from({ length: 10 }, () => '<span class="cube"></span>').join("")}</div></div><div><strong>Les unités restantes</strong><div class="cube-tray">${'<span class="cube"></span>'.repeat(3)}</div></div></div><p class="notice">${exchanged ? "10 + 3 = 13. Le rangement a changé, le nombre de clous est resté le même." : "Compte les dix cubes à gauche. Nous allons en faire une seule barre."}</p>${button(exchanged ? "✓ Une dizaine formée" : "Regrouper dix cubes", "exchange", "", exchanged || s.answered ? "disabled" : "")} ${button("Valider mon rangement", "exchange-check", "primary", !exchanged || s.answered ? "disabled" : "")}`;
  }
  if (q.type === "sortword")
    input = `<div class="word-bank sorting">${q.words.map((w, i) => button(esc(w), "sort-select", s.order[0] === i ? "selected" : "", `data-index="${i}" aria-pressed="${s.order[0] === i}" ${s.answered ? "disabled" : ""}`)).join("")}</div>${button(`${q.destination}<br><small>${s.order.length ? `Déposer « ${esc(q.words[s.order[0]])} »` : "Choisis d’abord un mot"}</small>`, "sort-place", "word-house", !s.order.length || s.answered ? "disabled" : "")}`;
  if (q.type === "choice")
    {
    // La bonne réponse n'est montrée qu'une fois les petites étapes terminées.
    const wrong = s.answered && s.adventure === undefined && !check(q, s.draft) && !nearCheck(q, s.draft),
      shown = s.answered && !(wrong && coachingFor(s, q) && guiding(s)), mine = (v) => s.answered && v === s.draft;
    input = `<div class="choices">${q.options.map((v) => {
      const right = check(q, v) && (shown || (mine(v) && s.answered));
      return button(`${esc(v)}${right ? "<small>✓ La bonne réponse</small>" : mine(v) ? "<small>Ton choix</small>" : ""}`, "answer", `${mine(v) ? "chosen" : ""} ${right ? "good" : ""}`, `data-value="${esc(v)}" ${s.answered ? "disabled" : ""}`);
    }).join("")}</div>`;
  }
  if (q.type === "input") {
    const numeric = /^\d+$/.test(q.answer) && (q.numeric || ["number", "addition", "subtract", "problem", "multiplication", "add_carry", "sub_borrow"].includes(q.skill));
    const pad = numeric && !s.answered && navigator.maxTouchPoints > 0;
    input = `<form class="answer" id="answer-form"><label class="sr-only" for="answer-input">Ta réponse</label><input id="answer-input" autocomplete="off" maxlength="150" inputmode="${pad ? "none" : numeric ? "numeric" : "text"}" value="${esc(s.draft)}" ${s.answered ? "disabled" : ""}><button class="primary" ${s.answered ? "disabled" : ""}>Valider</button></form>`;
    if (pad) input += `<div class="number-pad" role="group" aria-label="Clavier numérique">${[1,2,3,4,5,6,7,8,9,0].map(n => button(n, "digit", "", `data-key="${n}"`)).join("")}${button("⌫ Effacer", "digit", "", 'data-key="erase"')}</div>`;
  }
  if (q.type === "blocks") {
    const v = s.draft.split(",").map(Number),
      t = v[0] || 0,
      u = v[1] || 0;
    input = `<div class="blocks">${[
      ["Dizaines", t, "tens", "▰"],
      ["Unités", u, "units", "▪"],
    ]
      .map(
        ([name, n, key, icon]) =>
          `<div><strong>${name}</strong><output>${icon.repeat(n) || "—"}</output><div class="row">${button("−", "block", "", `data-part="${key}" data-step="-1" aria-label="Retirer une ${name.toLowerCase()}" ${s.answered ? "disabled" : ""}`)}<span>${n}</span>${button("+", "block", "", `data-part="${key}" data-step="1" aria-label="Ajouter une ${name.toLowerCase()}" ${s.answered ? "disabled" : ""}`)}</div></div>`,
      )
      .join(
        "",
      )}</div>${button("Valider", "block-check", "primary", s.answered ? "disabled" : "")}`;
  }
  if (q.type === "order")
    input = `<div class="word-zone" aria-label="Ta phrase">${s.order.map((n, i) => button(esc(q.words[n]), "word-remove", "", `data-index="${i}" ${s.answered ? "disabled" : ""}`)).join("") || '<span class="muted">Touche les mots dans le bon ordre.</span>'}</div><div class="word-bank">${q.words.map((w, i) => button(esc(w), "word", "", `data-index="${i}" ${s.order.includes(i) || s.answered ? "disabled" : ""}`)).join("")}</div><p>${button("Valider ma phrase", "order-check", "primary", s.answered ? "disabled" : "")}</p>`;
  const field = q.type === "field";
  if(field) input = !s.answered && thinksFirst(q,s) ? thinkBoard(q,s.draft,navigator.maxTouchPoints > 0) : fieldBoard(q,s.cargo,s.answered,s.guess);
  const fatigue =
    (state.history.slice(-3).length === 3 &&
      state.history.slice(-3).every((e) => e.skip || !e.correct)) ||
    (!rest?.on() && Date.now() - s.started > 20 * 60000);
  return `<main class="exercise${field ? " field-mission" : ""}">${ribbon ? `<div class="adventure-ribbon">${ribbon}</div>` : daily && !field ? dayRibbon(state, s) : ""}${s.adventure !== undefined ? `<div class="adventure-ribbon">🌉 ${stages[s.adventure].title} · ${bridgeCount(state)}/3 parties du pont</div>` : s.chapter !== undefined ? `<div class="adventure-ribbon">📖 Chapitre ${s.chapter} · ${esc(chapterById(s.chapter).title)}</div>` : ""}<div class="row" style="justify-content:space-between">${daily ? button("← Mes missions", "day", "quiet") : button("← Faire une pause", "home", "quiet")}<span class="muted">${s.index + 1} / ${s.queue.length} petits défis</span></div><div class="progress" role="progressbar" aria-label="Mission" aria-valuemin="0" aria-valuemax="${s.queue.length}" aria-valuenow="${s.index}"><span style="width:${pct}%"></span></div><section class="panel challenge">${field ? sceneHeader(q) : ""}<div class="task-prompt"><p class="eyebrow">${skill.icon} ${skill.name}${levelLabel}</p>${s.note && s.noteAt === s.index ? `<div class="notice recall-note">🦄 ${esc(s.note)}</div>` : ""}${q.eased && !s.answered ? `<div class="notice ease-note">🦄 ${s.questionGuided?esc(supportAdvice(state,s)):"Cet exemple est un peu plus facile pour repartir doucement."}${q.support && q.hint && !s.questionGuided ? ` Petit coup de pouce : ${esc(q.hint)}` : ""}</div>` : ""}${q.passage ? `<div class="passage">${q.passage}</div>` : ""}${q.guided ? `<div class="notice">🦄 On essaie ensemble. ${stages[s.adventure].lesson}</div>` : ""}<h2 role="heading" aria-level="1" ${scratchMark(q, `${s.id}:${s.index}`)}>${q.prompt}</h2>${button(q.audio ? "▶ Écouter le mot" : "🔊 Écouter la consigne", "read", "small")}${q.audio ? `<details><summary>Si le son ne fonctionne pas · aide adulte</summary><p>Mot à lire : <strong>${q.audio}</strong>. Utiliser cette aide ne valide pas une réussite autonome.</p>${button("Utiliser cette aide", "hint", "small")}</details>` : ""}${q.visual ? `<div class="visual">${q.visual}</div>` : ""}</div><div class="task-controls">${input}</div>${
    !s.answered
      ? `${askingNow(s) ? certainty(s) : ""}<div class="row">${button(s.hints ? "💡 Encore un indice" : "💡 Un indice", "hint", "quiet")}${button("🤷 Je ne sais pas", "skip", "quiet")}${!askingNow(s)&&canChange(s,q.skill)?button("↻ Essayer autrement","another-format","quiet small rv-switch"):""}</div>`
      : ""
  }${s.feedback ? `<div class="feedback" role="status">${luna} ${feedbackHtml(s, q)}${guiding(s)||!forCoach(q) ? "" : coach(state,forCoach(q))}${s.answered && !guiding(s) ? `<br>${button(s.index + 1 === s.queue.length ? (s.mode === "general" ? "Terminer le bilan →" : "Terminer ma mission →") : coaching?.done && coaching.key === `${s.id}:${s.index}` && s.queue[s.index + 1] === q.skill ? "Un défi presque pareil →" : "Un autre défi →", "next", "primary")}` : ""}</div>` : ""}${exit || (fatigue ? `<div class="notice">On a déjà bien travaillé. Tu peux rentrer et te reposer. Ta mission t’attendra.${button("Faire une pause", "home", "quiet")}</div>` : "")}${flagLine()}</section></main>`;
}
// Le parcours guidé de la question ratée en cours, gardé en mémoire le temps de la question.
let coaching = null;
// Le calcul à manipuler est celui qui résout la question, y compris à rebours.
const forCoach = q => q.coachingPrompt ? { ...q, prompt: q.coachingPrompt } : q.variant ? null : q;
function coachingFor(s, q) {
  // Un bilan mesure : on y garde l'explication simple.
  if (!forCoach(q)||["bilan", "general"].includes(s.mode)) return null;
  const key = `${s.id}:${s.index}`;
  if (coaching?.key !== key) coaching = newCoaching(key, forCoach(q)) || { key, none: true };
  return coaching.none ? null : coaching;
}
const guiding = (s) => Boolean(s.answered && coaching && !coaching.none && !coaching.done && !coaching.skipped && coaching.key === `${s.id}:${s.index}`);
// Après les étapes, la même notion revient tout de suite plutôt qu'à la fin de la mission.
function bringCloser(s) {
  const id = s.queue[s.index], later = s.queue.indexOf(id, s.index + 2);
  if (later < 0 || s.queue[s.index + 1] === id || s.noteAt === s.index + 1 || ["bilan", "general", "conjugation", "personal"].includes(s.mode)) return;
  s.queue.splice(later, 1);
  s.queue.splice(s.index + 1, 0, id);
}
// Après une erreur : le constat, la confusion probable, un dessin, puis l'explication écrite.
function feedbackHtml(s, q) {
  const lines = s.feedback.split("\n").map(esc),
    last = state.history.at(-1);
  const wrong = s.answered && s.adventure === undefined && last?.skill === q.skill && !last.correct;
  if (!wrong){
    const success=q.type==="field"&&s.answered&&last?.mission===s.id&&last?.pos===s.index&&last.correct;
    return success ? delivered(q)+esc(q.why)+(last.assisted||situation(q,s.guess)?"<br>"+lines.join("<br>"):"") : lines.join("<br>");
  }
  const show = lunaShows(q),
    at = lines.findIndex((l) => l.startsWith("Il fallait répondre")),
    why = at - 1;
  if (at < 1) return lines.join("<br>");
  // D'abord refaire le raisonnement par petites questions ; l'explication complète vient après.
  const c = coachingFor(s, q);
  if (c && !c.done && !c.skipped) return `${lines.slice(0, why).join("<br>")}<br>On le refait, un petit pas à la fois.${stepsView(c)}`;
  // Deux erreurs récentes sur un calcul : proposer de le comprendre en jouant.
  const again = state.history.filter((e) => e.skill === q.skill).slice(-4).filter((e) => !e.correct).length >= 2;
  const game = !again ? "" : ["subtract", "sub_borrow"].includes(q.skill) ? "hedgehogs" : ["addition", "add_carry"].includes(q.skill) ? "frog" : "";
  return `${lines.slice(0, why).join("<br>")}<br><strong class="right-answer">${lines[at]}</strong>${c?.done ? stepsView(c) : ""}${show ? `${show}<details class="why"><summary>Lire l’explication</summary><p>${lines[why]}</p></details><p>${lines.slice(at + 1).join("<br>")}</p>` : `<p>${lines[why]}<br>${lines.slice(at + 1).join("<br>")}</p>`}<p>${button("🔊 Écouter l’explication", "explain-audio", "small")}${game && !locked() ? ` ${button(`${game === "frog" ? "🐸 Comprendre avec la grenouille" : "🍎 Comprendre avec les hérissons"}`, "play-open", "small", `data-game="${game}"`)}` : ""}</p>`;
}
// Après une erreur : dire clairement que ce n'est pas ça, pourquoi, et ce qu'il fallait répondre.
function wrongFeedback(q, value, skip, d) {
  let e = { why: "", slip: "" };
  try {
    e = explain(q, value);
  } catch {}
  const mine = !skip && String(value).trim() ? `Tu as répondu « ${String(value).trim().slice(0, 40)} ». ` : "";
  const lines = [
    skip ? "Regardons ensemble." : `Ce n’est pas tout à fait ça. ${mine}`.trim(),
    e.slip,
    e.why || d.text,
    `Il fallait répondre : ${q.displayAnswer || q.answer}.`,
    "On essaiera un autre exemple.",
  ].filter(Boolean);
  return lines.join("\n");
}
// « Tu es sûre ? » : une question sur trois, sur une notion déjà un peu connue, avant de montrer la réponse.
function wantsCertainty(s, q) {
  return s.index % 3 === 2 && !s.assisted && s.adventure === undefined && !["bilan", "general"].includes(s.mode) &&
    ["input", "choice"].includes(q.type) && state.history.filter((e) => e.skill === q.skill).length >= 3;
}
// La réponse de tête est gardée telle quelle : elle ne se change plus une fois les objets en main.
function openBoard(s, guess) {
  if (guess !== FREE_HANDS && !/^\d{1,3}$/.test(guess)) return toast("Écris un nombre, ou touche « Je préfère manipuler d’abord ».");
  s.guess = guess === FREE_HANDS ? guess : String(Number(guess));
  s.draft = "";
  persist();
  render();
  reveal(app.querySelector(".atelier-board"));
  app.querySelector(".atelier-board button:not(:disabled)")?.focus({ preventScroll: true });
}
const askingNow = (s) => (!s.answered && asking?.key === `${s.id}:${s.index}` ? asking : null);
function certainty(s) {
  return `<fieldset class="confidence certainty"><legend>Tu as répondu « ${esc(askingNow(s).value.slice(0, 60))} ». Tu es sûre ?</legend>${[
    ["unsure", "🤔 J’ai deviné"],
    ["sure", "🙂 Je crois"],
    ["very", "😎 J’en suis sûre"],
  ].map(([v, t]) => button(t, "certainty", "", `data-value="${v}"`)).join("")}</fieldset>${button("Je change ma réponse", "certainty-back", "quiet small")}`;
}
function answer(value, skip = false) {
  const s = state.session;
  if (!s || s.answered) return;
  const q = current();
  if (!skip && !String(value).trim()) {
    toast("Écris une réponse ou choisis « Je ne sais pas ».");
    return;
  }
  // Dans un atelier où les objets donnent la réponse, le premier nombre ouvre le plateau : il compte, mais ne termine rien.
  if (!skip && thinksFirst(q, s)) return openBoard(s, String(value).trim());
  if (!skip && !s.confidence && wantsCertainty(s, q)) {
    asking = { key: `${s.id}:${s.index}`, value: String(value) };
    if (q.type !== "blocks") s.draft = String(value);
    render();
    app.querySelector(".certainty")?.scrollIntoView({ block: "nearest" });
    return;
  }
  asking = null;
  const near = !skip && nearCheck(q, value);
  const correct = !skip && (near || check(q, value));
  const d = diagnostic(q, value), moment = situation(q, s.guess), helped = Boolean(moment) && moment !== "verification";
  record(
    state,
    q.skill,
    {
      correct,
      skip,
      assisted: s.assisted || skip || Boolean(q.guided) || Boolean(q.support) || helped,
      dimension: q.dimension,
      fingerprint: q.fingerprint,
      ...trace(q),
      ...(moment && !skip ? { scaffold: moment } : {}),
      confidence: s.confidence,
      error: correct ? "" : skip ? "dont_know" : d.code,
      // Détails pour le suivi parent (jamais envoyés nulle part, restent dans la sauvegarde locale)
      prompt: String(q.prompt).replace(/<[^>]*>/g, "").slice(0, 140),
      answer: skip ? "" : String(moment === "entrainement" ? s.guess : value).slice(0, 80),
      expected: String(q.displayAnswer || q.answer).slice(0, 80),
      ...(s.qStart && Date.now() - s.qStart <= 180000 ? { ms: Date.now() - s.qStart } : {}),
      hints: s.hints || 0,
      ease: Boolean(q.eased),
      ...(s.progressive ? { tier: s.questionTier } : {}),
      ...(q.person !== undefined ? { person: q.person } : {}),
      ...(s.mode === "general" ? { probe: true } : {}),
      ...(s.mode === "bilan" ? { assessment: true } : {}),
      mission: String(s.id).slice(0, 60),
      pos: s.index,
    },
    Date.now(),
  );
  if (q.type !== "blocks") s.draft = String(value);
  s.answered = true;
  const shown = shownQuestion();
  if (shown) answerFlag(state, flagId(shown.kind, shown.q), skip ? "Je ne sais pas" : value);
  s.feedback = near
    ? `Bien vu, tu as la bonne idée ! Ça s’écrit : ${q.displayAnswer || q.answer}. Regarde les lettres et on le réécrira ensemble.`
    : correct
    ? moment && !(s.assisted || q.guided || q.support)
      ? situationText(q, s.guess)
      : s.assisted || q.guided || q.support
      ? "Tu as utilisé l’aide pour avancer. Nous réessaierons avec un nouvel exemple."
      : s.adventure !== undefined
        ? stages[s.adventure].strategy
        : ["Tu as trouvé ! Garde cette stratégie pour le prochain défi.", "Bravo, tu as réussi toute seule !", "Bien joué ! Prête pour la suite ?"][s.index % 3]
    : wrongFeedback(q, value, skip, d);
  if (s.mode === "bilan") recordAssessment(state, q.skill, s.id, outcomeOf(correct, s.assisted || skip || Boolean(q.guided) || Boolean(q.support), skip));
  topUp(s);
  if(!correct&&!isMission(s)){
    const pre=revisit(s,q.skill,recallFor(state,q.skill));
    if(pre){
      s.note = "On reprend « "+skills.find(x=>x.id===pre).name+" » pour repartir sur de bonnes bases.";
      s.noteAt=s.index+1;
    }
  }
  persist();
  render();
  if (correct && !skip) {
    const hatch=milestone(state);
    if (hatch) app.querySelector(".challenge .feedback")?.insertAdjacentHTML("afterbegin",hatch);
    celebrate(Boolean(hatch));
  }
  app.querySelector(".challenge .feedback")?.scrollIntoView({ block: "nearest" });
}
function next() {
  const s = state.session;
  if (!s?.answered) return;
  s.index++;
  for(const key of ["cargo","questionTable","questionTurn","questionVariant","questionGuided","questionHelp","questionLevel","changed","guess","stretch"]) delete s[key];
  delete s.questionSeed;
  delete s.questionEase;
  delete s.questionTier;
  delete s.questionPerson;
  delete s.qStart;
  Object.assign(s, {
    hints: 0,
    draft: "",
    assisted: false,
    feedback: "",
    confidence: "",
    answered: false,
    order: [],
  });
  const done = s.index === s.queue.length;
  if (done && s.mode === "general") completePlacement(state, s);
  // Une mission du programme reçoit sa récompense dès sa dernière réponse (missionsDone).
  if (done && !isMission(s)) reward(state, s);
  persist();
  // Fin d'une mission : envoi immédiat (pas d'attente) pour retrouver la progression ailleurs.
  if (done) syncSoon(300);
  render();
  if (done) celebrate(true);
  scrollTo({ top: 0, behavior: "instant" });
  moment();
}
function imposedFinish() {
  const left = pending(state), open = left.length && !themed(), more = gated();
  return `<section class="panel celebration"><div class="emoji">${open ? "🌸" : left.length ? "🌱" : "🏆"}</div><h2>${open ? "Ta part du jour est faite !" : left.length ? "Tu avances bien !" : "Révision validée !"}</h2><p>${open ? more ? "Bravo ! Tes missions du jour t’attendent." : "Bravo, tout est ouvert pour aujourd’hui." : left.length ? "Il reste encore quelques réussites à trouver. Tu peux continuer ou faire une petite pause." : more ? "Bravo ! Tes missions du jour t’attendent." : "Bravo, tout est ouvert."}</p>${left.map((i) => `<p><strong>${themeOf(i.theme).name}</strong> : ${i.good} réussite${i.good > 1 ? "s" : ""} sur ${i.total}</p>`).join("")}<p>⭐ ${state.session.queue.length} étoiles d’aventure · 🌱 2 graines · 🪙 10 pièces</p>${giftNote(state)}<p>${left.length ? button("Continuer ma révision →", "imposed-next", open ? "secondary" : "primary") + " " : ""}${button("Retour au menu principal", "finish-home", left.length && !open ? "secondary" : "primary")}</p></section>`;
}
function finish() {
  if (isMission(state.session)) return page("Mon aventure du jour", missionEnd(state, state.session, { used: played.used }));
  if (state.session.mode === "general") return page("Bilan général terminé !", generalFinish(state));
  if (state.session.mode === "bilan") return page("Série terminée !", bilanFinish(state, state.session));
  if (state.session.chapter !== undefined)
    return page("Chapitre terminé !", chapterFinish(state, state.session));
  if (state.session.adventure !== undefined) {
    const count = bridgeCount(state);
    return page(
      count === 3 ? "Le pont est réparé !" : "Une partie du pont est posée !",
      `${bridgeScene(count)}<section class="panel celebration"><h2>${count === 3 ? "La clairière t’attend." : "Regarde ce que tes efforts ont construit."}</h2><p>Tu as cherché, manipulé et essayé. La suite peut attendre : rien ne disparaîtra.</p><p>⭐ ${state.session.queue.length} étoiles d’aventure · 🌱 2 graines · 🪙 10 pièces</p>${giftNote(state)}${button(count === 3 ? "Découvrir la clairière →" : "Revenir au pont →", "bridge-finish", "primary")} ${button("Retour au menu principal", "finish-home", "secondary")} ${button("Planter mes graines", "finish", "quiet")}</section>`,
    );
  }
  return page(
    "Une aventure de plus !",
    state.session.imposed ? imposedFinish() : state.session.mode === "daily" ? `<section class="panel celebration"><div class="emoji">☀️</div><h2>Échauffement terminé !</h2><p>Ta mémoire est bien réveillée.</p><p>⭐ 3 étoiles d’aventure · 🌱 2 graines · 🪙 10 pièces</p>${giftNote(state)}<p>${button("Continuer avec ma mission →", "daily-next", "primary")} ${button("Retour au menu principal", "finish-home", "secondary")}</p></section>` : `<section class="panel celebration"><div class="emoji">🌟</div><h2>Bravo, mission accomplie !</h2><p>Tu as pris le temps de chercher, d’essayer et d’apprendre.<br>Tu gagnes <strong>2 graines</strong> à planter dans ton jardin.</p><p>⭐ ${state.session.queue.length} étoiles d’aventure · 🌱 2 graines · 🪙 10 pièces</p>${giftNote(state)}<p class="sub">Les étoiles racontent tes aventures. Elles ne sont pas une note.</p><p>${button("Retour au menu principal", "finish-home", "primary")} ${button("Planter mes graines", "finish", "secondary")}${new Set(state.session.queue).size === 1 ? " " + button("Encore des défis sur ce thème", "practice", "secondary", `data-id="${state.session.queue[0]}"`) : ""}</p></section>`,
  );
}
function adventureReport() {
  const rows = stages
    .map((stage) => {
      const entries = state.history.filter(
        (e) => e.fingerprint.startsWith("bridge:") && e.skill === stage.skill,
      );
      if (!entries.length) return "";
      const independent = entries.filter(
        (e) => e.correct && !e.assisted && !e.skip,
      );
      const last = entries.at(-1);
      return `<p><strong>${skills.find((s) => s.id === stage.skill).name}</strong> : ${independent.length ? "des exemples réussis sans aide" : "premiers essais accompagnés"}. ${last.skip || !last.correct ? "À reprendre tranquillement avec un exemple différent." : "À retrouver plus tard pour vérifier ce qui reste en mémoire."}</p>`;
    })
    .join("");
  return `<section class="panel adventure-report"><p class="eyebrow">L’aventure du pont</p><h2>${bridgeCount(state)} parties construites sur 3</h2>${rows || "<p>Une première histoire pour manipuler, comprendre puis essayer sans aide.</p>"}<p class="sub">La construction récompense le travail réalisé. Elle ne certifie pas la maîtrise d’une notion.</p></section>`;
}
function openParentSpace() {
  parentUnlocked = true;
  parentTab = "today";
  if (!editing()) resetProgramUi();
}
function gatePanel() {
  return page(
    "Espace parent",
    `<section class="panel"><h2>Cette porte est pour les grands.</h2><p>${state.settings.pin && !rescue ? "Entrez votre code parent à quatre chiffres." : rescue ? `Code oublié : combien font ${rescue[0]} × ${rescue[1]} ?` : "Pour ouvrir les réglages, combien font 7 × 8 ?"}</p><form id="gate-form" class="answer"><label class="sr-only" for="gate">Réponse du parent</label><input id="gate" inputmode="numeric" maxlength="4" autocomplete="off"><button class="primary">Ouvrir</button></form>${state.settings.pin && !rescue ? button("J’ai oublié le code", "pin-rescue", "quiet small") : ""}<p class="sub">Protection contre les clics accidentels, pas un contrôle d’accès sécurisé.</p></section>`,
  );
}
function discoveryParentPage() {
  return parentUnlocked
    ? discoveryParentView(state, { sessionActive: Boolean(state.session) })
    : gatePanel();
}
function weekPanel() {
  const w = weekSummary(state),
    max = Math.max(1, ...w.days.map((d) => d.answered)),
    name = (id) => skills.find((s) => s.id === id)?.name ?? id,
    day = (t) => new Date(t).toLocaleDateString("fr-FR", { weekday: "short" });
  return `<section class="panel week-panel"><p class="eyebrow">Cette semaine</p><h2>${w.answered ? `${w.answered} petits défis, ${w.solo} réussis sans aide.` : "Pas encore de défis cette semaine."}</h2><div class="week-bars" role="img" aria-label="Défis par jour sur 7 jours : ${w.days.map((d) => day(d.start) + " " + d.answered).join(", ")}">${w.days.map((d) => `<div><span style="height:${Math.round((d.answered / max) * 56) + (d.answered ? 4 : 2)}px"></span><small>${day(d.start)}</small></div>`).join("")}</div>${w.solid.length ? `<p>🌷 <strong>Solide :</strong> ${w.solid.map((r) => name(r.skill)).join(", ")}.</p>` : ""}${w.toRevisit.length ? `<p>🌱 <strong>À reprendre tranquillement :</strong> ${w.toRevisit.map((r) => name(r.skill)).join(", ")}.</p>` : ""}${!w.solid.length && !w.toRevisit.length && w.answered ? "<p>Il faut encore quelques défis par notion pour dire ce qui est solide.</p>" : ""}<p class="sub">Un repère pour en parler ensemble, pas une note. Les aides et les « Je ne sais pas » ne comptent pas comme des réussites.</p></section>`;
}
const backupNote = () => exportDue(state)
  ? `<div class="backup-note" role="note"><span>💾 Pensez à garder une copie de la progression.</span>${button("Exporter", "export", "small secondary")}${button("Plus tard", "export-later", "small quiet")}</div>`
  : "";
const otherPoems = () => openTasks(state).filter((i) => i.kind === "poem" && i.id !== state.poem?.task);
// Ce qui remonte dans « Aujourd'hui » : seulement ce qui attend un geste du parent.
function parentAlerts() {
  const out = [], [mood, words] = syncBadge();
  if (state.offscreen?.claimed) out.push(`<div class="alert" role="note"><span>🏡 Défi sans écran annoncé : ${esc(currentChallenge(state).text)}</span>${button("Valider le défi", "offscreen-approve", "small")}${button("Pas encore fait", "offscreen-refuse", "small quiet")}</div>`);
  if (mood === "error") out.push(`<div class="alert" role="note"><span>🔴 ${esc(words)}</span>${button("Voir les réglages", "parent-tab", "small", 'data-to="settings"')}</div>`);
  return [...out, flagsAlert(state), backupNote()].filter(Boolean);
}
function parent() {
  if (!parentUnlocked) return gatePanel();
  const recent = state.history.slice(-12),
    touched = [...new Set(recent.map((e) => e.skill))];
  const summary = `<section class="panel travel-report"><p class="eyebrow">Le carnet de voyage</p><h2>${state.completed.length} aventures, à son rythme.</h2><p>Les étoiles récompensent la participation. La maîtrise repose sur des preuves distinctes et espacées ; les notions non abordées ne sont jamais des faiblesses.</p>${
      touched
        .map((id) => {
          const s = state.skills[id];
          return `<p>${mastered(s, id) ? "🌷" : ready(s, id) ? "🌿" : "🌱"} <strong>${skills.find((x) => x.id === id).name}</strong> — ${mastered(s, id) ? "preuves variées et rappels espacés" : ready(s, id) ? "premières réussites autonomes, à consolider" : "en cours d’apprentissage"}${s.due ? " · rappel prévu le " + new Date(s.due).toLocaleDateString("fr-FR") : ""}</p>`;
        })
        .join("") ||
      "<p>Aucune réponse pour le moment. Indiquez les notions déjà travaillées ou commencez par une découverte.</p>"
    }<p class="sub">Prochaine mission : ${[...new Set(plan(state, 5))].map((id) => skills.find((x) => x.id === id).name).join(", ") || "une découverte choisie ensemble"}.</p></section>`;
  const settings = `<section class="panel settings"><h2>Code parent</h2><p>${state.settings.pin ? "Votre code à quatre chiffres protège cet espace." : "Pour l’instant, cet espace s’ouvre avec un calcul. Choisissez un code que votre enfant ne connaît pas."}</p><form id="pin-form"><label>${state.settings.pin ? "Nouveau code" : "Code"} (4 chiffres) <input name="pin" type="text" inputmode="numeric" maxlength="4" autocomplete="off"></label><button class="primary">Enregistrer</button> ${state.settings.pin ? button("Retirer le code", "pin-clear", "small", 'type="button"') : ""}</form></section><section class="panel settings"><h2>Séances, voix et affichage</h2><label>Longueur d’une mission <select id="length">${[[5, "Courte · 5 défis"], [8, "Moyenne · 8 défis"], [12, "Longue · 12 défis"]].map(([n, t]) => `<option value="${n}" ${(state.settings.length ?? 12) === n ? "selected" : ""}>${t}</option>`).join("")}</select></label><label><input type="checkbox" id="sound-on" ${state.settings.sound ? "checked" : ""}> Voix et sons</label><label><input type="checkbox" id="slow" ${state.settings.slow ? "checked" : ""}> Voix plus lente</label><label><input type="checkbox" id="textsize" ${state.settings.textSize === "large" ? "checked" : ""}> Texte plus grand</label><label><input type="checkbox" id="motion" ${state.settings.motion ? "checked" : ""}> Animations douces</label><label>Prénom de l’enfant <input id="profile-name" type="text" maxlength="40" value="${esc(state.name)}"></label></section><section class="panel settings"><h2>Sauvegarde</h2><div class="row">${button("Exporter la sauvegarde JSON", "export")}${button("Importer une sauvegarde", "import")}<input type="file" id="import-file" accept="application/json,.json" hidden></div><p class="sub">Sauvegarde locale à cet appareil et à cette adresse. Exportez régulièrement pour changer de navigateur ou de tablette. L’import remplace la progression ; une copie de l’état actuel est téléchargée avant remplacement.</p></section>`;
  const lessons = () => `<section class="lessons-parent"><h2>Notions vues en classe et leçons</h2><p>Indiquez ce qui a été vu en classe. « Pas encore abordé » écarte la leçon des missions et des bilans.</p>${[...new Set(skills.map((s) => s.subject))].map((sub, k) => `<details class="course-fold" name="lessons" ${sub === openSubject ? "open" : ""} data-lessons="${sub}"><summary>${sub} (${skills.filter((s) => s.subject === sub).length} leçons)</summary><div class="parent-grid">${skills.filter((s) => s.subject === sub)
      .map((s) => {
        const p = state.skills[s.id];
        return `<section class="skill-row"><div class="skill-top"><h3>${s.icon} ${s.name}</h3><select data-status="${s.id}" aria-label="Statut scolaire : ${s.name}" ${state.session ? "disabled" : ""}>${[
          ["unknown", "À vérifier"],
          ["seen", "Déjà travaillé"],
          ["not_seen", "Pas encore abordé"],
        ]
          .map(
            ([v, t]) =>
              `<option value="${v}" ${p.status === v ? "selected" : ""}>${t}</option>`,
          )
          .join(
            "",
          )}</select></div><p>${s.subject} · Prérequis : ${s.pre.map((id) => skills.find((x) => x.id === id).name).join(", ") || "aucun"}.</p><div class="stats">${[
          ["recognition", "Reconnaissance"],
          ["manipulation", "Manipulation"],
          ["production", "Autonomie"],
          ["transfer", "Transfert"],
          ["memory", "Mémoire"],
        ]
          .map(([d, t]) => {
            const es = evidence(p, d);
            return `<span>${t} : ${es.length ? es.filter((e) => e.correct).length + "/" + es.length : "à observer"}</span>`;
          })
          .join(
            "",
          )}</div><p>${p.evidence.filter((e) => e.skip).length} demandes « Je ne sais pas » · ${p.evidence.filter((e) => e.assisted && !e.skip).length} réponses avec aide</p><div class="row">${button("Repartir des bases", "lesson", "small", `data-id="${s.id}" ${state.session ? "disabled" : ""}`)}${button("Mini-bilan", "assessment", "small", `data-id="${s.id}" ${state.session ? "disabled" : ""}`)}</div></section>`;
      })
      .join(
        "",
      )}</div></details>`).join("")}<p class="notice">${state.session ? "Une mission est en cours : les changements de statut attendront sa fin. " : ""}${skills.length} notions disponibles. La sélection couvre une partie du CE1. Comparez les résultats avec le travail en classe. Aucune donnée envoyée à une IA.</p></section>`;
  const tabs = {
    today: () => todayProgram(state) + todayPanel(state, { alerts: parentAlerts() }),
    program: () => programPanel(state, imposedParentPanel(state, imposedDraft) + parentPlanner(state)),
    school: () => `${schoolPanel(state, taskDraft)}<h2 class="parent-title">Organiser le travail</h2>${lessons()}${worksheetPanel(state)}${offscreenParentPanel(state)}`,
    progress: () => `${flagsPanel(state)}${weekBoard(state)}<h2 class="parent-title">Bilans détaillés</h2>${digestPanel(state)}${varietyReport(state,[caseSummary(state),robotSummary(state),lifeSummary(state)].filter(Boolean).join(" · "),Date.now(),state.life?.shop?needsReport(state,(id)=>skills.find((s)=>s.id===id)?.name??id).map((n)=>`${n.name} (${n.why.toLowerCase()})`).join(", "):"")}${summary}${weekPanel()}${evaluationParentView(state)}${dictationReport(state)}${poemReport(state)}${followupView(state)}${discoveryParentSummary(state)}${adventureReport()}${learningReport(state)}`,
    settings: () => settings + pausePanel(state) + syncPanel() + rescuePanel(),
  };
  const badge = parentTab === "settings" ? `<p class="sync-badge" data-sync-badge role="status">${syncBadgeHtml()}</p>` : "";
  return page("L’espace parent", `<nav class="parent-tabs" aria-label="Rubriques">${[["today", "Aujourd’hui"], ["program", "Programme"], ["school", "École et devoirs"], ["progress", "Ses progrès"], ["settings", "Réglages"]].map(([id, t]) => button(t, "parent-tab", "", `data-tab="${id}" aria-pressed="${parentTab === id}"`)).join("")}</nav><div class="parent-space">${rest ? pauseBanner(rest.clock, Date.now()) : ""}${badge}${tabs[parentTab]()}</div>`);
}
// Le bouton qui vient de servir garde le focus quand la page se redessine.
function heldButton() {
  const el = document.activeElement;
  if (!el?.dataset?.action || !app.contains(el)) return "";
  return "button" + Object.entries(el.dataset).map(([k, v]) => `[data-${k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())}="${CSS.escape(v)}"]`).join("");
}
function render() {
  if (MOVED.has(route)) route = "world";
  if (["home", "missions", "discover", "world", "adventures"].includes(route)) unpark();
  if (themed() && !allowedWhileLocked()) {
    route = "imposed";
    toast("Termine d’abord ta révision, et tout s’ouvrira.");
  } else if (gated() && !WORK.includes(route) && !lingering()) {
    toast(gate(state, Date.now(), played.used).access === "alterne" ? "Finis une mission, et un moment de jeu s’ouvre." : "Finis d’abord tes missions, et les jeux s’ouvrent.");
    route = "day";
  }
  document.body.classList.toggle("no-motion", !state.settings.motion);
  document.body.classList.toggle("at-home", atHome());
  document.body.classList.toggle("in-world", route === "world" && !fatal);
  document.body.classList.toggle("text-large", state.settings.textSize === "large");
  let body;
  if (fatal) {
    body = page(
      "Préservons ta sauvegarde",
      `<div class="panel"><p>${esc(fatal)}</p>${button("Télécharger la sauvegarde brute", "export-raw")} ${button("Importer une sauvegarde", "import", "primary")}<input type="file" id="import-file" accept="application/json,.json" hidden></div>${rescuePanel()}`,
    );
  } else
    body =
      {
        home,
        link: linkPage,
        imposed: () => (pending(state).length ? page("Ma révision", imposedChildView(state)) : home()),
        day: () => page("Mon aventure du jour", dayView(state, { used: played.used, just: justDone })),
        adventures,
        village: () => page("Mon village", townView(state)),
        pal: () => page("Mon compagnon", petView(state)),
        "pal-book": () => page("Ce que tu m’as appris", palBook(state)),
        market: () => backTo("adventures", marketView(state)),
        words: () => backTo("missions", wordMenu(state)),
        notebook: () => page("Mon cahier à réparer", notebookView(state)),
        play: () => page(playGames[playGame].title, playMenu(state, playGame)),
        "play-game": () => page(playGames[playGame].title, play ? playView(play) : playMenu(state, playGame)),
        activity: activityPage,
        teacher: () => page("Je suis la maîtresse", teacherMenu()),
        "teacher-game": () => page("Je suis la maîtresse", teacher ? teacherView(teacher) : teacherMenu()),
        dictation: () => (dictation ? page("La dictée magique", dictationView(dictation)) : discover()),
        poem: () => page("Ma poésie", poemMenu(state, otherPoems())),
        task: () => (listTasks(state).some((i) => i.id === taskId) ? page("Mon devoir", taskPage(listTasks(state).find((i) => i.id === taskId))) : discover()),
        "poem-game": () => poemGame ? page(poemGames[poemGame.kind].title, poemView(poemGame)) : page("Ma poésie", poemMenu(state, otherPoems())),
        'word-game': () => wordView(state),
        discovery: () => discoveryView(state),
        "discovery-parent": discoveryParentPage,
        worksheet: () => (parentUnlocked ? page("Une fiche à imprimer", worksheetView()) : parent()),
        missions: discover,
        cases: () => page("Les enquêtes de Luna", casesView(state)),
        subject: () => page(selectedSubject, subjectView(state, selectedSubject)),
        bilan: bilanPage,
        world: () => '<main class="world-page"><h1 class="sr-only">Chez Alma, ma maison et mon jardin</h1></main>',
        bridge,
        clearing,
        book: bookPage,
        chapter: chapterPage,
        discover,
        lesson,
        mission,
        album,
        parent,
        story: () =>
          page(
            "La petite graine de Luna",
            `<article class="panel passage">Luna trouve une graine au bord du chemin. Elle la plante près du château. Le dragon lui apporte de l’eau. Ensemble, ils attendent.<p>Un matin, une petite feuille apparaît.</p>« Elle a pris son temps », dit Luna. « Comme nous quand nous apprenons. »<p>${button("🔊 Écouter l’histoire", "story-audio", "small")}</p></article>`,
          ),
        science: () =>
          page(
            "L’observatoire",
            `<section class="panel"><h2>Regarder, se demander, observer.</h2><p>Choisis une plante près de chez toi. Dessine une feuille aujourd’hui. Dans quelques jours, observe-la de nouveau : qu’est-ce qui a changé ?</p>${button("Explorer le vivant", "lesson", "primary", 'data-id="living"')}</section>`,
          ),
      }[route]?.() || home();
  const held = heldButton();
  app.innerHTML =
    `<div class="shell">${header()}${storageError ? `<div class="notice error" role="alert">${storageError}</div>` : ""}${body}${footer()}</div>`.replaceAll(
      "🪙",
      '<span class="coin-symbol" aria-hidden="true">✦</span>',
    );
  foldParent();
  if (held) app.querySelector(held)?.focus({ preventScroll: true });
  mountCoach(app);
  mountWorld(worldCtx, fatal ? null : route === "world" ? "play" : atHome() ? "home" : null);
  paintPortraits(app, state);
  syncScratch(app, scratchFill);
}
// L'énoncé que le brouillon accompagne, seulement quand il y a vraiment un calcul.
function scratchMark(q, key) {
  const text = String(q.prompt).replace(/<[^>]*>/g, "");
  return needsScratch(q.skill, text) ? `data-scratch="${esc(text)}" data-scratch-key="${esc(key)}"` : "";
}
// « Écrire 65 dans ma réponse » : recopie seulement. C'est toujours elle qui valide.
function scratchFill() {
  const field = app.querySelector("#answer-input, #disc-input");
  if (field && !field.disabled && field.inputMode !== "text")
    return (value) => {
      field.value = value;
      field.dispatchEvent(new Event("input", { bubbles: true }));
      field.scrollIntoView({ block: "nearest" });
    };
  if (route === "activity" && activityId === "problem-stories" && app.querySelector(".ps-pad"))
    return (value) => ["back", "back", "back", ...value].forEach((key) => activityDo("key", { key }));
  return null;
}
// Espace parent : l'essentiel d'abord, le reste replié sous son titre. Un panneau ouvert le reste.
const openFolds = new Set();
const FOLDS = ["lessons-parent", "imposed-parent", "digest", "pal-why", "travel-report", "week-panel", "week-report", "general-panel", "map-report", "fluency-report", "follow-report", "disc-parent-summary", "adventure-report", "attempts-report", "dictation-parent", "poem-parent", "offscreen-parent", "sheet-parent", "planner", "prog-models", "prog-exams"];
function foldParent() {
  if (route !== "parent" || !parentUnlocked) return;
  for (const key of FOLDS) {
    const panel = app.querySelector(`section.${key}`);
    if (!panel || (key === "offscreen-parent" && state.offscreen?.claimed)) continue;
    const fold = document.createElement("details"), title = document.createElement("summary");
    fold.className = "parent-fold";
    fold.dataset.fold = key;
    fold.open = openFolds.has(key);
    title.textContent = FOLD_TITLES[key] ?? panel.querySelector("h2").textContent;
    fold.addEventListener("toggle", () => (fold.open ? openFolds.add(key) : openFolds.delete(key)));
    panel.replaceWith(fold);
    fold.append(title, panel);
  }
}
const FOLD_TITLES = {
  "lessons-parent": "Notions vues en classe et leçons", "imposed-parent": "Imposer un thème", digest: "En bref, sur deux semaines", "pal-why": "Pourquoi Luna propose ça ?", "travel-report": "Le carnet de voyage", "week-panel": "Les défis jour par jour", "week-report": "Rapport de la semaine",
  "general-panel": "Bilan général : 20 défis en maths et en français", "map-report": "Carte des petits pouvoirs", "fluency-report": "Rapidité et difficulté",
  "follow-report": "Suivi détaillé, notion par notion", "disc-parent-summary": "Découvertes", "adventure-report": "Aventures", "attempts-report": "Les 60 derniers essais",
  "dictation-parent": "Dictée : mots sus et à revoir", "poem-parent": "Poésie : jeux et récitations", "offscreen-parent": "Défi à la maison, sans écran", "sheet-parent": "Fiche à imprimer", planner: "Priorités de la semaine",
};
const worldCtx = { fieldStart:id=>locked()?toWall():startDay(id), investigate:id=>{
  if(locked())return toWall();
  caseAct(state,{caseCmd:"open",caseIndex:id});persist();go("cases");
}, state: () => state, persist: () => persist(), go: (to) => go(to), speak: (text) => speak(text, "fr-FR", { fail: () => {} }) };
function newDictationGame(count) {
  dictation = newDictation(state, Math.random, canSay(), count);
  if (dictation.mode === "look") dictation.trouble = state.settings.sound ? "voice" : "sound";
}
// Un devoir s'ouvre sur son propre contenu ; une dictée commencée se poursuit au même mot.
function taskDo(what, { id, kind }) {
  if (what === "open") {
    const i = openTask(state, id);
    if (!i) return go("missions");
    persist();
    if (i.kind === "poem") {
      poemGame = null;
      return go("poem");
    }
    if (i.kind === "dictation") {
      if (dictation?.task !== id || dictation.finished) newDictationGame();
      return go("dictation");
    }
    taskId = id;
    return go("task");
  }
  if (what === "listen") return speak(taskOf(state, id)?.text ?? "");
  if (what === "claim") {
    claimTask(state, id);
    persist();
    return render();
  }
  if (!parentUnlocked) return;
  const form = ["new", "kind", "edit", "cancel"].includes(what);
  if (what === "new") taskDraft = taskDraft && !taskDraft.kind ? taskDraft : { kind: "" };
  if (what === "kind") taskDraft = { kind, title: "", due: "", text: "", author: "", words: "", skill: "" };
  if (what === "edit") taskDraft = draftOf(taskOf(state, id));
  if (what === "cancel") taskDraft = null;
  if (what === "done") markTask(state, id, true);
  if (what === "reopen") markTask(state, id, false);
  if (what === "remove") {
    if (!confirm(`Supprimer « ${listTasks(state).find((i) => i.id === id)?.name ?? "ce devoir"} » ? Les essais déjà faits restent dans ses progrès.`)) return;
    removeTask(state, id);
    if (taskDraft?.id === id) taskDraft = null;
  }
  if (form) parentTab = "school";
  else if (persist()) toast({ done: "Devoir terminé.", reopen: "Le devoir est de nouveau à faire.", remove: "Le devoir est supprimé." }[what]);
  render();
  if (form && what !== "cancel") {
    const panel = app.querySelector("#task-panel");
    panel?.scrollIntoView({ block: "start" });
    panel?.querySelector("input, textarea, .task-kinds button")?.focus({ preventScroll: true });
  } else if (what === "cancel") app.querySelector(".task-add")?.focus({ preventScroll: true });
}
function dayDo(what, id) {
  const day = keyOf();
  if (what === "start") return startDay(id);
  if (what === "sheet") return startDay(id,false);
  if (what === "listen") {
    const t = id === "note" ? null : storyOf(state, day, id);
    return speak(t ? `${t.title}. ${t.ask}` : dayOf(state, day)?.note ?? "");
  }
  if (what === "gift") {
    if (!openGift(state, day)) return;
    persist();
    render();
    celebrate(true);
    return app.querySelector(".adv-gift")?.scrollIntoView({ block: "center" });
  }
  if (what === "aside") {
    const m = readMission(state.session?.id);
    if (!m) return;
    setAside(state, m.day, m.item);
    state.session = null;
    persist();
    toast("D’accord, on la garde pour une autre fois.");
    return go("day");
  }
  if (what === "play") {
    if (isMission(state.session)) state.session = null;
    persist();
    return go("world");
  }
}
const programCtx = () => ({
  state, persist, render, toast,
  tab: (id) => { parentTab = id; render(); scrollTo({ top: 0, behavior: "instant" }); },
  top: () => scrollTo({ top: 0, behavior: "instant" }),
  show: (sel) => app.querySelector(sel)?.scrollIntoView({ block: "start" }),
  focus: (sel) => app.querySelector(sel)?.focus({ preventScroll: true }),
});
function discoveryCtx() {
  return {
    state,
    persist,
    render,
    go,
    speak,
    toast,
    startMission: (id) => start("mini", id),
    download,
    now: () => Date.now(),
    seed: () => crypto.getRandomValues(new Uint32Array(1))[0],
    uuid: () => "d:" + crypto.randomUUID(),
  };
}
function go(to) {
  if (!["parent", "worksheet", "discovery-parent"].includes(to)) parentUnlocked = false;
  // Quitter une leçon déjà finie ne laisse rien en pause.
  const lesson = activities[activityId];
  if (route === "activity" && to !== "activity" && activityGame && !activityGame.finished && lesson.closable?.(activityGame)) {
    closeActivity(lesson, activityGame);
    activityGame = null;
    persist();
  }
  if (["home", "missions", "world", "adventures", "parent"].includes(to)) fromDay = false;
  if(to!=="village"&&to!=="pal")resetTown();
  if (!["village", "pal", "pal-book"].includes(to)) resetPal();
  const moved = route !== to;
  // Partir d'elle-même termine le moment de jeu.
  if (to !== graceRoute) grace = 0;
  route = to;
  if (["home", "day", "missions", "parent"].includes(to)) prepareDay();
  render();
  if (to === "day") justDone = "";
  scrollTo({ top: 0, behavior: "instant" });
  guardBack();
  moment();
  // Au clavier et au lecteur d'écran, la nouvelle page commence par son titre.
  if (moved) {
    const title = app.querySelector("h1, [aria-level='1']");
    title?.setAttribute("tabindex", "-1");
    title?.focus({ preventScroll: true });
  }
}
// Le bouton Retour de la tablette remonte d'une page dans l'application au lieu de la quitter.
function guardBack() {
  if (route !== "home" && !history.state?.inside) history.pushState({ inside: true }, "");
}
window.addEventListener("popstate", () => {
  if (route === "home") return;
  const up = app.querySelector(".page-head > button[data-action]");
  up ? up.click() : go("home");
  guardBack();
});
function sheetDo(action, data) {
  if (!parentUnlocked) return;
  const r = worksheetAct(state, action, data);
  if (r.go) go(r.go);
  if (r.render) render();
  if (r.toast) toast(r.toast);
  if (r.print) window.print();
}
function download(text, name) {
  const url = URL.createObjectURL(
    new Blob([text], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function screenButton() {
  if (!document.fullscreenEnabled) return "";
  const full = Boolean(document.fullscreenElement);
  const title = full ? "Quitter le plein écran" : "Plein écran";
  return `<button class="screen-mode" data-action="fullscreen" aria-label="${title}" title="${title}"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${full ? "M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5" : "M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5"}"/></svg><span>${title}</span></button>`;
}
document.addEventListener("fullscreenchange", () => {
  const b = app.querySelector(".screen-mode");
  if (b) b.outerHTML = screenButton();
});

function celebrate(final) {
  if (!state.settings.motion || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const burst = document.createElement("div");
  burst.className = "star-burst";
  burst.setAttribute("aria-hidden", "true");
  for (let i = 0; i < (final ? 36 : 14); i++) {
    const star = document.createElement("i");
    star.textContent = ["⭐", "✨", "💜", "🌸"][i % 4];
    star.style.left = (i % 2 ? 92 : 8) + "%";
    star.style.setProperty("--dx", (i % 2 ? -1 : 1) * (Math.random() * 38 - 6) + "vw");
    star.style.setProperty("--dy", -(25 + Math.random() * (final ? 65 : 42)) + "vh");
    star.style.animationDelay = i * 18 + "ms";
    burst.append(star);
  }
  app.append(burst);
  setTimeout(() => burst.remove(), 2400);
}

app.addEventListener("click", (e) => {
  const b = e.target.closest("[data-action]");
  if (!b || b.disabled) return;
  const a = b.dataset.action;
  if(a==="case-read" && route==="cases"){
    const lines=app.querySelectorAll(".case-page h3, .case-page p");
    speak([...lines].map(el=>el.textContent).join(" "));
    return;
  }
  if(a==="field-free"){
    const s=state.session;
    if(route==="mission"&&s&&!s.answered&&s.index<s.queue.length&&thinksFirst(current(),s))openBoard(s,FREE_HANDS);
    return;
  }
  if(a==="field-move"||a==="field-check"){
    const s=state.session;
    if(route!=="mission"||!s||s.answered||s.index>=s.queue.length)return;
    const q=current();
    if(q.type!=="field"||thinksFirst(q,s))return;
    if(a==="field-check"){
      const value=cargoValue(q,cargoOf(q,s.cargo));
      return value ? answer(value) : toast("Termine ta préparation avant de valider.");
    }
    s.cargo=moveCargo(q,s.cargo,Number(b.dataset.k));
    updateBoard(app,q,s.cargo,b,s.guess);
    persist();
    return;
  }
  if(a==="cases"){
    if(locked())return toWall();
    const changed=caseAct(state,b.dataset);
    persist();
    if(route!=="cases")return go("cases");
    render();if(changed)scrollTo({top:0,behavior:"instant"});
    return;
  }
  if(a==="another-format"){
    const s=state.session;
    if(!s||!canChange(s,s.queue[s.index])||askingNow(s))return;
    if(app.querySelector("#answer-input")?.value.trim())return toast("Tu as commencé ta réponse. Efface-la pour changer.");
    const q=current();
    chooseQuestion(state,s,(s.questionSeed+987541)>>>0,Date.now(),{...q,...trace(q)});
    s.changed=true;s.qStart=Date.now();coaching=null;
    persist();render();app.querySelector(".task-prompt")?.scrollIntoView({block:"nearest"});
    return;
  }
  if (a.startsWith("town-")) {
    townAction(b,{state,go,render,persist,celebrate});
    // Les jeux du village redessinent leur cadre sans repasser par « render ».
    if (!app.querySelector(".scratch-open-button")) syncScratch(app, scratchFill);
    return;
  }
  if (a === "fullscreen") {
    const request = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    request.catch(() => toast("Le plein écran est indisponible dans ce navigateur."));
    return;
  }
  if (a === "digit") {
    const field = app.querySelector("#answer-input");
    if (!field || field.disabled) return;
    const key = b.dataset.key;
    const start = field.selectionStart, end = field.selectionEnd;
    const from = key === "erase" && start === end ? Math.max(0, start - 1) : start;
    if (key !== "erase" && field.value.length - (end - start) >= field.maxLength) return;
    field.setRangeText(key === "erase" ? "" : key, from, end, "end");
    field.dispatchEvent(new Event("input", { bubbles: true }));
    return;
  }
  if (a === "day") return go("day");
  if (a.startsWith("day-")) return dayDo(a.slice(4), b.dataset.id);
  if (a.startsWith("prog-")) return parentUnlocked ? programAct(programCtx(), a.slice(5), { ...b.dataset }) : undefined;
  if (a === "realm-talk") return speak(app.querySelector(".garden-say").textContent);
  if (["notebook-start", "notebook-all", "homework-start", "revise-start"].includes(a)) {
    if (state.session && state.session.index < state.session.queue.length) {
      toast("Tu as une mission en cours. Termine-la d’abord, puis reviens ici.");
      return go("mission");
    }
    state.session = null;
    const id = b.dataset.id;
    const queue = a === "homework-start"
      ? homeworkList(state).some((i) => i.skill === id) && state.skills[id].status === "seen" ? Array(6).fill(id) : []
      : a === "revise-start" ? (state.skills[id]?.status === "seen" ? Array(4).fill(id) : []) : repairQueue(state, a === "notebook-start" ? id : null);
    return queue.length ? start("normal", null, 5, queue) : go("missions");
  }
  if (a === "parent-tab") {
    parentTab = b.dataset.tab ?? b.dataset.to;
    render();
    if (!b.closest(".parent-tabs")) scrollTo({ top: 0, behavior: "instant" });
    return app.querySelector(`[data-tab="${parentTab}"]`)?.focus({ preventScroll: true });
  }
  if (a === "pin-rescue") {
    const [x, y] = crypto.getRandomValues(new Uint8Array(2));
    rescue = [13 + (x % 6), 14 + (y % 5)];
    return render();
  }
  if (a === "pin-clear") {
    delete state.settings.pin;
    persist();
    return render();
  }
  if (a === "imposed") return go("imposed");
  if (a === "imposed-next") {
    state.session = null;
    return startImposed();
  }
  if (a === "imposed-start") return startImposed();
  if (a === "imposed-lift") {
    if (!parentUnlocked) return;
    liftImposed(state, b.dataset.theme);
    persist();
    toast("C’est enregistré.");
    return render();
  }
  if (a === "flag") {
    const x = shownQuestion();
    if (!x) return;
    addFlag(state, x.kind, x.from, x.q, x);
    persist();
    render();
    return app.querySelector(".flag-line button")?.focus({ preventScroll: true });
  }
  if (a === "flag-undo") {
    settleFlag(state, b.dataset.id);
    persist();
    render();
    return app.querySelector(".flag-line button")?.focus({ preventScroll: true });
  }
  if (a === "flags-open") {
    if (!parentUnlocked) return;
    parentTab = "progress";
    render();
    const title = app.querySelector("#flags h2");
    title?.scrollIntoView({ block: "start" });
    return title?.focus({ preventScroll: true });
  }
  if (a === "flag-done") {
    if (!parentUnlocked) return;
    settleFlag(state, b.dataset.id);
    persist();
    return render();
  }
  if (a === "flags-copy") {
    if (!parentUnlocked) return;
    if (navigator.clipboard) navigator.clipboard.writeText(flagsText(state)).then(() => toast("Liste copiée."), () => toast("La copie a été refusée par le navigateur."));
    else toast("La copie est indisponible sur cet appareil.");
    return;
  }
  if (a === "pause-end") {
    if (parentUnlocked) rest.finish();
    return;
  }
  if (a === "digest-homework") {
    if (!parentUnlocked) return;
    const problem = addHomework(state, { skill: b.dataset.id });
    if (problem) return toast(problem);
    persist();
    toast("C’est prêt : Luna le proposera dès l’accueil.");
    return render();
  }
  if (a === "today-mission") return start();
  if (a.startsWith("task-")) return taskDo(a.slice(5), b.dataset);
  if (a === "step-answer" || a === "step-skip") {
    if (!state.session?.answered || !guiding(state.session)) return;
    if (a === "step-skip") coaching.skipped = true;
    else if (tryStep(coaching, b.dataset.value)) {
      if(!state.session.mixedPlan)bringCloser(state.session);
      persist();
    }
    render();
    app.querySelector(".luna-steps")?.scrollIntoView({ block: "nearest" });
    return;
  }
  if (a === "explain-audio") {
    if (state.session?.answered) speak(state.session.feedback);
    return;
  }
  if (a.startsWith("play-")) {
    if (a === "play-open") {
      if (!Object.hasOwn(playGames, b.dataset.game)) return;
      playGame = b.dataset.game;
      play = null;
      return go("play");
    }
    if (a === "play-start") {
      play = newPlay(playGame, Number(b.dataset.level));
      return go(play ? "play-game" : "play");
    }
    const g = play;
    if (!g || g.finished) return;
    if (a === "play-listen") return speak(playSpeech(g));
    if (a === "play-apple") giveApple(g);
    if (a === "play-basket") useBasket(g);
    if (a === "play-key") typeDigit(g, b.dataset.key);
    if (a === "play-jump") jump(g, Number(b.dataset.n));
    if (a === "play-undo") undoJump(g);
    if (a === "play-suspect") toggleSuspect(g, Number(b.dataset.i));
    if (a === "play-hint") hintPlay(g);
    if (a === "play-check") {
      const entry = submitPlay(g);
      // Notion marquée « pas encore abordée » par le parent : on joue sans rien enregistrer.
      if (entry && state.skills[entry.skill].status !== "not_seen") {
        const { skill, ...result } = entry;
        state.skills[skill].status = "seen";
        record(state, skill, result);
        persist();
      }
    }
    if (a === "play-next") {
      nextPlay(g);
      if (g.finished) {
        g.gift = Boolean(reward(state, { id: `play:${g.game}:${g.level}:${dayKey()}`, index: 3, queue: Array(3).fill("subtract") }));
        persist();
      }
      return go("play-game");
    }
    render();
    if (["play-check", "play-hint"].includes(a)) document.querySelector(".play-feedback")?.scrollIntoView({ block: "nearest" });
    return;
  }
  if (a.startsWith("pal-")) {
    if (a === "pal-book") return go("pal-book");
    if (a === "pal-later" || a === "pal-postpone") {
      if (a === "pal-postpone" && !parentUnlocked) return;
      postpone(state, a === "pal-later" ? 1 : 3);
      persist();
      toast(a === "pal-later" ? "D’accord, une autre fois." : "C’est reporté de trois jours.");
      return render();
    }
    palTouch(a.slice(4), b.dataset.skill);
    render();
    app.querySelector(".pal-page.on")?.scrollIntoView({ block: "nearest" });
    return;
  }
  if (a.startsWith("act-")) return activityDo(a.slice(4), { ...b.dataset });
  if (a.startsWith("teacher-")) {
    if (a === "teacher-open") {
      teacher = null;
      return go("teacher");
    }
    if (a === "teacher-start") {
      teacher = newTeacher(b.dataset.copy, state.skills);
      return teacher ? go("teacher-game") : toast("Ces leçons n’ont pas encore été vues. Choisis une autre copie.");
    }
    const g = teacher;
    if (!g || g.finished) return;
    if (a === "teacher-hint") hintTeacher(g);
    if (a === "teacher-choose") {
      const entry = chooseTeacher(g, Number(b.dataset.i));
      if (entry) {
        const { skill, ...result } = entry;
        state.skills[skill].status = "seen";
        record(state, skill, result);
        persist();
      }
    }
    if (a === "teacher-next") {
      nextSheet(g);
      if (g.finished) {
        g.gift = Boolean(reward(state, { id: `teacher:${g.copy}:${dayKey()}`, index: 3, queue: Array(3).fill("noun") }));
        persist();
      }
      return go("teacher-game");
    }
    return render();
  }
  if (a.startsWith("dictation-")) {
    if (a === "dictation-start") {
      newDictationGame();
      go("dictation");
      return sayWord();
    }
    const g = dictation;
    if (!g || g.finished) return;
    if (a === "dictation-listen") return sayWord();
    if (a === "dictation-slow") return sayWord(0.45);
    if (a === "dictation-tile") placeTile(g, Number(b.dataset.i));
    if (a === "dictation-back") takeTile(g);
    if (a === "dictation-peek") peekWord(g);
    if (a === "dictation-mode") {
      if (b.dataset.mode === "voice" && !state.settings.sound) return toast("Le son est coupé. Touche 🔇 pour le remettre.");
      setMode(g, b.dataset.mode);
      showDictation();
      return sayWord();
    }
    if (a === "dictation-show") adultStep(g, "show");
    if (a === "dictation-read") adultStep(g, "");
    if (a === "dictation-reread") adultStep(g, "give");
    if (a === "dictation-hear" || a === "dictation-slip") {
      excuse(g, a.slice(10));
      showDictation();
      return sayWord();
    }
    if (a === "dictation-skip") {
      const entry = skipWord(g);
      if (entry) {
        logWord(state, entry);
        persist();
      }
    }
    if (a === "dictation-next") {
      nextWordIn(g);
      if (g.finished) {
        g.gift = g.written > 0 && Boolean(reward(state, { id: `dictation:${dayKey()}`, index: 3, queue: Array(3).fill("noun") }));
        persist();
      }
      go("dictation");
      return sayWord();
    }
    return showDictation();
  }
  if (a.startsWith("sheet-"))
    return sheetDo(a.slice(6), { ...b.dataset, ids: [...app.querySelectorAll('[name="sheet"]:checked')].map((x) => x.value) });
  if (a.startsWith("offscreen-")) {
    if (a === "offscreen-change") changeChallenge(state);
    if (a === "offscreen-claim") claimChallenge(state);
    if (["offscreen-approve", "offscreen-refuse"].includes(a)) {
      if (!parentUnlocked) return;
      if (a === "offscreen-refuse") refuseChallenge(state);
      else {
        const id = approveChallenge(state);
        if (id && reward(state, { id, index: 3, queue: Array(3).fill("noun") })) toast("Défi validé : votre enfant a gagné ses étoiles.");
        else if (!id) toast("Un défi est déjà validé pour ce jour-là.");
      }
    }
    persist();
    return render();
  }
  if (a.startsWith("poem-")) {
    if (a === "poem-listen") return speak(poemOf(state).text);
    if (a === "poem-heard") {
      if (!parentUnlocked) return;
      hearPoem(state, b.dataset.alone === "1", Date.now(), b.dataset.id ? taskOf(state, b.dataset.id) : undefined);
      if (persist()) toast("C’est noté. Une petite étoile apparaît sur sa poésie.");
      return render();
    }
    if (a === "poem-open") {
      poemGame = null;
      return go("poem");
    }
    if (a === "poem-start") {
      poemGame = newPoemGame(state, b.dataset.game);
      if (!poemGame) return toast("Cette poésie est trop courte pour ce jeu. Essaie le grand spectacle !");
      return go("poem-game");
    }
    const g = poemGame;
    if (!g || g.finished) return;
    if (a === "poem-place") placeOption(g, Number(b.dataset.index));
    if (a === "poem-slot") touchSlot(g, Number(b.dataset.index));
    if (a === "poem-reveal") revealWord(g, b.dataset.key);
    if (a === "poem-hint") poemHint(g);
    if (a === "poem-next") {
      window.speechSynthesis?.cancel();
      nextRound(g);
      if (g.finished) {
        logPoem(state, g);
        g.gift = Boolean(reward(state, { id: `poem:${g.kind}:${dayKey()}`, index: 3, queue: Array(3).fill("noun") }));
        persist();
      }
      return go("poem-game");
    }
    return render();
  }
  if(a.startsWith('words-')){
    if(a==='words-open'){go('words');return;}
    if(a==='words-resume'){go('word-game');return;}
    if(a==='words-start'){
      const mode=b.dataset.mode,puzzle=Number(b.dataset.puzzle);
      if(!Object.hasOwn(wordModes,mode)||!validPuzzle(mode,puzzle))return;
      if(state.wordGame&&!state.wordGame.finished){
        if(state.wordGame.mode===mode&&state.wordGame.puzzle===puzzle){go('word-game');return;}
        if(!confirm('Un jeu de mots est en pause. Commencer cette série remplacera uniquement ce jeu en cours. Continuer ?'))return;
      }
      state.wordGame=newWordGame(mode,puzzle);persist();go('word-game');return;
    }
    const g=state.wordGame;if(!g||g.finished)return;
    if(g.mode==='arrow'&&(a==='words-select'||a==='words-cell')){
      const grid=gridFor(arrowPuzzles[g.puzzle]);
      const options=a==='words-cell'?grid[b.dataset.cell]?.words: [Number(b.dataset.index)];
      if(!options)return;
      const index=options.find(i=>i!==g.index&&!g.solved.includes(i))??options[0];
      if(![0,1,2].includes(index))return;
      g.index=index;g.draft='';g.feedback='';g.attempted=false;
    }
    if(a==='words-hint'&&!g.solved.includes(g.index)){
      g.assisted=Array.from(new Set([...g.assisted,g.index]));
      if(g.mode==='arrow'){
        const grid=gridFor(arrowPuzzles[g.puzzle]),key=cellsFor(selectedWord(g)).find(k=>g.letters[k]!==grid[k].answer);
        if(key){g.letters[key]=grid[key].answer;g.assisted=Array.from(new Set([...g.assisted,...grid[key].words]));}
      }
      g.attempted=false;g.feedback='Luna t’aide. Tu peux continuer tranquillement.';
    }
    if(a==='words-check')answerWord(g);
    if(a==='words-next')nextWord(g);
    if(g.finished)reward(state,{id:`words:${g.mode}:${g.puzzle}`,index:g.solved.length,queue:Array(g.solved.length).fill('noun')});
    persist();render();return;
  }
  if (a.startsWith("disc-")) {
    discoveryAction(discoveryCtx(), b);
    return;
  }
  if (a.startsWith("market-")) {
    if (a === "market-open") {
      state.market ??= newMarket(marketCount(state));
      persist();
      go("market");
      return;
    }
    const m = state.market;
    if (!m) return;
    if (
      a === "market-decor" &&
      marketCount(state) === 4 &&
      ["rose", "sage", "gold"].includes(b.dataset.color)
    ) {
      state.marketDecor = b.dataset.color;
      persist();
      render();
      return;
    }
    if (a === "market-read") {
      speak(
        m.started
          ? marketQuestion(m).prompt
          : marketStages[m.stage]?.lesson || "Le marché est ouvert !",
      );
      return;
    }
    if (a === "market-replay" && m.stage === 4) {
      state.market = newMarket();
      persist();
      go("market");
      return;
    }
    if (a === "market-start" && m.stage < 4) {
      if (state.session) {
        toast(
          "Une mission est en pause. Termine-la ou range-la dans « Choisir ma mission » avant de commencer cette aventure.",
        );
        return;
      }
      state.skills[marketStages[m.stage].skill].status = "seen";
      const recent = state.history
        .filter((e) => e.skill === marketStages[m.stage].skill)
        .slice(-5);
      const autonomous = new Set(
        recent
          .filter((e) => e.correct && !e.assisted && !e.skip)
          .map((e) => e.fingerprint),
      ).size;
      m.level = autonomous >= 4 ? 2 : autonomous >= 2 ? 1 : 0;
      m.started = true;
    }
    if (m.started && !m.solved) {
      if (a === "market-pick") m.draft[0] = Number(b.dataset.value);
      if (a === "market-adjust") {
        const i = Number(b.dataset.slot);
        m.draft[i] = Math.max(
          0,
          Math.min(12, m.draft[i] + Number(b.dataset.delta)),
        );
      }
      if (a === "market-hour")
        m.draft[0] =
          (((m.draft[0] || 12) + Number(b.dataset.delta) + 11) % 12) + 1;
      if (a === "market-minute") m.draft[1] = 1 - m.draft[1];
      if (a === "market-hint") m.helped = true;
      if (a === "market-check") {
        const result = answerMarket(m);
        if (result) {
          state.skills[result.skill].status = "seen";
          record(state, result.skill, result);
        }
      }
    }
    if (a === "market-next" && m.solved) {
      const finished = advanceMarket(m, m.feedback.startsWith("Bien"));
      if (finished !== null) {
        reward(state, {
          id: `market:${finished}`,
          index: 3,
          queue: Array(3).fill(marketStages[finished].skill),
        });
      }
    }
    persist();
    render();
    return;
  }
  if (MOVED.has(a) || ["missions", "world", "adventures", "poem", "play", "teacher", "notebook"].includes(a)) {
    go(a);
    return;
  }
  if (a === "subject") {
    if (subjects.some((s) => s.name === b.dataset.subject)) {
      selectedSubject = b.dataset.subject;
      go("subject");
    }
    return;
  }
  if (a === "lesson-step") {
    lessonStep = ["number", "multiplication"].includes(lessonId)
      ? (lessonStep + 1) % 3
      : lessonStep
        ? 0
        : 1;
    render();
    return;
  }
  if (a === "lesson-token") {
    const expected =
      lessonId === "noun"
        ? "dragon"
        : lessonId === "determiner"
          ? "le"
          : "petit";
    if (b.dataset.word === expected) {
      lessonStep = 1;
      render();
    } else
      toast(
        lessonId === "determiner"
          ? "Cherche le tout petit mot devant « petit dragon »."
          : lessonId === "noun"
            ? "Quel mot nomme l’animal ?"
            : "Quel mot dit comment est le dragon ?",
      );
    return;
  }
  if (a === "lesson-english") {
    speak(
      lessonId === "english_numbers"
        ? "one, two, three, four, five, six, seven, eight, nine, ten"
        : lessonId === "colors"
          ? ENGLISH.colors.map((x) => x[0]).join(", ")
          : ENGLISH.animals.map((x) => x[0]).join(", "),
      "en-GB",
    );
    return;
  }
  if (a === "park-session") {
    state.session = null;
    persist();
    go("missions");
    toast(
      "Tes réponses sont conservées. Tu peux choisir une nouvelle mission.",
    );
    return;
  }
  if (a === "bridge" || a === "clearing") {
    go(a);
    return;
  }
  if (a === "bridge-start") {
    if (state.session) {
      go("mission");
      return;
    }
    createAdventure(
      state,
      crypto.getRandomValues(new Uint32Array(1))[0],
      crypto.randomUUID(),
    );
    persist();
    go("mission");
    return;
  }
  if (a === "bridge-audio") {
    const n = nextStage(state);
    if (n >= 0) speak(stages[n].story + " " + stages[n].lesson);
    return;
  }
  if (a === "bridge-finish") {
    state.session = null;
    persist();
    go(bridgeCount(state) === 3 ? "clearing" : "bridge");
    return;
  }
  if (a === "clearing-audio") {
    speak(
      "Le renard attendait près de la rivière. Je voyais le château, mais je ne pouvais pas le rejoindre. Luna lui montre le pont : nous avons compté, cherché les mots et essayé encore. Le renard pose une petite graine dans sa main. Alors, plantons une histoire ensemble.",
    );
    return;
  }
  if (a === "exchange") {
    state.session.draft = "1,3";
    persist();
    render();
    return;
  }
  if (a === "exchange-check") {
    answer(state.session.draft);
    return;
  }
  if (a === "sort-select") {
    state.session.order = [Number(b.dataset.index)];
    persist();
    render();
    return;
  }
  if (a === "sort-place") {
    answer(current().words[state.session.order[0]]);
    return;
  }
  if (
    [
      "home",
      "discover",
      "story",
      "science",
      "bilan",
    ].includes(a)
  ) {
    go(a);
    return;
  }
  if (a === "start" || a === "mini") {
    start(a === "mini" ? "mini" : "normal");
    return;
  }
  if (a === "daily-next") {
    state.session = null;
    return start("normal");
  }
  if (a === "review" || a === "daily") {
    start(a);
    return;
  }
  if (a === "bilan-back") {
    const showReport = state.session?.mode === "general";
    state.session = null;
    persist();
    go("bilan");
    if (showReport) document.querySelector(".general-panel details")?.setAttribute("open", "");
    return;
  }
  if (a === "bilan-start") {
    const batch = batchById(b.dataset.batch);
    if (!batch || state.session) return go(state.session ? "mission" : "bilan");
    // Ce que le parent a marqué « Pas encore abordé » n'est ni demandé, ni réactivé.
    const list = batch.skills.filter((id) => state.skills[id].status !== "not_seen");
    if (!list.length) return toast("Ces leçons n’ont pas encore été vues en classe. Choisis une autre série.");
    for (const id of list) state.skills[id].status = "seen";
    start("bilan", null, 5, list);
    return;
  }
  if (a === "general-start" || a === "conjugation-start" || a === "personal-start") {
    if (state.session && state.session.index < state.session.queue.length) return go("mission");
    const mode = a.split("-")[0];
    const queue = mode === "general" ? generalQueue(state) : mode === "conjugation" ? conjugationQueue(state) : personalizedQueue(state);
    if (!queue.length) return go("bilan");
    state.session = null;
    if (mode === "conjugation") for (const id of queue) state.skills[id].status = "seen";
    start(mode, null, queue.length, queue);
    return;
  }
  if (a === "weak-start") {
    start("weak");
    return;
  }
  if (a === "mix-start") {
    if (state.session && state.session.index < state.session.queue.length) return go("mission");
    state.session = null;
    start("mix");
    return;
  }
  if (a === "album") {
    albumNew = newStickers(state);
    state.stickersSeen = earnedStickers(state);
    persist();
    go("album");
    return;
  }
  if (a === "export-later") {
    state.settings.exportSnooze = Date.now();
    persist();
    render();
    return;
  }
  if (a === "resume") {
    go(state.session ? "mission" : "home");
    return;
  }
  if (a === "parent-gate") {
    go("parent");
    return;
  }
  if (a === "sound") {
    state.settings.sound = !state.settings.sound;
    if (!state.settings.sound) window.speechSynthesis?.cancel();
    persist();
    render();
    return;
  }
  if (a === "lesson") {
    lessonId = b.dataset.id;
    lessonStep = 0;
    go("lesson");
    return;
  }
  if (a === "lesson-audio") {
    speak(lessonIntro(lessonId, tierFor(state, lessonId)) || skills.find((x) => x.id === lessonId).lesson);
    return;
  }
  if (a === "lesson-start") {
    state.skills[lessonId].status = "seen";
    persist();
    start("discovery", lessonId);
    state.session.assisted = true;
    persist();
    render();
    return;
  }
  if (a === "assessment") {
    state.skills[b.dataset.id].status = "seen";
    persist();
    start("mini", b.dataset.id);
    return;
  }
  if (a === "read") {
    const q = current();
    speak(q.audio || [q.passage, q.prompt].filter(Boolean).join(" "), q.lang);
    return;
  }
  if (a === "story-audio") {
    speak(
      "Luna trouve une graine au bord du chemin. Elle la plante près du château. Le dragon lui apporte de l’eau. Ensemble, ils attendent. Un matin, une petite feuille apparaît. Elle a pris son temps, dit Luna. Comme nous quand nous apprenons.",
    );
    return;
  }
  if (a === "answer") {
    answer(b.dataset.value);
    return;
  }
  if (a === "skip") {
    answer("", true);
    return;
  }
  if (a === "hint") {
    const hq = current(),
      sh = state.session;
    sh.assisted = true;
    sh.hints = (sh.hints || 0) + 1;
    // Indice en deux temps : d'abord un coup de pouce, puis l'aide complète.
    sh.feedback =
      sh.hints === 1 && hq.hint && !hq.audio && hq.type !== "blocks"
        ? (hq.firstHint || (["number", "addition", "subtract", "multiplication", "problem"].includes(hq.skill)
          ? "Fais-toi une image dans ta tête ou compte sur tes doigts."
          : "Relis lentement la consigne et cherche le mot important.")) + " Touche « Encore un indice » si tu veux plus d’aide."
        : hq.hint;
    persist();
    render();
    app.querySelector(".challenge .feedback")?.scrollIntoView({block:"nearest"});
    return;
  }
  if (a === "certainty" || a === "certainty-back") {
    const s = state.session, held = s && askingNow(s);
    if (!held) return;
    asking = null;
    if (a === "certainty-back") return render();
    s.confidence = b.dataset.value;
    return answer(held.value);
  }
  if (a === "followup-print") {
    document.querySelectorAll(".follow-mission").forEach((d) => (d.open = true));
    window.print();
    return;
  }
  if (a === "next") {
    next();
    return;
  }
  if (a === "block") {
    let [t = 0, u = 0] = state.session.draft.split(",").map(Number);
    if (b.dataset.part === "tens")
      t = Math.min(9, Math.max(0, t + Number(b.dataset.step)));
    else u = Math.min(9, Math.max(0, u + Number(b.dataset.step)));
    state.session.draft = `${t},${u}`;
    persist();
    render();
    return;
  }
  if (a === "block-check") {
    const [t = 0, u = 0] = state.session.draft.split(",").map(Number);
    answer(String(t * 10 + u));
    return;
  }
  if (a === "word") {
    state.session.order.push(Number(b.dataset.index));
    persist();
    render();
    return;
  }
  if (a === "word-remove") {
    state.session.order.splice(Number(b.dataset.index), 1);
    persist();
    render();
    return;
  }
  if (a === "order-check") {
    answer(state.session.order.map((i) => current().words[i]).join(" "));
    return;
  }
  if (a === "finish-home") {
    state.session = null;
    persist();
    go("home");
    return;
  }
  if (a === "finish") {
    state.session = null;
    persist();
    go("world");
    return;
  }
  if (a === "practice") {
    if (state.session && state.session.index < state.session.queue.length) {
      go("mission");
      return;
    }
    state.session = null;
    const id = b.dataset.id;
    if (skills.some((x) => x.id === id) && state.skills[id].status === "seen")
      start("normal", id, 6);
    else go("missions");
    return;
  }
  if (a === "book" || a === "book-select" || a === "book-next") {
    if (a === "book-next") {
      state.session = null;
      persist();
      const n = nextChapter(state);
      if (n && n.n > BRIDGE_CHAPTERS) {
        chapterId = n.n;
        lessonId = n.skill;
        lessonStep = 0;
        go("chapter");
      } else go(n ? "bridge" : "book");
      return;
    }
    if (a === "book-select") selectedBook = Number(b.dataset.book) || null;
    else selectedBook = null;
    go("book");
    return;
  }
  if (a === "chapter-to-book") {
    state.session = null;
    persist();
    selectedBook = null;
    go("book");
    return;
  }
  if (a === "chapter-open") {
    const c = chapterById(Number(b.dataset.n));
    if (c && c.n > BRIDGE_CHAPTERS && !chapterDone(state, c.n)) {
      chapterId = c.n;
      lessonId = c.skill;
      lessonStep = 0;
      go("chapter");
    }
    return;
  }
  if (a === "chapter-audio") {
    const c = chapterById(chapterId);
    if (c) speak(c.text);
    return;
  }
  if (a === "chapter-start") {
    if (state.session) {
      go("mission");
      return;
    }
    createChapter(
      state,
      Number(b.dataset.n),
      crypto.getRandomValues(new Uint32Array(1))[0],
      crypto.randomUUID(),
    );
    persist();
    go("mission");
    return;
  }
  if (a === "export") {
    state.settings.lastExport = Date.now();
    persist();
    download(JSON.stringify(state), "academie-sauvegarde.json");
    return;
  }
  if (a === "copy-restore") {
    if (!parentUnlocked && !fatal) return;
    return void readCopy(b.dataset.day)
      .then((c) => {
        const old = validate(JSON.parse(c.text));
        if (!confirm("Revenir à cette copie ? La progression actuelle sera d’abord téléchargée, puis remplacée sur cet appareil.")) return;
        replaceState(old);
        toast("La copie est restaurée.");
      })
      .catch(() => toast("Cette copie ne peut pas être lue."));
  }
  if (a === "export-raw") {
    download(
      localStorage.getItem(KEY) || localStorage.getItem(LEGACY_KEY) || "",
      "academie-sauvegarde-a-recuperer.json",
    );
    return;
  }
  if (a === "import") document.querySelector("#import-file").click();
  if (a === "sync-gen") {
    document.querySelector("#sync-code").value = newCode();
    return;
  }
  if (a === "sync-on") {
    const url = serviceUrl(document.querySelector("#sync-url").value);
    const code = document.querySelector("#sync-code").value;
    if (!url) return toast("Adresse non reconnue. Exemple : http://192.168.1.20/academie-sync.php");
    if (!codeValid(code)) return toast("Code famille trop court : utilisez « Créer un code ».");
    connect(url, code);
    render();
    runSync(true);
    return;
  }
  if (a === "sync-link") {
    const link = linkFor(location.href, readConfig(localStorage));
    if (navigator.clipboard) navigator.clipboard.writeText(link).then(() => toast("Lien copié. Ouvrez-le sur l’autre appareil."), () => toast("La copie a été refusée. Utilisez l’adresse et le code."));
    else toast("La copie est indisponible ici. Utilisez l’adresse et le code.");
    return;
  }
  if (a === "link-accept") {
    connect(incoming.url, incoming.code);
    incoming = null;
    go("home");
    runSync(true).then(() => toast(syncStatus));
    return;
  }
  if (a === "link-cancel") {
    incoming = null;
    return go("home");
  }
  if (a === "sync-now") {
    syncStatus = "Synchronisation en cours…";
    document.querySelectorAll("[data-sync-status]").forEach(el => { el.textContent = syncStatus; });
    runSync(true);
    return;
  }
  if (a === "sync-off") {
    writeConfig(localStorage, null);
    localStorage.removeItem(MEMO_KEY);
    syncMood = "";
    syncStatus = "";
    render();
    toast("Synchronisation désactivée sur cet appareil.");
    return;
  }
});
app.addEventListener("submit", (e) => {
  e.preventDefault();
  if (e.target.dataset.act) return activityDo(e.target.dataset.act, Object.fromEntries(new FormData(e.target)));
  if (e.target.id === "pal-form") {
    namePet(state,e.target.querySelector("input").value);
    persist();render();return;
  }
  if (["prog-exam", "prog-keep"].includes(e.target.id)) return parentUnlocked ? programSubmit(programCtx(), e.target) : undefined;
  if (e.target.id === "answer-form")
    answer(document.querySelector("#answer-input").value);
  if (e.target.id === "disc-form") discoverySubmit(discoveryCtx());
  if (e.target.id === "imposed-form") {
    const problem = impose(state, imposedDraft ?? {});
    if (problem) return toast(problem);
    // La mission en cours laisse la place et reprendra ensuite.
    park();
    imposedDraft = null;
    if (persist()) toast("Le thème est imposé.");
    render();
    return;
  }
  if (e.target.id === "dictation-form") {
    if (!dictation) return;
    const entry = writeWord(dictation, document.querySelector("#dictation-input").value);
    if (entry) {
      logWord(state, entry);
      persist();
    }
    return showDictation();
  }
  if (e.target.id === "task-form") {
    const again = Boolean(taskDraft.id), { problem, id } = saveTask(state, { ...taskDraft, ...Object.fromEntries(new FormData(e.target)) });
    if (problem) return toast(problem);
    taskDraft = null;
    poemGame = null;
    if (persist()) toast(again ? "Le devoir est modifié." : "Le devoir est ajouté.");
    render();
    const card = app.querySelector(`.task-card[data-id="${CSS.escape(id)}"]`);
    card?.scrollIntoView({ block: "nearest" });
    card?.querySelector("button")?.focus({ preventScroll: true });
    return;
  }
  if (e.target.id === "sheet-form") return sheetDo("find", Object.fromEntries(new FormData(e.target)));
  if (e.target.id === "offscreen-form") {
    const problem = setChallenge(state, new FormData(e.target).get("text"));
    if (problem) return toast(problem);
    if (persist()) toast("Le défi est proposé dans « J’apprends ».");
    return render();
  }
  if (e.target.id === "pin-form") {
    const pin = new FormData(e.target).get("pin").trim();
    if (!/^\d{4}$/.test(pin)) return toast("Le code doit avoir quatre chiffres.");
    state.settings.pin = pin;
    if (persist()) toast("Le code parent est enregistré.");
    render();
    return;
  }
  if (e.target.id === "gate-form") {
    if (document.querySelector("#gate").value.trim() === (rescue ? String(rescue[0] * rescue[1]) : state.settings.pin ?? "56")) {
      openParentSpace();
      rescue = null;
      render();
    } else toast("Ce n’est pas la réponse attendue. Demande à un adulte.");
  }
});
document.addEventListener("keydown", (e) => {
  if (route !== "activity" || !activityGame || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input, textarea, select")) return;
  // « Entrée » et « Espace » sur un bouton gardent leur rôle habituel.
  if (["Enter", " "].includes(e.key) && e.target.closest?.("button")) return;
  if (activityDo(e.key, {}, true)) e.preventDefault();
});
app.addEventListener("input", (e) => {
  if(e.target.id==='word-input'&&state.wordGame&&!state.wordGame.finished&&!state.wordGame.solved.includes(state.wordGame.index)){
    const g=state.wordGame;
    if(g.mode==='arrow'){
      writeGrid(g,e.target.value);
      document.querySelectorAll('[data-action="words-cell"]').forEach(el=>el.textContent=g.letters[el.dataset.cell]||'·');
    }else{g.draft=e.target.value;g.attempted=false;g.feedback='';}
    persist();
  }
  if (parentUnlocked && (e.target.dataset.prog === "note" || e.target.form?.id === "prog-exam")) programInput(programCtx(), e.target);
  // Le texte en cours de saisie survit aux autres réglages de la page.
  if (e.target.id === "dictation-input" && dictation) dictation.draft = e.target.value;
  if (e.target.form?.id === "task-form") Object.assign(taskDraft, Object.fromEntries(new FormData(e.target.form)));
  if (e.target.id === "answer-input") {
    // Elle corrige pendant « Tu es sûre ? » : la question se referme et seule la nouvelle réponse compte.
    if (asking) {
      asking = null;
      app.querySelector(".certainty")?.remove();
      app.querySelector('[data-action="certainty-back"]')?.remove();
    }
    state.session.draft = e.target.value;
    persist();
  }
  if (e.target.id === "disc-input") discoveryInput(discoveryCtx(), e.target);
  if (e.target.id === "profile-name") {
    state.name = e.target.value;
    persist();
  }
});
app.addEventListener("change", async (e) => {
  if(e.target.matches("[data-school-day]")){
    setDay(state,Number(e.target.dataset.schoolDay),e.target.value);
    persist();return;
  }
  if (parentUnlocked && e.target.dataset.prog !== "note" && programInput(programCtx(), e.target)) return;
  if (e.target.dataset.status) {
    state.skills[e.target.dataset.status].status = e.target.value;
    persist();
    render();
  }
  if (e.target.form?.id === "imposed-form") {
    const data = new FormData(e.target.form), theme = data.get("theme");
    imposedDraft = theme !== imposedDraft?.theme
      ? { theme, skills: [...(themeOf(theme)?.skills ?? [])].filter((id) => state.skills[id].status !== "not_seen" && !skills.find((s) => s.id === id).optional), goal: imposedDraft?.goal ?? 3, mode: imposedDraft?.mode ?? "day" }
      : { theme, skills: data.getAll("skills"), goal: Number(data.get("goal")), mode: data.get("mode") };
    const { name, value } = e.target;
    render();
    app.querySelector(`#imposed-form [name="${name}"]${["skills", "mode"].includes(name) ? `[value="${value}"]` : ""}`)?.focus({ preventScroll: true });
    return;
  }
  if (e.target.id === "sound-on") {
    state.settings.sound = e.target.checked;
    persist();
    render();
  }
  if (e.target.id === "motion") {
    state.settings.motion = e.target.checked;
    persist();
    render();
  }
  if (e.target.id === "textsize") {
    state.settings.textSize = e.target.checked ? "large" : "normal";
    persist();
    render();
  }
  if (e.target.id === "slow") {
    state.settings.slow = e.target.checked;
    persist();
  }
  if (e.target.id === "length") {
    state.settings.length = Number(e.target.value);
    persist();
  }
  if (e.target.id === "pause-play" || e.target.id === "pause-rest") {
    if (!parentUnlocked) return;
    state.settings.pause = { ...settingOf(state), [e.target.id === "pause-play" ? "play" : "rest"]: Number(e.target.value) };
    persist();
    rest.changed();
    render();
    return app.querySelector("#" + e.target.id)?.focus({ preventScroll: true });
  }
  if (e.target.id === "import-file") {
    const file = e.target.files[0];
    if (!file) return;
    try {
      if (file.size > 12000000)
        throw Error("Fichier trop volumineux (maximum 12 Mo).");
      const imported = validate(JSON.parse(await file.text()));
      if (
        !confirm(
          "Remplacer la progression de cet appareil par cette sauvegarde ?",
        )
      )
        return;
      replaceState(imported);
      toast("Sauvegarde importée.");
    } catch (err) {
      toast("Import refusé : " + err.message);
    }
  }
});
// La pause (pause.js). Entre deux questions ou deux pages, elle peut venir tout de suite ; sinon elle attend un peu.
function moment() {
  movedAt = Date.now();
  rest?.beat();
}
const PARENT_PAGES = ["parent", "worksheet", "discovery-parent", "link"];
function busy() {
  const s = state.session;
  if (route === "mission") return Boolean(s && s.index < s.queue.length);
  if (route === "activity") return Boolean(activityGame && !activityGame.finished);
  if (route === "play-game") return Boolean(play && !play.finished);
  return ["world", "lesson", "teacher-game", "dictation", "poem-game", "word-game", "cases", "chapter", "discovery"].includes(route);
}
// Le moment de jeu du mode alterné : compté seulement quand elle joue vraiment, et jamais affiché.
let lastTick = Date.now(), touchedAt = Date.now(), keptAt = 0;
for (const kind of ["pointerdown", "keydown"]) addEventListener(kind, () => (touchedAt = Date.now()), true);
function playTick() {
  const now = Date.now(), dt = Math.min(2000, now - lastTick);
  lastTick = now;
  if (fatal) return;
  if (played.day !== keyOf(now)) {
    Object.assign(played, { day: keyOf(now), used: 0 });
    writePlayed(localStorage, played);
    grace = 0;
    if (["home", "day"].includes(route)) (prepareDay(), render());
    return;
  }
  const g = gate(state, now, played.used);
  if (grace && !g.locked) grace = 0;
  if (WORK.includes(route) || document.visibilityState !== "visible" || app.inert || themed()) return;
  if (grace) {
    if (now < grace) return;
    // Un atelier ou un petit jeu commencé se finit, quoi qu'il arrive.
    if (["activity", "play-game"].includes(route) && busy()) return;
    grace = 0;
    toast("Ton moment de jeu est fini. Choisis ta prochaine mission quand tu veux.");
    return go("day");
  }
  if (g.credit === undefined || g.locked || now - touchedAt > 120000) return;
  played.used = Math.min(g.credit, played.used + dt);
  if (now - keptAt > 5000 || played.used >= g.credit) {
    keptAt = now;
    writePlayed(localStorage, played);
  }
  if (played.used >= g.credit) {
    grace = now + 5 * 60000;
    graceRoute = route;
    toast("Ton moment de jeu se termine doucement. Finis tranquillement ce que tu fais.");
  }
}
setInterval(playTick, 1000);
dailyCopy();
prepareDay();
render();
rest = createPause({
  getState: () => state,
  active: () => document.visibilityState === "visible" && !fatal && !PARENT_PAGES.includes(route),
  calm: () => !busy() || Date.now() - movedAt < 1500,
  adult: () => Boolean(fatal) || route === "link" || (parentUnlocked && PARENT_PAGES.includes(route)),
  warn: toast,
  listen: (text) => speak(text),
  check: (code) => code === (state.settings.pin ?? "56"),
  openParent() {
    openParentSpace();
    go("parent");
  },
  refresh: () => route === "parent" && render(),
}, app);
if (readConfig(localStorage)) runSync();
// Récupère aussi ce qu'un autre appareil a envoyé (toutes les 60 s, page visible seulement).
setInterval(() => document.visibilityState === "visible" && syncSoon(100), 60000);
document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && syncSoon(500));
window.addEventListener("online", () => syncSoon(500));
app.addEventListener(
  "toggle",
  (e) => {
    if (e.target.dataset?.lessons && e.target.open) openSubject = e.target.dataset.lessons;
    if (e.target.tagName === "DETAILS" && e.target.open && route === "mission" && state.session && !state.session.answered) {
      state.session.assisted = true;
      persist();
    }
  },
  true,
);
if ("serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() =>
      toast("Le mode hors ligne n’est pas disponible à cette adresse."),
    );

window.addEventListener("storage", (e) => {
  if (e.key === KEY && e.newValue) {
    try {
      state = validate(JSON.parse(e.newValue));
      render();
    } catch {
      toast(
        "Une autre fenêtre a modifié la sauvegarde. Exportez votre progression avant de continuer.",
      );
    }
  }
});
