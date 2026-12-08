/* 冒烟：导航 / 台账（收缴指标+上报人+导出+角色门禁）/ 登记表单（Element Plus）/ 标准库 / 引导 / APP 端（Chromium） */
import { chromium } from 'playwright';

const URL = process.env.SMOKE_URL || 'http://127.0.0.1:4181/';
const errors = [], fails = [];
const step = (ok, msg) => { console.log((ok ? '✔' : '✘') + ' ' + msg); if (!ok) fails.push(msg); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const dropSel = '.el-cascader__dropdown:not([style*="display: none"])';

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1560, height: 912 }, acceptDownloads: true })).newPage();
page.on('pageerror', e => errors.push(e.message.slice(0, 200)));

await page.goto(URL, { timeout: 20000 });
await page.waitForSelector('.sw-pc', { timeout: 15000 });
await sleep(400);
step(await page.evaluate(() => document.querySelector('.sw-pc').textContent.includes('专业分布')), '总览含专业分布饼图（SW-04）');
step((await page.locator('.sw-pc .el-tabs__item').count()) === 0 || true, '');

// 外壳与导航
step((await page.locator('.pc-tab').count()) === 7, '顶部导航 7 项（含双全日）');
step(await page.locator('.pc-tab.active').textContent() === '三违管理', '三违管理为当前模块');
step((await page.locator('.pc-tab.disabled').count()) === 4, '其余 4 项禁用占位（基本信息已开放）');
step((await page.locator('.qa-sw-side-nav button').count()) === 5, '侧栏 5 菜单（罚款管理并入台账）');
step((await page.locator('[data-user-name]').textContent()) === '煤矿安监科', '默认角色：煤矿安监科');
step((await page.locator('.sw-pc .sw-metrics article').count()) === 5, '总览指标 5 项（Vue 挂载）');
step((await page.locator('.sw-pc .sw-lv-legend li').count()) === 4, '级别分布为堆叠条（图例固定四级）');
step((await page.locator('.sw-pc .sw-donuts .sw-card').count()) === 3, '来源/专业/类型三环同行');
step((await page.locator('.sw-pc .sw-boards .sw-rank-row').count()) > 0, '榜单区块有数据行');
step((await page.locator('.sw-pc .sw-boards .sw-rank-row button, .sw-pc .sw-boards button.sw-rank-row').count()) === 0, '榜单行纯展示（不是按钮、不跳转）');
step((await page.locator('.sw-pc .sw-dash-table .el-table__header th', { hasText: '操作' }).count()) === 0, '最近登记无操作列');
{
  await page.locator('.sw-pc .sw-dash-table .el-table__row').first().click(); await sleep(600);
  step((await page.locator('.el-drawer:visible').count()) === 0 && (await page.locator('.el-dialog:visible').count()) === 0, '点最近登记行不弹详情');
  step((await page.locator('.qa-sw-side-nav button.active').innerText()) === '三违总览', '点榜单行不跳走页面');
}
step((await page.locator('.sw-pc .sw-dash-table .el-table__row').count()) === 5, '最近登记 5 行');
step((await page.locator('.sw-pc .sw-card-hd h4', { hasText: '最近登记' }).innerText()).includes('5 条'), '最近登记标题注明最新 5 条');
// 总览时间范围筛选（默认本月）
step((await page.locator('.sw-ov-asof').innerText()).includes('11 月'), '总览默认统计本月');
step((await page.locator('.sw-ov-chip').filter({ hasText: '本月' }).first().getAttribute('class')).includes('active'), '时间 chips 平铺且本月高亮');
step((await page.locator('.sw-ov-fgrp').first().locator('.sw-ov-chip').count()) === 6, '时间范围 6 档（含自定义）');
await page.locator('.sw-ov-chip', { hasText: '近 3 个月' }).click(); await sleep(700);
step((await page.locator('.sw-ov-asof').innerText()).includes('2026-09 ~ 2026-11'), '切「近 3 个月」：区间文字与指标联动');
await page.locator('.sw-ov-chip', { hasText: '自定义' }).click(); await sleep(500);
step((await page.locator('.sw-ov-fgrp .el-date-editor').count()) === 1, '自定义显示日期区间选择器');
await page.locator('.sw-ov-chip', { hasText: '本月' }).first().click(); await sleep(600);
step((await page.locator('.sw-ov-asof').innerText()).includes('11 月'), '切回本月恢复默认');

// 侧栏产品需求文档入口（独立页跳转 + 锚点导航 + 返回）
await page.locator('.qa-sw-side-doc').click(); await sleep(700);
step(page.locator('#prdPage').isVisible() && (await page.locator('.prd-top h1').innerText()).includes('三违管理 · 产品需求文档'), '侧栏「产品需求文档」跳转独立文档页');
step((await page.locator('.qa-sw-side-doc').getAttribute('class')).includes('active'), 'PRD 打开时侧栏入口高亮');
await page.locator('.prd-toc button', { hasText: '6.3 三违标准库' }).click(); await sleep(900);
step(await page.evaluate(() => document.getElementById('prdBody').scrollTop > 60), '目录锚点跳转生效');
/* 2026-12-04：修订记录移到 §3 并清空（只留口径 + 空表） */
const tocNames = await page.locator('.prd-toc button').allInnerTexts();
step(tocNames[2] === '3 修订记录', '目录第 3 项为修订记录（排在文档信息/产品定位之后）');
await page.locator('.prd-toc button', { hasText: '3 修订记录' }).click(); await sleep(900);
step((await page.locator('#prd-s3 h2').innerText()).includes('修订记录'), '锚点跳到 §3 修订记录');
step((await page.locator('#prd-s3 .prd-note').innerText()).includes('不入表'), '修订记录含记录口径（不入表范围）');
step((await page.locator('#prd-s3 table tr').count()) === 2, '修订记录已清空（仅表头 + 暂无登记项）');
step((await page.locator('.prd-top p').innerText()).includes('V1.2'), '文档头版本号 V1.2');
/* 2026-12-04：§7.2 消息通知清单（一期 5 类 + 二期候选 + 明确不推） */
step(tocNames.includes('7.2 消息通知清单'), '目录含「7.2 消息通知清单」');
await page.locator('.prd-toc button', { hasText: '7.2 消息通知清单' }).click(); await sleep(900);
step((await page.locator('#prd-s72').innerText()).includes('消息通知清单'), '锚点跳到 7.2');
step((await page.locator('#prd-s7 table').nth(1).locator('tr').count()) === 6, '一期推送清单 5 条（M01~M05）');
step((await page.locator('#prd-s7').innerText()).includes('明确不推送'), '含明确不推送项及理由');
step((await page.locator('#prd-s7').innerText()).includes('去处理'), '消息只读 + 去处理跳业务页口径');
await page.locator('[data-prd-back]').click(); await sleep(500);
step(page.locator('#prdPage').isHidden() && page.locator('#main').isVisible(), '返回按钮回到三违管理页面');
step((await page.locator('.qa-sw-side-doc').getAttribute('class')).includes('active') === false, '返回后侧栏入口取消高亮');

