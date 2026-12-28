// Only fixed categories cross the network. Never send a referring URL or arbitrary campaign text.
export const bots = /bot|spider|crawl|slurp|preview|headless|python|curl|wget|go-http|okhttp|java\/|facebookexternalhit|early hints/i;
const channels = new Set('direct other search github x xhs douyin bilibili zhihu weibo chat channels group newsletter v2ex telegram reddit youtube producthunt modelscope'.split(' '));
const alias = new Map(Object.entries({xiaohongshu:'xhs',twitter:'x',bili:'bilibili',wx:'chat',wxvideo:'channels',shipinhao:'channels',google:'search',baidu:'search'}));
export function category(raw) {
  const value = String(raw || '').toLowerCase();
  return alias.get(value) || (channels.has(value) ? value : 'other');
}
export function source(url, ref, ua) {
  const tag = url.searchParams.get('utm_source') || url.searchParams.get('src');
  if (tag) return category(tag);
  let host = '';
  try { host = new URL(ref).hostname; } catch {}
  for (const domain of ['github.com','x.com','t.co','twitter.com','xiaohongshu.com','bilibili.com','douyin.com','zhihu.com','weibo.com','v2ex.com','youtube.com','reddit.com','producthunt.com','modelscope.cn','baidu.com','google.com','bing.com','mp.weixin.qq.com']) {
    if (host === domain || host.endsWith('.' + domain))
      return ({'t.co':'x','bing.com':'search','mp.weixin.qq.com':'chat'})[domain] || category(domain.split('.')[0]);
  }
  if (/MicroMessenger/i.test(ua)) return 'chat';
  return host && !['taosheng.app','www.taosheng.app'].includes(host) ? 'other' : 'direct';
}
export function campaign(url) {
  const value = url.searchParams.get('utm_campaign');
  return /^(post|video|ad|qr)[0-9]{2}$/.test(value || '') ? value : 'none';
}
export const kind = (event, channel, campaign) => ['funnel',event,channel,campaign].join(':');
