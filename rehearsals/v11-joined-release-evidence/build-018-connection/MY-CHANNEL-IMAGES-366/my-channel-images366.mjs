import {createHash} from 'node:crypto';
import {parseGroupRequest,GroupError,groupFailure,jsonResponse,isUuid} from './group-membership018.mjs';
import {actorFor} from './private-accessibility018.mjs';
import {validCoverWebp} from './group-cover018.mjs';
import {profileImageClient,profileImageStyle} from './my-channel-image-client366.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',publishableKey='sb_publishable_1wHhSq2xo0XBwsKXO_64HQ_xyVY9xRN',cutoff=Date.UTC(2027,0,24),route='/v11/connected/stream-bandit-my-channel-v11.0.001-build-018-test.html';
export const profileImagePath='/v11/api/private-channel-image';
const rev=n=>Number.isSafeInteger(n)&&n>=0&&n<9007199254740990;
const valid=(d,k)=>d?.ok===true&&Object.keys(d).sort().join(',')==='changed,kind,ok,revision,webp'&&d.kind===k&&rev(d.revision)&&typeof d.changed==='boolean'&&(d.webp===null||d.revision>0&&validCoverWebp(d.webp));
export function makeProfileImageHandler({fetcher=fetch,isVisitor=r=>!!r.headers.get('oai-authenticated-user-id'),verifyActor=actorFor,now=Date.now}={}){
 return async request=>{try{
  const {auth,value:q}=await parseGroupRequest(request,{origin,path:profileImagePath,isVisitor,maxBytes:176000});
  if(now()>=cutoff)throw new GroupError(403);
  const keys=Object.keys(q).sort().join(','),read=q.action==='read'&&keys==='action,kind',save=q.action==='save'&&keys==='action,kind,revision,webp'&&rev(q.revision)&&validCoverWebp(q.webp),remove=q.action==='remove'&&keys==='action,confirm,kind,revision'&&q.confirm===true&&rev(q.revision);
  if(!['avatar','banner'].includes(q.kind)||!read&&!save&&!remove)throw new GroupError(400);
  const opts={projectUrl,publishableKey,fetcher},actor=await verifyActor(auth,opts);if(!isUuid(actor))throw new GroupError(403);
  async function call(action,revision=null,webp=null,confirm=null){
   const r=await fetcher(projectUrl+'/rest/v1/rpc/sb_v11_own_channel_image',{method:'POST',headers:{authorization:auth,apikey:publishableKey,accept:'application/json','content-type':'application/json'},body:JSON.stringify({p_action:action,p_kind:q.kind,p_revision:revision,p_webp:webp,p_confirm:confirm}),redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000)});
   if(!r.ok)throw new GroupError([401,403,409,429].includes(r.status)?r.status:503);const d=await r.json();if(d===null)throw new GroupError(action==='read'?403:409);if(!valid(d,q.kind)||action==='read'&&d.changed)throw new GroupError(503);return d;
  }
  const before=await call('read');if(await verifyActor(auth,opts)!==actor||now()>=cutoff)throw new GroupError(403);
  if(read)return jsonResponse(200,before);
  if(before.revision!==q.revision)throw new GroupError(409);
  const desired=save?q.webp:null,changed=before.webp!==desired;
  const result=await call(q.action,q.revision,desired,remove?true:null);
  if(result.webp!==desired||result.revision!==q.revision+(changed?1:0)||result.changed!==changed)throw new GroupError(503);
  const after=await call('read');if(after.webp!==desired||after.revision!==result.revision)throw new GroupError(409);
  if(await verifyActor(auth,opts)!==actor||now()>=cutoff)throw new GroupError(403);
  return jsonResponse(200,{...after,changed});
 }catch(e){return groupFailure(e);}};
}
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const client='(()=>{'+validCoverWebp.toString()+';('+profileImageClient.toString()+')();})();';
export function mountProfileImages(next,opts={}){
 const handler=makeProfileImageHandler(opts);
 return {async fetch(req,env,ctx){
  const u=new URL(req.url);if(u.pathname===profileImagePath)return env?.V11_PLAYLIST_DB?handler(req):jsonResponse(404,{ok:false});
  const r=await next.fetch(req,env,ctx);if(r.status!==200||u.origin!==origin||u.pathname!==route||req.method!=='GET'||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff)return r;
  const h=new Headers(r.headers),html=await r.text();let csp=h.get('content-security-policy')||'',count=0;
  const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(all,s)=>{
   if(!s.includes('function myChannel(data)')||!s.includes('fullChannelBanner(profile)')||!csp.includes(hash(s)))return all;
   const anchor='  const group=panel(make(\'h3\',\'Your extra channels (\'';
   if(s.split(anchor).length!==2)throw Error('Exact My Channel group boundary changed');
   const n=s.replace(anchor,()=>String.raw`  const banner=info.querySelector('.v11-full-channel-banner'),avatar=banner?.querySelector('.v11-channel-banner-avatar');
   if(banner&&avatar){window.sbV11ProfileImages.mount(info,banner,'banner',null,'channel banner',true);window.sbV11ProfileImages.mount(info,avatar,'avatar',null,'channel avatar',true);}
`+anchor);
   csp=csp.replace(hash(s),hash(n));count++;return '<script>'+n+'</script>';
  });
  if(count!==1||!csp.includes('; style-src'))throw Error('Expected exact My Channel controller');
  h.set('content-security-policy',csp.replace('; style-src',' '+hash(client)+'; style-src'));h.delete('content-length');h.delete('etag');
  return new Response(out.replace('</head>',profileImageStyle+'<script>'+client+'</script></head>'),{status:r.status,headers:h});
 }};
}
