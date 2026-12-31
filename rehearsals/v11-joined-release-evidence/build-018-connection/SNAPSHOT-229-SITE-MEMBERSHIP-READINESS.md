# Snapshot 229 — read-only site membership readiness

Original Supabase migration 20261225170346_sb_v11_review_site_readiness adds stable service-only scoped aggregate, no data writes/table/permission changes. Actual schema verified exact Pending/Active/Suspended draft statuses plus profiles.account_status and can_submit. Same owner exact site/channel, counts separate pending/active/suspended drafts, active account and account-level flag. All actual memberIntakeEnabled and reviewerAccessEnabled false; no receipt or membership grant. Fictional DB five site-A drafts (3 active,1 pending,1 suspended), 2 active accounts, 1 flag; B separately 1. Profile and draft suspension and flag change recalculate; other owner/member/site/channel denied. Fictional Edge strips extra IDs and rejects false claim of access; browser A counts, changing to B clears A, B counts, lock status displayed. Actual Edge v4 exact readback hash 6fa25b3b9eade45c4fd9c1e05d634b63f562c5ec35172214e2b9be26f0625ee9; v3 prior; unsigned 401. 224/224 worker tests; 45 routes 43 byte-identical, shared submit/review changes only, CSP matches, 33 unsigned denials. Actual signed-in account not inspected. Private snapshot 229 source e35d2ee65838c5e4699d9c0e67dbaff35a8c490e deployment appgdep_6b2ea222b28c8191b56a8c4821036293; rollback 228. No public release.

