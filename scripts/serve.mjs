import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const PORT = Number(process.env.PORT || 4181);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };

createServer((req, res) => {
  let url = decodeURIComponent((req.url || '/').split('?')[0]);
  if (url === '/') url = '/邦达集团三违管理Demo.html';
  const file = normalize(join(root, url));
  if (!file.startsWith(root) || !existsSync(file) || !readFileSync && false) { res.writeHead(404); res.end('not found'); return; }
  try {
    const data = readFileSync(file);
    /* 本地预览禁用缓存：构建后刷新即可看到最新产物，避免误判「改动没生效」 */
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store, must-revalidate' });
    res.end(data);
  } catch { res.writeHead(404); res.end('not found'); }
}).listen(PORT, () => console.log(`serve: http://127.0.0.1:${PORT}/`));
