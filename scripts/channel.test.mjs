import test from 'node:test';
import assert from 'node:assert/strict';
import { source, campaign } from '../lib/channel.js';
import { onRequestGet } from '../functions/api/download-apk.js';
import { onRequestPost } from '../functions/api/visit.js';
const origin = 'https://taosheng.app';
test('渠道优先级、精确域名和活动编号白名单', () => {
 const url = new URL(origin + '/?utm_source=xhs&utm_campaign=video01');
 assert.equal(source(url,'https://github.com','MicroMessenger'),'xhs');
 assert.equal(campaign(url),'video01');
 assert.equal(source(new URL(origin),'https://notgithub.com/',''),'other');
 assert.equal(source(new URL(origin),'https://www.bilibili.com/',''),'bilibili');
 assert.equal(campaign(new URL(origin+'/?utm_campaign=personal')),'none');
});
function context(path,ua='Browser',from=origin) {
 const rows=[], pending=[];
 const env = {STATS:{prepare(){return {bind(day,k){ return {k,run:async()=>rows.push(k)} }}},batch:async a=>rows.push(...a.map(r=>r.k))}};
 return {env,request:new Request(origin+path,{headers:{origin:from,'user-agent':ua}}),waitUntil:p=>pending.push(p),rows,pending};
}
test('拒绝跨站、爬虫和未知事件，不保存自定义参数',async()=>{
 for(const c of [context('/?event=landing','Browser','https://example.com'),context('/?event=landing','bot'),context('/?event=android')]){
  await onRequestPost(c);assert.deepEqual(c.rows,[]);
 }
 const c=context('/?event=ios_invite&src=private&utm_campaign=1234567');
 await onRequestPost(c);assert.deepEqual(c.rows,['funnel:ios_invite:other:none']);
});
test('下载仍走原签名包，旧计数不重计，失败不记',async t=>{
 t.mock.method(globalThis,'fetch',async()=>Response.json({versionName:'0.9.7',apk:{file:'TaoSheng-v0.9.7-arm64.apk'}}));
 const c=context('/api/download-apk?src=xhs&utm_campaign=video01');
 const r=await onRequestGet(c);await Promise.all(c.pending);
 assert.equal(r.status,302);assert.ok(r.headers.get('location').endsWith('/TaoSheng-v0.9.7-arm64.apk'));
 assert.deepEqual(c.rows,['all','funnel:android:xhs:video01']);
 const b=context('/api/download-apk','curl');await onRequestGet(b);assert.deepEqual(b.rows,['bot']);
 fetch.mock.mockImplementation(async()=>new Response(null,{status:500}));
 const f=context('/api/download-apk');assert.equal((await onRequestGet(f)).status,503);assert.deepEqual(f.rows,[]);
});