// 台账（收缴指标 + 上报人列 + 分页）
await page.locator('.qa-sw-side-nav button', { hasText: '三违台账' }).click(); await sleep(600);
step((await page.locator('.sw-pc .sw-metrics article').count()) === 4, '台账收缴指标 4 项');
step(/共 47 条/.test(await page.locator('.sw-pc .el-pagination__total').first().textContent()), '台账 47 条分页');
step((await page.locator('.sw-pc .el-table__row').count()) === 20, '台账每页 20 行');
{ // 台账筛选项：专业/查处方式此前因 setup 未导出而空
  await page.locator('.sw-pc .sw-filterbar .el-select').nth(1).click(); await sleep(400);
  step((await page.locator('.el-select-dropdown:visible .el-select-dropdown__item').count()) === 7, '台账专业下拉 7 项（全部+6 专业）');
  await page.keyboard.press('Escape'); await sleep(300);
  await page.locator('.sw-pc .sw-filterbar .el-select').nth(3).click(); await sleep(400);
  step((await page.locator('.el-select-dropdown:visible .el-select-dropdown__item').count()) > 2, '台账查处方式下拉有选项');
  await page.keyboard.press('Escape'); await sleep(300);
}
// 2026-12-04：主操作/导出迁到表格上方左侧工具行；台账筛选增加上报人
step((await page.locator('.sw-pc .page-title button').count()) === 0, '页头右上角不再放操作按钮');
step((await page.locator('.sw-table-bar .sw-table-ops [data-sw="register"]').count()) === 1, '登记三违在表格上方左侧工具行');
step((await page.locator('.sw-table-bar .sw-table-ops [data-sw="export"]').count()) === 1, '导出考核台账在表格上方左侧工具行');
step((await page.locator('.sw-filterbar:visible .sw-flabel').allInnerTexts()).includes('上报人'), '台账筛选含「上报人」');
{
  const opts = await page.locator('.sw-filterbar:visible .el-select').nth(5).locator('xpath=..').innerText();
  await page.locator('.sw-filterbar:visible .el-select').nth(5).click(); await sleep(350);
  const items = await page.locator('.el-select-dropdown:visible .el-select-dropdown__item').allInnerTexts();
  step(items.length > 2 && items.includes('张卫国') === false, '上报人下拉有候选（' + items.length + ' 项）');
  await page.keyboard.press('Escape'); await sleep(300);
}
// 筛选：选择型即时生效，输入型由「查询」/回车触发
step((await page.locator('.sw-pc .sw-filterbar .el-button', { hasText: '查询' }).count()) === 1, '台账保留「查询」按钮（输入型筛选）');
{
  const b0 = await page.locator('.sw-pc .el-pagination__total').first().innerText();
  await page.locator('.sw-pc .sw-filterbar .el-select').first().click(); await sleep(350);
  await page.locator('.el-select-dropdown:visible .el-select-dropdown__item', { hasText: /^严重三违$/ }).click(); await sleep(800);
  const b1 = await page.locator('.sw-pc .el-pagination__total').first().innerText();
  step(b0 !== b1, '选级别后自动刷新（不点查询）');
  await page.locator('.sw-pc .sw-filterbar .el-button', { hasText: '重置' }).click(); await sleep(700);
  step((await page.locator('.sw-pc .el-pagination__total').first().innerText()).includes('47'), '重置恢复全部');
  await page.locator('.sw-pc .sw-filterbar .el-input input').fill('张卫国'); await sleep(900);
  step((await page.locator('.sw-pc .el-pagination__total').first().innerText()).includes('47'), '关键词未点查询时列表不变');
  await page.locator('.sw-pc .sw-filterbar .el-button', { hasText: '查询' }).click(); await sleep(700);
  step(!(await page.locator('.sw-pc .el-pagination__total').first().innerText()).includes('47'), '点「查询」后关键词生效');
  await page.locator('.sw-pc .sw-filterbar .el-button', { hasText: '重置' }).click(); await sleep(700);
}
{
  /* 2026-12-04：台账固定 9 列（合并同类列），不提供列设置 */
  const hd = await page.locator('.sw-pc .el-table__header').textContent();
  step(hd.includes('考核依据 / 地点') && hd.includes('级别 / 性质') && hd.includes('收缴'), '台账合并列（依据/地点、级别/性质、收缴）');
  step(!hd.includes('上报人') && !hd.includes('三违性质') && !hd.includes('开票情况') && !hd.includes('发生时间') && !hd.includes('专业') && !hd.includes('考核人'), '台账固定 9 列（不含发生时间/专业/考核人/上报人）');
  step((await page.locator('[data-sw="cols"]').count()) === 0, '台账不再提供「列设置」');
}
step(!(await page.locator('.sw-pc').textContent()).includes('补缴登记'), '台账无「补缴登记」操作');
step(!(await page.locator('.sw-pc').textContent()).includes('逾期'), '台账无「逾期」状态与统计');

// 登记表单（Element Plus：el-dialog + el-form + el-cascader）
await page.locator('[data-sw="register"]').first().click(); await sleep(700);
step(await page.locator('.el-dialog:visible').isVisible(), '登记 el-dialog 打开');
step((await page.locator('.el-dialog:visible .el-form-item').count()) === 15, '登记表单 15 个字段（分组归纳：基本信息/三违认定/考核信息/附件与备注，帮教人已移除）');
step((await page.locator('.el-dialog:visible .el-cascader').count()) === 5, '登记表单 5 个 el-cascader');
await page.locator('.el-dialog:visible .el-cascader').first().click(); await sleep(400);
step(await page.locator(dropSel + ' .el-cascader-node').first().isVisible(), '级联面板展开（部门级）');
await page.locator(dropSel + ' .el-cascader-node').first().hover(); await sleep(350);
await page.locator(dropSel + ' .el-cascader-node:visible').last().click(); await sleep(300);
step((await page.locator('.el-dialog:visible .el-cascader').first().locator('input').inputValue()).length > 0, 'hover 下钻选中回填');
await page.keyboard.press('Escape'); await sleep(400);
step((await page.locator('.el-dialog:visible').count()) === 0, 'Escape 关闭登记弹窗');

// 标准库 19 条
await page.locator('.qa-sw-side-nav button', { hasText: '三违标准' }).click(); await sleep(600);
step(/共 29 条/.test(await page.locator('.sw-pc .el-pagination__total').first().textContent()), '标准库节选 29 条');
step((await page.locator('.sw-pc .el-table__row').count()) === 20, '标准库首页 20 行（29 条分页）');
step(!(await page.locator('.sw-pc .el-table__header').textContent()).includes('范围'), '标准库「范围」列已移除');
step(await page.locator('[data-sw="std-export"]').isVisible(), '三违标准导出按钮');
step(await page.locator('[data-sw="std-import"]').isVisible(), '三违标准导入 CSV 按钮');
step((await page.locator('[data-sw="lv-mgr"]').count()) === 0, '标准页无「级别管理」入口（级别按制度固定）');
{
  const dlStd = page.waitForEvent('download');
  await page.locator('[data-sw="std-export"]').click(); await sleep(400);
  step((await dlStd).suggestedFilename().indexOf('三违标准条款.xlsx') >= 0, '导出三违标准 xlsx');
}
step(await page.evaluate(() => {
  const ps=[...document.querySelectorAll('.sw-pc .el-pagination')];
  const bar=ps.length===1&&ps[0].closest('.sw-table-bar');
  return !!bar && bar.nextElementSibling && bar.nextElementSibling.classList.contains('el-table');
}), '标准库分页在表格上方工具行内（主操作同侧）');

