# 交接文档 · 邦达三违管理 + 双全日 Demo（bangda-sanwei-management）

> 快照日期：2026-12-01　|　上一手：11-26 五批反馈修复后交接；本轮（12-01）新增「基本信息 → 地点清单」主数据模块，三违/双全日改为只读引用
> 读者：接手的 agent。本文与根目录 `AGENTS.md` 互补：AGENTS 是**长期约定**，本文是**现状快照 + 代码地图 + 坑位清单 + 待办**。
> 所有工作已 commit 并发布；四套测试基线全绿。

---

## 1. 一句话现状

- **三违管理**：PC=Vue3+Element Plus 六类页面（总览/台账/标准/停班学习/重复违规 + 登记系弹窗与详情抽屉）；APP=Vant 组件树（总览/台账/停班学习/重复违规四子 tab）。2026-11-26 定稿口径：发现来源 3 枚举（矿自查/集团公司/监管部门）、登记表单四组分组 15 字段（无帮教人）、详情页全部右侧抽屉、台账开单前可编辑、督办入口已移除、标准页支持 xlsx 导入。
- **双全日**：PC 六类页面（总览/月度计划/清单梳理组(地点检查表+检查标准+三大清单)/包保管理）+ APP（实测实量/问题汇总/历史检查）。2026-11-26 增量：地点检查表「参与检查」开关、检查标准左树 el-tree 化、集团视角全部菜单加煤矿筛选。
- **基本信息（2026-12-01 新增）**：PC 侧栏两项——**地点清单**（`BASEStore` 主数据：所属煤矿/地点类型/地点名称，序号·煤矿·名称·类型·操作列，类型胶囊+名称搜索，集团视角加煤矿筛选；新增/编辑/删除地点 + 管理地点类型（新增类型 / 行内改名 / 删除二次确认）；新增地点保存后自动跳到该行所在页）与**平台使用情况**（顶部 4 指标卡=今日活跃/今日登录次数/近 7 日日均活跃/账号使用率 + 近 7 日活跃柱状趋势 + 集团分矿对比表；下方为审计只读明细：近 30 天约 800 条，姓名/账号/部门/煤矿/IP/时间/结果（登录端已移除），关键词+结果+时间范围筛选、集团加煤矿、导出 `平台使用情况-登录明细.xlsx`，无增删改）。地点清单是三违「发生地点」与双全日地点选择的唯一数据源。
- **基线（每次改动后全绿才算完）**：`npm run check`（15 段语法+29 条节选断言）/ `npm run test:browser`（smoke，全绿）/ `node tests/cascade.mjs`（23）/ `npm run test:sq`（198 项中 3 项为已知跨月敏感项，见 §8）。
- 线上：http://jtb.boilyun.cn:61000/pro/5SKAVgdksOp/（Axhub pid 328）　|　本地：`npm run serve` → http://127.0.0.1:4181/
- 演示入口：三违=各页「▶ 模拟演示」（8 步）；双全日=切「双全日」→ 右下「▶ 双全日演示」（21 步）。

## 2. 命令与验证

| 命令 | 内容 |
|---|---|
| `npm run build` | shell-head → vendor(vue+element-plus+vant 内联) → pc.html → shell-tail 拼装单文件；**禁止手改产物** |
| `npm run check` | 拼装一致性 + 13 段脚本语法（vm.Script）+ 三违标记/29 条节选断言 |
| `npm run test:browser` | smoke（导航/台账/登记/标准导入导出/引导/APP 链路/双端同步/包保/筛选面板/停班勾选/集团胶囊等） |
| `node tests/cascade.mjs` | 登记表单级联 hover 链 + APP van-cascader + 附件模拟生成 |
| `npm run test:sq` | 双全日 189 项（八步/计划状态机/三页签/导出/APP 点检签字/历史检查/角色权限/矿筛选相关） |
| `npm run publish:axhub` | 发布 pid 328（Token 在 macOS 钥匙串 axhub 服务，勿打印）；**惯例=每批改动测试全绿即 commit+publish，不等催** |

⚠️ serve 必须在跑（4181）；测试跑的是**构建产物**，改完 src 先 `npm run build`。

## 3. 代码地图（行号≈构建前 src/pc.html 7300+ 行；以锚点搜索为准）

