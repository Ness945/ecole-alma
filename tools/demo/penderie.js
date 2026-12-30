// Le bandeau de la démonstration de la penderie : beaucoup de pièces inventées, et le compagnon au choix.
const KEY = "academie.save.v2", PALS = [["oeuf", "Un œuf"], ["dragon", "Un dragon"], ["licorne", "Une licorne"], ["renard", "Un renard"]];
async function start(kind) {
  const c = await import("../js/core.js"), V = await import("../js/village.js"), W = await import("../js/world-data.js"), s = c.fresh(), v = V.village(s);
  s.name = "Zoé";
  s.rpg.coins = 3000;
  if (kind !== "oeuf") Object.assign(v, { xp: 30, friend: PALS.findIndex(([k]) => k === kind) - 1 });
  Object.assign(W.world(s), { told: true, walked: true });
  const next = JSON.stringify(c.validate(JSON.parse(JSON.stringify(s))));
  indexedDB.deleteDatabase("academie-secours");
  localStorage.clear(); localStorage.setItem("demo.ready", kind); localStorage.setItem(KEY, next);
  // L'application enregistre en se fermant : on retient ses écritures pendant qu'on change la partie.
  Storage.prototype.setItem = () => {};
  location.reload();
}
if (!localStorage.getItem("demo.ready")) await start("dragon");
else {
  const bar = document.createElement("aside"), at = localStorage.getItem("demo.ready");
  bar.id = "demo-bar";
  bar.setAttribute("aria-label", "Démonstration");
  bar.innerHTML = `<b>Démonstration, partie inventée, 3000 pièces</b><span>Ouvrez « Chez moi », puis « Décorer » et « Moi ». Recommencer avec :</span>${PALS.map(([k, t]) => `<button data-start="${k}" aria-pressed="${k === at}">${t}</button>`).join("")}`;
  const style = document.createElement("style");
  style.textContent = ".world-stage{top:var(--demo-bar,56px)!important}#demo-bar{position:relative;z-index:50;display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:6px 14px;font:600 15px/1.35 system-ui,sans-serif;color:#fff;background:#2b2140}#demo-bar span{flex:1 1 200px;font-weight:400}#demo-bar button{min-height:44px;padding:6px 14px;font:inherit;color:#fff;background:#5a4a7d;border:0;border-radius:12px;cursor:pointer}#demo-bar [aria-pressed=true]{outline:2px solid #ffe08a}#demo-bar button:focus-visible{outline:3px solid #fff}#demo-bar [data-next]{color:#2b2140;background:#ffe08a}";
  document.head.append(style);
  document.body.prepend(bar);
  new ResizeObserver(() => document.documentElement.style.setProperty("--demo-bar", bar.offsetHeight + "px")).observe(bar);
  bar.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) start(b.dataset.start); });
}
