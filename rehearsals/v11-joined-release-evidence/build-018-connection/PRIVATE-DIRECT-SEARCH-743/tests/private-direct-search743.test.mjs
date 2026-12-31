import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import w,{beforeDirectSearch743 as prior} from '../dist/server/index.js';
import {projectDirectSearch743,projectQuickDirect743,directHeaderSearch743,directHeaderSearchHash743,directFullSearch743,directFullSearchHash743} from '../dist/server/private-direct-search743.mjs';
import {headerPrivateDirectory736,headerPrivateDirectory736Hash} from '../dist/server/header-private-directory736.mjs';
import {externalFullSearchScript} from '../dist/server/private-external-search733.mjs';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',p=n=>'/v11/connected/stream-bandit-'+n+'-v11.0.001-build-018-test.html',env={V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}},id='00000000-0000-4000-8000-000000000001',get=(path,auth=true)=>new Request(o+path,{headers:auth?{'oai-authenticated-user-id':'fixture'}:{}}),hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
test('strict direct search projection exact owner summaries including all 3 kinds; no source URL',()=>{
 const x={id,revision:2,provider:'hls',title:'Fixture',description:'Private note',updatedAt:'2026-12-30T00:00:00Z'};
 for(const [provider,terms] of [['hls','HLS M3U8'],['mp4','MP4'],['webm','WEBM']]){const d={ok:true,drafts:[{...x,provider}]},v=projectDirectSearch743(d);assert.deepEqual(v,{rows:[{kind:'external',title:x.title,description:x.description,terms,url:'stream-bandit-media-library-v11.0.001-build-018-test.html?directLink='+id+'&directRevision=2',privateDirectory:true}],atLimit:false});assert.equal(projectQuickDirect743(d).rows[0].externalLink,v.rows[0].url);}
 for(const d of [{ok:true,drafts:[{...x,providerId:'https://media.example.com/a.m3u8'}]},{ok:true,drafts:[x,x]},{ok:true,drafts:[{...x,revision:0}]},{ok:true,drafts:[{...x,provider:'vimeo'}]},{ok:true,drafts:[{...x,updatedAt:'wrong'}]},{ok:true,drafts:[x],ownerId:id},{ok:false,drafts:[]}])assert.throws(()=>projectDirectSearch743(d));
 assert.deepEqual(projectDirectSearch743({ok:true,drafts:[]}),{rows:[],atLimit:false});
});
test('only exact existing header and full search script hashes change; gate stays closed',async()=>{
 for(const route of [p('library'),p('search')+'?q=Fictional&type=external&order=best',p('media-library'),p('studio')+'?mode=sample']){
 const a=await w.fetch(get(route),env),b=await prior.fetch(get(route),env);assert.equal(a.status,b.status);let expected=await b.text(),csp=b.headers.get('content-security-policy');if(expected.includes('<script>'+headerPrivateDirectory736+'</script>')){expected=expected.replace('<script>'+headerPrivateDirectory736+'</script>','<script>'+directHeaderSearch743+'</script>');csp=csp.replace(headerPrivateDirectory736Hash,directHeaderSearchHash743);}if(route.startsWith(p('search'))){expected=expected.replace('<script>'+externalFullSearchScript+'</script>','<script>'+directFullSearch743+'</script>');csp=csp.replace(hash(externalFullSearchScript),directFullSearchHash743);}assert.equal(await a.text(),expected);assert.equal(a.headers.get('content-security-policy'),csp);assert.equal((await w.fetch(get(route,false),env)).status,401);}
 assert.doesNotThrow(()=>new Function(directHeaderSearch743));assert.doesNotThrow(()=>new Function(directFullSearch743));
});
