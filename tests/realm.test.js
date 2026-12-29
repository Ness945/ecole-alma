import test from "node:test";
import assert from "node:assert/strict";
import { fresh } from "../frontend/js/core.js";
import { gardenHome, places } from "../frontend/js/home.js";
test("l’accueil montre quatre portes, Luna et la mission en cours, sans toucher à la sauvegarde", () => {
  const state = fresh(), first = gardenHome(state);
  assert.deepEqual([...first.matchAll(/garden-door [^>]*data-action="(\w+)"/g)].map((m) => m[1]), ["start", "missions", "world", "adventures"]);
  assert.match(first, /data-action="realm-talk"/);
  assert.deepEqual(state, fresh());
  state.name = "<b>Alma";
  state.session = { mode: "normal" };
  const html = gardenHome(state);
  assert.match(html, /data-action="resume"/);
  assert.match(html, /Bonjour &lt;b&gt;Alma/);
  assert.doesNotMatch(gardenHome(state, true), /garden-enter/, "révision à finir : le jardin attend");
});
test("les lieux qui passaient par l’ancien royaume gardent une entrée", () => {
  const html = places(fresh());
  for (const a of ["town-open", "town-pet", "album", "story", "science"]) assert.ok(html.includes(`data-action="${a}"`), a);
});
