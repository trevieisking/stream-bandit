import test from 'node:test';import assert from 'node:assert/strict';
import w,{beforeSavedSources744 as prior} from '../dist/server/index.js';
import {savedSourcesScript744,savedSourcesHash744} from '../dist/server/private-saved-source744.mjs';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',p=n=>'/v11/connected/stream-bandit-'+n+'-v11.0.001-build-018-test.html',env={V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}},get=(path,auth=true)=>new Request(o+path,{headers:auth?{'oai-authenticated-user-id':'fixture'}:{}});
test('exact Saved page only, new private metadata script and one CSP hash, unsigned forbidden',async()=>{
 const a=await w.fetch(get(p('saved')),env),b=await prior.fetch(get(p('saved')),env);assert.equal(a.status,200);assert.equal((await a.text()).replace('<script>'+savedSourcesScript744+'</script>',''),await b.text());assert.equal(a.headers.get('content-security-policy'),b.headers.get('content-security-policy').replace('; style-src',' '+savedSourcesHash744+'; style-src'));assert.doesNotThrow(()=>new Function(savedSourcesScript744));assert.equal((await w.fetch(get(p('saved'),false),env)).status,401);
 for(const path of [p('library'),p('search'),p('media-library'),p('saved')+'?mode=sample']){const a=await w.fetch(get(path),env),b=await prior.fetch(get(path),env);assert.equal(await a.text(),await b.text());assert.equal(a.headers.get('content-security-policy'),b.headers.get('content-security-policy'));}
});
