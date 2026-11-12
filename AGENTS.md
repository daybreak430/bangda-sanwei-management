# 邦达三违管理 Demo（独立项目）

从质量标准化主 Demo 拆出的三违管理专项原型（2026-11-13 拆分）：PC 端完整功能 + APP 端三违管理（工作台入口 → 二级页四底部 tab）。

## 代码边界

- `邦达集团三违管理Demo.html` 为**构建产物**，由 `src/` 三片段按序拼装（shell-head → pc → shell-tail），禁止手改产物；改动进片段后 `npm run build`。
- `src/shell-head.html`：外壳（顶部导航 / PC 布局 / APP 手机框 / 弹窗与 toast 基础 DOM 与样式 / bd 设计令牌 / APP 模式弹层宿主 bdLayerHost）。
- `src/pc.html`：通用工具（弹窗 / 轻提示 / 分页库 / 地点 mock）+ 三违管理模块（唯一业务层，含 APP 端页面 swApp）。
- `src/shell-tail.html`：启动与路由（进入三违管理、角色胶囊、PC↔APP 切换、APP 工作台与底部导航）。
- 顶部导航其余模块为禁用占位，不搬运质量标准化业务代码。
- 标准库为《红果煤矿三违考核办法》（红矿发〔2025〕222号）**演示节选 19 条**（覆盖 3 级别 × 6 类别 × 金额档位 × 特殊态），条文为文件原文，不得杜撰。

## APP 端结构（移动版式，不照搬 PC）

- 工作台「三违管理」功能组单一入口 → 二级页接管底部导航为四子 tab：总览 / 罚款管理 / 停班学习 / 重复违规（对应 PC 预警管理）；顶部 `swapp-head` 返回工作台。
- 总览图表指标与 PC 同口径（dashAgg 共用聚合）；右下角 FAB「三违登记」，登记表单复用 PC 弹窗（抽屉化 + 单列表单 + 级联面板壳内弹出）。
- 数据、级联、登记与处置弹窗全部复用 PC 闭包；APP 模式（`body.app-on`）下弹窗贴底抽屉化、toast/级联面板挂入手机壳（`.phone` 为 transform 上下文），弹层宿主由 `bdLayerHost/bdLayerOffset` 决定。
- PC 端「模拟演示」引导属 PC 端：进入 APP 时停止并隐藏其悬浮按钮。

## 验证

- 每次改动后：`npm run check`（拼装一致性 + 脚本语法 + 标记断言）；涉及页面交互跑 `npm run test:browser`（Playwright 冒烟：导航 / 台账 / 登记表单 / 标准库 / 引导 / APP 工作台与二级页四 tab / 登记抽屉 / 罚款筛选 / 学习 / 预警）；级联链路 `node tests/cascade.mjs`。
- 本地预览：`npm run serve` → http://127.0.0.1:4181/

## 发布

- `npm run publish:axhub`（Axhub Runtime API JSON 文件数组；Token 读 macOS 钥匙串，勿打印）。改完即发。
