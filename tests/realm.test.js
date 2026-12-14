import test from "node:test";
import assert from "node:assert/strict";
import { fresh, validate } from "../frontend/js/core.js";
import { purchase } from "../frontend/js/rpg.js";
import { currentWish, toggleWish, wishCard } from "../frontend/js/realm.js";
import { homeView } from "../frontend/js/rpg-ui.js";

test("Un souhait se conserve, se remplace et se retire sans achat", () => {
  const state = fresh();
  toggleWish(state, "dress-rose");
  assert.equal(currentWish(validate(state)).id, "dress-rose");
  assert.match(wishCard(state), /Encore 15 pièces/);
  toggleWish(state, "roof-rose");
  assert.equal(currentWish(state).kind, "castle");
  toggleWish(state, "roof-rose");
  assert.deepEqual(state, fresh());
  toggleWish(state, "dress-rose");
  assert.equal(purchase(state, "dress-rose"), false);
  assert.equal(currentWish(state).id, "dress-rose");
  state.rpg.coins = 15;
  assert.match(wishCard(state), /assez de pièces/);
  assert.ok(purchase(state, "dress-rose"));
  assert.equal(currentWish(state), null);
  assert.equal(validate(state).rpg.coins, 0);
  state.rpg.wish = "inconnu";
  assert.throws(() => validate(state));
});

test("Le royaume interactif laisse les sauvegardes et missions inchangées", () => {
  const state = fresh();
  const html = homeView(state);
  assert.equal(html.match(/data-action="realm-firefly"/g).length, 3);
  for (const action of ["realm-dance", "realm-wave", "realm-magic", "realm-time", "realm-talk", "wish-shop", "missions", "bilan"])
    assert.ok(html.includes('data-action="' + action + '"'));
  assert.deepEqual(state, fresh());
});
