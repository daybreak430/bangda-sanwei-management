# 邦达三违管理 Demo（独立项目）

从质量标准化主 Demo 拆出的三违管理专项原型（2026-11-13 拆分）：PC 端完整功能 + APP 空壳（工作台占位，待开发三违 APP 版）。

## 代码边界

- `邦达集团三违管理Demo.html` 为**构建产物**，由 `src/` 三片段按序拼装（shell-head → pc → shell-tail），禁止手改产物；改动进片段后 `npm run build`。
- `src/shell-head.html`：外壳（顶部导航 / PC 布局 / APP 手机框 / 弹窗与 toast 基础 DOM 与样式 / bd 设计令牌）。
- `src/pc.html`：通用工具（弹窗 / 轻提示 / 分页库 / 地点 mock）+ 三违管理模块（唯一业务层）。
- `src/shell-tail.html`：启动与路由（进入三违管理、角色胶囊、PC↔APP 切换、APP 占位页）。
- 顶部导航其余模块为禁用占位，不搬运质量标准化业务代码；APP 侧仅保留框架与「三违管理」占位入口。
- 标准库为《红果煤矿三违考核办法》（红矿发〔2025〕222号）**演示节选 19 条**（覆盖 3 级别 × 6 类别 × 金额档位 × 特殊态），条文为文件原文，不得杜撰。

## 验证

- 每次改动后：`npm run check`（拼装一致性 + 脚本语法 + 标记断言）；涉及页面交互跑 `npm run test:browser`（Playwright 冒烟：导航 / 台账 / 登记表单 / 标准库 / 引导 / APP 切换）。
- 本地预览：`npm run serve` → http://127.0.0.1:4181/

## 发布

- `npm run publish:axhub`（Axhub Runtime API JSON 文件数组；Token 读 macOS 钥匙串，勿打印）。改完即发。
