import {createHash} from 'node:crypto';
const O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',routes=new Set(['settings','library','watch','genres','search','details','playlists','channels','collections','saved','my-channel'].map(k=>'/v11/connected/stream-bandit-'+k+'-v11.0.001-build-018-test.html')),h=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
export function patch953(s){
 if(!s.startsWith('(function appearanceClient(){')||!s.includes('/v11/api/account-appearance')||!s.includes('function revertTheme(){')||!s.includes('function isCurrent(a,n){return n===seq&&!document.hidden&&same(a,session());}'))return null;
 const old="document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();else void refresh(true);});window.addEventListener('pagehide',reset);window.addEventListener('pageshow',e=>{if(e.persisted)void refresh(true);});window.addEventListener('storage',()=>void refresh(true));void refresh();";
 const begin="async function refresh(force=false){const a=session();";
 if(s.split(old).length!==2||s.split(begin).length!==2)return null;
 const next=String.raw`let watch953,suspended953=false;
 function startWatch953(){clearInterval(watch953);watch953=setInterval(()=>{const a=session();if(!suspended953&&!document.hidden&&(current||a)&&!same(current,a))void refresh();},250);}
 startWatch953();
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();else if(!suspended953)void refresh(true);});window.addEventListener('pagehide',()=>{suspended953=true;clearInterval(watch953);reset();});window.addEventListener('pageshow',e=>{if(e.persisted){suspended953=false;startWatch953();void refresh(true);}});window.addEventListener('storage',()=>void refresh(true));void refresh();`;
 return s.replace(begin,()=>begin+'if(suspended953)return;').replace(old,()=>next);
}
export function mount953(inner){return{async fetch(req,env,ctx){const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==O||!routes.has(u.pathname)||u.searchParams.get('mode')==='sample'||!env?.V11_PLAYLIST_DB||!req.headers.get('oai-authenticated-user-id')?.trim()||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;const html=await r.text(),headers=new Headers(r.headers);let csp=headers.get('content-security-policy')??'',count=0;const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{const n=patch953(s);if(!n||csp.split(h(s)).length!==2)return full;count++;csp=csp.replace(h(s),h(n));return '<script>'+n+'</script>';});if(count!==1)return new Response(html,r);headers.set('content-security-policy',csp);headers.delete('content-length');headers.delete('etag');return new Response(out,{status:r.status,headers});}}}
