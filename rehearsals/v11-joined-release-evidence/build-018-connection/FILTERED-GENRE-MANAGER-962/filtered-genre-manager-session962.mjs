import {createHash} from 'node:crypto';
const O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',P='/v11/connected/stream-bandit-genres-v11.0.001-build-018-test.html',h=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
export function patch962(s){
 // Only the earlier manager mounted on filtered/other supported private Genres variants.
 if(!s.includes('(function genreClient(){')||!s.includes('function closeShare(){')||s.includes('startGenreWatch946')||s.includes('clearFinder828')||!s.includes("q('v11GenreTitleChoices')"))return null;
 const once=(a,b)=>{if(s.split(a).length!==2)throw Error('filtered genre manager anchor');s=s.replace(a,()=>b)};
 try{
 once(" function clear(){closeShare();seq++;",` function scrubGenre962(){q('v11GenreTitleChoices').replaceChildren();q('v11GenreAssignment').hidden=true;q('v11GenreDeleteWarning').textContent='';q('v11GenreDeleteWarning').hidden=true;q('v11GenreName').value='';q('v11GenreDialogTitle').textContent='Add custom genre';q('v11GenreNameField').hidden=false;q('v11GenreSubmit').textContent='Save genre';q('v11GenreSubmit').disabled=true;q('v11GenreClose').disabled=false;feedback.textContent='';}
 function clear(){closeShare();scrubGenre962();seq++;`);
 once("async function call(v,n){const r=await fetch(","async function call(v,n){if(!same(n))throw Error('unverified');const r=await fetch(");
 once("async function viewTitles(row,n){const request=++viewSequence;","async function viewTitles(row,n){if(!same(n))return;const request=++viewSequence;");
 once("box.onchange=()=>{if(box.checked)chosen.add(t.id);else chosen.delete(t.id);};if(!available.has(t.id))box.onchange=()=>{if(box.checked)chosen.add(t.id);else chosen.delete(t.id);};","const choiceSeq962=seq;box.onchange=()=>{if(!same(choiceSeq962))return;if(box.checked)chosen.add(t.id);else chosen.delete(t.id);};");
 once("dlg.addEventListener('close',()=>{selected=null;","dlg.addEventListener('close',()=>{if(dlg.open)return;scrubGenre962();selected=null;");
 once("const watchShare=setInterval(()=>{if(shareDialog&&!same(seq))closeShare();},250);window.addEventListener('pagehide',()=>clearInterval(watchShare),{once:true});window.addEventListener('pagehide',clear);",`let managerWatch962=null;
 function checkManager962(){if(active&&!same(seq))clear();}
 function watchManager962(){clearInterval(managerWatch962);managerWatch962=setInterval(checkManager962,250);}
 for(const target of [out,q('v11GenreTaggedTitles'),dlg])for(const type of ['click','input','change','submit'])target.addEventListener(type,e=>{if(active&&!same(seq)){e.preventDefault();e.stopImmediatePropagation();clear();}},true);
 watchManager962();window.addEventListener('pagehide',()=>{clearInterval(managerWatch962);clear();});window.addEventListener('pageshow',e=>{if(e.persisted){clear();watchManager962();}});`);
 }catch{return null}return s;
}
export function mount962(inner){return{async fetch(req,env,ctx){const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==O||u.pathname!==P||u.search===''||u.search==='?utm_source=chatgpt.com'||['sample','legacy','visitor'].includes(u.searchParams.get('mode'))||!env?.V11_PLAYLIST_DB||!req.headers.get('oai-authenticated-user-id')?.trim()||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;const html=await r.text(),headers=new Headers(r.headers);let csp=headers.get('content-security-policy')??'',count=0;const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{const n=patch962(s);if(!n||csp.split(h(s)).length!==2)return full;count++;csp=csp.replace(h(s),h(n));return '<script>'+n+'</script>';});if(count!==1)return new Response(html,r);headers.set('content-security-policy',csp);headers.delete('content-length');headers.delete('etag');return new Response(out,{status:r.status,headers});}}}
