// Le bandeau de la démonstration : où l'on en est, avancer de trois jours, recommencer.
const KEY = "academie.save.v2", DAY = 864e5;
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
// L'application enregistre en se fermant : on retient ses écritures pendant qu'on change la partie.
const locked = (write) => {
  write();
  Storage.prototype.setItem = () => {};
  location.reload();
};
async function profile() {
  const { fresh, record } = await import("../js/core.js"), s = fresh();
  s.village = { xp: 14, friend: 0, color: 0, name: "Milo", gifts: [], start: "", week: Array(7).fill(""), towns: Array(9).fill(0) };
  for (const id of ["sub_borrow", "plural"]) s.skills[id].status = "seen";
  // Deux erreurs de même nature, hier, sur deux exemples différents.
  [["64 − 28", 44, 36], ["71 − 34", 43, 37]].forEach(([op, said, good], i) =>
    record(s, "sub_borrow", { correct: false, assisted: false, skip: false, dimension: "production", fingerprint: `sub_borrow:demo${i}`, prompt: `Combien font ${op} ?`, answer: String(said), expected: String(good), error: "needs_practice" }, Date.now() - DAY + i * 1000));
  return JSON.stringify(s);
}
async function restart() {
  const start = await profile();
  indexedDB.deleteDatabase("academie-secours");
  locked(() => { localStorage.clear(); localStorage.setItem("demo.ready", "1"); localStorage.setItem(KEY, start); });
}
function where(s) {
  const page = s?.pal?.pages?.find((p) => p.skill === "sub_borrow") ?? s?.pal?.pages?.[0];
  if (!page) return ["1 sur 3", "Milo s’est trompé. Touchez « Je lui montre », puis corrigez sa copie."];
  if (page.kept !== undefined) return ["3 sur 3", "Milo sait le refaire ! Allez voir Mon royaume, son carnet et l’espace parent (réponse 56)."];
  if (Date.now() >= page.at + 3 * DAY) return ["2 sur 3", "Trois jours ont passé. Touchez « Je cherche » : un problème neuf, sans méthode."];
  return ["2 sur 3", "Milo a noté la leçon. Revenez à l’accueil, puis avancez de trois jours."];
}
if (!localStorage.getItem("demo.ready")) await restart();
else {
  const bar = document.createElement("aside");
  bar.setAttribute("aria-label", "Démonstration");
  bar.innerHTML = '<b></b><span role="status"></span><button data-days>⏩ Avancer de 3 jours</button><button data-again>Recommencer</button>';
  const style = document.createElement("style");
  style.textContent = "#demo-bar{position:relative;z-index:50;display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;padding:8px 14px;font:600 15px/1.35 system-ui,sans-serif;color:#fff;background:#2b2140}#demo-bar span{flex:1 1 260px;font-weight:400}#demo-bar button{min-height:44px;padding:6px 14px;font:inherit;color:#2b2140;background:#ffe08a;border:0;border-radius:12px;cursor:pointer}#demo-bar button:focus-visible{outline:3px solid #fff}#demo-bar [data-again]{color:#fff;background:#5a4a7d}";
  bar.id = "demo-bar";
  document.head.append(style);
  document.body.prepend(bar);
  const [title, text] = bar.children;
  let last = "";
  const tell = () => { const [n, t] = where(read()); if (n + t !== last) { last = n + t; title.textContent = `Démonstration, profil inventé · ${n}`; text.textContent = t; } };
  tell();
  setInterval(tell, 1000);
  bar.querySelector("[data-days]").addEventListener("click", () => locked(() => localStorage.setItem("demo.shift", (Number(localStorage.getItem("demo.shift")) || 0) + 3 * DAY + 6e4)));
  bar.querySelector("[data-again]").addEventListener("click", restart);
}
