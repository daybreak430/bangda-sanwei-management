# 交接文档 · 邦达三违管理 + 双全日 Demo（bangda-sanwei-management）

> **快照：2026-12-07　|　HEAD：以 `git log -1` 为准（2026-12-07「交接文档重写 + 演示基准日修复」）**
> 读者：接手的 AI / 工程师。本文是**现状快照 + 代码地图 + 操作手册 + 坑位清单**；根目录 `AGENTS.md` 是**长期约定**；侧栏内置 PRD 是**业务口径**。三者冲突时以本文为准，并顺手把 AGENTS 改对。
> 上一版快照 2026-12-01；本版补齐 12-04 角色三档 / 台账 9 列 / 12-05 批量打分 / PRD 独立页 / 消息中心，并修正了过时的“两档角色”“8 步演示”等口径。
> 当前所有功能已 commit 并发布（Axhub pid 328 + GitHub）；GitHub 为 **public** 仓库，`origin/main` 已同步。

---

## 0. 15 分钟上手（第一次接手先做这六步）

### 0.1 起服务、跑基线

```bash
cd /Users/huxiaoguang/Documents/zcode/邦达集团/bangda-sanwei-management
npm install                 # 依赖已装；Node 22 / npm 10 实测可用
npm run serve               # 必须保持运行：http://127.0.0.1:4181/（禁止 file:// 打开）
```

另开终端：

```bash
npm run check               # 构建一致性 + 16 段脚本语法 + 29 条制度节选断言
npm run test:browser        # 三违 smoke（导航/台账/登记/角色/APP/基本信息/双端同步）
node tests/cascade.mjs      # 登记表单级联 + APP van-cascader + 附件模拟
npm run test:sq             # 双全日套件（197 项断言）
npm run test:guide          # 三违 10 步演示引导回归
```

**2026-12-07 实测基线**：check 通过；smoke 全绿；cascade 23/23；sq 除 3 项跨月已知失败外全绿（§3.3）；guide（10 步）全绿。若这四项之外出现红项，先怀疑自己刚改的代码，不要先改测试。

### 0.2 先看一遍产品（别急着读代码）

1. PC 默认「三违管理」：左栏 5 个页面 + 底部「产品需求文档」，右上角角色胶囊三档，顶栏铃铛是提醒中心。
2. 顶栏 7 个模块，仅三违管理 / 双全日 / 基本信息可用，其余 4 个是禁用占位。
3. 三违页右下 FAB「▶ 模拟演示」是 **10 步**闭环；双全日右下 FAB 是 **22 步**闭环。先各看一遍，比读 9000 行代码快。
4. 角色切换：右上角胶囊选「煤矿普通职工」看只读态；选「集团人员」看 6 矿汇总与代矿登记。APP 端每次从工作台进模块会先弹身份选择。

### 0.3 改动流程（固定动作，别跳步）

```
改 src/*.html → npm run build → 起 4181 预览自查 → 跑 §0.1 全套 → 中文 commit → npm run publish:axhub → git push origin main
```

- `邦达集团三违管理Demo.html` 是**构建产物，禁止手改**。
- 测试跑的是构建产物；改完 `src/` 不 build 就测，等于测旧版本。
- 用户偏好：**每批改动前先复述基线/局限/计划，等确认再动手；不要自行加功能**（曾因擅自加「本月概览」卡被点名移除）。
- 演示类改动必须用「两种推进路径」截图走查（正常点下一步 + 中途手动点目标）。

---

## 1. 一句话现状

三个业务模块 + 一个壳，PC 全部为 Vue 3 + Element Plus 真组件，APP 为「Vant 4 控件层 + 手写页面结构」，两端共用 reactive 数据层。

| 模块 | PC 页面 | APP | 数据层 | 备注 |
|---|---|---|---|---|
| **三违管理** | 总览 / 台账 / 标准 / 停班学习 / 重复违规 + 侧栏 PRD 独立页 | 四子 tab：总览 / 台账 / 停班学习 / 重复违规（普通职工无总览） | `window.SWStore` + `window.SWH` | 昌兴 47 + 红果 10 + 其他 4 矿 15 = 集团 72 条 |
| **双全日** | 总览 / 月度计划 / 地点检查表(page=检查表) / 检查标准 / 三大清单 / 包保管理 | 实测实量 / 问题汇总 两 Tab + 工作台「历史检查」入口 | `window.SQStore` | 15 主系统 / 73 子系统 / 848 条标准；红果 + 昌兴两矿 |
| **基本信息** | 地点清单 / 平台使用情况 | 无 | `window.BASEStore` | 地点是三违与双全日唯一主数据源 |
| **外壳** | 顶栏 7 模块 / 角色胶囊 / 提醒中心 / PC↔APP 切换 | 工作台 / 消息 / 通讯录 / 我的 | `shell-tail.html` | 4 个模块禁用占位 |

- 线上：http://jtb.boilyun.cn:61000/pro/5SKAVgdksOp/（Axhub pid 328）
- 本地：`npm run serve` → http://127.0.0.1:4181/
- 演示入口：三违各页「▶ 模拟演示」（10 步）；双全日右下「▶ 双全日演示」（22 步，含②责任包保）。

---

## 2. 仓库结构与代码地图

### 2.1 文件职责

