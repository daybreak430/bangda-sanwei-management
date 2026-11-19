/* 级联：PC Element el-cascader（hover 多列 / 搜索 / 保存链路）+ APP Vant 底部弹层全链路 */
import { chromium } from 'playwright';
const browser=await chromium.launch();
const page=await (await browser.newContext({viewport:{width:1560,height:912}})).newPage();
const errs=[];
page.on('pageerror',e=>errs.push((e.stack||e.message).slice(0,300)));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const step=(ok,msg)=>{console.log((ok?'✔':'✘')+' '+msg);if(!ok)process.exitCode=1};
const dropSel='.el-cascader__dropdown:not([style*="display: none"])';
await page.goto('http://127.0.0.1:4181/',{timeout:20000});
await page.waitForSelector('.sw-pc',{timeout:15000});
await sleep(500);

/* 登记三违入口在台账页（总览页已按口径移除该按钮） */
await page.locator('.qa-sw-side-nav button', { hasText: '三违台账' }).click(); await sleep(600);

/* ---------- PC：el-cascader hover 多列 ---------- */
await page.locator('[data-sw="register"]').first().click(); await sleep(700);
const dlg=page.locator('.el-dialog:visible');
const cas=dlg.locator('.el-cascader');
await cas.nth(0).click(); await sleep(400);
step(await page.locator(dropSel+' .el-cascader-node').first().isVisible(),'第一列：部门列表');
await page.locator(dropSel+' .el-cascader-node').first().hover(); await sleep(400);
step((await page.locator(dropSel+' .el-cascader-node').count())>=6,'hover 展开第二列（人员）');
step(await page.locator(dropSel+' .el-cascader-node.in-active-path').first().isVisible(),'父级路径高亮 in-active-path');
await page.locator(dropSel+' .el-cascader-node:visible').last().click(); await sleep(300);
step((await cas.nth(0).locator('input').inputValue()).length>0,'选中人员回填');

/* 处罚原因：级别 → 范围 → 行为类别 → 条款（hover 逐级四级，末列点叶子） */
await cas.nth(4).click(); await sleep(400);
await page.locator(dropSel+' .el-cascader-menu', { hasText: '一般三违' }).locator('.el-cascader-node').first().hover(); await sleep(350);
step(await page.locator(dropSel+' .el-cascader-node:visible').nth(4).isVisible(),'第二列：范围');
await page.locator(dropSel+' .el-cascader-menu', { hasText: '井下' }).locator('.el-cascader-node').first().hover(); await sleep(350);
step(await page.locator(dropSel+' .el-cascader-menu', { hasText: '人的不安全行为' }).isVisible(),'第三列：行为类别');
await page.locator(dropSel+' .el-cascader-menu', { hasText: '人的不安全行为' }).locator('.el-cascader-node').first().hover(); await sleep(350);
await page.locator(dropSel+' .el-cascader-menu').last().locator('.el-cascader-node').first().click(); await sleep(400);
const amt=await dlg.locator('.el-input-number input').inputValue();
step(amt==='','金额不自动回填（按考核标准手填）');
let stdHint='';
try{stdHint=await dlg.locator('.sw-reg-std').textContent({timeout:5000})}catch(e){}
step(stdHint.indexOf('考核≥500')>=0,'考核标准参考回显: '+stdHint.trim().slice(0,30));
step(stdHint.indexOf('考核≥500')>=0,'考核标准参考回显: '+stdHint.trim().slice(0,30));
const catSel=await dlg.locator('.el-select').first().textContent();
step(catSel.length>0,'行为类别联动: '+catSel.trim());

/* 搜索平铺（filterable：触发器输入 → 建议面板）：无编号 + 路径 */
await cas.nth(4).click(); await sleep(400);
await cas.nth(4).locator('input.el-input__inner').fill('睡岗'); await sleep(500);
const searchTxt=await page.locator('.el-cascader__suggestion-panel .el-cascader__suggestion-item').first().textContent();
step(searchTxt.indexOf('睡岗')>=0,'搜索命中: '+searchTxt.trim().slice(0,28));
step(searchTxt.indexOf('YB-')<0,'搜索结果无编号前缀');
step(searchTxt.indexOf('三违')>=0,'搜索结果含级别路径前缀');
await page.keyboard.press('Escape'); await sleep(300);
await page.locator('.el-dialog:visible .el-dialog__header').click(); await sleep(300);

/* 发生地点级联搜索（filterable：触发器输入 → 建议面板含路径） */
await cas.nth(2).click(); await sleep(400);
await cas.nth(2).locator('input.el-input__inner').fill('车场'); await sleep(500);
const placeTxt=await page.locator('.el-cascader__suggestion-panel .el-cascader__suggestion-item').first().textContent();
step(placeTxt.indexOf('井底车场')>=0,'地点搜索命中: '+placeTxt.trim().slice(0,30));
await page.keyboard.press('Escape'); await sleep(300);

