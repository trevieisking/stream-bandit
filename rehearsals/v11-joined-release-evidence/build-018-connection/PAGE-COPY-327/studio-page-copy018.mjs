import {createHash} from 'node:crypto';
import {unifiedAccountToolScript} from './studio-unified018.mjs';
import {directVideoVariant} from './studio-direct-video-ui018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html',prior=directVideoVariant(unifiedAccountToolScript);
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Exact account page anchor changed');return s.replace(a,()=>b);};
export function copyPageBlocks(page,uuid){
 const kinds=['video','playlist','collection','channel','draft-playlist','draft-channel','draft-collection','draft-video'],blocks=page.blocks??page.placed.map(id=>({type:'form',id}));
 if(!Array.isArray(blocks)||blocks.length>30)throw Error('Invalid page');
 return blocks.map(b=>{
  if(b.type==='form')return {type:'form',id:b.id};
  if(kinds.includes(b.type))return {id:uuid(),type:b.type,sourceId:b.sourceId};
  if(['heading','text'].includes(b.type))return {id:uuid(),type:b.type,text:b.text};
  if(['divider','host'].includes(b.type))return {id:uuid(),type:b.type};
  throw Error('Unsupported block');
 });
}
let script=prior.script;
script=once(script,"  const report=t=>q(root,'#privateFormsStatus').textContent=t;",String.raw`
  if(page&&new URLSearchParams(location.search).get('tool')==='pages'){
   const copy=document.createElement('button');copy.type='button';copy.className='action';copy.textContent='Duplicate selected page';copy.disabled=all.pages.length>=12;copy.title='Copy the current selected page into a new hidden private draft';q(root,'#newAccountPage').after(copy);
   const dlg=document.createElement('dialog');dlg.id='accountPageCopyDialog';
   dlg.innerHTML='<form class="sidefield"><div class="v11-dialog-scroll"><h3>Duplicate saved page</h3><p id="copyPageSource"></p><p>Copies page blocks in their saved order. Existing forms and media are linked, not duplicated. The new page is hidden from the website menu and has no copied URL, SEO, submissions or publication.</p><label>New page name <input id="copyPageTitle" maxlength="80" required></label></div><div class="v11-dialog-footer"><p role="status" id="copyPageStatus"></p><div class="actions"><button class="action primary" id="copyPageSave">Save duplicate</button><button type="button" class="action" id="copyPageCancel">Cancel</button></div></div></form>';root.append(dlg);
   const title=q(dlg,'#copyPageTitle'),status=q(dlg,'#copyPageStatus'),save=q(dlg,'#copyPageSave'),cancel=q(dlg,'#copyPageCancel'),sourceLabel=q(dlg,'#copyPageSource');
   let before=null,expected=null,requestId=null,copied=null,site=null;
   const canon=v=>Array.isArray(v)?v.map(canon):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canon(v[k])])):v;const equal=(a,b)=>JSON.stringify(canon(a))===JSON.stringify(canon(b));
   const clone=`+copyPageBlocks.toString()+String.raw`;
   function valid(){return active()&&dlg.isConnected&&dlg.open&&before&&selected===before.id&&!document.hidden;}
   const watch=setInterval(()=>{if(!dlg.isConnected){clearInterval(watch);return;}if(!active()){clearInterval(watch);safeUnavailable();}},350);
   copy.onclick=async()=>{
    if(busy||!active()||all.pages.length>=12)return;before=null;save.disabled=true;title.disabled=true;status.textContent='Checking the saved page…';sourceLabel.textContent='';title.value='';dlg.showModal();
    const r=await call({action:'read'});if(!active()||!dlg.open||!dlg.isConnected)return;
    const p=r?.state?.pages?.find(x=>x.id===selected);if(!p||r.revision!==rev||r.state.pages.length>=12||!equal(p,page)){status.textContent='The draft changed or is unavailable. Reopen Pages before duplicating.';return;}
    try{before=structuredClone(p);expected=r.revision;site=r.siteId;copied=clone(before,revision);requestId=revision();sourceLabel.textContent='Source: '+p.title+' · '+copied.length+' blocks';title.value=(p.title.slice(0,73)+' copy');status.textContent='';title.disabled=false;save.disabled=false;title.focus();}catch{status.textContent='This page contains content that cannot be copied safely.';}
   };
   cancel.onclick=()=>{if(!busy)dlg.close();};dlg.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
   q(dlg,'form').onsubmit=async e=>{
    e.preventDefault();if(!valid()||busy||save.disabled)return;const name=title.value.trim();if(!name)return;
    busy=true;save.disabled=cancel.disabled=title.disabled=true;status.textContent='Checking current page before saving…';
    try{
     const fresh=await call({action:'read'});if(!valid())return;
     const current=fresh?.state?.pages?.find(x=>x.id===before.id);
     if(fresh?.siteId!==site||fresh?.revision!==expected||!current||!equal(current,before)||fresh.state.pages.length>=12){status.textContent='Nothing copied. The source or draft changed. Close and reopen Pages.';return;}
     const r=await call({action:'compose-page',requestId,expectedRevision:expected,title:name,mode:before.mode??'website',inMenu:false,blocks:copied});if(!valid())return;
     const newPage=r?.state?.pages?.find(x=>x.id===r.selectedPageId),original=r?.state?.pages?.find(x=>x.id===before.id);
     if(r?.siteId!==site||!newPage||newPage.id===before.id||newPage.createdByRequest!==requestId||newPage.title!==name||newPage.inMenu!==false||newPage.seo||!equal(newPage.blocks,copied)||!equal(original,before)||!accepted(r)){status.textContent='Save not confirmed. Close and reopen Pages to check the current draft.';return;}
     dlg.close();show('Private page duplicated. The original is unchanged and the new page is hidden from the menu.');if(window.parent!==window)window.parent.postMessage({type:'sb-v11-studio-menu-saved'},location.origin);
    }finally{busy=false;if(dlg.open){cancel.disabled=false;title.disabled=false;}}
   };
  }
  const report=t=>q(root,'#privateFormsStatus').textContent=t;
`);
export const pageCopyScript=script,pageCopyHash="'sha256-"+createHash('sha256').update(script).digest('base64')+"'";
const style='<style>#accountPageCopyDialog[open]{box-sizing:border-box;position:fixed;inset:0;width:calc(100% - .5rem);height:calc(100dvh - .5rem);max-width:none;max-height:none;margin:auto;overflow:hidden;background:var(--surface,#fff);color:var(--ink,#15234d);padding:clamp(.65rem,1.25vw,1.25rem)}#accountPageCopyDialog form{display:flex;flex-direction:column;height:100%;min-height:0;overflow:hidden}#accountPageCopyDialog input{box-sizing:border-box;width:100%;min-width:0}</style>';
export function mountPageCopy(worker){return{async fetch(req,env,ctx){const r=await worker.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.get('mode')!=='account-tool'||u.searchParams.get('tool')!=='pages'||r.status!==200)return r;
 const html=await r.text(),h=new Headers(r.headers),csp=h.get('content-security-policy')??'';if(!html.includes('<script>'+prior.script+'</script>')||!csp.includes(prior.hash))return new Response(html,r);
 h.set('content-security-policy',csp.replace(prior.hash,pageCopyHash));h.delete('content-length');h.delete('etag');return new Response(html.replace('</head>',style+'</head>').replace(prior.script,()=>pageCopyScript),{status:r.status,headers:h});
}};}
