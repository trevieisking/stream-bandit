// Adds owner readiness output to the existing approved Release preparation overlay only.
import {createHash} from 'node:crypto';
import {studioMixedReleaseReviewContract} from './studio-mixed-release-review-724.mjs';
import {jsonResponse} from './group-membership018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html';
const sha=x=>"'sha256-"+createHash('sha256').update(x).digest('base64')+"'",once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Exact release review anchor changed');return s.replace(a,()=>b);};
export function patchMixedReleaseReviewScript(s){
 try{
  if(!s.includes('mixedPortable722')||!s.includes('studio-account-release-check')||!s.includes('accountDraftExportHint'))return null;
  const contract=studioMixedReleaseReviewContract.toString().replaceAll('isUuid(', 'uuid(').replace(' const exact='," const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(x);\n const exact=");
  s=once(s,"run.onclick=()=>m.dispatchEvent(new Event('studio-account-release-check'));publish.append(run,results);",String.raw`run.onclick=()=>m.dispatchEvent(new Event('studio-account-release-check'));publish.append(run,results);
   const mixedReview=make('button','Review mixed playback readiness','action');mixedReview.type='button';mixedReview.id='accountMixedReview724';mixedReview.onclick=()=>m.dispatchEvent(new Event('studio-account-mixed-review724'));
   const mixedOut=make('div','','sidefield');mixedOut.id='accountMixedReviewResults724';mixedOut.setAttribute('aria-live','polite');publish.append(mixedReview,mixedOut);
`);
  s=once(s," const candidateCall=async payload=>{",String.raw`
 const mixedReviewContract724=(`+contract+String.raw`)();
 let mixedReviewRun724=0,mixedReviewPrevious724=null;
 const clearMixedReview724=()=>{mixedReviewRun724++;mixedReviewPrevious724=null;const out=q(root,'#accountMixedReviewResults724'),button=q(root,'#accountMixedReview724');if(out)out.replaceChildren();if(button){button.disabled=false;button.textContent='Review mixed playback readiness';}};
 root.addEventListener('studio-account-release-clear',clearMixedReview724);
 root.addEventListener('studio-account-refresh',clearMixedReview724);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clearMixedReview724();});
 window.addEventListener('pagehide',clearMixedReview724,{once:true});
 root.addEventListener('studio-account-mixed-review724',async()=>{
  const pane=q(root,'#studio-tool-release'),out=q(root,'#accountMixedReviewResults724'),button=q(root,'#accountMixedReview724');
  if(!pane?.open||!out?.isConnected||!button||button.disabled)return;
  if(!designReady||!designActive()||dirty()||designBusy){clearMixedReview724();out.textContent='Sign in and save any design changes before reviewing mixed playback.';return;}
  const turn=++mixedReviewRun724,session=accountSession,previous=mixedReviewPrevious724;button.disabled=true;out.textContent='Checking exact saved placements and their private audience…';
  const current=()=>turn===mixedReviewRun724&&pane.open&&out.isConnected&&designActive()&&accountSession?.token===session?.token&&accountSession?.until===session?.until&&!dirty()&&!designBusy;
  pane.addEventListener('close',clearMixedReview724,{once:true});
  const call=async request=>{if(!current()||!mixedReviewContract724.request(request))return null;try{const response=await fetch('/v11/api/private-studio-mixed-release-review',{method:'POST',headers:{authorization:'Bearer '+session.token,'content-type':'application/json'},body:JSON.stringify(request),credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(25000)});if(!current()||!response.ok||response.headers.get('content-type')?.split(';')[0]!=='application/json')return null;const value=await response.json();return current()&&mixedReviewContract724.result(value,request)?value:null;}catch{return null;}};
  const reset=message=>{mixedReviewPrevious724=null;button.textContent='Review mixed playback readiness';out.textContent=message;};
  const node=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el;};
  try{
   const before=await designCall({action:'read'});if(!current())return;if(!before?.siteId||!before.revision){reset('Saved website unavailable. Try again.');return;}
   if(previous&&(previous.siteId!==before.siteId||previous.siteRevision!==before.revision)){reset('The saved website changed. Open a fresh review.');return;}
   const request={siteId:before.siteId,siteRevision:before.revision,reviewStamp:previous?.stamp??null},first=await call(request);if(!current())return;
   if(!first){reset('Mixed playback readiness could not be checked. Nothing has been released.');return;}
   if(first.state==='changed'){reset('The saved order, source or audience changed. Open a fresh review.');return;}
   if(first.state==='review-limit'){reset('There are too many saved placements to check together. Nothing has been released.');return;}
   const after=await designCall({action:'read'});if(!current())return;if(!after||after.siteId!==before.siteId||after.revision!==before.revision){reset('The saved website changed. Open a fresh review.');return;}
   const again=await call({...request,reviewStamp:first.reviewStamp});if(!current())return;
   if(!again||JSON.stringify(again)!==JSON.stringify(first)){reset('The saved order, source or audience changed during the review. Open a fresh review.');return;}
   mixedReviewPrevious724={siteId:before.siteId,siteRevision:before.revision,stamp:first.reviewStamp};button.textContent='Recheck this mixed review';out.replaceChildren();
   out.append(node('p','Private readiness review · Saved revision '+before.revision+' · Not published.'));
   out.append(node('p','Attaching a group does not give a visitor access. Public intent still needs separate rights, source and customer access checks. Publishing remains disabled.'));
   if(first.state==='empty'){out.append(node('p','No active saved mixed placements.'));return;}
   for(const placement of first.placements){const section=document.createElement('section');section.className='panel sidefield';const pg=after.state.pages.find(x=>x.id===placement.pageId);section.append(node('strong',pg?.title||'Saved page'));
    if(placement.state==='needs-review'){section.append(node('p','Saved placement changed. Open Pages and menus to review its exact order again. No stale titles are shown.'));out.append(section);continue;}
    const list=document.createElement('ol');for(const entry of placement.entries){const label=entry.hold==='private-external-link'?'Private external link':entry.hold==='private-native'?'Private video':entry.hold==='separate-public-proof-required'?'Public intent · separate proof required':'Audience not recorded · withheld';list.append(node('li',entry.title+' · '+label));}section.append(list);out.append(section);
   }
  }finally{if(turn===mixedReviewRun724&&button.isConnected){button.disabled=false;if(!current())clearMixedReview724();}}
 });
 const candidateCall=async payload=>{`);
  return s;
 }catch{return null;}
}
export function mountStudioMixedReleaseReviewUI724(inner){return{async fetch(req,env,ctx){
 const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.has('mode')||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=Date.UTC(2027,0,24))return r;
 const html=await r.text(),h=new Headers(r.headers);let hit=null;for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const p=patchMixedReleaseReviewScript(m[2]);if(p){if(hit)return jsonResponse(503,{ok:false});hit={s:m[2],p};}}
 const csp=h.get('content-security-policy')??'';if(!hit||csp.split(sha(hit.s)).length!==2||html.split(hit.s).length!==2)return jsonResponse(503,{ok:false});
 h.set('content-security-policy',csp.replace(sha(hit.s),sha(hit.p)));h.delete('content-length');h.delete('etag');return new Response(html.replace(hit.s,()=>hit.p),{status:r.status,headers:h});
}};}
