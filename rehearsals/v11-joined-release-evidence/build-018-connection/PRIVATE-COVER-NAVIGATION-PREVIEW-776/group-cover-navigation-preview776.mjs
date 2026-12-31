// Private exact existing group-cover navigation editor only. No new storage, API or publish action.
import {createHash} from 'node:crypto';
import {jsonResponse} from './group-membership018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',routes=new Set(['playlists','channels','collections'].map(k=>'/v11/connected/stream-bandit-'+k+'-v11.0.001-build-018-test.html'));
const sha=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'",once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Cover navigation preview anchor changed');return s.replace(a,()=>b);};
export function sameCoverNavPreview776(a,b,kind,id,revision){
 if(!a||!b||a.ok!==true||b.ok!==true||a.changed!==false||b.changed!==false||a.id!==id||b.id!==id||a.kind!==kind||b.kind!==kind||a.hasCover!==true||b.hasCover!==true||a.coverRevision!==revision||b.coverRevision!==revision||a.revision!==b.revision)return false;
 if(a.controls===null||b.controls===null)return a.controls===b.controls;
 return ['previous','next'].every(k=>a.controls?.[k]?.label===b.controls?.[k]?.label&&a.controls?.[k]?.x===b.controls?.[k]?.x&&a.controls?.[k]?.y===b.controls?.[k]?.y);
}
export function coverPreviewPositions776(controls,w,h,sizes){
 if(!controls||!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)return null;
 const rect={};for(const k of ['previous','next']){const v=controls[k],s=sizes[k];if(!v||!s||!Number.isInteger(v.x)||!Number.isInteger(v.y)||v.x<0||v.x>100||v.y<0||v.y>100||s.width>w||s.height>h||s.width<44||s.height<44)return null;rect[k]={left:(w-s.width)*v.x/100,top:(h-s.height)*v.y/100,width:s.width,height:s.height};}
 const a=rect.previous,b=rect.next;return {rect,overlap:a.left<b.left+b.width+4&&a.left+a.width+4>b.left&&a.top<b.top+b.height+4&&a.top+a.height+4>b.top};
}
function makeCoverNavigationPreview776(main,fields,read,alive,signal,update){
 const pane=document.createElement('section'),heading=document.createElement('h3'),frame=document.createElement('div'),img=document.createElement('img'),note=document.createElement('p'),handles={};
 pane.setAttribute('aria-label','Cover navigation preview');heading.textContent='Preview your button positions';note.setAttribute('role','status');note.textContent='Checking the exact saved cover…';img.alt='Your verified private cover';img.decoding='async';img.referrerPolicy='no-referrer';img.style.cssText='display:block;max-width:100%;width:auto;height:auto;max-height:460px;object-fit:contain';
 frame.style.cssText='position:relative;display:inline-block;max-width:100%;overflow:hidden;vertical-align:top;touch-action:pan-y;';frame.hidden=true;frame.style.display='none';frame.append(img);pane.append(heading,frame,note);main.insertBefore(pane,main.querySelector('fieldset')??null);
 let verified=false,dragging=null,observer=null;const defaultNote='Drag either preview marker or enter exact percentages below. The preview never plays or opens a video.';
 const markerVisible=(m,on)=>{m.hidden=!on;m.style.display=on?'flex':'none';};function clear(message='Saved cover unavailable. Close and reopen to check.'){verified=false;dragging=null;img.removeAttribute('src');frame.hidden=true;frame.style.display='none';note.textContent=message;for(const marker of Object.values(handles))markerVisible(marker,false);}
 for(const k of ['previous','next']){
  const marker=document.createElement('span');marker.setAttribute('aria-hidden','true');marker.className='button';marker.style.cssText='position:absolute;min-width:44px;min-height:44px;max-width:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;padding:.25rem .45rem;font-size:.85rem;white-space:normal;overflow-wrap:anywhere;line-height:1.2;cursor:grab;touch-action:none;user-select:none;';marker.dataset.coverPreviewMarker=k;markerVisible(marker,false);frame.append(marker);handles[k]=marker;
  marker.addEventListener('pointerdown',e=>{if(!alive()||!verified||fields[k].x.disabled||!e.isPrimary||e.button!==0)return;const box=marker.getBoundingClientRect();dragging={k,id:e.pointerId,dx:e.clientX-box.left,dy:e.clientY-box.top};try{marker.setPointerCapture(e.pointerId);}catch{dragging=null;return;}e.preventDefault();});
  marker.addEventListener('pointermove',e=>{if(!dragging||dragging.k!==k||dragging.id!==e.pointerId||!alive()||!verified||fields[k].x.disabled)return;const box=frame.getBoundingClientRect(),b=marker.getBoundingClientRect(),aw=box.width-b.width,ah=box.height-b.height;if(aw<0||ah<0)return;const clamp=(n,d)=>d<=0?0:Math.max(0,Math.min(100,Math.round(n*100/d)));fields[k].x.value=String(clamp(e.clientX-box.left-dragging.dx,aw));fields[k].y.value=String(clamp(e.clientY-box.top-dragging.dy,ah));update();});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])marker.addEventListener(event,e=>{if(dragging?.id===e.pointerId)dragging=null;});
 }
 function render(){if(!verified||!alive()||!img.complete||!img.naturalWidth)return;const value=read();if(!value||!['previous','next'].every(k=>value[k]?.label&&Number.isInteger(value[k].x)&&Number.isInteger(value[k].y)&&value[k].x>=0&&value[k].x<=100&&value[k].y>=0&&value[k].y<=100)){for(const m of Object.values(handles))markerVisible(m,false);note.textContent='Enter valid labels and positions to preview them.';return;}
  for(const k of ['previous','next']){const m=handles[k];m.textContent=value[k].label;markerVisible(m,true);m.style.left='0px';m.style.top='0px';}
  const f=frame.getBoundingClientRect(),sizes=Object.fromEntries(Object.entries(handles).map(([k,m])=>[k,m.getBoundingClientRect()])),layout=coverPreviewPositions776(value,f.width,f.height,sizes);
  if(!layout){for(const m of Object.values(handles))markerVisible(m,false);note.textContent='The cover is too small for these labels at this screen size. The saved viewer will use default controls.';return;}
  for(const k of ['previous','next']){handles[k].style.left=layout.rect[k].left+'px';handles[k].style.top=layout.rect[k].top+'px';}
  note.textContent=layout.overlap?'These positions overlap at this size. The saved viewer falls back to default controls; move the markers or shorten the labels.':defaultNote;
 }
 img.addEventListener('load',render);img.addEventListener('error',()=>{if(alive())clear('Could not decode the current private cover. Reopen before previewing.');});observer=new ResizeObserver(render);observer.observe(frame);
 signal.addEventListener('abort',()=>{observer?.disconnect();clear('');},{once:true});
 return {show(webp){if(!alive()||typeof webp!=='string')return;verified=true;frame.hidden=false;frame.style.display='inline-block';note.textContent='Preparing cover preview…';img.src='data:image/webp;base64,'+webp;if(img.complete)render();},render,clear};
}
export function patchGroupCoverPreview776(s){
 try{
  if(!s.includes('async function openNavigation(m)')||!s.includes('Edit cover navigation · '))return null;
  const anchor=' async function openNavigation(m){';
  s=once(s,anchor,' '+[sameCoverNavPreview776,coverPreviewPositions776,makeCoverNavigationPreview776].map(f=>f.toString()).join('\n')+'\n'+anchor);
  s=once(s,"const all=Object.values(fields).flatMap(x=>Object.values(x)),read=()=>Object.fromEntries(Object.entries(fields).map(([k,f])=>[k,{label:f.label.value.trim(),x:f.x.value===''?NaN:Number(f.x.value),y:f.y.value===''?NaN:Number(f.y.value)}]));","const all=Object.values(fields).flatMap(x=>Object.values(x)),read=()=>Object.fromEntries(Object.entries(fields).map(([k,f])=>[k,{label:f.label.value.trim(),x:f.x.value===''?NaN:Number(f.x.value),y:f.y.value===''?NaN:Number(f.y.value)}]));const preview776=makeCoverNavigationPreview776(main,fields,read,live,e.abort.signal,update);");
  s=once(s,"remove.disabled=busy||!confirmed?.hasCover||!confirmed.controls;cancel.disabled=busy;}","remove.disabled=busy||!confirmed?.hasCover||!confirmed.controls;cancel.disabled=busy;preview776.render();}");
  s=once(s,"if(live()){confirmed=null;report.textContent=err.message;}}finally{if(live()){busy=false;update();}}","if(live()){confirmed=null;preview776.clear();report.textContent=err.message;}}finally{if(live()){busy=false;update();}}");
  s=once(s,"if(d.coverRevision!==m.revision||!d.hasCover)throw Error('Cover changed. Reopen this group.');show(d);report.textContent='Current saved cover verified.';","if(d.coverRevision!==m.revision||!d.hasCover||d.changed!==false)throw Error('Cover changed. Reopen this group.');const cover776=await call(m.session,m.kind,m.id,{action:'read'},e.abort.signal);if(!live())return;if(cover776.changed!==false||cover776.revision!==d.coverRevision||typeof cover776.webp!=='string'||!validCoverWebp(cover776.webp))throw Error('Cover changed. Reopen this group.');const fresh776=await navCall(m,{action:'read'},e.abort.signal);if(!live())return;if(!sameCoverNavPreview776(d,fresh776,m.kind,m.id,m.revision))throw Error('Cover navigation changed. Reopen this group.');show(fresh776);preview776.show(cover776.webp);report.textContent='Current saved cover verified.';");
  s=once(s,"catch(err){if(live())report.textContent=err.message;}\n }","catch(err){if(live()){preview776.clear();report.textContent=err.message;}}\n }");
  return s;
 }catch{return null;}
}
export function mountGroupCoverNavigationPreview776(inner){return{async fetch(req,env,ctx){const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==origin||!routes.has(u.pathname)||u.searchParams.has('mode')||r.status!==200||!env?.V11_PLAYLIST_DB||env?.V11_COVER_NAVIGATION_ENABLED===false||Date.now()>=Date.UTC(2027,0,24))return r;const html=await r.text(),h=new Headers(r.headers);let hit=null;
 for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const next=patchGroupCoverPreview776(m[2]);if(next){if(hit)return jsonResponse(503,{ok:false});hit={s:m[2],next};}}
 const csp=h.get('content-security-policy')??'';if(!hit||csp.split(sha(hit.s)).length!==2||html.split(hit.s).length!==2)return jsonResponse(503,{ok:false});h.set('content-security-policy',csp.replace(sha(hit.s),sha(hit.next)));h.delete('content-length');h.delete('etag');return new Response(html.replace(hit.s,()=>hit.next),{status:r.status,headers:h});}};}
