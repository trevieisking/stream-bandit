import {createHash} from 'node:crypto';
const O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',P='/v11/connected/stream-bandit-channels-v11.0.001-build-018-test.html',h=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
export function patch965(s){
 if(!s.includes("const cfg=document.getElementById('v11-browse-config')")||!s.includes('function channelView(data){')||!s.includes("const lists=data.channels,byId=")||!s.includes("Channel titles in original order"))return null;
 const once=(a,b)=>{if(s.split(a).length!==2)throw Error('channel browse anchor');s=s.replace(a,()=>b)};
 try{
 once('let generation=0,controller=null,timer=null,started=false,saving=false;','let generation=0,controller=null,timer=null,started=false,saving=false,channelSession965=null,channelWatch965=null;');
 once(" function showMessage(msg){",` function sameChannel965(a,b=readSession()){return !!a&&!!b&&a.token===b.token&&a.until===b.until;}
 function scrubChannel965(){
  try{const u=new URL(location.href);for(const k of ['id','inside','group','q','tag'])u.searchParams.delete(k);history.replaceState(null,'',u.pathname+u.search+u.hash);}catch{}
  const field=document.querySelector('.header-search input');if(field)field.value='';
 }
 function checkChannel965(){if(!started||document.hidden)return;const now=readSession();if(channelSession965?!sameChannel965(channelSession965,now):!!now)void load();}
 function watchChannel965(){clearInterval(channelWatch965);channelWatch965=setInterval(checkChannel965,250);}
 function activeChannel965(gen,session){if(gen!==generation||document.hidden)return false;if(!sameChannel965(session)){checkChannel965();return false;}return true;}
 function showMessage(msg){`);
 once("function channelView(data){\n const lists=data.channels,","function channelView(data){\n const renderSession965=channelSession965,renderGeneration965=generation;if(!activeChannel965(renderGeneration965,renderSession965))return;const lists=data.channels,");
 once("function paintPicker(){\n  const term=playlistSearch.value.trim(),","function paintPicker(){\n  if(!activeChannel965(renderGeneration965,renderSession965))return;const term=playlistSearch.value.trim(),");
 once("picker.addEventListener('change',()=>{const next=lists.find(p=>p.id===picker.value);","picker.addEventListener('change',()=>{if(!activeChannel965(renderGeneration965,renderSession965))return;const next=lists.find(p=>p.id===picker.value);");
 once("function render(inside){\n  main.replaceChildren();","function render(inside){\n  if(!activeChannel965(renderGeneration965,renderSession965))return;main.replaceChildren();");
 once("function paint(){\n   const filter=input.value.trim().slice(0,120);","function paint(){\n   if(!activeChannel965(renderGeneration965,renderSession965))return;const filter=input.value.trim().slice(0,120);");
 once(" async function load(){\n  conceal();if(document.hidden)return;\n  const session=readSession();if(!session)"," async function load(){\n  if(document.hidden)return;const session=readSession();if(channelSession965&&!sameChannel965(channelSession965,session))scrubChannel965();channelSession965=session;conceal();if(!session)");
 once("timer=setTimeout(()=>{conceal();showMessage('This private session has expired. Sign in again.');},session.until-Date.now());","timer=setTimeout(()=>{if(gen===generation)checkChannel965();},session.until-Date.now());");
 once("signal:AbortSignal.any([controller.signal,AbortSignal.timeout(25000)])});if(gen!==generation)return;\n   if(r.status===401","signal:AbortSignal.any([controller.signal,AbortSignal.timeout(25000)])});if(!activeChannel965(gen,session))return;\n   if(r.status===401");
 once("const data=await r.json();if(gen!==generation||document.hidden||!readSession())return;","const data=await r.json();if(!activeChannel965(gen,session))return;");
 once("if(gen!==generation||document.hidden)return;\n     if(sr.status===401","if(!activeChannel965(gen,session))return;\n     if(sr.status===401");
 once("const st=parseSaved(await sr.json(),ids);if(gen!==generation||document.hidden)return;","const st=parseSaved(await sr.json(),ids);if(!activeChannel965(gen,session))return;");
 once("}catch{if(gen!==generation||document.hidden)return;}\n   }\n   painters[scope](data);","}catch{if(!activeChannel965(gen,session))return;}\n   }\n   if(activeChannel965(gen,session))painters[scope](data);");
 once("}catch{if(gen===generation)showMessage('Could not read this page. Retry or return to Library.');}","}catch{if(activeChannel965(gen,session))showMessage('Could not read this page. Retry or return to Library.');}");
 once("function start(){if(started)return;started=true;","function start(){if(started)return;started=true;watchChannel965();for(const type of ['click','input','change'])root.addEventListener(type,e=>{if(channelSession965&&!sameChannel965(channelSession965)){e.preventDefault();e.stopImmediatePropagation();checkChannel965();}},true);");
 once("copy.addEventListener('submit',e=>{e.preventDefault();location.href=page('search',input?.value?{q:input.value}:{});});","copy.addEventListener('submit',e=>{e.preventDefault();if(channelSession965&&!sameChannel965(channelSession965)){checkChannel965();return;}location.href=page('search',input?.value?{q:input.value}:{});});");
 once("window.addEventListener('pagehide',conceal);window.addEventListener('pageshow',e=>{if(e.persisted&&started)void load();});","window.addEventListener('pagehide',()=>{clearInterval(channelWatch965);conceal();});window.addEventListener('pageshow',e=>{if(e.persisted&&started){watchChannel965();void load();}});window.addEventListener('storage',e=>{if(e.key===null||e.key===keyName)checkChannel965();});");
 }catch{return null}return s;
}
export function mount965(inner){return{async fetch(req,env,ctx){const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==O||u.pathname!==P||['sample','legacy','visitor'].includes(u.searchParams.get('mode'))||!env?.V11_PLAYLIST_DB||!req.headers.get('oai-authenticated-user-id')?.trim()||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;const html=await r.text(),headers=new Headers(r.headers);let csp=headers.get('content-security-policy')??'',count=0;const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{const n=patch965(s);if(!n||csp.split(h(s)).length!==2)return full;count++;csp=csp.replace(h(s),h(n));return '<script>'+n+'</script>';});if(count!==1)return new Response(html,r);headers.set('content-security-policy',csp);headers.delete('content-length');headers.delete('etag');return new Response(out,{status:r.status,headers});}}}
