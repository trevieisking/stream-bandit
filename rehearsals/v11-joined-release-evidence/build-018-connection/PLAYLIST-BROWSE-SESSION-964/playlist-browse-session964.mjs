import {createHash} from 'node:crypto';
const O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',P='/v11/connected/stream-bandit-playlists-v11.0.001-build-018-test.html',h=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
export function patch964(s){
 if(!s.includes("const cfg=document.getElementById('v11-browse-config')")||!s.includes('function playlistView(data){')||!s.includes("const lists=data.playlists,byId=")||!s.includes("Playlist titles in original order"))return null;
 const once=(a,b)=>{if(s.split(a).length!==2)throw Error('playlist browse anchor');s=s.replace(a,()=>b)};
 try{
 once('let generation=0,controller=null,timer=null,started=false,saving=false;','let generation=0,controller=null,timer=null,started=false,saving=false,playlistSession964=null,playlistWatch964=null;');
 once(" function showMessage(msg){",` function samePlaylist964(a,b=readSession()){return !!a&&!!b&&a.token===b.token&&a.until===b.until;}
 function scrubPlaylist964(){
  try{const u=new URL(location.href);for(const k of ['id','inside','group','q','tag'])u.searchParams.delete(k);history.replaceState(null,'',u.pathname+u.search+u.hash);}catch{}
  const field=document.querySelector('.header-search input');if(field)field.value='';
 }
 function checkPlaylist964(){if(!started||document.hidden)return;const now=readSession();if(playlistSession964?!samePlaylist964(playlistSession964,now):!!now)void load();}
 function watchPlaylist964(){clearInterval(playlistWatch964);playlistWatch964=setInterval(checkPlaylist964,250);}
 function activePlaylist964(gen,session){if(gen!==generation||document.hidden)return false;if(!samePlaylist964(session)){checkPlaylist964();return false;}return true;}
 function showMessage(msg){`);
 once("function playlistView(data){\n const lists=data.playlists,","function playlistView(data){\n const renderSession964=playlistSession964,renderGeneration964=generation;if(!activePlaylist964(renderGeneration964,renderSession964))return;const lists=data.playlists,");
 once("function paintPicker(){\n  const term=playlistSearch.value.trim(),","function paintPicker(){\n  if(!activePlaylist964(renderGeneration964,renderSession964))return;const term=playlistSearch.value.trim(),");
 once("picker.addEventListener('change',()=>{const next=lists.find(p=>p.id===picker.value);","picker.addEventListener('change',()=>{if(!activePlaylist964(renderGeneration964,renderSession964))return;const next=lists.find(p=>p.id===picker.value);");
 once("function render(inside){\n  main.replaceChildren();","function render(inside){\n  if(!activePlaylist964(renderGeneration964,renderSession964))return;main.replaceChildren();");
 once("function paint(){\n   const filter=input.value.trim().slice(0,120);","function paint(){\n   if(!activePlaylist964(renderGeneration964,renderSession964))return;const filter=input.value.trim().slice(0,120);");
 once(" async function load(){\n  conceal();if(document.hidden)return;\n  const session=readSession();if(!session)"," async function load(){\n  if(document.hidden)return;const session=readSession();if(playlistSession964&&!samePlaylist964(playlistSession964,session))scrubPlaylist964();playlistSession964=session;conceal();if(!session)");
 once("timer=setTimeout(()=>{conceal();showMessage('This private session has expired. Sign in again.');},session.until-Date.now());","timer=setTimeout(()=>{if(gen===generation)checkPlaylist964();},session.until-Date.now());");
 once("signal:AbortSignal.any([controller.signal,AbortSignal.timeout(25000)])});if(gen!==generation)return;\n   if(r.status===401","signal:AbortSignal.any([controller.signal,AbortSignal.timeout(25000)])});if(!activePlaylist964(gen,session))return;\n   if(r.status===401");
 once("const data=await r.json();if(gen!==generation||document.hidden||!readSession())return;","const data=await r.json();if(!activePlaylist964(gen,session))return;");
 once("if(gen!==generation||document.hidden)return;\n     if(sr.status===401","if(!activePlaylist964(gen,session))return;\n     if(sr.status===401");
 once("const st=parseSaved(await sr.json(),ids);if(gen!==generation||document.hidden)return;","const st=parseSaved(await sr.json(),ids);if(!activePlaylist964(gen,session))return;");
 once("}catch{if(gen!==generation||document.hidden)return;}\n   }\n   painters[scope](data);","}catch{if(!activePlaylist964(gen,session))return;}\n   }\n   if(activePlaylist964(gen,session))painters[scope](data);");
 once("}catch{if(gen===generation)showMessage('Could not read this page. Retry or return to Library.');}","}catch{if(activePlaylist964(gen,session))showMessage('Could not read this page. Retry or return to Library.');}");
 once("function start(){if(started)return;started=true;","function start(){if(started)return;started=true;watchPlaylist964();for(const type of ['click','input','change'])root.addEventListener(type,e=>{if(playlistSession964&&!samePlaylist964(playlistSession964)){e.preventDefault();e.stopImmediatePropagation();checkPlaylist964();}},true);");
 once("copy.addEventListener('submit',e=>{e.preventDefault();location.href=page('search',input?.value?{q:input.value}:{});});","copy.addEventListener('submit',e=>{e.preventDefault();if(playlistSession964&&!samePlaylist964(playlistSession964)){checkPlaylist964();return;}location.href=page('search',input?.value?{q:input.value}:{});});");
 once("window.addEventListener('pagehide',conceal);window.addEventListener('pageshow',e=>{if(e.persisted&&started)void load();});","window.addEventListener('pagehide',()=>{clearInterval(playlistWatch964);conceal();});window.addEventListener('pageshow',e=>{if(e.persisted&&started){watchPlaylist964();void load();}});window.addEventListener('storage',e=>{if(e.key===null||e.key===keyName)checkPlaylist964();});");
 }catch{return null}return s;
}
export function mount964(inner){return{async fetch(req,env,ctx){const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==O||u.pathname!==P||['sample','legacy','visitor'].includes(u.searchParams.get('mode'))||!env?.V11_PLAYLIST_DB||!req.headers.get('oai-authenticated-user-id')?.trim()||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;const html=await r.text(),headers=new Headers(r.headers);let csp=headers.get('content-security-policy')??'',count=0;const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{const n=patch964(s);if(!n||csp.split(h(s)).length!==2)return full;count++;csp=csp.replace(h(s),h(n));return '<script>'+n+'</script>';});if(count!==1)return new Response(html,r);headers.set('content-security-policy',csp);headers.delete('content-length');headers.delete('etag');return new Response(out,{status:r.status,headers});}}}
