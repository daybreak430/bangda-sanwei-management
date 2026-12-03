# 邦达三违管理 + 双全日 Demo（独立项目）

从质量标准化主 Demo 拆出的专项原型（2026-11-13 拆分）。**PC 端为 Vue 3 + Element Plus 真组件应用；APP 端为「真 Vant 控件层 + 手写页面结构」混合实现（2026-11-25 起接入 vant@4 UMD，与 Element Plus 共用同一 Vue 实例）**，两端共用 reactive 数据层。现含三大模块：**三违管理**（台账高频流水线）与**双全日**（八步工作法月度闭环，2026-11-18 起全量落地）、**基本信息**（地点清单主数据 + 平台使用情况，2026-12-01 起）。

## 开发原则（2026-11-25 用户明确）

1. **PC 端一律用 Element Plus 组件**（el-table / el-form / el-dialog / el-cascader…），不手写 PC 表单控件与列表。
2. **移动端一律用 Vant 4 组件**（van-tabbar / van-popup / van-picker / van-field / van-cell…），不手写移动端控件；确需自定义时只做布局容器，控件本体用 van-*。
3. **UI 与交互保持标准、规范、一致**：同一类操作在同一端只有一种形态（如移动端所有底部选择=van-picker，所有确认=van-dialog，所有表单抽屉=van-popup）。
4. 视觉统一走设计令牌（见「界面要求」节），不逐页硬编码颜色/圆角/字号。
5. **APP 禁用原生控件**：原生 `<select>` / `input[type=date|time]` 一律不得出现在 APP 端（select 走 appPickSelect→vb.picker 镜像、时间走 vb.time、日期走 vb.date）；改完用 `grep -n "<select\|type=\"date\"\|type=\"time\"" src/pc.html` 核对（PC 端 el-* 不受限）。
6. **弹窗滚动链铁律**：`.van-popup → .modal-mask → .modal → .modal-body` **每一层都必须 `display:flex; flex-direction:column; min-height:0`**（popup 再给 max-height），高度约束才能传到 `.modal-body{overflow-y:auto}`。缺任何一层（尤其 `.modal` 丢 `display:flex` 或某层 `max-height:none`），长表单就「能看不能滚」——2026-11-25 抖动修复时改 popup 高度，连带砸掉 `.modal` 的 flex 定义，导致全部表单不可滑动。**改弹窗尺寸相关 CSS 后，必须用探针断言 `modalBody.scrollHeight > clientHeight` 时 `scrollTop=300` 能生效**。
7. **弹窗外壳（W4）关键约束**：teleport='.phone' 后弹窗 DOM 移出 .modal-shell——`.modal-shell .van-popup` 高度规则在 APP 失效，必须用跟随 DOM 的 `.phone>.van-popup.app-modal-pop`（78% 高）；`__modalCtl.tel` 只由 setMode 改；#modalBody 内容由 openModal 直写（Vue 只渲染空壳）。
7. **改样式时删根规则，不叠覆盖层**：同一选择器的旧规则（有无 body.app-on 前缀两套）必须一起清理，否则新旧 border/margin 互相叠加出「幽灵线」之类的问题（2026-11-25 卡片短横线翻车教训：改了 3 处覆盖层、漏了根规则 `.swapp-item .ops` 的 border-top）。
6. **不要在未经用户允许的情况下加功能**（2026-11-25「本月概览」卡被点名移除的教训）。

## 代码边界

