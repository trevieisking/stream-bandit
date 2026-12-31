// Local-only distinct saved-page direct-inclusive Player 2. Adopt exact 748 sandbox/queue without exposing unbound group playback.
import {createHash} from 'node:crypto';
import {parseMixedPlayerParams} from './mixed-player-721.mjs';
import {studioDirectPlayPath752,makeStudioDirectPlayHandler752} from './studio-direct-play752.mjs';
import {jsonResponse} from './group-membership018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-player-v11.0.001-build-018-test.html',cutoff=Date.UTC(2027,0,24);
const sha=x=>"'sha256-"+createHash('sha256').update(x).digest('base64')+"'";
export function parseStudioDirectPlayer753(p){
 const ids=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/,fp=/^[a-f0-9]{64}$/,keys=['source','id','group','kind','scope','revision','index','studioSite','studioPage','studioBlock','studioRevision','studioStamp','bindingRevision'];
 if(p.get('source')!=='private-studio-direct-mixed-group'||keys.some(k=>p.getAll(k).length!==1)||[...p.keys()].some(k=>!keys.includes(k)&&k!=='play')||p.getAll('play').length>1||p.has('play')&&p.get('play')!=='1')return null;
 const groupId=p.get('group'),kind=p.get('kind'),scope=p.get('scope'),id=p.get('id'),index=Number(p.get('index')),revision=Number(p.get('revision')),siteId=p.get('studioSite'),pageId=p.get('studioPage'),blockId=p.get('studioBlock'),siteRevision=Number(p.get('studioRevision')),siteStamp=p.get('studioStamp'),bindingRevision=Number(p.get('bindingRevision'));
 const rev=(v,k)=>Number.isSafeInteger(v)&&v>=1&&v<=9007199254740990&&String(v)===p.get(k);
 if(![groupId,id,siteId,pageId,blockId].every(x=>ids.test(x))||!['playlist','channel','collection'].includes(kind)||!fp.test(scope)||!fp.test(siteStamp)||!rev(revision,'revision')||!rev(siteRevision,'studioRevision')||!rev(bindingRevision,'bindingRevision')||!Number.isSafeInteger(index)||index<0||index>199||String(index)!==p.get('index'))return null;
 return {groupId,kind,scope,revision,index,id,studio:{siteId,pageId,blockId,siteRevision,siteStamp,bindingRevision}};
}
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Exact direct Studio player anchor moved');return s.replace(a,()=>b);};
export function patchStudioDirectPlayer753(s){
 try{
  if(!s.includes('directMixedStage748')||!s.includes('const selectedCommand=action=>')||!s.includes('if(!await groupStill())'))return null;
  s=once(s,parseMixedPlayerParams.toString().replace("'private-mixed-group'","'private-direct-mixed-group'"),parseStudioDirectPlayer753.toString().replace('function parseStudioDirectPlayer753','function parseMixedPlayerParams').replace('export function','function'));
  const start=s.indexOf('function mixedPlayerReturn('),end=s.indexOf('function mixedQueueContract(',start);if(start<0||end<=start)return null;
  s=s.slice(0,start)+"function mixedPlayerReturn(p){const s=parseMixedPlayerParams(p);return s?href('site-preview',{mode:'account-pages',page:s.studio.pageId}):null;}\n"+s.slice(end);
  s=once(s,"command={kind:typedScope.kind,groupId:typedScope.groupId,scope:typedScope.scope,revision:typedScope.revision,confirm:true};","command={kind:typedScope.kind,groupId:typedScope.groupId,scope:typedScope.scope,revision:typedScope.revision,confirm:true,studio:typedScope.studio};");
  s=once(s,"fetch('/v11/api/private-direct-mixed-queue'","fetch('/v11/api/private-studio-direct-play'");
  return s.replaceAll('Back to private group','Back to saved page').replaceAll('Return to the private group','Return to the saved page').replaceAll('Return to the group to reopen it','Return to the saved page to reopen it').replaceAll('Return to the group or check again','Return to the saved page or check again');
 }catch{return null;}
}
function rewrite(r,html){const h=new Headers(r.headers),csp=h.get('content-security-policy')??'';let hit=null;
 for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const p=patchStudioDirectPlayer753(m[2]);if(p){if(hit)return null;hit={s:m[2],p};}}
 if(!hit||csp.split(sha(hit.s)).length!==2||html.split(hit.s).length!==2)return null;h.set('content-security-policy',csp.replace(sha(hit.s),sha(hit.p)));h.delete('content-length');h.delete('etag');return new Response(html.replace(hit.s,()=>hit.p),{status:r.status,headers:h});}
export function mountStudioDirectPlayer753(inner,{handler=makeStudioDirectPlayHandler752()}={}){return{async fetch(req,env,ctx){
 const u=new URL(req.url);if(u.pathname===studioDirectPlayPath752)return env?.V11_PLAYLIST_DB?handler(req):jsonResponse(404,{ok:false});
 if(u.pathname!==path||!u.searchParams.getAll('source').includes('private-studio-direct-mixed-group'))return inner.fetch(req,env,ctx);
 if(req.method!=='GET'||u.origin!==origin||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff)return jsonResponse(404,{ok:false});
 if(!req.headers.get('oai-authenticated-user-id')?.trim())return jsonResponse(401,{ok:false});
 const s=parseStudioDirectPlayer753(u.searchParams);if(!s)return jsonResponse(400,{ok:false});
 const base=new URL(origin+path);base.search=new URLSearchParams({source:'private-direct-mixed-group',id:s.id,group:s.groupId,kind:s.kind,scope:s.scope,revision:String(s.revision),index:String(s.index),...(u.searchParams.has('play')?{play:'1'}:{})}).toString();
 const r=await inner.fetch(new Request(base,req),env,ctx);if(r.status!==200)return r;if(!r.headers.get('content-type')?.includes('text/html'))return jsonResponse(503,{ok:false});const html=await r.text();return rewrite(r,html)??jsonResponse(503,{ok:false});
}};}
