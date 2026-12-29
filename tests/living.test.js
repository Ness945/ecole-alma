import test from "node:test";
import assert from "node:assert/strict";
import { fresh } from "../frontend/js/core.js";
import { world, buy, wallet, itemOf, place, cleanWorld, mergeWorld } from "../frontend/js/world-data.js";
import { freePlace } from "../frontend/js/world-map.js";
import { LIVING } from "../frontend/js/living-atlas.js";
import { actions } from "../frontend/js/living.js";

test("Chaque nouveau meuble a un rendu, une place et une activité",()=>{
  for(const id of ["easel","cuisine","scope","swing","jump","feeder"]){
    const s=fresh(),w=world(s);
    s.rpg.coins=100;
    const before=wallet(s);
    assert.ok(LIVING[id]&&actions[id],id);
    assert.ok(buy(s,id));
    assert.equal(buy(s,id),false);
    assert.equal(wallet(s),before-itemOf(id).price);
    const at=freePlace(id,3,4,w.placed);
    assert.ok(at,id);
    assert.ok(place(s,id,...at));
    assert.equal(cleanWorld(w).placed[id].r,itemOf(id).tab);
  }
});
test("Les créations se synchronisent indépendamment et le meilleur score reste",()=>{
  const base=fresh();world(base);
  const a=structuredClone(base),b=structuredClone(base),out=structuredClone(base);
  Object.assign(a.world,{drawing:"ab0".repeat(48),record:14});
  Object.assign(b.world,{song:[[12,0],[1,300]],record:17});
  mergeWorld(out,a,b,base);
  assert.deepEqual(out.world.song,b.world.song);
  assert.equal(out.world.drawing,a.world.drawing);
  assert.equal(out.world.record,17);
});
test("Les créations illisibles sont ignorées sans perdre le lit",()=>{
  for(const song of [[[13,0]],[[1,-1]],[[2,2501]],Array(97).fill([0,5])]){
    const w=cleanWorld({...world(fresh()),song,drawing:"z".repeat(144),record:-1});
    assert.ok(w.placed.lit);
    assert.equal(w.song,undefined);
    assert.equal(w.drawing,undefined);
    assert.equal(w.record,undefined);
  }
});
