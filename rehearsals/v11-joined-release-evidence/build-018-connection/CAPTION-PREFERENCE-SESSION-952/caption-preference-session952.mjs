import {createHash} from 'node:crypto';
const O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',P='/v11/connected/stream-bandit-settings-v11.0.001-build-018-test.html',h=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
export function patch952(s){
 const start=s.indexOf('function settingsPrivacyDraft(){'),end=s.indexOf('function ownerAccessDraft(){',start);
 if(start<0||end<0)return null;
 let part=s.slice(start,end);if(!part.includes('/v11/api/account-private-preferences')||!part.includes("const active=()=>account&&!document.hidden&&session()?.token===account.token&&session()?.until===account.until;"))return null;
 const once=(a,b)=>{if(part.split(a).length!==2)throw Error('caption anchor');part=part.replace(a,()=>b)};
 try{
 once('let account=null,revision=0,saved=true,busy=false,generation=0,timer;','let account=null,revision=0,saved=true,busy=false,generation=0,timer,watch952;');
 once("account=null;captions.disabled=true;save.disabled=true;edit.disabled=true;captions.checked=true;","account=null;revision=0;saved=true;busy=false;reload.disabled=false;cancel.disabled=false;draftFeedback.textContent='';captions.disabled=true;save.disabled=true;edit.disabled=true;captions.checked=true;");
 once("account=session();if(!active())return;timer=setTimeout(clear,","account=session();if(!active())return;const opened952=account;timer=setTimeout(clear,");
 once("const d=await call({action:'read'});if(d)show(d);else if(active())","const d=await call({action:'read'});if(account!==opened952||!active())return;if(d)show(d);else if(active())");
 once("if(!active()||busy)return;busy=true;save.disabled=true;","if(!active()||busy)return;const saving952=account;busy=true;save.disabled=true;");
 once("captions:captions.checked});if(d){show(d);","captions:captions.checked});if(account!==saving952||!active())return;if(d){show(d);");
 once("}finally{busy=false;reload.disabled=false;cancel.disabled=false;}};","}finally{if(account===saving952&&active()){busy=false;reload.disabled=false;cancel.disabled=false;}}};");
 once("document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();else void open();});window.addEventListener('pagehide',clear);window.addEventListener('pageshow',e=>{if(e.persisted)void open();});void open();",
 "function check952(){if(!form.isConnected){clearInterval(watch952);return;}if(account&&!active())clear();}function watchPreference952(){clearInterval(watch952);watch952=setInterval(check952,250);}watchPreference952();window.addEventListener('storage',check952);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();else if(form.isConnected)void open();});window.addEventListener('pagehide',()=>{clearInterval(watch952);clear();});window.addEventListener('pageshow',e=>{if(e.persisted&&form.isConnected){watchPreference952();void open();}});void open();");
 }catch{return null}
 return s.slice(0,start)+part+s.slice(end);
}
export function mount952(inner){return{async fetch(req,env,ctx){const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==O||u.pathname!==P||u.searchParams.get('tab')!=='privacy'||u.searchParams.has('mode')||!env?.V11_PLAYLIST_DB||!req.headers.get('oai-authenticated-user-id')?.trim()||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;const html=await r.text(),headers=new Headers(r.headers);let csp=headers.get('content-security-policy')??'',count=0;const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{const n=patch952(s);if(!n||csp.split(h(s)).length!==2)return full;count++;csp=csp.replace(h(s),h(n));return '<script>'+n+'</script>';});if(count!==1)return new Response(html,r);headers.set('content-security-policy',csp);headers.delete('content-length');headers.delete('etag');return new Response(out,{status:r.status,headers});}}}