- `邦达集团三违管理Demo.html` 为**构建产物**：`scripts/build.mjs` 按 shell-head → **vendor 内联（vue.global.prod + element-plus dist + zh-cn 语言包 + index.css + vant/lib/vant.min.js + vant/lib/index.css，来自 node_modules，单文件自包含不依赖 CDN）** → pc → shell-tail 拼装；禁止手改产物；改动进片段后 `npm run build`。依赖 `npm i vue element-plus vant`。
- `src/shell-head.html`：外壳（顶部导航 / PC 布局 / APP 手机框 / 弹窗 toast 基础 DOM / bd 设计令牌 / bdLayerHost 弹层宿主 / lucide 图标 symbols）。
- `src/pc.html` 五层：
  1. 通用工具（轻提示 / APP 弹窗 openModal / 地点 mock）；
  2. **三违数据层 `window.SWStore`（Vue reactive）**——标准库 29 条（昌兴制度节选，条文原文不得杜撰）/ 台账 46 条 / 学习 / 预警引擎 / 级别 / UI 状态；`window.SWH` 纯助手（含 `downloadXlsx` 真导出）；
  3. 三违业务层 IIFE：侧栏 / 页签路由 / 动作委托路由（APP→原生弹窗，PC→`swPc.action`）/ APP 端（swapp 四子 tab + 抽屉表单 + 级联 sheet）/ 演示引导；
  4. 三违 PC 端 Vue 应用：`#sw-pc-tpl` 挂 `#main`——五页面（三违总览/台账/标准/停班学习/重复违规）+ el-dialog 全家桶；
  5. **双全日模块（3300 行起，独立 Vue app 挂 `#sqApp`）**：种子数据（SQ_SYS_SEED 15 系统/73 子系统、SQ_STD_SEED 848 条、地点与资产）→ `buildFlow()` 可重入流程种子 → `window.SQStore` reactive → PC 六页（双全日总览/月度计划（一级菜单）/地点检查表(page=检查表)/检查标准/三大清单/包保管理；**排查汇总/问题隐患/三违整治并入总览「本月动态」三页签**（含操作入口与导出，集团督办在集团总览跨矿问题清单）；**⑤系统优化/⑦监督督查/⑧考核激励为线下或外部步骤无页面**，八步卡只作导航+工作说明、不显状态，③④⑥卡跳对应页签；**无步骤横幅**——SQ_STEPS/stepGo 已删；计划详情=归纳检查组+实测不符/登记问题/三违三清单+附件预览下载，无资产底数）→ APP（SQAPP：实测实量/地点检查离线保存/提交检查结果/汇总核查签字/待汇总/检查结果/问题汇总/历史检查（工作台独立入口 data-sqapp-history：已归档列表→历史结果页，集团可按煤矿筛选、数据按矿隔离）；底部两 Tab）→ 21 步交互式演示引导。**接手必读 `docs/交接文档-HANDOFF.md`**（代码地图行号、坑位清单、Mock 约定、待办）。
- `src/shell-tail.html`：启动与路由（角色胶囊 / PC↔APP 切换与弹层宿主迁移 / APP 工作台与底部导航 / 三违四子 tab 壳 / 双全日侧栏 `SQ_NAV` 层级折叠菜单与两 Tab 壳 / 基本信息侧栏 `BASE_NAV`（地点清单·平台使用情况））。
- **基本信息模块（2026-12-01）**：`src/pc.html` 顶部独立 IIFE 定义 `window.BASEStore`（Vue reactive：`places`=[{id,mine,type,name}] / `types` / `grouped`（类型→地点名，跨矿去重）/ `ui.page`），页面为 `#base-tpl` 挂 `#baseApp`（`#basePage`，与 `#main`/`#sqPage` 同位互斥显示）。**地点清单是唯一维护入口，三违与双全日只读引用**：三违登记「发生地点」级联走 `qaBasePlaces.list()`→`BASEStore.listGrouped()`（PC 端 placeOpts 已改 computed 即时刷新）；双全日 `PLACES`/`PLACE_TYPES` 直接引用 `BASEStore.grouped`/`types`，检查表底数按红果种子快照生成并通过 `BASEStore.subscribe` 同步（本矿地点增/删/改名跟随，类型改名迁移；昌兴地点只进选择器不进红果检查表）。角色口径：煤矿管理员=本矿（红果）不含煤矿筛选，集团=两矿可筛；新增/编辑表单在集团视角才有「所属煤矿」；管理地点类型支持新增（`BASEStore.addType`）、行内改名与删除（带地点数提示，二次确认）；**内置类型 采面/掘进面/其他巷道 锁定**（`BASEStore.fixedTypes`，被双全日检查表与包保三级按类组织，操作列只显示「内置」，`renameType`/`delType` 双层护栏）。**平台使用情况**（原「登录日志」，2026-12-01）= 顶部统计面板 + 审计只读明细。
  · 面板口径（固定按当前身份范围，不随列表筛选）：**今日活跃人数**=今日成功登录的去重账号数；**今日登录次数**=今日成功登录条数；**近 7 日日均活跃**=近 7 天每日活跃均值（1 位小数）；**账号使用率**=今日活跃 ÷ 已开通账号数（`BASEStore.userBase` 红果 46 / 昌兴 32 / 集团总部 18）；另有近 7 日活跃柱状趋势；集团视角附「分矿/总部」对比表（3 行）。
  · 明细：`BASEStore.logs` 近 30 天约 800+ 条（固定种子确定性生成：每日按 45%~62% 活跃率抽不重复账号决定 DAU，再叠加少量重复登录，其中部分为密码错误；失败登录不计活跃），列=序号·姓名·账号·部门·所属煤矿·IP 地址·登录时间·登录结果（结果仅 成功/密码错误；**登录端字段已移除**，数据层也不再保留）；筛选=姓名账号部门关键词+结果+时间范围（集团另加煤矿）；按时间倒序、完整分页器在表格上方、按当前筛选导出 `平台使用情况-登录明细.xlsx`；**不提供新增/编辑/删除**（审计留痕）。
