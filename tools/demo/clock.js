// Décale la date lue par la page, jamais celle de l'ordinateur. Prépare aussi le profil inventé au premier passage.
(() => {
  const Real = Date, shift = () => Number(localStorage.getItem("demo.shift")) || 0;
  globalThis.Date = class extends Real {
    constructor(...a) { a.length ? super(...a) : super(Real.now() + shift()); }
    static now() { return Real.now() + shift(); }
  };
  // Pas de copie hors ligne : la démonstration ne doit rien laisser derrière elle.
  if (navigator.serviceWorker) navigator.serviceWorker.register = () => new Promise(() => {});
})();
