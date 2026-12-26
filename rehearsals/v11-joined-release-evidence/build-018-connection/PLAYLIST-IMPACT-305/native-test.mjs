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
await impactCheck('Copied and standalone exact own draft report, current registry and immutable copy distinct, no parent/title/source IDs',async()=>{
 const copied=await impact(a,draftId,1),standalone=await impact(a,fresh,2);
 assert.deepEqual(copied,expectImpact(draftId,1,true,2,1,1));assert.deepEqual(standalone,expectImpact(fresh,2,false,1,1,1));
 assert.doesNotMatch(JSON.stringify(copied),new RegExp(legacy+'|'+v1+'|'+site+'|'+second));
 const choices=await rpc(a,'sb_v11_private_playlist_draft_choices',[]);for(const r of [copied,standalone])assert.equal(choices.drafts.find(x=>x.id===r.draftId).placementCount,r.draftWebsites+r.savedReleaseCopies);
 for(const [owner,g,rev] of [[b,draftId,1],[a,legacy,1],[a,draftId,0],[a,draftId,2],[a,null,1]])assert.equal(await impact(owner,g,rev),null);
});
await impactCheck('Malformed ordered array fails closed; exact current revision and no table access as ordinary client',async()=>{
 const old=(await q('select ordered_ids from sb_v11_private_playlist_drafts where id=$1',[fresh]))[0].ordered_ids;
 await q("update sb_v11_private_playlist_drafts set ordered_ids=array[$1::uuid,null] where id=$2",[episode,fresh]);assert.equal(await impact(a,fresh,2),null);
 await q('update sb_v11_private_playlist_drafts set ordered_ids=$1::uuid[] where id=$2',[old,fresh]);
 await db.exec("set role authenticated");await assert.rejects(q('select * from sb_v11_private_playlist_placements'),/permission denied/);await db.exec("reset role");
 await q("select set_config('test.anonymous','true',false)");assert.equal(await impact(a,draftId,1),null);await q("select set_config('test.anonymous','false',false)");
});

await rpc(a,'sb_v11_standalone_playlist_draft',['save',fresh,null,2,'{'+[v1,episode].join(',')+'}']);assert.equal((await inspect(second)).comparison,'mismatch');
assert.equal(await cap(third,3),1);const newer=await get(third);assert.deepEqual(newer.group_manifest.groups[1].titles.map(t=>t.titleId),[v1,episode]);assert.deepEqual(await releaseRefs(third),[draftId,fresh].sort());assert.deepEqual(await get(second),frozen);
const frozenRead=async(name,id=second,owner=a)=>{await db.exec('set role service_role');try{return (await q('select public.'+name+'($1,$2,$3) r',[owner,site,id]))[0].r;}finally{await db.exec('reset role');}};
const labels=await frozenRead('sb_v11_frozen_release_labels'),audience=await frozenRead('sb_v11_frozen_release_audience'),rights=await frozenRead('sb_v11_release_declaration_status');
assert.deepEqual(labels.groups[1],{kind:'private-playlist',name:'Fresh private',titles:['First episode']});assert.deepEqual(audience.groups[1],{kind:'private-playlist',groupIntent:'private',titles:['private']});assert.deepEqual(rights.groups[1],{kind:'private-playlist',titles:['private-plan']});
assert.equal(await frozenRead('sb_v11_frozen_release_labels',second,b),null);
await q('update sb_playlists set is_public=true where id=$1',[legacy]);await q("update sb_movies set tags=array_append(tags,'__sb_v11_private_removed_v1') where id=$1",[episode]);
assert.equal(await scope(),null);assert.equal(await scope(a,site,3,otherPage,otherBlock),null);
assert.equal(await cap(fourth,3),0);assert.equal((await inspect(third)).comparison,'mismatch');assert.deepEqual(await frozenRead('sb_v11_frozen_release_labels'),labels);assert.deepEqual(await get(second),frozen);assert.deepEqual(await get(third),newer);

