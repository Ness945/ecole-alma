// « Chez Alma » côté gestes : toucher pour marcher, agir sur le décor, décorer, planter, composer, jouer.
// La scène (world-view.js) dessine ; les règles et les prix sont dans world-data.js. Principes : docs/WORLD.md.
import { openRobot } from "./robot-ui.js";
import { shops, trips, objectTrips, souvenirs } from "./outings.js";
import { outing } from "./outings-ui.js";
import { catalog, itemOf, world, wallet, seeds, refund, owns, buy, wear, place, store, isPlaced, sow, water, thirsty, digUp, seedKinds, flowerOf, bouquetKinds, compose, putBouquet, looks, tint, tintable, surprise, SLOTS, fits, available, onTable } from "./world-data.js";
import { roomSize, scenes, nearest, flood, canPlace, freePlace, besideItem, plotAt, CELL, PAL_HOME } from "./world-map.js";
import { createView, setRobotColor, image, portrait, thumb, drawThumb, drawBouquet, lookOf, loadLook, palOf, palThumb, wearThumb, canTint, SIN, COS, RIM } from "./world-view.js";
import { village, friendName, growth } from "./village.js";
import { dayKey } from "./core.js";
import { roles, slotOf, TINTS } from "./trouvailles.js";
import { createLife } from "./bourg-ui.js";
const svg = (d, more = "") => `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}${more}</svg>`;
const ICONS = {
  home: svg('<path d="M4 11.5 12 5l8 6.5"/><path d="M6.5 10v9h11v-9"/>'), brush: svg('<path d="M14.5 4.5 20 10l-7 7-5.500-5.500z"/><path d="M7.500 11.500C5 13 6 16 3.500 19.500 8 20.500 12 19.500 13 17"/>'), back: svg('<path d="M15 5l-7 7 7 7"/>'),
  me: svg('<circle cx="12" cy="8" r="4"/><path d="M4.500 20c1-5 4-6.500 7.500-6.500s6.500 1.500 7.500 6.500"/>'), house: svg('<path d="M4 11.500 12 5l8 6.500V20H4z"/><path d="M10 20v-5h4v5"/>'), tree: svg('<circle cx="12" cy="9" r="5.500"/><path d="M12 9v12M9 21h6"/>'), check: svg('<path d="M5 12.500 10 17.500 19.500 7"/>'), close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
};
const coin = '<span class="coin-symbol" aria-hidden="true">✦</span>';
import { actions as uses, living } from "./living.js";
import { islands,countFound,islandWorkshop } from "./islands.js";
import { startCare, palName, care as giveCare } from "./care.js";

const TABS = { ...Object.fromEntries(Object.entries(islands).map(([k,v])=>[k,v.name])), tenue: "Mes tenues", chapeau: "Mes chapeaux", accessoire: "Mes accessoires", parure: "", lumiere: "Lumières", tapis: "Tapis", jouet: "Jouets et surprises", cheveux: "Mes cheveux", in: "Meubles", bouquet: "Mes bouquets", mur: "Mes murs", out: "Pour le jardin", pal: "" };
let life, stage, view, hud, ctx, mode = "walk", busy = false, pills = [], pillKey = "", asked = null, tray = null, decor = null, tasks = [], tick = 0, first = 0, bubbleTimer, audio, picked = [];
const st = () => ctx.state(), $ = (s) => hud.querySelector(s), today = () => dayKey();

/* Son : quelques notes douces, seulement si le son est actif, toujours après un geste. */
function tone(notes, gap = 0.09, vol = 0.05, type = "sine") {
  if (!st().settings.sound || !window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") audio.resume().catch(() => {});
    notes.forEach((hz, i) => {
      const t = audio.currentTime + gap * i, o = audio.createOscillator(), a = audio.createGain();
      o.type = type; o.frequency.value = hz;
      a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(vol, t + 0.015); a.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      o.connect(a).connect(audio.destination); o.start(t); o.stop(t + 0.3);
    });
  } catch { /* Le lieu se joue aussi sans son. */ }
}
const anim = (ms, step) => new Promise((ok) => tasks.push({ t: 0, ms, step, ok }));
const wait = (ms) => anim(ms, () => {});
const save = () => ctx.persist();
const canPay = (it) => wallet(st()) >= it.price;

/* Montage : un seul cadre, gardé derrière les pages ; l'accueil le montre, « Chez Alma » le joue. */
export function mountWorld(context, to) {
  ctx = context;
  if (!to) { if (stage) { stage.hidden = true; view.pause(); closeAll(); } return; }
  if (!stage) build();
  stage.hidden = false;
  view.motion = st().settings.motion && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  view.day = today();
  stage.dataset.mode = to;
  if (to === "home") {
    closeAll();
    life.enter("out");
    if (view.scene !== "out" || !view.home) { view.setScene("out", 7.0, 7.02, 1); [view.pal.x, view.pal.y] = [8.0, 7.45]; }
    view.home = true;
    view.carry = null;
  } else if (view.home) {
    world(st());
    view.enter();
    first = world(st()).walked ? 0 : 1;
    welcome();
  }
  purse();
  view.start();
  if (to !== "home") warm();
}
export const worldView = () => view;
export async function paintPortraits(root, state) {
  for (const c of root.querySelectorAll("canvas[data-portrait]")) portrait(c, lookOf(state), c.dataset.portrait === "whole").catch(() => {});
}
function build() {
  stage = document.createElement("div");
  stage.className = "world-stage";
  stage.innerHTML = `<div class="w-hud"><div class="w-top"><button class="w-round" data-w="leave" aria-label="Revenir à l’accueil">${ICONS.home}</button><h2 class="w-title">Chez <span></span></h2><button class="w-help" data-w="help" aria-label="Que faire ici ?">?</button><button class="w-grow" data-w="expand" hidden>Agrandir</button><div class="w-purse" title="Mes pièces"></div></div>
    <div class="w-bubble" role="status" aria-live="polite" hidden></div><div class="w-pills"></div><div class="w-hand" aria-hidden="true" hidden><svg viewBox="0 0 60 70" width="64" height="74"><path d="M24 40V12a6 6 0 0 1 12 0v20l13 4c5 2 7 5 6 10l-3 13c-1 5-4 8-9 8H30c-4 0-7-2-9-5L9 45c-3-5 3-10 8-6z" fill="#fff" stroke="#4a3440" stroke-width="3.500" stroke-linejoin="round"/></svg></div>
    <button class="w-field" data-w="workshop" hidden>Ateliers</button><button class="w-tour" data-w="tour">Village</button><button class="w-play" data-w="activities">Jouer</button><button class="w-map" data-w="map"><svg width="30" height="30" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#ffdb88" stroke="#573d4a" stroke-width="2"/><path d="M7 25L13 12L25 7L19 20Z" fill="#dc5649"/><circle cx="16" cy="16" r="3" fill="white"/></svg> Mes îles</button><button class="w-guide" data-w="guide" hidden aria-label="Aller au prochain trésor"><b>➜</b><span></span></button><button class="w-decor" data-w="decor">${ICONS.brush}<span>Décorer</span></button><section class="w-tray" hidden></section><div class="w-card" role="dialog" aria-modal="true" hidden></div></div>`;
  hud = stage.querySelector(".w-hud");
  view = createView(() => ctx.state());
  view.canvas.setAttribute("role", "img");
  view.canvas.setAttribute("aria-label", "La maison et le jardin d’Alma. Touche un endroit pour y marcher, ou utilise les flèches du clavier.");
  view.canvas.tabIndex = 0;
  stage.prepend(view.canvas);
  document.body.append(stage);
  life = createLife({ view, st, $, tone, save, wait, anim, purse, sail, visit, say, workshops:()=>openOuting("workshop"), speak: (t) => ctx.speak(t), open: openLife, finish: endUse, busy: () => busy || view.busy() || !!decor });
  view.onFrame = onFrame;
  view.onStep = () => { if (tick++ % 2) tone([view.scene === "in" ? 190 : 150], 0, 0.012, "triangle"); };
  hud.addEventListener("click", (e) => { const b = e.target.closest("[data-w]"); if (b && !b.disabled) act(b.dataset.w, b.dataset); });
  view.canvas.addEventListener("pointerdown", down);
  view.canvas.addEventListener("pointermove", move);
  for (const k of ["pointerup", "pointercancel"]) view.canvas.addEventListener(k, up);
  addEventListener("keydown", key);
  addEventListener("keyup", (e) => view.keys.delete(e.key));
  addEventListener("blur", () => view.keys.clear());
  document.addEventListener("visibilitychange", () => { if (!stage.hidden) document.hidden ? view.pause() : view.start(); });
  for (const n of ["objets","trouvailles","vignettes","poses","living","soins","soins-body","soins-detail","grand-jardin", "porte-1", "porte-2", "maison-creme"]) image(n);
}
// Hors ligne, elle doit retrouver tout ce qu'elle possède : ses images se rangent dans le cache, une par une, sans presser.
let warming = false;
async function warm() {
  if (warming || !navigator.serviceWorker?.controller || !window.caches) return;
  warming = true;
  const s = st(), pal = palOf(s).kind, names = catalog.filter((i) => slotOf(i) && owns(s, i.id)).flatMap((i) => (i.tab === "parure" ? [`par-${pal}-${i.id.slice(4)}`] : i.tab === "tenue" ? ["alma-outfit-" + i.id, "pose-outfit-" + i.id] : i.tab === "chapeau" ? ["alma-hat-" + i.id, "pose-hat-" + i.id] : ["alma-acc-" + i.id, "pose-acc-" + i.id]));
  for (const [id] of looks.styles) names.push("alma-hair-" + id, ...(["tresses", "queue", "boucles", "macarons", "court"].includes(id) ? ["pose-hair-" + id] : []));
  // Les premières tenues ont leurs poses dans poses.webp.
  const old = /^pose-(outfit-(salopette|robe|cire|fee|astronaute)|hat-(paille|bonnet|fleurs|couronne))$/;
  const calm = (ms) => new Promise((ok) => setTimeout(ok, ms));
  await calm(8000);
  for (const n of names) {
    if (!playing() || !navigator.onLine) break;
    const url = `./assets/world/${n}.webp`;
    if (old.test(n) || (await caches.match(url))) continue;
    try { await fetch(url); } catch { break; }
    await calm(500);
  }
  warming = false;
}
const playing = () => stage && !stage.hidden && stage.dataset.mode === "play";
function closeAll() {
  afterTravel=null;
  if($(".w-card").classList.contains("outing"))closeOuting();
  if(view.activity)endUse();
  $(".w-card").classList.remove("archipelago","expand");
  mode = "walk"; busy = false; tray = decor = asked = null; tasks = []; picked = [];
  Object.assign(view, { ghost: null, wear: null, wall: null, tints: null, closer: false, spin: undefined, pad: 0, hole: null, ball: null, drop: null, wet: null });
  if (view.carry === "ball" || view.carry === "arrosoir") view.carry = null;
  view.pal.ball = false; view.pal.errand = null; view.stop(); view.me.pose = 0; view.me.up = 0;
  showTray(""); $(".w-card").hidden = true; $(".w-bubble").hidden = true; $(".w-hand").hidden = true;
  stage.classList.remove("decorating");
}
function purse(from) {
  // Dans la pâtisserie, la bourse montre la caisse, en euros de jeu : elle ne touche jamais aux pièces des missions.
  const shop = view.scene === "boutique", n = shop ? life.till() : wallet(st()), el = $(".w-purse");
  el.innerHTML = shop ? `<small>Ma caisse</small><b>${n} €</b>` : `${coin}<b>${n}</b>`;
  el.setAttribute("aria-label", shop ? `${n} euros dans ma caisse` : `${n} pièces`);
  if (from !== undefined && from !== n) { el.classList.remove("paid"); void el.offsetWidth; el.classList.add("paid"); }
  $(".w-tour").textContent=trips[view.scene]?"Aventures":view.scene==="rue"?"Passeport":view.scene==="place"?"Boutiques":shop?"Sortir":"Village";
  $(".w-play").textContent=view.scene==="rue"?"Boutiques":view.scene==="place"?"Nouvelles":shop?"Ma boutique":"Jouer";
  $(".w-decor").hidden=view.scene==="rue"||life.here();
  stage.classList.toggle("in-shop",shop);
  if(view.scene==="place"){$(".w-title").textContent="La place du village";return}
  if(shop){$(".w-title").textContent=st().life?.shop?.name??"Ma pâtisserie";return}
  if(view.scene==="rue"){$(".w-title").textContent="Rue des boutiques";return}
  const name = st().name.trim();
  $(".w-title").innerHTML=islands[view.scene]?"<span></span>":"Chez <span></span>";
  if(islands[view.scene]){ $(".w-title span").textContent=islands[view.scene].name;return; }
  $(".w-title span").textContent = name && name !== "Aventurière" ? name : "moi";
}
function say(text, ms = 3800, aloud = false) {
  const b = $(".w-bubble");
  b.textContent = text;
  b.hidden = false;
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => (b.hidden = true), ms);
  if (aloud && st().settings.sound) ctx.speak(text);
}
/* Première visite : la valeur de l'ancien décor est annoncée une fois. Elle était déjà dans le solde. */
function welcome() {
  const w = world(st()), back = refund(st());
  if (!w.told && back > 0) {
    const c = $(".w-card");
    c.innerHTML = `<canvas width="300" height="300" data-portrait="whole"></canvas><div><h2>Voici ta nouvelle maison !</h2><p>Elle remplace ton château, ta chambre et ton ancien jardin. Tes anciens trésors t’ont rendu <b>${coin} ${back}</b> pièces, à dépenser ici.</p><button class="primary" data-w="welcome">Entrer dans mon jardin</button></div>`;
    c.hidden = false;
    paintPortraits(c, st());
    c.querySelector("button").focus({ preventScroll: true });
  } else { w.told = true; hint(); }
}
function hint() {
  helpHere();
}

