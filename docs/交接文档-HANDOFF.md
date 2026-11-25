# 交接文档 · 邦达三违管理 + 双全日 Demo（bangda-sanwei-management）

> 交接日期：2026-11-19　|　上一手：三违管理多轮迭代（2026-11-13 独立项目起）+ 双全日 MVP 全量迭代（2026-11-18/19）
> 读者：接手的 agent。本文与根目录 `AGENTS.md` 互补：AGENTS 是**长期约定**，本文是**现状快照 + 代码地图 + 坑位清单 + 待办**。
> ⚠️ 本项目两大模块：**三违管理**（§2，已稳定多轮迭代，已 commit）与**双全日**（§3，本轮全量落地，**未 commit**）。两边都要看。

---

## 1. 一句话现状

- **三违管理**：PC 五页面 + APP 四子 tab，昌兴制度 29 条节选为标准库，台账/电子开单/缴纳/停班学习/重复违规引擎/处罚台账导出全部落地；多矿口径（昌兴/红果）为数据档案可切换。**已 commit 至 4dc650e**。
- **双全日**：按 55 号文八步工作法完成 **PC + APP 双端 MVP 全量落地**——检查表（子系统标准包 + 地点引用）→ 月度计划（状态机 + 快照）→ APP 逐项点检/签字 → 排查汇总 → 问题记录 → 预备会三处置 → 三违整治 → 监督督查 → 考核激励，含交互式引导 21 步、16 个真实导出入口、空态与模拟数据管理、系统清单可维护。**本轮改动尚未 commit**（§8）。

- 线上：http://jtb.boilyun.cn:61000/pro/5SKAVgdksOp/（Axhub pid 328）
- 本地：`npm run serve` → http://127.0.0.1:4181/
- 演示入口：三违=各页「▶ 模拟演示」（7 步）；双全日=切顶部「双全日」→ 右下角「▶ 双全日演示」（21 步交互式引导）

## 2. 命令与验证基线（每次改动后全绿才算完）

| 命令 | 内容 | 基线 |
|---|---|---|
| `npm run build` | shell-head → vendor(vue+EP 内联) → pc.html → shell-tail 拼装单文件；**禁止手改产物** | — |
| `npm run check` | 拼装一致性 + 12 段脚本语法 + 三违标记/29 条断言 | 通过 |
| `npm run test:browser` | 三违 smoke（tests/smoke.mjs） | 88 项 |
| `node tests/cascade.mjs` | 三违级联（el-cascader hover 多列 + 搜索建议 + APP sheet；保存链=逐列 hover 点选函数） | 25 项 |
| `npm run test:sq` | **双全日套件（tests/sq.mjs）** | **173 项** |
| `npm run publish:axhub` | 发布 pid 328（Token 在 macOS 钥匙串 axhub 服务，勿打印） | 打印线上 URL |

⚠️ serve 必须在跑（4181）；测试跑的是**构建产物**，改完 src 先 `npm run build`。

> **Vant 混合接入（2026-11-25 V1a）**：vendor 增 vant/lib/vant.min.js + index.css（+0.44MB，UMD 外部依赖全局 Vue）；桥接层在 shell-tail（`#vantHost` 挂 .phone + `window.vb.picker/sheet/confirm`）；已替换=Toast（van-toast）/身份选择（van-action-sheet）/台账筛选单选（van-picker）/提交检查结果与全部符合确认（van-dialog，测试锚点 .van-dialog__confirm）；V1b 待做=三违级联 sheet→van-cascader、日期 sheet→van-date-picker、其余简单确认、van-uploader。检查脚本段数 12→13。

> **移动端视觉规范整改（2026-11-25）**：①修 W1 组件化引入的底部 tab 挤压——`.app-bottom` 原 `display:grid;grid-template-columns:repeat(4,1fr)` 只含一个 van-tabbar，被挤到 1/4 宽；改 `.app-bottom` 仅作定位容器 + `.van-tabbar{position:absolute;inset:0}` ②建立 APP 设计令牌（见 AGENTS「移动端设计规范」）：页面 16px 边距 / 卡片 12px 圆角轻阴影 / 表单 44px 字段 / 组件统一 van-* / 元素字号 17-15-13-12.5 / 状态色一套 ③逐页整改：工作台（两区块合一 + 新增「本月概览」四宫格）、我的（cell 组间距 + 消息角标）、消息中心（卡片统一 + 头部返回键绝对定位使标题居中）、三违四子 tab（卡片 footer 合并金额与操作、预警日期改横排标签、chips 选中改主色、停班学习成绩改徽标）、双全日（离线条弱化、卡片去边框、进度条细化、预下载按钮主色描边、点检主按钮改品牌蓝）、不符合项弹窗（三按钮改两行等分）④**修 4 处颜色/布局不一致**：绿色 chip 选中态、绿色主按钮、表单透明边框、`.modal-foot` 三按钮错位换行 ⑤四套全绿（smoke 97/cascade 23/sq 189/check）。
> **Vant 全量重写 W1~W4（2026-11-25）**：W1 外壳层（van-tabbar 三态导航/van-grid 工作台/van-cell 我的+消息中心，SHELL reactive 驱动 barItems）；W2 三违 APP 四子 tab 模板树化（SW_TPL + swSetup，reactive 自动刷新不再整页重绘；**替换区间时误删 6 个依赖函数需从 git 补回**：appGroupMode/appRecs/recOps/swLedgerRows/draftMiss/swDraftCard/openDraftSheet/draftDel）；W3 双全日吸底条 van-action-bar（dockInfo 数据化；**van-action-bar 默认 fixed 会被 tabbar 遮挡，需在 #sqDock 内改 static**）+ 15 处空态 van-empty；W4 弹窗外壳 van-popup（保留 #modalMask/#modalBody/#modalConfirm 锚点）。**W4 四个坑**：①`:lazy-render="false"` 必需，否则 #modalBody 首次 show 前不存在、openModal 取不到容器 ②`#modalMask` 不能用 `display:contents`（popup 高度塌陷为 0）③**不能手工 appendChild 搬迁 #modalMask 到 .phone**（原 setMode 里的 DOM 迁移逻辑会劫持 Vue 托管节点 → popup 内只剩 `<!---->`）——APP 定位改用 `teleport='.phone'` 且仅由 setMode 切换 ④openModal 里只改 `__modalCtl.pos` 不改 `tel`（改 teleport 会重建 DOM 丢 innerHTML）。**未做**：双全日 SQAPP 的 9 个状态机视图（task/check/record/review/wait/result/history 等）仍为字符串渲染（sq.mjs 189 项断言密集依赖其 DOM，完整 Vue 化需独立一轮重写测试）。
> **Vant V1b（2026-11-25）**：桥接 API 扩 `vb.cascader`（van-cascader：树映射+value 回显展开+finish 关闭；无搜索——移动端级联搜索口径暂缺，自定义 sheet 兜底保留）/`vb.date`（van-date-picker）/`vb.mountUploader`（van-uploader 挂进 openModal 表单容器，MEDIA 桥接、先 unmount 旧实例）；级联/日期/上传全部切换，其余简单确认（提交核查结果/删除不符合项/删除草稿）换 vb.confirm；**shell-tail 消息中心漏网「处罚通知单」文案补清扫**（批1 只扫了 pc.html 的教训：术语清扫必须按文件全量 grep 而非按模块段）；测试=cascade APP 段重写（van-cascader 定位：**只点 `.van-cascader__options` 最后一组**——旧面板选项留 DOM 但移出可视区，点击会被 app-wrap 拦截；关闭动画 300ms 断言需 sleep≥650）+ sq review 确认锚点换 van-dialog；四套全绿（smoke 97 / cascade 23 / sq 189 / check）。**坑**：shell-tail 桥接注释 `/*...` 漏 `*/` 时整段脚本静默失效（APP 弹层全挂），语法检查必须按构建产物段全量 acorn 校验。

