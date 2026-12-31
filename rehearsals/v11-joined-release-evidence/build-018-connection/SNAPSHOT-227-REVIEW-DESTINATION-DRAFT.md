# Snapshot 227 — channel-specific private submission intent

Original Supabase migration 20261225164318_sb_v11_review_destination_drafts adds additive isolated table with RLS, no direct grants (including service), service-only exact RPC. Zero rows on real database after migration. Scope current active verified owner and exact existing owned channel; default closed; versioned intent and retry; owner transfer does not transfer old draft. No real owner writes, admission, grants, actual review intake, movie or existing queue changes. Source schema showed no per-channel submission control; existing profile can_submit is not destination authorization and was not changed. Site membership draft rows are site-scoped and are not proof of live entitlement. Further named destination membership/consent and reviewer/withdrawal gates remain locked. Actual Edge sb-v11-private-creator-review v2 exact readback hash f0fb8ec6601efbbef154e70b6d7dd49a28c393450fb8cfdad3d582a0e9559592, previous v1; unsigned 401. 222/222 checks, 45 route variants, 43 byte-identical, submit/review shared script only, CSP exact, 33 unsigned denials. Fictional PGlite default closed, owner/channel isolation, stale/version/retry, closed after draft, transfer/suspended denial; fictional Edge and browser select A, save, recheck, switch to B closed, reopen A enabled, disable, close. Public intake and reviewer access remain disabled even if intent true. Actual signed-in save not run. Same owner preview 227 source e7810288195838f730ac0b3aa8d057d3242c2742, deployment appgdep_6b2e9d5812a8819191e3b508bf01f139, rollback 226; preserve new draft table on rollback.

