/* 级联：PC Element 多列 hover 面板 + APP Vant 底部弹层 + 登记保存全链路 */
import { chromium } from 'playwright';
const browser=await chromium.launch();
const page=await (await browser.newContext({viewport:{width:1560,height:912}})).newPage();
const errs=[];
page.on('pageerror',e=>errs.push((e.stack||e.message).slice(0,300)));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const step=(ok,msg)=>{console.log((ok?'✔':'✘')+' '+msg);if(!ok)process.exitCode=1};
await page.goto('http://127.0.0.1:4181/',{timeout:20000});
await page.waitForSelector('.qa-sw-side-nav button',{timeout:15000});

/* ---------- PC：Element 多列 hover 面板 ---------- */
await page.locator('[data-sw="register"]').first().click(); await sleep(600);
await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').click(); await sleep(300);
const panelSel='.sw-cascade-panel:not([hidden])';
step(await page.locator(panelSel+' .sw-c-row[data-branch="1"]').first().isVisible(),'第一列：部门列表');
await page.locator(panelSel+' .sw-c-row[data-branch="1"]').first().hover(); await sleep(300);
step((await page.locator(panelSel+' .sw-c-col').count())===2,'hover 展开第二列（人员）');
step(await page.locator(panelSel+' .sw-c-row[data-branch="1"]').first().evaluate(el=>el.classList.contains('active')),'路径列高亮 active');
await page.locator(panelSel+' .sw-c-col').nth(1).locator('.sw-c-row[data-leaf]').first().click(); await sleep(300);
step((await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').inputValue()).length>0,'选中人员回填');

/* 处罚原因：级别 → 类别 → 条款（hover 逐级） */
await page.locator('.modal-body [data-sw-cascade="code"] [data-sw-cv]').click(); await sleep(300);
await page.locator(panelSel+' .sw-c-row[data-branch="1"]').nth(1).hover(); await sleep(300);
step((await page.locator(panelSel+' .sw-c-col').count())===2,'第二列：处罚类别');
await page.locator(panelSel+' .sw-c-col').nth(1).locator('.sw-c-row[data-branch="1"]').first().hover(); await sleep(300);
step((await page.locator(panelSel+' .sw-c-col').count())===3,'第三列：条款叶子');
const clauseRow=page.locator(panelSel+' .sw-c-col').nth(2).locator('.sw-c-row[data-leaf]').first();
await clauseRow.click(); await sleep(300);
const swamt=await page.locator('.modal-body [data-sw-f="swamt"]').inputValue();
step(swamt.length>0,'金额联动回填: '+swamt);

/* 搜索平铺（无编号 + 路径副标） */
await page.locator('.modal-body [data-sw-cascade="code"] [data-sw-cv]').click(); await sleep(300);
await page.locator(panelSel+' .sw-cascade-search').fill('睡觉'); await sleep(400);
const flatN=await page.locator(panelSel+' .sw-c-row[data-leaf]').count();
step(flatN>=1,'搜索平铺命中: '+flatN);
const flatTxt=await page.locator(panelSel+' .sw-c-row[data-leaf]').first().textContent();
step(flatTxt.indexOf('YB-')<0,'搜索行无编号前缀');
const pp=await page.locator(panelSel+' .sw-c-row[data-leaf] .pp').first().textContent();
step(pp.indexOf('三违')>=0,'搜索行含路径: '+pp.trim());
await page.locator('.modal-head').click(); await sleep(250);
step((await page.locator('.sw-cascade-panel:not([hidden])').count())===0,'点击外部收起面板');

/* 附件上传（真实文件：2 png） */
await page.locator('.modal-body [data-sw-file]').setInputFiles([
  {name:'photo1.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==','base64')},
  {name:'photo2.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==','base64')},
]);
await sleep(400);
step((await page.locator('.modal-body .sw-up-card img').count())===2,'图片缩略卡片: 2');