/* Toucher */
let holding = false, dragging = null;
const px = (e) => view.toWorld(e.clientX, e.clientY);
function down(e) {
  if (!playing() || !view.cam || !$(".w-card").hidden) return;
  if(view.activity?.touch){view.canvas.setPointerCapture?.(e.pointerId);holding=true;view.activity.touch(px(e),"down");return;}
  if(view.activity){endUse();return;}
  view.canvas.setPointerCapture?.(e.pointerId);
  const p = px(e);
  if (mode === "decor") return decorDown(p);
  if (busy || view.busy()) return;
  if (mode === "ball") return void throwBall(p);
  if (tray) closeTray();
  asked = null;
  holding = true;
  tap(p);
}
function move(e) {
  if (!playing() || !view.cam) return;
  const p = px(e);
  if (view.activity?.touch) return void (holding && view.activity.touch(p, "move"));
  if (dragging) return decorDrag(p);
  // Garder le doigt posé : Alma suit le doigt.
  if (holding && mode === "walk" && !busy && !view.busy() && view.follow !== false && Math.hypot(p.x - (view.held?.[0] ?? p.x), p.y - (view.held?.[1] ?? p.y)) > 0.3) { view.held = [p.x, p.y]; view.go(p.x, p.y); }
}
function up(e) { if (holding && view.activity?.touch) view.activity.touch(px(e), "up"); holding = false; if (dragging) decorDrop(); dragging = null; view.held = null; }
const KEYS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
function key(e) {
  if (!playing() || e.ctrlKey || e.metaKey || e.altKey) return;
  if(view.activity){view.activity.key(e);return;}
  if($(".w-card").classList.contains("outing")){if(e.key==="Escape")closeOuting();return}
  if(e.key==="Escape"&&$(".w-card").classList.contains("expand"))return finishExpansion(false);
  if (e.key === "Escape" && $(".w-card").classList.contains("archipelago")) return backMap();
  if (e.key === "Escape") return void (tray || mode !== "walk" ? act("done") : act("leave"));
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || !$(".w-card").hidden) return;
  if (KEYS.includes(e.key)) {
    e.preventDefault();
    if (decor && view.ghost && !view.ghost.bouquet) return moveGhost(view.ghost.x + (e.key === "ArrowRight" ? 0.25 : e.key === "ArrowLeft" ? -0.25 : 0), view.ghost.y + (e.key === "ArrowDown" ? 0.25 : e.key === "ArrowUp" ? -0.25 : 0));
    if (mode === "walk" && !busy && !tray) { view.keys.add(e.key); walked(); }
  }
  if ((e.key === "Enter" || e.key === " ") && !e.target.closest?.("button") && pills.length) { e.preventDefault(); pills[0].run(); }
}
function walked() {
  if (first !== 1) return;
  first = 2;
  world(st()).walked = true;
  save();
  $(".w-bubble").hidden = true;
}
// Ce que le doigt a touché, du plus précis au plus vague ; sinon, le sol.
function tap(p) {
  const v = p.v, near = (x, y, w, h, low = 0.2) => Math.abs(p.x - x) < w && v > y * SIN - h * COS && v < y * SIN + low, w = world(st()), pal = view.pal;
  walked();
  if(view.scene==="rue"){
    const store=scenes.rue.spots.find(s=>near(...s.at,1.66,5.25,.25));
    if(store)return visit(store);
  }
  if (life.tap(p, near)) return;
  // Lui d'abord : il passe avant le meuble devant lequel il se tient.
  if (near(pal.x, pal.y, 0.32, 0.6, 0.12)) return pet();
  for(const [id,o] of Object.entries(w.placed)){
    const pos=o.on&&view.slot(o.on);
    if(pos&&itemOf(id)&&near(pos[0],pos[1],itemOf(id).w/2+.1,pos[2]+.83,-.25)){
      if(uses[id])return visitItem(id);
      if(toys.has(id))return playToy(id,{x:pos[0],y:pos[1],h:pos[2]});
      if(itemOf(id).light)return itemActions(id)[0]?.run();
    }
  }
  if(islands[view.scene]){
    for(const s of scenes[view.scene].spots)if(near(...s.at,.5,1.1,.18))return visit(s);
  }
  for(const [id,o] of Object.entries(w.placed).sort((a,b)=>b[1].y-a[1].y)){
    const it=itemOf(id);
    if(o.r!==view.scene||it.flat)continue;
    const heights={lit:1.75,tabouret:.55,table:.97,terrasse:.96,banc:1.1,fauteuil:1.12,desk:1.04,easel:1.75,feeder:1.99,cuisine:1.92,jump:.96,swing:2.16,piano:1.32,fish:.99,scope:1.74,etagere:1.52,plante:.96,pot:.82,panier_osier:.45,panier_nuage:.45,panier_royal:.45,pelote:.4,cerceau:1.25,tunnel:.95,pouf:.5,miroir:1.8,malle:1.1,tipi:2.1,boite_musique:.85,coucou:1.75,globe:1.05,peluche_dino:.8,peluche_lapin:.95,cheval:1.3,bulles:1.15,boule_neige:.6,popcorn:1.5,puits:1.9,epouvantail:1.7,nain:.95,buis:1.45,bain_oiseaux:1.15,brouette:.85,glaces:2.1,petit_train:.8,girouette:2,lampions:1.7,lampe_arc:.8,lune:1.35};
    if((uses[id]||toys.has(id)||it.light)&&near(o.x,o.y,it.w/2+.033,heights[id]??Math.max(it.w,it.light?.[0]??0)+.16,Math.max(.15,it.d*SIN/2)))return visitItem(id);
  }
  if (view.scene === "out") {
    for (let i = 0; i < 8; i++) { const [x, y] = plotAt(i); if (Math.abs(p.x - x) < 0.56 && Math.abs(p.y - y) < 0.56) return visit(scenes.out.spots.find((s) => s.plot === i)); }
    if (near(5, 4.3, 0.6, 1.75) || (p.x > 2.2 && p.x < 7.8 && v < 4.05 * SIN)) return visit(spot("door"));
    if (near(13.4, 9.7, 0.75, 1.0)) return visit(spot("atelier"));
    if (near(11.02, 9.95, 0.42, 0.55)) return visit(spot("panier"));
    if (near(14.2, 7.5, 1.35, 0.8)) return visit(spot("massif"));
    if (near(6.42, 8.62, 0.4, 0.45)) { const i = Object.keys(w.plants).find((k) => thirsty(st(), w.plants[k], today())); if (i !== undefined) return visit(scenes.out.spots.find((s) => s.plot === +i)); }
    if (p.y > 15.55 && Math.abs(p.x - 9.5) < 0.8) return visit(spot("gate"));
  } else if(view.scene==="in"){
    if (near(1.55, 0.7, 0.9, 2.3)) return visit(spot("armoire"));
    if (near(4.5, 5.9, 0.75, 0.05, 0.6)) return visit(spot("exit"));
    for (const [id, o] of Object.entries(w.placed)) {
      const it = itemOf(id);
      if (o.r !== "in" || (!it.light && !(it.top && bouquetInHand() && available(w, bouquetInHand(), id)))) continue;
      if (near(o.x, o.y, it.w / 2 + 0.1, it.light ? it.light[0] + 0.25 : it.top + 0.2, 0.25)) return visitItem(id);
    }
  }
  for(const [id,o] of Object.entries(w.placed))if(o.r===view.scene&&itemOf(id)?.flat&&(uses[id]||toys.has(id))&&Math.hypot(p.x-o.x,p.y-o.y)<.79)return visitItem(id);
  view.held = [p.x, p.y];
  view.go(p.x, p.y);
}
const spot = (id) => scenes[view.scene].spots.find((s) => s.id === id);
function visit(s) {
  view.go(...s.use, () => { view.face(s.look); actionsFor(s)[0]?.run(true); });
}
function visitItem(id,play=false) {
  const w=world(st()),p=w.placed[id],parent=p?.on??id,spot=w.placed[parent];
  if(spot?.r!==view.scene)return;
  const grid=view.grid(),from=[view.me.x,view.me.y];
  let at=besideItem(grid,parent,spot,from),dir=4;
  if((id==="fish"||id==="robot")&&!p.on){
    const reach=flood(grid,...from);
    for(const side of (view.me.x<spot.x?[-1,1]:[1,-1])){
      const c=nearest(grid,spot.x+.85*side,spot.y+.38,reach);
      if(!c)continue;
      const x=c[0]*CELL,y=c[1]*CELL;
      if(Math.abs(x-spot.x)>.7&&Math.hypot(x-spot.x,y-spot.y)<1.15){
        at=[x,y];dir=side===1?5:3;break;
      }
    }
  }
  if(at)view.go(...at,()=>{view.face(dir);const choices=itemActions(id);((play?null:choices.find(c=>c.label==="Poser le bouquet"))??choices.find(c=>c.label===uses[id])??choices[0])?.run()});
}
function endUse(){
  const old=view.activity;
  if(!old)return;
  view.activity=null;old.close();mode="walk";closeTray();
  view.keys.clear();view.stop();view.face(0);view.unstick();view.canvas.focus({preventScroll:true});
  if(old.id==="lit")view.burst("etoile",view.me.x,view.me.y,1,7);
}
function startUse(id){
  if(itemOf(id).pal)return openCare(itemOf(id).pal==="bed"?{sleep:id}:{toy:id});
  const w=world(st()),p=w.placed[id];
  const pos=p?.on?view.slot(p.on):p?.r===view.scene?[p.x,p.y,0]:null;
  if(!pos||view.activity||busy||decor)return;
  const [x,y,base]=pos;
  view.stop();view.keys.clear();holding=false;asked=null;view.toy=null;
  $(".w-bubble").hidden=true;mode="activity";tray={kind:"activity"};
  showTray('<div></div>',"life");
  view.activity=living({id,x,y,base,view,state:st,root:$(".w-tray"),save,tone,finish:endUse,
    paintThumb:(c,k)=>thumb(c,(g,W,H)=>drawThumb(g,k,W,H))});
}
const bouquetInHand = () => view.carry?.id ?? Object.keys(world(st()).bouquets).filter((b) => !isPlaced(st(), b)).at(-1);