| 文件 | 职责 | 备注 |
|---|---|---|
| `src/shell-head.html` | 外壳：顶栏、PC 布局、APP 手机框、弹窗/toast 基础 DOM、bd 设计令牌、`bdLayerHost`、lucide symbols | 279 行 |
| `src/pc.html` | 全部业务：数据层 + 三违 PC/APP + 双全日 PC/APP + 基本信息 + PRD 正文 | ≈9900 行，五层结构见下 |
| `src/shell-tail.html` | 启动与路由：角色胶囊、PC↔APP 切换、Vant 桥接 `window.vb.*`、APP 外壳、侧栏（三违/双全日/基本信息）、提醒中心、消息中心 | 984 行 |
| `scripts/build.mjs` | shell-head → vendor 内联（vue + element-plus + zh-cn + css + vant）→ pc → shell-tail | `--check` 只校验不写 |
| `scripts/check.mjs` | 拼装一致性 + vm.Script 分段语法 + 三违标记/29 条断言 | |
| `scripts/serve.mjs` | 4181 静态服务，`Cache-Control: no-store` | 改完刷新即最新 |
| `scripts/publish-axhub.mjs` | 发布 pid 328；Token 读 macOS 钥匙串 `axhub` | 不要打印 Token |
| `tests/smoke.mjs` | 三违 + 基本信息 + 角色 + APP 链路 smoke | |
| `tests/sq.mjs` | 双全日全套（八步/计划/检查表/APP/引导/集团） | |
| `tests/cascade.mjs` | 登记级联 + APP 级联 + 附件生成 | |
| `tests/sw-guide.mjs` | 三违 10 步引导回归 | |
| `邦达集团三违管理Demo.html` | **构建产物**，≈3.1 MB 单文件 | 禁止手改 |

### 2.2 `src/pc.html` 五层（行号 2026-12-07，只作定位参考，务必用锚点搜索）

| 区块 | 锚点 | 说明 |
|---|---|---|
| 1. 基本信息数据层 `BASEStore` | 行 130–226 `window.BASEStore=` | places/types/grouped/ui.page，`seedMap/listGrouped/subscribe/addType/renameType/delType` |
| 1b. 通用工具 + APP 弹窗 | `window.openModal(` / `function openRegister` 行 2302 | `openModal(title,html,confirmText,handler,opts)`；`appPickSelect`；`swPickDate`；`SW_MOCK_SHOT`；`swMediaView` |
| 2. 三违数据层 `SWStore` + `SWH` | 行 1675 `window.SWStore=` | STD 29 / RECORDS 47 / RECORDS_HG 10 / RECORDS_EXT 15 / STUDIES / DRAFTS / 预警引擎；SWH 纯助手（`dashAgg/rvList/downloadXlsx`） |
| 3. 三违业务层 IIFE | 行 1874 `var store=window.SWStore` | 侧栏 / 页面路由 / 动作委托 / APP（swRender + `SW_TPL` 行 3509）/ 引导（10 步，行 3060 起） |
| 4. 三违 PC Vue app | `#sw-pc-tpl` 行 3909，setup 行 4508 | 五页面 + el-dialog 全家桶；批量打分 `openBatchScore` 行 5254；`askRvAfterReg` 行 4968 |
| 5. 双全日模块 | `#sq-tpl` 行 5869 / `SQStore` 行 7072 / `SQ_VUE_TPL` 行 8526 / 引导 `STEPS` 行 9404 | 六页面 + 22 步引导 |
| 6. 基本信息页面 | `#base-tpl` 行 9511 | 挂 `#baseApp` / `#basePage` |
| 附：PRD 独立页 | `#prd-tpl` 行 962 | 侧栏沉底入口；与 `#main` 互斥 |

### 2.3 `src/shell-tail.html` 锚点

| 区块 | 行 | 说明 |
|---|---|---|
| 角色定义 `ROLES` | 62 | safety / worker / group 三档文案 |
| 三违菜单 | `renderSide` 在三违业务层；shell 只负责双全日/基本信息侧栏 | |
| 双全日侧栏 `SQ_NAV` | 115 | 层级折叠菜单（月度计划为一级项，清单梳理为分组） |
| 基本信息侧栏 `BASE_NAV` | 171 | 地点清单 / 平台使用情况 |
| 角色胶囊渲染 | 199–228 | localStorage `bonda-qa-flow.pcRole`，旧值 `mine` 归一 `safety` |
| 提醒中心 | 230 起 | `collectReminders()`，10s 轮询 |
| PC↔APP `setMode` | 314 | 弹层宿主迁移的唯一入口 |
| APP 身份 | 350–382 | `applyAppRole` / `askAppRole('sw'|'sq')`；取消不进入 |
| 消息中心 | 684 `SW_MSG_READ` / 686 `swMessages` | M01~M05 实时派生；已读存内存 |

### 2.4 构建链

```
shell-head.html
  + vendor 内联（vue.global.prod / element-plus dist / zh-cn / index.css / vant.min.js / vant index.css）
  + pc.html
  + shell-tail.html
= 邦达集团三违管理Demo.html（单文件、自包含、无 CDN）
```

依赖：`vue@3.5`、`element-plus@2.14`、`vant@4.10`、`playwright@1.63`（仅测试）。`acorn` 在 devDeps 里但 check 实际用内置 `vm.Script`，不是必需。

---

## 3. 运行、验证与诊断

### 3.1 命令表

| 命令 | 覆盖 | 前置 |
|---|---|---|
| `npm run build` | 生成产物 | 无 |
| `npm run build:check` | 校验产物与 src 一致，不写盘 | 无 |
| `npm run check` | build:check + 16 段语法 + 29 条节选断言 | 无 |
| `npm run test:browser` | 三违 / 基本信息 / 角色 / APP / 双端同步 smoke | serve 必须在跑，且已 build |
| `node tests/cascade.mjs` | 级联与附件 | 同上 |
| `npm run test:sq` | 双全日 197 项 | 同上 |
| `npm run test:guide` | 三违 10 步引导 | 同上 |
| `npm run serve` | 4181 预览 | 无 |
| `npm run publish:axhub` | 发布线上 | 钥匙串有 axhub Token |

### 3.2 当前基线（2026-12-07 实跑）

