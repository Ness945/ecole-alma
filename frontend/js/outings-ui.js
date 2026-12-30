import { shops, trips, boards, trails, trailStep, produce, stampIds } from "./outings.js";
import { islands } from "./islands.js";
import { itemOf, owns, wallet, world, buy, wear } from "./world-data.js";
import { thumb, drawThumb, portrait, lookOf } from "./world-view.js";

const labels={orangeFish:"Poisson doré",blueFish:"Poisson bleu",pinkFish:"Poisson rose",pomme:"Pomme rouge",verte:"Pomme verte",pain:"Pain",muffin:"Gâteau",miel:"Miel",soleil:"Fleur jaune",pivoine:"Fleur rose",lilas:"Fleur violette",etoile:"Étoile"};
const label=id=>labels[id]||itemOf(id)?.name||id;
const icon=id=>{
  const i=produce.indexOf(id);
  if(i>=0)return `<span class="ot-sprite" style="background-position:${i*10}% center" role="img" aria-label="${label(id)}"></span>`;
  return `<canvas width="170" height="170" data-thumb="${id}" aria-label="${label(id)}"></canvas>`;
};
const pick=n=>Math.floor(Math.random()*n);
function mixed(list){
  const copy=list.slice();
  for(let i=copy.length-1;i>0;i--){const j=pick(i+1);[copy[i],copy[j]]=[copy[j],copy[i]]}
  return copy;
}

