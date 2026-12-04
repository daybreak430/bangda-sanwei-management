/* 三违管理 · 模拟演示引导回归：8 步闭环 / 定位不遮目标 / 集团角色降级 / 中断与跳过 */
import { chromium } from 'playwright';

const URL = process.env.SMOKE_URL || 'http://127.0.0.1:4181/';
const fails = [], errors = [];
const step = (ok, msg) => { console.log((ok ? '✔' : '✘') + ' ' + msg); if (!ok) fails.push(msg); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1560, height: 912 }, acceptDownloads: true });
const page = await ctx.newPage();
page.on('pageerror', e => errors.push(e.message.slice(0, 200)));

const state = () => page.evaluate(() => {
  const q = s => document.querySelector(s);
  const vis = el => !!el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0;
  const r = el => { if (!el) return null; const b = el.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
  const tip = q('.qa-sw-guide-tip');
  const masks = [...document.querySelectorAll('.qa-sw-guide-mask')];
  return {
    title: vis(tip) ? tip.querySelector('.gt-title')?.textContent : '',
    step: vis(tip) ? tip.querySelector('.gt-step')?.textContent : '',
    tipRect: vis(tip) ? r(tip) : null,
    hlRect: vis(q('.qa-sw-guide-hl')) ? r(q('.qa-sw-guide-hl')) : null,
    hasNext: !!(vis(tip) && tip.querySelector('[data-sw-guide="next"]')),
    nextText: vis(tip) ? (tip.querySelector('[data-sw-guide="next"]')?.textContent || '') : '',
    maskOn: masks.filter(m => getComputedStyle(m).display !== 'none').length,
    fab: vis(q('.qa-sw-fab')),
    page: q('.qa-sw-side-nav button.active')?.textContent || '',
    dialog: [...document.querySelectorAll('.el-dialog,.el-drawer')].some(d => d.offsetParent),
  };
});

async function waitStep(title, ms = 9000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const s = await state();
    if (s.title === title) return s;
    await sleep(150);
  }
  return await state();
}
const overlap = (a, b) => a && b && Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t)) > 0;

await page.goto(URL, { timeout: 20000 });
await page.waitForSelector('.sw-pc', { timeout: 15000 });
await sleep(600);

/* ── A. 矿端 8 步闭环 ── */
step(await page.locator('.qa-sw-fab').isVisible(), 'A1 演示悬浮按钮可见');
await page.locator('.qa-sw-fab').click(); await sleep(900);
let s = await state();
step(s.title === '本月三违态势', 'A2 第 1 步：本月三违态势');
step(!s.fab, 'A3 演示中悬浮按钮隐藏');
step(s.hlRect && s.maskOn >= 3, 'A4 聚光遮罩生效（挖洞 ' + s.maskOn + ' 块）');
step(!overlap(s.tipRect, s.hlRect), 'A5 说明卡片不遮挡目标');

await page.locator('[data-sw-guide="next"]').click();
s = await waitStep('登记一条三违');
await sleep(700); s = await state();
step(s.title === '登记一条三违' && s.page === '三违台账', 'A6 第 2 步：切到三违台账');
step(s.hlRect && Math.abs(s.hlRect.w - 98) < 12, 'A7 高亮落在「登记三违」按钮（宽 ' + Math.round(s.hlRect?.w || 0) + '）');

await page.locator('[data-sw="register"]').first().click(); await sleep(1200);
s = await state();
step(s.dialog && s.maskOn === 0, 'A8 弹窗打开时关闭页面遮罩（弹窗自带遮罩）');
step(s.tipRect && !overlap(s.tipRect, s.hlRect), 'A9 弹窗内说明卡片不压主按钮');

await page.locator('.el-dialog:visible .el-button--primary').last().click();
s = await waitStep('电子开单');
step(s.title === '电子开单', 'A10 第 3 步：电子开单');

