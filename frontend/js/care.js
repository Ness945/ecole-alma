// S'occuper du compagnon : nourrir, laver, jouer, câliner, dormir. Rien n'est obligatoire, rien ne se dégrade, rien ne coûte
// de pièces sauf les paniers et les jouets, qui s'achètent comme les autres objets. Dessins : tools/world-art/care.py.
import { itemOf, world, owns, isPlaced, catalog } from "./world-data.js";
import { nearest, flood, besideItem, CELL } from "./world-map.js";
import { village, friendName, growth } from "./village.js";

export const CARES = ["mange", "lave", "joue", "caline"];
const treats = [["pomme", "Pomme", "une pomme"], ["carotte", "Carotte", "une carotte"], ["myrtilles", "Myrtilles", "des myrtilles"], ["biscuit", "Biscuit", "un biscuit"]];
const favourite = { oeuf: "biscuit", dragon: "myrtilles", licorne: "carotte", renard: "pomme" };
const toys = ["pelote", "cerceau", "tunnel"];
export const palName = (state) => { const v = village(state); return growth(v) ? friendName(v) : "Ton œuf"; };
// Le jour même : un cœur par attention. Le lendemain, les cœurs sont à nouveau à remplir, sans reproche.
export function cared(state, day) { const c = state.world?.care; return c?.day === day ? c.done : []; }
export function care(state, what, day) {
  const done = cared(state, day);
  if (!CARES.includes(what) || done.includes(what)) return false;
  world(state).care = { day, done: CARES.filter((k) => k === what || done.includes(k)) };
  return true;
}
// Le panier où il dort : celui qu'elle a choisi, sinon le premier posé, sinon son coussin.
export function bedOf(w, wish) {
  const id = [wish, ...catalog.filter((i) => i.pal === "bed").map((i) => i.id)].find((k) => k && itemOf(k)?.pal === "bed" && w.placed[k]?.r === "in");
  return id ? { id, x: w.placed[id].x, y: w.placed[id].y } : null;
}

const GONE = Symbol("parti"), heart = (on) => `<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M12 20.500C5 15.500 3 12 3 8.700 3 6 5 4 7.500 4 9.400 4 11 5 12 6.700 13 5 14.600 4 16.500 4 19 4 21 6 21 8.700 21 12 19 15.500 12 20.500z" fill="${on ? "#f2557f" : "#fff"}" stroke="${on ? "#c93a63" : "#d9bfa3"}" stroke-width="1.800"/></svg>`;

