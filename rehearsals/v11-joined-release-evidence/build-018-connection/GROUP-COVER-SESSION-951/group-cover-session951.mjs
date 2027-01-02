import {createHash} from 'node:crypto';
const O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',routes=new Set(['playlists','channels','collections','my-channel'].map(k=>'/v11/connected/stream-bandit-'+k+'-v11.0.001-build-018-test.html')),h=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
export function patch951(s){
 if(!s.includes('function coverClient()')||!s.includes('function prune(){for(const m of mounts)if(!alive(m))cleanup(m);if(editor&&!alive(editor.mount))closeEditor();}')||!s.includes('function closeEditor(){ticket++;')||!s.includes("e.image.removeAttribute('src')"))return null;
 const old="window.addEventListener('pagehide',clear);window.addEventListener('storage',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});";
 const next=String.raw`let coverWatch951;
 function startCoverWatch951(){clearInterval(coverWatch951);coverWatch951=setInterval(()=>{if(mounts.size||editor)prune();},250);}
 startCoverWatch951();
 window.addEventListener('pagehide',()=>{clearInterval(coverWatch951);clear();});window.addEventListener('pageshow',e=>{if(e.persisted)startCoverWatch951();});window.addEventListener('storage',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});`;
 if(s.split(old).length!==2)return null;return s.replace(old,()=>next);
}
export function mount951(inner){return{async fetch(req,env,ctx){const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==O||!routes.has(u.pathname)||u.searchParams.has('mode')||!env?.V11_PLAYLIST_DB||!req.headers.get('oai-authenticated-user-id')?.trim()||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;const html=await r.text(),headers=new Headers(r.headers);let csp=headers.get('content-security-policy')??'',count=0;const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{const n=patch951(s);if(!n||csp.split(h(s)).length!==2)return full;count++;csp=csp.replace(h(s),h(n));return '<script>'+n+'</script>';});if(count!==1)return new Response(html,r);headers.set('content-security-policy',csp);headers.delete('content-length');headers.delete('etag');return new Response(out,{status:r.status,headers});}}}
