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
 panel.append(make('h2','Your existing pages'),make('p','See the website pages owned by your Stream Bandit account. This list does not edit or publish pages.'),actions,feedback,list);root.append(panel);
 const statuses={draft:'Draft',published:'Published',hidden:'Hidden',unknown:'Status unavailable'};
 const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
 let op=0,request=null,timer=null;
 function session(){
  try{const a=JSON.parse(sessionStorage.getItem(key)||'null');
    return !document.hidden&&a&&typeof a.token==='string'&&a.token.length<=8185&&/^[\w-]+\.[\w-]+\.[\w-]+$/.test(a.token)
      &&Number.isFinite(a.until)&&a.until>Date.now()&&a.until-Date.now()<=2147483647?a:null;
  }catch{return null;}
 }
 function clear(){
  op++;request?.abort();request=null;clearTimeout(timer);timer=null;
  load.disabled=false;load.setAttribute('aria-expanded','false');close.hidden=list.hidden=signIn.hidden=true;
  list.replaceChildren();feedback.textContent='';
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
    const item=make('li');item.append(make('strong',row.title),make('span',' · '+statuses[row.status]+
      ((duplicates.get(row.title.toLowerCase())||0)>1?' · '+row.id.slice(-8):'')));list.append(item);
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