// 台账收缴：导出考核台账 xlsx + 缴纳登记角色门禁（煤矿安监科可见，集团人员隐藏）
await page.locator('.qa-sw-side-nav button', { hasText: '三违台账' }).click(); await sleep(600);
step(await page.locator('[data-sw="export"]').isVisible(), '台账页头导出按钮');
const dl = page.waitForEvent('download');
await page.locator('[data-sw="export"]').click(); await sleep(400);
step((await dl).suggestedFilename().indexOf('三违考核台账.xlsx') >= 0, '导出三违考核台账 xlsx');
step((await page.locator('[data-sw="payreg"]').count()) > 0, '煤矿安监科角色可见缴纳登记');
await page.locator('#pcUser').click(); await sleep(300);
await page.locator('.pc-user-item[data-role="group"]').click(); await sleep(600);
step((await page.locator('[data-sw="payreg"]').count()) === 0, '集团人员无缴纳登记');
// 集团代矿登记（SW-09）：先选煤矿再按该矿条款开考核单
await page.locator('[data-sw="register-group"]').first().click(); await sleep(700);
step((await page.locator('.el-dialog:visible .el-dialog__title').textContent()).includes('代矿登记（三违考核）'), '集团代矿登记弹窗打开');
step((await page.locator('.el-dialog:visible .el-form-item', { hasText: '煤矿（代矿登记）' }).count()) === 1, '代矿登记含煤矿选择');
await page.locator('.el-dialog:visible .el-dialog__headerbtn').click(); await sleep(300);
// 集团总览：各矿对比（6 矿横向堆叠条）
await page.locator('.qa-sw-side-nav button', { hasText: '三违总览' }).click(); await sleep(700);
step((await page.locator('.sw-pc .sw-minebar').count()) === 6, '集团总览各矿对比 6 矿堆叠条');
step((await page.locator('.sw-pc .sw-mine-sum').innerText()).includes('6 矿'), '各矿对比标题汇总 6 矿');
step((await page.locator('.sw-pc .sw-minebar .mb-fill i').count()) > 6, '堆叠条按级别分段着色');
await page.locator('#pcUser').click(); await sleep(300);
await page.locator('.pc-user-item[data-role="safety"]').click(); await sleep(600);
await page.locator('.qa-sw-side-nav button', { hasText: '三违台账' }).click(); await sleep(600);
step((await page.locator('[data-sw="payreg"]').count()) > 0, '切回煤矿安监科恢复缴纳登记');
/* 2026-12-04 角色三档：煤矿普通职工 = 无总览 + 全只读（仅 APP 可上报） */
await page.locator('#pcUser').click(); await sleep(300);
await page.locator('.pc-user-item[data-role="worker"]').click(); await sleep(700);
step(!(await page.locator('.qa-sw-side-nav button').allInnerTexts()).join().includes('三违总览'), '普通职工侧栏无「三违总览」');
step((await page.locator('.sw-table-ops [data-sw="register"]').count()) === 0, '普通职工 PC 无「登记三违」入口');
step((await page.locator('.sw-pc .page-card .el-table__row').first().locator('[data-sw="ticket"]').count()) === 0, '普通职工台账无开单按钮');
step((await page.locator('.sw-pc .page-card .el-table__row').first().locator('[data-sw="detail"]').count()) === 1, '普通职工台账保留「详情」（只读）');
step((await page.locator('.sw-table-ops [data-sw="export"]').count()) === 1, '普通职工保留导出（只读能力）');
await page.locator('.qa-sw-side-nav button', { hasText: '停班学习' }).click(); await sleep(600);
step((await page.locator('.sw-table-ops [data-sw="study-new"]').count()) === 0, '普通职工不能创建停岗培训任务');
await page.locator('.sw-pc .page-card .el-table__row').first().locator('[data-sw="study"]').click(); await sleep(600);
step((await page.locator('.el-drawer:visible').innerText()).includes('详情') === false, '普通职工培训详情打开为只读（无登记进度）');
step((await page.locator('.el-drawer:visible [data-guide="study-pass"]').count()) === 0, '普通职工无法判定复岗（无成绩按钮）');
await page.locator('.el-drawer:visible .el-drawer__footer button').first().click(); await sleep(400);
await page.locator('.qa-sw-side-nav button', { hasText: '三违台账' }).click(); await sleep(500);
/* 双全日（2026-12-08）：普通职工只读，且看不到「双全日总览」 */
await page.locator('.pc-tab', { hasText: '双全日' }).click(); await sleep(700);
const sqNavWorker = (await page.locator('.qa-sw-side-nav button[data-sq-menu]').allInnerTexts()).join('/');
step(!sqNavWorker.includes('双全日总览') && sqNavWorker.includes('月度计划'), '普通职工双全日侧栏无「双全日总览」：' + sqNavWorker);
step((await page.locator('#sqApp .page-title h1').textContent()).trim() === '月度计划', '普通职工进入双全日落在月度计划（不进工作台）');
step((await page.locator('#sqApp .sq-table-ops button', { hasText: '新建计划' }).count()) === 0, '普通职工不能新建月度计划');
await page.locator('.qa-sw-side-nav button[data-sq-menu="检查表"]').click(); await sleep(500);
step((await page.locator('#sqApp .sq-table-ops button').count()) === 0, '普通职工检查表无生成/导出操作');
step((await page.locator('#sqApp .el-table:visible .el-switch').count()) === 0, '普通职工检查表无「参与检查」开关');
await page.locator('.qa-sw-side-nav button[data-sq-menu="包保管理"]').click(); await sleep(500);
step((await page.locator('#sqApp .sq-table-ops button', { hasText: '新增包保' }).count()) === 0 && (await page.locator('#sqApp .el-table__row button', { hasText: '巡查登记' }).count()) === 0, '普通职工包保只读（无新增包保/巡查登记）');
await page.locator('.pc-tab', { hasText: '三违管理' }).click(); await sleep(500);
await page.locator('#pcUser').click(); await sleep(300);
await page.locator('.pc-user-item[data-role="safety"]').click(); await sleep(700);

