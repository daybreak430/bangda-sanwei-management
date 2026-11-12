import { chromium } from 'playwright';
const browser=await chromium.launch();
const page=await (await browser.newContext({viewport:{width:1560,height:912}})).newPage();
const errs=[];
page.on('pageerror',e=>errs.push((e.stack||e.message).slice(0,400)));
await page.goto('http://127.0.0.1:4181/',{timeout:20000});
await page.waitForSelector('.qa-sw-side-nav button',{timeout:15000});
await page.locator('.pc-tab.active').textContent().then(t=>console.log('active:',t));
await page.locator('[data-sw="register"]').first().click({timeout:8000}).catch(e=>console.log('register click 失败:',e.message.slice(0,80)));
await page.waitForTimeout(800);
const fr=page.frames().find(f=>f.url()==='about:blank');
const st=await page.evaluate(()=>({
  modal:document.getElementById('modalMask')?document.getElementById('modalMask').classList.contains('open'):'no-mask',
  fields:[].slice.call(document.querySelectorAll('[data-sw-field]')).map(f=>f.getAttribute('data-sw-field')).join(','),
  title:(document.getElementById('modalTitle')||{}).textContent
}));
console.log(JSON.stringify(st,null,1));
console.log('ERRORS:',errs.length?errs.join('\n\n'):'无');
await browser.close();
