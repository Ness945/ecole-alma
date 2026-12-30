// Les poses sont rendues par rest.py avec le même squelette et les mêmes habits que la marche.
const layers=["skin","face","eyes","blink","salopette","robe","cire","fee","astronaute","longs","couettes","carre","chignon","tie-chignon","tie-couettes","paille","fleurs","couronne","bonnet"];
const cache=new Map();
// clothes : ce qu'elle porte (world-view.js) ; strip(nom) : la bande des quatre poses d'un vêtement récent, une image par vêtement.
function frame(src,k,row,closed,{clothes,strip,turned}){
  const key=JSON.stringify([k,row,closed]);
  if(cache.has(key))return cache.get(key);
  const c=document.createElement('canvas'),tmp=document.createElement('canvas');
  c.width=tmp.width=230;c.height=tmp.height=307;
  const g=c.getContext('2d'),t=tmp.getContext('2d');
  let ready=true;
  // Allongée, elle pose son chapeau et ses accessoires.
  const worn=clothes(row<2).filter(([n])=>row!==1||!/^(hat|acc)-/.test(n));
  for(const [n,id] of [["skin"],["face"],[closed?"blink":"eyes"],...worn]){
    let i=layers.indexOf(n.replace(/^(outfit|hair|hat)-/,"")),img=i<0?strip(n):src;
    if(!img){
      // L'image arrive : en attendant, la salopette ou les cheveux longs ; le reste patiente.
      ready=false;
      if(!/^(outfit|hair)-/.test(n))continue;
      i=layers.indexOf(n.startsWith("outfit")?"salopette":"longs");img=src;
    }
    const draw=ctx=>ctx.drawImage(img,i<0?0:i*230,row*307,230,307,0,0,230,307);
    const color=n==="skin"?k.skin:n.startsWith("hair-")?k.hair:null;
    if(color){
      t.clearRect(0,0,230,307);draw(t);t.globalCompositeOperation="multiply";t.fillStyle=color;t.fillRect(0,0,230,307);
      t.globalCompositeOperation="destination-in";draw(t);t.globalCompositeOperation="source-over";g.drawImage(tmp,0,0);
    }else turned(g,k,id,()=>draw(g));
  }
  if(!ready)return c;
  if(cache.size>24)cache.clear();cache.set(key,c);return c;
}
export const seatHeights={banc:.39,fauteuil:.44,tabouret:.406,pouf:.40,swing:.46,piano:.39,lit:0,jump:.38};
export const paints=["#fff6de","#473443","#ef6d62","#f88cb0","#f8b334","#fbe763","#60b789","#217a69","#6dbbea","#4372ac","#9673d6","#b46d47"];
export const emptyArt="0".repeat(144);
export function canvasArt(g,art,x,y,w,h){
  g.fillStyle=paints[0];g.fillRect(x,y,w,h);
  for(let i=0;i<144;i++)if(art[i]!=="0"){
    g.fillStyle=paints[parseInt(art[i],12)];
    g.fillRect(x+(i%12)*w/12,y+Math.floor(i/12)*h/12,w/12+.35,h/12+.35);
  }
}
function rope(g,x,y,h,s,item){
  g.save();g.strokeStyle="#835431";g.lineWidth=.024*s;
  for(const d of [-1,1]){
    g.beginPath();g.moveTo(x+d*.44*s,y-1.54*s);g.lineTo(x+d*.44*s,h);g.stroke();
  }
  item(g,"seat",x,h,s);g.restore();
}
export function resident({g,s,X,Y,v,k,src,item,drawStanding,blink,...dress}){
  const a=v.activity, {id,x,y}=a, t=(v.now-a.start)/1000, moving=v.motion;
  let row=0,h=seatHeights[id],dy=.13, dx=0;
  if(id==="lit"){row=1;dy=0;}
  if(id==="piano"){
    dy=.615;row=2+(v.now-a.noteAt<310?a.hand:0);
    item(g,"tabouret",X(x),Y(y+dy),s);
  }
  if(id==="swing"){
    const angle=moving?Math.sin(a.phase)*a.amplitude:0;
    dy=1.48*Math.sin(angle);h+=1.48*(1-Math.cos(angle));
    rope(g,X(x),Y(y),Y(y+dy,h-.04),s,item);
  }
  if(id==="jump"){
    const q=Math.min(1,(v.now-a.jump)/850),rise=moving?4*q*(1-q):0;
    g.fillStyle="#34243655";g.beginPath();g.ellipse(X(x),Y(y,h),s*(.23-.08*rise),s*.1,0,0,7);g.fill();
    drawStanding(x,y,h+rise*.96,q<1?9:0);return;
  }
  const asleep=row===1;
  const pose=frame(src,k,row,asleep||blink<.13,dress);
  if(!asleep){
    g.fillStyle="#44273535";g.beginPath();g.ellipse(X(x),Y(y+dy,h),s*.21,s*.085,0,0,7);g.fill();
  }
  const breath=moving?Math.sin(t*2.7)*.006:0;
  g.save();g.translate(X(x+dx),Y(y+dy,h+breath));
  if(id==="swing")g.rotate(.052*Math.sin(a.phase));
  g.drawImage(pose,-.72*s,-1.30*s,230*s/160,307*s/160);g.restore();
  if(asleep){
    item(g,"duvet",X(x),Y(y),s);
    g.save();g.textAlign="center";g.fillStyle="#fffbe4";g.shadowBlur=6;g.shadowColor="#4c386c";
    for(let i=0;i<3;i++){
      const q=moving?(t*.43+i/3)%1:(i+1)/4;
      g.globalAlpha=Math.sin(q*Math.PI);g.font="bold "+s*(.11+q*.079)+"px Georgia";
      g.fillText("z",X(x+.23+q*.3),Y(y-.44,1.08+q*.56));
    }g.restore();
  }
  if(a.book){g.save();g.translate(X(x),Y(y+dy+.19,h+.25));g.scale(s,s);
    for(const d of [-1,1]){g.save();g.scale(d,1);g.rotate(-.16);g.fillStyle="#ba5442";g.fillRect(0,-.08,.208,.161);g.fillStyle="#fff3cd";g.fillRect(.007,-.077,.187,.134);g.restore()}g.restore();}
}
export function details(g,id,x,y,s,v,w,item,preview=false){
  const a=!preview&&v.activity?.id===id?v.activity:null,t=v.motion?v.now/1000:0;
  if(id==="swing"&&!a)rope(g,x,y,y-.32*s,s,item);
  if(id==="easel"&&(w.drawing||a?.pixels))canvasArt(g,a?.pixels||w.drawing,x-.459*s,y-1.06*s,.918*s,.704*s);
  if(id==="fish"){
    const elapsed=a?(v.now-a.fedAt)/1000:100;
    const amount=v.motion?Math.max(0,Math.min(1,elapsed*2,(3.4-elapsed)*1.6)):0;
    for(let i=0;i<2;i++){
      const phase=t*(1.12-.25*i)+Math.PI*i;
      const xx=.294*Math.sin(phase)*(1-amount)+(i?.137:-.137)*amount;
      const yy=.15+i*.124+.032*Math.sin(t*2+i)*(1-amount)+amount*(.133-i*.086);
      g.save();g.translate(x+s*xx,y-s*yy);g.scale((amount>.58?!i:Math.cos(phase)>0)?1:-1,1);
      item(g,i?"coral":"fin",0,0,.78*s);g.restore();
    }
    for(let i=0;i<7;i++){
      const q=(t*.46+i/7)%1;
      g.strokeStyle="#e9ffffbc";g.lineWidth=Math.max(.6,s*.005);g.beginPath();g.arc(x+s*(.31+.025*Math.sin(i+3*t)),y-s*(.068+q*.345),s*(.009+.009*q),0,7);g.stroke();
      const f=elapsed-i*.117;
      if(f>=0&&f<1.46){g.fillStyle="#974519";g.beginPath();g.arc(x+.095*s*Math.sin(5*i),y-s*(.436-.101*f),.015*s,0,7);g.fill()}
    }
  }
  if(!a)return;
  if(id==="feeder"&&a.seeds){
    const q=Math.min(1,(v.now-a.seeds)/1400);
    for(let i=0;i<3;i++){
      const d=i%2?-1:1,land=v.motion?Math.min(1,Math.max(0,q*1.7-i*.33)):1;
      g.save();g.translate(x+d*s*(.31+(1-land)*1.48),y-s*(.82+.94*(1-land)+.05*i+.04*Math.abs(Math.sin(t*5+i))));
      g.scale(-d,1);item(g,"bird",0,0,s*.77);g.restore();
    }
  }
  if(id==="cuisine"&&a.cooked)item(g,a.dish,x+.31*s,y-.69*s,s*.46);
  if(id==="piano"&&v.now-a.noteAt<340){
    g.fillStyle="#ffcc52";g.beginPath();g.arc(x+((a.note||0)-6)*.085*s,y-.37*s,.04*s,0,7);g.fill();
  }
}