```diff
diff --git a/dist/server/creator-review-edit018.mjs b/dist/server/creator-review-edit018.mjs
index f304366..e5b7bf2 100644
--- a/dist/server/creator-review-edit018.mjs
+++ b/dist/server/creator-review-edit018.mjs
@@ -141,22 +141,32 @@ export const privateReviewScript=isolatedReviewScript
   populate(channelPicker,data.reviewChannels.filter(c=>c.role==='creator'),'Choose a channel');populate(sitePicker,[],'Choose a website');
   const field=make('label'),box=make('input');box.type='checkbox';box.disabled=true;field.append(box,make('span',' Prepare this website as a private submission destination'));
   const note=make('p','Choose a channel to find your saved websites.');note.setAttribute('role','status');let current=null;
-  const actions=make('div','','actions'),save=btn('Save website draft',saveDraft,'primary'),done=btn('Done',()=>{dlg.close();dlg.remove();if(destinationDialog===dlg)destinationDialog=null;});save.disabled=true;actions.append(save,done);
-  dlg.append(heading,detail,channelLabel,siteLabel,field,note,actions);document.body.append(dlg);
+  const actions=make('div','','actions'),save=btn('Save website draft',saveDraft,'primary'),done=btn('Done',()=>{dlg.close();dlg.remove();if(destinationDialog===dlg)destinationDialog=null;}),check=btn('Check membership readiness',checkReadiness);save.disabled=check.disabled=true;actions.append(save,check,done);
+  const readiness=make('p','Membership readiness is separate from the draft binding.');readiness.setAttribute('role','status');
+  dlg.append(heading,detail,channelLabel,siteLabel,field,note,readiness,actions);document.body.append(dlg);
   const still=()=>destinationDialog===dlg&&dlg.open&&same(identity);
   const common=(d,channel)=>d?.ok===true&&d.channelId===channel&&typeof d.channelIntent==='boolean'&&d.intakeEnabled===false;
   const validDraft=(d,channel,site)=>common(d,channel)&&d.siteId===site&&typeof d.siteTitle==='string'&&d.siteTitle.length>0&&Number.isSafeInteger(d.revision)&&d.revision>=0&&typeof d.bindIntent==='boolean';
-  function lock(){current=null;box.checked=false;box.disabled=save.disabled=true;}
+  function lock(){current=null;box.checked=false;box.disabled=save.disabled=check.disabled=true;readiness.textContent='Membership readiness is separate from the draft binding.';}
   async function loadSites(){lock();populate(sitePicker,[],'Choose a website');sitePicker.disabled=true;const channel=channelPicker.value;if(!uuid.test(channel))return;channelPicker.disabled=true;note.textContent='Loading your saved websites…';const d=await call({action:'site-destination-list',channelId:channel},identity);if(!still())return;channelPicker.disabled=false;if(!common(d,channel)||!choices(d.sites)){note.textContent='Could not verify your saved websites. Choose the channel again.';return;}populate(sitePicker,d.sites,'Choose a website');sitePicker.disabled=!d.sites.length;note.textContent=d.sites.length?'Choose the exact saved website.':'No saved website yet. Create and save a site in Creator Studio first.';}
-  function show(d){current=d;box.checked=d.bindIntent;box.disabled=false;save.disabled=false;note.textContent=d.siteTitle+' · '+(d.bindIntent?'Website destination prepared':'Website destination closed')+' · '+(d.channelIntent?'Channel intent prepared':'Channel intent closed')+'. Draft only; actual intake remains locked.';}
+  function show(d){current=d;box.checked=d.bindIntent;box.disabled=false;save.disabled=check.disabled=false;readiness.textContent='Check membership readiness for this exact website.';note.textContent=d.siteTitle+' · '+(d.bindIntent?'Website destination prepared':'Website destination closed')+' · '+(d.channelIntent?'Channel intent prepared':'Channel intent closed')+'. Draft only; actual intake remains locked.';}
   async function loadSite(){lock();const channel=channelPicker.value,site=sitePicker.value;if(!uuid.test(channel)||!uuid.test(site))return;channelPicker.disabled=sitePicker.disabled=true;note.textContent='Checking the exact website…';const d=await call({action:'site-destination-read',channelId:channel,siteId:site},identity);if(!still())return;channelPicker.disabled=sitePicker.disabled=false;if(!validDraft(d,channel,site)){note.textContent='Could not verify the saved destination. Choose the website again.';return;}show(d);}
-  async function saveDraft(){if(!still()||busy||!current||current.channelId!==channelPicker.value||current.siteId!==sitePicker.value)return;const channel=current.channelId,site=current.siteId,wanted=box.checked,expected=current.revision;channelPicker.disabled=sitePicker.disabled=box.disabled=save.disabled=true;note.textContent='Saving exact website destination…';
+  async function saveDraft(){if(!still()||busy||!current||current.channelId!==channelPicker.value||current.siteId!==sitePicker.value)return;const channel=current.channelId,site=current.siteId,wanted=box.checked,expected=current.revision;channelPicker.disabled=sitePicker.disabled=box.disabled=save.disabled=check.disabled=true;note.textContent='Saving exact website destination…';
    const d=await call({action:'site-destination-save',channelId:channel,siteId:site,expectedRevision:expected,bindIntent:wanted},identity);if(!still())return;
    const read=validDraft(d,channel,site)&&d.bindIntent===wanted?await call({action:'site-destination-read',channelId:channel,siteId:site},identity):null;if(!still())return;
    channelPicker.disabled=sitePicker.disabled=false;if(!validDraft(read,channel,site)||read.bindIntent!==wanted||d.revision!==read.revision){current=null;note.textContent='Save not confirmed. Choose the website again to check its saved draft.';return;}show(read);note.textContent+=' Saved and rechecked.';
   }
+  async function checkReadiness(){
+   if(!still()||busy||!current||current.siteId!==sitePicker.value||current.channelId!==channelPicker.value)return;
+   const channel=current.channelId,site=current.siteId;channelPicker.disabled=sitePicker.disabled=box.disabled=save.disabled=check.disabled=true;readiness.textContent='Checking current saved membership drafts…';
+   const d=await call({action:'site-destination-readiness',channelId:channel,siteId:site},identity);if(!still())return;
+   channelPicker.disabled=sitePicker.disabled=box.disabled=save.disabled=check.disabled=false;
+   const c=d?.draftCounts,fields=['totalDraftMembers','activeDraftMembers','pendingDraftMembers','suspendedDraftMembers','activeDraftWithActiveAccount','activeDraftWithSubmissionFlag'];
+   if(d?.ok!==true||d.channelId!==channel||d.siteId!==site||d.memberIntakeEnabled!==false||d.reviewerAccessEnabled!==false||!c||fields.some(k=>!Number.isSafeInteger(c[k])||c[k]<0)||c.totalDraftMembers!==c.activeDraftMembers+c.pendingDraftMembers+c.suspendedDraftMembers||c.activeDraftWithSubmissionFlag>c.activeDraftWithActiveAccount||c.activeDraftWithActiveAccount>c.activeDraftMembers){readiness.textContent='Could not confirm membership readiness. Retry.';return;}
+   readiness.textContent=c.totalDraftMembers+' saved member drafts · '+c.activeDraftMembers+' active · '+c.pendingDraftMembers+' pending · '+c.suspendedDraftMembers+' suspended. '+c.activeDraftWithActiveAccount+' active drafts with an active account; '+c.activeDraftWithSubmissionFlag+' also have the account submission flag. Draft counts only. Member intake and reviewer access are locked.';
+  }
   channelPicker.onchange=()=>void loadSites();sitePicker.onchange=()=>void loadSite();dlg.addEventListener('cancel',()=>{dlg.remove();if(destinationDialog===dlg)destinationDialog=null;});dlg.showModal();
  }
  function openReview(r){`);
 export const privateReviewHtml=isolatedReviewHtml.replace('<script>'+isolatedReviewScript+'</script>',()=>'<script>'+privateReviewScript+'</script>').replace('Isolated local candidate. No live publishing.','Private account test queue. No publishing or other creator access.').replace('</style>','dialog.v11-destination-settings{width:calc(100vw - 24px);max-width:none;height:calc(100dvh - 24px);max-height:none;background:#fff}dialog.v11-destination-settings::backdrop{background:#142d64}dialog.v11-destination-settings label{display:flex;align-items:center;gap:.7rem;flex-wrap:wrap}dialog.v11-destination-settings .actions{margin-top:2rem}</style>');
