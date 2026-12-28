import { bots, category, campaign, kind } from '../../lib/channel.js';
export async function onRequestPost({ request, env, waitUntil }) {
  const url = new URL(request.url);
  const ua = request.headers.get('user-agent');
  const event = url.searchParams.get('event');
  if (!env.STATS || !ua || bots.test(ua) || request.headers.get('origin') !== url.origin ||
      !['landing','ios_guide','ios_invite','android_blocked'].includes(event))
    return new Response(null, {status:204});
  const day = new Date(Date.now()+8*3600000).toISOString().slice(0,10);
  const bucket = kind(event, category(url.searchParams.get('src')), campaign(url));
  waitUntil(env.STATS.prepare('INSERT INTO downloads (day,kind,n) VALUES (?,?,1) ON CONFLICT(day,kind) DO UPDATE SET n=n+1')
    .bind(day,bucket).run().catch(() => {}));
  return new Response(null,{status:204});
}