// Le tiroir d'une scène du village (bourg-ui.js) : la même place et les mêmes règles que les activités des meubles.
function openLife(activity){
  closeTray();view.stop();view.keys.clear();holding=false;asked=null;view.toy=null;
  $(".w-bubble").hidden=true;mode="activity";tray={kind:"activity"};
  showTray("<div></div>","life village");
  view.activity=activity;
}

/* Actions proposées tout près d'un élément du décor */
function actionsFor(s) {
  const w = world(st());
  const one = (label, run, more = {}) => ({ label, run, x: s.at[0], y: s.at[1], h: 1.1, ...more });
  if(s.id.startsWith("v-")){
    const original=life.actions(s);
    const topic={"v-oven":"tables","v-counter":"money","v-case":"addition"}[s.id];
    if(topic)original.push(one("Atelier",()=>openOuting("workshop",topic)));
    return original;
  }
  if(s.id==="shop")return [one(shops[s.index].name,()=>openOuting("shop",s.index),{h:1.75})];
  if(s.id==="find"){
    if(!w.found.includes(s.key))return [one("Ramasser",()=>collect(s))];
    const [,topic]=islandWorkshop(view.scene,s.key);
    return [one(stations[topic].title,()=>openOuting("workshop",topic))];
  }
  if (s.id === "door") return [one("Entrer", enter, { h: 1.75, y: 4.1 })];
  if (s.id === "exit") return [one("Sortir", leaveHouse, { y: 5.5, h: 1.5 })];
  if (s.id === "gate") return [one("Accueil", () => act("leave"), { y: 15.5, h: 1.3 })];
  if (s.id === "armoire") return [one("Me changer", () => openDecor("me"), { h: 2.25 })];
  if (s.id === "massif" || s.id === "atelier") return view.carry?.f ? [] : [one("Faire un bouquet", openBouquet, { h: 1.05 })];
  if (s.id === "panier") return [one("Lancer la balle", startBall, { h: 0.75 })];
  const i = s.plot, p = w.plants[i];
  if (!p) return seeds(st()) > 0 ? [one("Creuser", () => dig(i), { h: 0.5 })] : [one("Plus de graines", () => say("Une mission te donne deux graines. Reviens les planter ici !", 5000), { h: 0.5, quiet: true })];
  if (thirsty(st(), p, today())) return [one("Arroser", () => pour(i), { h: p.s ? 0.85 : 0.5 })];
  return [one(flowerOf(p.k).name, () => { if (p.s === 2) { view.burst("etoile", s.at[0], s.at[1], 0.5, 6); tone([659, 784, 988]); say(`Ta fleur est ouverte : ${flowerOf(p.k).name} ! Tu peux la mettre dans un bouquet.`); } else say("Elle pousse ! Elle fleurira demain, ou après une mission.", 5000); }, { h: 0.85, quiet: true })];
}
// Le jeu libre n’a aucun effet sur le porte-monnaie.
const toys=new Map([
  [["cat","bear","panda","owl","penguin","duck","bee","snail"],"Câlin","coeur",.33],
  [["rocket","balloon"],"Décoller","etoile",1.85],
  [["boat","buoy","shell","cloud"],"Éclabousser","goutte",.24],
  [["sled","snowman","gift"],"Faire un bond","poussiere",.6],
  [["chest","castle","tent","rainbow","mill","planet"],"Faire briller","etoile",.14],
  [["cake","acorn","berry","hive","oak","palm","cactus","fir","umbrella","igloo"],"Jouer","coeur",.18],
  [["starfish"],"Faire briller","etoile",.14]
].flatMap(([ids,...action])=>ids.map(id=>[id,action])));

for(const [id,key] of Object.entries(objectTrips)){
  const [place,n]=key.split("-");
  if(itemOf(id))toys.set(id,[trips[place][n][0],"etoile",.14]);
}
for(const [id,role] of Object.entries(roles))toys.set(id,[role.label,role.opens??"role",0]);
toys.set("robot",["Programmer","etoile",.14]);
for(const {id} of souvenirs)toys.set(id,["Mon passeport","etoile",.14]);
function playToy(id,o){
  if(id==="robot")return openRobotCard();
  if(roles[id])return playRole(id,o);
  if(itemOf(id)?.prize)return openOuting("album");
  if(objectTrips[id])return openOuting("game",Number(objectTrips[id].split("-")[1]));
  const [,kind,height]=toys.get(id);
  tone([kind==="coeur"?660:420],0,.055,"sine");
  view.burst(kind,o.x,o.y,(o.h??0)+itemOf(id).w*.6,14);
  if(view.motion)view.toy={id,start:view.now,height};
  if(id==="rocket")say("3, 2, 1… Décollage !",1500);
}


