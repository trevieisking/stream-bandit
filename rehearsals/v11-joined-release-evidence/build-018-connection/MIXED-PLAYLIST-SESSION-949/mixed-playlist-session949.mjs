import {createHash} from 'node:crypto';
const O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',P='/v11/connected/stream-bandit-playlists-v11.0.001-build-018-test.html',h=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
export function patch949(s){
 if(!s.includes("dlg=q('mixedPlaylistDialog')")||!s.includes('function clear(){createFrozen=null;exitUI.closeGuard();')||!s.includes('closeCopyEditor();clearImpact();seq++'))return null;
 const old="dlg.addEventListener('close',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden){clear();if(dlg.open)dlg.close();}});window.addEventListener('pagehide',clear);\n if(returnDraft)open.click();";
 const next=String.raw`dlg.addEventListener('close',clear);
 let mixedWatch949;
 function closeMixedSession949(){clear();if(dlg.open)dlg.close();}
 function checkMixedSession949(){if(session&&!same(seq))closeMixedSession949();}
 function startMixedWatch949(){clearInterval(mixedWatch949);mixedWatch949=setInterval(checkMixedSession949,250);}
 startMixedWatch949();
 document.addEventListener('visibilitychange',()=>{if(document.hidden)closeMixedSession949();});
 window.addEventListener('storage',e=>{if(e.key===null||e.key==='sb-v11-build018-tab-session-v1')checkMixedSession949();});
 window.addEventListener('pagehide',()=>{clearInterval(mixedWatch949);closeMixedSession949();});
 window.addEventListener('pageshow',e=>{if(e.persisted){closeMixedSession949();startMixedWatch949();}});
 if(returnDraft)open.click();`;
 if(s.split(old).length!==2)return null;return s.replace(old,()=>next);
}
export function mount949(inner){return{async fetch(req,env,ctx){const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==O||u.pathname!==P||u.searchParams.has('mode')||!env?.V11_PLAYLIST_DB||!req.headers.get('oai-authenticated-user-id')?.trim()||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;const html=await r.text(),headers=new Headers(r.headers);let csp=headers.get('content-security-policy')??'',count=0;const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{const n=patch949(s);if(!n||csp.split(h(s)).length!==2)return full;count++;csp=csp.replace(h(s),h(n));return '<script>'+n+'</script>';});if(count!==1)return new Response(html,r);headers.set('content-security-policy',csp);headers.delete('content-length');headers.delete('etag');return new Response(out,{status:r.status,headers});}}}