## 3. 代码地图（src/pc.html ≈ 5900 行，分两大段）

### 3.1 三违管理（2–3151 行）

| 行号（约） | 区块 | 说明 |
|---|---|---|
| 2–252 | 通用工具 | toast（2.4s 自动消）/ openModal（APP 模式自动抽屉化 + appModalInit 接管原生控件）/ 地点 mock；**APP 弹层宿主 bdLayerHost 挂 .phone**（壳内 fixed 定位基准） |
| 253–399 | 三违 APP 样式 | swapp 卡片/指标/筛选/草稿 sheet 等移动端样式 |
| 400–763 | **三违数据层** | `STD` 29 条（昌兴制度原文，HX红线/TB特别严重/YZ严重/YB一般 四级，`std` 字段=考核标准原文）+ `AMT_BY_LV`（档位金额，仅 mock 记录用）+ `ASSESS_BY_LV`（制度第九条考核标准原文表）→ `window.SWStore`（records 46 / studies / levels（可自定义级别+颜色 lmeta）/ `rv` 多矿档案 / drafts）→ `window.SWH` 助手（**downloadXlsx 手写最小 OOXML，双全日导出也复用**） |
| 764–2074 | 三违业务层 IIFE | 侧栏 `SW_MENU`(5) / setPage 路由 / 动作委托（APP→原生弹窗 / PC→`swPc.action`）/ **三违 APP 端**（swapp 四子 tab：总览/台账/停班学习/重复违规 + 草稿箱底部弹层 + 级联 sheet）/ 三违演示引导（`swGuide` 系，7 步全手动） |
| 2075–3151 | 三违 PC Vue app | `#sw-pc-tpl` 挂 `#main`——五页面（总览 / 台账[收缴指标+上报人+导出处罚台账 xlsx] / 三违标准 / 停班学习 / 重复违规）+ 弹窗全家桶（登记/详情/开单/缴纳/级别/批量停班…） |

### 3.2 双全日（3370 行–文件尾）

| 行号（约） | 区块 | 说明 |
|---|---|---|
| 3370–3555 | `sq-style` 样式 | 双全日全部 CSS（侧栏分组 `.sq-nav-*`、工作台 `.sq-wb-*`、APP 点检 `.sq-item/.sq-mv`、吸底条 `.sq-dock`、引导 `.sq-gtip` 等） |
| 3556–4585 | `#sq-tpl` x-template | PC 页模板 + 全部 el-dialog（计划详情 `planDetail`、预备会、系统维护 `sysDlg`、督查 `supDlg`、补录等） |
| 4586–4691 | 种子数据 | `SQ_SYS_SEED`(15 大系统/73 子系统) `SQ_STD_SEED`(848 条执行标准，含 sp 专项标) `SQ_PLACE_SEED` `SQ_PLACE_ASSETS`(20 地点资产) —— **构建时注入的常量**（生成脚本未入库，重造需重写解析） |
| 4692–4952 | 数据层 | `SQ_STEPS`(八步页组) → 动态查询（allSubs/subName/stdBySub/buildItems **读种子数组**，与 ST.systems/standards 同引用）→ `downloadDoc/escDoc/tblDoc`（Word 生成）→ `buildFlow()`（可重入流程种子：plans/executions/issues/meetings/sanwei/supervisions；**CUR_PLAN 在函数内**）→ `window.SQStore`(Vue reactive) → PC Vue app（computed/methods，挂 `#sqApp`） |
| 6026–6767 | APP IIFE | SQAPP 状态机（task/check/record/mine）+ render 视图 + 吸底 `#sqDock`（`dockHtml/renderDock`）+ 问题汇总（分类/检查组筛选/转隐患/草稿箱）+ 不符合底部弹窗 + 手写签字 canvas + 事件委托（data-sqapp*，挂 document 级） |
| 6768–文件尾 | 演示引导 | 21 步 STEPS + 引擎（wait 轮询自动推进 / fill 模拟填写 / target 支持函数）+ dlgEl/fieldInput/dlgBtn/pageBtnTxt/rowBtn 助手 |