const turns=new Map();
// Les trouvailles : trouvailles.js dit ce qui se passe, ici on le montre. Rien ne touche aux pièces.
function playRole(id,o){
  const role=roles[id];
  if(role.opens==="me")return openDecor("me");
  if(role.opens==="surprise"){
    surprise(st());save();tone([523,659,784,1046]);view.burst("etoile",view.me.x,view.me.y,.8,18);
    return say("Surprise ! Voici ta nouvelle tenue.",3000);
  }
  const n=turns.get(id)??0,out=role.play(n,new Date());
  turns.set(id,n+1);
  tone(out.notes??[],out.gap??.09,.05);
  if(out.fx)view.burst(out.fx,o.x,o.y,(o.h??0)+(itemOf(id).flat?.15:itemOf(id).w*.7),out.n??12);
  if(out.height&&view.motion)view.toy={id,start:view.now,height:out.height};
  if(out.hop&&view.motion)hop(id,o,out.hop);
  if(out.say)say([out.say,out.next].filter(Boolean).join(" "),5600,!!out.aloud);
}
// Elle saute sur place, une fois par nombre. Marcher ailleurs arrête les sauts.
function hop(id,o,times){
  view.go(o.x,o.y+(id==="marelle"?1.05:.3),()=>{
    view.face(4);const {y}=view.me;let stopped=false;
    wait(150).then(()=>anim(times*300,q=>{
      stopped||=view.me.walking||view.me.path.length>0||mode!=="walk"||busy;
      view.me.up=stopped?0:Math.abs(Math.sin(q*times*Math.PI))*.26;
      if(!stopped&&id==="marelle")view.me.y=y-q*2;
    })).then(()=>{view.me.up=0;view.unstick()});
  });
}

function itemActions(id) {
  const w=world(st()),o=w.placed[id],it=itemOf(id);
  if(!o)return [];
  const parent=o.on?w.placed[o.on]:o;
  if(parent?.r!==view.scene)return [];
  const at={x:parent.x,y:parent.y};
  if(uses[id]){
    const results=[];
    if(it.top&&it.tab==="in"&&bouquetInHand()&&available(w,bouquetInHand(),id))results.push({...at,label:"Poser le bouquet",h:1.25,run:()=>setBouquet(id)});
    if(it.top){
      const child=Object.keys(w.placed).find(k=>w.placed[k].on===id&&uses[k]);
      if(child)results.push({...at,label:uses[child],h:1.68,run:()=>visitItem(child)});
    }
    const use={...at,label:uses[id],h:it.flat ? .7 :Math.max(1.13,Math.min(1.95,it.w+.28)),run:()=>startUse(id)};
    if(id==="tower"||id==="fish"||id==="tipi")results.push(use,{...at,label:w.off[id]?"Allumer":"Éteindre",h:1,run:()=>{w.off[id]?delete w.off[id]:w.off[id]=true;save()}});
    else results.push(use);
    return results;
  }
  if(toys.has(id))return [{...at,label:toys.get(id)[0],h:it.w+.25,run:()=>playToy(id,{...at,h:o.on?itemOf(o.on).top:0})}];
  if (it.light) return [{ ...at, label: w.off[id] ? "Allumer" : "Éteindre", h: it.light[0] + 0.4, run: () => { w.off[id] ? delete w.off[id] : (w.off[id] = true); tone([w.off[id] ? 330 : 523]); save(); } }];
  if (it.top && it.tab==="in" && bouquetInHand() && available(w,bouquetInHand(),id)) return [{ ...at, label: "Poser le bouquet", h: it.top + 0.55, run: () => setBouquet(id) }];
  return [];
}
function near() {
  if (busy || mode !== "walk" || tray || view.busy() || !$(".w-card").hidden) return [];
  if(view.me.walking||view.me.path.length)return [];
  if (asked) return asked();
  const { x, y } = view.me, list = [];
  for (const s of scenes[view.scene].spots) { const d = Math.hypot(s.use[0] - x, s.use[1] - y); if (d < s.near) list.push([d, () => actionsFor(s)]); }
  for (const [id, o] of Object.entries(world(st()).placed)) if (o.r === view.scene && (uses[id] || itemOf(id).light || itemOf(id).top || toys.has(id))) { const d = Math.hypot(o.x - x, o.y - y) - itemOf(id).w / 2; if(d<(itemOf(id).flat?-.32:.64))list.push([d+(itemOf(id).flat?1.7:.28),()=>itemActions(id)]); }
  list.push(...life.near(x, y));
  list.sort((a, b) => a[0] - b[0]);
  for (const [, f] of list) { const a = f().filter((o) => !o.quiet); if (a.length) return a; }
  return [];
}
let afterTravel=null;
function onFrame(dt) {
  if(afterTravel&&!view.busy()){const next=afterTravel;afterTravel=null;next()}
  $(".w-tour").disabled=busy||view.busy();
  $(".w-field").hidden=!ports[portOf(view.scene)]||!!view.activity||busy||view.busy()||mode!=="walk"||!!tray||!$(".w-card").hidden;
  $(".w-tour").classList.toggle("fresh",view.scene==="out"&&st().life?.read!==today());
  tasks = tasks.filter((k) => { k.t += dt * 1000; const q = Math.min(1, k.t / k.ms); k.step(q); if (q >= 1) k.ok(); return q < 1; });
  if (!playing()) return;
  view.activity?.step(dt);
  life.step(dt);
  $(".w-grow").hidden=view.scene!=="in"||world(st()).large||busy||!!tray;
  guide();
  pills = near();
  const box = $(".w-pills"), id = pills.map((p) => p.label).join("|");
  if (id !== pillKey) { pillKey = id; box.innerHTML = pills.map((p, i) => `<button data-w="pill" data-i="${i}">${p.label}</button>`).join(""); }
  if (pills[0]) { const [x, y] = view.toScreen(pills[0].x, pills[0].y, pills[0].h), W = stage.clientWidth; box.style.transform = `translate(${Math.max(Math.min(W/2,box.offsetWidth/2+8),Math.min(W-Math.min(W/2,box.offsetWidth/2+8),x))}px,${Math.max(112, y)}px) translate(-50%,-100%)`; }
  // La main montre, une seule fois, où toucher : d'abord le chemin, puis la porte.
  const hand = $(".w-hand"), aim = !busy && mode === "walk" && $(".w-card").hidden && view.scene === "out" && !view.me.walking ? (first === 1 ? [8.75, 8.2] : first === 2 ? [5, 4.6] : null) : null;
  const [hx, hy] = aim ? view.toScreen(aim[0], aim[1]) : [], seen = aim && !tray && hx > 20 && hx < stage.clientWidth - 50 && hy > 90 && hy < stage.clientHeight - 60;
  hand.hidden = !seen;
  if (seen) hand.style.translate = `${hx - 20}px ${hy - 8}px`;
  stage.classList.toggle("look-decor", first === 3 && !decor);
}

