/**
 * POST /api/stats-cc —— taosheng.cc（国内服务器）每小时报一次下载计数，汇总进 D1 的 downloads 表。
 *
 * 请求：Authorization: Bearer <CC_STATS_TOKEN>，正文 { rows: [{ day, kind, n }] }，n 是 cc 站当天该类的累计数。
 * 用 cc_totals 记住上次报到多少，只把增量加进 downloads，所以重复报、报失败后补报都不会重复计。
 * kind：all / wechat / en / bot 并入官网总数；cc 单独记 cc 站的真人下载数。
 */
const KINDS = new Set(['all', 'wechat', 'en', 'bot', 'cc']);
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

async function sameSecret(a, b) {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(a)), crypto.subtle.digest('SHA-256', enc.encode(b))]);
  return crypto.subtle.timingSafeEqual(x, y);
}

export async function onRequestPost({ request, env }) {
  const token = env.CC_STATS_TOKEN;
  const auth = request.headers.get('authorization') || '';
  if (!token || !env.STATS || !(await sameSecret(auth, `Bearer ${token}`))) return json({ error: 'unauthorized' }, 401);

  let rows;
  try { ({ rows } = await request.json()); } catch { return json({ error: 'bad json' }, 400); }
  if (!Array.isArray(rows) || rows.length === 0 || rows.length > 100) return json({ error: 'bad rows' }, 400);
  for (const r of rows) {
    if (!r || !DAY.test(r.day) || !KINDS.has(r.kind) || !Number.isInteger(r.n) || r.n < 0 || r.n > 1e7) return json({ error: 'bad row' }, 400);
  }

  const db = env.STATS;
  const add = db.prepare(
    'INSERT INTO downloads (day, kind, n) ' +
    'SELECT ?1, ?2, MAX(0, ?3 - COALESCE((SELECT n FROM cc_totals WHERE day = ?1 AND kind = ?2), 0)) ' +
    'WHERE true ON CONFLICT (day, kind) DO UPDATE SET n = n + excluded.n',
  );
  const seen = db.prepare(
    'INSERT INTO cc_totals (day, kind, n) VALUES (?1, ?2, ?3) ' +
    'ON CONFLICT (day, kind) DO UPDATE SET n = MAX(n, excluded.n)',
  );
  // D1 的 batch 是一个事务，按顺序执行：先按旧的累计数算增量，再更新累计数
  await db.batch(rows.flatMap((r) => [add.bind(r.day, r.kind, r.n), seen.bind(r.day, r.kind, r.n)]));
  return json({ ok: true, rows: rows.length });
}
