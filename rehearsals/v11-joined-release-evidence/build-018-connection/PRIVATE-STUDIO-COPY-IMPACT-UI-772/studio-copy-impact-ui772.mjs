// LOCAL ONLY. Existing Studio website and account closure review consume exact combined impact.
import {createHash} from 'node:crypto';
import {jsonResponse} from './group-membership018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',prefix='/v11/connected/stream-bandit-',tail='-v11.0.001-build-018-test.html';
const sha=x=>"'sha256-"+createHash('sha256').update(x).digest('base64')+"'",once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Exact impact UI anchor changed');return s.replace(a,()=>b);};
export function combinedImpactEnvelope772(d,kind,targetId,revision){
 const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===k.length&&k.every(y=>Object.hasOwn(x,y)),num=x=>Number.isSafeInteger(x)&&x>=0;
 const scoped=x=>x.ok===true&&x.kind===kind&&x.targetId===targetId&&x.revision===revision&&x.removalEnabled===false&&x.publishEnabled===false;
 if(!['site','account'].includes(kind)||!exact(d,['ok','kind','targetId','revision','v3Impact','combinedImpact','legacyImpactIncluded','removalEnabled','publishEnabled','playbackEnabled'])||!scoped(d)||d.playbackEnabled!==false||d.legacyImpactIncluded!==true)return null;
 const x=d.v3Impact,v=d.combinedImpact;
 if(!exact(x,['ok','kind','targetId','revision','directInclusiveSavedCopies','legacySavedCopies','combinedSavedCopies','removalEnabled','publishEnabled'])||!scoped(x)||!num(x.legacySavedCopies)||!num(x.directInclusiveSavedCopies)||x.directInclusiveSavedCopies>500||!num(x.combinedSavedCopies)||x.legacySavedCopies+x.directInclusiveSavedCopies!==x.combinedSavedCopies||kind==='site'&&x.combinedSavedCopies>5||!v||typeof v!=='object'||Array.isArray(v)||v.savedReleaseCopies!==x.combinedSavedCopies)return null;
 return {combined:v,legacy:x.legacySavedCopies,direct:x.directInclusiveSavedCopies};
}
export function patchStudioImpactUI772(s){
 try{
  if(!s.includes('siteImpactOverlay')||!s.includes('validSiteImpact'))return null;
  s=once(s,"  function render(d){\n   const groups=","  function render(d,copyCounts772){\n   const groups=");
  s=once(s,"['Saved release copies',d.savedReleaseCopies],['Member records'","['Saved release copies',d.savedReleaseCopies],['Of these: earlier private copies',copyCounts772.legacy],['Of these: direct-inclusive private copies',copyCounts772.direct],['Member records'");
  s=once(s,"'/v11/api/private-site-draft-impact-v2'","'/v11/api/private-studio-copy-impact'");
  s=once(s,"body:JSON.stringify({action:'read',siteId:before.siteId,revision:before.revision}),cache:'no-store'","body:JSON.stringify({action:'read',kind:'site',targetId:before.siteId,revision:before.revision}),cache:'no-store'");
  s=once(s,"const {ok,...d}=data;if(!validSiteImpact(d,before.siteId,before.revision))throw Error('unverified');","const copyCounts772=("+combinedImpactEnvelope772.toString()+")(data,'site',before.siteId,before.revision),d=copyCounts772?.combined;if(!d||!validSiteImpact(d,before.siteId,before.revision))throw Error('unverified');");
  s=once(s,"render(d);status.textContent='Observed just now","render(d,copyCounts772);status.textContent='Observed just now");
  return s;
 }catch{return null;}
}
export function patchClosureImpactUI772(s){
 try{
  if(!s.includes("section.id='v11ClosureImpact'")||!s.includes('account-closure-impact-v7'))return null;
  s=once(s,"'/v11/api/account-closure-impact-v7'","'/v11/api/private-studio-copy-impact'");
  s=once(s,"body:'{\"action\":\"read\"}'","body:JSON.stringify({action:'read',kind:'account',targetId:null,revision:null})");
  s=once(s,"const {ok,...v}=d;if(!validate(v)","const copyCounts772=("+combinedImpactEnvelope772.toString()+")(d,'account',null,null),v=copyCounts772?.combined;if(!v||!validate(v)");
  s=once(s,"['Saved release copies',v.savedReleaseCopies],['Creator-owned membership records'","['Saved release copies',v.savedReleaseCopies],['Of these: earlier private copies',copyCounts772.legacy],['Of these: direct-inclusive private copies',copyCounts772.direct],['Creator-owned membership records'");
  return s;
 }catch{return null;}
}
export function mountStudioCopyImpactUI772(inner){return{async fetch(req,env,ctx){
 const r=await inner.fetch(req,env,ctx),u=new URL(req.url),studio=u.pathname===prefix+'studio'+tail&&!u.searchParams.has('mode'),closure=u.pathname===prefix+'settings'+tail&&u.searchParams.get('tab')==='privacy'&&u.searchParams.get('mode')!=='sample';
 if(req.method!=='GET'||u.origin!==origin||!(studio||closure)||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=Date.UTC(2027,0,24))return r;
 const html=await r.text(),h=new Headers(r.headers);let hit=null;
 for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const p=studio?patchStudioImpactUI772(m[2]):patchClosureImpactUI772(m[2]);if(p){if(hit)return jsonResponse(503,{ok:false});hit={s:m[2],p};}}
 const csp=h.get('content-security-policy')??'';if(!hit||csp.split(sha(hit.s)).length!==2||html.split(hit.s).length!==2)return jsonResponse(503,{ok:false});
 h.set('content-security-policy',csp.replace(sha(hit.s),sha(hit.p)));h.delete('content-length');h.delete('etag');return new Response(html.replace(hit.s,()=>hit.p),{status:r.status,headers:h});
}};}
