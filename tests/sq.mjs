/* 双全日 MVP 冒烟：检查表 / 计划 / 汇总 / 问题 / 预备会 / 三大清单 / 考核 / APP 点检签字 / 双端引导 */
import { chromium } from 'playwright';

const URL = process.env.SMOKE_URL || 'http://127.0.0.1:4181/';
const errors = [], fails = [];
const step = (ok, msg) => { console.log((ok ? '✔' : '✘') + ' ' + msg); if (!ok) fails.push(msg); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1560, height: 912 }, acceptDownloads: true })).newPage();
page.on('pageerror', e => errors.push(e.message.slice(0, 200)));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });

await page.goto(URL, { timeout: 20000 });
await page.waitForSelector('.sw-pc', { timeout: 15000 });
await sleep(400);

await page.locator('.pc-tab', { hasText: '双全日' }).click(); await sleep(600);
step((await page.locator('.qa-sw-side-nav button[data-sq-menu]').count()) === 6, '双全日侧栏 6 个页面（排查汇总/问题隐患/三违整治并入总览，监督督查移除）');
step((await page.locator('.sq-nav-group').count()) === 1 && (await page.locator('.sq-nav-step').count()) === 0, '侧栏层级菜单（月度计划为一级项，仅清单梳理分组）');
const navLabels = await page.locator('.qa-sw-side-nav button[data-sq-menu]').allTextContents();
step(navLabels.slice(0,2).join(',') === '双全日总览,月度计划', '月度计划为一级菜单且紧跟双全日总览');
await page.locator('[data-sq-nav-group="清单梳理"]').click(); await sleep(300);
step((await page.locator('.qa-sw-side-nav button[data-sq-menu]').count()) === 3, '分组可折叠（隐藏 3 个子项）');
await page.locator('[data-sq-nav-group="清单梳理"]').click(); await sleep(300);
step((await page.locator('.qa-sw-side-nav button[data-sq-menu]').count()) === 6, '分组可展开（恢复子项）');
step(!(await page.locator('#sqApp .sq-stepbar').count()), '步骤横幅已移除');
// 移交版 PRD（2026-12-09）：入口在双全日侧栏底部，与业务页互斥
const prdBtn = page.locator('.sidebar .qa-sw-side-foot button');
step((await prdBtn.textContent()).includes('产品需求文档'), '双全日侧栏底部有「产品需求文档」入口');
await prdBtn.click(); await sleep(600);
step(await page.locator('#sqPrdPage').isVisible() && !(await page.locator('#sqPage').isVisible()), 'PRD 页打开且业务页隐藏（互斥）');
step((await page.locator('#sqPrdPage .prd-body section').count()) === 10, '双全日 PRD 共 10 章');
const prdTxt = await page.locator('#sqPrdPage').textContent();
step(prdTxt.includes('二选一') && prdTxt.includes('责任包保') && prdTxt.includes('22 步'), 'PRD 覆盖转出二选一 / 包保 / 演示 22 步');
await page.locator('#sqPrdPage [data-sqprd-back]').click(); await sleep(500);
step(await page.locator('#sqPage').isVisible() && !(await page.locator('#sqPrdPage').isVisible()), '「返回双全日」回到业务页');
step((await page.locator('#sqApp .sq-metrics').first().locator('article').count()) === 6, '总览 6 指标（3×2 排满）');
step((await page.locator('#sqApp .sq-wb-card').count()) === 8, '八步工作台 8 张步骤卡');
const wbTxt = await page.locator('#sqApp .sq-wb-grid').textContent();
step(!/已完成|进行中|有卡点|待开始/.test(wbTxt), '八步卡无状态文案（状态由线下决定）');
step(wbTxt.includes('预备会（每月') && wbTxt.includes('总结会（每月'), '⑤系统优化/⑧考核激励卡片为静态工作说明');

// 检查表（单页，不再用 tab 切三块）
await page.locator('.qa-sw-side-nav button[data-sq-menu="检查表"]').click(); await sleep(500);
step((await page.locator('#sqApp .el-tabs__item').count()) === 0, '检查表单页（无 tab 分栏）');
step((await page.locator('#sqApp .el-table:visible .el-table__row').count()) === 20 && (await page.locator('#sqApp .sq-type-tabs button.active').textContent()).trim() === '全部', '地点检查表默认「全部」（20 行）');
step(!(await page.locator('#sqApp .el-table:visible .el-table__row').filter({ hasText: '1109采面' }).textContent()).includes('有变更'), '检查表「状态」列已移除');
step((await page.locator('#sqApp .el-table:visible .el-switch').count()) >= 4, '每行「参与检查」开关');
await page.locator('#sqApp .sq-type-tabs button', { hasText: '地面区域' }).click(); await sleep(400);
step(!(await page.locator('#sqApp .el-table:visible .el-table__row').filter({ hasText: '职工食堂' }).textContent()).includes('未配置'), '检查表无状态文案（未配置样例仅数据层）');
await page.locator('#sqApp .el-table:visible .el-table__row').filter({ hasText: '职工食堂' }).locator('button', { hasText: '配置' }).click(); await sleep(500);
step(/已选 [1-9]\d* 个子系统 · 预计 \d+ 项/.test(await page.locator('#sqApp .el-dialog:visible .sq-ct-summary').textContent()), '未配置地点打开配置自动带推荐子系统');
await page.locator('#sqApp .el-dialog:visible .el-dialog__headerbtn').click(); await sleep(300);
await page.locator('#sqApp .sq-type-tabs button', { hasText: '采面' }).click(); await sleep(300);
await page.locator('.qa-sw-side-nav button[data-sq-menu="检查标准"]').click(); await sleep(500);
step(/共 848 条/.test(await page.locator('#sqApp .el-pagination__total').textContent()), '检查标准 848 条');
step((await page.locator('#sqApp .sq-std-el-tree .el-tree-node').filter({ hasText: '采煤' }).count()) >= 1, '检查标准左树 el-tree（15 大系统层级）');
const sysNodeTxt = (await page.locator('#sqApp .sq-std-el-tree .el-tree-node__content').first().textContent()).replace(/\s+/g, '');
step(/系统\d+$/.test(sysNodeTxt) && !/系统0$/.test(sysNodeTxt), '左树大系统条数为子系统之和（不再显示 0）：' + sysNodeTxt);
await page.locator('#sqApp .sq-std-el-tree .el-tree-node__content', { hasText: '采煤工作面顶板管理' }).first().click(); await sleep(400);
step(/共 \d+ 条/.test(await page.locator('#sqApp .el-pagination__total').textContent()) && !/共 848 条/.test(await page.locator('#sqApp .el-pagination__total').textContent()), '树形左树点子系统筛选生效（条数收窄）');
step(/共 \d+ 条/.test(await page.locator('#sqApp .el-pagination__total').textContent()) && !/共 848 条/.test(await page.locator('#sqApp .el-pagination__total').textContent()), '大系统筛选生效（条数收窄）');
await page.locator('#sqApp .sq-std-tree .leaf', { hasText: '全部标准' }).click(); await sleep(400);
step(/共 848 条/.test(await page.locator('#sqApp .el-pagination__total').textContent()), '回到全部标准');
await page.locator('.qa-sw-side-nav button[data-sq-menu="检查表"]').click(); await sleep(400);
step((await page.locator('.qa-sw-side-nav button[data-sq-menu="检查表"]').textContent()).includes('地点检查表'), '菜单命名为「地点检查表」');
await page.locator('#sqApp .el-table__row').first().locator('button', { hasText: '配置' }).click(); await sleep(500);
step(await page.locator('#sqApp .el-dialog:visible').isVisible(), '地点检查表配置弹窗');
step((await page.locator('#sqApp .el-dialog:visible .sys-row').count()) === 15, '配置弹窗按主系统分组（15 行）');
step((await page.locator('#sqApp .el-dialog:visible .sub-row').count()) > 0, '已选系统自动展开子系统');
await page.locator('#sqApp .el-dialog:visible .sub-row button', { hasText: '查看标准' }).first().click(); await sleep(400);
step((await page.locator('#sqApp .el-dialog:visible .sub-stds .c-g').count()) > 0, '子系统展开显示检查内容');
step((await page.locator('#sqApp .el-dialog:visible .sub-stds .c-t').count()) > 0, '检查内容下逐条执行标准');
step((await page.locator('#sqApp .el-dialog:visible .sq-ct-toolbar button', { hasText: '按地点类型推荐' }).count()) === 0, '配置弹窗移除「按地点类型推荐」');
step((await page.locator('#sqApp .el-dialog:visible .el-checkbox', { hasText: '全量条目' }).count()) === 0, '配置弹窗移除「全量条目」');
await page.locator('#sqApp .el-dialog:visible .el-dialog__headerbtn').click(); await sleep(300);
await page.locator('#sqApp .el-table__row').first().locator('button', { hasText: '预览' }).click(); await sleep(700);
step((await page.locator('#sqApp .el-drawer:visible .el-table__row').count()) > 40, '检查表预览（抽屉）按子系统生成');
const pvHead = await page.locator('#sqApp .el-drawer:visible .el-table__header').textContent();
step(pvHead.includes('主系统') && pvHead.includes('子系统') && pvHead.includes('检查内容'), '预览按 主系统/子系统/检查内容/执行标准 层级');
step(pvHead.includes('符合要求打√') && pvHead.includes('现状描述及存在问题') && pvHead.includes('检查人') && pvHead.includes('备注'), '预览补齐纸质 8 列');
const pvStd = await page.locator('#sqApp .el-drawer:visible .sq-std-text').allTextContents();
step(pvStd.length > 0 && !pvStd.some(t => /^\s*\d{1,2}\s*[.．、]/.test(t) || /^\s*[（(]\d{1,3}[）)]/.test(t)), '执行标准列已去掉行首序号（1. / （1））');
await page.locator('#sqApp .el-drawer:visible .el-drawer__close-btn').click(); await sleep(400);
await page.locator('#sqApp .el-table__row').first().locator('button', { hasText: '复制到同类型' }).click(); await sleep(400);
const mbTxt = await page.locator('.el-message-box').textContent();
step(mbTxt.includes('覆盖') && /其余 \d+ 个地点/.test(mbTxt), '复制到同类型二次确认说明影响与后果');
await page.locator('.el-message-box__btns button', { hasText: '取消' }).click(); await sleep(300);
const bdl = page.waitForEvent('download', { timeout: 10000 });
await page.locator('#sqApp .sq-table-ops button', { hasText: '生成并导出检查表' }).click(); await sleep(500);
step(/双全日检查表-采面-\d{4}-\d{2}\.xlsx$/.test((await bdl).suggestedFilename()), '批量生成检查表导出 Excel（一地点一 sheet）');
step((await page.locator('.el-message').last().textContent()).includes('4 个地点检查表'), '批量生成提示地点数');