```diff
diff --git a/dist/server/creator-review-edit018.mjs b/dist/server/creator-review-edit018.mjs
index c49d859..c30175a 100644
--- a/dist/server/creator-review-edit018.mjs
+++ b/dist/server/creator-review-edit018.mjs
@@ -102,6 +102,33 @@ export const privateReviewScript=isolatedReviewScript
  .replace('Approval does not publish. Only the creator can explicitly publish an approved submission to the isolated catalogue.','This is your private review queue. Approve, decline or archive a test submission; publication is disabled.')
  .replace("if(!r.archived&&r.status==='Approved'&&r.role==='creator')a.append(btn('Publish to '+r.channelTitle,()=>{$('publishText').textContent=r.title+' will be published only in the isolated test catalogue.';$('publishDialog').showModal();},'primary'));","")
  .replace("const pub=make('section');pub.append(make('h3','Published in the isolated test catalogue'));if(!data.published.length)pub.append(make('p','Nothing published.'));for(const r of data.published)pub.append(make('p',r.title));host.append(pub);","")
- .replace("$('confirmPublish').onclick=()=>change('publish');","$('confirmPublish').disabled=true;");
-export const privateReviewHtml=isolatedReviewHtml.replace('<script>'+isolatedReviewScript+'</script>',()=>'<script>'+privateReviewScript+'</script>').replace('Isolated local candidate. No live publishing.','Private account test queue. No publishing or other creator access.');
-export const privateReviewCsp=isolatedReviewCsp.replace(/'sha256-[^']+'/,"'sha256-YJuRigHHh7NU2vczB85GEURAT7iWHi/Uq/HKt0c3vSo='");
+ .replace("$('confirmPublish').onclick=()=>change('publish');","$('confirmPublish').disabled=true;")
+ .replace("let data=null,identity=null,request,sequence=0,timer,busy=false,selected=null,pending=null,filter='Active',q='';","let data=null,identity=null,request,sequence=0,timer,busy=false,selected=null,pending=null,filter='Active',q='',destinationDialog=null;")
+ .replace("function closeDialogs(){for(const id","function closeDialogs(){if(destinationDialog){if(destinationDialog.open)destinationDialog.close();destinationDialog.remove();destinationDialog=null;}for(const id")
+ .replace("  const f=make('select'),label=make('label','Show submissions')","  if(data.reviewChannels.some(c=>c.role==='creator'))sec.append(btn('Submission settings',openDestination));\n  const f=make('select'),label=make('label','Show submissions')")
+ .replace(" function openReview(r){",String.raw` function openDestination(){
+  if(!same(identity)||busy)return;
+  if(destinationDialog){destinationDialog.remove();destinationDialog=null;}
+  const dlg=make('dialog');destinationDialog=dlg;dlg.className='v11-destination-settings';dlg.setAttribute('aria-labelledby','destinationTitle');
+  const heading=make('h2','Submission settings');heading.id='destinationTitle';
+  const detail=make('p','Prepare acceptance of private video submissions for one named channel. Member intake and reviewer access stay locked until separately connected.');
+  const label=make('label','Your channel'),picker=make('select');label.append(picker);const blank=make('option','Choose a channel');blank.value='';picker.append(blank);
+  for(const c of data.reviewChannels.filter(c=>c.role==='creator')){const opt=make('option',c.title);opt.value=c.id;picker.append(opt);}
+  const field=make('label'),box=make('input');box.type='checkbox';box.disabled=true;field.append(box,make('span',' Accept private submission requests after activation'));
+  const note=make('p','Choose a channel to load its draft.');note.setAttribute('role','status');let current=null;
+  const actions=make('div','','actions'),save=btn('Save draft',saveDraft,'primary'),done=btn('Done',()=>{dlg.close();dlg.remove();if(destinationDialog===dlg)destinationDialog=null;});save.disabled=true;actions.append(save,done);
+  dlg.append(heading,detail,label,field,note,actions);document.body.append(dlg);
+  const still=()=>destinationDialog===dlg&&dlg.open&&same(identity);
+  const validDraft=(d,id)=>d?.ok===true&&d.channelId===id&&typeof d.channelTitle==='string'&&d.channelTitle.length>0&&d.channelTitle.length<=240&&Number.isSafeInteger(d.revision)&&d.revision>=0&&typeof d.acceptIntent==='boolean'&&d.intakeEnabled===false;
+  function show(d){current=d;box.checked=d.acceptIntent;box.disabled=false;save.disabled=false;note.textContent=d.channelTitle+' · '+(d.acceptIntent?'Ready to request private intake':'Private intake closed')+' · saved draft only. Actual submissions remain locked.';}
+  async function loadDraft(){current=null;box.disabled=save.disabled=true;const id=picker.value;if(!uuid.test(id)){note.textContent='Choose a channel to load its draft.';return;}picker.disabled=true;note.textContent='Checking the selected channel…';const d=await call({action:'destination-read',channelId:id},identity);if(!still())return;picker.disabled=false;if(!validDraft(d,id)){note.textContent='Draft could not be verified. Choose the channel again.';return;}show(d);}
+  async function saveDraft(){if(!still()||busy||!current||current.channelId!==picker.value)return;const id=picker.value,wanted=box.checked,expected=current.revision;picker.disabled=box.disabled=save.disabled=true;note.textContent='Saving private draft…';
+   const d=await call({action:'destination-save',channelId:id,expectedRevision:expected,acceptIntent:wanted},identity);if(!still())return;
+   const read=validDraft(d,id)&&d.acceptIntent===wanted?await call({action:'destination-read',channelId:id},identity):null;if(!still())return;
+   picker.disabled=false;if(!validDraft(read,id)||read.acceptIntent!==wanted||d.revision!==read.revision){current=null;note.textContent='Save not confirmed. Select this channel again to check its saved draft.';return;}show(read);note.textContent+=' Saved and rechecked.';
+  }
+  picker.onchange=()=>void loadDraft();dlg.addEventListener('cancel',()=>{dlg.remove();if(destinationDialog===dlg)destinationDialog=null;});dlg.showModal();
+ }
+ function openReview(r){`);
+export const privateReviewHtml=isolatedReviewHtml.replace('<script>'+isolatedReviewScript+'</script>',()=>'<script>'+privateReviewScript+'</script>').replace('Isolated local candidate. No live publishing.','Private account test queue. No publishing or other creator access.').replace('</style>','dialog.v11-destination-settings{width:calc(100vw - 24px);max-width:none;height:calc(100dvh - 24px);max-height:none;background:#fff}dialog.v11-destination-settings::backdrop{background:#142d64}dialog.v11-destination-settings label{display:flex;align-items:center;gap:.7rem;flex-wrap:wrap}dialog.v11-destination-settings .actions{margin-top:2rem}</style>');
+export const privateReviewCsp=isolatedReviewCsp.replace(/'sha256-[^']+'/, "'sha256-jNXIU6+FutfUGxqs9xg97HX1ulxr4QQdkzIN4ciybHw='" );
diff --git a/dist/server/private-review018.mjs b/dist/server/private-review018.mjs
index 1166c2e..0b56dea 100644
--- a/dist/server/private-review018.mjs
+++ b/dist/server/private-review018.mjs
@@ -31,6 +31,16 @@ export async function privateReviewRequest(request,db,opts){
   const overview=v.action==='overview'&&keys(v,'action');
   const submit=v.action==='submit'&&keys(v,'action,channelId,metadata,requestId,rights,videoId')&&[v.channelId,v.videoId,v.requestId].every(isUuid)&&v.rights===true&&validMetadata(v.metadata);
   const transition=['approve','decline','archive'].includes(v.action)&&keys(v,'action,expectedRevision,note,requestId,submissionId')&&[v.submissionId,v.requestId].every(isUuid)&&revisionOk(v.expectedRevision)&&typeof v.note==='string'&&v.note.length<=300;
+  const readDestination=v.action==='destination-read'&&keys(v,'action,channelId')&&isUuid(v.channelId);
+  const saveDestination=v.action==='destination-save'&&keys(v,'acceptIntent,action,channelId,expectedRevision')&&isUuid(v.channelId)&&revisionOk(v.expectedRevision)&&typeof v.acceptIntent==='boolean';
+  if(readDestination||saveDestination){
+   if(typeof db.destinationDraft!=='function')throw new GroupError(503);
+   const actor=await actorFor(auth,opts);
+   const d=await db.destinationDraft(actor,v.channelId,readDestination?'read':'save',readDestination?null:v.expectedRevision,readDestination?null:v.acceptIntent);
+   if(await actorFor(auth,opts)!==actor)throw new GroupError(403);
+   if(d?.ok!==true||d.channelId!==v.channelId||!safeTitle(d.channelTitle)||typeof d.configured!=='boolean'||!revisionOk(d.revision)||typeof d.acceptIntent!=='boolean'||d.intakeEnabled!==false||d.configured!==(d.revision>0)||(!d.configured&&d.acceptIntent))throw new GroupError(503);
+   return jsonResponse(200,{ok:true,channelId:d.channelId,channelTitle:d.channelTitle,configured:d.configured,revision:d.revision,acceptIntent:d.acceptIntent,intakeEnabled:false});
+  }
   if(!overview&&!submit&&!transition)throw new GroupError(400);
   const info=await scope(auth,opts),{actor,channels,videos}=info;
   const channel=id=>channels.find(c=>c.id===id),video=id=>videos.find(c=>c.id===id);
diff --git a/dist/server/supabase-private-review018.mjs b/dist/server/supabase-private-review018.mjs
index 7d542c9..ccd53c7 100644
--- a/dist/server/supabase-private-review018.mjs
+++ b/dist/server/supabase-private-review018.mjs
@@ -13,13 +13,17 @@ export function reviewStore({actor,projectUrl,serviceKey,fetcher=fetch}){
  const update='UPDATE v11_preview_creator_review SET status=?,archived=?,revision=revision+1,review_note=?,last_request=?,last_payload=? WHERE owner_id=? AND id=? AND revision=? AND archived=0';
  const fields='owner_id,id,channel_id,video_id,submit_request,metadata,status,archived,revision,review_note,last_request,last_payload';
  const map=r=>{if(r.owner_id!==actor||!isUuid(r.id)||!isUuid(r.channel_id)||!isUuid(r.video_id)||!isUuid(r.submit_request)||!validMetadata(r.metadata)||!['Pending','Approved','Declined'].includes(r.status)||typeof r.archived!=='boolean'||!revisionOk(r.revision)||typeof r.review_note!=='string'||r.review_note.length>300||(r.last_request===null?r.last_payload!==null:!isUuid(r.last_request)||!Array.isArray(r.last_payload)||r.last_payload.length!==3))fail();return {...r,metadata:JSON.stringify(metadata(r.metadata)),archived:Number(r.archived),last_payload:r.last_payload===null?null:JSON.stringify(r.last_payload)};};
- async function rest(path,method,query,body){
+ async function rest(path,method,query,body,scopeStatus=false){
   const r=await fetcher(project+'/rest/v1/'+path+(query?'?'+new URLSearchParams(query):''),{method,headers:{apikey:serviceKey,authorization:'Bearer '+serviceKey,accept:'application/json',...(body?{'content-type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(9000)});
-  if(!r.ok)fail();return r.json();
+  if(!r.ok){if(scopeStatus&&[400,401,403,409].includes(r.status))throw new GroupError(r.status);fail();}return r.json();
  }
  const read=async(query,max)=>{const r=await rest('sb_v11_creator_review','GET',{owner_id:'eq.'+actor,select:fields,...query});if(!Array.isArray(r)||r.length>max)fail();return r.map(map)};
  const result=n=>{if(![0,1].includes(n))fail();return {success:true,meta:{changes:n}};};
- return {prepare(q){return {bind(...args){return {
+ async function destinationDraft(a,channel,action,expected,accept){
+  own(a);if(!['read','save'].includes(action)||action==='read'&&(expected!==null||accept!==null)||action==='save'&&(!revisionOk(expected)||typeof accept!=='boolean'))fail();
+  return rest('rpc/sb_v11_review_destination_draft','POST',null,{p_owner:actor,p_channel:uid(channel),p_action:action,p_expected:expected,p_accept:accept},true);
+ }
+ return {destinationDraft,prepare(q){return {bind(...args){return {
   async first(){if(args.length!==2)fail();own(args[0]);const field=q===base+' AND submit_request=?'?'submit_request':q===base+' AND id=?'?'id':null;if(!field)fail();const rows=await read({[field]:'eq.'+uid(args[1]),limit:'2'},1);return rows[0]??null;},
   async all(){if(q!==base+' ORDER BY id LIMIT 51'||args.length!==1)fail();own(args[0]);return {success:true,results:await read({order:'id.asc',limit:'51'},50)};},
   async run(){
diff --git a/supabase-migrations/20261225164318_sb_v11_review_destination_drafts.sql b/supabase-migrations/20261225164318_sb_v11_review_destination_drafts.sql
new file mode 100644
index 0000000..09214fb
--- /dev/null
+++ b/supabase-migrations/20261225164318_sb_v11_review_destination_drafts.sql
@@ -0,0 +1,43 @@
+-- Private creator-review destination preparation only. This table grants no member access,
+-- reviewer delegation, actual intake, signed playback, publication or changes to existing rows.
+create table public.sb_v11_review_destination_drafts(
+ owner_id uuid not null references public.sb_profiles(id) on delete cascade,
+ channel_id uuid not null references public.sb_channels(id) on delete cascade,
+ accept_private_intent boolean not null default false,
+ revision bigint not null check(revision>=1),
+ updated_at timestamptz not null default now(),
+ primary key(owner_id,channel_id)
+);
+alter table public.sb_v11_review_destination_drafts enable row level security;
+revoke all on public.sb_v11_review_destination_drafts from public,anon,authenticated,service_role;
+create function public.sb_v11_review_destination_draft(p_owner uuid,p_channel uuid,p_action text,p_expected bigint,p_accept boolean)
+returns jsonb language plpgsql security definer set search_path='' as $$
+declare found_row public.sb_v11_review_destination_drafts%rowtype; title text; recorded boolean; current_rev bigint; current_intent boolean;
+begin
+ if p_owner is null or p_channel is null or p_action is null or p_action not in ('read','save') then raise exception 'Invalid draft request' using errcode='22023'; end if;
+ if not exists(select 1 from public.sb_profiles p where p.id=p_owner and p.account_status='active' and (p.role='admin' or p.admin_level='owner')) then raise exception 'Denied' using errcode='42501'; end if;
+ if p_action='read' then
+  if p_expected is not null or p_accept is not null then raise exception 'Invalid draft request' using errcode='22023'; end if;
+  select c.name into title from public.sb_channels c where c.id=p_channel and c.owner_id=p_owner;
+ else
+  if p_expected is null or p_expected<0 or p_expected>=9007199254740991 or p_accept is null then raise exception 'Invalid draft request' using errcode='22023'; end if;
+  -- Serialize against channel owner changes and competing saves.
+  select c.name into title from public.sb_channels c where c.id=p_channel and c.owner_id=p_owner for update;
+ end if;
+ if not found or title is null or char_length(title) not between 1 and 200 or title~'[[:cntrl:]]' then raise exception 'Denied' using errcode='42501'; end if;
+ select d.* into found_row from public.sb_v11_review_destination_drafts d where d.owner_id=p_owner and d.channel_id=p_channel;
+ recorded:=found;current_rev:=coalesce(found_row.revision,0);current_intent:=coalesce(found_row.accept_private_intent,false);
+ if p_action='save' then
+  if p_expected<>current_rev and not(p_expected+1=current_rev and p_accept=current_intent) then raise exception 'Stale draft' using errcode='23505'; end if;
+  if p_accept<>current_intent then
+   insert into public.sb_v11_review_destination_drafts(owner_id,channel_id,accept_private_intent,revision)
+    values(p_owner,p_channel,p_accept,current_rev+1)
+    on conflict(owner_id,channel_id) do update set accept_private_intent=excluded.accept_private_intent,revision=excluded.revision,updated_at=pg_catalog.now();
+   current_rev:=current_rev+1;current_intent:=p_accept;recorded:=true;
+  end if;
+ end if;
+ return pg_catalog.jsonb_build_object('ok',true,'channelId',p_channel,'channelTitle',title,'configured',recorded,'revision',current_rev,'acceptIntent',current_intent,'intakeEnabled',false);
+end;
+$$;
+revoke all on function public.sb_v11_review_destination_draft(uuid,uuid,text,bigint,boolean) from public,anon,authenticated,service_role;
+grant execute on function public.sb_v11_review_destination_draft(uuid,uuid,text,bigint,boolean) to service_role;
diff --git a/tests/supabase-private-review018.test.mjs b/tests/supabase-private-review018.test.mjs
index 95eb440..d76283e 100644
--- a/tests/supabase-private-review018.test.mjs
+++ b/tests/supabase-private-review018.test.mjs
@@ -73,3 +73,28 @@ test('private preview proxy only sends the caller token and public key to exact
  let n=0;const opts={origin,projectUrl,publishableKey,isVisitor:r=>!!r.headers.get('oai-authenticated-user-id'),fetcher:async(url,o)=>{n++;assert.equal(url,projectUrl+'/functions/v1/'+privateReviewEdgeName);assert.equal(o.headers.apikey,publishableKey);assert.equal(o.headers.authorization,'Bearer a.b.c');return Response.json({ok:true,review:[]});}};
  assert.equal((await privateReviewProxy(make(false),opts)).status,401);assert.equal(n,0);assert.deepEqual((await ok(await privateReviewProxy(make(true),opts))).review,[]);
 });
+
+test('destination draft endpoint uses exact authenticated owner/channel, separate from review or publishing',async()=>{
+ let stored=false,rev=0,calls=0,deny=false;
+ const fetcher=async(raw,o)=>{const p=new URL(raw).pathname,actor=o.headers.authorization==='Bearer a.b.c'?a:b;
+  if(p==='/auth/v1/user')return Response.json({id:actor,is_anonymous:false});
+  if(p.endsWith('sb_is_owner'))return Response.json(!deny);
+  if(p.endsWith('/sb_profiles'))return Response.json([{id:actor,account_status:'active'}]);
+  assert.ok(p.endsWith('/sb_v11_review_destination_draft'));assert.equal(o.headers.authorization,'Bearer '+serviceKey);calls++;
+  const v=JSON.parse(o.body);if(v.p_owner!==a||v.p_channel!==channel)return Response.json({}, {status:403});
+  if(v.p_action==='save'){if(v.p_expected!==rev)return Response.json({}, {status:409});if(v.p_accept!==stored){stored=v.p_accept;rev++;}}
+  return Response.json({ok:true,channelId:channel,channelTitle:'Own channel',configured:rev>0,revision:rev,acceptIntent:stored,intakeEnabled:false});
+ };
+ const handler=makePrivateReviewEdgeHandler({projectUrl,publishableKey,serviceKey,fetcher});
+ const send=(value,auth='Bearer a.b.c')=>handler(new Request(projectUrl+'/functions/v1/'+privateReviewEdgeName,{method:'POST',headers:{origin,authorization:auth,'content-type':'application/json'},body:JSON.stringify(value)}));
+ assert.equal((await send({action:'destination-read',channelId:channel},'')).status,401);assert.equal(calls,0);
+ assert.equal((await send({action:'destination-read',channelId:otherChannel})).status,403);
+ assert.equal((await send({action:'destination-read',channelId:channel},'Bearer d.e.f')).status,403);
+ assert.equal((await send({action:'destination-save',channelId:channel,acceptIntent:true,expectedRevision:0,ownerId:a})).status,400);
+ assert.equal((await ok(await send({action:'destination-read',channelId:channel}))).acceptIntent,false);
+ let x=await ok(await send({action:'destination-save',channelId:channel,acceptIntent:true,expectedRevision:0}));assert.equal(x.acceptIntent,true);assert.equal(x.intakeEnabled,false);assert.equal(x.revision,1);
+ assert.deepEqual(await ok(await send({action:'destination-read',channelId:channel})),x);
+ assert.equal((await send({action:'destination-save',channelId:channel,acceptIntent:false,expectedRevision:0})).status,409);
+ x=await ok(await send({action:'destination-save',channelId:channel,acceptIntent:false,expectedRevision:1}));assert.equal(x.acceptIntent,false);assert.equal(x.revision,2);
+ deny=true;assert.equal((await send({action:'destination-read',channelId:channel})).status,403);
+});

```
