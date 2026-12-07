# 邦达三违管理 + 双全日 Demo

邦达集团二期专项原型（独立于质量标准化主 Demo），现含**三违管理 / 双全日 / 基本信息**三个模块。PC = Vue 3 + Element Plus，APP = Vant 4 控件层 + 手写页面，两端共用 reactive 数据层。维护纪律见 `AGENTS.md`，接手先读 `docs/交接文档-HANDOFF.md`。

- 本地预览：`npm install && npm run serve` → http://127.0.0.1:4181/
- 构建：`npm run build`（`src/` 三片段 + vendor 内联 → 单文件产物，自包含无外部依赖）
- 基线：`npm run check` / `npm run test:browser` / `node tests/cascade.mjs` / `npm run test:sq` / `npm run test:guide`
- 发布：`npm run publish:axhub`（线上 http://jtb.boilyun.cn:61000/pro/5SKAVgdksOp/）
- GitHub：https://github.com/daybreak430/bangda-sanwei-management

`邦达集团三违管理Demo.html` 是构建产物，禁止手改；改动一律进 `src/`。