/* Entrer, sortir */
function enter() {
  if (view.busy()) return;
  busy = true;
  tone([392, 523], 0.12);
  view.go(5, 4.3, null, false);
  view.travel(() => { view.setScene("in", 4.5, 5.5, 4); if (first === 2) first = 3; }, () => { busy = false; view.go(4.5, 4.75, () => view.face(0), false); helpHere(); });
}
function leaveHouse() {
  if (view.busy()) return;
  busy = true;
  tone([523, 392], 0.12);
  view.travel(() => view.setScene("out", 5, 4.4, 0), () => { busy = false; view.go(5.1, 5.1, null, false); });
}
/* Compagnon */
function pet() {
  const p = view.pal, go = [p.x + (view.me.x < p.x ? -0.62 : 0.62), p.y + 0.05];
  view.go(...go, () => {
    view.face(view.me.x < p.x ? 2 : 6);
    view.palJump(); view.burst("coeur", p.x, p.y, 0.6, 4); tone([784, 988, 1175]);
    openCare();
  }, false);
}
// Le tiroir « Avec mon compagnon » (care.js) : la même place et les mêmes règles que les activités des meubles.
function openCare(start) {
  if (view.activity || busy || decor || !playing()) return;
  closeTray(); view.stop(); view.keys.clear(); holding = false; asked = null; view.toy = null; view.wish = null;
  $(".w-bubble").hidden = true; mode = "activity"; tray = { kind: "activity" };
  showTray("<div></div>", "life");
  view.activity = startCare({
    view, state: st, root: $(".w-tray"), save, tone, anim, finish: endUse, day: today, start,
    thumb: (c, k) => (k === "ami" || k === "oeuf" ? palThumb(c, palOf(st())) : thumb(c, (g, W, H) => drawThumb(g, k, W, H))),
    go: (to, id) => (to === "pal" ? ctx.go("pal") : to === "ball" ? startBall() : openCare(to === "sleep" ? { sleep: id } : { toy: id })),
    shop: (id) => { openDecor(); pick(id); $(".w-row").querySelector(`[data-id="${id}"]`)?.scrollIntoView({ block: "nearest", inline: "center" }); },
    sail,
  });
}
/* La balle */
function startBall() {
  mode = "ball"; asked = null; view.carry = "ball"; view.stop();
  say("Touche le sol : où veux-tu lancer la balle ?", 5000);
  showTray(`<div class="w-bar"><strong>La balle</strong><span>Touche un endroit libre.</span><button data-w="done">Ranger la balle</button></div>`, "slim");
}
async function throwBall(p) {
  if (busy || view.carry !== "ball") return;
  const g = view.grid(), c = nearest(g, p.x, p.y, flood(g, view.me.x, view.me.y));
  if (!c) return;
  const to = [c[0] * CELL, c[1] * CELL], me = view.me, from = [me.x, me.y], d = Math.hypot(to[0] - from[0], to[1] - from[1]);
  if (d < 0.8) return say("Un peu plus loin !");
  busy = true;
  view.face(((Math.round(Math.atan2(to[0] - from[0], to[1] - from[1]) / (Math.PI / 4)) % 8) + 8) % 8);
  const armed = view.gesture(260);
  await wait(130);
  tone([440, 660], 0.06);
  const fetch = view.palGo(to[0] - 0.12, to[1]);
  view.ball = { x: from[0], y: from[1], h: 0.8 };
  await armed;
  await anim(480 + d * 70, (q) => { const b = 0.7 * (1 - q) + (0.7 + d * 0.13) * 4 * q * (1 - q); view.ball = { x: from[0] + (to[0] - from[0]) * q, y: from[1] + (to[1] - from[1]) * q, h: Math.max(0, b) }; });
  tone([260], 0, 0.04);
  await anim(420, (q) => (view.ball = { x: to[0], y: to[1], h: 0.32 * Math.abs(Math.sin(q * Math.PI * 2)) * (1 - q) }));
  await fetch;
  view.ball = null; view.pal.ball = true; tone([660]); view.palJump();
  await wait(180);
  const back = nearest(view.grid(), me.x + Math.sign(view.pal.x - me.x || 1) * 0.6, me.y + 0.12);
  await view.palGo(back[0] * CELL, back[1] * CELL);
  view.pal.ball = false; view.palJump(); view.burst("coeur", view.pal.x, view.pal.y, 0.6, 5); tone([784, 988, 1175]);
  busy = false;
  if (mode === "ball") { view.carry = "ball"; say(`${palName(st())} t’a rapporté la balle ! Encore ?`); }
  if (giveCare(st(), "joue", today())) save();
}
/* Planter et arroser */
async function dig(i) {
  busy = true;
  const [x, y] = plotAt(i);
  for (let k = 0; k < 2; k++) { const f = view.gesture(300); await wait(150); view.burst("terre", x, y, 0.1, 7); tone([130, 110], 0.05, 0.05, "triangle"); await f; }
  view.hole = i;
  busy = false;
  tray = { kind: "seeds", plot: i };
  drawSeeds();
}
function drawSeeds() {
  const kinds = seedKinds(st()), n = seeds(st());
  showTray(`<div class="w-head"><strong>Quelle graine ?</strong><span class="w-note">${n} graine${n > 1 ? "s" : ""} dans ta poche</span><button class="w-x" data-w="done" aria-label="Fermer">${ICONS.close}</button></div><div class="w-row">${kinds.map((f) => tile(`fleur_${f.id}`, f.name, "", `data-w="sow" data-id="${f.id}"`)).join("")}</div>`);
}
async function plantSeed(kind) {
  const i = tray?.plot;
  if (busy || i === undefined || !sow(st(), i, kind, today())) return;
  busy = true;
  save();
  tray = null;
  showTray("");
  const [x, y] = plotAt(i), g = view.gesture(420);
  await anim(420, (q) => (view.drop = { x, y, h: 0.6 * (1 - q * q) + 0.06 }));
  await g;
  view.drop = null; view.hole = null; tone([392, 330]); view.burst("terre", x, y, 0.08, 4);
  busy = false;
  say("Maintenant, arrose-la !", 4000);
}
async function pour(i) {
  const w = world(st()), [x, y] = plotAt(i);
  if (busy || !thirsty(st(), w.plants[i], today())) return;
  busy = true;
  view.carry = "arrosoir";
  const g = view.gesture(1000);
  for (let k = 0; k < 5; k++) { await wait(170); view.burst("goutte", x, y, 0.55, 6); if (k === 1) view.wet = i; tone([900 + Math.random() * 300], 0, 0.012); }
  await g;
  view.carry = null; view.wet = null;
  if (water(st(), i, today())) { view.pop = { plot: i, at: view.now }; save(); }
  view.burst("etoile", x, y, 0.4, 9); tone(w.plants[i].s === 2 ? [523, 659, 784, 1047] : [523, 659]);
  say(w.plants[i].s === 2 ? `${flowerOf(w.plants[i].k).name} a fleuri !` : "Une pousse ! Elle restera ici, même si tu pars longtemps.", 4500);
  busy = false;
}
/* Bouquet */
function openBouquet() { tray = { kind: "bouquet" }; picked = []; drawPicking(); }
function drawPicking() {
  const full = picked.length === 3;
  showTray(`<div class="w-head"><strong>Choisis trois fleurs</strong><button class="w-x" data-w="done" aria-label="Fermer">${ICONS.close}</button></div><div class="w-compose"><canvas class="w-vase" width="220" height="230"></canvas><div class="w-row">${bouquetKinds(st()).map((f) => tile(`tige_${f.id}`, f.name, "", `data-w="flower" data-id="${f.id}" ${full ? "disabled" : ""}`)).join("")}</div><div class="w-side"><button class="primary" data-w="bouquet" ${full ? "" : "disabled"}>Faire le bouquet</button><button data-w="unpick" ${picked.length ? "" : "disabled"}>Recommencer</button></div></div>`);
  thumb($(".w-vase"), (g, W, H) => drawBouquet(g, picked, W / 2, H * 0.96, 420));
}
function makeBouquet() {
  const id = compose(st(), picked);
  if (!id) return;
  save();
  view.carry = { id, f: [...picked] };
  tray = null; picked = [];
  showTray("");
  view.burst("etoile", view.me.x, view.me.y, 0.7, 12); tone([523, 659, 784, 1047]);
  say("Quel beau bouquet ! Rentre le poser sur ta table.", 6000);
}
function setBouquet(on) {
  const id = bouquetInHand();
  if (!id) return;
  if (!putBouquet(st(), id, on)) return say("Pose d’abord une table, avec « Décorer ».");
  view.carry = null;
  save();
  const [x, y, h] = view.slot(on);
  view.burst("etoile", x, y, h + 0.2, 10); tone([659, 784, 988]);
  view.face(0);
  say(on === "rebord" ? "Ton bouquet est à la fenêtre !" : "Ton bouquet est bien posé !");
}

