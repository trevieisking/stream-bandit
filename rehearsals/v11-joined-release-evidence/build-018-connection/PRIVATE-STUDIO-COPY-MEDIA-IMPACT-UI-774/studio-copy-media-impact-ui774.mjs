// LOCAL ONLY: private upload and external/direct saved link dependency review.
import {createHash} from 'node:crypto';
import {jsonResponse} from './group-membership018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html';
const sha=x=>"'sha256-"+createHash('sha256').update(x).digest('base64')+"'",once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Exact media impact anchor changed');return s.replace(a,()=>b);};
export function mediaCopyImpact774(d,kind,targetId,revision,validate){
 const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===k.length&&k.every(y=>Object.hasOwn(x,y)),num=x=>Number.isSafeInteger(x)&&x>=0;
 const scoped=x=>x.ok===true&&x.kind===kind&&x.targetId===targetId&&x.revision===revision&&x.removalEnabled===false&&x.publishEnabled===false;
 if(!['video','direct','external'].includes(kind)||!exact(d,['ok','kind','targetId','revision','v3Impact','combinedImpact','legacyImpactIncluded','removalEnabled','publishEnabled','playbackEnabled'])||!scoped(d)||d.playbackEnabled!==false)return null;
 const x=d.v3Impact;
 if(!exact(x,['ok','kind','targetId','revision','directInclusiveSavedCopies','legacySavedCopies','combinedSavedCopies','removalEnabled','publishEnabled'])||!scoped(x)||!num(x.directInclusiveSavedCopies)||x.directInclusiveSavedCopies>500||x.legacySavedCopies!==null||x.combinedSavedCopies!==null)return null;
 if(kind!=='video')return d.legacyImpactIncluded===false&&d.combinedImpact===null?{direct:x.directInclusiveSavedCopies}:null;
 const v=d.combinedImpact;if(d.legacyImpactIncluded!==true||typeof validate!=='function'||!validate(v,targetId)||v.savedReleaseCopies<x.directInclusiveSavedCopies)return null;
 return {combined:v,legacy:v.savedReleaseCopies-x.directInclusiveSavedCopies,direct:x.directInclusiveSavedCopies};
}
export function showSavedLinkImpact774({body,dialog,save,token,id,revision,kind,still,validate}){
 const section=document.createElement('section'),title=document.createElement('h3'),status=document.createElement('p'),count=document.createElement('p'),refresh=document.createElement('button');
 section.setAttribute('aria-label','Recorded saved-link dependencies');title.textContent='Review saved website copies';status.setAttribute('role','status');refresh.type='button';refresh.className='action';refresh.textContent='Refresh dependency check';section.append(title,status,count,refresh);body.append(section);
 let generation=0,controller=null,timer=null;const life=new AbortController();
 const current=n=>n===generation&&still()&&!document.hidden&&!life.signal.aborted;
 function clear(text){generation++;controller?.abort();clearTimeout(timer);count.textContent='';status.textContent=text;save.disabled=true;refresh.disabled=false;}
 async function read(){
  if(!still()||document.hidden||life.signal.aborted)return;clear('Checking recorded saved website copies…');const n=generation;controller=new AbortController();refresh.disabled=true;
  try{
   const r=await fetch('/v11/api/private-studio-copy-impact',{method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify({action:'read',kind,targetId:id,revision}),credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.any([controller.signal,life.signal,AbortSignal.timeout(15000)])});
   if(!current(n))return;if(!r.ok)throw Error();const v=validate(await r.json(),kind,id,revision);if(!current(n))return;if(!v)throw Error();
   count.textContent='Direct-inclusive private saved website copies: '+v.direct;status.textContent='This is a partial dependency count, not a complete count of every link or earlier website copy. Removing this link may make saved placements unavailable. The existing removal confirmation still applies.';save.disabled=false;
   timer=setTimeout(()=>{if(current(n))clear('This check has expired. Refresh before removing.');},60000);
  }catch{if(current(n))clear('Could not confirm this partial dependency count. No zero count is assumed. Refresh or cancel.');}
  finally{if(current(n))refresh.disabled=false;}
 }
 refresh.onclick=()=>void read();
 dialog.addEventListener('close',()=>{clear('');life.abort();},{once:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear('Refresh the check before removing.');else if(still())void read();},{signal:life.signal});
 window.addEventListener('pagehide',()=>{clear('');life.abort();},{once:true,signal:life.signal});
 void read();
}
export function patchUploadImpact774(s){
 try{
  if(!s.includes('Recorded upload dependencies')||!s.includes('private-upload-impact'))return null;
  s=once(s,"'/v11/api/private-upload-impact'","'/v11/api/private-studio-copy-impact'");
  s=once(s,"body:JSON.stringify({action:'read',movieId:videoId})","body:JSON.stringify({action:'read',kind:'video',targetId:videoId,revision:null})");
  s=once(s,"if(d?.ok!==true)throw Error('unverified');const {ok,...values}=d;if(!validate(values,videoId))throw Error('unverified');","const copyCounts774=("+mediaCopyImpact774.toString()+")(d,'video',videoId,null,validate),values=copyCounts774?.combined;if(!values)throw Error('unverified');");
  s=once(s,"['Saved release copies',values.savedReleaseCopies]]","['Saved release copies',values.savedReleaseCopies],['Of these: earlier private copies',copyCounts774.legacy],['Of these: direct-inclusive private copies',copyCounts774.direct]]");
  return s;
 }catch{return null;}
}
export function patchSavedLinkImpact774(s,kind){
 try{
  const label=kind==='direct'?'Remove saved direct source?':'Remove saved link?';
  if(!s.includes(label)||!s.includes("if(mode==='remove'){message.textContent='Remove"))return null;
  const anchor=kind==='direct'?"It will not delete the original source or any Mux upload.';save.disabled=false;}":"It will not delete the provider video or any Mux upload.';save.disabled=false;}";
  s=once(s,anchor,anchor.replace("save.disabled=false;","("+showSavedLinkImpact774.toString()+")({body,dialog:d,save,token:s.token,id,revision:record.revision,kind:"+JSON.stringify(kind)+",still,validate:"+mediaCopyImpact774.toString()+"});"));
  return s;
 }catch{return null;}
}
export function mountStudioCopyMediaImpactUI774(inner){return{async fetch(req,env,ctx){
 const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==origin||u.pathname!==path||u.searchParams.has('mode')||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=Date.UTC(2027,0,24))return r;
 let html=await r.text();const h=new Headers(r.headers);let csp=h.get('content-security-policy')??'',hits=[];
 for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const s=m[2];for(const [kind,p] of [['video',patchUploadImpact774(s)],['direct',patchSavedLinkImpact774(s,'direct')],['external',patchSavedLinkImpact774(s,'external')]])if(p)hits.push({kind,s,p});}
 if(hits.length!==3||new Set(hits.map(x=>x.kind)).size!==3)return jsonResponse(503,{ok:false});
 for(const {s,p} of hits){if(csp.split(sha(s)).length!==2||html.split(s).length!==2)return jsonResponse(503,{ok:false});csp=csp.replace(sha(s),sha(p));html=html.replace(s,()=>p);}
 h.set('content-security-policy',csp);h.delete('content-length');h.delete('etag');return new Response(html,{status:r.status,headers:h});
}};}
