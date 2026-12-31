import {PGlite} from '../release218/node_modules/@electric-sql/pglite/dist/index.js';
import {readFile} from 'node:fs/promises';import assert from 'node:assert/strict';
const db=new PGlite(),u=n=>n.repeat(8)+'-'+n.repeat(4)+'-4111-8111-'+n.repeat(12),a=u('1'),b=u('2'),site=u('3'),p=u('4'),block=u('5'),g=u('6'),v1=u('7'),v2=u('8'),v3=u('9'),old=u('a'),first=u('b'),second=u('c'),third=u('d'),fourth=u('e'),fifth=u('f');
const base={design:{},forms:[],pages:[{id:p,mode:'video',blocks:[]}]},typed={...base,pages:[{id:p,mode:'video',blocks:[{id:block,type:'draft-channel',sourceId:g}]}]};
await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.actor',true),'')::uuid$$;
create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',false)$$;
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
await load('./storage.sql');await load('./placement.sql');await load('./standalone.sql');await load('../private-mixed-placement241/manifest-patch.sql');await load('./choices.sql');await load('../private-mixed-studio243/reader.sql');await load('./append.sql');await load('./base/supabase-migrations/20261225185426_sb_v11_frozen_release_labels.sql');await load('./base/supabase-migrations/20261225191312_sb_v11_frozen_release_audience.sql');await load('./base/supabase-migrations/20261225192428_sb_v11_video_rights_declarations.sql');await load('./base/supabase-migrations/20261225193213_sb_v11_release_declaration_status.sql');
assert.deepEqual(await get(first),legacyFrozen);assert.equal((await inspect(first)).comparison,'matches');assert.equal(await cap(second,2),1);assert.equal(await get(second),undefined);
const ar=x=>x===null?null:'{'+x.join(',')+'}',draftRpc=async(action,rev=null,original=null,order=null,id=draftId)=>{await db.exec('set role authenticated');try{await q("select set_config('test.actor',$1,false)",[a]);return (await q('select public.sb_v11_private_playlist_draft($1,$2,$3,$4,$5::uuid[],$6::uuid[]) result',[action,legacy,action==='read'?null:id,rev,ar(original),ar(order)]))[0].result;}finally{await db.exec('reset role');}};
const choices=async(owner=a)=>{await db.exec('set role authenticated');try{await q("select set_config('test.actor',$1,false)",[owner]);return (await q('select public.sb_v11_private_playlist_draft_choices() result'))[0].result;}finally{await db.exec('reset role');}};
const discard=async(owner,id,rev,confirm)=>{await db.exec('set role authenticated');try{await q("select set_config('test.actor',$1,false)",[owner]);return (await q('select public.sb_v11_private_playlist_draft_discard($1,$2,$3) result',[id,rev,confirm]))[0].result;}finally{await db.exec('reset role');}};
let choice=await choices();assert.deepEqual(choice.parents,[{id:legacy,name:'Series'}]);assert.deepEqual(choice.drafts,[]);assert.ok(choice.titles.some(x=>x.id===v2&&x.privateUpload));assert.ok(!JSON.stringify(choice).includes('stream.mux.com'));assert.deepEqual((await choices(b)).parents,[]);
await draftRpc('start',0,[v3,v1]);await draftRpc('save',1,[v3,v1],[v3,v2,v1]);assert.equal((await inspect(first)).comparison,'matches');assert.deepEqual(await get(first),legacyFrozen);
const mixedDoc={...base,pages:[{id:p,mode:'video',blocks:[{id:block,type:'playlist',sourceId:legacy},{id:block2,type:'draft-playlist',sourceId:draftId}]}]};
const wrongDoc={...base,pages:[{id:p,mode:'video',blocks:[{id:block,type:'draft-playlist',sourceId:legacy}]}]};
await assert.rejects(q('update sb_site_pages set settings_json=$1,v11_revision=3 where id=$2',[JSON.stringify(wrongDoc),site]));
const wrongType={...base,pages:[{id:p,mode:'contact',blocks:[{id:block,type:'draft-playlist',sourceId:draftId}]}]};
await assert.rejects(q('update sb_site_pages set settings_json=$1,v11_revision=3 where id=$2',[JSON.stringify(wrongType),site]));
await q('insert into sb_site_pages values($1,$2,$3,$4,$5,$6,1)',[foreignSite,b,'v11_account_draft','draft','v11-account-draft-'+b,JSON.stringify(base)]);
await assert.rejects(q('update sb_site_pages set settings_json=$1,v11_revision=2 where id=$2',[JSON.stringify(mixedDoc),foreignSite]));
const duplicateDoc={...base,pages:[{id:p,mode:'video',blocks:[{id:block,type:'playlist',sourceId:legacy},{id:block,type:'draft-playlist',sourceId:draftId}]}]};await assert.rejects(q('update sb_site_pages set settings_json=$1,v11_revision=3 where id=$2',[JSON.stringify(duplicateDoc),site]));
await q('update sb_site_pages set settings_json=$1,v11_revision=3 where id=$2',[JSON.stringify(mixedDoc),site]);
assert.equal((await q('select count(*)::int n from sb_v11_private_playlist_placements where draft_id=$1',[draftId]))[0].n,1);
const meta=async(owner,id)=>{await db.exec('set role authenticated');try{await q("select set_config('test.actor',$1,false)",[owner]);return (await q('select public.sb_v11_private_playlist_studio_metadata($1) result',[id]))[0].result;}finally{await db.exec('reset role');}};
const saved=async(owner=a,siteId=site,rev=3,page=p,blockId=block2)=>{await db.exec('set role service_role');try{return (await q('select public.sb_v11_read_saved_mixed_playlist($1,$2,$3,$4,$5) result',[owner,siteId,rev,page,blockId]))[0].result;}finally{await db.exec('reset role');}};
assert.deepEqual((await meta(a,null)).choices,[{id:draftId,name:'Series',titleCount:3}]);
const md=await meta(a,draftId);assert.equal(md.available,true);assert.deepEqual(md.snapshot.titles.map(t=>t.titleId),[v3,v2,v1]);assert.deepEqual(await saved(),{id:draftId,snapshot:md.snapshot});assert.doesNotMatch(JSON.stringify(md),/https:|mux_playback|video_url/);
assert.deepEqual(await meta(b,draftId),{ok:true,available:false});assert.deepEqual((await meta(b,null)).choices,[]);assert.deepEqual(await meta(a,legacy),{ok:true,available:false});
for(const args of [[b],[a,foreignSite],[a,site,2],[a,site,3,foreignSite],[a,site,3,p,block]])assert.equal(await saved(...args),null);
await db.exec('set role authenticated');try{await assert.rejects(q('select public.sb_v11_read_saved_mixed_playlist($1,$2,$3,$4,$5)',[a,site,3,p,block2]));}finally{await db.exec('reset role');}
await db.exec('set role anon');try{await assert.rejects(q('select public.sb_v11_private_playlist_studio_metadata($1)',[draftId]));}finally{await db.exec('reset role');}

