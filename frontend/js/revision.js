import { exercise, selectExercise } from "./exercises.js";
import { mathsFormats, mathsVariant } from "./varied-maths.js";
import { frenchFormats, frenchVariant } from "./varied-french.js";
import { slipOf } from "./slips.js";
import { missionDimensions } from "./core.js";
import { workshopQuestion, stations } from "./workshops.js";
import { formOf, wishOf } from "./program.js";

const formats = {...mathsFormats,...frenchFormats};
const recentWindow=30*86400000;
// Erreurs qui se reprennent autour de 10, avec deux petits nombres.
const BRIDGE=["count1","bridge","glue"];
// Une retenue qui résiste vient souvent de plus bas : 8 + 7 n'est pas encore sûr.
// Deux réussites sans aide autour de 10 dans le mois suffisent pour travailler la retenue elle-même.
export function repairTier(history,id,signal,now=Date.now()){
  if(BRIDGE.includes(signal.code))return 5;
  return history.filter(e=>e.skill===id&&e.tier===5&&solo(e)&&!e.teach&&e.at>=now-recentWindow).length>1?2:5;
}
export const variedSession=s=>s.adventure===undefined && s.chapter===undefined && !["general","bilan"].includes(s.mode);
export const canChange=(s,id)=>variedSession(s)&&!s.workshop&&!!formats[id]?.length&&!s.changed&&!s.answered&&!s.assisted&&!s.draft&&!s.order?.length&&!s.questionGuided&&s.questionVariant!==undefined;
const solo=e=>e.correct&&!e.assisted&&!e.skip;

// Deux erreurs concordantes sur des exemples différents. Une réussite autonome
// récente interrompt la série. Une hésitation, une pause ou un temps long ne suffit pas.
export function difficulty(history,id,now=Date.now()){
  const relevant=history.filter(e=>e.skill===id&&!e.teach&&!e.probe&&!e.assessment&&e.at>=now-recentWindow&&e.at<=now+60000).slice(-6);
  const seen=new Map();
  for(const e of relevant.reverse()){
    if(solo(e))break;
    // Dans un atelier, le nombre donné de tête puis corrigé en manipulant reste une erreur à comprendre.
    if(e.scaffold!=="entrainement"&&(e.correct||e.skip||e.assisted))continue;
    const slip=slipOf(e);
    if(!slip)continue;
    const key=fact(e.prompt)||e.prompt||e.fingerprint;
    if(seen.has(slip.code)&&seen.get(slip.code)!==key)return slip;
    seen.set(slip.code,key);
  }
  return null;
}

function rebuild(id,seed,opts,variant) {
  const gen=mathsFormats[id]?mathsVariant:frenchVariant;
  const q=formats[id]?.includes(variant)?gen(id,seed,opts,variant):null;
  if(q){
    q.variant=variant;
    if(opts.ease)q.eased=true;
  }
  return q??exercise(id,seed,opts.level,opts.turn,opts.ease,opts.tier,opts);
}
const ordinary=q=>"base-"+q.type+(q.dimension==="transfer"?"-story":"");
export function trace(q){
  return {format:q.variant||ordinary(q),gesture:q.type,...(q.scaffold?{scaffold:q.scaffold}:{})};
}
export function questionAt(state,s=state.session){
  const id=s.queue[s.index];
  const q=s.questionVariant==="atelier" && Object.hasOwn(stations,id)
    ? workshopQuestion(id,s.questionSeed,{tier:s.questionTier,ease:s.questionEase,table:s.questionTable,person:s.questionPerson})
    : rebuild(id,s.questionSeed,{
    turn:s.questionTurn??s.index,level:s.questionLevel??state.skills[id].level,
    ease:!!s.questionEase,tier:s.questionTier??1,person:s.questionPerson,
    written:s.mode==="general",oldBank:s.questionBank!==28,legacy:!s.progressive
  },s.questionVariant);
  if(s.questionGuided){
    q.support=true;
    q.eased=true;
    q.scaffold=s.questionHelp||"practice";
  }
  return q;
}
function pattern(q){
  return (q.prompt||"").replace(/\d+/g,"#").replace(/<[^>]*>/g,"").slice(0,120);
}
function fact(text){
  const m=text?.match(/(\d+)\s*([+×−-])\s*(\d+)/);
  if(!m)return "";
  const [,a,sign,b]=m;
  return ["+","×"].includes(sign)?[a,b].sort().join(sign):a+sign+b;
}

