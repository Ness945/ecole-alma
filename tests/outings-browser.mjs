import { createRequire } from "node:module";
import { launch } from "./browser-launch.mjs";
import assert from "node:assert/strict";
const {chromium}=createRequire(import.meta.url)(process.argv[2]||"playwright");
const b=await launch(chromium),p=await b.newPage({viewport:{width:1080,height:720},hasTouch:true});
const errors=[];
p.setDefaultTimeout(14000);
p.on("pageerror",e=>errors.push(e.message));
const tap=s=>p.locator(s).first().tap(),wait=t=>p.waitForTimeout(t);
const shot=async n=>{if(process.env.SHOTS){await wait(450);await p.screenshot({path:process.env.SHOTS+"/ot-"+n+".jpg",quality:95})}};
const act=id=>tap('[data-w="'+id+'"]'),close=()=>tap('.outing [aria-label="Fermer"]');
async function sail(k){
  await act("map");await tap('[data-w=sail][data-id='+k+']');
  // Une boucle, et non waitForFunction : avec une fonction async, elle n'attend pas la réponse.
  for(let i=0;i<70;i++){await wait(200);if(await p.evaluate(async id=>{const v=(await import("./js/world-ui.js")).worldView();return v.scene===id&&!v.busy()},k))return}
  throw new Error("Arrivée impossible : "+k);
}
async function solve(){
  await p.evaluate(()=>{
    const all=s=>[...document.querySelectorAll(".outing "+s)],one=s=>all(s)[0];
    const art=e=>e.querySelector('[aria-label]')?.getAttribute("aria-label");
    const text=t=>all("button").find(b=>b.textContent===t).click();
    if(one(".ot-board")){
      const cells=all("[data-cell]").map(art);
      const prize=cells.find(c=>c&&cells.filter(x=>x===c).length===3);
      let at=20;
      for(const to of [...cells.map((c,i)=>c===prize?i:-1).filter(i=>i>=0),4]){
        const paths={ [at]:[] },q=[at];
        for(const n of q)for(const d of [n-5,n-1,n+1,n+5]){
          if(d<0||d>=25||Math.abs(n%5-d%5)>1||paths[d]||(cells[d]&&cells[d]!==prize&&d!==4&&d!==20))continue;
          paths[d]=[...paths[n],d];q.push(d);
        }
        for(const i of paths[to])one('[data-cell="'+i+'"]').click();
        at=to;
      }
    }else if(one(".ot-pool")){
      for(let j=0;j<6&&one(".ot-pool");j++){
        const wanted=all(".ot-row [aria-label]").at(-1).getAttribute("aria-label");
        all(".ot-pool button").find(el=>art(el)===wanted).click();
      }
    }else if(one(".ot-build")){
      for(let i=0;i<5;i++)text(one("p").textContent.split(" · ")[1]);
      text("Violet");
    }else if(one(".ot-coin")){
      const sum=all(".ot-row:first-of-type div").reduce((n,e)=>n+parseInt(e.textContent),0);
      const total=one("p").textContent.includes("10 €")?10-sum:sum;
      for(let i=0;i<total;i++)text("1 €");
      text("Valider");
    }else if(one(".ot-line")){
      const line=all(".ot-line span:not(.ot-sprite)").map(art);
      const pattern=!!one(".ot-line b");
      if(one(".primary"))text("Je suis prête");
      for(const id of pattern?line.slice(0,3):line)all(".ot-grid button").find(e=>art(e)===id).click();
    }else{
      const needs=all(".ot-row:first-of-type div").map(e=>Number(e.textContent.slice(2)));
      needs.forEach((n,i)=>{for(let j=0;j<n;j++)all(".ot-grid button")[i].click()});text("Livrer");
    }
  });
  if(await p.locator(".ot-build").count()){await shot("build");await p.getByText("Terminer",{exact:true}).tap()}
  await p.waitForSelector(".ot-medal",{timeout:3000});
}
try{
  await p.goto(process.argv[3]||"http://localhost:4173");
  await p.evaluate(async()=>{
    const s=(await import("./js/core.js")).fresh();s.rpg.coins=120;
    localStorage.setItem("academie.save.v2",JSON.stringify(s));
  });
  await p.reload();await tap(".garden-door[data-action=world]");await wait(1500);
  await sail("rue");await shot("town");
  for(const i of [3,4,5,6,2,1,0]){
    console.log("shop",i);
    await act("activities");await tap(".ot-grid button:nth-child("+(i+1)+")");
    await p.waitForSelector(".ot-shop");
    if(i===3){await shot("bakery");await tap(".ot-grid button");await tap(".outing .primary");await tap('.outing [aria-label="Retour"]')}
    await tap(".outing .primary");await solve();await close();
  }
  await p.setViewportSize({width:390,height:844});
  for(const k of ["lagoon","grove","frost","sky"]){
    await sail(k);
    for(let i=1;i<=3;i++){
      console.log(k,i);
      await act("tour");await tap(".ot-grid button:nth-child("+i+")");
      await solve();await close();
    }
  }
  await act("tour");await tap(".outing .primary");await shot("album");
  await tap(".ot-gift");await tap('[data-w=surface][data-id=table]');await act("put");await act("done");
  await wait(600);await shot("home");await p.reload();
  const w=await p.evaluate(()=>JSON.parse(localStorage.getItem("academie.save.v2")).world);
  assert.equal(w.stamps.length,19);
  assert.equal(w.placed.prix_rue.on,"table");
  assert.deepEqual(w.owned,["cake"]);
  assert.deepEqual(errors,[]);
  console.log("19 tampons, achat et installation OK");
} catch(e){await shot("failure");console.log(errors,await p.locator(".w-hud").innerText({timeout:500}).catch(()=>p.url()));throw e}
finally{await b.close()}