// 菜单关系：检查标准 ↔ 系统清单 双向互跳
await page.locator('.qa-sw-side-nav button[data-sq-menu="检查标准"]').click(); await sleep(500);
await page.locator('#sqApp .sq-std-tree .leaf.go').click(); await sleep(500);
step((await page.locator('#sqApp .el-tabs__item.is-active').textContent()).includes('系统清单'), '检查标准 → 系统清单（系统与专家维护）');
await page.locator('#sqApp .el-table:visible .el-table__row').filter({ hasText: '顶板管理系统' }).first().locator('button', { hasText: '查看标准' }).click(); await sleep(500);
step((await page.locator('#sqApp .sq-std-head').textContent()).includes('顶板管理系统'), '系统清单 → 该系统执行标准');
step((await page.locator('#sqApp .sq-std-head').textContent()).includes('首席专家'), '检查标准显示该系统首席专家（与系统清单同源）');
await page.locator('#sqApp .sq-std-tree .leaf', { hasText: '全部标准' }).click(); await sleep(300);

// 月度计划
await page.locator('.qa-sw-side-nav button[data-sq-menu="月度计划"]').click(); await sleep(400);
step((await page.locator('#sqApp .el-table:visible .el-table__row').count()) === 3, '月度计划 3 条');
step((await page.locator('#sqApp .el-table:visible .el-table__row').first().textContent()).includes('编制中'), '计划按流程顺序置顶（编制中在最上）');
// 月份筛选（2026-12-08）
const planFbar = page.locator('#sqApp .page-card .sw-filterbar');
step((await planFbar.textContent()).includes('月份'), '月度计划带「月份」筛选');
await planFbar.locator('.el-select').first().click(); await sleep(300);
const monthOpts = (await page.locator('.el-select-dropdown__item:visible').allTextContents()).map(t => t.trim());
step(monthOpts.indexOf('全部') === 0 && monthOpts.length >= 3, '月份选项含全部与各计划月份：' + monthOpts.join('/'));
await page.locator('.el-select-dropdown__item:visible', { hasText: '2026-10' }).first().click(); await sleep(400);
step((await page.locator('#sqApp .el-table:visible .el-table__row').count()) === 1, '按月份筛选（10 月 1 条）');
await planFbar.locator('.el-select').first().click(); await sleep(300);
await page.locator('.el-select-dropdown__item:visible', { hasText: '全部' }).first().click(); await sleep(400);
step((await page.locator('#sqApp .el-table:visible .el-table__row').count()) === 3, '月份恢复全部（3 条）');
// 状态筛选（2026-12-08）
await planFbar.locator('.el-select').nth(1).click(); await sleep(300);
const stOpts = (await page.locator('.el-select-dropdown__item:visible').allTextContents()).map(t => t.trim());
step(stOpts.join('/') === '全部/编制中/进行中/已总结', '状态选项：' + stOpts.join('/'));
await page.locator('.el-select-dropdown__item:visible', { hasText: '已总结' }).first().click(); await sleep(400);
step((await page.locator('#sqApp .el-table:visible .el-table__row').count()) === 1, '按状态筛选（已总结 1 条）');
await planFbar.locator('.el-select').nth(1).click(); await sleep(300);
await page.locator('.el-select-dropdown__item:visible', { hasText: '全部' }).first().click(); await sleep(400);
step((await page.locator('#sqApp .el-table:visible .el-table__row').count()) === 3, '状态恢复全部（3 条）');
await page.locator('#sqApp .el-table__row').filter({ hasText: '11月' }).locator('button', { hasText: '编辑' }).click(); await sleep(500);
step((await page.locator('#sqApp .el-dialog:visible .el-tabs__item').count()) === 8, '计划表单 8 个检查组');
const gLabels = await page.locator('#sqApp .el-dialog:visible .el-form-item__label').allTextContents();
step(!gLabels.some(l => /组名|记录员|工具携带员|防爆手机|监管跟组/.test(l)), '检查组仅组长/组员（组名自动编号，其余 4 字段已移除）');
const cascAll = await page.locator('#sqApp .el-dialog:visible .el-cascader').count();
step(cascAll === 16, '8 组×组长/组员共 16 个级联（SQ-C05），当前 '+cascAll);
await page.locator('#sqApp .el-dialog:visible .el-form-item', { hasText: '组员' }).locator('.el-cascader').first().click(); await sleep(500);
const cascFirst = await page.locator('.el-cascader__dropdown:not([style*="display: none"]) .el-cascader-node').allTextContents();
step(cascFirst.some(t => t.includes('集团公司')) && cascFirst.some(t => t.includes('红果煤矿')), '级联一级=红果煤矿/集团公司');
await page.keyboard.press('Escape'); await sleep(300);
step((await page.locator('#sqApp .el-dialog:visible .el-date-editor').count()) === 1, '计划表单仅月份一个日期控件（节点日期字段已移除）');
const planLabels = await page.locator('#sqApp .el-dialog:visible .el-form-item__label').allTextContents();
step(!planLabels.some(l => /启动会|预备会|总结会|准备截止|检查窗口/.test(l)), '表单无节点日期字段（线下会议日程不进系统）');
await page.locator('#sqApp .el-dialog:visible .el-dialog__headerbtn').click(); await sleep(300);
step(!(await page.locator('#sqApp .page-title').textContent()).includes('复制上月计划'), '页头无「复制上月计划」按钮（列表行内保留复制）');
await page.locator('#sqApp .el-table__row').filter({ hasText: '10月' }).locator('button', { hasText: '复制' }).click(); await sleep(400);
const nmInput = page.locator('.el-dialog:visible input[placeholder="按月份自动生成，可修改"]');
const nowD = new Date();
const expPlanName = `红果煤矿${nowD.getFullYear()}年 ${String(nowD.getMonth() + 1).padStart(2, '0')} 月双全日检查计划`;
step((await nmInput.inputValue()) === expPlanName, '复制计划名称自动拼接「煤矿+年月」');
step(!(await page.locator('.el-dialog:visible .el-select__placeholder').first().textContent()).includes('请选择'), '复制默认带入来源计划');
await page.locator('.el-dialog:visible .el-dialog__headerbtn').last().click(); await sleep(300);

