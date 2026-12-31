// Saved draft export/restore comparison must not silently omit active mixed playback placements.
import {createHash} from 'node:crypto';
import {studioMixedSummaryContract} from './studio-mixed-summary-722.mjs';
import {jsonResponse} from './group-membership018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html';
const sha=x=>"'sha256-"+createHash('sha256').update(x).digest('base64')+"'",once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Exact export anchor changed');return s.replace(a,()=>b);};
export async function checkMixedPortable(record,active,session,fetcher=fetch,contract=studioMixedSummaryContract()){
 try{
  const s=session(),body={siteId:record?.siteId,siteRevision:record?.revision};
  if(!s?.token||!active()||!contract.request(body))return 'unavailable';
  const r=await fetcher('/v11/api/private-studio-mixed-summary',{method:'POST',headers:{authorization:'Bearer '+s.token,'content-type':'application/json'},body:JSON.stringify(body),credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
  if(!active()||session()?.token!==s.token||session()?.until!==s.until||!r.ok||r.headers.get('content-type')?.split(';')[0]!=='application/json')return 'unavailable';
  const d=await r.json();if(!active()||session()?.token!==s.token||session()?.until!==s.until||!contract.result(d,body))return 'unavailable';
  return d.bindings.length?'active':'empty';
 }catch{return 'unavailable';}
}
export function patchMixedExportGuardScript(s){
 try{
  if(!s.includes('studio-account-draft-export')||!s.includes("const data=exportRecord(before)")||!s.includes("const eligibility=await candidateCall({action:'restore-preflight'"))return null;
  // Explicit independent read, exact owner/scope, fail closed. Existing canonical draft serialization and comparison remain unchanged.
  s=once(s,"async function designCall(value){","const mixedPortable722=(record,live)=>("+checkMixedPortable.toString()+")(record,()=>designActive()&&live(),()=>accountSession,fetch,("+studioMixedSummaryContract.toString().replaceAll('isUuid(', 'uuid(').replace(" const exact=", " const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(x);\n const exact=")+")());\n async function designCall(value){");
  s=once(s,"const before=await designCall({action:'read'});if(!live())return;\n     const data=exportRecord(before);","const before=await designCall({action:'read'});if(!live())return;\n     const mixedBefore=await mixedPortable722(before,live);if(!live())return;if(mixedBefore!=='empty'){restoreSummary.textContent=mixedBefore==='active'?'Restore comparison is unavailable while the saved draft has mixed playback placements. Your current placements are preserved.':'Current mixed placements could not be checked. Refresh and compare again.';return;}\n     const data=exportRecord(before);");
  s=once(s,"const after=await designCall({action:'read'});if(!live())return;\n     const earlier=got?.backup;","const after=await designCall({action:'read'});if(!live())return;\n     const mixedAfter=await mixedPortable722(after,live);if(!live())return;if(mixedAfter!=='empty'){restoreSummary.textContent=mixedAfter==='active'?'Restore comparison is unavailable because the saved draft has mixed playback placements.':'Current mixed placements could not be checked. Refresh and compare again.';return;}\n     const earlier=got?.backup;");
  s=once(s,"const before=await designCall({action:'read'});if(!current())return;\n   const data=exportRecord(before);","const before=await designCall({action:'read'});if(!current())return;\n   const mixedBefore=await mixedPortable722(before,current);if(!current())return;if(mixedBefore!=='empty'){hint.textContent=mixedBefore==='active'?'Download unavailable: saved mixed playback placements cannot be included in this file yet. Your placements are preserved.':'Current mixed placements could not be checked. Retry the download.';return;}\n   const data=exportRecord(before);");
  s=once(s,"const after=await designCall({action:'read'});if(!current())return;\n   if(!after||before.siteId!==after.siteId||before.revision!==after.revision||data!==exportRecord(after))","const after=await designCall({action:'read'});if(!current())return;\n   const mixedAfter=await mixedPortable722(after,current);if(!current())return;if(mixedAfter!=='empty'){hint.textContent=mixedAfter==='active'?'Download unavailable: mixed playback placements were found. Your placements are preserved.':'Current mixed placements could not be checked. Retry the download.';return;}\n   if(!after||before.siteId!==after.siteId||before.revision!==after.revision||data!==exportRecord(after))");
  return s;
 }catch{return null;}
}
export function mountStudioMixedExportGuard722(inner){return{async fetch(req,env,ctx){
 const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.has('mode')||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=Date.UTC(2027,0,24))return r;
 const html=await r.text(),h=new Headers(r.headers);let hit=null;for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const p=patchMixedExportGuardScript(m[2]);if(p){if(hit)return jsonResponse(503,{ok:false});hit={s:m[2],p};}}
 const csp=h.get('content-security-policy')??'';if(!hit||csp.split(sha(hit.s)).length!==2||html.split(hit.s).length!==2)return jsonResponse(503,{ok:false});
 h.set('content-security-policy',csp.replace(sha(hit.s),sha(hit.p)));h.delete('content-length');h.delete('etag');return new Response(html.replace(hit.s,()=>hit.p),{status:r.status,headers:h});
}};}
