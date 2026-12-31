import {createHash} from 'node:crypto';
import {parseGroupRequest,GroupError,groupFailure,jsonResponse,isUuid} from './group-membership018.mjs';
import {actorFor} from './private-accessibility018.mjs';
import {validSiteImpact} from './site-draft-impact018.mjs';
import {closureImpactScript,closureImpactHash} from './account-closure-impact018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',prefix='/v11/connected/stream-bandit-',tail='-v11.0.001-build-018-test.html',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',publishableKey='sb_publishable_1wHhSq2xo0XBwsKXO_64HQ_xyVY9xRN',cutoff=Date.UTC(2027,0,24);
export const siteDependencyImpactPath='/v11/api/private-site-draft-impact-v2',closureDependencyImpactPath='/v11/api/account-closure-impact-v2';
const count=x=>Number.isSafeInteger(x)&&x>=0;
export function validSiteImpactV2(d,siteId,revision){if(!d||typeof d!=='object')return false;const {websitePolicyDrafts,invitationDrafts,...prior}=d;return Number.isSafeInteger(websitePolicyDrafts)&&websitePolicyDrafts>=0&&Number.isSafeInteger(invitationDrafts)&&invitationDrafts>=0&&validSiteImpact(prior,siteId,revision);}
export function validClosureImpactV2(d){const fields=['customGenres','existingClosureRequests','favourites','invitationAccountReferences','legacyChannels','legacyCollections','legacyPlaylists','likes','ownMembershipRecords','ownedInvitationDrafts','ownedMemberRecords','privateContactReceipts','privateFormReceipts','privateGroups','privatePlaylists','privateReviewReceipts','recordedArtworkObjects','savedReleaseCopies','siteRecords','videoListings','watchProgress','watchlist','websitePolicyDrafts'].sort();return !!d&&Object.keys(d).sort().join(',')===fields.join(',')&&fields.every(k=>Number.isSafeInteger(d[k])&&d[k]>=0);}
export function makeDependencyImpactHandler({fetcher=fetch,verifyActor=actorFor,isVisitor=r=>!!r.headers.get('oai-authenticated-user-id'),now=Date.now}={}){
 return async req=>{try{
  const path=new URL(req.url).pathname,site=path===siteDependencyImpactPath;if(!site&&path!==closureDependencyImpactPath)throw new GroupError(404);
  const {auth,value:v}=await parseGroupRequest(req,{origin,path,isVisitor,maxBytes:512});
  if(now()>=cutoff)throw new GroupError(403);
  if(site?Object.keys(v).sort().join(',')!=='action,revision,siteId'||v.action!=='read'||!isUuid(v.siteId)||!Number.isSafeInteger(v.revision)||v.revision<1||v.revision>9007199254740990:v.action!=='read'||Object.keys(v).length!==1)throw new GroupError(400);
  const opts={projectUrl,publishableKey,fetcher},actor=await verifyActor(auth,opts);if(!isUuid(actor))throw new GroupError(403);
  const r=await fetcher(projectUrl+'/rest/v1/rpc/'+(site?'sb_v11_own_private_site_impact_v2':'sb_v11_own_closure_impact_v2'),{method:'POST',headers:{authorization:auth,apikey:publishableKey,accept:'application/json','content-type':'application/json'},body:JSON.stringify(site?{p_site:v.siteId,p_revision:v.revision}:{}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)});
  if(!r.ok)throw new GroupError([401,403,429].includes(r.status)?r.status:503);const d=await r.json();
  if(!(site?validSiteImpactV2(d,v.siteId,v.revision):validClosureImpactV2(d)))throw new GroupError(d===null?403:503);
  if(await verifyActor(auth,opts)!==actor||now()>=cutoff)throw new GroupError(403);return jsonResponse(200,{ok:true,...d});
 }catch(e){return groupFailure(e);}};
}
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Dependency impact anchor changed');return s.replace(a,()=>b);};
function patchSite(s){
 s=once(s,"const validSiteImpact="+validSiteImpact.toString()+";","const priorSiteImpact="+validSiteImpact.toString()+";const validSiteImpact="+validSiteImpactV2.toString().replace('validSiteImpactV2','validSiteImpact').replace('&&validSiteImpact(prior','&&priorSiteImpact(prior')+";");
 s=once(s,"/v11/api/private-site-draft-impact",siteDependencyImpactPath);
 return once(s,"['Reviewer proposals',d.reviewerProposals],['Review channel bindings',d.reviewBindings]","['Reviewer proposals',d.reviewerProposals],['Review channel bindings',d.reviewBindings],['Website policy drafts',d.websitePolicyDrafts],['Invitation drafts',d.invitationDrafts]");
}
const originalValidation=closureImpactScript.slice(closureImpactScript.lastIndexOf(')((')+3); // used only as a guard below
function patchClosure(s){
 s=once(s,"/v11/api/account-closure-impact",closureDependencyImpactPath);
 s=once(s,"['Private review receipts',v.privateReviewReceipts]","['Private review receipts',v.privateReviewReceipts],['Website policy drafts',v.websitePolicyDrafts],['Owned invitation drafts',v.ownedInvitationDrafts],['Invitation references to this account (not sent invitations)',v.invitationAccountReferences]");
 return once(s,"const fields=['customGenres','existingClosureRequests','favourites','legacyChannels','legacyCollections','legacyPlaylists','likes','ownMembershipRecords','ownedMemberRecords','privateContactReceipts','privateFormReceipts','privateGroups','privatePlaylists','privateReviewReceipts','recordedArtworkObjects','savedReleaseCopies','siteRecords','videoListings','watchProgress','watchlist'];","const fields=['customGenres','existingClosureRequests','favourites','invitationAccountReferences','legacyChannels','legacyCollections','legacyPlaylists','likes','ownMembershipRecords','ownedInvitationDrafts','ownedMemberRecords','privateContactReceipts','privateFormReceipts','privateGroups','privatePlaylists','privateReviewReceipts','recordedArtworkObjects','savedReleaseCopies','siteRecords','videoListings','watchProgress','watchlist','websitePolicyDrafts'].sort();");
}
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
export function mountDependencyImpactV2(worker,opts={}){const handler=makeDependencyImpactHandler(opts);return{async fetch(req,env,ctx){
 const u=new URL(req.url);if([siteDependencyImpactPath,closureDependencyImpactPath].includes(u.pathname))return env?.V11_PLAYLIST_DB?handler(req):jsonResponse(404,{ok:false});
 const response=await worker.fetch(req,env,ctx),site=u.pathname===prefix+'studio'+tail&&!u.searchParams.has('mode'),closure=u.pathname===prefix+'settings'+tail&&u.searchParams.get('tab')==='privacy'&&u.searchParams.get('mode')!=='sample';
 if(req.method!=='GET'||u.origin!==origin||!(site||closure)||response.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff||!response.headers.get('content-type')?.includes('text/html'))return response;
 const html=await response.text(),h=new Headers(response.headers);let csp=h.get('content-security-policy')??'',changed=0;
 const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(all,s)=>{
  if(site&&!s.includes("const validSiteImpact="+validSiteImpact.toString()+";")||closure&&s!==closureImpactScript)return all;
  if(!csp.includes(hash(s)))return all;const next=site?patchSite(s):patchClosure(s);csp=csp.replace(hash(s),hash(next));changed++;return '<script>'+next+'</script>';
 });
 if(changed!==1)return new Response(html,response);h.set('content-security-policy',csp);h.delete('content-length');h.delete('etag');return new Response(out,{status:response.status,headers:h});}};
}
