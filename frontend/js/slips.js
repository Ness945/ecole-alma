// Erreurs typiques reconnues d'après l'énoncé, la réponse donnée et la réponse attendue.
// Utilisé par le suivi parent (étiquette) et par l'explication à l'enfant (conseil), sans dépendance.
const nums = (t) => (String(t ?? "").match(/\d+/g) || []).map(Number);
const plain = (t) =>
  String(t ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9 ]/g, "")
    .trim();
const slip = (code, label, tip) => ({ code, label, tip });
export function slipOf({ skill, prompt, answer, expected, format }) {
  const a = String(answer ?? "").trim(),
    x = String(expected ?? "").trim();
  if (!a || a === x) return null;
  const n = nums(prompt),
    na = Number(a.replace(",", ".")),
    isNum = a !== "" && Number.isFinite(na);
  // Un calcul inversé ou une recherche de facteur ne se lit pas comme un calcul direct.
  if(format&&!format.startsWith("base-")&&["reverse","factor","extra","before","travel"].includes(format))return null;
  switch (skill) {
    case "addition":
    case "add_carry": {
      if (n.length >= 2 && isNum) {
        const [p, q] = n,
          noCarry = (Math.floor(p / 10) + Math.floor(q / 10)) * 10 + ((p % 10) + (q % 10)) % 10;
        if (p+q!==Number(x)||na===Math.abs(p-q))return null;
        const small = p < 10 && q < 10;
        if (small && p + q > 10 && a === `${p}${q}`) return slip("glue", "Colle les deux nombres au lieu de les ajouter", "Ajouter, c’est réunir les deux paquets. Commence par remplir une boîte de 10.");
        if (small && p + q > 10 && na === noCarry) return slip("bridge", "Oublie la dizaine en passant 10", "Une fois la boîte de 10 pleine, compte-la aussi : 10, et ce qui reste à côté.");
        if (q < 10 && p % 10 + q > 10 && Math.abs(na - p - q) === 1) return slip("count1", "Se trompe de 1 en passant la dizaine", "Au lieu de compter un par un, avance d’abord jusqu’à la dizaine, puis ajoute ce qui reste.");
        if (na === noCarry && p%10+q%10>=10) return slip("carry", "Oublie la retenue", "Quand les unités font 10 ou plus, on fait un paquet de dix et on l’ajoute aux dizaines : c’est la retenue.");
        if (na === p + q - 10 || na === p + q + 10) return slip("off10", "Se trompe d’une dizaine", "Regroupe les unités par dix, puis vérifie le chiffre des dizaines.");
      }
      return null;
    }
    case "subtract":
    case "sub_borrow": {
      if (n.length >= 2 && isNum) {
        const [p, q] = n,
          wrong = (Math.floor(p / 10) - Math.floor(q / 10)) * 10 + Math.abs((p % 10) - (q % 10));
        const kept = p - q + 10;
        if(p-q!==Number(x)||skill==="subtract"&&na===p+q)return null;
        if (q < 10 && p > 10 && p % 10 && p % 10 < q && Math.abs(na - p + q) === 1) return slip("count1", "Se trompe de 1 en passant la dizaine", "Au lieu de reculer un par un, recule d’abord jusqu’à la dizaine, puis enlève ce qui reste.");
        if(p%10>=q%10)return na===p+q?slip("op","Addition au lieu de la soustraction","Le signe − veut dire qu’on enlève."):null;
        // « 53 − 28 = 35 » : unités inversées ou dizaine non retirée ? On ne tranche pas.
        if (na === wrong && na === kept) return slip("borrow_any", "Se trompe dans l’échange", "On casse une dizaine pour avoir dix unités de plus, puis on n’oublie pas qu’il y a une dizaine de moins.");
        if (na === kept && p < 100) return slip("borrow_ten", "Oublie de retirer la dizaine échangée", "Quand on casse une dizaine, il reste une dizaine de moins.");
        if (na === wrong) return slip("borrow", "Soustrait le plus petit chiffre du plus grand", "On ne peut pas retirer un grand chiffre d’un petit : on casse une dizaine pour avoir dix unités de plus.");
        if (na === p + q) return slip("op", "Additionne au lieu de soustraire", "Le signe − veut dire qu’on enlève.");
      }
      return null;
    }
    case "tables":
    case "multiplication":
      if (n.length >= 2 && isNum && na === n[0] + n[1] && !/…/.test(String(prompt))) return slip("op", "Additionne au lieu de multiplier", "Multiplier, c’est répéter : 3 × 4 = 4 + 4 + 4.");
      return null;
    case "sharing":
      if (n.length >= 2 && isNum && na === n[0] * n[1]) return slip("op", "Multiplie au lieu de partager", "Partager, c’est répartir en parts égales : on cherche une part, pas le total.");
      if (n.length >= 2 && isNum && na === n[0]) return slip("copy", "Recopie le nombre de la consigne", "Relis la question : que cherche-t-on ?");
      return null;
    case "mental10": {
      const by = n.at(-1), tens9 = by === 9, plus = /\+/.test(String(prompt));
      if (isNum && Number(x) && Math.abs(na - Number(x)) === 10) return slip("off10", "Se trompe d’une dizaine", tens9 ? `${plus ? "Ajoute" : "Enlève"} 10, puis ${plus ? "enlève" : "ajoute"} 1. Vérifie ensuite le chiffre des dizaines.` : by === 100 ? `${plus ? "Ajouter" : "Enlever"} 100, c’est ${plus ? "ajouter" : "enlever"} une centaine. Les dizaines ne changent pas.` : `${plus ? "Ajouter 10, c’est ajouter" : "Enlever 10, c’est enlever"} une dizaine. Dix dizaines font une centaine.`);
      if (isNum && Number(x) && Math.abs(na - Number(x)) === 1) return slip("off1", tens9 ? "Se trompe de 1 (+9 / −9)" : "Se trompe de 1", tens9 ? `${plus ? "Ajouter 9, c’est ajouter 10 puis enlever 1" : "Enlever 9, c’est enlever 10 puis ajouter 1"}.` : `Avec ${plus ? "+" : "−"} ${by}, le chiffre des unités ne change pas.`);
      return null;
    }
    case "plural_al":
    case "plural":
    case "agreement": {
      const pa = plain(a),
        px = plain(x);
      if (px.endsWith("aux") && [px.slice(0,-3)+"al",px.slice(0,-3)+"als"].includes(pa))
        return slip("plural_al", "Garde la fin -al au pluriel", "Pour ces noms, remplace la fin -al par -aux. Un animal, des animaux.");
      if (px.endsWith("s") && px.slice(0, -1) === pa) return slip("plural_s", "Oublie la marque du pluriel (-s)", "Quand il y en a plusieurs, on ajoute souvent un -s à la fin.");
      if (px.endsWith("x") && px.slice(0, -1) === pa) return slip("plural_x", "Oublie le -x du pluriel", "Les noms en -eau et en -al (→ -aux) ont des pluriels particuliers.");
      if (pa.endsWith("s") && pa.slice(0, -1) === px) return slip("plural_extra", "Met un -s en trop", "Ici, le mot ne prend pas de -s.");
      return null;
    }
    case "gender": {
      const pa = plain(a),
        px = plain(x);
      if (px.endsWith("e") && px.slice(0, -1) === pa) return slip("fem_e", "Oublie le -e du féminin", "Au féminin, on ajoute souvent un -e à la fin.");
      return null;
    }
    case "passe_compose": {
      const pa = plain(a),
        px = plain(x);
      if (px.endsWith(pa) && pa !== px) return slip("aux", "Oublie l’auxiliaire", "Le passé composé a deux morceaux : avoir au présent + le participe (é).");
      if (/ e $| e$/.test(a) || pa.endsWith("er")) return slip("inf", "Écrit l’infinitif au lieu du participe", "Pour parler d’hier, le verbe en -er finit par -é.");
      return null;
    }
    case "futur": {
      const pa = plain(a),
        px = plain(x);
      if (pa.length && px.startsWith(pa) && px !== pa) return slip("fut_end", "Oublie la terminaison du futur", "Au futur, on garde l’infinitif puis on ajoute -ai, -as, -a, -ons, -ez, -ont.");
      return null;
    }
    case "imparfait": {
      const pa = plain(a), px = plain(x), end = /(ais|ait|aient|ions|iez)$/;
      if (pa !== px && end.test(pa) && end.test(px) && pa.replace(end, "") === px.replace(end, "")) return slip("imp_end", "Confond les fins de l’imparfait", "Je et tu : -ais. Il ou elle : -ait. Ils ou elles : -aient. On entend pareil, alors on regarde le sujet.");
      return null;
    }
    case "homophones":
      if (!["a","à","est","et","on","ont","son","sont"].includes(x.toLowerCase())) return null;
      return slip("homophone", "Confond deux mots qui sonnent pareil", "Essaie de mettre le verbe au passé. Pour a, essaie avait. Pour est, essaie était. Pour ont et sont, essaie avaient et étaient.");
    case "length":
    case "mass_cap":
      if (isNum && Number(x) && (na === Number(x) * 10 || na * 10 === Number(x))) return slip("unit", "Se trompe d’unité ou de rang", "Reprends la table : 1 m = 100 cm, 1 kg = 1 000 g, 1 L = 100 cL.");
      return null;
    case "duration":
      if (isNum && n.length >= 2 && na === n[0] + n[1]) return slip("op", "Additionne les heures au lieu de compter la durée", "Compte le temps qui passe entre le départ et l’arrivée.");
      return null;
    default:
      if (/^english_/.test(skill) && plain(a) !== plain(x) && plain(a).length > 0) return slip("english", "Mot anglais à retenir", "Écoute le mot, redis-le à voix haute, puis écris-le.");
      return null;
  }
}