- `npm run check`：通过（脚本 16 段、节选条款 29 条）。
- `npm run test:browser`：全绿，`ERRORS: 无 / FAILS: 全部通过`。
- `node tests/cascade.mjs`：23 项全绿。
- `npm run test:sq`：除下面 3 项外全绿，`ERRORS: 无`。
- `npm run test:guide`：全绿（10 步闭环 + 导出真实下载 + 跳过 + 中途切模块 + 集团角色纠正）。

完整跑一遍约 4~6 分钟（Playwright 串行）。

### 3.3 已知失败（不是本次改动引入）

双全日种子计划固定为 **2026-12 / 11 / 10**，`buildFlow()` 的模拟记录按「当月 - 20 日」生成。系统日期越过 2026-11 后，以下 3 项在 HEAD 上同样失败：

1. `状态样例按日期倒序置顶`
2. `重新生成后空态消失`
3. `重新生成后恢复进行中状态`

处理原则：**不要为了让测试变绿而放宽断言**。要么把种子月份改成滚动月份（需用户确认演示口径），要么在测试里注入固定时钟。当前保留为已知项。

> **已修的同类问题（2026-12-07）**：`curMonth()` 固定为 `2026-11`，但登记表单默认日期曾取系统当天。系统进入 12 月后，新登记的 12 月记录会把 `rvList()` 的 30 天窗口锚点（取台账最大日期）推到 12 月，11 月的待处置预警全部被窗口排除——表现为 `test:guide` 第 8 步找不到 `[data-sw="warn-ok"]` 而超时。现已在 `SWH` 增加 `today()` = **2026-11-08**（= 台账最新登记日 / 演示基准日），登记默认日期、日期校验与 PC 缴纳默认日期均改走 `S.today()`。**这是演示数据一致性的修复，不是业务规则改动；若未来把演示改为滚动月份，`today()` 要与 `curMonth()` 同步改成真实日期。**

> 本轮已修：`tests/sq.mjs` 的 `switchRole('mine')` 是角色三档改造（f1495d7）漏改的旧选择器，会卡在 `.pc-user-item[data-role="mine"]` 超时；已改为 `switchRole('safety')`。类似残留用 `grep -n 'data-role="' tests/ src/` 自查。

### 3.4 诊断套路

- 页面白屏先看 `pageerror`：通常是某个 IIFE 里 `ElMessage` 没解构，或引用了已删变量。
- Playwright strict mode 报“resolved to N elements”：双 Vue app 并存 + EP 隐藏 tab 仍留 DOM。断言必须限定 `.sw-pc` / `#sqApp` / `#basePage` 且加 `:visible`。
- 点击无反应：先查委托分支是否在 `closest('[data-swapp]')` 的 `if(!b)return` 之前；再查是否被只读门禁拦掉。
- 弹层能看不能滚：查 `.van-popup → .modal-mask → .modal → .modal-body` 四层 flex 链（§10）。
- 样式改了没生效：确认 build 过、serve 无缓存；再查是否有 `body.app-on` 前缀的另一套旧规则在叠加。
- 需要视觉证据时用 Playwright 截图，不要靠猜；用户习惯看截图指出问题。

---

## 4. 数据层与字段契约

### 4.1 三个 Store

| Store | 关键字段 | 写入纪律 |
|---|---|---|
| `SWStore` | `std`(29) / `records`(47) / `recordsHG`(10) / `recordsExt`(15) / `studies` / `drafts` / `levels`(固定四级) / `srcTypes`(3 枚举) / `ui`(page/role/dept/筛选态) | 列表数组可直接 unshift/splice；台账与总览共用 |
| `SQStore` | `systems`(15 主系统) / `standards`(848) / `plans` / `checks` / `executions` / `issues` / `sanwei` / `pkgs` / `equip` / `rules` / `ui`(role/page/sqMineF) | 系统清单维护必须经 `SQStore.systems` 响应式代理写入 |
| `BASEStore` | `places`([{id,mine,type,name}]) / `types` / `grouped`(类型→地点名) / `fixedTypes` / `logs` / `userBase` / `ui.page` | **地点唯一真源**；消费端只读引用，禁止各自维护清单 |

### 4.2 关键字段契约

- **台账记录**：`id / mine / date / time / person / duty / team / prof / stype / place / content / code / level / cat / punisher / amount / reporter / source / method / coach / pay / order / orderNo / payDate / receipt / invalid / archive / remark / media / studyId`。
- **停岗培训任务**：`id / person / team / reason / lv / code / start / end / coach / batch / exam / score / scoreHistory[{date,score}] / status('学习中'|'已复岗') / studyId`。
  - **`lv` 与 `code` 必须落**：列表虽不显示级别，但级别/事由筛选与导出依赖它们，缺一个就永远筛不出。
  - 一人一任务：同人全部待培训记录共享 `studyId`。
- **学习状态查找顺序**：先 `record.studyId`，再回退 `record.recordId`。只按 recordId 会漏（一人一任务后同人记录只挂 studyId）。
- **角色存储**：
  - PC：`localStorage['bonda-qa-flow'].pcRole` ∈ `safety|worker|group`（旧值 `mine` 归一 `safety`）。
  - PC 的 `SWStore.ui.role` ∈ `mine|worker|group`，其中 `mine` 是 safety 的别名（历史命名，别重命名，模板/测试都在用）。
  - APP：`window.QA_APP_ROLE` ∈ `mine|worker|group`（三违）/ `leader|member|group`（双全日）；响应式镜像 `SW_APP_ROLE`。
- **演示日期**：`SWH.curMonth()`=`2026-11`、`SWH.today()`=`2026-11-08`（数据截至日）。三违所有表单默认日期走这两个值；见 §10 日期坑。
- **消息**：`swMessages()` 由 `records/studies` 实时派生，不存快照；已读 `SW_MSG_READ[key]` 仅内存；`M01~M05` 五类，`去处理` 走 `swAppOpenRec/swAppOpenStudy`。
- **地点**：双全日检查表底数用 `SQ_PLACE_SEED`（红果快照）生成，再由 `BASEStore.subscribe` 增量同步；**不要改回遍历 `PLACES`**（会凭空多 10 行昌兴地点）。