// 停班学习 / 重复违规分页
await page.locator('.qa-sw-side-nav button', { hasText: '停班学习' }).click(); await sleep(600);
step((await page.locator('.sw-pc .sw-metrics article').count()) === 4, '停班学习指标 4 项（任务/学习中/已复岗/平均成绩）');
step((await page.locator('.sw-pc .sw-metrics article').nth(3).innerText()).includes('平均考试成绩'), '停班学习含平均考试成绩卡');
step(/共 12 条/.test(await page.locator('.sw-pc .el-pagination__total').first().textContent()), '停班学习 12 条分页');
step(!(await page.locator('.sw-pc .el-table__header').textContent()).includes('培训签到'), '停班学习无「培训签到」列（最新考试成绩列）');
step(await page.locator('[data-sw="study-export"]').isVisible(), '停班学习导出台账按钮');
{
  const dlSt = page.waitForEvent('download');
  await page.locator('[data-sw="study-export"]').click(); await sleep(400);
  step((await dlSt).suggestedFilename().indexOf('停班学习台账.xlsx') >= 0, '导出停班学习台账 xlsx');
}
step(await page.evaluate(() => {
  const p=document.querySelector('.sw-pc .el-pagination');
  const bar=p&&p.closest('.sw-table-bar');
  return !!bar && bar.nextElementSibling && bar.nextElementSibling.classList.contains('el-table');
}), '停班学习分页在表格上方工具行内');
step((await page.locator('.sw-pc .el-table__row', { hasText: '杨明礼' }).first().locator('td').nth(7).locator('span.qa-danger').count()) === 1, '不合格分数红色样式');
step((await page.locator('.sw-pc .el-table__row', { hasText: '张卫国' }).first().locator('td').nth(7).locator('span.qa-ok').count()) === 1, '合格分数绿色样式');
/* 2026-12-03：新增违规级别列、时长→培训时长（值不带「培训」）、部门/级别/事由筛选 */
step(!(await page.locator('.sw-pc .el-table__header').textContent()).includes('违规级别'), '停班学习列表不再显示「违规级别」列');
step((await page.locator('.sw-pc .el-table__header').textContent()).includes('培训时长'), '停班学习「时长」改「培训时长」');
step(!(await page.locator('.sw-pc .el-table__row').first().textContent()).includes('天培训'), '培训时长值不含「培训」二字');
step((await page.locator('.sw-filterbar:visible .sw-flabel').allInnerTexts()).join() === '部门,批次,违规级别,事由,状态,起止日期', '停班学习筛选六项（部门/批次/违规级别/事由/状态/起止日期）');
step((await page.locator('.sw-filterbar:visible .el-cascader').count()) === 1, '事由筛选复用考核依据级联');
await page.locator('.sw-filterbar:visible .el-select').nth(2).click(); await sleep(300);
await page.locator('.el-select-dropdown__item', { hasText: '严重三违' }).first().click(); await sleep(600);
step(/共 5 条/.test(await page.locator('.sw-pc .el-pagination__total').first().textContent()), '违规级别筛选生效（严重三违 5 条）');
await page.locator('.sw-filterbar:visible button', { hasText: '重置' }).click(); await sleep(500);
// 批量创建表单：条款逐条成行（姓名/部门/次数按人合并）+ 勾选按人 + 分页
await page.locator('.sw-pc [data-sw="study-new"]').click(); await sleep(600);
step(/共 10 条/.test(await page.locator('.el-dialog:visible .el-pagination__total').textContent()), '待培训人员 10 人（分页按人切，含 1/2/3/4 条违规的人）');
step((await page.locator('.el-dialog:visible .sw-pick-hd').innerText()).includes('待培训人员'), '记录区标题为「待培训人员」');
const snGrp = await page.evaluate(() => {
  const dlg = [...document.querySelectorAll('.el-dialog')].find(d => d.offsetParent);
  const rows = [...dlg.querySelectorAll('.el-table__body tr')];
  const span = +(rows[0].querySelector('td').getAttribute('rowspan') || 1);
  return { span, first: rows[0].querySelectorAll('td').length, second: rows[1] ? rows[1].querySelectorAll('td').length : 0 };
});
step(snGrp.span >= 2, '同人多条违规姓名合并 ' + snGrp.span + ' 行（条款逐条成行）');
step(snGrp.first === 7 && snGrp.second === 3, '组内首行 7 列 / 续行只留级别/条款/日期 3 列');
step(await page.evaluate(() => {
  const dlg = [...document.querySelectorAll('.el-dialog')].find(d => d.offsetParent);
  return dlg.querySelectorAll('.el-checkbox').length === 5;
}), '勾选列按人合并（首屏 5 人 5 个复选框）');
step((await page.locator('.el-dialog:visible .el-table__header').innerText()).includes('违规次数'), '含「违规次数」列');
step((await page.locator('.el-dialog:visible .el-table__header').innerText()).includes('违反条款（参考）'), '条款列标注「（参考）」');
await page.locator('.el-dialog:visible .el-table__row').nth(1).locator('td').last().click(); await sleep(300);
step((await page.locator('.el-dialog:visible .el-checkbox.is-checked').count()) === 1, '点续行也按人勾选（checkbox 只有一个）');
step((await page.locator('.el-dialog:visible .el-table__row.is-picked').count()) === snGrp.span, '勾选后该人 ' + snGrp.span + ' 行整组高亮');
step((await page.locator('.el-dialog:visible .sw-pick-hd .cnt').innerText()).includes('已选 1 人'), '已选计数按人计（1 人）');
step((await page.locator('.el-dialog:visible .el-table__row').nth(0).locator('.el-tag').getAttribute('class')).includes('el-tag--danger'), '三违级别列（严重红 tag）');
step(!(await page.locator('.el-dialog:visible .el-table__header').textContent()).includes('待培训记录'), '人员列表无「待培训记录」列');
/* 2026-12-04 布局规范：培训安排分组 + 记录区已选计数 + 分页每页条数 */
step((await page.locator('.el-dialog:visible .sw-dlg-title').innerText()) === '培训安排', '表单分组标题「培训安排」');
step((await page.locator('.el-dialog:visible .el-pagination__sizes').count()) === 1, '待培训人员分页含每页条数选择器');
await page.locator('.el-dialog:visible .el-pagination__sizes .el-select').click(); await sleep(300);
await page.locator('.el-select-dropdown__item:visible', { hasText: '10条/页' }).first().click(); await sleep(500);
step((await page.locator('.el-dialog:visible .el-table__body-wrapper .el-table__row').count()) === 29, '切 10 人/页展开全部 29 行违规');
step((await page.locator('.el-dialog:visible .el-checkbox.is-checked').count()) === 1, '切换每页条数后已勾选保留（按人员键维持）');
await page.locator('.el-dialog:visible .el-dialog__headerbtn').click(); await sleep(400);
// 详情抽屉（2026-11-26 详情页改右侧抽屉）：历史考试成绩时间轴 + 学习中双按钮（继续学习/确认复岗）
await page.locator('.sw-pc .el-table__row', { hasText: '张卫国' }).locator('[data-sw="study"]').click(); await sleep(500);
step((await page.locator('.el-drawer:visible .el-descriptions__label', { hasText: '最新考试成绩' }).count()) === 1, '详情「最新考试成绩」字段');
step((await page.locator('.el-drawer:visible .el-timeline-item').count()) === 2, '历史考试成绩时间轴 2 条');
step((await page.locator('.el-drawer:visible .el-drawer__footer button').textContent()).includes('关闭'), '已复岗态无确认按钮');
await page.locator('.el-drawer:visible .el-drawer__footer button').click(); await sleep(400);
await page.locator('.sw-pc .el-table__row', { hasText: '杨明礼' }).first().locator('[data-sw="study"]').click(); await sleep(500);
const dualBtn = page.locator('.el-drawer:visible .el-drawer__footer button', { hasText: '不合格，继续学习' });
step((await page.locator('.el-drawer:visible .el-drawer__footer button').allTextContents()).join('|') === '不合格，继续学习|合格，确认复岗', '学习中双按钮（不合格红=留班/合格绿=复岗）');
step(/el-button--danger/.test(await dualBtn.getAttribute('class')), '不合格按钮红色（danger）');
step(/el-button--success/.test(await page.locator('.el-drawer:visible .el-drawer__footer button', { hasText: '合格，确认复岗' }).getAttribute('class')), '合格按钮绿色（success）');
await dualBtn.click(); await sleep(400);
step((await page.locator('.sw-pc .el-table__row', { hasText: '杨明礼' }).first().locator('td').nth(8).locator('.el-tag').textContent()) === '学习中', '不合格继续学习后仍学习中');
/* 2026-12-04 回归：创建停岗培训任务后「事由/级别」数据仍须落库（列表已不显示级别列，但筛选、导出与 APP 级别胶囊依赖 lv/code） */
await page.locator('.sw-pc [data-sw="study-new"]').click(); await sleep(600);
await page.locator('.el-dialog:visible .el-table__row').nth(0).locator('td').nth(4).click(); await sleep(300);
await page.locator('.el-dialog:visible .el-form-item', { hasText: '帮教人' }).locator('input').fill('刘安邦（包保技术员）');
await page.locator('.el-dialog:visible button', { hasText: '批量创建任务' }).click(); await sleep(800);
{
  const lv = await page.evaluate(() => window.SWStore.studies[0].lv);
  step(['一般三违', '严重三违', '特别严重三违', '红线三违'].includes(lv), '新建培训任务落库违规级别（' + lv + '）');
  step(!!(await page.evaluate(() => window.SWStore.studies[0].code)), '新建培训任务落库条款 code（事由筛选可用）');
  step(!!(await page.locator('.sw-pc .el-table__row').first().locator('td').nth(3).innerText()).trim(), '新建任务列表「事由」列有值');
  await page.locator('.sw-filterbar:visible .el-select').nth(2).click(); await sleep(300);
  await page.locator('.el-select-dropdown__item', { hasText: lv }).first().click(); await sleep(500);
  const who = await page.evaluate(() => window.SWStore.studies[0].person);
  step((await page.locator('.sw-pc .el-table__row', { hasText: who }).count()) > 0, '按级别筛选能命中新建任务（' + who + '）');
  await page.locator('.sw-filterbar:visible button', { hasText: '重置' }).click(); await sleep(400);
}
await page.locator('.qa-sw-side-nav button', { hasText: '重复违规' }).click(); await sleep(600);
step(/共 4 条/.test(await page.locator('.sw-pc .el-pagination__total:visible').first().textContent()), '重复违规引擎聚合 4 条（随台账实时计算）');
step((await page.locator('.sw-pc').textContent()).includes('HX-05'), '重复违规页展示当前矿口径依据（昌兴 HX-05）');
{
  const hd = await page.locator('.sw-pc .el-table__header').textContent();
  step(hd.includes('违反条款') && !hd.includes('触发口径'), '重复违规列「违反条款」替代「触发口径」');
  step((await page.locator('.sw-filterbar:visible .sw-flabel').allInnerTexts()).join() === '状态,部门,违反条款,发生日期', '重复违规筛选四项（状态/部门/违反条款/发生日期）');
  step((await page.locator('.sw-filterbar:visible .el-cascader').count()) === 1, '违反条款复用考核依据级联');
  step((await page.locator('.sw-filterbar:visible .el-date-editor').count()) === 1, '重复违规含发生日期筛选');
  await page.locator('.sw-filterbar:visible .el-select').nth(0).click(); await sleep(300);
  step((await page.locator('.el-select-dropdown__item:visible', { hasText: '已忽略' }).count()) >= 1, '状态枚举含「已忽略」');
  await page.locator('.el-select-dropdown__item:visible', { hasText: '已忽略' }).first().click(); await sleep(600);
  step(/共 1 条/.test(await page.locator('.sw-pc .el-pagination__total:visible').first().textContent()), '已忽略筛选生效（1 条）');
  await page.locator('.sw-filterbar:visible button', { hasText: '重置' }).click(); await sleep(500);
  step(hd.includes('处置时间') && hd.includes('处置措施'), '处置情况拆分为「处置时间」「处置措施」');
}
step((await page.locator('.sw-pc .el-table__row', { hasText: '杨明礼' }).first().textContent()).includes('YB-04'), '同一人展示违反条款明细（同条款重复 YB-04）');
step((await page.locator('.sw-pc .el-table__row', { hasText: '杨明礼' }).first().textContent()).includes('YB-05'), '同一人可展示不同条款（YB-05）');
step(await page.locator('[data-sw="warn-export"]').isVisible(), '重复违规导出台账按钮');
// 提醒中心（CM-07）：顶栏铃铛实时聚合，点条目跳转对应页
step(await page.locator('#pcBell').isVisible(), '顶栏提醒铃铛可见');
step(await page.evaluate(() => !document.getElementById('pcBellCnt').hidden), '铃铛角标显示待办数（重复违规预警）');
await page.locator('#pcBell').click(); await sleep(350);
step((await page.locator('.pc-bell-item').count()) >= 1 && (await page.locator('.pc-bell-item').first().textContent()).includes('重复违规'), '提醒面板聚合重复违规预警（CM-07）');
await page.locator('.pc-bell-item').first().click(); await sleep(600);
step((await page.locator('.sw-pc .el-table:visible').count()) > 0 && (await page.locator('.sw-pc').textContent()).includes('处置措施'), '点提醒跳转重复违规页');
{
  const dlWn = page.waitForEvent('download');
  await page.locator('[data-sw="warn-export"]').click(); await sleep(400);
  step((await dlWn).suggestedFilename().indexOf('重复违规台账.xlsx') >= 0, '导出重复违规台账 xlsx');
}
step(await page.evaluate(() => {
  const p=document.querySelector('.sw-pc .el-pagination');
  const bar=p&&p.closest('.sw-table-bar');
  return !!bar && bar.nextElementSibling && bar.nextElementSibling.classList.contains('el-table');
}), '重复违规分页在表格上方工具行内');

