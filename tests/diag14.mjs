/* 保存前校验：哪个字段空 */
import { chromium } from 'playwright';
const browser=await chromium.launch();
const page=await (await browser.newContext({viewport:{width:1560,height:912}})).newPage();
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
await page.goto('http://127.0.0.1:4181/',{timeout:20000});
await page.waitForSelector('.qa-sw-side-nav button',{timeout:15000});
await page.locator('[data-sw="register"]').first().click(); await sleep(700);
await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').click(); await sleep(300);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').first().click(); await sleep(300);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-leaf]').first().click(); await sleep(300);
await page.locator('.modal-body input[data-sw-f="shift"]').fill('8点班');
await page.locator('.modal-body [data-sw-cascade="place"] [data-sw-cv]').click(); await sleep(400);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').nth(2).click(); await sleep(300);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-leaf]').first().click(); await sleep(300);
await page.locator('.modal-body [data-sw-cascade="code"] [data-sw-cv]').click(); await sleep(400);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').first().click(); await sleep(300);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').nth(1).click(); await sleep(300);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-leaf]').first().click(); await sleep(300);
const vals=await page.evaluate(()=>{
  var o={};
  ['person','punisher','place','code'].forEach(function(k){o[k]=document.querySelector('.modal-body [data-sw-cascade="'+k+'"]').dataset.value||'(空)'});
  ['shift','date','swamt','swcat','source'].forEach(function(k){o[k]=document.querySelector('.modal-body [data-sw-f="'+k+'"]').value||'(空)'});
  return o;
});
console.log(JSON.stringify(vals,null,1));
await browser.close();
