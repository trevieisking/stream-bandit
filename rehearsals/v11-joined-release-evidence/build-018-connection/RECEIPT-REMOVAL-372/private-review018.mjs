// Private owner rehearsal only. No other creator invitations, delegation,
// public publishing, media processing, email or shared review queue writes.
import {parseGroupRequest,GroupError,groupFailure,isUuid,revisionOk,jsonResponse} from './group-membership018.mjs';
import {creatorReviewPath,validMetadata} from './creator-review018.mjs';
import {actorFor} from './private-accessibility018.mjs';
const keys=(o,s)=>Object.keys(o).sort().join(',')===s;
const canon=m=>Object.fromEntries(['title','genre','rating','kids','description','note'].map(k=>[k,m[k]]));
const safeTitle=t=>typeof t==='string'&&t.trim().length>0&&t.length<=240;
const source='https://xzxqfrvqdgkzwujbkdbk.supabase.co';
async function scope(auth,opts){
 const actor=await actorFor(auth,opts);
 const read=async(table,query)=>{
  const r=await (opts.fetcher??fetch)(source+'/rest/v1/'+table+'?'+new URLSearchParams(query),{method:'GET',headers:{authorization:auth,apikey:opts.publishableKey,accept:'application/json'},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8000)});
  if([401,403].includes(r.status))throw new GroupError(r.status);if(!r.ok)throw new GroupError(503);
  const rows=await r.json();if(!Array.isArray(rows)||rows.length>100||new Set(rows.map(x=>x.id)).size!==rows.length||rows.some(x=>!isUuid(x?.id)||x.owner_id!==actor))throw new GroupError(503);return rows;
 };
 const [channels,uploads]=await Promise.all([
  read('sb_channels',{select:'id,owner_id,name',owner_id:'eq.'+actor,order:'name.asc,id.asc',limit:'101'}),
  read('sb_movies',{select:'id,owner_id,title,status,source_type,tags',owner_id:'eq.'+actor,status:'eq.draft',source_type:'eq.mux',limit:'101'})
 ]);
 if(channels.some(x=>!safeTitle(x.name)))throw new GroupError(503);
 const videos=uploads.filter(x=>x.status==='draft'&&x.source_type==='mux'&&Array.isArray(x.tags)&&x.tags.includes('__sb_v11_owner_upload_v1')&&!x.tags.includes('__sb_v11_private_removed_v1')&&safeTitle(x.title)).map(x=>({id:x.id,title:x.title}));
 return {actor,channels:channels.map(x=>({id:x.id,title:x.name})),videos};
}
const select='SELECT * FROM v11_preview_creator_review WHERE owner_id=?';
const insert="INSERT OR IGNORE INTO v11_preview_creator_review (owner_id,id,channel_id,video_id,submit_request,metadata,status,archived,revision,review_note) SELECT ?,?,?,?,?,?,'Pending',0,0,'' WHERE (SELECT count(*) FROM v11_preview_creator_review WHERE owner_id=?)<50";
const validNamedReceipt=r=>{
 if(!r||!isUuid(r.id)||![r.channelTitle,r.siteTitle,r.videoTitle].every(safeTitle)||!revisionOk(r.revision)||r.revision<1)return false;
 if(keys(r,'channelTitle,id,revision,siteTitle,status,videoTitle'))return ['Pending','Withdrawn'].includes(r.status);
 const hasArchive=keys(r,'archived,channelTitle,decidedAt,id,reviewNote,revision,siteTitle,status,videoTitle');
 if(hasArchive&&(typeof r.archived!=='boolean'||r.archived&&r.status==='Pending'))return false;
 if((!hasArchive&&!keys(r,'channelTitle,decidedAt,id,reviewNote,revision,siteTitle,status,videoTitle'))||typeof r.reviewNote!=='string'||r.reviewNote.length>300)return false;
 return ['Pending','Withdrawn'].includes(r.status)?r.decidedAt===null&&r.reviewNote==='':['Approved','Declined'].includes(r.status)&&r.revision>=2&&typeof r.decidedAt==='string'&&Number.isFinite(Date.parse(r.decidedAt));
};
export async function privateReviewRequest(request,db,opts){
 try{
  if(typeof db?.prepare!=='function')throw new GroupError(503);
  const {auth,value:v}=await parseGroupRequest(request,{...opts,path:creatorReviewPath});
  const overview=v.action==='overview'&&keys(v,'action');
  const submit=v.action==='submit'&&keys(v,'action,channelId,metadata,requestId,rights,videoId')&&[v.channelId,v.videoId,v.requestId].every(isUuid)&&v.rights===true&&validMetadata(v.metadata);
  const transition=['approve','decline','archive'].includes(v.action)&&keys(v,'action,expectedRevision,note,requestId,submissionId')&&[v.submissionId,v.requestId].every(isUuid)&&revisionOk(v.expectedRevision)&&typeof v.note==='string'&&v.note.length<=300;
  const namedList=v.action==='own-site-review-list'&&keys(v,'action');
  const namedSubmit=v.action==='own-site-review-submit'&&keys(v,'action,channelId,channelRevision,channelTitle,confirm,requestId,siteId,siteRevision,siteTitle,videoId,videoTitle')&&[v.channelId,v.siteId,v.videoId,v.requestId].every(isUuid)&&[v.channelRevision,v.siteRevision].every(x=>revisionOk(x)&&x>0)&&[v.channelTitle,v.siteTitle,v.videoTitle].every(safeTitle)&&v.confirm===true;
  const namedWithdraw=v.action==='own-site-review-withdraw'&&keys(v,'action,confirm,expectedRevision,receiptId,requestId')&&[v.receiptId,v.requestId].every(isUuid)&&revisionOk(v.expectedRevision)&&v.expectedRevision>0&&v.confirm===true;
  if(namedList||namedSubmit||namedWithdraw){
   if(typeof db.ownSiteReview!=='function')throw new GroupError(503);
   const actor=await actorFor(auth,opts),d=await db.ownSiteReview(actor,v);
   if(await actorFor(auth,opts)!==actor)throw new GroupError(403);
   const valid=validNamedReceipt;
   if(d?.ok!==true||d.memberIntakeEnabled!==false)throw new GroupError(503);
   if(namedList){if(!Array.isArray(d.receipts)||d.receipts.length>50||d.receipts.some(r=>!valid(r))||new Set(d.receipts.map(r=>r.id)).size!==d.receipts.length)throw new GroupError(503);return jsonResponse(200,{ok:true,receipts:d.receipts,memberIntakeEnabled:false});}
   if(!valid(d.receipt)||namedWithdraw&&(d.receipt.id!==v.receiptId||d.receipt.status!=='Withdrawn')||namedSubmit&&(d.receipt.siteTitle!==v.siteTitle||d.receipt.channelTitle!==v.channelTitle||d.receipt.videoTitle!==v.videoTitle))throw new GroupError(503);
   return jsonResponse(200,{ok:true,receipt:d.receipt,memberIntakeEnabled:false});
  }
  const decisionCheck=v.action==='own-site-review-decision-check'&&keys(v,'action,receiptId')&&isUuid(v.receiptId);
  const decisionWrite=['own-site-review-approve','own-site-review-decline'].includes(v.action)&&keys(v,'action,confirm,expectedRevision,note,receiptId,requestId')&&[v.receiptId,v.requestId].every(isUuid)&&revisionOk(v.expectedRevision)&&v.expectedRevision>0&&v.confirm===true&&typeof v.note==='string'&&v.note.length<=300;
  if(decisionCheck||decisionWrite){
   if(typeof db.ownSiteDecision!=='function')throw new GroupError(503);
   const actor=await actorFor(auth,opts),d=await db.ownSiteDecision(actor,v);
   if(await actorFor(auth,opts)!==actor)throw new GroupError(403);
   if(d?.ok!==true||d.memberIntakeEnabled!==false||d.publicAccessEnabled!==false||!validNamedReceipt(d.receipt)||d.receipt.id!==v.receiptId)throw new GroupError(503);
   if(decisionCheck){if(!keys(d,'memberIntakeEnabled,ok,publicAccessEnabled,readiness,receipt')||!['ready','not-pending','source-unavailable','source-changed','destination-changed'].includes(d.readiness)||(d.receipt.status==='Pending')===(d.readiness==='not-pending'))throw new GroupError(503);return jsonResponse(200,{ok:true,receipt:d.receipt,readiness:d.readiness,memberIntakeEnabled:false,publicAccessEnabled:false});}
   if(!keys(d,'memberIntakeEnabled,ok,publicAccessEnabled,receipt')||d.receipt.status!==(v.action==='own-site-review-approve'?'Approved':'Declined')||d.receipt.revision!==v.expectedRevision+1||d.receipt.reviewNote!==v.note)throw new GroupError(503);
   return jsonResponse(200,{ok:true,receipt:d.receipt,memberIntakeEnabled:false,publicAccessEnabled:false});
  }
  const archiveWrite=['own-site-review-archive','own-site-review-restore'].includes(v.action)&&keys(v,'action,confirm,expectedRevision,receiptId,requestId')&&[v.receiptId,v.requestId].every(isUuid)&&revisionOk(v.expectedRevision)&&v.expectedRevision>0&&v.confirm===true;
  if(archiveWrite){
   if(typeof db.ownSiteArchive!=='function')throw new GroupError(503);
   const actor=await actorFor(auth,opts),d=await db.ownSiteArchive(actor,v);
   if(await actorFor(auth,opts)!==actor)throw new GroupError(403);
   if(d?.ok!==true||!keys(d,'memberIntakeEnabled,ok,receipt')||d.memberIntakeEnabled!==false||!validNamedReceipt(d.receipt)||d.receipt.id!==v.receiptId||d.receipt.status==='Pending'||d.receipt.revision!==v.expectedRevision+1||d.receipt.archived!==(v.action==='own-site-review-archive'))throw new GroupError(503);
   return jsonResponse(200,{ok:true,receipt:d.receipt,memberIntakeEnabled:false});
  }
  const namedRemove=v.action==='own-site-review-remove'&&keys(v,'action,confirm,expectedRevision,receiptId,requestId')&&[v.receiptId,v.requestId].every(isUuid)&&revisionOk(v.expectedRevision)&&v.expectedRevision>0&&v.confirm===true;
  if(namedRemove){
   if(typeof db.ownSiteRemove!=='function')throw new GroupError(503);
   const actor=await actorFor(auth,opts),d=await db.ownSiteRemove(actor,v);
   if(await actorFor(auth,opts)!==actor)throw new GroupError(403);
   if(d?.ok!==true||!keys(d,'memberIntakeEnabled,ok,removedReceiptId')||d.memberIntakeEnabled!==false||d.removedReceiptId!==v.receiptId)throw new GroupError(503);
   return jsonResponse(200,{ok:true,removedReceiptId:d.removedReceiptId,memberIntakeEnabled:false});
  }
  const namedCount=v.action==='own-site-review-count'&&keys(v,'action');
  if(namedCount){
   if(typeof db.ownSiteReviewCount!=='function')throw new GroupError(503);
   const actor=await actorFor(auth,opts),d=await db.ownSiteReviewCount(actor);
   if(await actorFor(auth,opts)!==actor)throw new GroupError(403);
   if(d?.ok!==true||!keys(d,'memberIntakeEnabled,ok,pending')||d.memberIntakeEnabled!==false||!Number.isSafeInteger(d.pending)||d.pending<0||d.pending>50)throw new GroupError(503);
   return jsonResponse(200,{ok:true,pending:d.pending,memberIntakeEnabled:false});
  }
  const readDestination=v.action==='destination-read'&&keys(v,'action,channelId')&&isUuid(v.channelId);
  const saveDestination=v.action==='destination-save'&&keys(v,'acceptIntent,action,channelId,expectedRevision')&&isUuid(v.channelId)&&revisionOk(v.expectedRevision)&&typeof v.acceptIntent==='boolean';
  if(readDestination||saveDestination){
   if(typeof db.destinationDraft!=='function')throw new GroupError(503);
   const actor=await actorFor(auth,opts);
   const d=await db.destinationDraft(actor,v.channelId,readDestination?'read':'save',readDestination?null:v.expectedRevision,readDestination?null:v.acceptIntent);
   if(await actorFor(auth,opts)!==actor)throw new GroupError(403);
   if(d?.ok!==true||d.channelId!==v.channelId||!safeTitle(d.channelTitle)||typeof d.configured!=='boolean'||!revisionOk(d.revision)||typeof d.acceptIntent!=='boolean'||d.intakeEnabled!==false||d.configured!==(d.revision>0)||(!d.configured&&d.acceptIntent))throw new GroupError(503);
   return jsonResponse(200,{ok:true,channelId:d.channelId,channelTitle:d.channelTitle,configured:d.configured,revision:d.revision,acceptIntent:d.acceptIntent,intakeEnabled:false});
  }
  const listSites=v.action==='site-destination-list'&&keys(v,'action,channelId')&&isUuid(v.channelId);
  const readSite=v.action==='site-destination-read'&&keys(v,'action,channelId,siteId')&&isUuid(v.channelId)&&isUuid(v.siteId);
  const saveSite=v.action==='site-destination-save'&&keys(v,'action,bindIntent,channelId,expectedRevision,siteId')&&isUuid(v.channelId)&&isUuid(v.siteId)&&revisionOk(v.expectedRevision)&&typeof v.bindIntent==='boolean';
  if(listSites||readSite||saveSite){
   if(typeof db.siteBinding!=='function')throw new GroupError(503);
   const actor=await actorFor(auth,opts),d=await db.siteBinding(actor,v.channelId,listSites?null:v.siteId,listSites?'list':readSite?'read':'save',saveSite?v.expectedRevision:null,saveSite?v.bindIntent:null);
   if(await actorFor(auth,opts)!==actor)throw new GroupError(403);
   if(d?.ok!==true||d.channelId!==v.channelId||d.intakeEnabled!==false||typeof d.channelIntent!=='boolean')throw new GroupError(503);
   if(listSites){
    if(!Array.isArray(d.sites)||d.sites.length>100||d.sites.some(s=>!isUuid(s?.id)||!safeTitle(s.title))||new Set(d.sites.map(s=>s.id)).size!==d.sites.length)throw new GroupError(503);
    return jsonResponse(200,{ok:true,channelId:d.channelId,channelIntent:d.channelIntent,intakeEnabled:false,sites:d.sites.map(({id,title})=>({id,title}))});
   }
   if(d.siteId!==v.siteId||!safeTitle(d.siteTitle)||!revisionOk(d.revision)||typeof d.bindIntent!=='boolean'||(!d.revision&&d.bindIntent))throw new GroupError(503);
   return jsonResponse(200,{ok:true,channelId:d.channelId,siteId:d.siteId,siteTitle:d.siteTitle,revision:d.revision,bindIntent:d.bindIntent,channelIntent:d.channelIntent,intakeEnabled:false});
  }
  const siteReady=v.action==='site-destination-readiness'&&keys(v,'action,channelId,siteId')&&isUuid(v.channelId)&&isUuid(v.siteId);
  if(siteReady){
   if(typeof db.siteReadiness!=='function')throw new GroupError(503);
   const actor=await actorFor(auth,opts),d=await db.siteReadiness(actor,v.channelId,v.siteId);
   if(await actorFor(auth,opts)!==actor)throw new GroupError(403);
   const c=d?.draftCounts,fields=['totalDraftMembers','activeDraftMembers','pendingDraftMembers','suspendedDraftMembers','activeDraftWithActiveAccount','activeDraftWithSubmissionFlag'];
   if(d?.ok!==true||d.channelId!==v.channelId||d.siteId!==v.siteId||!safeTitle(d.siteTitle)||typeof d.channelIntent!=='boolean'||typeof d.siteIntent!=='boolean'||d.memberIntakeEnabled!==false||d.reviewerAccessEnabled!==false||!c||fields.some(k=>!Number.isSafeInteger(c[k])||c[k]<0)||c.totalDraftMembers!==c.activeDraftMembers+c.pendingDraftMembers+c.suspendedDraftMembers||c.activeDraftWithSubmissionFlag>c.activeDraftWithActiveAccount||c.activeDraftWithActiveAccount>c.activeDraftMembers)throw new GroupError(503);
   return jsonResponse(200,{ok:true,channelId:d.channelId,siteId:d.siteId,siteTitle:d.siteTitle,channelIntent:d.channelIntent,siteIntent:d.siteIntent,draftCounts:Object.fromEntries(fields.map(k=>[k,c[k]])),memberIntakeEnabled:false,reviewerAccessEnabled:false});
  }
  if(!overview&&!submit&&!transition)throw new GroupError(400);
  const info=await scope(auth,opts),{actor,channels,videos}=info;
  const channel=id=>channels.find(c=>c.id===id),video=id=>videos.find(c=>c.id===id);
  const visible=r=>!!r&&!!channel(r.channel_id)&&!!video(r.video_id);
  const view=r=>{
   const m=JSON.parse(r.metadata);if(!validMetadata(m)||!['Pending','Approved','Declined'].includes(r.status)||![0,1].includes(r.archived)||!revisionOk(r.revision))throw new GroupError(503);
   return {id:r.id,channelId:r.channel_id,channelTitle:channel(r.channel_id).title,videoTitle:video(r.video_id).title,...m,status:r.status,archived:r.archived===1,revision:r.revision,reviewNote:r.review_note,role:'creator'};
  };
  if(overview){
   const found=await db.prepare(select+' ORDER BY id LIMIT 51').bind(actor).all();
   if(found?.success!==true||!Array.isArray(found.results)||found.results.length>50)throw new GroupError(503);
   if(await actorFor(auth,opts)!==actor)throw new GroupError(403);
   const review=found.results.filter(visible).map(view);
   return jsonResponse(200,{ok:true,channels,videos,reviewChannels:channels.map(c=>({...c,role:'creator'})),mine:review,review,published:[]});
  }
  // Re-read the exact current ownership before any private queue mutation.
  const fresh=await scope(auth,opts);
  if(fresh.actor!==actor)throw new GroupError(403);
  const freshVisible=(c,m)=>fresh.channels.some(x=>x.id===c)&&fresh.videos.some(x=>x.id===m);
  if(submit){
   if(!channel(v.channelId)||!video(v.videoId)||!freshVisible(v.channelId,v.videoId))throw new GroupError(404);
   const metadata=JSON.stringify(canon(v.metadata));
   const lookup=()=>db.prepare(select+' AND submit_request=?').bind(actor,v.requestId).first();
   const prior=await lookup();
   if(prior){if(prior.channel_id!==v.channelId||prior.video_id!==v.videoId||prior.metadata!==metadata)throw new GroupError(409);return jsonResponse(200,{ok:true,submission:view(prior)});}
   const r=await db.prepare(insert).bind(actor,crypto.randomUUID(),v.channelId,v.videoId,v.requestId,metadata,actor).run();
   if(r?.success!==true||![0,1].includes(r.meta?.changes))throw new GroupError(503);
   const row=await lookup();if(!row||row.channel_id!==v.channelId||row.video_id!==v.videoId||row.metadata!==metadata)throw new GroupError(409);
   return jsonResponse(200,{ok:true,submission:view(row)});
  }
  const lookup=()=>db.prepare(select+' AND id=?').bind(actor,v.submissionId).first();
  const row=await lookup();if(!visible(row)||!freshVisible(row.channel_id,row.video_id))throw new GroupError(404);
  const payload=JSON.stringify([v.action,v.expectedRevision,v.note]);
  if(row.last_request===v.requestId){if(row.last_payload!==payload)throw new GroupError(409);return jsonResponse(200,{ok:true,submission:view(row)});}
  if(row.revision!==v.expectedRevision||row.archived||v.action!=='archive'&&row.status!=='Pending')throw new GroupError(409);
  const status=v.action==='approve'?'Approved':v.action==='decline'?'Declined':row.status;
  const r=await db.prepare('UPDATE v11_preview_creator_review SET status=?,archived=?,revision=revision+1,review_note=?,last_request=?,last_payload=? WHERE owner_id=? AND id=? AND revision=? AND archived=0').bind(status,Number(v.action==='archive'),v.note,v.requestId,payload,actor,row.id,row.revision).run();
  if(r?.success!==true||![0,1].includes(r.meta?.changes))throw new GroupError(503);
  const after=await lookup();if(!after||after.last_request!==v.requestId||after.last_payload!==payload)throw new GroupError(409);
  return jsonResponse(200,{ok:true,submission:view(after)});
 }catch(e){return groupFailure(e);}
}
