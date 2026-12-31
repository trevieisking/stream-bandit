 // A separately sandboxed native player, never placed in the account DOM.
 async function playDirect740(row,summary){
  if(!row?.isConnected||!good(summary)||!['mp4','webm'].includes(summary.provider))return;
  const ctx=start();if(!ctx)return;const {s,n}=ctx;close();
  const player=node('section','','panel sidefield'),message=node('p','Checking current private video source…'),host=node('div');player.setAttribute('aria-label','Private direct video player');message.setAttribute('role','status');
  const finish=button('Close direct player',()=>close());player.append(node('h4',summary.title),node('p','Only you can open this saved link here. Your browser connects only after you load the video; the external host must permit cross-origin playback. No account credentials or video bytes go through Stream Bandit.'),finish,host,message);row.after(player);
  let frame=null,port=null,timer=null,wait=null,record=null,closed=false,initialized=false,started=false,checking=false,lastVerified=0;
  const live=()=>!closed&&same(s,n)&&player.isConnected&&row.isConnected&&!document.querySelector('dialog[open]');
  const drop=()=>{if(closed)return;closed=true;clearInterval(timer);clearTimeout(wait);try{port?.postMessage({type:'stop'});port?.close();}catch{}frame?.remove();frame=null;port=null;record=null;player.remove();};
  previewCleanup=drop;
  const fail=msg=>{if(!closed){drop();notify(msg);}};
  const valid=x=>good(x)&&x.id===summary.id&&x.revision===summary.revision&&x.provider===summary.provider&&x.title===summary.title&&x.description===summary.description&&x.updatedAt===summary.updatedAt&&!!canonical(x.provider,x.providerId);
  async function verify(){const r=await call({action:'read',id:summary.id},s,n);if(!live()||!valid(r.draft)||record&&record.providerId!==r.draft.providerId)throw Error();lastVerified=performance.now();return r.draft;}
  try{
   record=await verify();if(!live())return;
   const src=canonical(record.provider,record.providerId);if(!src||!['mp4','webm'].includes(src.provider))throw Error();
   frame=node('iframe');frame.title='Isolated direct video player';frame.setAttribute('sandbox','allow-scripts');frame.referrerPolicy='no-referrer';frame.setAttribute('allow','fullscreen');frame.allowFullscreen=true;frame.style.display='block';frame.style.width='100%';frame.style.height='clamp(240px,58vw,460px)';frame.style.border='0';
   const ch=new MessageChannel();port=ch.port1;port.onmessage=async e=>{
    if(!live()||!e.data||Object.keys(e.data).join(',')!=='type')return;const t=e.data.type;
    if(t==='initialized'&&!initialized){initialized=true;clearTimeout(wait);message.textContent='Ready to load this saved video.';return;}
    if(t==='request-play'&&initialized&&!started){started=true;try{await verify();if(!live())return;port.postMessage({type:'start'});message.textContent='Press Play using the isolated video controls.';}catch{fail('This video source changed or access could not be verified. Refresh before playing.');}return;}
    if(t==='failed'&&started)message.textContent='The host or browser did not permit playback here. Use Open direct source instead.';
   };port.start();
   frame.addEventListener('load',()=>{if(!live()||!frame){ch.port2.close();return;}frame.contentWindow.postMessage({type:'direct-video-init',url:src.url},'*',[ch.port2]);},{once:true});
   frame.src='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/private-direct-player-740-sandbox.html';host.append(frame);
   wait=setTimeout(()=>{if(live()&&!initialized)fail('The isolated player could not open. Use Open direct source instead.');},12000);
   timer=setInterval(()=>{if(!live()){drop();return;}if(performance.now()-lastVerified>=15000){fail('Access could not be reverified. Refresh before playing.');return;}if(!checking&&performance.now()-lastVerified>=8000){checking=true;void verify().catch(()=>{if(live())fail('This video reference or your access changed. Refresh before playing.');}).finally(()=>checking=false);}},500);
  }catch{if(!closed)fail('Could not verify this saved direct video. Refresh before playing.');}
 }