export function startCare({ view, state, root, save, tone, anim, finish, thumb, go, shop, sail, day, start }) {
  const { pal, me } = view, w = () => world(state()), name = palName(state());
  const a = { id: "pal", x: pal.x, y: pal.y, base: 0, size: 4.3, high: 2.5, night: false, foam: [], tub: null, bowl: null, roll: null, away: null, squash: null };
  let alive = true, running = false, handlers = {}, screen = "", rubbed = 0, stroked = 0;
  const $ = (q) => root.querySelector(q), near = (p, r = 0.55) => Math.hypot(p.x - a.x, (p.v - (a.y * 0.643 - 0.25)) * 1.1) < r;
  const step = (ms, fn = () => {}) => anim(ms, (q) => alive && fn(q)).then(() => { if (!alive) throw GONE; });
  const palTo = (x, y) => view.palGo(x, y).then(() => { if (!alive) throw GONE; pal.hold = true; });
  // Une seule scène à la fois : toucher deux fois ne lance rien en double, partir arrête tout.
  const play = (fn) => async () => { if (running) return; running = true; lock(true); try { await fn(); } catch (e) { if (e !== GONE) throw e; } finally { running = false; if (alive) lock(false); } };
  const lock = (on) => root.querySelectorAll("[data-do]:not([data-do=end])").forEach((b) => (b.disabled = on));
  const free = (x, y) => { const g = view.grid(), c = nearest(g, x, y, flood(g, me.x, me.y)); return c ? [c[0] * CELL, c[1] * CELL] : [x, y]; };
  const say = (text) => { const m = $(".life-msg"); if (m) m.textContent = text; };
  const hearts = (n = 6) => view.burst("coeur", pal.x, pal.y, 0.55, n);
  function panel(id, title, body, events = {}) {
    screen = id;
    root.innerHTML = `<div class="life-inner"><div class="life-title"><h3>${title}</h3>${id === "menu" ? `<span class="care-hearts" role="img" aria-label="${cared(state(), day()).length} attentions sur 4 aujourd’hui">${CARES.map((c) => heart(cared(state(), day()).includes(c))).join("")}</span>` : '<button data-do="menu">Retour</button>'}<button data-do="end" class="primary">Fini</button></div><div class="life-body">${body}</div></div>`;
    handlers = { menu, ...events };
    view.pad = root.offsetHeight;
    for (const c of root.querySelectorAll("canvas[data-picture]")) thumb(c, c.dataset.picture);
    if (running) lock(true);
  }
  const card = (what, art, title, small = "", value = "") => `<button data-do="${what}" ${value ? `data-value="${value}"` : ""}><canvas width="142" height="142" data-picture="${art}"></canvas><span><b>${title}</b>${small ? `<small>${small}</small>` : ""}</span></button>`;
  const click = (e) => { const b = e.target.closest("[data-do]"); if (!b || b.disabled) return; b.dataset.do === "end" ? finish() : handlers[b.dataset.do]?.(b.dataset.value); };
  root.addEventListener("click", click);
  // L'attention du jour : un cœur se remplit ; au quatrième, une petite fête.
  async function given(what) {
    const news = care(state(), what, day());
    save();
    if (!news || cared(state(), day()).length < 4) return;
    say(`Quatre cœurs aujourd’hui ! ${name} danse de joie.`);
    tone([523, 659, 784, 1047, 1319], 0.12);
    for (let i = 0; i < 3; i++) { view.burst("etoile", pal.x, pal.y, 0.5, 10); hearts(4); await step(420, (q) => { pal.h = 0.32 * Math.sin(q * Math.PI); pal.pose = 3; }); }
    pal.h = 0;
  }
  async function happy(text, n = 7) { pal.pose = 3; hearts(n); tone([784, 988, 1175]); say(text); await step(900, (q) => (pal.h = 0.1 * Math.abs(Math.sin(q * Math.PI * 2)))); pal.h = 0; }

  function menu() {
    reset();
    const bed = bedOf(w(), pal.bedId);
    panel("menu", growth(village(state())) ? `Avec ${name}` : "Avec mon œuf", `<div class="life-list care">${card("feed", "gamelle", "Nourrir")}${card("wash", "baquet", "Laver")}${card("toys", "pelote", "Jouer")}${card("hug", "ami", "Câliner")}${card("sleep", bed?.id ?? "coussin", "Au dodo")}${card("teach", growth(village(state())) ? "etagere" : "oeuf", growth(village(state())) ? "Lui apprendre" : "Mon œuf")}</div><span class="life-msg" role="status">${pal.mud >= 1 ? `Oh ! ${name} a de la terre partout.` : `Touche ${name} pour lui faire des caresses.`}</span>`, { feed, wash, toys: toyBox, hug: play(hug), sleep: play(sleep), teach: () => { finish(); go("pal"); } });
  }
  function reset() { Object.assign(a, { night: false, foam: [], tub: null, bowl: null, roll: null, away: null, squash: null, sponge: null, rain: false, still: null }); Object.assign(pal, { pose: null, h: 0, hidden: false, inBed: null, hold: true, tilt: 0 }); pal.dir = 0; }

  async function hug() {
    say(`${name} se blottit contre toi.`);
    view.face(me.x < pal.x ? 2 : 6);
    for (let i = 0; i < 3; i++) { pal.pose = 3; hearts(5); tone([659 + i * 110, 880 + i * 110], 0.1); await step(520, (q) => (pal.tilt = 0.12 * Math.sin(q * Math.PI * 2))); }
    pal.tilt = 0;
    await given("caline"); await step(500); menu();
  }

  /* Nourrir */
  function feed() { panel("feed", "Que veux-tu lui donner ?", `<div class="life-list care four">${treats.map(([id, n]) => card("give", id, n, "", id)).join("")}</div><span class="life-msg" role="status">Trouve sa friandise préférée !</span>`, { give: (id) => play(() => eat(id))() }); }
  async function eat(id) {
    const best = favourite[kind()] === id, bx = pal.x + 0.07, by = pal.y + 0.3;
    a.bowl = { x: bx, y: by, food: id, left: 0 };
    say(`${name} sent quelque chose de bon…`);
    tone([392, 494], 0.1);
    view.face(me.x < pal.x ? 2 : 6);
    await step(520, (q) => (a.bowl.fly = { x: me.x + (bx - me.x) * q, y: me.y + (by - me.y) * q, h: 0.55 * (1 - q) + 0.1 + 0.5 * Math.sin(q * Math.PI) }));
    a.bowl.fly = null; a.bowl.left = 1; tone([330], 0, 0.04);
    view.palJump(); await step(450);
    for (let bite = 1; bite <= 4; bite++) {
      pal.pose = 0; await step(260); a.bowl.left = 1 - bite / 4;
      view.burst("miette", bx, by, 0.12, 5); tone([240 + bite * 20], 0, 0.035, "triangle");
      pal.pose = 1; await step(280);
    }
    await happy(best ? `Miam, ${treats.find((t) => t[0] === id)[2]} ! C’est ce que ${name} préfère.` : "Miam, c’était bon ! Tu peux goûter autre chose.", best ? 14 : 6);
    if (best) { view.burst("etoile", pal.x, pal.y, 0.6, 12); await step(500); }
    a.bowl = null; pal.pose = null;
    await given("mange"); pal.pose = null;
  }

  /* Laver : elle frotte avec le doigt, puis elle rince. */
  function wash() {
    a.still = [pal.x, pal.y]; a.tub = { x: pal.x, y: pal.y }; a.foam = []; rubbed = 0; a.sponge = null;
    panel("wash", "Le bain", `<span class="life-msg" role="status">Frotte ${name} avec ton doigt !</span><div class="care-soap"><i></i></div>${'<button data-do="rub">Savonner</button><button data-do="rinse" class="primary" hidden>Rincer</button>'}`, { rub: () => { for (let i = 0; i < 4; i++) soap(pal.x + (Math.random() - 0.5) * 0.4, 0.1 + Math.random() * 0.4); }, rinse: play(rinse) });
    view.palJump(); view.burst("goutte", pal.x, pal.y + 0.1, 0.35, 14); tone([330, 262], 0.08);
  }
  function soap(x, h) {
    if (screen !== "wash" || running || rubbed >= 22) return;
    a.foam.push({ dx: Math.max(-0.24, Math.min(0.24, x - pal.x)), h: Math.max(0.1, Math.min(0.62, h)), r: 0.045 + Math.random() * 0.05, t: view.now });
    if (rubbed++ % 3 === 0) { view.burst("bulle", x, pal.y + 0.1, h, 2); tone([620 + Math.random() * 260], 0, 0.02); }
    pal.tilt = 0.05 * (rubbed % 2 ? 1 : -1); pal.pose = rubbed > 8 ? 3 : null;
    const bar = $(".care-soap i"); if (bar) bar.style.width = `${(rubbed / 22) * 100}%`;
    if (rubbed >= 22) { say("Plein de mousse ! Maintenant, l’eau."); $("[data-do=rinse]").hidden = false; $("[data-do=rub]").hidden = true; view.pad = root.offsetHeight; }
  }
  async function rinse() {
    a.sponge = null; a.rain = true; say("Splash !");
    const foam = a.foam;
    let drop = 0;
    await step(1900, (q) => { a.foam = foam.slice(0, Math.ceil(foam.length * (1 - q * 1.15))); if (q > drop) { drop += 0.05; view.burst("goutte", pal.x, pal.y + 0.05, 0.75, 4); tone([900 + Math.random() * 500], 0, 0.012); } });
    a.rain = false; a.foam = []; pal.mud = 0;
    say("Brrr !");
    await step(620, (q) => { pal.tilt = 0.16 * Math.sin(q * Math.PI * 9) * (1 - q); if (Math.random() < 0.3) view.burst("goutte", pal.x, pal.y, 0.4, 2); });
    pal.tilt = 0;
    await step(380, (q) => (pal.h = 0.45 * Math.sin(q * Math.PI))); pal.h = 0; a.tub = null;
    view.burst("etoile", pal.x, pal.y, 0.45, 16);
    await happy(`${name} brille comme un sou neuf !`);
    await given("lave"); menu();
  }

  /* Jouer */
  function toyBox() {
    panel("toys", "À quoi on joue ?", `<div class="life-list care four">${card("ball", "balle", "La balle", "Elle est à toi")}${toys.map((id) => { const it = itemOf(id); return card("toy", id, it.name, isPlaced(state(), id) ? (it.tab === view.scene ? "Prêt !" : it.tab === "in" ? "Dans la maison" : "Au jardin") : owns(state(), id) ? "À poser" : `${it.price} pièces`, id); }).join("")}</div><span class="life-msg" role="status">Les jouets se posent dans la maison ou le jardin.</span>`, { ball: () => { finish(); go("ball"); }, toy });
  }
  function toy(id) {
    const it = itemOf(id), put = isPlaced(state(), id);
    if (put && it.tab === view.scene) return playWith(id);
    finish();
    const next = () => (put ? go("toy", id) : shop(id));
    it.tab === view.scene ? next() : sail(it.tab, next);
  }
  function playWith(id) {
    reset();
    const p = w().placed[id];
    a.still = [p.x, p.y]; a.size = id === "pelote" ? 5 : 5.4; a.high = 3.1;
    // Alma se pousse sur le côté pour regarder, sans cacher le spectacle.
    if (id !== "pelote") { const [x, y] = free(...(id === "tunnel" ? [p.x - 1, p.y + 1] : [p.x + (me.x < p.x ? -1.25 : 1.25), p.y + 0.25])); view.go(x, y, () => view.face(id === "tunnel" ? 3 : x < p.x ? 2 : 6), false); }
    const text = { pelote: "Fais rouler la pelote : touche le sol, ou le bouton.", cerceau: "Prêt pour le grand saut ?", tunnel: "Qui va sortir de l’autre côté ?" }[id];
    panel(id, itemOf(id).name, `<span class="life-msg" role="status">${text}</span><button data-do="go" class="primary">${{ pelote: "Faire rouler", cerceau: "Hop !", tunnel: "Allez !" }[id]}</button>`, { go: play(() => ({ pelote: roll, cerceau: hoop, tunnel }[id](p))) });
  }
  let rounds = 0;
  async function cheer(texts) { await happy(texts[rounds++ % texts.length]); pal.pose = null; await given("joue"); pal.pose = null; }
  async function roll(p, to) {
    const goal = to ?? [p.x + (rounds % 2 ? -1 : 1) * (1 + Math.random() * 0.7), p.y + 0.5 + Math.random() * 0.6], [x, y] = free(...goal);
    a.away = "pelote"; a.roll = { x: p.x, y: p.y, turn: 0, from: [p.x, p.y] };
    tone([440, 523], 0.07);
    const run = palTo(x - 0.18, y - 0.05);
    await step(900, (q) => { const e = 1 - (1 - q) ** 2; Object.assign(a.roll, { x: p.x + (x - p.x) * e, y: p.y + (y - p.y) * e, h: 0.1 * Math.abs(Math.sin(q * 9)) * (1 - q), turn: e * 9 * Math.sign(x - p.x || 1) }); });
    await run;
    say("Attrapée !");
    for (let i = 0; i < 2; i++) { view.palJump(); tone([660 + i * 120], 0, 0.04); await step(330, (q) => { pal.h = 0.18 * Math.sin(q * Math.PI); a.roll.turn += 0.05; a.roll.h = 0.08 * Math.sin(q * Math.PI); }); }
    pal.h = 0;
    await step(800, (q) => { const e = 1 - (1 - q) ** 2; Object.assign(a.roll, { x: x + (p.x - x) * e, y: y + (p.y - y) * e, turn: 9 * (1 - e) * Math.sign(x - p.x || 1) }); });
    a.roll = null; a.away = null; pal.dir = 0;
    await cheer(["Bien joué ! Encore ?", `${name} adore ça !`, "Quelle pirouette !"]);
  }
  async function hoop(p) {
    await palTo(...free(p.x, p.y - 0.95));
    const from = [pal.x, pal.y], back = [p.x, p.y - 0.62], front = [p.x, p.y + 0.72];
    await step(260, (q) => { pal.x = from[0] + (back[0] - from[0]) * q; pal.y = from[1] + (back[1] - from[1]) * q; pal.dir = 0; });
    say("Un, deux…"); await step(420, (q) => (pal.h = 0.05 * Math.abs(Math.sin(q * 6.3))));
    tone([392, 784], 0.12);
    await step(720, (q) => { pal.y = back[1] + (front[1] - back[1]) * q; pal.h = 0.42 * Math.sin(Math.min(1, q * 1.04) * Math.PI) ** 0.75; pal.frame = 2; });
    pal.h = 0; pal.frame = null; view.burst("etoile", p.x, p.y + 0.1, 0.6, 14); view.burst("poussiere", pal.x, pal.y, 0.03, 5);
    await cheer(["Hop, à travers !", "Quel saut magnifique !", "Encore plus haut !"]);
  }
  async function tunnel(p) {
    const c = 0.913, s = 0.408, at = (d) => [p.x + d * c, p.y + d * s];
    await palTo(...free(...at(-1.35)));
    const from = [pal.x, pal.y], door = at(-0.95);
    await step(320, (q) => { pal.x = from[0] + (door[0] - from[0]) * q; pal.y = from[1] + (door[1] - from[1]) * q - 0.12 * q; pal.dir = 2; pal.h = 0.1 * Math.abs(Math.sin(q * 6.3)); });
    await step(420, (q) => { const [x, y] = at(-0.95 + q * 0.75); pal.x = x; pal.y = y - 0.12; });
    pal.hidden = true; say(`Coucou ? ${name} est dans le tunnel…`);
    await step(1000, (q) => { a.squash = Math.sin(q * Math.PI * 5) * 0.03; if (Math.random() < 0.05) tone([300 + q * 300], 0, 0.02, "triangle"); });
    a.squash = null; pal.hidden = false; tone([523, 659, 880]);
    await step(460, (q) => { const [x, y] = at(0.92 + q * 0.5); pal.x = x; pal.y = y + 0.1; pal.dir = 1; pal.h = 0.22 * Math.sin(q * Math.PI); });
    pal.h = 0; pal.dir = 0; view.burst("etoile", pal.x, pal.y, 0.4, 10);
    await cheer(["Coucou, me revoilà !", `${name} a traversé tout le tunnel !`, "Encore un tour ?"]);
  }

  /* Dormir : dans son panier, sinon sur son coussin. */
  async function sleep(id) {
    if (view.scene !== "in") { finish(); return sail("in", () => go("sleep", id)); }
    if (id) pal.bedId = id;
    const bed = bedOf(w(), pal.bedId), spot = bed ?? { id: "", x: view.home0[0], y: view.home0[1] };
    a.still = [spot.x, spot.y];
    panel("sleep", `Bonne nuit, ${name} !`, `<span class="life-msg" role="status">${bed ? "Chut… son panier est tout doux." : "Un petit panier serait encore plus douillet."}</span>${bed ? "" : '<button data-do="basket" class="primary">Choisir un panier</button>'}<button data-do="wake">Bonjour !</button>`, { wake: play(wake), basket: () => { finish(); shop(catalog.find((i) => i.pal === "bed").id); } });
    const door = bed ? besideItem(view.grid(), bed.id, w().placed[bed.id], [me.x, me.y]) : [7.15, 1.85];
    await palTo(...(door ?? [pal.x, pal.y]));
    const from = [pal.x, pal.y];
    await step(480, (q) => { pal.x = from[0] + (spot.x - from[0]) * q; pal.y = from[1] + (spot.y - from[1]) * q; pal.h = 0.4 * Math.sin(q * Math.PI) + 0.08 * q; });
    Object.assign(pal, { x: spot.x, y: spot.y, h: 0.08, inBed: bed?.id ?? "", pose: 2 });
    a.night = true;
    tone([523, 659, 784, 659, 523, 392], 0.42, 0.03);
  }
  async function wake() {
    a.night = false; pal.pose = 3; tone([523, 784], 0.12); say("Bien dormi !"); hearts(6);
    const from = [pal.x, pal.y], [x, y] = free(pal.x, pal.y + 0.8);
    await step(480, (q) => { pal.x = from[0] + (x - from[0]) * q; pal.y = from[1] + (y - from[1]) * q; pal.h = 0.3 * Math.sin(q * Math.PI); });
    menu();
  }

  const kind = () => view.palKind();
  a.touch = (p, phase) => {
    if (screen === "wash" && !running) { a.sponge = phase === "up" ? null : { x: p.x, v: p.v }; if (phase !== "up" && near(p)) { const h = (pal.y * 0.643 - p.v) / 0.766; if (phase === "down" || Math.hypot(p.x - (a.last?.x ?? 9), p.v - (a.last?.v ?? 9)) > 0.07) { a.last = p; soap(p.x, h); } } return true; }
    if (screen === "pelote" && phase === "down" && !running) { play(() => roll(w().placed.pelote, [p.x, p.y]))(); return true; }
    if (["menu", "feed"].includes(screen) && !running && phase !== "up" && near(p)) { pal.pose = 3; if (stroked++ % 5 === 0) { hearts(2); tone([780 + (stroked % 4) * 90], 0, 0.025); } a.calm = view.now + 700; if (stroked === 16) { care(state(), "caline", day()) && save(); if (screen === "menu") menu(); } return true; }
    if (phase === "down" && !running && ["menu", "feed", "toys"].includes(screen)) finish();
    return true;
  };
  a.key = (e) => { if (e.key === "Escape") { e.preventDefault(); screen === "menu" || running ? finish() : menu(); } };
  a.step = (dt) => {
    view.pad = root.offsetHeight;
    const [x, y] = a.still ?? [pal.x, pal.y];
    a.x += (x - a.x) * Math.min(1, dt * 6); a.y += (y - a.y) * Math.min(1, dt * 6);
    if (a.calm && view.now > a.calm) { a.calm = 0; if (!running) pal.pose = null; }
    if (screen === "wash" && !running) { pal.tilt *= 0.9; }
  };
  a.close = () => { alive = false; root.removeEventListener("click", click); const [x, y] = free(pal.x, pal.y); reset(); Object.assign(pal, { hold: false, errand: null, path: [], frame: null, x, y }); };
  a.near = near;
  reset();
  a.size = 4.3;
  if (start?.toy) playWith(start.toy); else if (start && "sleep" in start) play(() => sleep(start.sleep))(); else menu();
  return a;
}
