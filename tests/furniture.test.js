import test from "node:test";
import assert from "node:assert/strict";
import { fresh, validate } from "../frontend/js/core.js";
import { world, buy, wallet, place, store, onTable, compose, putBouquet, owns } from "../frontend/js/world-data.js";
import { roomSize, canPlace, settle, scenes } from "../frontend/js/world-map.js";
import { mergeStates, slim } from "../frontend/js/sync.js";
import { ATLAS } from "../frontend/js/extra-atlas.js";
import { extras } from "../frontend/js/islands.js";
test("Chaque meuble et trophée a son rendu",()=>{
  assert.equal(Object.keys(ATLAS).length,51);
  for(const {id} of extras)assert.ok(ATLAS[id],id);
});
test("Sur une table, le contenu suit le meuble et ne bloque pas la marche",()=>{
  const s=fresh(),w=world(s);s.rpg.coins=45;
  assert.ok(!onTable(s,"cake","table"));
  buy(s,"cake");buy(s,"panda");
  assert.ok(onTable(s,"cake","table"));
  assert.ok(!onTable(s,"lit","table"));
  assert.ok(!onTable(s,"panda","table"));
  const id=compose(s,["marguerite","bleuet","coquelicot"]);
  assert.ok(!putBouquet(s,id,"table"));
  assert.ok(place(s,"table",3,3));
  assert.deepEqual(validate(structuredClone(s)).world.placed.cake,{on:"table"});
  store(s,"table");assert.ok(!w.placed.cake);assert.ok(owns(s,"cake"));
  assert.equal(wallet(s),35);
  buy(s,"desk");place(s,"desk",6,4);assert.ok(putBouquet(s,id,"desk"));
  assert.ok(!onTable(s,"panda","desk"));store(s,id);
  assert.ok(onTable(s,"panda","desk"));
});
test("Le jardin agrandi et les objets de la terrasse restent après rechargement",()=>{
  const s=fresh(),w=world(s);s.rpg.coins=12;
  assert.ok(buy(s,"terrasse"));assert.ok(canPlace("terrasse",19,14,w.placed));
  place(s,"terrasse",19,14);assert.ok(onTable(s,"pot","terrasse"));
  assert.deepEqual(validate(structuredClone(s)).world.placed.terrasse,{r:"out",x:19,y:14});
  assert.deepEqual(validate(structuredClone(s)).world.placed.pot,{on:"terrasse"});
});
test("Agrandissement et bureau à droite conservés en cas de fusion",()=>{
  const s=fresh();world(s);s.rpg.coins=100;
  const a=structuredClone(s),b=structuredClone(s);
  assert.ok(!canPlace("desk",12,4,s.world.placed));
  a.world.large=true;roomSize(true);
  assert.ok(canPlace("desk",12,4,a.world.placed));
  buy(a,"desk");place(a,"desk",12,4);buy(a,"fish");onTable(a,"fish","desk");
  roomSize(false);
  const merged=mergeStates(a,b,slim(s));assert.ok(merged.world.large);
  assert.equal(merged.world.placed.desk.x,12);assert.equal(merged.world.placed.fish.on,"desk");
  assert.equal(scenes.in.w,9);
  assert.ok(!settle({fish:{on:"desk"}}).fish);
});
