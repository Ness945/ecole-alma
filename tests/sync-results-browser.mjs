import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {launch} from './browser-launch.mjs';
const {chromium}=createRequire(import.meta.url)(process.argv[2]||'playwright');
const browser=await launch(chromium);
try{
 const page=await browser.newPage();
 await page.route('https://sync-test.invalid/**',route=>route.fulfill({status:route.request().method()==='GET'?404:200,contentType:'application/json',body:route.request().method()==='GET'?'{}':'{"rev":1}'}));
 await page.goto(process.argv[3]||'http://localhost:4173/');
 await page.locator('[data-action="parent-gate"]').click();await page.locator('#gate').fill('56');await page.getByRole('button',{name:'Ouvrir',exact:true}).click();await page.locator('[data-tab="settings"]').click();
 await page.locator('#sync-url').fill('https://sync-test.invalid');await page.getByRole('button',{name:'Créer un code'}).click();await page.getByRole('button',{name:'Activer',exact:true}).click();
 await page.locator('[data-sync-status]').filter({hasText:'Synchronisé à'}).waitFor();
 // Une section ouverte et le même nœud DOM doivent survivre à l'échange automatique.
 await page.evaluate(()=>{const d=document.createElement('details');d.id='result-open';d.innerHTML='<summary>Résultats ouverts</summary><p>Lecture en cours</p>';document.querySelector('main').append(d);d.open=true;window.resultNode=d;});
 await page.locator('#profile-name').fill('Alma');
 await page.waitForTimeout(6500);
 assert.ok(await page.evaluate(()=>document.querySelector('#result-open')===window.resultNode&&window.resultNode.open));
 await page.getByRole('button',{name:'Synchroniser maintenant'}).click();await page.locator('[data-sync-status]').filter({hasText:'Synchronisé à'}).waitFor();
 assert.ok(await page.evaluate(()=>document.querySelector('#result-open')===window.resultNode&&window.resultNode.open));
 await page.route('https://sync-test.invalid/**',route=>route.abort());
 await page.getByRole('button',{name:'Synchroniser maintenant'}).click();await page.locator('[data-sync-status]').filter({hasText:'injoignable'}).waitFor();
 assert.ok(await page.evaluate(()=>document.querySelector('#result-open')===window.resultNode&&window.resultNode.open));
 assert.equal(await page.locator('#profile-name').inputValue(),'Alma');
 console.log('Résultats ouverts conservés : sync automatique, manuelle et erreur réseau.');
}finally{await browser.close();}
