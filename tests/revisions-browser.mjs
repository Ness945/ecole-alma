// Vérifier les nouveaux parcours par les commandes du jeu dans un profil temporaire.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {launch,currentQuestion} from "./browser-launch.mjs";
import {investigation} from "../frontend/js/cases-data.js";
import {fresh} from "../frontend/js/core.js";
const {chromium}=createRequire(import.meta.url)(process.argv[2]||"playwright");
const browser=await launch(chromium), context=await browser.newContext({viewport:{width:1024,height:820},reducedMotion:"reduce"});
const page=await context.newPage(),errors=[];
page.on("pageerror",e=>errors.push(e.message));
page.setDefaultTimeout(15000);
const first=s=>page.locator(s).first(),click=s=>first(s).click(), act=s=>click('[data-action="'+s+'"]');
const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("academie.save.v2")));
const shot=async n=>{if(process.env.SHOTS){await page.waitForTimeout(300);await page.screenshot({path:process.env.SHOTS+"/rv-"+n+".jpg",quality:90})}};
const cmd=(c,i)=>click('[data-case-cmd="'+c+'"]'+(i===undefined?"":'[data-case-index="'+i+'"]'));
const fits=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
try{
  await page.goto(process.argv[3]||"http://localhost:4173/");
  const st=fresh();st.settings.length=8;st.settings.sound=false;st.settings.motion=false;
  for(const id of ["addition","noun","agreement","sentence","multiplication","reading","subtract","plural"])st.skills[id].status="seen";
  await page.evaluate(s=>localStorage.setItem("academie.save.v2",JSON.stringify(s)),st);
  await page.reload();await act("start");await first(".challenge").waitFor();
  const original=await currentQuestion(page);await act("another-format");
  const alternate=await currentQuestion(page);
  assert.notEqual(alternate.prompt,original.prompt);assert.equal(alternate.skill,original.skill);
  await page.reload();await act("resume");
  assert.deepEqual(await currentQuestion(page),alternate);
  await shot("mission");
  for(let i=0;i<8;i++){
    const s=await save(),q=await currentQuestion(page);
    assert.equal(s.session.queue.length,8);
    console.log(i,q.skill,q.variant,q.type);
    if(i===0)await act("skip");
    else if(q.type==="input"){
      await first("#answer-input").fill(q.answer);
      await click("#answer-form button");
    }else if(q.type==="choice")await page.locator(".choices button").nth(q.options.indexOf(q.answer)).click();
    else if(q.type==="sortword"){
      await page.locator('[data-action=sort-select]').nth(q.words.indexOf(q.answer)).click();await act("sort-place");
    }else if(q.type==="order"){
      let text=q.answer;
      const used=new Set();
      for(const word of q.words){
        const index=q.words.findIndex((w,j)=>!used.has(j)&&(text+" ").startsWith(w+" "));
        used.add(index);text=text.slice(q.words[index].length).trim();
        await page.locator('[data-action=word]').nth(index).click();
      }
      await act("order-check");
    }else assert.fail("format inattendu "+q.type);
    if(await first('[data-action="certainty"]').count())await act("certainty");
    if(await first('[data-action="step-skip"]').count())await act("step-skip");
    assert.equal((await save()).history.at(-1).correct,i!==0);
    await act("next");
  }
  await act("finish-home");await act("missions");await click(".case-card");await shot("book");
  await page.setViewportSize({width:390,height:844});await cmd("open","gateau");await shot("case");
  const c=investigation("gateau",0);
  for(const [i,q] of c.steps.entries()){
    if(i===1){
      await page.reload();await act("missions");await click(".case-card");await cmd("open","gateau");
      assert.equal((await save()).cases.gateau.step,1);
    }
    assert.ok(await fits());
    if(q.mode==="choice")await cmd("choose",q.choices.indexOf(q.value));
    else{
      for(const k of q.mode==="number"?[...q.value]:q.choices.slice().sort((x,y)=>q.value.indexOf(x)-q.value.indexOf(y)))
        await cmd("pick",q.mode==="number"?k:q.choices.indexOf(k));
      await cmd("check");
    }
    await cmd("next");
  }
  await cmd("choose",c.answer);await first(".case-win").waitFor();await shot("resolved");
  await act("home");await click(".garden-door[data-action=world]");await page.waitForTimeout(1500);await click(".w-map");await click("[data-w=sail][data-id=rue]");await page.waitForTimeout(1500);
  await click(".w-play");await click(".ot-grid button:nth-child(4)");
  await first(".rv-invite").waitFor();await click(".rv-invite button");await shot("letter");
  for(let j=0;j<2;j++){
    const correct=await page.evaluate(()=>[...document.querySelectorAll(".ot-grid button")].length);
    for(let i=0;i<correct;i++){
      await page.locator(".ot-grid button").nth(i).click();
      if(!(await first(".ot-feedback").innerText()))break;
    }
  }
  assert.equal((await save()).world.letters.length,1);
  await click('.outing [aria-label="Fermer"]');
  await click("[data-w=map]");await click("[data-w=sail][data-id=frost]");
  await page.waitForFunction(async()=>{
    const v=(await import("./js/world-ui.js")).worldView();
    return v.scene==="frost"&&!v.busy();
  });
  await page.getByRole("button",{name:"Aventures",exact:true}).click();await first(".rv-invite").waitFor();
  await shot("island");
  await click(".rv-invite button:nth-child(2)");
  await first(".case-page").waitFor();
  assert.ok(await fits());
  assert.equal((await save()).cases.neige.step,0);
  assert.equal((await save()).history.length,8,"Les jeux libres ne modifient pas les résultats");
  await act("home");
  await act("parent-gate");await first("#gate").fill("56");await page.getByRole("button",{name:"Ouvrir",exact:true}).click();
  await click('[data-tab="progress"]');await first(".rv-panel").scrollIntoViewIfNeeded();
  assert.ok(await fits());await shot("parent");
  await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload();await context.setOffline(true);
  await page.reload();await act("missions");await click(".case-card");
  assert.equal((await save()).cases.gateau.step,5);
  assert.deepEqual(errors,[]);
  console.log("Mission, reprise, enquête, courrier, progression et hors ligne OK");
}catch(e){console.log(errors,(await page.locator("body").innerText()).slice(0,600));await shot("failure");throw e}
finally{await browser.close()}
