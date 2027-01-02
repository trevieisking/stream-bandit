import {createHash} from 'node:crypto';
import {sameSavedRelease944} from './release-revision-fence944.mjs';
const O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',P='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html',h=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
export function patch945(s){
 if(!s.includes('const sameRelease944=')||!s.includes("root.addEventListener('studio-account-draft-export',async()=>{")||!s.includes('reviewRestore.onclick=async()=>{'))return null;
 const guard='const sameBackup945='+sameSavedRelease944.toString()+';';
 const a="   if(!after||before.siteId!==after.siteId||before.revision!==after.revision||data!==exportRecord(after)){hint.textContent='Saved draft changed. Download again to use the latest saved revision.';return;}";
 const b=a+String.raw`
   `+guard+String.raw`
   const finalBackup945=await designCall({action:'read'});if(!current())return;
   if(!sameBackup945(before,after)||!sameBackup945(after,finalBackup945)||data!==exportRecord(finalBackup945)){hint.textContent='Saved draft changed or could not be confirmed. Download again to use the latest saved revision.';return;}
 `;
 const c="     const earlier=got?.backup;";
 const d=String.raw`
     `+guard+String.raw`
     const finalRestore945=await designCall({action:'read'});if(!live())return;
     if(!sameBackup945(before,after)||!sameBackup945(after,finalRestore945)||data!==exportRecord(finalRestore945)){restoreSummary.textContent='Saved revisions changed or could not be confirmed. Refresh and compare again.';return;}
     `+c;
 if([a,c].some(x=>s.split(x).length!==2))return null;
 return s.replace(a,()=>b).replace(c,()=>d);
}
export function mount945(inner){return{async fetch(req,env,ctx){const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==O||u.pathname!==P||!(u.search===''||u.search==='?utm_source=chatgpt.com')||!env?.V11_PLAYLIST_DB||!req.headers.get('oai-authenticated-user-id')?.trim()||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;const html=await r.text(),headers=new Headers(r.headers);let csp=headers.get('content-security-policy')??'',count=0;const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{const n=patch945(s);if(!n||csp.split(h(s)).length!==2)return full;count++;csp=csp.replace(h(s),h(n));return '<script>'+n+'</script>';});if(count!==1)return new Response(html,r);headers.set('content-security-policy',csp);headers.delete('content-length');headers.delete('etag');return new Response(out,{status:r.status,headers});}}}
