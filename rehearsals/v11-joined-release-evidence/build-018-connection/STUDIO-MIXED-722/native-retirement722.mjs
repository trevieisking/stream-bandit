import fs from 'node:fs/promises';import assert from 'node:assert/strict';import pg from '../../shared-group-native-races-20261226/node_modules/pg/lib/index.js';
const fixtureContract=await fs.readFile('fixture-retirement-supplement.sql','utf8');const ownerClaim=fixtureContract.match(/lower\(coalesce\(auth.jwt\(\) ->> 'email', ''\)\) = '([^']+)'/)[1];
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
 for(const f of ['fixture.sql','fixture-retirement-supplement.sql','candidate/supabase-migrations/20261228144500_sb_v11_pristine_site_retirement.sql','private-external-drafts.sql','private-external-group-association.sql','reverse-group-links.sql','private-mixed-group-order720.sql','private-mixed-group-queue721.sql','private-studio-mixed-binding722.sql','private-studio-mixed-summary722.sql','private-studio-mixed-retirement722.sql'])await q(db,await fs.readFile(f,'utf8'));
 for(const [u,s,email,owner] of [[A,SA,ownerClaim,true],[B,SB,ownerClaim,true],[C,SC,'c@example.invalid',false]]){await q(db,'insert into auth.users(id,email,email_confirmed_at)values($1,$2,now())',[u,email]);await q(db,'insert into auth.sessions(id,user_id) values($1,$2)',[s,u]);await q(db,"insert into sb_profiles(id,account_status,owner,role,admin_level) values($1,$2,$3,case when $3::boolean then 'admin' else 'member' end,case when $3::boolean then 'owner' else null end)",[u,'active',owner]);}
 await Promise.all([claim(a,A,SA,ownerClaim),claim(aa,A,SA,ownerClaim),claim(b,B,SB,ownerClaim)]);
 await create(a);await create(b,E,U,'youtube',Y);await addGroup(a,G,A,'channel','Own channel');await addGroup(a,H,A,'collection','Own collection');await addGroup(b,F,B,'channel','Foreign');
 await q(db,'insert into public.sb_v11_private_playlist_drafts(id,owner_id,legacy_playlist_id,standalone_name,revision,created_at) values($1,$2,null,$3,1,$4),($5,$2,$6,$7,1,$4)',[P,A,'Own playlist',now,L,id(999),'Copied legacy']);
 const initial=await read(a);assert.deepEqual(initial.choices.map(c=>c.id).sort(),[G,H,P].sort());assert.equal(initial.assignmentRevision,0);assert.equal(initial.assignedSourceRevision,null);assert.deepEqual(initial.refs,[]);assert.ok(!JSON.stringify(initial).includes(Y));assert.deepEqual((await read(aa)).choices,initial.choices);assert.deepEqual((await read(b,E)).choices.map(c=>c.id),[F]);await assert.rejects(read(b,D),/Unavailable/);
 const g=choose(initial,G),h=choose(initial,H),p=choose(initial,P),f=choose(await read(b,E),F);
 for(const refs of [[f],[g,g],[{...g,fingerprint:'0'.repeat(64)}],[{...g,id:L}],[{...g,providerId:Y}],[{...g,kind:'movie'}]])await assert.rejects(save(a,1,0,refs),/Invalid|Duplicate|Destination/);
 await assert.rejects(save(a,1,0,[g],id(201),false),/Invalid/);const first=await save(a,1,0,[p,g,h]);assert.equal(first.assignmentRevision,1);assert.equal(first.assignedSourceRevision,1);assert.equal(first.changed,true);assert.equal(first.refs.length,3);assert.deepEqual(await save(a,1,0,[h,p,g]),{...first,changed:false});await assert.rejects(save(a,1,1,[g],id(201)),/Request changed/);await assert.rejects(save(b,1,0,[g],id(201),true,D),/Unavailable/);
 assert.equal((await read(a)).refs.length,3);console.log('PASS typed owned standalone playlist/channel/collection, no legacy or provider id, explicit save/reopen exact canonical retry, malformed/foreign/duplicate/confirmation denied');


 const M=id(301),N=id(302),Q=id(303);await q(db,"insert into public.sb_movies(id,owner_id,status,title)values($1,$2,'published','Owned title 1'),($3,$2,'published','Owned title 2'),($4,$5,'published','Foreign title')",[M,A,N,Q,B]);
 await q(db,"insert into public.sb_v11_creator_group_titles values($1,$2,$3,0),($1,$2,$4,1),($5,$2,$3,0)",[G,A,M,N,H]);
 await q(db,"update public.sb_v11_private_playlist_drafts set ordered_ids=array[$1]::uuid[] where id=$2",[M,P]);
 // Reassign exact current playlist fingerprint after explicit legacy playlist edit.
 const current=await read(a);await save(a,1,1,[choose(current,G),choose(current,H),choose(current,P)],id(250));
 const list=(x,k,g)=>scalar(x,'select public.sb_v11_private_mixed_group_order($1,$2,$3,null,null,null,null,false)',['read',k,g]);
 const change=(x,l,order,expected,req,action='save',yes=true)=>scalar(x,'select public.sb_v11_private_mixed_group_order($1,$2,$3,$4,$5,$6::jsonb,$7,$8)',[action,l.kind,l.groupId,l.scope,expected,order===null?null:JSON.stringify(order),req,yes]);
 const ref=x=>x.kind==='video'?{kind:x.kind,id:x.id,stamp:x.stamp}:{kind:x.kind,id:x.id,sourceRevision:x.sourceRevision,assignmentRevision:x.assignmentRevision};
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

 const SITE=id(900),PAGE=id(901),BLOCK=id(902),OTHER=id(903),PB=id(904);
 const doc={pages:[{id:PAGE,mode:'video',blocks:[{id:BLOCK,type:'draft-channel',sourceId:G},{id:PB,type:'draft-playlist',sourceId:P}]}]};
 await q(db,"insert into public.sb_site_pages(id,owner_id,slug,page_type,status,v11_revision,settings_json)values($1,$2,$3,'v11_account_draft','draft',1,$4::jsonb),($5,$6,$7,'v11_account_draft','draft',1,$4::jsonb)",[SITE,A,'v11-account-draft-'+A,JSON.stringify(doc),OTHER,B,'v11-account-draft-'+B]);
 const studio=(x,action,rev=1,stamp=null,expected=null,scope=null,groupRev=null,request=null,confirm=false,site=SITE,block=BLOCK)=>scalar(x,'select public.sb_v11_private_studio_mixed_binding($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)',[action,site,PAGE,block,rev,stamp,expected,scope,groupRev,request,confirm]);
 const summary=(x,site=SITE,rev=1)=>scalar(x,'select public.sb_v11_private_studio_mixed_summary($1,$2)',[site,rev]);
 assert.deepEqual(await summary(a),{ok:true,siteId:SITE,siteRevision:1,bindings:[]});await assert.rejects(summary(b),/Site changed/);
 const preview=await studio(a,'read');assert.equal(preview.status,'not-bound');assert.equal(preview.candidate.scope,ch.scope);assert.equal(preview.candidate.count,3);assert.ok(!JSON.stringify(preview).includes(Y));
 await assert.rejects(studio(b,'read'),/Site changed/);await assert.rejects(studio(a,'bind',1,preview.siteStamp,0,ch.scope,1,id(911),false),/Invalid/);
 const bound=await studio(a,'bind',1,preview.siteStamp,0,ch.scope,1,id(911),true);assert.equal(bound.status,'bound');assert.equal(bound.bindingRevision,1);assert.equal(bound.changed,true);
 assert.deepEqual(await summary(a),{ok:true,siteId:SITE,siteRevision:1,bindings:[{pageId:PAGE,blockId:BLOCK,bindingRevision:1,placementPresent:true,designCurrent:true}]});assert.deepEqual((await summary(b,OTHER)).bindings,[]);
 const review=(x,site,rev)=>scalar(x,'select public.sb_v11_pristine_retirement_review($1,$2)',[site,rev]);
 const retire=(x,site,rev,d,req)=>scalar(x,'select public.sb_v11_retire_pristine_private_site($1,$2,$3,$4,$5,true)',[site,rev,d.pausedRevision,req,d.reviewKey]);
 const pause=(x,site)=>scalar(x,"select public.sb_v11_own_private_receipt_pause('pause',$1,0,true)",[site]);
 const empty=JSON.stringify({pages:[],forms:[]});
 assert.equal(await scalar(db,'select sb_v11_group_guard.pristine_retirement_catalogue_ok()'),true);
 // Exact current root is emptied after a real mixed binding. Active orphan remains in the summary.
 await q(db,'update public.sb_site_pages set v11_revision=2,settings_json=$2::jsonb where id=$1',[SITE,empty]);
 assert.equal((await summary(a,SITE,2)).bindings[0].placementPresent,false);
 assert.equal((await pause(a,SITE)).paused,true);const eligible=await review(a,SITE,2);assert.equal(eligible.eligible,true);
 await assert.rejects(retire(a,SITE,2,eligible,id(950)),/Detach active mixed playback placements/);
 assert.equal(await scalar(db,'select count(*)::int from public.sb_v11_pristine_site_retirements'),0);
 assert.equal(await scalar(db,'select page_type from public.sb_site_pages where id=$1',[SITE]),'v11_account_draft');
 await assert.rejects(q(db,'delete from public.sb_site_pages where id=$1',[SITE]),/Detach active mixed playback placements/);
 assert.equal((await summary(a,SITE,2)).bindings.length,1);assert.equal(await review(b,SITE,2),null);
 // Other independent draft may retire with no matching active placement.
 await q(db,'update public.sb_site_pages set settings_json=$2::jsonb,v11_revision=2 where id=$1',[OTHER,empty]);assert.equal((await pause(b,OTHER)).paused,true);
 const other=await review(b,OTHER,2);assert.equal(other.eligible,true);
 assert.deepEqual(await retire(b,OTHER,2,other,id(951)),{siteId:OTHER,retired:true,publicationAllowed:false});
 assert.equal((await summary(a,SITE,2)).bindings.length,1);
 console.log('PASS exact previous prerequisite hashes and catalogue; real bound orphan blocks cancellation and direct delete, transaction rolls back audit insert; separate owner empty cancellation unaffected');
 // Retire cannot pass concurrent detach until exact current active lock becomes free.
 const orphan=await studio(a,'read',2);assert.equal(orphan.status,'needs-review');assert.equal(orphan.candidate,null);
 await q(a,'begin');const detached=await studio(a,'detach',2,orphan.siteStamp,1,null,null,id(952),true);assert.equal(detached.status,'not-bound');
 let finished=false;const pending=retire(aa,SITE,2,eligible,id(950)).then(x=>{finished=true;return x});
 await new Promise(r=>setTimeout(r,100));assert.equal(finished,false);await q(a,'commit');
 assert.deepEqual(await pending,{siteId:SITE,retired:true,publicationAllowed:false});
 assert.equal(await scalar(db,'select count(*)::int from public.sb_v11_pristine_site_retirements'),2);
 assert.equal(await scalar(db,'select active from sb_v11_external_private.studio_mixed_bindings where site_id=$1',[SITE]),false);
 assert.deepEqual(await retire(aa,SITE,2,eligible,id(950)),{siteId:SITE,retired:true,publicationAllowed:false});
 await assert.rejects(summary(a,SITE,2),/Site changed/);
 assert.equal(await scalar(db,'select sb_v11_group_guard.pristine_retirement_catalogue_ok()'),true);
 // V7 root changes are unaffected, while prior retained private root remains immutable.
 const V7=id(960);await q(db,"insert into public.sb_site_pages(id,owner_id,slug,page_type,status,v11_revision,settings_json) values($1,$2,'fictional-legacy','page','draft',null,'{}')",[V7,A]);
 await q(db,"update public.sb_site_pages set status='published' where id=$1",[V7]);assert.equal(await scalar(db,'select status from public.sb_site_pages where id=$1',[V7]),'published');await q(db,'delete from public.sb_site_pages where id=$1',[V7]);
 await assert.rejects(q(db,'delete from public.sb_site_pages where id=$1',[SITE]),/immutable/);
 for(const role of ['anon','authenticated','service_role'])assert.equal(await scalar(db,'select has_function_privilege($1,\'sb_v11_external_private.hold_active_studio_mixed_retirement()\',\'EXECUTE\')',[role]),false);
 await assert.rejects(q(aa,'select * from sb_v11_external_private.studio_mixed_bindings'),/permission denied/);
 console.log('PASS explicit native detach and concurrent retirement serialize, exact idempotent cancellation succeeds only after detach, previous catalogue and retired-root immutability preserved, V7 unaffected, helper and raw roles denied');
}finally{await Promise.all([db,a,b,aa].map(x=>x.end()))}