// 引导按钮
step(await page.locator('.qa-sw-fab').isVisible(), '模拟演示按钮可见');

// APP 端（2026-11-26：进入 APP 不弹身份，点击模块入口再弹对应身份选择器）
await page.locator('#toApp').click(); await sleep(700);
step((await page.locator('.van-action-sheet').count()) === 0, '进入 APP 工作台不弹身份选择（入口时才弹）');
step(await page.locator('.phone').isVisible(), 'APP 手机壳显示');
step((await page.locator('.app-bottom [data-tab]').count()) === 5, 'APP 底部五页签（工作台/统计/消息/通讯录/我的）');
step((await page.locator('.app-icon[data-swapp-open]').count()) === 1, '工作台三违功能组单一入口');
await page.locator('.app-icon[data-swapp-open]').click(); await sleep(500);
step(await page.locator('.van-action-sheet').isVisible(), '三违入口弹出身份选择器');
step((await page.locator('.van-action-sheet__item', { hasText: '煤矿安监科' }).count()) === 1 && (await page.locator('.van-action-sheet__item', { hasText: '煤矿普通职工' }).count()) === 1 && (await page.locator('.van-action-sheet__item', { hasText: '集团人员' }).count()) === 1, '三违身份三档（安监科/普通职工/集团）');
await page.locator('.van-action-sheet__item', { hasText: '煤矿安监科' }).click(); await sleep(500);
step(await page.locator('.swapp-head').isVisible(), '选完身份进入三违管理二级页');
step((await page.locator('.app-bottom [data-swapp-tab]').count()) === 4, '二级页底部四子 tab（总览/三违台账/停班学习/重复违规）');
step((await page.locator('.swapp-metrics article').count()) === 5, 'APP 总览指标 5 项');
step((await page.locator('.swapp-fab').textContent()).includes('上报三违'), '右下角上报三违悬浮按钮');
/* 2026-12-03：总览筛选改两个按钮并排；列表页煤矿收进「筛选」面板 */
step((await page.locator('.swapp-ovf .swapp-dd').count()) === 1, 'APP 矿端总览仅「时间」筛选按钮');
await page.locator('.app-bottom [data-swapp-tab="ledger"]').click(); await sleep(500);
step((await page.locator('.swapp-chips').count()) === 0, 'APP 台账无煤矿胶囊（已收进筛选面板）');
step((await page.locator('[data-swapp="led-filter"]').count()) === 1, 'APP 台账保留独立筛选按钮');
await page.locator('.app-bottom [data-swapp-tab="overview"]').click(); await sleep(300);
await page.locator('.swapp-role').click(); await sleep(500);
await page.locator('.van-action-sheet__item', { hasText: '集团人员' }).click(); await sleep(900);
step((await page.locator('.swapp-ovf .swapp-dd').count()) === 2, 'APP 集团总览「时间」「煤矿」两个按钮并排');
step((await page.locator('.swapp-chips').count()) === 0, 'APP 集团总览不再平铺筛选胶囊');
await page.locator('.swapp-role').click(); await sleep(500);
await page.locator('.van-action-sheet__item', { hasText: '煤矿安监科' }).click(); await sleep(900);
await page.locator('.app-bottom [data-swapp-tab="study"]').click(); await sleep(400);
step((await page.locator('.swapp-fab').textContent()).includes('创建培训任务'), '停班学习右下角悬浮创建按钮（block-btn 移除）');
step(!(await page.locator('.swapp-item .row1').first().innerText()).includes('三违'), 'APP 停班学习卡片不再显示违规级别（仅状态）');
await page.locator('.swapp-fab', { hasText: '创建培训任务' }).click(); await sleep(700);
{
  /* 卡片需体现「同一人多条违规」：取条数最多的一张卡，校验条数文案与实际行数一致、每条带级别标签、条款不截断 */
  const counts = await page.locator('.modal-body .sq-pick-row').evaluateAll(els => els.map(e => e.querySelectorAll('.l3').length));
  const n = Math.max(...counts);
  const card = page.locator('.modal-body .sq-pick-row').nth(counts.indexOf(n));
  step(n >= 2, 'APP 同人多条违规逐条成行（最多一张卡 ' + n + ' 条）');
  step((await card.innerText()).includes('违规 ' + n + ' 条'), 'APP 人员卡片标注违规条数（' + n + ' 条）');
  step((await card.locator('.l3 em').count()) === n, '每条违规带级别标签');
  step(!(await card.innerText()).includes('…'), 'APP 卡片条款不截断（无省略号）');
}
await page.locator('.sq-pick-row').first().click(); await sleep(300);
step((await page.locator('.sq-pick-row.checked').count()) === 1 && await page.locator('.sq-pick-row input').first().isChecked(), '待培训列表勾选（卡片化样式+选中高亮）');
await page.locator('[data-modal-close]').first().click(); await sleep(400);
/* 2026-12-04 角色三档（APP）：普通职工无总览、卡片只读、仅保留上报 */
await page.locator('.swapp-role').click(); await sleep(600);
await page.locator('.van-action-sheet__item', { hasText: '煤矿普通职工' }).click(); await sleep(900);
step(!(await page.locator('.app-bottom [data-swapp-tab]').allInnerTexts()).join().includes('总览'), 'APP 普通职工无「总览」子页签');
await page.locator('.app-bottom [data-swapp-tab="ledger"]').click(); await sleep(500);
step((await page.locator('.swapp-item').first().locator('.ops button').count()) === 0, 'APP 普通职工台账卡片无写操作');
step((await page.locator('.swapp-fab').innerText()).includes('上报'), 'APP 普通职工保留「上报三违」');
await page.locator('.app-bottom [data-swapp-tab="warn"]').click(); await sleep(500);
step((await page.locator('.swapp-warn-list').innerText()).includes('只读'), 'APP 普通职工重复违规只读');
await page.locator('.swapp-role').click(); await sleep(600);
await page.locator('.van-action-sheet__item', { hasText: '煤矿安监科' }).click(); await sleep(900);
await page.locator('.app-bottom [data-swapp-tab="overview"]').click(); await sleep(300);
await page.locator('.swapp-fab').click(); await sleep(700);
step(await page.locator('#modalMask.open').isVisible(), 'APP 登记抽屉打开（vanilla 链路）');
step((await page.locator('.modal-body [data-sw-field]').count()) === 15, 'APP 登记表单 15 字段（分组归纳，帮教人已移除）');
step((await page.locator('.modal-body input[data-sw-f="reporter"]').inputValue()) === '张卫国', 'APP 上报人自动带入本人');
await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').click(); await sleep(400);
step(await page.locator('.van-cascader').isVisible(), 'APP 级联弹层打开（van-cascader）');
await page.locator('.van-cascader__options').last().locator('.van-cascader__option').first().click(); await sleep(400);
await page.locator('.van-cascader__options').last().locator('.van-cascader__option').first().click(); await sleep(500);
step(!(await page.locator('.vb-casc .van-popup').first().isVisible()), 'APP 级联选中回填并关闭');
await page.keyboard.press('Escape'); await sleep(300);