/* 附件上传（图片 2 张） */
await page.locator('.el-dialog:visible input[type="file"]').setInputFiles([
  {name:'photo1.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==','base64')},
  {name:'photo2.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==','base64')},
]);
await sleep(400);
step((await page.locator('.el-dialog:visible .qa-up-card img').count())===2,'图片缩略卡片: 2');

/* 完整保存链路 */
await cas.nth(0).click(); await sleep(400);
await page.locator(dropSel+' .el-cascader-node:visible').last().click(); await sleep(300);
await dlg.locator('input[placeholder="如：8点班"]').fill('8点班');
await cas.nth(1).click(); await sleep(400);
await page.locator(dropSel+' .el-cascader-node').first().hover(); await sleep(300);
await page.locator(dropSel+' .el-cascader-node:visible').last().click(); await sleep(300);
await cas.nth(2).click(); await sleep(400);
await page.locator(dropSel+' .el-cascader-node').nth(2).hover(); await sleep(300);
await page.locator(dropSel+' .el-cascader-node:visible').last().click(); await sleep(300);
await cas.nth(3).click(); await sleep(400);
await page.locator(dropSel+' .el-cascader-node').first().hover(); await sleep(300);
await page.locator(dropSel+' .el-cascader-node:visible').last().click(); await sleep(300);
await cas.nth(4).click(); await sleep(400);
await page.locator(dropSel+' .el-cascader-menu', { hasText: '一般三违' }).locator('.el-cascader-node').first().hover(); await sleep(450);
await page.locator(dropSel+' .el-cascader-menu', { hasText: '井下' }).locator('.el-cascader-node').first().hover(); await sleep(450);
await page.locator(dropSel+' .el-cascader-menu', { hasText: '人的不安全行为' }).locator('.el-cascader-node').first().hover(); await sleep(450);
await page.locator(dropSel+' .el-cascader-menu').last().locator('.el-cascader-node').first().click(); await sleep(400);
await dlg.locator('.el-input-number input').fill('500');
/* 自愈兜底：hover 链偶发未展开会让某级联空值，提交前逐个检查并用 filterable 搜索补选 */
const casKeys=['张卫国','朱孔令','1301','侯开海','YB-01'];
for(let i=0;i<5;i++){
  const c=cas.nth(i);
  if((await c.locator('input').inputValue()).length>0)continue;
  await c.click(); await sleep(300);
  await c.locator('input').fill(casKeys[i]); await sleep(400);
  const sug=page.locator('.el-cascader__suggestion-item:visible').first();
  if(await sug.count()){await sug.click(); await sleep(300)}
}
const casVals=[];
for(let i=0;i<5;i++)casVals.push(await cas.nth(i).locator('input').inputValue());
step(casVals.every(v=>v.length>0),'五个级联全部有值（hover 链 + 搜索兜底）');
await dlg.getByRole('button',{name:'确认提交'}).click(); await sleep(900);
step(/已登记三违记录/.test(await page.evaluate(()=>[...document.querySelectorAll('.el-message')].map(m=>m.textContent).join('|'))),'登记保存成功');

/* ---------- APP：Vant 底部弹层 ---------- */
await page.click('#toApp'); await sleep(700);
await page.locator('[data-app-role="member"]').click(); await sleep(400);
await page.click('.app-icon[data-swapp-open]'); await sleep(500);
await page.click('.swapp-fab'); await sleep(600);
await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').click(); await sleep(450);
step(await page.locator('.sw-cascade-sheet').isVisible(),'APP 底部弹层打开');
step(await page.locator('.sw-cascade-mask').isVisible(),'遮罩层显示');
step((await page.locator('.sw-casc-row[data-branch="1"]').count())>=1,'弹层第一级列表');
await page.locator('.sw-casc-row[data-branch="1"]').first().click(); await sleep(300);
step((await page.locator('.sw-casc-tab').count())===2,'已选 tab 生成（部门 + 请选择）');
await page.locator('.sw-casc-row[data-leaf]').first().click(); await sleep(400);
step((await page.locator('.sw-cascade-sheet').count())===0,'选中后弹层关闭');
step((await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').inputValue()).length>0,'APP 级联回填');
/* 再次打开回显勾选 */
await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').click(); await sleep(450);
step(await page.locator('.sw-casc-row.sel').first().isVisible(),'再次打开勾选回显');
await page.locator('.sw-casc-x').click(); await sleep(300);
step((await page.locator('.sw-cascade-sheet').count())===0,'× 关闭弹层');
/* 搜索平铺 */
await page.locator('.modal-body [data-sw-cascade="code"] [data-sw-cv]').click(); await sleep(450);
await page.locator('.sw-cascade-sheet .sw-cascade-search').fill('睡岗'); await sleep(450);
step(await page.locator('.sw-casc-row[data-leaf]').first().isVisible(),'弹层搜索平铺');
await page.locator('.sw-cascade-mask').click({position:{x:10,y:10}}); await sleep(300);
step((await page.locator('.sw-cascade-sheet').count())===0,'遮罩点击关闭');

console.log('ERRORS:',errs.length?errs.join(' | '):'无');
await browser.close();
