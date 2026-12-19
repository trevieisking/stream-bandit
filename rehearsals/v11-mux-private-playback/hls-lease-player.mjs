// Browser-side playback adapter; no credentials or provider signing logic.
export function makeHlsPlayer(video,Hls) {
 let engine, dispose;
 function clear(){
  const detach=dispose;dispose=undefined;detach?.();
  engine?.destroy();engine=undefined;
  video.pause();video.removeAttribute('src');video.load();
 }
 function load(url,{time,playing,signal}){
  clear();
  if(signal.aborted||!Hls.isSupported())return Promise.reject(Error('Playback unavailable'));
  return new Promise((resolve,reject)=>{
   const h=new Hls({maxBufferLength:6});
   engine=h;
   let settled=false;
   function clean(){clearTimeout(limit);video.removeEventListener('loadedmetadata',metadata);video.removeEventListener('seeked',ready);video.removeEventListener('error',fail);signal.removeEventListener('abort',cancel);h.off(Hls.Events.ERROR,err);}
   function finish(error){if(settled)return;settled=true;clean();error?reject(error):resolve();}
   const cancel=()=>finish(Error('Closed'));
   const fail=()=>finish(Error('Playback unavailable'));
   const err=(_event,data)=>{if(data.fatal)fail();};
   const limit=setTimeout(fail,8000);
   async function ready(){
    if(signal.aborted||engine!==h){cancel();return;}
    try{
     if(playing())await video.play();
     if(signal.aborted||engine!==h){cancel();return;}
     if(!playing())video.pause();
     finish();
    }catch{fail();}
   }
   function metadata(){
    if(signal.aborted||engine!==h){cancel();return;}
    if(Number.isFinite(time)&&time>0&&Number.isFinite(video.duration)&&time<video.duration-.15){
     video.addEventListener('seeked',ready,{once:true});video.currentTime=time;
    }else{void ready();}
   }
   dispose=cancel;signal.addEventListener('abort',cancel,{once:true});
   video.addEventListener('loadedmetadata',metadata,{once:true});
   video.addEventListener('error',fail,{once:true});
   h.on(Hls.Events.ERROR,err);h.attachMedia(video);h.loadSource(url);
  });
 }
 return {load,clear,position:()=>video.currentTime,play:()=>video.play(),pause:()=>video.pause(),seek:t=>{if(Number.isFinite(video.duration))video.currentTime=Math.min(t,Math.max(0,video.duration-.15));}};
}
