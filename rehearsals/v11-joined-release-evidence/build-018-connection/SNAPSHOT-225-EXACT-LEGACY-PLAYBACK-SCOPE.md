# Snapshot 225: exact saved legacy group playback scope

Original database read-only migration `20261225161715_sb_v11_read_saved_media_scope`, service-only execution validated, fictional unknown scope returns null. Edge `sb-v11-studio-account` v10 exact file comparison and unsigned 401, v9 prior. SHA `5c6f2162e6d6bfa12aba0844dd117e68dfadb0de5ec7e5ca0a009aae359d3df4`. 220 worker checks, 45 HTML routes byte-identical, 33 unsigned API denials. Fictional PGlite exact 223 schema plus new SQL: complete owned video, playlist, channel, collection order; wrong owner, stale revision, wrong page/block, foreign linked member returns null; isolated unrelated block remains; same-revision reorder differs, 5 prior candidates unchanged. Edge mock verifies exact snapshot and before/after order, rejects filtered browse and missing instead of partial queue, with no provider checks until first scope valid. No real account/film writes. Hosted actual signed-in playback not retested. Private preview snapshot 225 source `9ba164042d1b1ba72d561ab2f04d0520a4d420e3`, rollback UI 224. Keep the added safe RPC if switching UI rollback; prior edge v9 prepared separately, rollback only if genuine regression.

