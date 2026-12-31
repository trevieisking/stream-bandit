import {createHash} from 'node:crypto';
import {parseGroupRequest,GroupError,groupFailure,jsonResponse,isUuid} from './group-membership018.mjs';
import {actorFor} from './private-accessibility018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',publishableKey='sb_publishable_1wHhSq2xo0XBwsKXO_64HQ_xyVY9xRN',cutoff=Date.UTC(2027,0,24);
export const studioPolicyReadinessPath='/v11/api/studio-policy-readiness';
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===keys;
const names={terms:'Terms of service',privacy:'Privacy policy',cookies:'Cookie policy',copyright:'Copyright notice',refunds:'Refund policy',community:'Community rules',contact:'Contact information'};
export function validPolicyReadiness(d,id,revision){return exact(d,'legalReviewRequired,policies,publishEnabled,revision,siteId')&&d.siteId===id&&d.revision===revision&&d.legalReviewRequired===true&&d.publishEnabled===false&&Array.isArray(d.policies)&&d.policies.length===7&&d.policies.every((p,i)=>exact(p,'revision,slug,status')&&p.slug===Object.keys(names)[i]&&['missing','draft','withdrawn'].includes(p.status)&&Number.isSafeInteger(p.revision)&&(p.status==='missing'?p.revision===0:p.revision>0));}
export function makeStudioPolicyReadiness({fetcher=fetch,isVisitor=r=>!!r.headers.get('oai-authenticated-user-id'),verifyActor=actorFor,now=Date.now}={}){
 return async req=>{try{
  const {auth,value:q}=await parseGroupRequest(req,{origin,path:studioPolicyReadinessPath,isVisitor,maxBytes:512});
  if(now()>=cutoff)throw new GroupError(403);
  if(!exact(q,'action,revision,siteId')||q.action!=='read'||!isUuid(q.siteId)||!Number.isSafeInteger(q.revision)||q.revision<1||q.revision>9007199254740990)throw new GroupError(400);
  const opts={projectUrl,publishableKey,fetcher},actor=await verifyActor(auth,opts);if(!isUuid(actor))throw new GroupError(403);
  const read=async()=>{const r=await fetcher(projectUrl+'/rest/v1/rpc/sb_v11_own_site_policy_readiness',{method:'POST',headers:{authorization:auth,apikey:publishableKey,accept:'application/json','content-type':'application/json'},body:JSON.stringify({p_site:q.siteId,p_revision:q.revision}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)});if(!r.ok)throw new GroupError([401,403,429].includes(r.status)?r.status:503);const d=await r.json();if(!validPolicyReadiness(d,q.siteId,q.revision))throw new GroupError(d===null?403:503);return d;};
  const a=await read();if(await verifyActor(auth,opts)!==actor||now()>=cutoff)throw new GroupError(403);const b=await read();if(JSON.stringify(a)!==JSON.stringify(b)||await verifyActor(auth,opts)!==actor||now()>=cutoff)throw new GroupError(403);
  return jsonResponse(200,{ok:true,...b});
 }catch(e){return groupFailure(e);}};
}
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Policy readiness anchor changed');return s.replace(a,()=>b);};
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const start="   const result=assessRelease(before);if(!result){out.textContent='Saved account draft unavailable. Try again.';return;}";
const load=String.raw`
   let policyCheck=null;const policyToken=accountSession?.token;
   if(before.siteId&&before.revision>0&&policyToken){
    try{const r=await fetch('/v11/api/studio-policy-readiness',{method:'POST',headers:{authorization:'Bearer '+policyToken,'content-type':'application/json'},body:JSON.stringify({action:'read',siteId:before.siteId,revision:before.revision}),credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(25000)});if(!current()||accountSession?.token!==policyToken)return;if(r.ok){const d=await r.json(),{ok,...report}=d;const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===keys,names=`+JSON.stringify(names)+String.raw`;const valid=`+validPolicyReadiness.toString()+String.raw`;if(ok===true&&valid(report,before.siteId,before.revision))policyCheck=report;}}catch{}
   }
   if(!current()||accountSession?.token!==policyToken)return;
`;
const render=String.raw`
   const policyCard=document.createElement('section');policyCard.className='panel sidefield';const ph=document.createElement('strong');ph.textContent='Website policies · Legal review required';policyCard.append(ph);
   const pn=document.createElement('p');pn.textContent=policyCheck?'Saved draft inventory only. No policy is published or marked legally reviewed.':'Current website policy inventory could not be verified. Run the check again. Publication remains locked.';policyCard.append(pn);
   if(policyCheck){const list=document.createElement('ul'),labels=`+JSON.stringify(names)+String.raw`;for(const row of policyCheck.policies){const item=document.createElement('li');item.textContent=labels[row.slug]+': '+(row.status==='missing'?'Not drafted':row.status==='withdrawn'?'Withdrawn draft':'Saved private draft')+(row.revision?' · revision '+row.revision:'');list.append(item);}policyCard.append(list);}
   const policyLink=document.createElement('a');policyLink.className='button';policyLink.href='/v11/connected/stream-bandit-creator-admin-v11.0.001-build-018-test.html';policyLink.textContent='Review website policies in Creator Admin';policyCard.append(policyLink);out.append(policyCard);
`;
export function mountStudioPolicyReadiness(worker,opts={}){const handler=makeStudioPolicyReadiness(opts);return{async fetch(req,env,ctx){
 const u=new URL(req.url);if(u.pathname===studioPolicyReadinessPath)return env?.V11_PLAYLIST_DB?handler(req):jsonResponse(404,{ok:false});
 const r=await worker.fetch(req,env,ctx);if(req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.has('mode')||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff||!r.headers.get('content-type')?.includes('text/html'))return r;
 const html=await r.text(),h=new Headers(r.headers);let csp=h.get('content-security-policy')??'',changed=0;
 const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(all,s)=>{if(!s.includes(start)||!csp.includes(hash(s)))return all;let next=once(s,start,start+load);next=once(next,"   if(before.siteId&&before.state.design&&before.state.pages.length){",render+"   if(before.siteId&&before.state.design&&before.state.pages.length){");csp=csp.replace(hash(s),hash(next));changed++;return '<script>'+next+'</script>';});
 if(changed!==1)return new Response(html,r);h.set('content-security-policy',csp);h.delete('content-length');h.delete('etag');return new Response(out,{status:r.status,headers:h});}};}