- 顶部导航其余模块为禁用占位（隐患排查/质量标准化/数据采集/通知中心 4 项）；三违标准库为《昌兴煤矿…管理制度》（昌矿发〔2026〕39号）**演示节选 29 条**，条文为文件原文，不得杜撰。角色胶囊两档：**煤矿管理员（默认）**与**集团管理员**——煤矿=本矿全流程；集团=所辖 **6 矿**（昌兴/红果/东李/谢家河沟/老洼地/苞谷山，`window.SW_MINES`）汇总 + 督办（双全日模块仍是红果/昌兴两矿，勿混）（问题/三违填督办意见留痕）+ 代矿登记（三违考核/双全日问题，2026-11-24）；**双全日集团端菜单 6 项全量可见（2026-11-25 用户拍板找回地点检查表/三大清单/包保管理），页面维护按钮按 isGroup 只读收敛（浏览全量、维护留矿端）**。APP 每次进入先选身份（`window.QA_APP_ROLE`）。
- 双全日数据来源：`docs/双全日检查表/` 50 份真实检查表解析（15 大系统 / 73 子系统 / 848 条执行标准，可在系统清单页维护）；导出格式对齐 `../../双全日与三违管理/双全日/10月双全日/` 矿方真实文件。
- **提醒中心（CM-07 2026-11-24）**：顶栏铃铛 `#pcBell`（shell-head 样式 + shell-tail 行为）实时聚合 重复违规预警（SWH.rvList 待处置）/双全日待办（本月计划编制中/进行中地点进度）/包保提醒（issues 的 pkgOwner/pkgLane），角标计数，点条目跳转对应页——三违目标走 `qaEnterSanwei` 重绘侧栏、双全日目标走 `sqRenderSide`（两侧栏同类名互斥，勿同时挂）；实时聚合不存已读；10s 轮询刷新。
- **双全日沟通会口径（2026-11-24）**：①APP 判「不符合」弹窗就地「保存并转隐患/保存并转三违」（转三违预填地点；**来源原=双全日检查，2026-11-26 来源枚举精简后改=矿自查**；问题汇总页 dock 登记按钮移除，SQ-C04）；②「符合」时标准文本含数字必填实测值（现状描述预填标准原文数字挖空 ____，覆盖 11-19 移除口径，SQ-C07）；③包保三级=网格区域→巷道（采面/掘进面/其他巷道）→设备，采面与掘进面挂规定巡查次数+本月已巡（行内登记，SQ-02）；④登记问题填地点自动带出包保设备与包保/巷道包保人（存 pkgOwner/pkgLane，SQ-04）；⑤制度清单归属二级筛选=公司制度/煤矿制度（表单必选，SQ-C06）；⑥月度计划检查组=组长/组员级联（一级红果煤矿/集团公司，SQ-C05，见批2）。

### 弹窗与移动端体验

二级预览、选择器或附件弹窗关闭后，必须保留上一级弹窗及其滚动位置。
APP 的点击、筛选、展开、删除、保存草稿等局部操作后，不得无故回到页面顶部；重渲染时应恢复滚动位置。设计移动端 UI 时请使用规范的移动端组件，不要误用 PC 形式的组件与交互。
固定底部操作栏必须避让内容区，最后一张卡片不得被遮挡，并检查安全区和按钮点击区域（触控目标 ≥36px）。
涉及弹窗或步骤按钮时，至少验证打开、确认/应用、关闭、返回上一级四个动作。

