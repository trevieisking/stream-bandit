import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
const base=process.argv[2]||'../.sites-checkout/dist/server/',origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',prefix='/v11/connected/',p=n=>'stream-bandit-'+n+'-v11.0.001-build-018-test.html',id='11111111-1111-4111-8111-111111111111',cutoff=Date.UTC(2027,0,24);
const calls=[];let dbCalls=0;
globalThis.fetch=async(input,opts={})=>{const u=new URL(typeof input==='string'?input:input.url);calls.push(u.pathname);return Response.json({ok:false},{status:401});};
const {default:worker}=await import(base+'index.js');
const {default:assets}=await import(base+'preview018-assets.mjs');
const names=[...Object.keys(assets).filter(x=>x.endsWith('.html')),...['creator-pricing','creator-admin','platform-owner-admin','platform-moderation','policy-centre','future-pricing','tools','artwork-prep'].map(p),'stream-bandit-creator-review-11.002.002-test.html','stream-bandit-submit-video-11.002.001-test.html'];
const variants=[...new Set([...names,...['privacy','accessibility'].map(t=>p('settings')+'?tab='+t),p('studio')+'?mode=legacy',p('studio')+'?mode=sample',p('studio')+'?mode=account-pages',...['pages','forms','groups','library'].map(t=>p('studio')+'?mode=account-tool&tool='+t),p('site-preview')+'?mode=account-pages&page='+id,p('site-contact')+'?mode=account-contact',p('site-inbox')+'?mode=account-pages',p('player')+'?id='+id+'&studioPage='+id+'&play=1'])];
const paths=[...new Set(fs.readdirSync(base).filter(n=>n.endsWith('.mjs')).flatMap(n=>[...fs.readFileSync(join(base,n),'utf8').matchAll(/(?:export const |[,;]\s*)\w+Path\s*=\s*['"](\/v11\/api\/[^'"]+)['"]/g)].map(x=>x[1])))].sort();
paths.push('/v11/api/owner-preflight');paths.sort();
const data={
 '/v11/api/private-creator-groups':{action:'read',kind:'channel'},
 '/v11/api/private-mixed-playlist-draft':{action:'choices'},
 '/v11/api/private-upload-playlist-append':{action:'read',movieId:id},
 '/v11/api/private-upload-group-append':{action:'read',movieId:id},
 '/v11/api/private-upload-genre-append':{action:'read',movieId:id},
 '/v11/api/private-studio-genre':{action:'list',pageId:id,revision:1},
 '/v11/api/studio-notifications':{action:'summary'},
 '/v11/api/group-membership':{action:'read',videoId:id},
 '/v11/api/creator-review':{action:'overview'}
};
const auth={'oai-authenticated-user-id':'fictional',origin,authorization:'Bearer a.b.c','content-type':'application/json'};
const env={V11_PLAYLIST_DB:{prepare(){dbCalls++;throw Error('fictional DB denied')}}};
const sha=x=>createHash('sha256').update(x).digest('hex');
const phases={};
for(const [name,now] of [['before',cutoff-1],['at',cutoff],['after',cutoff+1]]){
 Date.now=()=>now;const routes={},api={};
 for(const v of variants){
  calls.length=0;dbCalls=0;
  const req=new Request(origin+prefix+v,{headers:auth}),r=await worker.fetch(req,env),html=await r.text();
  const unsigned=await worker.fetch(new Request(origin+prefix+v),env);
  const csp=r.headers.get('content-security-policy')??'';
  const hashes=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m=>!/\bsrc\s*=|type\s*=\s*["']application\/(json|ld\+json)/i.test(m[1])).map(m=>"'sha256-"+createHash('sha256').update(m[2]).digest('base64')+"'");
  routes[v]={status:r.status,hash:sha(html),unsigned:unsigned.status,cspBad:hashes.filter(h=>!csp.includes(h)).length,network:calls.length,db:dbCalls};
 }
 for(const path of paths){
  const method=path.endsWith('policy-original')?'GET':'POST',url=origin+path+(method==='GET'?'?policy=terms':''),body=method==='GET'||path.endsWith('owner-preflight')?{}:{body:JSON.stringify(data[path]??{action:'read'})};
  calls.length=0;dbCalls=0;
  const a=await worker.fetch(new Request(url,{method,headers:auth,...body}),env);
  const signedCalls=[...calls],signedDb=dbCalls;calls.length=0;dbCalls=0;
  const b=await worker.fetch(new Request(url,{method,headers:{origin,'content-type':'application/json'},...body}),env);
  api[path]={signed:a.status,unsigned:b.status,providerCalls:signedCalls,db:signedDb,unsignedProviderCalls:[...calls],unsignedDb:dbCalls};
 }
 phases[name]={routes,api};
}
Date.now=()=>cutoff-1;
for(const [name,env2] of [['missingBinding',{}],['explicitFlagAndBinding',{...env,V11_PRIVATE_PLAYLIST_PILOT:'owner-preview-only'}]]){
 Date.now=()=>cutoff;const api={};for(const path of paths){const method=path.endsWith('policy-original')?'GET':'POST',url=origin+path+(method==='GET'?'?policy=terms':''),body=method==='GET'||path.endsWith('owner-preflight')?{}:{body:JSON.stringify(data[path]??{action:'read'})};calls.length=0;dbCalls=0;const r=await worker.fetch(new Request(url,{method,headers:auth,...body}),env2);api[path]={signed:r.status,providerCalls:[...calls],db:dbCalls};}
 const routes={};for(const v of variants){calls.length=0;dbCalls=0;const r=await worker.fetch(new Request(origin+prefix+v,{headers:auth}),env2),html=await r.text();const unsigned=await worker.fetch(new Request(origin+prefix+v),env2);const csp=r.headers.get('content-security-policy')??'';const hashes=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m=>!/\bsrc\s*=|type\s*=\s*["']application\/(json|ld\+json)/i.test(m[1])).map(m=>"'sha256-"+createHash('sha256').update(m[2]).digest('base64')+"'");routes[v]={status:r.status,hash:sha(html),unsigned:unsigned.status,cspBad:hashes.filter(h=>!csp.includes(h)).length,network:calls.length,db:dbCalls};}
 phases[name]={api,routes};
}
console.log(JSON.stringify({cutoff:new Date(cutoff).toISOString(),pathCount:paths.length,routeCount:variants.length,phases},null,2));