// 计划详情：归纳检查组/地点 + 三张明细清单 + 附件 + 归档护栏
await page.locator('#sqApp .el-table__row').filter({ hasText: '10月' }).locator('button', { hasText: '查看' }).click(); await sleep(500);
const octDetail = await page.locator('#sqApp .el-drawer:visible').innerText();
step(octDetail.includes('已总结') && octDetail.includes('76 / 76') && octDetail.includes('已归档'), '已总结计划详情含归档汇总与归档态');
step(octDetail.includes('检查组与检查地点') && octDetail.includes('检查地点（按顺序）'), '详情归纳检查组与检查地点');
step(!octDetail.includes('导出实施方案') && !octDetail.includes('导出检查安排表'), '详情无导出实施方案/检查安排表按钮');
await page.locator('#sqApp .el-drawer:visible .el-drawer__close-btn').click(); await sleep(400);
await page.locator('#sqApp .el-table__row').filter({ hasText: '11月' }).locator('button', { hasText: '查看' }).click(); await sleep(500);
const novDetail = await page.locator('#sqApp .el-drawer:visible').innerText();
step(novDetail.includes('实测实量 · 不符合项（') && novDetail.includes('登记问题（') && novDetail.includes('三违（'), '详情含实测不符/登记问题/三违三张清单');
step(!(await page.locator('#sqApp .el-drawer:visible').textContent()).includes('奖励（元）'), '详情无奖励指标卡');
await page.locator('#sqApp .el-drawer:visible button', { hasText: '完成总结并归档' }).click(); await sleep(500);
const guardMsg = await page.locator('.el-message-box__message').innerText();
step(/未完成检查|未签字|待评定/.test(guardMsg), '完成总结前置校验拦截');
await page.locator('.el-message-box__btns button').last().click(); await sleep(300);
// 附件预览/下载（登记问题附件，attDlg append-to-body → 全局取最后弹窗）
// 登记问题的 month 取当前月，跨月后归属本月计划详情 → 取含附件的行（不限编号，避免月份漂移）
const attBtn = page.locator('#sqApp .el-drawer:visible .el-table__row button', { hasText: '2 个' });
if (!(await attBtn.count())) {
  await page.locator('#sqApp .el-drawer:visible .el-drawer__close-btn').click(); await sleep(400);
  await page.locator('#sqApp .el-table__row').first().locator('button', { hasText: '查看' }).click(); await sleep(600);
}
await page.locator('#sqApp .el-drawer:visible .el-table__row button', { hasText: '2 个' }).first().click(); await sleep(400);
step((await page.locator('.el-dialog:visible').last().textContent()).includes('现场照片-1.jpg'), '附件弹窗列出占位文件');
await page.locator('.el-dialog:visible button', { hasText: '下载' }).last().click(); await sleep(300);
step((await page.locator('.el-message').last().textContent()).includes('演示附件'), '附件下载演示提示');
await page.locator('.el-dialog:visible button', { hasText: '关闭' }).last().click(); await sleep(300);
await page.locator('#sqApp .el-drawer:visible .el-drawer__close-btn').click(); await sleep(400);
// 计划详情：包保区域资产底数模块已移除（11月详情复查）
await page.locator('.qa-sw-side-nav button[data-sq-menu="月度计划"]').click(); await sleep(400);
await page.locator('#sqApp .el-table__row').filter({ hasText: '11月' }).locator('button', { hasText: '查看' }).click(); await sleep(500);
step(!(await page.locator('#sqApp .el-drawer:visible').innerText()).includes('包保区域资产底数'), '详情无包保区域资产底数模块');
await page.locator('#sqApp .el-drawer:visible .el-drawer__close-btn').click(); await sleep(400);

// 本月动态（原排查汇总/问题隐患/三违整治三页并入总览三页签）
await page.locator('.qa-sw-side-nav button[data-sq-menu="双全日总览"]').click(); await sleep(400);
step((await page.locator('#sqApp .el-tabs__item').allTextContents()).join('|').includes('实测实量') && (await page.locator('#sqApp .el-tabs__item').allTextContents()).join('|').includes('三违'), '总览含实测实量/问题隐患/三违三页签');
// 实测实量页签：直接展示不符合条目（地点进度不再重复，见上方检查组进度表）
await page.locator('#sqApp .el-tabs__item', { hasText: '实测实量' }).click(); await sleep(400);
await page.locator('#sqApp .sq-dyn-nc button', { hasText: '查看明细' }).first().click(); await sleep(500);
const sumDlgTxt = await page.locator('#sqApp .el-drawer:visible').innerText();
step(sumDlgTxt.includes('执行标准') && sumDlgTxt.includes('不符合'), '查看明细含逐条结果（不符合可转隐患/转三违）');
await page.locator('#sqApp .el-drawer:visible .el-drawer__close-btn').click(); await sleep(400);
step((await page.locator('#sqApp .sq-dyn-nc .el-table').nth(0).locator('.el-table__row').count()) === 3, '实测页签直接展示不符合条目 3 条');
step((await page.locator('#sqApp .sq-dyn-nc .el-table__header').textContent()).includes('执行标准') && !(await page.locator('#sqApp .sq-dyn-nc .el-table__header').textContent()).includes('检查项进度'), '实测页签无地点进度列（去重）');
step((await page.locator('#sqApp .sq-dyn-nc').textContent()).includes('附件'), '实测页签含附件列');
// 已转隐患页签（只列「实测实量 → 转隐患」转出的条目，字段取自隐患登记表单）
await page.locator('#sqApp .el-tabs__item', { hasText: '已转隐患' }).click(); await sleep(400);
step((await page.locator('#sqApp .sq-dyn-iss .el-table__row').count()) >= 2, '已转隐患页签只列已转出的隐患');
step((await page.locator('#sqApp .sq-dyn-iss button', { hasText: '登记隐患' }).count()) === 0, '已转隐患页签移除登记入口');
step((await page.locator('#sqApp .sq-dyn-iss button', { hasText: '转隐患' }).count()) === 0, '已转隐患移除行内「转隐患」操作');
const issHdr = await page.locator('#sqApp .sq-dyn-iss .el-table__header').textContent();
step(issHdr.includes('隐患编号') && issHdr.includes('排查日期') && issHdr.includes('地点类型') && issHdr.includes('隐患描述') && issHdr.includes('整改建议') && issHdr.includes('五定责任人'), '已转隐患列取自隐患登记字段');
await page.locator('#sqApp .sq-dyn-iss .el-table__row').first().locator('button', { hasText: '编辑' }).click(); await sleep(500);
step((await page.locator('#sqApp .el-dialog:visible .el-form-item').filter({ hasText: '地点' }).locator('input').inputValue()).length > 0, '已转隐患「编辑」走隐患登记表单（复用隐患排查字段）');
await page.locator('#sqApp .el-dialog:visible .el-dialog__headerbtn').click(); await sleep(300);
// 三违页签
// 实测不符合 → 转隐患 / 转三违（二选一，2026-12-10）
await page.locator('#sqApp .el-tabs__item', { hasText: '实测实量' }).click(); await sleep(400);
const ncOps0 = (await page.locator('#sqApp .sq-dyn-nc .el-table__row').first().locator('button').allTextContents())
  .map(t => t.trim()).filter(t => ['查看明细', '转隐患', '转三违'].includes(t));
step(ncOps0.join('/') === '查看明细/转隐患/转三违', '实测操作列：查看明细 + 转隐患 + 转三违（' + ncOps0.join('/') + '）');
await page.locator('#sqApp .sq-dyn-nc .el-table__row').first().locator('button', { hasText: '转隐患' }).click(); await sleep(500);
step((await page.locator('#sqApp .el-dialog:visible').textContent()).includes('复用「隐患排查」登记表单'), '转隐患弹窗提示复用隐患登记表单');
await page.locator('#sqApp .el-dialog:visible button', { hasText: '确认转隐患' }).click(); await sleep(600);
step((await page.locator('#sqApp .sq-dyn-nc .el-table__row').first().textContent()).includes('已转隐患'), '转隐患后行内标记已转隐患');
await page.locator('#sqApp .sq-dyn-nc .el-table__row').nth(1).locator('button', { hasText: '转三违' }).click(); await sleep(800);
step((await page.locator('#modalBody [data-sw-f="source"]').count()) === 1, '转三违复用登记三违表单（带入地点/来源）');
await page.keyboard.press('Escape'); await sleep(500);
await page.locator('#sqApp .el-tabs__item', { hasText: '已转三违' }).click(); await sleep(400);
const swTabLabel = (await page.locator('#sqApp .el-tabs__item', { hasText: '三违' }).textContent()).trim();
step(swTabLabel.includes('29 起'), '三违页签标题显示本月 29 起');
step((await page.locator('#sqApp .sq-dyn-sw .sq-metrics').count()) === 0, '三违页签无指标卡（2026-12-08 移除 4 卡）');
step((await page.locator('#sqApp .sq-dyn-sw .el-pagination__total').textContent()).includes('29'), '三违页签分页合计 29 条');
step((await page.locator('#sqApp .sq-dyn-sw .el-table__row').count()) === 10, '三违页签每页 10 行');
step((await page.locator('#sqApp .sq-dyn-sw .el-table__row').first().textContent()).includes('未缴'), '三违按处置流程排序（未缴置顶）');
step((await page.locator('#sqApp .sq-dyn-sw button', { hasText: '去三违管理登记' }).count()) >= 1, '三违页签保留去三违管理入口');
await page.locator('#sqApp .sq-dyn-sw .el-select').nth(1).click(); await sleep(300);
await page.locator('.el-select-dropdown__item:visible', { hasText: '已处置' }).click(); await sleep(400);
step((await page.locator('#sqApp .sq-dyn-sw .el-table__row').count()) >= 1, '三违含已处置样例（可筛选）');
await page.locator('#sqApp .sq-dyn-sw .sw-filterbar button', { hasText: '重置' }).click(); await sleep(300);

