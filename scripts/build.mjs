import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const FRAGMENTS = ['shell-head.html', 'pc.html', 'shell-tail.html'];
const OUTPUT = '邦达集团三违管理Demo.html';

/* vendor：内联发行包（单文件自包含，不依赖 CDN）；zh-cn 语言包须在 element-plus 主体之后 use？否——locale 是 IIFE 全局，顺序无关，use 时传入即可 */
const VENDOR = [
  ['node_modules/vue/dist/vue.global.prod.js', 'script'],
  ['node_modules/element-plus/dist/index.full.min.js', 'script'],
  ['node_modules/element-plus/dist/locale/zh-cn.min.js', 'script'],
  ['node_modules/element-plus/dist/index.css', 'style'],
  /* vant（APP 端真组件）：UMD 外部依赖全局 Vue（与 EP 同一实例），先 vue 后 vant */
  ['node_modules/vant/lib/vant.min.js', 'script'],
  ['node_modules/vant/lib/index.css', 'style'],
];

const vendorHtml = VENDOR.map(([rel, kind]) => {
  const p = join(root, rel);
  if (!existsSync(p)) throw new Error(`缺少 vendor: ${rel}（先 npm i vue element-plus vant）`);
  const body = readFileSync(p, 'utf-8');
  return kind === 'script'
    ? `<!-- vendor: ${rel} -->\n<script>\n${body}\n</script>`
    : `<!-- vendor: ${rel} -->\n<style>\n${body}\n</style>`;
}).join('\n');

const parts = FRAGMENTS.map(f => {
  const p = join(root, 'src', f);
  if (!existsSync(p)) throw new Error(`缺少片段: src/${f}`);
  return `<!-- fragment: ${f} -->\n${readFileSync(p, 'utf-8')}`;
});

/* vendor 注入在外壳之后、业务片段之前（EP 样式在 bd 令牌之后加载，两者选择器互不覆盖） */
const assembled = `${parts[0]}\n${vendorHtml}\n${parts.slice(1).join('\n')}`;
/* 构建指纹：运行时用它做「新版发布后缓存自愈」校验（shell-tail bdSelfHeal） */
const crypto = await import('node:crypto');
const buildId = crypto.createHash('sha256').update(assembled).digest('hex').slice(0, 10);
const body = assembled.replace('__BD_BUILD__', buildId);
if (!body.includes(buildId)) throw new Error('构建指纹注入失败');

const out = join(root, OUTPUT);
if (process.argv.includes('--check')) {
  const current = existsSync(out) ? readFileSync(out, 'utf-8') : '';
  if (current !== body) {
    console.error('拼装一致性校验失败：主入口与 src/ 片段不同步，请运行 npm run build');
    process.exit(1);
  }
  console.log('拼装一致性校验通过');
} else {
  writeFileSync(out, body);
  console.log(`已拼装 ${OUTPUT}（${body.length} 字符，${FRAGMENTS.length} 个片段 + ${VENDOR.length} 个 vendor）`);
}