### 3.3 src/shell-tail.html（约 375 行）

- 顶部 7 tab（三违管理 / 双全日可切，其余禁用占位）；`switchTab` 分流 + `setMode('pc'/'app')`。
- 三违侧栏 `SW_MENU`(5：总览/台账/标准/停班学习/重复违规)。
- 双全日侧栏 `SQ_NAV`（层级+折叠，`:88`；单页分组作一级项）、`renderSqSide`（`:109`）、`window.sqRenderSide` / `window.qaSetMode`（`:148`，跨模块切页/切端用）。**二级菜单不带 icon**（只有一级分组/单页项有图标），子项 `padding-left:41px` 与一级文字对齐。
- APP 工作台 + 底部导航：三违 `SW_TABS` 四子 tab / 双全日 `SQ_TABS` 两 Tab（实测实量/问题汇总），`renderAppBottom(mode)` 按 'sanwei'/'sq'/默认分流；双全日用 `sw-two` 两列（修复此前复用三列导致的 Tab 偏移）；**setMode('app') 会调 swApp.reset() 与 sqApp.reset()**。

### 3.4 双端数据共享与外部引用

- 三违两端共用 `window.SWStore`；双全日两端共用 `window.SQStore`（同一模块内 PC 写 APP 立即可见）。跨模块仅经跳转（双全日⑥三违整治 → 三违管理登记）。
- 双全日地点清单读质量标准化 `localStorage['bonda-base-places']`（同源部署自动共享；缺失回退内置 20 地点）。
- 双全日导出复用三违的 `SWH.downloadXlsx(name,title,header,rows,widths)`（单表）；「批量生成检查表」走 `SWH.downloadXlsxSheets(name,sheets)`——一个地点一张工作表（sheet 名=地点，自动去重/截断），与单表共用 `sheetXml()` 样式；Word 走双全日自己的 `downloadDoc`（HTML 打包 .doc）。

## 4. 三违管理现状与口径（2026-11-24 集团沟通会考核化修订）

- **⚠️ 集团沟通会口径（2026-11-24 落地，需求清单 docs/调研/需求清单-集团沟通会.html）**：全端术语「处罚→考核」零残留（考核金额/三违考核台账/考核通知单/考核人/考核依据/考核款）；登记字段重做为 16 项——新增 专业（通防/机运/采掘/地测/调度/安全管理，必填，PROF_BY_TEAM 按队自动归类）、三违类型（违章指挥/违章作业/违反劳动纪律）、查处方式（现场/视频/录音/电话查处）、帮教人（选填）；「点班」改「发生时间」（PC el-time-picker HH:mm / APP 原生 time，「考核日期」前置；mock 早/中/夜班→08:00/00:00/04:00）；发现途径拆两级=发现来源（矿自查/集团（公司）监管/上级监管/双全日检查）+查处方式（视频倒查归矿自查=视频查处）；「处罚类别」改「三违性质」（枚举不变）；导出改名「三违考核台账」20 列（标题=矿名+年+月+三违考核台账，新增 考核人职务/部门、最新考试成绩、考试合格——后两者联动停岗培训任务 studyOf()）；台账筛选加 专业/发现来源/查处方式；总览加 专业分布 饼图（APP 同）；停班学习「帮教人」下拉→输入框（PC+APP）。
- **页面**：PC=总览 / 台账（收缴指标+上报人+导出考核台账）/ 三违标准（29 条+级别管理+考核标准+导出 xlsx/导入 CSV，**无「范围」字段**，考核依据级联=级别→三违性质→条款）/ 停班学习（导出台账）/ 重复违规（导出台账）；**所有 PC 列表页分页在表格上方**；APP=总览 / 三违台账 / 停班学习 / 重复违规（登录即职工张卫国视角，上报人=本人）。
- **级别口径**：四级=一般/严重/特别严重/红线（HX-05「一般违章两次以上」本身是红线条款）；金额不回填（制度第九条按级别给考核标准区间，`ASSESS_BY_LV` 为原文）。
- **台账**：46 条 mock（字段含 time 发生时间/prof 专业/stype 三违类型/source 发现来源/method 查处方式/coach 帮教人——有停班任务的记录回填该任务帮教人），状态样例=待开单→未缴→代扣→已缴→已作废（**无逾期状态**，2026-11-18 移除）；考核人/上报人/发生时间/开票情况分列；缴纳登记限煤矿管理员角色；APP 不透出缴纳入口（职工视角）。
- **重复违规引擎**：`SWH.rvList` 从台账实时聚合（**按人聚合，codes[] 列出违反条款，可同可不同**，30 天窗口），`RV_PROFILES` 多矿口径档案——昌兴=一般三违累计≥2→HX-05 顶格+解除劳动合同；红果=同条款再犯加倍（×2）；列表「违反条款」列+「处置时间/处置措施」分列，处置留痕键=人|窗口月 {status,at,act}。换矿=改 `store.rv.cur` 一条数据。开单弹窗联动提示并自动加重。
- **停班学习**：昌兴口径=停岗培训（一般 3 天/严重 7 天，停岗无工资）；签到已移除；双按钮=「不合格，继续学习」（红）/「合格，确认复岗」（绿），成绩记 scoreHistory 时间轴；批量创建按违规逐条分行（span-method 合并单元格）。
- **导出**：唯一入口=三违考核台账 xlsx（手写 OOXML，矿方模板扩列至 20 列，标题=矿名+年+月+三违考核台账，随筛选月份联动；集团端按煤矿筛选联动矿名）。
- **三违演示引导（2026-11-20 重排为 8 步）**：总览态势 → 登记（上报人带入+考核标准回显+手填金额）→ 开单（重复违规核实提示）→ 缴纳 → 导出处罚台账（manual 讲解）→ 重复违规预警（确认后开单自动加重）→ 三违标准维护（级别/导入导出）→ 完成（APP 职工视角说明）。登记步仍走 `window.__swRegFillDemo` 钩子。
- 详细迭代史（含每条坑位）在 git log 4dc650e 及之前 + 项目 memory（若可读）。

