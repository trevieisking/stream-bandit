# Snapshot 228 — private exact website + channel submission destination draft

Original Supabase migration 20261225165307_sb_v11_review_site_bindings adds owner/site/channel composite draft, RLS and no direct table grants; service-only RPC, real table empty. Exact current owned draft website and channel; channel intent is independent. Defaults closed, explicit bind/withdraw, revision and idempotency, owner transfers do not inherit. No actual intake, membership rights, reviewer access, media grants, receipts, existing channel/submission changes. Fictional two same-owner sites A/B both displaying same channel: channel-level intent true doesn't bind either; explicit A save only, B membership/other owner denied draft management, B rename/copied display remains closed; withdrawal preserves tuple/revision with no grants. No claim actual member submission/receipt/reviewer system tested: remains locked and separate. Actual Edge v3 exact readback hash 7ec16029eae72c1ee32f17aaa49ea665378a68837e7d253a0493493dd0ef7471, v2 prior, unsigned 401. 223 worker checks, 45 route variants, 43 identical, shared submit/review only changed, CSP correct, 33 unsigned denials. Fictional browser chooses exact channel + website A, saves/rechecks, B remains closed even with channel intent prepared, reopens A enabled, withdraws/Done. Hosted signed-in save not run. Private snapshot 228 source 699cc6d4e6d8da58efbd45f17b7ca2a2ad6320d6 deployment appgdep_6b2e9fabd9688191aab80459b115c061, rollback 227.

```diff
diff --git a/dist/server/creator-review-edit018.mjs b/dist/server/creator-review-edit018.mjs
index c30175a..f304366 100644
--- a/dist/server/creator-review-edit018.mjs
+++ b/dist/server/creator-review-edit018.mjs
@@ -105,7 +105,7 @@ export const privateReviewScript=isolatedReviewScript
  .replace("$('confirmPublish').onclick=()=>change('publish');","$('confirmPublish').disabled=true;")
  .replace("let data=null,identity=null,request,sequence=0,timer,busy=false,selected=null,pending=null,filter='Active',q='';","let data=null,identity=null,request,sequence=0,timer,busy=false,selected=null,pending=null,filter='Active',q='',destinationDialog=null;")
  .replace("function closeDialogs(){for(const id","function closeDialogs(){if(destinationDialog){if(destinationDialog.open)destinationDialog.close();destinationDialog.remove();destinationDialog=null;}for(const id")
- .replace("  const f=make('select'),label=make('label','Show submissions')","  if(data.reviewChannels.some(c=>c.role==='creator'))sec.append(btn('Submission settings',openDestination));\n  const f=make('select'),label=make('label','Show submissions')")
+ .replace("  const f=make('select'),label=make('label','Show submissions')","  if(data.reviewChannels.some(c=>c.role==='creator'))sec.append(btn('Submission settings',openDestination),btn('Website destination',openSiteDestination));\n  const f=make('select'),label=make('label','Show submissions')")
  .replace(" function openReview(r){",String.raw` function openDestination(){
   if(!same(identity)||busy)return;
   if(destinationDialog){destinationDialog.remove();destinationDialog=null;}
@@ -129,6 +129,34 @@ export const privateReviewScript=isolatedReviewScript
   }
   picker.onchange=()=>void loadDraft();dlg.addEventListener('cancel',()=>{dlg.remove();if(destinationDialog===dlg)destinationDialog=null;});dlg.showModal();
  }
