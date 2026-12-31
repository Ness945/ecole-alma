// Les mêmes ateliers servent aux missions du parent et aux essais libres sur place.
// Une réponse est reconstruite à partir des gestes de l’enfant, jamais d'un score du décor.
import { mathsVariant } from "./varied-maths.js";
import { frenchVariant } from "./varied-french.js";
import { rng, between } from "./curriculum-core.js";

export const ports = {
  place: {name:"Place du village", who:"mila", art:"cake", scene:"place", color:"#aa5260"},
  lagoon: {name:"Baie des perles", who:"nino", art:"boat", scene:"ile-lagoon", color:"#137682"},
  grove: {name:"Bois des lucioles", who:"rose", art:"fleuriste", scene:"ile-grove", color:"#387445"},
  frost: {name:"Mont Flocon", who:"basile", art:"petit_train", scene:"ile-frost", color:"#39669a"},
  sky: {name:"Île des songes", who:"luna", art:"rocket", scene:"ile-sky", color:"#79559a"}
};
const map = [
  ["place","Les plateaux de Mila","cake","tables multiplication"],
  ["place","La caisse du marché","boite","money cents"],
  ["place","Les commandes du fournil","vitrine_grande","addition add_carry subtract sub_borrow problem problem2"],
  ["lagoon","Le partage des perles","boat","sharing halves"],
  ["lagoon","Le courrier du phare","beacon","reading clues"],
  ["lagoon","Les paniers de plage","chest","doubles complements"],
  ["grove","La serre des mots","fleuriste","noun adjective determiner subject verb pronoun noun_types"],
  ["grove","Les étiquettes de Rose","brouette","gender plural plural_al agreement homophones"],
  ["grove","Les familles du bois","hive","synonyms antonyms word_family sounds"],
  ["frost","Le départ du train","petit_train","clock clock_quarter duration"],
  ["frost","Les luges à ranger","cabin","compare order neighbors count_step"],
  ["sky","Le lanceur d’étoiles","rocket","number hundreds"],
  ["sky","Les fanions du ciel","balloon","sentence alphabet syllables"],
  ["sky","Le journal de bord","ardoise","present_er etre avoir futur imparfait passe_compose irregular"]
];
export const stations=Object.fromEntries(map.flatMap(([place,title,art,ids])=>ids.split(" ").map(id=>[id,{place,title,art}])));
export const stationFor=i=>i?.kind==="skill" && (!i.forms || i.forms.includes("hands")) ? stations[i.skill] : undefined;
export const portOf=scene=>["rue","boutique"].includes(scene)?"place":scene;
const shuffle=(array,r)=>{
  const a=array.slice();
  for(let i=a.length-1;i>0;i--){const j=between(r,0,i);[a[i],a[j]]=[a[j],a[i]]}
  return a;
};
const pick=(array,r)=>array[between(r,0,array.length-1)];
const clockText=t=>Math.floor(t/60)+" h "+String(t%60).padStart(2,"0");
const numberTokens=n=>n>=100?[100,10,1]:[10,1];

