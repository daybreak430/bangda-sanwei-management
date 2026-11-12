import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const html = readFileSync(join(root, '邦达集团三违管理Demo.html'), 'utf-8');

const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
let fail = 0;
scripts.forEach((code, i) => {
  try { new Script(code); } catch (e) { fail++; console.error(`脚本段 ${i} 语法错误: ${e.message}`); }
});
const markers = [
  ['三违管理', '顶部导航'],
  ["code:'TB-29'", '节选条款 TB-29'],
  ['红矿发〔2025〕222号', '版本口径'],
];
markers.forEach(([m, label]) => { if (!html.includes(m)) { fail++; console.error(`缺少标记: ${label}（${m}）`); } });
const stdCount = (html.match(/lv:'(?:一般|严重|特别严重)三违'/g) || []).length;
if (stdCount !== 19) { fail++; console.error(`节选条款数应为 19，实得 ${stdCount}`); }
console.log(fail ? `检查失败（${fail} 项）` : `检查通过：脚本 ${scripts.length} 段，节选条款 19 条`);
process.exit(fail ? 1 : 0);
