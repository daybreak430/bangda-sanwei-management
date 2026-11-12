/* cascade.mjs 全序复现：code 搜索选叶 → 头部点击 → person 下钻选叶 → place 下钻选叶 → code 重开 */
import { chromium } from 'playwright';
const browser=await chromium.launch();
const page=await (await browser.newContext({viewport:{width:1560,height:912}})).newPage();
const errs=[];
page.on('pageerror',e=>errs.push((e.stack||e.message).slice(0,300)));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
await page.goto('http://127.0.0.1:4181/',{timeout:20000});
await page.waitForSelector('.qa-sw-side-nav button',{timeout:15000});
await page.locator('[data-sw="register"]').first().click(); await sleep(700);
await page.locator('.modal-body [data-sw-cascade="code"] [data-sw-cv]').click(); await sleep(300);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-search').click(); await sleep(200);
await page.keyboard.type('睡觉'); await sleep(400);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-leaf]').first().click(); await sleep(300);
await page.locator('.modal-head').click(); await sleep(250);
await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').click(); await sleep(300);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').first().click(); await sleep(300);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-leaf]').first().click(); await sleep(300);
await page.locator('.modal-body input[data-sw-f="shift"]').fill('8点班');
await page.locator('.modal-body [data-sw-cascade="place"] [data-sw-cv]').click(); await sleep(400);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').nth(2).click(); await sleep(300);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-leaf]').first().click(); await sleep(300);
console.log('place 值:',await page.locator('.modal-body [data-sw-cascade="place"] [data-sw-cv]').inputValue());
await page.locator('.modal-body [data-sw-cascade="code"] [data-sw-cv]').click(); await sleep(400);
const st=await page.evaluate(()=>{
  var ps=[].slice.call(document.querySelectorAll('.sw-cascade-panel:not([hidden])'));
  return ps.map(p=>({branches:p.querySelectorAll('.sw-cascade-row[data-branch]').length,
    leaves:p.querySelectorAll('.sw-cascade-row[data-leaf]').length,
    kw:(p.querySelector('.sw-cascade-search')||{}).value}));
});
console.log('code 重开:',JSON.stringify(st));
console.log('ERRORS:',errs.length?errs.join('\n\n'):'无');
await browser.close();