export function workshopQuestion(id,seed,{tier=1,table,person,ease=false}={}) {
  if(!Object.hasOwn(stations,id))return null;
  const r=rng(Math.imul(2654435761,seed)), int=(min,max)=>between(r,min,max);
  const q={skill:id,tier,type:"field",variant:"atelier",dimension:"production",lang:"fr-FR",audio:"",options:[],visual:""};
  if(ease)q.eased=q.support=true;
  const math=v=>mathsVariant(id,seed,{tier},v);
  function ticket(prompt,answer,hint,why,board){
    const value=String(answer);
    return {...q,prompt,answer:value,hint,why,board,fingerprint:[id,"atelier",q.passage||"",prompt,value].join(":")};
  }
  function stock(prompt,answer,hint,why,icon="muffin",extra={}){
    return ticket(prompt,answer,hint,why,{mode:"stock",icon,units:numberTokens(+answer),...extra});
  }
  function labels(prompt,answer,choices,hint,why,icon,mode="label"){
    q.dimension="recognition";
    return ticket(prompt,answer,hint,why,{mode,icon,tiles:shuffle([...new Set(choices)],r)});
  }
  function line(prompt,list,hint,why,icon){
    const tiles=shuffle(list,r);
    if(tiles.join(" ")===list.join(" "))tiles.reverse();
    return ticket(prompt,list.join(" "),hint,why,{mode:"line",tiles,icon});
  }
  switch(id){
    case "tables": case "multiplication": {
      const each=table??pick(tier===0?[2,5,10]:[2,3,4,5,10],r);
      const trays=int(tier===2?6:2,tier===0?5:10);
      const total=trays*each;
      q.diagram={lots:[trays,each]};
      const icon=pick(["muffin","pain","pomme"],r),name={muffin:"gâteaux",pain:"pains",pomme:"pommes"}[icon];
      const prompt=pick([
        `Prépare ${trays} plateaux de ${each} ${name}. Combien en faut-il en tout ?`,
        `Mila attend ${trays} amis. Prépare un plateau de ${each} ${name} pour chacun. Combien en tout ?`,
        `Garnis ${trays} plateaux pour la fête avec ${each} ${name} par plateau. Combien en faut-il ?`
      ],r);
      return stock(prompt,total,
        `Compte de ${each} en ${each}. Une boîte contient dix pièces.`,
        `${trays} × ${each} = ${total}. Les ${trays} plateaux sont prêts.`,icon,{trays,each,units:[10,1],guided:true});
    }
    case "sharing":case "halves":{
      const [baskets,each]=id==="halves"?[2,int(2,tier===0?6:12)]:math("groups").diagram.lots;
      const total=baskets*each;
      q.diagram={lots:[baskets,each]};
      return ticket(`Partage ${total} perles entre ${baskets} bateaux. Chaque bateau doit en avoir autant. Combien par bateau ?`,
        each,"Mets une perle sur chaque bateau, puis recommence le tour.",
        `${baskets} bateaux de ${each} perles font ${total} perles.`,{mode:"share",baskets,total,guided:true});
    }
    case "money": case "cents":{
      const cents=id==="cents", bill=cents?100:pick([10,20],r), price=cents?int(1,19)*5:int(2,bill-1);
      const euros=cents&&tier?int(1,tier===2?8:4):0;
      const tag=cents?(tier===2?(euros+price/100).toFixed(2).replace(".",",")+" €":(euros?euros+" € et ":"")+price+" c"):price+" €";
      const paid=(cents?euros+1:bill)+" €", unit=cents?"c":"€", item=pick(["miel","pomme","muffin","pain"],r);
      q.diagram={parts:[bill,price,bill-price,"b"]}; q.dimension="transfer";
      return stock(`Le prix est de ${tag}. On te donne ${paid}. Rends la monnaie en ${cents?"centimes":"euros"}.`,
        bill-price,"Pars du prix et complète jusqu’à la somme reçue."+(cents?" Un euro vaut 100 centimes.":""),
        `${price} + ${bill-price} = ${bill}. Il faut rendre ${bill-price} ${unit}.`,item,
        {units:cents?[50,20,10,5,2,1]:[10,5,2,1],unit,tag,paid});
    }
    case "addition":case "subtract":case "add_carry":case "sub_borrow":{
      const base=math("steps"); let [a,b]=base.coachingPrompt.match(/\d+/g).map(Number);
      const minus=["subtract","sub_borrow"].includes(id);
      q.coachingPrompt=base.coachingPrompt;
      const [icon,goods]=pick([["pain","pains"],["muffin","gâteaux"],["pomme","pommes"]],r);
      // Autour de 10 : la boîte de dix alvéoles rend le passage visible.
      if(tier===5){
        // On remplit la boîte la plus pleine : 9 + 4 plutôt que 4 + 9.
        if(!minus&&a<b){[a,b]=[b,a];q.coachingPrompt=`Combien font ${a} + ${b} ?`;}
        const why=base.why, left=a%10;
        return ticket(minus?`Mila a ${a} ${goods}. Elle en vend ${b}. Combien lui en reste-t-il ?`:
          `Mila a ${a} ${goods}. Elle en reçoit ${b}. Combien en a-t-elle en tout ?`,
          base.answer,minus?`Enlève d’abord les ${left} qui sont à côté, puis ouvre la boîte.`:"Remplis d’abord la boîte de 10, puis compte ce qui reste.",why,
          {mode:"ten",icon,from:a,by:b,minus,receipt:[a,minus?"−":"+",b],guided:true});
      }
      return stock(`Mila a ${a} ${goods}. Elle en ${minus?"vend":"reçoit"} ${b}. Place le nouveau stock dans sa vitrine.`,base.answer,base.hint,base.why,icon,{units:numberTokens(Math.max(a,b,+base.answer)),receipt:[a,minus?"−":"+",b]});
    }
    case "problem":case "problem2":case "doubles":case "complements":{
      const v={problem:"steps",problem2:pick(["orders","harvest","delivery"],r),doubles:"pairs",complements:"fill"}[id];
      const b=math(v); q.dimension=b.dimension;
      if(id==="doubles"){
        const half=+b.answer/2;
        return stock(`Nino trouve ${half} coquillages et Luna en trouve autant. Combien en ont-ils ensemble ?`,b.answer,b.hint,b.why,"shell");
      }
      if(id==="complements"){
        const [total,n]=b.diagram.parts;
        return stock(`Le panier de Nino contient ${n} coquillage${n>1?"s":""}. Ajoute ce qui manque pour arriver à ${total}.`,b.answer,
          `Pars de ${n} et compte jusqu’à ${total}.`,b.why,"shell");
      }
      return stock(b.prompt,b.answer,b.hint,b.why,({orders:"pain",harvest:"pomme",delivery:"gift",steps:"gift",pairs:"shell",fill:"shell"})[v]);
    }
    case "number": case "hundreds":{
      const b=math("packs"), number=+b.answer;
      q.dimension=id==="number"?"manipulation":"production";
      q.diagram={number};
      return stock(`La fusée a besoin de ${number} étoiles. Charge le réservoir avec les bonnes capsules.`,number,
        "Lis le chiffre des unités, puis celui des dizaines. Une grande capsule vaut cent étoiles.",b.why,"gem-sky",
        {units:id==="hundreds"?[100,10,1]:[10,1],hiddenTotal:true});
    }
    case "clock":case "clock_quarter":case "duration":{
      const h=int(2,8), m=id==="clock_quarter"?(tier===0?15:pick([15,45],r)):pick([0,30],r);
      const delay=id==="duration"?int(1,3)*60:id==="clock_quarter"&&tier===2?15:0;
      const t=60*h+m+delay, start=clockText(60*h+m);
      const prompt=delay?`Il est ${start}. Le train part dans ${delay<60?"un quart d’heure":delay/60+" h"}. Règle l’horloge du départ.`:
        `Le train part à ${h} heures${m===15?" et quart":m===30?" et demie":""}${m===45?" quarante-cinq":""}. Règle son horloge.`;
      return ticket(prompt,clockText(t),"La petite aiguille indique les heures. Un quart d’heure fait 15 minutes.",
        (delay?`En partant de ${start}, on avance de ${delay} minutes. `:"")+`Le train part à ${clockText(t)}.`,
        {mode:"clock",step:id==="clock_quarter"?15:30});
    }
    case "compare": case "order": case "neighbors": case "count_step":{
      const step=id==="count_step"?pick([2,5,10],r):1;
      const start=id==="neighbors"&&tier===1?int(1,9)*10-2:int(1,tier===0?10:tier===1?80:890);
      const numbers=Array.from({length:4},(_,i)=>start+i*step);
      if(id==="compare"||id==="order"){
        for(let i=1;i<4;i++)numbers[i]=numbers[i-1]+int(1,9);
        if(id==="compare"){
          const big=int(0,1);
          return labels(`Choisis la luge qui porte le plus ${big?"grand":"petit"} numéro.`,big?numbers[3]:numbers[0],numbers.map(String),
            "Compare d’abord les chiffres les plus à gauche.",numbers.join(" < ")+".","sled");
        }
        if(int(0,1))numbers.reverse();
        return line(`Accroche les luges du plus ${numbers[0]<numbers[1]?"petit au plus grand":"grand au plus petit"}.`,numbers.map(String),"Compare deux numéros à la fois.",numbers.join(" → ")+".","sled");
      }
      const before=int(0,1);
      if(before)numbers.reverse();
      const last=numbers[3];
      const prompt=id==="neighbors"?`La luge ${numbers[2]} est prête. Cherche le numéro juste ${before?"avant":"après"}.`:
        `La piste avance par bonds égaux. Après ${numbers.slice(0,3).join(", ")}, quelle luge part ensuite ?`;
      return labels(prompt,last,[last-1,last,last+1,last+2].map(String),"Regarde si les numéros montent ou descendent.",numbers.join(" → ")+".","sled");
    }
    default: {
      const v=({
        noun:"classify",adjective:"classify",determiner:"classify",verb:"classify",subject:"classify",
        noun_types:"classify",pronoun:"replace",gender:"labels",plural:"labels",plural_al:"labels",
        homophones:"labels",agreement:"repair",reading:pick(["delivery","sequence","detective"],r),
        clues:pick(["detective","delivery"],r),synonyms:"replace",antonyms:"replace",sounds:"echo",
        word_family:"intruder",sentence:pick(["groups","negation","question","puzzle"],r),
        syllables:"missing",alphabet:"shelf"
      })[id]??pick(["repair","dialogue","transform"],r);
      const b=frenchVariant(id,seed,{tier,turn:0,person},v);
      if(b.passage)q.passage=b.passage;
      if(b.person!==undefined)q.person=b.person;
      q.diagram=b.diagram;
      if(id==="sentence"){
        q.dimension="manipulation";
        return line(b.prompt,b.diagram.line,b.hint,b.why,"balloon");
      }
      if(id==="alphabet")return line("Suspends les mots dans l’ordre du dictionnaire.",b.diagram.line,b.hint,b.why,"balloon");
      const delivery=["reading","clues"].includes(id);
      if(id==="reading"&&(tier===2 || (tier===1 && int(0,1)))){
        q.dimension="production";
        const letters=shuffle([...b.answer],r);
        if(letters.join("")===b.answer)letters.reverse();
        return ticket(b.prompt.replace("Donne son prénom.","Écris son prénom sur le courrier."),b.answer,b.hint,b.why,
          {mode:"line",tiles:letters,icon:"boat",spell:true});
      }
      let choices=b.words?.length?b.words:b.options;
      if(delivery&&choices.length<2)choices=b.diagram.line??b.diagram.tags.map(t=>t[0]);
      if(id==="agreement"){
        const base=b.answer.replace(/s$/,"");
        choices=[base,base+"s"];
      }
      return labels(b.prompt.replace("Recopie","Choisis").replace("recopie","choisis"),b.answer,choices,b.hint,b.why,
        delivery?"boat":stations[id].place==="sky"?"rocket":"pivoine",delivery?"post":"label");
    }
  }
}