| 区块 | 锚点 / 说明 |
|---|---|
| 通用工具+弹窗外壳契约 | 顶部 IIFE：`window.openModal(title,html,confirmText,handler,opts)`（opts 支持 single/hideConfirm/**cancelText/resetFn**——footer 左钮可改名+data-modal-reset 拦截不关闭，`window.__modalResetFn`）；`appPickSelect` 把 #modalBody 原生 select 镜像成只读框（`.sw-sel-mirror`，带箭头）点弹 vb.picker；`swPickDate`；`window.SW_MOCK_SHOT`（登记附件模拟生成 SVG 占位）；`window.swMediaView`（附件放大预览） |
| 三违数据层 `SWStore` | STD 29 条（昌兴制度节选，**条文不得杜撰**）/ RECORDS+RECORDS_HG / STUDIES（**已标 mine:'昌兴煤矿'**）/ DRAFTS / SRC_TYPES=**['矿自查','集团公司','监管部门']** / METHODS/STYPES/PROFS；`SWH.dashAgg`（APP 总览聚合，**读 window.SWAPP.ovm 做集团矿筛选**）；`SWH.rvList`（重复违规聚合，输出带 mine） |
| 三违业务层 IIFE | swapp 页面委托（swAppPage：`[data-swapp-ovm]` 必须在 `if(!b)return` **之前**判定）、swRender/SW_TPL（Vue 模板树，含 `SW_MINE_CHIPS` 集团矿胶囊）、openRegister（PC/APP 共用；**查处方式=输入框限10字**）、openStudyNew（APP 创建停岗培训；**待培训列表 .sq-pick-row 卡片化**、起止日期 vb.calendar 选区间）、openStudyNewDlg PC 版（el-table+span-method 合并+行点击勾选）、演示引导 swGuide（8 步） |
| 三违 PC Vue app | `#sw-pc-tpl` 挂 #main：五页面+弹窗；登记弹窗 `reg`（四组分组：基本信息/三违认定/考核信息/附件与备注；附件=qa-up-add 点击模拟生成、缩略卡点击 viewRegMedia 放大）；**详情=el-drawer**（记录详情/停岗培训 2 处在此 app）；完整分页器（total+sizes+jumper，size 在 led/stdF/stF/wnF）；台账操作列=详情|编辑(未开单)|开单|组织学习；级别管理=行内编辑态（lvDlg.draft+lvEdit/lvSave/lvDel）；`importStd` 支持 xlsx（readXlsxRows=zip 中央目录+DecompressionStream 零依赖解析）+CSV |
| 双全日模块 | `#sq-tpl` 挂 #sqApp（Options API）：总览（煤矿版含本月动态三页签；**集团版=各矿进度+集团待办+跨矿问题清单，无本月动态页签——既有设计**）/月度计划/检查表（地点检查表：**全部胶囊+参与检查开关 setCheckOn+生成并导出**）/检查标准（**左树 el-tree**：stdTreeData computed+stdTreeNodeClick）/三大清单/包保管理；页头统一集团矿筛选条（**store.sqMineF 挂 SQStore**，`sqMineOk(x)` helper 在模块层）；弹窗：计划详情/排查明细/制度附件/包保责任=**el-drawer**；引导 21 步（dlgEl/dlgBtn **已兼容 el-drawer**） |
| APP SQAPP | SQ_VUE_TPL 挂 #sqVueRoot（全部视图 Vue 化）；底部两 Tab（实测实量/问题汇总）+历史检查工作台入口；APP 身份门=**点模块入口再弹对应身份选择器**（shell-tail askAppRole('sw'|'sq')，三违=煤矿/集团、双全日=组长/组员/集团，取消不进入） |
| 基本信息模块（2026-12-01） | `src/pc.html` 顶部 IIFE：`window.BASEStore`（places/types/grouped/ui.page + addPlace/updPlace/delPlace/renameType/delType/subscribe/seedMap/listGrouped）；页面 = `#base-tpl` 挂 `#baseApp`（`#basePage`）；类型维护 addType/renameType/delType（**采面/掘进面/其他巷道 为内置类型，禁止改名删除**，fixedTypes 双层护栏）；平台使用情况读 `BASEStore.logs` + `userBase`（seed 20261201 确定性生成：每日按 45%~62% 活跃率抽不重复账号决定 DAU，再叠加重复登录，失败仅出现在重复登录中；面板口径固定按身份范围，不随列表筛选）；`qaBasePlaces.list()` 转调 `BASEStore.listGrouped()`；双全日 `PLACES=grouped`、`PLACE_TYPES=types`（响应式），`checks` 底数按 `SQ_PLACE_SEED`（=红果种子快照）生成并订阅 BASEStore 同步。**改地点主数据只能改 BASEStore，勿在消费端各自维护清单** |
| src/shell-tail.html | 顶部 7 tab 切换/角色胶囊/PC↔APP 切换（setMode）/提醒中心 #pcBell/**Vant 桥接层**（#vantHost + window.vb.picker/sheet/confirm/cascader/date/time/calendar + mountUploader）/**APP 外壳**（mountShell：工作台/我的/消息中心）/侧栏（SW_MENU 5 项 + SQ_NAV 4 组） |

## 4. 三违管理现状与口径（2026-11-26 定稿）

- **发现来源枚举（终稿）**：`矿自查 / 集团公司 / 监管部门`。**「双全日检查」「集团（公司）监管」「上级监管」均已废弃，勿再引入**；双全日「保存并转三违」预填来源=矿自查。
- **登记三违表单（PC el-dialog + APP openModal 双端同构）**：四组分组标题（基本信息/三违认定/考核信息/附件与备注，`.sw-form-grid .sw-dlg-title` 蓝竖条样式）；15 字段（**无帮教人**）；查处方式=**输入框限 10 字**（默认「现场查处」）；附件=**点击加号直接模拟生成图片/视频**（SW_MOCK_SHOT 交替占位，≤6图≤3视频，缩略卡点击放大）；考核金额输入左对齐。集团模式（代矿登记）同构+煤矿字段。
- **台账**：操作列=详情|编辑(未开单)|开单|组织学习（开单与组织学习共存）；集团视角无开单/编辑/组织学习/督办（**督办已移除**，仅浏览/导出）；条款编号列已从列表移除（详情/导出保留）；完整分页器（总数/条数/跳页）。
- **总览**：PC 5 指标卡 + 2 列 6 卡（发现来源/级别/专业/三违类型 4 环形图 + 预警榜/高频条款）；集团页头煤矿筛选（ovMine）。
- **标准页**：页头按钮=导出│导入│级别管理│新增条款（竖线分隔）；**导入支持 xlsx+csv**；级别管理=行内编辑态（编辑→名称+颜色草稿→保存/取消；删除护栏=有条款不可删）；编辑条款弹窗考核标准独立整行。
- **2026-12-04 二轮（六项改造）**：
  · 台账加「上报人」筛选（PC `led.reporter` + `reporterOpts` 数据归集；APP `SWAPP.led.reporter` + `LED_FGRPS` 的 reporter 组走 `store.reporters`——**业务层不能直接用数据层的 REPORTERS 常量，曾因此白屏**）。
  · 开单弹窗加「历史考核参考」表（`ticketHist`：同人 3 条 + 同条款 3 条已开单记录）、金额可编辑（`ticket.amount` 默认按档位/重复违规口径预置，`confirmTicket` 以输入值为准且不再重复乘系数）、「开单备注」（`ticket.note` → `r.ticketNote`，详情抽屉展示）。
  · PC 三违四页主操作/导出从页头右上角迁到表格上方左侧工具行 `.sw-table-bar`（左 `.sw-table-ops`、右 `el-pagination`，CSS 见 `.sw-table-bar` 段）；**双全日页头按钮未动**（sq 引导按 `.page-title button` 取按钮）。
  · APP 底部全局 5 tab（消息插在统计右侧）：`G_TABS` 增 messages，`renderBottom` 按 `swMyUnread()` 给 tab 塞 `badge`；「我的」页消息 cell 已移除，消息页去返回键；`swAppOpenMessages` 同步 `appTab='messages'`。
  · 停岗培训任务加 `batch`（种子按开始月份「YYYY-MM 第 1 批」，创建弹窗默认「当月 第 N 批」可改）；PC 列表加批次列 + 批次筛选，APP 卡片副行显示批次，详情加「过往学习批次」表（同人全部任务）。
  · 登记/上报提交后 `askRvAfterReg`（PC）/ `askRvApp`（APP）体检重复违规：命中待处置预警或同人有效记录 ≥2 → 确认后打开重复违规处置弹窗；**引导期间用 `window.__swGuideOn` 跳过**，否则第 2 步会卡在确认框。
  · 开单弹窗与停班详情抽屉加 `destroy-on-close`：内含历史表，不销毁会让 `.sw-pc .el-table__header` 等全局选择器命中多个（测试 strict mode 报错）。
- **角色三档（2026-12-04）**：`safety`=煤矿安监科（全流程）/ `worker`=煤矿普通职工（只读，仅 APP 上报）/ `group`=集团人员（只读 + 代矿登记）。
  · PC 侧：`localStorage['bonda-qa-flow'].pcRole`（旧值 `mine` 归一为 `safety`），`SWH.pcRole()/isDept()/isWorker()/canWrite()` 是唯一判定源；Vue setup 用 `store.ui.role`（'mine'|'worker'|'group'）派生 `isGroup/isWorker/canWrite` computed。角色切换走 `qa-role-switch` postMessage，回调里要同步 `renderSide()`（普通职工菜单少「三违总览」）并把停在总览的页面兜底跳到台账（`setPage`/`go` 都有拦截）。
  · APP 侧：`QA_APP_ROLE`（'mine'|'worker'|'group'）+ 响应式 `SW_APP_ROLE`；`appWorkerMode()`/`appReadOnly()`；`recOps` 对 worker 返回空（卡片无开单/组织学习）；停班创建 FAB、预警处置按 `appWorkerMode()` 隐藏；`renderAppBottom` 过滤「总览」子页签；`swAppEnter` 对 worker 默认落 ledger。
  · 写权双保险：模板层不渲染写按钮；`swPc.action()` 里 `WRITE_ACTS` 再拦一层（安监科放行全部、集团仅 `register-group`、普通职工全拦）；APP 的 document 委托用 `QA_APP_ROLE==='worker'` 拦 ticket/payreg/void/study-new/warn-ok 等（`register` 除外，那是上报）。
  · 已知既有失败（非本次引入，HEAD 版本同样失败）：`npm run test:sq` 的「状态样例按日期倒序置顶 / 重新生成后空态消失 / 重新生成后恢复进行中状态」3 项，与演示日期基准有关。
- **按批次批量打分（2026-12-05）**：`bs` reactive + `openBatchScore/bsLoad/bsSave`（PC 停班页）；只纳入 `batch===选中批次 && status==='学习中' && exam` 的任务，`rows` 带 `score/pass`，`el-input-number @change` 按 60 分自动写 `pass`，保存时逐条 push `scoreHistory{date:s.end}` 并置 `status`；动作 `data-sw="study-batch-score"` 已加入 `WRITE_ACTS`（只读身份拦截）。APP 端仍为单人登记，未做批量。
- **台账列结构（2026-12-04 精简，17:30 定稿）**：**固定 9 列**（考核日期/姓名/部门/考核依据·地点/级别·性质/金额/收缴/学习状态/操作），**列设置已移除**（不再有 `ledCols` 与 `bd.sw.ledgerCols` 缓存，残留键无需清理）；「发生时间/专业/考核人/职务」只在详情抽屉与导出 20 列出现，「上报人」只在筛选条使用。总览「最近登记」必须与台账同结构（硬约束：两处列一致），改列时两处一起改。新增「收缴」合并列口径 = `collectLabel/collectType`（作废 > 待开单 > 缴纳状态，副行 `payTime`）。导出仍是 20 列完整档案，不随列表精简。
- **台账「学习状态」列（2026-12-04）**：三个渲染点（台账表 / 总览最近登记 / APP 台账卡片）都取停岗培训任务状态，查找顺序**先 `record.studyId` 再 `record.recordId`**（一人一任务后同人全部记录只挂 studyId，只按 recordId 查会漏）；PC 用 `studyOf/studyStatus`，APP 用 `studyStateOf/studyChip`。台账「职务」列已移除（详情 / 导出 / 开单弹窗保留）。
- **停班学习**：PC 当事人/部门分列；组织学习（创建停岗培训任务）帮教人不预填、起止日期 PC daterange / APP **van-calendar 日历选区间**；卡片无「待考试」标签。**字段契约（2026-12-04 补）**：培训任务除 `reason` 外必须同步落 `lv`（违规级别）与 `code`（条款）——**列表已不显示「违规级别」（2026-12-04 起，PC 列与 APP 卡片胶囊同时移除，只留状态）**，但级别/事由筛选与导出仍靠这两个字段，缺一个就永远筛不出、导出空白；创建写入点共两处（PC `confirmStudyNew` / APP `openStudyNew`），改任一处都要保持同构。**创建口径（2026-12-04）**：勾选与建任务以人员为单位，一人一个任务——待培训记录按人聚合（PC `snPersons` / APP `allPersons`，取级别最高再按日期最新的记录为主记录落 `reason/lv/code`），该人全部待培训记录一并 `studyId=任务 id` 挂到同一任务；**列表仍逐条成行**（每条违规一行，条款/级别/登记日期逐行，勾选/姓名/部门/违规次数列用 `snSpan` 按人合并）。PC 勾选不用 `type="selection"`（行会被 rowspan 合并、行键重复），改用自定义 `el-checkbox`（仅组内首行 `first` 渲染）+ `snSel` 存人员键，`snRowCls` 整组高亮；分页按人切（`sn.size` 人/页）。不要再改回按记录建任务。
- **APP 台账**：搜索旁「筛选」按钮→底部抽屉面板（四维度 chips+左下「重置」）；集团各 tab 顶部煤矿胶囊（SWAPP.ovm，未选中=白底描边）；总览无「最近登记」。
- **导出**：三违考核台账 20 列 xlsx（矿名+年+月标题）、停班台账、重复违规台账、标准 xlsx。
- **演示引导**：登记步走 `window.swPc.fillDemoRegister()`（注意引导文案按钮名与实际按钮名细节）。

## 5. 双全日现状与口径（增量 2026-11-26）

- 既有 MVP 口径（八步工作法、计划状态机、检查表=子系统标准包+地点引用、APP 点检→汇总核查→横屏签字、历史检查、集团 6 菜单）见 AGENTS 与 `docs/双全日MVP方案-V0.1.md`，本轮未动。
- **集团矿筛选（新）**：页头统一筛选条 `store.sqMineF`（挂 SQStore reactive；`sqMineOk(x)` 在模块层），过滤 visiblePlans/placeRows/stdFiltered/clRows(设备·制度)/pkgRows/issRows/monthSanwei；**无 mine 字段的底数（检查表/标准/设备/制度/包保/地点）默认主库红果，选昌兴=真实空态**（数据主体=红果煤矿，昌兴为第三矿精简数据：mine:'昌兴煤矿' 的 plans/issues/sanwei/executions）。集团总览无本月动态页签（既有设计，跨矿问题清单+集团待办承担）。
- **地点检查表**：类型胶囊含「全部」；「参与检查」开关（checks.on，集团只读）控制生成导出；导出文件名 `双全日检查表-{类型}-{月份}.xlsx` 一地点一 sheet。
- **检查标准**：左树 el-tree（stdTreeData/stdTreeNodeClick）；无专项筛选（数据 sp 打标保留，预览/APP 标签仍显示）。
- **提醒中心**：#pcBell 聚合重复违规/双全日待办/包保提醒（10s 轮询）。
- **三大清单与包保（2026-11-26 二轮）**：系统清单术语改「主系统」（新增主系统；主/子系统表单无「层级」，新增子系统「所属主系统」为下拉）；设施设备「使用地点」改地点级联（四大类，值仍为地点字符串）、「责任人」改部门→人员级联；包保管理改树形控件（网格区域→巷道→设备，无分页；巷道按 subType 入三片区、设备按设施设备清单使用地点入巷道/地面场所；未落实节点可「落实包保」预填），巷道包保新增巷道长度/用途，新增包保表单按对象类型给字段。**列表形态 D1**：分组行（网格区域/巷道：浅底加粗+计数+新增巷道/新增设备）与数据行（仅设备）分离，取消「对象类型」列改名称副标题，空值「—」，`expand-row-keys` 受控展开 + 展开全部/收起全部，默认只展开网格区域，筛选自动展开。

## 6. 角色与数据权限

- 两档角色：`SWStore.ui.role` / `SQStore.ui.role`（'mine'|'group'），顶部胶囊 qa-role-switch 同步；APP 用 `window.QA_APP_ROLE`（**模块入口触发选择**：sw=mine/group、sq=leader/member/group；`window.applyAppRole` 供引导直设；取消=不进入）。
- 集团=双矿只读浏览+跨矿清单+代矿登记（三违 recordsHG 留痕 byGroup=集团代录、双全日代矿登记问题）；**三违台账集团督办已移除**。
- 数据加矿别：三违 RECORDS(昌兴)+RECORDS_HG(红果)、STUDIES(mine=昌兴)、双全日 plans/issues/sanwei/executions 带 mine（mineOf 默认红果）。

## 7. Mock 数据约定

1. 状态样例按流程顺序置顶（计划 12编制中/11进行中/10已总结；问题按日期倒序；三违台账待开单→未缴→代扣→已缴→已作废）。
2. 双全日三违 29 起/7900 元（第 5 组 PPT 口径）勿改条数；标准库 29 条=昌矿发〔2026〕39号节选（check 有断言），**红果标准未接入（筛选项 disabled）勿造假数据**。
3. 重生成演示走 `buildFlow()`；底数（checks/equip/rules/pkgs/standards/places）保留。
4. 登记附件=模拟生成（SW_MOCK_SHOT），无真实上传。
5. **停岗培训候选要有多档违规次数**（2026-12-04 用户要求）：`WORKERS` 里白志刚/陈立国是为分散记录新增的两人，候选人数分布=1/2/3/4 条都有（白志刚 2、陈立国 1、李长顺 2、冯建军 3、吴天佑/赵铁柱/张卫国/杨明礼/肖志远 4、郑安平 1），别改回「人人 4 条」。调整 add 的 `wi` 时注意昌兴重复违规口径（一般三违累计 ≥2 会多出预警，`rvList` 现有 4 条=赵铁柱/张卫国/杨明礼/肖志远，改动后须复跑 smoke）。

## 8. 坑位清单（全部真实踩过；接手前必读）

**Vue/Element 层**
- 新 Vue app 必须 `app.use(ElementPlus,{locale})` 再 mount；ElMessage/ElMessageBox 每个 IIFE 单独解构。
- **el-table 模板字符串 ref（如 ref="snTableRef"）必须进 setup return**——漏导出则 ref 恒 null（row-click 勾选曾静默失效）。
- row-click 勾选要排除 `event.target.closest('.el-checkbox')`（原生切换+row-click 再 toggle=双切换抵消）。
- el-table span-method 合并单元格内容**默认垂直居中**——多行合并需 `:cell-style="{verticalAlign:'top'}"`，否则首行看起来是空的。
- 详情页已改 el-drawer：关闭按钮是 `.el-drawer__close-btn`（≠dialog 的 headerbtn）；引导引擎 dlgEl/dlgBtn 已同时匹配 dialog/drawer。
- **el-tree 化替换自定义树时，旧机制（如 stdTreeOpen）的 methods 残留引用会让回跳函数抛 TypeError 且相关页签静默消失**——删机制必须 grep 全引用；el-tree 的数据（stdTreeData）放 computed（放 data 则初始化期 this.computedXxx 不可用直接崩）。
- PC 集团总览与 APP 总览的聚合有**两份实现**（PC dash computed / SWH.dashAgg）：新增统计维度两处都要加（只改一份=另一端卡片空白）。
- 模块层 helper 只能读 **SQStore**（如 sqMineOk 读 store.sqMineF）——把状态放 Vue data，helper 读不到恒空（曾致双全日集团矿筛选全空）。

**Vant 桥接层（shell-tail #vantHost，window.vb.*）**
- **van-action-sheet `close-on-click-action` 时序**：`update:show(false)` 同步先发、`select` 在 nextTick 才发——closeSheet(null) 的取消兜底必须延迟一拍，给 select 留 resolve 窗口（vb.sheet 已修，勿回退）。
- **模板事件回调内 this 不指向 setup 对象**（this.calFmt undefined）——跨方法复用提为桥接闭包普通函数。
- van-calendar poppable **无 update:show 之前的关层依赖**：确认后需 `@update:show` 同步关层，否则弹层常开、resolve 不落。
- 桥接注释 `/*` 漏 `*/` → 整段脚本静默失效（APP 弹层全挂），构建产物须分段 acorn/语法校验。
- 桌面鼠标拖 vant picker：mousedown→TouchEvent 合成适配已做（仅 .van-picker__columns）。
- APP 禁原生 select/date/time：select 走 appPickSelect 镜像、日期走 vb.date/vb.calendar；改完 `grep -n "<select\|type=\"date\"\|type=\"time\"" src/pc.html` 核对（PC el-* 不受限）。

**事件委托 / DOM 结构**
- **新 data-* 属性的委托分支必须放在 `if(!b)return` 之前**（closest('[data-swapp]') 不匹配 [data-swapp-ovm] 之类新属性——曾致集团矿胶囊点击无效）。
- **同一入口只能有一个委托源**：pc.html 曾残留第二份 sq 入口委托直接 enter()，绕过 shell-tail 身份门（模块静默进入）——收敛入口时 grep 两文件全部委托点。
- 模块入口进入前先 reset 再 enter（旧 tab 残留如 history 会让 enter 落错视图）。
- 弹窗滚动链铁律：`.van-popup→.modal-mask→.modal→.modal-body` 每层 flex column+min-height:0；改弹窗尺寸 CSS 后探针断言 scrollHeight>clientHeight 时 scrollTop 生效。
- 弹层打开期间隐藏演示 FAB（body:has(.el-overlay:not([style*="display: none"]))——抽屉在 .pc-body 堆叠上下文内，右下 footer 会被 FAB 挡住）。
- 改样式删根规则不叠覆盖层（卡短横线翻车教训）；未确认视觉时截图走查（如 vant item 是 flex 容器，text-align 无效须 align-items:flex-start）。

**基本信息/地点层（2026-12-01）**
- 地点清单只有一个真源 `BASEStore.places`：三违 `qaBasePlaces` 与双全日 `PLACES` 都是引用，**新增地点时不要再往消费端灌数据**（双全日检查表由订阅自动补行）。
- 双全日 `checks` 底数用 `SQ_PLACE_SEED`（红果快照）生成，**不要改回按 `PLACES` 遍历**——`PLACES` 已含昌兴地点，按它遍历会让地点检查表凭空多 10 行、sq 断言全崩。
- 侧栏三套（三违/双全日/基本信息）共用 `.qa-sw-side` 与 `sw-mode`：切模块必须成对 remove 另一侧，否则侧栏叠加。

**测试/探针层**
- 双 Vue 应用并存，断言限定作用域（`.sw-pc` / `#sqApp` / `#basePage` + `:visible`）；EP 隐藏 tab 的表格仍留 DOM。
- **跨月敏感**：双全日种子计划固定 2026-12/11/10、模拟记录按「当月-20」生成。系统日期走过 2026-11 后 `状态样例按日期倒序置顶`/`重新生成后空态消失`/`重新生成后恢复进行中状态` 三项在 HEAD 上同样失败（已在 12-01 用独立 HEAD 构建复现，非改动引入）。
- 表格加列/删列后，**td 索引断言全部要重对**（停班拆列后成绩列 nth(5)→nth(6)）。
- 测试点击模块入口后必须补选身份（入口→sheet→选角色→进入）。
- 点日历格用 `.van-calendar__day:visible` + last()（多月份渲染会匹配不可见格）。
- 动态创建的 file input 要挂 body（否则 Playwright filechooser 拦不到）。
- 引导类功能用「两种推进路径」e2e 截图走查；toast 2.4s 自动消失。

