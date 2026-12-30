import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {beforeDirectLocator742 as w,beforeHlsPlayer741 as prior} from '../dist/server/index.js';
import {hlsPlayerPath,hlsPlayerScript,hlsPlayerHash} from '../dist/server/private-hls-player741.mjs';
import {directPlayerScript,directPlayerHash,directPlayerPath} from '../dist/server/private-direct-player740.mjs';
import {childHtml,childCsp} from '../dist/server/private-hls-player-child741.mjs';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',env={V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}},p='/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html',get=(path,auth=true,method='GET',origin=o)=>new Request(origin+path,{method,headers:auth?{'oai-authenticated-user-id':'fixture'}:{}});
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
test('HLS child exact owner gate and narrow static sandbox headers',async()=>{
 assert.equal((await w.fetch(get(hlsPlayerPath,false),env)).status,401);assert.equal((await w.fetch(get(hlsPlayerPath+'?source=x'),env)).status,404);assert.equal((await w.fetch(get(hlsPlayerPath,true,'POST'),env)).status,404);assert.equal((await w.fetch(get(hlsPlayerPath,true,'GET','https://wrong.example.com'),env)).status,401);assert.equal((await w.fetch(get(hlsPlayerPath),{})).status,404);
 const r=await w.fetch(get(hlsPlayerPath),env);assert.equal(r.status,200);assert.equal(await r.text(),childHtml);assert.equal(r.headers.get('cache-control'),'private, no-store');assert.equal(r.headers.get('referrer-policy'),'no-referrer');assert.equal(r.headers.get('content-security-policy'),childCsp+'; sandbox allow-scripts; frame-ancestors '+o);
 const scripts=[...childHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);assert.equal(scripts.length,2);for(const s of scripts)assert.ok(childCsp.includes(hash(s)));assert.ok(childCsp.includes("worker-src 'none'"));assert.ok(scripts[1].includes("connect-src '+url.origin"));assert.doesNotThrow(()=>new Function(scripts[0]));assert.doesNotThrow(()=>new Function(scripts[1]));assert.equal(await(await w.fetch(get(hlsPlayerPath,true,'HEAD'),env)).text(),'');
});
test('only saved direct source UI adds HLS child, earlier child unchanged',async()=>{
 const a=await w.fetch(get(p),env),b=await prior.fetch(get(p),env);assert.equal(a.status,200);assert.equal((await a.text()).replace('<script>'+hlsPlayerScript+'</script>','<script>'+directPlayerScript+'</script>'),await b.text());assert.equal(a.headers.get('content-security-policy'),b.headers.get('content-security-policy').replace(directPlayerHash,hlsPlayerHash).replace(o+directPlayerPath,o+directPlayerPath+' '+o+hlsPlayerPath));assert.doesNotThrow(()=>new Function(hlsPlayerScript));assert.equal((await w.fetch(get(p,false),env)).status,401);
 const old=await prior.fetch(get(directPlayerPath),env),current=await w.fetch(get(directPlayerPath),env);assert.equal(await current.text(),await old.text());assert.deepEqual([...current.headers],[...old.headers]);
});
