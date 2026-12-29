// Enrich the existing read-only release review with current recorded owner declaration status.
import {createHash} from 'node:crypto';
import {studioMixedReleaseReviewContract} from './studio-mixed-release-review-724.mjs';
import {studioMixedRightsReviewContract} from './studio-mixed-rights-review-725.mjs';
import {jsonResponse} from './group-membership018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html';
const sha=x=>"'sha256-"+createHash('sha256').update(x).digest('base64')+"'",once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Exact rights review anchor changed');return s.replace(a,()=>b);};
const embedded=fn=>fn.toString().replaceAll('isUuid(', 'uuid(').replace(' const exact='," const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(x);\n const exact=");
export function patchMixedRightsReviewScript725(s){
 try{
  if(!s.includes('mixedReviewContract724')||!s.includes('accountMixedReviewResults724'))return null;
  s=once(s,embedded(studioMixedReleaseReviewContract),embedded(studioMixedRightsReviewContract));
  s=once(s,"'/v11/api/private-studio-mixed-release-review'","'/v11/api/private-studio-mixed-rights-review'");
  s=once(s,'The saved order, source or audience changed. Open a fresh review.','The saved order, source, audience or rights declaration changed. Open a fresh review.');
  s=once(s,'The saved order, source or audience changed during the review. Open a fresh review.','The saved order, source, audience or rights declaration changed during the review. Open a fresh review.');
  s=once(s,"Attaching a group does not give a visitor access. Public intent still needs separate rights, source and customer access checks. Publishing remains disabled.","Attaching a group does not give a visitor access. A recorded owner declaration is not licence verification. Public release still needs source, rights and customer access checks. Publishing remains disabled.");
  s=once(s,"list.append(node('li',entry.title+' · '+label));",String.raw`const requested=entry.requestedVisibility==='public'?'Public requested':entry.requestedVisibility==='private'?'Private requested':'Visibility not recorded';const rights={'private-link-only':'Private link only','not-eligible':'No eligible declaration record','not-recorded':'Declaration not recorded','withdrawn':'Declaration withdrawn','source-changed':'Source changed · declaration needs review','current-declaration':'Current owner declaration · not verified'}[entry.rightsState];list.append(node('li',entry.title+' · '+label+' · '+requested+' · '+rights));`);
  return s;
 }catch{return null;}
}
export function mountStudioMixedRightsReviewUI725(inner){return{async fetch(req,env,ctx){
 const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.has('mode')||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=Date.UTC(2027,0,24))return r;
 const html=await r.text(),h=new Headers(r.headers);let hit=null;for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const p=patchMixedRightsReviewScript725(m[2]);if(p){if(hit)return jsonResponse(503,{ok:false});hit={s:m[2],p};}}
 const csp=h.get('content-security-policy')??'';if(!hit||csp.split(sha(hit.s)).length!==2||html.split(hit.s).length!==2)return jsonResponse(503,{ok:false});
 h.set('content-security-policy',csp.replace(sha(hit.s),sha(hit.p)));h.delete('content-length');h.delete('etag');return new Response(html.replace(hit.s,()=>hit.p),{status:r.status,headers:h});
}};}