### 移动端设计规范（2026-11-25 建立，改 APP 界面必读）

**层级：页面 → 表单 → 组件 → 元素**，每层只用一套值，禁止逐页硬编码。

| 层 | 规范 |
|---|---|
| 页面 | 页头 `.app-head` 52px / 17px 600，返回键绝对定位左侧（标题恒居中）；内容边距 16px；页底为 tabbar(72px) 与 FAB 让位（含 FAB 的页面 padding-bottom ≥104px） |
| 卡片 | 圆角 12px、无边框、`box-shadow:0 1px 2px rgba(16,24,40,.04)`、内边距 14px、间距 10px |
| 表单 | 字段高 44px、圆角 8px、白底 `#fafbfc` + 1px `#dfe3e8` 边框、聚焦主色+3px 光晕；label 13px `#646566`、必填红 `#ee0a24`；字段间距 16px |
| 组件 | 搜索=van-search（浅灰底 10px 圆角，38px）；单选=van-picker；确认=van-dialog；抽屉=van-popup（底部圆角）；上传=van-uploader；吸底=van-action-bar；空态=van-empty |
| 元素 | 数值 20–28px/650 主色文字、标题 15px/600、正文 13px、辅助 12.5px `#8e95a2`；标签胶囊 8–9px 圆角；状态色：主色 #1668fa / 成功 #07905f / 警告 #c96a00 / 危险 #ee0a24；触控目标 ≥36px（主按钮 42–44px） |

**术语与状态色**：绿色只用于「成功/已完成/符合」，主操作按钮一律品牌蓝（如「离线保存」「确认提交」），不得用绿色当主按钮。

### 界面要求

- 避免不必要的次要标签、说明文字、辅助文案和冗余微文案；让布局、视觉层级、间距和清晰的主操作自己完成解释。
- 默认不添加 slogan 式文字、教学段落，或每个区块下的「帮助说明」。确需补充信息时优先用 info 图标 + tooltip，不用常驻的次要文字。保留表单标签、可访问名称（aria-label）与错误清单；界面清爽不得牺牲可访问性。
- 危险或不可逆操作（删除、提交永久性变更等）必须保留清晰的后果提示与二次确认。
- 验收口径：去掉说明文字后，第一次使用的人仍应能看懂下一步点哪里、点了会发生什么。
- 重写已有界面时，先去掉冗余标签与说明；若清晰度下降，优化布局和按钮文案，而不是加回说明文字。

## 关键约定

