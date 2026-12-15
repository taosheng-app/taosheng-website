// taosheng.cc 版构建结果检查：不能出现 GitHub、意见墙和 taosheng.app 的网页链接，填了备案号时每页底部都要有，没填时不能残留旧号。
// 用法：SITE_VARIANT=cc npm run build && node scripts/check-cc.mjs
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const DIR = 'dist-cc';
const BANNED = [/github\.com/i, /githubusercontent/i, /wall\.taosheng\.app/i, /https:\/\/taosheng\.app/i, /cloudflareinsights/i];
const ICP = (await readFile('src/data/site.ts', 'utf8')).match(/export const ICP = '([^']*)'/)[1];
// App 用的官方服务发现文件本来就指向 api.taosheng.app，原样保留
const SKIP = new Set(['official-service.json', 'official-service.json.sig']);

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (/\.(html|xml|txt|json|js|css|webmanifest)$/.test(e.name) && !SKIP.has(e.name)) yield p;
  }
}

const problems = [];
let pages = 0;
for await (const file of walk(DIR)) {
  const text = await readFile(file, 'utf8');
  for (const re of BANNED) {
    const m = text.match(re);
    if (m) problems.push(`${file}: 出现 ${m[0]}`);
  }
  if (file.endsWith('.html') && !file.includes('/shots/')) {
    pages++;
    if (ICP ? !text.includes(ICP) : /ICP备\d/.test(text)) problems.push(`${file}: ${ICP ? '缺备案号' : '残留旧备案号'}`);
  }
}
if (pages < 10) problems.push(`只找到 ${pages} 个页面，构建可能不完整`);
if (problems.length) {
  console.error(`taosheng.cc 检查没通过：\n${problems.join('\n')}`);
  process.exit(1);
}
console.log(`taosheng.cc 检查通过：${pages} 个页面`);
