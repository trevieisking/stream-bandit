// Private media rehearsal controller. One immutable asset/viewer per instance.
// player.load must honor signal before applying source, seek or play.
export function makeLeaseSession({request, player, now=Date.now, schedule=setTimeout, cancel=clearTimeout, status=()=>{}}) {
 let timer, lease, current, ended=false, blocked=false, position=0, shouldPlay=false;
 function unload() {
  if(lease) {
   const seen=player.position();
   if(Number.isFinite(seen)&&seen>=0) position=seen;
  }
  cancel(timer); lease=undefined;
  player.clear();
 }
 function stop(message='Closed') {
  ended=true; shouldPlay=false; current?.controller.abort();
  current=undefined;
  unload(); position=0; status(message);
 }
 function valid(data) {
  if(!Number.isFinite(data?.expiresAt)||data.expiresAt-now()<3000||data.expiresAt-now()>65000)return false;
  try {
   const u=new URL(data.url);
   return u.origin==='https://stream.mux.com'&&!u.username&&!u.password&&!u.hash
      && /^\/[a-zA-Z0-9]{8,128}\.m3u8$/.test(u.pathname)
      && [...u.searchParams.keys()].join(',')==='token'&&Boolean(u.searchParams.get('token'));
  }catch{return false;}
 }
 function renew() {
  if(ended||blocked)return Promise.resolve(false);
  if(current)return current.promise;
  unload(); status('Checking playback access');
  const op={controller:new AbortController()};
  current=op;
  op.promise=(async()=>{
   const signal=op.controller.signal;
   try {
    const r=await request({signal});
    if(signal.aborted)return false;
    if(r.status===403||r.status===401){
     blocked=true; shouldPlay=false; unload(); position=0;
     status('Playback access is no longer available');return false;
    }
    if(r.status!==200||!valid(r.body))throw new Error('Unavailable');
    const issued=r.body;
    lease=issued;
    timer=schedule(()=>{
     if(ended||lease!==issued)return;
     // Ensure a slow response from the old adapter cannot reattach its source.
     if(current===op){op.controller.abort();current=undefined;}
     unload();
     if(shouldPlay)void renew();
     else status('Link expired; press Play to check access');
    },issued.expiresAt-now());
    await player.load(issued.url,{time:position,playing:()=>shouldPlay,signal});
    if(signal.aborted||lease!==issued)return false;
    status(shouldPlay?'Playing':'Paused');
    return true;
   }catch{
    if(signal.aborted)return false;
    unload();shouldPlay=false;status('Playback interrupted; try again');
    return false;
   }finally{if(current===op)current=undefined;}
  })();
  return op.promise;
 }
 function play() {
  if(ended||blocked)return Promise.resolve(false);
  shouldPlay=true;
  if(current)return current.promise;
  if(!lease||lease.expiresAt<=now()) return renew();
  return Promise.resolve().then(()=>player.play()).then(()=>true,()=>{shouldPlay=false;status('Press Play to continue');return false;});
 }
 function pause(){shouldPlay=false;player.pause();}
 function setPosition(time){if(!Number.isFinite(time)||time<0||ended||blocked)return; position=time;if(lease&&lease.expiresAt>now())player.seek(time);}
 // Call once on a foreground reconnect/Back condition, or let the next Play check.
 function reconnect(){return shouldPlay?renew():Promise.resolve(false);}
 return {play,pause,setPosition,reconnect,stop};
}