await impactCheck('Nonowner, suspended, anonymous and service roles cannot retrieve counts; no direct table grants',async()=>{
 await q("update sb_profiles set owner=false where id=$1",[a]);assert.equal(await impact(a,draftId,1),null);
 await q("update sb_profiles set owner=true,account_status='suspended' where id=$1",[a]);assert.equal(await impact(a,draftId,1),null);
 await q("update sb_profiles set account_status='active' where id=$1",[a]);assert.notEqual(await impact(a,draftId,1),null);
 for(const role of ['anon','service_role']){await db.exec('set role '+role);await assert.rejects(q('select public.sb_v11_own_private_playlist_impact($1,1)',[draftId]),/permission denied/);await db.exec('reset role');}
});
await impactCheck('Unavailable original and removed private video do not erase stored copy dependencies; only exact draft identity read',async()=>{
 assert.deepEqual(await impact(a,draftId,1),expectImpact(draftId,1,true,2,1,2));
 assert.deepEqual(await impact(a,fresh,3),expectImpact(fresh,3,false,2,1,2));assert.equal(await impact(a,fresh,2),null);
 assert.deepEqual(await get(second),frozen);assert.deepEqual(await get(third),newer);
});
const discard=(id,rev)=>rpc(a,'sb_v11_private_playlist_draft_discard',[id,rev,true]);await assert.rejects(discard(draftId,1));await assert.rejects(discard(fresh,3));
const headed={...two,pages:[{...two.pages[0],blocks:[{id:'81818181-8181-4181-8181-818181818181',type:'heading',text:'Keep me'},oldRef]},two.pages[1]]};await put(headed,4);assert.deepEqual(await reg(),[draftId,fresh].sort());
const one={...headed,pages:[{...headed.pages[0],blocks:[headed.pages[0].blocks[0]]},headed.pages[1]]};await put(one,5);assert.deepEqual(await reg(),[fresh]);await assert.rejects(discard(draftId,1));
const none={...one,pages:[one.pages[0],{...one.pages[1],blocks:[]}]};await put(none,6);assert.deepEqual(await reg(),[]);await assert.rejects(discard(fresh,3));
await impactCheck('Detaching only current draft does not remove original frozen copies or release guard',async()=>{
 assert.deepEqual(await impact(a,draftId,1),expectImpact(draftId,1,true,2,0,2));assert.deepEqual(await impact(a,fresh,3),expectImpact(fresh,3,false,2,0,2));
 assert.deepEqual(await get(second),frozen);assert.deepEqual(await get(third),newer);
});
assert.equal(await frozenRead('sb_v11_discard_release_candidate',second,b),0);assert.equal(await frozenRead('sb_v11_discard_release_candidate',second),1);assert.deepEqual(await releaseRefs(second),[]);assert.deepEqual(await impact(a,draftId,1),expectImpact(draftId,1,true,2,0,1));await assert.rejects(discard(draftId,1));await assert.rejects(discard(fresh,3));
assert.equal(await frozenRead('sb_v11_discard_release_candidate',third),1);assert.deepEqual(await releaseRefs(third),[]);
await impactCheck('After separate fictional release discards zero website copies does not imply video deletion; recorded title links remain',async()=>{
 assert.deepEqual(await impact(a,draftId,1),expectImpact(draftId,1,true,2,0,0));assert.deepEqual(await impact(a,fresh,3),expectImpact(fresh,3,false,2,0,0));
 assert.equal((await q('select count(*)::int n from sb_movies where id=$1',[episode]))[0].n,1);
});assert.equal((await discard(draftId,1)).discarded,true);assert.equal((await discard(fresh,3)).discarded,true);assert.equal(await impact(a,draftId,1),null);assert.equal(await impact(a,fresh,3),null);
assert.equal((await q('select count(*)::int n from sb_movies where id=$1',[episode]))[0].n,1);
await q('update sb_playlists set is_public=false where id=$1',[legacy]);await put(legacyDoc,7);assert.equal(await cap(fourth,7),1);assert.deepEqual(await get(first),legacyFrozen);
assert.deepEqual((await q('select movie_id from sb_playlist_movies where playlist_id=$1 order by sort_order',[legacy])).map(x=>x.movie_id),[v3,v1]);
for(const role of ['anon','authenticated','service_role'])assert.equal((await q("select has_function_privilege($1,'sb_v11_group_guard.sync_mixed_playlist_frozen_release()','execute') ok",[role]))[0].ok,false);

await db.close();console.log('PASS '+impactChecks+' exact new native impact checks plus prior mixed/legacy replay. No real records.');