```diff
diff --git a/dist/server/private-studio-sites018.mjs b/dist/server/private-studio-sites018.mjs
index 18bab09..bda7ab0 100644
--- a/dist/server/private-studio-sites018.mjs
+++ b/dist/server/private-studio-sites018.mjs
@@ -92,10 +92,21 @@ export async function studioSitesRequest(request,db,opts){
    const media=await resolveStudioMedia(auth,opts,blocks);
    const typed=v.blockId!==null&&blocks.length===1&&draftMediaKinds.includes(blocks[0].type);
    if(typed&&media.length!==1)throw new GroupError(404);
+   // Hosted store checks the exact unfiltered membership for the saved page/block.
+   // Existing browse results are a display projection, not authority to shorten a queue.
+   let scope=null;
+   if(!typed&&typeof db.readLegacyScope==='function'){
+    scope=await db.readLegacyScope(actor,before.siteId,before.revision,v.pageId,v.blockId);
+    const kinds={video:'video',playlist:'playlist',channel:'existing-channel',collection:'existing-collection'};
+    if(scope?.version!==1||!Array.isArray(scope.groups)||scope.groups.length!==blocks.length||media.length!==blocks.length||scope.groups.some((g,i)=>{
+     const b=blocks[i],m=media[i];return g?.pageId!==v.pageId||g.blockId!==b.id||g.groupId!==b.sourceId||g.kind!==kinds[b.type]||m.blockId!==b.id||m.id!==b.sourceId||m.title!==g.name||!Array.isArray(g.titles)||g.titles.length!==m.items.length||g.titles.some((t,j)=>t?.titleId!==m.items[j].id||t.title!==m.items[j].title||t.privateUpload!==false);
+    }))throw new GroupError(409);
+   }
    const result=typed?await checkTypedStudioPlayback(auth,opts,media[0]):await checkStudioPlayback(auth,opts,media);
    // Group membership is versioned separately from the website; reject an order
    // or current eligibility change even if the saved page revision stayed put.
    if(typed&&JSON.stringify(await resolveStudioMedia(auth,opts,blocks))!==JSON.stringify(media))throw new GroupError(409);
+   if(scope&&!equal(scope,await db.readLegacyScope(actor,before.siteId,before.revision,v.pageId,v.blockId)))throw new GroupError(409);
    const after=await load();
    if(await actorFor(auth,opts)!==actor)throw new GroupError(403);
    if(after.siteId!==before.siteId||after.revision!==before.revision)throw new GroupError(409);
diff --git a/dist/server/supabase-studio-store018.mjs b/dist/server/supabase-studio-store018.mjs
index 127823e..31472da 100644
--- a/dist/server/supabase-studio-store018.mjs
+++ b/dist/server/supabase-studio-store018.mjs
@@ -59,5 +59,9 @@ export function makeSupabaseStudioStore({actor,projectUrl,serviceKey,fetcher=fet
    }
   })};
  }
- return {prepare};
+ // A current saved placement, not an arbitrary group ID from the client.
+ async function readLegacyScope(a,site,revision,page,block){
+  owner(a);return rest('rpc/sb_v11_read_saved_media_scope','POST',{}, {p_owner:actor,p_site:uid(site),p_revision:rev(revision),p_page:uid(page),p_block:block===null?null:uid(block)});
+ }
+ return {prepare,readLegacyScope};
 }
diff --git a/supabase-migrations/20261225161715_sb_v11_read_saved_media_scope.sql b/supabase-migrations/20261225161715_sb_v11_read_saved_media_scope.sql
new file mode 100644
index 0000000..42462bd
--- /dev/null
+++ b/supabase-migrations/20261225161715_sb_v11_read_saved_media_scope.sql
@@ -0,0 +1,21 @@
+-- Service-only read of the exact saved legacy media placement. No writes or signing.
+create function public.sb_v11_read_saved_media_scope(p_owner uuid,p_site uuid,p_revision bigint,p_page uuid,p_block uuid)
+returns jsonb language plpgsql stable security definer set search_path='' as $$
+declare draft jsonb; page jsonb; blocks jsonb; manifest jsonb;
+begin
+ if p_owner is null or p_site is null or p_page is null or p_revision is null or p_revision<1 then return null; end if;
+ select s.settings_json into draft from public.sb_site_pages s where s.id=p_site and s.owner_id=p_owner and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||p_owner::text and s.v11_revision=p_revision;
+ if not found or pg_catalog.jsonb_typeof(draft->'pages') is distinct from 'array' then return null; end if;
+ if (select count(*) from pg_catalog.jsonb_array_elements(draft->'pages') x where x->>'id'=p_page::text)<>1 then return null; end if;
+ select x into page from pg_catalog.jsonb_array_elements(draft->'pages') x where x->>'id'=p_page::text;
+ if page->>'mode' is distinct from 'video' or pg_catalog.jsonb_typeof(page->'blocks') is distinct from 'array' then return null; end if;
+ select coalesce(pg_catalog.jsonb_agg(x order by ord),'[]'::jsonb) into blocks from pg_catalog.jsonb_array_elements(page->'blocks') with ordinality t(x,ord)
+ where x->>'type' in ('video','playlist','channel','collection') and (p_block is null or x->>'id'=p_block::text);
+ if pg_catalog.jsonb_array_length(blocks)=0 or (p_block is not null and pg_catalog.jsonb_array_length(blocks)<>1) then return null; end if;
+ manifest:=sb_v11_group_guard.build_release_manifest(p_owner,pg_catalog.jsonb_build_object('pages',pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('id',p_page,'mode','video','blocks',blocks))));
+ if manifest is null or pg_catalog.jsonb_array_length(manifest->'groups')<>pg_catalog.jsonb_array_length(blocks) then return null; end if;
+ return manifest;
+end;
+$$;
+revoke all on function public.sb_v11_read_saved_media_scope(uuid,uuid,bigint,uuid,uuid) from public,anon,authenticated;
+grant execute on function public.sb_v11_read_saved_media_scope(uuid,uuid,bigint,uuid,uuid) to service_role;
diff --git a/tests/supabase-studio-store018.test.mjs b/tests/supabase-studio-store018.test.mjs
index 942c91a..cd04c3a 100644
--- a/tests/supabase-studio-store018.test.mjs
+++ b/tests/supabase-studio-store018.test.mjs
@@ -142,3 +142,31 @@ test('real account adapter saves page SEO in existing revisioned settings JSON w
  assert.equal(result.revision,2);assert.deepEqual(sites.get(a).settings_json.pages[0].seo,seo);
  assert.equal(sites.get(a).status,'draft');assert.deepEqual((await ok(await send({action:'read'}))).state.pages[0].seo,seo);
 });
+
+test('hosted saved playback requires exact legacy membership before metadata and rejects a same-revision reorder afterwards',async()=>{
+ const site='11111111-2222-4111-8111-111111111111',page='22222222-3333-4222-8222-222222222222',block='33333333-4444-4333-8333-333333333333',group='44444444-5555-4444-8444-444444444444',ids=['55555555-6666-4555-8555-555555555555','66666666-7777-4666-8666-666666666666'];
+ const movies=ids.map((id,i)=>({id,title:'Fixture '+i})),state={forms:[],pages:[{id:page,createdByRequest:requestId,title:'Saved page',mode:'video',placed:[],blocks:[{id:block,type:'playlist',sourceId:group}]}]};
+ const good={version:1,groups:[{pageId:page,blockId:block,groupId:group,kind:'playlist',name:'List',titles:movies.map(m=>({titleId:m.id,title:m.title,privateUpload:false,audienceIntent:null}))}]};
+ let mode='match',reads=0,checks=0;const fetcher=async(raw,o)=>{
+  const u=new URL(raw),v=o.body?JSON.parse(o.body):null;
+  if(u.pathname==='/auth/v1/user')return Response.json({id:a,is_anonymous:false});
+  if(u.pathname.endsWith('/sb_is_owner'))return Response.json(true);
+  if(u.pathname.endsWith('/sb_profiles'))return Response.json([{id:a,account_status:'active'}]);
+  if(u.pathname.endsWith('/sb_site_pages'))return Response.json([{id:site,v11_revision:2,settings_json:state}]);
+  if(u.pathname.endsWith('/sb_v11_read_saved_media_scope')){
+   assert.equal(o.headers.apikey,serviceKey);assert.deepEqual(v,{p_owner:a,p_site:site,p_revision:2,p_page:page,p_block:block});reads++;
+   if(mode==='missing')return Response.json(null);
+   if(mode==='filtered')return Response.json({...good,groups:[{...good.groups[0],titles:[...good.groups[0].titles,{titleId:rid,title:'Missing title',privateUpload:false,audienceIntent:null}]}]});
+   if(mode==='changed'&&reads===2)return Response.json({...good,groups:[{...good.groups[0],titles:[...good.groups[0].titles].reverse()}]});
+   return Response.json(good);
+  }
+  if(u.pathname.endsWith('/sb-v11-browse-read'))return Response.json({ok:true,movies,...(u.searchParams.get('scope')==='playlists'?{playlists:[{id:group,name:'List',own:true,items:ids}]}:{})});
+  if(u.pathname.endsWith('/sb-v11-library-read'))return Response.json({ok:true,items:movies,next:null});
+  if(u.pathname.endsWith('/sb-v11-title-playback')){assert.equal(v.action,'info');checks++;return Response.json({ok:true,id:v.id,title:movies.find(x=>x.id===v.id).title,rehearsal:false,duration:60});}
+  throw Error('unexpected network');
+ };
+ const handler=makeStudioEdgeHandler({projectUrl,publishableKey,serviceKey,fetcher});
+ const send=()=>handler(new Request(projectUrl+'/functions/v1/'+studioEdgeName,{method:'POST',headers:{origin,authorization:'Bearer a.b.c','content-type':'application/json'},body:JSON.stringify({action:'playback-check',pageId:page,blockId:block,revision:2})}));
+ let r=await send();assert.equal(r.status,200);assert.deepEqual((await r.json()).queue,movies);assert.equal(reads,2);assert.equal(checks,2);
+ for(const m of ['missing','filtered','changed']){mode=m;reads=checks=0;r=await send();assert.equal(r.status,409);assert.deepEqual(await r.json(),{ok:false});assert.equal(checks,m==='changed'?2:0);}
+});

```
