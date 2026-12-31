import {createHash} from 'node:crypto';
const p='/v11/connected/stream-bandit-my-channel-v11.0.001-build-018-test.html', origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
function once(s,a,b){if(s.split(a).length!==2)throw Error('My Channel source anchor differs');return s.replace(a,()=>b)}
export function patchChannel(s){
 s=once(s,' function myChannel(data){',String.raw` async function channelIdentity(action,args,session,gen){
   const names={read:'sb_v11_my_channel_identity_read',save:'sb_v11_my_channel_identity_save',reset:'sb_v11_my_channel_identity_reset'};
   if(!names[action]||!session||gen!==generation||document.hidden||readSession()?.token!==session.token)throw Error('session');
   const r=await fetch(project+'/rest/v1/rpc/'+names[action],{method:'POST',headers:{apikey:key,authorization:'Bearer '+session.token,'content-type':'application/json'},body:JSON.stringify(args),credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
   if(!r.ok||gen!==generation||document.hidden||readSession()?.token!==session.token)throw Error('session');
   const d=await r.json();
   if(!d||typeof d.name!=='string'||d.name.length<1||d.name.length>200||typeof d.about!=='string'||d.about.length>3000||!Number.isSafeInteger(d.revision)||d.revision<0||typeof d.custom!=='boolean')throw Error('identity');
   if(gen!==generation||document.hidden||readSession()?.token!==session.token)throw Error('session');
   return d;
  }
  function myChannel(data){`);
 s=once(s,"  const info=panel(fullChannelBanner(profile),make('h3',profile.name),make('p',profile.about||'No channel description has been added.'),make('p','Default profile channel · read-only','small muted'));",String.raw`  const label=make('h3',profile.name),about=make('p',profile.about||'No channel description has been added.'),status=make('p','Checking channel identity…','small muted');
  status.setAttribute('role','status');const info=panel(fullChannelBanner(profile),label,about,status);
  const session=readSession(),gen=generation;
  let identity=null;
  function current(){return session&&gen===generation&&!document.hidden&&readSession()?.token===session.token&&info.isConnected;}
  const edit=button('Edit channel details',()=>editIdentity());edit.disabled=true;
  info.append(edit);
  const paintIdentity=d=>{if(!current())return;identity=d;label.textContent=d.name;about.textContent=d.about||'No channel description has been added.';status.textContent=d.custom?'Your private channel details.':'Using your existing profile details.';edit.disabled=false;};
  async function fresh(){try{const d=await channelIdentity('read',{},session,gen);paintIdentity(d);}catch{if(current()){edit.disabled=true;status.textContent='Channel details are not available to edit. Reopen this page to retry.';}}}
  function editIdentity(){
   if(!current()||!identity)return;const prior=identity,dialog=make('dialog');dialog.setAttribute('aria-label','Edit channel details');dialog.style.cssText='position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:1.25rem;box-sizing:border-box;background:var(--panel,#fff);color:var(--ink,#111);overflow:auto;border:0;';for(const [k,v] of Object.entries({inset:'0',width:'100vw',height:'100dvh','max-width':'none','max-height':'none',margin:'0'}))dialog.style.setProperty(k,v,'important');
   const heading=make('h2','Edit channel details'),nameLabel=make('label','Channel name'),name=make('input'),aboutLabel=make('label','Channel description'),box=make('textarea');name.value=prior.name;name.maxLength=200;name.required=true;box.value=prior.about;box.maxLength=3000;nameLabel.append(name);aboutLabel.append(box);
   const notice=make('p','Changes are private to V11. Your original profile and images stay unchanged.','muted'),feedback=make('p');feedback.setAttribute('role','status');
   const confirmLabel=make('label','Restore original profile name and description'),confirm=make('input');confirm.type='checkbox';confirmLabel.prepend(confirm);confirmLabel.hidden=!prior.custom;
   let pending=false;const cancel=button('Cancel',()=>{if(!pending)dialog.close();});const save=button('Save channel details',()=>void change(false),'button primary'),reset=button('Restore original',()=>void change(true));reset.hidden=!prior.custom;
   async function change(restore){if(pending||!current()||!dialog.open||identity!==prior)return;
    if(restore&&!confirm.checked){feedback.textContent='Confirm restoration first.';return;}const n=name.value.trim(),a=box.value.trim();if(!restore&&!n){feedback.textContent='Enter a channel name.';name.focus();return;}
    pending=true;save.disabled=reset.disabled=cancel.disabled=true;
    try{const d=await channelIdentity(restore?'reset':'save',restore?{p_revision:prior.revision,p_confirm:true}:{p_revision:prior.revision,p_name:n,p_about:a},session,gen);
      if(!current()||!dialog.open||d.revision!==prior.revision+1)throw Error('changed');paintIdentity(d);dialog.close();
    }catch{if(current()&&dialog.open){feedback.textContent='Could not confirm the change. Close and reopen this page to check the current version.';identity=null;edit.disabled=true;}}
    finally{pending=false;cancel.disabled=false;}
   }
   dialog.addEventListener('cancel',e=>{if(pending)e.preventDefault()});dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.append(heading,notice,panel(nameLabel,aboutLabel,confirmLabel,feedback,row(cancel,save,reset)));info.append(dialog);dialog.showModal();name.focus();
  }
  queueMicrotask(()=>{if(current())void fresh();});`);
 return s;
}
export function mountMyChannelIdentity(next){return {async fetch(req,env,ctx){const r=await next.fetch(req,env,ctx);const u=new URL(req.url);if(r.status!==200||u.origin!==origin||u.pathname!==p||req.method!=='GET')return r;const h=new Headers(r.headers),html=await r.text();let csp=h.get('content-security-policy')||'',n=0;const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(all,s)=>{if(!s.includes('function myChannel(data)')||!s.includes('Default profile channel · read-only')||!csp.includes(hash(s)))return all;const t=patchChannel(s);csp=csp.replace(hash(s),hash(t));n++;return '<script>'+t+'</script>'});if(n!==1)throw Error('Expected exact channel controller');h.set('content-security-policy',csp);h.delete('content-length');h.delete('etag');return new Response(out,{status:r.status,headers:h});}}}
