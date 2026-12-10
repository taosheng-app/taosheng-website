// 安卓硬件证明吊销列表的镜像：国内服务器连不上 Google，从这里取。
// 只转发 Google 公开的吊销列表，不经手任何用户数据。边缘缓存 1 小时；格式不对时不转发。
const SOURCE = 'https://android.googleapis.com/attestation/status';

export async function onRequestGet() {
  let upstream;
  try {
    upstream = await fetch(SOURCE, { cf: { cacheTtl: 3600, cacheEverything: true } });
  } catch {
    return new Response('upstream unavailable', { status: 502, headers: { 'cache-control': 'no-store' } });
  }
  if (!upstream.ok) {
    return new Response('upstream ' + upstream.status, { status: 502, headers: { 'cache-control': 'no-store' } });
  }
  const text = await upstream.text();
  try {
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed.entries !== 'object' || parsed.entries === null) throw new Error('shape');
  } catch {
    return new Response('upstream malformed', { status: 502, headers: { 'cache-control': 'no-store' } });
  }
  return new Response(text, {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=3600',
      'x-robots-tag': 'noindex',
    },
  });
}