-export const privateReviewCsp=isolatedReviewCsp.replace(/'sha256-[^']+'/, "'sha256-8HkyjAUF8vo5tpTBXvhzGzJ8zrhJrHfAanVOY2nP8B0='" );
+export const privateReviewCsp=isolatedReviewCsp.replace(/'sha256-[^']+'/, "'sha256-AzKMU2FXCdJhP8oyPhf6rGAXWu0XYNmprHrNkiee9i8='" );
diff --git a/dist/server/private-review018.mjs b/dist/server/private-review018.mjs
index 1c6ad40..2728df6 100644
--- a/dist/server/private-review018.mjs
+++ b/dist/server/private-review018.mjs
@@ -56,6 +56,15 @@ export async function privateReviewRequest(request,db,opts){
    if(d.siteId!==v.siteId||!safeTitle(d.siteTitle)||!revisionOk(d.revision)||typeof d.bindIntent!=='boolean'||(!d.revision&&d.bindIntent))throw new GroupError(503);
    return jsonResponse(200,{ok:true,channelId:d.channelId,siteId:d.siteId,siteTitle:d.siteTitle,revision:d.revision,bindIntent:d.bindIntent,channelIntent:d.channelIntent,intakeEnabled:false});
   }
+  const siteReady=v.action==='site-destination-readiness'&&keys(v,'action,channelId,siteId')&&isUuid(v.channelId)&&isUuid(v.siteId);
+  if(siteReady){
+   if(typeof db.siteReadiness!=='function')throw new GroupError(503);
+   const actor=await actorFor(auth,opts),d=await db.siteReadiness(actor,v.channelId,v.siteId);
+   if(await actorFor(auth,opts)!==actor)throw new GroupError(403);
+   const c=d?.draftCounts,fields=['totalDraftMembers','activeDraftMembers','pendingDraftMembers','suspendedDraftMembers','activeDraftWithActiveAccount','activeDraftWithSubmissionFlag'];
+   if(d?.ok!==true||d.channelId!==v.channelId||d.siteId!==v.siteId||!safeTitle(d.siteTitle)||typeof d.channelIntent!=='boolean'||typeof d.siteIntent!=='boolean'||d.memberIntakeEnabled!==false||d.reviewerAccessEnabled!==false||!c||fields.some(k=>!Number.isSafeInteger(c[k])||c[k]<0)||c.totalDraftMembers!==c.activeDraftMembers+c.pendingDraftMembers+c.suspendedDraftMembers||c.activeDraftWithSubmissionFlag>c.activeDraftWithActiveAccount||c.activeDraftWithActiveAccount>c.activeDraftMembers)throw new GroupError(503);
+   return jsonResponse(200,{ok:true,channelId:d.channelId,siteId:d.siteId,siteTitle:d.siteTitle,channelIntent:d.channelIntent,siteIntent:d.siteIntent,draftCounts:Object.fromEntries(fields.map(k=>[k,c[k]])),memberIntakeEnabled:false,reviewerAccessEnabled:false});
+  }
   if(!overview&&!submit&&!transition)throw new GroupError(400);
   const info=await scope(auth,opts),{actor,channels,videos}=info;
   const channel=id=>channels.find(c=>c.id===id),video=id=>videos.find(c=>c.id===id);