await assert.rejects(q('update sb_site_pages set status=$1 where id=$2',['published',site]));
await assert.rejects(q('insert into sb_v11_release_candidates(id,owner_id,site_id,revision,snapshot,group_manifest,group_manifest_key) values($1,$2,$3,3,$4::jsonb,$5::jsonb,$6)',[fakeCandidate,a,site,JSON.stringify(mixedDoc),JSON.stringify(legacyFrozen.group_manifest),legacyFrozen.group_manifest_key]));
assert.equal(await cap(second,3),1);let frozen=await get(second);assert.deepEqual(frozen.group_manifest.groups.map(g=>[g.kind,g.groupId,g.titles.map(t=>t.titleId)]),[['playlist',legacy,[v3,v1]],['private-playlist',draftId,[v3,v2,v1]]]);
assert.deepEqual(frozen.group_manifest.groups[1].titles[1],{titleId:v2,title:'B',privateUpload:true,audienceIntent:'private'});assert.equal(frozen.group_manifest.groups[1].groupAudience,'private');
await db.exec('set role service_role');
try{
 const labels=(await q('select public.sb_v11_frozen_release_labels($1,$2,$3) r',[a,site,second]))[0].r;
 const audience=(await q('select public.sb_v11_frozen_release_audience($1,$2,$3) r',[a,site,second]))[0].r;
 const rights=(await q('select public.sb_v11_release_declaration_status($1,$2,$3) r',[a,site,second]))[0].r;
 assert.deepEqual(labels.groups[1],{kind:'private-playlist',name:'Series',titles:['C','B','A']});
 assert.deepEqual(audience.groups[1],{kind:'private-playlist',groupIntent:'private',titles:['unspecified','private','unspecified']});
 assert.deepEqual(rights.groups[1],{kind:'private-playlist',titles:['audience-unrecorded','private-plan','audience-unrecorded']});
 assert.equal((await q('select public.sb_v11_frozen_release_labels($1,$2,$3) r',[b,site,second]))[0].r,null);
}finally{await db.exec('reset role');}
assert.equal((await inspect(second)).comparison,'matches');assert.equal((await q('select count(*)::int n from sb_v11_private_playlist_placements where draft_id=$1',[draftId]))[0].n,2);
assert.equal((await choices()).drafts[0].placementCount,2);await assert.rejects(discard(a,draftId,2,true));await assert.rejects(discard(b,draftId,2,true));await assert.rejects(discard(a,draftId,2,false));
await assert.rejects(q('delete from sb_v11_private_playlist_drafts where id=$1',[draftId]));await assert.rejects(q('update sb_v11_release_candidates set group_manifest=$1 where id=$2',[JSON.stringify(legacyFrozen.group_manifest),second]));
await draftRpc('save',2,[v3,v1],[v2,v1,v3]);assert.equal((await inspect(second)).comparison,'mismatch');assert.equal(await cap(third,3),1);const thirdFrozen=await get(third);assert.deepEqual(thirdFrozen.group_manifest.groups[1].titles.map(x=>x.titleId),[v2,v1,v3]);assert.deepEqual(await get(second),frozen);assert.deepEqual(await get(first),legacyFrozen);
assert.equal((await q('select count(*)::int n from sb_v11_private_playlist_placements where draft_id=$1',[draftId]))[0].n,3);
await q('update sb_playlists set is_public=true where id=$1',[legacy]);choice=await choices();assert.equal((await meta(a,null)).choices.length,0);assert.equal((await meta(a,draftId)).available,false);assert.equal(await saved(),null);assert.equal(choice.parents.length,0);assert.equal(choice.drafts[0].parentAvailable,false);assert.equal(choice.drafts[0].name,'Unavailable original playlist');assert.equal((await inspect(third)).comparison,'mismatch');assert.equal(await cap(fourth,3),0);await q('update sb_playlists set is_public=false where id=$1',[legacy]);
await q("update sb_movies set tags=array_append(tags,'__sb_v11_private_removed_v1') where id=$1",[v2]);assert.equal((await inspect(third)).comparison,'mismatch');assert.equal(await cap(fourth,3),0);assert.deepEqual(await get(third),thirdFrozen);assert.deepEqual(await get(second),frozen);
await q('update sb_site_pages set settings_json=$1,v11_revision=4 where id=$2',[JSON.stringify(legacyDoc),site]);assert.equal((await q('select count(*)::int n from sb_v11_private_playlist_placements where draft_id=$1',[draftId]))[0].n,2);await assert.rejects(q('delete from sb_v11_private_playlist_drafts where id=$1',[draftId]));
await q('delete from sb_v11_release_candidates where id in ($1,$2)',[second,third]);assert.equal((await q('select count(*)::int n from sb_v11_private_playlist_placements where draft_id=$1',[draftId]))[0].n,0);
await assert.rejects(discard(a,draftId,2,true));assert.equal((await choices()).drafts[0].placementCount,0);
assert.equal((await discard(a,draftId,3,true)).discarded,true);assert.deepEqual((await choices()).drafts,[]);
assert.deepEqual(await get(first),legacyFrozen);assert.deepEqual((await q('select movie_id from sb_playlist_movies where playlist_id=$1 order by sort_order',[legacy])).map(x=>x.movie_id),[v3,v1]);
for(const role of ['anon','authenticated','service_role']){assert.equal((await q("select has_table_privilege($1,'public.sb_v11_private_playlist_placements','select') ok",[role]))[0].ok,false);assert.equal((await q("select has_function_privilege($1,'sb_v11_group_guard.mixed_playlist_snapshot(uuid,uuid)','execute') ok",[role]))[0].ok,false);}

