/* 冒烟：导航 / 台账 / 登记表单 / 标准库 / 角色切换 / 引导 / APP 占位（Chromium） */
import { chromium } from 'playwright';

const URL = process.env.SMOKE_URL || 'http://127.0.0.1:4181/';
const errors = [], fails = [];
const step = (ok, msg) => { console.log((ok ? '✔' : '✘') + ' ' + msg); if (!ok) fails.push(msg); };

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1560, height: 912 } })).newPage();
page.on('pageerror', e => errors.push(e.message.slice(0, 200)));
const sleep = ms => new Promise(r => setTimeout(r, ms));

await page.goto(URL, { timeout: 20000 });
await page.waitForSelector('.qa-sw-side-nav button', { timeout: 15000 });

// 外壳与导航
step((await page.locator('.pc-tab').count()) === 6, '顶部导航 6 项');
step(await page.locator('.pc-tab.active').textContent() === '三违管理', '三违管理为当前模块');
step(await page.locator('.pc-tab.disabled').count() === 5, '其余 5 项禁用占位');
step((await page.locator('.qa-sw-side-nav button').count()) === 6, '侧栏 6 菜单');
step((await page.locator('[data-user-name]').textContent()) === '安监台账员', '默认角色：安监台账员');

// 台账
await page.locator('.qa-sw-side-nav button', { hasText: '三违台账' }).click(); await sleep(500);
step((await page.locator('.qa-pc-table-wrap tbody tr').count()) > 0, '台账有数据');
step(/共 46 条/.test(await page.locator('.qa-pager-info').first().textContent()), '台账 46 条分页');

// 登记表单（级联 + 附件）
await page.locator('[data-sw="register"]').first().click(); await sleep(600);
const fields = await page.locator('.modal-body [data-sw-field]').count();
step(fields === 11, '登记表单 11 个字段: ' + fields);
await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').click(); await sleep(300);
step(await page.locator('.sw-cascade-panel:not([hidden]) .sw-c-row[data-branch="1"]').first().isVisible(), '级联多列面板展开（部门列）');
await page.locator('.sw-cascade-panel:not([hidden]) .sw-c-row[data-branch="1"]').first().click(); await sleep(250);
await page.locator('.sw-cascade-panel:not([hidden]) .sw-c-col').nth(1).locator('.sw-c-row[data-leaf]').first().click(); await sleep(250);
step((await page.locator('.modal-body [data-sw-cascade="person"] [data-sw-cv]').inputValue()).length > 0, '逐级下钻选中回填');
await page.keyboard.press('Escape'); await sleep(250);
await page.keyboard.press('Escape'); await sleep(300);

// 标准库 19 条
await page.locator('.qa-sw-side-nav button', { hasText: '三违标准' }).click(); await sleep(500);
step(/共 19 条/.test(await page.locator('.qa-pager-info').textContent()), '标准库节选 19 条');
step((await page.locator('select[name="swStdLv"] option').count()) === 4, '级别筛选 4 项');

// 角色切换（财务）后罚款页出现缴纳按钮
await page.locator('#pcUser').click(); await sleep(300);
await page.locator('.pc-user-item[data-role="fin"]').click(); await sleep(500);
step((await page.locator('[data-user-name]').textContent()) === '财务人员', '切换财务角色');
await page.locator('.qa-sw-side-nav button', { hasText: '罚款管理' }).click(); await sleep(600);
step((await page.locator('[data-sw="payreg"]').count()) > 0, '财务角色可见缴纳登记');

// 引导按钮
step(await page.locator('.qa-sw-fab').isVisible(), '模拟演示按钮可见');

// APP 工作台与三违管理二级页
await page.locator('#toApp').click(); await sleep(600);
step(await page.locator('.phone').isVisible(), 'APP 手机壳显示');
step((await page.locator('.app-bottom button').count()) === 4, 'APP 底部四页签');
step((await page.locator('.app-icon[data-swapp-open]').count()) === 1, '工作台三违功能组单一入口');
await page.locator('.app-icon[data-swapp-open]').click(); await sleep(500);
step(await page.locator('.swapp-head').isVisible(), '三违管理二级页打开');
step((await page.locator('.app-bottom [data-swapp-tab]').count()) === 4, '二级页底部四子 tab');
step((await page.locator('.swapp-metrics article').count()) === 5, '总览指标 5 项（同 PC 口径）');
step((await page.locator('.swapp-card').count()) === 4, '总览图表卡 4 张');
step(await page.locator('.swapp-fab').isVisible(), '右下角三违登记悬浮按钮');
step(await page.locator('.swapp-item[data-sw="detail"]').first().isVisible(), '最近登记卡片列表');
await page.locator('.swapp-fab').click(); await sleep(600);
step(await page.locator('.modal-mask.open').isVisible(), '登记表单抽屉打开');
step((await page.locator('.modal-body [data-sw-field]').count()) === 11, 'APP 登记表单 11 字段（同 PC）');
await page.keyboard.press('Escape'); await sleep(300);
await page.locator('.app-bottom [data-swapp-tab="pay"]').click(); await sleep(400);
step((await page.locator('.swapp-pay-list .swapp-item').count()) > 0, '罚款管理列表有数据');
step((await page.locator('.app-bottom [data-swapp-tab="pay"].active').count()) === 1, '子 tab 高亮跟随');
await page.locator('.swapp-filter input').fill('李'); await sleep(300);
step((await page.locator('.swapp-pay-list .swapp-item').count()) >= 1, '姓名输入即筛');
await page.locator('.swapp-reset').click(); await sleep(400);
await page.locator('.app-bottom [data-swapp-tab="study"]').click(); await sleep(400);
step(/SB-2026/.test(await page.locator('.swapp-body').textContent()), '停班学习任务展示');
step((await page.locator('[data-sw="study-new"]').count()) === 1, '创建学习任务入口');
await page.locator('.app-bottom [data-swapp-tab="warn"]').click(); await sleep(400);
step(/YJ-2026/.test(await page.locator('.swapp-body').textContent()), '重复违规预警展示');
step((await page.locator('[data-sw="warn-ok"]').count()) === 1, '待处置预警可确认处置');
await page.locator('.swapp-back').click(); await sleep(400);
step((await page.locator('.app-bottom [data-tab]').count()) === 4, '返回工作台恢复全局页签');
await page.locator('#toPc').click(); await sleep(600);
step(await page.locator('.qa-sw-side-nav').isVisible(), '切回 PC 恢复');

console.log('\nERRORS:', errors.length ? errors.join(' | ') : '无');
console.log('FAILS:', fails.length ? fails.join(' | ') : '全部通过');
await browser.close();
process.exit(fails.length || errors.length ? 1 : 0);
