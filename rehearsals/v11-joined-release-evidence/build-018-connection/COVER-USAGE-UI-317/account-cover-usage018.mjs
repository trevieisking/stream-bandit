import {createHash} from 'node:crypto';
import {parseGroupRequest,GroupError,groupFailure,jsonResponse,isUuid} from './group-membership018.mjs';
import {actorFor} from './private-accessibility018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-settings-v11.0.001-build-018-test.html',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',publishableKey='sb_publishable_1wHhSq2xo0XBwsKXO_64HQ_xyVY9xRN',cutoff=Date.UTC(2027,0,24);
export const coverUsagePath='/v11/api/account-cover-usage';
export function validCoverUsage(d){
 return !!d&&Object.keys(d).sort().join(',')==='capBytes,covers,remainingBytes,usedBytes'&&['covers','usedBytes','capBytes','remainingBytes'].every(k=>Number.isSafeInteger(d[k])&&d[k]>=0)&&d.capBytes===33554432&&d.remainingBytes===Math.max(d.capBytes-d.usedBytes,0)&&BigInt(d.usedBytes)>=20n*BigInt(d.covers)&&BigInt(d.usedBytes)<=131072n*BigInt(d.covers);
}
export function makeCoverUsageHandler({fetcher=fetch,verifyActor=actorFor,isVisitor=r=>!!r.headers.get('oai-authenticated-user-id'),now=Date.now}={}){
 return async request=>{try{
  const {auth,value}=await parseGroupRequest(request,{origin,path:coverUsagePath,isVisitor,maxBytes:256});
  if(now()>=cutoff)throw new GroupError(403);
  if(value.action!=='read'||Object.keys(value).length!==1)throw new GroupError(400);
  const opts={projectUrl,publishableKey,fetcher},actor=await verifyActor(auth,opts);if(!isUuid(actor))throw new GroupError(403);
  const r=await fetcher(projectUrl+'/rest/v1/rpc/sb_v11_own_group_cover_usage',{method:'POST',headers:{authorization:auth,apikey:publishableKey,accept:'application/json','content-type':'application/json'},body:'{}',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)});
  if(!r.ok)throw new GroupError([401,403,429].includes(r.status)?r.status:503);
  const d=await r.json();if(!validCoverUsage(d))throw new GroupError(d===null?403:503);
  if(await verifyActor(auth,opts)!==actor||now()>=cutoff)throw new GroupError(403);
  return jsonResponse(200,{ok:true,covers:d.covers,usedBytes:d.usedBytes,capBytes:d.capBytes,remainingBytes:d.remainingBytes});
 }catch(e){return groupFailure(e);}};
}
function coverUsageClient(validate){
 const box=document.getElementById('v11-real-account-status'),actions=box?.querySelector('.actions');if(!actions||document.getElementById('v11CoverUsage'))return;
 const button=document.createElement('button');button.type='button';button.className='button';button.id='v11CoverUsage';button.textContent='Check group cover storage';actions.append(button);
 const result=document.createElement('p');result.id='v11CoverUsageResult';result.setAttribute('role','status');result.className='muted';box.append(result);
 let seq=0,controller,timer,watch;
 const session=()=>{try{const s=JSON.parse(sessionStorage.getItem('sb-v11-build018-tab-session-v1')||'null');return typeof s?.token==='string'&&s.token.length<=8185&&/^[\w-]+\.[\w-]+\.[\w-]+$/.test(s.token)&&Number.isFinite(s.until)&&s.until>Date.now()?s:null;}catch{return null;}};
 const clear=()=>{seq++;controller?.abort();clearTimeout(timer);clearInterval(watch);result.textContent='';button.disabled=false;};
 const same=(s,n)=>{const a=session();return n===seq&&!document.hidden&&a?.token===s.token&&a.until===s.until;};
 const size=bytes=>bytes===0?'0 bytes':bytes<1024?bytes.toLocaleString('en-GB')+' bytes':bytes<1048576?(bytes/1024).toFixed(1)+' KiB':(bytes/1048576).toFixed(2)+' MiB';
 button.onclick=async()=>{clear();const s=session();if(!s||document.hidden){result.textContent='Sign in through Library to check group cover storage.';return;}const n=seq;controller=new AbortController();button.disabled=true;result.textContent='Checking your recorded private group covers…';
 timer=setTimeout(clear,Math.max(0,Math.min(60000,s.until-Date.now())));watch=setInterval(()=>{if(!same(s,n))clear();},500);
 try{const r=await fetch('/v11/api/account-cover-usage',{method:'POST',headers:{authorization:'Bearer '+s.token,'content-type':'application/json'},body:'{"action":"read"}',credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(15000)])});if(!r.ok||!same(s,n))throw Error('unavailable');const d=await r.json();if(!same(s,n)||d?.ok!==true)throw Error('unverified');const {ok,...v}=d;if(!validate(v))throw Error('unverified');
 result.textContent=v.covers+' private group '+(v.covers===1?'cover':'covers')+' · '+size(v.usedBytes)+' used of 32 MiB · '+size(v.remainingBytes)+' remaining. Compressed playlist, channel and collection covers recorded against your private cover limit. Separate from artwork bucket sizes, Mux and billing.'+(v.usedBytes>v.capBytes?' Recorded usage exceeds this limit; no space remains.':'');
 }catch{if(same(s,n))result.textContent='Group cover usage could not be verified. No usage total assumed.';}finally{if(n===seq)button.disabled=false;}
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});window.addEventListener('pagehide',clear);window.addEventListener('pageshow',e=>{if(e.persisted)clear();});window.addEventListener('storage',()=>{if(result.textContent)clear();});
}
export const coverUsageScript='('+coverUsageClient.toString()+')('+validCoverUsage.toString()+');';
export const coverUsageHash="'sha256-"+createHash('sha256').update(coverUsageScript).digest('base64')+"'";
export function mountCoverUsage(worker,opts={}){const handler=makeCoverUsageHandler(opts);return{async fetch(req,env,ctx){
 const u=new URL(req.url);if(u.pathname===coverUsagePath)return env?.V11_PLAYLIST_DB?handler(req):jsonResponse(404,{ok:false});
 const r=await worker.fetch(req,env,ctx);
 if(req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.has('mode')||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff||!r.headers.get('content-type')?.includes('text/html'))return r;
 const html=await r.text(),h=new Headers(r.headers),csp=h.get('content-security-policy')??'';
 if(!html.includes('id="v11-real-account-status"')||!csp.includes("connect-src 'self'")||!csp.includes('; style-src'))return new Response(html,r);
 h.set('content-security-policy',csp.replace('; style-src',' '+coverUsageHash+'; style-src'));h.delete('content-length');h.delete('etag');
 return new Response(html.replace('</body>',()=>'<script>'+coverUsageScript+'</script></body>'),{status:r.status,headers:h});
}};}
