// Direct, current owner-upload privacy shortcut only. Existing SB799 backend unchanged.
import {createHash} from 'node:crypto';
import {permissionRoute799} from './private-upload-permissions799.mjs';
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Privacy shortcut anchor changed');return s.replace(a,()=>b);};
export function patchPrivacyShortcut800(s){
 s=once(s,"actions.append(edit);}\n  controls.append(actions);","actions.append(edit);if(from==='media-library'){const p=button('Privacy',()=>onEdit(m.id,true),'button');p.type='button';p.setAttribute('aria-label','Privacy and permissions for '+m.title);actions.append(p);}}\n  controls.append(actions);");
 s=once(s,"const controls=row(link('Play',page('player',{id:m.id,source:'owner-upload',play:'1'}),'button primary'),editDetails);controls.classList.add('v11-upload-receipt-actions');","const privacyReceipt800=button('Privacy',()=>void run(()=>manage(m.id,true)),'button');privacyReceipt800.type='button';privacyReceipt800.setAttribute('aria-label','Privacy and permissions for saved upload '+m.title);const controls=row(link('Play',page('player',{id:m.id,source:'owner-upload',play:'1'}),'button primary'),editDetails,privacyReceipt800);controls.classList.add('v11-upload-receipt-actions');");
 s=once(s,"async function manage(id){","async function manage(id,privacyShortcut800=false){");
 s=once(s,"const m=d.item;\n   if(m.state==='removed'){","const m=d.item;\n   if(privacyShortcut800&&(!active()||document.hidden||!m||m.id!==id||m.state!=='saved')){if(active())report('Could not verify this saved private upload. Refresh and try again.');return;}\n   if(m.state==='removed'){");
 s=once(s,"if(onPrivate)onPrivate(savedUploads,id=>void run(()=>manage(id)),{...uploadFilter});","if(onPrivate)onPrivate(savedUploads,(id,privacyShortcut800=false)=>void run(()=>manage(id,privacyShortcut800)),{...uploadFilter});");
 s=once(s,"})({editor,videoId:id,token:session.token,active,signal});\n  }\n  function paintUploadFilter(){","})({editor,videoId:id,token:session.token,active,signal});\n   if(privacyShortcut800&&currentEdit()&&active()&&permissionButton799.isConnected)permissionButton799.click();\n  }\n  function paintUploadFilter(){");
 return s;
}
export function mountPrivacyShortcut800(worker){return{async fetch(req,env,ctx){const u=new URL(req.url),r=await worker.fetch(req,env,ctx);if(req.method!=='GET'||!permissionRoute799(u)||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;
 const h=new Headers(r.headers),html=await r.text();let csp=h.get('content-security-policy')??'',count=0;
 const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(all,s)=>{if(!s.includes('function uploadPermissionsUI799')||!s.includes("showEditor('Edit private upload'")||!csp.includes(hash(s)))return all;let n;try{n=patchPrivacyShortcut800(s);}catch{return all;}count++;csp=csp.replace(hash(s),hash(n));return '<script>'+n+'</script>';});
 if(count!==1)return new Response(html,r);h.set('content-security-policy',csp);h.delete('content-length');h.delete('etag');return new Response(out,{status:r.status,headers:h});}};}
