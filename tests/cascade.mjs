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

/* 考核依据：级别 → 三违性质 → 条款（「范围」已移除，hover 逐级三级，末列点叶子） */
await cas.nth(4).click(); await sleep(400);
await page.locator(dropSel+' .el-cascader-menu', { hasText: '一般三违' }).locator('.el-cascader-node').first().hover(); await sleep(350);
step(await page.locator(dropSel+' .el-cascader-menu', { hasText: '人的不安全行为' }).isVisible(),'第二列：三违性质');
await page.locator(dropSel+' .el-cascader-menu', { hasText: '人的不安全行为' }).locator('.el-cascader-node').first().hover(); await sleep(350);
await page.locator(dropSel+' .el-cascader-menu').last().locator('.el-cascader-node').first().click(); await sleep(400);
const amt=await dlg.locator('.el-input-number input').inputValue();
step(amt==='','金额不自动回填（按考核标准手填）');
let stdHint='';
try{stdHint=await dlg.locator('.sw-reg-std').textContent({timeout:5000})}catch(e){}
step(stdHint.indexOf('考核≥500')>=0,'考核标准参考回显: '+stdHint.trim().slice(0,30));
const catSel=await dlg.locator('.el-form-item',{hasText:'三违性质'}).locator('.el-select').textContent();
step(catSel.length>0,'三违性质联动: '+catSel.trim());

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

/* 附件：点击加号直接模拟生成图片 / 视频（2026-11-26 演示口径） */
await page.locator('.el-dialog:visible .qa-up-add').click(); await sleep(300);
await page.locator('.el-dialog:visible .qa-up-add').click(); await sleep(300);
step((await page.locator('.el-dialog:visible .sw-media-grid .qa-up-card').count())===2,'附件模拟生成缩略卡片: 2');

/* 完整保存链路（统一「逐列 hover 点选」：hover 后列数不增即叶子→点击；对无 filterable 的级联同样适用） */
async function hoverPickCas(i){
  const c=cas.nth(i);
  await c.click(); await sleep(350);
  for(let g=0; g<6; g++){
    const menus=page.locator(dropSel+' .el-cascader-menu');
    const n=await menus.count();
    const node=menus.nth(n-1).locator('.el-cascader-node').first();
    if(!(await node.count()))return false;
    await node.hover(); await sleep(320);
    const after=await page.locator(dropSel+' .el-cascader-menu').count();
    if(after===n){await node.click(); await sleep(250); return true}
  }
  return false;
}
await dlg.locator('input[placeholder="选择发生时间"]').fill('08:00');
for(const i of [0,1,2,3,4]) await hoverPickCas(i);
await dlg.locator('.el-input-number input').fill('500');
/* 新增必填下拉：专业 / 三违类型（2026-11-24 口径） */
async function pickSel(label,opt){
  await dlg.locator('.el-form-item',{hasText:label}).locator('.el-select').click();await sleep(350);
  await page.locator('.el-select-dropdown__item:visible',{hasText:opt}).first().click();await sleep(250);
}
await pickSel('专业','采掘');
await pickSel('三违类型','违反劳动纪律');
const casVals=[];
for(let i=0;i<5;i++)casVals.push(await cas.nth(i).locator('input').inputValue());
console.log('  casVals:', JSON.stringify(casVals));
step(casVals.every(v=>v.length>0),'五个级联全部有值（hover 逐列点选）');
await dlg.getByRole('button',{name:'确认提交'}).click(); await sleep(900);
step(/已登记三违记录/.test(await page.evaluate(()=>[...document.querySelectorAll('.el-message')].map(m=>m.textContent).join('|'))),'登记保存成功');
/* 2026-12-04：提交后若命中历史违规/重复违规会弹「重复违规提醒」，此处选择暂不处置后继续后续用例 */
if(await page.locator('.el-message-box:visible').count()){
  await page.locator('.el-message-box:visible button',{hasText:'暂不处置'}).click(); await sleep(500);
}

/* ---------- APP：Vant 底部弹层 ---------- */
await page.click('#toApp'); await sleep(700);
await page.click('.app-icon[data-swapp-open]'); await sleep(500);
await page.locator('.van-action-sheet__item', { hasText: '煤矿管理员' }).click(); await sleep(500);
await page.click('.swapp-fab'); await sleep(600);
/* van-cascader（V1b 真组件）：只点最后一组面板的选项（旧面板选项留在 DOM 但已移出可视区） */
await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').click(); await sleep(500);
step(await page.locator('.van-cascader').isVisible(),'APP 级联弹层打开（van-cascader）');
step((await page.locator('.van-cascader__options').count())===1,'弹层第一级面板（部门）');
await page.locator('.van-cascader__options').last().locator('.van-cascader__option').first().click(); await sleep(400);
step((await page.locator('.van-cascader__options').count())===2,'第二级面板展开（部门→人员）');
await page.locator('.van-cascader__options').last().locator('.van-cascader__option').first().click(); await sleep(650);
step(!(await page.locator('.vb-casc .van-popup').first().isVisible()),'选中叶子后弹层关闭（finish）');
step((await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').inputValue()).length>0,'APP 级联回填');
/* 再次打开回显勾选（van-cascader 按 value 展开路径并标记选中） */
await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').click(); await sleep(500);
step(await page.locator('.van-cascader__option--selected').first().isVisible(),'再次打开勾选回显');
await page.locator('.vb-casc .van-overlay').click({ position: { x: 10, y: 10 } }); await sleep(650);
step(!(await page.locator('.vb-casc .van-popup').first().isVisible()),'遮罩点击关闭');
/* 考核依据级联（同组件）+ 选条款联动 */
await page.locator('.modal-body [data-sw-cascade="code"] [data-sw-cv]').click(); await sleep(500);
step((await page.locator('.van-cascader__options').count())===1,'考核依据级联第一级（级别）');
await page.locator('.vb-casc .van-overlay').click({ position: { x: 10, y: 10 } }); await sleep(300);

console.log('ERRORS:',errs.length?errs.join(' | '):'无');
await browser.close();