## 5. 双全日现状与口径（本轮落地，部分为演示态）

- **检查表模型**：子系统标准包 + 地点关联（1+N）。复制到同类型=覆盖式批量替换（`copyCheck` 走 ElMessageBox 二次确认，文案含影响地点数/子系统数/生效时点）。地点引用质标「地点清单」（localStorage bonda-base-places，缺失回退内置）；单地点默认按检查内容抽代表项上限 80，可切全量。专项标签（《瓦斯现场管理指南》《密闭施工指南》）按条文关键词自动打标。
- **清单梳理信息架构（2026-11-19 两轮调整）**：菜单三项=地点检查表（page key 仍为「检查表」，侧栏 label 用 SQ_NAV 子项第三元素）／检查标准／三大清单。地点检查表=单页地点列表，配置弹窗按**主系统 → 子系统 → 检查内容 → 执行标准**四级展开（系统行三态复选、按类型推荐、未配置自动带入、已选数与预计条目实时统计），子系统「查看标准」就地看检查内容与条文；预览按纸质口径补主系统列 + 符合要求打√/现状描述/检查人/备注，主系统与子系统用 `span-method` 纵向合并且 `cell-style` 顶对齐。检查标准=左树右表，选中系统显示首席专家，树底部「系统与专家维护」跳三大清单；系统清单每行「查看标准」反向跳回（`openStdOfSys/openStdOfSub` 设 stdF 后 `go('检查标准')`）。批量导出走 `downloadXlsxSheets`（每地点一 sheet）。
- **问题隐患登记不强制关联三大清单**（现场先记、预备会对应条款）；来源=现场不符合/手工登记/监管督查。
- **预备会（口径变更 2026-11-19 晚）**：预备会为**线下会议，页面已移除**（原三处置=保留定级/转五定/删除留痕+清单修改建议+奖励名单+包保更新，随「系统优化」菜单整组下线）；评定结果现仅以问题隐患页状态体现，卡片/引导只做工作说明。
- **⑤系统优化 / ⑧考核激励 = 线下步骤（2026-11-19 晚，用户三项口径）**：①八步工作台卡片**不显示状态**（已完成/进行中/有卡点无法从系统获取，状态配色一并移除，`.sq-wb-card` 删 done/doing/warn）；②「系统优化」菜单及子菜单（预备会记录/版本记录）整体移除，「考核与总结」菜单移除——对应页面模板、el-dialog（meetDlg/meetViewDlg）、方法（publishVersion/meetAdd/meetSave/meetView/meetDel/exportMeetingDoc/exportAssess/exportReport）与 computed（assessGroups/assess/changeCount/meetIssueOpts/spStats）、versions 种子与 store 键全部删除（删前已 grep 消费点）；⑤⑧卡片改**静态工作说明**（预备会/总结会线下口径）不跳转；③完成总结前置校验从 5 项减为 3 项（地点完成/全签字/无待评定——预备会记录与总结报告两项校验随页面移除）；④引导删预备会两步与⑧步骤，⑥讲解步补一句线下说明；⑤导出 16→8 个入口（考核汇总表/总结分析报告/PPT 数据包/归档资料清单/会议纪要/检查安排表/实施方案随页面与详情改版下线，`downloadDoc/escDoc/tblDoc` 助手一并删除）。
- **步骤横幅移除 + 侧栏二改 + 计划详情重构（2026-11-20，用户三项）（2026-11-20，用户三项）**：①`.sq-stepbar` 横幅（第 N/8 步、上一步/下一步）与 `SQ_STEPS/sqStepOf/pageStep/stepGo` 全部删除；②侧栏=总览 → **月度计划（一级菜单）** → 清单梳理组（地点检查表/检查标准/三大清单）→ 包保管理（原责任包保组解散为单页）→ 排查汇总 → 问题隐患 → 三违整治 → 监督督查（data-sq-menu 仍 10 项，`.sq-nav-group` 2→1）；③月度计划页头「复制上月计划」按钮删除（列表行内「复制」+ 空态「复制上月生成」保留），列表「快照」列删除；④计划详情重构：指标 8→5（去预备会/奖励/三违起数卡），原「检查组与路线」表+「检查路线（按顺序）」块合并为**检查组与检查地点归纳表**（组长/组员/地点数/按顺序地点），新增**实测实量·不符合项**（executions result=不符合，种子 NC 带 photos 1–2）、**登记问题**、**三违**（sanwei 按月过滤，SW-01/02 种子带 media）三张明细清单，均带**附件列**→ `attDlg` 弹窗（append-to-body）预览（占位图 openModal hideConfirm）/ 下载（演示 toast）；footer 删「导出检查安排表/导出实施方案」按钮；归档信息去「报告生成」、加「归档状态：已归档」。
- **实测实量页签去重（2026-11-20，用户截图）**：删按地点汇总表（sumRows/状态筛选/openSummary 旧入口），页签直接展示不符合条目（ncRows=dynNc+组/关键词筛选，列=日期/检查组/地点/执行标准/现状描述/检查人/附件/查看明细）；「查看明细」改 openNcDetail（按 execution 行取 group/type/place，地点明细弹窗与转问题链路不变）；导出改「双全日实测不符清单.xlsx」；地点完整进度只在上方检查组进度表。
- **总览检查组进度表（2026-11-20）**：加「组员」列（groupProgress computed 带 members），全列 min-width 拉通卡片宽度（不再右侧留白）；八步卡片：责任包保去快照版本号、隐患整改改「n 条待评定」。
- **双全日演示引导 21 步重排（2026-11-20）**：desc 全部对齐现状（六指标卡/组员列/实测页签直展不符条目/三违页签只读/删⑦督查提法）；新增 2 步=「③ 组长汇总核查（讲解）」（tab task，讲编辑/删除+横屏签字）与「APP 历史检查」（**引擎新支持 `home:true`：setMode('app')+pickAppRole 关身份面板但不 enter 二级页，appGoHome 留在外壳工作台**，target=[data-sqapp-history]）。
- **检查组字段口径（2026-11-19 定稿）**：组配置只留 组长+组员+检查路线（+自动编号组名）。记录员/工具携带员/防爆手机/监管跟组已删除：闭环不依赖（发布/收口校验、APP 任务与签字均不读），且矿方 105 号实施方案的 8 个检查组原文只有「组长+成员+检查路线」，防爆手机仅在正文泛述；监管跟组与「监督督查」登记的督查单位/参加组重复。检查安排表导出改为 5 列、实施方案 Word 检查组表 4 列。
- **月度计划状态机**：编制中→(发布，锁快照+校验地点已配表)→进行中→(完成总结，5 项前置校验)→已总结（只读）；复制计划默认名称=`planAutoName`（红果煤矿+YYYY年 MM 月双全日检查计划，`MINE_NAME` 常量）；**节点日期字段已整体移除**（2026-11-19 三轮定稿：手填→自动排定→预填可改→最终移除。依据=矿方真实 10 月方案排查窗口为 20–23 且另有「每月 25 日至次月 24 日」全员周期，节奏由矿方每月在实施方案里定，系统不代判也不登记）：表单只剩月份（名称自动 `planAutoName`）+ 检查组；计划对象无 dPrep/dKick/dStart/dEnd/dMeeting/dSum；列表/详情/总览卡的日期展示全部删掉；实施方案 Word 去掉「节点安排」章节（后续章节重新编号）；种子排查/督查日期改用 `buildFlow` 内 `MOCK_DAY`；APP「我的」消息改为「按矿当月安排」。闭环不受影响：发布校验查地点配表、完成总结前置校验、APP 点检/签字、预备会/督查/考核均不读节点日期。详情含 5 项指标、检查组归纳表、实测不符/登记问题/三违三清单（附件预览）、归档信息（**资产底数模块已移除**，SQ_PLACE_ASSETS 种子删除）。
- **汇总核查编辑/删除 + 横屏签字（2026-11-19 追加）**：汇总核查页组长（phase=review）可对不符合项「编辑」（现状描述+整改建议，同步关联 issue）与「删除」（二次确认，删除=该项按「符合」计并移除关联问题记录，进度不回退）；签字改为**横屏签字板**（`.sq-sign-page` 整层 rotate(90deg) 铺满手机壳，布局宽=壳高，画布坐标按旋转逆映射；现场签字与组长签字共用 `openSignPad`）——参考质量标准化 APP 实现。
- **APP 点检与提交闭环（2026-11-19 改版，参考质量标准化 APP）**：底部两 Tab（任务/记录，我的已移除）；地点检查页只保留「离线保存」；地点级「模拟符合」（演示用整点通过）。全部地点保存后任务页出现「提交检查结果」→ 二次确认 → 上传进度模态 → 组员状态「已提交·待组长汇总」；**组长**提交后进入「汇总核查」（本组不符合项 + 电子签字 + 确认提交核查结果，未签字拦截）→ 「待汇总」（8 组进度，全部完成后可看）→ 「检查结果」（按组/按人/问题清单，hero 指标）。APP 角色三档：煤矿端检查组长/检查组员/集团管理员（`QA_APP_ROLE=leader|member|group`，切角色重置流程）。PC 月度计划详情新增「问题清单」表（编号/日期/组/地点/描述/来源/定级/状态）。**实测值录入已移除**（2026-11-19：50 份纸质模板表头为 主系统/子系统/检查内容/执行标准/符合要求打√/现状描述及存在问题/检查人/备注，无实测值列，且地点检查表/标准库无维护入口）——同步删除 APP 输入框与 `setResult` 的 val、PC 排查汇总「实测值已录」指标卡与明细列、总结报告/PPT 数据包的实测值统计、执行记录种子 val；「实测排查」八步名与条目「判定方式=实测」标签保留（只作现场提示，不再强制录值）。
- **APP 双全日 Tab 与问题汇总改版（2026-11-19 晚）**：①底部 Tab 改「实测实量 / 问题汇总」，`app-bottom.sw-two` 两列修复偏移；②实测实量页「提交检查结果」移入 `.phone` 内绝对定位吸底条 `#sqDock`（`renderDock()`，bottom:72px；未保存完显示 X/Y 地点进度并禁用），删除按钮下方说明文字；③问题汇总页去掉顶部指标卡与「我的最近提交」，改为「全部/不符合项/登记问题」分类 chips + 检查组下拉（默认本组/可全部/可单组）+ 共用草稿箱；每张登记问题卡可「转隐患」——表单复用隐患排查模块（等级/描述/建议/责任人/期限），确认后 `transferred=true,status=已评定,disposition=转五定`；④草稿箱复用 `SWStore.drafts`：问题草稿 `kind:'issue'`，与三违草稿同箱展示；登记问题表单底部加「保存草稿」，三违草稿从草稿箱点补充走 `window.SW_DRAFT_OPEN`（`openRegister`）；⑤删除 APP「登记隐患」空壳按钮（原仅 toast）及 handler；⑥`tests/sq.mjs` 增加分类/草稿/转隐患断言。**注**：草稿箱初始含 2 条三违种子草稿，是共享数据而非本页产生。
- **三违整治（2026-11-20 只读化定稿）**：总览「本月动态 → 三违（双全日来源）」页签=纯只读汇总视图（29 起/7900 元对齐第 5 组 PPT）——「处置」按钮与 swDispose 已删（假闭环），操作列只剩「去三违模块」跳转；页签/指标标注「双全日来源」口径；登记/开单/缴纳/停班全部归三违管理模块（反三违=25 号–次月 24 号全月日常动作，双全日那 4 天只是来源之一，依据矿方 10 月实施方案）。
- **系统清单可维护**：新增大系统/子系统、编辑、删除护栏（被引用禁删）、导出 xlsx、CSV 导入；数据来源=50 份检查表解析初始化（页面有说明 note）。系统清单支持按系统/子系统/专家搜索（`sysRows` 不改原树）；设施设备按使用地点 + 关键词筛选（`clF.place`）；制度清单支持附件（`ruleDlg.form.files`、列表「N 个」→ 附件弹窗、`dlFile` 演示期提示无原文，本会话上传的文件可真实下载）。