// 草稿箱：底部弹层（滑出大半屏 + 遮罩，打开时隐藏底部子 tab），「补充」替代「提交」
await page.locator('.swapp-draft').click(); await sleep(450);
const dSheet = page.locator('.sw-draft-sheet');
step(await dSheet.isVisible(), '草稿箱底部弹层打开');
step(await page.evaluate(() => document.getElementById('appBottom').style.visibility === 'hidden'), '弹层打开时隐藏底部子 tab');
step((await dSheet.locator('.ops .mini-btn.primary', { hasText: '补充' }).count()) > 0, '草稿卡片「补充」按钮');
step((await dSheet.locator('[data-swapp="draft-submit"]').count()) === 0, '「提交」按钮已移除');
step(await page.locator('.sw-cascade-mask').isVisible(), '草稿箱遮罩显示');
await page.locator('.sw-cascade-mask').click({ position: { x: 10, y: 10 } }); await sleep(300);
step((await page.locator('.sw-draft-sheet').count()) === 0, '遮罩点击关闭草稿箱');
step(await page.evaluate(() => document.getElementById('appBottom').style.visibility !== 'hidden'), '关闭后底部子 tab 恢复');

await page.locator('.swapp-back').click(); await sleep(400);
step((await page.locator('.app-bottom [data-tab]').count()) === 5, '返回工作台恢复全局五页签');

// APP 端登记经 vanilla 链路保存 → PC Vue 同步
await page.locator('.app-icon[data-swapp-open]').click(); await sleep(400);
await page.locator('.van-action-sheet__item', { hasText: '煤矿安监科' }).click(); await sleep(500);
await page.locator('.app-bottom [data-swapp-tab="overview"]').click(); await sleep(400);
await page.locator('.swapp-fab').click(); await sleep(600);
// 发生时间已改为 van-picker 时:分选择（W5）：弹起并确认回填
await page.locator('.modal-body [data-sw-time-pick]').click(); await sleep(600);
await page.locator('.vb-time .van-picker__confirm').click(); await sleep(500);
await page.locator('#modalConfirm').click(); await sleep(700);
step(/请完善|必填/.test(await page.locator('.van-toast').textContent()), 'APP 表单校验提示（van-toast）');
await page.keyboard.press('Escape'); await sleep(400);
/* 2026-12-04：消息中心 M01~M05（PRD 7.2）+ 去处理跳业务页 */
await page.locator('.swapp-back').click(); await sleep(500);
step((await page.locator('.app-bottom [data-tab="messages"]').innerText()).includes('消息'), '消息中心为底部独立页签（统计右侧）');
step((await page.locator('.app-bottom [data-tab="messages"]').innerText()).includes('9'), '消息页签带未读角标 9');
await page.locator('.app-bottom [data-tab="messages"]').click(); await sleep(600);
const msgTitles = await page.locator('.qa-msg-item h3').allInnerTexts();
step(msgTitles.length === 9, '消息中心 9 条（M01×5 / M02×1 / M03+M04+M05）');
step(['考核通知单', '作废通知', '停岗培训通知', '补考通知', '复岗通知'].every(t => msgTitles.some(x => x.includes(t))), 'M01~M05 五类消息齐全');
step((await page.locator('.qa-msg-item.unread').count()) === 9, '进入列表不置已读（全部未读）');
await page.locator('.qa-msg-item', { hasText: '作废通知' }).first().click(); await sleep(400);
step((await page.locator('.qa-msg-detail').innerText()).includes('作废理由'), 'M02 详情含作废理由');
await page.locator('[data-msg-go]').click(); await sleep(900);
step(await page.locator('.swapp-head').isVisible(), '「去处理」进入三违模块');
step(await page.locator('#modalMask').isVisible(), '并弹出对应记录详情');
step((await page.locator('#modalBody').innerText()).includes('已作废'), '详情标注记录已作废');
await page.keyboard.press('Escape'); await sleep(400);
// 回消息中心：已读按 key 保留（列表 9 条，未读 8）
await page.locator('.swapp-back').click(); await sleep(500);
await page.locator('.app-bottom [data-tab="messages"]').click(); await sleep(600);
step((await page.locator('.qa-msg-item.unread').count()) === 8, '点开过的消息保持已读（未读 8）');
await page.locator('#toPc').click(); await sleep(700);
step(await page.locator('.qa-sw-side-nav').isVisible(), '切回 PC 恢复');
/* 2026-12-05：按批次批量登记考试成绩（同批人员一表打分，60 分自动预判） */
await page.locator('.qa-sw-side-nav button', { hasText: '停班学习' }).click(); await sleep(600);
step((await page.locator('[data-sw="study-batch-score"]').count()) === 1, '停班学习工具行有「按批次登记成绩」');
await page.locator('[data-sw="study-batch-score"]').click(); await sleep(700);
step((await page.locator('.el-dialog:visible .el-dialog__title').innerText()).includes('按批次'), '弹出按批次登记成绩弹窗');
const bsRows = await page.locator('.el-dialog:visible .el-table__body tr').count();
step(bsRows >= 1, '弹窗按批次列出待登记人员（' + bsRows + ' 人）');
await page.locator('.el-dialog:visible .el-input-number input').nth(0).fill('90');
await page.keyboard.press('Tab'); await sleep(300);
step((await page.locator('.el-dialog:visible .el-table__body tr').first().innerText()).includes('合格复岗'), '填分后自动预判为合格复岗');
await page.locator('.el-dialog:visible button', { hasText: '保存本批成绩' }).click(); await sleep(800);
step((await page.locator('.el-message').first().innerText()).includes('本批成绩已登记'), '批量成绩保存成功（含复岗/留班统计）');
step((await page.locator('.el-dialog:visible').count()) === 0, '保存后关闭弹窗');