### 4.3 Mock 约定（别乱改）

1. 状态样例按流程顺序置顶：计划 12 编制中 / 11 进行中 / 10 已总结；问题按日期倒序；三违台账 待开单→未缴→代扣→已缴→已作废。
2. 双全日三违 29 起 / 7900 元（第 5 组 PPT 口径）勿改条数；标准库 29 条为昌矿发〔2026〕39 号节选，`check` 有断言，**条文不得杜撰**；红果标准未接入，筛选项 disabled，勿造假数据。
3. 重新生成演示走 `buildFlow()`；底数（checks/equip/rules/pkgs/standards/places）保留。
4. 登记附件是 `SW_MOCK_SHOT` 模拟生成，无真实上传。
5. 停岗培训候选要有 1/2/3/4 条不同违规次数：白志刚 2、陈立国 1、李长顺 2、冯建军 3、吴天佑/赵铁柱/张卫国/杨明礼/肖志远 4、郑安平 1；改动后复跑 smoke（重复违规预警会连锁变化）。

---

## 5. 三违管理口径（2026-12-05 现状）

### 5.1 登记表单（PC el-dialog + APP openModal 双端同构）

四组分组：**基本信息 / 三违认定 / 考核信息 / 附件与备注**，共 15 字段（集团代矿登记多「煤矿」）：

1. 被考核人（部门→人员级联）
2. 考核人（部门→人员级联）
3. 考核日期（不可晚于今天）
4. 发生时间（时分，与考核日期分离）
5. 发生地点（地点类型→地点，来自 `BASEStore`）
6. 上报人（本人自动带入；集团视角=登记人只读）
7. 发现来源：**矿自查 / 集团公司 / 监管部门**（终稿，旧枚举「双全日检查」「集团（公司）监管」「上级监管」已废弃）
8. 查处方式：输入框限 10 字，默认「现场查处」
9. 专业：通防 / 机运 / 采掘 / 地测 / 调度 / 安全管理（`PROF_BY_TEAM` 按队归类）
10. 三违类型：违章指挥 / 违章作业 / 违反劳动纪律
11. 考核依据：级别→三违性质→条款 三级级联，禁手填
12. 考核金额：0–50000 整数
13. 三违性质：四类
14. 附件：点击加号模拟生成（图 ≤6 / 视频 ≤3），缩略卡点击放大
15. 备注：≤200 字

**无帮教人字段**（帮教人只在停岗培训任务里）。提交后 PC `askRvAfterReg` / APP `askRvApp` 体检重复违规并提示（演示引导期间用 `window.__swGuideOn` 跳过，否则第 2 步卡住）。

### 5.2 台账

- **固定 9 列（矿端；集团 +1 煤矿列）**：考核日期 / 姓名 / 部门 / **考核依据·地点**（副行地点，悬停全文）/ **级别·性质**（副行三违性质）/ 金额 / **收缴**（状态标签 + 副行缴纳日期或代扣月份）/ **学习状态** / 操作。
- **列设置已移除**（2026-12-04 定稿）：不再有 `ledCols` 与 `bd.sw.ledgerCols` 缓存；「发生时间 / 专业 / 考核人 / 上报人」只在详情抽屉与导出 20 列出现，「上报人」保留筛选入口。
- **总览「最近登记」必须与台账同结构**（硬约束），改列时两处一起改。
- 操作列：详情 | 编辑（未开单且未作废）| 开单 | 缴纳登记（安监科 + 已开单未缴）| 组织学习（可培训记录）。集团视角仅详情/导出；**督办入口已移除（2026-11-26）**。
- 收缴合并列口径：作废 > 待开单 > 缴纳状态，副行 `payTime`。
- 导出仍是 20 列完整档案，不随列表精简。

### 5.3 开单与缴纳

- 开单弹窗含「历史考核参考」：同人最近 3 条 + 同条款最近 3 条已开单记录。
- `ticket.amount` 默认按档位/重复违规口径预置，**可编辑**；`confirmTicket` 以输入值为准，不再重复乘系数。
- 「开单备注」→ `r.ticketNote`，详情抽屉留痕。
- 缴纳：≤500 现金自缴，>500 工资代扣（金额阈值自动判定）。
- 开单/停班详情抽屉要加 `destroy-on-close`：内含历史表，不销毁会让 `.el-table__header` 等全局选择器命中多个，测试 strict mode 报错。

### 5.4 停班学习

- 勾选与建任务**以人员为单位**：一人一个任务，该人全部待培训违规一并挂同一 `studyId`；列表仍逐条成行，勾选/姓名/部门/次数列按人合并（`snSpan`）。
- PC 勾选用自定义 `el-checkbox`（仅组内首行渲染）+ `snSel` 人员键，**不要改回 `type="selection"`**（rowspan 合并会行键重复）。
- 批次：一次创建 = 一个批次，默认「YYYY-MM 第 N 批」；PC 列表有批次列与批次筛选；详情展示该人过往批次。
- **按批次批量打分（2026-12-05）**：工具行「按批次登记成绩」→ 选批次 → 列出该批 `status==='学习中' && exam` 的人员 → 填分按 60 分自动预判 `pass`（可逐人改判）→ 留空不提交 → 保存逐条写 `score/scoreHistory/status`，提示合格/留班人数。动作 `study-batch-score` 已加入 `WRITE_ACTS`。
- **APP 端仍为单人登记，未做批量。**

### 5.5 消息中心（PRD §7.2）