+ function openSiteDestination(){
+  if(!same(identity)||busy)return;
+  if(destinationDialog){destinationDialog.remove();destinationDialog=null;}
+  const dlg=make('dialog');destinationDialog=dlg;dlg.className='v11-destination-settings';dlg.setAttribute('aria-labelledby','siteDestinationTitle');
+  const heading=make('h2','Website submission destination');heading.id='siteDestinationTitle';
+  const detail=make('p','Choose a specific channel and saved website for future private submissions. Merely displaying a channel on a website does not accept submissions. Actual intake and access remain locked.');
+  const channelLabel=make('label','Your channel'),channelPicker=make('select');channelLabel.append(channelPicker);
+  const siteLabel=make('label','Your saved website'),sitePicker=make('select');siteLabel.append(sitePicker);sitePicker.disabled=true;
+  const populate=(select,rows,placeholder)=>{select.replaceChildren();const blank=make('option',placeholder);blank.value='';select.append(blank);for(const row of rows){const opt=make('option',row.title);opt.value=row.id;select.append(opt);}select.value='';};
+  populate(channelPicker,data.reviewChannels.filter(c=>c.role==='creator'),'Choose a channel');populate(sitePicker,[],'Choose a website');
+  const field=make('label'),box=make('input');box.type='checkbox';box.disabled=true;field.append(box,make('span',' Prepare this website as a private submission destination'));
+  const note=make('p','Choose a channel to find your saved websites.');note.setAttribute('role','status');let current=null;
+  const actions=make('div','','actions'),save=btn('Save website draft',saveDraft,'primary'),done=btn('Done',()=>{dlg.close();dlg.remove();if(destinationDialog===dlg)destinationDialog=null;});save.disabled=true;actions.append(save,done);
+  dlg.append(heading,detail,channelLabel,siteLabel,field,note,actions);document.body.append(dlg);
+  const still=()=>destinationDialog===dlg&&dlg.open&&same(identity);
+  const common=(d,channel)=>d?.ok===true&&d.channelId===channel&&typeof d.channelIntent==='boolean'&&d.intakeEnabled===false;
+  const validDraft=(d,channel,site)=>common(d,channel)&&d.siteId===site&&typeof d.siteTitle==='string'&&d.siteTitle.length>0&&Number.isSafeInteger(d.revision)&&d.revision>=0&&typeof d.bindIntent==='boolean';
+  function lock(){current=null;box.checked=false;box.disabled=save.disabled=true;}
+  async function loadSites(){lock();populate(sitePicker,[],'Choose a website');sitePicker.disabled=true;const channel=channelPicker.value;if(!uuid.test(channel))return;channelPicker.disabled=true;note.textContent='Loading your saved websites…';const d=await call({action:'site-destination-list',channelId:channel},identity);if(!still())return;channelPicker.disabled=false;if(!common(d,channel)||!choices(d.sites)){note.textContent='Could not verify your saved websites. Choose the channel again.';return;}populate(sitePicker,d.sites,'Choose a website');sitePicker.disabled=!d.sites.length;note.textContent=d.sites.length?'Choose the exact saved website.':'No saved website yet. Create and save a site in Creator Studio first.';}
+  function show(d){current=d;box.checked=d.bindIntent;box.disabled=false;save.disabled=false;note.textContent=d.siteTitle+' · '+(d.bindIntent?'Website destination prepared':'Website destination closed')+' · '+(d.channelIntent?'Channel intent prepared':'Channel intent closed')+'. Draft only; actual intake remains locked.';}
+  async function loadSite(){lock();const channel=channelPicker.value,site=sitePicker.value;if(!uuid.test(channel)||!uuid.test(site))return;channelPicker.disabled=sitePicker.disabled=true;note.textContent='Checking the exact website…';const d=await call({action:'site-destination-read',channelId:channel,siteId:site},identity);if(!still())return;channelPicker.disabled=sitePicker.disabled=false;if(!validDraft(d,channel,site)){note.textContent='Could not verify the saved destination. Choose the website again.';return;}show(d);}
+  async function saveDraft(){if(!still()||busy||!current||current.channelId!==channelPicker.value||current.siteId!==sitePicker.value)return;const channel=current.channelId,site=current.siteId,wanted=box.checked,expected=current.revision;channelPicker.disabled=sitePicker.disabled=box.disabled=save.disabled=true;note.textContent='Saving exact website destination…';
+   const d=await call({action:'site-destination-save',channelId:channel,siteId:site,expectedRevision:expected,bindIntent:wanted},identity);if(!still())return;
+   const read=validDraft(d,channel,site)&&d.bindIntent===wanted?await call({action:'site-destination-read',channelId:channel,siteId:site},identity):null;if(!still())return;
+   channelPicker.disabled=sitePicker.disabled=false;if(!validDraft(read,channel,site)||read.bindIntent!==wanted||d.revision!==read.revision){current=null;note.textContent='Save not confirmed. Choose the website again to check its saved draft.';return;}show(read);note.textContent+=' Saved and rechecked.';
+  }
+  channelPicker.onchange=()=>void loadSites();sitePicker.onchange=()=>void loadSite();dlg.addEventListener('cancel',()=>{dlg.remove();if(destinationDialog===dlg)destinationDialog=null;});dlg.showModal();
+ }
  function openReview(r){`);
 export const privateReviewHtml=isolatedReviewHtml.replace('<script>'+isolatedReviewScript+'</script>',()=>'<script>'+privateReviewScript+'</script>').replace('Isolated local candidate. No live publishing.','Private account test queue. No publishing or other creator access.').replace('</style>','dialog.v11-destination-settings{width:calc(100vw - 24px);max-width:none;height:calc(100dvh - 24px);max-height:none;background:#fff}dialog.v11-destination-settings::backdrop{background:#142d64}dialog.v11-destination-settings label{display:flex;align-items:center;gap:.7rem;flex-wrap:wrap}dialog.v11-destination-settings .actions{margin-top:2rem}</style>');
-export const privateReviewCsp=isolatedReviewCsp.replace(/'sha256-[^']+'/, "'sha256-jNXIU6+FutfUGxqs9xg97HX1ulxr4QQdkzIN4ciybHw='" );
+export const privateReviewCsp=isolatedReviewCsp.replace(/'sha256-[^']+'/, "'sha256-8HkyjAUF8vo5tpTBXvhzGzJ8zrhJrHfAanVOY2nP8B0='" );
diff --git a/dist/server/private-review018.mjs b/dist/server/private-review018.mjs
index 0b56dea..1c6ad40 100644
--- a/dist/server/private-review018.mjs
+++ b/dist/server/private-review018.mjs
@@ -41,6 +41,21 @@ export async function privateReviewRequest(request,db,opts){
    if(d?.ok!==true||d.channelId!==v.channelId||!safeTitle(d.channelTitle)||typeof d.configured!=='boolean'||!revisionOk(d.revision)||typeof d.acceptIntent!=='boolean'||d.intakeEnabled!==false||d.configured!==(d.revision>0)||(!d.configured&&d.acceptIntent))throw new GroupError(503);
    return jsonResponse(200,{ok:true,channelId:d.channelId,channelTitle:d.channelTitle,configured:d.configured,revision:d.revision,acceptIntent:d.acceptIntent,intakeEnabled:false});
   }
+  const listSites=v.action==='site-destination-list'&&keys(v,'action,channelId')&&isUuid(v.channelId);
+  const readSite=v.action==='site-destination-read'&&keys(v,'action,channelId,siteId')&&isUuid(v.channelId)&&isUuid(v.siteId);
+  const saveSite=v.action==='site-destination-save'&&keys(v,'action,bindIntent,channelId,expectedRevision,siteId')&&isUuid(v.channelId)&&isUuid(v.siteId)&&revisionOk(v.expectedRevision)&&typeof v.bindIntent==='boolean';
+  if(listSites||readSite||saveSite){
+   if(typeof db.siteBinding!=='function')throw new GroupError(503);
+   const actor=await actorFor(auth,opts),d=await db.siteBinding(actor,v.channelId,listSites?null:v.siteId,listSites?'list':readSite?'read':'save',saveSite?v.expectedRevision:null,saveSite?v.bindIntent:null);
+   if(await actorFor(auth,opts)!==actor)throw new GroupError(403);
+   if(d?.ok!==true||d.channelId!==v.channelId||d.intakeEnabled!==false||typeof d.channelIntent!=='boolean')throw new GroupError(503);
+   if(listSites){
+    if(!Array.isArray(d.sites)||d.sites.length>100||d.sites.some(s=>!isUuid(s?.id)||!safeTitle(s.title))||new Set(d.sites.map(s=>s.id)).size!==d.sites.length)throw new GroupError(503);
+    return jsonResponse(200,{ok:true,channelId:d.channelId,channelIntent:d.channelIntent,intakeEnabled:false,sites:d.sites.map(({id,title})=>({id,title}))});
+   }
+   if(d.siteId!==v.siteId||!safeTitle(d.siteTitle)||!revisionOk(d.revision)||typeof d.bindIntent!=='boolean'||(!d.revision&&d.bindIntent))throw new GroupError(503);
+   return jsonResponse(200,{ok:true,channelId:d.channelId,siteId:d.siteId,siteTitle:d.siteTitle,revision:d.revision,bindIntent:d.bindIntent,channelIntent:d.channelIntent,intakeEnabled:false});
+  }
   if(!overview&&!submit&&!transition)throw new GroupError(400);
   const info=await scope(auth,opts),{actor,channels,videos}=info;
   const channel=id=>channels.find(c=>c.id===id),video=id=>videos.find(c=>c.id===id);
diff --git a/dist/server/supabase-private-review018.mjs b/dist/server/supabase-private-review018.mjs
index ccd53c7..19cc827 100644
--- a/dist/server/supabase-private-review018.mjs
+++ b/dist/server/supabase-private-review018.mjs
@@ -23,7 +23,11 @@ export function reviewStore({actor,projectUrl,serviceKey,fetcher=fetch}){
   own(a);if(!['read','save'].includes(action)||action==='read'&&(expected!==null||accept!==null)||action==='save'&&(!revisionOk(expected)||typeof accept!=='boolean'))fail();
   return rest('rpc/sb_v11_review_destination_draft','POST',null,{p_owner:actor,p_channel:uid(channel),p_action:action,p_expected:expected,p_accept:accept},true);
  }
- return {destinationDraft,prepare(q){return {bind(...args){return {
+ async function siteBinding(a,channel,site,action,expected,bind){
+  own(a);if(!['list','read','save'].includes(action)||action==='list'&&site!==null||action!=='list'&&!isUuid(site)||action!=='save'&&(expected!==null||bind!==null)||action==='save'&&(!revisionOk(expected)||typeof bind!=='boolean'))fail();
+  return rest('rpc/sb_v11_review_site_binding','POST',null,{p_owner:actor,p_channel:uid(channel),p_site:site,p_action:action,p_expected:expected,p_bind:bind},true);
+ }
+ return {destinationDraft,siteBinding,prepare(q){return {bind(...args){return {
   async first(){if(args.length!==2)fail();own(args[0]);const field=q===base+' AND submit_request=?'?'submit_request':q===base+' AND id=?'?'id':null;if(!field)fail();const rows=await read({[field]:'eq.'+uid(args[1]),limit:'2'},1);return rows[0]??null;},
   async all(){if(q!==base+' ORDER BY id LIMIT 51'||args.length!==1)fail();own(args[0]);return {success:true,results:await read({order:'id.asc',limit:'51'},50)};},
   async run(){
diff --git a/supabase-migrations/20261225165307_sb_v11_review_site_bindings.sql b/supabase-migrations/20261225165307_sb_v11_review_site_bindings.sql
new file mode 100644
index 0000000..1a86b2e
--- /dev/null
+++ b/supabase-migrations/20261225165307_sb_v11_review_site_bindings.sql
@@ -0,0 +1,56 @@
+-- A channel's display or channel-level review preference is not site intake consent.
+-- This is private, reversible preparation only. Nothing here grants actual submission or reviewer access.
+create table public.sb_v11_review_site_bindings(
+ owner_id uuid not null references public.sb_profiles(id) on delete cascade,
+ site_id uuid not null references public.sb_site_pages(id) on delete cascade,
+ channel_id uuid not null references public.sb_channels(id) on delete cascade,
+ bind_intent boolean not null default false,
+ revision bigint not null check(revision>=1),
+ updated_at timestamptz not null default now(),
+ primary key(owner_id,site_id,channel_id)
+);
+alter table public.sb_v11_review_site_bindings enable row level security;
+revoke all on public.sb_v11_review_site_bindings from public,anon,authenticated,service_role;
+create function public.sb_v11_review_site_binding(p_owner uuid,p_channel uuid,p_site uuid,p_action text,p_expected bigint,p_bind boolean)
+returns jsonb language plpgsql security definer set search_path='' as $$
+declare channel_name text; site_name text; sites jsonb; prior public.sb_v11_review_site_bindings%rowtype; current_rev bigint; current_intent boolean; channel_intent boolean;
+begin
+ if p_owner is null or p_channel is null or p_action is null or p_action not in ('list','read','save') then raise exception 'Invalid draft request' using errcode='22023'; end if;
+ if not exists(select 1 from public.sb_profiles p where p.id=p_owner and p.account_status='active' and (p.role='admin' or p.admin_level='owner')) then raise exception 'Denied' using errcode='42501'; end if;
+ if p_action='save' then
+  if p_site is null or p_expected is null or p_expected<0 or p_expected>=9007199254740991 or p_bind is null then raise exception 'Invalid draft request' using errcode='22023'; end if;
+  select c.name into channel_name from public.sb_channels c where c.id=p_channel and c.owner_id=p_owner for update;
+ else
+  if p_expected is not null or p_bind is not null or (p_action='list' and p_site is not null) or (p_action='read' and p_site is null) then raise exception 'Invalid draft request' using errcode='22023'; end if;
+  select c.name into channel_name from public.sb_channels c where c.id=p_channel and c.owner_id=p_owner;
+ end if;
+ if not found or channel_name is null or char_length(channel_name) not between 1 and 200 or channel_name~'[[:cntrl:]]' then raise exception 'Denied' using errcode='42501'; end if;
+ select coalesce((select d.accept_private_intent from public.sb_v11_review_destination_drafts d where d.owner_id=p_owner and d.channel_id=p_channel),false) into channel_intent;
+ if p_action='list' then
+  select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('id',x.id,'title',x.name) order by x.name,x.id),'[]'::jsonb) into sites from
+   (select s.id,coalesce(nullif(pg_catalog.btrim(s.settings_json#>>'{design,title}'),''),nullif(pg_catalog.btrim(s.title),''),'Private website') name
+    from public.sb_site_pages s where s.owner_id=p_owner and s.page_type='v11_account_draft' and s.status='draft' and pg_catalog.jsonb_typeof(s.settings_json)='object' order by s.id limit 101) x;
+  if pg_catalog.jsonb_array_length(sites)>100 or exists(select 1 from pg_catalog.jsonb_array_elements(sites) x where char_length(x->>'title') not between 1 and 200 or (x->>'title')~'[[:cntrl:]]') then raise exception 'Invalid saved site' using errcode='22023'; end if;
+  return pg_catalog.jsonb_build_object('ok',true,'channelId',p_channel,'sites',sites,'channelIntent',channel_intent,'intakeEnabled',false);
+ end if;
+ if p_action='save' then
+  select coalesce(nullif(pg_catalog.btrim(s.settings_json#>>'{design,title}'),''),nullif(pg_catalog.btrim(s.title),''),'Private website') into site_name from public.sb_site_pages s where s.id=p_site and s.owner_id=p_owner and s.page_type='v11_account_draft' and s.status='draft' and pg_catalog.jsonb_typeof(s.settings_json)='object' for update;
+ else
+  select coalesce(nullif(pg_catalog.btrim(s.settings_json#>>'{design,title}'),''),nullif(pg_catalog.btrim(s.title),''),'Private website') into site_name from public.sb_site_pages s where s.id=p_site and s.owner_id=p_owner and s.page_type='v11_account_draft' and s.status='draft' and pg_catalog.jsonb_typeof(s.settings_json)='object';
+ end if;
+ if not found or site_name is null or char_length(site_name) not between 1 and 200 or site_name~'[[:cntrl:]]' then raise exception 'Denied' using errcode='42501'; end if;
+ select b.* into prior from public.sb_v11_review_site_bindings b where b.owner_id=p_owner and b.site_id=p_site and b.channel_id=p_channel;
+ current_rev:=coalesce(prior.revision,0);current_intent:=coalesce(prior.bind_intent,false);
+ if p_action='save' then
+  if p_expected<>current_rev and not(p_expected+1=current_rev and p_bind=current_intent) then raise exception 'Stale draft' using errcode='23505'; end if;
+  if p_bind<>current_intent then
+   insert into public.sb_v11_review_site_bindings(owner_id,site_id,channel_id,bind_intent,revision) values(p_owner,p_site,p_channel,p_bind,current_rev+1)
+    on conflict(owner_id,site_id,channel_id) do update set bind_intent=excluded.bind_intent,revision=excluded.revision,updated_at=pg_catalog.now();
+   current_rev:=current_rev+1;current_intent:=p_bind;
+  end if;
+ end if;
+ return pg_catalog.jsonb_build_object('ok',true,'channelId',p_channel,'siteId',p_site,'siteTitle',site_name,'revision',current_rev,'bindIntent',current_intent,'channelIntent',channel_intent,'intakeEnabled',false);
+end;
+$$;
+revoke all on function public.sb_v11_review_site_binding(uuid,uuid,uuid,text,bigint,boolean) from public,anon,authenticated,service_role;
+grant execute on function public.sb_v11_review_site_binding(uuid,uuid,uuid,text,bigint,boolean) to service_role;
diff --git a/tests/supabase-private-review018.test.mjs b/tests/supabase-private-review018.test.mjs
index d76283e..6f4dec3 100644
--- a/tests/supabase-private-review018.test.mjs
+++ b/tests/supabase-private-review018.test.mjs
@@ -98,3 +98,27 @@ test('destination draft endpoint uses exact authenticated owner/channel, separat
  x=await ok(await send({action:'destination-save',channelId:channel,acceptIntent:false,expectedRevision:1}));assert.equal(x.acceptIntent,false);assert.equal(x.revision,2);
  deny=true;assert.equal((await send({action:'destination-read',channelId:channel})).status,403);
 });
+
+test('website binding routes preserve exact owner, channel, site and revision; never enable actual intake',async()=>{
+ const sa=uid('1'),sb=uid('2');let bind=false,rev=0,calls=0;
+ const fetcher=async(raw,o)=>{const p=new URL(raw).pathname,actor=o.headers.authorization==='Bearer a.b.c'?a:b;
+  if(p==='/auth/v1/user')return Response.json({id:actor,is_anonymous:false});if(p.endsWith('sb_is_owner'))return Response.json(true);if(p.endsWith('/sb_profiles'))return Response.json([{id:actor,account_status:'active'}]);
+  assert.ok(p.endsWith('/sb_v11_review_site_binding'));assert.equal(o.headers.authorization,'Bearer '+serviceKey);calls++;
+  const v=JSON.parse(o.body);if(v.p_owner!==a||v.p_channel!==channel)return Response.json({}, {status:403});
+  if(v.p_action==='list')return Response.json({ok:true,channelId:channel,channelIntent:true,intakeEnabled:false,sites:[{id:sa,title:'Site A'},{id:sb,title:'Site B'}]});
+  if(![sa,sb].includes(v.p_site))return Response.json({}, {status:403});
+  if(v.p_action==='save'){assert.equal(v.p_site,sa);if(v.p_expected!==rev)return Response.json({}, {status:409});if(bind!==v.p_bind){bind=v.p_bind;rev++;}}
+  return Response.json({ok:true,channelId:channel,siteId:v.p_site,siteTitle:v.p_site===sa?'Site A':'Site B',revision:v.p_site===sa?rev:0,bindIntent:v.p_site===sa?bind:false,channelIntent:true,intakeEnabled:false});
+ };
+ const handler=makePrivateReviewEdgeHandler({projectUrl,publishableKey,serviceKey,fetcher});
+ const send=(value,auth='Bearer a.b.c')=>handler(new Request(projectUrl+'/functions/v1/'+privateReviewEdgeName,{method:'POST',headers:{origin,authorization:auth,'content-type':'application/json'},body:JSON.stringify(value)}));
+ assert.equal((await send({action:'site-destination-list',channelId:channel},'')).status,401);assert.equal(calls,0);
+ assert.equal((await send({action:'site-destination-list',channelId:channel},'Bearer d.e.f')).status,403);
+ assert.deepEqual((await ok(await send({action:'site-destination-list',channelId:channel}))).sites,[{id:sa,title:'Site A'},{id:sb,title:'Site B'}]);
+ assert.equal((await send({action:'site-destination-save',channelId:channel,siteId:sa,expectedRevision:0,bindIntent:true,intakeEnabled:true})).status,400);
+ let d=await ok(await send({action:'site-destination-save',channelId:channel,siteId:sa,expectedRevision:0,bindIntent:true}));assert.equal(d.bindIntent,true);assert.equal(d.intakeEnabled,false);
+ assert.equal((await ok(await send({action:'site-destination-read',channelId:channel,siteId:sb}))).bindIntent,false);
+ assert.equal((await send({action:'site-destination-read',channelId:channel,siteId:otherChannel})).status,403);
+ assert.equal((await send({action:'site-destination-save',channelId:channel,siteId:sa,expectedRevision:0,bindIntent:false})).status,409);
+ d=await ok(await send({action:'site-destination-save',channelId:channel,siteId:sa,expectedRevision:1,bindIntent:false}));assert.equal(d.bindIntent,false);assert.equal(d.intakeEnabled,false);
+});

```
