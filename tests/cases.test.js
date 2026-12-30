import test from "node:test";
import assert from "node:assert/strict";
import { cases, investigation, newCase, validCases, mergeCases } from "../frontend/js/cases-data.js";
import { caseAct, caseSummary, casesView } from "../frontend/js/cases.js";

test("Six enquêtes, chacune avec quatre pistes et une seule conclusion possible",()=>{
  assert.equal(new Set(cases.map(c=>c.id)).size,6);
  for(const {id} of cases)for(let run=0;run<30;run++){
    const c=investigation(id,run);
    assert.deepEqual(c,investigation(id,run));
    assert.equal(c.steps.length,4);
    for(const q of c.steps){
      assert.ok(q.hint&&q.why&&q.prompt);
      assert.doesNotMatch(q.hint,/Enlève (d’abord )?0\b/);
      assert.doesNotMatch(q.prompt,/\b1 (centaines|dizaines|unités)/);
      if(q.mode==="choice"){
        assert.equal(q.choices.filter(k=>k===q.value).length,1);
        assert.equal(new Set(q.choices).size,3);
      }
      if(q.mode==="tiles"){
        assert.notEqual(q.choices.join(""),q.value);
        assert.equal(new Set(q.choices).size,q.choices.length);
      }
      if(q.mode==="number")assert.match(q.value,/^[1-9]\d{0,2}$/);
    }
    const answer=c.steps.map(q=>q.value);
    assert.deepEqual(c.options[c.answer],answer);
    assert.equal(c.options.length,5);
    assert.equal(new Set(c.options.map(row=>row.join(" "))).size,5);
    assert.notDeepEqual(answer,investigation(id,run+1).steps.map(q=>q.value));
    for(let i=0;i<5;i++){
      const differences=c.options[i].filter((v,j)=>v!==answer[j]);
      assert.equal(differences.length,i===c.answer?0:1);
    }
  }
});

test("Reprise à l’indice près, réponse guidée et nouvelle édition sans perdre la première",()=>{
  let state={};
  const act=(cmd,key="")=>{
    caseAct(state,{caseCmd:cmd,caseIndex:String(key)});
    assert.ok(validCases(state.cases));
    state=structuredClone(state);
    assert.doesNotMatch(casesView(state),/undefined|NaN/);
  };
  for(const {id} of cases){
    act("open",id);
    const c=investigation(id);
    for(const q of c.steps){
      act("hint");
      if(q.mode==="tiles"){
        let rest=q.value;
        while(rest){
          const i=q.choices.findIndex(w=>rest.startsWith(w));
          assert.ok(i>=0);
          act("pick",i);
          rest=rest.slice(q.choices[i].length);
        }
        act("check");
      }else if(q.mode==="number"){
        act("pick",0);act("check");
        assert.ok(state.cases[id].miss);
        const correction=casesView(state).match(/<p class="case-guide retry"[^>]*>.*?<\/p>/)?.[0];
        assert.ok(correction);
        for(const n of q.value){
          act("pick",n);
          assert.ok(casesView(state).includes(correction),"L’indice doit rester en place pendant la correction");
        }
        act("check");
      }else{
        act("choose",q.choices.findIndex(k=>k!==q.value));
        assert.ok(state.cases[id].miss);
        act("choose",q.choices.indexOf(q.value));
      }
      act("book");act("open",id);
      assert.ok(state.cases[id].found);
      act("next");
    }
    act("choose",(c.answer+1)%5);
    assert.equal(state.cases[id].step,4);
    act("choose",c.answer);
    assert.equal(state.cases[id].step,5);
    act("replay");
    assert.equal(state.cases[id].run,1);
    assert.equal(state.cases[id].step,0);
  }
  assert.match(caseSummary(state),/6 sur 6.*30 étapes sur 30/);
});

test("Une fusion garde l’enquête la plus avancée même si elle est plus ancienne",()=>{
  assert.ok(validCases(undefined));
  for(const bad of [false,null,[],{unknown:newCase()},{gateau:{...newCase(),step:7}},{miel:{...newCase(),picks:["<br>"]}}])assert.ok(!validCases(bad));
  const newer={cases:{miel:newCase(0,200),lettre:newCase(0,190)}};
  const older={cases:{miel:{...newCase(0,100),step:3},neige:newCase(0,130)}};
  const out={};
  mergeCases(out,newer,older);
  assert.ok(validCases(out.cases));
  assert.deepEqual(out.cases,{miel:older.cases.miel,neige:older.cases.neige,lettre:newer.cases.lettre});
  out.cases.miel.step=4;
  assert.equal(older.cases.miel.step,3);
});
