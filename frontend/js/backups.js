// Copies de secours automatiques : une par jour, sept au plus, gardées dans cet appareil à côté de la sauvegarde.
// Elles ne quittent jamais l'appareil. Sans IndexedDB, l'application fonctionne comme avant.
const KEEP = 7;
const open = () =>
  new Promise((resolve, reject) => {
    const r = indexedDB.open("academie-secours", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("copies", { keyPath: "day" });
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
async function run(mode, work) {
  const db = await open();
  try {
    return await new Promise((resolve, reject) => {
      const t = db.transaction("copies", mode);
      let out;
      const r = work(t.objectStore("copies"));
      if (r) r.onsuccess = () => (out = r.result);
      t.oncomplete = () => resolve(out);
      t.onerror = t.onabort = () => reject(t.error);
    });
  } finally {
    db.close();
  }
}
// Quelles copies partir quand il y en a trop : les plus anciennes.
export const tooOld = (days, keep = KEEP) => [...days].sort().slice(0, Math.max(0, days.length - keep));
export const progressOf = (state) => state.completed.length + state.history.length;
// La première copie du jour reste celle du matin : une erreur de l'après-midi ne l'écrase pas.
export async function keepCopy(day, state, at = Date.now()) {
  if (!progressOf(state)) return false;
  const days = await run("readonly", (s) => s.getAllKeys());
  if (days.includes(day)) return false;
  const { completed, stars } = state;
  await run("readwrite", (s) => {
    for (const d of tooOld([...days, day])) s.delete(d);
    s.put({ day, at, missions: completed.length, stars, text: JSON.stringify(state) });
  });
  return true;
}
export const listCopies = async () => (await run("readonly", (s) => s.getAll())).map(({ text, ...c }) => c).sort((a, b) => b.day.localeCompare(a.day));
export const readCopy = (day) => run("readonly", (s) => s.get(day));
