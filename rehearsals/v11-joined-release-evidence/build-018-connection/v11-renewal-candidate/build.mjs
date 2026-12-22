import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
assert(process.argv[2],'Usage: node build.mjs path/to/player2-queue-controls.mjs');
const {queuePlayer:old}=await import(pathToFileURL(resolve(process.argv[2])).href);
assert.equal(createHash('sha256').update(old).digest('hex'),'8b099c9b507eafb3886c93b1a5cfea87f12bd5ea49ba8e982734aad967a0eb3c');
let p=old;
function patch(a,b){assert.equal(p.split(a).length,2,a);p=p.replace(a,()=>b);}
patch('clearTimeout(renewTimer);loaded=false;if(hls)', 'clearTimeout(renewTimer);loaded=false;if(hls)'); // assert shared teardown still cancels the sole scheduled callback
patch('const halt=()=>{clearTimeout(renewTimer);loaded=false;', 'let signedSource=null;const playerTokens=new Set();\n   const halt=()=>{clearTimeout(renewTimer);signedSource=null;playerTokens.clear();loaded=false;');
patch('const engine=new Hls({enableWorker:false,lowLatencyMode:false,debug:false,startPosition:position||-1});hls=engine;',`const BaseLoader=Hls.DefaultConfig.loader;
    const loader=class extends BaseLoader{
     load(context,config,callbacks){
      // Replace only a token previously issued to this same player/title, on Mux's stream origin.
      let request=context;
      if(usable()&&signedSource){
       const target=new URL(context.url);
       if(target.origin===signedSource.origin&&!target.username&&!target.password&&target.searchParams.getAll('token').length===1&&playerTokens.has(target.searchParams.get('token'))){
        target.searchParams.set('token',signedSource.searchParams.get('token'));request={...context,url:target.href};
       }
      }
      super.load(request,config,callbacks);
     }
    };
    const engine=new Hls({loader,enableWorker:false,lowLatencyMode:false,debug:false,startPosition:position||-1});hls=engine;`);
patch(`async function grant(shouldPlay){
    if(!active()||busy)return;busy=true;play.disabled=true;report('Checking access…');`,`function expireGrant(){
    if(!active())return;remember();halt();report('Playback authorization expired. Press Play to recheck access.');
   }
   function scheduleGrant(){
    clearTimeout(renewTimer);
    const remaining=tokenUntil-Date.now(),lead=isPilot?0:20000;
    renewTimer=setTimeout(()=>{
     if(!active())return;
     if(!isPilot&&!media.paused&&!ended&&s.until-Date.now()>25000&&Date.now()<tokenUntil){void grant(true,true);}
     else if(Date.now()<tokenUntil){renewTimer=setTimeout(expireGrant,tokenUntil-Date.now());}
     else expireGrant();
    },Math.max(0,remaining-lead));
   }
   async function grant(shouldPlay,renewing=false){
    if(!active()||busy)return;busy=true;
    if(renewing){renewTimer=setTimeout(expireGrant,Math.max(0,tokenUntil-Date.now()));}
    else{play.disabled=true;report('Checking access…');}`);
patch(`halt();tokenUntil=Math.min(v.expires*1000,s.until);loaded=true;attachStream(url.href,resumeAt,shouldPlay);
     const renewAfter=Math.max(0,tokenUntil-Date.now()-(isPilot?0:20000));renewTimer=setTimeout(()=>{if(!active())return;if(!isPilot&&!media.paused&&!ended&&s.until-Date.now()>25000){remember();halt();void grant(true);}else{remember();halt();report('Playback authorization expired. Press Play to recheck access.');}},renewAfter);`,`const until=Math.min(v.expires*1000,s.until);
     if(renewing){
      if(!usable()||ended)return; // Do not reattach a stopped or expired stream if a reply arrives late.
      if(!signedSource||url.pathname!==signedSource.pathname||until<=tokenUntil)throw Error('renewal source');
      if(canMse&&hls){signedSource=url;playerTokens.add(url.searchParams.get('token'));tokenUntil=until;scheduleGrant();return;}
      // Native HLS cannot intercept segment requests. Preserve position and intent at handoff.
      shouldPlay=!media.paused;remember();
     }
     halt();signedSource=url;playerTokens.add(url.searchParams.get('token'));tokenUntil=until;loaded=true;
     attachStream(url.href,resumeAt,shouldPlay);scheduleGrant();`);
patch('play.onclick=()=>{if(!active()||busy)return;if(ended)', 'play.onclick=()=>{if(!active()||(busy&&!usable()))return;if(ended)');
new Function(p);
writeFileSync(new URL('player2-queue-controls.mjs',import.meta.url),'export const queuePlayer='+JSON.stringify(p)+';\n');
