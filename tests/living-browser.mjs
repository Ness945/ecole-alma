import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { launch } from "./browser-launch.mjs";
const {chromium}=createRequire(import.meta.url)(process.argv[2]||"playwright");
const browser=await launch(chromium), errors=[];
const page=await browser.newPage({viewport:{width:1100,height:740}});
page.setDefaultTimeout(11000);
page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(()=>{Date.prototype.getHours=()=>14;window.speechSynthesis.speak=()=>{throw new Error('voix')}});
const click=s=>page.locator(s).click(),wait=t=>page.waitForTimeout(t),shot=async name=>{if(!process.env.SHOTS)return;await wait(640);await page.screenshot({path:process.env.SHOTS+'/life-'+name+'.jpg',quality:94})};
try{
await page.goto(process.argv[3]||"http://localhost:4173");
await page.evaluate(async()=>{
const s=(await import('./js/core.js')).fresh(),{world,buy,place,onTable,wear,wallet}=await import('./js/world-data.js'),{canPlace,roomSize}=await import('./js/world-map.js');
const w=world(s);s.rpg.coins=1200;s.name="Alma";w.walked=true;w.large=true;roomSize(true);s.settings.sound=true;
for(const [id,x,y] of [['desk',11.35,1.58],['plante',8.94,1.4],['veilleuse',1.78,2.7],['etagere',3.3,.81],['fauteuil',9.36,3.83],['tapis_etoile',10.57,3.86],['piano',6,1.05],['cuisine',12.79,4.14],['lampadaire',8.44,3.21],['easel',2.45,4.7],['swing',8.84,5.87],['jump',8.54,9.43],['feeder',6.82,10.45],['scope',11.32,8.35]]){
buy(s,id);place(s,id,x,y)}
for(const [id,on] of [['cake','table'],['fish','desk']]){buy(s,id);onTable(s,id,on)}
for(const id of ['fleurettes','robe','fleurs']){buy(s,id);wear(s,id)}
s.rpg.coins+=43-wallet(s);
localStorage.setItem('academie.save.v2',JSON.stringify(s))
});
await page.reload();await click('.garden-door[data-action=world]');await wait(1250);
const w=q=>click('[data-w="'+q+'"]'),doit=q=>click('[data-do="'+q+'"]'),sail=async id=>{await w("map");await click('[data-w=sail][data-id='+id+']');await wait(1600)};
async function go(id){
  console.log("menu",id);
  await click(".w-play");if(id==="lit")await shot('list');
  await click('[data-w=launch][data-id='+id+']');
  await page.waitForSelector(".life-inner",{timeout:20000});await wait(1400);
  const started=await page.evaluate(async()=>(await import('./js/world-ui.js')).worldView().activity?.id);
  if(started!==id)throw Error('wrong id '+started);
}
await go("banc");await doit("friend");await doit("end");
await go("jump");await doit("end");
await sail("in");
await go("lit");await shot('bed');await doit('dream');await doit('r');await doit("end");await wait(900);
await page.setViewportSize({width:390,height:844});await wait(500);await shot('mobile');
await go("easel");await click('[data-do=color][data-value="3"]');await click(".life-paint");await shot('mobilepaint');await doit('save');
await go("piano");await doit("rec");await click('[data-do=note][data-value="2"]');await wait(230);await click('[data-do=note][data-value="7"]');await doit('keep');await shot('mobilepiano');await doit('end');
await go("fish");await doit("go");await shot("mobilefish");await doit("end");
await go("tapis_etoile");await shot('skymap');for(let i=0;i<8;i++)await click('[data-do=star][data-value="'+i+'"]');
await doit("end");await wait(400);await click(".w-play");await w("discover");await shot('browse');await click('[data-w=launch][data-id=radio]');await page.waitForSelector('[data-w=buy]');await shot('offer');await w('buy');await w('done');await go("radio");await doit("listen");await wait(1000);await doit("end");
await page.reload();await click('.garden-door[data-action=world]');await wait(1500);
const [drawing,song,record]=await page.evaluate(()=>{const w=JSON.parse(localStorage.getItem('academie.save.v2')).world;return [w.drawing,w.song,w.record]});
assert.ok(drawing.includes("3"));
assert.deepEqual(song.map(n=>n[0]),[2,7]);
assert.ok(record>=1);
assert.deepEqual(errors,[]);
console.log("Activités et sauvegarde OK");
} finally {await browser.close()}

