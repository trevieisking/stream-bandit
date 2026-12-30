import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {beforeHlsPlayer741 as w,beforeDirectPlayer740 as prior} from '../dist/server/index.js';
import {directPlayerPath,directPlayerScript,directPlayerHash} from '../dist/server/private-direct-player740.mjs';
import {directDraftScript} from '../dist/server/private-direct-draft739.mjs';
import {childHtml,childCsp} from '../dist/server/private-direct-player-child740.mjs';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',env={V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}},p='/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html',get=(path,auth=true,method='GET',origin=o)=>new Request(origin+path,{method,headers:auth?{'oai-authenticated-user-id':'fixture'}:{}});
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
test('exact private child route, no unsigned or query, CSP header sandbox + frame ancestors and exact script hash',async()=>{
 assert.equal((await w.fetch(get(directPlayerPath,false),env)).status,401);
 assert.equal((await w.fetch(get(directPlayerPath+'?source=x'),env)).status,404);
 assert.equal((await w.fetch(get(directPlayerPath,true,'POST'),env)).status,404);
 assert.equal((await w.fetch(get(directPlayerPath,true,'GET','https://wrong.example.com'),env)).status,401);
 assert.equal((await w.fetch(get(directPlayerPath),{})).status,404);
 const r=await w.fetch(get(directPlayerPath),env);assert.equal(r.status,200);assert.equal(await r.text(),childHtml);assert.equal(r.headers.get('cache-control'),'private, no-store');assert.equal(r.headers.get('referrer-policy'),'no-referrer');assert.equal(r.headers.get('content-security-policy'),childCsp+'; sandbox allow-scripts; frame-ancestors '+o);
 const j=childHtml.match(/<script>([\s\S]*?)<\/script>/)[1];assert.ok(childCsp.includes(hash(j)));assert.ok(childCsp.includes("connect-src 'none'"));assert.doesNotThrow(()=>new Function(j));assert.ok(!childHtml.includes('sessionStorage'));assert.ok(!childHtml.includes('supabase.co'));
 assert.equal(await(await w.fetch(get(directPlayerPath,true,'HEAD'),env)).text(),'');
});
test('parent only exact Media Library changed, existing source UI preserved and only exact child frame CSP added',async()=>{
 const a=await w.fetch(get(p),env),b=await prior.fetch(get(p),env);assert.equal(a.status,200);assert.equal((await a.text()).replace('<script>'+directPlayerScript+'</script>','<script>'+directDraftScript+'</script>'),await b.text());
 assert.equal(a.headers.get('content-security-policy'),b.headers.get('content-security-policy').replace(hash(directDraftScript),directPlayerHash).replace('frame-src https://www.youtube-nocookie.com/embed/ https://player.vimeo.com/video/','frame-src https://www.youtube-nocookie.com/embed/ https://player.vimeo.com/video/ '+o+directPlayerPath));
 assert.doesNotThrow(()=>new Function(directPlayerScript));assert.equal((await w.fetch(get(p,false),env)).status,401);assert.equal((await w.fetch(new Request(o+'/v11/api/private-direct-source-draft',{method:'POST',headers:{origin:o,'content-type':'application/json'},body:'{"action":"list"}'}),env)).status,401);
});
