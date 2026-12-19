'use strict';
const by=id=>document.getElementById(id);
const login=by('login'), items=by('items'), library=by('library'), status=by('status'), enter=by('enter');
let config,token=null,page=0,generation=0,busy=false;
let artwork=new AbortController(), observer=null;
const imageURLs=new Set();
function clearArt(){
 artwork.abort();artwork=new AbortController();observer?.disconnect();observer=null;
 for(const url of imageURLs)URL.revokeObjectURL(url);imageURLs.clear();
}
function loadPosters(list,access,revision){
 const signal=artwork.signal;
 const queue=[];let running=0;
 function drain(){
  while(running<3&&queue.length&&!signal.aborted){
   const {img,id}=queue.shift();running++;
   void (async()=>{
    try{
     const response=await fetch('/api/poster/'+encodeURIComponent(id),{credentials:'same-origin',cache:'no-store',headers:{authorization:'Bearer '+access},signal});
     if(!response.ok)return;
     const file=await response.blob();
     if(signal.aborted||token!==access||generation!==revision||!img.isConnected)return;
     img.src=URL.createObjectURL(file);imageURLs.add(img.src);img.hidden=false;
    }catch{}finally{running--;drain();}
   })();
  }
 }
 observer=new IntersectionObserver(found=>{
  for(const entry of found){
   if(!entry.isIntersecting)continue;
   observer?.unobserve(entry.target);
   const id=list.get(entry.target);if(id)queue.push({img:entry.target.querySelector('img'),id});
  }
  drain();
 },{rootMargin:'100px'});
 for(const frame of list.keys())observer.observe(frame);
}
const resumeList=by('continue-items'), resumeStatus=by('continue-status');
function formatPosition(seconds){const n=Math.floor(seconds);return (n>=3600?Math.floor(n/3600)+':'+String(Math.floor(n/60)%60).padStart(2,'0'):Math.floor(n/60))+':'+String(n%60).padStart(2,'0');}
async function readContinue(access,rev){
 resumeList.replaceChildren();resumeStatus.textContent='Checking your saved positions…';
 const current=()=>access===token&&rev===generation;
 try {
  const r=await fetch('/api/continue',{cache:'no-store',credentials:'same-origin',headers:{authorization:'Bearer '+access}});
  if(!current())return;
  if(r.status===401||r.status===403){clear('Your access to this test ended.');return;}
  if(!r.ok)throw Error();
  const rows=await r.json();if(!current())return;
  for(const row of rows.items){
   const li=document.createElement('li');li.textContent=row.title+' · '+formatPosition(row.seconds);resumeList.append(li);
  }
  resumeStatus.textContent=rows.items.length?'Your saved positions. Playback is off in this test.':'No unfinished titles in this private catalogue.';
 }catch{if(current())resumeStatus.textContent='Could not load Continue Watching.';}
}
const shelfList=by('account-list'),shelfStatus=by('account-status'),shelfPrevious=by('account-previous'),shelfNext=by('account-next');
let shelfAbort=null,shelf=null,shelfPage=0;
function clearShelf(){shelfAbort?.abort();shelfAbort=null;shelf=null;shelfPage=0;shelfList.replaceChildren();shelfStatus.textContent='';shelfPrevious.disabled=shelfNext.disabled=true;}
async function readShelf(section,n){
 const access=token,rev=generation;if(!access)return;
 shelfAbort?.abort();shelfAbort=new AbortController();const signal=shelfAbort.signal;
 shelfStatus.textContent='Checking your saved titles…';shelfList.replaceChildren();shelfPrevious.disabled=shelfNext.disabled=true;
 const current=()=>!signal.aborted&&token===access&&generation===rev;
 try{
  const r=await fetch('/api/account/'+section+'?page='+n,{cache:'no-store',credentials:'same-origin',headers:{authorization:'Bearer '+access},signal});
  if(!current())return;
  if(r.status===401||r.status===403){clear('Your access to this test ended.');return;}
  if(!r.ok)throw Error();
  const data=await r.json();if(!current())return;
  shelf=section;shelfPage=n;
  for(const item of data.items){
   const row=document.createElement('article'),label=document.createElement('h3');label.textContent=item.title;row.append(label);
   if(item.titles){
    const list=document.createElement('ol');
    for(const title of item.titles){const li=document.createElement('li');li.textContent=title;list.append(li);}
    if(!item.titles.length){const li=document.createElement('li');li.textContent='No titles in this private catalogue.';list.append(li);}
    if(item.truncated){const more=document.createElement('p');more.textContent='Showing the first 50 entries in this test.';row.append(more);}
    row.append(list);
   }
   shelfList.append(row);
  }
  shelfStatus.textContent=data.items.length?'Page '+(n+1)+' · Read-only test':'No matching entries in this private catalogue.';
  shelfPrevious.disabled=n===0;shelfNext.disabled=!data.hasNext;
 }catch{if(current())shelfStatus.textContent='This list could not be loaded. Select it again to retry.';}
}
for(const button of document.querySelectorAll('[data-shelf]'))button.addEventListener('click',()=>void readShelf(button.dataset.shelf,0));
shelfPrevious.onclick=()=>{if(shelf&&shelfPage>0)void readShelf(shelf,shelfPage-1);};
shelfNext.onclick=()=>{if(shelf)void readShelf(shelf,shelfPage+1);};
function clear(message){
 generation++; token=null;page=0;busy=false;clearArt();clearShelf();items.replaceChildren();
 resumeList.replaceChildren();resumeStatus.textContent='';library.hidden=true;login.hidden=false;enter.disabled=false;by('password').value='';
 status.textContent=message??'';
}
const allowedConfig=fetch('/config',{cache:'no-store',credentials:'same-origin'}).then(async res=>{
 if(!res.ok)throw Error();
 const x=await res.json();if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(x.provider)||!/^sb_publishable_[\w-]+$/.test(x.key))throw Error();
 config=x;
}).catch(()=>{status.textContent='This connection test is not available.';});
async function readPage(n){
 const access=token, id=generation;
 if(!access)return;
 busy=true;by('back').disabled=true;by('next').disabled=true;clearArt();items.replaceChildren();
 status.textContent='Checking your owner access and Library…';
 try{
  const r=await fetch('/api/library?page='+n,{cache:'no-store',credentials:'same-origin',headers:{authorization:'Bearer '+access}});
  if(id!==generation||token!==access)return;
  if(!r.ok){clear(r.status===403?'Only the Stream Bandit owner can use this test.':'Could not read the private Library. Sign in again to retry.');return;}
  const data=await r.json();if(id!==generation||token!==access)return;
  page=n;login.hidden=true;library.hidden=false;
  const posters=new Map();
  for(const x of data.items){
   const card=document.createElement('article');card.className='card';
   const title=document.createElement('h3');title.textContent=x.title;
   const details=document.createElement('p');details.textContent=[x.year,...x.genres].filter(Boolean).join(' · ');
   const frame=document.createElement('div');frame.className='poster';
   const placeholder=document.createElement('span');placeholder.textContent='No artwork';frame.append(placeholder);
   if(x.poster){const img=new Image();img.alt='';img.hidden=true;frame.append(img);posters.set(frame,x.poster);}
   card.append(frame,title,details);items.append(card);
  }
  if(posters.size)loadPosters(posters,access,id);
  status.textContent=data.items.length?('Page '+(page+1)+' · '+data.items.length+' titles. Playback is off in this test.'):'No matching published titles owned by this account.';
  by('back').disabled=page===0;by('next').disabled=!data.hasNext;busy=false;
 }catch{if(id===generation)clear('Connection interrupted. Sign in again to retry.');}
}
login.onsubmit=async e=>{
 e.preventDefault();if(busy)return;
 const revision=++generation;busy=true;enter.disabled=true;
 let password=by('password').value;by('password').value='';
 status.textContent='Checking your existing Stream Bandit sign-in…';
 try{
  await allowedConfig;if(!config)throw Error();
  const request=fetch(config.provider+'/auth/v1/token?grant_type=password',{method:'POST',cache:'no-store',credentials:'omit',
   headers:{apikey:config.key,'content-type':'application/json'},body:JSON.stringify({email:by('email').value.trim(),password})});
  password='';
  const res=await request;if(revision!==generation)return;
  if(!res.ok){clear('Could not sign in with those details.');return;}
  const result=await res.json();if(revision!==generation)return;
  if(typeof result.access_token!=='string'||!result.access_token)throw Error();
  token=result.access_token;await readPage(0);if(token&&generation===revision)void readContinue(token,revision);
 }catch{if(revision===generation)clear('The sign-in service did not respond.');}
 finally{password='';}
};
by('back').onclick=()=>{if(!busy&&page>0)void readPage(page-1);};
by('next').onclick=()=>{if(!busy)void readPage(page+1);};
by('logout').onclick=async ()=>{
 const old=token;clear('Signed out of this test.');
 if(old&&config)try{
  const r=await fetch(config.provider+'/auth/v1/logout?scope=local',{method:'POST',cache:'no-store',credentials:'omit',
   headers:{apikey:config.key,authorization:'Bearer '+old}});
  if(!r.ok&&!token)status.textContent='This tab is cleared. Server sign-out could not be confirmed.';
 }catch{if(!token)status.textContent='This tab is cleared. Server sign-out could not be confirmed.';}
};
window.addEventListener('pagehide',()=>clear());
window.addEventListener('offline',()=>clear('You’re offline. Sign in again when connected.'));