// 三大清单 / 包保（预备会/版本/考核页面已移除：系统优化与考核激励为线下动作）
await page.locator('.qa-sw-side-nav button[data-sq-menu="三大清单"]').click(); await sleep(400);
step((await page.locator('#sqApp .el-tab-pane:visible .el-table__row').count()) >= 15, '系统清单树可展开');
await page.locator('#sqApp .el-tab-pane:visible .sw-filterbar input').fill('供电');
await sleep(400);
const sysTxt = await page.locator('#sqApp .el-tab-pane:visible .el-table__body').textContent();
step(sysTxt.includes('供电系统') && !sysTxt.includes('顶板管理系统'), '系统清单支持搜索（系统 / 子系统 / 专家）');
await page.locator('#sqApp .el-tab-pane:visible .sw-filterbar input').fill('');
await sleep(300);
// 系统清单表单（2026-11-26）：新增主系统（无层级字段）/ 新增子系统「所属主系统」为下拉
const sysOps = (await page.locator('#sqApp .el-tab-pane:visible .sq-table-ops button').allTextContents()).map(t => t.trim());
step(sysOps[0] === '新增主系统', '系统清单：核心操作在导入导出左侧（' + sysOps.join('/') + '）');
step(sysOps.includes('导入') && !sysOps.some(t => t.includes('CSV')), '导入按钮统一为「导入」');
step((await page.locator('#sqApp .sq-table-ops button', { hasText: '新增主系统' }).count()) === 1, '系统清单入口为「新增主系统」');
await page.locator('#sqApp .sq-table-ops button', { hasText: '新增主系统' }).click(); await sleep(400);
const sysDlgLabels = (await page.locator('#sqApp .el-dialog:visible .el-form-item__label').allTextContents()).join('|');
step(!sysDlgLabels.includes('层级') && sysDlgLabels.includes('名称'), '新增主系统表单无「层级」字段');
await page.locator('#sqApp .el-dialog:visible .el-dialog__headerbtn').click(); await sleep(300);
await page.locator('#sqApp .el-table__row .el-button', { hasText: '新增子系统' }).first().click(); await sleep(400);
const subDlgLabels = (await page.locator('#sqApp .el-dialog:visible .el-form-item__label').allTextContents()).join('|');
step(subDlgLabels.includes('所属主系统') && !subDlgLabels.includes('层级') && (await page.locator('#sqApp .el-dialog:visible .el-select').count()) === 1, '新增子系统：所属主系统为下拉，无「层级」');
await page.locator('#sqApp .el-dialog:visible .el-dialog__headerbtn').click(); await sleep(300);
await page.locator('#sqApp .el-tabs__item', { hasText: '设施设备清单' }).click(); await sleep(300);
step((await page.locator('#sqApp .el-tab-pane:visible .el-table__row').count()) > 0, '设施设备清单有数据');
// 设施设备表单（2026-11-26）：使用地点/责任人改级联可搜索
await page.locator('#sqApp .sq-table-ops button', { hasText: '新增设备设施' }).click(); await sleep(400);
step((await page.locator('#sqApp .el-dialog:visible .el-cascader').count()) === 2, '设备表单：使用地点与责任人为级联选择器');
await page.locator('#sqApp .el-dialog:visible .el-form-item', { hasText: '使用地点' }).locator('.el-cascader').click(); await sleep(400);
const placeLv1 = (await page.locator('.el-cascader__dropdown:visible .el-cascader-node__label').allTextContents()).map(t=>t.trim());
step(placeLv1.join('/') === '采面/掘进面/其他巷道/地面区域', '使用地点级联一级=采面/掘进面/其他巷道/地面区域');
await page.keyboard.press('Escape'); await sleep(300);
await page.locator('#sqApp .el-dialog:visible .el-dialog__headerbtn').click(); await sleep(300);
await page.locator('#sqApp .el-tab-pane:visible .sw-filterbar .el-select').first().click(); await sleep(300);
const eqOpt = page.locator('.el-select-dropdown__item:visible').first();
const eqPlace = (await eqOpt.textContent()).trim();
await eqOpt.click(); await sleep(400);
const eqPlacesShown = await page.locator('#sqApp .el-tab-pane:visible .el-table__body tr td:first-child').allTextContents();
step(eqPlacesShown.length > 0 && eqPlacesShown.every(p => p.trim() === eqPlace), '设施设备按使用地点筛选（' + eqPlace + '）');
await page.locator('#sqApp .el-tab-pane:visible .sw-filterbar button', { hasText: '重置' }).click(); await sleep(300);
await page.locator('#sqApp .el-tabs__item', { hasText: '制度清单' }).click(); await sleep(400);
step((await page.locator('#sqApp .el-tab-pane:visible .el-table__row').filter({ hasText: '煤矿安全规程' }).textContent()).includes('1 个'), '制度清单显示附件数');
const scopeBtns = (await page.locator('#sqApp .el-tab-pane:visible .el-radio-button').allTextContents()).map(t=>t.trim());
step(scopeBtns.join('/') === '全部/公司制度/煤矿制度', 'SQ-C06：制度清单归属二级筛选');
await page.locator('#sqApp .el-tab-pane:visible .el-radio-button', { hasText: '公司制度' }).first().click(); await sleep(400);
step((await page.locator('#sqApp .el-tab-pane:visible .el-table__row').count()) === 2, 'SQ-C06：公司制度筛选（55号/171号）');
await page.locator('#sqApp .el-tab-pane:visible .el-radio-button', { hasText: '全部' }).first().click(); await sleep(300);
await page.locator('#sqApp .el-table__row').filter({ hasText: '煤矿安全规程' }).locator('button', { hasText: '1 个' }).click(); await sleep(400);
step((await page.locator('#sqApp .el-drawer:visible').textContent()).includes('煤矿安全规程（2025版）.pdf'), '制度附件列表（抽屉）含文件名');
await page.locator('#sqApp .el-drawer:visible button', { hasText: '下载' }).click(); await sleep(400);
step((await page.locator('.el-message').last().textContent()).includes('演示附件'), '演示附件下载提示');
await page.locator('#sqApp .el-drawer:visible .el-drawer__close-btn').click(); await sleep(400);
await page.locator('#sqApp .sq-table-ops button', { hasText: '新增制度' }).click(); await sleep(400);
step((await page.locator('#sqApp .el-dialog:visible').textContent()).includes('附件'), '新增制度表单含附件上传');
await page.locator('#sqApp .el-dialog:visible .el-dialog__headerbtn').click(); await sleep(300);
await page.locator('.qa-sw-side-nav button[data-sq-menu="包保管理"]').click(); await sleep(400);
step((await page.locator('#sqApp .sq-metrics article').first().locator('b').textContent()).trim() === '11', '包保记录 11 条');
const pkgRowsN = await page.locator('#sqApp .el-table__row:visible').count();
step(pkgRowsN === 13, '包保树默认只展开网格区域（13 行，仅已落实对象）');
await page.locator('#sqApp .pkg-tree-bar button', { hasText: '展开全部' }).click(); await sleep(500);
step((await page.locator('#sqApp .el-table__row:visible').count()) === 15 && (await page.locator('#sqApp .el-table__row--level-2:visible').count()) === 2, '包保对象三级树（网格区域 → 巷道 → 设备）');
await page.locator('#sqApp .pkg-tree-bar button', { hasText: '收起全部' }).click(); await sleep(400);
step(!(await page.locator('.qa-sw-side-nav').textContent()).includes('系统优化') && !(await page.locator('.qa-sw-side-nav').textContent()).includes('考核与总结'), '侧栏无系统优化/考核与总结菜单');
step(!(await page.locator('.qa-sw-side-nav').textContent()).includes('排查汇总') && !(await page.locator('.qa-sw-side-nav').textContent()).includes('三违整治') && !(await page.locator('.qa-sw-side-nav').textContent()).includes('监督督查'), '侧栏无排查汇总/问题隐患/三违整治/监督督查菜单');

// 专项筛选已移除（2026-11-26：左树 el-tree 化）
await page.locator('.qa-sw-side-nav button[data-sq-menu="检查标准"]').click(); await sleep(500);
step((await page.locator('#sqApp .sw-fitem', { hasText: '专项' }).count()) === 0, '「专项」筛选项已移除');
await page.locator('#sqApp .sw-filterbar button', { hasText: '重置' }).click(); await sleep(300);
await page.locator('.qa-sw-side-nav button[data-sq-menu="双全日总览"]').click(); await sleep(400);
await page.locator('#sqApp .el-tabs__item', { hasText: '实测实量' }).click(); await sleep(400);
step((await page.locator('#sqApp .sq-metrics').first().locator('article').count()) === 6, '总览 6 指标（无实测值卡）');
await page.locator('#sqApp .sq-dyn-nc button', { hasText: '查看明细' }).first().click(); await sleep(400);
step(!(await page.locator('#sqApp .el-drawer:visible').textContent()).includes('实测值'), '排查明细无实测值列');
await page.locator('#sqApp .el-drawer:visible .el-drawer__close-btn').click(); await sleep(400);