// Certains plateaux donnent la réponse à force de gestes (bateaux égaux, plateaux pleins, boîte de dix).
// Là, l'enfant propose d'abord un nombre. Trois situations :
//  - découverte : elle manipule tout de suite, la réussite est accompagnée ;
//  - entraînement : son nombre était faux, elle le corrige en manipulant, la réussite est accompagnée ;
//  - vérification : son nombre était juste avant le premier geste, la réussite est la sienne.
export const FREE_HANDS="-";
export const thinksFirst=(q,s)=>q.type==="field"&&!!q.board.guided&&s.guess===undefined;
export const situation=(q,guess)=>q.type!=="field"||!q.board.guided?"":guess===FREE_HANDS?"decouverte":guess===q.answer?"verification":"entrainement";

// Le contenu du plateau est borné et rejouable, y compris après un rechargement.
export function cargoOf(q,raw){
  const b=q.board, max=b.mode==="stock"?b.units.length:b.mode==="share"?b.baskets:b.mode==="ten"?1:b.mode==="clock"?4:b.tiles.length;
  const out=[];
  if(Array.isArray(raw))for(const k of raw.slice(0,60)){
    if(!Number.isInteger(k)||k<0||k>=max)continue;
    if(b.mode==="share"&&out.length>=b.total||b.mode==="ten"&&out.length>=b.by)break;
    if(b.tiles&&out.includes(k))continue;
    if(b.tiles&&b.mode!=="line"&&out.length)break;
    out.push(k);
  }
  return out;
}
export function cargoValue(q,cargo){
  const b=q.board;
  if(b.mode==="stock")return String(cargo.reduce((v,k)=>v+b.units[k],0));
  if(b.mode==="share"){
    const sizes=Array.from({length:b.baskets},(_,i)=>cargo.filter(k=>k===i).length);
    return sizes.every(n=>n===sizes[0])?String(sizes[0]):"";
  }
  // Tous les objets ont bougé : on lit le résultat sur la boîte.
  if(b.mode==="ten")return cargo.length===b.by?String(b.minus?b.from-b.by:b.from+b.by):"";
  if(b.mode==="clock")return clockText(cargo.reduce((t,k)=>(t+[660,60,720-b.step,b.step][k])%720,720)%720||720).replace(/^0 h/,"12 h");
  if(b.mode==="line"&&cargo.length!==b.tiles.length)return "";
  return cargo.map(k=>b.tiles[k]).join(b.spell?"":" ");
}
export function moveCargo(q,raw,k){
  const c=cargoOf(q,raw), b=q.board;
  if(k===-1)return c.slice(0,-1);
  if(k===-2)return [];
  if(k<0||b.mode==="share"&&c.length>=b.total)return c;
  if(b.mode==="line"&&c.includes(k))return c.filter(x=>x!==k);
  if(b.mode==="label"||b.mode==="post")return cargoOf(q,[k]);
  return cargoOf(q,[...c,k]);
}
