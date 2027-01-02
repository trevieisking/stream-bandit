import {createHash} from 'node:crypto';
const O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',P='/v11/connected/stream-bandit-genres-v11.0.001-build-018-test.html',h=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
export function patch946(s){
 if(!s.includes('function clearFinder828()')||!s.includes('function closeShare()')||!s.includes('function genreClient()'))return null;
 const clear="function clear(){clearFinder828();closeShare();seq++;";
 const scrub=String.raw`function scrubGenreDialog946(){q('v11GenreTitleChoices').replaceChildren();q('v11GenreAssignment').hidden=true;q('v11GenreDeleteWarning').textContent='';q('v11GenreDeleteWarning').hidden=true;q('v11GenreName').value='';q('v11GenreDialogTitle').textContent='Add custom genre';feedback.textContent='';}
 function clear(){clearFinder828();closeShare();scrubGenreDialog946();seq++;`;
 const close="dlg.addEventListener('close',()=>{clearFinder828();selected=null;";
 const closeNext="dlg.addEventListener('close',()=>{clearFinder828();scrubGenreDialog946();selected=null;";
 const watch="const watchShare=setInterval(()=>{if(shareDialog&&!same(seq))closeShare();},250);window.addEventListener('pagehide',()=>clearInterval(watchShare),{once:true});window.addEventListener('pagehide',clear);";
 const next="let genreWatch946;const startGenreWatch946=()=>{clearInterval(genreWatch946);genreWatch946=setInterval(()=>{if(active&&!same(seq))clear();},250);};startGenreWatch946();window.addEventListener('pagehide',()=>{clearInterval(genreWatch946);clear();});window.addEventListener('pageshow',e=>{if(e.persisted){clear();startGenreWatch946();}});";
 const edits=[[clear,scrub],[close,closeNext],[watch,next]];if(edits.some(([a])=>s.split(a).length!==2))return null;return edits.reduce((x,[a,b])=>x.replace(a,()=>b),s);
}
export function mount946(inner){return{async fetch(req,env,ctx){const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==O||u.pathname!==P||!(u.search===''||u.search==='?utm_source=chatgpt.com')||!env?.V11_PLAYLIST_DB||!req.headers.get('oai-authenticated-user-id')?.trim()||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;const html=await r.text(),headers=new Headers(r.headers);let csp=headers.get('content-security-policy')??'',count=0;const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{const n=patch946(s);if(!n||csp.split(h(s)).length!==2)return full;count++;csp=csp.replace(h(s),h(n));return '<script>'+n+'</script>';});if(count!==1)return new Response(html,r);headers.set('content-security-policy',csp);headers.delete('content-length');headers.delete('etag');return new Response(out,{status:r.status,headers});}}}
