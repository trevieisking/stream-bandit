// This helper is injected in the opted-in loopback rehearsal only.
const watcher=`
const sessionChannel=typeof BroadcastChannel==='function'?new BroadcastChannel('sb-v11-local-session'):null;
function watchRehearsalSession({context,headers=()=>({}),current,clear}){
 let stamp=0;
 async function verify(){
  const captured=context();
  if(!captured||!current())return;
  const attempt=++stamp;
  try{
   const response=await fetch('/session/check',{cache:'no-store',credentials:'same-origin',headers:headers(),signal:AbortSignal.timeout(3000)});
   const live=response.ok?await response.json():null;
   if(attempt===stamp&&current()&&context()===captured&&live?.context!==captured)clear();
  }catch{if(attempt===stamp&&current()&&context()===captured)clear();}
 }
 window.addEventListener('focus',verify);
 window.addEventListener('pageshow',e=>{if(e.persisted)void verify();});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')void verify();});
 window.addEventListener('offline',()=>{stamp++;if(current())clear();});
 sessionChannel?.addEventListener('message',e=>{if(e.data==='session-ended')void verify();});
}
`;
function swap(source,anchor,value){
 if(source.split(anchor).length!==2)throw Error('Unexpected tab-session source anchor');
 return source.replace(anchor,()=>value);
}
export function guardNativeTabs(source){
 source=swap(source,'let joinedResume=null;',watcher+'\nlet joinedResume=null;');
 return swap(source,"headerSearch();renderHeaderLogo();","headerSearch();renderHeaderLogo();"+`
 watchRehearsalSession({
  context:()=>joinedResume?.context,current:()=>!invalidated&&!!joinedResume,
  clear:()=>{
   invalidated=true;joinedResume=null;readyJoined=Promise.resolve(null);
   const video=q('video');
   if(video){video.pause();video.removeAttribute('src');video.load();}
   root.replaceChildren();
   const note=document.createElement('p');note.role='status';note.textContent='Your sample access ended. Reopen the fictional Library to sign in.';
   const link=document.createElement('a');link.textContent='Open fictional Library';link.href='/library';
   root.append(note,link);
  }
 });`);
}
export function guardLibraryTabs(source){
 source=swap(source,'let config,token=null,page=0,generation=0,busy=false;',watcher+
  '\nlet config,token=null,page=0,generation=0,busy=false,accountContext=null;');
 source=swap(source,'generation++; token=null;', 'generation++; accountContext=null;token=null;');
 source=swap(source,'token=result.access_token;await readPage(0);',`
  const check=await fetch('/session/check',{cache:'no-store',credentials:'same-origin',headers:{authorization:'Bearer '+result.access_token}});
  const live=check.ok?await check.json():null;
  if(revision!==generation)return;
  if(typeof live?.context!=='string'){clear('Your sample access ended.');return;}
  accountContext=live.context;token=result.access_token;await readPage(0);`);
 source=swap(source,"if(!r.ok&&!token)status.textContent='This tab is cleared. Server sign-out could not be confirmed.';",
  "if(r.ok)sessionChannel?.postMessage('session-ended');else if(!token)status.textContent='This tab is cleared. Server sign-out could not be confirmed.';");
 return source+`
 watchRehearsalSession({
  context:()=>accountContext,current:()=>!!token&&!!accountContext,
  headers:()=>({authorization:'Bearer '+token}),clear:()=>clear('Your sample access ended.')
 });
`;
}
