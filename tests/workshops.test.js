import test from "node:test";
import assert from "node:assert/strict";
import { fresh, validate, dimensions } from "../frontend/js/core.js";
import { check } from "../frontend/js/exercises.js";
import { keyOf, shift, saveDay, missionId } from "../frontend/js/program.js";
import { formsOf, fillWeek } from "../frontend/js/composer.js";
import { questionAt, chooseQuestion } from "../frontend/js/revision.js";
import { maxTier } from "../frontend/js/progression.js";
import { islands, islandWorkshop } from "../frontend/js/islands.js";
import { ports, stations, stationFor, workshopQuestion, cargoOf, moveCargo, cargoValue } from "../frontend/js/workshops.js";
import { fieldBoard, sceneHeader } from "../frontend/js/workshop-ui.js";
import { PLACE } from "../frontend/js/aventure-atlas.js";
import { ATLAS } from "../frontend/js/extra-atlas.js";
import { lunaShows } from "../frontend/js/luna-shows.js";

function solve(q){
  const b=q.board, actions=[];
  if(b.mode==="stock"){
    let n=+q.answer;
    for(const [k,unit] of b.units.entries()){
      actions.push(...Array(Math.floor(n/unit)).fill(k));n%=unit;
    }
  }else if(b.mode==="share"){
    for(let i=0;i<b.total;i++)actions.push(i%b.baskets);
  }else if(b.mode==="ten"){
    actions.push(...Array(b.by).fill(0));
  }else if(b.mode==="clock"){
    const [h,m]=q.answer.split(" h ").map(Number);
    actions.push(...Array(h).fill(1),...Array(m/b.step).fill(3));
  }else if(b.mode==="line"){
    let text=q.answer;
    while(text){
      const k=b.tiles.findIndex((t,k)=>!actions.includes(k)&&(b.spell?text.startsWith(t):text===t||text.startsWith(t+" ")));
      assert.ok(k>=0,q.answer+" · "+text);
      actions.push(k);text=text.slice(b.tiles[k].length).trimStart();
    }
  }else{
    assert.ok(new Set(b.tiles).size>=2);
    actions.push(b.tiles.indexOf(q.answer));
  }
  return actions.reduce((c,k)=>moveCargo(q,c,k),[]);
}
test("Chaque atelier se résout avec les gestes proposés, à chaque niveau",()=>{
  for(const [id,s] of Object.entries(stations)){
    assert.ok(formsOf(id).includes("hands"));
    assert.ok(s.art in PLACE && ports[s.place].who in PLACE);
    for(let tier=0;tier<=maxTier(id);tier++){
      for(let n=0;n<40;n++){
        const seed=Math.imul(n,0x9e3779b1)>>>0;
        const q=workshopQuestion(id,seed,{tier}), c=solve(q);
        assert.equal(cargoValue(q,c),q.answer,id+" · "+q.prompt);
        assert.ok(check(q,cargoValue(q,c)));
        assert.ok(dimensions.includes(q.dimension));
        assert.ok(q.fingerprint.length<500 && q.hint && q.why);
        assert.doesNotMatch([q.prompt,q.passage,lunaShows(q)].join(" "),/undefined|NaN/);
        if(n===0)assert.doesNotMatch(sceneHeader(q)+fieldBoard(q,c),/undefined|NaN/);
      }
    }
  }
});
test("Les 12 trésors découverts ouvrent chacun un atelier de la bonne île",()=>{
  for(const [id,isle] of Object.entries(islands)){
    for(const i of isle.spots.keys()){
      const [art,topic]=islandWorkshop(id,id+i);
      assert.ok(art in ATLAS);
      assert.equal(stations[topic].place,id);
    }
  }
});
test("Une table imposée reste la même après sauvegarde, sans rejouer la dernière commande",()=>{
  const state=fresh(),day=keyOf(),item={kind:"skill",skill:"tables",id:"matin",table:4,forms:["hands"],n:3};
  assert.ok(stationFor(item));
  assert.equal(stationFor({...item,forms:["input","choice"]}),undefined);
  assert.equal(stationFor({...item,kind:"errors"}),undefined);
  assert.equal(saveDay(state,day,{items:[item]}),"");
  const s=state.session={id:missionId(day,item.id,"test"),queue:["tables","tables"],mode:"normal",seed:912,index:0,
    draft:"",assisted:false,answered:false,feedback:"",confidence:"",order:[],progressive:true,contentRevision:2,started:Date.now(),workshop:true,questionTier:1};
  chooseQuestion(state,s,912);
  const q=questionAt(state);
  assert.equal(q.board.each,4);
  s.cargo=[1,0,1];
  const saved=validate(structuredClone(state));
  assert.deepEqual(questionAt(saved),q);
  assert.equal(cargoValue(q,saved.session.cargo),"12");
  state.history.push({skill:q.skill,at:Date.now(),correct:true,expected:q.answer,fingerprint:q.fingerprint});
  chooseQuestion(state,s,912);
  assert.notEqual(questionAt(state).answer,q.answer);
});
test("Revenir en arrière, tout effacer et ignorer les gestes hors plateau",()=>{
  const q=workshopQuestion("sharing",881);
  assert.deepEqual(cargoOf(q,[0,-1,99,"2",1]),[0,1]);
  assert.equal(cargoValue(q,[1]),"");
  assert.deepEqual(moveCargo(q,[0,1],-1),[0]);
  assert.deepEqual(moveCargo(q,[0,1],-2),[]);
  assert.equal(cargoOf(q,Array(1000).fill(0)).length,q.board.total);
  const line=workshopQuestion("sentence",67);
  assert.deepEqual(moveCargo(line,[1,0,2],0),[1,2]);
  assert.equal(cargoValue(line,[1,0]),"");
});
test("Une semaine ne réserve pas de temps à des notions inconnues",()=>{
  const state=fresh(),days=Array.from({length:7},(_,i)=>shift(keyOf(),i+1));
  state.skills.tables.status="seen";
  assert.deepEqual(fillWeek(state,days,{minutes:15,mix:{}}),days);
  for(const day of days)assert.deepEqual(state.program.days[day].items.map(i=>i.skill),["tables"]);
});