### 5.1 集团沟通会批3落地（2026-11-24 双全日交互）

- **SQ-C04**：APP「登记不符合项」弹窗（openIssueFor）抽出 saveNcIssue()，footer 注入「保存并转隐患」（建 issue→openTransferIssue）/「保存并转三违」（SW_DRAFT_OPEN 预填 place+source=双全日检查+method=现场查处）；dockHtml record 分支已删（dock 隐藏）；openModal 通用清理 .sw-extra-btn。
- **SQ-C07**：data-sqapp-set「符合」→openOkFor()：标准文本含数字（正则 \d）→弹「实测实量值」表单（现状描述预填标准原文 blankNum 把数字挖空 ____，含 ____ 拦截保存），execution.val 存实测值；无数字直接符合；confirmSub/confirmPlace「模拟符合」批量捷径保持直通（演示辅助）。
- **SQ-02**：pkgs seed 后处理挂 subType（采面/掘进面/其他巷道）+patrolPlan=2+patrolDone（1301采面=1）；pkgDlg 巷道类别 radio+巡查次数 input-number（采面/掘进面显示）；列表「本月巡查」列+行内「巡查登记」+1（pkgPatrol）；导出划分表 11 列。
- **SQ-04**：issDlg 加 pkgLink computed（地点↔equip.place↔pkg 设备 + 巷道 target 包含匹配）显示包保设备/包保人；issSave 存 pkgOwner/pkgLane。
- **SQ-C06**：rules 种子加 scope（55号/171号=公司制度，其余煤矿制度）；三大清单制度 tab 归属 radio（全部/公司制度/煤矿制度）+归属列+表单 radio 必选；clRows 过滤用 self。

