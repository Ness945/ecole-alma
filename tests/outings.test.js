import test from "node:test";
import assert from "node:assert/strict";
import { fresh } from "../frontend/js/core.js";
import { shops, trips, boards, stampIds, souvenirs, validStamps, trailStep } from "../frontend/js/outings.js";
import { grid, scenes, route } from "../frontend/js/world-map.js";
import { itemOf, owns, onTable, world, wallet, buy, cleanWorld, mergeWorld } from "../frontend/js/world-data.js";

test("Toutes les boutiques sont accessibles et utilisent le même catalogue",()=>{
  assert.equal(shops.length,7);
  for(const s of shops){
    for(const id of s.shelf)assert.ok(itemOf(id),id);
    const door=scenes.rue.spots[s.index].use;
    assert.deepEqual(route(grid("rue"),scenes.rue.start,door).at(-1),door);
  }
  assert.equal(Object.keys(trips).length,4);
  assert.equal(validStamps([...stampIds,...stampIds,"faux"]).length,19);
});
test("Sur chaque parcours, les trois objets et la sortie sont accessibles",()=>{
  for(const b of boards){
    const reached=new Set([20]);
    for(const at of reached)for(let i=0;i<25;i++)if(trailStep(b,at,i))reached.add(i);
    const cells=[...b.join("")];
    assert.equal(cells[4],".");
    assert.equal(cells[20],".");
    assert.equal(cells.filter(c=>c==="*").length,3);
    cells.forEach((c,i)=>{if(c==="*"||i===4)assert.ok(reached.has(i))});
    assert.ok(!trailStep(b,4,5));
  }
});
test("Les cinq souvenirs restent gratuits, liés aux tampons et posables après synchronisation",()=>{
  for(const {id,need} of souvenirs){
    const s=fresh(),t=fresh(),out=fresh();
    world(s).stamps=need.slice(1);
    world(t).stamps=[need[0]];
    const cost=wallet(out);
    assert.ok(!owns(s,id)&&!buy(s,id)&&!onTable(s,id,"table"));
    mergeWorld(out,s,t);
    assert.ok(owns(out,id)&&onTable(out,id,"table"));
    assert.equal(cleanWorld(out.world).placed[id].on,"table");
    assert.equal(wallet(out),cost);
    assert.equal(cleanWorld({...out.world,stamps:["inconnu"]}).placed[id],undefined);
  }
});