- 一期只做 5 类当事人消息：M01 考核通知单 / M02 作废 / M03 停岗 / M04 补考 / M05 复岗。
- 只读 + 底部「去处理」跳业务页；进列表不置已读，点详情才置已读；去重键 = 业务对象 ID + 事件。
- 逾期未缴不做系统提醒（线下电话，不设逾期状态）；重复违规预警不推当事人，仅 PC 铃铛聚合。
- 二期候选 M06~M10（需先补「安监科」接收身份与待办模型）；明确不推 M11~M17。**勿自行加消息类型**。

### 5.6 PRD 独立页

- 侧栏沉底卡片「产品需求文档」→ `#prdPage`，与 `#main` 互斥，左侧目录锚点 + 返回。
- PRD 当前 **V1.2**，章节：1 文档信息 / 2 定位 / **3 修订记录** / 4 角色权限 / 5 流程 / 6 PC 功能 / 7 APP 功能 / 8 数据口径 / 9 MVP 边界 / 10 验收。
- **§3 修订记录只记功能/业务/流程/字段/权限/导出格式变更**；demo 缺陷修复、样式、文案、交互手感**不入表**。判断标准=研发是否需改代码、测试是否需改用例。

---

## 6. 双全日口径

- **八步工作法**：①清单梳理 → ②责任包保 → ③实测排查 → ④隐患整改 → ⑤系统优化（线下）→ ⑥三违整治 → ⑦监督督查（线下/外部）→ ⑧考核激励（线下）。八步卡只作导航+工作说明，不显状态，无步骤横幅。
- PC 六页：总览 / 月度计划（一级菜单）/ 地点检查表 / 检查标准 / 三大清单 / 包保管理。
  - 排查汇总 / 问题隐患 / 三违整治并入总览「本月动态」三页签。
  - **集团总览无本月动态页签**（既有设计），由「各矿进度 + 集团待办 + 跨矿问题清单」承担；集团可对跨矿问题填督办意见留痕。
- 计划状态机：编制中 / 进行中 / 已总结；发布时锁定检查表快照；计划详情 = 检查组 + 实测不符 / 登记问题 / 三违三清单 + 附件，无资产底数。
- 地点检查表：「全部」类型胶囊 + 「参与检查」开关（集团只读）控制生成导出；文件名 `双全日检查表-{类型}-{月份}.xlsx`，一地点一 sheet。
- 检查标准：左树 `el-tree`（`stdTreeData` computed + `stdTreeNodeClick`），无专项筛选（`sp` 标签保留供预览/APP）。
- 三大清单与包保：主系统/子系统（无「层级」，所属主系统下拉）；设施设备使用地点=地点级联、责任人=部门→人员级联；包保为「网格区域→巷道→设备」树形，分组行与数据行分离，默认只展开网格区域。
- APP：实测实量 → 逐项点检 → 离线保存 → 提交 → 组长汇总核查（可编辑/删除不符合项）→ 横屏签字 → 检查结果；工作台「历史检查」看归档（集团可按矿筛选，数据按矿隔离）。
- 集团矿筛选：`store.sqMineF` 挂 `SQStore`，模块层 helper `sqMineOk(x)` 只读 Store。**状态放 Vue data 会让 helper 恒空。**
- 模块 PRD：`#sq-prd-tpl`（模板，pc.html）+ `#sqPrdPage`（shell-head 容器）+ shell-tail 侧栏底部入口 / `window.sqPrdOpen|Exit`；改功能记得同步。
- 演示引导 **22 步**（`STEPS` 行约 9838，2026-12-09 复核后含②责任包保）；测试断言直接取末步 em 里的步数。

---

## 7. 基本信息

### 7.1 地点清单（唯一主数据）

- `places`：[{id, mine, type, name}]；红果 20 + 昌兴 10，4 类型。
- 类型维护：新增 / 行内改名 / 删除（带地点数提示 + 二次确认）。
- **内置类型 采面 / 掘进面 / 其他巷道 锁定**（`fixedTypes`，双全日检查表与包保三级按类组织），操作列只显示「内置」，`renameType/delType` 双层护栏。
- 角色口径：煤矿角色=本矿（红果），无煤矿筛选；集团=两矿可筛；新增/编辑表单在集团视角才有「所属煤矿」。
- 消费端：三违登记「发生地点」走 `qaBasePlaces.list()`→`BASEStore.listGrouped()`；双全日 `PLACES/PLACE_TYPES` 直接引用 `grouped/types`，检查表底数订阅同步。

### 7.2 平台使用情况（审计只读）

- 顶部 4 指标（**固定按当前身份范围，不随列表筛选**）：今日活跃人数 / 今日登录次数 / 近 7 日日均活跃 / 账号使用率（今日活跃 ÷ `userBase` 红果 46 / 昌兴 32 / 总部 18）。
- 近 7 日活跃柱状趋势；集团视角附分矿/总部对比 3 行。
- 明细：`BASEStore.logs` 近 30 天约 800+ 条（固定种子确定性生成；失败登录不计活跃），8 列（序号/姓名/账号/部门/煤矿/IP/时间/结果）；筛选=姓名账号部门关键词+结果+时间范围（集团加煤矿）；按时间倒序、分页器在表格上方、按筛选导出 `平台使用情况-登录明细.xlsx`。
- **不提供新增/编辑/删除**（审计留痕）。

---

## 8. 角色与权限（2026-12-04 三档）

| 角色 | id / APP role | PC | APP | 数据范围 |
|---|---|---|---|---|
| **煤矿安监科**（默认） | `safety` / `mine` | 全流程：登记、编辑（未开单）、开单、缴纳、作废、组织学习、批量成绩、标准新增/导入/编辑、预警处置、导出 | 全流程 + 上报 | 本矿（红果） |
| **煤矿普通职工** | `worker` / `worker` | **只读**：无「三违总览」菜单，无登记入口，台账/标准/停班/重复违规写按钮不渲染；可看详情/导出 | 仅 **上报三违**；无总览子页签，默认落台账；台账无开单/组织学习；停班无创建 FAB；预警显示「只读（处置由安监科办理）」；成绩/复岗按钮隐藏 | 本矿全量只读 |
| **集团人员** | `group` / `group` | 6 矿汇总只读 + 代矿登记（`register-group`，留痕「集团代录」）；台账督办已移除 | 集团汇总 + 代矿登记 | 6 矿（昌兴/红果/东李/谢家河沟/老洼地/苞谷山） |

