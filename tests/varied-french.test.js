import test from "node:test";
import assert from "node:assert/strict";
import { frenchFormats, frenchVariant } from "../frontend/js/varied-french.js";
import { check, nearCheck } from "../frontend/js/exercises.js";
import { fresh } from "../frontend/js/core.js";
import { skills } from "../frontend/js/content.js";

test("Chaque notion du catalogue français a au moins deux variantes",()=>{
  for(const skill of skills.filter(s=>s.subject==="Français"))
    assert.ok(frenchFormats[skill.id]?.length>=2,skill.id);
});

test("Français • exemples reproductibles, énoncés complets et choix à réponse unique", () => {
  const skills = fresh().skills;
  for (const [id, formats] of Object.entries(frenchFormats)) {
    assert.ok(skills[id], id);
    assert.deepEqual([...new Set(formats)], formats);
    for (const variant of formats) {
      const prompts = new Set();
      for (let i=0; i<96; i++) {
        const seed=i===95 ? 4294967295 : i;
        const options={ turn:i%5, tier:i%3, written:i%4===0, ease:i%7===0 };
        const q=frenchVariant(id, seed, options, variant);
        assert.deepEqual(frenchVariant(id, seed, options, variant),q);
        assert.equal(q.skill,id);
        assert.ok(q.prompt && q.answer && q.hint && q.why && q.fingerprint);
        assert.ok(q.prompt.length<=140 && q.fingerprint.length<500 && q.answer.length<=80);
        assert.doesNotMatch(JSON.stringify(q),/undefined|NaN|\[object|</);
        assert.ok(check(q,q.answer));
        for(const acceptable of q.accepted||[]) assert.ok(check(q,acceptable));
        if (q.type==="sortword"||q.type==="choice") {
          const list=q.type==="choice"?q.options:q.words;
          assert.ok(list.length>=2);
          assert.equal(list.filter(x=>check(q,x)).length,1);
          assert.equal(q.dimension,"recognition");
          if(q.type==="sortword") assert.ok(q.destination);
        } else if (q.type==="order") {
          assert.equal(q.dimension,"manipulation");
          assert.notEqual(q.words.join(" "),q.answer);
          assert.ok(q.words.length<=20);
          assert.deepEqual(q.words.join(" ").split(" ").sort(),q.answer.split(" ").sort());
        } else {
          assert.equal(q.type,"input");
          assert.ok(["transfer","production"].includes(q.dimension));
        }
        if(options.ease) assert.ok(q.support && q.eased);
        prompts.add(q.fingerprint);
      }
      assert.ok(prompts.size>=8, id+" / "+variant);
    }
  }
  assert.equal(frenchVariant("toString",0,{},"bad"),null);
  assert.equal(frenchVariant("reading",0,{},"bad"),null);
});

test("Accord • féminin, pluriel, radical modifié, jamais de s manquant accepté",()=>{
  const fem=frenchVariant("agreement",9,{},"labels");
  const pl=frenchVariant("agreement",29,{},"repair");
  assert.equal(fem.answer,"légère");
  assert.equal(pl.answer,"légères");
  assert.ok(nearCheck(pl,"legeres"));
  assert.ok(!check(pl,"légère")&&!nearCheck(pl,"légère"));
  assert.ok(check(pl,"des valises légères"));
  const endings=new Set(Array.from({length:40},(_,i)=>frenchVariant("agreement",i,{},"transform").answer));
  assert.ok(endings.size>=30);
  const words=new Map(Array.from({length:29},(_,i)=>{
    const q=frenchVariant("plural",i,{written:true},"labels");
    return [q.prompt.match(/mot « (.*?) »/)[1],q.answer];
  }));
  assert.equal(words.get("nez"),"nez");
  assert.equal(words.get("bateau"),"bateaux");
  assert.equal(words.get("pantalon"),"pantalons");
});

test("Présent • la personne demandée, le niveau et les terminaisons restent déterminants",()=>{
  const forms={present_er:["dessine","dessines","dessine","dessinent"],etre:["suis","es","est","sont"],avoir:["ai","as","a","ont"]};
  for(const [id,answers] of Object.entries(forms)){
    for(const variant of frenchFormats[id]){
      for(let person=0; person<4; person++){
        for(let tier=0;tier<3;tier++){
          const q=frenchVariant(id,0,{written:true,person,tier},variant);
          assert.equal(q.person,person);
          assert.equal(q.answer,answers[person]);
          assert.equal(q.dimension,["recognition","production","transfer"][tier]);
          for(const wrong of answers.filter(a=>a!==q.answer))assert.ok(!check(q,wrong)&&!nearCheck(q,wrong));
        }
      }
    }
  }
  assert.ok(check(frenchVariant("avoir",0,{written:true,person:0},"dialogue"),"J’ai"));
});

test("Lecture • le premier nom du récit n’indique pas toujours la réponse, et les paliers changent le geste",()=>{
  for(const format of frenchFormats.reading){
    const choices=frenchVariant("reading",43,{tier:0},format);
    const written=frenchVariant("reading",43,{tier:2},format);
    assert.equal(choices.type,"choice");
    assert.equal(written.type,"input");
    assert.equal(choices.answer,written.answer);
    assert.ok(choices.passage);
  }
  const phrases=Array.from({length:80},(_,i)=>frenchVariant("sentence",i,{},"puzzle"));
  assert.ok(phrases.some(q=>q.words[0]===q.answer.split(" ")[0]));
  assert.ok(phrases.some(q=>q.words.at(-1)!==q.answer.split(" ")[0]));
  const sequences=Array.from({length:48},(_,i)=>frenchVariant("reading",i,{},"sequence"));
  assert.ok(sequences.some(q=>q.passage.startsWith(q.answer)));
  assert.ok(sequences.some(q=>!q.passage.startsWith(q.answer)));
});

test("Alphabet • une seule réponse peut se placer dans le trou",()=>{
  for(let i=0;i<24;i++){
    const q=frenchVariant("alphabet",i,{},"missing");
    const shelf=q.prompt.split("? ")[1].split(" · ");
    const fits=q.options.filter(candidate=>{
      const words=shelf.map(x=>x==="…"?candidate:x);
      return words.every((word,j)=>!j||word.localeCompare(words[j-1],"fr")>0);
    });
    assert.deepEqual(fits,[q.answer]);
  }
});

test("Négation et élision • les articles indéfinis deviennent de ou d’",()=>{
  const sentences=Array.from({length:20},(_,i)=>frenchVariant("sentence",i,{},"negation").answer);
  for(const line of sentences)assert.doesNotMatch(line,/pas (un|une|des|du) /);
  assert.ok(sentences.includes("Les fées ne dessinent pas d’étoiles."));
  assert.ok(sentences.includes("Les souris ne grignotent pas de pain."));
  assert.ok(sentences.includes("Le manchot ne pousse pas la luge."));
});

test("Formes particulières • exceptions au pluriel, verbes irréguliers et accords des sujets",()=>{
  const plurals=["animaux","chevaux","journaux","bocaux","hôpitaux","canaux","signaux","chacals","bals","festivals","régals","carnavals"];
  for(const [index,answer] of plurals.entries())
    assert.equal(frenchVariant("plural_al",index,{},"repair").answer,answer);
  assert.equal(frenchVariant("irregular",10,{},"dialogue").answer,"faites");
  assert.equal(frenchVariant("irregular",16,{},"dialogue").answer,"dites");
  const q=frenchVariant("present_er",0,{tier:2,person:2,written:true},"transform");
  assert.ok(check(q,"elle dessine"));
  assert.ok(!check(q,"il dessine"));
  const types=new Set(Array.from({length:24},(_,i)=>frenchVariant("sentence_types",i,{},"intent").answer));
  assert.equal(types.size,3);
});

test("Imparfait • le palier défi distingue mangeais, mangions, étais et avais",()=>{
  const answers=Array.from({length:18},(_,seed)=>frenchVariant("imparfait",seed,{tier:2},"dialogue").answer);
  assert.deepEqual(answers.slice(-6),["mangeais","mangeais","mangeait","mangions","mangiez","mangeaient"]);
  assert.equal(answers[0],"étais");
  assert.equal(answers[6],"avais");
});
