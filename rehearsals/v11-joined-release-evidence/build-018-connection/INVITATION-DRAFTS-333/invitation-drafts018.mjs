import {createHash} from 'node:crypto';
import {invitationPreflightScript,invitationPreflightHash,validInvitationUsername} from './invitation-preflight018.mjs';
import {parseGroupRequest,GroupError,groupFailure,jsonResponse,isUuid} from './group-membership018.mjs';
import {actorFor} from './private-accessibility018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-creator-admin-v11.0.001-build-018-test.html',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',publishableKey='sb_publishable_1wHhSq2xo0XBwsKXO_64HQ_xyVY9xRN',cutoff=Date.UTC(2027,0,24);
export const invitationDraftPath='/v11/api/creator-invitation-drafts';
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===keys;
const rev=x=>Number.isSafeInteger(x)&&x>=1;
const updated=x=>typeof x==='string'&&x.length<=50&&Number.isFinite(Date.parse(x));
export function validDraftRow(d,list=false){
 return exact(d,list?'eligible,id,invitationEnabled,revision,status,updatedAt,username':'id,invitationEnabled,revision,status,updatedAt,username')&&isUuid(d.id)&&validInvitationUsername(d.username)&&['draft','withdrawn'].includes(d.status)&&rev(d.revision)&&updated(d.updatedAt)&&d.invitationEnabled===false&&(!list||typeof d.eligible==='boolean'&&!(d.status==='withdrawn'&&d.eligible));
}
export function makeInvitationDraftHandler({fetcher=fetch,isVisitor=r=>!!r.headers.get('oai-authenticated-user-id'),verifyActor=actorFor,now=Date.now}={}){
 return async req=>{try{
  const {auth,value:q}=await parseGroupRequest(req,{origin,path:invitationDraftPath,isVisitor,maxBytes:600});
  if(now()>=cutoff)throw new GroupError(403);
  if(!isUuid(q.siteId))throw new GroupError(400);
  const read=q.action==='list',save=q.action==='save',change=['withdraw','reopen'].includes(q.action);
  if(read?!exact(q,'action,siteId'):save?!exact(q,'action,siteId,username')||!validInvitationUsername(q.username):!change||!exact(q,'action,confirmed,id,revision,siteId')||!isUuid(q.id)||!rev(q.revision)||q.confirmed!==true)throw new GroupError(400);
  const opts={projectUrl,publishableKey,fetcher},a=await verifyActor(auth,opts);if(!isUuid(a))throw new GroupError(403);
  const name=read?'sb_v11_invitation_drafts_list':'sb_v11_invitation_draft_change',body=read?{p_site:q.siteId}:{p_site:q.siteId,p_action:q.action,p_username:save?q.username:null,p_id:save?null:q.id,p_revision:save?null:q.revision,p_confirm:!save};
  const r=await fetcher(projectUrl+'/rest/v1/rpc/'+name,{method:'POST',headers:{authorization:auth,apikey:publishableKey,accept:'application/json','content-type':'application/json'},body:JSON.stringify(body),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)});
  if(!r.ok)throw new GroupError([401,403,429].includes(r.status)?r.status:503);const d=await r.json();if(d===null)throw new GroupError(403);
  const valid=read?Array.isArray(d)&&d.length<=100&&d.every(x=>validDraftRow(x,true))&&new Set(d.map(x=>x.id)).size===d.length:validDraftRow(d)&&d.status===(q.action==='withdraw'?'withdrawn':'draft')&&(save?d.username.toLowerCase()===q.username.toLowerCase():d.id===q.id&&d.revision===q.revision+1);
  if(!valid)throw new GroupError(503);if(await verifyActor(auth,opts)!==a||now()>=cutoff)throw new GroupError(403);
  return jsonResponse(200,{ok:true,siteId:q.siteId,action:q.action,...(read?{drafts:d}:{draft:d})});
 }catch(e){return groupFailure(e);}};
}
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Invitation draft anchor changed: '+a.slice(0,90));return s.replace(a,()=>b);};
const client=String.raw`
 const draftOpen=by('invitationDraftOpen'),draftLoad=by('invitationDraftLoad'),draftOutput=by('invitationDraftOutput'),draftDialog=by('invitationDraftDialog'),draftTitle=by('invitationDraftTitle'),draftText=by('invitationDraftText'),draftUsername=by('invitationDraftUsername'),draftUsernameLabel=by('invitationDraftUsernameLabel'),draftConfirm=by('invitationDraftConfirm'),draftNote=by('invitationDraftNote'),draftStatus=by('invitationDraftStatus');
 let draftGeneration=0,draftCtrl=null,draftPending=null,draftEligible=null;
 function draftReset(){draftGeneration++;draftCtrl?.abort();draftCtrl=null;draftPending=null;draftEligible=null;draftOutput.replaceChildren();draftStatus.textContent='';draftOpen.disabled=true;draftLoad.disabled=true;if(draftDialog.open)draftDialog.close();}
 function draftStill(a,siteId,seq){return seq===draftGeneration&&same(a)&&base?.site?.id===siteId;}
 function draftSetControls(){draftLoad.disabled=busy||!base?.site||!same(active);draftOpen.disabled=draftLoad.disabled||!draftEligible;}
 async function draftApi(action,extra,a,siteId,signal){const r=await fetch('/v11/api/creator-invitation-drafts',{method:'POST',headers:{authorization:'Bearer '+a.token,'content-type':'application/json'},body:JSON.stringify({action,siteId,...extra}),credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.any([signal,AbortSignal.timeout(15000)])});if(!r.ok)throw Error('Unavailable');const d=await r.json();if(d?.ok!==true||d.action!==action||d.siteId!==siteId)throw Error('Unavailable');return d;}
 const draftNode=(tag,text)=>{const x=document.createElement(tag);x.textContent=text;return x;};
 function draftShow(action,row=null){if(busy||!base?.site||!same(active)||draftDialog.open)return;if(action==='save'&&!draftEligible)return;draftPending={action,row,username:draftEligible,a:active,siteId:base.site.id};draftTitle.textContent=action==='save'?'Save invitation draft':action==='withdraw'?'Withdraw invitation draft':'Reopen invitation draft';draftText.textContent=action==='save'?'Save this existing username for your website. No invitation will be sent and no access will be granted.':action==='withdraw'?'Withdraw the saved draft for '+row.username+'. This does not change their account or access.':'Recheck eligibility and reopen the draft for '+row.username+'. No invitation will be sent.';draftUsername.hidden=draftUsernameLabel.hidden=action!=='save';draftUsername.value=action==='save'?draftEligible:'';draftConfirm.textContent=action==='save'?'Save draft':action==='withdraw'?'Confirm withdrawal':'Confirm reopen';draftConfirm.disabled=false;draftNote.textContent='';draftDialog.showModal();(action==='save'?draftUsername:by('invitationDraftCancel')).focus({preventScroll:true});}
 async function draftRefresh(){if(busy||!base?.site||!same(active))return;const a=active,siteId=base.site.id,n=++draftGeneration;draftCtrl?.abort();draftCtrl=new AbortController();draftOutput.replaceChildren();draftStatus.textContent='Loading saved invitation drafts…';draftLoad.disabled=true;
 try{const d=await draftApi('list',{},a,siteId,draftCtrl.signal);if(!draftStill(a,siteId,n))return;if(!Array.isArray(d.drafts)||d.drafts.length>100)throw Error('Unavailable');
  for(const row of d.drafts){if(!row||!['draft','withdrawn'].includes(row.status)||row.invitationEnabled!==false||typeof row.eligible!=='boolean')throw Error('Unavailable');const article=draftNode('article','');article.className='invitation-draft-row';article.append(draftNode('strong',row.username),draftNode('p',row.status==='withdrawn'?'Withdrawn':row.eligible?'Saved draft · eligible':'Saved draft · eligibility changed'));const button=draftNode('button',row.status==='withdrawn'?'Reopen':'Withdraw');button.type='button';button.onclick=()=>draftShow(row.status==='withdrawn'?'reopen':'withdraw',row);article.append(button);draftOutput.append(article);}
  draftStatus.textContent=d.drafts.length?d.drafts.length+' saved invitation draft(s). None have been sent.':'No saved invitation drafts.';
 }catch{if(draftStill(a,siteId,n)){draftOutput.replaceChildren();draftStatus.textContent='Could not load your saved drafts.';}}finally{if(draftStill(a,siteId,n)){draftCtrl=null;draftSetControls();}}}
 draftOpen.onclick=()=>draftShow('save');draftLoad.onclick=()=>draftRefresh();by('invitationDraftCancel').onclick=()=>draftDialog.close();draftDialog.onclose=()=>{draftPending=null;draftConfirm.disabled=false;draftNote.textContent='';draftUsername.value='';};
 by('invitationDraftForm').onsubmit=async e=>{e.preventDefault();const p=draftPending;if(!p||!draftDialog.open||draftConfirm.disabled||!same(p.a)||base?.site?.id!==p.siteId)return;const n=++draftGeneration;draftCtrl?.abort();draftCtrl=new AbortController();draftConfirm.disabled=true;draftNote.textContent='Saving…';const valid=()=>draftPending===p&&draftDialog.open&&draftStill(p.a,p.siteId,n);try{const extra=p.action==='save'?{username:p.username}:{id:p.row.id,revision:p.row.revision,confirmed:true};await draftApi(p.action,extra,p.a,p.siteId,draftCtrl.signal);if(!valid())return;draftPending=null;draftDialog.close();draftStatus.textContent='Saved. No invitation was sent.';await draftRefresh();}catch{if(valid()){draftConfirm.disabled=false;draftNote.textContent='Could not verify this change. Reload your drafts and try again.';}}};
`;
let script=invitationPreflightScript;
script=once(script,"let inviteSeq=0,inviteCtrl=null;","let inviteSeq=0,inviteCtrl=null;"+client);
script=once(script,"function inviteReset(){inviteSeq++;","function inviteReset(){draftReset();inviteSeq++;");
script=once(script,"inviteOut.hidden=false;inviteDialog.close();","inviteOut.hidden=false;draftEligible=d.eligible?username:null;draftSetControls();inviteDialog.close();");
script=once(script,"inviteOpen.disabled=on||!base?.site||!same(active);","inviteOpen.disabled=on||!base?.site||!same(active);draftSetControls();");
export const invitationDraftScript=script,invitationDraftHash="'sha256-"+createHash('sha256').update(script).digest('base64')+"'";
const markup='<section class="card" aria-label="Saved invitation drafts"><h2>Saved invitation drafts</h2><p>Prepare a draft from an eligible existing username. Drafts do not grant website access or send invitations.</p><div class="invitation-preflight-actions"><button class="button" type="button" id="invitationDraftOpen" disabled aria-haspopup="dialog">Save invitation draft</button><button class="button" type="button" id="invitationDraftLoad" disabled>Load saved drafts</button></div><p id="invitationDraftStatus" role="status"></p><div id="invitationDraftOutput"></div></section><dialog id="invitationDraftDialog" aria-labelledby="invitationDraftTitle"><form id="invitationDraftForm"><h2 id="invitationDraftTitle">Invitation draft</h2><p id="invitationDraftText"></p><label id="invitationDraftUsernameLabel" for="invitationDraftUsername">Existing username</label><input id="invitationDraftUsername" type="text" readonly><p id="invitationDraftNote" role="status"></p><div class="invitation-preflight-actions"><button type="button" id="invitationDraftCancel">Cancel</button><button type="submit" class="primary" id="invitationDraftConfirm">Save draft</button></div></form></dialog>';
const css='<style data-invitation-drafts>#invitationDraftDialog{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0;border-radius:0;padding:clamp(1rem,4vw,2.5rem);background:white;overflow:auto}#invitationDraftDialog::backdrop{background:white}#invitationDraftForm{max-width:52rem;margin:auto;min-height:calc(100dvh - 5rem);display:flex;flex-direction:column;gap:.7rem}#invitationDraftForm input{max-width:100%;min-width:0;box-sizing:border-box}.invitation-draft-row{border-top:1px solid #b3c3ee;padding:.7rem 0;overflow-wrap:anywhere}.invitation-draft-row button{min-height:44px}</style>';
export function mountInvitationDrafts(worker,opts={}){
 const handle=makeInvitationDraftHandler(opts);
 return {async fetch(req,env,ctx){
  const u=new URL(req.url);if(u.pathname===invitationDraftPath)return env?.V11_PLAYLIST_DB?handle(req):jsonResponse(404,{ok:false});
  const r=await worker.fetch(req,env,ctx);if(req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.has('mode')||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff||!r.headers.get('content-type')?.includes('text/html'))return r;
  const html=await r.text(),h=new Headers(r.headers),csp=h.get('content-security-policy')??'';
  if(!html.includes('<script>'+invitationPreflightScript+'</script>')||!csp.includes(invitationPreflightHash)||!html.includes('id="invitationPreflightOutput"'))return new Response(html,r);
  h.delete('content-length');h.delete('etag');h.set('content-security-policy',csp.replace(invitationPreflightHash,invitationDraftHash));
  return new Response(once(once(once(html,'</head>',css+'</head>'),'</main>',markup+'</main>'),'<script>'+invitationPreflightScript+'</script>','<script>'+invitationDraftScript+'</script>'),{status:r.status,headers:h});
 }};
}
