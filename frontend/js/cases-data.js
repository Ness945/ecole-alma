// Livre de Luna. Les clés des histoires et les tirages par édition restent stables
// pour qu'une enquête puisse être reprise sur un autre appareil.
export const cases = [
  ["gateau", "Le gâteau disparu", "rue", "cake", "À la boulangerie", "Le gâteau d’anniversaire de Luna a disparu de la vitrine. Le pâtissier a rangé cinq boîtes au frais. Laquelle est la sienne ?", "Quelle boîte faut-il ouvrir ?", "Un grand gâteau à partager et un mot doux attendent Luna dans la boîte. Le pâtissier voulait juste garder la surprise au frais !"],
  ["lettre", "Une bouteille à la mer", "ile-lagoon", "boat", "À la baie des perles", "Dans une bouteille, Luna trouve une lettre sans adresse. Cinq bateaux sont à quai. À qui remettre la lettre ?", "Quel bateau attend cette lettre ?", "Le capitaine déplie une carte marine. La lettre lui montre un passage entre les rochers pour rejoindre sa famille."],
  ["miel", "Le bal des abeilles", "ile-grove", "bee", "Au bois des lucioles", "Une abeille arrive avec une invitation toute froissée. La pluie a effacé l’adresse de la ruche qui organise le bal.", "Dans quelle ruche a lieu la fête ?", "Des lucioles éclairent la piste. La petite abeille retrouve ses amies juste à temps pour la première danse !"],
  ["neige", "La luge sans pilote", "ile-frost", "sled", "Au mont Flocon", "Une luge s’est arrêtée devant l’igloo de Luna. Elle transporte une écharpe et un sac. Cinq chalets attendent une livraison.", "Quel chalet attend cette luge ?", "Un petit manchot enroule l’écharpe autour de son cou. Son frère a envoyé la luge depuis le haut de la pente !"],
  ["etoile", "L’appel de la Lune", "ile-sky", "rocket", "Sur l’île des songes", "Le chat de la Lune veut rentrer chez lui. Cinq fusées vont décoller. Son billet s’est déchiré en quatre morceaux.", "Dans quelle fusée grimper ?", "Le chat s’installe près du hublot. Au moment du départ, il dessine une étoile sur la vitre pour remercier Luna."],
  ["jardin", "La clé du jardin", "grand-jardin", "chest", "Dans le grand jardin", "Sous un pot de fleurs, Luna découvre une petite clé dorée. Cinq coffres sont cachés dans le jardin. Un seul peut s’ouvrir !", "Quel coffre ouvre cette clé ?", "Des sachets de graines multicolores brillent au fond du coffre. Au printemps, le jardin prendra les couleurs de l’arc-en-ciel."],
].map(([id,title,scene,art,place,story,question,ending])=>({id,title,scene,art,place,story,question,ending}));

// Des objets fiables dans la sauvegarde, sans fragments de HTML ni texte provenant du joueur.
const uint = (n,max) => Number.isInteger(n) && n >= 0 && n <= max;
export const validCases = value => value === undefined || Boolean(value && typeof value === "object" && !Array.isArray(value) &&
  Object.entries(value).every(([key,v]) => cases.some(c=>c.id===key) && v && typeof v === "object" &&
    Object.keys(v).every(k=>["run","step","found","picks","hint","miss","at"].includes(k)) &&
    uint(v.step,5) && uint(v.run,99999) && uint(v.at,1e14) && [v.found,v.hint,v.miss].every(f=>typeof f==="boolean") &&
    Array.isArray(v.picks) && v.picks.length <= 4 && v.picks.every(i=>uint(i,9)) &&
    validAttempt(key,v)));
