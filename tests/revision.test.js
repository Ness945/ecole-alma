import test from "node:test";
import assert from "node:assert/strict";
import { fresh, plan, record, validate, DAY } from "../frontend/js/core.js";
import { chooseQuestion, questionAt, trace, canChange, difficulty, supportAdvice } from "../frontend/js/revision.js";
import { variedPlan, revisit } from "../frontend/js/revision-plan.js";
import { varietyStats, varietyReport } from "../frontend/js/revision-report.js";
import { places, postcard, letters } from "../frontend/js/field-lessons.js";
import { newWorld } from "../frontend/js/world-data.js";
import { mergeStates } from "../frontend/js/sync.js";
import { mathsFormats } from "../frontend/js/varied-maths.js";
import { frenchFormats } from "../frontend/js/varied-french.js";
import { exercise, check } from "../frontend/js/exercises.js";
import { lunaShows } from "../frontend/js/luna-shows.js";
import { lunaSteps } from "../frontend/js/luna-steps.js";

const now = new Date(2026, 8, 24, 15).getTime();
function pupil(...ids) {
  const state = fresh();
  for (const id of ids) state.skills[id].status = "seen";
  return state;
}
function session(id, index=0, settings={}) {
  return {
    id:"mission-1", queue:Array(12).fill(id), index, mode:"normal", seed:173, started:now,
    questionEase:false, questionTier:1, questionBank:28, progressive:true, contentRevision:2,
    draft:"", feedback:"", confidence:"", answered:false, assisted:false, order:[], ...settings
  };
}
const result = q => ({
  ...trace(q), correct:true, skip:false, assisted:!!q.support, dimension:q.dimension,
  fingerprint:q.fingerprint, prompt:q.prompt, expected:q.answer, answer:q.answer, mission:"mission-1"
});

test("une mission garde sa taille, alterne les notions vues et respecte la priorité", () => {
  const st = pupil("addition","subtract","noun","agreement","reading");
  st.skills.multiplication.status="not_seen";
  for (const count of [5,8,12]) {
    const ids = plan(st,count,now);
    assert.equal(ids.length,count);
    assert.ok(ids.every((id,i)=>st.skills[id].status==="seen" && id!==ids[i-1]));
    assert.equal(new Set(ids).size,5);
    const pool=[{id:"addition",subject:"m"},{id:"noun",subject:"f"}];
    const priority = variedPlan(st,pool,[],"addition",count,now);
    assert.equal(priority[0],"addition");
    assert.ok(priority.every((id,i)=>id!==priority[i-1]));
  }
  assert.deepEqual(plan(pupil("noun"),5,now),Array(5).fill("noun"));
  assert.deepEqual(plan(fresh(),5,now),[]);
});

test("la séance suivante fait revenir une notion due et ouvre à celles laissées de côté", () => {
  const st=pupil("addition","subtract","noun","agreement","reading","number","problem","determiner","multiplication","adjective");
  const first=plan(st,5,now);
  for(const [i,id] of first.entries()){
    const s=session(id);
    chooseQuestion(st,s,i+2,now);
    record(st,id,result(questionAt(st,s)),now);
  }
  const next=plan(st,5,now+60000);
  assert.ok(next.filter(id=>!first.includes(id)).length>=4);
  st.skills[first[0]].due=now+1000;
  assert.ok(plan(st,5,now+60000).includes(first[0]));
});

test("une erreur décale le rappel sans rallonger la mission ni changer un devoir imposé", () => {
  const s=session("addition",0,{mixedPlan:true,queue:["addition","noun","reading","noun","subtract"]});
  const fixed=structuredClone(s);
  revisit(s,"addition");
  assert.deepEqual(s.queue,["addition","noun","reading","addition","subtract"]);
  const priority={...fixed,priority:"noun",queue:[...fixed.queue]};
  revisit(priority,"addition","subtract");
  assert.deepEqual(priority.queue,fixed.queue);
  const forced={...fixed,imposed:true,queue:[...fixed.queue]};
  revisit(forced,"addition","subtract");
  assert.deepEqual(forced.queue,fixed.queue);
});

test("sur 12 essais de chacune des notions enrichies, les exemples et les formats tournent", () => {
  const formats={...mathsFormats,...frenchFormats};
  for (const id of Object.keys(formats)) {
    const st=pupil(id);
    for(let i=0;i<12;i++){
      const s=session(id,i);
      chooseQuestion(st,s,s.seed+i*7919,now);
      const q=questionAt(st,s);
      assert.equal(q.skill,id);
      if(q.diagram||q.coachingPrompt)assert.match(lunaShows(q),/class="luna-shows"/,q.prompt);
      assert.ok(check(q,q.answer),q.prompt);
      record(st,id,{...result(q),pos:i},now+i);
    }
    const saved=validate(st);
    assert.equal(new Set(saved.history.map(e=>e.fingerprint)).size,12,id);
    assert.ok(new Set(saved.history.map(e=>e.format)).size>=3,id);
    assert.ok(saved.skills[id].evidence.every(e=>!("format" in e)));
  }
});

test("essayer autrement une seule fois, sans créer de réponse, et reprendre à l’identique", () => {
  for (const id of ["addition","noun","sentence","reading","plural","number"]) {
    const st=pupil(id), s=st.session=session(id);
    chooseQuestion(st,s,2026,now);
    const first=questionAt(st);
    assert.ok(canChange(s,id));
    chooseQuestion(st,s,93451,now,{...first,...trace(first)});
    s.changed=true;
    const second=questionAt(st);
    assert.equal(second.skill,id);
    assert.notEqual(first.fingerprint,second.fingerprint);
    assert.notEqual(trace(first).format,trace(second).format);
    st.skills[id].level=4;
    assert.deepEqual(questionAt(validate(st)),second);
    assert.equal(canChange(s,id),false);
    assert.equal(st.history.length,0);
  }
});

