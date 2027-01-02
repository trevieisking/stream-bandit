import {createHash} from 'node:crypto';import {sessionScript} from './account-script.mjs';
const O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',routes=new Set(['about','channels','collections','details','genres','media-library','my-channel','owner','player','playlists','queue','retired','review-queue','saved','search','settings','site-contact','site-inbox','site-preview','studio','watch'].map(k=>'/v11/connected/stream-bandit-'+k+'-v11.0.001-build-018-test.html')),h=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
export function patch954(s){
 if(s!==sessionScript)return null;
 return s.replace('let timer;','let timer,watch954,shown954=null,suspended954=false;')
 .replace("link.textContent=until?'Account · session active':'Sign in';","shown954=until;const label=until?'Account · session active':'Sign in';if(link.textContent!==label)link.textContent=label;")
 .replace("window.addEventListener('pageshow',update);\n document.addEventListener('visibilitychange',()=>{if(!document.hidden)update();});\n update();",String.raw`const check954=()=>{if(suspended954)return;let until=0;try{const s=JSON.parse(sessionStorage.getItem('sb-v11-build018-tab-session-v1')||'null');if(s&&typeof s.token==='string'&&s.token.length<=8185&&/^[\w-]+\.[\w-]+\.[\w-]+$/.test(s.token)&&Number.isFinite(s.until)&&s.until>Date.now()&&s.until<=Date.now()+2147483647)until=s.until;}catch{}if(until!==shown954)update();};
 const start954=()=>{suspended954=false;clearInterval(watch954);watch954=setInterval(check954,250);update();};
 window.addEventListener('pageshow',start954);
 window.addEventListener('pagehide',()=>{suspended954=true;clearInterval(watch954);clearTimeout(timer);});
 window.addEventListener('storage',e=>{if(e.key===null||e.key==='sb-v11-build018-tab-session-v1')check954();});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check954();});
 start954();`);
}
export function mount954(inner){return{async fetch(req,env,ctx){const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==O||!routes.has(u.pathname)||['sample','legacy','visitor'].includes(u.searchParams.get('mode'))||!env?.V11_PLAYLIST_DB||!req.headers.get('oai-authenticated-user-id')?.trim()||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;const html=await r.text(),headers=new Headers(r.headers);let csp=headers.get('content-security-policy')??'',count=0;const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{const n=patch954(s);if(!n||!n.includes('start954')||csp.split(h(s)).length!==2)return full;count++;csp=csp.replace(h(s),h(n));return '<script>'+n+'</script>';});if(count!==1)return new Response(html,r);headers.set('content-security-policy',csp);headers.delete('content-length');headers.delete('etag');return new Response(out,{status:r.status,headers});}}}