// « Uniquement la table de 3 » : le nombre qui se répète doit être celui de la table.
export function inTable(q,table){
  const lots=q.diagram?.lots;
  if(lots)return lots[1]===table;
  const n=(q.prompt.match(/\d+/g)||[]).map(Number);
  if(/×/.test(q.prompt))return /…/.test(q.prompt)?n[0]===table:n[1]===table;
  return n.length===2&&n[1]===table;
}

// Montrer la piste seulement si le nouvel exemple permet de la mettre en pratique.
function appliesTo(q,signal) {
  const answer=String(q.answer).toLowerCase();
  switch(signal.code) {
    case "plural_s": return answer.endsWith("s") && !/[sxz]s$/.test(answer);
    case "plural_al": return answer.endsWith("aux") && !answer.endsWith("eaux");
    case "plural_x": return answer.endsWith("x");
    case "plural_extra": return !answer.endsWith("s");
    case "fem_e": return answer.endsWith("e");
    case "off1": case "off10": return q.skill!=="mental10";
    default: return true;
  }
}

// Faire varier à la fois la notion, la stratégie, le geste et l'exemple.
// Les tirages et les niveaux sont figés pour une reprise à l'identique.
export function chooseQuestion(state,s,seed,now=Date.now(),avoid=null){
  const id=s.queue[s.index],level=state.skills[id].level;
  const opts={tier:s.questionTier??1,turn:s.index,level,ease:!!s.questionEase,person:s.questionPerson,written:s.mode==="general",oldBank:false};
  const fixed=!variedSession(s);
  const recent=state.history.filter(e=>e.skill===id&&!e.teach).slice(-20);
  const last=state.history.slice(-3), wanted=missionDimensions(id);
  const signal=!fixed&&difficulty(recent,id,now);
  const focused=signal&&recent.at(-1)?.scaffold!==signal.code;
  const exchange=focused&&(signal.code==="carry"||signal.code.startsWith("borrow")||BRIDGE.includes(signal.code));
  if(s.workshop && Object.hasOwn(stations,id)){
    const table=wishOf(state,s)?.table;
    const seen=new Set(recent.map(e=>e.fingerprint));
    // Éviter de refaire la même commande, même avec un autre fruit sur les plateaux.
    let best;
    for(let n=0;n<24;n++){
      const candidate=(seed+n*7919)>>>0;
      const q=workshopQuestion(id,candidate,{...opts,table});
      const repeated=recent.slice(-4).reverse().findIndex(e=>e.expected===q.answer);
      const cost=(seen.has(q.fingerprint)?10:0)+(repeated<0?0:4-repeated);
      if(!best||cost<best.cost)best={seed:candidate,cost};
      if(!cost)break;
    }
    Object.assign(s,{questionTier:opts.tier,questionLevel:level,questionSeed:best.seed,questionVariant:"atelier"});
    if(table)s.questionTable=table;
    if(exchange && ["add_carry","sub_borrow"].includes(id)){
      s.questionGuided=true;s.questionHelp=signal.code;
    }
    return;
  }
  if(exchange&&["addition","subtract"].includes(id))opts.tier=repairTier(state.history,id,signal,now);
  const classic=()=>selectExercise(id,seed,level,s.index,state.history,opts.ease,opts.tier,opts);
  if(fixed){
    s.questionSeed=classic().seed;
    return;
  }
  s.questionLevel=level;
  const rejected=new Set(recent.map(e=>e.fingerprint));
  const recentFacts=new Set(recent.map(e=>fact(e.prompt)).filter(Boolean));
  if(avoid)rejected.add(avoid.fingerprint);
  const scores=new Map();
  const dimensions=recent.filter(solo).slice(-7).map(e=>e.dimension);
  const preferred=id==="duration"?"until":mathsFormats[id]?.[0];
  const seen=new Set();
  let best;
  const consider=(q,n,turn)=>{
    // Un échauffement reste court, avec une seule réponse par défi.
    if(s.mode==="daily"&&id!=="sentence"&&!["choice","input"].includes(q?.type))return;
    if(wish?.table&&q&&!inTable(q,wish.table)||forms&&q&&!forms.includes(formOf(q.type)))return;
    if(!q||!q.answer||!q.fingerprint||q.fingerprint.length>=500||seen.has(q.fingerprint+"|"+q.type))return;
    seen.add(q.fingerprint+"|"+q.type);
    const format=trace(q).format;
    let score=0;
    const repeat=rejected.has(q.fingerprint);
    if(repeat)score-=150;
    if(q.fingerprint===avoid?.fingerprint)score-=500;
    if(format===avoid?.format||format===avoid?.variant)score-=400;
    if(avoid?.type===q.type)score-=45;
    if(recentFacts.has(fact(q.prompt)))score-=23;
    if(recent.at(-1)?.expected===q.answer)score-=6;
    if(!scores.has(format)){
      const gap=recent.slice(-7).reverse().findIndex(e=>e.format===format);
      scores.set(format,gap<0?14:-Math.max(0,32-6*gap));
    }
    score+=scores.get(format);
    if(last.at(-1)?.format===format)score-=10;
    if(last.at(-1)?.gesture===q.type)score-=last.at(-2)?.gesture===q.type?55:11;
    if(recent.slice(-2).some(e=>e.prompt&&pattern(e)===pattern(q)))score-=18;
    if(wanted.includes(q.dimension)&&!dimensions.includes(q.dimension))score+=16;
    const guided=focused&&(!preferred||q.variant===preferred)&&appliesTo(q,signal);
    if(guided)score+=exchange?250:85;
    if(opts.ease&&q.type==="choice")score+=8;
    if(s.mode==="daily"&&q.prompt.length>95)score-=30;
    if(!recent.length&&!q.variant&&s.mode==="discovery"&&turn===s.index)score+=60;
    if(!best||score>best.score)best={score,turn,seed:n,variant:q.variant||"classic",guided};
  };
  // Pour la phrase en désordre, garder la version historique seulement en reprise.
  // Pour les tout petits calculs de reprise, garder le matériel de la banque initiale.
  // Une mission du programme peut fixer la table et les façons de répondre.
  const wish=wishOf(state,s), turns=wish?.table?60:12;
  let forms=wish?.forms;
  const small=!wish&&!avoid&&opts.ease&&!focused&&opts.tier===0&&["addition","subtract"].includes(id);
  const list=small?[]:formats[id]||[];
  const normal=id==="sentence"&&list.length?[]:["classic"];
  const pool=[...normal,...list];
  const search=()=>{for(let i=0;i<pool.length;i++){
    const variant=pool[(i+(seed%pool.length))%pool.length];
    for(let j=0;j<turns;j++){
      const n=(seed+Math.imul(104729,j)+Math.imul(90863,i))>>>0;
      const turn=variant==="classic"?(s.index+j%3):s.index;
      const q=rebuild(id,n,{...opts,turn},variant);
      if(variant!=="classic"&&!q.variant)continue;
      consider(q,n,turn);
    }
  }};
  search();
  // Aucun exemple avec ces façons de répondre : la notion et la table passent avant.
  if(!best&&forms){forms=null;search()}
  if(!best){s.questionSeed=classic().seed;s.questionVariant="classic";return}
  Object.assign(s,{questionTier:opts.tier,questionTurn:best.turn,questionSeed:best.seed,questionVariant:best.variant});
  if(best.guided){
    s.questionGuided=true;s.questionHelp=signal.code;
  }
}

// La stratégie proposée est un indice, jamais une réussite autonome.
export function supportAdvice(state,s){
  if(!s.questionGuided)return "";
  const history=state.history.filter(e=>e.skill===s.queue[s.index]&&!e.probe&&!e.assessment&&!e.teach&&!e.correct&&!e.skip&&!e.assisted);
  const signal=history.slice(-6).reverse().map(slipOf).find(e=>e?.code===s.questionHelp);
  return signal?.tip||"Prends ton temps. Tu peux demander un indice.";
}
