import { cases, investigation, newCase, solved } from "./cases-data.js";
import { ATLAS } from "./extra-atlas.js";

// La page ouverte est locale. Le livre et chaque réponse en cours sont dans la sauvegarde.
let active = "";
const progress = g => g ? Math.min(5,g.step + Number(g.found)) : 0;
const closed = state => cases.filter(c=>solved(state.cases?.[c.id]));
const unclosed = state => cases.filter(c=>state.cases?.[c.id]?.step < 5);
const control = (label,cmd,index="",cls="",more="") =>
  `<button data-action="cases" data-case-cmd="${cmd}" data-case-index="${index}" class="${cls}" ${more}>${label}</button>`;
const letters = ["A","B","C","D","E"];
const art = name => {
  const [x,y,w,h]=ATLAS[name];
  return `<svg class="case-object" viewBox="${x} ${y} ${w} ${h}" aria-hidden="true"><image href="./assets/world/collection.webp" width="1536" height="2206"/></svg>`;
};
const scene = c => `<span aria-hidden="true" class="case-scene" style="background-image:url(./assets/world/${c.scene}.webp)">${art(c.art)}</span>`;

export function caseSummary(state){
  const n=closed(state).length, total=cases.reduce((sum,c)=>sum+(solved(state.cases?.[c.id])?5:progress(state.cases?.[c.id])),0);
  return `${n} sur ${cases.length} enquêtes résolues · ${total} étapes sur ${cases.length*5} terminées`;
}
export function caseCard(state){
  const n=closed(state).length,paused=unclosed(state).length;
  return `<button class="play-card case-card" data-action="cases">${art("chest")}<strong>Les enquêtes de Luna</strong><small>${paused?"Reprendre une enquête":n?n+" / "+cases.length+" mystères résolus":"4 indices et un mystère à résoudre"}</small></button>`;
}
function book(state){
  const card=c=>{
    const g=state.cases?.[c.id], finished=g?.step===5;
    const label=finished?"✓ Relire la fin":g?"Reprendre · "+progress(g)+" / 5":"Commencer →";
    return control(`${scene(c)}<span class="case-info"><small>${c.place}</small><strong>${c.title}</strong><span>${label}</span></span>`,"open",c.id,"case-cover");
  };
  const group=(title,list)=>list.length?`<h2>${title}</h2><div class="case-covers">${list.map(card).join("")}</div>`:"";
  return `<div class="case-intro"><img src="./assets/luna.png" alt=""><p>Quatre indices, puis une énigme. Tu peux faire une pause après chaque épisode.</p><strong>${closed(state).length} / ${cases.length} résolues</strong></div>
    ${group("En cours",unclosed(state))}${group("À découvrir",cases.filter(c=>!state.cases?.[c.id]))}
    ${group("Mes enquêtes résolues",cases.filter(c=>state.cases?.[c.id]?.step===5))}
    <button class="quiet" data-action="missions">Retour à J’apprends</button>`;
}