test("ancienne question et épreuves fixes conservent leur générateur", () => {
  const st=pupil("addition");
  st.session=session("addition",0,{questionSeed:111});
  assert.deepEqual(questionAt(validate(st)),exercise("addition",111,0,0,false,1));
  for (const mode of ["general","bilan"]) {
    const s=session("addition",0,{mode});
    chooseQuestion(st,s,111,now);
    assert.equal(canChange(s,"addition"),false);
    assert.equal(s.questionVariant,undefined);
    assert.equal(questionAt(st,s).variant,undefined);
  }
});

test("les échauffements varient avec des réponses courtes",()=>{
  const st=pupil("noun");
  const formats=new Set();
  for(let i=0;i<9;i++){
    const s=session("noun",i%3,{mode:"daily"});
    chooseQuestion(st,s,i+2,now);
    const q=questionAt(st,s);
    assert.ok(["choice","input"].includes(q.type));
    assert.ok(canChange(s,"noun"));
    formats.add(trace(q).format);
    record(st,"noun",result(q),now+i);
  }
  assert.ok(formats.size>=3);
});

const miss=(prompt,answer,expected,skill="addition")=>({
  at:now-1000,skill,prompt,answer,expected,correct:false,skip:false,assisted:false,
  fingerprint:skill+prompt,dimension:"production",gesture:"input",mission:"mission-0"
});
const a=miss("28 + 24","42","52"), b=miss("36 + 27","53","63");
test("on distingue deux erreurs concordantes d’un doublon, d’un bilan ou d’un abandon", () => {
  for(const other of [a,{...a,prompt:"24 + 28"},{...b,skip:true},{...b,assisted:true},{...b,probe:true},{...b,at:now-31*DAY}])
    assert.equal(difficulty([a,other],"addition",now),null);
  assert.equal(difficulty([a,b],"addition",now).code,"carry");
  assert.equal(difficulty([a,b,{...b,correct:true}],"addition",now),null);
});

test("la reprise guidée contient réellement un échange et laisse ensuite un essai autonome", () => {
  for(const [id,errors] of [
    ["addition",[a,b]],
    ["subtract",[miss("52 − 18","46","34","subtract"),miss("63 − 29","46","34","subtract")]]
  ]){
    const st=pupil(id);
    st.history=[...errors];
    const s=st.session=session(id,0,{questionEase:true,questionTier:0});
    chooseQuestion(st,s,873,now);
    const q=questionAt(validate(st));
    assert.equal(q.variant,"steps");
    assert.equal(q.support,true);
    assert.match(supportAdvice(st,s),/dizaine/);
    const [x,y]=q.prompt.match(/\d+/g).map(Number);
    assert.ok(id==="addition"?x%10+y%10>=10:x%10<y%10);
    assert.ok(lunaSteps({...q,prompt:q.coachingPrompt})?.length);
    record(st,id,result(q),now);
    const t=session(id,1);
    chooseQuestion(st,t,714,now);
    const retry=questionAt(st,t);
    assert.ok(!retry.support);
    record(st,id,result(retry),now+1);
    assert.equal(difficulty(st.history,id,now+1),null);
  }
});

test("deux pluriels en -al mal orthographiés déclenchent un exemple en -aux", () => {
  const st=pupil("plural_al");
  st.history=[miss("un animal","animals","animaux","plural_al"),miss("un cheval","cheval","chevaux","plural_al")];
  const s=st.session=session("plural_al");
  chooseQuestion(st,s,1379,now);
  assert.match(supportAdvice(st,s),/-aux/);
  assert.match(questionAt(st).answer,/aux$/);
});

test("courrier des onze lieux, alternance, contrôle des données et fusion hors maîtrise", () => {
  assert.equal(places.length,11);
  const st=pupil("addition","plural","money");
  st.world=newWorld();
  for(const [i,place] of places.entries()){
    assert.equal(postcard(fresh(),place,2).task,"clues");
    const q=postcard(st,place,2);
    assert.ok(q.choices.includes(q.answer));
    assert.equal(new Set(q.choices).size,q.choices.length);
    assert.equal(st.skills[q.task].status,"seen");
    if(!place.startsWith("shop"))assert.notEqual(q.task,"money");
    const entry={place,at:now+i,task:q.task,art:q.art,alone:true};
    st.world.letters=letters([...(st.world.letters||[]),entry,entry,null,{...entry,art:"?"}]);
    const next=postcard(st,place,2);
    assert.notEqual(q.art,next.art);
    assert.notEqual(q.task,next.task);
  }
  assert.equal(st.world.letters.length,11);
  const other=structuredClone(st);
  other.world.letters=st.world.letters.splice(5);
  const merged=mergeStates(st,other);
  assert.equal(merged.world.letters.length,11);
  assert.deepEqual(merged.history,[]);
  assert.equal(merged.skills.addition.evidence.length,0);
});

test("le suivi distingue deux semaines, les aides et les jeux libres", () => {
  const st=pupil("addition");
  st.history=[{...a,at:now-8*DAY},a,b,{...a,probe:true},{...a,assessment:true},{...b,teach:{}},{...a,assisted:true,correct:true}];
  const stats=varietyStats(st,now);
  assert.equal(stats.days,1);
  assert.equal(stats.week.length,3);
  assert.equal(stats.prior.length,1);
  assert.equal(stats.rows[0].slip.code,"carry");
  assert.deepEqual(stats.gestures,[{label:"Écrire",n:3}]);
  const html=varietyReport(st,"Une enquête",now);
  assert.match(html,/0 \/ 3/);
  assert.match(html,/retenue/);
  assert.match(html,/Ajouter aux devoirs/);
});
