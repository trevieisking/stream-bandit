// Exact private saved visitor page: supplemental mixed playback, no implicit native fallback.
import {createHash} from 'node:crypto';
import {studioMixedContract} from './private-studio-mixed-722.mjs';
import {mixedQueueContract} from './private-mixed-group-queue721.mjs';
import {jsonResponse} from './group-membership018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-site-preview-v11.0.001-build-018-test.html';
const sha=x=>"'sha256-"+createHash('sha256').update(x).digest('base64')+"'",once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Exact visitor anchor changed');return s.replace(a,()=>b);};
function mixedVisitorRuntime(binding,queue){
 const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(x),rev=x=>Number.isSafeInteger(x)&&x>=1&&x<=9007199254740990;
 const typed=b=>b&&uuid(b.id)&&uuid(b.sourceId)&&['draft-playlist','draft-channel','draft-collection'].includes(b.type);
 const node=(t,v)=>{const n=document.createElement(t);if(v!==undefined)n.textContent=v;return n;},button=t=>{const n=node('button',t);n.type='button';n.className='action';return n;};
 let gen=0,watch=null,aborters=new Set();
 function reset(){gen++;clearInterval(watch);watch=null;for(const a of aborters)a.abort();aborters.clear();if(root)for(const e of root.querySelectorAll('[data-mixed-visitor-output]'))e.replaceChildren();}
 function markup(b,h){if(!typed(b)||typeof h!=='string'||!h.endsWith('</article>'))return h;return h.slice(0,-10)+'<section class="sidefield" data-mixed-visitor-block="'+b.id+'"><p>Mixed playback uses the saved mixed order. The existing group playback is native-only and remains separate.</p><button type="button" class="action" data-check-mixed-visitor="'+b.id+'">Check mixed playback</button><div data-mixed-visitor-output="'+b.id+'" role="status"></div></section></article>';}
 function install(page){
  if(!active()||!uuid(page?.id)||!rev(page.revision)||!Array.isArray(page.blocks))return;
  const s={root,account,gen,page};const live=()=>active()&&root===s.root&&root.isConnected&&account===s.account&&gen===s.gen;
  async function req(path,body,ab){
   try{const r=await fetch(path,{method:'POST',headers:{authorization:'Bearer '+s.account.token,'content-type':'application/json'},body:JSON.stringify(body),credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.any([ab.signal,AbortSignal.timeout(15000)])});if(!live()||ab.signal.aborted||!r.ok||r.headers.get('content-type')?.split(';')[0]!=='application/json')return null;const d=await r.json();return live()&&!ab.signal.aborted?d:null;}catch{return null;}
  }
  async function exactQueue(b,ab){
   const d=await req('/v11/api/private-studio-sites',{action:'read'},ab);
   if(!live()||!d||d.ok!==true||!uuid(d.siteId)||d.revision!==page.revision||!Array.isArray(d.state?.pages)||d.state.pages.filter(x=>x.id===page.id).length!==1)return null;
   const current=d.state.pages.find(x=>x.id===page.id);if(current.mode!=='video'||!Array.isArray(current.blocks)||current.blocks.filter(x=>x.id===b.id).length!==1)return null;
   const cb=current.blocks.find(x=>x.id===b.id);if(!typed(cb)||cb.type!==b.type||cb.sourceId!==b.sourceId)return null;
   const base={siteId:d.siteId,pageId:page.id,blockId:b.id,siteRevision:page.revision},read={action:'read',...base},r=await req('/v11/api/private-studio-mixed-binding',read,ab);
   if(!binding.bindingResult(r,read)||r.status!=='bound'||r.candidate.kind!==b.type.slice(6)||r.candidate.groupId!==b.sourceId)return null;
   const studio={...base,siteStamp:r.siteStamp,bindingRevision:r.bindingRevision},command={action:'queue',kind:r.candidate.kind,groupId:r.candidate.groupId,scope:r.candidate.scope,revision:r.candidate.revision,confirm:true};
   const result=await req('/v11/api/private-studio-mixed-play',{...command,studio},ab);
   if(!queue.result(result,command)||result.entries.length!==r.candidate.count)return null;
   return {studio,command,result};
  }
  for(const b of page.blocks.filter(typed)){
   const trigger=q(root,'[data-check-mixed-visitor="'+b.id+'"]'),out=q(root,'[data-mixed-visitor-output="'+b.id+'"]');if(!trigger||!out)continue;
   let current=null,serial=0,local=null;
   async function check(launch=false){
    if(!live()||trigger.disabled)return;
    const n=++serial;local?.abort();const ab=new AbortController();local=ab;aborters.add(ab);trigger.disabled=true;out.replaceChildren(node('p',launch?'Rechecking the exact saved order before opening…':'Checking the current saved mixed order…'));
    try{const d=await exactQueue(b,ab);if(!live()||ab.signal.aborted||serial!==n)return;
     if(!d||launch&&JSON.stringify(d)!==JSON.stringify(current)){current=null;out.replaceChildren(node('p','Mixed playback is unavailable or the saved placement changed. Reopen Creator Studio to review it. Native playback has not been substituted.'));return;}
     if(launch){const x=d.result.entries[0],c=d.command,k=d.studio,url=link('player')+'?'+new URLSearchParams({source:'private-studio-mixed-group',id:x.id,group:c.groupId,kind:c.kind,scope:c.scope,revision:String(c.revision),index:'0',studioSite:k.siteId,studioPage:k.pageId,studioBlock:k.blockId,studioRevision:String(k.siteRevision),studioStamp:k.siteStamp,bindingRevision:String(k.bindingRevision),play:'1'});window.location.assign(url);return;}
     current=d;const list=node('ol');for(const x of d.result.entries)list.append(node('li',x.title+(x.kind==='external'?' · '+(x.provider==='youtube'?'YouTube':'Vimeo'):' · Native video')));
     const play=button('Play saved mixed order');play.classList.add('primary');play.onclick=()=>check(true);out.replaceChildren(node('p',d.result.entries.length+' verified mixed titles. Nothing starts until you choose Play.'),list,play);
    }finally{aborters.delete(ab);if(live()&&serial===n)trigger.disabled=false;}
   }
   trigger.onclick=()=>check(false);
  }
  watch=setInterval(()=>{if(!live()){reset();if(root===s.root&&!active())clear('Reopen to check your account.');}},250);
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});window.addEventListener('pagehide',reset);
 return {markup,install,reset};
}
export function patchMixedVisitorScript(s){
 try{
  if(!s.includes('function showVisitor(page){')||!s.includes('function clear(msg){savedSeoPreview.reset();'))return null;
  s=once(s,'function clear(msg){savedSeoPreview.reset();','function clear(msg){mixedVisitor722.reset();savedSeoPreview.reset();');
  s=once(s,'function showVisitor(page){','function showVisitor(page){\n  mixedVisitor722.reset();');
  s=once(s,'renderBlock(b,page.forms,page.media??[],true)','mixedVisitor722.markup(b,renderBlock(b,page.forms,page.media??[],true))');
  s=once(s,"+'</section>';\n  const uuid=v=>typeof v==='string'","+'</section>';\n  mixedVisitor722.install(page);\n  const uuid=v=>typeof v==='string'");
  s=once(s,"function showVisitor(page){","const mixedVisitor722=("+mixedVisitorRuntime.toString()+")(("+studioMixedContract.toString()+")(),("+mixedQueueContract.toString()+")());\n function showVisitor(page){");
  return s;
 }catch{return null;}
}
export function mountStudioMixedVisitor722(inner){return{async fetch(req,env,ctx){
 const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.get('mode')!=='account-pages'||!u.searchParams.has('page')||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=Date.UTC(2027,0,24))return r;
 const html=await r.text(),h=new Headers(r.headers);let hit=null;for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const p=patchMixedVisitorScript(m[2]);if(p){if(hit)return jsonResponse(503,{ok:false});hit={s:m[2],p};}}
 const csp=h.get('content-security-policy')??'';if(!hit||csp.split(sha(hit.s)).length!==2||html.split(hit.s).length!==2)return jsonResponse(503,{ok:false});
 h.set('content-security-policy',csp.replace(sha(hit.s),sha(hit.p)));h.delete('content-length');h.delete('etag');return new Response(html.replace(hit.s,()=>hit.p),{status:r.status,headers:h});
}};}
