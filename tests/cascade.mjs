/* 级联逐级下钻 + 搜索平铺 + 登记保存全链路 */
import { chromium } from 'playwright';
const browser=await chromium.launch();
const page=await (await browser.newContext({viewport:{width:1560,height:912}})).newPage();
const errs=[];
page.on('pageerror',e=>errs.push((e.stack||e.message).slice(0,300)));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const step=(ok,msg)=>{console.log((ok?'✔':'✘')+' '+msg);if(!ok)process.exitCode=1};
await page.goto('http://127.0.0.1:4181/',{timeout:20000});
await page.waitForSelector('.qa-sw-side-nav button',{timeout:15000});

// 当事人：部门 → 人员
await page.locator('[data-sw="register"]').first().click(); await sleep(600);
await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').click(); await sleep(300);
step(await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').first().isVisible(),'第一级：部门列表');
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').first().click(); await sleep(250);
step(await page.locator('.sw-cascade-panel:not([hidden]) .sw-crumbs .cb').nth(1).isVisible(),'面包屑进入部门');
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-leaf]').first().click(); await sleep(250);
step((await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').inputValue()).length>0,'选中人员回填');

// 处罚原因：级别 → 类别 → 条款
await page.locator('.modal-body [data-sw-cascade="code"] [data-sw-cv]').click(); await sleep(300);
step(await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').count()>=1,'第一级：级别列表');
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').nth(1).click(); await sleep(250);
step(await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').count()>=1,'第二级：处罚类别');
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').first().click(); await sleep(250);
const clauseRow=page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-leaf]').first();
step(await clauseRow.isVisible(),'第三级：条款叶子');
await clauseRow.click(); await sleep(300);
const swamt=await page.locator('.modal-body [data-sw-f="swamt"]').inputValue();
step(swamt.length>0,'金额联动回填: '+swamt);

// 搜索平铺（无编号）
await page.locator('.modal-body [data-sw-cascade="code"] [data-sw-cv]').click(); await sleep(300);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-search').click(); await sleep(200);
await page.keyboard.type('睡觉'); await sleep(400);
const searchTxt=await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-leaf]').first().textContent();
step(searchTxt.indexOf('YB-')<0,'搜索行无编号前缀: '+searchTxt.trim().slice(0,30));
await page.locator('.modal-head').click(); await sleep(250); /* 点击弹窗头部收起级联面板 */

// 附件上传（真实文件：1 png + 2 假视频名）
await page.locator('.modal-body [data-sw-file]').setInputFiles([
  {name:'photo1.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==','base64')},
  {name:'photo2.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==','base64')},
]);
await sleep(400);
step((await page.locator('.modal-body .sw-up-card img').count())===2,'图片缩略卡片: 2');
await page.screenshot({path:'/tmp/bd-light/cascade-register.png'});

// 完整保存链路（逐级下钻后保存，顺序与真实操作一致）
await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').click(); await sleep(300);
await page.waitForSelector('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]');
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').first().click(); await sleep(300);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-leaf]').first().click(); await sleep(300);
await page.locator('.modal-body input[data-sw-f="shift"]').fill('8点班');
await page.locator('.modal-body [data-sw-cascade="punisher"] [data-sw-cv]').click(); await sleep(300);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').first().click(); await sleep(300);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-leaf]').first().click(); await sleep(300);
await page.locator('.modal-body [data-sw-cascade="place"] [data-sw-cv]').click(); await sleep(400);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').nth(2).click(); await sleep(300);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-leaf]').first().click(); await sleep(300);
await page.locator('.modal-body [data-sw-cascade="code"] [data-sw-cv]').click(); await sleep(400);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').first().click(); await sleep(300);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-branch]').nth(1).click(); await sleep(300);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-cascade-row[data-leaf]').first().click(); await sleep(300);
await page.locator('button',{hasText:'保存登记'}).last().click(); await sleep(800);
step(/已登记三违记录/.test(await page.locator('#toast').textContent()),'登记保存成功');
console.log('ERRORS:',errs.length?errs.join(' | '):'无');
await browser.close();
