// Keep existing empty-site cancellation overlay and API. Add exact current mixed-placement preflight before both reviews.
import {createHash} from 'node:crypto';
import {retirementScript} from './pristine-site-retirement018.mjs';
import {checkMixedPortable} from './studio-mixed-export-guard-722.mjs';
import {studioMixedSummaryContract} from './studio-mixed-summary-722.mjs';
import {jsonResponse} from './group-membership018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-site-inbox-v11.0.001-build-018-test.html';
const sha=x=>"'sha256-"+createHash('sha256').update(x).digest('base64')+"'",once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Exact cancellation anchor changed');return s.replace(a,()=>b);};
const contract=studioMixedSummaryContract.toString().replaceAll('isUuid(', 'uuid(').replace(' const exact='," const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(x);\n const exact=");
export function patchMixedRetirementScript(s){
 try{
  if(s!==retirementScript)return null;
  s=once(s," async function current(s,n){", " const mixedCheck722=(site,s,n)=>("+checkMixedPortable.toString()+")(site,()=>same(s,n),session,fetch,("+contract+")());\n async function mixedFence722(site,s,n){const result=await mixedCheck722(site,s,n);if(result!=='empty')throw Error(result==='active'?'mixed-active':'mixed-unavailable');}\n function mixedNotice722(error,target,withLink=false){if(error?.message!=='mixed-active'&&error?.message!=='mixed-unavailable')return false;target.textContent=error.message==='mixed-active'?'Detach saved mixed playback placements in Studio Pages before cancelling this website. No placements have been changed.':'Current mixed playback placements could not be checked. Retry before cancelling.';if(withLink&&error.message==='mixed-active'){const link=el('a','Open Studio Pages','action');link.href='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html?mode=account-tool&tool=pages';result.append(link);}return true;}\n async function current(s,n){");
  s=once(s,"const {ok,...d}=await send('/v11/api/private-pristine-site-retirement'","await mixedFence722(site,s,n);const {ok,...d}=await send('/v11/api/private-pristine-site-retirement'");
  s=once(s,"if(!validate(d,site.siteId,site.revision))throw Error('Unverified');return d;","if(!validate(d,site.siteId,site.revision))throw Error('Unverified');await mixedFence722(site,s,n);return d;");
  s=once(s,"catch{if(same(s,n))status.textContent='No current saved private website could be verified.';}","catch(error){if(same(s,n)&&!mixedNotice722(error,status,true))status.textContent='No current saved private website could be verified.';}");
  s=once(s,"catch{if(same(x.s,x.n)&&dialog===dlg){msg.textContent='Cancellation was not confirmed. Close and check current state before another attempt.';cancel.disabled=false;}}","catch(error){if(same(x.s,x.n)&&dialog===dlg){if(!mixedNotice722(error,msg))msg.textContent='Cancellation was not confirmed. Close and check current state before another attempt.';cancel.disabled=false;}}");
  return s;
 }catch{return null;}
}
export function mountStudioMixedRetirement722(inner){return{async fetch(req,env,ctx){
 const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.get('mode')!=='account-pages'||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=Date.UTC(2027,0,24))return r;
 const html=await r.text(),h=new Headers(r.headers),csp=h.get('content-security-policy')??'',script=patchMixedRetirementScript(retirementScript),anchor='<script>'+retirementScript+'</script>';
 if(!script||html.split(anchor).length!==2||csp.split(sha(retirementScript)).length!==2)return jsonResponse(503,{ok:false});
 h.set('content-security-policy',csp.replace(sha(retirementScript),sha(script)));h.delete('content-length');h.delete('etag');return new Response(html.replace(anchor,()=>'<script>'+script+'</script>'),{status:r.status,headers:h});
}};}