**引导引擎层**
- dlgEl/dlgBtn 已兼容 dialog+drawer（勿再单独按 .el-dialog 定位）。
- 模块入口触发身份后，引导用 `window.applyAppRole(role)` 直设身份（勿再依赖 sheet 面板）。

## 9. 迭代史速查（git log 详见提交信息）

- **11-24**：需求清单页（决策三态/编辑删除/新增自定义/编号交叉引用）。
- **11-25 集团沟通会四批**：批1 考核化术语+登记字段改造（5917e1f）→ 批2 集团写权限（代矿登记 SW-09/14、SQ-05 集团参与、C05 级联，5aef1fa）→ 批3 双全日交互（C04 就地转换/C07 实测值/SQ-02 包保三级/SQ-04 联动/C06 归属，a33e5d1）→ 批4 提醒中心（c2f83cb）。同日：集团找回全部菜单（903f917）。
- **11-25 Vant 全量重写**：V1a 控件层换真组件（1007ddd）→ V1b 级联/日期/上传（587dc29）→ W1 外壳 tabbar/grid/cell（4dd09c8）→ W2 三违 APP 组件树（c9de697）→ W3 吸底条+空态（faa75c2）→ W4 弹窗外壳 van-popup（320d9d8）→ 视觉规范整改（7e0572a）→ 用户反馈五项修复（d03d47b）→ 卡片横线/台账筛选 dropdown（b2c063a/9a90e72）→ 弹窗全屏与浮层脱离修复（765600a/1766240）→ SQAPP Vue 化批1/批2（ce831a9/95c63d8）→ 弹窗抖动与滚动链（9fa618b/72d0997）。
- **11-26 五批反馈修复**：42948d4（总览补卡/来源 3 枚举/登记分组无帮教人/组织学习/包保对象核心）→ 6247796（集团总览矿筛选/附件模拟生成/查处方式输入框/详情抽屉化 7 处/完整分页器/筛选框收窄/台账编辑+删条款编号列/级别管理行内编辑+xlsx 导入/APP 身份门/APP 总览删最近登记）→ d10dd0e（停班双端列表修复/APP 创建 FAB/warn 分隔线/台账筛选面板+按钮共存/集团矿胶囊）→ 651c9be（创建表单 UI 规范化/筛选面板重置/督办移除/标准页文案+矿筛选/停班拆列/起止日期合一/停班重复违规矿筛选/身份选择器左对齐）→ 395ab6a（warn 按钮右下/地点检查表参与检查开关/检查标准树形化+删专项/滚动条按需显示/停班卡删待考试/日历选区间/双全日集团矿筛选）。
- **12-01 基本信息·平台使用情况**：登录日志改名并加统计面板（今日活跃/今日登录/7 日日均/使用率 + 7 日柱状趋势 + 集团分矿表）；数据扩到近 30 天约 800 条、账号量对齐已开通账号数（46/32/18）。
- **12-04 三违 PRD 独立页**：侧栏「产品需求文档」入口由占位弹窗改为跳转独立全宽文档页 `#prdPage`（`src/pc.html` 的 `#prd-tpl` text/x-template，三违业务层 IIFE 挂载到 `.pc-body`，与 #main 互斥；返回按钮 / 左侧目录锚点导航；prdOpen 状态驱动侧栏高亮，setPage / swEnter / swExit 均复位）。正文为三违管理 PRD（当前 V1.2；章节：1 文档信息 / 2 产品定位 / **3 修订记录** / 4 角色权限 / 5 业务流程 / 6 PC 功能 6.1-6.5 / 7 APP 功能 7.1-7.2 / 8 数据口径 8.1-8.3 / 9 MVP 边界 / 10 验收）。**§3 修订记录**=面向研发/测试的变更摘要（已清空重开），只记功能增删、业务规则、流程状态、字段枚举、权限范围、导出格式；demo 缺陷修复与样式/文案/交互优化**不入表**（判断标准=研发是否需改代码、测试是否需改用例）。**§7.2 消息通知清单**=一期 5 类当事人消息（M01 考核单/M02 作废/M03 停岗/M04 补考/M05 复岗）+ 只读与去重规则 + 二期候选（M06~M10，需安监科接收身份）+ 明确不推（M11~M17）。**M01~M05 已在 demo 落地**：`shell-tail` 的 `swMessages()` 由 `SWStore.records/studies` 派生（本人 + 已开单/已作废/培训任务/成绩历史），`SW_MSG_READ` 记已读（内存），「去处理」经 `window.swAppOpenRec/swAppOpenStudy` 进台账或停班学习并弹详情；台账新增一条张卫国已作废样本（SW-20261108-002）供 M02 演示，昌兴台账 47 条 / 集团 72 条。旧 prd 弹窗与 reactive 已删；smoke 的 PRD 断言同步为跳转 + 锚点 + 返回 + §3 修订记录 + §7.2 清单。
- **12-01 基本信息·登录日志**：登录日志占位换为审计只读列表（8 列=序号/姓名/账号/部门/煤矿/IP/时间/结果 + 关键词/结果/时间范围筛选 + 集团煤矿筛选 + 导出 xlsx），smoke 增 4 项；结果枚举收敛为 成功·密码错误。
- **12-01 基本信息·地点清单**：顶栏「基本信息」由置灰改可点，侧栏=地点清单/登录日志；新增地点主数据层 BASEStore（红果 20 + 昌兴 10 地点，4 类型），三违登记发生地点与双全日地点选择全部改为只读引用，双全日检查表底数按变更订阅同步（本矿新增补行、删除同删、类型改名迁移）；集团视角增加煤矿筛选；smoke 增 12 项断言。
- **11-26 三大清单与包保**：系统清单改「主系统」术语并去「层级」字段、所属主系统下拉；设施设备使用地点/责任人改级联可搜索；包保管理改三级树形控件并按对象类型重排新增表单（巷道长度/用途）。