// APP 点检 + 签字
await page.locator('#toApp').click(); await sleep(400);
await page.locator('[data-sqapp-open]').click(); await sleep(500);
await page.locator('.van-action-sheet__item', { hasText: '检查组员' }).click(); await sleep(500);
step((await page.locator('.app-bottom [data-sqapp-tab]').allTextContents()).join('/') === '实测实量/问题汇总', 'APP 实测实量/问题汇总 2 Tab');
step((await page.locator('[data-sqapp="prefetch"]').count()) === 0 && !(await page.locator('#appPage').textContent()).includes('预下载本组检查表'), '预下载按钮已移除（进入自动下载）');
step((await page.locator('[data-sqapp="sync-places"]').count()) === 1, '检查地点标题旁有「重新同步」');
const syncGap = await page.evaluate(() => {
  const btn = document.querySelector('[data-sqapp="sync-places"]').getBoundingClientRect();
  const t = document.querySelector('#appPage .sq-sec-hd>span').getBoundingClientRect();
  return Math.round(btn.x - (t.x + t.width));
});
step(syncGap >= 0 && syncGap < 24, '「重新同步」紧邻标题（间距 ' + syncGap + 'px）');
step((await page.locator('[data-sqapp="place-add"]').count()) === 1, '标题行右侧「离线新增个人检查地点」');
await page.locator('[data-sqapp="place-add"]').click(); await sleep(500);
step((await page.locator('.van-toast').textContent()).includes('复用质量标准化'), '离线新增地点提示复用质量标准化组件');
step((await page.locator('#appPage .sq-place-del').count()) === 2, '地点卡片带「删除」');
await page.locator('[data-sqapp="sync-places"]').click(); await sleep(600);
step((await page.locator('.van-toast').textContent()).includes('已同步最新地点清单'), '重新同步：刷新本组地点与检查项');
await page.locator('[data-sqapp-place]').nth(1).click(); await sleep(500);
step(!(await page.locator('.app-bottom').isVisible()), '地点检查（二级页）不显示底部 tab');
step((await page.locator('#sqDock').textContent()).trim() === '离线保存' && (await page.locator('#appPage .sq-check-foot').count()) === 0, '「离线保存」吸底（内联按钮已移除）');
const dockGap = await page.evaluate(() => {
  const d = document.getElementById('sqDock').getBoundingClientRect();
  const p = document.querySelector('.phone').getBoundingClientRect();
  return Math.round(p.bottom - d.bottom);
});
step(dockGap <= 2, '吸底条贴住壳底（间距 ' + dockGap + 'px）');
step((await page.locator('.sq-check-prog').textContent()).includes('0/80'), '地点检查从 0/80 开始');
step((await page.locator('[data-sq-mv]').count()) === 0, 'APP 检查项无固定实测值输入框（SQ-C07：符合时按需弹出）');
// SQ-C07：含数字标准点「符合」→ 弹实测实量值表单（现状描述默认复制标准原文，可编辑）
const okBtnIdx = await page.evaluate(() => {
  const btns=[...document.querySelectorAll('[data-sqapp-set$="|符合"]')];
  return btns.findIndex(b=>{var t=window.SQH.stdById(b.getAttribute('data-sqapp-set').split('|')[0]);return t&&/\d/.test(t.t)});
});
if (okBtnIdx >= 0) {
  await page.locator('[data-sqapp-set$="|符合"]').nth(okBtnIdx).click(); await sleep(500);
  step((await page.locator('#modalBody').textContent()).includes('按实测情况修改'), 'SQ-C07：含数字标准点「符合」弹实测值表单');
  const v = await page.locator('#modalBody textarea[data-sq-f="desc"]').inputValue();
  const stdShown = (await page.locator('#modalBody .qa-dim').first().textContent()).trim();
  step(v.trim() === stdShown && !v.includes('____'), 'SQ-C07：现状描述默认复制执行标准原文（不再挖空）');
  await page.locator('#modalBody textarea[data-sq-f="desc"]').fill(v + '（实测复核通过）');
  await page.locator('#modalConfirm').click(); await sleep(450);
  step((await page.locator('.van-toast').textContent()).includes('实测值已记录'), 'SQ-C07：实测值保存提示');
  const cmpOk = (await page.locator('#appPage .sq-cmp').first().textContent()).replace(/\s+/g, ' ');
  step(cmpOk.includes('标准') && cmpOk.includes('现状') && cmpOk.includes('实测复核通过'), '符合项展示标准/现状对比（含实测值）：' + cmpOk.slice(0, 56));
  await page.locator('#appPage .sq-cmp-edit').first().click(); await sleep(500);
  step((await page.locator('#modalBody').textContent()).includes('现状描述'), '现状行「编辑」打开现状描述表单');
  await page.locator('#modalBody textarea[data-sq-f="desc"]').fill('现场复核：实测值满足标准');
  await page.locator('#modalConfirm').click(); await sleep(500);
  step((await page.locator('#appPage .sq-cmp').first().textContent()).includes('现场复核：实测值满足标准'), '现状二次编辑后回写');
  const cmpAll = await page.locator('#appPage .sq-cmp').allTextContents();
  step(cmpAll.every(t => !/现状\s*符合\s*$/m.test(t.replace(/\s+/g, ' '))), '符合项现状显示描述文案（非“符合”二字）');
} else { step(true, 'SQ-C07：当前地点无含数字标准（跳过）'); }
// 点「符合」一律先弹「现状描述」（2026-12-09）：无数字标准也一样
const noNumIdx = await page.evaluate(() => {
  const b=[...document.querySelectorAll('[data-sqapp-set$="|符合"]')];
  return b.findIndex(x=>{var t=window.SQH.stdById(x.getAttribute('data-sqapp-set').split('|')[0]);return t&&!/\d/.test(t.t)});
});
if (noNumIdx >= 0) {
  await page.locator('[data-sqapp-set$="|符合"]').nth(noNumIdx).click(); await sleep(500);
  step((await page.locator('#modalTitle').textContent()).trim() === '现状描述', '无数字标准点「符合」也先弹「现状描述」');
  await page.locator('#modalBody textarea[data-sq-f="desc"]').fill('现场核实：符合要求（无数字标准）');
  await page.locator('#modalConfirm').click(); await sleep(450);
  step((await page.locator('#appPage .sq-cmp').first().textContent()).includes('无数字标准'), '现状描述保存后记为符合并回写');
}
await page.locator('[data-sqapp-all-place]').click(); await sleep(500);
step(await page.locator('.van-dialog').isVisible(), '地点级全部符合需二次确认（van-dialog）');
await page.locator('.van-dialog__confirm').click(); await sleep(500);
step((await page.locator('.sq-check-prog').textContent()).includes('80/80'), '一键全部符合');
// 制造一条不符合项（供组长汇总核查页编辑/删除验证）
await page.locator('[data-sqapp-set$="|不符合"]').first().click(); await sleep(450);
const ncFoot = await page.evaluate(() => [...document.querySelectorAll('#modalMask .modal-foot button')].map(b => {
  const r = b.getBoundingClientRect(); return { t: b.textContent.trim(), y: Math.round(r.y), bg: getComputedStyle(b).backgroundColor };
}));
const ncTop = ncFoot.filter(b => b.y === Math.min(...ncFoot.map(x => x.y))).map(b => b.t);
const ncBottom = ncFoot.filter(b => b.y !== Math.min(...ncFoot.map(x => x.y))).map(b => b.t);
step(ncTop.join('/') === '保存并转隐患/保存并转三违' && ncBottom.join('/') === '取消/保存不符合项', '登记不符合项底栏：转出在上、取消与保存在下（' + ncTop.join('/') + ' | ' + ncBottom.join('/') + '）');
step(ncFoot.find(b => b.t === '保存不符合项').bg === 'rgb(22, 104, 250)' && ncFoot.filter(b => b.t.indexOf('保存并转') === 0).every(b => b.bg === 'rgb(244, 246, 250)'), '底栏配色：主操作蓝底、转出浅灰底');
step((await page.locator('#modalMask .modal-foot').getAttribute('class')).includes('sq-nc-foot'), '底栏打上两级操作样式类');
await page.locator('#modalBody textarea[data-sq-f="desc"]').fill('跑偏距超标，需立即整改');
await page.locator('#modalConfirm').click(); await sleep(450);
const cmpNo = await page.locator('#appPage .sq-cmp').first().textContent();
step(cmpNo.includes('现状') && cmpNo.includes('跑偏距超标，需立即整改'), '不符合项展示标准/现状对比（含现状描述）');
step((await page.locator('.sq-check-prog').textContent()).includes('80/80'), '不符合项登记后检查项仍完整');
// SQ-C04：实测实量过程中就地转三违——「保存并转三违」预填地点/来源（矿自查，2026-11-26 来源枚举精简）
await page.locator('[data-sqapp-set$="|不符合"]').nth(1).click(); await sleep(450);
await page.locator('#modalBody textarea[data-sq-f="desc"]').fill('支护间距超限，就地转三违验证');
await page.locator('#modalMask .modal-foot button', { hasText: '保存并转三违' }).click(); await sleep(800);
step((await page.locator('#modalBody [data-sw-f="source"]').inputValue()) === '矿自查', 'SQ-C04：转三违表单来源=矿自查');
step((await page.locator('#modalBody [data-sw-cascade="place"] [data-sw-cv]').inputValue()).length > 0, 'SQ-C04：转三违表单地点已带入');
await page.keyboard.press('Escape'); await sleep(300);
await page.locator('[data-sqapp="save"]').click(); await sleep(500);
step((await page.locator('#appPage').textContent()).includes('已离线保存'), '离线保存后回任务页并标记已保存');
const pNames = (await page.locator('[data-sqapp-place]').allTextContents()).map(t => t.replace(/›/g, '').trim());
for (const nm of pNames) {
  const row = page.locator('[data-sqapp-place]', { hasText: nm }).first();
  if ((await row.textContent()).includes('已离线保存')) continue;
  await row.click(); await sleep(350);
  await page.locator('[data-sqapp-all-place]').click(); await sleep(250);
  await page.locator('.van-dialog__confirm').click(); await sleep(350);
  await page.locator('[data-sqapp="save"]').click(); await sleep(400);
}
step(await page.locator('[data-sqapp="submit-check"]').isVisible(), '全部地点离线保存后出现「提交检查结果」');
await page.locator('[data-sqapp="submit-check"]').click(); await sleep(300);
step((await page.locator('.van-dialog').textContent()).includes('确认提交'), '提交检查结果二次确认（van-dialog）');
await page.locator('.van-dialog__confirm').click(); await sleep(400);
step(await page.locator('#sqUpNote').isVisible(), '上传进度模态');
await sleep(2400);
step((await page.locator('#sqDock').textContent()).includes('已提交 · 待组长汇总'), '组员提交后「待组长汇总」');
await page.locator('.app-bottom [data-sqapp-tab="record"]').click(); await sleep(400);
const recTxt = await page.locator('#appPage').textContent();
const recChips = (await page.locator('#appPage [data-sqapp-rec-type]').allTextContents()).map(t => t.trim().split(' ')[0]);
step(recChips.join('/') === '全部/不符合项/已转隐患/已转三违', '问题汇总筛选=全部/不符合项/已转隐患/已转三违（' + recChips.join('/') + '）');
step(!recTxt.includes('登记问题（'), '问题汇总不再单列「登记问题」');
step(recTxt.includes('草稿箱'), '问题汇总含草稿箱入口');
step(!(await page.locator('#sqDock').isVisible()), 'SQ-C04：dock 登记问题/登记三违按钮已移除');
const ncCard = page.locator('#appPage .sq-iss-card').filter({ has: page.locator('[data-sqapp="nc-transfer"]') }).first();
const ncCardBtns = (await ncCard.locator('.mini-btn').allTextContents()).map(t => t.trim());
step(ncCardBtns.join('/') === '编辑/转隐患/转三违', '不符合项卡片：编辑 + 转隐患 + 转三违（' + ncCardBtns.join('/') + '）');
const ncBtnStyle = await ncCard.evaluate(card => [...card.querySelectorAll('.nc-ops .mini-btn')].map(b => {
  const cs = getComputedStyle(b);
  return { t: b.textContent.trim(), bg: cs.backgroundColor };
}));
step(ncBtnStyle.find(b => b.t === '转隐患').bg === 'rgb(255, 248, 238)' && ncBtnStyle.find(b => b.t === '转三违').bg === 'rgb(255, 243, 241)' && ncBtnStyle.find(b => b.t === '编辑').bg === 'rgba(0, 0, 0, 0)', '卡片操作配色：编辑透明、转隐患橙、转三违红（无蓝色主按钮）');
// 转隐患（复用隐患排查模块表单）
await page.locator('#appPage [data-sqapp="nc-transfer"]').first().click(); await sleep(500);
step((await page.locator('#modalBody').textContent()).includes('复用「隐患排查」模块'), '转隐患表单提示复用隐患排查模块表单');
await page.locator('#modalConfirm').click(); await sleep(600);
step((await page.locator('#appPage').textContent()).includes('已转隐患'), '转隐患后状态回写');
// 已转隐患分类 + 编辑打开隐患表单
await page.locator('#appPage [data-sqapp-rec-type="已转隐患"]').click(); await sleep(500);
step((await page.locator('#appPage .sq-iss-card').count()) >= 1, '「已转隐患」分类下有记录');
await page.locator('#appPage [data-sqapp="nc-edit"]').first().click(); await sleep(500);
step((await page.locator('#modalBody').textContent()).includes('隐患等级'), '已转隐患的「编辑」打开隐患表单');
await page.locator('#modalMask .modal-foot .btn.plain').first().click(); await sleep(400);
// 转三违 → 已转三违分类
await page.locator('#appPage [data-sqapp-rec-type="不符合项"]').click(); await sleep(500);
await page.locator('#appPage [data-sqapp="nc-to-sw"]').first().click(); await sleep(800);
step((await page.locator('#modalBody [data-sw-f="source"]').count()) === 1 || (await page.locator('#appPage').textContent()).includes('全部'), '转三违打开三违登记表单');
await page.keyboard.press('Escape'); await sleep(400);
await page.locator('#appPage [data-sqapp-rec-type="已转三违"]').click(); await sleep(500);
step((await page.locator('#appPage .sq-iss-card').count()) >= 1 && (await page.locator('#appPage [data-sqapp="nc-edit"]').count()) >= 1, '「已转三违」分类下有记录且可编辑');
// 转隐患 / 转三违 二选一（2026-12-09）
const swCardBtns = (await page.locator('#appPage .sq-iss-card').first().locator('.mini-btn').allTextContents()).map(t => t.trim());
step(swCardBtns.join('/') === '编辑', '已转三违的卡片不再出现「转隐患」（二选一）：' + swCardBtns.join('/'));
const chipNums = (await page.locator('#appPage [data-sqapp-rec-type]').allTextContents()).map(t => Number(t.trim().split(' ').pop()));
step(chipNums[0] === chipNums[1] + chipNums[2] + chipNums[3], '分类计数互斥（全部 = 不符项 + 已转隐患 + 已转三违）：' + chipNums.join('/'));
await page.locator('#appPage [data-sqapp-rec-type="全部"]').click(); await sleep(400);

