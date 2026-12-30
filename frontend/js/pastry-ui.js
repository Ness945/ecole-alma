// Les gestes d'une commande : remplir une boîte, ouvrir une boîte, rendre la monnaie, partager, régler l'heure, lire, étiqueter.
// Reçoit une commande (orders.js) et un panneau ; rend ce qu'elle a répondu en premier. Aucune punition : à la deuxième difficulté, on compte ensemble.
import { clockSvg } from "./expansion.js";
import { ofMany, productOf } from "./orders.js";
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const btn = (v, text, attr = "") => `<button data-v="${v}" ${attr}>${text}</button>`;
export const keypad = (value) => `<div class="v-pad"><output aria-live="polite">${value === "" ? "?" : value}</output><div>${times(9, (i) => btn("key", i + 1, `data-k="${i + 1}"`))}${btn("key", "⌫", 'data-k="back" aria-label="Effacer"')}${btn("key", 0, 'data-k="0"')}${btn("ok", "OK", 'class="primary"')}</div></div>`;
const money = (n, v = "coin", attr = "") => `<button data-v="${v}" data-n="${n}" class="v-money m${n}" aria-label="${n} euro${n > 1 ? "s" : ""}" ${attr}>${n} €</button>`;

/* Chaque sorte : html(m) dessine, on(m) agit, read(m) lit la réponse (null : pas encore finie). m est l'état du geste, jetable. */
const row = (ui, art, n, cls = "") => `<span class="v-loose ${cls}">${times(n, () => `<img src="${ui.sprite(art)}" alt="">`)}</span>`;
const ten = (ui, art, v = "") => `<${v ? `button data-v="${v}" aria-label="Boîte de dix"` : "span"} class="v-ten">${times(10, () => `<img src="${ui.sprite(art)}" alt="">`)}</${v ? "button" : "span"}>`;
const number = { read: (m) => (m.v === "" ? null : Number(m.v)), pad: true };
const KIND = {
  dizaines: { ...number, start: (o) => ({ v: "", tens: Math.floor(o.a / 10) + Math.floor(o.b / 10), loose: (o.a % 10) + (o.b % 10) }),
    html: (o, m, ui) => `<div class="v-work">${o.boxes || m.help ? `<div class="v-goods" role="img" aria-label="${m.tens} boîtes de dix et ${m.loose} seuls">${times(m.tens, () => ten(ui, o.item.id))}${row(ui, o.item.id, m.loose)}</div>${btn("fill", "Remplir une boîte de dix", m.loose < 10 ? "disabled" : "")}` : ""}<strong class="v-sum">${o.a} + ${o.b}</strong></div>`,
    fill: (m, ui) => { if (m.loose >= 10) { m.loose -= 10; m.tens++; ui.tone([523, 659]); } } },
  echange: { ...number, start: (o) => ({ v: "", tens: Math.floor(o.a / 10), loose: o.a % 10, given: 0 }),
    html: (o, m, ui) => `<div class="v-work">${o.boxes || m.help ? `<div class="v-goods" role="img" aria-label="${m.tens} boîtes de dix et ${m.loose} seuls">${times(m.tens, () => ten(ui, o.item.id))}${row(ui, o.item.id, m.loose)}</div><div class="v-line">${btn("open", "Ouvrir une boîte", m.tens ? "" : "disabled")}${btn("give10", "Donner 10", m.tens && o.b - m.given >= 10 ? "" : "disabled")}${btn("give1", "Donner 1", m.loose && m.given < o.b ? "" : "disabled")}</div><small>Donnés : ${m.given} sur ${o.b}</small>` : ""}<strong class="v-sum">${o.a} − ${o.b}</strong></div>`,
    open: (m, ui) => { if (m.tens) { m.tens--; m.loose += 10; ui.tone([392, 523]); } }, give10: (m, ui, o) => { if (m.tens && o.b - m.given >= 10) { m.tens--; m.given += 10; ui.tone([587]); } }, give1: (m, ui, o) => { if (m.loose && m.given < o.b) { m.loose--; m.given++; ui.tone([587]); } } },
  tables: { ...number, start: () => ({ v: "" }),
    html: (o, m, ui) => `<div class="v-work">${o.grid ? `<div class="v-tray" style="--c:${o.each}">${times(o.n * o.each, () => `<img src="${ui.sprite(o.item.id)}" alt="">`)}</div>` : o.sale ? `<div class="v-goods">${times(o.n, () => `<span class="v-tag"><img src="${ui.sprite(o.item.id)}" alt=""><b>${o.each} €</b></span>`)}</div>` : o.level < 2 || m.help ? `<div class="v-goods">${times(o.n, () => `<span class="v-plate">${row(ui, o.item.id, o.each)}</span>`)}</div>` : ""}<strong class="v-sum">${o.n} × ${o.each}</strong></div>` },
  monnaie: { start: () => ({ hand: [] }), read: (m) => m.hand.reduce((t, n) => t + n, 0) || null, empty: "Donne d’abord des pièces.",
    html: (o, m, ui) => `<div class="v-work"><div class="v-goods">${o.list.map((i) => `<span class="v-tag"><img src="${ui.sprite(i.id)}" alt="${productOf(i.id)?.name ?? ""}"><b>${i.price} €</b></span>`).join("")}${o.give ? `<span class="v-given"><small>Reçu</small>${times(1, () => `<i class="v-money m${o.give}">${o.give} €</i>`)}</span>` : ""}</div><div class="v-hand"><small>${o.give ? "Tu rends" : "Tu paies"}</small><b>${m.hand.reduce((t, n) => t + n, 0)} €</b>${m.hand.map((n, i) => `<button data-v="less" data-n="${i}" class="v-money m${n}" aria-label="Reprendre ${n} euros">${n}</button>`).join("")}</div></div><div class="v-line v-coins">${[1, 2, 5, 10].map((n) => money(n)).join("")}</div>`,
    coin: (m, ui, o, d) => { if (m.hand.length < 14) { m.hand.push(Number(d.n)); ui.tone([880], 0, 0.04); } }, less: (m, ui, o, d) => { m.hand.splice(Number(d.n), 1); ui.tone([440], 0, 0.03); } },
  partage: { start: (o) => ({ left: o.total, plates: Array(o.n).fill(0) }), read: (m) => (m.left ? null : m.plates.every((p) => p === m.plates[0]) ? m.plates[0] : m.plates.join(" et ")), empty: "Il en reste encore à donner.",
    html: (o, m, ui) => `<div class="v-work"><div class="v-goods v-pile">${m.left ? row(ui, o.item.id, m.left) : "<small>Tout est donné !</small>"}</div><div class="v-line v-friends">${m.plates.map((p, i) => btn("plate", `<span class="v-plate">${row(ui, o.item.id, p)}</span><b>${p}</b>`, `data-n="${i}" aria-label="Assiette ${i + 1}, ${p}"`)).join("")}</div></div>${m.left < o.total ? btn("again", "Tout reprendre") : ""}`,
    plate: (m, ui, o, d) => { if (m.left) { m.plates[d.n]++; m.left--; ui.tone([523 + d.n * 60], 0, 0.04); } }, again: (m, ui, o) => { m.left = o.total; m.plates.fill(0); } },
  heure: { start: () => ({ h: 12, half: false }), read: (m) => (m.h % 12 || 12) * 2 + (m.half ? 1 : 0),
    html: (o, m) => `<div class="v-work v-clock">${clockSvg(m.h, m.half)}<div class="v-line v-col">${btn("hour", "+ 1 heure", 'data-n="1"')}${btn("hour", "− 1 heure", 'data-n="-1"')}${btn("half", "Demi-heure", `aria-pressed="${m.half}"`)}</div></div>`,
    hour: (m, ui, o, d) => { m.h = ((m.h + Number(d.n) + 11) % 12) + 1; ui.tone([494], 0, 0.04); }, half: (m, ui) => { m.half = !m.half; ui.tone([587], 0, 0.04); } },
  lecture: { start: () => ({ pick: null }), read: (m) => m.pick, empty: "Touche un gâteau.", html: (o, m) => `<div class="v-cakes">${o.cakes.map((c, i) => btn("cake", `<canvas width="150" height="150" data-cake="${c.join("")}"></canvas>`, `data-n="${i}" aria-pressed="${m.pick === i}" aria-label="Gâteau ${o.label(i)}"`)).join("")}</div>`, cake: (m, ui, o, d) => { m.pick = Number(d.n); ui.tone([587], 0, 0.04); } },
  libre: { start: () => ({ pick: null }), read: (m) => m.pick, empty: "Touche un gâteau de la vitrine.", html: (o, m, ui) => `<div class="v-cakes">${o.choices.map((c) => btn("take", `<img src="${ui.sprite(c.id)}" alt=""><b>${c.name}</b><small>${c.price} €</small>`, `data-n="${c.id}" aria-pressed="${m.pick === c.id}"`)).join("")}</div>`, take: (m, ui, o, d) => { m.pick = d.n; ui.tone([587], 0, 0.04); } },
};
const show = (o) => ({ dizaines: `${o.a} + ${o.b} = ${o.answer}`, echange: `${o.a} − ${o.b} = ${o.answer}`, tables: `${o.n} × ${o.each} = ${o.answer}`, monnaie: o.give ? `${o.sum} + ${o.answer} = ${o.give}` : `Il faut ${o.answer} €`, partage: `${o.n} × ${o.answer} = ${o.total}` })[o.kind];

