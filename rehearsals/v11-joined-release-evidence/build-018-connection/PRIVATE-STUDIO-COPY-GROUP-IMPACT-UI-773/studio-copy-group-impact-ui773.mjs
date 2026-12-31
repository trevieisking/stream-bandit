// LOCAL ONLY. Existing private group and playlist removal reviews use combined saved-copy counts.
import {createHash} from 'node:crypto';
import {jsonResponse} from './group-membership018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',prefix='/v11/connected/stream-bandit-',tail='-v11.0.001-build-018-test.html';
const sha=x=>"'sha256-"+createHash('sha256').update(x).digest('base64')+"'",once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Exact impact UI anchor changed');return s.replace(a,()=>b);};
export function groupCopyImpactEnvelope773(d,kind,targetId,revision){
 const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===k.length&&k.every(y=>Object.hasOwn(x,y)),num=x=>Number.isSafeInteger(x)&&x>=0;
 const scoped=x=>x.ok===true&&x.kind===kind&&x.targetId===targetId&&x.revision===revision&&x.removalEnabled===false&&x.publishEnabled===false;
 if(!['playlist','channel','collection'].includes(kind)||!exact(d,['ok','kind','targetId','revision','v3Impact','combinedImpact','legacyImpactIncluded','removalEnabled','publishEnabled','playbackEnabled'])||!scoped(d)||d.playbackEnabled!==false||d.legacyImpactIncluded!==true)return null;
 const x=d.v3Impact,v=d.combinedImpact;
 if(!exact(x,['ok','kind','targetId','revision','directInclusiveSavedCopies','legacySavedCopies','combinedSavedCopies','removalEnabled','publishEnabled'])||!scoped(x)||!num(x.directInclusiveSavedCopies)||x.directInclusiveSavedCopies>500||x.legacySavedCopies!==null||x.combinedSavedCopies!==null||!v||typeof v!=='object'||Array.isArray(v)||!num(v.savedReleaseCopies)||v.savedReleaseCopies<x.directInclusiveSavedCopies)return null;
 return {combined:v,legacy:v.savedReleaseCopies-x.directInclusiveSavedCopies,direct:x.directInclusiveSavedCopies};
}
export function patchGroupImpactUI773(s){
 try{
  if(!s.includes('Recorded group removal dependencies')||!s.includes('private-group-impact'))return null;
  s=once(s,"'/v11/api/private-group-impact'","'/v11/api/private-studio-copy-impact'");
  s=once(s,"body:JSON.stringify({action:'read',kind,groupId:row.id})","body:JSON.stringify({action:'read',kind,targetId:row.id,revision:null})");
  s=once(s,"const {ok,...d}=data;if(ok!==true||!impactValid(d,kind,row.id))throw Error('unverified');","const copyCounts773=("+groupCopyImpactEnvelope773.toString()+")(data,kind,row.id,null),d=copyCounts773?.combined;if(!d||!impactValid(d,kind,row.id))throw Error('unverified');");
  s=once(s,"['Saved website copies',d.savedReleaseCopies]])","['Saved website copies',d.savedReleaseCopies],['Of these: earlier private copies',copyCounts773.legacy],['Of these: direct-inclusive private copies',copyCounts773.direct]])");
  s=once(s,"d.draftWebsites+d.savedReleaseCopies!==row.placementCount","d.draftWebsites+copyCounts773.legacy!==row.placementCount");
  s=once(s,"details.replaceChildren();report.textContent='Could not confirm the recorded dependencies.","removeButton.disabled=true;details.replaceChildren();report.textContent='Could not confirm the recorded dependencies.");
  s=once(s,"del.onclick=()=>{if(same(n)&&row.titleCount===0&&row.placementCount===0)void open('delete',row);};","del.onclick=()=>{if(same(n)&&row.titleCount===0&&row.placementCount===0)void showImpact(row,n,del);};");
  s=once(s,"else details.append(make('p','No recorded dependencies at this check. This does not authorize removal; the existing confirmation and database checks still apply.'));","else{details.append(make('p','No recorded dependencies at this check. This does not authorize removal; the existing confirmation and database checks still apply.'));if(!changed){const proceed=make('button','Continue to remove','action');proceed.type='button';const deadline=Date.now()+60000;proceed.onclick=()=>{if(current()&&Date.now()<deadline){clearImpact();void open('delete',row);}};details.append(proceed);}}");
  return s;
 }catch{return null;}
}
export function patchPlaylistImpactUI773(s){
 try{
  if(!s.includes('Recorded playlist draft dependencies')||!s.includes('private-playlist-impact'))return null;
  s=once(s,"'/v11/api/private-playlist-impact'","'/v11/api/private-studio-copy-impact'");
  s=once(s,"body:JSON.stringify({action:'read',draftId:d.id,revision:d.revision})","body:JSON.stringify({action:'read',kind:'playlist',targetId:d.id,revision:d.revision})");
  s=once(s,"const {ok,...v}=data;\n   if(ok!==true||!validImpact(v,d.id,d.revision)","const copyCounts773=("+groupCopyImpactEnvelope773.toString()+")(data,'playlist',d.id,d.revision),v=copyCounts773?.combined;\n   if(!v||!validImpact(v,d.id,d.revision)");
  s=once(s,"['Saved website copies',v.savedReleaseCopies]])","['Saved website copies',v.savedReleaseCopies],['Of these: earlier private copies',copyCounts773.legacy],['Of these: direct-inclusive private copies',copyCounts773.direct]])");
  s=once(s,"v.draftWebsites+v.savedReleaseCopies!==d.placementCount","v.draftWebsites+copyCounts773.legacy!==d.placementCount");
  return s;
 }catch{return null;}
}
export function mountStudioCopyGroupImpactUI773(inner){return{async fetch(req,env,ctx){
 const r=await inner.fetch(req,env,ctx),u=new URL(req.url),playlist=u.pathname===prefix+'playlists'+tail,group=[prefix+'channels'+tail,prefix+'collections'+tail].includes(u.pathname);
 if(req.method!=='GET'||u.origin!==origin||!(playlist||group)||u.searchParams.has('mode')||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=Date.UTC(2027,0,24))return r;
 const html=await r.text(),h=new Headers(r.headers);let hit=null;
 for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const p=playlist?patchPlaylistImpactUI773(m[2]):patchGroupImpactUI773(m[2]);if(p){if(hit)return jsonResponse(503,{ok:false});hit={s:m[2],p};}}
 const csp=h.get('content-security-policy')??'';if(!hit||csp.split(sha(hit.s)).length!==2||html.split(hit.s).length!==2)return jsonResponse(503,{ok:false});
 h.set('content-security-policy',csp.replace(sha(hit.s),sha(hit.p)));h.delete('content-length');h.delete('etag');return new Response(html.replace(hit.s,()=>hit.p),{status:r.status,headers:h});
}};}
