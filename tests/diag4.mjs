import { chromium } from 'playwright';
const browser=await chromium.launch();
const page=await (await browser.newContext({viewport:{width:1560,height:912}})).newPage();
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
await page.goto('http://127.0.0.1:4181/',{timeout:20000});
await page.waitForSelector('.qa-sw-side-nav button',{timeout:15000});
await page.locator('[data-sw="register"]').first().click(); await sleep(700);
// 复现：code 级联打开 → 搜索"睡觉" → 点叶子 → 再打开 code
await page.locator('.modal-body [data-sw-cascade="code"] [data-sw-cv]').click(); await sleep(400);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-search').click(); await sleep(200);
await page.keyboard.type('睡觉'); await sleep(400);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-leaf]').first().click(); await sleep(300);
// 再打开
await page.locator('.modal-body [data-sw-cascade="code"] [data-sw-cv]').click(); await sleep(500);
const st=await page.evaluate(()=>{
  var panels=[].slice.call(document.querySelectorAll('.sw-cascade-panel:not([hidden])'));
  return {panels:panels.length,rows:panels.map(p=>p.querySelectorAll('.sw-cascade-row').length),
    kw:panels.map(p=>(p.querySelector('.sw-cascade-search')||{}).value),
    branches:panels.map(p=>p.querySelectorAll('.sw-cascade-row[data-branch]').length)};
});
console.log('重开后:',JSON.stringify(st));
await browser.close();
