import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import worker,{beforePrivateGenreLocator738 as base} from '../dist/server/index.js';
import {privateGenreLocator,genreLocatorScript,genreLocatorHash} from '../dist/server/private-genre-locator738.mjs';
import {creatorGenreScript,creatorGenreHash} from '../dist/server/private-creator-genres018.mjs';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',id='11111111-1111-4111-8111-111111111111',p='/v11/connected/stream-bandit-genres-v11.0.001-build-018-test.html',env={V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}};
test('private genre link only fixed private library route and exact UUID',()=>{
 const u=new URL(privateGenreLocator(id));assert.equal(u.origin,o);assert.equal(u.searchParams.get('genre'),'@private-genre:'+id);assert.equal(u.pathname,'/v11/connected/stream-bandit-library-v11.0.001-build-018-test.html');for(const bad of [null,'x',id+'?token=x',id.toUpperCase().replace('1','A'),'https://evil.example',id+'#'])assert.equal(privateGenreLocator(bad),null);
 assert.equal(genreLocatorHash,"'sha256-"+createHash('sha256').update(genreLocatorScript).digest('base64')+"'");assert.doesNotThrow(()=>new Function(genreLocatorScript));
});
test('exact genre route only, approved controls preserved, scoped CSP change, anonymous denied',async()=>{
 const get=(path,sign=true)=>new Request(o+path,{headers:sign?{'oai-authenticated-user-id':'fictional'}:{}});
 const a=await worker.fetch(get(p),env),b=await base.fetch(get(p),env);assert.equal(a.status,200);const x=await a.text();assert.ok(x.includes('Share private genre'));assert.equal(x.replace('<script>'+genreLocatorScript+'</script>','<script>'+creatorGenreScript+'</script>'),await b.text());assert.equal(a.headers.get('content-security-policy').replace(genreLocatorHash,creatorGenreHash),b.headers.get('content-security-policy'));assert.equal((await worker.fetch(get(p,false),env)).status,401);const other='/v11/connected/stream-bandit-library-v11.0.001-build-018-test.html';assert.equal(await (await worker.fetch(get(other),env)).text(),await(await base.fetch(get(other),env)).text());
});