await page.locator('.el-table__row [data-sw="ticket"]').first().click(); await sleep(1100);
await page.locator('.el-dialog:visible .el-button--primary').last().click();
s = await waitStep('缴纳登记');
step(s.title === '缴纳登记', 'A11 第 4 步：缴纳登记');

await page.locator('[data-sw="payreg"]').first().click(); await sleep(1000);
await page.locator('.el-dialog:visible .el-button--primary').last().click();

/* 第 5 步：停岗培训（停班学习） */
s = await waitStep('安排停岗培训');
step(s.title === '安排停岗培训' && s.page === '停班学习', 'A12 第 5 步：切到停班学习');
await sleep(700); s = await state();
step(s.hlRect && s.hlRect.w > 60, 'A13 高亮「创建培训任务」按钮（宽 ' + Math.round(s.hlRect?.w || 0) + '）');

await page.locator('[data-sw="study-new"]').first().click(); await sleep(1400);
s = await state();
step(s.dialog && s.maskOn === 0, 'A14 创建任务弹窗打开时关闭页面遮罩');
step(/已选 1 人/.test(await page.locator('.el-dialog:visible').innerText()), 'A15 弹窗已自动勾选 1 人（按人员建任务）');
{
  const picked = await page.evaluate(() => {
    const dlg = [...document.querySelectorAll('.el-dialog')].find(d => d.offsetParent);
    const tr = [...dlg.querySelectorAll('.el-table__body tr')].find(t => t.querySelector('.el-checkbox.is-checked'));
    return tr ? tr.innerText.replace(/\s+/g, ' ') : '';
  });
  step(picked.includes('张卫国') && picked.includes('一般三违'), 'A15b 勾选的是本次登记的「张卫国 / 一般三违」记录');
}
step((await page.locator('.el-dialog:visible .el-dialog__title').innerText()).includes('创建停岗培训任务'), 'A16 停岗培训弹窗标题正确');
await page.locator('.el-dialog:visible .el-button--primary').last().click();
s = await waitStep('考试成绩与复岗');
step(s.title === '考试成绩与复岗' && s.page === '停班学习', 'A17 第 6 步：考试成绩与复岗');

/* 第 6 步：登记进度（el-drawer） */
await sleep(700);
await page.locator('.el-table__row [data-sw="study"]').first().click(); await sleep(1300);
s = await state();
step(s.dialog, 'A18 培训详情抽屉打开（el-drawer 也算弹层）');
step((await page.locator('.el-drawer:visible .el-input-number input').inputValue()) === '86', 'A19 成绩已自动带入 86 分');
step(s.tipRect && s.hlRect && !overlap(s.tipRect, s.hlRect), 'A20 说明卡片不压「合格，确认复岗」');
await page.locator('[data-guide="study-pass"]').click();
s = await waitStep('导出考核台账');
step(s.title === '导出考核台账' && s.page === '三违台账', 'A21 复岗后进第 7 步（导出）');

step(s.hasNext, 'A22 导出步骤可下一步');
{
  const dl = page.waitForEvent('download');
  await page.locator('[data-sw="export"]').click();
  step((await dl).suggestedFilename().includes('三违考核台账'), 'A23 点导出真实下载 xlsx');
}
await sleep(600);
await page.locator('[data-sw-guide="next"]').click();
s = await waitStep('重复违规预警');
step(s.title === '重复违规预警' && s.page === '重复违规', 'A24 第 8 步：重复违规预警');

await page.locator('[data-sw="warn-ok"]').first().click(); await sleep(1100);
await page.locator('.el-dialog:visible .el-button--primary').last().click();
s = await waitStep('三违标准维护');
step(s.title === '三违标准维护' && s.page === '三违标准', 'A25 处置后自动进第 9 步');

