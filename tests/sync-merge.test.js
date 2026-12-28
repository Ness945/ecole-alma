// Deux appareils qui jouent à tour de rôle ou en même temps : rien ne se perd, rien ne compte deux fois.
import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fresh, record, validate } from "../frontend/js/core.js";
import { village } from "../frontend/js/village.js";
import { impose, liftImposed, pending } from "../frontend/js/imposed.js";
import { linkFor, newCode, readLink, serviceUrl, syncOnce } from "../frontend/js/sync.js";
import worker from "../worker/sync-worker.js";
const cloud = () => {
  const m = new Map(), env = { SYNC: { get: async (k) => m.get(k) ?? null, put: async (k, v) => void m.set(k, v) } };
  return (url, init = {}) => worker.fetch(new Request(url, init), env);
};
const pair = (send, config) => {
  const device = (state) => ({
    state, memo: {},
    async sync(apply = true, f = send) {
      const r = await syncOnce(this.state, config, f, this.memo);
      if (apply) this.state = validate(r.state);
      r.settle(apply || !r.changed);
      this.memo = JSON.parse(JSON.stringify(this.memo));
      return r;
    },
    edit(fn, at) { fn(this.state); this.state.modified = at; },
  });
  return [device(fresh()), device(fresh())];
};
const config = () => ({ url: "https://sync.test", code: newCode() });

