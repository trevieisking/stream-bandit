import {createHash} from 'node:crypto';
const O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',P='/v11/connected/stream-bandit-collections-v11.0.001-build-018-test.html',h=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
export function patch963(s){
 if(!s.includes("const cfg=document.getElementById('v11-browse-config')")||!s.includes('function collections(data){')||!s.includes("const lists=data.collections,byId=")||!s.includes("Collection titles in original order"))return null;
 const once=(a,b)=>{if(s.split(a).length!==2)throw Error('collection browse anchor');s=s.replace(a,()=>b)};
 try{
 once('let generation=0,controller=null,timer=null,started=false,saving=false;','let generation=0,controller=null,timer=null,started=false,saving=false,collectionSession963=null,collectionWatch963=null;');
 once(" function showMessage(msg){",` function sameCollection963(a,b=readSession()){return !!a&&!!b&&a.token===b.token&&a.until===b.until;}
 function scrubCollection963(){
  try{const u=new URL(location.href);for(const k of ['id','inside','group','q','tag'])u.searchParams.delete(k);history.replaceState(null,'',u.pathname+u.search+u.hash);}catch{}
  const field=document.querySelector('.header-search input');if(field)field.value='';
 }
 function checkCollection963(){if(!started||document.hidden)return;const now=readSession();if(collectionSession963?!sameCollection963(collectionSession963,now):!!now)void load();}
 function watchCollection963(){clearInterval(collectionWatch963);collectionWatch963=setInterval(checkCollection963,250);}
 function activeCollection963(gen,session){if(gen!==generation||document.hidden)return false;if(!sameCollection963(session)){checkCollection963();return false;}return true;}
 function showMessage(msg){`);
 once("function collections(data){\n const lists=data.collections,","function collections(data){\n const renderSession963=collectionSession963,renderGeneration963=generation;if(!activeCollection963(renderGeneration963,renderSession963))return;const lists=data.collections,");
 once("const refreshChoices=()=>{\n  const query=find.value.trim(),","const refreshChoices=()=>{\n  if(!activeCollection963(renderGeneration963,renderSession963))return;const query=find.value.trim(),");
 once("picker.addEventListener('change',()=>{const next=lists.find(p=>p.id===picker.value);","picker.addEventListener('change',()=>{if(!activeCollection963(renderGeneration963,renderSession963))return;const next=lists.find(p=>p.id===picker.value);");
 once("function render(inside){\n  main.replaceChildren();","function render(inside){\n  if(!activeCollection963(renderGeneration963,renderSession963))return;main.replaceChildren();");
 once("function paint(){\n   const filter=input.value.trim().slice(0,120);","function paint(){\n   if(!activeCollection963(renderGeneration963,renderSession963))return;const filter=input.value.trim().slice(0,120);");
 once(" async function load(){\n  conceal();if(document.hidden)return;\n  const session=readSession();if(!session)"," async function load(){\n  if(document.hidden)return;const session=readSession();if(collectionSession963&&!sameCollection963(collectionSession963,session))scrubCollection963();collectionSession963=session;conceal();if(!session)");
 once("timer=setTimeout(()=>{conceal();showMessage('This private session has expired. Sign in again.');},session.until-Date.now());","timer=setTimeout(()=>{if(gen===generation)checkCollection963();},session.until-Date.now());");
 once("signal:AbortSignal.any([controller.signal,AbortSignal.timeout(25000)])});if(gen!==generation)return;\n   if(r.status===401","signal:AbortSignal.any([controller.signal,AbortSignal.timeout(25000)])});if(!activeCollection963(gen,session))return;\n   if(r.status===401");
 once("const data=await r.json();if(gen!==generation||document.hidden||!readSession())return;","const data=await r.json();if(!activeCollection963(gen,session))return;");
 once("if(gen!==generation||document.hidden)return;\n     if(sr.status===401","if(!activeCollection963(gen,session))return;\n     if(sr.status===401");
 once("const st=parseSaved(await sr.json(),ids);if(gen!==generation||document.hidden)return;","const st=parseSaved(await sr.json(),ids);if(!activeCollection963(gen,session))return;");
 once("}catch{if(gen!==generation||document.hidden)return;}\n   }\n   painters[scope](data);","}catch{if(!activeCollection963(gen,session))return;}\n   }\n   if(activeCollection963(gen,session))painters[scope](data);");
 once("}catch{if(gen===generation)showMessage('Could not read this page. Retry or return to Library.');}","}catch{if(activeCollection963(gen,session))showMessage('Could not read this page. Retry or return to Library.');}");
 once("function start(){if(started)return;started=true;","function start(){if(started)return;started=true;watchCollection963();for(const type of ['click','input','change'])root.addEventListener(type,e=>{if(collectionSession963&&!sameCollection963(collectionSession963)){e.preventDefault();e.stopImmediatePropagation();checkCollection963();}},true);");
 once("copy.addEventListener('submit',e=>{e.preventDefault();location.href=page('search',input?.value?{q:input.value}:{});});","copy.addEventListener('submit',e=>{e.preventDefault();if(collectionSession963&&!sameCollection963(collectionSession963)){checkCollection963();return;}location.href=page('search',input?.value?{q:input.value}:{});});");
 once("window.addEventListener('pagehide',conceal);window.addEventListener('pageshow',e=>{if(e.persisted&&started)void load();});","window.addEventListener('pagehide',()=>{clearInterval(collectionWatch963);conceal();});window.addEventListener('pageshow',e=>{if(e.persisted&&started){watchCollection963();void load();}});window.addEventListener('storage',e=>{if(e.key===null||e.key===keyName)checkCollection963();});");
 }catch{return null}return s;
}
export function mount963(inner){return{async fetch(req,env,ctx){const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==O||u.pathname!==P||['sample','legacy','visitor'].includes(u.searchParams.get('mode'))||!env?.V11_PLAYLIST_DB||!req.headers.get('oai-authenticated-user-id')?.trim()||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;const html=await r.text(),headers=new Headers(r.headers);let csp=headers.get('content-security-policy')??'',count=0;const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{const n=patch963(s);if(!n||csp.split(h(s)).length!==2)return full;count++;csp=csp.replace(h(s),h(n));return '<script>'+n+'</script>';});if(count!==1)return new Response(html,r);headers.set('content-security-policy',csp);headers.delete('content-length');headers.delete('etag');return new Response(out,{status:r.status,headers});}}}