// A separate fictional upload append rehearsal after the previous exact release/discard tests.
const upload='61616161-6161-4161-8161-616161616161',upload2='62626262-6262-4262-8262-626262626262',copy='63636363-6363-4363-8363-636363636363';
for(const [movie,name] of [[upload,'New private upload'],[upload2,'Second upload']])await q("insert into public.sb_movies(id,owner_id,status,title,year,source_type,tags,v11_visibility_intent,video_url,mux_playback_url) values($1,$2,'draft',$3,'2026','mux',array['__sb_v11_owner_upload_v1'],'private','https://stream.mux.com/fictional-upload.m3u8','https://stream.mux.com/fictional-upload.m3u8')",[movie,a,name]);
await draftRpc('start',0,[v3,v1],null,copy);
const append=async(owner,action,movie=upload,id=null,rev=null,name=null)=>{await db.exec('set role authenticated');try{await q("select set_config('test.actor',$1,false)",[owner]);return (await q('select public.sb_v11_private_upload_playlist_append($1,$2,$3,$4,$5) r',[action,movie,id,rev,name]))[0].r;}finally{await db.exec('reset role');}};
let r=await append(a,'read');assert.deepEqual(r.groups,[{id:copy,name:'Series',revision:1,count:2,linked:false,canAdd:true}]);
await assert.rejects(append(b,'read'));await assert.rejects(append(a,'read',v1));await assert.rejects(append(a,'read',v2));await assert.rejects(append(a,'append',upload,legacy,1,'Series'));await assert.rejects(append(a,'append',upload,copy,1,'Wrong name'));
r=await append(a,'append',upload,copy,1,'Series');assert.equal(r.groups[0].linked,true);assert.equal(r.groups[0].revision,2);assert.deepEqual((await meta(a,copy)).snapshot.titles.map(t=>t.titleId),[v3,v1,upload]);
assert.deepEqual(await append(a,'append',upload,copy,1,'Series'),r);assert.equal((await append(a,'read')).groups[0].revision,2);
await assert.rejects(append(a,'append',upload2,copy,1,'Series'));
await append(a,'append',upload2,copy,2,'Series');assert.deepEqual((await meta(a,copy)).snapshot.titles.map(t=>t.titleId),[v3,v1,upload,upload2]);
await assert.rejects(append(a,'append',upload,copy,1,'Series'));
await q('update sb_playlists set is_public=true where id=$1',[legacy]);assert.deepEqual((await append(a,'read')).groups,[]);await assert.rejects(append(a,'append',upload,copy,3,'Series'));await q('update sb_playlists set is_public=false where id=$1',[legacy]);
assert.deepEqual(await get(first),legacyFrozen);assert.deepEqual((await q('select movie_id from sb_playlist_movies where playlist_id=$1 order by sort_order',[legacy])).map(x=>x.movie_id),[v3,v1]);assert.deepEqual((await q('select status,v11_visibility_intent from sb_movies where id=$1',[upload]))[0],{status:'draft',v11_visibility_intent:'private'});
await db.exec('set role anon');try{await assert.rejects(q('select public.sb_v11_private_upload_playlist_append($1,$2,$3,$4,$5)',['read',upload,null,null,null]));}finally{await db.exec('reset role');}
console.log('PASS upload append exact owned private playlist, stale revision/name/owner/public/removed denied, idempotence, current title order, old release and legacy join unchanged.');

