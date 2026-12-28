import { bots as BOT_UA, source, campaign, kind } from '../../lib/channel.js';
const RELEASE_BASE =
  'https://modelscope.cn/models/OpenRecode/TaoSheng-releases/resolve/master/';
const STABLE_VERSION = /^\d+(?:\.\d+)+$/;
const HEADERS = { 'cache-control': 'no-store' };

// 下载计数：绑定了 D1（STATS，库 taosheng-stats）才记，没绑定或出错时跳过，不影响下载。
// 表 downloads(day, kind, n)，day 为北京时间；kind 见 db/schema.sql。
async function count(env, request) {
  const db = env.STATS;
  if (!db) return;
  const day = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
  const ua = request.headers.get('user-agent') || '';
  const ref = request.headers.get('referer') || '';
  let kinds;
  if (!ua || BOT_UA.test(ua)) {
    kinds = ['bot'];
  } else {
    const url = new URL(request.url);
    kinds = ['all', kind('android', source(url, ref, ua), campaign(url))];
    if (/MicroMessenger/i.test(ua)) kinds.push('wechat');
    let path = '';
    try { path = new URL(ref).pathname; } catch {}
    if (/^\/en(\/|$)/.test(path)) kinds.push('en');
  }
  const stmt = db.prepare(
    'INSERT INTO downloads (day, kind, n) VALUES (?1, ?2, 1) ' +
    'ON CONFLICT (day, kind) DO UPDATE SET n = n + 1',
  );
  await db.batch(kinds.map((k) => stmt.bind(day, k)));
}

export async function onRequestGet({ request, env, waitUntil }) {
  try {
    const response = await fetch(new URL('update.json', RELEASE_BASE), {
      signal: AbortSignal.timeout(8000),
      cf: { cacheTtl: 0 },
    });
    if (!response.ok) throw new Error('ModelScope manifest unavailable');

    const { versionName, apk } = await response.json();
    const filename = `TaoSheng-v${versionName}-arm64.apk`;
    if (typeof versionName !== 'string' || !STABLE_VERSION.test(versionName) ||
        apk?.file !== filename) {
      throw new Error('Invalid stable APK in ModelScope manifest');
    }

    try { waitUntil(count(env, request).catch(() => {})); } catch {}
    return new Response(null, {
      status: 302,
      headers: { ...HEADERS, location: new URL(filename, RELEASE_BASE).href },
    });
  } catch {
    return new Response(
      '魔搭下载暂时不可用，请稍后重试。ModelScope download unavailable. Please try again later.',
      {
        status: 503,
        headers: { ...HEADERS, 'content-type': 'text/plain; charset=utf-8' },
      },
    );
  }
}
