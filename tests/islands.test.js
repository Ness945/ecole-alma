import test from "node:test";
import assert from "node:assert/strict";
import { fresh,validate } from "../frontend/js/core.js";
import { slim,mergeStates } from "../frontend/js/sync.js";
import { buy,world,place,wallet,catalog } from "../frontend/js/world-data.js";
import { extras,islands } from "../frontend/js/islands.js";
import { canPlace,freePlace,grid,route,scenes } from "../frontend/js/world-map.js";
test("Chaque nouvel objet peut être acheté une fois et retrouvé dans son décor",()=>{
  assert.equal(new Set(catalog.map(it=>it.id)).size,catalog.length);
  for(const {id,price,tab} of extras){
    const s=fresh(),w=world(s);
    s.rpg.coins=price-1;
    assert.equal(buy(s,id),false);
    s.rpg.coins++;
    assert.ok(buy(s,id));
    assert.equal(buy(s,id),false);
    const pos=freePlace(id,...scenes[tab].start,w.placed);
    assert.ok(pos,id);assert.ok(place(s,id,...pos));
    const saved=validate(structuredClone(s));
    assert.equal(wallet(saved),0);
    assert.deepEqual(saved.world.placed[id],w.placed[id]);
  }
});
test("Les douze trésors restent accessibles après installation de toutes les collections",()=>{
  for(const id of Object.keys(islands)){
    const placed={},scene=scenes[id];
    for(const it of extras.filter(it=>it.tab===id)){
      for(const spot of scene.spots)assert.equal(canPlace(it.id,...spot.at,placed),false);
      const [x,y]=freePlace(it.id,8,7,placed);
      placed[it.id]={r:id,x,y};
    }
    const g=grid(id,placed);
    for(const spot of scene.spots)assert.deepEqual(route(g,scene.start,spot.at).at(-1),spot.at);
  }
});
test("Les découvertes des deux appareils se cumulent sans doublon",()=>{
  const base=fresh();world(base);
  const a=structuredClone(base),b=structuredClone(base);
  a.world.found=["lagoon0","sky2","faux"];b.world.found=["sky2","frost1"];
  assert.deepEqual(mergeStates(a,b,slim(base)).world.found.sort(),["frost1","lagoon0","sky2"]);
});
