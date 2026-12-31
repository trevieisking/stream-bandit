import{createHash}from'node:crypto';import{validCoverWebp}from'./group-cover018.mjs';import{validPrivateCoverJpeg}from'./studio-direct-cover355.mjs';
const path='/v11/connected/stream-bandit-site-preview-v11.0.001-build-018-test.html',origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';
const oldHash="'sha256-q/Rxx0tWPosL+Gu4HdaGdp4dtOhGmWFqzl8ps/u/lCk='",sha=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Saved placement cover anchor changed');return s.replace(a,()=>b);};
export function placedCoverProjection(page){
 const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);
 if(!uuid(page?.id)||!Number.isSafeInteger(page.revision)||page.revision<1||!Array.isArray(page.blocks)||page.blocks.length>30||!Array.isArray(page.media)||page.media.length>30)return null;
 const types={'draft-playlist':'private-playlist','draft-channel':'private-channel','draft-collection':'private-collection','draft-video':'private-video'},rows=page.media.filter(m=>Object.hasOwn(types,m?.type)),result=[];
 if(new Set(rows.map(m=>m.blockId)).size!==rows.length)return null;
 for(const m of rows){if(!uuid(m.blockId)||!uuid(m.id)||typeof m.title!=='string'||!m.title.trim()||m.title.length>240||page.blocks.filter(b=>b?.id===m.blockId&&b.type===m.type&&b.sourceId===m.id).length!==1||page.blocks.filter(b=>b?.id===m.blockId).length!==1)return null;if(m.type==='draft-video'&&(!Array.isArray(m.items)||m.items.length!==1||m.items[0]?.id!==m.id||m.items[0].title!==m.title||m.items[0].privateUpload!==true))return null;result.push({blockId:m.blockId,id:m.id,kind:types[m.type],title:m.title});}
 return result;
}
export function mountSavedCovers(root,page,active,session){
 const projection=placedCoverProjection(page),sess=session();if(!projection?.length||!active()||!sess)return;
 const slots=new Map();for(const row of projection){const nodes=root.querySelectorAll('[data-studio-placement-cover="'+row.blockId+'"]');if(nodes.length!==1)return;slots.set(row.blockId,nodes[0]);}
 const controller=new AbortController(),signal=AbortSignal.any([controller.signal,AbortSignal.timeout(45000)]),same=()=>!controller.signal.aborted&&active()&&!document.hidden&&session()?.token===sess.token&&session()?.until===sess.until&&new URLSearchParams(location.search).get('page')===page.id&&[...slots.values()].every(n=>n.isConnected&&root.contains(n));
 let watch;const stop=()=>{controller.abort();clearInterval(watch);for(const slot of slots.values())slot.replaceChildren();document.removeEventListener('visibilitychange',hidden);window.removeEventListener('pagehide',stop);};
 const hidden=()=>{if(document.hidden)stop();};document.addEventListener('visibilitychange',hidden);window.addEventListener('pagehide',stop,{once:true});watch=setInterval(()=>{if(!same())stop();},350);
 const set=(slot,msg)=>{slot.replaceChildren();slot.textContent=msg;};
 for(const slot of slots.values()){slot.setAttribute('role','status');set(slot,'Checking saved cover…');}
 const request=async(path,body)=>{if(!same()||signal.aborted)throw Error('inactive');const r=await fetch(path,{method:'POST',headers:{authorization:'Bearer '+sess.token,'content-type':'application/json'},body:JSON.stringify(body),credentials:'same-origin',cache:'no-store',redirect:'error',signal});if(!same()||!r.ok)throw Error('unverified');const d=await r.json();if(!same())throw Error('stale');return d;};
 const key=r=>r.kind+':'+r.id;
 async function run(){
  const values=new Map(),unique=[...new Map(projection.map(row=>[key(row),row])).values()];
  for(let i=0;i<unique.length;i+=3){await Promise.all(unique.slice(i,i+3).map(async row=>{
   try{if(row.kind==='private-video'){const d=await request('/v11/api/private-studio-sites',{action:'placed-video-cover',pageId:page.id,revision:page.revision,blockId:row.blockId});if(!d||Object.keys(d).sort().join(',')!=='blockId,cover,id,ok,pageId,revision'||d.ok!==true||d.blockId!==row.blockId||d.id!==row.id||d.pageId!==page.id||d.revision!==page.revision||!validPrivateCoverJpeg(d.cover))throw Error('unverified');values.set(key(row),{ok:true,src:d.cover});return;}const d=await request('/v11/api/private-group-cover',{action:'read',id:row.id,kind:row.kind});if(!d||Object.keys(d).sort().join(',')!=='changed,id,kind,ok,revision,webp'||d.ok!==true||d.changed!==false||d.id!==row.id||d.kind!==row.kind||!Number.isSafeInteger(d.revision)||d.revision<0||d.revision>=9007199254740990||d.webp!==null&&(d.revision<1||!validCoverWebp(d.webp)))throw Error('unverified');values.set(key(row),{ok:true,src:d.webp===null?null:'data:image/webp;base64,'+d.webp});}
   catch{values.set(key(row),{ok:false});}
  }));if(!same())return;}
  try{const d=await request('/v11/api/private-studio-sites',{action:'page-view',pageId:page.id});if(d?.ok!==true||d.page?.id!==page.id||d.page.revision!==page.revision||JSON.stringify(placedCoverProjection(d.page))!==JSON.stringify(projection))throw Error('changed');if(!same())return;
   for(const row of projection){const slot=slots.get(row.blockId),value=values.get(key(row));if(!value?.ok)set(slot,'Saved cover unavailable.');else if(!value.src)set(slot,'No saved cover assigned.');else{const img=document.createElement('img');img.alt=row.kind==='private-video'?'Saved private video cover':'Saved private group cover';img.referrerPolicy='no-referrer';img.style.maxWidth='100%';img.style.width='24rem';img.style.height='auto';img.src=value.src;slot.replaceChildren(img);}}
  }catch{if(same())for(const slot of slots.values())set(slot,'Saved page or cover could not be verified. Reopen preview.');}
 }
 void run();
}
export function enhancePlacedCover(s){
 s=once(s,"escape(found?.title??'Private upload')+'</h4><p>'","escape(found?.title??'Private upload')+'</h4>'+(visitor&&found?'<div data-studio-placement-cover=\"'+escape(b.id)+'\"></div>':'')+'<p>'");
 s=once(s,"if(b.type==='draft-playlist'){const found=media.find(m=>m.blockId===b.id);return '<article class=\"panel sidefield\"><h4>'+escape(found?.title??'Private playlist draft')+'</h4><p>'","if(b.type==='draft-playlist'){const found=media.find(m=>m.blockId===b.id);return '<article class=\"panel sidefield\"><h4>'+escape(found?.title??'Private playlist draft')+'</h4>'+(visitor&&found?'<div data-studio-placement-cover=\"'+escape(b.id)+'\"></div>':'')+'<p>'");
 s=once(s,"escape(found?.title??kind)+'</h4><p>'","escape(found?.title??kind)+'</h4>'+(visitor&&found?'<div data-studio-placement-cover=\"'+escape(b.id)+'\"></div>':'')+'<p>'");
 s=once(s,'  mountPlacedGenrePanel(root,page,active,session);',validCoverWebp.toString()+'\n'+validPrivateCoverJpeg.toString()+'\n'+placedCoverProjection.toString()+'\n'+mountSavedCovers.toString()+'\n  mountSavedCovers(root,page,active,session);\n  mountPlacedGenrePanel(root,page,active,session);');
 return s;
}
export function mountStudioPlacedCover(inner){return{async fetch(request,env,ctx){const r=await inner.fetch(request,env,ctx),u=new URL(request.url);if(r.status!==200||request.method!=='GET'||u.origin!==origin||u.pathname!==path||u.searchParams.get('mode')!=='account-pages'||[...u.searchParams.keys()].sort().join(',')!=='mode,page'||!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(u.searchParams.get('page')??''))return r;const h=new Headers(r.headers),csp=h.get('content-security-policy')||'',html=await r.text();if(!csp.includes(oldHash)||!/(?:^|;)\s*img-src(?:\s+[^;]*)?\sdata:(?:\s|;|$)/.test(csp))return new Response(html,r);const m=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(x=>sha(x[1])===oldHash);if(!m)return new Response(html,r);const s=enhancePlacedCover(m[1]);h.set('content-security-policy',csp.replace(oldHash,sha(s)));h.delete('content-length');h.delete('etag');return new Response(html.replace(m[0],()=>'<script>'+s+'</script>'),{status:r.status,headers:h});}};}
