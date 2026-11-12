import { chromium } from 'playwright';
const browser=await chromium.launch();
const page=await (await browser.newContext({viewport:{width:1560,height:912}})).newPage();
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
await page.goto('http://127.0.0.1:4181/',{timeout:20000});
await page.waitForSelector('.qa-sw-side-nav button',{timeout:15000});
await page.locator('[data-sw="register"]').first().click(); await sleep(700);
// person 下钻选择后 → place 直开
await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').click(); await sleep(300);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').first().click(); await sleep(250);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-leaf]').first().click(); await sleep(300);
await page.locator('.modal-body [data-sw-cascade="place"] [data-sw-cv]').click(); await sleep(400);
const st=await page.evaluate(()=>{
  var p=document.querySelector('.sw-cascade-panel:not([hidden])');
  return {branches:[].slice.call(p.querySelectorAll('.sw-cascade-row[data-branch]')).map(b=>b.textContent.trim())};
});
console.log('person 后 place 直开:',JSON.stringify(st));
await browser.close();
