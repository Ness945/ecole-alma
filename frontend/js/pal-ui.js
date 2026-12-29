// Le compagnon se souvient : son carnet illustré et ce qu'il sait faire dans le village.
import { families } from "./pal-families.js";
import { esc, memoryFrame, nounPicture, tidy } from "./pal-scenes.js";
import { hatched, invitation, isDue, open, pages, pupil } from "./luna-memory.js";
import { PLAY_DEFS, apple, basket, box, crystal, emptyBasket, garment, mascot, ten } from "./pal-art.js";
import { village } from "./village.js";
const b = (text, action, attr = "", cls = "") => `<button class="${cls}" data-action="pal-${action}" ${attr}>${text}</button>`;
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
let shown = null, played = {};
export function resetPal() {
  shown = null;
  played = {};
}
const day = (t) => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
// Chaque capacité : plusieurs états, un dessin et une phrase. Toucher passe au suivant, sans fin ni score.
const POWERS = {
  sub_borrow: { n: 2, title: "Le panier de pommes", show: (x, i) => [PLAY_DEFS + (i ? emptyBasket() + many(10, apple) : basket()), i ? "Hop, un panier ouvert ! 10 pommes, ni plus ni moins." : "Un panier fermé : 10 pommes."] },
  add_carry: { n: 2, title: "La boîte à cristaux", show: (x, i) => [i ? box() : many(10, crystal), i ? "Hop, tout est rangé ! 10 cristaux font 1 boîte." : "10 cristaux éparpillés."] },
  number: { n: 6, title: "La tour des dizaines", show: (x, i) => [`<span class="pal-tower">${many(i + 1, ten)}</span>`, `${i + 1} dizaine${i ? "s" : ""} : ${(i + 1) * 10} !`] },
  plural: { n: 2, title: "Les étiquettes", show: (x, i) => [nounPicture(x.noun, i ? (x.det === "deux" ? 2 : 3) : 1), i ? x.good : x.noun] },
  agreement: { n: 2, title: "La garde-robe", show: (x, i) => { const n = x.many ? 2 : 1; return [many(n, () => garment(x.noun, x.adj, !i)), i ? x.good : `${x.det} ${x.name} …`]; } },
  present_er: { n: 3, title: "Le mime", show: (x, i) => { const [who, end] = [["je", "e"], ["tu", "es"], ["ils", "ent"]][i]; return ["", `${who[0].toUpperCase()}${who.slice(1)} ${x.stem}${end} ${x.rest}.`]; } },
};
const known = (state) => pages(state).filter((p) => open(state, p.skill));
// Ce que le compagnon sait refaire, à toucher dans le village ou sur sa fiche.
export function palCorner(state) {
  const list = known(state).filter((p) => p.kept !== undefined);
  if (!list.length || !hatched(state)) return "";
  const v = village(state), name = esc(pupil(state));
  return `<section class="panel pal-corner"><h2>${name} sait le refaire</h2><p>C’est toi qui lui as appris. Touche pour voir.</p><div class="pal-powers">${list
    .map((p) => {
      const f = POWERS[p.skill], i = (played[p.skill] ?? 0) % f.n, [art, text] = f.show(families[p.skill].make(p.ex), i);
      return b(`<strong>${f.title}</strong><span class="pal-stage ${played[p.skill] ? "go" : ""}">${mascot(v)}<span class="pal-props">${art}</span></span><span class="pal-caption" ${played[p.skill] ? 'role="status"' : ""}>${tidy(text)}</span>`, "power", `data-skill="${p.skill}"`, `pal-power ${p.skill}`);
    })
    .join("")}</div></section>`;
}
// Sur la fiche du compagnon : une invitation, puis le carnet.
export function palTeach(state) {
  const n = known(state).length, x = invitation(state);
  return `<div class="pal-teach">${x ? `<p>${x.say}</p>` : ""}<div class="row"><button class="primary" data-action="act-open" ${x?.attr ?? 'data-id="pal"'}>${x ? x.cta : "Lui apprendre quelque chose"} →</button>${b(`📖 ${n ? `Son carnet : ${n} page${n > 1 ? "s" : ""}` : "Son carnet"}`, "book")}</div></div>${palCorner(state)}`;
}
export function palBook(state) {
  const list = known(state).sort((a, c) => c.at - a.at), name = esc(pupil(state)), face = hatched(state) ? mascot(village(state)) : mascot(village(state), 0);
  if (!list.length)
    return `<section class="panel pal-book-empty">${face}<h2>Des pages toutes neuves</h2><p>Ici, ${hatched(state) ? name : "ton compagnon"} dessinera ce que tu lui apprends.</p><button class="primary" data-action="act-open" data-id="pal">Lui apprendre quelque chose →</button></section>`;
  return `<div class="pal-book">${list
    .map((p) => {
      const f = families[p.skill], x = f.make(p.ex), on = shown?.skill === p.skill, i = on ? shown.i : 2, wait = isDue(p);
      const status = p.kept !== undefined ? `🌟 Il sait le refaire. Tu l’as retrouvé toute seule le ${day(p.kept)}.` : wait ? "🌱 Il l’a noté avec toi. Un problème neuf t’attend." : "🌱 Il l’a noté avec toi et Luna. Vous en reparlerez dans quelques jours.";
      return `<article class="panel pal-page ${on ? "on" : ""}"><header>${face}<div><h2>${esc(f.title)}</h2><p>Tu me l’as appris le ${day(p.at)}.</p></div></header>${memoryFrame(p.skill, p.ex, i)}${i === 2 && ["sub_borrow", "add_carry"].includes(p.skill) ? `<p class="pal-op">${tidy(x.good)}</p>` : ""}<div class="row">${on && i < 2 ? b("Et après ? →", "next", `data-skill="${p.skill}"`, "primary") : b(on ? "Encore une fois" : "Montre-moi", "show", `data-skill="${p.skill}"`, "primary")}</div><p class="sub">${status}</p></article>`;
    })
    .join("")}</div>`;
}
// Gestes du carnet et du village : rien n'est enregistré, ni comme réponse ni comme réussite.
export function palTouch(name, skill) {
  if (!Object.hasOwn(families, skill ?? "")) return;
  if (name === "show") shown = { skill, i: 0 };
  if (name === "next" && shown?.skill === skill) shown.i = Math.min(2, shown.i + 1);
  if (name === "power") played[skill] = (played[skill] ?? 0) + 1;
}
