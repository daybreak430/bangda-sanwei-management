import { chromium } from 'playwright';
const browser=await chromium.launch();
const page=await (await browser.newContext({viewport:{width:1560,height:912}})).newPage();
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
await page.goto('http://127.0.0.1:4181/',{timeout:20000});
await page.waitForSelector('.qa-sw-side-nav button',{timeout:15000});
await page.locator('[data-sw="register"]').first().click(); await sleep(700);
// person 选择完成后，place 点击 → 面板归属
await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').click(); await sleep(300);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').first().click(); await sleep(250);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-leaf]').first().click(); await sleep(300);
await page.locator('.modal-body [data-sw-cascade="place"] [data-sw-cv]').click(); await sleep(500);
const st=await page.evaluate(()=>{
  var ps=[].slice.call(document.querySelectorAll('.sw-cascade-panel:not([hidden])'));
  return ps.map(p=>{
    var owner='body';
    // 面板已 reparent 到 body；找 data-key：通过 children[0] 后面的 groups 无 owner 信息 → 用 css 顺序推断不可靠。
    // 改为检查面板是否仍带 style left/top 与 modal 内 input rect 对比
    var inputs=[].slice.call(document.querySelectorAll('.modal-body [data-sw-cv]'));
    var pr=p.getBoundingClientRect();
    var nearest=inputs.map(function(i){var r=i.getBoundingClientRect();return {k:i.getAttribute('data-sw-cv'),dx:Math.abs(r.left-pr.left)}}).sort(function(a,b){return a.dx-b.dx})[0];
    return {nearest:nearest.k,branches:p.querySelectorAll('.sw-cascade-row[data-branch]').length,kw:(p.querySelector('.sw-cascade-search')||{}).value};
  });
});
console.log(JSON.stringify(st));
await browser.close();