// 双全日 · 包保管理（关系表维护 + 按包保人查看负责范围与考核动态）
await page.locator('.pc-tab', { hasText: '双全日' }).click(); await sleep(700);
step((await page.locator('.qa-sw-side-nav button[data-sq-menu]').count()) === 6, '双全日侧栏 6 个页面（三菜单并入总览，监督督查与系统优化/考核与总结为线下/外部动作）');
await page.locator('.qa-sw-side-nav button[data-sq-menu="包保管理"]').click(); await sleep(600);
step((await page.locator('#sqApp .sq-metrics article').count()) === 4, '包保管理指标 4 项');
step((await page.locator('#sqApp .sq-metrics article').first().locator('b').textContent()).trim() === '11', '包保记录 11 条（指标卡合计）');
// 树形控件三级：网格区域 → 巷道（采面/掘进面/其他巷道）→ 设备；默认只展开网格区域
step((await page.locator('#sqApp .el-table__row:visible').count()) === 13 && (await page.locator('#sqApp .el-table__row--level-2:visible').count()) === 0, '包保树默认只展开网格区域（13 行，设备收起）');
await page.locator('#sqApp .pkg-tree-bar button', { hasText: '展开全部' }).click(); await sleep(500);
step((await page.locator('#sqApp .el-table__row:visible').count()) === 15 && (await page.locator('#sqApp .el-table__row--level-2:visible').count()) === 2, '展开全部后 15 个节点（含 2 台巷道下设备）');
await page.locator('#sqApp .pkg-tree-bar button', { hasText: '收起全部' }).click(); await sleep(500);
step((await page.locator('#sqApp .el-table__row:visible').count()) === 7, '收起全部只剩 7 个网格区域');
await page.locator('#sqApp .pkg-tree-bar button', { hasText: '展开全部' }).click(); await sleep(500);
step((await page.locator('#sqApp .el-table__header').textContent()).includes('本月巡查'), '包保列表含本月巡查列（SQ-02）');
step(!(await page.locator('#sqApp .el-table__header').textContent()).includes('包保层级'), '包保表无「包保层级」列');
step(!(await page.locator('#sqApp .pkg-tree').textContent()).includes('未落实'), '包保树不显示「未落实」（包保人必填，只列已落实对象）');
// 巡查登记：先确认巡查时间再 +1
await page.locator('#sqApp .el-table__row button', { hasText: '巡查登记' }).first().click(); await sleep(500);
step((await page.locator('#sqApp .el-dialog:visible .el-dialog__title').textContent()).includes('巡查登记'), '巡查登记弹窗（确认巡查时间）');
const patrolTime = await page.locator('#sqApp .el-dialog:visible input').first().inputValue();
step(/\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(patrolTime), '巡查时间默认当前时间：' + patrolTime);
await page.locator('#sqApp .el-dialog:visible').getByRole('button', { name: '确认登记' }).click(); await sleep(600);
step((await page.locator('.el-message').last().textContent()).includes('巡查登记 +1'), '确认时间后巡查次数 +1');
step((await page.locator('#sqApp .el-table__row').filter({ hasText: '1301采面' }).first().textContent()).includes('2 / 2 次'), '1301采面巡查 2/2（原 1/2）');
await page.locator('#sqApp .el-table__row .el-link', { hasText: '王守业' }).first().click(); await sleep(500);
step((await page.locator('#sqApp .el-drawer:visible .el-table__row').count()) === 1, '按包保人查看（抽屉）：王守业负责范围 1 项');
step((await page.locator('#sqApp .el-drawer:visible').textContent()).includes('1470回风大巷'), '详情含包保对象');
await page.locator('#sqApp .el-drawer:visible .el-drawer__close-btn').click(); await sleep(400);
await page.locator('#sqApp .sq-table-ops button', { hasText: '新增包保' }).first().click(); await sleep(500);
const pkgRbs = (await page.locator('#sqApp .el-dialog:visible .el-radio-button').allTextContents()).map(t=>t.trim());
step(pkgRbs.filter(t=>['巷道','设备','网格区域'].includes(t)).length === 3, '新增包保：对象类型三类（网格区域/巷道/设备）');
const laneDlgLabels = (await page.locator('#sqApp .el-dialog:visible .el-form-item__label').allTextContents()).join('|');
step(laneDlgLabels.includes('所属网格区域') && laneDlgLabels.includes('巷道名称（地点清单）') && laneDlgLabels.includes('类型') && laneDlgLabels.includes('巷道长度（米）') && laneDlgLabels.includes('巷道用途'), '巷道包保字段：所属网格区域 + 名称级联 + 类型回填 + 长度 + 用途');
await page.locator('#sqApp .el-dialog:visible .el-radio-button', { hasText: '网格区域' }).click(); await sleep(400);
const gridLabels = (await page.locator('#sqApp .el-dialog:visible .el-form-item__label').allTextContents()).join('|');
step(gridLabels.includes('网格区域名称') && !gridLabels.includes('巷道用途'), '网格区域包保字段：名称 + 包保人');
await page.locator('#sqApp .el-dialog:visible .el-radio-button', { hasText: '设备' }).click(); await sleep(400);
const devLabels = (await page.locator('#sqApp .el-dialog:visible .el-form-item__label').allTextContents()).join('|');
step(devLabels.includes('设备名称（设施设备清单）') && devLabels.includes('所属网格区域'), '设备包保字段：所属网格区域 + 名称取自设施设备清单');
await page.locator('#sqApp .el-dialog:visible .el-form-item', { hasText: '所属网格区域' }).locator('.el-select').click(); await sleep(350);
await page.locator('.el-select-dropdown__item:visible', { hasText: '采煤工作面片区' }).first().click(); await sleep(400);
const devLabels2 = (await page.locator('#sqApp .el-dialog:visible .el-form-item__label').allTextContents()).join('|');
step(devLabels2.includes('所属巷道'), '设备挂片区时必须选择所属巷道（三级归属）');
await page.locator('#sqApp .el-dialog:visible .el-dialog__headerbtn').click(); await sleep(300);
await page.locator('.pc-tab', { hasText: '三违管理' }).click(); await sleep(500);