// First-use creator B: no existing playlists, one saved private upload.
const fresh='71717171-7171-4171-8171-717171717171',episode='72727272-7272-4272-8272-727272727272',freshBlock='73737373-7373-4373-8373-737373737373',freshPage='74747474-7474-4474-8474-747474747474',freshRelease='75757575-7575-4575-8575-757575757575';
assert.equal((await q('select count(*)::int n from sb_playlists where owner_id=$1',[b]))[0].n,0);
await q("insert into public.sb_movies(id,owner_id,status,title,year,source_type,tags,v11_visibility_intent,video_url,mux_playback_url) values($1,$2,'draft','First episode','2026','mux',array['__sb_v11_owner_upload_v1'],'private','https://stream.mux.com/fictional-episode.m3u8','https://stream.mux.com/fictional-episode.m3u8')",[episode,b]);
const freshRpc=async(owner,action,id=fresh,name=null,rev=null,order=null)=>{await db.exec('set role authenticated');try{await q("select set_config('test.actor',$1,false)",[owner]);return (await q('select public.sb_v11_standalone_playlist_draft($1,$2,$3,$4,$5::uuid[]) r',[action,id,name,rev,order===null?null:ar(order)]))[0].r;}finally{await db.exec('reset role');}};
assert.deepEqual((await choices(b)).parents,[]);assert.deepEqual((await choices(b)).drafts,[]);
const created=await freshRpc(b,'create',fresh,'My first series');assert.deepEqual(created,{ok:true,legacyId:null,draftId:fresh,revision:1,base:[],ordered:[],state:'private-draft'});
assert.deepEqual(await freshRpc(b,'create',fresh,'My first series'),created);
await assert.rejects(freshRpc(b,'create',fresh,'Changed name'));
await assert.rejects(freshRpc(b,'create',freshBlock,'my first series'));
await assert.rejects(freshRpc(a,'read',fresh));await assert.rejects(freshRpc(b,'read',copy));
await assert.rejects(freshRpc(b,'save',fresh,null,1,[upload]));assert.deepEqual(await freshRpc(b,'read'),created);
const firstLink=await append(b,'append',episode,fresh,1,'My first series');assert.deepEqual(firstLink.groups,[{id:fresh,name:'My first series',revision:2,count:1,linked:true,canAdd:true}]);
assert.deepEqual(await append(b,'append',episode,fresh,1,'My first series'),firstLink);
assert.deepEqual((await freshRpc(b,'read')).ordered,[episode]);assert.deepEqual((await meta(b,fresh)).snapshot.titles,[{titleId:episode,title:'First episode',privateUpload:true,audienceIntent:'private'}]);
assert.equal((await choices(b)).drafts[0].legacyId,null);assert.equal((await choices(b)).drafts[0].parentAvailable,true);assert.equal((await choices(b)).drafts[0].name,'My first series');
const freshDoc={...base,pages:[{id:freshPage,mode:'video',blocks:[{id:freshBlock,type:'draft-playlist',sourceId:fresh}]}]};
await assert.rejects(q('update sb_site_pages set settings_json=$1,v11_revision=5 where id=$2',[JSON.stringify(freshDoc),site]));
await q('update sb_site_pages set settings_json=$1,v11_revision=2 where id=$2',[JSON.stringify(freshDoc),foreignSite]);
let freshScope;
await db.exec('set role service_role');try{
 freshScope=(await q('select public.sb_v11_read_saved_mixed_playlist($1,$2,$3,$4,$5) r',[b,foreignSite,2,freshPage,freshBlock]))[0].r;
 assert.deepEqual(freshScope,{id:fresh,snapshot:{name:'My first series',titles:[{titleId:episode,title:'First episode',privateUpload:true,audienceIntent:'private'}]}});
 assert.equal((await q('select public.sb_v11_capture_release_candidate($1,$2,$3,$4) n',[b,foreignSite,2,freshRelease]))[0].n,1);
}finally{await db.exec('reset role');}
assert.deepEqual((await get(freshRelease)).group_manifest.groups[0].titles,freshScope.snapshot.titles);assert.equal((await get(freshRelease)).group_manifest.groups[0].kind,'private-playlist');
assert.equal((await q('select count(*)::int n from sb_playlists where owner_id=$1',[b]))[0].n,0);
assert.deepEqual((await q('select status,v11_visibility_intent from sb_movies where id=$1',[episode]))[0],{status:'draft',v11_visibility_intent:'private'});
await assert.rejects(discard(b,fresh,2,true));assert.equal((await choices(b)).drafts[0].placementCount,2);
await q('update sb_site_pages set settings_json=$1,v11_revision=3 where id=$2',[JSON.stringify(base),foreignSite]);
await q('delete from sb_v11_release_candidates where id=$1',[freshRelease]);
assert.equal((await discard(b,fresh,2,true)).discarded,true);assert.equal((await q('select count(*)::int n from sb_movies where id=$1',[episode]))[0].n,1);
console.log('PASS first-use standalone private playlist: zero legacy playlists, named creation and idempotence, private upload append/reopen, exact scoped Studio placement and immutable candidate, foreign denied, detach/discard retains upload.');
await db.close();console.log('PASS local typed mixed playlist placement/release: old legacy copy unchanged, distinct mixed order and privacy, wrong kind/owner/public blocked, exact immutable capture and drift detection, draft + release dependency cleanup, no legacy link mutations.');