- 三违与双全日矿数不同：三违集团 6 矿，双全日仅红果/昌兴两矿，**勿混**。
- 双全日 APP 身份独立：组长 `leader` / 组员 `member` / 集团 `group`，三违的 `worker` 不适用。
- **写权双保险**：
  1. 模板层不渲染写按钮（`canWrite` / `isGroup` / `appWorkerMode`）。
  2. 动作路由拦截：PC `WRITE_ACTS`（安监科全放行；集团仅 `register-group`；普通职工全拦）；APP document 委托拦 `ticket/payreg/void/study-new/warn-ok/warn-ignore` 等（`register` 除外，那是上报）。
- 角色切换：PC 胶囊写 localStorage 后 `postMessage({type:'qa-role-switch'})`；回调必须同步 `renderSide()`（普通职工少总览），停在总览时兜底跳台账（`setPage`/`go` 都有拦截）。
- APP 切换走 `SW_APP_ROLE` 响应式（直接改 `QA_APP_ROLE` 不触发 Vue 重算，曾致页面不刷新）。

---

## 9. 常见改动操作手册

### 9.1 台账加/改列

1. 同时改台账表与总览「最近登记」表（两处列必须一致）。
2. 检查 `collectLabel/collectType`、`studyOf/studyStatus` 是否需要新渲染点。
3. 导出 20 列若也要加，改 `exportLedger` 的 header/rows。
4. 更新 smoke 的 `td` 索引断言（加列后全部要重对）。
5. 若改 PRD 字段口径，同步 PRD §6.2 与 §3 修订记录（仅字段级变更才入表）。

### 9.2 加筛选项

- PC：字段进 setup 的 `return`（漏导=下拉空白），选择型进 `watchFilters(src, keys, fn)` 的 keys，输入型 `kw` 不进 keys（由「查询」/回车触发）；新增筛选项同时进 `query` 函数。
- APP：同步 `LED_FGRPS`（台账六组：级别/专业/来源/查处方式/缴纳/时间范围），煤矿用顶部胶囊，关键词用搜索框。
- 筛选面板重置要覆盖新字段。

### 9.3 加 APP 页面/子 tab

- 页面模板进 `SW_TPL` / `SQ_VUE_TPL`，路由进 `swAppPage` / `SQAPP`。
- 新 `data-*` 委托分支放在 `closest('[data-swapp]')` 的 `if(!b)return` **之前**。
- 入口进入前先 `reset()` 再 `enter()`，避免旧 tab 残留。
- 底部导航改动要同步 `G_TABS` 与未读角标逻辑。

### 9.4 加写操作

1. 按钮模板加身份条件。
2. PC `WRITE_ACTS` 加动作名。
3. APP document 委托加拦截（若属于办理类）。
4. 测试补 worker/group 不渲染与拦截断言。

### 9.5 改地点主数据

只改 `BASEStore`。三违与双全日都是引用；双全日检查表由 `subscribe` 自动补行/删行/类型迁移。**不要在消费端补数据。**

### 9.6 改演示引导

- 三违：`SW_GUIDE` 步骤（行 3060 起，10 步）+ `tests/sw-guide.mjs`；目标定位按 `data-sw-id` 锁定本次记录，不得用「全表第一个按钮」。
- 双全日：`STEPS`（行约 9838，22 步）；`wait` 条件必须能在用户手动操作后成立。
- **等待语义（2026-12-08）**：`wait`=等到状态成立（打开弹层/进入检查页）；`waitClose:'弹层标题'`=必须先看到该弹层打开过（armed）再等关闭，防止没打开就自我满足自动跳步；`waitTab:'页签名'`=必须用户点了该页签才推进（点已选中页签也算），不能只看激活态——实测实量是默认页签，看状态会立刻跳步。弹层标题按 `dlgEl(kw)` 的前缀匹配（检查表预览 / 月度计划 / 排查明细 / 登记问题）。
- 引导启动时若身份为集团或普通职工，会先点 `[data-role="safety"]` 切回煤矿安监科（与三违引导同口径）；否则集团总览没有「本月动态」页签、月度计划没有新建按钮，步骤会卡死。
- 说明卡定位：目标不在视口内先 `scrollIntoView` 再画，末尾统一把说明卡 clamp 进视口；APP 端优先贴手机壳右侧，不遮底部吸底条。引导进行中由 CSS 隐藏双全日 FAB。
- 弹层判定同时认 `el-dialog` 与 `el-drawer`；抽屉主按钮是 `--success`。

### 9.7 发布

`npm run publish:axhub`。Token 在 macOS 钥匙串（`security find-generic-password -s axhub ...`），**不要打印或写进文件**。发布后 curl 线地址核验关键标记与资源 200。

---

## 10. 坑位清单（全部真实踩过，按层归类）

### Vue / Element

- 新 Vue app mount 前必须 `app.use(ElementPlus,{locale})`；`ElMessage/ElMessageBox` 每个 IIFE 各自从 `ElementPlus` 解构。
- `el-table` 模板字符串 `ref` 必须进 setup `return`，漏导出则 ref 恒 null。
- row-click 勾选要排除 `event.target.closest('.el-checkbox')`（否则原生切换 + row-click 双切换抵消）。
- `span-method` 合并单元格默认垂直居中，多行合并要 `:cell-style="{verticalAlign:'top'}"`。
- 详情用 `el-drawer`：关闭钮 `.el-drawer__close-btn`（≠ dialog headerbtn），引导引擎已兼容两者。
- **el-drawer 根节点 `@click.stop` 会拦截 document 委托**：footer 按钮曾因此无响应（c747e91），footer 改直连，不要再挂回委托。
- el-tree 替换自定义树时，旧方法的残留引用会让回跳函数抛 TypeError 且页签静默消失；删机制必须 grep 全引用；`stdTreeData` 放 computed（放 data 初始化期不可用）。
- PC 集团总览与 APP 总览是两份聚合（PC `dash` computed / `SWH.dashAgg`），加统计维度两处都要加。
- 含表格的弹窗/抽屉加 `destroy-on-close`，否则全局 `.el-table__header` 选择器命中多份，测试 strict mode 报错。

