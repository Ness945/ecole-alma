// node tests/workshops-browser.mjs [playwright] [url]
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {launch,currentQuestion} from "./browser-launch.mjs";
import {fresh} from "../frontend/js/core.js";
import {saveDay,keyOf,missions} from "../frontend/js/program.js";
import {world} from "../frontend/js/world-data.js";

const {chromium}=createRequire(import.meta.url)(process.argv[2]||"playwright");
const browser=await launch(chromium), errors=[];
const page=await browser.newPage({viewport:{width:1024,height:768},reducedMotion:"reduce"});
page.setDefaultTimeout(18000);
page.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});
const click=sel=>page.locator(sel).first().click();
const shot=name=>process.env.SHOTS && page.screenshot({path:`${process.env.SHOTS}/${name}.jpg`});
const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("academie.save.v2")));
const flat=async()=>assert.ok(await page.evaluate(()=>[document.documentElement,...document.querySelectorAll(".workshop-card,.atelier-board")].every(e=>e.scrollWidth<=e.clientWidth+1)));
const waitScene=id=>page.waitForFunction(async id=>{
  const v=(await import("./js/world-ui.js")).worldView();
  return v?.scene===id&&!v.busy();
},id);
try{
  const s=fresh();
  s.settings.motion=s.settings.sound=false;
  world(s).walked=world(s).told=true;
  const items=[{kind:"skill",skill:"tables",id:"mila",n:1,table:3,forms:["hands"]},{kind:"skill",skill:"clock",id:"train",n:2},{kind:"skill",skill:"addition",id:"dix",n:3,level:5,forms:["hands"]}];
  assert.equal(saveDay(s,keyOf(),{access:"libre",items}),"");
  await page.goto(process.argv[3]||"http://localhost:4173/");
  await page.evaluate(s=>localStorage.setItem("academie.save.v2",JSON.stringify(s)),s);
  await page.reload();
  await click(".garden-door[data-action=world]");
  await waitScene("out");
  await click(".w-tour");await waitScene("place");
  await click('[data-v="workshops"]');
  await click("[data-ws=close]");
  await page.locator(".w-field").waitFor();
  await shot("village");
  await click(".w-field");await shot("ateliers");
  await click("[data-ws=play][data-id=cents]");
  await click(".atelier-board [data-k='2']");
  await shot("caisse");
  const price=await page.locator(".atelier-price b").first().innerText();
  const due=100-Number(price.match(/(\d+) c/)[1]);
  await click('.atelier-board [data-k="-2"]');
  await click("[data-action=field-check]");
  await page.locator("[data-ws=show]").waitFor();
  for(let i=0;i<due/5;i++)await click('.atelier-board [data-k="3"]');
  await click("[data-action=field-check]");
  await page.locator("[data-ws=more]").waitFor();
  await click("[data-ws=close]");
  for(const [scene,skill] of Object.entries({lagoon:"sharing",grove:"plural",frost:"clock_quarter",sky:"sentence"})){
    await click(".w-map");await click(`[data-w=sail][data-id=${scene}]`);await waitScene(scene);
    if(scene==="lagoon"){
      await click(".w-guide");
      await page.waitForFunction(()=>JSON.parse(localStorage.getItem("academie.save.v2")).world.found.length>0);
      await page.locator(".w-pills button").filter({hasNotText:"Ramasser"}).first().click();
      await page.locator("[data-ws=all]").waitFor();
      await click("[data-ws=all]");
    }else await click(".w-field");
    await click(`[data-ws=play][data-id=${skill}]`);
    await click(".atelier-board [data-k='0']");
    await click("[data-ws=hint]");
    await flat();await shot(scene);
    await page.setViewportSize({width:360,height:800});
    await flat();
    await page.setViewportSize({width:1024,height:768});
    await click("[data-ws=close]");
    console.log("ok",scene);
  }
  assert.equal((await state()).history.length,0);
  await click(".w-map");await click("[data-w=sail][data-id=place]");await waitScene("place");
  await click(".w-field");
  await click("[data-ws=start][data-id=mila]");
  await page.locator(".field-mission").waitFor();
  const q=await currentQuestion(page);
  assert.equal(q.board.each,3);
  const move=k=>click(`.atelier-board [data-k="${k}"]`);
  // Le nombre d'abord : aucun plateau tant qu'elle n'a rien proposé.
  assert.equal(await page.locator(".atelier-tray").count(),0);
  await flat();await shot("idee");
  await page.fill("#answer-input",q.answer);
  await click("#answer-form .primary");
  await page.locator(".atelier-idea").waitFor();
  await move(1);
  await page.reload();
  if(!await page.locator(".field-mission").count()){
    if(!await page.locator("[data-action=day-start]").count())await click("[data-action=day]");
    await click("[data-action=day-start][data-id=mila]");
  }
  await page.locator(".field-mission").waitFor();
  assert.deepEqual((await state()).session.cargo,[1]);
  assert.deepEqual(await currentQuestion(page),q);
  await move(-1);
  for(let i=0;i<Math.floor(+q.answer/10);i++)await move(0);
  for(let i=0;i<+q.answer%10;i++)await move(1);
  await flat();await shot("plateaux");
  await page.setViewportSize({width:360,height:800});
  await flat();await shot("mobile");
  await click("[data-action=field-check]");
  await page.locator(".feedback").waitFor();
  const finished=await state();
  assert.ok(missions(finished)[0].done);
  assert.equal(finished.history.length,1);
  assert.equal(finished.history[0].format,"atelier");
  assert.ok(finished.history[0].correct);
  await page.locator(".atelier-win").waitFor();
  await click('[data-action="day"]');
  await flat();
  await page.locator('[data-action=day-sheet][data-id=train]').waitFor();
  await click("[data-action=day-start][data-id=train]");
  await page.locator(".atelier-dial").waitFor();
  await move(1);
  await click("[data-action=field-check]");
  await page.locator(".feedback").waitFor();
  assert.equal((await state()).history.at(-1).correct,false);
  await click("[data-action=next]");
  await page.locator(".atelier-dial").waitFor();
  assert.equal((await state()).session.cargo,undefined);
  await click("[data-action=hint]");
  const clock=await currentQuestion(page);
  const [hours,minutes]=clock.answer.split(" h ").map(Number);
  for(let i=0;i<hours;i++)await move(1);
  if(minutes)await move(3);
  await click("[data-action=field-check]");
  await page.locator(".atelier-win").waitFor();
  assert.ok((await state()).history.at(-1).assisted);
  // La boîte de dix : une idée fausse corrigée en manipulant, puis une découverte, puis une vérification.
  await click("[data-action=next]");
  await page.setViewportSize({width:1024,height:768});
  await click('[data-action="day"]');
  await click("[data-action=day-start][data-id=dix]");
  for(const [i,moment] of ["entrainement","decouverte","verification"].entries()){
    await page.locator(".atelier-think").waitFor();
    const ten=await currentQuestion(page);
    assert.equal(ten.board.mode,"ten");
    await flat();
    if(!i)await shot("dix-idee");
    if(moment==="decouverte")await click("[data-action=field-free]");
    else{
      await page.fill("#answer-input",moment==="verification"?ten.answer:String(+ten.answer-1));
      await click("#answer-form .primary");
    }
    for(let k=0;k<ten.board.by;k++){
      await move(0);
      if(!i&&k===10-ten.board.from)await shot("dix-boite");
    }
    assert.ok(await page.locator(".atelier-pack").isDisabled());
    await flat();
    if(i===2){
      await page.setViewportSize({width:360,height:800});await flat();await shot("dix-mobile");
      await page.setViewportSize({width:1024,height:768});
    }
    await click("[data-action=field-check]");
    await page.locator(".atelier-win").waitFor();
    const e=(await state()).history.at(-1);
    assert.equal(e.scaffold,moment);
    assert.ok(e.correct);
    assert.equal(e.assisted,moment!=="verification");
    if(i!==1)await shot("dix-"+moment);
    if(i<2)await click("[data-action=next]");
  }
  assert.deepEqual(errors,[]);
  console.log("ok mission du village, reprise, validation unique");
} catch(e){
  await shot("echec");
  throw e;
}finally{await browser.close()}
