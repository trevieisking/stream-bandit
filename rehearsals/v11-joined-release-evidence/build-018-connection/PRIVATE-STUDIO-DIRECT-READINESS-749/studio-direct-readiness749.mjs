import {createHash} from 'node:crypto';
import {parseGroupRequest,GroupError,groupFailure,jsonResponse,isUuid} from './group-membership018.mjs';
import {actorFor} from './private-accessibility018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',publishableKey='sb_publishable_1wHhSq2xo0XBwsKXO_64HQ_xyVY9xRN',route='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html',cutoff=Date.UTC(2027,0,24);
export const studioDirectReadinessPath749='/v11/api/private-studio-direct-readiness';
export function studioDirectReadinessContract749(){
 const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===k;
 const id=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(x),rev=x=>Number.isSafeInteger(x)&&x>=1&&x<Number.MAX_SAFE_INTEGER,fp=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x),count=(x,n)=>Number.isSafeInteger(x)&&x>=0&&x<=n;
 const request=x=>exact(x,'siteId,siteRevision')&&id(x.siteId)&&rev(x.siteRevision);
 function result(d,v){if(!exact(d,'issueCount,ok,placements,publishEnabled,reviewStamp,siteId,siteRevision,state')||d.ok!==true||d.siteId!==v.siteId||d.siteRevision!==v.siteRevision||d.publishEnabled!==false||!fp(d.reviewStamp)||!Array.isArray(d.placements)||d.placements.length>120||!count(d.issueCount,120))return false;
  let seen=new Set(),issues=0;for(const x of d.placements){if(!exact(x,'blockId,directCount,kind,pageId,staleCount,unavailable')||!id(x.pageId)||!id(x.blockId)||!['playlist','channel','collection'].includes(x.kind)||!count(x.directCount,20)||!count(x.staleCount,20)||x.directCount+x.staleCount>20||typeof x.unavailable!=='boolean'||x.unavailable&&(x.directCount||x.staleCount))return false;const k=x.pageId+':'+x.blockId;if(seen.has(k))return false;seen.add(k);if(x.unavailable||x.directCount||x.staleCount)issues++;}
  return issues===d.issueCount&&d.state===(issues?'needs-review':'clear');
 }
 return{request,result};
}
export function makeStudioDirectReadinessHandler749({fetcher=fetch,verifyActor=actorFor,isVisitor=r=>!!r.headers.get('oai-authenticated-user-id')?.trim(),now=Date.now}={}){
 const c=studioDirectReadinessContract749();return async req=>{try{
 const {auth,value:v}=await parseGroupRequest(req,{origin,path:studioDirectReadinessPath749,isVisitor,maxBytes:1024});if(now()>=cutoff)throw new GroupError(403);if(!c.request(v))throw new GroupError(400);
 const opts={projectUrl,publishableKey,fetcher},a=await verifyActor(auth,opts);if(!isUuid(a))throw new GroupError(403);
 const r=await fetcher(projectUrl+'/rest/v1/rpc/sb_v11_private_studio_direct_readiness',{method:'POST',headers:{authorization:auth,apikey:publishableKey,accept:'application/json','content-type':'application/json'},body:JSON.stringify({p_site:v.siteId,p_revision:v.siteRevision}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
 if(!r.ok)throw new GroupError([400,401,403,409].includes(r.status)?r.status:503);const d=await r.json();if(!c.result(d,v)||await verifyActor(auth,opts)!==a||now()>=cutoff)throw new GroupError(403);return jsonResponse(200,d);
 }catch(e){return groupFailure(e);}};
}
const sha=x=>"'sha256-"+createHash('sha256').update(x).digest('base64')+"'",once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Readiness anchor changed');return s.replace(a,()=>b);};
export function patchStudioDirectReadiness749(s){
 if(!s.includes('mixedReviewPrevious724')||!s.includes('mixedCapturePending732')||!s.includes('Review mixed playback readiness'))return null;
 try{
  s=once(s," const candidateDisplay732=",String.raw`
 const directReadinessContract749=(`+studioDirectReadinessContract749.toString()+String.raw`)();
 async function directReadiness749(before,current){
  const session=accountSession,cmd={siteId:before.siteId,siteRevision:before.revision};
  const valid=()=>current()&&designActive()&&accountSession?.token===session?.token&&accountSession?.until===session?.until&&!dirty();
  if(!valid()||!directReadinessContract749.request(cmd))return null;
  try{const r=await fetch('/v11/api/private-studio-direct-readiness',{method:'POST',headers:{authorization:'Bearer '+session.token,'content-type':'application/json'},body:JSON.stringify(cmd),credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(20000)});if(!valid()||!r.ok)return null;const d=await r.json();return valid()&&directReadinessContract749.result(d,cmd)?d:null;}catch{return null;}
 }
 function appendDirectReadiness749(out,d,before){
  const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n;};const section=document.createElement('section');section.className='panel sidefield';section.setAttribute('aria-label','Direct links in saved Studio groups');
  section.append(el('h3','Direct links in saved Studio groups'));
  if(!d.issueCount)section.append(el('p','No direct-link exclusions were found in the checked saved groups. Other release checks still apply.'));
  else{
   section.append(el('p','Studio cannot yet include these direct MP4, WebM or HLS links in its saved playback or saved website copy. Your separate private group Player 2 still works. Saving a new website copy is held here until these items can be included or are removed from the placed groups.'));
   for(const item of d.placements){if(!item.unavailable&&!item.directCount&&!item.staleCount)continue;const pg=before.state?.pages?.find(x=>x.id===item.pageId);const i=pg?.blocks?.findIndex(x=>x.id===item.blockId);section.append(el('p',(pg?.title||'Saved page')+(Number.isInteger(i)&&i>=0?' · Block '+(i+1):'')+' · '+(item.unavailable?'Cannot verify this group':item.directCount+' direct link'+(item.directCount===1?'':'s')+' not included'+(item.staleCount?' · '+item.staleCount+' stale assignment(s) need review':''))));}
  }
  out.append(section);
 }
 const candidateDisplay732=`);
  // Existing mixed review must check exact direct readiness twice around the previous review.
  s=once(s,"const request={siteId:before.siteId,siteRevision:before.revision,reviewStamp:previous?.stamp??null},first=await call(request);", "const directBefore=await directReadiness749(before,current);if(!current())return;if(!directBefore){reset('Direct-link readiness could not be checked. Nothing released.');return;}const request={siteId:before.siteId,siteRevision:before.revision,reviewStamp:previous?.stamp??null},first=await call(request);");
  s=once(s,"mixedReviewPrevious724={siteId:before.siteId,siteRevision:before.revision,stamp:first.reviewStamp,state:first.state};button.textContent='Recheck this mixed review';out.replaceChildren();","const directAfter=await directReadiness749(after,current);if(!current())return;if(!directAfter||JSON.stringify(directAfter)!==JSON.stringify(directBefore)){reset('Direct-link assignments changed or could not be checked. Open a fresh review.');return;}mixedReviewPrevious724={siteId:before.siteId,siteRevision:before.revision,stamp:first.reviewStamp,state:directAfter.issueCount?'needs-review':first.state};button.textContent='Recheck this mixed review';out.replaceChildren();appendDirectReadiness749(out,directAfter,after);");
  // General release check gets the same exact read-only warning, even when no supplemental mixed binding exists.
  s=once(s,"out.replaceChildren();const info=document.createElement('p');info.textContent='Checked saved revision '","const releaseDirect=await directReadiness749(after,current);if(!current())return;out.replaceChildren();if(releaseDirect)appendDirectReadiness749(out,releaseDirect,after);else{const warning=document.createElement('p');warning.textContent='Direct-link readiness unavailable. Check again before saving a new website copy.';out.append(warning);}const info=document.createElement('p');info.textContent='Checked saved revision '");
  s=once(s,"save.textContent='Save private candidate';save.onclick=async()=>{","save.textContent='Save private candidate';save.disabled=!releaseDirect||releaseDirect.issueCount>0;save.onclick=async()=>{");
  // Guard the existing UI save action, including unbound legacy placements. The existing server capture contracts remain unchanged.
  s=once(s,"const scope=await mixedPortable722(before,current);if(!current())return;", "const directCheck=await directReadiness749(before,current);if(!current())return;if(!directCheck||directCheck.issueCount){const notice=candidatePanel();if(notice){notice.replaceChildren();if(directCheck)appendDirectReadiness749(notice,directCheck,before);else notice.textContent='Direct-link readiness could not be checked. No new saved copy requested.';}if(current())save.disabled=false;return;}const scope=await mixedPortable722(before,current);if(!current())return;");
  // Recheck after confirmation immediately before requesting capture-mixed, so a newly assigned direct link doesn't vanish silently.
  s=once(s,"const {token,...pending}=mixedCapturePending732;\n       await showCandidates({action:'capture-mixed'", "const finalDirect=await directReadiness749(before,current);if(!current())return;if(!finalDirect||JSON.stringify(finalDirect)!==JSON.stringify(directCheck)||finalDirect.issueCount){const notice=candidatePanel();if(notice)notice.textContent='Direct-link readiness changed. Review again; no new saved copy requested.';if(current())save.disabled=false;return;}const {token,...pending}=mixedCapturePending732;\n       await showCandidates({action:'capture-mixed'");
  s=once(s,"if(scope==='empty'){await showCandidates({action:'capture',siteId:before.siteId,revision:before.revision});}","if(scope==='empty'){const checked=await directReadiness749(before,current);if(!current())return;if(!checked||JSON.stringify(checked)!==JSON.stringify(directCheck)||checked.issueCount){const notice=candidatePanel();if(notice)notice.textContent='Direct-link readiness changed. Review again; no new saved copy requested.';if(current())save.disabled=false;return;}await showCandidates({action:'capture',siteId:before.siteId,revision:before.revision});}");
  return s;
 }catch{return null;}
}
export function mountStudioDirectReadiness749(inner,{handler=makeStudioDirectReadinessHandler749()}={}){return{async fetch(req,env,ctx){const u=new URL(req.url);if(u.pathname===studioDirectReadinessPath749)return env?.V11_PLAYLIST_DB?handler(req):jsonResponse(404,{ok:false});const r=await inner.fetch(req,env,ctx);if(req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.has('mode')||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff||!r.headers.get('content-type')?.includes('text/html'))return r;const html=await r.text(),h=new Headers(r.headers),csp=h.get('content-security-policy')??'';let hit=null;for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const q=patchStudioDirectReadiness749(m[2]);if(q){if(hit)return jsonResponse(503,{ok:false});hit={old:m[2],next:q};}}if(!hit||csp.split(sha(hit.old)).length!==2||html.split(hit.old).length!==2)return new Response(html,r);h.set('content-security-policy',csp.replace(sha(hit.old),sha(hit.next)));h.delete('content-length');h.delete('etag');return new Response(html.replace(hit.old,()=>hit.next),{status:r.status,headers:h});}};}