export function solve(ui, o, { who = null, lead = o.say, sure = false } = {}) {
  if (o.kind === "etiquettes") return labels(ui, o, who);
  const kind = KIND[o.kind], m = kind.start(o), start = performance.now(), first = { value: null, helped: false, ms: 0, hints: 0 };
  let tries = 0, note = "", confidence, asked = false;
  return new Promise((ok) => {
    const end = (correct) => ok({ correct: tries === 0 && correct, helped: first.helped, value: first.value ?? kind.read(m), last: kind.read(m), ms: first.ms || Math.round(performance.now() - start), hints: first.hints, ...(confidence ? { confidence } : {}) });
    const draw = () => ui.panel({ who, text: lead, body: `<p class="v-task">${o.task}</p>${note ? `<p class="v-note" role="status">${note}</p>` : ""}<div class="v-game">${kind.html(o, m, ui)}${kind.pad ? keypad(m.v) : ""}</div>`,
      foot: asked ? `<strong>Tu en es sûre ?</strong>${btn("sure", "Oui, sûre !", 'class="primary"')}${btn("check", "Je vérifie")}` : `${o.help && !m.help ? btn("help", "Un coup de main") : ""}${kind.pad ? "" : btn("ok", "C’est prêt !", 'class="primary"')}`, on: events });
    const events = {
      ...Object.fromEntries(Object.keys(kind).filter((k) => !["start", "html", "read", "pad", "empty"].includes(k)).map((k) => [k, (d) => { if (!asked) { kind[k](m, ui, o, d); draw(); } }])),
      key: ({ k }) => { if (asked) return; m.v = k === "back" ? m.v.slice(0, -1) : (m.v + k).slice(0, 3); draw(); },
      help: () => { m.help = true; if (!tries) { first.helped = true; first.hints = 1; } note = o.help; draw(); },
      ok: () => { const v = kind.read(m); if (v === null) { note = kind.empty ?? "Écris ta réponse."; return draw(); } if (sure && !confidence && !tries) { asked = true; return draw(); } judge(v); },
      sure: () => { asked = false; confidence = "sure"; judge(kind.read(m)); }, check: () => { asked = false; confidence = "unsure"; note = "Prends ton temps."; draw(); },
    };
    function judge(v) {
      if (o.answer === null || v === o.answer) return end(true);
      if (!tries) Object.assign(first, { value: v, ms: Math.round(performance.now() - start) });
      tries++;
      ui.tone([330, 294], 0.12, 0.03);
      if (tries > 1) return together();
      m.help = true; if (kind.pad) m.v = ""; note = "Pas tout à fait. " + o.help; draw();
    }
    function together() {
      const answer = o.kind === "lecture" ? `<div class="v-cakes"><canvas width="150" height="150" data-cake="${o.cakes[o.answer].join("")}"></canvas></div>` : o.kind === "heure" ? `<div class="v-clock">${clockSvg(Math.floor(o.answer / 2), o.answer % 2 === 1)}</div>` : `<strong class="v-sum">${show(o)}</strong>`;
      ui.panel({ who, text: "On regarde ensemble ?", body: `<div class="v-game v-together">${answer}<p class="v-note">${o.help}</p></div>`, foot: btn("fine", "J’ai compris", 'class="primary"'), on: { fine: () => end(false) } });
    }
    draw();
  });
}
// Les étiquettes : trois plateaux, l'un après l'autre. Chaque plateau compte pour une réponse.
async function labels(ui, o, who) {
  const results = [];
  for (const [i, t] of o.trays.entries()) {
    const start = performance.now();
    results.push(await new Promise((ok) => {
      let first = null, note = "";
      const draw = () => ui.panel({ who, text: i ? "Et celui-ci ?" : o.say, body: `<p class="v-task">${o.task} <small>${i + 1} / ${o.trays.length}</small></p>${note ? `<p class="v-note" role="status">${note}</p>` : ""}<div class="v-game v-labels"><div class="v-goods">${row(ui, t.art, t.n)}</div><div class="v-line">${t.options.map((w, k) => btn("label", w, `class="v-label" data-n="${k}"`)).join("")}</div></div>`, foot: "",
        on: { label: ({ n }) => { const v = t.options[n], right = v === t.good; first ??= { value: v, correct: right, ms: Math.round(performance.now() - start) }; if (right) { ui.tone([659, 784]); return ok({ ...first, tray: t }); } ui.tone([330, 294], 0.12, 0.03); note = `Regarde bien : il y a ${t.n === 1 ? "un seul gâteau" : t.n + " gâteaux"}. ${o.help}`; draw(); } } });
      draw();
    }));
  }
  return { correct: results.every((r) => r.correct), helped: false, results };
}
export const bakeOrder = (item, rows, cols, level) => ({ kind: "tables", grid: true, item, n: rows, each: cols, level, answer: rows * cols, prompt: `${rows} × ${cols}`, task: `La plaque a ${rows} rangées de ${cols}. Combien ${ofMany(item)} ?`, help: `${Array(rows).fill(cols).join(" + ")} : compte une rangée, puis ajoute les autres.`, dimension: "production", say: "" });
export const payOrder = (list, total) => ({ kind: "monnaie", list, give: 0, answer: total, sum: total, prompt: `Payer ${total} €`, task: `Paie exactement ${total} €.`, help: `Commence par la plus grande pièce ou le plus grand billet, sans dépasser ${total} €.`, dimension: "production", say: "" });
