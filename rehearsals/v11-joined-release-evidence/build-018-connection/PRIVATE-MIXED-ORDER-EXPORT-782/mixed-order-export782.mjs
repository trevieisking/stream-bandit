// Download an exact private saved mixed title order, metadata only.
import {createHash} from 'node:crypto';
import {jsonResponse} from './group-membership018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',prefix='/v11/connected/stream-bandit-',suffix='-v11.0.001-build-018-test.html',routes=new Set(['playlists','channels','collections'].map(k=>prefix+k+suffix)),hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'",once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Saved order export anchor changed');return s.replace(a,()=>b);};
export function projectedMixedOrder782(c,expected,prior,after,cmd,direct){
 if(!c.result(expected,cmd)||!c.result(prior,cmd)||!c.result(after,cmd)||expected.state!=='saved'||expected.staleCount||expected.missingNativeCount||!expected.order.length||JSON.stringify(expected)!==JSON.stringify(prior)||JSON.stringify(prior)!==JSON.stringify(after))throw Error('Order unavailable');
 const all=[...after.orderedNative,...after.external,...(direct?after.direct:[])],by=new Map(all.map(x=>[c.key(x),x]));
 const titles=after.order.map((ref,i)=>{const row=by.get(c.key(ref));if(!row||!c.eq([ref],[c.project(row)]))throw Error('Order changed');return{position:i+1,title:row.title,kind:row.kind==='video'?(row.privateUpload?'private-upload':'library-title'):row.kind==='direct'?'direct-video-reference':'external-video-reference',...(row.kind==='video'?{}:{provider:row.provider})};});
 return{format:'stream-bandit-private-ordered-title-metadata-v1',groupKind:cmd.kind,orderKind:direct?'direct-inclusive':'mixed',titles};
}
function patchOne(s,direct){
 const label=direct?'direct-inclusive':'mixed',start=direct?'startDirect':'startMixed';
 const buttons='edit.disabled=remove.disabled=true;actions.append(edit,remove,refresh,'+start+');';
 s=once(s,buttons,buttons+String.raw`
 const exportOrder=button('Download saved ${label} order',()=>void download782()),exportStatus=el('p');exportStatus.setAttribute('role','status');exportOrder.disabled=true;actions.append(exportOrder);section.append(exportStatus);
 `);
 s=once(s,"snapshot=null;close();rows.replaceChildren();edit.disabled=true;remove.disabled=true;","snapshot=null;close();rows.replaceChildren();edit.disabled=true;remove.disabled=true;exportOrder.disabled=true;exportStatus.textContent='';");
 const renderAnchor="remove.disabled=d.state==='not-started';"+start+".disabled=d.state!=='saved';refresh.disabled=false;";
 s=once(s,renderAnchor,renderAnchor+"exportOrder.disabled=d.state!=='saved'||!!(d.staleCount||d.missingNativeCount);exportStatus.textContent='';");
 const anchor=" async function load(){if(!active()||writing)return;";
 return once(s,anchor,projectedMixedOrder782.toString()+String.raw`
 async function download782(){
  if(!active()||!canOpen()||box||writing||!snapshot||exportOrder.disabled)return;const old=snapshot,n=epoch;exportOrder.disabled=true;exportStatus.textContent='Checking the saved order…';
  const current=()=>active()&&canOpen()&&!box&&!writing&&snapshot===old&&n===epoch&&exportOrder.isConnected;
  try{const first=await request(readCmd);if(!current())return;const last=await request(readCmd);if(!current())return;const payload=projectedMixedOrder782(c,old,first,last,readCmd,${direct?'true':'false'});
   const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)+'\n'],{type:'application/json'}));try{const a=el('a');a.href=url;a.download='stream-bandit-private-${label}-order.json';document.body.append(a);a.click();a.remove();}finally{setTimeout(()=>URL.revokeObjectURL(url),1000);}exportStatus.textContent='Saved order downloaded. No playback links, account details or media included.';
  }catch{if(current()){clear();status.textContent='The saved order or access changed. Refresh to check again. No file was prepared.';}}finally{if(active()&&n===epoch&&snapshot===old&&exportOrder.isConnected&&!writing)exportOrder.disabled=false;}
 }
 `+anchor);
}
export function patchMixedOrderExport782(s){
 try{
 const one='function mountMixedGroupOrder(',two='function mountDirectMixedOrder747(';
 for(const a of [one,two])if(s.split(a).length!==2)return null;
 // Each complete function is followed by the next top-level function; only its own exact anchors may be patched.
 for(const [anchor,direct] of [[one,false],[two,true]]){
 const start=s.indexOf(anchor);const rest=s.slice(start),end=rest.indexOf('\n}',1);if(end<0)throw Error('Missing function end');
 const old=rest.slice(0,end+2),next=patchOne(old,direct);s=once(s,old,next);
 }
 return s;
 }catch{return null;}
}
export function mountMixedOrderExport782(inner){return{async fetch(req,env,ctx){
 const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==origin||!routes.has(u.pathname)||u.searchParams.has('mode')||r.status!==200||!r.headers.get('content-type')?.includes('text/html')||!env?.V11_PLAYLIST_DB||Date.now()>=Date.UTC(2027,0,24))return r;
 const html=await r.text(),h=new Headers(r.headers);let hit=null;for(const m of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)){const n=patchMixedOrderExport782(m[1]);if(n){if(hit)return jsonResponse(503,{ok:false});hit={s:m[1],n};}}
 if(!hit)return new Response(html,r);const csp=h.get('content-security-policy')??'';if(csp.split(hash(hit.s)).length!==2||html.split(hit.s).length!==2)return jsonResponse(503,{ok:false});h.set('content-security-policy',csp.replace(hash(hit.s),hash(hit.n)));h.delete('content-length');h.delete('etag');return new Response(html.replace(hit.s,()=>hit.n),{status:r.status,headers:h});
}};}
