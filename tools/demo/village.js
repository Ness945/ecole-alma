// Le bandeau de la démonstration du village : trois points de départ inventés, et passer au lendemain.
const KEY = "academie.save.v2", DAY = 864e5;
const locked = (write) => {
  write();
  // L'application enregistre en se fermant : on retient ses écritures pendant qu'on change la partie.
  Storage.prototype.setItem = () => {};
  location.reload();
};
const day = (n) => { const d = new Date(Date.now() + n * DAY); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, "0")).join("-"); };
async function profile(kind) {
  const c = await import("../js/core.js"), V = await import("../js/bourg.js"), s = c.fresh(), past = day(-1);
  s.name = "Zoé";
  s.rpg.coins = 60;
  for (const k of ["addition", "subtract", "add_carry", "sub_borrow", "tables", "multiplication", "money", "clock", "reading", "plural", "agreement", "sharing", "problem", "sentence"]) if (s.skills[k]) s.skills[k].status = "seen";
  if (kind === "debut") return s;
  for (const k of V.WHO) V.meet(s, k);
  if (kind === "fete") {
    V.openShop(s, past, "Au Petit Nuage", 0);
    for (let i = 0; i < 4; i++) V.earn(s, past, 9);
    V.life(s).shop.stock = { cookie: 6, muffin: 8 };
    V.startParty(s, past, 77);
    for (const x of V.STEPS) V.finishPrep(s, x.id, past);
    s.life.party.decor = { guirlande: 1, ballons: 1, nappe: 0 };
    s.life.party.cake = [2, 0, 0];
  } else {
    V.openShop(s, day(-8), "La Bonne Étoile", 1);
    for (let i = 0; i < 14; i++) V.earn(s, past, 14);
    for (const g of ["table", "recettes", "musique"]) V.buyGear(s, g);
    V.restore(s, "fleuriste");
    V.life(s).shop.stock = { cookie: 6, muffin: 8, croissant: 12, macaron: 5 };
    s.life.parties = [{ who: "luna", day: day(-6), decor: { guirlande: 2, ballons: 2, nappe: 2 }, cake: [1, 2, 1] }];
  }
  s.life.at = Date.now() - DAY;
  return c.validate(JSON.parse(JSON.stringify(s)));
}
async function start(kind) {
  const s = JSON.stringify(await profile(kind));
  indexedDB.deleteDatabase("academie-secours");
  locked(() => { const shift = localStorage.getItem("demo.shift"); localStorage.clear(); if (shift) localStorage.setItem("demo.shift", shift); localStorage.setItem("demo.ready", kind); localStorage.setItem(KEY, s); });
}
if (!localStorage.getItem("demo.ready")) await start("debut");
else {
  const bar = document.createElement("aside"), at = localStorage.getItem("demo.ready");
  bar.id = "demo-bar";
  bar.setAttribute("aria-label", "Démonstration");
  bar.innerHTML = `<b>Démonstration, partie inventée</b><span>Ouvrez « Chez moi », puis « Village ».</span>${[["debut", "Le début"], ["fete", "Le jour de la fête"], ["grande", "La pâtisserie agrandie"]].map(([k, t]) => `<button data-start="${k}" aria-pressed="${k === at}">${t}</button>`).join("")}<button data-next>⏩ Passer au lendemain</button>`;
  const style = document.createElement("style");
  style.textContent = ".world-stage{top:var(--demo-bar,56px)!important}#demo-bar{position:relative;z-index:50;display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:6px 14px;font:600 15px/1.35 system-ui,sans-serif;color:#fff;background:#2b2140}#demo-bar span{flex:1 1 200px;font-weight:400}#demo-bar button{min-height:44px;padding:6px 14px;font:inherit;color:#fff;background:#5a4a7d;border:0;border-radius:12px;cursor:pointer}#demo-bar [aria-pressed=true]{outline:2px solid #ffe08a}#demo-bar button:focus-visible{outline:3px solid #fff}#demo-bar [data-next]{color:#2b2140;background:#ffe08a}";
  document.head.append(style);
  document.body.prepend(bar);
  // Le monde occupe tout l'écran : il commence sous le bandeau.
  new ResizeObserver(() => document.documentElement.style.setProperty("--demo-bar", bar.offsetHeight + "px")).observe(bar);
  bar.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b?.dataset.start) start(b.dataset.start);
    else if (b) locked(() => localStorage.setItem("demo.shift", (Number(localStorage.getItem("demo.shift")) || 0) + DAY));
  });
}
