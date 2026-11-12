import { chromium } from 'playwright';
const browser=await chromium.launch();
const page=await (await browser.newContext({viewport:{width:1560,height:912}})).newPage();
const errs=[];
page.on('pageerror',e=>errs.push((e.stack||e.message).slice(0,300)));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
await page.goto('http://127.0.0.1:4181/',{timeout:20000});
await page.waitForSelector('.qa-sw-side-nav button',{timeout:15000});
await page.locator('[data-sw="register"]').first().click(); await sleep(700);
// 复现 cascade.mjs 完整顺序：person 下钻 → code 下钻 → 搜索选叶 → place 下钻 → code 重开
await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').click(); await sleep(300);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').first().click(); await sleep(250);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-leaf]').first().click(); await sleep(250);
await page.locator('.modal-body [data-sw-cascade="code"] [data-sw-cv]').click(); await sleep(300);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').nth(1).click(); await sleep(250);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').first().click(); await sleep(250);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-leaf]').first().click(); await sleep(300);
await page.locator('.modal-body [data-sw-cascade="code"] [data-sw-cv]').click(); await sleep(400);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-search').click(); await sleep(200);
await page.keyboard.type('睡觉'); await sleep(400);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-leaf]').first().click(); await sleep(300);
await page.locator('.modal-head').click(); await sleep(250);
// place 下钻
await page.locator('.modal-body [data-sw-cascade="place"] [data-sw-cv]').click(); await sleep(300);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').nth(2).click(); await sleep(250);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-leaf]').first().click(); await sleep(300);
// code 重开（此处报错？）
await page.locator('.modal-body [data-sw-cascade="code"] [data-sw-cv]').click(); await sleep(400);
const st=await page.evaluate(()=>{
  var ps=[].slice.call(document.querySelectorAll('.sw-cascade-panel:not([hidden])'));
  return {panels:ps.length,branches:ps.map(p=>p.querySelectorAll('.sw-cascade-row[data-branch]').length),
    leaves:ps.map(p=>p.querySelectorAll('.sw-cascade-row[data-leaf]').length),
    owners:ps.map(p=>(p.previousElementSibling&&p.previousElementSibling.getAttribute&&p.previousElementSibling.getAttribute('data-sw-cascade'))||'body')};
});
console.log('最终:',JSON.stringify(st));
console.log('ERRORS:',errs.length?errs.join('\n\n'):'无');
await browser.close();
