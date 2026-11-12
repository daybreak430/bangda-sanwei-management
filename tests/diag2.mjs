import { chromium } from 'playwright';
const browser=await chromium.launch();
const page=await (await browser.newContext({viewport:{width:1560,height:912}})).newPage();
const errs=[];
page.on('pageerror',e=>errs.push((e.stack||e.message).slice(0,400)));
await page.goto('http://127.0.0.1:4181/',{timeout:20000});
await page.waitForSelector('.qa-sw-side-nav button',{timeout:15000});
await page.locator('[data-sw="register"]').first().click(); await new Promise(r=>setTimeout(r,700));
await page.locator('.modal-body [data-sw-cascade="code"] [data-sw-cv]').click(); await sleep(400);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-search').click(); await sleep(200);
await page.keyboard.type('睡觉'); await sleep(500);
const fr=page.mainFrame();
const st=await page.evaluate(()=>({
  kw:document.querySelector('.sw-cascade-panel:not([hidden]) .sw-cascade-search')?.value,
  rows:document.querySelectorAll('.sw-cascade-panel:not([hidden]) .sw-cascade-row').length,
  leaves:document.querySelectorAll('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-leaf]').length,
  empty:document.querySelector('.sw-cascade-panel:not([hidden]) .sw-cascade-empty')?.hidden
}));
console.log(JSON.stringify(st));
console.log('ERRORS:',errs.length?errs.join('\n'):'无');
await browser.close();