/* Décorer : un seul tiroir, dans la scène où elle se trouve */
function openDecor(tab) {
  const room = view.scene;
  view.stop(); asked = null; tray = null;
  mode = "decor";
  if (first === 3) first = 0;
  decor = { tab: tab ?? room, pick: null };
  stage.classList.add("decorating");
  drawDecor();
  say(decor.tab === "me" ? "Touche une tenue pour l’essayer." : "Choisis un objet, puis fais-le glisser où tu veux.", 4500);
}
const tile = (art, name, small, attrs, cls = "") => `<button class="w-tile ${cls}" ${attrs}><canvas width="150" height="150" data-art="${art}"></canvas><b>${name}</b>${small ? `<small>${small}</small>` : ""}</button>`;
const status = (it) => (owns(st(), it.id) ? (isPlaced(st(), it.id) || worn(it.id) ? "✓" : "À toi") : `${coin} ${it.price}`);
const worn = (id) => { const w = world(st()); return w.wall === id || Object.values(w.wear).includes(id); };
// Les rayons de la maison et du jardin : retrouver un objet parmi beaucoup.
const shelfOf = (i) => (i.flat ? "tapis" : i.light ? "lumiere" : toys.has(i.id) ? "jouet" : i.tab);
const SHORT = { tenue: "Tenues", chapeau: "Chapeaux", accessoire: "Accessoires", cheveux: "Cheveux", parure: "Compagnon", pal: "Compagnon", mur: "Murs", bouquet: "Bouquets", in: "Meubles", out: "Jardin", lumiere: "Lumières", tapis: "Tapis", jouet: "Surprises" };
function drawDecor() {
  const { tab, pick } = decor, room = view.scene, s = st(), split = ["in", "out"].includes(room), friend = growth(village(s)) ? friendName(village(s)) : "mon œuf";
  const list = (t) => catalog.filter((i) => (t === "pal" ? i.pal && i.tab === room : ["lumiere", "tapis", "jouet"].includes(t) ? i.tab === room && !i.pal && shelfOf(i) === t : i.tab === t && !i.pal && (!split || t !== room || shelfOf(i) === t)) && (!i.prize || owns(s, i.id)));
  const shelves = [], sec = (t, html) => (html ? (shelves.push(t), `<section data-shelf="${t}"><h3>${t === "pal" || t === "parure" ? `Pour ${friend}` : TABS[t]}</h3><div>${html}</div></section>`) : "");
  const it = pick && itemOf(pick), row = document.querySelector(".w-tray .w-row"), at = row?.dataset.tab === tab ? row.scrollLeft : 0;
  const cards = (t) => list(t).map((i) => tile(`${t}:${i.id}`, i.name, status(i), `data-w="pick" data-id="${i.id}" aria-pressed="${pick === i.id}"`, owns(s, i.id) ? "mine" : "")).join("");
  const look = s.rpg.look ?? {};
  const body = tab === "me"
    ? sec("tenue", cards("tenue")) + sec("chapeau", cards("chapeau")) + sec("accessoire", cards("accessoire")) + sec("cheveux", looks.styles.map(([id, name, n]) => tile(`cheveux:${id}`, name, "", `data-w="look" data-k="style" data-n="${n}" aria-pressed="${lookOf(s).style === id}"`, "mine")).join("") + `<div class="w-dots">${looks.hairs.map((c, n) => `<button data-w="look" data-k="hair" data-n="${n}" style="background:${c}" aria-label="Couleur de cheveux ${n + 1}" aria-pressed="${look.hair === n}"></button>`).join("")}</div><div class="w-dots skin">${looks.skins.map((c, n) => `<button data-w="look" data-k="skin" data-n="${n}" style="background:${c}" aria-label="Couleur de peau ${n + 1}" aria-pressed="${look.skin === n}"></button>`).join("")}</div>`) + sec("parure", cards("parure"))
    : room === "in"
      ? (Object.keys(world(s).bouquets).length ? sec("bouquet", Object.entries(world(s).bouquets).reverse().map(([id]) => tile("b:" + id, "Bouquet", isPlaced(s, id) ? "✓" : "À toi", `data-w="pick" data-id="${id}" aria-pressed="${pick === id}"`, "mine")).join("")) : "") + sec("in", cards("in")) + sec("lumiere", cards("lumiere")) + sec("tapis", cards("tapis")) + sec("jouet", cards("jouet")) + sec("pal", cards("pal")) + sec("mur", cards("mur"))
      : sec(room, cards(room)) + (room === "out" ? sec("lumiere", cards("lumiere")) + sec("jouet", cards("jouet")) + sec("tapis", cards("tapis")) + sec("pal", cards("pal")) : "");
  const tabs = [["me", ICONS.me, "Moi"], room === "in" ? ["in", ICONS.house, "Ma maison"] : [room, ICONS.tree, islands[room]?.short ?? "Mon jardin"]];
  // Rien en main : à la place du prix, les rayons, pour aller droit au bon.
  const jump = shelves.length > 2 ? `<div class="w-shelves">${shelves.map((t) => `<button data-w="shelf" data-id="${t}">${SHORT[t]}</button>`).join("")}</div>` : "";
  showTray(`<div class="w-head w-split"><nav>${tabs.map(([id, icon, name]) => `<button data-w="tab" data-id="${id}" aria-pressed="${tab === id}">${icon}<span>${name}</span></button>`).join("")}</nav><button class="w-done" data-w="done">${ICONS.check} Fini</button></div><div class="w-row" data-tab="${tab}">${body}</div><div class="w-buy">${pick ? choices(it) : jump}</div>`);
  const now = $(".w-row");
  now.scrollLeft = at;
  view.closer = tab === "me";
  view.spin = tab === "me" ? (view.spin ?? 0) : undefined;
}
function goShelf(t) {
  const row = $(".w-row"), to = row?.querySelector(`[data-shelf="${t}"]`);
  if (to) row.scrollTo({ left: to.offsetLeft - row.offsetLeft - 4, behavior: view.motion ? "smooth" : "auto" });
}
// Ce que le bouton propose : un prix, un solde après achat, et toujours une façon de renoncer.
function surfaceControls(id) {
  const w=world(st()),gh=view.ghost;
  if(!gh)return "";
  const options=["table","desk","terrasse","rebord"].filter(on=>view.slot(on)&&(w.bouquets[id]?SLOTS.includes(on):fits(id,on)));
  if(!options.length)return "";
  const button=(on,label,enabled)=>`<button data-w="surface" data-id="${on}" aria-pressed="${gh.on===on||(!on&&!gh.on)}" ${enabled?"":"disabled"}>${label}${enabled?"":" · occupé"}</button>`;
  return '<div class="w-where">'+(gh.bouquet?"":button("","Au sol",true))+options.map(on=>button(on,({table:"Sur la table",terrasse:"Sur la table",desk:"Sur le bureau",rebord:"À la fenêtre"})[on],available(w,id,on))).join("")+'</div>';
}
function chooseSurface(on){
  const g=view.ghost;
  if(!g)return;
  if(!on&&!g.bouquet){
    const at=freePlace(g.id,...middle(),rest(g.id));
    if(!at)return;
    Object.assign(g,{on:null,x:at[0],y:at[1],ok:true});
  }else{
    if(!available(world(st()),g.id,on)||!view.slot(on))return;
    const [x,y]=view.slot(on);
    Object.assign(g,{on,x,y,ok:true});
  }
  drawDecor();
}
const explained=new Set();
function helpHere(force=false){
  if(!force&&explained.has(view.scene))return;
  explained.add(view.scene);
  const msg=view.scene==="place"?"Touche un habitant pour lui parler. La flèche jaune te montre qui a besoin de toi.":view.scene==="boutique"?"Ouvre « Ma boutique » pour cuire, servir tes clients et agrandir ta pâtisserie.":view.scene==="rue"?"Touche une devanture ou choisis une boutique. Tu peux aider les marchands gratuitement.":view.scene==="in"?
    "Touche ton lit pour dormir, ou choisis une activité dans « Jouer ».":
    view.scene==="out"?"Touche le banc pour t’asseoir avec ton compagnon. Ouvre « Jouer » pour découvrir les activités du jardin.":
    countFound(world(st()),view.scene)===3?"Marche pour semer des étoiles ou touche « Décorer » pour aménager ton île.":"Ouvre « Aventures » pour jouer. Suis la flèche pour trouver les 3 trésors.";
  // Muet pendant la promenade ; « ? » le lit à voix haute, pour qui ne lit pas encore tout.
  say(msg,5700,force);
}
function expansion(){
  if(view.scene!=="in"||world(st()).large||busy||tray)return;
  view.stop();view.keys.clear();
  const c=$(".w-card");
  c.innerHTML='<div><h2>Agrandir ma chambre ?</h2><p>Une nouvelle fenêtre et de la place à droite pour tes meubles. C’est gratuit et tu gardes toutes tes affaires.</p><div class="w-pair"><button data-w="later">Plus tard</button><button class="primary" data-w="extend">Agrandir</button></div></div>';
  c.classList.add("expand");c.hidden=false;
  image("grande-"+itemOf(world(st()).wall).art);
}
async function finishExpansion(yes){
  const c=$(".w-card");
  if(!c.classList.contains("expand"))return;
  c.classList.remove("expand");c.hidden=true;
  view.canvas.focus({preventScroll:true});
  if(!yes)return;
  busy=true;
  const ok=await image("grande-"+itemOf(world(st()).wall).art).ready;
  busy=false;
  if(!ok)return say("La chambre n’est pas encore prête. Réessaie dans un instant.");
  if(!playing()||view.scene!=="in")return;
  world(st()).large=true;roomSize(true);view.cam=null;view.unstick();save();
  view.burst("etoile",view.me.x,view.me.y,1,16);say("Ta chambre continue à droite. À toi de la décorer !");
}

