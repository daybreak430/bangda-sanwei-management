import { chromium } from 'playwright';
const browser=await chromium.launch();
const page=await (await browser.newContext({viewport:{width:1560,height:912}})).newPage();
const errs=[];
page.on('pageerror',e=>errs.push((e.stack||e.message).slice(0,400)));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
await page.goto('http://127.0.0.1:4181/',{timeout:20000});
await page.waitForSelector('.qa-sw-side-nav button',{timeout:15000});
await page.locator('[data-sw="register"]').first().click(); await sleep(700);
await page.locator('.modal-body [data-sw-cascade="code"] [data-sw-cv]').click(); await sleep(500);
const dump=await page.evaluate(()=>{
  var panel=[].slice.call(document.body.children).filter(function(x){return x.classList.contains('sw-cascade-panel')})[0];
  return {
    panelInBody:!!panel, hidden:panel?panel.hidden:null,
    rows:panel?panel.querySelectorAll('.sw-cascade-row').length:0,
    branches:panel?panel.querySelectorAll('.sw-cascade-row[data-branch]').length:0,
    leaves:panel?panel.querySelectorAll('.sw-cascade-row[data-leaf]').length:0,
    sample:panel?panel.querySelector('.sw-cascade-row').textContent.slice(0,30):''
  };
});
console.log('打开后:',JSON.stringify(dump));
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-search').click(); await sleep(200);
await page.keyboard.type('睡觉'); await sleep(500);
const dump2=await page.evaluate(()=>{
  var panel=[].slice.call(document.body.children).filter(function(x){return x.classList.contains('sw-cascade-panel')})[0];
  return {
    hidden:panel.hidden, rows:panel.querySelectorAll('.sw-cascade-row').length,
    leaves:panel.querySelectorAll('.sw-cascade-row[data-leaf]').length,
    kw:panel.querySelector('.sw-cascade-search').value
  };
});
console.log('搜索后:',JSON.stringify(dump2));
console.log('ERRORS:',errs.length?errs.join('\n\n'):'无');
await browser.close();