diff --git a/dist/server/supabase-private-review018.mjs b/dist/server/supabase-private-review018.mjs
index 19cc827..0f4c47a 100644
--- a/dist/server/supabase-private-review018.mjs
+++ b/dist/server/supabase-private-review018.mjs
@@ -27,7 +27,8 @@ export function reviewStore({actor,projectUrl,serviceKey,fetcher=fetch}){
   own(a);if(!['list','read','save'].includes(action)||action==='list'&&site!==null||action!=='list'&&!isUuid(site)||action!=='save'&&(expected!==null||bind!==null)||action==='save'&&(!revisionOk(expected)||typeof bind!=='boolean'))fail();
   return rest('rpc/sb_v11_review_site_binding','POST',null,{p_owner:actor,p_channel:uid(channel),p_site:site,p_action:action,p_expected:expected,p_bind:bind},true);
  }
- return {destinationDraft,siteBinding,prepare(q){return {bind(...args){return {
+ async function siteReadiness(a,channel,site){own(a);return rest('rpc/sb_v11_review_site_readiness','POST',null,{p_owner:actor,p_channel:uid(channel),p_site:uid(site)},true);}
+ return {destinationDraft,siteBinding,siteReadiness,prepare(q){return {bind(...args){return {
   async first(){if(args.length!==2)fail();own(args[0]);const field=q===base+' AND submit_request=?'?'submit_request':q===base+' AND id=?'?'id':null;if(!field)fail();const rows=await read({[field]:'eq.'+uid(args[1]),limit:'2'},1);return rows[0]??null;},
   async all(){if(q!==base+' ORDER BY id LIMIT 51'||args.length!==1)fail();own(args[0]);return {success:true,results:await read({order:'id.asc',limit:'51'},50)};},
   async run(){
diff --git a/supabase-migrations/20261225170346_sb_v11_review_site_readiness.sql b/supabase-migrations/20261225170346_sb_v11_review_site_readiness.sql
new file mode 100644
index 0000000..814852c
--- /dev/null
+++ b/supabase-migrations/20261225170346_sb_v11_review_site_readiness.sql
@@ -0,0 +1,27 @@
+-- Readiness of existing drafts, not an entitlement. All actual intake and delegated review remain closed.
+create function public.sb_v11_review_site_readiness(p_owner uuid,p_channel uuid,p_site uuid)
+returns jsonb language plpgsql stable security definer set search_path='' as $$
+declare channel_intent boolean; site_intent boolean; site_name text; counts jsonb;
+begin
+ if p_owner is null or p_channel is null or p_site is null or not exists(select 1 from public.sb_profiles p where p.id=p_owner and p.account_status='active' and (p.role='admin' or p.admin_level='owner')) then raise exception 'Denied' using errcode='42501'; end if;
+ if not exists(select 1 from public.sb_channels c where c.id=p_channel and c.owner_id=p_owner) then raise exception 'Denied' using errcode='42501'; end if;
+ select coalesce(nullif(pg_catalog.btrim(s.settings_json#>>'{design,title}'),''),nullif(pg_catalog.btrim(s.title),''),'Private website') into site_name from public.sb_site_pages s
+ where s.id=p_site and s.owner_id=p_owner and s.page_type='v11_account_draft' and s.status='draft' and pg_catalog.jsonb_typeof(s.settings_json)='object';
+ if not found or site_name is null or char_length(site_name) not between 1 and 200 or site_name~'[[:cntrl:]]' then raise exception 'Denied' using errcode='42501'; end if;
+ select coalesce((select d.accept_private_intent from public.sb_v11_review_destination_drafts d where d.owner_id=p_owner and d.channel_id=p_channel),false) into channel_intent;
+ select coalesce((select b.bind_intent from public.sb_v11_review_site_bindings b where b.owner_id=p_owner and b.channel_id=p_channel and b.site_id=p_site),false) into site_intent;
+ select pg_catalog.jsonb_build_object(
+   'totalDraftMembers',count(*),
+   'activeDraftMembers',count(*) filter(where m.draft_status='Active'),
+   'pendingDraftMembers',count(*) filter(where m.draft_status='Pending'),
+   'suspendedDraftMembers',count(*) filter(where m.draft_status='Suspended'),
+   'activeDraftWithActiveAccount',count(*) filter(where m.draft_status='Active' and p.account_status='active'),
+   'activeDraftWithSubmissionFlag',count(*) filter(where m.draft_status='Active' and p.account_status='active' and p.can_submit is true)
+  ) into counts
+ from public.sb_v11_creator_memberships m left join public.sb_profiles p on p.id=m.member_id
+ where m.owner_id=p_owner and m.site_id=p_site and m.member_id<>p_owner;
+ return pg_catalog.jsonb_build_object('ok',true,'channelId',p_channel,'siteId',p_site,'siteTitle',site_name,'channelIntent',channel_intent,'siteIntent',site_intent,'draftCounts',counts,'memberIntakeEnabled',false,'reviewerAccessEnabled',false);
+end;
+$$;
+revoke all on function public.sb_v11_review_site_readiness(uuid,uuid,uuid) from public,anon,authenticated,service_role;
+grant execute on function public.sb_v11_review_site_readiness(uuid,uuid,uuid) to service_role;
diff --git a/tests/supabase-private-review018.test.mjs b/tests/supabase-private-review018.test.mjs
index 6f4dec3..62db69e 100644
--- a/tests/supabase-private-review018.test.mjs
+++ b/tests/supabase-private-review018.test.mjs
@@ -122,3 +122,22 @@ test('website binding routes preserve exact owner, channel, site and revision; n
  assert.equal((await send({action:'site-destination-save',channelId:channel,siteId:sa,expectedRevision:0,bindIntent:false})).status,409);
  d=await ok(await send({action:'site-destination-save',channelId:channel,siteId:sa,expectedRevision:1,bindIntent:false}));assert.equal(d.bindIntent,false);assert.equal(d.intakeEnabled,false);
 });
+
+test('site readiness returns only scoped draft counts and no member/reviewer grants or identities',async()=>{
+ const sa=uid('1'),sb=uid('2'),counts={totalDraftMembers:3,activeDraftMembers:2,pendingDraftMembers:1,suspendedDraftMembers:0,activeDraftWithActiveAccount:2,activeDraftWithSubmissionFlag:1};let invalid=false,called=0;
+ const fetcher=async(raw,o)=>{const p=new URL(raw).pathname,actor=o.headers.authorization==='Bearer a.b.c'?a:b;
+  if(p==='/auth/v1/user')return Response.json({id:actor,is_anonymous:false});if(p.endsWith('sb_is_owner'))return Response.json(true);if(p.endsWith('/sb_profiles'))return Response.json([{id:actor,account_status:'active'}]);
+  assert.ok(p.endsWith('/sb_v11_review_site_readiness'));assert.equal(o.headers.authorization,'Bearer '+serviceKey);called++;
+  const v=JSON.parse(o.body);if(v.p_owner!==a||v.p_channel!==channel||![sa,sb].includes(v.p_site))return Response.json({}, {status:403});
+  return Response.json({ok:true,channelId:channel,siteId:v.p_site,siteTitle:'Site',channelIntent:true,siteIntent:v.p_site===sa,draftCounts:v.p_site===sa?counts:{...counts,totalDraftMembers:0,activeDraftMembers:0,pendingDraftMembers:0,activeDraftWithActiveAccount:0,activeDraftWithSubmissionFlag:0},memberIntakeEnabled:invalid,reviewerAccessEnabled:false,privateMemberIds:[video]});
+ };
+ const handler=makePrivateReviewEdgeHandler({projectUrl,publishableKey,serviceKey,fetcher});
+ const send=(value,auth='Bearer a.b.c')=>handler(new Request(projectUrl+'/functions/v1/'+privateReviewEdgeName,{method:'POST',headers:{origin,authorization:auth,'content-type':'application/json'},body:JSON.stringify(value)}));
+ const input={action:'site-destination-readiness',channelId:channel,siteId:sa};
+ assert.equal((await send(input,'')).status,401);assert.equal(called,0);
+ assert.equal((await send(input,'Bearer d.e.f')).status,403);
+ assert.equal((await send({...input,ownerId:b})).status,400);
+ const d=await ok(await send(input));assert.deepEqual(d.draftCounts,counts);assert.equal(d.memberIntakeEnabled,false);assert.equal(d.reviewerAccessEnabled,false);assert.equal(d.privateMemberIds,undefined);
+ assert.equal((await ok(await send({...input,siteId:sb}))).draftCounts.totalDraftMembers,0);
+ invalid=true;assert.equal((await send(input)).status,503);
+});

```