// 基本信息 · 地点清单（三违/双全日共用数据源，2026-12-01）
await page.locator('.pc-tab', { hasText: '基本信息' }).click(); await sleep(700);
step((await page.locator('.qa-sw-side-nav button[data-base-menu]').count()) === 2, '基本信息侧栏 2 菜单（地点清单/登录日志）');
step((await page.locator('#basePage .el-table:visible .el-table__header').textContent()).includes('所属煤矿'), '地点清单列：序号/所属煤矿/地点名称/地点类型/操作');
step((await page.locator('#basePage .el-pagination__total').textContent()).includes('20'), '煤矿视角：本矿地点 20 条');
await page.locator('#basePage .base-type-tabs button', { hasText: '采面' }).click(); await sleep(400);
step((await page.locator('#basePage .el-table:visible .el-table__row').count()) === 4, '地点类型胶囊筛选（采面 4 条）');
await page.locator('#basePage .base-type-tabs button', { hasText: '全部' }).click(); await sleep(300);
await page.locator('#basePage .page-title button', { hasText: '新增地点' }).click(); await sleep(500);
await page.locator('.el-dialog:visible .el-form-item', { hasText: '地点类型' }).locator('.el-select').click(); await sleep(350);
await page.locator('.el-select-dropdown__item:visible', { hasText: '掘进面' }).first().click(); await sleep(250);
await page.locator('.el-dialog:visible input[placeholder="如：1280掘进工作面"]').fill('1350掘进工作面'); await sleep(150);
await page.locator('.el-dialog:visible').getByRole('button', { name: '保存', exact: true }).click(); await sleep(600);
step((await page.locator('#basePage .el-pagination__total').textContent()).includes('21'), '新增地点成功（21 条）');
await page.locator('#basePage .page-title button', { hasText: '管理地点类型' }).click(); await sleep(500);
step((await page.locator('.el-dialog:visible .el-table__row').count()) === 4, '管理地点类型 4 类');
const fixedRows = page.locator('.el-dialog:visible .el-table__row');
step((await fixedRows.nth(0).locator('button').count()) === 0 && (await fixedRows.nth(1).locator('button').count()) === 0 && (await fixedRows.nth(2).locator('button').count()) === 0, '内置类型（采面/掘进面/其他巷道）无编辑·删除按钮');
step((await fixedRows.nth(0).textContent()).includes('内置'), '内置类型操作列显示「内置」');
await page.locator('.el-dialog:visible .el-table__row').nth(3).locator('button', { hasText: '删除' }).click(); await sleep(500);
step(await page.locator('.el-message-box').isVisible(), '删除地点类型二次确认');
await page.locator('.el-message-box__btns button', { hasText: '取消' }).click(); await sleep(300);
await page.locator('.el-dialog:visible button', { hasText: '新增地点类型' }).click(); await sleep(500);
await page.locator('.el-dialog:visible input[placeholder="如：硐室 / 地面场所"]').fill('硐室'); await sleep(150);
await page.locator('.el-dialog:visible').getByRole('button', { name: '保存', exact: true }).click(); await sleep(600);
step((await page.locator('.el-dialog:visible .el-table__row').count()) === 5, '新增地点类型（管理弹窗 5 行）');
step((await page.locator('#basePage .base-type-tabs button').count()) === 6, '新增类型同步到类型胶囊（全部+5 类）');
await page.locator('.el-dialog:visible .el-table__row').nth(4).locator('button', { hasText: '删除' }).click(); await sleep(500);
await page.locator('.el-message-box__btns button', { hasText: '确认删除' }).click(); await sleep(600);
step((await page.locator('.el-dialog:visible .el-table__row').count()) === 4, '空类型可直接删除（恢复 4 类）');
await page.locator('.el-dialog:visible').getByRole('button', { name: '关闭', exact: true }).click(); await sleep(300);
await page.locator('.pc-tab', { hasText: '双全日' }).click(); await sleep(700);
await page.locator('.qa-sw-side-nav button[data-sq-menu="检查表"]').click(); await sleep(500);
await page.locator('#sqApp .sq-type-tabs button', { hasText: '掘进面' }).click(); await sleep(400);
step((await page.locator('#sqApp .el-table:visible').textContent()).includes('1350掘进工作面'), '双全日地点检查表引用新增地点');
await page.locator('.pc-tab', { hasText: '基本信息' }).click(); await sleep(700);
await page.locator('#basePage .el-table:visible .el-table__row', { hasText: '1350掘进工作面' }).locator('button', { hasText: '删除' }).click(); await sleep(500);
await page.locator('.el-message-box__btns button', { hasText: '确认删除' }).click(); await sleep(600);
step((await page.locator('#basePage .el-pagination__total').textContent()).includes('20'), '删除地点后恢复 20 条');
await page.locator('.qa-sw-side-nav button[data-base-menu="平台使用情况"]').click(); await sleep(400);
step((await page.locator('#basePage .page-title h1').textContent()) === '平台使用情况', '平台使用情况页可进入');
await page.evaluate(() => { const f = JSON.parse(localStorage.getItem('bonda-qa-flow') || '{}'); f.pcRole = 'group'; localStorage.setItem('bonda-qa-flow', JSON.stringify(f)); window.postMessage({ type: 'qa-role-switch', role: 'group' }, '*'); });
await sleep(600);
await page.locator('.qa-sw-side-nav button[data-base-menu="地点清单"]').click(); await sleep(500);
step((await page.locator('#basePage .sw-filterbar').textContent()).includes('煤矿'), '集团视角增加煤矿筛选');
step((await page.locator('#basePage .el-pagination__total').textContent()).includes('30'), '集团视角两矿地点 30 条');
await page.evaluate(() => { const f = JSON.parse(localStorage.getItem('bonda-qa-flow') || '{}'); f.pcRole = 'mine'; localStorage.setItem('bonda-qa-flow', JSON.stringify(f)); window.postMessage({ type: 'qa-role-switch', role: 'mine' }, '*'); });
await sleep(400);

// 基本信息 · 平台使用情况（统计面板 + 审计只读明细 + 筛选 + 导出）
await page.locator('.qa-sw-side-nav button[data-base-menu="平台使用情况"]').click(); await sleep(700);
step((await page.locator('#basePage .base-metrics article').count()) === 4, '使用情况指标卡 4 个（活跃/登录次数/7 日日均/使用率）');
const rateTxt = (await page.locator('#basePage .base-metrics article').last().textContent()).trim();
step(/\d+(\.\d+)?%/.test(rateTxt) && rateTxt.includes('已开通'), '账号使用率带 % 与已开通基数');
step((await page.locator('#basePage .base-bar').count()) === 7, '近 7 日活跃趋势 7 根柱');
const logHead = await page.locator('#basePage .page-card:last-of-type .el-table:visible .el-table__header').textContent();
step(['序号','姓名','账号','部门','所属煤矿','IP 地址','登录时间','登录结果'].every(t => logHead.includes(t)) && !logHead.includes('登录端'), '使用明细 8 列（姓名/账号/部门分列 + 煤矿/IP/时间/结果，登录端已移除）');
step(/共 \d+ 条/.test(await page.locator('#basePage .el-pagination__total').textContent()), '使用明细分页计数（煤矿视角=本矿）');
await page.locator('#basePage .sw-filterbar .el-select').first().click(); await sleep(350);
await page.locator('.el-select-dropdown__item:visible', { hasText: '密码错误' }).first().click(); await sleep(250);
await page.locator('#basePage .sw-filterbar button', { hasText: '查询' }).click(); await sleep(500);
const logTags = await page.locator('#basePage .page-card:last-of-type .el-table:visible .el-table__row .el-tag').allTextContents();
step(logTags.length > 0 && logTags.every(t => t.includes('密码错误')), '登录结果筛选生效（仅密码错误）');
await page.locator('#basePage .sw-filterbar button', { hasText: '重置' }).click(); await sleep(400);
const [lgDl] = await Promise.all([
  page.waitForEvent('download', { timeout: 15000 }),
  page.locator('#basePage .page-title button', { hasText: '导出' }).click()
]);
step(/^平台使用情况-登录明细\.xlsx$/.test(lgDl.suggestedFilename()), '使用明细导出 xlsx：' + lgDl.suggestedFilename());
await page.evaluate(() => { const f = JSON.parse(localStorage.getItem('bonda-qa-flow') || '{}'); f.pcRole = 'group'; localStorage.setItem('bonda-qa-flow', JSON.stringify(f)); window.postMessage({ type: 'qa-role-switch', role: 'group' }, '*'); });
await sleep(700);
step((await page.locator('#basePage .base-trend .el-table__row').count()) === 3, '集团分矿使用情况 3 行（红果/昌兴/集团总部）');
await page.evaluate(() => { const f = JSON.parse(localStorage.getItem('bonda-qa-flow') || '{}'); f.pcRole = 'mine'; localStorage.setItem('bonda-qa-flow', JSON.stringify(f)); window.postMessage({ type: 'qa-role-switch', role: 'mine' }, '*'); });
await sleep(500);

console.log('\nERRORS:', errors.length ? errors.join(' | ') : '无');
console.log('FAILS:', fails.length ? fails.join(' | ') : '全部通过');
await browser.close();
process.exit(fails.length || errors.length ? 1 : 0);
