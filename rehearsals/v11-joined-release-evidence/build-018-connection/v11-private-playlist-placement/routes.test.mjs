import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {test} from 'node:test';import {Script} from 'node:vm';
import base from '../v11-private-upload-editor/site/.sites-checkout/dist/server/index.js';
import next from './site/dist/server/index.js';
import assets from './site/dist/server/preview018-assets.mjs';
const url='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/';
const req=(name,a=true)=>new Request(url+name,{headers:a?{'oai-authenticated-user-id':'fixture'}:{}});
const exact=['stream-bandit-media-library-v11.0.001-build-018-test.html','stream-bandit-playlists-v11.0.001-build-018-test.html'];
test('real candidate serves only edited private upload and playlist pages, with audited script hashes',async()=>{
 let unchanged=0;
 for(const page of Object.keys(assets).filter(x=>x.endsWith('.html'))){
  const [a,b]=await Promise.all([base.fetch(req(page)),next.fetch(req(page))]);
  const x=await a.text(),y=await b.text();assert.equal(a.status,b.status,page);
  if(!exact.includes(page)){assert.equal(x,y,page);assert.deepEqual([...a.headers],[...b.headers],page);unchanged++;continue;}
  assert.equal((await next.fetch(req(page,false))).status,401);
  assert(y.includes('createPrivatePlaylistClient'));assert.notEqual(x,y);
  assert(!y.includes('service_role'));
  for(const [,s] of y.matchAll(/<script>([\s\S]*?)<\/script>/g)){assert(b.headers.get('content-security-policy').includes("'sha256-"+createHash('sha256').update(s).digest('base64')+"'"));new Script(s);}
 }
 assert.equal(unchanged,20);
});
