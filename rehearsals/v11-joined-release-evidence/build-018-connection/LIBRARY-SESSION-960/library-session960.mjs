import {createHash} from 'node:crypto';
const O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',P='/v11/connected/stream-bandit-library-v11.0.001-build-018-test.html',h=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
export function patch960(s){
 if(!s.includes("const config = document.getElementById('v11-library-config')")||!s.includes('function resumeView(){')||!s.includes('function retainSession(){'))return null;
 const once=(a,b)=>{if(s.split(a).length!==2)throw Error(a);s=s.replace(a,()=>b)};
 try{
 once("const timeout=ms=>AbortSignal.timeout(ms);",`const timeout=ms=>AbortSignal.timeout(ms);
 let watcher960=null,lastSession960=null;
 function rawSession960(){try{return sessionStorage.getItem(sessionKey);}catch{return null;}}
 function current960(access=token,until=expiresAt){
  try{const saved=JSON.parse(rawSession960()||'null');return !!access&&saved?.token===access&&saved.until===until&&until>Date.now();}catch{return false;}
 }
 function retire960(message='Account changed. Sign in to open your Library.'){
  generation++;controller?.abort();controller=null;clearTimeout(expiry);expiry=null;token=null;expiresAt=0;lastSession960=null;checking=false;activeRead=false;saving=false;
  conceal();email.value='';queueNote.textContent='';queueNote.hidden=true;artworkStatus.textContent='';password.value='';form.hidden=false;sign.disabled=false;logout.hidden=true;retry.hidden=true;title.textContent='Sign in to Stream Bandit';status.textContent=message;
  sort.value='new';const f=document.querySelector('.header-search input');if(f)f.value='';
  try{const u=new URL(location.href);for(const k of ['q','genre','sort','signin-return'])u.searchParams.delete(k);history.replaceState(null,'',u.pathname+u.search+u.hash);}catch{}
 }
 function fence960(){if(!token)return false;if(current960())return true;resumeView();return false;}
 function check960(){if(document.hidden||checking&&!token)return;if(token){if(!current960())resumeView();}else{try{const next=JSON.parse(rawSession960()||'null');if(next&&typeof next.token==='string'&&next.token.length<=8185&&tokenPattern.test(next.token)&&Number.isFinite(next.until)&&next.until>Date.now()&&next.until<=Date.now()+2147483647)resumeView();}catch{}}}
 function watch960(){clearInterval(watcher960);watcher960=setInterval(check960,250);}
 `);
 once("  token=value;expiresAt=until;form.hidden=true;", "  token=value;expiresAt=until;lastSession960={token:value,until};form.hidden=true;");
 once("clearTimeout(expiry);expiry=setTimeout(()=>clearSession('This private session has expired. Please sign in again.'),Math.max(0,until-Date.now()));","clearTimeout(expiry);expiry=setTimeout(()=>{if(token===value&&expiresAt===until)resumeView();},Math.max(0,until-Date.now()));");
 once("  const saved=loadSession();\n  if(saved){holdSession(saved.token,saved.until);","  const changed=token?!current960():!!lastSession960&&!current960(lastSession960.token,lastSession960.until);if(changed)retire960();const saved=loadSession();\n  if(saved){holdSession(saved.token,saved.until);");
 once("  else if(token&&expiresAt>Date.now()){void readPage(0);}\n  else if(token||form.hidden){clearSession('This private session has ended. Please sign in again.');}","  else if(token||form.hidden){retire960('This private session has ended. Please sign in again.');}");
 once(" function clearSession(message){\n  generation++;"," function clearSession(message){\n  if(!current960()){retire960(message);return;}\n  generation++;");
 once("  let old=token||loadSession()?.token;token=null;expiresAt=0;forgetSession();localLogout(old);checking=false;activeRead=false;saving=false;conceal();password.value='';form.hidden=false;sign.disabled=false;logout.hidden=true;retry.hidden=true;title.textContent='Sign in to Stream Bandit';status.textContent=message;","  const old=token;forgetSession();localLogout(old);retire960(message);");
 once(" async function refreshPrivateGenre(){"," async function refreshPrivateGenre(){if(!fence960())return;");
 once(" async function refreshPrivateGenreChoices(){"," async function refreshPrivateGenreChoices(){if(!fence960())return;");
 once("   const data=await r.json();\n   if(offset===0)await refreshUploads(current,token);","   const data=await r.json();if(current!==generation||!current960())return;\n   if(offset===0)await refreshUploads(current,token);");
 once("  if(!token||saving||activeRead||document.hidden||Date.now()>=expiresAt||!m.saved)return;","  if(!fence960()||saving||activeRead||document.hidden||!m.saved||(!items.includes(m)&&!privateItems.includes(m)))return;");
 once("  if(!token||activeRead||saving||document.hidden)return;","  if(!fence960()||activeRead||saving||document.hidden)return;");
 once("  const normalize=value=>","  if(!fence960())return;\n  const normalize=value=>");
 once("  if(!token||Date.now()>=expiresAt||artworkState()||artwork.disabled)return;","  if(!fence960()||artworkState()||artwork.disabled)return;");
 once("if(r.ok&&result.ok&&result.uploaded&&result.read&&result.removed){markArtwork('passed');","if(current960(ownToken)&&r.ok&&result.ok&&result.uploaded&&result.read&&result.removed){markArtwork('passed');");
 s=s.replaceAll("token===ownToken&&!document.hidden","current960(ownToken)&&!document.hidden");
 s=s.replaceAll("current!==generation||access!==token||document.hidden","current!==generation||access!==token||!current960(access)||document.hidden");
 s=s.replaceAll("current===generation&&access===token&&!document.hidden","current===generation&&access===token&&current960(access)&&!document.hidden");
 s=s.replaceAll("access!==token||document.hidden||Date.now()>=expiresAt","access!==token||!current960(access)||document.hidden");
 s=s.replaceAll("access===token&&!document.hidden","access===token&&current960(access)&&!document.hidden");
 s=s.replaceAll("current!==generation||token!==access||document.hidden","current!==generation||token!==access||!current960(access)||document.hidden");
 s=s.replaceAll("if(current!==generation||document.hidden)return;","if(current!==generation||!current960()||document.hidden)return;");
 s=s.replaceAll("if(current!==generation)return;","if(current!==generation||!current960())return;");
 // Sign-in can complete only if no competing tab session has arrived while credentials were in flight.
 once("checking=true;sign.disabled=true;const current=++generation;","checking=true;sign.disabled=true;const current=++generation,startingSession960=rawSession960();");
 once("if(current!==generation){localLogout(received);return;}","if(current!==generation||rawSession960()!==startingSession960){if(current===generation){retire960();resumeView();}return;}");
 once("window.addEventListener('pagehide',()=>{","root.addEventListener('click',e=>{if(token&&!current960()){e.preventDefault();e.stopImmediatePropagation();resumeView();}},true);\n window.addEventListener('storage',e=>{if(e.key===null||e.key===sessionKey)check960();});\n window.addEventListener('pagehide',()=>{clearInterval(watcher960);");
 once("window.addEventListener('pageshow',e=>{if(e.persisted)resumeView();});\n resumeView();","window.addEventListener('pageshow',e=>{if(e.persisted){watch960();resumeView();}});\n watch960();resumeView();");
 }catch{return null}return s;
}
export function mount960(inner){return{async fetch(req,env,ctx){const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==O||u.pathname!==P||['sample','legacy','visitor'].includes(u.searchParams.get('mode'))||!env?.V11_PLAYLIST_DB||!req.headers.get('oai-authenticated-user-id')?.trim()||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;const html=await r.text(),headers=new Headers(r.headers);let csp=headers.get('content-security-policy')??'',count=0;const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{const n=patch960(s);if(!n||csp.split(h(s)).length!==2)return full;count++;csp=csp.replace(h(s),h(n));return '<script>'+n+'</script>';});if(count!==1)return new Response(html,r);headers.set('content-security-policy',csp);headers.delete('content-length');headers.delete('etag');return new Response(out,{status:r.status,headers});}}}
