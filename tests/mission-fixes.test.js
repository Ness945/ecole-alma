import test from "node:test";
import assert from "node:assert/strict";
import { fresh, validate } from "../frontend/js/core.js";
import { gate, keyOf, shift, saveDay, dayOf, missions, missionId, settleProgram, setRoutine, weekday, mergeProgram, removeDay } from "../frontend/js/program.js";
import { ensureDay, fillWeek } from "../frontend/js/composer.js";
import { programAct } from "../frontend/js/program-ui.js";
import { report } from "../frontend/js/program-report.js";
import { giftReady } from "../frontend/js/day-ui.js";
const day=keyOf(), tomorrow=shift(day,1);
const table=(id,table,n=3)=>({kind:"skill",id,skill:"tables",table,n});
const plan=(s,items,date=day,access="obligatoire")=>assert.equal(saveDay(s,date,{items,access}),"");
function action(state,name,data){
  let message;
  programAct({state,toast:v=>message=v,persist:()=>true,render(){}},name,data);
  return message;
}
function done(s){
  plan(s,[table("tables",3,1)]);
  s.history.push({skill:"tables",at:Date.now(),correct:true,assisted:false,skip:false,dimension:"production",fingerprint:"3x3",mission:missionId(day,"tables","123")});
  settleProgram(s);
}
test("Modifier une mission validée conserve l’historique sans valider sa remplaçante, même après fusion",()=>{
  const s=fresh(); done(s);
  plan(s,[{...table("tables",3,1),extra:true}]);
  assert.ok(missions(s)[0].done,"changer le caractère facultatif ne change pas la question");
  const old=structuredClone(s);
  plan(s,[table("tables",5,2)]);
  mergeProgram(s,s,old);
  const i=missions(validate(s))[0];
  assert.equal(i.count,0); assert.ok(!i.done); assert.equal(report(s,day).pct,0);
  assert.equal(s.history.length,1); assert.ok(gate(s).locked);
  removeDay(s,day);
  plan(s,[table("tables",3,1)]);
  assert.ok(!missions(s)[0].done);
});
test("Reporter deux tables garde la quantité restante et les deux consignes",()=>{
  const s=fresh();plan(s,[table("tables",3),table("tables-2",5)]);
  s.history.push({skill:"tables",at:Date.now(),mission:missionId(day,"tables","123"),correct:true});
  action(s,"postpone",{day});
  const items=dayOf(s,tomorrow).items;
  assert.deepEqual(items.map(i=>[i.table,i.n]),[[3,2],[5,3]]);
  assert.notEqual(items[0].id,items[1].id);
  action(s,"postpone",{day});
  assert.equal(dayOf(s,tomorrow).items.length,2);
});
test("Aucun verrou si chaque activité est facultative, sans coffre gratuit",()=>{
  for(const access of ["obligatoire","alterne","equilibre"]){
    const s=fresh();plan(s,[{...table("a",2),extra:true}],day,access);
    assert.ok(!gate(s).locked);assert.ok(!giftReady(s));
  }
});
test("Une répétition ou semaine automatique ne décide jamais de ce qui a été vu en classe",()=>{
  const s=fresh();s.skills.noun.status="seen";s.skills.addition.status="not_seen";
  const before=structuredClone(s.skills);
  setRoutine(s,weekday(day),"luna-20");
  ensureDay(s);fillWeek(s,[tomorrow],{minutes:20,mix:{}});
  assert.deepEqual(s.skills,before);
  for(const d of [day,tomorrow])assert.deepEqual(missions(s,d).map(i=>i.skill),["noun"]);
});
test("Une journée pleine refuse un ajout et annonce un report partiel",()=>{
  const s=fresh(),items=Array.from({length:10},(_,i)=>table("t"+i,2));
  plan(s,items,tomorrow);
  const before=structuredClone(dayOf(s,tomorrow));
  assert.match(action(s,"tomorrow",{id:"noun"}),/compl[eè]te|place/i);
  assert.deepEqual(dayOf(s,tomorrow),before);
  plan(s,items.slice(1),tomorrow);plan(s,[table("a",3),table("b",4)]);
  assert.match(action(s,"postpone",{day}),/1.*(place|reporté|ajouté)/i);
  assert.equal(dayOf(s,tomorrow).items.length,10);
});