function diagram(q){
  if(q.grid)return `<div class="case-map">${q.grid.map(k=>`<span>${k==="Luna"?'<img src="./assets/luna.png" alt="Luna">':k}</span>`).join("")}</div>`;
  if(!q.clock)return "";
  const [h,m]=q.clock;
  const hand=(angle,size,color,width)=>`<path d="M0 0 V-${size}" transform="rotate(${angle})" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  const ticks=Array.from({length:12},(_,i)=>{
    const t=i*Math.PI/6;
    return `<text x="${Math.sin(t)*74}" y="${5-Math.cos(t)*74}" text-anchor="middle" fill="#453854" font-size="16" font-weight="800">${i||12}</text>`;
  });
  return `<svg class="case-clock" viewBox="-98 -98 196 196" role="img" aria-label="Horloge. Petite aiguille ${m?"entre "+h+" et "+(h+1):"sur le "+h}, grande aiguille sur le ${m?6:12}.">
  <circle r="91" fill="#fffdf3" stroke="#75b9bc" stroke-width="9"/>${ticks.join("")}${hand((h+m/60)*30,40,"#3d4167",8)}${hand(m*6,59,"#bb4a52",5)}<circle r="6" fill="#e1ae48"/></svg>`;
}
function entered(q,picks){
  if(q.mode==="tiles")return picks.map(i=>q.choices[i]).join("");
  return picks.join("");
}
function answer(g,q){
  if(q.mode==="choice")return `<div class="case-options">${q.choices.map((v,i)=>control(v,"choose",i)).join("")}</div>`;
  const digits=q.mode==="number", value=entered(q,g.picks);
  const keys=digits?[1,2,3,4,5,6,7,8,9,0]:q.choices;
  const canSend=digits?g.picks.length>0:g.picks.length===keys.length;
  return `<div class="case-answer">
    <div><output aria-live="polite">${value||"…"}</output>${control("⌫","undo","","",`aria-label="Effacer le dernier élément" ${value?"":"disabled"}`)}</div>
    <div class="${digits?"case-numbers":"case-options"}">${keys.map((v,i)=>control(v,"pick",digits?v:i,"",digits?g.picks.length>=3?"disabled":"":g.picks.includes(i)?"disabled":"")).join("")}</div>
    ${control("Vérifier","check","","primary",canSend?"":"disabled")}</div>`;
}
const journal = (c,count)=>count?`<div class="case-notes">${c.steps.slice(0,count).map(q=>`<span>${q.label}<b>${q.value}</b></span>`).join("")}</div>`:"";
const line=(text,cls="")=>`<p class="case-guide ${cls}" role="status">${text}</p>`;
function clue(c,g){
  const q=c.steps[g.step];
  if(g.found)return `<div class="case-win">${art(c.art)}
    <h3>Indice n° ${g.step+1} trouvé !</h3>${line(q.why)}${journal(c,g.step+1)}
    ${control(g.step===3?"Résoudre le mystère →":"Épisode suivant →","next","","primary")}</div>`;
  return `${g.step===0?`<p class="case-story">${c.story}</p>`:""}
    <h3>${q.prompt}</h3>${diagram(q)}${g.miss?line("Ce n’est pas encore ça. "+q.hint,"retry"):g.hint?line(q.hint):""}
    ${answer(g,q)}
    ${!g.hint&&!g.miss?control("Un indice de Luna","hint","","quiet"):""}
    ${g.step?`<details><summary>Mon carnet d’indices</summary>${journal(c,g.step)}</details>`:""}`;
}
function solve(c,g){
  const wrong=g.miss?c.options[g.picks[0]]:null;
  const mismatch=wrong?.findIndex((v,i)=>v!==c.steps[i].value)??-1;
  return `<h3>${c.question}</h3>
    <p>Retrouve la ligne qui correspond aux quatre indices.</p>${journal(c,4)}
    ${mismatch>=0?line("Regarde la colonne « "+c.steps[mismatch].label+" ». L’indice de Luna est « "+c.steps[mismatch].value+" ».","retry"):""}
    <div class="case-lines">${c.options.map((row,i)=>control(`<b>${letters[i]}</b>`+row.map((v,j)=>`<span class="${g.hint&&v!==c.steps[j].value?"case-diff":""}">${v}</span>`).join(""),"choose",i)).join("")}</div>
    ${!g.hint?control("Comparer les indices","hint","","quiet"):line("J’ai souligné les indices qui ne correspondent pas.")}`;
}
function ending(c,g){
  return `<div class="case-win">${art(c.art)}<h3>Mystère résolu !</h3>
    <p>Les quatre indices mènent à la réponse <strong>${letters[c.answer]}</strong>.</p>
    ${journal(c,4)}<p class="case-story">${c.ending}</p>
    <div class="case-options">${control("Mon livre","book","","primary")}${g.run<99999?control("Nouvelle version","replay"):""}</div></div>`;
}
export function casesView(state){
  const g=state.cases?.[active],c=g&&investigation(active,g.run);
  if(!c)return `<section class="cases">${book(state)}</section>`;
  const n=progress(g);
  return `<section class="cases"><div class="case-top">${control("‹ Mon livre","book","","quiet")}
    <span>${n===5?"Résolue":"Épisode "+(g.step+1)+" / 5"}</span><div class="case-progress" aria-hidden="true">${[1,2,3,4,5].map(i=>`<i class="${i<=n?"done":""}"></i>`).join("")}</div></div>
    <article class="case-page">
    <header>${scene(c)}<div><small>${c.place}</small><h2>${c.title}</h2></div><button class="quiet case-read" data-action="case-read" aria-label="Écouter la page" title="Écouter la page">🔊</button></header>
    ${g.step===5?ending(c,g):g.step===4?solve(c,g):clue(c,g)}
    </article></section>`;
}

export function caseAct(state,{caseCmd:cmd,caseIndex:key},at=Date.now()){
  if(!cmd||cmd==="book"){active="";return true}
  if(cmd==="open" && cases.some(c=>c.id===key)){
    active=key;
    (state.cases??={})[key]??=newCase(0,at);
    return true;
  }
  const g=state.cases?.[active];
  if(!g)return false;
  const c=investigation(active,g.run),i=Number(key);
  if(cmd==="replay"&&g.step===5&&g.run<99999){
    state.cases[active]=newCase(g.run+1,at);return true;
  }
  if(g.step>=5)return false;
  if(cmd==="next"&&g.found){
    Object.assign(g,{step:g.step+1,found:false,miss:false,hint:false,picks:[],at});return true;
  }
  if(g.found)return false;
  const q=c.steps[g.step];
  g.at=at;
  if(cmd==="hint"){g.hint=true;return false}
  // Garde l'indice à sa place pendant la correction pour que le clavier ne bouge pas.
  if(cmd==="undo"&&q){g.picks.pop();return false}
  if(cmd==="pick"&&Number.isInteger(i)&&i>=0){
    if((q?.mode==="number"&&i<10&&g.picks.length<3)||(q?.mode==="tiles"&&i<q.choices.length&&!g.picks.includes(i))){
      g.picks.push(i);
    }
    return false;
  }
  if(cmd==="choose"&&Number.isInteger(i)&&i>=0){
    if(g.step===4&&i<c.options.length){
      if(i===c.answer){Object.assign(g,{step:5,picks:[],miss:false,hint:false});return true}
      g.miss=true;g.picks=[i];return false;
    }
    if(q?.mode!=="choice"||i>=q.choices.length)return false;
    g.found=q.choices[i]===q.value;
  }else if(cmd==="check"&&q?.mode!=="choice"&&q&&g.picks.length){
    g.found=entered(q,g.picks)===q.value;
    if(!g.found)g.picks=[];
  }else return false;
  g.miss=!g.found;
  if(g.found)g.picks=[];
  return g.found;
}
