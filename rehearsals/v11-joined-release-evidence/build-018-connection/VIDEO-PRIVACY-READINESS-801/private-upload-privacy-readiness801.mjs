// Read-only projection of current existing upload, declaration and permission request.
import {createHash} from 'node:crypto';
import {permissionRoute799} from './private-upload-permissions799.mjs';
export function privacyReadinessProjection801(p,detail,d){
 const revision=v=>{if(typeof v!=='string'||v.length>40)return null;const m=/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(?:\.(\d{1,6}))?(?:Z|\+00:00)$/.exec(v);return m&&Number.isFinite(Date.parse(v))?m[1]+'.'+(m[2]??'').padEnd(6,'0')+'Z':null;};
 const row=detail?.item;
 if(!p||detail?.ok!==true||!row||row.id!==p.id||row.state!=='saved'||row.title!==p.title||row.visibilityIntent!==p.intent||(Number.isFinite(row.duration)&&row.duration>0?row.duration:0)!==p.duration||(typeof row.createdAt==='string'?row.createdAt:'')!==p.createdAt||!revision(row.revision))return null;
 if(!d||Object.keys(d).sort().join(',')!=='actualAudience,actualComments,actualEmbed,actualShare,audience,changed,comments,embed,id,needsReview,ok,revision,share,videoRevision'||d.ok!==true||d.id!==p.id||revision(d.videoRevision)!==revision(row.revision)||d.audience!==p.intent||!['private','public'].includes(d.audience)||!Number.isSafeInteger(d.revision)||d.revision<0||d.revision>=9007199254740990||![d.needsReview,d.comments,d.share,d.embed].every(v=>typeof v==='boolean')||d.actualAudience!=='private'||d.actualComments!==false||d.actualShare!==false||d.actualEmbed!==false||d.changed!==false)return null;
 if(d.needsReview&&(d.comments||d.share||d.embed))return null;
 return {...p,privacyRevision:d.revision,videoRevision:revision(row.revision),needsReview:d.needsReview,comments:d.comments,share:d.share,embed:d.embed};
}
export function privacyReadinessLabels801(p){
 return ['Current viewer access: Only me. Visitor comments, share links and embeds are off.',
 p.needsReview?'Video privacy requests need review because the saved video changed. Reopen Privacy to confirm your choices.':'Requested after eligible publication: comments '+(p.comments?'on':'off')+', sharing '+(p.share?'on':'off')+', embeds '+(p.embed?'on':'off')+'.',
 'These are saved requests, not release approval. Viewer access and downloads are not enabled.'];
}
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Privacy readiness anchor changed');return s.replace(a,()=>b);};
export function patchPrivacyReadiness801(s){
 s=once(s,' const readinessSessions=new WeakMap();',' const privacyReadinessProjection801='+privacyReadinessProjection801.toString()+';\n const privacyReadinessLabels801='+privacyReadinessLabels801.toString()+';\n const readinessSessions=new WeakMap();');
 s=once(s,"output.textContent='Checking your saved private upload and declaration…'","output.textContent='Checking your saved private upload, declaration and privacy requests…'");
 const old="const [u,r]=await Promise.all([fetch(project+'/functions/v1/sb-v11-owner-upload',{...opts,body:'{\"action\":\"list-private-cards\"}',headers:{apikey:key,authorization:'Bearer '+s.token,'content-type':'application/json'},credentials:'omit'}),fetch('/v11/api/video-rights-draft',{...opts,headers:{authorization:'Bearer '+s.token,'content-type':'application/json'},credentials:'same-origin'})]);\n    if(!u.ok||!r.ok||!still())throw Error('Unavailable');const [a,b]=await Promise.all([u.json(),r.json()]);if(!still())throw Error('Unavailable');return readinessProjection(a,b,m);";
 const fresh=`const ownerHeaders={apikey:key,authorization:'Bearer '+s.token,'content-type':'application/json'},ownOpts={...opts,headers:ownerHeaders,credentials:'omit'},siteOpts={...opts,headers:{authorization:'Bearer '+s.token,'content-type':'application/json'},credentials:'same-origin'};
    const [u,r,v]=await Promise.all([fetch(project+'/functions/v1/sb-v11-owner-upload',{...ownOpts,body:'{"action":"list-private-cards"}'}),fetch('/v11/api/video-rights-draft',siteOpts),fetch(project+'/functions/v1/sb-v11-owner-upload',{...ownOpts,body:JSON.stringify({action:'read-private',id:m.id})})]);
    if(!u.ok||!r.ok||!v.ok||!still())throw Error('Unavailable');const [a,b,detail]=await Promise.all([u.json(),r.json(),v.json()]);if(!still())throw Error('Unavailable');const base=readinessProjection(a,b,m);
    if(!base||detail?.ok!==true||detail.item?.id!==m.id||detail.item?.state!=='saved'||detail.item?.visibilityIntent!==base.intent||typeof detail.item?.revision!=='string')return null;
    const p=await fetch('/v11/api/private-upload-permissions',{...siteOpts,body:JSON.stringify({action:'read',id:m.id,videoRevision:detail.item.revision})});if(!p.ok||!still())throw Error('Unavailable');const d=await p.json();if(!still())throw Error('Unavailable');return privacyReadinessProjection801(base,detail,d);`;
 s=once(s,old,fresh);
 s=once(s,'...readinessLabels(fresh).map(t=>make(\'p\',t,\'muted small\'))','...[...readinessLabels(fresh),...privacyReadinessLabels801(fresh)].map(t=>make(\'p\',t,\'muted small\'))');
 s=once(s,'The exact current upload and declaration could not both be verified. Refresh the page and try again.','The exact current upload, declaration and privacy requests could not all be verified. Refresh the page and try again.');
 return s;
}
export function mountPrivacyReadiness801(worker){return {async fetch(req,env,ctx){
 const u=new URL(req.url),r=await worker.fetch(req,env,ctx);
 if(req.method!=='GET'||!permissionRoute799(u)||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;
 const h=new Headers(r.headers),html=await r.text();let csp=h.get('content-security-policy')??'',count=0;
 const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(all,s)=>{if(!s.includes('const readinessProjection=')||!s.includes('function uploadPermissionsUI799')||!csp.includes(hash(s)))return all;let n;try{n=patchPrivacyReadiness801(s);}catch{return all;}count++;csp=csp.replace(hash(s),hash(n));return '<script>'+n+'</script>';});
 if(count!==1)return new Response(html,r);h.set('content-security-policy',csp);h.delete('content-length');h.delete('etag');return new Response(out,{status:r.status,headers:h});
}};}
