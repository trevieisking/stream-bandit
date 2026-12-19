const playerBridge=`
let joinedResume=null;
async function readJoinedResume(){
 if(!sameViewer('film-fan-a'))return null;
 try{
  const r=await fetch('/save-check/state',{cache:'no-store',credentials:'same-origin'});
  return r.ok?await r.json():null;
 }catch{return null;}
}
function bindJoinedResume(video){
 const note=document.createElement('p');note.setAttribute('role','status');video.after(note);
 const restart=q('#restart');
 const row=joinedResume;
 let ready=false,pending=null,sending=null,busy=false,stale=false;
 let last=row?.seconds,lastFinished=row?.finished;
 note.textContent=row?'Loading the sample position…':'Sign in to the fictional Library to save this position.';
 const save=(force=false)=>{
  if(!ready||stale||!row||!sameViewer('film-fan-a'))return;
  const seconds=Math.round(video.currentTime*100)/100,finished=video.ended;
  if(!Number.isFinite(seconds)||[pending,sending].some(v=>v?.seconds===seconds&&v.finished===finished)||
     (lastFinished===finished&&(seconds===last||(!force&&Math.abs(seconds-last)<.05))))return;
  pending={seconds,finished};
  if(!busy)void drain();
 };
 async function drain(){
  busy=true;
  try{
   while(pending&&!stale&&sameViewer('film-fan-a')){
    const snap=pending;sending=snap;pending=null;
    const response=await fetch('/api/account/action',{
     method:'POST',cache:'no-store',credentials:'same-origin',
     headers:{'content-type':'application/json','x-v11-fixture-context':row.context},
     body:JSON.stringify({movieId:row.movieId,kind:'progress',expected:row.revision,...snap})
    });
    if(response.status===409){stale=true;note.textContent='Position changed in another tab. Reload to resume.';break;}
    if([401,403].includes(response.status)){stale=true;note.textContent='Your fictional sign-in ended. Position not saved.';break;}
    if(!response.ok)throw Error();
    const saved=await response.json();row.revision=saved.revision;last=snap.seconds;lastFinished=snap.finished;
    note.textContent=snap.finished?'Sample marked watched.':'Sample position saved.';
   }
  }catch{pending=null;note.textContent='Position not confirmed. Pause again to retry.';}
  finally{busy=false;sending=null;}
 }
 video.addEventListener('loadedmetadata',()=>{
  if(row&&!row.finished&&row.seconds>0&&row.seconds<video.duration-.25)video.currentTime=row.seconds;
  ready=true;if(row)note.textContent='Sample position loaded.';
 },{once:true});
 video.addEventListener('pause',()=>save());
 video.addEventListener('ended',()=>save(true));
 restart.onclick=()=>{
  if(!ready)return;
  video.pause();video.currentTime=0;save(true);
 };
 video.src=window.StreamBanditV11TestClip;
}
`;
function replaceOne(text,anchor,replacement){
 if(text.split(anchor).length!==2)throw Error('Pinned native player source has changed');
 return text.replace(anchor,()=>replacement);
}
export function connectNativeResume(source){
 source=replaceOne(source,'function player(m){',playerBridge+'\nfunction player(m){');
 source=replaceOne(source," const video=q('video');video.src=window.StreamBanditV11TestClip;", " const video=q('video');if(m.id==='blue-hour'){bindJoinedResume(video);return;}video.src=window.StreamBanditV11TestClip;");
 const getProgress="function progress(){return sameViewer(pageActor)?get(actorKey(pageActor,'progress'),{}):{}}";
 source=replaceOne(source,getProgress,"function progress(){const p=sameViewer(pageActor)?get(actorKey(pageActor,'progress'),{}):{};delete p['blue-hour'];if(joinedResume)p['blue-hour']={time:joinedResume.seconds,ended:joinedResume.finished,when:Date.parse(joinedResume.revision)};return p;}");
 return replaceOne(source,'headerSearch();renderHeaderLogo();','joinedResume=await readJoinedResume();\nheaderSearch();renderHeaderLogo();');
}
