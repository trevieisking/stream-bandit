// LOCAL ONLY: deliberate V3 private review, capture and discard in the existing release flow.
import {createHash} from 'node:crypto';
import {jsonResponse} from './group-membership018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html';
const sha=x=>"'sha256-"+createHash('sha256').update(x).digest('base64')+"'",once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Exact command UI anchor changed');return s.replace(a,()=>b);};
export function patchStudioDirectCopyCommandUI770(s){
 try{
  if(!s.includes('directCopyContract769')||!s.includes('renderDirectCopy769'))return null;
  s=once(s," const candidatePanel=()=>q(root,'#accountCandidateResults');",String.raw`
 let directCopyOverlay770=null;
 function clearDirectCopyOverlay770(){const x=directCopyOverlay770;directCopyOverlay770=null;if(x){clearTimeout(x.timer);if(x.modal.open)x.modal.close();x.modal.replaceChildren();x.modal.remove();}}
 root.addEventListener('studio-account-release-clear',clearDirectCopyOverlay770);
 root.addEventListener('studio-account-refresh',clearDirectCopyOverlay770);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clearDirectCopyOverlay770();});
 window.addEventListener('pagehide',clearDirectCopyOverlay770);
 const directCopyButton770=(label,fn)=>{const b=directCopyNode769('button',label);b.type='button';b.className='action';b.onclick=fn;return b;};
 function confirmDirectCopy770(command,description,live,opener,done){
  if(!live()||directCopyOverlay770)return;
  const modal=document.createElement('dialog'),body=document.createElement('section'),foot=document.createElement('div'),note=directCopyNode769('p',''),label=directCopyNode769('label',''),check=document.createElement('input');
  const discard=command.action==='discard',title=discard?'Discard private saved copy':'Save reviewed private copy';
  modal.className='v11-site-impact-overlay';modal.setAttribute('aria-label',title);body.className='v11-site-impact-body';foot.className='actions v11-site-impact-footer';note.setAttribute('role','status');check.type='checkbox';label.append(check,document.createTextNode(discard?' I understand only this saved copy will be discarded.':' I want to save this exact reviewed order privately.'));
  const x={modal,command,busy:false,timer:null};directCopyOverlay770=x;x.timer=setTimeout(()=>{if(directCopyOverlay770===x)clearDirectCopyOverlay770();},Math.max(0,Math.min(2147483647,accountSession.until-Date.now())));
  const current=()=>directCopyOverlay770===x&&modal.open&&live();
  const cancel=directCopyButton770('Cancel',()=>{if(!x.busy){clearDirectCopyOverlay770();if(live())opener.focus({preventScroll:true});}});
  const submit=directCopyButton770(title,async()=>{
   if(!current()||!check.checked||x.busy)return;
   x.busy=true;submit.disabled=cancel.disabled=check.disabled=true;note.textContent=discard?'Discarding this exact private copy…':'Saving this exact reviewed order privately…';
   try{
    const d=await directCopyCall769(x.command,current);
    if(!current())return;
    if(!d){note.textContent='Not confirmed. Retry the same request, or cancel and reopen the saved list to check the result.';submit.textContent='Retry same request';return;}
    clearDirectCopyOverlay770();if(live())await done(d);
   }finally{if(current()){x.busy=false;submit.disabled=cancel.disabled=false;}}
  });submit.disabled=true;check.onchange=()=>submit.disabled=!check.checked;
  body.append(directCopyNode769('h2',title),directCopyNode769('p',description),directCopyNode769('p','Your website draft, media and other saved copies stay unchanged. Publication, restore and playback remain locked.'),label,note);
  foot.append(cancel,submit);modal.append(body,foot);document.body.append(modal);releasePane()?.addEventListener('close',clearDirectCopyOverlay770,{once:true});
  modal.addEventListener('cancel',e=>{e.preventDefault();if(!x.busy)cancel.click();});modal.addEventListener('close',()=>{if(directCopyOverlay770===x)clearDirectCopyOverlay770();});modal.showModal();cancel.focus({preventScroll:true});
 }
 async function showDirectReview770(expected=null){
  const out=candidatePanel(),pane=releasePane();if(!out||!pane?.open||!designReady||!designActive()||dirty()||designBusy||directCopyOverlay770)return;
  const n=++candidateRun,session=accountSession;
  const live=()=>candidateCurrent(n)&&!dirty()&&!designBusy&&accountSession?.token===session?.token&&accountSession?.until===session?.until;
  out.replaceChildren(directCopyNode769('p','Checking exact private media order…'));
  const before=await designCall({action:'read'});if(!live())return;
  if(!before?.siteId||(expected&&(expected.siteId!==before.siteId||expected.revision!==before.revision))){out.textContent='Saved draft changed or is unavailable. Run the website review again.';return;}
  const scope={siteId:before.siteId,siteRevision:before.revision};
  const check=await directReadiness749(before,live);if(!live())return;
  if(!check||!check.placements.some(p=>p.directCount>0)||check.placements.some(p=>p.unavailable||p.staleCount)){out.replaceChildren(directCopyNode769('p','No current direct-inclusive saved order is available. Review the saved groups and bindings first. Existing native and mixed copies use the existing controls.'),directCopyButton770('Back to saved copies',()=>void showCandidates()));return;}
  const r=await directCopyCall769({action:'review',...scope},live);if(!live())return;
  if(!r){out.replaceChildren(directCopyNode769('p','The current direct-inclusive private order could not be verified. Review saved group bindings and try again.'),directCopyButton770('Back to saved copies',()=>void showCandidates()));return;}
  const review=directCopyNode769('section','');review.className='panel sidefield';review.setAttribute('aria-label','Current private media order review');
  const rows=directCopyNode769('section','');renderDirectCopy769(rows,r.placements,false);rows.querySelector('h3').textContent='Reviewed private media order';rows.querySelector('p').textContent='These are current reviewed labels, not a saved copy yet. No provider playback, public access or rights are verified here.';
  review.append(directCopyNode769('h3','Review current private copy'),directCopyNode769('p','Saved revision '+r.siteRevision+' · '+r.entryCount+' titles · '+r.savedCopyCount+' of 5 private copies saved. Nothing published.'),rows);
  const save=directCopyButton770('Save reviewed private copy',()=>{if(!live()||save.disabled)return;
   confirmDirectCopy770({action:'capture',...scope,reviewStamp:r.reviewStamp,candidateId:crypto.randomUUID(),confirmed:true},'Save '+r.entryCount+' titles in the exact reviewed order at revision '+r.siteRevision+'.',live,save,async d=>{await showCandidates();const panel=candidatePanel();if(designActive()&&releasePane()?.open&&panel&&/^\d+ of 5 private candidates saved\./.test([...panel.querySelectorAll(':scope > p')].map(p=>p.textContent).find(x=>x.includes('of 5 private candidates saved'))||'')){const status=directCopyNode769('p',d.changed?'Exact private copy saved. Nothing published.':'This exact private copy was already saved. Nothing published.');status.setAttribute('role','status');panel.prepend(status);}});
  });save.disabled=!r.saveEnabled;
  if(r.existingCopy)review.append(directCopyNode769('p','This exact order already has a saved private copy.'));
  else if(!r.saveEnabled)review.append(directCopyNode769('p','All five saved-copy slots are occupied. Review a copy before deciding whether to discard it.'));
  review.append(save,directCopyButton770('Back to saved copies',()=>{if(live())void showCandidates();}));out.replaceChildren(review);
 }
 const candidatePanel=()=>q(root,'#accountCandidateResults');`);
  s=once(s,"  out.replaceChildren();\n  if(confirmed)",String.raw`
  out.replaceChildren();
  if(r.siteId){const review=directCopyButton770('Review current direct-inclusive copy',()=>{if(live769())void showDirectReview770({siteId:r.siteId,revision:r.revision});});out.append(review);}
  if(confirmed)`);
  s=once(s,"const live=()=>live769()&&card.isConnected;remove.disabled=true;remove.title='Discard connection pending';",String.raw`
    const live=()=>live769()&&card.isConnected;
    remove.onclick=()=>{if(!live()||inspect.disabled||download.disabled)return;confirmDirectCopy770({action:'discard',...scope,requestId:crypto.randomUUID(),confirmed:true},'Discard only the private copy saved '+new Date(item.createdAt).toLocaleString()+' at revision '+item.revision+'.',live,remove,async d=>{await showCandidates();const panel=candidatePanel();if(designActive()&&releasePane()?.open&&panel&&/^\d+ of 5 private candidates saved\./.test([...panel.querySelectorAll(':scope > p')].map(p=>p.textContent).find(x=>x.includes('of 5 private candidates saved'))||'')){const status=directCopyNode769('p',d.changed?'Exact private copy discarded. Your website draft is unchanged.':'This exact private copy was already discarded. Your website draft is unchanged.');status.setAttribute('role','status');panel.prepend(status);}});};`);
  s=once(s,'Studio cannot yet include these direct MP4, WebM or HLS links in its saved playback or saved website copy. Your separate private group Player 2 still works. Saving a new website copy is held here until these items can be included or are removed from the placed groups.','Legacy saved copies do not include direct MP4, WebM or HLS links. Review the exact direct-inclusive private order and save a private copy when its current bindings are verified. Publication and visitor playback remain locked.');
  s=once(s,"+' not included'+(item.staleCount","+' to review'+(item.staleCount");
  // Old readiness remains authoritative for legacy capture. Direct-only case uses distinct V3 review.
  s=once(s,"save.textContent='Save private candidate';save.disabled=!releaseDirect||releaseDirect.issueCount>0;save.onclick=async()=>{",String.raw`
    const directMode770=!!releaseDirect?.placements.some(p=>p.directCount>0);
    save.textContent=directMode770?'Review current direct-inclusive copy':'Save private candidate';
    save.disabled=!releaseDirect||(directMode770?releaseDirect.placements.some(p=>p.unavailable||p.staleCount):releaseDirect.issueCount>0);
    save.onclick=async()=>{
     if(directMode770){if(current()&&!dirty()&&!designBusy)await showDirectReview770({siteId:before.siteId,revision:before.revision});return;}
`);
  return s;
 }catch{return null;}
}
export function mountStudioDirectCopyCommandUI770(inner){return{async fetch(req,env,ctx){
 const r=await inner.fetch(req,env,ctx),u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.has('mode')||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=Date.UTC(2027,0,24))return r;
 const html=await r.text(),h=new Headers(r.headers);let hit=null;
 for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const p=patchStudioDirectCopyCommandUI770(m[2]);if(p){if(hit)return jsonResponse(503,{ok:false});hit={s:m[2],p};}}
 const csp=h.get('content-security-policy')??'';if(!hit||csp.split(sha(hit.s)).length!==2||html.split(hit.s).length!==2)return jsonResponse(503,{ok:false});
 h.set('content-security-policy',csp.replace(sha(hit.s),sha(hit.p)));h.delete('content-length');h.delete('etag');return new Response(html.replace(hit.s,()=>hit.p),{status:r.status,headers:h});
}};}
