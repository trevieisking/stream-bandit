import test from 'node:test';import assert from 'node:assert/strict';
import worker,{beforeToolsReadability} from '../dist/server/index.js';
import {toolsReadabilityRoute} from '../dist/server/tools-readability018.mjs';
import {adminReadabilityHash} from '../dist/server/admin-readability018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',url=n=>origin+'/v11/connected/stream-bandit-'+n+'-v11.0.001-build-018-test.html',req=(u,sign=true)=>new Request(u,{headers:sign?{'oai-authenticated-user-id':'fictional'}:{}}),env={V11_PLAYLIST_DB:{prepare(){throw Error('no DB')}}};
test('Only Tools and Policy Centre use existing saved readability, all document words and script values retained',async()=>{
 for(const n of ['tools','policy-centre']){
 const r=await worker.fetch(req(url(n)),env),old=await beforeToolsReadability.fetch(req(url(n)),env),html=await r.text(),original=await old.text();assert.equal(r.status,200);
 assert(html.includes('data-tools-readability'));assert(html.includes("accessibility-preferences"));assert.equal(html.replace(/<style data-tools-readability>[\s\S]*?<\/style>/,'').replace(/<script>\(function mountViewingReadability\(\)[\s\S]*?<\/script>/,''),original);
 assert(r.headers.get('content-security-policy').split(';').find(x=>x.trim().startsWith('script-src')).includes(adminReadabilityHash));assert.equal((await worker.fetch(req(url(n),false),env)).status,401);
 }
 for(const n of ['library','artwork-prep','future-pricing','creator-admin','about','platform-moderation'])assert.equal(await(await worker.fetch(req(url(n)),env)).text(),await(await beforeToolsReadability.fetch(req(url(n)),env)).text());
 assert(!toolsReadabilityRoute(new URL(url('tools')+'?tool=a&tool=b')));assert(!toolsReadabilityRoute(new URL(url('tools').replace(origin,'https://fictional.invalid'))));
});