### 5.2 集团沟通会批4落地（2026-11-24 提醒中心 CM-07）

- 顶栏铃铛（shell-head `#pcBell` 标记与样式 + shell-tail 行为）：collectReminders() 聚合 ①重复违规预警（SWH.rvList status=待处置，前 3 条）②双全日待办（2026-11 计划 编制中/进行中+stat.done<total）③包保提醒（SQ.issues pkgOwner/pkgLane 按人聚合前 2）；角标=条数（>9 显示 9+），10s 轮询+打开时刷新，实时聚合不存已读。
- 点条目跳转：click `.pc-tab[data-tab]` 切模块（switchTab 有 curTab 幂等守卫）→ 延时 90ms 设 `SWStore/SQStore.ui.page` 并重绘对应侧栏（三违=qaEnterSanwei / 双全日=sqRenderSide）。**坑**：两侧栏 UL 同用 `.qa-sw-side-nav` 类，跨模块跳转时只重绘目标侧栏，勿无脑双调（曾致侧栏双挂、smoke 侧栏断言 strict violation）。
- 重复隐患提醒属隐患排查模块（YH 域），不在本 Demo；APP 端提醒由三违总览预警卡与双全日集团待办承担。

### 5.4 集团端找回双全日菜单（2026-11-25，用户反馈「包保管理/三大清单弄没了」）

- 根因非本轮回归：2026-11-19 旧口径「集团端隐藏矿级作业页」（shell-tail `SQ_GROUP_HIDE=['检查表','三大清单','包保管理']`）在集团角色下过滤菜单；批2 开了集团写权限后该口径过时，用户在集团角色截图发现菜单缺失。
- 修复：删 `SQ_GROUP_HIDE` 及 renderSqSide 两处过滤（集团菜单 3→6 项）；地点检查表/三大清单/包保管理页面的矿级维护按钮补 `v-if="!isGroup"`（批量生成检查表、配置/复制到同类型、系统清单新增子系统/编辑/删除、设备/制度新增导入与行内编辑删除、新增包保、包保行内编辑删除与巡查登记——巡查登记批3 已带守卫），导出类按钮保留（浏览用途）。
- 教训：**给角色加能力时要回头审其配套的隐藏/只读收敛是否仍然成立**；「菜单消失」类反馈先分清是回归还是旧设计口径。

## 5.5 角色与数据权限（2026-11-19 落地）

**两档角色**（顶部胶囊 / APP 进入身份）：煤矿管理员（默认，本矿）、集团管理员（所辖红果+昌兴两矿）。

| 模块 | 煤矿管理员 | 集团管理员 |
|---|---|---|
| 三违 | 登记/开单/缴纳/停班/标准维护/导出（本矿 46 条） | 跨矿台账（56 条，含矿列+矿筛选）、标准/停班/预警只读、台账与预警可「督办」留痕；**代矿登记（SW-09：先选煤矿→按该矿条款开考核单，红果入 recordsHG 留痕 byGroup=集团代录，与矿端重复考核以集团为准）**、导出；仍隐藏矿端开单/缴纳/学习/处置 |
| 双全日 | 6 项菜单：总览（含本月动态三页签）/月度计划/清单梳理组(3)/包保管理；⑤⑦⑧为线下或外部步骤无页面 | **6 项菜单全量可见（2026-11-25 用户拍板找回，SQ_GROUP_HIDE 已删）**：集团总览（两矿进度+待办+跨矿问题督办+代矿登记问题）、地点检查表/三大清单/包保管理（**只读浏览**——批量生成/配置/复制/新增/导入/行内编辑删除均 isGroup 收敛，导出保留）、检查标准（只读）、月度计划（检查组=组长/组员 el-cascader，一级=红果煤矿/集团公司 GROUP_PEOPLE 五人，可参与矿端检查） |
| APP | 三违=职工上报/台账/停班/重复违规；双全日=任务/点检/签字/记录 | 三违=两矿汇总+台账只读+**代矿登记（SW-14：总览/台账 FAB「代矿登记」，openRegister(groupMode) 含煤矿选择与登记人=集团管理员）**；双全日=各矿进度/问题（无点检）；模块头有角色胶囊可重选 |