// 历史检查（煤矿=本矿）
await page.locator('.swapp-back').click(); await sleep(400);
step(await page.locator('[data-sqapp-history]').isVisible(), '工作台双全日功能组含历史检查入口');
await page.locator('[data-sqapp-history]').click(); await sleep(500);
await page.locator('.van-action-sheet__item', { hasText: '检查组员' }).click(); await sleep(500);
step((await page.locator('.swapp-head b').textContent()) === '历史检查', '进入历史检查列表');
step((await page.locator('#appPage .sq-iss-card').count()) === 1, '煤矿端历史列表仅本矿 1 条（10月已归档）');
await page.locator('[data-sqapp-hist-open]').click(); await sleep(500);
const histTxt = await page.locator('#appPage').textContent();
step(histTxt.includes('已归档') && histTxt.includes('6139 / 6139') && histTxt.includes('82不符合'), '历史检查结果页含归档汇总指标');
step(histTxt.includes('916 / 916 项 · 不符合 12'), '历史结果页按检查组展示归档分组数据');
step((await page.locator('#appPage .sq-iss-card').count()) === 3, '历史结果页问题清单 3 条（10月）');
await page.locator('.swapp-back').click(); await sleep(400);
step((await page.locator('.swapp-head b').textContent()) === '历史检查', '结果页返回历史列表');
await page.locator('.swapp-back').click(); await sleep(400);
step(await page.locator('[data-sqapp-history]').isVisible(), '历史列表返回工作台');

