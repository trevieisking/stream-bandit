import {createHash} from 'node:crypto';
const O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',P='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html',h=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
export function sameSavedRelease944(before,after){
 const ok=r=>r?.ok===true&&Number.isSafeInteger(r.revision)&&((r.revision===0&&r.siteId===null)||(r.revision>=1&&typeof r.siteId==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(r.siteId)))&&Array.isArray(r.state?.pages)&&Array.isArray(r.state?.forms);
 if(!ok(before)||!ok(after)||before.siteId!==after.siteId||before.revision!==after.revision)return false;
 const normalize=x=>Array.isArray(x)?x.map(normalize):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,normalize(x[k])])):x;
 try{return JSON.stringify(normalize(before.state))===JSON.stringify(normalize(after.state));}catch{return false;}
}
export function patch944(s){
 const a="   const releaseDirect=await directReadiness749(after,current);if(!current())return;out.replaceChildren();";
 const b=String.raw`   const sameRelease944=`+sameSavedRelease944.toString()+String.raw`;
   if(!sameRelease944(before,after)){out.textContent='The saved website could not be confirmed at the same revision. Run the check again.';return;}
   const releaseDirect=await directReadiness749(after,current);if(!current())return;
   if(dirty()||designBusy){out.textContent='The saved draft changed during the check. Save your changes and run it again.';return;}
   // The asynchronous policy and group checks may outlast the last saved-site read.
   const finalRelease944=await designCall({action:'read'});if(!current())return;
   if(dirty()||designBusy||!sameRelease944(after,finalRelease944)){out.textContent='The saved website changed or could not be confirmed during the check. Run it again.';return;}
   out.replaceChildren();`;
 if(!s.includes("root.addEventListener('studio-account-release-check',async()=>{")||!s.includes('const projectPlacements853=')||s.split(a).length!==2)return null;
 return s.replace(a,()=>b);
}
export function mount944(inner){return{async fetch(req,env,ctx){const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==O||u.pathname!==P||!(u.search===''||u.search==='?utm_source=chatgpt.com')||!env?.V11_PLAYLIST_DB||!req.headers.get('oai-authenticated-user-id')?.trim()||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;const html=await r.text(),headers=new Headers(r.headers);let csp=headers.get('content-security-policy')??'',count=0;const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{const n=patch944(s);if(!n||csp.split(h(s)).length!==2)return full;count++;csp=csp.replace(h(s),h(n));return '<script>'+n+'</script>';});if(count!==1)return new Response(html,r);headers.set('content-security-policy',csp);headers.delete('content-length');headers.delete('etag');return new Response(out,{status:r.status,headers});}}}
