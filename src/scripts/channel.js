import { source, campaign } from '../../lib/channel.js';
export function initChannel() {
  if (!['taosheng.app','www.taosheng.app'].includes(location.hostname)) return;
  const url = new URL(location.href);
  const src = source(url, document.referrer, navigator.userAgent);
  const tag = campaign(url);
  const params = new URLSearchParams({src});
  if (tag !== 'none') params.set('utm_campaign', tag);
  const send = event => {
    fetch('/api/visit?' + params + '&event=' + event, { method:'POST', credentials:'omit',
      referrerPolicy:'origin', keepalive:true }).catch(() => {});
  };
  let internal = false;
  try { internal = ['taosheng.app','www.taosheng.app'].includes(new URL(document.referrer).hostname); } catch {}
  if (!internal && !document.prerendering) send('landing');
  for (const a of document.querySelectorAll('a[href]')) {
    const target = new URL(a.href, url);
    if (target.origin !== url.origin || a.getAttribute('href').startsWith('#')) continue;
    if (!a.hasAttribute('data-download') && (!/^\/(en\/)?(guide|download|about|changelog|privacy|terms)?\/?$/.test(target.pathname) || (src === 'direct' && tag === 'none'))) continue;
    if (target.searchParams.has('utm_source') || target.searchParams.has('src')) continue;
    for (const [key,value] of params) target.searchParams.set(key,value);
    a.href = target.href;
  }
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a');
    if (!a) return;
    if (a.getAttribute('href') === '#ios-beta') send('ios_guide');
    if (a.hostname === 'testflight.apple.com') send('ios_invite');
    if (a.hasAttribute('data-download') && e.defaultPrevented) send('android_blocked');
  });
  return location.origin + '/?' + params;
}