/* 完整保存链路（逐级选择后保存） */
await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').click(); await sleep(300);
await page.locator(panelSel+' .sw-c-row[data-branch="1"]').first().click(); await sleep(250);
await page.locator(panelSel+' .sw-c-col').nth(1).locator('.sw-c-row[data-leaf]').first().click(); await sleep(250);
await page.locator('.modal-body input[data-sw-f="shift"]').fill('8点班');
await page.locator('.modal-body [data-sw-cascade="punisher"] [data-sw-cv]').click(); await sleep(300);
await page.locator(panelSel+' .sw-c-row[data-branch="1"]').first().click(); await sleep(250);
await page.locator(panelSel+' .sw-c-col').nth(1).locator('.sw-c-row[data-leaf]').first().click(); await sleep(250);
await page.locator('.modal-body [data-sw-cascade="place"] [data-sw-cv]').click(); await sleep(300);
await page.locator(panelSel+' .sw-c-row[data-branch="1"]').nth(2).click(); await sleep(250);
await page.locator(panelSel+' .sw-c-col').nth(1).locator('.sw-c-row[data-leaf]').first().click(); await sleep(250);
await page.locator('.modal-body [data-sw-cascade="code"] [data-sw-cv]').click(); await sleep(300);
await page.locator(panelSel+' .sw-c-row[data-branch="1"]').first().hover(); await sleep(250);
await page.locator(panelSel+' .sw-c-col').nth(1).locator('.sw-c-row[data-branch="1"]').first().hover(); await sleep(250);
await page.locator(panelSel+' .sw-c-col').nth(2).locator('.sw-c-row[data-leaf]').first().click(); await sleep(300);
await page.locator('button',{hasText:'保存登记'}).last().click(); await sleep(800);
step(/已登记三违记录/.test(await page.locator('#toast').textContent()),'登记保存成功');

/* ---------- APP：Vant 底部弹层 ---------- */
await page.evaluate(()=>localStorage.setItem('bonda-qa-flow',JSON.stringify({pcRole:'fin'})));
await page.click('#toApp'); await sleep(600);
await page.click('.app-icon[data-swapp-open]'); await sleep(500);
await page.click('.swapp-fab'); await sleep(600);
await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').click(); await sleep(400);
step(await page.locator('.sw-cascade-sheet').isVisible(),'APP 底部弹层打开');
step(await page.locator('.sw-cascade-mask').isVisible(),'遮罩层显示');
step((await page.locator('.sw-casc-row[data-branch="1"]').count())>=1,'弹层第一级列表');
await page.locator('.sw-casc-row[data-branch="1"]').first().click(); await sleep(300);
step((await page.locator('.sw-casc-tab').count())===2,'已选 tab 生成（部门 + 请选择）');
await page.locator('.sw-casc-row[data-leaf]').first().click(); await sleep(400);
step((await page.locator('.sw-cascade-sheet').count())===0,'选中后弹层关闭');
step((await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').inputValue()).length>0,'APP 级联回填');
/* 再次打开回显勾选 */
await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').click(); await sleep(400);
step(await page.locator('.sw-casc-row.sel').first().isVisible(),'再次打开勾选回显');
await page.locator('.sw-casc-x').click(); await sleep(300);
step((await page.locator('.sw-cascade-sheet').count())===0,'× 关闭弹层');
/* 搜索平铺 */
await page.locator('.modal-body [data-sw-cascade="code"] [data-sw-cv]').click(); await sleep(400);
await page.locator('.sw-cascade-sheet .sw-cascade-search').fill('睡觉'); await sleep(400);
step(await page.locator('.sw-casc-row[data-leaf]').first().isVisible(),'弹层搜索平铺');
await page.locator('.sw-cascade-mask').click({position:{x:10,y:10}}); await sleep(300);
step((await page.locator('.sw-cascade-sheet').count())===0,'遮罩点击关闭');

console.log('ERRORS:',errs.length?errs.join(' | '):'无');
await browser.close();
