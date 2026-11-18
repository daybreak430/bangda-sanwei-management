# 邦达三违管理 Demo（独立项目）

从质量标准化主 Demo 拆出的三违管理专项原型（2026-11-13 拆分）。**PC 端为 Vue 3 + Element Plus 真组件应用（2026-11-13 全量重写）；APP 端为 Vant 风格原生实现**，两端共用同一 reactive 数据层。

## 代码边界

- `邦达集团三违管理Demo.html` 为**构建产物**：`scripts/build.mjs` 按 shell-head → **vendor 内联（vue.global.prod + element-plus dist + zh-cn 语言包 + index.css，来自 node_modules，单文件自包含不依赖 CDN）** → pc → shell-tail 拼装；禁止手改产物；改动进片段后 `npm run build`。依赖 `npm i vue element-plus`。
- `src/shell-head.html`：外壳（顶部导航 / PC 布局 / APP 手机框 / 弹窗 toast 基础 DOM / bd 设计令牌 / bdLayerHost 弹层宿主 / lucide 图标 symbols）。
- `src/pc.html` 四层：
  1. 通用工具（轻提示 / APP 弹窗 openModal / 地点 mock）；
  2. **共享数据层 `window.SWStore`（Vue reactive）**——标准库 29 条 / 台账 47 条 / 学习 12 条 / 预警 11 条 / 级别 / UI 状态，PC 与 APP 经同一代理读写、弹窗保存即双端同步；`window.SWH` 纯助手；
  3. 业务层 IIFE：侧栏 / 页签路由（setPage）/ 动作委托路由（APP→原生弹窗，PC→`swPc.action`）/ **APP 端（Vant 风格：swapp 四子 tab 页 + 抽屉表单 + 级联底部弹层 sheet）** / 演示引导（目标经 dlgEl/modalPrimary 指向 el-dialog）；
  4. **PC 端 Vue 应用**：`#sw-pc-tpl` x-template + createApp 挂 `#main`——五页面（三违总览/三违台账/三违标准/停班学习/重复违规；罚款管理已并入台账：收缴指标+缴纳列+导出处罚台账 xlsx，2026-11-18）（el-table / el-pagination / el-select / el-date-picker / el-cascader hover 级联）+ 十二个 el-dialog（el-form 校验 / el-descriptions / el-timeline / el-alert / el-upload picture-card）+ ElMessage；`ElementPlusLocaleZhCn` 中文语言包。
- `src/shell-tail.html`：启动与路由（角色胶囊 / PC↔APP 切换与弹层宿主迁移 / APP 工作台与底部导航 / 三违二级子 tab 壳）。
- 顶部导航其余模块为禁用占位；标准库为《昌兴煤矿全员查"三违"反"三违"管理制度》（昌矿发〔2026〕39号）**演示节选 29 条**，条文为文件原文，不得杜撰。角色胶囊两档：**安监部（默认，承担台账 / 开单 / 缴纳登记）**与集团管理员；财务人员角色已移除（2026-11-17）。

## 关键约定

- PC 加功能改 Vue 模板与 setup（`window.swPc` 动作表）；APP 加页面改业务层 swapp 段。两端共用数据只经 `SWStore`。
- Element 全局：`Vue` / `ElementPlus` 命名空间（**ElMessage 需从 ElementPlus 解构，非独立全局**）/ `ElementPlusLocaleZhCn`。
- 只读控件白底（Element 规范）；图标一律 lucide 内联 symbols，勿用 unicode 字符。

## 验证

- 每次改动后：`npm run check`（拼装一致 + 脚本段语法 + 标记 / 29 条断言）；`npm run test:browser`（73 项冒烟：导航 / 台账指标·上报人·导出 xlsx·角色门禁（缴纳登记限安监部）·分页·重复违规引擎聚合（RV_PROFILES 多矿口径档案，随台账实时算） / EP 登记表单 / 级联 / 标准库 / 停班·预警分页 / 引导 / APP 四子 tab 全链路 / 双端同步 / 包保管理）；`node tests/cascade.mjs`（26 项：PC el-cascader hover 多列 + 条款与地点搜索建议面板 + 保存链路 + APP sheet）。
- 本地预览：`npm run serve` → http://127.0.0.1:4181/

## 发布

- `npm run publish:axhub`（Axhub Runtime API JSON 文件数组；Token 读 macOS 钥匙串，勿打印）。改完即发。产物含 vendor ≈ 1.7MB（内联后自包含）。
