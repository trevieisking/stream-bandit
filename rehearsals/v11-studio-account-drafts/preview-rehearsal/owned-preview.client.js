(() => {
 'use strict';
 const root=document.getElementById('v11-owned-video-library');if(!root)return;
 const key='sb-v11-build018-tab-session-v1';
 const make=(tag,text='')=>{const el=document.createElement(tag);el.textContent=text;return el;};
 const panel=make('section'),list=make('ul'),feedback=make('p'),load=make('button','Show my existing pages'),close=make('button','Hide page list');
 panel.className='panel sidefield';panel.setAttribute('aria-label','Your existing pages');
 const actions=make('div');actions.className='actions';load.className=close.className='button';load.type=close.type='button';close.hidden=true;
 const signIn=make('a','Sign in through Library');signIn.href='stream-bandit-library-v11.0.001-build-018-test.html';signIn.hidden=true;signIn.className='button';
 actions.append(load,close,signIn);
 feedback.className='muted small';feedback.setAttribute('role','status');
 list.id='v11-existing-pages-list';list.hidden=true;load.setAttribute('aria-controls',list.id);load.setAttribute('aria-expanded','false');
 const stage=make('section'), back=make('button','Back to my pages'), surface=make('div'), sizes=make('div'), header=make('p','Private preview · existing Stream Bandit page');
 stage.hidden=true;stage.setAttribute('aria-label','Existing page preview');stage.className='panel sidefield';
 header.className='eyebrow';back.type='button';back.className='button';sizes.className='actions';
 surface.className='panel sidefield';surface.style.width='100%';surface.style.marginInline='auto';surface.style.overflowWrap='anywhere';
 const useWidth=(b,w)=>{for(const control of sizes.children)control.setAttribute('aria-pressed',String(control===b));surface.style.maxWidth=w;};
 for(const [name,w] of [['Phone','390px'],['Tablet','768px'],['Desktop','100%']]){
  const b=make('button',name);b.type='button';b.className='action';b.setAttribute('aria-pressed',String(name==='Desktop'));b.addEventListener('click',()=>useWidth(b,w));sizes.append(b);
 }
 stage.append(header,back,sizes,surface);
 panel.append(make('h2','Your existing pages'),make('p','Open a private read-only preview of one of your pages. This doesn’t edit or publish it.'),actions,feedback,list,stage);root.append(panel);
 const statuses={draft:'Draft',published:'Published',hidden:'Hidden',unknown:'Status unavailable'};
 const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
 let op=0,request=null,timer=null,pageOp=0,pageRequest=null,lastPage=null;
 function session(){
  try{const a=JSON.parse(sessionStorage.getItem(key)||'null');
    return !document.hidden&&a&&typeof a.token==='string'&&a.token.length<=8185&&/^[\w-]+\.[\w-]+\.[\w-]+$/.test(a.token)
      &&Number.isFinite(a.until)&&a.until>Date.now()&&a.until-Date.now()<=2147483647?a:null;
  }catch{return null;}
 }
 function clear(){
  op++;request?.abort();request=null;clearTimeout(timer);timer=null;
  load.disabled=false;load.setAttribute('aria-expanded','false');close.hidden=list.hidden=signIn.hidden=true;
  list.replaceChildren();stage.hidden=true;surface.replaceChildren();pageOp++;pageRequest?.abort();pageRequest=null;lastPage=null;feedback.textContent='';
 }
 function decode(value){
  if(!value||Object.keys(value).length!==1||!Array.isArray(value.pages)||value.pages.length>120)throw Error('bad pages');
  const seen=new Set();
  for(const row of value.pages){
   if(!row||Object.keys(row).length!==3||typeof row.id!=='string'||!uuid.test(row.id)||seen.has(row.id)||
     typeof row.title!=='string'||!row.title.trim()||[...row.title].length>160||!Object.hasOwn(statuses,row.status))throw Error('bad page row');
   seen.add(row.id);
  }
  return value.pages;
 }
 const supported=['hero','text','faq','features','rating','cta','form','video','code','other'];
 const textOk=(v,n)=>typeof v==='string'&&[...v].length<=n;
 function renderPage(record,id){
  const p=record?.page;
  if(p===null)return false;
  if(!p||Object.keys(p).length!==7||p.id!==id||!textOk(p.title,160)||!textOk(p.description,1200)||!textOk(p.brand,160)||!textOk(p.footer,500)||typeof p.limited!=='boolean'||!Array.isArray(p.blocks)||p.blocks.length>40)throw Error('bad preview');
  for(const b of p.blocks){
   if(!b||Object.keys(b).length!==4||!supported.includes(b.kind)||!textOk(b.title,160)||!textOk(b.text,3000)||!Array.isArray(b.items)||b.items.length>12||
      !b.items.every(x=>x&&Object.keys(x).length===2&&textOk(x.label,220)&&textOk(x.copy,800)))throw Error('bad block');
  }
  surface.replaceChildren();
  if(p.brand)surface.append(make('strong',p.brand));
  const h=make('h3',p.title);h.tabIndex=-1;surface.append(h);
  if(p.description)surface.append(make('p',p.description));
  const passive={video:'Video playback is off in this preview.',form:'Preview only. Form submissions and uploads are off.',code:'Custom code is off in this preview.',other:'This legacy block is not displayed here.',cta:'Links are inactive in this preview.',rating:'Rating changes are off in this preview.'};
  if(!p.blocks.length)surface.append(make('p','No saved content blocks on this page.'));
  for(const b of p.blocks){
   const card=make('article');card.className='panel sidefield';
   const fallback={hero:'Featured section',video:'Video',form:'Form',code:'Custom code',rating:'Rating',faq:'Frequently asked questions',features:'Features',cta:'Call to action',other:'Legacy block'};
   if(b.title||fallback[b.kind])card.append(make('h4',b.title||fallback[b.kind]));
   if(b.text&&!['code','other'].includes(b.kind)){const text=make('p',b.text);text.style.whiteSpace='pre-wrap';card.append(text);}
   for(const item of b.items){
    if(!item.label&&!item.copy)continue;
    if(b.kind==='faq'&&item.label&&item.copy){const faq=make('details');faq.append(make('summary',item.label),make('p',item.copy));card.append(faq);}
    else{const line=make('p');if(item.label)line.append(make('strong',item.label));if(item.copy&&b.kind!=='form')line.append(make('span',' '+item.copy));card.append(line);}
   }
   if(passive[b.kind]){const note=make('small',passive[b.kind]);note.className='muted';card.append(note);}
   surface.append(card);
  }
  if(p.limited)surface.append(make('p','Showing the first 40 saved blocks.'));
  if(p.footer)surface.append(make('footer',p.footer));
  h.focus();return true;
 }
 async function openPage(id,a,button){
  if(!uuid.test(id))return;
  const same=()=>{const s=session();return s?.token===a.token&&s.until===a.until;};
  if(!same()){clear();feedback.textContent='Your Stream Bandit session has ended.';return;}
  const turn=++pageOp;pageRequest?.abort();pageRequest=new AbortController();lastPage=button;
  const current=()=>turn===pageOp&&same();
  stage.hidden=false;list.hidden=true;load.setAttribute('aria-expanded','false');surface.replaceChildren();useWidth(sizes.children[2],'100%');feedback.textContent='Loading this page’s private preview…';
  try{
   const r=await fetch(root.dataset.authProject+'/rest/v1/rpc/sb_v11_preview_owned_page',{
     method:'POST',headers:{apikey:root.dataset.authKey,Authorization:'Bearer '+a.token,'Content-Type':'application/json'},
     body:JSON.stringify({target_page:id}),credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.any([pageRequest.signal,AbortSignal.timeout(15000)])
   });
   if(!current())return;
   if(r.status===401||r.status===403){clear();feedback.textContent='This account cannot preview that page.';return;}
   if(!r.ok)throw Error('preview unavailable');
   const data=await r.json();if(!current())return;
   if(!renderPage(data,id)){feedback.textContent='That page is no longer available to this account.';return;}
   feedback.textContent='Preview only. The original page has not changed.';
  }catch{if(current()){surface.replaceChildren();feedback.textContent='Could not open this page preview. No changes were made.';}}
 }
 back.addEventListener('click',()=>{
  pageOp++;pageRequest?.abort();pageRequest=null;stage.hidden=true;surface.replaceChildren();
  list.hidden=!list.children.length;load.setAttribute('aria-expanded',String(!list.hidden));feedback.textContent='Choose another page to preview.';lastPage?.focus();lastPage=null;
 });
 load.addEventListener('click',async()=>{
  clear();const a=session();
  if(!a){feedback.textContent='Sign in to your Stream Bandit account to see your pages.';signIn.hidden=false;return;}
  const turn=op;
  request=new AbortController();const current=()=>{const s=session();return turn===op&&s?.token===a.token&&s.until===a.until;};
  close.hidden=false;load.disabled=true;feedback.textContent='Checking only pages owned by your account…';
  timer=setTimeout(()=>{clear();feedback.textContent='Your Stream Bandit session has ended.';},a.until-Date.now());
  try{
   const r=await fetch(root.dataset.authProject+'/rest/v1/rpc/sb_v11_list_owned_pages',{
    method:'POST',headers:{apikey:root.dataset.authKey,Authorization:'Bearer '+a.token,'Content-Type':'application/json'},
    body:'{}',credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.any([request.signal,AbortSignal.timeout(15000)])
   });
   if(!current())return;
   if(r.status===401||r.status===403){clear();feedback.textContent='This account is not allowed to open the owned-page list.';return;}
   if(!r.ok)throw Error('Could not list');
   const data=decode(await r.json());if(!current())return;
   const duplicates=new Map();
   for(const row of data){const title=row.title.toLowerCase();duplicates.set(title,(duplicates.get(title)||0)+1);}
   for(const row of data){
    const item=make('li');const btn=make('button','Preview page');btn.type='button';btn.className='button';btn.setAttribute('aria-label','Preview page: '+row.title+((duplicates.get(row.title.toLowerCase())||0)>1?' '+row.id.slice(-8):''));btn.addEventListener('click',()=>void openPage(row.id,a,btn));
    item.append(make('strong',row.title),make('span',' · '+statuses[row.status]+
      ((duplicates.get(row.title.toLowerCase())||0)>1?' · '+row.id.slice(-8):'')),btn);list.append(item);
   }
   load.disabled=false;
   if(data.length){list.hidden=false;load.setAttribute('aria-expanded','true');}
   feedback.textContent=!data.length?'No existing website pages were found for this account.':data.length===120?'Showing the first 120 owned pages.':data.length+' owned '+(data.length===1?'page':'pages')+'.';
  }catch{
   if(current()){clear();feedback.textContent='Could not load your pages. Try again. No changes were made.';}
  }
 });
 close.addEventListener('click',()=>{clear();load.focus();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
 window.addEventListener('pagehide',clear);
 window.addEventListener('pageshow',e=>{if(e.persisted)clear();});
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null)clear();});
})();