function choices(it){return surfaceControls(decor.pick)+purchaseButtons(it);}
function purchaseButtons(it) {
  const s = st(), id = decor.pick, b = world(s).bouquets[id], g = view.ghost, no = `<button data-w="cancel">Annuler</button>`;
  if (b) return `<strong>Bouquet</strong><button class="primary" data-w="put" ${g.ok?"":"disabled"}>Le poser ici</button>${isPlaced(s, id) ? '<button data-w="store">Le ranger</button>' : ""}${no}`;
  if (!owns(s, it.id)) {
    const left = wallet(s) - it.price;
    return `<strong>${it.name}</strong><span class="w-price">${coin} ${it.price}</span>${left < 0 ? `<span class="w-short">Encore ${-left} pièce${left < -1 ? "s" : ""} à gagner dans tes missions.</span>` : `<span class="w-left">Il te restera ${left}.</span>${dye(it)}<button class="primary" data-w="buy" ${g && !g.ok ? "disabled" : ""}>${g ? (g.ok ? "Acheter et poser" : "Pas ici") : "Acheter"}</button>`}${no}`;
  }
  if (g) return `<strong>${it.name}</strong><button class="primary" data-w="put" ${g.ok ? ">Poser ici" : "disabled>Pas ici"}</button>${isPlaced(s, it.id) ? '<button data-w="store">Ranger</button>' : ""}${no}`;
  return `<strong>${it.name}</strong>${dye(it)}${worn(it.id) && ["tenue", "mur"].includes(it.tab) ? "" : `<button class="primary" data-w="put">${it.tab === "mur" ? "Choisir ce mur" : worn(it.id) ? "Enlever" : it.tab === "parure" ? "Lui mettre" : "Porter"}</button>`}${no}`;
}
// Huit couleurs, gratuites : le même bouton les fait défiler, avant comme après l'achat.
const dye = (it) => (tintable(it) && canTint() ? `<button class="w-dye" data-w="dye" aria-label="Changer la couleur"><i aria-hidden="true"></i><span>Couleur</span></button>` : "");
function changeColor() {
  const id = decor.pick, s = st(), now = (view.tints ?? world(s).tints ?? {})[id] ?? 0, n = (now + 1) % TINTS.length;
  if (!tintable(itemOf(id))) return;
  if (tint(s, id, n)) save();
  view.tints = { ...(world(s).tints ?? {}), [id]: n };
  tone([523 + n * 40]);
}
function pick(id) {
  const it = itemOf(id), w = world(st()), b = w.bouquets[id];
  Object.assign(view, { ghost: null, wear: null, wall: null, tints: null });
  decor.pick = id;
  $(".w-bubble").hidden = true;
  tone([587]);
  if (b) {
    const on=w.placed[id]?.on??SLOTS.find(o=>available(w,id,o));
    view.ghost={id,bouquet:b.f,on,ok:!!on};
  } else if (slotOf(it)) {
    view.wear = { ...w.wear, [slotOf(it)]: id };
    // Il vient se montrer à côté d'elle.
    if (it.tab === "parure") { view.spin = 0; const at = freeSpotNear(); if (at) view.palGo(...at); }
    // Ce qui se porte dans le dos se choisit de trois quarts dos.
    if (slotOf(it) === "dos") view.spin = 3; else if (it.tab !== "parure") view.spin = 0;
  }
  else if (it.tab === "mur") { image((w.large?"grande-":"maison-") + it.art); view.wall = id; }
  else {
    if(w.placed[id]?.on){view.ghost={id};return chooseSurface(w.placed[id].on);}
    const p = w.placed[id], at = p?.r ? [p.x, p.y] : freePlace(id, ...middle(), rest(id)) ?? middle();
    view.ghost = { id, x: at[0], y: at[1], ok: canPlace(id, at[0], at[1], rest(id)), was: p?.r ? [p.x, p.y] : null };
  }
  drawDecor();
  if(uses[id])say(uses[id]+" · Touche l’objet une fois posé.",2900);
}
function freeSpotNear() {
  const g = view.grid(), { x, y } = view.me, c = nearest(g, x + 0.62, y + 0.12, flood(g, x, y));
  return c && [c[0] * CELL, c[1] * CELL];
}
const rest = (id) => Object.fromEntries(Object.entries(world(st()).placed).filter(([k, p]) => k !== id && p.r));
const middle = () => (view.scene === "in" ? [view.me.x + (view.me.x < 5 ? 1.7 : -1.7), view.me.y - 0.4] : [view.me.x + 1, view.me.y + 0.8]);
function moveGhost(x, y) {
  const g = view.ghost, snap = (v) => Math.round(v * 4) / 4, s = scenes[view.scene], nx = snap(Math.max(0.3, Math.min(s.w - 0.3, x))), ny = snap(Math.max(0.3, Math.min(s.h - 0.3, y)));
  const w=world(st());
  const snapTo=["table","desk","terrasse"].find(on=>{
    const q=view.slot(on);
    return q&&available(w,g.id,on)&&Math.abs(q[0]-x)<.63&&Math.abs(q[1]-q[2]*COS/SIN-y)<.6;
  });
  if(snapTo){if(g.on!==snapTo)chooseSurface(snapTo);return;}
  if (nx === g.x && ny === g.y&&!g.on) return;
  const wasOn=g.on;delete g.on;
  const before = g.ok;
  Object.assign(g, { x: nx, y: ny });
  g.ok = canPlace(g.id, nx, ny, rest(g.id));
  if (wasOn||before !== g.ok) $(".w-buy").innerHTML = choices(itemOf(g.id));
}
function decorDown(p) {
  const g = view.ghost, w = world(st());
  if (g?.bouquet) {
    // Deux places pour un bouquet : la table et le rebord de la fenêtre.
    const on = SLOTS.filter((o) => view.slot(o)&&available(w,g.id,o)).sort((a, b) => Math.hypot(view.slot(a)[0] - p.x, view.slot(a)[1] - p.y) - Math.hypot(view.slot(b)[0] - p.x, view.slot(b)[1] - p.y))[0];
    if (on)chooseSurface(on);
    return;
  }
  if (g) {
    const it = itemOf(g.id), inside = Math.abs(p.x - g.x) < it.w / 2 + 0.35 && p.v > g.y * SIN - 1.6 * COS && p.v < (g.y + it.d / 2 + 0.3) * SIN;
    const target=["table","desk","terrasse"].find(on=>{
      const q=view.slot(on);return q&&available(w,g.id,on)&&Math.abs(q[0]-p.x)<.61&&Math.abs(q[1]*SIN-q[2]*COS-p.v)<.36;
    });
    if(target&&target!==g.on)return chooseSurface(target);
    dragging = { dx: inside ? g.x - p.x : 0, dy: inside ? g.y - p.y : 0 };
    return decorDrag(p);
  }
  if (decor.tab === "me") { view.spin = (view.spin + 1) % 8; return; }
  // Toucher un objet déjà posé le reprend en main.
  for(const [id,o] of Object.entries(w.placed)){
    const q=o.on&&view.slot(o.on);
    if(q&&Math.abs(p.x-q[0])<.46&&Math.abs(p.v-(q[1]*SIN-q[2]*COS-.23))<.32)return pick(id);
  }
  const hit = Object.entries(w.placed).filter(([id, o]) => o.r === view.scene && Math.abs(p.x - o.x) < itemOf(id).w / 2 + 0.1 && p.v < (o.y + itemOf(id).d / 2 + 0.1) * SIN && p.v > (o.y - itemOf(id).d / 2) * SIN - (itemOf(id).flat ? 0 : 0.9)).sort((a, b) => (itemOf(a[0]).flat ? 1 : 0) - (itemOf(b[0]).flat ? 1 : 0) || b[1].y - a[1].y)[0];
  if (hit) { pick(hit[0]); dragging = { dx: hit[1].x - p.x, dy: hit[1].y - p.y }; return; }
  if (view.scene === "out") for (let i = 0; i < 8; i++) { const [x, y] = plotAt(i); if (w.plants[i] && Math.abs(p.x - x) < 0.5 && Math.abs(p.y - y) < 0.5) { decor.plot = i; return void ($(".w-buy").innerHTML = `<strong>${flowerOf(w.plants[i].k).name}</strong><button data-w="digup">Reprendre la graine</button><button data-w="cancel">Laisser</button>`); } }
}
function decorDrag(p) { if (view.ghost && !view.ghost.bouquet && dragging) moveGhost(p.x + dragging.dx, p.y + dragging.dy); }
function decorDrop() { if (view.ghost) tone([view.ghost.ok ? 494 : 220], 0, 0.03); }
// Poser, porter ou choisir : la même fin pour un achat et pour un objet qu'on possède déjà.
function settleChoice() {
  const id = decor.pick, it = itemOf(id), g = view.ghost, s = st();
  if(g?.bouquet&&(!g.ok||!available(world(s),id,g.on)))return;
  if(g?.on&&!g.bouquet){if(!onTable(s,id,g.on))return;}
  else if (g?.bouquet) putBouquet(s, id, g.on), view.carry?.id === id && (view.carry = null);
  else if (g) { if (!g.ok) return; place(s, id, g.x, g.y); }
  else { if (view.tints) tint(s, id, view.tints[id] ?? 0); wear(s, id); }
  const [x, y, h] = g ? (g.on ? view.slot(g.on) : [g.x, g.y, 0.4]) : [view.me.x, view.me.y, 0.6];
  save();
  Object.assign(view, { ghost: null, wear: null, wall: null, tints: null });
  view.unstick();
  view.burst("etoile", x, y, h, 12); tone([523, 659, 784]);
  decor.pick = null;
  drawDecor();
}
function purchase() {
  const it = itemOf(decor?.pick);
  if (!it || (view.ghost && !view.ghost.ok)) return;
  if(view.ghost?.on&&!available(world(st()),it.id,view.ghost.on))return;
  const before = wallet(st());
  // « buy » refuse un objet déjà acheté : un double toucher ne paie jamais deux fois.
  if (!buy(st(), it.id)) return;
  settleChoice();
  purse(before);
  say(uses[it.id]||toys.has(it.id)?"Touche « Fini », puis ton objet pour jouer !":`${it.name} : c’est à toi !`);
}
function cancel() {
  Object.assign(view, { ghost: null, wear: null, wall: null, tints: null });
  if (decor) { decor.pick = decor.plot = null; drawDecor(); }
}
function closeTray() { tray = null; picked = []; view.hole = null; showTray(""); }
function showTray(html, cls = "") {
  const t = $(".w-tray");
  t.innerHTML = html;
  t.className = "w-tray " + (decor ? "decor" : cls);
  t.hidden = !html;
  view.pad = html && !cls ? t.offsetHeight : 0;
  const s = st();
  for (const c of t.querySelectorAll("canvas[data-art]")) {
    const [kind, id] = c.dataset.art.split(":"), base = lookOf(s);
    if (slotOf(itemOf(id))) wearThumb(c, s, id);
    else if (kind === "cheveux") portrait(c, { ...base, hat: "", style: id });
    else if (kind === "mur") image("maison-" + itemOf(id).art).ready.then((ok) => ok && c.getContext("2d").drawImage(image("maison-" + itemOf(id).art).img, 520, 70, 240, 240, 0, 0, 150, 150));
    else if (kind === "b") thumb(c, (g, W, H) => drawBouquet(g, world(s).bouquets[id]?.f ?? [], W / 2, H * 0.95, 195));
    else thumb(c, (g, W, H) => drawThumb(g, id ? itemOf(id).art : kind, W, H));
  }
}
function closeOuting(){
  const c=$(".w-card");
  c.onclick=null;c.hidden=true;c.classList.remove("outing","robot-card","workshop-card");c.removeAttribute("aria-label");c.replaceChildren();
  view.canvas.focus({preventScroll:true});
}
import { openWorkshop } from "./workshop-ui.js";
import { ports, portOf, stations } from "./workshops.js";
function openOuting(page,arg){
  if(view.busy()||busy||mode!=="walk"||decor)return;
  if(tray)closeTray();
  view.stop();view.keys.clear();asked=null;$(".w-bubble").hidden=true;
  if(page==="workshop")return openWorkshop({root:$(".w-card"),state:st(),scene:view.scene,focus:arg,close:closeOuting,
    listen:text=>ctx.speak(text),start:id=>{closeOuting();ctx.fieldStart(id)}});
  const walk=index=>{closeOuting();visit(scenes.rue.spots[index])};
  outing({root:$(".w-card"),state:st(),scene:view.scene,motion:view.motion,close:closeOuting,walk,
    investigate:id=>{closeOuting();ctx.investigate(id)},listen:text=>ctx.speak(text),
    save:()=>{save();purse()},ring:()=>{tone([660],0,.04);view.burst("etoile",view.me.x,view.me.y,1,7)},
    robot:()=>{closeOuting();openRobotCard()},
    travel:(id,i)=>{closeOuting();sail(id,()=>id==="rue"?walk(i):openOuting("game",i))},
    install:id=>{closeOuting();sail(itemOf(id).tab,()=>{openDecor();pick(id)})}
  },page,arg);
}
// Le robot attend sur l'Île des songes dès la première visite ; rangé par Alma, il reste rangé.
function welcomeRobot(){
  setRobotColor(st().robot?.color??0);
  const w=world(st());
  if(view.scene!=="sky"||w.placed.robot)return;
  const at=freePlace("robot",7.6,5.4,w.placed);
  w.placed.robot=at?{r:"sky",x:at[0],y:at[1]}:{r:""};save();
}
function openRobotCard(){
  if(view.busy()||busy||mode!=="walk"||decor)return;
  if(tray)closeTray();
  view.stop();view.keys.clear();asked=null;$(".w-bubble").hidden=true;
  openRobot({root:$(".w-card"),state:st(),motion:view.motion,close:closeOuting,save:()=>save(),listen:text=>ctx.speak(text),
    tone:notes=>tone(notes,.08,.05),ring:()=>{tone([523,659,784,1046]);view.burst("etoile",view.me.x,view.me.y,1,9)}});
}
function openMap(){
  if(busy || view.busy() || tray || !$(".w-card").hidden) return;
  view.stop();view.keys.clear();
  const c=$(".w-card"), w=world(st());
  c.classList.add("archipelago");
  c.innerHTML=`<header><h2>Mes îles</h2><button data-w="backmap" aria-label="Fermer la carte">×</button></header>
    <p>Trouve les 3 trésors d’une île pour y laisser une traînée d’étoiles en marchant.</p>
    <div class="isle-list">${Object.entries(islands).map(([id,isle])=>`<button data-w="sail" data-id="${id}" aria-pressed="${id===view.scene}"><canvas width="420" height="180"></canvas><strong>${isle.name}</strong><small>${isle.gem} · ${countFound(w,id)} / 3 ${countFound(w,id)===3?"★":""}</small></button>`).join("")}</div>
    <footer><button data-w="sail" data-id="place">La place</button><button data-w="sail" data-id="rue">Boutiques</button><button data-w="sail" data-id="out">Mon jardin</button><button data-w="sail" data-id="in">Ma maison</button></footer>`;
  c.hidden=false;
  for(const canvas of c.querySelectorAll("canvas")){
    const entry=image("ile-"+canvas.parentElement.dataset.id);
    entry.ready.then(ok=>{if(ok)canvas.getContext("2d").drawImage(entry.img,0,0,entry.img.width,entry.img.height*.68,0,0,420,180);});
  }
  c.querySelector("button").focus({preventScroll:true});
}
function backMap(){
  const c=$(".w-card");
  c.classList.remove("archipelago");c.hidden=true;
  view.canvas.focus({preventScroll:true});
}
function sail(id,then,at){
  backMap();
  if(id===view.scene)return then?.();
  walked();closeAll();first=0;busy=true;
  view.travel(()=>{
    life.enter(id);
    view.setScene(id,...(at??[...scenes[id].start,0]));
    view.unstick();purse();welcomeRobot();
  },()=>{
    busy=false;
    if(then){afterTravel=then;return}
    if(life.here())return void(afterTravel=()=>life.arrived());
    if(id==="in")view.go(4.5,4.62,()=>view.face(0),false);
    helpHere();
  });
}
function collect(s){
  const w=world(st()),id=view.scene;
  if(!islands[id] || w.found.includes(s.key))return;
  w.found.push(s.key);save();purse();
  const n=countFound(w,id);
  tone([523,784,1046]);view.burst("etoile",...s.at,.5,20);
  say(n===3?"Bravo ! Tes pas font briller cette île !":`${islands[id].gem} ! ${n} sur 3. Touche le nouvel objet pour jouer.`,3400);
}
function closestGem(){
  const w=world(st());
  const distance=({at:[x,y]})=>Math.hypot(view.me.x-x,view.me.y-y);
  return scenes[view.scene].spots.filter(s=>s.id==="find"&&!w.found.includes(s.key)).sort((a,b)=>distance(a)-distance(b))[0];
}
function guide(){
  const el=$(".w-guide"),to=life.goal(),s=to?{at:[to.x,to.y]}:islands[view.scene]&&closestGem();
  el.hidden=!s||busy||mode!=="walk"||!!tray||!$(".w-card").hidden;
  if(el.hidden)return;
  const [x,y]=s.at;
  el.firstElementChild.style.transform=`rotate(${Math.atan2((y-view.me.y)*SIN,x-view.me.x)}rad)`;
  el.lastElementChild.textContent=to?to.label:countFound(world(st()),view.scene)+" / 3";
  el.setAttribute("aria-label",to?"Aller vers : "+to.label:"Aller au prochain trésor");
}

