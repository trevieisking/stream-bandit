import {createHash} from 'node:crypto';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-player-v11.0.001-build-018-test.html';
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Provider source control anchor changed');return s.replace(a,()=>b);};
export function guardProviderOriginal(script){
 // Preserve source resolution, play, renewal, queue and every other control.
 let s=once(script,"    if(provider){const watch=document.createElement('a');watch.className='button';watch.textContent='Open on '+provider;watch.href=source.watch;watch.target='_blank';watch.rel='noopener noreferrer';panel.append(watch);}",String.raw`    let watch=null,watchHere=null,openingOriginal=false;
    if(provider){
     watch=document.createElement('button');watch.type='button';watch.className='button';watch.textContent='Open on '+provider;
     watchHere=document.createElement('button');watchHere.type='button';watchHere.className='button';watchHere.textContent='Open here instead (Back to return)';watchHere.hidden=true;
     watch.onclick=()=>void openVerifiedOriginal(false);watchHere.onclick=()=>void openVerifiedOriginal(true);panel.append(watch,watchHere);
    }`);
 s=once(s,"    function renew(){leaseTimer=setTimeout",String.raw`    async function openVerifiedOriginal(here){
     if(!provider||!watch||!watchHere||!active()||finished||checking||openingOriginal)return;
     openingOriginal=true;watch.disabled=watchHere.disabled=action.disabled=true;report('Rechecking private access to the original source…');
     try{
      if(!(await recheck())){if(active()){dispose();action.hidden=false;watchHere.hidden=true;report('Access or source changed. No external player was opened.');}return;}
      if(!active()||finished||!panel.isConnected)return;
      const a=document.createElement('a');a.href=source.watch;a.target=here?'_self':'_blank';a.rel='noopener noreferrer';a.hidden=true;
      // No persistent raw link, no application authorization or referrer.
      document.body.append(a);try{if(!here){watchHere.hidden=false;report('Opening verified original. If a new tab is blocked, choose Open here instead.');}else report('Opening verified original. Use Back to return.');a.click();}finally{a.remove();}
     }catch{if(active())report('The original source could not be opened. Try again.');}
     finally{openingOriginal=false;if(active()){watch.disabled=watchHere.disabled=action.disabled=false;}}
    }
    function renew(){leaseTimer=setTimeout`);
 s=once(s,"     if(!active()||checking||mounted||finished)return;checking=true;action.disabled=true;", "     if(!active()||checking||openingOriginal||mounted||finished)return;checking=true;action.disabled=true;if(watch){watch.disabled=watchHere.disabled=true;}");
 s=once(s,"     }finally{checking=false;if(active())action.disabled=false;}","     }finally{checking=false;if(active()){action.disabled=false;if(watch)watch.disabled=watchHere.disabled=false;}}");
 return s;
}
export function mountProviderOriginalGuard(inner){return{async fetch(req,env,ctx){const r=await inner.fetch(req,env,ctx),u=new URL(req.url);
 if(r.status!==200||req.method!=='GET'||u.origin!==origin||u.pathname!==path||u.searchParams.has('mode')||['media-check','owner-upload','studio-video'].includes(u.searchParams.get('source'))||!env?.V11_PLAYLIST_DB||!r.headers.get('content-type')?.includes('text/html'))return r;
 const html=await r.text(),h=new Headers(r.headers);let csp=h.get('content-security-policy')??'',count=0;
 const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(all,s)=>{if(!s.includes("async function startExternal()")||!s.includes("watch.href=source.watch")||!csp.includes(hash(s)))return all;const next=guardProviderOriginal(s);csp=csp.replace(hash(s),hash(next));count++;return '<script>'+next+'</script>';});
 if(count!==1)return new Response(html,r);h.set('content-security-policy',csp);h.delete('content-length');h.delete('etag');return new Response(out,{status:r.status,headers:h});}};}
