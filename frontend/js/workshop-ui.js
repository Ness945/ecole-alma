import { ports, stations, stationFor, portOf, cargoOf, moveCargo, cargoValue, workshopQuestion } from "./workshops.js";
import { ATLAS } from "./extra-atlas.js";
import { produce } from "./outings.js";
import { art } from "./day-ui.js";
import { missions, labelOf } from "./program.js";
import { tierFor } from "./evaluation.js";
import { check } from "./exercises.js";

const esc=x=>String(x).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const times=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join("");
function object(name){
  if(produce.includes(name))return `<span aria-hidden="true" class="ot-sprite" style="background-position:${produce.indexOf(name)*10}% center"></span>`;
  if(!Object.hasOwn(ATLAS,name))return art(name);
  const [x,y,w,h]=ATLAS[name];
  return `<svg aria-hidden="true" viewBox="${x} ${y} ${w} ${h}"><image href="./assets/world/collection.webp" width="1536" height="2206"/></svg>`;
}
function banner(port,title,picture){
  return `<div class="atelier-banner" style="--ink:${port.color};background-image:url('./assets/world/${port.scene}.webp')">
    ${art(port.who)}<div><small>${port.name}</small><strong>${title}</strong></div>${art(picture)}</div>`;
}
export function sceneHeader(q){
  const s=stations[q.skill];
  return banner(ports[s.place],s.title,s.art);
}
export function delivered(q){
  const s=stations[q.skill];
  const msg={
    share:"Les bateaux peuvent quitter le port !",clock:"Le train peut partir !",
    post:"Le courrier est arrivé à bon port !",line:q.board.spell?"La lettre est prête !":q.board.icon==="sled"?"Les luges sont prêtes !":"Les fanions sont en place !",
    stock:q.board.hiddenTotal?"La fusée décolle !":q.board.unit?"La caisse est juste !":s.place==="lagoon"?"Le panier est prêt !":"La commande est prête !",
    label:s.place==="grove"?"Rose a trouvé son étiquette !":s.place==="sky"?"Le journal de bord est à jour !":"La luge peut partir !"
  }[q.board.mode];
  return `<span class="atelier-win">${art(s.art)}<strong>${msg}</strong></span>`;
}
function dial(value){
  const [h,m]=value.split(" h ").map(Number);
  const hand=(angle,size,width,color)=>`<path stroke="${color}" stroke-width="${width}" d="M0 5V-${size}" transform="rotate(${angle})"/>`;
  return `<svg class="atelier-dial" role="img" aria-label="Horloge réglée sur ${value}" viewBox="-80 -80 160 160">
    <circle r="75" fill="#ffefc0" stroke="#925335" stroke-width="5"/><circle r="67" fill="#fffdf3" stroke="#cc905b" stroke-width="2"/>
    ${times(60,i=>`<path d="M0 -65v${i%5?2:5}" stroke="#a67754" transform="rotate(${6*i})"/>`)}
    ${times(12,i=>`<text x="${51*Math.sin(i*Math.PI/6)}" y="${5-51*Math.cos(i*Math.PI/6)}" font-weight="800" text-anchor="middle" fill="#443342" font-size="15">${i||12}</text>`)}
    <g stroke-linecap="round">${hand(30*h+m/2,32,7,"#285084")}${hand(6*m,49,4,"#ba4135")}</g><circle r="5" fill="#eab651" stroke="#754739"/></svg>`;
}
function stock(b,c,value,tap){
  const n=Number(value),good=object(b.icon);
  let view="";
  if(b.trays){
    const overflow=n-b.trays*b.each;
    view=`<div class="atelier-trays">${times(b.trays,i=>`<span class="atelier-tray" style="--cols:${Math.min(b.each,5)}">${times(b.each,j=>`<i>${i*b.each+j<n?good:""}</i>`)}</span>`)}
      ${overflow>0?`<b>+ ${overflow} en réserve</b>`:""}</div>`;
  }else if(b.unit){
    view=`<div class="atelier-price">${good}<span>Prix <b>${b.tag}</b></span><span>Reçu <b>${b.paid}</b></span></div>`;
  }else if(b.receipt)view=`<div class="atelier-price">${good}${b.receipt.join(" ")}</div>`;
  const packs=b.units.map((unit,i)=>{
    const count=c.filter(k=>k===i).length;
    const token=b.unit?`<span class="atelier-coin">${unit} ${b.unit}</span>`:`${good} <b>+ ${unit}</b>`;
    return tap(i,`${token}<small>× ${count}</small>`,"atelier-pack");
  }).join("");
  return `${view}<div class="atelier-line">${packs}</div><div class="atelier-sum" role="status">${b.hiddenTotal?"Compte les étoiles de tes capsules":(b.unit?"À rendre":"Ta préparation")+" · "+value+" "+(b.unit||"")}</div>`;
}
export function fieldBoard(q,raw,disabled=false){
  const b=q.board, c=cargoOf(q,raw), value=cargoValue(q,c), color=ports[stations[q.skill].place].color;
  const tap=(k,text,cls="",attrs="")=>`<button type="button" class="${cls}" data-action="field-move" data-k="${k}" ${attrs} ${disabled?"disabled":""}>${text}</button>`;
  let body="",send="Valider";
  switch(b.mode){
    case "stock":
      body=stock(b,c,value,tap);
      send=b.unit?"Rendre":b.hiddenTotal?"Décoller":b.trays?"Servir":"Valider";
      break;
    case "share":
      body=`<div class="atelier-line atelier-boats">${times(b.baskets,i=>{
        const count=c.filter(k=>k===i).length;
        return tap(i,`${art("boat")}<span>${times(count,()=>"<i></i>")}</span>${count}`,"",`aria-label="Bateau ${i+1}, ${count} perles"`);
      })}</div><div class="atelier-sum" role="status">${b.total-c.length?`Encore ${b.total-c.length} à distribuer`:value?"Tous les bateaux sont prêts !":"Vérifie le partage."}</div>`;
      send="Embarquer";
      break;
    case "clock":
      body=`<div class="atelier-station">${dial(value)}<div>${["Heures","Minutes"].map((name,i)=>`<div class="atelier-line">${tap(i*2,"−","",`aria-label="Reculer les ${name}"`)}<b>${name}</b>${tap(i*2+1,"+","",`aria-label="Avancer les ${name}"`)}</div>`).join("")}</div></div>`;
      send="Départ";
      break;
    default:{
      const line=b.mode==="line";
      const tiles=b.tiles.map((t,i)=>tap(i,`${object(b.icon)}${esc(t)}`,"atelier-tile",`aria-pressed="${c.includes(i)}"`)).join("");
      const result=c.map(i=>esc(b.tiles[i])).join(b.spell?"":" ");
      const guide=b.spell?"Touche les lettres du prénom":line?"Touche les étiquettes dans l’ordre":b.mode==="post"?"À quel bateau va le courrier ?":b.icon==="sled"?"Choisis une luge":"Choisis une étiquette";
      body=`<div class="atelier-result" role="status">${result||guide}</div><div class="atelier-line">${tiles}</div>`;
      send=b.spell||b.mode==="post"?"Envoyer":line?"Accrocher":"Valider";
    }
  }
  return `<div class="atelier-board" style="--accent:${color}">${body}
    ${disabled?"":`<div class="atelier-line atelier-foot">${tap(-1,"↶ Annuler","",!c.length?"disabled":"")}${tap(-2,"Effacer","",!c.length?"disabled":"")}
      <button class="primary" data-action="field-check" ${!value||b.mode==="share"&&c.length!==b.total?"disabled":""}>${send} ✓</button></div>
      ${c.length===60?"Plateau plein. Annule un geste ou efface pour recommencer.":""}`}</div>`;
}
export function updateBoard(root,q,c,button){
  const focus=document.activeElement===button;
  root.querySelector(".atelier-board").outerHTML=fieldBoard(q,c);
  if(focus)root.querySelector(`.atelier-board [data-k="${Number(button.dataset.k)}"]`)?.focus({preventScroll:true});
}

