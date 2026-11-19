# 邦达三违管理 + 双全日 Demo（独立项目）

从质量标准化主 Demo 拆出的专项原型（2026-11-13 拆分）。**PC 端为 Vue 3 + Element Plus 真组件应用；APP 端为 Vant 风格原生实现**，两端共用 reactive 数据层。现含两大模块：**三违管理**（台账高频流水线）与**双全日**（八步工作法月度闭环，2026-11-18 起全量落地）。

## 代码边界

- `邦达集团三违管理Demo.html` 为**构建产物**：`scripts/build.mjs` 按 shell-head → **vendor 内联（vue.global.prod + element-plus dist + zh-cn 语言包 + index.css，来自 node_modules，单文件自包含不依赖 CDN）** → pc → shell-tail 拼装；禁止手改产物；改动进片段后 `npm run build`。依赖 `npm i vue element-plus`。
- `src/shell-head.html`：外壳（顶部导航 / PC 布局 / APP 手机框 / 弹窗 toast 基础 DOM / bd 设计令牌 / bdLayerHost 弹层宿主 / lucide 图标 symbols）。
- `src/pc.html` 五层：
  1. 通用工具（轻提示 / APP 弹窗 openModal / 地点 mock）；
  2. **三违数据层 `window.SWStore`（Vue reactive）**——标准库 29 条（昌兴制度节选，条文原文不得杜撰）/ 台账 46 条 / 学习 / 预警引擎 / 级别 / UI 状态；`window.SWH` 纯助手（含 `downloadXlsx` 真导出）；
  3. 三违业务层 IIFE：侧栏 / 页签路由 / 动作委托路由（APP→原生弹窗，PC→`swPc.action`）/ APP 端（swapp 四子 tab + 抽屉表单 + 级联 sheet）/ 演示引导；
  4. 三违 PC 端 Vue 应用：`#sw-pc-tpl` 挂 `#main`——五页面（三违总览/台账/标准/停班学习/重复违规）+ el-dialog 全家桶；
  5. **双全日模块（3153 行起，独立 Vue app 挂 `#sqApp`）**：种子数据（SQ_SYS_SEED 15 系统/73 子系统、SQ_STD_SEED 848 条、地点与资产）→ `buildFlow()` 可重入流程种子 → `window.SQStore` reactive → PC 十三页（八步工作台/地点检查表(page=检查表)/检查标准/三大清单/月度计划/包保管理/排查汇总/问题记录/预备会记录/版本记录/三违整治/监督督查/考核与总结）→ APP（SQAPP：任务/地点检查离线保存/提交检查结果/汇总核查签字/待汇总/检查结果/记录；底部两 Tab）→ 21 步交互式演示引导。**接手必读 `docs/交接文档-HANDOFF.md`**（代码地图行号、坑位清单、Mock 约定、待办）。
- `src/shell-tail.html`：启动与路由（角色胶囊 / PC↔APP 切换与弹层宿主迁移 / APP 工作台与底部导航 / 三违四子 tab 壳 / 双全日侧栏 `SQ_NAV` 层级折叠菜单与三 Tab 壳）。
- 顶部导航其余模块为禁用占位；三违标准库为《昌兴煤矿…管理制度》（昌矿发〔2026〕39号）**演示节选 29 条**，条文为文件原文，不得杜撰。角色胶囊两档：**煤矿管理员（默认）**与**集团管理员**——煤矿=本矿全流程；集团=所辖两矿（红果/昌兴）汇总、只读 + 督办（问题/三违填督办意见留痕），双全日集团端隐藏矿级作业页（地点检查表/三大清单/包保/预备会）。APP 每次进入先选身份（`window.QA_APP_ROLE`）。
- 双全日数据来源：`docs/双全日检查表/` 50 份真实检查表解析（15 大系统 / 73 子系统 / 848 条执行标准，可在系统清单页维护）；导出格式对齐 `../../双全日与三违管理/双全日/10月双全日/` 矿方真实文件。

### 弹窗与移动端体验

二级预览、选择器或附件弹窗关闭后，必须保留上一级弹窗及其滚动位置。
APP 的点击、筛选、展开、删除、保存草稿等局部操作后，不得无故回到页面顶部；重渲染时应恢复滚动位置。设计移动端 UI 时请使用规范的移动端组件，不要误用 PC 形式的组件与交互。
固定底部操作栏必须避让内容区，最后一张卡片不得被遮挡，并检查安全区和按钮点击区域（触控目标 ≥36px）。
涉及弹窗或步骤按钮时，至少验证打开、确认/应用、关闭、返回上一级四个动作。

### 界面要求

- 避免不必要的次要标签、说明文字、辅助文案和冗余微文案；让布局、视觉层级、间距和清晰的主操作自己完成解释。
- 默认不添加 slogan 式文字、教学段落，或每个区块下的「帮助说明」。确需补充信息时优先用 info 图标 + tooltip，不用常驻的次要文字。保留表单标签、可访问名称（aria-label）与错误清单；界面清爽不得牺牲可访问性。
- 危险或不可逆操作（删除、提交永久性变更等）必须保留清晰的后果提示与二次确认。
- 验收口径：去掉说明文字后，第一次使用的人仍应能看懂下一步点哪里、点了会发生什么。
- 重写已有界面时，先去掉冗余标签与说明；若清晰度下降，优化布局和按钮文案，而不是加回说明文字。

## 关键约定

- PC 加功能改 Vue 模板与 setup；APP 加页面改对应模块的业务层段。三违两端共用 `SWStore`，双全日两端共用 `SQStore`。
- Element 全局：`Vue` / `ElementPlus` 命名空间（**ElMessage/ElMessageBox 需从 ElementPlus 解构，且每个 IIFE 各自解构**）/ `ElementPlusLocaleZhCn`；**新 Vue app mount 前必须 `app.use(ElementPlus,{locale})`**。
- 只读控件白底（Element 规范）；图标一律 lucide 内联 symbols，勿用 unicode 字符。
- 文档：双全日产品口径与实现说明见 `docs/双全日MVP方案-V0.1.md` 与 `docs/双全日产品功能说明.md`；**接手先读 `docs/交接文档-HANDOFF.md`**。

## 验证

- 每次改动后全部跑绿才算完：
  - `npm run check`（拼装一致 + 脚本段语法 + 三违标记/29 条断言）；
  - `npm run test:browser`（73 项三违 smoke：导航/台账/导出/角色门禁/分页/重复违规引擎/EP 表单/级联/停班·预警/引导/APP 链路/双端同步/包保）；
  - `node tests/cascade.mjs`（27 项三违级联，含 hover 链空值搜索兜底自愈）；
  - `npm run test:sq`（**136 项双全日套件**：八步工作台/检查表/月度计划状态机与详情/排查汇总/问题/预备会/三违整治/监督督查/导出/APP 点检签字/21 步引导/空态与模拟数据/**角色权限（集团跨矿只读+督办、APP 进入选身份）**）。
- 测试断言需限定作用域（`.sw-pc` / `#sqApp` + `:visible`）——双 Vue 应用并存时全局计数器会相加。
- 本地预览：`npm run serve` → http://127.0.0.1:4181/

## 发布

- `npm run publish:axhub`（Axhub Runtime API JSON 文件数组；Token 读 macOS 钥匙串，勿打印）。改完即发。产物含 vendor ≈ 1.7MB（内联后自包含）。
- 线上：http://jtb.boilyun.cn:61000/pro/5SKAVgdksOp/（pid 328）