**实现要点**
- 角色状态：`SWStore.ui.role` / `SQStore.ui.role`（'mine'|'group'），由顶部胶囊 `qa-role-switch` 消息同步；APP 用 `window.QA_APP_ROLE`（每次 `setMode('app')` 清空并弹 `#appRoleSheet` 选择）。
- 数据加矿别：三违 `records`（昌兴）+ `recordsHG`（红果 10 条）；双全日所有流程数组带 `mine`，`seedThirdMine(F)` 生成昌兴精简数据（2 计划/5 问题/3 三违/1 督查），regen 时重放。
- 范围过滤：`SWH.isGroup()`、SQ 的 `mineOf/scopedList`；集团端列表加矿列/矿筛选；`summaryOf` 按同矿聚合。
- 督办：三违记录 `row.sup/supAt`、双全日问题 `row.sup`（ElMessageBox.prompt 写入留痕，仅集团端显示）。
- 只读收敛：模板层 `v-if="!isGroup"` 包住写操作按钮；菜单层 shell-tail `SQ_GROUP_HIDE` 过滤。

## 6. Mock 数据约定（改 mock 必读）

1. **状态样例按流程顺序置顶**：双全日 plans=[12编制中,11进行中,10已总结]；issues 按日期倒序（样例 date=2026-11-21 窗口内最新）；三违 swFiltered 权重排序（未缴0/停班1/已缴2/已处置3）；包保本月有动态置顶；三违台账状态样例行独占日期置顶（待开单→未缴→代扣→已缴→已作废）。
2. **双全日三违保持 29 起 / 7900 元**（第 5 组 PPT 口径），加样例改现有条目、别加条数。
3. 1280掘进工作面=排查已完成样例（80/80 全签字）；职工食堂=检查表未配置样例；1109采面=有变更样例（均在计划路线外）。
4. APP 种子签字=false（演示签字流程）；10月计划=归档样例（archive 结构齐全，含 76/6139/82/22200/87）。
5. 重新生成走 `buildFlow()`；清空当月=plans 滤当月+清六类流程数组，底数（checks/versions/equip/rules/pkgs）保留。

## 7. 坑位清单（全部真实踩过，改代码前先看）

**Vue/EP 层**
- 新 Vue app 必须 `app.use(ElementPlus,{locale})` 再 mount，否则组件不注册白屏。
- el-dialog 的 `:title` 与模板取字段一律判空；dialog 的 form 初值给 `{}`/空数组，别给 null。
- `ElMessageBox` 在每个 IIFE 里单独解构（跨 IIFE 不共享）。
- 删 setup 方法先 grep 引用面（连带删 return 导出表）。
- **写数据走 `window.SQStore.systems` 等响应式代理**；写原始种子数组 Vue 不刷新（数据变了视图不动，最难排查）。
- ST 赋值（pc.html ≈4465 行）晚于 checks 初始化——初始化期查询只能读种子常量。
- `tblDoc`（Word 生成）的 rows 必须是**数组的数组**；传对象行 `r.map is not a function` 静默失败（无下载无 toast）。

**测试/探针层**
- 双 Vue 应用并存，行数/指标断言必须限定作用域（`.sw-pc` / `#sqApp .el-tab-pane:visible` / `.el-table:visible`）；多同名节点用 `.first()`。
- EP 隐藏 tab 的表格仍留 DOM——计数用 `:visible`。
- 页头加新按钮会顶掉 `pageBtn(0)`——定位按文字（guide 的 `pageBtnTxt` / 测试 hasText）。
- APP modal 取消钮无 id：`.modal-foot button` first 或 `[data-modal-close]`。
- 空态后回 PC，「模拟数据」菜单只在总览页——探针先回工作台再断言。
- toast 2.4s 自动消失；截图连拍会误判"不消失"。
- 引导类功能必须用「两种推进路径」（点 footer 按钮 / 点下一步跳过）的 e2e 截图走查，顺序盲点测不出竞态。

**引导引擎层（双全日 21 步）**
- `drawStep` 开头清旧 tip/box；wait 轮询与跳过延时都要捕获 `idx=G.i` 触发时比对（防重放，否则双提示叠层）。
- 弹窗开着点「下一步」：引擎先替用户点 footer 取消（其次关闭）再推进。
- 弹窗内目标的提示条放弹窗右侧空白区（`min(360, innerWidth-dr.right-8)`≥300），否则盖住 footer 按钮或已填字段。
- `pageBtn(0)` 类定位在页头加按钮后会错位——用 `pageBtnTxt`。

**双全日种子层**
- `buildFlow()` 内**必须保留局部 CUR_PLAN**（seedPlace/execId 引用；删掉后外层 var 未赋值 → `reading 'month'` 白屏）。
- 系统树查询全部动态化走数组（SUB_MAP/SYS_OF_SUB/STD_BY_SUB 静态 map 已废弃，勿再引用）。

## 8. Git 与待办

**⚠️ 双全日全部改动未 commit**（HEAD=4dc650e「重复违规 MVP」）。工作区：M pc.html / shell-tail.html / smoke.mjs / package.json（test:sq 脚本）/ AGENTS.md / 构建产物；?? docs/（交接+方案+产品说明）/ tests/sq.mjs。三违部分（2–3151 行）相对 HEAD 无改动。接手后建议先 review + commit（提交信息注明「双全日 MVP 八步落地」+结构债基线回调口径，惯例见 git log）。

