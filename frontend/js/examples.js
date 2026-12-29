// Reconnaître le même exemple, quel que soit le jeu qui l'a posé : « 42 − 18 » reste « 42 − 18 » dans une mission, un calcul posé ou une leçon.
const SUM = /(\d+)\s*([+−-])\s*(\d+)/;
export function exampleKey(e) {
  if (["addition", "subtract", "add_carry", "sub_borrow"].includes(e.skill)) {
    const m = SUM.exec(String(e.prompt ?? "")) || SUM.exec(String(e.fingerprint ?? ""));
    if (m) return m[2] === "+" ? [m[1], m[3]].sort((a, b) => a - b).join("+") : `${m[1]}-${m[3]}`;
  }
  return String(e.fingerprint ?? "");
}
export const solo = (e) => e.correct && !e.assisted && !e.skip;
