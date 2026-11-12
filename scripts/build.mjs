import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const FRAGMENTS = ['shell-head.html', 'pc.html', 'shell-tail.html'];
const OUTPUT = '邦达集团三违管理Demo.html';

const body = FRAGMENTS.map(f => {
  const p = join(root, 'src', f);
  if (!existsSync(p)) throw new Error(`缺少片段: src/${f}`);
  return `<!-- fragment: ${f} -->\n${readFileSync(p, 'utf-8')}`;
}).join('\n');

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
  console.log(`已拼装 ${OUTPUT}（${body.length} 字符，${FRAGMENTS.length} 个片段）`);
}
