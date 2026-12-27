export function profileImageClient(){
 'use strict';
 const kinds=['avatar','banner'];
 const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(x);
 const make=(tag,text,cls)=>Object.assign(document.createElement(tag),{...(text===undefined?{}:{textContent:text}),...(cls?{className:cls}:{})});
 const btn=(t,fn)=>Object.assign(make('button',t,'action'),{type:'button',onclick:fn});
 const readSession=()=>{try{const s=JSON.parse(sessionStorage.getItem('sb-v11-build018-tab-session-v1')||'null');return typeof s?.token==='string'&&s.token.length<=8185&&/^[\w-]+\.[\w-]+\.[\w-]+$/.test(s.token)&&Number.isFinite(s.until)&&s.until>Date.now()?s:null;}catch{return null;}};
 const same=s=>!document.hidden&&s&&readSession()?.token===s.token&&readSession()?.until===s.until;
 const valid=(d,k,id)=>d?.ok===true&&Object.keys(d).sort().join(',')==='changed,kind,ok,revision,webp'&&d.kind===k&&Number.isSafeInteger(d.revision)&&d.revision>=0&&typeof d.changed==='boolean'&&(d.webp===null||d.revision>0&&validCoverWebp(d.webp));
 const url=v=>'data:image/webp;base64,'+v;
 async function call(s,k,id,v,signal){
  if(!same(s))throw Error('Sign in again.');
  const r=await fetch('/v11/api/private-channel-image',{method:'POST',headers:{authorization:'Bearer '+s.token,'content-type':'application/json'},body:JSON.stringify({kind:k,...v}),cache:'no-store',credentials:'same-origin',redirect:'error',signal:AbortSignal.any([signal,AbortSignal.timeout(35000)])});
  if(!same(s)||signal.aborted)throw Error('Account changed.');
  if(r.status===409)throw Error('The saved cover changed. Close and reopen before retrying.');
  if(!r.ok){const error=Error('Could not verify the cover. Nothing has been confirmed.');error.denied=r.status===401||r.status===403;throw error;}
  const d=await r.json();if(!same(s)||signal.aborted||!valid(d,k,id))throw Error('Could not verify the cover. Nothing has been confirmed.');
  return d;
 }
 const mounts=new Set();let ticket=0,editor=null,loading=0,queued=[];
 const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){observer.unobserve(e.target);const m=[...mounts].find(x=>x.button===e.target);if(m&&!m.loaded){queued.push(m);pump();}}},{rootMargin:'20px'});
 const alive=m=>m.button.isConnected&&same(m.session)&&m.valid();
 function restore(m){m.image?.remove();m.image=null;for(const img of m.originals)img.hidden=m.originalHidden.get(img);}
 function paint(m,img){
  restore(m);if(!alive(m)||!img)return;
  const x=make('img',undefined,m.kind==='banner'?'v11-channel-banner-image v11-channel-private-banner':'v11-channel-private-avatar');x.alt='';x.decoding='async';x.referrerPolicy='no-referrer';
  m.image=x;x.onload=()=>{if(!alive(m)||m.image!==x){x.remove();return;}for(const old of m.originals)old.hidden=true;};
  x.onerror=()=>restore(m);x.src=url(img);
  if(m.kind==='banner')m.art.insertBefore(x,m.art.querySelector('.v11-channel-banner-avatar'));else m.art.append(x);
 }
 function cleanup(m){observer.unobserve(m.button);m.abort.abort();clearTimeout(m.expiry);restore(m);m.button.remove();mounts.delete(m);}
 function pump(){while(loading<3&&queued.length){const m=queued.shift();if(!alive(m))continue;loading++;m.loaded=true;
  void call(m.session,m.kind,m.id,{action:'read'},m.abort.signal).then(d=>{if(alive(m)&&(m.revision===undefined||d.revision>=m.revision)){m.revision=d.revision;paint(m,d.webp);}}).catch(()=>{}).finally(()=>{loading--;pump();});
 }}
 function prune(){for(const m of mounts)if(!alive(m))cleanup(m);if(editor&&!alive(editor.mount))closeEditor();}
 new MutationObserver(prune).observe(document.documentElement,{childList:true,subtree:true});
 function mount(holder,art,kind,id,name,hero=false,guard=()=>true){
  if(!holder||!kinds.includes(kind)||id!==null||typeof name!=='string'||name.length>240)return;
  const session=readSession();if(!same(session))return;
  const coverArt=hero?art:make('span',undefined,'v11-private-cover-thumbbox');
  if(!coverArt)return;
  if(!hero){coverArt.hidden=true;holder.append(coverArt);}
  const button=btn('Edit '+kind,()=>void openEditor(m));button.setAttribute('aria-label','Edit '+kind);
  const originals=[...coverArt.querySelectorAll(':scope > img')];const m={button,art:coverArt,hero,kind,id,name,valid:guard,session,abort:new AbortController(),image:null,loaded:false,originals,originalHidden:new Map(originals.map(x=>[x,x.hidden]))};
  holder.append(button);mounts.add(m);m.expiry=setTimeout(()=>cleanup(m),Math.max(0,Math.min(2147483647,session.until-Date.now())));
  queueMicrotask(()=>{if(!alive(m)){cleanup(m);return;}if(hero){queued.push(m);pump();}else observer.observe(button);});
 }
 function closeEditor(){ticket++;const e=editor;editor=null;if(!e)return;e.abort.abort();e.image.removeAttribute('src');e.input.value='';if(e.dialog.open)e.dialog.close();e.dialog.remove();}
 // Chromium's canvas WebP includes a standard ICC profile. Canvas is already
 // rendered into sRGB; drop the optional profile chunk and its VP8X flag so
 // the server accepts only our normalized raster, never source metadata.
 function normalizeCanvasWebp(bytes){
  const data=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),four=(offset)=>String.fromCharCode(...bytes.subarray(offset,offset+4));
  if(bytes.length<20||four(0)!=='RIFF'||four(8)!=='WEBP'||data.getUint32(4,true)+8!==bytes.length)throw Error('The browser returned an invalid image.');
  const pieces=[bytes.slice(0,12)];let p=12,extended=null,profile=false;
  while(p+8<=bytes.length){
   const type=four(p),size=data.getUint32(p+4,true),end=p+8+size+(size%2);
   if(end>bytes.length)throw Error('The browser returned an invalid image.');
   if(type==='VP8X'){if(p!==12||size!==10)throw Error('The browser returned an invalid image.');extended=bytes.slice(p,end);pieces.push(extended);}
   else if(type==='ICCP'){if(!extended||profile||!(extended[8]&32))throw Error('The browser returned an invalid image profile.');profile=true;extended[8]&=~32;}
   else pieces.push(bytes.slice(p,end));
   p=end;
  }
  if(p!==bytes.length)throw Error('The browser returned an invalid image.');
  const total=pieces.reduce((n,x)=>n+x.length,0),out=new Uint8Array(total);let offset=0;for(const part of pieces){out.set(part,offset);offset+=part.length;}new DataView(out.buffer).setUint32(4,total-8,true);
  return out;
 }
 async function encode(file){
  if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size<1||file.size>12*1024*1024)throw Error('Choose a PNG, JPEG or WebP up to 12 MB.');
  const bitmap=await createImageBitmap(file);try{
   if(!bitmap.width||!bitmap.height||bitmap.width>12000||bitmap.height>12000||bitmap.width*bitmap.height>60000000)throw Error('This image is too large to prepare safely.');
   let scale=Math.min(1,1280/bitmap.width,1280/bitmap.height,Math.sqrt(921600/(bitmap.width*bitmap.height)));
   for(let attempt=0;attempt<4;attempt++,scale*=.8){
    const canvas=make('canvas');canvas.width=Math.max(1,Math.floor(bitmap.width*scale));canvas.height=Math.max(1,Math.floor(bitmap.height*scale));
    const ctx=canvas.getContext('2d');ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    for(const quality of [.82,.65,.45]){
     const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',quality));
     if(!blob||blob.type!=='image/webp')throw Error('This browser cannot prepare a WebP cover.');
     if(blob.size>140000)continue;const b=normalizeCanvasWebp(new Uint8Array(await blob.arrayBuffer()));if(b.length>131072)continue;let raw='';for(let i=0;i<b.length;i+=8192)raw+=String.fromCharCode(...b.subarray(i,i+8192));
     const webp=btoa(raw);if(validCoverWebp(webp))return webp;
    }
   }
   throw Error('Could not prepare a small enough cover. Choose another image.');
  }finally{bitmap.close();}
 }
 async function openEditor(m){
  if(!alive(m))return;closeEditor();const n=++ticket,dialog=make('dialog',undefined,'v11-cover-overlay'),main=make('section',undefined,'v11-cover-body'),heading=make('h2','Edit '+m.kind),label=make('label','Choose image (PNG, JPEG or WebP)'),input=make('input'),image=make('img',undefined,'v11-cover-preview'),report=make('p','Checking your saved image…'),foot=make('div',undefined,'actions v11-cover-footer'),save=btn('Save image',()=>void commit('save')),remove=btn('Restore original image',()=>void commit('remove')),cancel=btn('Cancel',closeEditor);
  dialog.setAttribute('aria-label','Edit '+m.kind);input.type='file';input.accept='image/png,image/jpeg,image/webp';input.disabled=true;label.append(input);image.alt='Cover image preview';image.hidden=true;report.setAttribute('role','status');save.disabled=remove.disabled=true;
  main.append(heading,make('p','Choose a private V11 profile image. Your original profile image and all existing group covers remain unchanged.'),label,image,report);foot.append(cancel,remove,save);dialog.append(main,foot);document.body.append(dialog);
  const e={mount:m,dialog,input,image,abort:new AbortController()};editor=e;const live=()=>editor===e&&n===ticket&&dialog.open&&alive(m)&&!e.abort.signal.aborted;
  let confirmed=null,pending=null,busy=false,committing=false,chooseSeq=0;
  function update(){input.disabled=busy||!confirmed;save.disabled=busy||!confirmed||pending===null||pending===confirmed.webp;remove.disabled=busy||!confirmed||confirmed.webp===null;cancel.disabled=committing;}
  function show(v){image.hidden=!v;if(v)image.src=url(v);else image.removeAttribute('src');}
  function failure(message){report.textContent=message;pending=null;show(confirmed?.webp??null);update();}
  async function commit(action){
   if(!live()||busy||!confirmed||(action==='save'?pending===null||pending===confirmed.webp:confirmed.webp===null))return;
   if(action==='remove'&&!confirm('Restore the original profile image? This removes only the private V11 copy.'))return;
   if(!live())return;
   busy=true;committing=true;update();const desired=action==='save'?pending:null,revision=confirmed.revision;report.textContent='Saving your private cover…';
   try{
    const r=await call(m.session,m.kind,m.id,action==='save'?{action,revision,webp:desired}:{action,revision,confirm:true},e.abort.signal);if(!live())return;
    if(r.webp!==desired||r.revision!==revision+1||r.changed!==true)throw Error('Could not confirm the cover. Reopen to check.');
    confirmed=r;pending=null;input.value='';show(r.webp);paint(m,r.webp);m.revision=r.revision;report.textContent=action==='save'?'Private image saved.':'Original profile image restored. Other images remain unchanged.';
   }catch(err){if(live()){if(err.denied)paint(m,null);confirmed=null;pending=null;input.value='';image.removeAttribute('src');image.hidden=true;report.textContent=err.message+' Reopen to check the saved version.';}}
   finally{if(live()){busy=false;committing=false;update();}}
  }
  input.onchange=async()=>{const k=++chooseSeq,file=input.files?.[0];pending=null;if(!file||!live()||busy){show(confirmed?.webp??null);update();return;}busy=true;update();report.textContent='Preparing a private image copy…';
   try{const value=await encode(file);if(!live()||k!==chooseSeq)return;pending=value;show(value);report.textContent='Image prepared. Save image to keep this copy, or cancel to leave the saved cover unchanged.';}
   catch(err){if(live()&&k===chooseSeq){input.value='';failure(err.message);}}
   finally{if(live()&&k===chooseSeq){busy=false;update();}}
  };
  dialog.addEventListener('cancel',event=>{event.preventDefault();if(!committing)closeEditor();});dialog.addEventListener('close',()=>{if(editor===e)closeEditor();});
  for(const [k,v] of Object.entries({inset:"0",width:"100vw",height:"100dvh","max-width":"none","max-height":"none",margin:"0"}))dialog.style.setProperty(k,v,"important");dialog.showModal();
  try{confirmed=await call(m.session,m.kind,m.id,{action:'read'},e.abort.signal);if(!live())return;if(m.revision!==undefined&&confirmed.revision<m.revision)throw Error('The cover changed. Close and reopen.');m.revision=confirmed.revision;show(confirmed.webp);paint(m,confirmed.webp);report.textContent=confirmed.webp?'Your saved private cover. Choose another to replace it.':'No private cover assigned. Existing artwork will remain until you save a private cover.';update();}
  catch(err){if(live()){if(err.denied)paint(m,null);report.textContent=err.message;}}
 }
 function clear(){closeEditor();for(const m of [...mounts])cleanup(m);queued=[];}
 window.addEventListener('pagehide',clear);window.addEventListener('storage',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
 Object.defineProperty(window,'sbV11ProfileImages',{value:Object.freeze({mount}),configurable:false});
}
export const profileImageStyle='<style data-v11-cover>.v11-private-cover-hero{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:0;background:var(--panel,#eef2ff)}.v11-private-cover-thumbbox{display:inline-flex;align-items:center;max-width:100%;vertical-align:middle;margin-inline:.3rem}.v11-private-cover-thumbbox[hidden]{display:none}.v11-private-cover-thumb{width:100px;height:60px;object-fit:contain;border-radius:8px;background:#edf1ff}.v11-cover-overlay{position:fixed;inset:0;width:100%;max-width:none;height:100%;max-height:none;margin:0;border:0;border-radius:0;padding:0;overflow:auto;background:var(--panel,#f4f6ff);color:var(--text,#1b2544)}.v11-cover-overlay::backdrop{background:#f4f6ff}.v11-cover-body,.v11-cover-footer{max-width:760px;margin:auto;padding:clamp(1rem,3vw,2rem)}.v11-cover-body label{display:grid;gap:.5rem;margin-block:1rem}.v11-cover-body input{max-width:100%;min-width:0}.v11-cover-preview{display:block;width:min(100%,640px);max-height:50vh;object-fit:contain;background:#e5eaff;border-radius:10px;margin-block:1rem}.v11-cover-preview[hidden]{display:none}.v11-cover-footer{display:flex;flex-wrap:wrap;gap:.65rem;justify-content:flex-end;border-top:1px solid #cdd7f2}.v11-cover-footer button{min-height:44px}.v11-channel-private-banner{position:static;width:100%;height:auto;object-fit:contain}.v11-channel-private-avatar{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:inherit}.v11-full-channel-banner img[hidden]{display:none!important}</style>';