**双全日已确认不做 / 后置**：
- 专项标签为关键词自动打标（标准编辑弹窗无专项字段）
- 快照只记版本号，**未冻结条目数据**（发布后改标准库仍影响该计划——正式版需按快照拷贝条目）
- 三违整治「处置」仅标记 closed（真实开单/缴纳在三违模块）；隐患模块本体未建（转隐患=入口演示）
- 拍照/水印为演示文案；总结会 PPT 直出未做（有数据包 xlsx）；归档包=归档清单 xlsx
- 检查表 Excel 导入解析浏览器端未做（种子为构建期脚本产物；「导入 Excel」按钮为演示 toast；系统清单 CSV 导入可用）
- check.mjs 标记未覆盖双全日（可补 SQ 断言）；地点资产为演示数据

**三违管理遗留（均为已拍板口径，勿当缺陷）**：无逾期状态；缴纳登记限安监部；APP=职工视角；财务角色已移除；转办报送已移除；催缴不做（电话沟通）。

## 9. 接手后建议动作（按序）

1. `npm run serve` + 打开线上地址，分别跑三违 7 步与双全日 21 步演示引导，对照 §4/§5 确认现状。
2. 四套验证全跑：`npm run check` / `test:browser`(73) / `cascade`(27) / `test:sq`(136) 全绿。
3. Commit 现有工作区（§8），双全日与文档可一并提交。
4. 读 `docs/双全日MVP方案-V0.1.md`（双全日设计+落地记录）与 `docs/双全日产品功能说明.md`（功能清单）。
5. 需求迭代：先改本文档与方案，再动代码；双全日新交互按「指示点开→模拟填写→讲字段→退出自动推进」惯例补演示步；三违迭代遵守 AGENTS.md 历史坑位。

## 10. 关联文档

| 文档 | 内容 |
|---|---|
| `AGENTS.md` | 项目级约定（构建/验证/发布/三违口径/界面要求/历史坑位索引）——已更新至双模块现状 |
| `docs/双全日MVP方案-V0.1.md` | 双全日产品方案主文档：数据事实、维护/引用模型、流程、与旧实现差异、实现落地记录、已确认口径附录 |
| `docs/双全日产品功能说明.md` | 双全日面向客户/验收的功能说明（页面×功能×导出×角色） |
| `docs/三违管理产品功能说明.md` | 三违管理面向客户/验收的功能说明（制度依据/五页面/流程/多矿口径/MVP 边界） |
| `docs/交接文档-HANDOFF.md` | 本文档（项目级技术交接） |
| `docs/双全日检查表/` | 50 份真实检查表原始数据（双全日种子来源） |
| `docs/第5组、10月份双全日总结汇报.pptx` | 矿方真实汇报（双全日口径对照基准） |
| `../../双全日与三违管理/` | 矿方真实产出（三违考核办法 docx + 双全日 10 月全套文件——两模块导出/制度的对齐基准） |

- **APP 历史检查（2026-11-20，commit 本批）**：工作台双全日功能组新增独立入口 `data-sqapp-history`（shell-tail）→ `sqApp.openHistory()`；SQAPP 新增 tab `history/histResult` + `histId/histMine` 状态。列表=已总结归档计划（appMineOf 过滤：煤矿=红果，集团=全部+煤矿筛选 chips data-sqapp-hist-mine）；结果页=viewHistoryResult：archive 指标 hero（doneItems/items/nc）+ 按检查组（**archive.groups**，两个归档种子已补 groups 数组——红果 8 组合计 76/6139/82、昌兴 1 组 54/4120/61）+ 问题清单（**按计划所属矿过滤 appMineOf(x)===appMineOf(p)**，曾漏→集团看昌兴混入红果问题，踩过）；昌兴 10 月补 2 条问题种子。返回链：结果页 back→列表，列表 back→工作台；reset 清 hist 状态。
- **监督督查菜单移除（2026-11-20，用户拍板「就传个文件，和业务流程无关」）**：页面/页头按钮/supDlg 弹窗/supAdd·supEdit·supSave·supDel·supToIssue·supArch 方法/monthSupervisions·supGroups·supIssues·supArchived computed/exportSup/supervisions 种子（红果 2 条+昌兴 JD-HG-01）与 store 键、buildFlow 返回值与 flows 数组、演示清空/重建引用全部删除（删前 grep 消费点）；八步卡⑦改静态说明（外部线下动作，督查隐患经问题来源=监管督查进闭环）；侧栏 6 项、集团 3 项；引导删⑦两步；导出 8→7 个（督查记录 Excel 随页下线）。问题来源枚举保留「监管督查」——这是督查隐患进整改闭环的唯一入口。
- **三菜单并入总览「本月动态」（2026-11-20，用户拍板）**：排查汇总/问题隐患/三违整治三页与页头按钮删除，侧栏 10→7 项（总览/月度计划/清单梳理组(3)/包保管理/监督督查；集团端 4 项）；总览在检查组进度表下新增「本月动态」el-tabs 三页签——实测实量（sumRows 14 地点进度 + 查看明细 sumDlg + dynNc 不符合清单含附件 + 导出排查记录）/问题隐患（issRows + 登记/编辑/转隐患/删除 + 附件 + 导出）/三违（4 指标 + swF 筛选分页 + 处置/去开单 + 附件 + 导出）；原「待评定问题 Top5」「最近排查记录」区块删除（被三页签覆盖）；八步卡③④⑥ page 改 dyn（cardGo 设 dynTab 并滚动到动态区）；groupTodos page 指向双全日总览；集团督办移至集团总览新增「跨矿问题隐患」清单（issRows 跨矿 + issSup）；recAdd/recSave/recDlg（补录排查）随页删除；新增 computed dynNc 与 data dynTab；引导③④⑥步改页签点击（tabBtnTxt/dynPaneVisible/guideSel 助手）；smoke 分页断言需 .sw-pc 作用域（双全日三违页签的分页使全局 .el-pagination__total 变 2 个——踩过）。