- PC 加功能改 Vue 模板与 setup；APP 加页面改对应模块的业务层段。三违两端共用 `SWStore`，双全日两端共用 `SQStore`。
- Element 全局：`Vue` / `ElementPlus` 命名空间（**ElMessage/ElMessageBox 需从 ElementPlus 解构，且每个 IIFE 各自解构**）/ `ElementPlusLocaleZhCn`；**新 Vue app mount 前必须 `app.use(ElementPlus,{locale})`**。
- **Vant 全量重写（2026-11-25 W1~W4）**：W1 外壳层（van-tabbar 底部导航 / van-grid 工作台 / van-cell 我的与消息中心）、W2 三违 APP 四子 tab（SW_TPL 模板树 + reactive 驱动，挂载式 swRender）、W3 双全日吸底条（van-action-bar，dockInfo 数据化）+ 空态 van-empty、W4 弹窗外壳（van-popup 承载显隐/遮罩/滑入动画，`#modalMask/#modalBody/#modalConfirm` 契约锚点全部保留）。**弹窗三铁律**：①`#modalBody` 内容仍由 openModal 直接写 innerHTML，Vue 只渲染空壳——不要给 #modalBody 加动态内容，否则 Vue 重渲染会清掉注入 ②teleport 目标只由 setMode 改（pos 可随时改），在 openModal 里改会重建 DOM 丢内容 ③**切勿手工 appendChild 搬迁 #modalMask**（Vue 托管节点被劫持 → popup 空渲染 `<!---->` 且高度 0）；van-popup 需 `:lazy-render="false"` 否则 #modalBody 首次 show 前不存在。APP 定位靠 `teleport='.phone'`（.phone 为 transform 上下文，fixed 相对它）。
- **Vant 桥接约定（2026-11-25）**：vant UMD 全局=`vant`（`lib/vant.min.js` 外部依赖全局 Vue，勿再引第二份 Vue）；桥接宿主 `#vantHost` 挂 `.phone` 内（Popup 就地渲染=壳内定位，同 bdLayerHost 原理）；`window.vb.picker/sheet/confirm` 命令式 API（promise；picker 入参字符串列统一映射 {text,value}——vant 4.10 Picker 不接受裸字符串列）；Toast=showToast 内部走 `vant.showToast`（APP teleport `.phone`，PC 回落 body）；简单确认弹窗=`vb.confirm`（showConfirmDialog teleport `.phone`），复杂表单弹窗仍走自定义 openModal（#modalMask/#modalBody/#modalConfirm 测试锚点不变）。**V1b（2026-11-25）追加**：级联=attachCascaderSheet 内部改走 `vb.cascader`（树 {name,label,value,children} 桥接映射，value 回显展开；van-cascader 无搜索，移动端搜索口径暂缺；自定义 sheet 保留为兜底）；日期=swPickDate 内部改走 `vb.date`（van-date-picker，min 2020/max 2035）；附件=登录表单 MEDIA 容器挂 `vb.mountUploader`（van-uploader，≤6 图≤3 视频限制在桥内、onchange 回写 MEDIA，重复挂载先 unmount `__vup`）；提交核查/删除不符合项/删除草稿确认=vb.confirm。**测试注意**：van-cascader 展开后旧面板选项留在 DOM 且移出可视区，点击只能取 `.van-cascader__options` 最后一组的 option；popup 关闭动画 ~300ms，断言 hidden 需 sleep≥650。
- 只读控件白底（Element 规范）；图标一律 lucide 内联 symbols，勿用 unicode 字符。
- **三违口径（2026-11-26 定稿）**：全端术语「处罚→考核」零残留；登记表单（PC+APP 双端同构）**四组分组归纳**（基本信息/三违认定/考核信息/附件与备注）共 15 字段=被考核人/考核人/考核日期+发生时间（时分，两日期分离）/发生地点/上报人（集团=登记人）/**发现来源 3 枚举=矿自查/集团公司/监管部门（终稿：「双全日检查」「集团（公司）监管」「上级监管」已废弃勿再引入；双全日转三违预填来源=矿自查）**+**查处方式（输入框限 10 字，默认「现场查处」）**/专业（通防/机运/采掘/地测/调度/安全管理，必填，PROF_BY_TEAM 按队归类）/三违类型/考核依据（级联=级别→三违性质→条款，禁手填；无「范围」字段）/考核金额/三违性质；**登记表单无帮教人**（帮教人仅存在于停岗培训任务；「学习」按钮=「组织学习」，其表单帮教人**不预填**）；**登记附件=点击加号模拟生成图片/视频（SW_MOCK_SHOT 占位，可放大预览），非真实上传**；台账操作列=详情|编辑(未开单)|开单|组织学习共存，条款编号列已从列表移除（详情/导出保留）；**集团台账督办入口已移除**（仅浏览/导出）；重复违规按人聚合（处置拆「处置时间/处置措施」）；总览含三违类型分布环形图（新增统计维度注意 PC dash computed 与 SWH.dashAgg 两份聚合都要加）；停班学习与重复违规支持导出台账（xlsx）；三违标准支持导出 xlsx + **导入 xlsx/csv**（xlsx=zip+DecompressionStream 零依赖解析；列=条款编号,级别,行为类别,考核标准,条款内容；编号留空自动生成、已存在则更新）；**三违级别按制度固定四级**（一般三违 / 严重三违 / 特别严重三违 / 红线三违，`store.levels` 只读、`store.lmeta` 定颜色），**已无级别管理入口**（2026-12-03 移除新增/重命名/删除）；**PC 端所有列表页分页=完整功能（总数/每页条数/跳页）且统一在表格上方**；**PC 详情查看页一律右侧 el-drawer 抽屉**（引导 dlgEl/dlgBtn 已兼容）；**全局滚动条默认隐藏、悬停所在容器时显示**。
- **三违模拟演示引导（2026-12-03 检修，改动前必读）**：10 步剧本=总览 → 登记 → 开单 → 缴纳 → **安排停岗培训** → **考试成绩与复岗** → 导出 → 预警处置 → 标准维护 → 完成，入口为右下 FAB（`data-sw-guide="start"`）。硬约束：
  ①**步骤不得靠「全表第一个按钮」定位**：一律 `swIdEl('[data-sw="ticket"]', G.markId)` 按 `data-sw-id` 锁定本次那条记录（并跳过 APP 端同名隐藏节点），done 再叠加数量基线兜底（`cntOrdered/cntPaid/cntWarnOpen` 计数与 `STUDIES.length` 基线），否则用户点错行即永久卡死（原第 6 步用 `rvList()[0]`，处置后该人按「待处置优先」排序下沉，必然卡住）。
  ②**弹层判定必须同时认 el-dialog 与 el-drawer**（停岗培训详情/台账详情都是右侧 el-drawer）：`dlgEl()` 取 `o.querySelector('.el-dialog')||o.querySelector('.el-drawer')` 且校验有尺寸；`modalPrimary()` 抽屉主按钮是 `--success`（「合格，确认复岗」），不是 primary。停岗培训两个按钮另挂 `data-guide="study-pass|study-fail"` 作稳定锚点（不参与 `data-sw` 动作路由）。
  ③**聚光遮罩用 4 块实心 `.qa-sw-guide-mask` div 拼洞**（z=400，洞=目标矩形外扩 5px），禁止回退到 `box-shadow:0 0 0 3000px`——超大 spread 阴影在部分内核不绘制（表现为「引导只有蓝框、页面没压暗」）。弹窗打开时整层关闭遮罩：el-overlay 自带暗化，再叠一层会盖住表单。
  ④**说明卡四向择优**（下→右→左→上，左右以弹层边缘为基准），按真实 `offsetHeight` 摆位（先写内容再测量），对「压目标(×100)/压弹层(+30)/被视口裁剪」加权；1366×768 下 860px 弹窗下方空间不足时会压到弹窗左下角（已知物理限制，1920 宽下干净）。目标被筛选或角色隐藏时自动渲染「跳过此步」，不允许无路可走。
  ⑤**启动即清场**：`swPc.resetLedger()` + `resetStudy()` 清筛选（否则目标行被筛掉）+ 集团角色自动点回煤矿管理员（缴纳/开单入口仅矿端）。演示中 `swEnter` 不得恢复 FAB（`!G.on`），切模块走 `swExit` 先 `gStop` 再判空。
  ⑥**自动填写要能定位到分页外的目标**：停岗培训候选表按姓名排序 5 条/页，本次记录常在后面页——`fillDemoStudy` 先算索引翻页（返回 false 等下一轮），再 `toggleRowSelection`；成绩只在空值时补 86 分，不覆盖用户输入。
  ⑦回归脚本 `tests/sw-guide.mjs`：10 步闭环 + 导出真实下载 + 跳过演示 + 中途切模块自停 + 集团启动纠正，改动引导后必跑。
