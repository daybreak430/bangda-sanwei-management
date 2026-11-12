/* 完整复现 cascade.mjs：含 code 搜索选叶 → 头部点击 → 保存链路 */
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
// 保存链路第一段：person
await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').click(); await sleep(300);
var b1=await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').count();
console.log('person 分支数(应为7):',b1);
await browser.close();
