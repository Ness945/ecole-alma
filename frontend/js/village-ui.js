import { skills } from "./content.js";
import { record, mastered, ready } from "./core.js";
import { shop, equip } from "./rpg.js";
import { tierFor } from "./progression.js";
import {
  village,
  places,
  levels,
  growth,
  friends,
  colors,
  seasons,
  season,
  monday,
  puzzle,
  gameAnswer,
} from "./village.js";

const safe = (x) =>
  String(x)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const btn = (label, a, v = "", cls = "", extra = "") =>
  `<button data-action="town-${a}" data-v="${v}" class="${cls}" ${extra}>${label}</button>`;
const friendName = (v) => safe(v.name || ["Prune", "Étoile", "Roux"][v.friend]);
let game,
  message = "",
  play = "";
export function resetTown() {
  game = null;
  message = "";
  play = "";
}
function mascot(v, stage = growth(v)) {
  const c = colors[v.color],
    f = v.friend;
  const ears =
    f === 0
      ? "M30 46L12 13Q40 14 49 34M90 46L108 13Q80 14 71 34"
      : "M22 56L21 8L52 37M98 56L99 8L68 37";
  const egg = `<path fill="#fffbed" d="M60 10C36 10 18 58 22 82C27 122 93 122 98 82C102 58 84 10 60 10Z"/><path fill="${c}" d="M23 63L42 75L60 57L78 75L97 63Q103 109 60 110Q17 109 23 63"/><path d="M60 26L64 36L75 40L64 44L60 54L56 44L45 40L56 36Z" fill="#ffd663"/>`;
  return `<svg class="pal-art" viewBox="0 0 120 124" aria-hidden="true" stroke="#503959" stroke-width="3" stroke-linejoin="round"><ellipse cx="60" cy="114" rx="43" ry="6" fill="#69478424" stroke="none"/>
  ${
    !stage
      ? egg
      : `<g fill="${c}">
    ${stage >= 3 ? '<path fill="#fff" d="M46 96Q-8 96 4 51L39 75M74 96Q128 96 116 51L81 75"/>' : ""}
    <rect x="34" y="52" width="52" height="62" rx="25"/><ellipse cx="60" cy="93" rx="17" ry="18" fill="#fff0d6"/>
    <path d="${ears}"/><rect x="16" y="26" width="88" height="59" rx="29" fill="${f === 1 ? "#fffbef" : c}"/>
    ${f === 1 ? `<path d="M33 35Q41 9 88 23L60 42Z"/><path d="M51 31L61 3L69 31Z" fill="#ffd366"/>` : f === 2 ? '<path fill="ivory" d="M19 54Q46 53 60 73Q74 53 101 54Q93 86 60 86Q26 86 19 54"/>' : '<path d="M42 34L60 12L78 34" fill="#aee897"/>'}
    <g fill="#402c53"><circle cx="40" cy="54" r="6"/><circle cx="80" cy="54" r="6"/></g>
    <g fill="white" stroke="none"><circle cx="38" cy="52" r="2.6"/><circle cx="78" cy="52" r="2.6"/></g>
    <path d="M52 65Q60 76 68 65" fill="none" stroke-linecap="round"/>
    ${stage >= 2 ? '<path d="M38 81Q60 90 82 81L77 92L46 92Z" fill="#fc899a"/>' : ""}
    ${stage >= 4 ? '<path d="M40 23L35 4L51 13L60 2L69 13L85 4L80 23Z" fill="#ffdb63"/>' : ""}
    </g>`
  }</svg>`;
}
const growthTip = (v) => {
  const n = [3, 12, 30, 60][growth(v)];
  return n
    ? `Encore ${n - v.xp} défi(s) réussi(s) ${v.xp < 3 ? "pour éclore" : "pour grandir"} !`
    : "Ton compagnon porte sa couronne !";
};
export function milestone(state) {
  const v = state.village;
  const note = [
    "Ton œuf vient d’éclore !",
    "Ton compagnon a une écharpe !",
    "Ton compagnon a des ailes !",
    "Ton compagnon a sa couronne !",
  ][[3, 12, 30, 60].indexOf(v?.xp)];
  return note ? `<div class="hatch">${mascot(v)} ${note}</div>` : "";
}
export function townLinks(state) {
  const v = village(state);
  return `<div class="town-links">
  ${btn(`<span class="town-sign">🏡</span><span>Mon village<small>${v.towns.filter((n) => n >= 3).length} / 9 lieux construits · Mini-jeux</small></span>›`, "open")}
  ${btn(`${mascot(v)}<span>${growth(v) ? friendName(v) : "Mon œuf magique"}<small>${growthTip(v)}</small></span>›`, "pet")}</div>`;
}
function cottage(stage, i) {
  const c = ["#ed7752", "#8271c9", "#ce72b3", "#369e93"][i % 4];
  const roof = [
    "M20 50L43 24H117L140 50Z",
    "M20 50L80 12L140 50Z",
    "M20 50Q47 47 49 12L72 44L108 8Q110 44 140 50Z",
  ][i % 3];
  return `<svg class="cottage" viewBox="0 0 160 112" aria-hidden="true" stroke="#5d4474" stroke-width="3" stroke-linejoin="round">
    <ellipse cx="80" cy="93" rx="76" ry="15" fill="#96cc8c" stroke="none"/>
    <g fill="#53ab86"><path d="M9 85L25 39L43 85ZM117 85L135 33L153 85Z"/><path d="M25 67V99M135 67V99"/></g>
    ${stage > 1 ? '<path d="M38 35V9H72L63 17L72 24H38" fill="#ffb329"/>' : ""}
    <path fill="${stage ? "#fff0c1" : "#efe5f7"}" d="M32 46H128V96H32Z"/>
    <path fill="${stage ? c : "#b3a5cc"}" d="${roof}"/>
    <path fill="${stage ? c : "#d8cde7"}" d="M68 97V76A12 12 0 0 1 92 76V97Z"/>
    <path d="M43 64H57V79H43ZM103 64H117V79H103Z" fill="${stage > 1 ? "#ffd14d" : "#a8defa"}"/>
    ${i % 3 === 0 ? '<path d="M32 50H128L134 59Q124 68 113 59Q102 68 91 59Q80 68 69 59Q58 68 47 59Q36 68 26 59Z" fill="#ffb5a2"/>' : ""}
    <circle cx="80" cy="34" r="22" fill="white"/><text x="80" y="44" text-anchor="middle" stroke="none" font-size="27">${places[i][1]}</text>
    ${stage === 3 ? '<path fill="#ffdc48" d="M122 1L128 15L144 19L128 24L122 39L116 24L101 19L116 15Z"/>' : ""}
  </svg>`;
}
export function townView(state) {
  const v = village(state);
  if (game) return gameView(state);
  const k = season(),
    [title, icon, id] = seasons[k],
    item = shop.find((x) => x.id === id);
  return `<div class="town">
    <section class="v-banner">Chaque défi réussi aide un habitant. À 3 réussites, sa maison prend des couleurs. À 8 et 16, elle s’embellit !</section>
    <div class="town-map">${places
      .map(([id, , name, who, quest], i) => {
        const n = v.towns[i],
          stage = levels.filter((t) => n >= t).length;
        return btn(
          `${cottage(stage, i)}<strong>${name}</strong><small>${who} · ${quest}</small>
        <progress value="${Math.min(n, 16)}" max="${levels[stage] || 16}"></progress>
        <small>${state.skills[id].status === "not_seen" ? "Pour plus tard" : stage === 3 ? "✨ Maison étoilée" : n + " / " + levels[stage]}</small>`,
          "game",
          i,
          "town-house",
          state.skills[id].status === "not_seen" ? "disabled" : "",
        );
      })
      .join("")}</div>
    ${btn("🐾 Retrouver mon compagnon", "pet")}
    <section class="panel"><h2>${icon} La collection de ${title}</h2>
    <p>${seasons.map((s, i) => (v.gifts.includes(i) ? s[1] + " " + s[0] : "◇ " + s[0])).join(" · ")}</p>
    <p>${item.name} · Une surprise de saison pour ta princesse.</p>
    ${btn(v.gifts.includes(k) ? "Porter mon trésor" : "Découvrir et porter mon trésor", "gift", "", "primary")}</section></div>`;
}
export function petView(state) {
  const v = village(state),
    g = growth(v);
  return `<div class="pet-panel panel"><div class="pet-meadow ${play}">${mascot(v)}<span>${play === "snack" ? "🍓" : play === "bounce" ? "⚽" : "✨"}</span></div>
    <h2>${g ? friendName(v) : "Qui va sortir de mon œuf ?"}</h2><p role="status">${message || growthTip(v)}</p>
    <div class="row">${g ? btn("🍓 Donner une fraise", "snack") + btn("⚽ Jouer", "bounce") : btn("Commencer un jeu →", "open", "", "primary")}</div>
    <div class="pet-options">${friends.map((s, i) => btn(mascot({ ...v, friend: i }, Math.max(1, g)) + s, "friend", i, v.friend === i ? "selected" : "")).join("")}</div>
    <div class="row">${colors.map((c, i) => btn(`<span style="background:${c}"></span>`, "color", i, "pet-color", `aria-label="${["Violet", "Vert", "Rose", "Orange"][i]}" aria-pressed="${v.color === i}"`)).join("")}</div>
    <form id="pal-form" class="answer"><input aria-label="Prénom du compagnon" placeholder="Son prénom" maxlength="20" value="${safe(v.name)}"><button class="primary">Enregistrer</button></form>
    <p>${["Œuf", "Bébé", "Écharpe", "Ailes", "Couronne"].map((s, i) => (i === g ? "<b>" + s + "</b>" : s)).join(" → ")}</p>
    ${btn("🏡 Mon village", "open")}</div>`;
}
export function namePet(state, name) {
  const v = village(state);
  v.name = name.trim().slice(0, 20);
  message = "Ton compagnon s’appelle " + friendName(v) + " !";
}
function dial(h, m) {
  const turn = (h % 12) * 30 + m * 15;
  return `<svg class="town-clock" viewBox="-60 -60 120 120" aria-label="Horloge"><circle r="56" fill="white" stroke="#7349ae" stroke-width="6"/>
    ${Array.from({ length: 12 }, (_, i) => `<text font-size="11" x="${44 * Math.sin((i * Math.PI) / 6)}" y="${4 - 44 * Math.cos((i * Math.PI) / 6)}" text-anchor="middle">${i || 12}</text>`).join("")}
    <path transform="rotate(${turn})" d="M0 0V-24" stroke="#68389a" stroke-width="5"/><path transform="rotate(${m * 180})" d="M0 0V-36" stroke="#d14757" stroke-width="3"/><circle r="3" fill="#63306c"/></svg>`;
}
function gameView(state) {
  const { i, q, values, round, solved, wrong } = game,
    [, icon, label, who] = places[i];
  const value = gameAnswer(q, values);
  let board = "";
  if (q.options)
    board = `<div class="game-options ${q.art}">${q.options.map((o, j) => btn(safe(o), "pick", j)).join("")}</div>`;
  if (q.steps)
    board = `<div class="game-options">${q.steps.map((n, j) => `<div class="town-step"><strong>${n} ${q.unit}</strong><div>${btn("−", "less", j, "", `aria-label="Retirer ${n}"`)}<b>${values[j]}</b>${btn("+", "more", j, "", `aria-label="Ajouter ${n}"`)}</div></div>`).join("")}</div><output>${value} ${q.unit}</output>`;
  if (q.tiles)
    board = `<output>${value || "…"}</output><div class="row">${q.tiles.map((t, j) => btn(t, "tile", j, "", values.includes(j) ? "disabled" : "")).join("")}${btn("⌫", "undo")}</div>`;
  if (q.clock)
    board = `${dial(...values)}<div class="row">${btn("Petite aiguille + 1 h", "hour") + btn("Grande aiguille + 30 min", "minute")}</div>`;
  const count = village(state).towns[i];
  return `<section class="town-game panel"><div class="row">${btn("← Village", "open")}<b>${icon} ${label} · ${round + 1}/3</b></div>
    <h2>${who} · ${q.prompt}</h2>
    ${
      solved
        ? `<div class="solved">${cottage(levels.filter((n) => count >= n).length, i)}<h2>${levels.includes(count) ? "Ta maison se transforme !" : "Bravo !"} ${q.answer}</h2><p>${q.why}</p>${milestone(state)}${round < 2 ? btn("Défi suivant →", "again", "", "primary") : btn("Voir mon village →", "open", "", "primary")}</div>`
        : board + (q.options ? "" : btn("Valider", "check", "", "primary"))
    }
    ${wrong && !solved ? `<p class="notice" role="status">🦄 ${q.why} Essaie encore !</p>` : ""}</section>`;
}
function begin(
  state,
  i,
  round = 0,
  seed = crypto.getRandomValues(new Uint32Array(1))[0],
) {
  const id = places[i][0],
    tier = tierFor(state, id);
  const q = puzzle(i, seed, tier);
  game = {
    i,
    round,
    seed,
    q,
    values: q.clock
      ? [q.answer.startsWith("12 ") ? 1 : 12, 0]
      : q.steps
        ? q.steps.map(() => 0)
        : [],
  };
}
export function townAction(b, { state, go, render, persist, celebrate }) {
  const a = b.dataset.action.slice(5),
    j = Number(b.dataset.v),
    v = village(state);
  message = "";
  play = "";
  if (a === "open" || a === "pet") {
    game = null;
    return go(a === "open" ? "village" : "pal");
  }
  if (a === "game") {
    if (!places[j] || state.skills[places[j][0]].status === "not_seen") return;
    begin(state, j);
    return go("village");
  }
  if (a === "gift") {
    const k = season(),
      id = seasons[k][2];
    if (!v.gifts.includes(k)) v.gifts.push(k);
    if (!state.rpg.owned.includes(id)) state.rpg.owned.push(id);
    if (state.rpg.wish === id) delete state.rpg.wish;
    equip(state, id);
    persist();
    go("avatar");
    celebrate(true);
    return;
  }
  if (a === "friend") v.friend = j;
  if (a === "color") v.color = j;
  if (a === "snack" || a === "bounce") {
    play = a;
    message =
      friendName(v) +
      (a === "snack" ? " adore les fraises !" : " fait un bond de joie !");
  }
  if (game) {
    const { q, values, i, round, seed } = game,
      id = places[i][0],
      skill = state.skills[id];
    if (skill.status === "not_seen") {
      game = null;
      return go("village");
    }
    if (a === "again" && game.solved && round < 2) {
      begin(state, i, round + 1, (seed + 7937) >>> 0);
      return render();
    }
    if (game.solved) return;
    if (a === "more" && values[j] < 9) values[j]++;
    if (a === "less" && values[j] > 0) values[j]--;
    if (a === "hour") values[0] = (values[0] % 12) + 1;
    if (a === "minute") {
      if (values[1]) values[0] = (values[0] % 12) + 1;
      values[1] = 1 - values[1];
    }
    if (a === "tile" && !values.includes(j)) values.push(j);
    if (a === "undo") values.pop();
    if (a === "pick") values[0] = j;
    if (a === "pick" || a === "check") {
      const answer = gameAnswer(q, values),
        correct = answer === q.answer;
      if (!game.wrong || correct) {
        skill.status = "seen";
        record(state, id, {
          correct,
          assisted: !!game.wrong,
          skip: false,
          dimension: q.options ? "recognition" : "manipulation",
          fingerprint: "village:" + q.prompt,
          prompt: q.prompt.slice(0, 140),
          answer,
          expected: q.answer,
          error: correct ? "" : "village",
        });
      }
      if (correct) game.solved = true;
      else game.wrong = true;
    }
  }
  if (game) {
    if (a === "check" || a === "pick") persist();
    const board = document.querySelector(".town-game");
    if (board) board.outerHTML = gameView(state);
  } else {
    persist();
    render();
  }
  if (game?.solved) celebrate(game.round === 2 || !!milestone(state));
  if (game?.wrong && (a === "check" || a === "pick"))
    document
      .querySelector(".town-game .notice")
      ?.scrollIntoView({ block: "nearest" });
}
export function parentPlanner(state) {
  const v = village(state),
    start = monday(Date.now());
  const rows = skills
    .map(({ id, name }) => {
      const hist = state.history
        .filter((e) => e.skill === id && !e.skip)
        .slice(-20);
      const pct = (h) =>
        Math.round(
          (100 * h.filter((e) => e.correct && !e.assisted).length) / h.length,
        );
      if (!hist.length) return "";
      const recent = hist.slice(-10),
        old = hist.slice(-20, -10),
        score = pct(recent);
      const diff = old.length === 10 ? score - pct(old) : null;
      const s = state.skills[id];
      return `<tr><th>${name}</th><td>${score} % (${recent.length})</td><td>${diff === null ? "—" : (diff > 0 ? "+" : "") + diff + " pts"}</td><td>${mastered(s, id) ? "Acquis" : ready(s, id) ? "À consolider" : "En cours"}</td></tr>`;
    })
    .join("");
  return `<section class="panel planner"><h2>Les priorités de la semaine</h2>
    <p>Semaine du ${start.split("-").reverse().join("/")}. Une priorité tous les trois défis dans les missions proposées par Luna. Seules les notions déjà travaillées sont disponibles.</p>
    <div class="week-days">${[
      "Lundi",
      "Mardi",
      "Mercredi",
      "Jeudi",
      "Vendredi",
      "Samedi",
      "Dimanche",
    ]
      .map(
        (day, i) =>
          `<label>${day}<select data-school-day="${i}"><option value="">Luna choisit</option>${skills
            .filter((s) => state.skills[s.id].status === "seen")
            .map(
              (s) =>
                `<option value="${s.id}" ${v.start === start && v.week[i] === s.id ? "selected" : ""}>${s.name}</option>`,
            )
            .join("")}</select></label>`,
      )
      .join("")}</div>
    <h3>Réussite autonome</h3><p>Sur les 10 dernières réponses au maximum, hors questions passées. L’évolution compare deux séries complètes de 10 réponses. La maîtrise tient aussi compte des rappels espacés.</p>
    ${rows ? `<div class="stats-scroll"><table><thead><tr><th>Notion</th><th>Réussite (essais)</th><th>Évolution</th><th>Maîtrise</th></tr></thead><tbody>${rows}</tbody></table></div>` : "Les premières réponses apparaîtront ici."}</section>`;
}
export function setDay(state, index, id) {
  const v = village(state),
    start = monday(Date.now());
  if (v.start !== start) {
    v.start = start;
    v.week.fill("");
  }
  v.week[index] = id;
}