- **三违总览 dashboard（2026-12-03 重排）**：结构=**左上角平铺筛选条**（时间 chips：本月/上月/近 3 个月/本年/全部/自定义（`ovRange`，默认本月；自定义拉起日期区间）；集团另有煤矿 chips（全部+6 矿）+ 右侧区间文字与数据截至），**不要改回右上角下拉**→ `.sw-metrics` 5 卡（本月三违 / 考核金额 / **已开单未缴** / **停岗培训任务** / 待处置预警，右上角环比角标）→ 主图区（级别**堆叠占比条** 1.35fr + 来源/专业/类型**三小环** 3fr）→ 榜单区（**各矿对比=6 矿横向堆叠条**，条内按级别着色、长度按最大值归一、右侧显示起数，hover 带金额/未缴/红线 / 重复违规预警 / 高频条款，均为纯展示行）→ 最近登记 **5 行**（标题注明「最新 5 条」），**字段与三违台账逐列一致（矿端 16 列 / 集团 17 列，含考核日期·发生时间·姓名·部门·职务·专业·考核人·地点·考核依据·级别·三违性质·金额·上报人·开票情况·缴纳状态·缴纳），不得删减；**无操作列、行不可点击（总览是只读摘要，不弹详情抽屉）**；列宽沿用台账，故需横向滚动；**榜单（重复违规预警 / 高频条款）同为纯展示行**（`div.sw-rank-row`，不是 button、无 `data-sw` 跳转），页头的「全部 / 标准库 / 进入三违台账」链接按钮保留。口径：**未缴=已开单未缴**（与台账页一致，未开单只作副信息）、**停班=本月停岗培训任务数**（`studies` 的 `start` 月，不再按三违级别推断）、待处置预警跟随煤矿筛选（`rvList` 只聚合昌兴，红果显示 `—`）、上月由 `S.prevMonth()` 推导（勿写死月份）。KPI 标签随范围变（`dash.rangeShort`），环比与「紧邻的上一等长区间」比（本年/全部不显示环比，副行改「共 N 天」）；停岗任务按区间内 `start` 统计；**最近登记始终是最新 5 条，不随范围变**；演示启动 `swPc.resetOverview()` 复位本月 + 全部矿。点「自定义」会预填当前区间（`pickRange`），避免 chip 高亮与数据不一致。
- **侧栏「产品需求文档」入口（2026-12-03 预留）**：`renderSide()` 在菜单后渲染 `.qa-sw-side-foot`（`margin:auto` 沉到侧栏最底部，`.qa-sw-side` 为 flex column + min-height:100%），入口是**带边框卡片的 `.qa-sw-side-doc`**（图标 + 文案 + PDF 标签），`data-sw="prd"` → `swPc.action('prd')` 打开 `prd.visible` 的 el-dialog；正文待补，替换 `.qa-prd` 内容即可。
- **PC 列表页筛选行为（2026-12-03）**：台账 / 标准 / 停班学习 / 重复违规——**「查询」按钮必须保留**（输入型筛选需要显式触发），选择型（下拉/日期）由 `watchFilters(src,keys,fn)` 监听后 180ms 自动应用。**关键词 `kw` 不进 watch 的 keys**，由「查询」按钮或输入框回车（`@keyup.enter`）触发，避免边打字边刷新；选择型字段仍需写进 keys。**watch 不要监听 num/size**，否则翻页会被重置到第 1 页；新增筛选项时字段要同时进 keys 和 query 函数。
- **筛选下拉的坑**：`levelOpts/sourceOpts/methodOpts/profOpts/payOpts` 必须都在 setup 的 return 里导出——少导一个，模板 `v-for` 拿到 undefined，下拉就是空的（2026-12-03 专业/查处方式为空即此原因）。APP 台账筛选（`LED_FGRPS`）需与 PC 对齐：级别/专业/发现来源/查处方式/缴纳状态/时间范围（本月·上月·近3月）共 6 组，关键词用顶部搜索框、煤矿用顶部胶囊。断点 1380（主图区上下排）/ 1250（KPI 3 列）/ 1100（全单列）。**台账 / 重复违规 / 停班学习三页顶部统一用 `.sw-metrics.sw-metrics4`（4 张独立卡，必须放在 `.page-card` 之外、与列表留 14px 间距；塞进 page-card 会造成「卡与列表贴在一起」且三页位置不一致）**；停班学习指标=培训任务（当前筛选）/学习中/已复岗/平均考试成绩（无成绩显示 —，不及格才用警示色）。**`.sw-metrics` 类名与 5 个 `article` 是演示引导第 1 步锚点 + smoke 断言，勿改名**；`.sw-metrics` 台账页复用（4 卡），样式须保持通用。详情抽屉：`openDetailDlg` 需兼容 `recordsHG`（集团点红果行），`detailOps` 与「作废记录」按钮对集团隐藏（`!isGroup` / `!store.ui.dept`）。
- **2026-11-26 交互形态约定**：①APP 身份选择=点模块入口再弹对应选择器（shell-tail `askAppRole('sw'|'sq')`：三违=煤矿/集团、双全日=组长/组员/集团；取消不进入；引导用 `window.applyAppRole` 直设；**新 data-* 属性委托分支须在 `if(!b)return` 之前**）②PC 详情查看页一律右侧 el-drawer（引导 dlgEl/dlgBtn 兼容；关闭钮 .el-drawer__close-btn）③PC 集团视角列表页均带煤矿筛选（三违：总览 ovMine/台账 led.mine/标准·停班·重复违规共享 mineF；双全日：页头 store.sqMineF——**模块层 helper 只能读 SQStore**）④分页器一律完整功能（total/sizes/jumper）⑤全局滚动条默认隐藏、hover 淡入 ⑥批量按钮类入口放 .page-title/.page-head，演示 FAB 在弹层打开期间自动隐藏（body:has(.el-overlay)）。
- **双全日清单与包保（2026-11-26 二轮）**：系统清单术语「大系统→主系统」——页头「新增主系统」，主/子系统表单均无「层级」字段，新增子系统的「所属主系统」为下拉选择；设施设备「使用地点」= 地点级联（采面/掘进面/其他巷道/地面区域，`emitPath:false` 值仍为地点字符串，下游筛选/联动不变）、「责任人」= 部门→人员级联；包保管理改**树形控件**（网格区域→巷道→设备，el-table 树 + 无分页，指标卡与导出仍按记录数 11 条）；层级由数据自然归集——巷道按 subType 入三片区（采煤工作面片区/掘进工作面片区/主要巷道片区），设备按设施设备清单「使用地点」入巷道或地面场所，无记录的节点显示「未落实」并可「落实包保」预填；**列表形态=D1 分组头+数据行（2026-11-26 二轮优化）**：网格区域/巷道为分组行（浅底/加粗/「N 条巷道 · M 台设备」计数/行尾新增巷道·新增设备），仅设备是数据行，取消「对象类型」列（类型并入名称副标题），空值统一「—」；`expand-row-keys` 受控展开 + 「展开全部/收起全部」，**默认只展开网格区域**，筛选时自动展开命中分支（pkgTree 变更后不再重置用户手动展开）；新增包保按对象类型给字段：网格区域=名称/包保人，巷道=巷道名称级联（类型自动回填）/巷道长度/巷道用途（多选 10 项）/包保人，设备=设施设备清单选择/包保人。
- 文档：双全日产品口径与实现说明见 `docs/双全日MVP方案-V0.1.md` 与 `docs/双全日产品功能说明.md`；**接手先读 `docs/交接文档-HANDOFF.md`**（2026-11-26 快照，含全量坑位清单）。