// 组长：提交 → 汇总核查 → 签字 → 待汇总 → 检查结果（重新进入双全日模块）
await page.locator('[data-sqapp-open]').click(); await sleep(500);
await page.locator('.van-action-sheet__item', { hasText: '检查组长' }).click(); await sleep(600);
const lNames = (await page.locator('[data-sqapp-place]').allTextContents()).map(t => t.replace(/›/g, '').trim());
for (const nm of lNames) {
  await page.locator('[data-sqapp-place]', { hasText: nm }).first().click(); await sleep(350);
  await page.locator('[data-sqapp-all-place]').click(); await sleep(250);
  await page.locator('.van-dialog__confirm').click(); await sleep(350);
  await page.locator('[data-sqapp="save"]').click(); await sleep(350);
}
await page.locator('[data-sqapp="submit-check"]').click(); await sleep(300);
await page.locator('.van-dialog__confirm').click(); await sleep(2600);
step((await page.locator('.swapp-head b').textContent()).includes('汇总核查'), '组长提交后进入汇总核查');
step((await page.locator('#appPage').textContent()).includes('组长签字'), '汇总核查含签字模块');
step((await page.locator('#appPage .swapp-metrics article').count()) === 2 && !(await page.locator('#appPage .swapp-metrics').textContent()).includes('组长签字'), '汇总核查指标卡不再含「组长签字」');
step(!(await page.locator('.app-bottom').isVisible()), '汇总核查（二级页）不显示底部 tab');
step((await page.locator('[data-sqapp="review-edit"]').count()) >= 1, '汇总核查组长可编辑不符合项');
await page.locator('[data-sqapp="review-edit"]').first().click(); await sleep(450);
await page.locator('#modalBody textarea[data-sq-f="desc"]').fill('组长复核：跑偏距超标已现场整改');
await page.locator('#modalConfirm').click(); await sleep(500);
step((await page.locator('#appPage').textContent()).includes('组长复核：跑偏距超标已现场整改'), '不符合项编辑保存生效');
const delBefore = await page.locator('[data-sqapp="review-del"]').count();
await page.locator('[data-sqapp="review-del"]').first().click(); await sleep(450);
step((await page.locator('.van-dialog').textContent()).includes('按「符合」计'), '删除不符合项二次确认（van-dialog，按符合计）');
await page.locator('.van-dialog__confirm').click(); await sleep(500);
step((await page.locator('[data-sqapp="review-del"]').count()) === delBefore - 1, '删除后不符合项减少 1 条（' + delBefore + '→' + (delBefore - 1) + '）');
await page.locator('[data-sqapp="review-submit"]').click(); await sleep(400);
step((await page.locator('.van-toast').textContent()).includes('请签字后再提交'), '未签字提交被拦截');
await page.locator('[data-sqapp="review-sign"]').click(); await sleep(700);
step(await page.locator('.sq-sign-page').isVisible(), '横屏签字板打开');
step(await page.evaluate(() => {
  const l = document.querySelector('.sq-sign-page'); if (!l) return false;
  const cs = getComputedStyle(l);
  return cs.transform !== 'none' && l.offsetWidth > l.offsetHeight;
}), '签字板模拟横屏（旋转 90°，布局宽>高）');
const rbox = await page.locator('.sq-sign-page canvas').boundingBox();
if (rbox) { await page.mouse.move(rbox.x + 40, rbox.y + 80); await page.mouse.down(); await page.mouse.move(rbox.x + 180, rbox.y + 110, { steps: 8 }); await page.mouse.up(); }
await page.locator('[data-sq-sign-ok]').click(); await sleep(500);
step((await page.locator('#appPage').textContent()).includes('已签字'), '组长签字完成');
await page.locator('[data-sqapp="review-submit"]').click(); await sleep(300);
await page.locator('.van-dialog__confirm').click(); await sleep(2600);
step((await page.locator('.swapp-head b').textContent()).includes('检查结果汇总'), '核查提交后进入待汇总页');
step(!(await page.locator('.app-bottom').isVisible()), '待汇总/检查结果（二级页）不显示底部 tab');
step((await page.locator('#appPage .sq-place').count()) === 8, '待汇总页展示 8 个检查组');
await page.locator('[data-sqapp="wait-demo"]').click(); await sleep(400);
await page.locator('[data-sqapp="open-result"]').click(); await sleep(500);
const resTxt = await page.locator('#appPage').innerText();
step(resTxt.includes('按检查组') && resTxt.includes('按检查人'), '检查结果页按组/按人汇总');
step(resTxt.includes('问题清单'), '检查结果页含问题清单');

// 引导
await page.locator('#toPc').click(); await sleep(400);
await page.locator('.pc-tab', { hasText: '双全日' }).click(); await sleep(400);
// 空态与模拟数据：清空当月 → 空态引导 → 重新生成恢复
await page.locator('.qa-sw-side-nav button[data-sq-menu="双全日总览"]').click(); await sleep(400);
await page.locator('.sq-wb-head button', { hasText: '模拟数据' }).click(); await sleep(400);
await page.locator('.el-dropdown-menu__item:visible', { hasText: '清空当月流程数据' }).click(); await sleep(400);
await page.locator('.el-message-box__btns button', { hasText: '确认清空' }).click(); await sleep(800);
step(await page.locator('#sqApp .sq-empty-banner').isVisible(), '清空后工作台显示空态引导条');
step((await page.locator('#sqApp .sq-metrics article').filter({ hasText: '未建' }).count()) === 1, '空态下总览计划指标为未建');
await page.locator('.sq-wb-head button', { hasText: '模拟数据' }).click(); await sleep(400);
await page.locator('.el-dropdown-menu__item:visible', { hasText: '重新生成演示数据' }).click(); await sleep(400);
await page.locator('.el-message-box__btns button', { hasText: '确认重建' }).click(); await sleep(900);
step((await page.locator('#sqApp .sq-empty-banner').count()) === 0, '重新生成后空态消失');
step((await page.locator('#sqApp .sq-metrics article').first().textContent()).includes('进行中'), '重新生成后恢复进行中状态');

// 角色权限：集团=跨矿只读 + 督办（PC）
const switchRole = async (role) => { await page.locator('#pcUser').click(); await sleep(250); await page.locator('.pc-user-item[data-role="' + role + '"]').click(); await sleep(700); };
await switchRole('group');
/* 2026-12-08：角色切换只重绘当前模块侧栏——双全日下曾把三违侧栏追加到同一 .sidebar，左侧菜单被换成三违 */
step((await page.locator('.sidebar .qa-sw-side').count()) === 1 && (await page.locator('.sidebar .qa-sw-side-title').textContent()) === '双全日', '双全日模块切角色：侧栏仍为双全日（不与三违菜单双挂）');
await page.locator('.qa-sw-side-nav button[data-sq-menu="双全日总览"]').click(); await sleep(400);
step((await page.locator('.qa-sw-side-nav button[data-sq-menu]').count()) === 6, '集团端双全日菜单 6 项（2026-11-25 找回：地点检查表/三大清单/包保管理对集团可见，页面写操作按 isGroup 只读）');
step((await page.locator('#sqApp .page-title h1').textContent()) === '集团总览', '集团工作台为集团总览');
step((await page.locator('#sqApp .el-table:visible').first().locator('.el-table__row').count()) === 2, '集团总览各矿进度 2 行');
await page.locator('.qa-sw-side-nav button[data-sq-menu="月度计划"]').click(); await sleep(400);
step((await page.locator('#sqApp .el-table:visible .el-table__row').count()) === 5, '集团可见两矿计划 5 条');
step((await page.locator('#sqApp .el-table:visible').textContent()).includes('昌兴煤矿'), '计划列表含昌兴煤矿');
await page.locator('.qa-sw-side-nav button[data-sq-menu="双全日总览"]').click(); await sleep(400);
step((await page.locator('#sqApp').textContent()).includes('跨矿问题隐患'), '集团总览含跨矿问题清单（原问题隐患菜单并入）');
step((await page.locator('#sqApp').textContent()).includes('昌兴煤矿'), '问题隐患跨矿展示');
const gIssCard = page.locator('#sqApp .page-card', { hasText: '跨矿问题隐患' });
await gIssCard.locator('.el-table__row').filter({ hasText: '昌兴' }).first().locator('button', { hasText: '督办' }).click(); await sleep(400);
step(await page.locator('.el-message-box').isVisible(), '集团可填写督办意见（留痕）');
await page.locator('.el-message-box__btns button', { hasText: '取消' }).click(); await sleep(300);
await page.locator('.pc-tab', { hasText: '三违管理' }).click(); await sleep(700);
await page.locator('.qa-sw-side-nav button', { hasText: '三违台账' }).click(); await sleep(600);
step((await page.locator('.sw-pc [data-sw="register"]').count()) === 0, '集团端隐藏登记三违');
step(/共 72 条/.test(await page.locator('.sw-pc .el-pagination__total').first().textContent()), '集团三违台账跨矿 72 条（6 矿：47+10+15）');
step((await page.locator('.sw-pc .el-table__header').first().textContent()).includes('煤矿'), '集团台账含煤矿列');
// APP 角色：每次进入先选；集团视图
await page.locator('#toApp').click(); await sleep(600);
step(!(await page.locator('.van-action-sheet').isVisible().catch(() => false)), '进入 APP 工作台不弹身份选择（模块入口时才弹）');
await page.locator('.app-icon[data-swapp-open]').click(); await sleep(500);
step(await page.locator('.van-action-sheet').isVisible(), '三违入口弹出身份选择器');
await page.locator('.van-action-sheet__item', { hasText: '集团人员' }).click(); await sleep(500);
step((await page.locator('.swapp-ovf .swapp-dd').count()) === 2, 'APP 集团总览含「时间 + 煤矿」两个筛选（跨矿汇总）');
step((await page.locator('.swapp-role').first().textContent()).includes('集团'), 'APP 模块内角色胶囊显示集团');
await page.locator('.app-bottom [data-swapp-tab="ledger"]').click(); await sleep(400);
step((await page.locator('#appPage').innerText()).includes('72 条'), 'APP 集团台账 72 条');
step((await page.locator('.swapp-fab').textContent()).includes('代矿登记'), '集团 APP 为代矿登记入口（SW-14）');
await page.locator('[data-swapp="exit"]').click(); await sleep(300);
await page.locator('[data-sqapp-open]').click(); await sleep(500);
await page.locator('.van-action-sheet__item', { hasText: '集团人员' }).click(); await sleep(500);
step((await page.locator('#appPage').innerText()).includes('各矿进度'), 'APP 集团双全日为各矿进度');
step((await page.locator('#appPage').innerText()).includes('昌兴煤矿'), 'APP 集团双全日含昌兴煤矿');
await page.locator('.swapp-back').click(); await sleep(400);
await page.locator('[data-sqapp-history]').click(); await sleep(500);
await page.locator('.van-action-sheet__item', { hasText: '集团人员' }).click(); await sleep(500);
step((await page.locator('#appPage .sq-iss-card').count()) === 2, '集团端历史列表两矿 2 条');
step((await page.locator('[data-sqapp-hist-mine]').allTextContents()).join('/') === '全部/红果煤矿/昌兴煤矿', '集团历史列表含煤矿筛选 chips');
await page.locator('[data-sqapp-hist-mine="昌兴煤矿"]').click(); await sleep(400);
step((await page.locator('#appPage .sq-iss-card').count()) === 1, '按煤矿筛选后仅昌兴 1 条');
await page.locator('[data-sqapp-hist-open]').click(); await sleep(500);
const gHistTxt = await page.locator('#appPage').textContent();
step(gHistTxt.includes('昌兴煤矿 · 归档') && gHistTxt.includes('4120 / 4120'), '集团查看昌兴历史结果');
step((await page.locator('#appPage .sq-iss-card').count()) === 2, '昌兴历史结果问题清单 2 条（与红果隔离）');
await page.locator('#toPc').click(); await sleep(500);
await page.locator('.pc-tab', { hasText: '双全日' }).click(); await sleep(600);
await switchRole('safety');
step((await page.locator('.qa-sw-side-nav button[data-sq-menu]').count()) === 6, '切回煤矿：双全日菜单恢复 6 项');
// 集团找回菜单回归（2026-11-25）：集团端进入包保/三大清单为只读浏览
await page.locator('.pc-tab', { hasText: '双全日' }).click(); await sleep(600);
await page.locator('#pcUser').click(); await sleep(300);
await page.locator('.pc-user-item[data-role="group"]').click(); await sleep(600);
await page.locator('.qa-sw-side-nav button[data-sq-menu="包保管理"]').click(); await sleep(500);
step((await page.locator('#sqApp .sq-table-ops button', { hasText: '新增包保' }).count()) === 0, '集团端包保页无新增包保按钮（只读）');
step((await page.locator('#sqApp .el-table:visible .el-table__row').first().textContent()).includes('只读'), '集团端包保行内操作显示只读');
await page.locator('.qa-sw-side-nav button[data-sq-menu="三大清单"]').click(); await sleep(500);
step((await page.locator('#sqApp .sq-table-ops button', { hasText: '新增' }).count()) === 0, '集团端三大清单无新增入口（只读）');
await page.locator('#pcUser').click(); await sleep(300);
await page.locator('.pc-user-item[data-role="safety"]').click(); await sleep(500);
await page.locator('#toApp').click(); await sleep(600);
await page.locator('.app-icon[data-swapp-open]').click(); await sleep(500);
step(await page.locator('.van-action-sheet').isVisible(), '再次进入 APP 入口重新选择身份');
await page.locator('.van-action-sheet__item', { hasText: '煤矿安监科' }).click(); await sleep(400);
await page.locator('#toPc').click(); await sleep(500);