test("pièces, réglages, session, village et vocabulaire suivent des deux côtés", async () => {
  const [a, b] = pair(cloud(), config());
  a.edit((s) => { s.rpg.coins = 50; s.stars = 10; s.name = "Test"; village(s).xp = 4; }, 1);
  await a.sync(); await b.sync();
  assert.equal(b.state.rpg.coins, 50);
  a.edit((s) => { s.rpg.coins -= 20; s.settings.pin = "4321"; s.stars += 3; s.village.xp += 1; }, 2);
  b.edit((s) => { s.rpg.coins += 10; s.settings.slow = true; s.stars += 5; s.village.xp += 2; s.village.name = "Prune"; }, 3);
  await a.sync(); await b.sync(); await a.sync();
  for (const s of [a.state, b.state]) {
    assert.equal(s.rpg.coins, 40);
    assert.equal(s.stars, 18);
    assert.equal(s.village.xp, 7);
    assert.equal(s.village.name, "Prune");
    assert.deepEqual([s.settings.pin, s.settings.slow], ["4321", true]);
  }
  // Un réglage retiré reste retiré.
  a.edit((s) => delete s.settings.pin, 4);
  await a.sync(); await b.sync();
  assert.equal(b.state.settings.pin, undefined);
  assert.equal((await b.sync()).pushed, false, "au repos, plus aucun envoi");
  assert.equal((await a.sync()).pushed, false);
});
test("un échange pendant une mission, puis une réponse perdue, ne comptent rien deux fois", async () => {
  const send = cloud(), [a, b] = pair(send, config());
  a.edit((s) => (s.rpg.coins = 10), 1);
  await a.sync(); await b.sync();
  a.edit((s) => (s.rpg.coins += 10), 2);
  b.edit((s) => (s.rpg.coins += 5), 3);
  await b.sync();
  await a.sync(false);
  a.edit((s) => (s.rpg.coins += 1), 4);
  await a.sync(false); await a.sync(); await b.sync();
  assert.equal(a.state.rpg.coins, 26);
  assert.equal(b.state.rpg.coins, 26);
  a.edit((s) => (s.rpg.coins += 10), 5);
  await assert.rejects(a.sync(true, async (u, i) => { const r = await send(u, i); if (i.method === "PUT") throw Error("réponse perdue"); return r; }));
  await a.sync(); await b.sync(); await a.sync();
  assert.equal(a.state.rpg.coins, 36);
  assert.equal(b.state.rpg.coins, 36);
});
test("thème imposé à distance, validé ailleurs, puis levé", async () => {
  const [a, b] = pair(cloud(), config());
  a.edit((s) => impose(s, { theme: "times", skills: ["tables"], goal: 2 }, 10), 10);
  await a.sync(); await b.sync();
  assert.equal(pending(b.state).length, 1);
  b.edit((s) => { for (const at of [11, 12]) record(s, "tables", { correct: true, assisted: false, skip: false, dimension: "production", fingerprint: "f" + at }, at); s.imposed.items[0].done = 12; }, 12);
  await b.sync(); await a.sync();
  assert.equal(pending(a.state).length, 0);
  assert.equal(a.state.imposed.items[0].done, 12);
  a.edit((s) => liftImposed(s, "times", 20), 20);
  await a.sync(); await b.sync();
  assert.deepEqual(b.state.imposed.items, []);
});
test("la même leçon travaillée sur deux appareils garde toutes ses preuves", async () => {
  const [a, b] = pair(cloud(), config());
  const answer = (at) => (s) => { s.skills.addition.status = "seen"; record(s, "addition", { correct: true, assisted: false, skip: false, dimension: "production", fingerprint: "f" + at }, at); };
  a.edit(answer(5), 5); b.edit(answer(6), 6);
  await a.sync(); await b.sync(); await a.sync();
  assert.equal(a.state.skills.addition.evidence.length, 2);
  assert.equal(a.state.history.length, 2);
});
test("mission reprise ailleurs puis terminée : elle ne revient pas", async () => {
  const [a, b] = pair(cloud(), config());
  const session = { contentRevision: 2, progressive: true, id: "m1", queue: ["addition", "addition"], index: 0, seed: 1, started: 1, mode: "normal", draft: "", assisted: false, feedback: "", confidence: "", answered: false, order: [] };
  a.edit((s) => { s.skills.addition.status = "seen"; s.session = session; }, 1);
  await a.sync(); await b.sync();
  assert.equal(b.state.session.id, "m1");
  b.edit((s) => { s.session.index = 1; }, 2);
  await b.sync(); await a.sync();
  assert.equal(a.state.session.index, 1);
  b.edit((s) => { s.session = null; s.completed.push("m1"); }, 3);
  a.edit((s) => { s.session.draft = "4"; }, 4);
  await b.sync(); await a.sync();
  assert.equal(a.state.session, null);
});
test("adresses acceptées et lien pour l'autre appareil", () => {
  assert.equal(serviceUrl("192.168.1.20/academie-sync.php"), "http://192.168.1.20/academie-sync.php");
  assert.equal(serviceUrl("http://nas.local/academie-sync.php"), "http://nas.local/academie-sync.php");
  assert.equal(serviceUrl("sync.exemple.dev/"), "https://sync.exemple.dev");
  for (const bad of ["", "http://exemple.com/a.php", "javascript:alert(1)", "http://192.168.1.20.exemple.com/a.php"]) assert.equal(serviceUrl(bad), bad.startsWith("javascript") ? serviceUrl(bad) : null, bad);
  const c = { url: "http://192.168.1.20/academie-sync.php", code: newCode() };
  assert.deepEqual(readLink(new URL(linkFor("https://x.test/app/", c)).hash), c);
  assert.equal(readLink("#relier=http%3A%2F%2Fexemple.com~AAAAABBBBBCCCCCDDDDD"), null);
});
test("service pour le NAS : même échange, conflits et adresses invalides", { skip: spawnSync("php", ["-v"]).status !== 0 && "PHP absent" }, async () => {
  const data = mkdtempSync(join(tmpdir(), "nas-"));
  const php = spawn("php", ["-S", "127.0.0.1:4191", "-t", "nas"], { env: { ...process.env, ACADEMIE_DATA: data }, stdio: "ignore" });
  const url = "http://127.0.0.1:4191/academie-sync.php";
  try {
    for (let i = 0; i < 50; i++) { try { await fetch(url); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    assert.match(await (await fetch(url)).text(), /Tout est prêt/);
    const c = { url, code: newCode() }, [a, b] = pair((u, i) => fetch(u, i), c);
    a.edit((s) => (s.rpg.coins = 7), 1);
    await a.sync(); await b.sync();
    assert.equal(b.state.rpg.coins, 7);
    b.edit((s) => (s.rpg.coins = 9), 2);
    await b.sync(); await a.sync();
    assert.equal(a.state.rpg.coins, 9);
    const id = readdirSync(data).find((f) => /^[0-9a-f]{64}\.php$/.test(f)).slice(0, 64);
    const post = async (body, q = id) => (await fetch(`${url}?id=${q}`, { method: "POST", body })).json();
    assert.deepEqual(await post('{"base":0,"data":"QUJD"}'), { conflict: true });
    assert.deepEqual(await post('{"base":2,"data":"<?php"}'), { error: "format" });
    assert.deepEqual(await post("{}", "../../etc"), { error: "id" });
    assert.deepEqual(await post("x".repeat(400001)), { error: "too large" });
    assert.equal((await fetch(url)).headers.get("access-control-allow-origin"), "https://ness945.github.io");
  } finally {
    php.kill();
  }
});
