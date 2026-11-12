/* 精确复现保存报错：登记弹窗点保存（字段全满）*/
import { chromium } from 'playwright';
const browser=await chromium.launch();
const page=await (await browser.newContext({viewport:{width:1560,height:912}})).newPage();
const errs=[];
page.on('pageerror',e=>errs.push((e.stack||e.message).slice(0,500)));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
await page.goto('http://127.0.0.1:4181/',{timeout:20000});
await page.waitForSelector('.qa-sw-side-nav button',{timeout:15000});
await page.locator('[data-sw="register"]').first().click(); await sleep(700);
await page.evaluate(()=>{window.__swRegFillDemo()});
await sleep(300);
await page.locator('button',{hasText:'保存登记'}).last().click(); await sleep(800);
console.log('toast:',await page.locator('#toast').textContent());
console.log('ERRORS:',errs.length?errs.join('\n\n'):'无');
await browser.close();