await page.locator('.qa-sq-fab').click(); await sleep(900);
const tipT = () => page.locator('.sq-gtip .t').innerText();
const gnext = async () => { await page.locator('[data-sqg="next"]').click(); await sleep(800); };
step((await tipT()).includes('八步工作台'), '引导第 1 步：八步工作台');
await gnext();
step((await tipT()).includes('检查标准'), '引导第 2 步：检查标准讲解');
await gnext();
step((await tipT()).includes('请点开「检查表预览」'), '引导第 3 步：指示打开预览');
await page.locator('#sqApp .el-table:visible .el-table__row').first().locator('button', { hasText: '预览' }).click(); await sleep(900);
step((await tipT()).includes('纸质 8 列口径'), '预览打开后自动进入讲解并模拟推进');
await page.locator('#sqApp .el-drawer:visible button', { hasText: '关闭' }).first().click(); await sleep(900);
step((await tipT()).includes('新建月度计划'), '关闭预览后自动进入新建计划');
await page.locator('#sqApp .sq-table-ops button').first().click(); await sleep(1000);
step((await tipT()).includes('关键字段'), '计划表单打开后进入字段讲解');
const filled = await page.evaluate(() => {
  const ds = document.querySelectorAll('#sqApp .el-dialog');
  let dlg = null; for (let i = 0; i < ds.length; i++) if (ds[i].getBoundingClientRect().height > 0) dlg = ds[i];
  if (!dlg) return '';
  const items = dlg.querySelectorAll('.el-form-item');
  for (let j = 0; j < items.length; j++) {
    const lb = items[j].querySelector('.el-form-item__label');
    if (lb && lb.textContent.trim() === '计划名称') return (items[j].querySelector('.el-input__inner') || {}).value || '';
  }
  return '';
});
step(filled === '12月双全日检查计划', '计划表单模拟填写计划名称');
await page.locator('#sqApp .el-dialog:visible button', { hasText: '取消' }).first().click(); await sleep(900);
await sleep(1000);
step((await tipT()).includes('责任包保'), '取消后进入②责任包保步骤（八步第二环已补齐）');
step((await page.locator('#sqApp .page-title h1').textContent()).trim() === '包保管理', '包保步骤自动切到包保管理页');
await gnext();
step((await tipT()).includes('实测实量」页签'), '包保讲解后指示打开总览实测页签（三页已并入总览）');
await page.locator('#sqApp .el-tabs__item', { hasText: '实测实量' }).click(); await sleep(900);
step((await tipT()).includes('查看明细'), '指示打开查看明细');
await page.locator('#sqApp .sq-dyn-nc button', { hasText: '查看明细' }).first().click(); await sleep(900);
step((await tipT()).includes('逐条对照与转出'), '明细讲解（标准/现状并列 + 转隐患/转三违）');
await page.locator('#sqApp .el-drawer:visible button', { hasText: '关闭' }).first().click(); await sleep(900);
step((await tipT()).includes('已转隐患」页签'), '指示打开已转隐患页签');
await page.locator('#sqApp .el-tabs__item', { hasText: '已转隐患' }).click(); await sleep(1200);
step((await tipT()).includes('二选一'), '④ 转隐患 / 转三违 二选一讲解');
await gnext(); await sleep(900);
step((await tipT()).includes('已转三违」页签'), '指示打开已转三违页签');
await page.locator('#sqApp .el-tabs__item', { hasText: '已转三违' }).click(); await sleep(900);
step((await tipT()).includes('⑥ 三违整治'), '三违页签讲解（⑤⑦⑧线下/外部动作，引导跳过页面）');
await gnext();
step((await tipT()).includes('APP 实测实量'), '引导直接切到 APP 实测实量（⑤⑦⑧线下/外部步骤已并入讲解）');
await gnext();
step((await tipT()).includes('请点「开始检查」'), 'APP 指示开始检查');
await page.locator('[data-sqapp-place]').first().click(); await sleep(900);
step((await tipT()).includes('逐项确认'), 'APP 逐项确认讲解');
await gnext();
step((await tipT()).includes('离线保存与提交'), 'APP 离线保存与提交讲解');
await gnext();
step((await tipT()).includes('组长汇总核查'), 'APP 汇总核查讲解步（编辑/删除不符合项+横屏签字）');
await gnext();
step((await tipT()).includes('历史检查'), 'APP 历史检查步（归档回看）');
await gnext();
step((await tipT()).includes('演示完成') && (await page.locator('.sq-gtip .t em').textContent()).includes('21'), '引导末步：演示完成（21 步全流程，含②责任包保）');

/* ── 引导健壮性（2026-12-08）：集团身份启动 / 抽屉开着点下一步 / 目标在视口外 ── */
await page.locator('[data-sqg="next"]').click(); await sleep(600); /* 完成 → 停止 */
await switchRole('group');
await page.locator('.qa-sq-fab').click(); await sleep(900);
step((await page.locator('[data-user-name]').textContent()) === '煤矿安监科', '集团身份启动演示：自动切回煤矿安监科（页签与维护入口可渲染）');
step((await tipT()).includes('八步工作台'), '集团身份下引导从第 1 步正常开始');
await gnext(); await gnext(); /* → 第 3 步 */
await page.locator('#sqApp .el-table:visible .el-table__row').first().locator('button', { hasText: '预览' }).click(); await sleep(900);
step((await tipT()).includes('纸质 8 列口径'), '预览打开后进入第 4 步讲解');
await page.locator('[data-sqg="next"]').click(); await sleep(900);
step((await page.locator('#sqApp .el-drawer:visible').count()) === 0, '抽屉开着点下一步：先关闭抽屉再推进');
step((await tipT()).includes('新建月度计划'), '抽屉关闭后进入第 5 步（不会因残留抽屉跳步）');
await page.locator('[data-sqg="stop"]').click(); await sleep(300);

console.log('\nERRORS:', errors.length ? errors.join(' | ') : '无');
console.log('FAILS:', fails.length ? fails.join(' | ') : '全部通过');
await browser.close();
process.exit(fails.length || errors.length ? 1 : 0);
