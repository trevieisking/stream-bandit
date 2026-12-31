// LOCAL ONLY: read-only V3 Studio list, review and export using the exact server route.
import {createHash} from 'node:crypto';
import {studioDirectCopyContract768} from './studio-direct-copy-api768.mjs';
import {isUuid,jsonResponse} from './group-membership018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html';
const sha=x=>"'sha256-"+createHash('sha256').update(x).digest('base64')+"'",once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Exact copy UI anchor changed');return s.replace(a,()=>b);};
export function patchStudioDirectCopyUI769(s){
 try{
  if(!s.includes('candidateDisplay732')||!s.includes('directReadiness749'))return null;
  s=once(s,' const candidatePanel=()=>q(root,\'#accountCandidateResults\');',String.raw`
 const directCopyContract769=(()=>{const isUuid=(`+isUuid.toString()+String.raw`);return (`+studioDirectCopyContract768.toString()+String.raw`)();})();
 const directCopyCall769=async (v,live)=>{
  if(!live()||!directCopyContract769.request(v))return null;
  const token=accountSession?.token,until=accountSession?.until;
  const current=()=>live()&&accountSession?.token===token&&accountSession?.until===until;
  try{const r=await fetch('/v11/api/private-studio-direct-copy',{method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify(v),credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(30000)});
   if(!r.ok||!current()||r.headers.get('content-type')?.split(';')[0]!=='application/json')return null;const d=await r.json();return current()&&directCopyContract769.result(d,v)?d:null;
  }catch{return null;}
 };
 const directCopyList769=async live=>{
  if(!live()||!designReady||dirty()||designBusy)return null;
  const before=await designCall({action:'read'});if(!live()||!before)return null;
  if(before.siteId===null&&before.revision===0)return {ok:true,siteId:null,revision:0,candidates:[],publishEnabled:false,playbackEnabled:false};
  return directCopyCall769({action:'list',siteId:before.siteId,siteRevision:before.revision},live);
 };
 const directCopyNode769=(tag,value)=>{const x=document.createElement(tag);x.textContent=value;return x;};
 const directCopyWords769=x=>({ 'matches-current-private-draft':'Matches current private draft','historical':'Earlier saved revision','review-required':'Current review required','private-link-confirmed':'Private link recorded','private-link-only':'Private link only','not-verified':'Not verified','not-recorded':'Not recorded','not-eligible':'Not eligible','current-declaration':'Owner declaration recorded, not verified','source-changed':'Source changed','private-eligible-reference':'Private eligible reference','legacy-reference-only':'Legacy reference only','reference-recorded':'Reference recorded','unavailable':'Unavailable','withdrawn':'Withdrawn','unrecorded':'Not recorded','unspecified':'Not specified','private':'Private','public':'Public intent only'}[x]||x);
 const renderDirectCopy769=(target,placements,now)=>{
  target.replaceChildren(directCopyNode769('h3','Saved private media order'),directCopyNode769('p','Saved labels and current status are separate. No provider playback, public access or rights are verified here.'));
  for(const p of placements){const box=directCopyNode769('section','');box.className='panel sidefield';box.append(directCopyNode769('h4',p.groupName+' · '+p.kind),directCopyNode769('p','Placement '+p.source));const list=document.createElement('ol');
   for(const e of p.entries){const current=now? ' · Current: '+Object.values(e.currentStatus).map(directCopyWords769).join(' · '):'';list.append(directCopyNode769('li',e.title+' · '+e.kind+' · '+directCopyWords769(e.audienceIntent)+' · '+directCopyWords769(e.rightsAtCapture)+current));}
   box.append(list);target.append(box);
  }
 };
 const candidatePanel=()=>q(root,'#accountCandidateResults');`);
  s=once(s,"  let r=await candidateCall(payload);if(!candidateCurrent(n))return;",String.raw`
  const session769=accountSession,live769=()=>candidateCurrent(n)&&!dirty()&&!designBusy&&accountSession?.token===session769?.token&&accountSession?.until===session769?.until;
  let r=payload.action==='list-versioned'?await directCopyList769(live769):await candidateCall(payload);if(!candidateCurrent(n))return;`);
  s=once(s,"unconfirmed=true;r=await candidateCall({action:'list-versioned'});","unconfirmed=true;r=await directCopyList769(live769);");
  s=once(s,"else if(r&&['capture','discard'].includes(payload.action)){r=await candidateCall({action:'list-versioned'});", "else if(r&&['capture','discard','capture-mixed'].includes(payload.action)){r=await directCopyList769(live769);");
  s=once(s,"+(item.version===2?' · Mixed private copy':'');","+(item.version===3?' · Private media-order copy':item.version===2?' · Mixed private copy':'');");
  s=once(s,"   if(item.version===2){",String.raw`
   if(item.version===3){
    const download=directCopyNode769('button','Download private metadata');download.type='button';download.className='action';
    const held=directCopyNode769('button','Restore locked');held.type='button';held.className='action';held.disabled=true;
    const scope={siteId:r.siteId,siteRevision:r.revision,candidateId:item.id,copyRevision:item.revision};
    const live=()=>live769()&&card.isConnected;remove.disabled=true;remove.title='Discard connection pending';
    inspect.onclick=async()=>{if(!live()||inspect.disabled||download.disabled)return;inspect.disabled=true;mediaSummary.replaceChildren();result.textContent='Checking saved private media order…';
     try{const d=await directCopyCall769({action:'detail',...scope},live);if(!live())return;if(!d||d.legacyReaderRequired!==false){result.textContent='Saved copy could not be verified. Nothing changed.';return;}
      result.textContent=directCopyWords769(d.copy.state)+'. No website is published or restored.';renderDirectCopy769(mediaSummary,d.copy.placements,true);
     }finally{if(live())inspect.disabled=false;}
    };
    download.onclick=async()=>{if(!live()||inspect.disabled||download.disabled)return;download.disabled=true;result.textContent='Checking exact private metadata…';
     try{const d=await directCopyCall769({action:'export',...scope},live);if(!live())return;if(!d||d.legacyReaderRequired!==false){result.textContent='Download not confirmed. Nothing changed.';return;}
      const url=URL.createObjectURL(new Blob([JSON.stringify(d.export,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='stream-bandit-private-copy-r'+item.revision+'-'+item.id.slice(0,8)+'.json';a.hidden=true;document.body.append(a);try{a.click();}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}result.textContent='Private metadata downloaded. Keep it private. No media bytes, playback links or published content.';
     }finally{if(live())download.disabled=false;}
    };
    card.append(title,note,inspect,download,held,remove,result,mediaSummary);out.append(card);continue;
   }
   if(item.version===2){`);
  return s;
 }catch{return null;}
}
export function mountStudioDirectCopyUI769(inner){return{async fetch(req,env,ctx){
 const r=await inner.fetch(req,env,ctx),u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.has('mode')||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=Date.UTC(2027,0,24))return r;
 const html=await r.text(),h=new Headers(r.headers);let hit=null;
 for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const p=patchStudioDirectCopyUI769(m[2]);if(p){if(hit)return jsonResponse(503,{ok:false});hit={s:m[2],p};}}
 const csp=h.get('content-security-policy')??'';if(!hit||csp.split(sha(hit.s)).length!==2||html.split(hit.s).length!==2)return jsonResponse(503,{ok:false});
 h.set('content-security-policy',csp.replace(sha(hit.s),sha(hit.p)));h.delete('content-length');h.delete('etag');return new Response(html.replace(hit.s,()=>hit.p),{status:r.status,headers:h});
}};}
