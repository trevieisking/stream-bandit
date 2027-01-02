import {createHash} from 'node:crypto';
const O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',P='/v11/connected/stream-bandit-genres-v11.0.001-build-018-test.html',h=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
export function patch961(s){
 if(!s.includes("const cfg=document.getElementById('v11-browse-config')")||!s.includes('function genres(data){')||!s.includes('function genreViewArgs(params)')||!s.includes("const repaint=()=>{const visible=entries.filter"))return null;
 const once=(a,b)=>{if(s.split(a).length!==2)throw Error('genre browse anchor');s=s.replace(a,()=>b)};
 try{
 once('let generation=0,controller=null,timer=null,started=false,saving=false;','let generation=0,controller=null,timer=null,started=false,saving=false,genreSession961=null,genreWatch961=null;');
 once(" function showMessage(msg){",` function sameGenre961(a,b=readSession()){return !!a&&!!b&&a.token===b.token&&a.until===b.until;}
 function scrubGenre961(){
  try{const u=new URL(location.href);for(const k of ['genre','genreFind','titleFind','facetSort','titleSort','q','tag'])u.searchParams.delete(k);history.replaceState(null,'',u.pathname+u.search+u.hash);}catch{}
  const field=document.querySelector('.header-search input');if(field)field.value='';
 }
 function checkGenre961(){if(!started||document.hidden)return;const now=readSession();if(genreSession961?!sameGenre961(genreSession961,now):!!now)void load();}
 function watchGenre961(){clearInterval(genreWatch961);genreWatch961=setInterval(checkGenre961,250);}
 function activeGenre961(gen,session){if(gen!==generation||document.hidden)return false;if(!sameGenre961(session)){checkGenre961();return false;}return true;}
 function showMessage(msg){`);
 once("function stateChips(m,s,cardLayout=false){if(s)m.saved=s;","function stateChips(m,s,cardLayout=false){const cardSession961=genreSession961,cardGeneration961=generation;if(s)m.saved=s;");
 once("button(label,()=>void changeSave(m,k),'save')","button(label,()=>{if(activeGenre961(cardGeneration961,cardSession961))void changeSave(m,k);},'save')");
 once("async function changeSave(m,k){const session=readSession();if(!session||document.hidden||saving||!m.saved)return;","async function changeSave(m,k){const session=readSession();if(!sameGenre961(genreSession961,session)||document.hidden||saving||!m.saved){checkGenre961();return;}");
 once("if(gen!==generation||document.hidden||readSession()?.token!==session.token)return;\n   if(r.status===401","if(!activeGenre961(gen,session))return;\n   if(r.status===401");
 once("const st=parseSaved(await r.json(),[m.id]);if(gen!==generation||document.hidden)return;","const st=parseSaved(await r.json(),[m.id]);if(!activeGenre961(gen,session))return;");
 once("function genres(data){\n  const list=data.movies,","function genres(data){\n  const renderSession961=genreSession961,renderGeneration961=generation;if(!activeGenre961(renderGeneration961,renderSession961))return;const list=data.movies,");
 once("const repaint=()=>{const visible=entries.filter","const repaint=()=>{if(!activeGenre961(renderGeneration961,renderSession961))return;const visible=entries.filter");
 once(" async function load(){\n  conceal();if(document.hidden)return;\n  const session=readSession();if(!session)"," async function load(){\n  if(document.hidden)return;const session=readSession();if(genreSession961&&!sameGenre961(genreSession961,session))scrubGenre961();genreSession961=session;conceal();if(!session)");
 once("timer=setTimeout(()=>{conceal();showMessage('This private session has expired. Sign in again.');},session.until-Date.now());","timer=setTimeout(()=>{if(gen===generation)checkGenre961();},session.until-Date.now());");
 once("signal:AbortSignal.any([controller.signal,AbortSignal.timeout(25000)])});if(gen!==generation)return;\n   if(r.status===401","signal:AbortSignal.any([controller.signal,AbortSignal.timeout(25000)])});if(!activeGenre961(gen,session))return;\n   if(r.status===401");
 once("const data=await r.json();if(gen!==generation||document.hidden||!readSession())return;","const data=await r.json();if(!activeGenre961(gen,session))return;");
 once("if(gen!==generation||document.hidden)return;\n     if(sr.status===401","if(!activeGenre961(gen,session))return;\n     if(sr.status===401");
 once("const st=parseSaved(await sr.json(),ids);if(gen!==generation||document.hidden)return;","const st=parseSaved(await sr.json(),ids);if(!activeGenre961(gen,session))return;");
 once("}catch{if(gen!==generation||document.hidden)return;}\n   }\n   painters[scope](data);","}catch{if(!activeGenre961(gen,session))return;}\n   }\n   if(activeGenre961(gen,session))painters[scope](data);");
 once("}catch{if(gen===generation)showMessage('Could not read this page. Retry or return to Library.');}","}catch{if(activeGenre961(gen,session))showMessage('Could not read this page. Retry or return to Library.');}");
 once("function start(){if(started)return;started=true;","function start(){if(started)return;started=true;watchGenre961();for(const type of ['click','input','change'])root.addEventListener(type,e=>{if(genreSession961&&!sameGenre961(genreSession961)){e.preventDefault();e.stopImmediatePropagation();checkGenre961();}},true);");
 once("copy.addEventListener('submit',e=>{e.preventDefault();location.href=page('search',input?.value?{q:input.value}:{});});","copy.addEventListener('submit',e=>{e.preventDefault();if(genreSession961&&!sameGenre961(genreSession961)){checkGenre961();return;}location.href=page('search',input?.value?{q:input.value}:{});});");
 once("window.addEventListener('pagehide',conceal);window.addEventListener('pageshow',e=>{if(e.persisted&&started)void load();});","window.addEventListener('pagehide',()=>{clearInterval(genreWatch961);conceal();});window.addEventListener('pageshow',e=>{if(e.persisted&&started){watchGenre961();void load();}});window.addEventListener('storage',e=>{if(e.key===null||e.key===keyName)checkGenre961();});");
 }catch{return null}return s;
}
export function mount961(inner){return{async fetch(req,env,ctx){const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==O||u.pathname!==P||['sample','legacy','visitor'].includes(u.searchParams.get('mode'))||!env?.V11_PLAYLIST_DB||!req.headers.get('oai-authenticated-user-id')?.trim()||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;const html=await r.text(),headers=new Headers(r.headers);let csp=headers.get('content-security-policy')??'',count=0;const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{const n=patch961(s);if(!n||csp.split(h(s)).length!==2)return full;count++;csp=csp.replace(h(s),h(n));return '<script>'+n+'</script>';});if(count!==1)return new Response(html,r);headers.set('content-security-policy',csp);headers.delete('content-length');headers.delete('etag');return new Response(out,{status:r.status,headers});}}}