## 10. Git 与待办

- HEAD=本轮「基本信息·地点清单」提交，全部工作已 commit 并发布。工作区遗留（**与本项目代码无关，勿误提交**）：`package.json/package-lock.json` 的 acorn 依赖改动（check 用内置 vm.Script，不依赖 acorn）、未跟踪的 `docs/2026年10月…台账.xls` 与 `docs/双全日与三违管理/`（用户资料）。
- 已确认不做/后置（勿当缺陷）：专项标签为关键词自动打标；快照未冻结条目数据；三违整治页签只读（处置归三违模块）；检查表 Excel 导入解析未做（「导入 Excel」按钮为演示 toast，系统清单 CSV 与三违标准 xlsx/csv 导入可用）；隐患模块本体未建（转隐患=入口演示）；签字板为演示占位。
- APP 端「编号/姓名/地点搜索」为 Vant 标准全宽形态，用户曾圈注但未明确要求改，保持现状。

## 11. 接手动作（按序）

1. 读根目录 `AGENTS.md`（长期约定+APP 设计规范+界面文案口径）。
2. `npm run serve` + 打开线上地址，分别跑三违 8 步与双全日 21 步演示引导对照 §4/§5。
3. 四套验证全跑确认基线：`npm run check` / `npm run test:browser` / `node tests/cascade.mjs` 全绿；`npm run test:sq` 除 §8「跨月敏感」三项外全绿。
4. 需求迭代：先更新本文档与 AGENTS 口径再动代码；每批改动「构建→四套全绿→commit（中文提交信息）→publish:axhub」一气呵成。
5. 双全日新交互按「指示点开→模拟填写→讲字段→退出自动推进」惯例补演示步。

## 12. 关联文档

| 文档 | 内容 |
|---|---|
| `AGENTS.md` | 项目级长期约定（构建/验证/发布/口径/APP 设计规范/坑位索引） |
| `docs/双全日MVP方案-V0.1.md` / `docs/双全日产品功能说明.md` | 双全日方案与功能说明 |
| `docs/三违管理产品功能说明.md` | 三违管理功能说明（部分描述早于 11-26 改版，以本文档 §4 为准） |
| `docs/交接文档-HANDOFF.md` | 本文档 |
| `docs/双全日检查表/` | 50 份真实检查表（双全日种子来源） |
| `docs/调研/需求清单-集团沟通会.html` | 沟通会需求清单（21 条已全部落地） |
