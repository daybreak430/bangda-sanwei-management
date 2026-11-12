import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// 发布到 Axhub Enterprise（Runtime API，JSON 文件数组；单文件自包含）。
// Token 读取顺序：环境变量 AXHUB_ENTERPRISE_TOKEN → macOS 钥匙串（服务名 axhub）。凭证不得打印或落盘。
const SERVER = 'http://jtb.boilyun.cn:61000';
const PID = 328; // 邦达集团二期三违管理Demo
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function resolveToken() {
  if (process.env.AXHUB_ENTERPRISE_TOKEN) return process.env.AXHUB_ENTERPRISE_TOKEN.trim();
  return execFileSync('security', ['find-generic-password', '-s', 'axhub', '-a', 'huxiaoguang', '-w'], {
    stdio: ['ignore', 'pipe', 'ignore'],
  }).toString().trim();
}

const file = join(root, '邦达集团三违管理Demo.html');
const payload = JSON.stringify({
  files: [{
    path: 'index.html',
    contentType: 'text/html',
    bodyBase64: readFileSync(file).toString('base64'),
  }],
});

const res = await fetch(`${SERVER}/api/runtime/axhub/html-projects/${PID}/publish`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${resolveToken()}`, 'Content-Type': 'application/json' },
  body: payload,
});
const body = await res.json().catch(() => ({}));
if (body.code === 0 && body.data && body.data.url) {
  console.log(`三违管理Demo（pid ${PID}）发布成功：${SERVER}${body.data.url}`);
} else {
  throw new Error(`发布失败：HTTP ${res.status} ${body.message || body.msg || ''}`);
}
