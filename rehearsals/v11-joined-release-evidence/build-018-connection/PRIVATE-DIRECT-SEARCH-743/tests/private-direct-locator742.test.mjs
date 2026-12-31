import test from 'node:test';import assert from 'node:assert/strict';
import {beforeDirectSearch743 as w,beforeDirectLocator742 as prior} from '../dist/server/index.js';
import {directLocatorScript742,directLocatorHash742,directSelection742,directLocator742,sameDirectSummary742} from '../dist/server/private-direct-locator742.mjs';
import {hlsPlayerScript,hlsPlayerHash,hlsPlayerPath} from '../dist/server/private-hls-player741.mjs';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',p='/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html',env={V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}},id='00000000-0000-4000-8000-000000000001',get=(path,auth=true)=>new Request(o+path,{headers:auth?{'oai-authenticated-user-id':'fixture'}:{}});
test('strict direct locator parameters and summary, no raw source or cross type',()=>{
 const q=new URLSearchParams({directLink:id,directRevision:'2'});assert.deepEqual(directSelection742(q),{id,revision:2});assert.equal(directLocator742({id,revision:2,providerId:'https://media.example.com/a.mp4'}),o+p+'?'+q);
 for(const s of [q+'&directRevision=2',q+'&savedLink='+id,q+'&token=abc','directLink='+id+'&directRevision=0','directLink='+id+'&directRevision=02','directLink='+id+'&directRevision=9007199254740991','directLink=bad&directRevision=2','directLink='+id])assert.equal(directSelection742(new URLSearchParams(s)),null);
 const x={id,revision:2,provider:'hls',title:'Fixture',description:'Own result',updatedAt:'2026-12-30T00:00:00Z'};assert.ok(sameDirectSummary742(x,x));assert.ok(!sameDirectSummary742(x,{...x,revision:3}));assert.ok(!sameDirectSummary742(x,{...x,providerId:'https://media.example.com/a.mp4'}));assert.ok(!sameDirectSummary742(x,{...x,title:' Fixture'}));assert.ok(!sameDirectSummary742(x,{...x,id:'invalid'}));
});
test('only Media Library script/hash expanded, old HLS child and private gate unchanged',async()=>{
 for(const query of ['', '?directLink='+id+'&directRevision=2','?directLink='+id+'&directRevision=2&directRevision=3','?savedLink='+id+'&revision=1']){
  const a=await w.fetch(get(p+query),env),b=await prior.fetch(get(p+query),env);assert.equal(a.status,200);assert.equal((await a.text()).replace('<script>'+directLocatorScript742+'</script>','<script>'+hlsPlayerScript+'</script>'),await b.text());assert.equal(a.headers.get('content-security-policy'),b.headers.get('content-security-policy').replace(hlsPlayerHash,directLocatorHash742));assert.equal((await w.fetch(get(p+query,false),env)).status,401);
 }
 assert.doesNotThrow(()=>new Function(directLocatorScript742));const a=await w.fetch(get(hlsPlayerPath),env),b=await prior.fetch(get(hlsPlayerPath),env);assert.equal(await a.text(),await b.text());assert.deepEqual([...a.headers],[...b.headers]);
});