step((await page.locator('[data-sw="lv-mgr"]').count()) === 0, 'A26 标准页已无「级别管理」入口');
step(!(await page.locator('.sw-pc').innerText()).includes('级别管理'), 'A26b 页面无「级别管理」文案残留');
step((await page.locator('[data-sw="std-add"]').count()) === 1, 'A26c 新增条款入口仍在');
await page.locator('[data-sw-guide="next"]').click();
s = await waitStep('演示完成');
step(s.title === '演示完成' && s.page === '三违总览', 'A27 第 9 步点下一步后进第 10 步（完成）');
step((await page.locator('.qa-sw-guide-tip .gt-step').innerText()).includes('/ 10 步'), 'A28 步骤总数为 10');
step(await page.locator('.qa-sw-fab').isVisible() === false, 'A29 完成前仍不显示悬浮按钮');

await page.locator('[data-sw-guide="next"]').click(); await sleep(700);
s = await state();
step(await page.locator('.qa-sw-fab').isVisible(), 'A30 结束演示后悬浮按钮恢复可见');

/* ── B. 跳过演示 ── */
await page.locator('.qa-sw-fab').click(); await sleep(800);
await page.locator('[data-sw-guide="skip"]').click(); await sleep(500);
s = await state();
step(!s.title && s.maskOn === 0, 'B1 跳过演示：说明卡片与遮罩全部收掉');

/* ── C. 演示中切换模块自动停止 ── */
await page.locator('.qa-sw-fab').click(); await sleep(800);
await page.locator('.pc-tab[data-tab="双全日"]').click(); await sleep(900);
s = await state();
step(!s.title && s.maskOn === 0, 'C1 演示中切走模块：引导自动停止');
step(await page.evaluate(() => !document.getElementById('sqPage').hidden), 'C2 已进入双全日模块');
await page.locator('.pc-tab[data-tab="三违管理"]').click(); await sleep(700);
step(await page.locator('.qa-sw-fab').isVisible(), 'C3 回到三违模块后悬浮按钮可用');

/* ── D. 集团角色启动演示：自动切回煤矿管理员，闭环不受影响 ── */
await page.evaluate(() => { const f = JSON.parse(localStorage.getItem('bonda-qa-flow') || '{}'); f.pcRole = 'group'; localStorage.setItem('bonda-qa-flow', JSON.stringify(f)); });
await page.reload(); await page.waitForSelector('.sw-pc'); await sleep(700);
step((await page.locator('[data-user-name]').textContent()) === '集团管理员', 'D1 前置：当前为集团管理员');
await page.locator('.qa-sw-fab').click(); await sleep(1000);
step((await page.locator('[data-user-name]').textContent()) === '煤矿管理员', 'D2 启动演示自动切回煤矿管理员（保证登记/缴纳入口可用）');
step((await state()).title === '本月三违态势', 'D3 演示正常从第 1 步开始');
await page.locator('[data-sw-guide="next"]').click();
s = await waitStep('登记一条三违');
await sleep(700); s = await state();
step(s.hlRect && s.hlRect.w < 140, 'D4 第 2 步高亮「登记三违」（矿端入口）');
await page.locator('[data-sw="register"]').first().click(); await sleep(1100);
await page.locator('.el-dialog:visible .el-button--primary').last().click();
s = await waitStep('电子开单');
step(s.title === '电子开单', 'D5 集团改矿端后可继续开单');
await page.locator('.el-table__row [data-sw="ticket"]').first().click(); await sleep(1000);
await page.locator('.el-dialog:visible .el-button--primary').last().click();
s = await waitStep('缴纳登记');
step(s.title === '缴纳登记', 'D6 缴纳步骤有可点入口（不再需要跳过）');
await page.locator('[data-sw="payreg"]').first().click(); await sleep(900);
await page.locator('.el-dialog:visible .el-button--primary').last().click();
s = await waitStep('安排停岗培训');
step(s.title === '安排停岗培训', 'D7 继续第 5 步（停岗培训）');
await page.locator('[data-sw-guide="skip"]').click(); await sleep(400);

console.log('\nerrors:', errors.length ? errors : 'none');
console.log(fails.length ? `✘ ${fails.length} 项未通过` : '✔ 全部通过');
await browser.close();
process.exit(fails.length || errors.length ? 1 : 0);