## 验证

- 每次改动后全部跑绿才算完：
  - `npm run check`（拼装一致 + 脚本段语法 + 三违标记/29 条断言）；
  - `npm run test:browser`（三违 smoke：导航/台账（含编辑/筛选面板）/登记表单分组/导出/角色门禁/代矿登记/详情抽屉/xlsx 导入/停班勾选/组织学习/重复违规/引导/APP 链路（身份门=入口触发）/双端同步/包保/集团胶囊/**基本信息地点清单（增删/类型胶囊/管理地点类型/双全日同步/集团矿筛选）**等）；
  - `node tests/cascade.mjs`（25 项三违级联；保存链统一「逐列 hover 点选」函数规避无 filterable 级联的 fill 超时）；
  - `npm run test:sq`（**189 项双全日套件**：八步工作台（无状态卡）/地点检查表（全部胶囊/参与检查开关）/检查标准（el-tree 左树，无专项筛选）/月度计划状态机与详情/总览本月动态三页签/**集团矿筛选**/导出/APP 点检签字（横屏签字板+汇总核查编辑删除）/引导/空态与模拟数据/**角色权限（集团跨矿只读、APP 入口选身份）**）。
- 测试断言需限定作用域（`.sw-pc` / `#sqApp` + `:visible`）——双 Vue 应用并存时全局计数器会相加。
- **已知时间敏感项**：双全日种子计划固定为 2026-12/11/10、`buildFlow` 的模拟记录按「当月-20」生成——系统日期越过 2026-11 后，`状态样例按日期倒序置顶`／`重新生成后空态消失`／`重新生成后恢复进行中状态` 三条会在 HEAD 上同样失败（非改动引入，属演示数据跨月漂移）。
- 本地预览：`npm run serve` → http://127.0.0.1:4181/

## 发布

- `npm run publish:axhub`（Axhub Runtime API JSON 文件数组；Token 读 macOS 钥匙串，勿打印）。改完即发。产物含 vendor ≈ 1.7MB（内联后自包含）。
- 线上：http://jtb.boilyun.cn:61000/pro/5SKAVgdksOp/（pid 328）
