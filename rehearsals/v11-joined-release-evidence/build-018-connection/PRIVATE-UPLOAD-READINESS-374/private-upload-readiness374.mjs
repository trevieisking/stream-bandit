import {createHash} from 'node:crypto';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html',cutoff=Date.UTC(2027,0,24);
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'",once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Upload readiness anchor changed');return s.replace(a,()=>b);};
export function readinessProjection(upload,rights,card){
 const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(x);
 if(!card||!uuid(card.id)||typeof card.title!=='string'||upload?.ok!==true||!Array.isArray(upload.items)||upload.items.length>100||rights?.ok!==true||!Array.isArray(rights.items)||rights.items.length>100||typeof rights.more!=='boolean')return null;
 const a=upload.items.filter(x=>x?.id===card.id),b=rights.items.filter(x=>x?.id===card.id);
 if(a.length!==1||b.length!==1)return null;
 const m=a[0],r=b[0],duration=Number.isFinite(m.duration)&&m.duration>0?m.duration:0,createdAt=typeof m.createdAt==='string'?m.createdAt:'';
 if(m.state!=='saved'||m.title!==card.title||duration!==card.duration||createdAt!==card.createdAt||Object.keys(r).sort().join(',')!=='id,intent,revision,sourceVersion,state,title'||r.title!==m.title||!['private','public'].includes(r.intent)||!['declared','withdrawn','needs-review','not-recorded'].includes(r.state)||!Number.isSafeInteger(r.revision)||r.revision<0||typeof r.sourceVersion!=='string'||!/^[0-9a-f]{64}$/.test(r.sourceVersion))return null;
 return {id:card.id,title:m.title,duration,createdAt,intent:r.intent,state:r.state,revision:r.revision,sourceVersion:r.sourceVersion};
}
export function readinessLabels(x){
 return ['Saved private upload confirmed.',x.duration>0?'Duration recorded in saved metadata.':'Duration not recorded in saved metadata.',x.intent==='public'?'Public audience planned; not published.':'Private audience.',({'declared':'Distribution declaration recorded for the current source.','withdrawn':'Distribution declaration withdrawn.','needs-review':'Source changed; distribution declaration needs review.','not-recorded':'No distribution declaration recorded.'})[x.state],'Playback, public viewer access and distribution rights are not verified by this metadata check. Use the existing Play button to test private playback.'];
}
const anchor=' function makePrivateCard(m,chips=null,from=\'library\',onEdit=null){';
const code=String.raw`
 const readinessProjection=`+readinessProjection.toString()+String.raw`;
 const readinessLabels=`+readinessLabels.toString()+String.raw`;
 const readinessSessions=new WeakMap();
 const wipeReadiness=n=>{n.replaceChildren();n.hidden=true;readinessSessions.delete(n);};
 function attachUploadReadiness(m,button,output){
  let running=false;
  const clear=()=>wipeReadiness(output);
  button.onclick=async()=>{
   if(running||!button.isConnected||document.hidden)return;const s=readSession(),g=generation,signal=controller.signal;
   if(!s){clear();return;}running=true;button.disabled=true;output.hidden=false;output.textContent='Checking your saved private upload and declaration…';
   const still=()=>!signal.aborted&&g===generation&&!document.hidden&&button.isConnected&&readSession()?.token===s.token&&readSession()?.until===s.until&&s.until>Date.now();
   const readPair=async()=>{const opts={method:'POST',cache:'no-store',redirect:'error',signal:AbortSignal.any([signal,AbortSignal.timeout(18000)]),body:'{"action":"read"}'};
    const [u,r]=await Promise.all([fetch(project+'/functions/v1/sb-v11-owner-upload',{...opts,body:'{"action":"list-private-cards"}',headers:{apikey:key,authorization:'Bearer '+s.token,'content-type':'application/json'},credentials:'omit'}),fetch('/v11/api/video-rights-draft',{...opts,headers:{authorization:'Bearer '+s.token,'content-type':'application/json'},credentials:'same-origin'})]);
    if(!u.ok||!r.ok||!still())throw Error('Unavailable');const [a,b]=await Promise.all([u.json(),r.json()]);if(!still())throw Error('Unavailable');return readinessProjection(a,b,m);
   };
   try{const p=await readPair();if(!still())return clear();if(!p)throw Error('Unavailable');const fresh=await readPair();if(!still())return clear();if(!fresh||JSON.stringify(fresh)!==JSON.stringify(p))throw Error('Changed');
    output.replaceChildren(...readinessLabels(fresh).map(t=>make('p',t,'muted small')));readinessSessions.set(output,{token:s.token,until:s.until,generation:g});
    const edit=button.ownerDocument.getElementById('v11RightsOpen');if(edit){const jump=make('button','Review video declarations','button');jump.type='button';jump.onclick=()=>{if(!still())return clear();const detail=edit.closest('details');if(detail)detail.open=true;edit.scrollIntoView({block:'center'});edit.click();};output.append(jump);}
   }catch{if(still())output.textContent='The exact current upload and declaration could not both be verified. Refresh the page and try again.';else clear();}
   finally{running=false;if(button.isConnected)button.disabled=false;}
  };
 }
 const wipeAllReadiness=()=>{for(const n of document.querySelectorAll('[data-private-readiness-output]'))wipeReadiness(n);};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)wipeAllReadiness();});
 window.addEventListener('pagehide',wipeAllReadiness);
 setInterval(()=>{const sess=readSession();for(const n of document.querySelectorAll('[data-private-readiness-output]')){const x=readinessSessions.get(n);if(x&&(!sess||sess.token!==x.token||sess.until!==x.until||x.generation!==generation))wipeReadiness(n);}},250);
`;
export function enhanceReadiness(s){
 s=once(s,anchor,code+anchor);
 const a="  body.append(h,meta,controls);c.append(poster,body);return c;";
 return once(s,a,"  body.append(h,meta,controls);if(from==='media-library'&&typeof onEdit==='function'){const b=button('Check upload readiness',()=>{},'button');b.type='button';b.setAttribute('aria-label','Check upload readiness for '+m.title);const out=make('div','','muted small');out.setAttribute('data-private-readiness-output','');out.setAttribute('role','status');out.hidden=true;controls.append(b);body.append(out);attachUploadReadiness(m,b,out);}c.append(poster,body);return c;");
}
export function mountPrivateUploadReadiness(next){return {async fetch(req,env,ctx){
 const r=await next.fetch(req,env,ctx),u=new URL(req.url);if(r.status!==200||req.method!=='GET'||u.origin!==origin||u.pathname!==path||u.searchParams.has('mode')||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff)return r;
 const html=await r.text(),h=new Headers(r.headers);let csp=h.get('content-security-policy')||'',count=0;
 const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{if(!s.includes(anchor)||!s.includes("action:'list-private-cards'")||!csp.includes(hash(s)))return full;const t=enhanceReadiness(s);csp=csp.replace(hash(s),hash(t));count++;return '<script>'+t+'</script>'});if(count!==1)return new Response(html,r);h.set('content-security-policy',csp);h.delete('content-length');h.delete('etag');return new Response(out,{status:r.status,headers:h});
}}}
