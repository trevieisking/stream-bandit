// Candidate only until exact SQL native proof and hosted authorization.
import {createHash} from 'node:crypto';
import {parseGroupRequest,GroupError,groupFailure,jsonResponse,isUuid} from './group-membership018.mjs';
import {actorFor} from './private-accessibility018.mjs';
import {eventPrivacyRoute798} from './account-event-export798.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',publishableKey='sb_publishable_1wHhSq2xo0XBwsKXO_64HQ_xyVY9xRN',cutoff=Date.UTC(2027,0,24);
export const closureVideoIntentPath943='/v11/api/account-closure-video-intent-inventory-943';
export function validVideoIntentCount943(d){return !!d&&Object.keys(d).sort().join(',')==='subscriberAudienceIntentRecords,videoPrivacyIntentRecords,videoRightDeclarationRecords'&&Object.values(d).every(x=>Number.isSafeInteger(x)&&x>=0);}
export function makeClosureVideoIntent943({fetcher=fetch,verifyActor=actorFor,isVisitor=r=>!!r.headers.get('oai-authenticated-user-id')?.trim(),now=Date.now}={}){
 return async(req,env)=>{try{
  const {auth,value}=await parseGroupRequest(req,{origin,path:closureVideoIntentPath943,isVisitor,maxBytes:256});if(!env?.V11_PLAYLIST_DB)throw new GroupError(404);if(now()>=cutoff)throw new GroupError(403);if(value.action!=='read'||Object.keys(value).length!==1)throw new GroupError(400);
  const opts={projectUrl,publishableKey,fetcher},actor=await verifyActor(auth,opts);if(!isUuid(actor))throw new GroupError(403);
  const r=await fetcher(projectUrl+'/rest/v1/rpc/sb_v11_own_video_intent_inventory_943',{method:'POST',headers:{authorization:auth,apikey:publishableKey,accept:'application/json','content-type':'application/json'},body:'{}',cache:'no-store',redirect:'error',signal:AbortSignal.any([req.signal,AbortSignal.timeout(10000)])});
  if(!r.ok)throw new GroupError([401,403,429].includes(r.status)?r.status:503);const d=await r.json();if(!validVideoIntentCount943(d))throw new GroupError(d===null?403:503);
  if(await verifyActor(auth,opts)!==actor||now()>=cutoff)throw new GroupError(403);return jsonResponse(200,{ok:true,...d});
 }catch(e){return groupFailure(e);}};
}
const anchor="\n }catch{if(same(s,n))status.textContent='Account impact could not be verified. No counts assumed; closure remains unavailable.';}";
const add=String.raw`
   const priorVideoIntentStatus943=status.textContent;
   status.textContent='Checking retained private video settings records…';
   const videoIntentPanel943=make('section','','panel');videoIntentPanel943.append(make('h4','Private video settings records'),make('p','These are separately retained distribution declarations and future audience or permission requests. They may include withdrawn, superseded or false requests. They are not active entitlements, public access, or a deletion list.'));details.append(videoIntentPanel943);
   try{
     const videoIntentResponse943=await fetch(`+JSON.stringify(closureVideoIntentPath943)+String.raw`,{method:'POST',headers:{authorization:'Bearer '+s.token,'content-type':'application/json'},body:'{"action":"read"}',credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(15000)])});
     if(!same(s,n)){if(n===seq)clear();return;}
     if([401,403].includes(videoIntentResponse943.status)){clear();status.textContent='Account access could not be verified. No counts assumed; closure remains unavailable.';return;}
     if(!videoIntentResponse943.ok)throw Error('unavailable');const vd943=await videoIntentResponse943.json();if(!same(s,n)){if(n===seq)clear();return;}
     if(vd943?.ok!==true)throw Error('unverified');const {ok:videoIntentOK943,...vc943}=vd943;
     if(!(`+validVideoIntentCount943.toString()+String.raw`)(vc943))throw Error('unverified');
     const list943=make('ul');for(const [label,count] of [['Retained video rights declarations',vc943.videoRightDeclarationRecords],['Retained video privacy request records',vc943.videoPrivacyIntentRecords],['Retained subscriber audience request records',vc943.subscriberAudienceIntentRecords]])list943.append(make('li',label+': '+count));videoIntentPanel943.append(list943);
     status.textContent=/unverified/i.test(priorVideoIntentStatus943)?priorVideoIntentStatus943+' Private video settings record counts verified.':'Current recorded Stream Bandit counts checked, including saved links, private event drafts and private video settings records. No account change or closure request made.';
   }catch{if(!same(s,n)){if(n===seq)clear();return;}videoIntentPanel943.append(make('p','Private video settings record counts could not be verified. Counts unknown, not zero.'));status.textContent=/unverified/i.test(priorVideoIntentStatus943)?priorVideoIntentStatus943+' Private video settings record counts also unverified.':'Other recorded counts checked; private video settings record counts remain unverified. Closure remains unavailable.';}
`;
export function patch943(s){if(!s.includes("section.id='v11ClosureImpact'")||!s.includes('/v11/api/account-closure-impact-v7')||!s.includes('/v11/api/account-closure-event-inventory-794')||!s.includes('locked.disabled=true')||!s.includes('checked&&!same(checked.s,checked.n)')||s.split(anchor).length!==2)return null;return s.replace(anchor,()=>add+anchor);}
const h=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
export function mount943(inner,{now=Date.now,handler=makeClosureVideoIntent943({now})}={}){return{async fetch(req,env,ctx){const u=new URL(req.url);if(u.pathname===closureVideoIntentPath943)return handler(req,env);const r=await inner.fetch(req,env,ctx);if(req.method!=='GET'||!eventPrivacyRoute798(u)||!env?.V11_PLAYLIST_DB||!req.headers.get('oai-authenticated-user-id')?.trim()||now()>=cutoff||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;const html=await r.text(),headers=new Headers(r.headers);let csp=headers.get('content-security-policy')??'',count=0;const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(all,s)=>{const x=patch943(s);if(!x||csp.split(h(s)).length!==2)return all;count++;csp=csp.replace(h(s),h(x));return '<script>'+x+'</script>';});if(count!==1)return new Response(html,r);headers.set('content-security-policy',csp);headers.delete('content-length');headers.delete('etag');return new Response(out,{status:r.status,headers});}};}
