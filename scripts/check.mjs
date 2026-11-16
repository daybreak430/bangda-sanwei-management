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
  ["code:'HX-05'", '节选条款 HX-05（红线）'],
  ["code:'YZ-01'", '节选条款 YZ-01'],
  ["code:'YB-03'", '节选条款 YB-03'],
  ["AMT_BY_LV=", '级别档位金额表'],
  ["昌矿发〔2026〕39号", '昌兴制度文号'],
  ['昌矿发〔2026〕39号', '版本口径'],
];
markers.forEach(([m, label]) => { if (!html.includes(m)) { fail++; console.error(`缺少标记: ${label}（${m}）`); } });
const stdCount = (html.match(/\{code:'[A-Z]+-\d+',lv:'/g) || []).length; // 按「编号+级别」连写统计（三违标准条目特有形态）
if (stdCount !== 29) { fail++; console.error(`节选条款数应为 29，实得 ${stdCount}`); }
console.log(fail ? `检查失败（${fail} 项）` : `检查通过：脚本 ${scripts.length} 段，节选条款 29 条`);
process.exit(fail ? 1 : 0);