function playMenu(shop=false){
  if(view.busy()||busy||mode!=="walk"||decor)return;
  view.keys.clear();view.stop();asked=null;$(".w-bubble").hidden=true;
  tray={kind:"playMenu"};
  const items=catalog.filter(i=>i.tab===view.scene&&(!i.prize||owns(st(),i.id))&&(uses[i.id]||toys.has(i.id)||i.light));
  const ready=items.filter(i=>isPlaced(st(),i.id)), others=items.filter(i=>!isPlaced(st(),i.id));
  const later=shop||!ready.length,shown=later?others:ready;
  const cards=shown.map(i=>{
    const action=uses[i.id]||toys.get(i.id)?.[0]||"Allumer";
    return `<button data-w="launch" data-id="${i.id}"><canvas width="142" height="142" data-art="${i.tab}:${i.id}"></canvas><span><b>${action}</b><small>${i.name}${later?(owns(st(),i.id)?" · À poser":" · "+i.price+" pièces"):""}</small></span></button>`
  }).join("");
  showTray(`<div class="life-title"><h3>${later?"À installer":"Que veux-tu faire ?"}</h3><button data-w="done" class="primary">Fermer</button></div>
    ${ready.length&&others.length?`<nav><button data-w="activities" aria-pressed="${!later}">Jouer ici</button><button data-w="discover" aria-pressed="${later}">À installer</button></nav>`:""}
    <div class="life-list">${cards}</div>`,"life playmenu");
}
function launch(id){
  if(tray?.kind!=="playMenu"||itemOf(id)?.tab!==view.scene)return;
  closeTray();walked();first=0;
  if(isPlaced(st(),id))return visitItem(id,true);
  openDecor();pick(id);
  $(".w-row").querySelector('[data-id="'+id+'"]')?.scrollIntoView({block:"nearest",inline:"center"});
}

function act(what, data = {}) {
  if(view.activity){if(what==="leave"){endUse();return ctx.go("home")}return endUse()}
  if(what==="workshop" && ports[portOf(view.scene)] && $(".w-card").hidden)return openOuting("workshop");
  if(what==="tour"){
    if(busy||view.busy()||tray||!$(".w-card").hidden)return;
    if(view.scene==="rue")return openOuting("album");
    if(trips[view.scene])return openOuting("island");
    if(view.scene==="boutique")return life.leaveShop();
    return sail(view.scene==="place"?"rue":"place");
  }
  if(what==="activities"&&view.scene==="place")return life.journal();
  if(what==="activities"&&view.scene==="boutique")return life.shopMenu();
  if(what==="activities"&&view.scene==="rue")return openOuting("directory");
  if(what==="activities"||what==="discover")return playMenu(what==="discover");
  if(what==="launch")return launch(data.id);
  if(what==="help")return helpHere(true);
  if(what==="expand")return expansion();
  if(what==="later"||what==="extend")return finishExpansion(what==="extend");
  if(what==="surface")return chooseSurface(data.id);
  if(what==="map")return openMap();
  if(what==="backmap")return backMap();
  if(what==="sail")return sail(data.id);
  if(what==="guide"){asked=null;const to=life.goal();if(to)return to.run();const s=closestGem(); if(s)visit(s);return;}
  if($(".w-card").classList.contains("archipelago"))return;
  if (what === "leave") return ctx.go("home");
  if (what === "welcome") { world(st()).told = true; save(); $(".w-card").hidden = true; return hint(); }
  if (what === "pill") return void pills[Number(data.i)]?.run();
  if (what === "decor") return busy || view.busy() ? undefined : openDecor();
  if (what === "done") { const ball = mode === "ball"; if (busy && ball) mode = "walk"; else { mode = "walk"; closeTray(); } if (ball) view.carry = null; if (decor) { cancel(); decor = null; showTray(""); } view.closer = false; view.spin = undefined; showTray(""); stage.classList.remove("decorating"); return; }
  if (what === "sow") return void plantSeed(data.id);
  if (what === "flower" && picked.length < 3) { picked.push(data.id); tone([523 + picked.length * 90]); return drawPicking(); }
  if (what === "unpick") { picked = []; return drawPicking(); }
  if (what === "bouquet") return makeBouquet();
  if (!decor) return;
  if (what === "tab") { cancel(); decor.tab = data.id; if (data.id === "me") view.spin = 0; return drawDecor(); }
  if (what === "pick") return pick(data.id);
  if (what === "look") { const s = st(); (s.rpg.look ??= {})[data.k] = Number(data.n); save(); tone([587]); return drawDecor(); }
  if (what === "dye") return changeColor();
  if (what === "shelf") return goShelf(data.id);
  if (what === "buy") return purchase();
  if (what === "put") return settleChoice();
  if (what === "cancel") return cancel();
  if (what === "store") { store(st(), decor.pick); save(); tone([392, 330]); return cancel(); }
  if (what === "digup") { digUp(st(), decor.plot); save(); return cancel(); }
}
