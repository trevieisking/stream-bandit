import {parseMixedCandidateAction,validVersionedList,validMixedCapture,validMixedRead} from './studio-mixed-candidate-contract731.mjs';
import fs from 'node:fs/promises';import assert from 'node:assert/strict';import pg from '../../shared-group-native-races-20261226/node_modules/pg/lib/index.js';
const cfg={host:'127.0.0.1',port:55442,user:'buddy_fixture',database:'postgres',password:(await fs.readFile('fixture-pw','utf8')).trim()},[db,a,b,aa]=Array.from({length:4},()=>new pg.Client(cfg));await Promise.all([db,a,b,aa].map(x=>x.connect()));
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),A=id(1),B=id(2),SA=id(11),SB=id(12),C=id(3),SC=id(13),D=id(20),E=id(21),R=id(30),S=id(31),T=id(32),U=id(33),Y='AbCdEfGhI_0',V='12345678901',q=(x,s,v=[])=>x.query(s,v),scalar=async(x,s,v=[])=>Object.values((await q(x,s,v)).rows[0])[0],claim=async(x,actor,session,email,anon='false',role='authenticated',claimRole=role)=>{await q(x,'reset role');await q(x,"select set_config('test.actor',$1,false),set_config('test.session',$2,false),set_config('test.email',$3,false),set_config('test.anonymous',$4,false),set_config('test.role',$5,false)",[actor,session,email,anon,claimRole]);await q(x,'set role '+role);};
const call=(x,action,record=null,rev=null,req=null,provider=null,pid=null,title=null,desc=null,rights=false,confirm=false)=>scalar(x,'select public.sb_v11_private_external_source_draft($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',[action,record,rev,req,provider,pid,title,desc,rights,confirm]);
const create=(x,record=D,req=R,provider='youtube',pid=Y,title='Garden clip',desc='A fictional title\nSecond line')=>call(x,'create',record,0,req,provider,pid,title,desc,true,true);
const edit=(x,rev=1,req=S,pid=V)=>call(x,'edit',D,rev,req,'vimeo',pid,'Revised title','Fictional description',true,true);
const G=id(101),H=id(102),P=id(103),L=id(104),F=id(105),now='2026-12-29T11:52:00Z';
const read=(x,source=D)=>scalar(x,'select public.sb_v11_private_external_group_assignment($1,$2,null,null,null,null,false)',['read',source]);
const save=(x,sourceRev,assignRev,refs,req=id(201),confirm=true,source=D)=>scalar(x,'select public.sb_v11_private_external_group_assignment($1,$2,$3,$4,$5::jsonb,$6,$7)',['save',source,sourceRev,assignRev,JSON.stringify(refs),req,confirm]);
const choose=(state,id)=>{const {kind,fingerprint}=state.choices.find(c=>c.id===id);return{kind,id,fingerprint};};
const addGroup=(x,g,owner,kind,name='Group')=>q(x,'insert into public.sb_v11_creator_groups(id,owner_id,kind,name,created_at) values($1,$2,$3,$4,$5)',[g,owner,kind,name,now]);
try{
 for(const f of ['fixture.sql','private-external-drafts.sql','private-external-group-association.sql','reverse-group-links.sql','private-mixed-group-order720.sql','private-mixed-group-queue721.sql','private-studio-mixed-binding722.sql','private-studio-mixed-summary722.sql'])await q(db,await fs.readFile(f,'utf8'));
 await q(db,'alter table public.sb_movies add column v11_visibility_intent text,add column duration_seconds integer');
 await q(db,await fs.readFile('private-studio-mixed-release-review724.sql','utf8'));
 await q(db,await fs.readFile('../studio-mixed-review724/candidate/supabase-migrations/20261225192428_sb_v11_video_rights_declarations.sql','utf8'));
 await q(db,await fs.readFile('private-studio-mixed-rights-review725.sql','utf8'));
 await q(db,await fs.readFile('private-studio-mixed-capture-projection727.sql','utf8'));
 await q(db,await fs.readFile('private-studio-mixed-capture-combine727.sql','utf8'));
 // Only disposable table shape prerequisites. The production V1 functions are exact read-only definitions.
 await q(db,`alter table public.sb_profiles add column role text,add column admin_level text;
 alter table public.sb_movies add column channel_id uuid;
 create table public.sb_playlists(id uuid primary key,owner_id uuid,name text,is_public boolean);
 create table public.sb_playlist_movies(playlist_id uuid references public.sb_playlists(id),movie_id uuid references public.sb_movies(id),sort_order int);
 create table public.sb_channels(id uuid primary key,owner_id uuid,name text,is_official boolean);
 create table public.sb_collections(id uuid primary key,created_by uuid,name text);
 create table public.sb_collection_movies(collection_id uuid references public.sb_collections(id),movie_id uuid references public.sb_movies(id),sort_order int);
 alter table public.sb_movies add foreign key(channel_id) references public.sb_channels(id);
 alter table public.sb_v11_creator_groups add unique(id,owner_id);
 alter table public.sb_v11_creator_group_titles add foreign key(group_id,owner_id) references public.sb_v11_creator_groups(id,owner_id);`);
 await q(db,await fs.readFile('fixture-real-v1-builder727.sql','utf8'));
 await q(db,await fs.readFile('private-studio-native-capture-lock727.sql','utf8'));
 await q(db,await fs.readFile('private-studio-mixed-capture-prepare727.sql','utf8'));
 await q(db,await fs.readFile('private-studio-mixed-frozen-labels729.sql','utf8'));
 await q(db,await fs.readFile('fixture-real-v1-candidate729.sql','utf8'));
 await q(db,`create function public.fixture_prepare_exact_capture(p_site uuid,p_revision bigint,p_stamp text) returns jsonb language plpgsql security definer set search_path='' as $$
 declare mixed jsonb;legacy jsonb;draft jsonb; combined jsonb;
 begin
 combined:=sb_v11_external_private.prepare_studio_mixed_capture(p_site,p_revision,p_stamp);
 select settings_json into draft from public.sb_site_pages where id=p_site and owner_id=auth.uid() and v11_revision=p_revision;
 legacy:=sb_v11_group_guard.build_release_manifest(auth.uid(),draft);
 return jsonb_build_object('native',legacy,'combined',combined);
 end$$;
 revoke all on function public.fixture_prepare_exact_capture(uuid,bigint,text) from public,anon,authenticated,service_role;
 grant execute on function public.fixture_prepare_exact_capture(uuid,bigint,text) to authenticated;`);

 // Disposable test wrapper simulates a later internal definer call. NOT present in product migration.
 await q(db,"create function public.fixture_capture_projection(p_site uuid,p_revision bigint,p_stamp text) returns jsonb language sql security definer set search_path='' as $$select sb_v11_external_private.project_studio_mixed_capture(p_site,p_revision,p_stamp)$$;revoke all on function public.fixture_capture_projection(uuid,bigint,text) from public,anon,authenticated,service_role;grant execute on function public.fixture_capture_projection(uuid,bigint,text) to authenticated");
 await q(db,"create temp table fixture_frozen_mixed(id uuid primary key,manifest jsonb not null,manifest_key text not null check(manifest_key=encode(sha256(convert_to(manifest::text,'UTF8')),'hex')))");

 for(const [u,s,email,owner] of [[A,SA,'a@example.invalid',true],[B,SB,'b@example.invalid',true],[C,SC,'c@example.invalid',false]]){await q(db,'insert into auth.users(id,email,email_confirmed_at)values($1,$2,now())',[u,email]);await q(db,'insert into auth.sessions(id,user_id) values($1,$2)',[s,u]);await q(db,'insert into sb_profiles(id,account_status,owner,role,admin_level) values($1,$2,$3,$4,$5)',[u,'active',owner,owner?'admin':'member',owner?'owner':null]);}
 await Promise.all([claim(a,A,SA,'a@example.invalid'),claim(aa,A,SA,'a@example.invalid'),claim(b,B,SB,'b@example.invalid')]);
 await create(a);await create(b,E,U,'youtube',Y);await addGroup(a,G,A,'channel','Own channel');await addGroup(a,H,A,'collection','Own collection');await addGroup(b,F,B,'channel','Foreign');
 await q(db,'insert into public.sb_v11_private_playlist_drafts(id,owner_id,legacy_playlist_id,standalone_name,revision,created_at) values($1,$2,null,$3,1,$4),($5,$2,$6,$7,1,$4)',[P,A,'Own playlist',now,L,id(999),'Copied legacy']);
 const initial=await read(a);assert.deepEqual(initial.choices.map(c=>c.id).sort(),[G,H,P].sort());assert.equal(initial.assignmentRevision,0);assert.equal(initial.assignedSourceRevision,null);assert.deepEqual(initial.refs,[]);assert.ok(!JSON.stringify(initial).includes(Y));assert.deepEqual((await read(aa)).choices,initial.choices);assert.deepEqual((await read(b,E)).choices.map(c=>c.id),[F]);await assert.rejects(read(b,D),/Unavailable/);
 const g=choose(initial,G),h=choose(initial,H),p=choose(initial,P),f=choose(await read(b,E),F);
 for(const refs of [[f],[g,g],[{...g,fingerprint:'0'.repeat(64)}],[{...g,id:L}],[{...g,providerId:Y}],[{...g,kind:'movie'}]])await assert.rejects(save(a,1,0,refs),/Invalid|Duplicate|Destination/);
 await assert.rejects(save(a,1,0,[g],id(201),false),/Invalid/);const first=await save(a,1,0,[p,g,h]);assert.equal(first.assignmentRevision,1);assert.equal(first.assignedSourceRevision,1);assert.equal(first.changed,true);assert.equal(first.refs.length,3);assert.deepEqual(await save(a,1,0,[h,p,g]),{...first,changed:false});await assert.rejects(save(a,1,1,[g],id(201)),/Request changed/);await assert.rejects(save(b,1,0,[g],id(201),true,D),/Unavailable/);
 assert.equal((await read(a)).refs.length,3);console.log('PASS typed owned standalone playlist/channel/collection, no legacy or provider id, explicit save/reopen exact canonical retry, malformed/foreign/duplicate/confirmation denied');


 const M=id(301),N=id(302),Q=id(303);await q(db,"insert into public.sb_movies(id,owner_id,status,title,v11_visibility_intent)values($1,$2,'published','Owned title 1','private'),($3,$2,'published','Owned title 2','public'),($4,$5,'published','Foreign title','public')",[M,A,N,Q,B]);
 await q(db,"update public.sb_movies set status='draft',v11_visibility_intent='public',tags=array['__sb_v11_owner_upload_v1'],video_url='https://stream.mux.com/fictional_source.m3u8',mux_playback_url='https://stream.mux.com/fictional_source.m3u8',duration_seconds=31 where id=$1",[M]);
 await q(db,"insert into public.sb_v11_creator_group_titles values($1,$2,$3,0),($1,$2,$4,1),($5,$2,$3,0)",[G,A,M,N,H]);
 await q(db,"update public.sb_v11_private_playlist_drafts set ordered_ids=array[$1]::uuid[],base_ids=array[]::uuid[] where id=$2",[M,P]);
 // Reassign exact current playlist fingerprint after explicit legacy playlist edit.
 const current=await read(a);await save(a,1,1,[choose(current,G),choose(current,H),choose(current,P)],id(250));
 const list=(x,k,g)=>scalar(x,'select public.sb_v11_private_mixed_group_order($1,$2,$3,null,null,null,null,false)',['read',k,g]);
 const change=(x,l,order,expected,req,action='save',yes=true)=>scalar(x,'select public.sb_v11_private_mixed_group_order($1,$2,$3,$4,$5,$6::jsonb,$7,$8)',[action,l.kind,l.groupId,l.scope,expected,order===null?null:JSON.stringify(order),req,yes]);
 const ref=x=>x.kind==='video'?{kind:x.kind,id:x.id,stamp:x.stamp}:{kind:x.kind,id:x.id,sourceRevision:x.sourceRevision,assignmentRevision:x.assignmentRevision};
 const LP=id(970),LC=id(971),LE=id(972),HG=id(973);
 await q(db,"insert into public.sb_playlists values($1,$2,'Prior playlist',false);",[LP,A]);
 await q(db,"insert into public.sb_playlist_movies values($1,$2,0)",[LP,N]);
 await q(db,"insert into public.sb_channels values($1,$2,'Prior channel',false)",[LC,A]);
 await q(db,"update public.sb_movies set channel_id=$1 where id=$2",[LC,N]);
 await q(db,"insert into public.sb_collections values($1,$2,'Prior collection')",[LE,A]);
 await q(db,"insert into public.sb_collection_movies values($1,$2,0)",[LE,N]);
 await addGroup(a,HG,A,'collection','Unmixed collection');
 await q(db,'insert into public.sb_v11_creator_group_titles values($1,$2,$3,0)',[HG,A,N]);

 const ch=await list(a,'channel',G);assert.equal(ch.state,'not-started');assert.equal(ch.orderedNative.length,2);assert.equal(ch.external.length,1);assert.deepEqual(ch.order,[]);assert.equal(ch.staleCount,0);
 const co=await list(a,'collection',H),pl=await list(a,'playlist',P);assert.equal(co.orderedNative.length,1);assert.equal(pl.orderedNative.length,1);assert.equal(pl.external.length,1);assert.ok(!JSON.stringify(ch).includes('providerId'));assert.ok(!JSON.stringify(ch).includes('mux_playback_url'));
 const mixed=[ref(ch.orderedNative[0]),ref(ch.external[0]),ref(ch.orderedNative[1])];
 await assert.rejects(change(a,ch,mixed.slice(0,2),0,id(401)),/Review|Invalid/);await assert.rejects(change(a,ch,[mixed[0],mixed[0],mixed[2]],0,id(401)),/Invalid/);await assert.rejects(change(a,ch,[mixed[0],{...mixed[1],sourceRevision:2},mixed[2]],0,id(401)),/Invalid/);await assert.rejects(change(a,ch,[{...mixed[0],id:Q},mixed[1],mixed[2]],0,id(401)),/Invalid/);await assert.rejects(change(a,ch,mixed,0,id(401),'save',false),/Invalid/);
 const r=await change(a,ch,mixed,0,id(401));assert.equal(r.revision,1);assert.deepEqual(r.order,mixed);assert.equal(r.changed,true);assert.deepEqual((await list(a,'channel',G)).order,mixed);assert.equal((await change(a,ch,mixed,0,id(401))).changed,false);await assert.rejects(change(a,ch,mixed.slice().reverse(),0,id(401)),/Request changed/);
 assert.deepEqual((await list(a,'channel',G)).orderedNative.map(x=>x.id),[M,N]);assert.equal((await list(a,'playlist',P)).state,'not-started');
 const queue=(x,l,rev,action='queue',index=null,reference=null,confirm=true)=>scalar(x,'select public.sb_v11_private_mixed_group_queue($1,$2,$3,$4,$5,$6,$7::jsonb,$8)',[action,l.kind,l.groupId,l.scope,rev,index,reference===null?null:JSON.stringify(reference),confirm]);
 const full=await queue(a,ch,1);assert.deepEqual(full.entries.map(ref),mixed);assert.deepEqual(full.entries.map(x=>x.title),['Owned title 1','Garden clip','Owned title 2']);assert.ok(!JSON.stringify(full).includes('providerId'));assert.ok(!JSON.stringify(full).includes(Y));
 for(let i=0;i<mixed.length;i++){const selected=await queue(a,ch,1,'select',i,mixed[i]);assert.deepEqual(ref(selected.entry),mixed[i]);assert.equal(selected.index,i);assert.ok(!('providerId' in selected));}
 const provider=await queue(a,ch,1,'load',1,mixed[1]);assert.equal(provider.providerId,Y);assert.deepEqual(ref(provider.entry),mixed[1]);assert.equal(provider.index,1);
 for(const attempt of [()=>queue(a,ch,1,'queue',null,null,false),()=>queue(a,ch,1,'load',0,mixed[0]),()=>queue(a,ch,1,'select',1,mixed[0]),()=>queue(a,ch,1,'select',3,mixed[1]),()=>queue(a,ch,1,'load',1,{...mixed[1],providerId:Y}),()=>queue(b,ch,1),()=>queue(a,ch,2),()=>queue(a,{...ch,scope:'0'.repeat(64)},1),()=>queue(a,pl,1)])await assert.rejects(attempt(),/Invalid|Unavailable|unavailable|changed/);
 // Same feature on each exact owned destination, no player or provider contact.
 for(const group of [co,pl]){const order=[ref(group.external[0]),ref(group.orderedNative[0])];const saveOther=await change(a,group,order,0,id(group.kind==='collection'?500:501));assert.equal(saveOther.revision,1);const data=await queue(a,group,1);assert.deepEqual(data.entries.map(ref),order);assert.equal((await queue(a,group,1,'load',0,order[0])).providerId,Y);}

 const SITE=id(900),PAGE=id(901),BLOCK=id(902),OTHER=id(903),PB=id(904),PAGE2=id(905),BLOCK2=id(906);
  const X=id(989);await q(db,"insert into public.sb_movies(id,owner_id,status,title,channel_id) values($1,$2,'draft','Fictional unpublished title',$3)",[X,A,LC]);
 const additional=[{id:id(980),type:'draft-video',sourceId:M},{id:id(981),type:'video',sourceId:N},{id:id(982),type:'playlist',sourceId:LP},{id:id(983),type:'channel',sourceId:LC},{id:id(984),type:'collection',sourceId:LE},{id:id(985),type:'draft-collection',sourceId:HG}];
 const doc={design:{name:'Fictional site'},pages:[{id:PAGE,mode:'video',blocks:[{id:BLOCK,type:'draft-channel',sourceId:G},{id:PB,type:'draft-playlist',sourceId:P}]},{id:PAGE2,mode:'video',blocks:[{id:BLOCK2,type:'draft-channel',sourceId:G},...additional]}]};
 await q(db,"insert into public.sb_site_pages(id,owner_id,slug,page_type,status,v11_revision,settings_json)values($1,$2,$3,'v11_account_draft','draft',1,$4::jsonb),($5,$6,$7,'v11_account_draft','draft',1,$4::jsonb)",[SITE,A,'v11-account-draft-'+A,JSON.stringify(doc),OTHER,B,'v11-account-draft-'+B]);
 // Same saved site first receives exactly the legacy V1 candidate before any active mixed binding.
 const V1=id(991),V2=id(992),V2retry=id(993),V2foreign=id(994);
 await q(db,'insert into public.sb_v11_private_playlist_placements values($1,$2,$3,$4)',['draft',SITE,A,P]);
 await q(db,'select sb_v11_group_guard.record_refs($1,$2,$3,$4::jsonb)',['draft',SITE,A,JSON.stringify(doc)]);
 await claim(a,A,SA,'a@example.invalid','false','service_role');
 assert.equal(await scalar(a,'select public.sb_v11_capture_release_candidate($1,$2,1,$3)',[A,SITE,V1]),1);
 assert.equal(await scalar(a,'select public.sb_v11_capture_release_candidate($1,$2,1,$3)',[A,SITE,id(990)]),1);
 const originalV1=(await q(db,'select * from public.sb_v11_release_candidates where id=$1',[V1])).rows[0];assert.equal(originalV1.group_manifest.version,1);
 assert.equal((await scalar(a,'select public.sb_v11_saved_release_draft($1,$2,$3)',[A,SITE,V1])).revision,1);
 await q(db,await fs.readFile('private-studio-mixed-candidate-storage729.sql','utf8'));
 await q(db,await fs.readFile('private-studio-mixed-candidate-read731.sql','utf8'));
 assert.deepEqual((await q(db,'select * from public.sb_v11_release_candidates where id=$1',[V1])).rows[0],originalV1);
 assert.equal((await scalar(a,'select public.sb_v11_saved_release_draft($1,$2,$3)',[A,SITE,V1])).revision,1);
 await claim(a,A,SA,'a@example.invalid');
 const studio=(x,action,rev=1,stamp=null,expected=null,scope=null,groupRev=null,request=null,confirm=false,site=SITE,block=BLOCK,page=PAGE)=>scalar(x,'select public.sb_v11_private_studio_mixed_binding($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)',[action,site,page,block,rev,stamp,expected,scope,groupRev,request,confirm]);
 const preview=await studio(a,'read');assert.equal(preview.status,'not-bound');assert.equal(preview.candidate.scope,ch.scope);assert.equal(preview.candidate.count,3);assert.ok(!JSON.stringify(preview).includes(Y));
 await assert.rejects(studio(b,'read'),/Site changed/);await assert.rejects(studio(a,'bind',1,preview.siteStamp,0,ch.scope,1,id(911),false),/Invalid/);
 const bound=await studio(a,'bind',1,preview.siteStamp,0,ch.scope,1,id(911),true);assert.equal(bound.status,'bound');assert.equal(bound.bindingRevision,1);assert.equal(bound.changed,true);
 assert.deepEqual(await studio(a,'bind',1,preview.siteStamp,0,ch.scope,1,id(911),true),{...bound,changed:false});
 assert.deepEqual((await studio(a,'queue',1,preview.siteStamp,1,null,null,null,true)).queue.entries.map(ref),mixed);
 const second=await studio(a,'read',1,null,null,null,null,null,false,SITE,BLOCK2,PAGE2);
 assert.equal(second.status,'not-bound');assert.equal(second.candidate.scope,preview.candidate.scope);assert.notEqual(second.siteStamp,preview.siteStamp);
 const bound2=await studio(a,'bind',1,second.siteStamp,0,ch.scope,1,id(941),true,SITE,BLOCK2,PAGE2);assert.equal(bound2.bindingRevision,1);
 assert.deepEqual((await studio(a,'queue',1,second.siteStamp,1,null,null,null,true,SITE,BLOCK2,PAGE2)).queue.entries.map(ref),mixed);
 await assert.rejects(studio(b,'queue',1,second.siteStamp,1,null,null,null,true,SITE,BLOCK2,PAGE2),/Site changed/);

 const review=(x,expected=null,site=SITE,rev=1)=>scalar(x,'select public.sb_v11_private_studio_mixed_release_review($1,$2,$3)',[site,rev,expected]);
 const projection=await review(a);assert.equal(projection.state,'current');assert.equal(projection.publishEnabled,false);assert.equal(projection.placements.length,2);assert.match(projection.reviewStamp,/^[a-f0-9]{64}$/);assert.deepEqual(await review(aa,projection.reviewStamp),projection);
 for(const placement of projection.placements){assert.equal(placement.state,'current');assert.equal(placement.entries.length,3);assert.ok(placement.entries.some(e=>e.audience==='owner-only'&&e.hold==='private-external-link'));assert.ok(placement.entries.some(e=>e.audience==='owner-only'&&e.hold==='private-native'));assert.ok(placement.entries.some(e=>e.audience==='public-intent'&&e.hold==='separate-public-proof-required'));for(const [pos,e] of placement.entries.entries()){assert.equal(e.position,pos);assert.deepEqual(Object.keys(e).sort(),['audience','hold','kind','position','title']);}}
 assert.ok(!JSON.stringify(projection).includes(Y)&&!JSON.stringify(projection).includes(V)&&!JSON.stringify(projection).includes(M)&&!JSON.stringify(projection).includes(D));
 await assert.rejects(review(b,projection.reviewStamp),/Site changed|Denied/);assert.equal((await review(b,null,OTHER)).state,'empty');
 await assert.rejects(review(a,'unsafe'),/Invalid review/);assert.equal((await review(a,'0'.repeat(64))).state,'changed');
 const rightsReview=(x,expected=null,site=SITE,rev=1)=>scalar(x,'select public.sb_v11_private_studio_mixed_rights_review($1,$2,$3)',[site,rev,expected]);
 const rightsDraft=(x,action,id=null,revision=null,source=null,confirm=null)=>scalar(x,'select public.sb_v11_video_rights_draft($1,$2,$3,$4,$5)',[action,id,revision,source,confirm]);
 const rr=await rightsReview(a);assert.equal(rr.state,'current');assert.equal(rr.publishEnabled,false);
 const entry=(v,title)=>v.placements[0].entries.find(e=>e.title===title);
 const title='Owned title 1';
 assert.deepEqual(entry(rr,title),{position:0,kind:'video',title,audience:'owner-only',hold:'private-native',requestedVisibility:'public',rightsState:'not-recorded'});
 assert.equal(entry(rr,'Owned title 2').rightsState,'not-eligible');assert.equal(entry(rr,'Garden clip').rightsState,'private-link-only');
 for(const placement of rr.placements)for(const e of placement.entries)assert.deepEqual(Object.keys(e).sort(),['audience','hold','kind','position','requestedVisibility','rightsState','title']);
 assert.deepEqual(await rightsReview(aa,rr.reviewStamp),rr);await assert.rejects(rightsReview(b,rr.reviewStamp),/Site changed|Denied/);
 const beforeRights=await rightsDraft(a,'read');const decl=beforeRights.items.find(e=>e.id===M);assert.equal(decl.state,'not-recorded');assert.equal(decl.intent,'public');
 assert.ok(!JSON.stringify(rr).includes(decl.sourceVersion)&&!JSON.stringify(rr).includes('fictional_source')&&!JSON.stringify(rr).includes(M)&&!JSON.stringify(rr).includes(Y));
 assert.equal((await rightsDraft(a,'declare',M,0,decl.sourceVersion,true)).state,'declared');
 const changedRights=await rightsReview(a,rr.reviewStamp);assert.equal(changedRights.state,'changed');assert.deepEqual(changedRights.placements,[]);assert.equal(changedRights.publishEnabled,false);
 const recorded=await rightsReview(a);assert.equal(entry(recorded,title).rightsState,'current-declaration');assert.equal(entry(recorded,title).audience,'owner-only');assert.equal(recorded.publishEnabled,false);
 assert.deepEqual(await review(a,projection.reviewStamp),projection);
 const project=(x,stamp,site=SITE,revision=1)=>scalar(x,'select public.fixture_capture_projection($1,$2,$3)',[site,revision,stamp]);
 const frozen=await project(a,recorded.reviewStamp);assert.deepEqual(await project(aa,recorded.reviewStamp),frozen);
 const mf=frozen.manifest;assert.equal(mf.version,1);assert.equal(mf.scope,'mixed-bindings-only');assert.equal(mf.audience,'owner-only');assert.equal(mf.publication,'held');assert.equal(mf.siteId,SITE);assert.equal(mf.siteRevision,1);assert.equal(mf.reviewStamp,recorded.reviewStamp);assert.match(mf.designSha,/^[a-f0-9]{64}$/);assert.match(frozen.manifestKey,/^[a-f0-9]{64}$/);assert.equal(mf.placements.length,2);
 for(const placement of mf.placements){assert.equal(placement.kind,'channel');assert.equal(placement.groupId,G);assert.equal(placement.entries.length,3);assert.deepEqual(placement.entries.map(e=>e.ref.id),mixed.map(e=>e.id));for(const [pos,e] of placement.entries.entries()){assert.equal(e.position,pos);assert.equal(e.audience,'owner-only');assert.equal(e.title,recorded.placements[0].entries[pos].title);assert.equal(e.ref.kind,mixed[pos].kind);if(e.ref.kind==='external'){assert.equal(e.ref.sourceRevision,mixed[pos].sourceRevision);assert.equal(e.ref.assignmentRevision,mixed[pos].assignmentRevision);assert.equal(e.rightsState,'private-link-only');}else assert.equal(e.ref.stamp,mixed[pos].stamp);}}
 assert.ok(!JSON.stringify(frozen).includes(Y)&&!JSON.stringify(frozen).includes(V)&&!JSON.stringify(frozen).includes('fictional_source')&&!JSON.stringify(frozen).includes(decl.sourceVersion)&&!JSON.stringify(frozen).includes('providerId'));
 assert.equal(await scalar(db,"select encode(sha256(convert_to($1::jsonb::text,'UTF8')),'hex')",[JSON.stringify(mf)]),frozen.manifestKey);
 // Real deployed V1 build with production definitions and exact caller-authenticated V2 projection in one SQL transaction.
 const prepared=await scalar(a,'select public.fixture_prepare_exact_capture($1,1,$2)',[SITE,recorded.reviewStamp]);
 const nativeV1=prepared.native,nativeTitles=nativeV1.groups[0].titles;
 await assert.rejects(q(a,'select sb_v11_external_private.prepare_studio_mixed_capture($1,1,$2)',[SITE,recorded.reviewStamp]),/permission denied/);
 await assert.rejects(scalar(a,'select public.fixture_prepare_exact_capture($1,1,$2)',[SITE,'0'.repeat(64)]),/capture is held/);
 assert.equal(nativeV1.version,1);assert.equal(nativeV1.groups.length,9);
 assert.deepEqual(nativeTitles.map(x=>x.titleId),[M,N]);assert.equal(nativeTitles[0].privateUpload,true);assert.equal(nativeTitles[0].audienceIntent,'public');assert.match(nativeTitles[0].sourceVersion,/^[a-f0-9]{64}$/);assert.equal(nativeTitles[1].sourceVersion,null);
 assert.deepEqual(nativeV1.groups[1].titles,[nativeTitles[0]]);assert.equal(nativeV1.groups[1].kind,'private-playlist');
 assert.deepEqual(nativeV1.groups.slice(3).map(x=>x.kind),['private-video','video','playlist','existing-channel','existing-collection','collection']);
 assert.deepEqual(nativeV1.groups.slice(3).map(x=>x.titles.map(y=>y.titleId)),[[M],[N],[N],[N],[N],[N]]);
 assert.deepEqual(nativeV1.groups.slice(3).map(x=>x.titles.map(y=>y.sourceVersion)),[[nativeTitles[0].sourceVersion],[null],[null],[null],[null],[null]]);
 assert.equal(nativeV1.groups[5].groupAudience,'private');assert.equal(nativeV1.groups[6].official,false);

 assert.equal(prepared.combined.manifest.version,2);assert.deepEqual(prepared.combined.manifest.groups,nativeV1.groups);assert.deepEqual(prepared.combined.manifest.mixed,mf);
 const frozenLabels=(manifest=prepared.combined.manifest,key=prepared.combined.manifestKey,draft=doc)=>scalar(db,'select sb_v11_external_private.project_frozen_mixed_labels($1::jsonb,$2::jsonb,$3)',[JSON.stringify(draft),JSON.stringify(manifest),key]);
 const capture=(x,reviewStamp=recorded.reviewStamp,candidateId=V2,confirm=true,site=SITE,revision=1)=>scalar(x,'select public.sb_v11_capture_studio_mixed_candidate($1,$2,$3,$4,$5)',[site,revision,reviewStamp,candidateId,confirm]);
 await assert.rejects(capture(a,recorded.reviewStamp,V2,false),/Invalid capture request/);
 await assert.rejects(capture(b,recorded.reviewStamp,V2foreign),/Denied|Site changed/);
 await assert.rejects(capture(a,'0'.repeat(64),V2),/capture is held/);
 await assert.rejects(capture(a,recorded.reviewStamp,V1),/Candidate unavailable/);
 const concurrent=await Promise.all([capture(a),capture(aa)]);const firstV2=concurrent.find(x=>x.changed);assert.deepEqual(firstV2,{ok:true,id:V2,revision:1,version:2,changed:true,publishEnabled:false});assert.equal(validMixedCapture(firstV2,1),true);assert.equal(validMixedCapture({...firstV2,publishEnabled:true},1),false);assert.equal(concurrent.filter(x=>x.changed).length,1);assert.deepEqual(concurrent.find(x=>!x.changed),{...firstV2,changed:false});
 assert.deepEqual(await capture(aa),{...firstV2,changed:false});assert.deepEqual(await capture(aa,recorded.reviewStamp,V2retry),{...firstV2,changed:false});
 const storedV2=(await q(db,'select * from public.sb_v11_release_candidates where id=$1',[V2])).rows[0];
 assert.deepEqual(storedV2.group_manifest,prepared.combined.manifest);assert.equal(storedV2.group_manifest_key,prepared.combined.manifestKey);
 assert.deepEqual((await q(db,'select * from public.sb_v11_release_candidates where id=$1',[V1])).rows[0],originalV1);
 assert.equal(await scalar(db,'select count(*)::int from public.sb_v11_release_candidates where owner_id=$1 and site_id=$2',[A,SITE]),2);
 assert.equal(await scalar(db,'select count(*)::int from sb_v11_external_private.frozen_candidate_links where candidate_id=$1 and owner_id=$2 and source_id=$3 and source_revision=$4 and assignment_revision=$5',[V2,A,D,mixed[1].sourceRevision,mixed[1].assignmentRevision]),2);
 assert.equal(await scalar(db,"select count(*)::int from public.sb_v11_group_placements where scope='release' and reference_id=$1",[V2]),2);
 assert.equal(await scalar(db,"select count(*)::int from public.sb_v11_private_playlist_placements where scope='release' and reference_id=$1",[V2]),1);
 await assert.rejects(q(db,'update public.sb_v11_release_candidates set group_manifest_key=$2 where id=$1',[V2,'0'.repeat(64)]),/Frozen release cannot be changed/);
 await assert.rejects(q(db,'insert into public.sb_v11_release_candidates(id,owner_id,site_id,revision,snapshot,group_manifest,group_manifest_key) values($1,$2,$3,1,$4::jsonb,$5::jsonb,$6)',[id(996),A,SITE,JSON.stringify(doc),JSON.stringify(storedV2.group_manifest),storedV2.group_manifest_key]),/requires current owner/);
 await assert.rejects(q(a,'select * from public.sb_v11_release_candidates'),/permission denied/);await assert.rejects(q(a,'select * from sb_v11_external_private.frozen_candidate_links'),/permission denied/);
 await claim(aa,A,SA,'a@example.invalid','false','service_role');
 await assert.rejects(capture(aa),/permission denied/);
 assert.equal(await scalar(aa,'select public.sb_v11_saved_release_draft($1,$2,$3)',[A,SITE,V2]),null);
 assert.equal(await scalar(aa,'select public.sb_v11_check_release_candidate($1,$2,$3)',[A,SITE,V2]),null);
 assert.equal(await scalar(aa,'select public.sb_v11_restore_design_preflight($1,$2,$3,1)',[A,SITE,V2]),null);
 assert.equal(await scalar(aa,'select public.sb_v11_capture_release_candidate($1,$2,1,$3)',[A,SITE,V2retry]),0);assert.equal(await scalar(db,'select count(*)::int from public.sb_v11_release_candidates where id=$1',[V2retry]),0);
 await claim(aa,A,SA,'a@example.invalid');
 console.log('PASS actual candidate V1 preserved byte-for-byte, current authenticated V2 capture and exact retry/dedup, native and external frozen dependencies, no raw/service write, legacy readers fail closed');
 const readCandidate=(x,action='inspect',candidate=V2,site=SITE)=>scalar(x,'select public.sb_v11_read_studio_mixed_candidate($1,$2,$3)',[action,site,candidate]);
 const listCandidates=(x,site=SITE)=>readCandidate(x,'list',null,site);
 const actualList=await listCandidates(a);assert.equal(validVersionedList(actualList,SITE),true);assert.equal(validVersionedList({...actualList,candidates:[...actualList.candidates,actualList.candidates[0]]},SITE),false);assert.deepEqual(actualList.candidates.map(x=>[x.id,x.version]),[[V2,2],[V1,1]]);assert.equal(actualList.siteId,SITE);assert.equal(actualList.revision,1);
 assert.deepEqual(await listCandidates(aa),actualList);await assert.rejects(listCandidates(b),/Candidate unavailable|Denied/);await assert.rejects(readCandidate(a,'list',V2),/Invalid candidate request/);
 const initialRead=await readCandidate(a);assert.equal(validMixedRead(initialRead,V2),true);assert.equal(validMixedRead({...initialRead,sourceVersion:'secret'},V2),false);assert.equal(validMixedRead({...initialRead,comparison:'earlier'},V2),false);assert.equal(validMixedRead({...initialRead,publishEnabled:true},V2),false);const malformed=structuredClone(initialRead);malformed.historical.groups[0].entries[1].position=8;assert.equal(validMixedRead(malformed,V2),false);malformed.historical.groups[0].entries[1].position=1;malformed.current.groups[0].entries[1].sourceState='metadata-match';assert.equal(validMixedRead(malformed,V2),false);assert.equal(initialRead.comparison,'matches');assert.equal(initialRead.publishEnabled,false);assert.equal(initialRead.restoreEnabled,false);
 assert.deepEqual(initialRead.historical,await frozenLabels());assert.equal(initialRead.current.metadataOnly,true);assert.equal(initialRead.current.groups.length,9);
 assert.deepEqual(initialRead.current.groups[0].entries.map(x=>x.sourceState),['metadata-match','reference-match','unrecorded']);
 assert.deepEqual(initialRead.current.groups[0].entries.map(x=>x.rightsState),['current-declaration','private-link-only','not-eligible']);
 assert.ok(!JSON.stringify(initialRead).includes(M)&&!JSON.stringify(initialRead).includes(D)&&!JSON.stringify(initialRead).includes(Y)&&!JSON.stringify(initialRead).includes(nativeTitles[0].sourceVersion));
 assert.deepEqual(await readCandidate(aa),initialRead);
 const exported=await readCandidate(a,'export');assert.deepEqual(exported,{...initialRead,snapshot:doc});assert.equal(validMixedRead(exported,V2,true),true);assert.equal(validMixedRead(exported,V2),false);
 await assert.rejects(readCandidate(b),/Candidate unavailable|Denied/);await assert.rejects(readCandidate(a,'inspect',V1),/Candidate unavailable/);await assert.rejects(readCandidate(a,'publish'),/Invalid candidate request/);
 await q(db,'begin');
 try{await q(db,'delete from sb_v11_external_private.frozen_candidate_links where candidate_id=$1 and page_id=$2',[V2,PAGE]);
  await claim(db,A,SA,'a@example.invalid');await assert.rejects(readCandidate(db),/Frozen references unavailable/);
 }finally{await q(db,'rollback');await q(db,'reset role');}
 assert.deepEqual(await readCandidate(a),initialRead);
 const expired=id(959);await q(db,'insert into auth.sessions(id,user_id) values($1,$2)',[expired,A]);await claim(aa,A,expired,'a@example.invalid');await q(db,'delete from auth.sessions where id=$1',[expired]);await assert.rejects(readCandidate(aa),/Denied/);await claim(aa,A,SA,'a@example.invalid');
 console.log('PASS real scoped saved V2 inspection/export, exact historical order, separate current source/rights label comparison, foreign and legacy ID denial; no provider/source tokens or publish/restore access');
 const display=await frozenLabels();assert.equal(display.version,2);assert.equal(display.captured,true);assert.equal(display.historicalOnly,true);assert.equal(display.publishEnabled,false);assert.equal(display.audience,'owner-only');assert.equal(display.publication,'held');
 assert.equal(display.groups.length,9);assert.deepEqual(display.groups[0].entries.map(v=>v.title),['Owned title 1','Garden clip','Owned title 2']);assert.deepEqual(display.groups[0].entries.map(v=>v.kind),['video','external','video']);
 assert.equal(display.groups[0].entries[0].historicalRightsState,'current-declaration');assert.equal(display.groups[0].entries[0].requestedVisibility,'public');assert.equal(display.groups[0].entries[1].historicalRightsState,'private-link-only');
 assert.equal(display.groups[1].mixed,false);assert.equal(display.groups[1].entries[0].historicalRightsState,'not-captured');assert.equal(display.groups[2].mixed,true);
 for(const group of display.groups)for(const entry of group.entries){assert.equal(entry.audience,'owner-only');assert.deepEqual(Object.keys(entry).sort(),['audience','historicalRightsState','hold','kind','position','requestedVisibility','title']);}
 assert.ok(!JSON.stringify(display).includes(Y)&&!JSON.stringify(display).includes(M)&&!JSON.stringify(display).includes(D)&&!JSON.stringify(display).includes(nativeTitles[0].sourceVersion));
 assert.equal(await frozenLabels(prepared.combined.manifest,'0'.repeat(64)),null);assert.equal(await frozenLabels({...prepared.combined.manifest,publication:'public'}),null);assert.equal(await frozenLabels(prepared.combined.manifest,prepared.combined.manifestKey,{...doc,changed:true}),null);
 const digest=async x=>scalar(db,"select encode(sha256(convert_to($1::jsonb::text,'UTF8')),'hex')",[JSON.stringify(x)]);
 for(const field of ['rightsState','hold']){
  const bad=structuredClone(prepared.combined.manifest);bad.mixed.placements[0].entries[0][field]=null;
  bad.mixedManifestKey=await digest(bad.mixed);assert.equal(await frozenLabels(bad,await digest(bad)),null);
 }
 await assert.rejects(q(a,'select sb_v11_external_private.project_frozen_mixed_labels($1::jsonb,$2::jsonb,$3)',[JSON.stringify(doc),JSON.stringify(prepared.combined.manifest),prepared.combined.manifestKey]),/permission denied/);
 console.log('PASS immutable V2 historical label projection uses mixed order and all unmixed native blocks, masks IDs/fingerprints, private held and no rights/access inference, malformed/stale hash denied');
 assert.deepEqual(await scalar(aa,'select public.fixture_prepare_exact_capture($1,1,$2)',[SITE,recorded.reviewStamp]),prepared);
 await assert.rejects(scalar(b,'select public.fixture_prepare_exact_capture($1,1,$2)',[SITE,recorded.reviewStamp]),/Site changed|Denied/);
 assert.ok(!JSON.stringify(prepared).includes('fictional_source')&&!JSON.stringify(prepared).includes(Y));
 console.log('PASS exact deployed V1 builder and V2 projection in one native authenticated transaction; stored native source fingerprint retained; all eight supported native block types and full mixed order preserved');
 // Exact native lock coverage: direct V7-style raw legacy membership and unpublished channel rows.
 const writer=new pg.Client(cfg);await writer.connect();const writerPid=await scalar(writer,'select pg_backend_pid()');
 const assertWriterWaits=async(sql,params)=>{
  await q(writer,'begin');await q(a,'begin');
  const captured=await scalar(a,'select public.fixture_prepare_exact_capture($1,1,$2)',[SITE,recorded.reviewStamp]);assert.deepEqual(captured,prepared);
  const work=q(writer,sql,params);
  let waiting=false;
  try{for(let i=0;i<60;i++){if(await scalar(db,'select wait_event_type from pg_stat_activity where pid=$1',[writerPid])==='Lock'){waiting=true;break;}await new Promise(r=>setTimeout(r,30));}
   assert.equal(waiting,true,'native capture must hold exact legacy parent/member/source row lock');
  }finally{await q(a,'commit');await work;await q(writer,'rollback');}
 };
 try{
  await assertWriterWaits('insert into public.sb_playlist_movies values($1,$2,1)',[LP,X]);
  await assertWriterWaits('update public.sb_playlist_movies set sort_order=2 where playlist_id=$1 and movie_id=$2',[LP,N]);
  await assertWriterWaits("update public.sb_movies set status='published' where id=$1",[X]);
  await assertWriterWaits('insert into public.sb_movies(id,owner_id,status,title,channel_id) values($1,$2,$3,$4,$5)',[id(990),A,'published','Fictional competing channel title',LC]);
  await assertWriterWaits('insert into public.sb_v11_creator_group_titles values($1,$2,$3,1)',[HG,A,X]);
 }finally{await writer.end();}
 console.log('PASS real FK phantom/member/order locks on legacy playlist, existing channel including unpublished status, and unmixed draft group; separate writer waits then rolls back; no data published');
 const combine=(draft=doc,native=nativeV1,mixedEvidence=frozen)=>scalar(db,'select sb_v11_external_private.combine_studio_mixed_capture($1::jsonb,$2::jsonb,$3::jsonb)',[JSON.stringify(draft),JSON.stringify(native),JSON.stringify(mixedEvidence)]);
 const complete=await combine();assert.deepEqual(complete,prepared.combined);assert.equal(complete.manifest.version,2);assert.equal(complete.manifest.audience,'owner-only');assert.equal(complete.manifest.publication,'held');assert.deepEqual(complete.manifest.groups,nativeV1.groups);assert.deepEqual(complete.manifest.mixed,mf);assert.equal(complete.manifest.mixedManifestKey,frozen.manifestKey);assert.match(complete.manifestKey,/^[a-f0-9]{64}$/);
 assert.deepEqual(await combine(),complete);
 assert.equal(await combine(doc,{...nativeV1,groups:nativeV1.groups.filter(g=>g.blockId!==PB)}),null);
 assert.equal(await combine(doc,{...nativeV1,groups:[...nativeV1.groups,nativeV1.groups[0]]}),null);
 assert.equal(await combine({...doc,changed:true},nativeV1),null);
 for(const titles of [[nativeTitles[0]],[...nativeTitles,{...nativeTitles[1],titleId:Q}],[{...nativeTitles[0],title:'wrong'},nativeTitles[1]],[{...nativeTitles[0],audienceIntent:'private'},nativeTitles[1]]]){
  assert.equal(await combine(doc,{...nativeV1,groups:[{...nativeV1.groups[0],titles},...nativeV1.groups.slice(1)]}),null);
 }
 assert.equal(await combine(doc,nativeV1,{...frozen,manifestKey:'0'.repeat(64)}),null);
 await assert.rejects(q(a,'select sb_v11_external_private.combine_studio_mixed_capture($1::jsonb,$2::jsonb,$3::jsonb)',[JSON.stringify(doc),JSON.stringify(nativeV1),JSON.stringify(frozen)]),/permission denied/);
 console.log('PASS internal local V2 combination retains all V1 groups including unmixed, exact native source membership and visibility, mixed typed order, wrong site/omission/duplicate/tampered digest denied; no existing storage or reader changes');
 await q(db,'insert into fixture_frozen_mixed values($1,$2::jsonb,$3)',[id(960),JSON.stringify(mf),frozen.manifestKey]);
 await assert.rejects(project(b,recorded.reviewStamp),/Site changed|Denied/);await assert.rejects(project(a,'0'.repeat(64)),/capture is held/);await assert.rejects(project(a,'bad'),/Invalid mixed capture projection/);
 await assert.rejects(q(a,'select sb_v11_external_private.project_studio_mixed_capture($1,1,$2)',[SITE,recorded.reviewStamp]),/permission denied/);
 await assert.rejects(q(db,"insert into public.sb_v11_release_candidates(id,owner_id,site_id,revision,snapshot) values($1,$2,$3,1,$4)",[id(997),A,SITE,JSON.stringify(doc)]),/capture unavailable/);
 console.log('PASS internal exact scoped mixed capture proposal, typed native/external refs and rights review with private-only audience; no provider/source tokens; existing capture remains blocked, no direct function grant');

 await assert.rejects(rightsDraft(b,'withdraw',M,1,decl.sourceVersion,true),/Denied/);
 const competingPid=await scalar(aa,'select pg_backend_pid()');
 await q(a,'begin');
 const locked=await project(a,recorded.reviewStamp);assert.deepEqual(locked,frozen);
 const competing=rightsDraft(aa,'withdraw',M,1,decl.sourceVersion,true);
 try{
  let waiting=false;for(let i=0;i<60;i++){const state=await scalar(db,"select wait_event_type from pg_stat_activity where pid=$1",[competingPid]);if(state==='Lock'){waiting=true;break;}await new Promise(r=>setTimeout(r,30));}
  assert.equal(waiting,true,'concurrent declaration mutation must wait while projection owns exact row locks');
 }finally{await q(a,'commit');}
 assert.equal((await competing).state,'withdrawn');
 console.log('PASS concurrent rights withdrawal waits behind exact capture projection source lock; new capture stale after commit');
 await assert.rejects(project(a,recorded.reviewStamp),/capture is held/);
 const withdrawn=await rightsReview(a);assert.equal(entry(withdrawn,title).rightsState,'withdrawn');assert.equal((await rightsReview(a,recorded.reviewStamp)).state,'changed');assert.equal(withdrawn.publishEnabled,false);assert.equal((await capture(a,withdrawn.reviewStamp,id(950))).changed,true);
 assert.equal((await rightsDraft(a,'declare',M,2,decl.sourceVersion,true)).revision,3);
 const declaredAgain=await rightsReview(a);assert.equal(entry(declaredAgain,title).rightsState,'current-declaration');assert.notEqual(declaredAgain.reviewStamp,recorded.reviewStamp);assert.equal((await capture(a,declaredAgain.reviewStamp,id(951))).changed,true);
 console.log('PASS existing owner-authored rights declaration missing/declared/withdrawn/re-declared, exact private audience remains owner only and old review remains intact; source fingerprint and provider ID withheld, stale digest clears');
 const changed2=await studio(a,'detach',1,second.siteStamp,1,null,null,id(942),true,SITE,BLOCK2,PAGE2);assert.equal(changed2.status,'not-bound');
 const old=await review(a,projection.reviewStamp);assert.equal(old.state,'changed');assert.deepEqual(old.placements,[]);assert.equal(old.reviewStamp,null);assert.equal(old.publishEnabled,false);
 const fresh=await review(a);assert.equal(fresh.placements.length,1);assert.equal(fresh.placements[0].pageId,PAGE);assert.equal(fresh.state,'current');
 const orderNow=await list(a,'channel',G);const reordered=await change(a,orderNow,mixed.slice().reverse(),orderNow.revision,id(943));assert.equal(reordered.revision,2);
 const staleOrder=await review(a,fresh.reviewStamp);assert.equal(staleOrder.state,'changed');assert.deepEqual(staleOrder.placements,[]);
 const reopenOrder=await review(a);assert.equal(reopenOrder.state,'needs-review');assert.deepEqual(reopenOrder.placements[0].entries,[]);
 const rebindRead=await studio(a,'read');assert.equal(rebindRead.candidate.revision,2);
 await studio(a,'bind',1,rebindRead.siteStamp,rebindRead.bindingRevision,rebindRead.candidate.scope,2,id(944),true);
 const reReviewed=await review(a);assert.equal(reReviewed.state,'current');assert.deepEqual(reReviewed.placements[0].entries.map(x=>x.title),fresh.placements[0].entries.map(x=>x.title).reverse());
 const beforeSourceChange=await rightsReview(a);
 await q(db,"update public.sb_movies set duration_seconds=32 where id=$1",[M]);
 const sourceChanged=await rightsReview(a,beforeSourceChange.reviewStamp);assert.equal(sourceChanged.state,'changed');assert.deepEqual(sourceChanged.placements,[]);
 await q(db,"update public.sb_movies set v11_visibility_intent=null where id=$1",[N]);
 const newScope=await list(a,'channel',G);assert.equal(newScope.state,'needs-review');
 const newOrder=newScope.orderedNative.map(ref);const updatedMixed=[newOrder[1],ref(newScope.external[0]),newOrder[0]];await change(a,newScope,updatedMixed,newScope.revision,id(947));
 const newBinding=await studio(a,'read');await studio(a,'bind',1,newBinding.siteStamp,newBinding.bindingRevision,newBinding.candidate.scope,newBinding.candidate.revision,id(948),true);
 const currentRights=await rightsReview(a);assert.equal(entry(currentRights,title).rightsState,'source-changed');assert.equal(currentRights.publishEnabled,false);
 await assert.rejects(project(a,beforeSourceChange.reviewStamp),/capture is held/);
 const currentFrozen=await project(a,currentRights.reviewStamp);assert.equal((await capture(a,currentRights.reviewStamp,id(952))).changed,true);assert.equal((await q(db,'select group_manifest from public.sb_v11_release_candidates where id=$1',[id(952)])).rows[0].group_manifest.mixed.placements[0].entries.find(e=>e.ref.id===N).hold,'audience-unrecorded');assert.notEqual(currentFrozen.manifestKey,frozen.manifestKey);
 assert.deepEqual(await frozenLabels(),display,'historic label projection cannot change after actual source/rights/reorder');
 await assert.rejects(capture(a,recorded.reviewStamp,V2),/capture is held/);
 assert.deepEqual((await q(db,'select * from public.sb_v11_release_candidates where id=$1',[V2])).rows[0],storedV2);
 assert.equal(await scalar(db,'select count(*)::int from sb_v11_external_private.frozen_candidate_links where candidate_id=$1',[V2]),2);
 const afterSource=await readCandidate(a);assert.equal(afterSource.comparison,'changed');assert.deepEqual(afterSource.historical,initialRead.historical);assert.equal(afterSource.current.groups[0].entries[0].sourceState,'source-changed');assert.equal(afterSource.current.groups[0].entries[0].rightsState,'source-changed');
 const preserved=(await q(db,'select manifest,manifest_key from fixture_frozen_mixed where id=$1',[id(960)])).rows[0];
 assert.deepEqual(preserved,{manifest:mf,manifest_key:frozen.manifestKey});
 assert.ok(preserved.manifest.placements[0].entries.some(e=>e.rightsState==='current-declaration'&&e.audience==='owner-only'));
 assert.ok(currentFrozen.manifest.placements[0].entries.some(e=>e.rightsState==='source-changed'&&e.audience==='owner-only'));
 console.log('PASS historical fixture snapshot and exact digest remain immutable across rights withdrawal, re-declaration, detach, reorder and source change; new capture projection requires fresh current review and never confers public access');

 assert.equal(await scalar(db,'select count(*)::int from public.sb_v11_release_candidates where owner_id=$1 and site_id=$2',[A,SITE]),5);
 const newVersion=(await rightsDraft(a,'read')).items.find(e=>e.id===M);
 assert.equal((await rightsDraft(a,'declare',M,3,newVersion.sourceVersion,true)).revision,4);
 const capacityReview=await rightsReview(a);assert.notEqual(capacityReview.reviewStamp,currentRights.reviewStamp);
 await assert.rejects(capture(a,capacityReview.reviewStamp,id(953)),/Five saved copies/);
 assert.equal(await scalar(db,'select count(*)::int from public.sb_v11_release_candidates where owner_id=$1 and site_id=$2',[A,SITE]),5);
 const fullList=await listCandidates(a);assert.equal(fullList.candidates.length,5);assert.equal(fullList.candidates.filter(v=>v.version===1).length,1);assert.equal(fullList.candidates.filter(v=>v.version===2).length,4);
 console.log('PASS exact shared five-copy cap includes V1 and V2; concurrent identical capture creates one row; a new review at capacity is denied without evicting history');
 const newBefore=await review(a);
 await q(db,"update public.sb_movies set v11_visibility_intent='private' where id=$1",[M]);
 const stale=await review(a,newBefore.reviewStamp);assert.equal(stale.state,'changed');assert.deepEqual(stale.placements,[]);const next=await review(a);assert.equal(next.state,'needs-review');assert.deepEqual(next.placements[0].entries,[]);assert.equal(next.publishEnabled,false);
 await assert.rejects(q(db,"insert into public.sb_v11_release_candidates(id,owner_id,site_id,revision,snapshot) values($1,$2,$3,1,$4)",[id(999),A,SITE,JSON.stringify(doc)]),/capture unavailable/);
 const removed=await call(a,'remove',D,1,id(954),null,null,null,null,false,true);assert.equal(removed.removed,true);
 assert.equal((await q(db,'select active,provider,provider_id,title,description from sb_v11_external_private.drafts where id=$1',[D])).rows[0].active,false);
 assert.equal(await scalar(db,'select count(*)::int from sb_v11_external_private.frozen_candidate_links where candidate_id=$1 and source_id=$2',[V2,D]),2);
 assert.deepEqual((await q(db,'select * from public.sb_v11_release_candidates where id=$1',[V2])).rows[0],storedV2);
 await assert.rejects(q(db,'delete from sb_v11_external_private.drafts where id=$1',[D]),/foreign key constraint/);
 const afterRemove=await readCandidate(a);assert.equal(validMixedRead(afterRemove,V2),true);assert.deepEqual(afterRemove.historical,initialRead.historical);assert.equal(afterRemove.current.groups[0].entries[1].sourceState,'withdrawn');assert.equal(afterRemove.comparison,'changed');
 await q(db,'update public.sb_site_pages set v11_revision=2 where id=$1',[SITE]);
 const earlier=await readCandidate(a);assert.equal(validMixedRead(earlier,V2),true);assert.equal(earlier.comparison,'earlier');assert.equal(earlier.currentRevision,2);assert.deepEqual(earlier.historical,initialRead.historical);
 console.log('PASS withdrawing an external source scrubs its current provider/title yet frozen candidate references survive and hard-delete is denied');
 await claim(aa,A,SA,'a@example.invalid','false','service_role');
 assert.equal(await scalar(aa,'select public.sb_v11_discard_release_candidate($1,$2,$3)',[B,SITE,V2]),0);
 assert.equal(await scalar(aa,'select public.sb_v11_discard_release_candidate($1,$2,$3)',[A,SITE,V2]),1);
 assert.equal(await scalar(db,'select count(*)::int from sb_v11_external_private.frozen_candidate_links where candidate_id=$1',[V2]),0);
 assert.equal(await scalar(db,"select count(*)::int from public.sb_v11_group_placements where scope='release' and reference_id=$1",[V2]),0);
 assert.equal(await scalar(db,"select count(*)::int from public.sb_v11_private_playlist_placements where scope='release' and reference_id=$1",[V2]),0);
 assert.deepEqual((await q(db,'select * from public.sb_v11_release_candidates where id=$1',[V1])).rows[0],originalV1);
 await claim(aa,A,SA,'a@example.invalid');
 await assert.rejects(readCandidate(a),/Candidate unavailable/);
 const discardedList=await listCandidates(a);assert.equal(discardedList.candidates.length,4);assert.ok(!discardedList.candidates.some(x=>x.id===V2));assert.equal(discardedList.revision,2);
 const action={action:'capture-mixed',confirm:true,requestId:V2,reviewStamp:recorded.reviewStamp,revision:1,siteId:SITE};assert.deepEqual(parseMixedCandidateAction(action),action);for(const invalid of [{...action,confirm:false},{...action,ownerId:A},{...action,reviewStamp:'bad'},{...action,sourceUrl:'https://example.invalid'},{action:'publish'},{action:'inspect-mixed',id:V2,siteId:SITE,providerId:Y}])assert.equal(parseMixedCandidateAction(invalid),null);console.log('PASS strict server contracts accept actual native list/capture/inspect/export, reject extra scope, mismatched typed states, forged publication or malformed action');
 console.log('PASS version-aware current owner list includes both V1 and V2, five-copy cap, exact discard and current revision; no raw manifest or foreign rows');
 console.log('PASS existing exact discard removes only V2 candidate and its native/external refs; V1 historical row remains unchanged; foreign discard denied');
 await claim(b,B,SB,'b@example.invalid','false','anon');await assert.rejects(readCandidate(b),/permission denied/);await assert.rejects(q(b,'select sb_v11_external_private.prepare_studio_mixed_capture($1,1,$2)',[SITE,recorded.reviewStamp]),/permission denied/);await assert.rejects(review(b,null,OTHER),/permission denied/);await assert.rejects(rightsReview(b,null,OTHER),/permission denied/);await assert.rejects(project(b,recorded.reviewStamp),/permission denied/);await claim(b,B,SB,'b@example.invalid','false','service_role');await assert.rejects(readCandidate(b),/permission denied/);await assert.rejects(q(b,'select sb_v11_external_private.prepare_studio_mixed_capture($1,1,$2)',[SITE,recorded.reviewStamp]),/permission denied/);await assert.rejects(review(b,null,OTHER),/permission denied/);await assert.rejects(rightsReview(b,null,OTHER),/permission denied/);await assert.rejects(project(b,recorded.reviewStamp),/permission denied/);
 await claim(b,B,SB,'b@example.invalid');await q(db,'delete from auth.sessions where id=$1',[SB]);await assert.rejects(review(b,null,OTHER),/Denied/);await assert.rejects(rightsReview(b,null,OTHER),/Denied/);await assert.rejects(project(b,recorded.reviewStamp,OTHER),/Denied/);
 console.log('PASS exact owner-only private review of two pages and native/external current order; no source IDs or provider tokens, public intent separately held; detach, reordered group and audience/generation change require explicit refresh; stale private labels withheld; foreign/raw/revoked denied; existing release capture remains held');
}finally{await Promise.all([db,a,b,aa].map(x=>x.end()))}