### Vant 桥接（`window.vb.*`）

- van-action-sheet `close-on-click-action` 时序：`update:show(false)` 先发、`select` 下一 tick 才发；`closeSheet(null)` 必须延迟一拍，给 select 留窗口（已修，勿回退）。
- 模板事件回调里 `this` 不指向 setup 对象；跨方法复用提为桥接闭包普通函数。
- van-calendar poppable 确认后需 `@update:show` 同步关层，否则弹层常开、promise 不落。
- 桥接注释 `/*` 漏 `*/` → 整段脚本静默失效（APP 弹层全挂）；构建必须分段语法校验。
- 桌面鼠标拖 vant picker：mousedown→TouchEvent 合成适配只作用于 `.van-picker__columns`。
- APP 禁原生 `select/date/time`：select 走 `appPickSelect`→`vb.picker`，日期走 `vb.date/vb.calendar`。改完 `grep -n "<select\|type=\"date\"\|type=\"time\"" src/pc.html` 核对（PC `el-*` 不受限）。
- 弹窗滚动链铁律：`.van-popup → .modal-mask → .modal → .modal-body` **每层** `display:flex; flex-direction:column; min-height:0`；`.modal` 丢 flex 或某层 `max-height:none` 就“能看不能滚”。改尺寸 CSS 后用探针断言 `scrollHeight>clientHeight` 时 `scrollTop=300` 生效。
- teleport='.phone' 后弹窗 DOM 移出 `.modal-shell`，高度规则用 `.phone>.van-popup.app-modal-pop`（78%）；`__modalCtl.tel` 只由 `setMode` 改；`#modalBody` 内容由 `openModal` 直写，Vue 只渲染空壳（勿加动态内容）；勿手工 `appendChild` 搬迁 `#modalMask`；`van-popup` 要 `:lazy-render="false"`。

### 事件委托 / DOM

- 新 `data-*` 属性委托分支必须在 `closest('[data-swapp]')` 的 `if(!b)return` 之前。
- 同一入口只能有一个委托源（pc.html 曾残留第二份 sq 入口委托，绕过身份门）。
- 模块入口进入前先 `reset()` 再 `enter()`。
- 弹层打开期间隐藏演示 FAB（`body:has(.el-overlay:not([style*="display: none"]))`）。
- 改样式先删同选择器的旧根规则，再改，不叠覆盖层；有无 `body.app-on` 前缀两套规则要一起清。
- 侧栏三套（三违/双全日/基本信息）共用 `.qa-sw-side` 与 `sw-mode`，切模块必须成对 remove 另一侧，否则侧栏叠加。
- **角色胶囊切换（2026-12-08）**：`qa-role-switch` 消息处理只能重绘当前模块的侧栏（`window.qaCurTab` 判定）。三违 `renderSide()` 会往共用 `.sidebar` 追加 `.qa-sw-side`，在双全日/基本信息模块下无条件调用会把在位侧栏挤出/叠成三违菜单（双全日点角色胶囊左侧变三违菜单的根因）。

### 数据 / 业务

- 三违 `reporters` 业务层不能直接读数据层 `REPORTERS` 常量（曾白屏）；APP 台账筛选走 `store.reporters`。
- 双全日模块层 helper 只能读 `SQStore`，状态放 Vue data 会让 helper 恒空。
- 地点清单只有 `BASEStore.places` 一个真源；双全日检查表底数用 `SQ_PLACE_SEED`，不要按 `PLACES` 遍历。
- `studyId` 先于 `recordId` 查学习状态。
- 停岗任务创建两处写入点（PC `confirmStudyNew` / APP `openStudyNew`）必须同构落 `reason/lv/code/batch`。
- **演示基准日只有一个**：`SWH.today()` = `2026-11-08`，与 `curMonth()`=`2026-11`、台账最新登记日一致。三违登记/缴纳等表单默认日期走 `S.today()`，**不要用 `new Date()`**；否则系统进入 12 月后新记录会把重复违规窗口推到 12 月，11 月预警消失（guide 第 8 步曾因此失败）。双全日模块仍有多处 `new Date()`（问题登记、执行记录），是 §3.3 跨月失败的背景，改动前先与用户确认是否整体改成滚动月份。

### 测试

- 双 Vue app 并存，断言限定作用域 + `:visible`；EP 隐藏 tab 仍留 DOM。
- 加/删表格列后 td 索引断言全部重对。
- 点模块入口后必须补选 APP 身份（入口→sheet→角色→进入）。
- 点日历格用 `.van-calendar__day:visible` + `last()`（多月渲染会匹配不可见格）。
- 动态创建的 file input 要挂 body，否则 Playwright filechooser 拦不到。
- 角色选择器统一 `data-role="safety|worker|group"`；旧值 `mine` 已不存在（本轮 sq.mjs 因此卡死一次）。
- 跨月 3 项见 §3.3，别误判为回归。

### 引导引擎