export function outing({root,state,scene,close,walk,travel,install,save,ring,motion},page,arg){
  const w=world(state),has=id=>w.stamps?.includes(id),count=()=>w.stamps?.length||0;
  let actions=[],home,challenge,stamp,medal;
  function btn(html,fn,cls="",attrs=""){
    return `<button class="${cls}" data-ot="${actions.push(fn)-1}" ${attrs}>${html}</button>`;
  }
  function frame(name,content,back){
    actions=[];
    root.classList.add("outing");root.hidden=false;
    root.setAttribute("aria-label",name);
    root.innerHTML=`<header>${back?btn("‹",back,"","aria-label='Retour'"):""}<h2>${name}</h2>${btn("×",close,"","aria-label='Fermer'")}</header>
      ${content()}<div role="status" class="ot-feedback"></div>`;
    root.scrollTop=0;
    for(const c of root.querySelectorAll("[data-thumb]")){
      const id=c.dataset.thumb,it=itemOf(id);
      if(["tenue","chapeau"].includes(it?.tab)){
        const outfit=it.tab==="tenue";
        portrait(c,{...lookOf(state),...(outfit?{outfit:id,hat:""}:{hat:id})},outfit);
      }else thumb(c,(g,W,H)=>drawThumb(g,it?.art||id,W,H));
    }
  }
  const msg=s=>{root.querySelector(".ot-feedback").textContent=s};
  root.onclick=e=>{
    const button=e.target.closest("[data-ot]");
    if(button&&root.contains(button))actions[+button.dataset.ot]?.(button);
  };
  function album(){
    frame("Mon passeport",()=>`<p>${count()} tampons sur ${stampIds.length} · Choisis ta prochaine sortie.</p>`+
      [["rue","Rue des boutiques",shops.map(s=>[s.name,s.art])],...Object.keys(trips).map(k=>[k,islands[k].name,trips[k]])].map(([key,name,list])=>
        `<h3>${name}</h3><div class="ot-row">${list.map(([n,art],i)=>btn(icon(art)+(has(key==="rue"?"shop"+i:key+"-"+i)?"✓":""),()=>travel(key,i),"ot-seal",`aria-label="${n}" title="${n}"`)).join("")}</div>`).join(""));
  }
  function win(){
    const first=!has(stamp);
    if(first){(w.stamps??=[]).push(stamp);save()}
    ring();
    frame(first?"Un nouveau tampon !":"Bravo !",()=>`<div class="ot-medal">${icon(medal)}</div><h3>${titleOfGame}</h3><p>Mon passeport · ${count()} / ${stampIds.length}</p>
      <div class="ot-row">${btn("Rejouer",challenge)}${btn("Passeport",album)}${btn("Continuer",home,"primary")}</div>`);
  }
  let titleOfGame;
  function directory(){
    frame("Rue des boutiques",()=>`<p>Choisis une boutique pour y aller à pied.</p><div class="ot-grid">${shops.map(s=>btn(icon(s.art)+s.name+(has("shop"+s.index)?" ✓":""),()=>walk(s.index))).join("")}${btn("Mon passeport · "+count()+"/19",album,"primary")}</div>`);
  }
  function shop(index){
    const s=shops[index];
    home=()=>shop(index);stamp="shop"+index;medal=s.art;titleOfGame=s.task;
    challenge=()=>order(s);
    frame(s.name,()=>`<div class="ot-shop" style="background-position:${(s.x-1.8)/22.4*100}% 43%"></div>
      <div class="ot-row">${btn(s.task+(has(stamp)?" ✓":"")+" · Gratuit",challenge,"primary")}<strong>${wallet(state)} pièces</strong></div>
      <div class="ot-grid">${s.shelf.map(id=>btn(icon(id)+`<b>${label(id)}</b><small>${owns(state,id)?"À moi":itemOf(id).price+" pièces"}</small>`,()=>offer(id))).join("")}</div>`,directory);
  }
  function offer(id){
    const it=itemOf(id),mine=owns(state,id),left=wallet(state)-it.price;
    const clothes=["tenue","chapeau"].includes(it.tab),worn=[w.wear.hat,w.wear.outfit].includes(id);
    const where=islands[it.tab]?.name??(it.tab==="in"?"Ma maison":"Mon jardin");
    frame(it.name,()=>`<div class="ot-big">${icon(id)}</div><p>${mine?"Cet objet est à toi.":left<0?"Il te manque "+(-left)+" pièce(s).":"Tu as "+wallet(state)+" pièces. Après cet achat, il t’en restera "+left+"."}</p>
      <div class="ot-row">${btn("Retour",home)}${mine?(clothes?btn(worn?"Déjà porté":"Porter",()=>{if(!worn&&wear(state,id)){save();close()}},"primary",worn?"disabled":""):btn("Installer · "+where,()=>install(id),"primary")):
        left>=0?btn("Acheter · "+it.price+" pièces",()=>{if(buy(state,id)){save();ring();offer(id)}},"primary"):""}</div>`,home);
  }
  function order(s){
    const goods=mixed(s.goods),task=s.task;
    if(s.index===3||s.index===5){
      const change=s.index===3,prices=[1+pick(4),1+pick(4)],sum=prices[0]+prices[1],goal=change?10-sum:sum;
      let total=0;
      const draw=()=>frame(task,()=>`<div class="ot-row">${prices.map((p,i)=>`<div>${icon(goods[i])}${p} €</div>`).join("<b>+</b>")}</div>
        <p>${change?"On te donne 10 €. Combien dois-tu rendre ?":"Combien coûtent ces deux objets ensemble ?"}<br>Mon essai · <b>${total} €</b></p>
        <div class="ot-row">${[1,2,5].map(n=>btn(n+" €",()=>{total+=n;draw()},"ot-coin")).join("")}</div>
        <div class="ot-row">${btn("Recommencer",()=>{total=0;draw()})}${btn("Valider",()=>total===goal?win():msg(total<goal?"Ajoute encore des pièces.":"C’est trop. Essaie avec moins de pièces."),"primary")}</div>`,home);
      draw();return;
    }
    const pattern=s.index===0||s.index===4;
    const line=pattern?(s.index===0?[0,1,2,0,1,2,0,1,2]:[0,0,1,0,0,1,0,0,1]):[...Array(3+pick(3))].map(()=>pick(3));
    const sequence=line.map(i=>goods[i]);
    if(pattern||s.index===6)return repeat(task,sequence,goods,pattern?6:0);
    const need=[1+pick(3),1+pick(2),1+pick(3)],basket=[0,0,0];
    const draw=()=>frame(task,()=>`<p>Prépare exactement cette commande.</p><div class="ot-row">${goods.map((id,i)=>`<div>${icon(id)}× ${need[i]}</div>`).join("")}</div>
       <div class="ot-grid">${goods.map((id,i)=>btn(icon(id)+"Ajouter · "+basket[i],()=>{basket[i]++;draw()})).join("")}</div>
       <div class="ot-row">${btn("Vider",()=>{basket.fill(0);draw()})}${btn("Livrer",()=>{const i=need.findIndex((n,i)=>n!==basket[i]);if(i<0)win();else msg(label(goods[i])+(basket[i]<need[i]?" · Il en manque.":" · Il y en a trop."))},"primary")}</div>`,home);
    draw();
  }
  function repeat(name,line,goods,start=0,hidden=false){
    let step=start,peek=hidden;
    function draw(){
      frame(name,()=>`<p>${start?"Continue la suite.":peek?"Observe bien cet ordre.":"Retrouve les objets dans le bon ordre."}</p>
        <div class="ot-row ot-line">${line.map((id,i)=>i<step||peek||(!hidden&&!start)?`<span class="${i<step?"ot-ok":""}">${icon(id)}</span>`:"<b>?</b>").join("")}</div>
        ${peek?btn("Je suis prête",()=>{peek=false;draw()},"primary"):`<div class="ot-grid">${mixed(goods).map(id=>btn(icon(id)+label(id),()=>{if(id!==line[step])return msg("Essaie encore.");if(++step===line.length)return win();draw()})).join("")}</div>`}
        ${hidden&&!peek?btn("Revoir",()=>{peek=true;draw()}):""}`,home);
    }
    draw();
  }
  function islandMenu(){
    frame(islands[scene].name,()=>`<p>Trois aventures gratuites à découvrir.</p><div class="ot-grid">${trips[scene].map(([n,art],i)=>btn(icon(art)+n+(has(scene+"-"+i)?" ✓":""),()=>game(i))).join("")}</div>${btn("Mon passeport · "+count()+"/19",album,"primary")}`);
  }
  function game(index){
    const [name,art,type]=trips[scene][index];
    titleOfGame=name;medal=art;stamp=scene+"-"+index;home=islandMenu;challenge=()=>game(index);
    if(type==="route")return route(name);
    if(type==="build")return build(name);
    if(type==="fish"||type==="serve"||type==="pick")return catchGame(name,type);
    const goods=type==="color"?["soleil","pivoine","lilas"]:scene==="grove"?["owl","acorn","snail"]:["planet","moon","rocket"];
    const line=type==="color"?Array(9).fill(0).map((_,i)=>goods[[0,1,1][i%3]]):[...mixed(goods),goods[pick(3)],goods[pick(3)]];
    repeat(name,line,goods,type==="color"?6:0,type==="echo");
  }
  function route(name){
    const [vehicle,item,wall,goal,hint]=trails[scene],board=boards[pick(boards.length)];
    let at=20,got=new Set();
    function move(to){
      if(!trailStep(board,at,to))return msg("Choisis une case voisine éclairée.");
      at=to;
      if(board.join("")[to]==="*")got.add(to);
      if(to===4&&got.size===3)return win();
      draw();
      if(to===4)msg("Il reste des objets à ramasser.");
    }
    const draw=()=>frame(name,()=>`<p>${hint} <b>${got.size} / 3</b></p>
      <div class="ot-board ${scene}">${[...board.join("")].map((cell,i)=>{
        const id=i===at?vehicle:i===4?goal:cell==="#"?wall:cell==="*"&&!got.has(i)?item:null;
        return btn(id?icon(id):got.has(i)?"✓":"",()=>move(i),trailStep(board,at,i)?"ot-near":"",`aria-label="Case ${i+1} ${id?label(id):""}" data-cell="${i}"`);
      }).join("")}</div><small>Avance d’une case à la fois.</small>`,home);
    draw();
  }
  function catchGame(name,type){
    const tree=type==="pick",goods=tree?["pomme","verte"]:produce.slice(0,3);
    const targets=tree?Array(5).fill("pomme"):[...mixed(goods),...mixed(goods)];
    let step=0;
    const pool=tree?mixed([...targets,"verte","verte","verte","verte"]):mixed([...goods,...goods]);
    const used=new Set();
    function draw(){
      const target=targets[step];
      frame(name,()=>`<div class="ot-row">${type==="serve"?icon("penguin"):tree?icon("oak"):icon("boat")}<strong>${tree?"Cueille les pommes rouges":type==="serve"?"Le manchot voudrait":"Attrape puis relâche"}<br>${step} / ${targets.length}</strong>${icon(target)}</div>
        <div class="ot-pool ${tree?"orchard":""} ${motion&&!tree?"swim":""}">${pool.map((id,i)=>used.has(i)?"<span>✓</span>":btn(icon(id),b=>{
          if(id!==target)return msg(tree?"Laisse mûrir la pomme verte.":"Cherche un poisson de la même couleur.");
          used.add(i);step++;
          if(step===targets.length)return win();
          draw();
        },"",`aria-label="${label(id)}"`)).join("")}</div>`,home);
    }
    draw();
  }
  function build(name){
    const snow=scene==="frost",parts=snow?["Grande boule","Boule moyenne","Petite boule","Visage","Bonnet"]:["Remparts","Tours","Créneaux","Porte","Drapeaux"];
    let step=0,color=0;
    const options=mixed(parts);
    function draw(){
      const accent=["#db5259","#307fa8","#9658b9"][color];
      const shapes=snow?[
        '<circle cx="160" cy="158" r="44"/>','<circle cx="160" cy="104" r="34"/>','<circle cx="160" cy="57" r="28"/>',
        '<g fill="#403246"><circle cx="150" cy="53" r="3"/><circle cx="170" cy="53" r="3"/><path fill="#ed8736" d="M159 58l22 4-22 4Z"/><circle cx="160" cy="118" r="4"/><circle cx="160" cy="140" r="4"/></g>',
        `<g fill="${accent}"><path d="M130 42q25-57 60 0Z"/><rect x="126" y="36" width="68" height="12" rx="6"/><rect x="131" y="77" width="58" height="13" rx="6"/><rect x="165" y="79" width="12" height="35" rx="6"/></g>`
      ]:[
        '<rect x="80" y="105" width="160" height="78" rx="8"/>',
        '<rect x="55" y="66" width="55" height="125" rx="9"/><rect x="210" y="66" width="55" height="125" rx="9"/>',
        [55,76,97,210,231,252].map(x=>`<rect x="${x}" y="52" width="14" height="24" rx="3"/>`).join(""),
        '<path fill="#995d3a" d="M137 182v-35a23 23 0 0 1 46 0v35Z"/>',
        [82,237].map(x=>`<path stroke="#885738" stroke-width="4" d="M${x} 60V11"/><path fill="${accent}" d="M${x} 11l38 10-38 10Z"/>`).join("")
      ];
      frame(name,()=>`<div class="ot-build ${scene}"><svg viewBox="0 0 320 210"><defs><linearGradient id="sand"><stop stop-color="${snow?"white":"#ffe9ae"}"/><stop offset="1" stop-color="${snow?"#aed6eb":"#e7a652"}"/></linearGradient></defs>
        <ellipse cx="160" cy="184" rx="126" ry="17" fill="#60453235"/><g fill="url(#sand)" stroke="${snow?"#95bcdb":"#c88a50"}" stroke-width="1.5">${shapes.slice(0,step).join("")}</g></svg></div>
        <p>${step===5?"Choisis ta couleur préférée.":"Ajoute cette partie · "+parts[step]}</p><div class="ot-row">${step===5?
          ["Rouge","Bleu","Violet"].map((n,i)=>btn(n,()=>{color=i;draw()},i===color?"ot-ok":"")).join("")+btn("Terminer",win,"primary"):
          options.filter(p=>parts.indexOf(p)>=step).map(p=>btn(p,()=>{if(parts[step]!==p)return msg("Regarde le mot au-dessus.");step++;draw()})).join("")}</div>`,home);
    }
    draw();
  }
  if(page==="shop")shop(arg);
  else if(page==="directory")directory();
  else if(page==="game")game(arg);
  else if(page==="album")album();
  else islandMenu();
}