// Les essais libres restent dans la carte du monde. Seul start() ouvre une mission suivie.
export function openWorkshop({root,state,scene,focus,close,listen,start}){
  const place=portOf(scene),port=ports[place];
  const available=Object.keys(stations).filter(id=>stations[id].place===place && state.skills[id]?.status!=="not_seen");
  let local=available.filter(id=>stations[id]===stations[focus]);
  if(!local.length)local=available;
  const jobs=missions(state).filter(i=>stationFor(i)?.place===place&&!i.done);
  const btn=(action,text,id="",cls="")=>`<button class="${cls}" data-ws="${action}" data-id="${esc(id)}">${text}</button>`;
  const top=()=>`<div class="atelier-nav">${q?btn("back","← Ateliers"):"<b>Les ateliers</b>"}${btn("close","Fermer ×")}</div>`;
  const label=id=>esc(labelOf({skill:id}));
  let q=null,c=[],done=false,hint=false,miss=false,seed=crypto.getRandomValues(new Uint32Array(1))[0];
  function menu(){
    q=null;
    const groups=new Map();
    for(const id of local){
      const {title}=stations[id];
      if(!groups.has(title))groups.set(title,[]);
      groups.get(title).push(id);
    }
    const cards=[...groups].map(([title,ids])=>`<section>${art(stations[ids[0]].art)}<div><strong>${title}</strong><div class="atelier-line">${ids.map(id=>btn("play",label(id),id)).join("")}</div></div></section>`);
    root.innerHTML=top()+banner(port,"Un coup de main ?",port.art)+
      (jobs.length?`<h3>Tes missions du jour</h3><div class="atelier-line">${jobs.map(i=>btn("start",esc(labelOf(i))+` · ${i.count}/${i.total} →`,i.id,"primary")).join("")}</div>`:"")+
      `<h3>${cards.length?"Essais libres · sans note":"Les ateliers sont au repos."}</h3><div class="atelier-list">${cards.join("")}</div>${local!==available?btn("all","Tous les ateliers du lieu"):""}`;
    root.scrollTop=0;
  }
  function draw(){
    const message=done?`${delivered(q)} ${esc(q.why)}`:miss?"Pas encore. Modifie ta préparation ou regarde l’indice.":"";
    root.innerHTML=top()+sceneHeader(q)+`<div class="atelier-question">${q.passage?`<p>${esc(q.passage)}</p>`:""}<strong>${esc(q.prompt)}</strong></div>
      ${fieldBoard(q,c,done)}<div role="status" class="atelier-help">${[message,hint&&!done?esc(q.hint):""].filter(Boolean).join(" ")}</div>
      <div class="atelier-line">${done?btn("more","Encore un défi →","","primary"):btn("hint","Un indice")+btn("listen","Écouter")+(miss?btn("show","Voir la solution"):"")}</div>`;
  }
  function play(id){
    if(!local.includes(id))return;
    const last=q;
    for(let n=0;n<12;n++){
      seed=(seed+7919)>>>0;
      q=workshopQuestion(id,seed,{tier:tierFor(state,id)});
      if(last?.answer!==q.answer)break;
    }
    c=[];done=hint=miss=false;draw();root.scrollTop=0;
  }
  root.classList.add("outing","workshop-card");
  root.setAttribute("aria-label",port.name+" · Ateliers");
  root.hidden=false;
  root.onclick=e=>{
    e.stopPropagation();
    const el=e.target.closest("button");
    if(!el||el.disabled)return;
    const {ws,id,action,k}=el.dataset;
    if(ws==="close")return close();
    if(ws==="all"){local=available;return menu()}
    if(ws==="back")return menu();
    if(ws==="start"&&jobs.some(i=>i.id===id))return start(id);
    if(ws==="play")return play(id);
    if(!q)return;
    if(ws==="more")return play(q.skill);
    if(done)return;
    if(ws==="listen")return listen([q.passage,q.prompt,hint?q.hint:""].filter(Boolean).join(" "));
    if(action==="field-move"){
      if(miss)root.querySelector(".atelier-help").textContent=hint?q.hint:"";
      c=moveCargo(q,c,Number(k));
      return updateBoard(root,q,c,el);
    }
    if(ws==="hint")hint=true;
    if(ws==="show"&&miss){
      root.querySelector(".atelier-help").textContent=`La réponse est « ${q.answer} ». ${q.why} Essaie de la refaire.`;
      return;
    }
    if(action==="field-check"){
      done=check(q,cargoValue(q,c));miss=!done;
    }
    draw();
    root.querySelector(".atelier-help").scrollIntoView({block:"nearest"});
  };
  menu();
  root.querySelector("button").focus({preventScroll:true});
}