- 步骤目标按 `data-sw-id` 锁定，不靠“第一个按钮”。
- `dlgEl()/dlgBtn()` 同时认 dialog + drawer；抽屉主按钮是 `--success`。
- 聚光遮罩用 4 块实心 `.qa-sw-guide-mask` 拼洞（z=400），不要回退超大 spread box-shadow。
- 说明卡四向择优（下→右→左→上），1366×768 下 860px 弹窗左下有物理遮挡，1920 宽干净。
- 启动即清场：`resetLedger/resetStudy` 清筛选，集团角色自动切回煤矿安监科。
- `window.applyAppRole(role)` 直设 APP 身份（入口面板已改为入口触发）。
- 引导期间 `window.__swGuideOn` 跳过重复违规确认框。
- 双全日引导（2026-12-08）：`wait` / `waitClose` / `waitTab` 三套等待语义别混用（见 §9.6）；说明卡先滚目标再定位并 clamp 进视口，否则目标在首屏下方时说明卡落到视口外，连「下一步」都点不到；点「下一步」时抽屉 footer 也要关闭，只关 el-dialog 会残留抽屉把下一讲讲解跳掉。

---

## 11. 已知限制与明确不做（勿当缺陷）

- 附件是模拟生成占位图/视频，无真实上传；视频点击只提示。
- 签字板是演示画布，不存真实签名。
- 双全日「导入 Excel」按钮是 toast 占位；系统清单 CSV、三违标准 xlsx/csv 导入可用。
- 隐患排查模块本体未建；隐患入口只给轻提示（双全日已覆盖排查能力）。
- 通讯录是 APP 占位空态。
- 消息已读只存内存，刷新重置。
- APP 停班学习无批量打分（仅 PC）。
- 双全日集团端只有红果/昌兴两矿；三违集团端 6 矿（其他 4 矿为 `recordsExt` 汇总数据）。
- 专项标签是关键词自动打标；快照未冻结条目数据；三违整治页签只读（处置归三违模块）。
- 三违台账集团督办已移除；不要加回。
- 逾期未缴无系统状态/提醒（线下电话）。
- 演示数据跨月漂移（§3.3）。

---

## 12. Git、发布与工作区

- GitHub：https://github.com/daybreak430/bangda-sanwei-management（**public**，`origin`，`main` 跟踪 `origin/main`）。2026-12-07 首次推送。
- 历史重写（2026-12-07）：两个超过 GitHub 100MB 单文件限制的原始媒体已从**全部历史**移除——`docs/第5组、10月份双全日总结汇报.pptx`（116MB）与 `docs/调研/集团公司调研/煤矿安全系统功能沟通会.m4a`（115MB）。**本地文件保留并已加入 `.gitignore`**；完整旧历史备份在仓库父目录 `../bangda-sanwei-full-20261207.bundle`，原始媒体备份在 `../bangda-large-media-backup/`。不要把它们重新提交进 git。
- 工作区：干净（仅 `.workbuddy/` 未跟踪，是 WorkBuddy 工作区数据，**不要提交/删除**）。`.git` 重写后约 13MB；`docs/` 工作区约 232MB（含上述本地保留媒体）。**不要继续往 git 里塞大二进制。**
- 发布：`npm run publish:axhub`（pid 328）；Token 在钥匙串，勿打印。提交后 `git push origin main`。
- 提交信息用中文，格式「类型：修改内容」；每批「构建→测试全绿→commit→publish」一气呵成，不等催。

---

## 13. 待办与下一步（按优先级）

1. **修跨月演示数据**（§3.3）：双全日种子计划固定 2026-12/11/10，`buildFlow` 与问题登记仍用 `new Date()`；可把种子与日期基准统一改为「相对当前月」，或测试注入固定时钟。需用户确认演示口径后再动（三违侧已通过 `SWH.today()` 收敛，勿再改回系统当天）。
2. **二期消息 M06~M10**：先补「安监科」接收身份与待办模型；当前只有 5 类当事人消息。
3. **APP 端批量打分**（可选）：PC 已落地，APP 仍单人登记。
4. **检查表 Excel 导入**：当前按钮为演示 toast。
5. **隐患排查模块**：独立模块未建，双全日已覆盖主要排查链路。
6. 每次动业务口径，先更新本文与内置 PRD §3，再改代码。

---

## 14. 文档索引

| 文档 | 用途 | 状态 |
|---|---|---|
| `AGENTS.md` | 项目长期约定：构建/验证/发布/术语/APP 设计规范/界面文案 | 现行（角色三档/测试项数已同步 12-07）；细节冲突以本文为准 |
| `docs/交接文档-HANDOFF.md` | 本文：上手、代码地图、口径、坑位、待办 | **2026-12-07 现行** |
| 侧栏内置 PRD（`#prdPage`） | 三违业务需求 V1.2：角色/流程/字段/统计/验收 | 现行，随代码维护 |
| `docs/三违管理产品功能说明.md` | 客户/验收视角功能说明 | V0.4（2026-12-07 对齐角色三档/9 列/批量打分）；细节以本文 §5 为准 |
| `docs/双全日MVP方案-V0.1.md` | 双全日设计与八步映射 | 设计依据 |
| `docs/双全日产品功能说明.md` | 双全日功能说明 | 客户视角 |
| `docs/双全日检查表/` | 50 份真实检查表（种子来源） | 只读资料 |
| `docs/调研/需求清单-集团沟通会.html` | 集团沟通会 21 条需求 | 已全部落地 |

### 术语对照

- **三违**：违章指挥 / 违章作业 / 违反劳动纪律。
- **考核**：全端替代旧词「处罚」；**开单**=生成考核通知单；**收缴**=缴纳状态合并列。
- **停岗培训**（UI 也叫停班学习）：一般 3 天 / 严重 7 天；一人一任务；批次 + 成绩 + 复岗。
- **双全日**：每月全面排查系统隐患 + 全员查三违反三违，八步工作法。
- **地点检查表**：按地点（采面/掘进面/其他巷道）组织的检查表；底数来自 `BASEStore`。
- **三大清单**：系统清单 / 设施设备清单 / 制度清单。
- **包保三级**：网格区域 → 巷道 → 设备。
