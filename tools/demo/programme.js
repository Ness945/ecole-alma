// Le bandeau de la démonstration du programme du jour : une enfant inventée, trois semaines de réponses, une journée déjà préparée.
const ateliers=new URL(import.meta.url).searchParams.has("ateliers");
const KEY = "academie.save.v2", DAY = 864e5;
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
// L'application enregistre en se fermant : on retient ses écritures pendant qu'on change la partie.
const swap = (write) => { write(); Storage.prototype.setItem = () => {}; location.reload(); };
async function restart() {
  const c = await import("../js/core.js"), P = await import("../js/program.js"), C = await import("../js/composer.js"), T = await import("../js/tasks.js"), V = await import("../js/village.js"), W = await import("../js/world-data.js");
  const s = c.fresh(), now = Date.now();
  s.name = "Zoé";
  s.rpg.coins = 120;
  Object.assign(V.village(s), { xp: 30, friend: 1 });
  Object.assign(W.world(s), { told: true, walked: true });
  // Notion, réponses (1 : seule, 2 : avec aide, 0 : erreur), jours écoulés.
  for (const [id, marks, ago] of [["addition", "1111", 9], ["add_carry", "0121", 2], ["tables", "1011", 6], ["noun", "1111", 12], ["plural", "0010", 1], ["clock", "1111", 14], ["subtract", "1101", 5], ["reading", "111", 7], ["present_er", "0111", 4]]) {
    s.skills[id].status = "seen";
    [...marks].forEach((m, k) => c.record(s, id, { correct: m !== "0", assisted: m === "2", skip: false, dimension: "production", fingerprint: `demo:${id}:${k}`, ms: 9000 + k * 1500, error: m === "0" ? "needs_practice" : "" }, now - ago * DAY + k * 6e4));
  }
  T.saveTask(s, { kind: "dictation", title: "Mots de la semaine", words: "maison, jardin, forêt, école, toujours", due: P.shift(P.keyOf(now), 2) }, now);
  P.saveExam(s, { title: "Évaluation de maths", date: P.shift(P.keyOf(now), 4), skills: ["add_carry", "tables"] }, now);
  const day = P.keyOf(now), items = C.compose(s, { day, minutes: 15, now });
  if(ateliers){
    const tour=["tables","sharing","plural","clock_quarter","sentence"].map(skill=>({
      id:skill,kind:"skill",skill,n:2,forms:["hands"],...(skill==="tables"?{table:3}:{})
    }));
    P.saveDay(s,day,{...P.defaults,minutes:15,access:"libre",items:tour,by:"parent",note:"Cinq ateliers à découvrir ! Choisis ton premier arrêt."},now);
  }else P.saveDay(s, day, { ...P.defaults, minutes: 15, items, by: "parent", note: "Bonne journée Zoé ! Ce soir, on lit une histoire ensemble." }, now);
  const text = JSON.stringify(c.validate(JSON.parse(JSON.stringify(s))));
  indexedDB.deleteDatabase("academie-secours");
  swap(() => { localStorage.clear(); localStorage.setItem("demo.ready", "1"); localStorage.setItem(KEY, text); });
}
// Répond à la place de l'enfant, pour voir tout de suite la suite.
async function finishOne() {
  const c = await import("../js/core.js"), P = await import("../js/program.js"), s = c.validate(read()), day = P.keyOf(), now = Date.now(), i = P.missions(s, day).find((x) => !x.done);
  if (!i) return;
  const id = P.missionId(day, i.id, "demo"), hard = i.skill === "add_carry" || i.kind === "errors";
  if (i.kind === "words") s.dictationLog = [...(s.dictationLog ?? []), ...P.wordsFor(s, i).slice(0, i.n).map((word, k) => ({ word, ok: k !== 2, ...(k === 2 ? { help: true } : {}), at: now + k }))];
  else if (i.kind === "task") P.setAside(s, day, i.id);
  else for (let k = i.tries; k < i.n; k++) c.record(s, i.skill ?? "plural", { correct: !(hard && k < 2), assisted: hard && k === 2, skip: false, dimension: "production", fingerprint: `demo:${i.id}:${k}:${now}`, ms: 11000, mission: id, pos: k, error: hard && k < 2 ? "needs_practice" : "" }, now + k);
  s.session = null;
  for (const done of P.settleProgram(s)) c.reward(s, { id: `prog:${day}:${done}`, index: i.n, queue: Array(i.n).fill("noun") });
  const text = JSON.stringify(s);
  swap(() => localStorage.setItem(KEY, text));
}
if (!localStorage.getItem("demo.ready")) await restart();
else {
  const bar = document.createElement("aside");
  bar.id = "demo-bar";
  bar.setAttribute("aria-label", "Démonstration");
  bar.innerHTML = "<b>Démonstration, enfant inventée</b><span>L’espace parent s’ouvre avec 56.</span><button data-one>✓ Finir une mission à sa place</button><button data-day>⏩ Lendemain</button><button data-again>Recommencer</button>";
  const style = document.createElement("style");
  style.textContent = ".world-stage{top:var(--demo-bar,56px)!important}#demo-bar{position:relative;z-index:50;display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:6px 14px;font:600 15px/1.35 system-ui,sans-serif;color:#fff;background:#2b2140}#demo-bar span{flex:1 1 200px;font-weight:400}#demo-bar button{min-height:44px;padding:6px 14px;font:inherit;color:#2b2140;background:#ffe08a;border:0;border-radius:12px;cursor:pointer}#demo-bar button:focus-visible{outline:3px solid #fff}#demo-bar [data-again]{color:#fff;background:#5a4a7d}";
  document.head.append(style);
  document.body.prepend(bar);
  new ResizeObserver(() => document.documentElement.style.setProperty("--demo-bar", bar.offsetHeight + "px")).observe(bar);
  bar.querySelector("[data-one]").addEventListener("click", finishOne);
  bar.querySelector("[data-day]").addEventListener("click", () => swap(() => localStorage.setItem("demo.shift", (Number(localStorage.getItem("demo.shift")) || 0) + DAY)));
  bar.querySelector("[data-again]").addEventListener("click", restart);
}
