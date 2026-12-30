// L'écran de pause : posé au-dessus de l'application, qui reste exactement où elle était.
import { endRest, ideaOf, leftWords, over, pauseOn, progress, readClock, resting, restView, settingOf, startRest, tick, writeClock } from "./pause.js";
import { decoName, drawItem, image, palOf, palPose } from "./world-view.js";

// Le compagnon dort dans un panier pendant la pause, puis se réveille.
async function paint(canvas, state, awake) {
  const { kind, color, deco } = palOf(state);
  await Promise.all(["soins", "soins-body", "soins-detail", ...(deco ? [decoName({ kind, deco })] : [])].map((n) => image(n).ready));
  const sheet = palPose(kind, color, deco), g = canvas.getContext("2d");
  if (!sheet) return;
  const x = 260, y = 270, s = 330, q = s / 200;
  drawItem(g, "panier_osier", x, y, s);
  g.drawImage(sheet, (awake ? 3 : 2) * 224, 0, 224, 196, x - 112 * q, y - 160 * q - (awake ? 14 : 44), 224 * q, 196 * q);
  drawItem(g, "panier_osier_av", x, y + 2, s);
}
// ctx : getState, active(), calm(), adult() (espace parent ouvert), warn(texte), listen(texte), check(code), openParent(), refresh()
export function createPause(ctx, app, storage = localStorage) {
  const clock = readClock(storage);
  let box = null, gate = false, wrong = false, done = false, written = 0;
  const keep = () => ((written = Date.now()), writeClock(storage, clock));
  function draw(focus) {
    const now = Date.now(), state = ctx.getState();
    done = over(clock, now);
    box.classList.toggle("awake", done);
    box.innerHTML = restView(clock, now, { gate, wrong, pin: Boolean(state.settings.pin), sound: state.settings.sound });
    box.style.setProperty("--p", progress(clock, now).toFixed(3));
    paint(box.querySelector("canvas"), state, done).catch(() => {});
    box.querySelector(focus ?? "h1")?.focus({ preventScroll: true });
  }
  function show() {
    if (box) return;
    gate = wrong = false;
    window.speechSynthesis?.cancel();
    document.querySelector(".toast")?.remove();
    box = document.createElement("div");
    box.className = "rest-screen";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "La pause");
    box.addEventListener("click", click);
    box.addEventListener("submit", submit);
    app.inert = true;
    document.body.append(box);
    draw();
  }
  function hide() {
    box?.remove();
    box = null;
    app.inert = false;
  }
  function click(e) {
    const what = e.target.closest("[data-rest]")?.dataset.rest;
    if (what === "go") finish();
    if (what === "listen") ctx.listen(ideaOf(clock));
    if (what === "gate") {
      gate = !gate;
      wrong = false;
      draw(gate ? "#rest-code" : '[data-rest="gate"]');
    }
  }
  function submit(e) {
    e.preventDefault();
    if (ctx.check(box.querySelector("#rest-code").value.trim())) {
      hide();
      return ctx.openParent();
    }
    wrong = true;
    draw("#rest-code");
  }
  function finish() {
    endRest(clock, Date.now());
    clock.touched = Date.now();
    keep();
    hide();
    ctx.refresh();
  }
  function sync() {
    const now = Date.now();
    if (!resting(clock)) return hide();
    if (ctx.adult()) return hide();
    // Pause finie pendant que l'application était fermée : rien à attendre.
    if (!box && over(clock, now)) return void (endRest(clock, now), keep());
    show();
    if (over(clock, now) !== done) return draw();
    box.style.setProperty("--p", progress(clock, now).toFixed(3));
    const left = box.querySelector(".rest-left"), words = leftWords(clock, now), text = words[0].toUpperCase() + words.slice(1);
    if (left && left.textContent !== text) left.textContent = text;
  }
  function beat() {
    const now = Date.now(), said = tick(clock, settingOf(ctx.getState()), { now, active: ctx.active(), calm: ctx.calm() });
    if (said === "soon") ctx.warn("C’est bientôt la pause. Finis tranquillement ce que tu fais.");
    if (said || now - written > 5000) keep();
    sync();
  }
  // Sous l'écran de pause, le clavier ne fait plus marcher Alma ni les ateliers.
  addEventListener("keydown", (e) => box && !box.contains(e.target) && (e.stopImmediatePropagation(), e.preventDefault()), true);
  for (const kind of ["pointerdown", "keydown"]) addEventListener(kind, () => (clock.touched = Date.now()), true);
  document.addEventListener("visibilitychange", () => (document.visibilityState === "visible" ? beat() : keep()));
  setInterval(beat, 1000);
  sync();
  return {
    beat, clock, finish,
    on: () => pauseOn(ctx.getState()),
    // Le parent change la durée pendant une pause : « Pas de pause » l'arrête.
    changed: () => resting(clock) && !pauseOn(ctx.getState()) && finish(),
    start: () => (startRest(clock, settingOf(ctx.getState()).rest, Date.now()), keep(), sync()),
  };
}
