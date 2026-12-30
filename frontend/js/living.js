import { paints,emptyArt,canvasArt } from "./living-view.js";
import { itemOf,world } from "./world-data.js";

export const actions={
  banc:"S’asseoir",fauteuil:"S’asseoir",tabouret:"S’asseoir",pouf:"S’asseoir",lit:"Dormir",piano:"Jouer du piano",
  fish:"Nourrir les poissons",easel:"Peindre",desk:"Dessiner",cuisine:"Cuisiner",scope:"Observer les étoiles",
  swing:"Se balancer",jump:"Sauter",feeder:"Inviter les oiseaux",etagere:"Lire",radio:"Écouter ma musique",
  table:"Jouer aux paires",terrasse:"Jouer aux paires",maisonnette:"Inventer une histoire",
  tent:"Camper",tipi:"Camper",igloo:"Lire sous la neige",plante:"Arroser",pot:"Arroser",cactus:"Arroser",fontaine:"Faire un vœu",
  tapis_etoile:"Relier les étoiles",tapis:"Jouer aux paires",panier_osier:"Au dodo",panier_nuage:"Au dodo",panier_royal:"Au dodo",pelote:"Jouer à la pelote",cerceau:"Sauter dans le cerceau",tunnel:"Passer dans le tunnel",
  chest:"Retrouver les paires",tower:"Observer les étoiles"
};
const notes=["Do","Do ♯","Ré","Ré ♯","Mi","Fa","Fa ♯","Sol","Sol ♯","La","La ♯","Si","Do aigu"];
const shortcuts="awsedftgyhujk";
const tales=[
  ["La clé du pommier","Une petite clé dorée pend à une branche. Une pie dit à Alma qu’elle ouvre une maison minuscule. Où chercher ?","Dans la mousse","Près du nid","Sous une feuille, Alma ouvre la porte d’une bibliothèque de souris. Le premier livre porte son prénom !","Le nid cache une boîte à ailes. Alma enfile une paire et accompagne la pie au-dessus des nuages."],
  ["Le nuage perdu","Un nuage rose est tombé dans le jardin. Il veut retrouver le ciel. Quelle idée Alma va-t-elle essayer ?","Faire des bulles","Appeler le vent","Le nuage monte dans une bulle géante. En remerciement, il fait pleuvoir de minuscules arcs-en-ciel.","Une brise emporte le nuage. De là-haut, il dessine un grand cœur pour Alma."],
  ["La lettre de la mer","Sur la plage, Alma trouve un coquillage qui chuchote : « Aide-moi à envoyer une lettre ! » À qui la confier ?","À la tortue","À la mouette","La tortue apporte la lettre aux poissons. Ils répondent en faisant des bulles en forme de fleurs.","La mouette dépose la lettre au phare. Ce soir-là, sa lumière clignote trois fois pour dire merci."],
  ["Les pas sur la neige","Deux rangées de traces s’arrêtent devant l’igloo. Alma entend un petit bruit. Que fait-elle ?","Frapper doucement","Suivre les traces","Un ourson ouvre la porte. Il préparait du chocolat chaud pour deux. Alma s’assoit à côté de lui.","Les traces mènent à un toboggan de glace. Un petit manchot invite Alma à glisser avec lui."]
];
const dishes=[
  ["Gâteau aux fraises","cake",["Farine","Œuf","Fraises"],"Enfourner"],
  ["Compote de fraises","berry",["Fraises","Eau","Cannelle"],"Faire mijoter"],
  ["Soupe de potiron","pumpkin",["Potiron","Eau","Crème"],"Mixer"]
];
const skies=[
  ["Le cerf-volant",[[47,12],[68,35],[48,61],[27,35],[47,12],[48,61],[60,79],[78,82]]],
  ["La maison",[[26,79],[26,39],[50,11],[74,39],[74,79],[26,79],[26,39],[74,39]]],
  ["La couronne",[[22,74],[14,23],[37,48],[50,12],[64,48],[86,23],[78,74],[22,74]]],
  ["Le bateau",[[15,59],[85,59],[71,82],[29,82],[15,59],[47,59],[47,12],[76,49],[47,49]]]
];
const btn=(action,text,attr="")=>`<button data-do="${action}" ${attr}>${text}</button>`;
const mix=items=>{
  const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out;
};
export function living({id,x,y,base,view,state,root,save,tone,finish,paintThumb}){
  const a={id,x,y,base,start:view.now,noteAt:-1000,hand:0,phase:0,amplitude:.19,jump:-1000,fedAt:-10000};
  const w=()=>world(state()), $=q=>root.querySelector(q);
  const timers=new Set(), abort=new AbortController(), listen=(target,type,fn)=>target.addEventListener(type,fn,{signal:abort.signal});
  function later(fn,ms){const timer=setTimeout(()=>{timers.delete(timer);if(view.activity===a)fn()},ms);timers.add(timer)}
  function clear(){for(const timer of timers)clearTimeout(timer);timers.clear()}
  function spark(kind="etoile",height=1){view.burst(kind,x,y,base+height,12)}
  const chair=["banc","fauteuil","tabouret","pouf"].includes(id);
  const exit=chair?"Me lever":id==="lit"?"Me réveiller":id==="swing"||id==="jump"?"Descendre":"Fini";
  let handlers={},playing=false,recording=false,track=[],lastTime=0;
  a.close=()=>{clear();abort.abort();if(recording&&track.length)keep();root.classList.remove("wide-game")};
  a.step=dt=>{
    view.pad=root.offsetHeight;
    if(id==="swing"){a.phase+=dt*(2.15+a.amplitude*.43);a.amplitude=Math.max(.12,a.amplitude-dt*.043)}
  };
  function panel(title,body,events={},large=false){
    root.classList.toggle("wide-game",large);
    root.innerHTML=`<div class="life-inner"><div class="life-title"><h3>${title}</h3>${btn("end",exit,'class="primary"')}</div><div class="life-body">${body}</div></div>`;
    handlers=events;view.pad=root.offsetHeight;
    for(const c of root.querySelectorAll("canvas[data-picture]"))paintThumb(c,c.dataset.picture);
  }
  const msg=text=>{if($(".life-msg"))$(".life-msg").textContent=text};
  const call=b=>{if(!b||b.disabled)return;const op=b.dataset.do;if(op==="end")return finish();handlers[op]?.(b.dataset.value,b)};
  listen(root,"click",e=>{const b=e.target.closest("[data-do]");if(b?.dataset.do==="note"&&e.detail!==0)return;call(b)});
  listen(root,"pointerdown",e=>{const b=e.target.closest("[data-do=note]");if(b){e.preventDefault();call(b)}});
  a.key=e=>{
    if(e.key==="Escape"){finish();return}
    if(e.target.closest?.("input"))return;
    if(e.key.startsWith("Arrow")){e.preventDefault();finish();return}
    if(e.repeat)return;
    const i=shortcuts.indexOf(e.key.toLowerCase());
    if(id==="piano"&&i>=0){e.preventDefault();strike(i);return}
    if(e.code==="Space"&&!e.target.closest?.("button")){e.preventDefault();handlers.go?.()}
  };
  function story(n=0,result=0){
    a.book=chair;
    const [title,start,l,r,left,right]=tales[n];
    const options=result?btn("next","Une autre histoire")+ (chair?btn("rest","Fermer le livre"):""):btn("l",l)+btn("r",r);
    panel(title,`<p class="life-story">${result===1?left:result===2?right:start}</p><div>${options}</div>`,{l:()=>story(n,1),r:()=>story(n,2),next:()=>story((n+1)%tales.length),rest:seat});
  }
  function seat(){
    a.book=false;
    panel(id==="banc"?"Sur le banc":id==="fauteuil"?"Bien installée":id==="pouf"?"Sur mon pouf":"Sur mon tabouret",
      btn("read","Lire une histoire")+(id==="banc"?btn("friend",a.friend?"Le laisser jouer":"Inviter mon compagnon"):btn("play","Jouer aux paires")),
      {read:()=>story(),friend:()=>{a.friend=!a.friend;spark("coeur");seat()},play:()=>pairs()});
  }
  function strike(i,replay=false){
    if(playing&&!replay)return;
    if(!state().settings.sound){msg("Le son est coupé dans les réglages.");return}
    tone([261.625565*2**(i/12)],0,.115,"triangle");
    tone([523.25113*2**(i/12)],0,.022);
    a.note=i;a.noteAt=view.now;a.hand=1-a.hand;
    const key=root.querySelector(`[data-do=note][data-value="${i}"]`);
    if(key){key.classList.add("sounding");later(()=>key.classList.remove("sounding"),210)}
    if(recording){
      const now=performance.now();track.push([i,track.length?Math.min(2500,Math.round(now-lastTime)):0]);lastTime=now;
      if(track.length>=96){keep();instrument();return}
    }
    msg((recording?"● "+track.length+" / 96 · ":"")+notes[i]);
  }
  function keep(){recording=false;if(track.length){w().song=track.map(n=>[...n]);save()}}
  function replay(){
    if(!w().song||playing||recording)return;
    if(!state().settings.sound)return msg("Le son est coupé dans les réglages.");
    playing=true;instrument();let t=0;
    for(const [i,delay] of w().song){t+=delay;later(()=>strike(i,true),t)}
    later(()=>{playing=false;instrument()},t+550);
  }
  function instrument(){
    const keys=notes.map((n,i)=>{
      const black=n.includes("♯"),j=[0,1,1,2,2,3,4,4,5,5,6,6,7][i];
      return btn("note",`<span>${black?"":i===12?"Do":n}</span><small>${shortcuts[i].toUpperCase()}</small>`,`data-value="${i}" aria-label="${n}" class="${black?"sharp":"ivory"}" style="left:${j*12.5-(black?3.5:0)}%"`);
    }).join("");
    const controls=playing?btn("stop","Arrêter"):recording?btn("keep","Garder")+btn("cancel","Annuler"):(id==="piano"?btn("rec","Enregistrer"):"")+(w().song?btn("listen","Réécouter"):"");
    panel(id==="piano"?"Mon piano":"Ma radio",`${id==="piano"?'<div class="life-keys">'+keys+'</div>':""}<div class="life-controls"><span class="life-msg" role="status">${!state().settings.sound?"Son coupé dans les réglages":recording?"Joue ta musique !":playing?"Écoute…":id==="radio"&&!w().song?"Enregistre une mélodie au piano.":"À toi de jouer !"}</span>${controls}</div>`,{
      note:i=>strike(+i),rec:()=>{recording=true;track=[];instrument()},keep:()=>{keep();instrument()},cancel:()=>{recording=false;instrument()},listen:replay,stop:()=>{clear();playing=false;instrument()}
    });
  }
  function aquarium(){
    const label=()=>w().off?.fish?"Allumer":"Éteindre";
    panel("Mon aquarium",`<span class="life-msg" role="status">Une pincée pour les deux !</span>${btn("go","Nourrir")}${btn("light",label())}`,{
      go:()=>{if(view.now-a.fedAt<3600)return;
        a.fedAt=view.now;msg("Ils viennent manger !");tone([740],0,.036);
        const b=$('[data-do="go"]');b.disabled=true;
        later(()=>{spark("coeur",.72);msg("Miam ! Les deux ont mangé.")},1950);
        later(()=>{b.disabled=false;msg("Une autre petite pincée ?")},3700);
      },
      light:(_,b)=>{w().off.fish?delete w().off.fish:w().off.fish=true;save();b.textContent=label()}
    });
  }
  function paint(){
    let color=1,pixels=w().drawing||emptyArt,history=[];
    a.pixels=pixels;
    const swatches=paints.map((col,i)=>btn("color","",`aria-label="${["Gomme","Brun","Rouge","Rose","Orange","Jaune","Vert","Sapin","Ciel","Bleu","Violet","Bois"][i]}" data-value="${i}" style="background:${col}" aria-pressed="${i===color}"`)).join("");
    function show(){
      const c=$(".life-paint");canvasArt(c.getContext("2d"),pixels,0,0,c.width,c.height);a.pixels=pixels;
      $('[data-do=undo]').disabled=!history.length;
    }
    panel("Mon atelier",`<canvas class="life-paint" width="360" height="360" aria-label="Toile à peindre"></canvas><div class="life-tools"><div class="life-colors">${swatches}</div><div>${btn("undo","Annuler")}${btn("clear","Effacer")}</div>${btn("save","Exposer mon dessin",'class="primary"')}<small class="life-msg">Ton dessin apparaîtra sur le chevalet.</small></div>`,{
      color:(i,b)=>{color=+i;root.querySelectorAll("[data-do=color]").forEach(el=>el.setAttribute("aria-pressed",el===b))},
      undo:()=>{pixels=history.pop()??pixels;show()},clear:()=>{history.push(pixels);pixels=emptyArt;show()},
      save:()=>{w().drawing=pixels;save();spark();finish()}
    },true);
    show();
    const c=$(".life-paint");
    let previous=null;
    function stroke(e){
      if(!e.isPrimary)return;
      const r=c.getBoundingClientRect(),x=Math.floor(12*(e.clientX-r.left)/r.width),y=Math.floor(12*(e.clientY-r.top)/r.height);
      if(x<0||x>=12||y<0||y>=12){previous=null;return}
      const [u,v]=previous??[x,y],steps=Math.max(1,Math.abs(x-u),Math.abs(y-v));
      for(let j=1;j<=steps;j++){
        const i=Math.round(u+(x-u)*j/steps)+12*Math.round(v+(y-v)*j/steps);
        pixels=pixels.slice(0,i)+color.toString(12)+pixels.slice(i+1);
      }
      previous=[x,y];show();
    }
    listen(c,"pointerdown",e=>{if(!e.isPrimary)return;previous=null;c.setPointerCapture(e.pointerId);history.push(pixels);if(history.length>60)history.shift();stroke(e)});
    listen(c,"pointermove",e=>{if(c.hasPointerCapture(e.pointerId))stroke(e)});
  }
  function kitchen(n=0,step=0){
    const [title,dish,needs,last]=dishes[n];a.dish=dish;a.cooked=step===5;
    const ingredients=mix([...needs,"Sel","Miel"]).map(i=>btn("add",i,`data-value="${i}" ${needs.slice(0,step).includes(i)?"disabled":""}`)).join("");
    const prompt=step<3?"Ajoute le bon ingrédient.":step===3?"Tout est prêt !":step===4?"Encore une étape…":"C’est prêt ! Bon appétit.";
    panel(title,`<div class="life-recipe">${needs.map((q,i)=>`<span class="${step===i?"current":""}">${step>i?"✓ ":""}${q}</span>`).join("")}</div><div class="life-msg" role="status">${prompt}</div><div>${step<3?ingredients:step===5?btn("share","Partager le goûter"):btn("next",step===3?"Mélanger":last)}${btn("other","Autre recette")}</div>`,{
      add:q=>{if(q!==needs[step])return msg("Cherche « "+needs[step]+" » dans le panier.");tone([540],0,.035);kitchen(n,step+1)},
      next:()=>{spark("etoile");kitchen(n,step+1)},other:()=>kitchen((n+1)%dishes.length),
      share:()=>{spark("coeur");a.cooked=false;panel("Un goûter pour deux","Ton compagnon se régale !"+btn("again","Recommencer"),{again:()=>kitchen()})}
    });
  }
  function stars(n=0,step=0){
    const [name,points]=skies[n];a.night=id!=="tapis_etoile";const done=step===points.length;
    const buttons=points.map(([x,y],i)=>i<step?"":btn("star",i+1,`style="left:${x}%;top:${y}%;z-index:${points.length-i}" data-value="${i}"`)).join("");
    panel(done?name:"Relie les étoiles",`<div class="life-sky"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${points.slice(0,step).map(q=>q.join(",")).join(" ")}" fill="none" stroke="#ffe299" stroke-width="1"/>${points.slice(0,step).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.7" fill="#fff3b1"/>`).join("")}</svg>${buttons}</div><div class="life-msg">${done?"Bravo !":"Touche le "+(step+1)}</div>${btn("next",done?"Ciel suivant":"Changer")}`,{
      star:i=>{if(+i!==step)return msg("Cherche le "+(step+1));tone([650],0,.035);if(step+1===points.length)spark();stars(n,step+1)},
      next:()=>stars((n+1)%skies.length)
    },true);
  }
  function pairs(){
    let first=null,found=0,locked=false,tries=0;
    const images=mix(["panda","cake","duck","berry","cat","shell","boat","bee"]).slice(0,4);
    const cards=mix([...images,...images]).map((key,i)=>btn("flip",`<canvas width="112" height="112" data-picture="${key}"></canvas><b>?</b>`,`data-value="${key}" aria-label="Carte ${i+1}"`)).join("");
    panel("Les paires",`<div class="life-cards">${cards}</div><span class="life-msg" role="status">Retrouve les 4 paires.</span>${btn("again","Rejouer")}`,{
      flip:(value,b)=>{
        if(locked||first===b||b.disabled)return;
        b.classList.add("open");b.setAttribute("aria-label",itemOf(value).name);
        if(!first){first=b;return}
        tries++;
        if(first.dataset.value===value){
          first.disabled=b.disabled=true;first=null;found++;tone([785],0,.04);
          msg(found===4?"Bravo ! "+tries+" essais.":found+" sur 4");if(found===4)spark();
        }else{
          locked=true;later(()=>{for(const c of [first,b]){c.classList.remove("open");c.setAttribute("aria-label","Carte cachée")}first=null;locked=false},850)
        }
      },again:()=>{clear();pairs()}
    },true)
  }
  function outdoor(){
    const jump=id==="jump",swing=id==="swing",bird=id==="feeder",wish=id==="fontaine";
    let count=0;
    function go(){
      if(jump){
        if(view.now-a.jump<850)return;
        a.jump=view.now;count++;tone([370],0,.035);
        if(count>(w().record||0)&&count<10000){w().record=count;save()}
        msg(count+" saut"+(count>1?"s":"")+" · Record "+w().record);
        later(()=>spark("etoile",1.56),400);
      }else if(swing){a.amplitude=Math.min(.73,a.amplitude+.21);msg("Encore un peu plus haut !")}
      else if(bird){a.seeds=view.now;msg("Trois petits visiteurs !");tone([1240],0,.027);spark("coeur",1.29)}
      else if(wish){spark();msg(["Une pluie d’étoiles !","De la chance pour ton compagnon !","Des fleurs dans le jardin !"][count++%3])}
      else {spark("goutte",1.06);msg("Merci pour l’eau !");later(()=>spark("coeur",.86),690)}
    }
    panel(itemOf(id).name,`<span class="life-msg">${jump?"Record "+(w().record||0):swing?"À toi de pousser !":bird?"Qui viendra picorer ?":wish?"Pense à ton vœu.":"Une petite goutte ?"}</span>${btn("go",jump?"Sauter":swing?"Pousser":bird?"Donner des graines":wish?"Faire un vœu":"Arroser")}`,{go});
    if(jump||swing)go();
  }
  if(chair)seat();
  else if(id==="lit"||id==="tent"||id==="tipi"){
    a.night=true;panel("Bonne nuit, Alma !",btn("dream","Choisir un rêve"),{dream:()=>story(1)})
  }else if(id==="piano"||id==="radio")instrument();
  else if(id==="fish")aquarium();
  else if(id==="easel"||id==="desk")paint();
  else if(id==="cuisine")kitchen();
  else if(["scope","tower","tapis_etoile"].includes(id))stars();
  else if(["table","terrasse","tapis","chest"].includes(id))pairs();
  else if(["etagere","maisonnette","igloo"].includes(id))story(id==="igloo"?3:id==="maisonnette"?2:0);
  else outdoor();
  return a;
}
