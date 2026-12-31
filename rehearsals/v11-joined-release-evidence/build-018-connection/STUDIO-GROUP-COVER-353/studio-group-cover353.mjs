import{createHash}from'node:crypto';
import{validCoverWebp}from'./group-cover018.mjs';
const path='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html',origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';
const oldHash="'sha256-2h2hELOZmS2QDbmSQLxNsDPAC09cuhVjl2jAvFcISDU='",sha=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Studio group cover anchor changed');return s.replace(a,()=>b);};
export function enhanceStudioCover(s){
 s=once(s,'let list,status,details,load;',String.raw`let list,status,details,load,coverController=null;
 ${validCoverWebp.toString()}
 function stopCover(){coverController?.abort();coverController=null;}
 async function showCover(kind,id,n,v){
  if(!same(n)||v!==view||!['private-channel','private-collection','private-playlist'].includes(kind)||!playlistUuid(id))return;
  stopCover();const controller=new AbortController();coverController=controller;const holder=make('div','','sidefield');holder.dataset.studioGroupCover='true';holder.setAttribute('role','status');holder.textContent='Checking saved cover…';details.append(holder);
  const live=()=>same(n)&&v===view&&coverController===controller&&holder.isConnected;
  try{
   const r=await fetch('/v11/api/private-group-cover',{method:'POST',headers:{authorization:'Bearer '+active.token,'content-type':'application/json'},body:JSON.stringify({action:'read',id,kind}),credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(20000)])});
   if(!live())return;if(!r.ok)throw Error('Cover unavailable');const d=await r.json();if(!live())return;
   if(!strictKeys(d,'changed,id,kind,ok,revision,webp')||d.ok!==true||d.id!==id||d.kind!==kind||d.changed!==false||!Number.isSafeInteger(d.revision)||d.revision<0||d.revision>=9007199254740990||d.webp!==null&&(d.revision<1||!validCoverWebp(d.webp)))throw Error('Unverified cover');
   holder.replaceChildren();if(d.webp===null){holder.textContent='No saved cover assigned.';return;}const img=make('img');img.alt='Saved private group cover';img.referrerPolicy='no-referrer';img.style.maxWidth='100%';img.style.width='24rem';img.style.height='auto';img.src='data:image/webp;base64,'+d.webp;holder.append(img);
  }catch{if(live())holder.textContent='Saved cover unavailable. Group order and playback checks are separate.';}
 }`);
 s=once(s,'seq++;view++;controller?.abort();','seq++;view++;controller?.abort();stopCover();');
 s=once(s,"const v=++view;details.replaceChildren(make('p','Loading saved title order…'));","const v=++view;stopCover();details.replaceChildren(make('p','Loading saved title order…'));");
 s=once(s,"const v=++view;details.replaceChildren(make('p','Loading saved playlist title order…'));","const v=++view;stopCover();details.replaceChildren(make('p','Loading saved playlist title order…'));");
 s=once(s,'   if(!selected.complete||!d.ordered.length)return;', "   void showCover('private-'+group.kind,group.id,n,v);\n   if(!selected.complete||!d.ordered.length)return;");
 s=once(s,'    if(!shown.complete||!order.length)return;', "    void showCover('private-playlist',row.id,n,v);\n    if(!shown.complete||!order.length)return;");
 s=s.replace('Back in the player returns to group management.','Back in the player returns to Studio Groups.').replace('Back in the player returns to playlist management.','Back in the player returns to Studio Groups.');
 return s;
}
export function mountStudioGroupCover(inner){return{async fetch(request,env,ctx){const r=await inner.fetch(request,env,ctx),u=new URL(request.url);if(r.status!==200||request.method!=='GET'||u.origin!==origin||u.pathname!==path||u.searchParams.get('mode')!=='account-tool'||u.searchParams.get('tool')!=='groups')return r;const h=new Headers(r.headers),csp=h.get('content-security-policy')||'',html=await r.text();if(!csp.includes(oldHash)||!/(?:^|;)\s*img-src(?:\s+[^;]*)?\sdata:(?:\s|;|$)/.test(csp))return new Response(html,r);const m=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(x=>sha(x[1])===oldHash);if(!m)return new Response(html,r);const s=enhanceStudioCover(m[1]);h.set('content-security-policy',csp.replace(oldHash,sha(s)));h.delete('content-length');h.delete('etag');return new Response(html.replace(m[0],()=>'<script>'+s+'</script>'),{status:r.status,headers:h});}};}
