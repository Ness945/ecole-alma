// Le courrier de Luna. Chaque carte part d'un indice propre au lieu.
// Les coups de main dans le monde restent séparés des preuves de maîtrise.
const stock={
  shop0:[["robe","robe","robes","Je me porte en une seule pièce, du haut du corps jusqu’aux jambes."],["bonnet","bonnet","bonnets","Je garde les oreilles au chaud."],["cire","ciré","cirés","La pluie glisse sur moi. Je garde tes bras au sec."]],
  shop1:[["pelote","pelote","pelotes","Le chat me déroule en jouant."],["panier_osier","panier","paniers","Ton petit compagnon peut se coucher en moi."],["cerceau","cerceau","cerceaux","On peut sauter à travers moi."]],
  shop2:[["soleil","fleur jaune","fleurs jaunes","Mes pétales ont la couleur du soleil."],["pivoine","fleur rose","fleurs roses","Mes pétales sont roses."],["lilas","fleur violette","fleurs violettes","Mes pétales ont la couleur d’une aubergine."]],
  shop3:[["pain","pain","pains","On me coupe en tranches pour les tartines."],["muffin","gâteau","gâteaux","Je suis décoré de crème avec un fruit tout en haut."],["miel","pot de miel","pots de miel","Les abeilles ont rempli mon pot."]],
  shop4:[["panda","panda","pandas","Je suis une peluche noire et blanche."],["maisonnette","maison","maisons","Les poupées peuvent habiter sous mon toit."],["radio","radio","radios","Je joue de la musique quand tu m’allumes."]],
  shop5:[["tabouret","tabouret","tabourets","On s’assoit sur moi mais je n’ai ni dossier ni accoudoirs."],["fauteuil","fauteuil","fauteuils","Tu peux poser tes bras sur mes accoudoirs."],["veilleuse","lampe","lampes","Je brille la nuit pour rassurer les petits."]],
  shop6:[["pomme","pomme","pommes","Je pousse sur un arbre et je cache des pépins."],["muffin","gâteau","gâteaux","On me fait cuire dans un four."],["berry","fraise","fraises","Mes petits grains sont à l’extérieur de ma peau rouge."]],
  lagoon:[["boat","voilier","voiliers","Le vent me fait avancer sur l’eau."],["shell","coquillage","coquillages","La mer me laisse sur le sable à marée basse."],["buoy","bouée","bouées","Je flotte. Je forme un anneau pour le nageur."]],
  grove:[["owl","hibou","hiboux","Je vois très bien la nuit et je hulule."],["snail","escargot","escargots","Je transporte ma maison sur mon dos."],["bee","abeille","abeilles","Je transporte le pollen de fleur en fleur."]],
  frost:[["sled","luge","luges","Les enfants s’assoient sur moi pour descendre la pente."],["snowman","bonhomme","bonshommes","Mon nez est une carotte."],["fir","sapin","sapins","Je garde mes aiguilles vertes tout l’hiver."]],
  sky:[["rocket","fusée","fusées","Mes moteurs me propulsent dans l’espace."],["planet","planète","planètes","Des anneaux m’entourent, on m’appelle Saturne."],["balloon","montgolfière","montgolfières","Une grande poche d’air chaud soulève ma nacelle."]]
};
export const places=Object.keys(stock);
const modes=["addition","subtract","multiplication","money","plural","sharing","evenodd","compare","clock"];
const pick=(a,n)=>a[n%a.length];
export function letters(list){
  if(!Array.isArray(list))return [];
  const byKey=new Map();
  for(const entry of list){
    if(!entry)continue;
    const {at,place,task,art,alone}=entry;
    if(!places.includes(place)||!Number.isSafeInteger(at)||at<1||at>1e14||!stock[place].some(row=>row[0]===art)
       ||typeof alone!=="boolean"||!(task==="clues"||modes.includes(task)))continue;
    byKey.set([at,place,task,art].join("-"),{at,place,task,art,alone});
  }
  return [...byKey.values()].sort((a,b)=>a.at-b.at).slice(-120);
}
export function postcard(state,place,seed){
  const list=state.world?.letters||[], recent=list.filter(e=>e.place===place);
  const items=stock[place], prev=recent.at(-1), seen=id=>state.skills[id]?.status==="seen";
  // Alterner les objets, les matières et les stratégies selon les notions vues.
  const options=items.filter(([id])=>id!==prev?.art);
  const [art,one,many,clue]=pick(options,seed);
  const eligible=modes.filter(seen).filter(id=>id!=="money"||place.startsWith("shop"));
  const score=id=>{
    const i=list.findLastIndex(e=>e.task===id);
    const hard=state.history.filter(e=>e.skill===id&&!e.probe&&!e.teach).at(-1);
    return (prev?.task===id?80:0)+(i<0?0:Math.max(0,12-list.length+i))+(hard&&!hard.correct?-3:0);
  };
  const sorted=eligible.map((_,i)=>pick(eligible,i+seed)).sort((a,b)=>score(a)-score(b));
  const task=sorted[0]||"clues";
  const a=3+seed%6,b=2+Math.floor(seed/7)%3,k=2+Math.floor(seed/13)%3,n=a+b;
  const intro={art,one,many,clue,items,place,task};
  const ofMany=/^[aeioué]/.test(many)?"d’"+many:"de "+many;
  const calc=(prompt,answer,hint,why,choices=[answer,answer+1,answer-1])=>({...intro,prompt,answer:String(answer),hint,why,choices:choices.map(String)});
  switch(task){
    case "addition":return calc(`J’ai déjà ${a} ${many}. On m’en apporte ${b}. Combien en ai-je en tout ?`,n,"Pars du premier nombre et avance.",`${a} + ${b} = ${n}.`);
    case "subtract":return calc(`Sur ${n} ${many}, j’en ai déjà dessiné ${b}. Combien dois-je encore en dessiner ?`,a,"Retire les dessins terminés.",`${n} − ${b} = ${a}.`);
    case "multiplication":return calc(`Je colle ${k} photos de ${b} ${many} chacune. Combien ${ofMany} vois-tu sur les photos ?`,k*b,"Dessine une rangée par photo.",`${Array(k).fill(b).join(" + ")} = ${k*b}.`);
    case "money":return calc(`Le prix est de ${a} €. Je donne 10 €. Quelle somme va-t-on me rendre en euros ?`,10-a,"Compte les euros manquants pour aller jusqu’à 10.",`${a} € + ${10-a} € = 10 €.`);
    case "sharing":return calc(`Collection de ${n*k} images ${ofMany}. On en donne autant à chacun des ${k} enfants. Combien chacun en reçoit-il ?`,n,"Distribue une image à chacun, puis recommence.",`${k} paquets de ${n} images font ${n*k} images.`);
    case "plural":return calc(`Légende de la photo · ${one}. Pour plusieurs, quelle étiquette choisir ?`,many,"Cherche la marque du pluriel, parfois c’est un x.",`Au pluriel, on écrit « ${many} ».`,[many,one]);
    case "evenodd":return calc(`Sur mon dessin, il y a ${n} ${many}. Si je forme des paires, en reste-t-il un tout seul ?`,n%2?"Oui":"Non","Fais des groupes de deux.",`${n} donne ${Math.floor(n/2)} paires${n%2?" et un objet seul":""}.`,["Oui","Non"]);
    case "compare":return calc(`Sur les photos il y a ${a}, ${n} et ${a-1} ${many}. Quel est le plus grand nombre ?`,n,"Imagine les nombres sur une file.",`${a-1} < ${a} < ${n}.`,[n,a,a-1]);
    case "clock":return calc(`Pour la photo, viens à ${a} heures et demie. Quel horaire dois-tu noter ?`,a+" h 30","Une demi-heure dure trente minutes.",`Il faut noter ${a} h 30.`,[a+" h 30",a+" h 00",(a+1)+" h 30"]);
    default:return intro;
  }
}
