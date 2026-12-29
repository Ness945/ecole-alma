// L’atelier reste indépendant de la réponse notée.
export function coach(state, q) {
  const s = state.session;
  if (!s.feedback || (!s.answered && !s.hints)) return "";
  const history = state.history.filter((e) => e.skill === q.skill).slice(-4);
  if (s.answered && history.at(-1)?.correct) return "";
  const repeated = history.filter((e) => !e.correct).length >= 2;
  const intro = repeated ? "<p>🦄 Cette étape revient souvent. Prenons le temps de la revoir.</p>" : "";
  const parts = q.prompt.match(/(\d+)\s*([+−-])\s*(\d+)/);
  if (!parts || !["addition", "add_carry", "subtract", "sub_borrow"].includes(q.skill)) return intro;
  const [, a, sign, b] = parts, plus = sign === "+";
  // Sous 100, ni colonne des centaines ni plaque.
  const big = Math.max(+a, +b, plus ? +a + +b : 0) > 99;
  return `${intro}<details class="luna-cubes"><summary>🧊 Voir avec les cubes</summary><section class="luna-math" data-a="${a}" data-b="${b}" data-plus="${plus}" data-big="${big}">
    <p>${plus ? `Dès que tu as 10 cubes, groupe-les : ça fait une barre.${big ? " Et 10 barres font une plaque." : ""}` : `Il faut enlever ${b}. S’il manque des cubes, échange une barre.${big ? " S’il manque des barres, échange une plaque." : ""}`}</p>
    <div class="cube-columns"></div><p role="status" class="cube-note"></p>
    <button type="button" data-trade="reset">Recommencer</button></section></details>`;
}
const digits = (n) => [n % 10, Math.floor(n / 10) % 10, Math.floor(n / 100)];
export function mountCoach(root) {
  const el = root.querySelector(".luna-math");
  if (!el) return;
  const { a, b, plus, big } = el.dataset,
    add = plus === "true",
    target = digits(+b);
  let piles, done;
  function show() {
    el.querySelector(".cube-columns").innerHTML = (big === "true" ? [2, 1, 0] : [1, 0])
      .map((i) => {
        const enabled = add
          ? i < 2 && piles[i] >= 10
          : i > 0 &&
            piles[i] > 0 &&
            (i === 1
              ? piles[0] < target[0]
              : piles[1] < target[1] + Number(piles[0] < target[0]));
        return `<div><b>${piles[i]} ${["unité", "dizaine", "centaine"][i]}${piles[i] > 1 ? "s" : ""}</b><div class="cube-pile c${i}">${"<i></i>".repeat(piles[i])}</div>
        ${enabled && !done ? `<button data-trade="${i}">${add ? "Grouper 10" : "Échanger 1"}</button>` : ""}</div>`;
      })
      .join("");
    const ok = piles.every((n, i) =>
      add ? i === 2 || n < 10 : n >= target[i],
    );
    el.querySelector(".cube-note").innerHTML =
      done || (add && ok)
        ? `Plus d’échange à faire. Lis le résultat : <strong>${piles[2] * 100 + piles[1] * 10 + piles[0]}</strong>.`
        : ok
          ? `<button data-trade="take">Enlever ${b}</button>`
          : add ? "Il y a 10 cubes ou 10 barres : groupe-les." : "Il en manque pour enlever : fais un échange.";
  }
  function reset() {
    piles = digits(+a).map((n, i) => n + (add ? target[i] : 0));
    done = false;
    show();
  }
  reset();
  el.onclick = (e) => {
    const op = e.target.dataset.trade;
    if (!op) return;
    if (op === "reset") return reset();
    if (op === "take") {
      piles = piles.map((n, i) => n - target[i]);
      done = true;
    } else if (add) {
      piles[+op] -= 10;
      piles[+op + 1]++;
    } else {
      piles[+op]--;
      piles[+op - 1] += 10;
    }
    show();
  };
}

export function mountRoom(root, state, persist) {
  const svg = root.querySelector(".room-stage .room-art");
  if (!svg) return;
  const point = (e) =>
    new DOMPoint(e.clientX, e.clientY).matrixTransform(
      svg.getScreenCTM().inverse(),
    );
  for (const g of svg.querySelectorAll("[data-furniture]")) {
    const key = g.dataset.furniture;
    let drag;
    const clamp = (n, min, max) => Math.round(Math.max(min, Math.min(max, n)));
    const apply = ([x, y]) => {
      const box = g.getBBox();
      const p = [
        clamp(x, -box.x, 800 - box.width - box.x),
        clamp(y, -box.y, 520 - box.height - box.y),
      ];
      g.setAttribute("transform", `translate(${p.join(" ")})`);
      return p;
    };
    let base = apply(state.rpg.layout?.[key] || [0, 0]);
    g.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      drag = point(e);
      g.setPointerCapture(e.pointerId);
    };
    const position = (e) => {
      const p = point(e);
      return apply([base[0] + p.x - drag.x, base[1] + p.y - drag.y]);
    };
    g.onpointermove = (e) => {
      if (drag && e.isPrimary) position(e);
    };
    g.onpointerup = (e) => {
      if (!drag || !e.isPrimary) return;
      base = position(e);
      drag = null;
      (state.rpg.layout ??= {})[key] = base;
      persist();
    };
    g.onpointercancel = () => {
      drag = null;
      apply(base);
    };
  }
}