function validAttempt(id,g){
  if(g.step===5)return !g.found&&!g.miss&&!g.hint&&!g.picks.length;
  if(g.found)return g.step<4&&!g.miss&&!g.picks.length;
  if(g.step===4)return g.miss?g.picks.length===1&&g.picks[0]<5:g.picks.length===0;
  if(!g.picks.length)return true;
  const q=investigation(id,g.run).steps[g.step];
  if(q.mode==="number")return g.picks.length<=3;
  return q.mode==="tiles"&&new Set(g.picks).size===g.picks.length&&g.picks.every(i=>i<q.choices.length);
}
export const solved = game => !!game && (game.run>0 || game.step===5);
export const newCase = (run=0,at=Date.now())=>({run,step:0,picks:[],hint:false,miss:false,found:false,at});
export function mergeCases(out,newer,older){
  if (!newer.cases && !older.cases) return;
  const book={};
  for (const {id} of cases) {
    const versions=[newer.cases?.[id],older.cases?.[id]].filter(Boolean);
    versions.sort((a,b)=>b.run-a.run || b.step-a.step || Number(b.found)-Number(a.found) || b.at-a.at);
    if(versions.length)book[id]=structuredClone(versions[0]);
  }
  out.cases=book;
}

function rotate(list,n) {
  const offset=n%list.length;
  return list.slice(offset).concat(list.slice(0,offset));
}
function shuffle(list,seed) {
  const copy=list.slice();
  for(let i=copy.length-1;i>0;i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const j=seed%(i+1);
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}

// Chaque piste donne un attribut à comparer avec les autres au dernier chapitre.
// Le tirage fait varier les quantités, les textes et la place de la réponse.
export function investigation(id,run=0){
  const dossier=cases.find(c=>c.id===id);
  if(!dossier)return null;
  const seed=101+cases.indexOf(dossier)*199+run*991;
  let steps=[];
  const add=(mode,label,prompt,value,hint,why,choices=[],extra={})=>{
    const normalized=String(value);
    const opts=mode==="choice"?[normalized,...choices]:choices;
    steps.push({mode,label,prompt,value:normalized,hint,why,
      choices:shuffle(opts,seed+steps.length*21),...extra});
  };
  const n=run%5, a=run%3, b=run%2;
  const choice=(...args)=>add("choice",...args);
  const number=(...args)=>add("number",...args);
  function word(label,prompt,syllables,hint){
    const value=syllables.join("");
    add("tiles",label,prompt,value,hint,"Les morceaux "+syllables.join(" + ")+" forment le mot « "+value+" ».",syllables);
    const q=steps.at(-1);
    if(q.choices.join("")===value)q.choices=rotate(q.choices,1);
  }
  function clock(label,hour){
    const minute=b?30:0;
    const time=h=>h+" h"+(minute?" 30":"");
    choice(label,"Quelle heure indique cette horloge ?",time(hour),
      "La petite aiguille indique les heures. Si la grande est sur le 6, ajoute une demi-heure.",
      "La petite aiguille "+(minute?"a dépassé le ":"montre le ")+hour+". La grande est sur le "+(minute?"6.":"12."),
      [time(hour+1),hour+" h"+(minute?"":" 30")],{clock:[hour,minute]});
  }
  function route(label,prompt,names){
    // A, B, C / D, E, F / G, H, I. Chaque trajet part du centre.
    const locations=rotate(names,(cases.indexOf(dossier)+run)%3);
    const path=(a+cases.indexOf(dossier))%3;
    const options=rotate(locations,path);
    const moves=[["à droite","vers le haut"],["vers le bas","à gauche"],["à gauche","vers le haut"]][path];
    const grid=["","","","","Luna","","","",""];
    [2,6,0].forEach((cell,j)=>grid[cell]=locations[j]);
    choice(label,prompt+" Avance d’une case "+moves[0]+", puis d’une case "+moves[1]+".",options[0],
      "Pose ton doigt sur Luna et fais les deux déplacements sur la carte.",
      "En suivant les deux pas depuis Luna, on arrive sur la case « "+options[0]+" ».",options.slice(1),{grid});
  }
  function code(label,order,prompt){
    const digits=rotate(order,a),answer=digits.join("");
    if(b)return number(label,prompt+" C’est le nombre juste après "+(Number(answer)-1)+".",answer,
      "Avance d’une unité pour trouver le nombre suivant.",(Number(answer)-1)+" + 1 = "+answer+".");
    const [hundreds,tens,units]=digits.map((count,i)=>count+" "+["centaine","dizaine","unité"][i]+(count===1?"":"s"));
    number(label,prompt+" "+tens+", "+hundreds+" et "+units+".",answer,
      "Écris les centaines, puis les dizaines, puis les unités.",
      hundreds+", "+tens+" et "+units+" donnent "+answer+".");
  }
  function total(label,prompt,x,y){
    number(label,prompt,x+y,"Sépare les dizaines et les unités. Tu peux aussi compléter la dizaine suivante.",
      x+" + "+y+" = "+(x+y)+".");
  }
  function left(label,prompt,x,y){
    const first=y<10?x%10:y-y%10;
    const hint=first>0&&first<y
      ?"Pars de "+x+". Enlève "+first+" pour arriver à "+(x-first)+", puis encore "+(y-first)+"."
      :"Pars de "+x+" et recule de "+y+".";
    number(label,prompt,x-y,hint,x+" − "+y+" = "+(x-y)+".");
  }
  function double(label,prompt,x){
    number(label,prompt,x*2,"Les deux groupes sont identiques. Ajoute le même nombre deux fois.",x+" + "+x+" = "+x*2+".");
  }
  if(id==="gateau"){
    const [taste,no,other]=rotate(["fraise","citron","chocolat"],a);
    choice("Parfum","Luna hésite entre les parfums "+taste+" et "+no+". « Surtout pas le parfum "+no+" aujourd’hui ! » Quel parfum a-t-elle choisi ?",taste,
      "Un des deux parfums est refusé.", "On écarte "+no+". Il reste "+taste+".",[no,other]);
    if(b)left("Parts","Le pâtissier découpe "+(21+n)+" parts et en garde 7 à la boutique. Combien met-il dans la boîte ?",21+n,7);
    else total("Parts","Il faut une part pour chacun des "+(8+n)+" enfants et des "+(4+b)+" adultes. Combien de parts ?",8+n,4+b);
    clock("Retrait",3+a);
    word("Décor","Reforme le nom du décor posé sur le gâteau.",[["pa","pil","lon"],["so","leil"],["ba","teau"]][a],
      ["Il vole de fleur en fleur.","Il brille dans le ciel pendant la journée.","Il flotte sur l’eau."][a]);
  }
  if(id==="lettre"){
    const [color,x,y]=rotate(["rouge","verte","bleue"],a);
    choice("Voile","Le message dit « Ma voile n’est ni "+x+" ni "+y+". » Quelle voile cherches-tu ?",color,
      "Écarte les deux couleurs citées.","Les mots « ni » excluent "+x+" et "+y+".",[x,y]);
    route("Port","Pars de Luna pour trouver le port.",["Phare","Plage","Digue"]);
    if(b)total("Marins","Le bateau arrive avec "+(14+n)+" marins. Six autres montent à bord. Combien de marins repartent ?",14+n,6);
    else left("Marins","Le bateau avait "+(31+n)+" marins. Au dernier port, "+(12+b)+" sont descendus. Combien en reste-t-il ?",31+n,12+b);
    word("Nom","Le nom du bateau est celui d’un animal marin.",[["dau","phin"],["ba","leine"],["re","quin"]][a],
      ["Il saute au-dessus des vagues. Son nom commence par d.","C’est un très grand mammifère marin.","Il a des dents pointues et son nom commence par r."][a]);
  }
  if(id==="miel"){
    const [name,first,last]=rotate(["Lili","Mina","Nina"],a);
    choice("Reine",first+" a envoyé les invitations. "+last+" prépare la musique. "+name+" porte la couronne. Qui est la reine ?",name,
      "Qui porte la couronne ?","C’est "+name+" qui porte la couronne.",[last,first]);
    if(b)number("Lampes","Il y a "+(22+2*n)+" lampes pour deux ruches. Chaque ruche en reçoit autant. Combien pour le bal dans une seule ruche ?",11+n,"Cherche deux nombres identiques qui donnent le total.",(11+n)+" + "+(11+n)+" = "+(22+2*n)+".");
    else double("Lampes","Il y a deux guirlandes de "+(7+n)+" lampes chacune. Combien de lampes en tout ?",7+n);
    word("Fleur","Assemble les morceaux du nom de la fleur sur l’invitation.",[["tu","lipe"],["mar","gue","rite"],["jon","quille"]][a],
      ["Son nom commence par tu.","Elle a un cœur jaune et des pétales blancs.","Son nom commence par jon."][a]);
    code("Invités",[2,4,7],"Le gardien décrit le nombre d’abeilles invitées.");
  }
  if(id==="neige"){
    clock("Départ",7+a);
    const [owner,x,y]=rotate(["Inès","Zoé","Léo"],a);
    choice("Nom",x+" dit à "+y+" « "+owner+" a oublié son écharpe. Je la lui renvoie sur la luge. » À qui appartient l’écharpe ?",owner,
      "La personne qui envoie la luge rend service à quelqu’un.","C’est "+owner+" qui a oublié son écharpe.",[x,y]);
    if(b)total("Biscuits","Le sac contenait "+(19+n)+" biscuits. Luna en ajoute 8. Combien vont arriver au chalet ?",19+n,8);
    else left("Biscuits","Le sac contenait "+(43+n)+" biscuits. Luna en a distribué "+(15+b)+". Combien arrivent au chalet ?",43+n,15+b);
    route("Lieu","Retrouve le chalet.",["Lac","Pont","Bois"]);
  }
  if(id==="etoile"){
    code("Code",[3,5,8],"La radio donne les chiffres du code.");
    const [name,x,y]=rotate(["Mars","Vénus","Saturne"],a);
    choice("Escale","Le trajet passe par "+x+", puis par "+name+" et enfin par "+y+". Quelle est la deuxième escale ?",name,
      "Compte les arrêts dans l’ordre.","Après "+x+" et avant "+y+", la fusée passe par "+name+".",[x,y]);
    if(b)left("Sièges","La fusée avait "+(29+n)+" sièges. On en retire 15 pour installer les bagages. Combien reste-t-il de sièges ?",29+n,15);
    else double("Sièges","La fusée a "+(9+n)+" sièges à gauche et autant à droite. Combien de sièges en tout ?",9+n);
    word("Insigne","Recompose le mot qui nomme le dessin sur la cabine.",[["é","toile"],["pla","nète"],["co","mète"]][a],
      ["Elle scintille dans le ciel.","La Terre en est une.","Elle se déplace dans le ciel avec une longue queue."][a]);
  }
  if(id==="jardin"){
    route("Allée","Sur le plan du jardin, retrouve la bonne allée.",["Roses","Lilas","Iris"]);
    if(b)double("Graines","Le coffre contient deux sachets de "+(8+n)+" graines chacun. Combien de graines en tout ?",8+n);
    else total("Graines","Le coffre contient "+(17+n)+" graines de courge et "+(16+b)+" graines de melon. Combien de graines ?",17+n,16+b);
    const [motif,plural,alt]=[["oiseau","oiseaux","oiseaus"],["lapin","lapins","lapinz"],["papillon","papillons","papillonx"]][a];
    choice("Mot","Un "+motif+" sur la clé, plusieurs sur le coffre. Quel mot complète « des … » ?",plural,
      "Regarde la fin du mot. Il y en a plusieurs.","Au pluriel, on écrit « des "+plural+" ».",[motif,alt]);
    code("Serrure",[6,1,9],"Un message révèle le code de la serrure.");
  }
  if(run>0)steps=rotate(steps,run);
  const clues=steps.map(s=>s.value);
  const alternate={gateau:"nuage",lettre:"phoque",miel:"rose",etoile:"lune"};
  const rows=[clues,...steps.map((s,i)=>{
    const row=clues.slice();
    row[i]=s.mode==="number"?String(+s.value+(i%2?1:-1)):
      s.mode==="tiles"?alternate[id]:s.choices.find(v=>v!==s.value);
    return row;
  })];
  const options=shuffle(rows,seed*401);
  return {...dossier,steps,options,answer:options.indexOf(clues)};
}
