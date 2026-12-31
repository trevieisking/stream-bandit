import pg from '../../shared-group-native-races-20261226/node_modules/pg/lib/index.js';
import {readFile} from 'node:fs/promises';import assert from 'node:assert/strict';
const client=new pg.Client({host:'127.0.0.1',port:55441,user:'buddy_fixture',database:'postgres',password:(await readFile(new URL('./fixture-pw',import.meta.url),'utf8')).trim()});await client.connect();const db={exec:s=>client.query(s),query:(s,p)=>client.query(s,p),close:()=>client.end()};
const version=(await client.query('select version(),inet_server_addr()::text as address')).rows[0];assert.match(version.version,/PostgreSQL 16\.16/);assert.equal(version.address,'127.0.0.1/32');
const u=n=>n.repeat(8)+'-'+n.repeat(4)+'-4111-8111-'+n.repeat(12),a=u('1'),b=u('2'),site=u('3'),p=u('4'),block=u('5'),g=u('6'),v1=u('7'),v2=u('8'),v3=u('9'),old=u('a'),first=u('b'),second=u('c'),third=u('d'),fourth=u('e'),fifth=u('f');
const base={design:{},forms:[],pages:[{id:p,mode:'video',blocks:[]}]},typed={...base,pages:[{id:p,mode:'video',blocks:[{id:block,type:'draft-channel',sourceId:g}]}]};
await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.actor',true),'')::uuid$$;
create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',coalesce(nullif(current_setting('test.anonymous',true),''),'false')::boolean)$$;
grant usage on schema auth to authenticated,anon,service_role;
create table public.sb_profiles(id uuid primary key,account_status text,owner boolean,role text,admin_level text);
create function public.sb_is_owner() returns boolean language sql stable as $$select coalesce((select owner from public.sb_profiles where id=auth.uid()),false)$$;
create table public.sb_movies(id uuid primary key,owner_id uuid,status text,title text,year text,source_type text,tags text[],v11_visibility_intent text);
create table public.sb_site_pages(id uuid primary key,owner_id uuid,page_type text,status text,slug text,settings_json jsonb,v11_revision bigint);
create table public.sb_v11_release_candidates(id uuid primary key,owner_id uuid not null,site_id uuid not null,revision bigint not null,snapshot jsonb not null,created_at timestamptz default now(),unique(owner_id,site_id,revision));
insert into public.sb_profiles values('${a}','active',true,'admin','owner'),('${b}','active',true,'admin','owner');
grant select on public.sb_profiles,public.sb_movies to authenticated;
insert into sb_site_pages values('${site}','${a}','v11_account_draft','draft','v11-account-draft-${a}','${JSON.stringify(base)}',1);
insert into sb_v11_release_candidates(id,owner_id,site_id,revision,snapshot) values('${old}','${a}','${site}',1,'${JSON.stringify(base)}');
insert into sb_movies values('${v1}','${a}','published','A','2026','mux','{}',null),('${v2}','${a}','draft','B','2026','mux',array['__sb_v11_owner_upload_v1'],null),('${v3}','${a}','published','C','2026','mux','{}',null);`);
const load=async p=>db.exec(await readFile(new URL(p,import.meta.url),'utf8'));
await load('../typed-player220/base219/supabase-migrations/20261224133058_sb_v11_creator_groups.sql');
await load('../typed-player220/base219/supabase-migrations/20261224135125_sb_v11_creator_group_titles.sql');
await load('../groups215/studio-group-dependencies.sql');
await load('../release218/release-group-order-hold.sql');
await load('../typed-player220/base219/supabase-migrations/20261223230114_sb_v11_check_release_candidate.sql');
await load('../release-manifest220/manifest.sql');
await load('../release-capture221/capture.sql');
const q=async(s,p=[])=>(await db.query(s,p)).rows;
const cap=async(id,rev,owner=a)=>{await db.exec('set role service_role');try{return (await q('select public.sb_v11_capture_release_candidate($1,$2,$3,$4) n',[owner,site,rev,id]))[0].n;}finally{await db.exec('reset role');}};
const inspect=async(id,owner=a)=>{await db.exec('set role service_role');try{return (await q('select public.sb_v11_check_release_candidate($1,$2,$3) evidence',[owner,site,id]))[0].evidence;}finally{await db.exec('reset role');}};
const get=async(id)=>(await q('select snapshot,group_manifest,group_manifest_key from sb_v11_release_candidates where id=$1',[id]))[0];
const count=async()=>Number((await q('select count(*) n from sb_v11_release_candidates'))[0].n);
await db.exec(`create table public.sb_playlists(id uuid primary key,owner_id uuid,name text not null,description text,is_public boolean not null);create table public.sb_playlist_movies(playlist_id uuid references public.sb_playlists, movie_id uuid references public.sb_movies,sort_order integer not null,unique(playlist_id,movie_id));
alter table public.sb_movies add column channel_id uuid,add column created_at timestamptz not null default now();create table public.sb_channels(id uuid primary key,owner_id uuid,name text not null,is_official boolean not null);create table public.sb_collections(id uuid primary key,created_by uuid,name text not null);create table public.sb_collection_movies(collection_id uuid references public.sb_collections,movie_id uuid references public.sb_movies,sort_order int not null,unique(collection_id,movie_id));
grant select,update on public.sb_playlists to authenticated;alter table public.sb_playlists enable row level security;create policy own on public.sb_playlists for all using(owner_id=auth.uid()) with check(owner_id=auth.uid());`);
await load('../legacy-manifest222/extend.sql');await load('../legacy-groups223/extend.sql');

await db.exec("alter table public.sb_movies add column video_url text,add column mux_playback_url text,add column duration_seconds numeric not null default 5");
await q('update sb_movies set video_url=$1,mux_playback_url=$1 where id=$2',['https://stream.mux.com/fictional-B.m3u8',v2]);
const legacy='10101010-1010-4111-8111-101010101010',draftId='20202020-2020-4111-8111-202020202020',block2='30303030-3030-4111-8111-303030303030',foreignSite='40404040-4040-4111-8111-404040404040',fakeCandidate='50505050-5050-4111-8111-505050505050';
await q('insert into sb_playlists values($1,$2,$3,$4,false)',[legacy,a,'Series','']);await q('insert into sb_playlist_movies values($1,$2,0),($1,$3,1)',[legacy,v3,v1]);
const legacyDoc={...base,pages:[{id:p,mode:'video',blocks:[{id:block,type:'playlist',sourceId:legacy}]}]};
await q('update sb_site_pages set settings_json=$1,v11_revision=2 where id=$2',[JSON.stringify(legacyDoc),site]);assert.equal(await cap(first,2),1);const legacyFrozen=await get(first);assert.deepEqual(legacyFrozen.group_manifest.groups[0].titles.map(x=>x.titleId),[v3,v1]);

const before=await q("select pg_get_functiondef('sb_v11_group_guard.build_release_manifest(uuid,jsonb)'::regprocedure) manifest,pg_get_functiondef('public.sb_v11_capture_release_candidate(uuid,uuid,bigint,uuid)'::regprocedure) capture,pg_get_constraintdef((select oid from pg_constraint where conname='sb_v11_release_manifest_shape_v3')) shape");

await load('../private-playlist-core246/core-migration.sql');await load('../studio-playlist-placement248/placement-migration.sql');
assert.deepEqual(await get(first),legacyFrozen);assert.equal((await inspect(first)).comparison,'matches');
const rpc=async(owner,fn,args)=>{await db.exec('set role authenticated');try{await q("select set_config('test.actor',$1,false)",[owner]);return (await q('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') r',args))[0].r;}finally{await db.exec('reset role');}};
const copied=await rpc(a,'sb_v11_private_playlist_draft',['start',legacy,draftId,0,'{'+[v3,v1].join(',')+'}',null]);assert.deepEqual(copied.ordered,[v3,v1]);
const fresh='71717171-7171-4171-8171-717171717171',episode='72727272-7272-4272-8272-727272727272',otherPage='74747474-7474-4474-8474-747474747474',otherBlock='73737373-7373-4373-8373-737373737373',copy2='75757575-7575-4575-8575-757575757575';
await q("insert into public.sb_movies(id,owner_id,status,title,year,source_type,tags,v11_visibility_intent,video_url,mux_playback_url) values($1,$2,'draft','First episode','2026','mux',array['__sb_v11_owner_upload_v1'],'private','https://stream.mux.com/fictional-episode.m3u8','https://stream.mux.com/fictional-episode.m3u8')",[episode,a]);
assert.equal((await rpc(a,'sb_v11_standalone_playlist_draft',['create',fresh,'Fresh private',null,null])).revision,1);
await rpc(a,'sb_v11_private_upload_playlist_append',['append',episode,fresh,1,'Fresh private']);
const choice=await rpc(a,'sb_v11_private_playlist_studio_metadata',[null]);assert.equal(choice.choices.length,2);
assert.deepEqual((await rpc(b,'sb_v11_private_playlist_studio_metadata',[null])).choices,[]);
const oldRef={id:block,type:'draft-playlist',sourceId:draftId},newRef={id:otherBlock,type:'draft-playlist',sourceId:fresh};
const two={...base,pages:[{id:p,mode:'video',blocks:[oldRef]},{id:otherPage,mode:'video',blocks:[newRef]}]};
const put=async(doc,rev)=>q('update sb_site_pages set settings_json=$1,v11_revision=$2 where id=$3',[JSON.stringify(doc),rev,site]);
const reg=async()=> (await q("select draft_id from public.sb_v11_private_playlist_placements where scope='draft' and owner_id=$1 and reference_id=$2 order by draft_id",[a,site])).map(x=>x.draft_id);
const scope=async(owner=a,siteId=site,rev=3,page=p,blockId=block)=>{await db.exec('set role service_role');try{return (await q('select public.sb_v11_read_saved_mixed_playlist($1,$2,$3,$4,$5) r',[owner,siteId,rev,page,blockId]))[0].r;}finally{await db.exec('reset role');}};
await assert.rejects(put({...two,pages:[{id:p,mode:'video',blocks:[{...oldRef,sourceId:legacy}]}]},3));
await assert.rejects(put({...two,pages:[{id:p,mode:'website',blocks:[oldRef]}]},3));
await assert.rejects(put({...two,pages:[{id:p,mode:'video',blocks:[oldRef,{...oldRef,id:otherBlock}]}]},3));
await put(two,3);assert.deepEqual(await reg(),[draftId,fresh].sort());
assert.deepEqual((await scope()).snapshot.titles.map(x=>x.titleId),[v3,v1]);assert.deepEqual((await scope(a,site,3,otherPage,otherBlock)).snapshot.titles.map(x=>x.titleId),[episode]);
assert.equal(await scope(b),null);assert.equal(await scope(a,site,2),null);assert.equal(await scope(a,site,3,p,otherBlock),null);
await assert.rejects(q('update sb_site_pages set status=$1 where id=$2',['published',site]));
await assert.rejects(q('update sb_site_pages set owner_id=$1 where id=$2',[b,site]));
// Existing old capture must not silently omit the new block: native barrier rejects direct mixed insert.
await assert.rejects(q('insert into sb_v11_release_candidates(id,owner_id,site_id,revision,snapshot,group_manifest,group_manifest_key) values($1,$2,$3,3,$4::jsonb,$5::jsonb,$6)',[fakeCandidate,a,site,JSON.stringify(two),JSON.stringify(legacyFrozen.group_manifest),legacyFrozen.group_manifest_key]));
let rejected=false;try{rejected=(await cap(second,3))===0;}catch{rejected=true;}assert.equal(rejected,true);

assert.deepEqual(await get(first),legacyFrozen);await load('../mixed-playlist-release249/capture-migration.sql');await load('../mixed-playlist-release249/native-discard-fixture.sql');
await load('../mixed-playlist-release249/base/supabase-migrations/20261225185426_sb_v11_frozen_release_labels.sql');await load('../mixed-playlist-release249/base/supabase-migrations/20261225191312_sb_v11_frozen_release_audience.sql');await load('../mixed-playlist-release249/base/supabase-migrations/20261225192428_sb_v11_video_rights_declarations.sql');await load('../mixed-playlist-release249/base/supabase-migrations/20261225193213_sb_v11_release_declaration_status.sql');
assert.deepEqual(await get(first),legacyFrozen);
await load('./held-playlist-impact.sql');
const meta=JSON.parse(await readFile(new URL('./hosted-meta.json',import.meta.url),'utf8'));
const body=s=>s.slice(s.indexOf('$function$')+10,s.lastIndexOf('$function$')).trim();
for(const m of meta.functions){
 const got=(await q("select pg_get_functiondef(oid) body,has_function_privilege('authenticated',oid,'execute') auth,has_function_privilege('anon',oid,'execute') anon,has_function_privilege('service_role',oid,'execute') service from pg_proc where proname=$1 and pronamespace='public'::regnamespace",[m.name]))[0];
 assert.equal(body(got.body),body(m.body),m.name+' exact body');for(const role of ['auth','anon','service'])assert.equal(got[role],m[role]);
}
let impactChecks=0;const impactCheck=async(name,fn)=>{await fn();console.log('PASS '+name);impactChecks++;};
const impact=(owner,id,rev)=>rpc(owner,'sb_v11_own_private_playlist_impact',[id,rev]);
const expectImpact=(draftId,revision,isCopy,titleLinks,draftWebsites,savedReleaseCopies)=>({draftId,revision,isCopy,titleLinks,draftWebsites,savedReleaseCopies});
await impactCheck('Deployed choices/discard/standalone bodies and grants match replay; exact new definer stable, protected tables unchanged',async()=>{
 const f=(await q("select prosecdef,provolatile,proconfig,has_function_privilege('anon',oid,'execute') anon,has_function_privilege('authenticated',oid,'execute') auth,has_function_privilege('service_role',oid,'execute') service from pg_proc where oid='public.sb_v11_own_private_playlist_impact(uuid,bigint)'::regprocedure"))[0];
 assert.equal(f.prosecdef,true);assert.equal(f.provolatile,'s');assert.deepEqual(f.proconfig,['search_path=""']);assert.equal(f.anon,false);assert.equal(f.auth,true);assert.equal(f.service,false);for(const t of meta.tables){const got=(await q("select relrowsecurity rls,has_table_privilege('authenticated',oid,'select') auth,has_table_privilege('anon',oid,'select') anon,has_table_privilege('service_role',oid,'select') service from pg_class where oid=$1::regclass",['public.'+t.name]))[0];assert.deepEqual(got,{rls:t.rls,auth:t.authSelect,anon:t.anonSelect,service:t.serviceSelect});}
});
const releaseRefs=async(id)=>(await q("select draft_id from public.sb_v11_private_playlist_placements where scope='release' and reference_id=$1 and owner_id=$2 order by draft_id",[id,a])).map(x=>x.draft_id);
assert.equal(await cap(second,3),1);const frozen=await get(second);assert.deepEqual(frozen.group_manifest.groups.map(g=>[g.kind,g.groupId,g.titles.map(t=>t.titleId)]),[['private-playlist',draftId,[v3,v1]],['private-playlist',fresh,[episode]]]);
assert.deepEqual(await releaseRefs(second),[draftId,fresh].sort());assert.equal(await cap(third,3),1);assert.equal(await get(third),undefined);assert.deepEqual(await get(second),frozen);
assert.equal(await cap(fourth,3,b),0);await assert.rejects(q('update sb_v11_release_candidates set group_manifest=$1 where id=$2',[JSON.stringify(legacyFrozen.group_manifest),second]));
await assert.rejects(q('insert into sb_v11_release_candidates(id,owner_id,site_id,revision,snapshot,group_manifest,group_manifest_key) values($1,$2,$3,3,$4::jsonb,$5::jsonb,$6)',[fakeCandidate,a,site,JSON.stringify(two),JSON.stringify(legacyFrozen.group_manifest),legacyFrozen.group_manifest_key]));
assert.equal((await inspect(second)).comparison,'matches');
const copyFunctions=JSON.parse(await readFile(new URL('./hosted-copy-functions.json',import.meta.url),'utf8'));
for(const m of copyFunctions){
 const got=(await q("select pg_get_functiondef(p.oid) body,prosecdef,provolatile,proconfig,has_function_privilege('authenticated',p.oid,'execute') auth,has_function_privilege('anon',p.oid,'execute') anon,has_function_privilege('service_role',p.oid,'execute') svc from pg_proc p join pg_namespace n on n.oid=p.pronamespace where p.proname=$1 and n.nspname=$2",[m.proname,m.nspname]))[0];
 assert.equal(body(got.body),body(m.body),m.proname+' exact hosted body matches fixture');assert.equal(got.auth,m.nspname==='public');assert.equal(got.anon,false);assert.equal(got.svc,false);assert.deepEqual(got.proconfig,['search_path=""']);
}
const parentBefore=(await q('select * from sb_playlists where id=$1',[legacy]))[0],copyBefore=(await q('select * from sb_v11_private_playlist_drafts where id=$1',[draftId]))[0];
await load('./held-copied-metadata.sql');
const details=(act,id=draftId,parent=legacy,rev=1,name='Series',order=[v3,v1],expectedDesc=null,newName=null,desc=null,owner=a)=>rpc(owner,'sb_v11_copied_playlist_details',[act,id,parent,rev,name,order,expectedDesc,newName,desc]);
const current=()=>q('select * from sb_v11_private_playlist_drafts where id=$1',[draftId]).then(x=>x[0]);
let n=0;const check=async(label,fn)=>{await fn();console.log('PASS '+label);n++};
await check('additive copy metadata keeps existing parent, draft order, prior manifest and name initially unchanged',async()=>{
 assert.deepEqual(await q('select * from sb_playlists where id=$1',[legacy]),[parentBefore]);const now=await current();assert.deepEqual(now,{...copyBefore,copy_name:null,copy_description:''});assert.equal((await details('read')).name,'Series');assert.deepEqual(await get(second),frozen);assert.equal((await inspect(second)).comparison,'matches');
});
await check('exact rename and description save updates copy only, with current selectors and frozen prior source mismatch',async()=>{
 const read=await details('read');assert.equal(read.parentName,'Series');const saved=await details('save',draftId,legacy,1,'Series',[v3,v1],'','Private Series','Private notes');
 assert.deepEqual(saved,{ok:true,draftId,legacyId:legacy,parentName:'Series',revision:2,name:'Private Series',description:'Private notes',ordered:[v3,v1],changed:true});
 assert.deepEqual(await q('select * from sb_playlists where id=$1',[legacy]),[parentBefore]);assert.deepEqual((await q('select movie_id from sb_playlist_movies where playlist_id=$1 order by sort_order',[legacy])).map(x=>x.movie_id),[v3,v1]);
 const list=await rpc(a,'sb_v11_private_playlist_draft_choices',[]);assert.equal(list.drafts.find(x=>x.id===draftId).name,'Private Series');assert.equal(list.parents.find(x=>x.id===legacy).name,'Series');
 assert.equal((await rpc(a,'sb_v11_private_playlist_studio_metadata',[null])).choices.find(x=>x.id===draftId).name,'Private Series');
 assert.deepEqual(await get(second),frozen);assert.equal((await inspect(second)).comparison,'mismatch');assert.equal(await cap(third,3),1);assert.equal((await get(third)).group_manifest.groups[0].name,'Private Series');assert.deepEqual(await get(second),frozen);
 assert.equal((await rpc(a,'sb_v11_private_upload_playlist_append',['read',episode,null,null,null])).groups.find(x=>x.id===draftId).name,'Private Series');
});
await check('copy edit no-op and clear description, stale revision/name/order rejected; exact copied-only scope',async()=>{
 const no=await details('save',draftId,legacy,2,'Private Series',[v3,v1],'Private notes','Private Series','Private notes');assert.equal(no.changed,false);assert.equal(no.revision,2);
 await assert.rejects(details('save',draftId,legacy,1,'Series',[v3,v1],'','X',''),/Draft changed/);
 await assert.rejects(details('save',draftId,legacy,2,'Series',[v3,v1],'Private notes','X',''),/Draft changed/);
 await assert.rejects(details('save',draftId,legacy,2,'Private Series',[v1,v3],'Private notes','X',''),/Draft changed/);
 await assert.rejects(details('save',draftId,legacy,2,'Private Series',[v3,v1],'Wrong previous','X',''),/Draft changed/);
 await assert.rejects(details('read',draftId,legacy,2,'Private Series',[v3,v1],null,null,null,b),/Denied/);
 await assert.rejects(details('read',fresh,legacy,2,'Fresh private',[episode]),/Denied/);
 const cleared=await details('save',draftId,legacy,2,'Private Series',[v3,v1],'Private notes','Private Series','');assert.equal(cleared.description,'');assert.equal(cleared.name,'Private Series');assert.equal(cleared.revision,3);
});
await check('existing upload append uses private label; stale parent label denied, title order preserved, earlier stored copies unchanged',async()=>{
 await assert.rejects(rpc(a,'sb_v11_private_upload_playlist_append',['append',episode,draftId,3,'Series']),/Name changed/);
 const result=await rpc(a,'sb_v11_private_upload_playlist_append',['append',episode,draftId,3,'Private Series']);assert.equal(result.groups.find(x=>x.id===draftId).linked,true);assert.deepEqual((await current()).ordered_ids,[v3,v1,episode]);
 assert.equal(Number((await current()).revision),4);assert.equal((await details('read',draftId,legacy,4,'Private Series',[v3,v1,episode])).name,'Private Series');
 assert.deepEqual(await get(second),frozen);
});
await check('renaming original does not silently change explicit copy label, public/missing or changed parent fails closed; no detach path',async()=>{
 await q("update sb_playlists set name='Original renamed' where id=$1",[legacy]);const r=await details('read',draftId,legacy,4,'Private Series',[v3,v1,episode]);assert.equal(r.parentName,'Original renamed');assert.equal(r.name,'Private Series');
 await q('update sb_playlists set is_public=true where id=$1',[legacy]);await assert.rejects(details('read',draftId,legacy,4,'Private Series',[v3,v1,episode]),/Denied/);
 await q('update sb_playlists set is_public=false where id=$1',[legacy]);await q('update sb_playlist_movies set sort_order=sort_order+10 where playlist_id=$1 and movie_id=$2',[legacy,v3]);await assert.rejects(details('read',draftId,legacy,4,'Private Series',[v3,v1,episode]),/Ineligible/);
 await q('update sb_playlist_movies set sort_order=0 where playlist_id=$1 and movie_id=$2',[legacy,v3]);
 assert.equal((await details('read',draftId,legacy,4,'Private Series',[v3,v1,episode])).name,'Private Series');
 assert.deepEqual(await get(second),frozen);
});
await check('no broadened guards or direct access, invalid/anonymous inactive denied',async()=>{
 await assert.rejects(details('save',draftId,legacy,4,'Private Series',[v3,v1,episode],'','bad\nname',''),/Invalid/);
 await q("select set_config('test.anonymous','true',false)");await assert.rejects(details('read',draftId,legacy,4,'Private Series',[v3,v1,episode]),/Denied/);await q("select set_config('test.anonymous','false',false)");
 await q("update sb_profiles set account_status='suspended' where id=$1",[a]);await assert.rejects(details('read',draftId,legacy,4,'Private Series',[v3,v1,episode]),/Denied/);await q("update sb_profiles set account_status='active' where id=$1",[a]);
 await db.exec('set role authenticated');await assert.rejects(q('update sb_v11_private_playlist_drafts set copy_name=$1 where id=$2',['Unauthorized',draftId]),/permission denied/);await db.exec('reset role');
 for(const m of copyFunctions){const f=(await q("select prosecdef,provolatile,proconfig,has_function_privilege('authenticated',p.oid,'execute') auth,has_function_privilege('anon',p.oid,'execute') anon,has_function_privilege('service_role',p.oid,'execute') svc from pg_proc p join pg_namespace n on n.oid=p.pronamespace where p.proname=$1 and n.nspname=$2",[m.proname,m.nspname]))[0];assert.equal(f.auth,m.nspname==='public');assert.equal(f.anon,false);assert.equal(f.svc,false);assert.deepEqual(f.proconfig,['search_path=""']);}
 const f=(await q("select has_function_privilege('authenticated',oid,'execute') auth,has_function_privilege('anon',oid,'execute') anon,has_function_privilege('service_role',oid,'execute') svc from pg_proc where proname='sb_v11_copied_playlist_details'"))[0];assert.deepEqual(f,{auth:true,anon:false,svc:false});
});
await check('concurrent copy detail edits use exact revision; only one wins and previous frozen copies remain untouched',async()=>{
 const cfg={host:'127.0.0.1',port:55441,user:'buddy_fixture',database:'postgres',password:(await readFile(new URL('./fixture-pw',import.meta.url),'utf8')).trim()};const c2=new pg.Client(cfg);await c2.connect();
 try{await c2.query("select set_config('test.actor',$1,false)",[a]);await c2.query('set role authenticated');
 const args=['save',draftId,legacy,4,'Private Series',[v3,v1,episode],'','From second tab','Different copy notes'];
 const outcomes=await Promise.allSettled([details('save',draftId,legacy,4,'Private Series',[v3,v1,episode],'','From first tab','First notes'),c2.query('select public.sb_v11_copied_playlist_details($1,$2,$3,$4,$5,$6,$7,$8,$9) result',args)]);
 assert.equal(outcomes.filter(x=>x.status==='fulfilled').length,1);assert.match(String(outcomes.find(x=>x.status==='rejected').reason),/Draft changed/);
 const after=await current();assert.equal(Number(after.revision),5);assert.ok(['From second tab','From first tab'].includes(after.copy_name));assert.deepEqual(await get(second),frozen);
 }finally{await c2.end();}
});
console.log(n+' copied metadata checks passed plus native prior release and scope replay');
// Extend exact existing group and frozen release fixture with site-scoped history tables.
await q('alter table sb_site_pages add updated_at timestamptz default now()');
const siteDeps=['sb_v11_creator_memberships','sb_v11_creator_prices','sb_v11_creator_subscription_drafts','sb_v11_creator_member_plan_drafts','sb_v11_creator_reviewer_proposals','sb_v11_review_site_bindings','sb_v11_site_contact_receipts','sb_v11_own_site_review_receipts'];
for(const t of siteDeps)await q('create table public.'+t+'(owner_id uuid,site_id uuid'+(t==='sb_v11_own_site_review_receipts'?'':' references sb_site_pages(id) on delete cascade')+')');
await q('alter table sb_v11_site_contact_receipts add id uuid,add request_id uuid,add contact jsonb,add unique(owner_id,site_id,request_id)');
await q('create table sb_form_submissions(v11_recipient_id uuid,v11_site_id uuid,v11_request_id uuid)');
await load('../private-video-placement271/placement.sql');await load('../frozen-source250/migration.sql');await load('../.sites-checkout/supabase-migrations/20261225215301_sb_v11_frozen_source_review_summary.sql');await load('../.sites-checkout/supabase-migrations/20261226024628_sb_v11_freeze_direct_private_video_release.sql');await load('./actual-contact-function.sql');await load('./held-site-impact.sql');await load('../.sites-checkout/supabase-migrations/20261225233259_sb_v11_saved_release_draft.sql');await load('./held-reset.sql');
const signature='public.sb_v11_reset_private_website_draft(uuid,bigint,uuid,jsonb,boolean)';
const grants=(await q("select has_function_privilege('authenticated',$1,'execute') auth,has_function_privilege('anon',$1,'execute') anon,has_function_privilege('service_role',$1,'execute') svc",[signature]))[0];assert.deepEqual(grants,{auth:false,anon:false,svc:false});console.log('PASS held candidate no executable grant for public callers');
await q('grant execute on function '+signature+' to authenticated'); // isolated fixture ONLY
const currentSite=()=>q('select id,owner_id,page_type,status,slug,settings_json,v11_revision from sb_site_pages where id=$1',[site]).then(x=>x[0]);
const rev=Number((await currentSite()).v11_revision);
const report=()=>rpc(a,'sb_v11_own_private_site_impact',[site,rev]);
const reset=(backup,review,confirm=true,own=a,version=rev)=>rpc(own,'sb_v11_reset_private_website_draft',[site,version,backup,review,confirm]);
const beforeReset=await currentSite(),beforeHistory=await q('select id,snapshot,group_manifest,group_manifest_key from sb_v11_release_candidates where site_id=$1 order by id',[site]);
const oldReport=await report();assert.ok(oldReport);
await assert.rejects(reset(second,oldReport,false),/Invalid reset/);await assert.rejects(reset(second,oldReport,true,b),/Draft changed or unavailable/);await assert.rejects(reset(second,oldReport,true,a,rev-1),/Draft changed or unavailable/);
assert.deepEqual(await currentSite(),beforeReset);console.log('PASS confirmation, foreign owner, stale root revision rejected');
await q("select set_config('test.anonymous','true',false)");await assert.rejects(reset(second,oldReport),/Denied/);await q("select set_config('test.anonymous','false',false)");await q("update sb_profiles set account_status='suspended' where id=$1",[a]);await assert.rejects(reset(second,oldReport),/Denied/);await q("update sb_profiles set account_status='active' where id=$1",[a]);console.log('PASS anonymous and suspended owner denied');
await assert.rejects(reset(fakeCandidate,oldReport),/Exact saved copy/);console.log('PASS unknown backup denied');
await put({...beforeReset.settings_json,address:{kind:'custom',value:'fictional.example.invalid'}},rev+1);const addressReport=await rpc(a,'sb_v11_own_private_site_impact',[site,rev+1]);await assert.rejects(reset(second,addressReport,true,a,rev+1),/Address preparation/);await put(beforeReset.settings_json,rev);console.log('PASS prepared address blocks action; separate from registrar/hosting');

await assert.rejects(reset(second,oldReport),/Saved copy not verified/);assert.deepEqual(await currentSite(),beforeReset);console.log('PASS old frozen copy did not match changed current group manifest despite same draft revision');
// Capture the exact current copy using previous installed release contract.
const backupId='eeee0000-1111-4111-8111-eeee00000001';assert.equal(await cap(backupId,rev),1);
const exactBackup=await get(backupId);assert.ok(exactBackup);const exactReport=await report();assert.equal(exactReport.savedReleaseCopies,oldReport.savedReleaseCopies+1);
await assert.rejects(reset(backupId,oldReport),/Review changed/);console.log('PASS added immutable backup without root revision invalidates old review');
for(const t of siteDeps){
 await q('insert into '+t+'(owner_id,site_id) values($1,$2)',[a,site]);let fresh=await report();await assert.rejects(reset(backupId,fresh),/retained records/);await q('delete from '+t+' where site_id=$1',[site]);
}
await q('insert into sb_form_submissions values($1,$2,$3)',[a,site,backupId]);await assert.rejects(reset(backupId,await report()),/retained records/);await q('delete from sb_form_submissions where v11_site_id=$1',[site]);console.log('PASS every operational/receipt dependency blocks reset even with freshly reviewed count');
const config={host:'127.0.0.1',port:55441,user:'buddy_fixture',database:'postgres',password:(await readFile(new URL('./fixture-pw',import.meta.url),'utf8')).trim()};
const contact=new pg.Client(config);await contact.connect();
try{
 await contact.query('begin');const contactId='eeee0000-1111-4111-8111-eeee00000002';const contactRequest='eeee0000-1111-4111-8111-eeee00000003';
 const r=await contact.query('select public.sb_v11_insert_site_contact($1,$2,$3,$4,$5) inserted',[a,site,contactRequest,contactId,JSON.stringify({topic:'idea',rating:null,body:'fictional contact race',feedbackDate:'2026-12-26',senderName:'',replyEmail:'',screenshot:''})]);assert.equal(r.rows[0].inserted,1);
 const pending=reset(backupId,exactReport).then(x=>({x}),e=>({e}));await new Promise(r=>setTimeout(r,100));await contact.query('commit');
 const result=await pending;assert.match(String(result.e),/Review changed|retained records/);assert.equal(Number((await currentSite()).v11_revision),rev);await q('delete from sb_v11_site_contact_receipts where site_id=$1',[site]);console.log('PASS exact previously deployed contact RPC commits after review; lock-and-reread rejects unchanged-root race');
}finally{await contact.end();}
const mediaBefore=await q('select id,title from sb_movies order by id'),playBefore=await q('select id,ordered_ids from sb_v11_private_playlist_drafts order by id'),refsBefore=await releaseRefs(backupId),allCopiesBefore=await q('select id,snapshot,group_manifest,group_manifest_key from sb_v11_release_candidates where site_id=$1 order by id',[site]);
const result=await reset(backupId,await report());assert.deepEqual(result,{ok:true,siteId:site,revision:rev+1,retainedCopyId:backupId,resetDraft:true,websiteCancelled:false});
const after=await currentSite();assert.deepEqual(after,{...beforeReset,settings_json:{forms:[],pages:[]},v11_revision:String(rev+1)});assert.deepEqual(await reg(),[]);assert.deepEqual(await releaseRefs(backupId),refsBefore);assert.deepEqual(await q('select id,snapshot,group_manifest,group_manifest_key from sb_v11_release_candidates where site_id=$1 order by id',[site]),allCopiesBefore);assert.deepEqual(await q('select id,title from sb_movies order by id'),mediaBefore);assert.deepEqual(await q('select id,ordered_ids from sb_v11_private_playlist_drafts order by id'),playBefore);
await db.exec('set role service_role');const reopened=(await q('select public.sb_v11_saved_release_draft($1,$2,$3) r',[a,site,backupId]))[0].r;await db.exec('reset role');assert.deepEqual(reopened.snapshot,exactBackup.snapshot);assert.equal(reopened.revision,rev);await assert.rejects(reset(backupId,exactReport),/Draft changed or unavailable/);console.log('PASS root-preserving reset: same identity, revision increments, only current links clear, old releases and exact backup downloadable, videos/groups untouched, stale retry denied');
// Important negative control: an old site-contact route still names this root,
// so clearing its draft cannot be presented as cancelling/deleting the website.
const postResetContact=(await q('select public.sb_v11_insert_site_contact($1,$2,$3,$4,$5) inserted',[a,site,'eeee0000-1111-4111-8111-eeee00000004','eeee0000-1111-4111-8111-eeee00000005',JSON.stringify({topic:'idea',rating:null,body:'fictional after reset',feedbackDate:'2026-12-26',senderName:'',replyEmail:'',screenshot:''})]))[0];assert.equal(postResetContact.inserted,1);assert.equal(Number((await currentSite()).v11_revision),rev+1);console.log('PASS negative boundary: exact existing contact accepts after reset; same website survives and must never be represented as cancelled');

await db.close();
