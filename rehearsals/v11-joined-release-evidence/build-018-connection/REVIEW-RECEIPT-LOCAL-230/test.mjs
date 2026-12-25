import{PGlite}from '../release218/node_modules/@electric-sql/pglite/dist/index.js';import{readFile}from'node:fs/promises';import assert from'node:assert/strict';
const db=new PGlite(),u=n=>n.toString(16).padStart(8,'0')+'-1111-4111-8111-111111111111';
const [o,other,member,bOnly,reviewer,reviewerB,ordinary,siteA,siteB,siteForeign,channel,channel2,foreignChannel,video,videoB,receipt,request]=Array.from({length:17},(_,i)=>u(i+1));
await db.exec(`create role anon;create role authenticated;create role service_role;
create table public.sb_profiles(id uuid primary key,account_status text,role text,admin_level text,can_submit boolean);
create table public.sb_channels(id uuid primary key,owner_id uuid,name text not null);
create table public.sb_site_pages(id uuid primary key,owner_id uuid,title text,page_type text,status text,settings_json jsonb);
create table public.sb_movies(id uuid primary key,owner_id uuid,title text,status text,source_type text,tags text[]);
create table public.sb_v11_creator_memberships(owner_id uuid,site_id uuid,member_id uuid,draft_status text);
insert into sb_profiles values('${o}','active','admin','owner',true),('${other}','active','admin','owner',true),('${member}','active','member',null,true),('${bOnly}','active','member',null,true),('${reviewer}','active','member',null,true),('${reviewerB}','active','member',null,true),('${ordinary}','active','member',null,true);
insert into sb_channels values('${channel}','${o}','Original channel'),('${channel2}','${o}','Same creator other channel'),('${foreignChannel}','${other}','Foreign channel');
insert into sb_site_pages values('${siteA}','${o}','Site A','v11_account_draft','draft','{}'),('${siteB}','${o}','Site B','v11_account_draft','draft','{}'),('${siteForeign}','${other}','Other site','v11_account_draft','draft','{}');
insert into sb_movies values('${video}','${member}','Original video','draft','mux',array['__sb_v11_owner_upload_v1']),('${videoB}','${bOnly}','Other video','draft','mux',array['__sb_v11_owner_upload_v1']);
insert into sb_v11_creator_memberships values('${o}','${siteA}','${ordinary}','Active');`);
await db.exec(await readFile('../review-intent227/review-intent.sql','utf8'));await db.exec(await readFile('../review-site228/site-binding.sql','utf8'));await db.exec(await readFile('contract.sql','utf8'));
const q=async(s,p=[])=>(await db.query(s,p)).rows;
const call=async(fn,args)=>{await db.exec('set role service_role');try{return (await q('select review_intake_rehearsal.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') r',args))[0].r;}finally{await db.exec('reset role');}};
const submit=(a=member,s=siteA,c=channel,v=video,req=request,rid=receipt,rights=true,consent=true)=>call('submit',[a,o,s,c,v,req,rid,rights,consent]);
const access=a=>call('can_review',[a,receipt]);const history=a=>call('history',[a,receipt]);const decide=(a,r,action)=>call('decide',[a,receipt,r,action]);
await q("select public.sb_v11_review_destination_draft($1,$2,'save',0,true)",[o,channel]);await q("select public.sb_v11_review_site_binding($1,$2,$3,'save',0,true)",[o,channel,siteA]);
await assert.rejects(submit(),/Denied/); // draft flags are not live activation.
await q('insert into review_intake_rehearsal.destinations values($1,$2,$3,true)',[o,siteA,channel]);
await assert.rejects(submit(),/Denied/); // no actual membership
await q('insert into review_intake_rehearsal.members values($1,$2,$3,true),($1,$2,$4,true),($1,$5,$6,true),($1,$5,$7,true)',[o,siteA,member,reviewer,siteB,bOnly,reviewerB]);
await q('insert into review_intake_rehearsal.reviewers values($1,$2,$3,$4,true),($1,$5,$3,$6,true),($1,$2,$7,$8,true)',[o,siteA,channel,reviewer,siteB,reviewerB,channel2,ordinary]);
await assert.rejects(submit(bOnly,siteA,channel,videoB),/Denied/);await assert.rejects(submit(member,siteB),/Denied/);await assert.rejects(submit(member,siteA,channel2),/Denied/);await assert.rejects(submit(member,siteA,channel,videoB),/Denied/);
await assert.rejects(submit(member,siteA,channel,video,request,receipt,false,true),/Denied/);await assert.rejects(submit(member,siteA,channel,video,request,receipt,true,false),/Denied/);
assert.equal(await submit(),receipt);assert.equal(await submit(),receipt);await assert.rejects(submit(member,siteB),/Request destination differs/);await assert.rejects(submit(member,siteA,channel,video,u(90),u(91)),/duplicate key/);
assert.equal(await access(o),true);assert.equal(await access(reviewer),true);for(const a of [reviewerB,other,bOnly,ordinary,member])assert.equal(await access(a),false);
// Even a valid site-A member must not inherit a grant tied to site B or channel 2.
await q('insert into review_intake_rehearsal.members values($1,$2,$3,true),($1,$2,$4,true)',[o,siteA,reviewerB,ordinary]);
assert.equal(await access(reviewerB),false);assert.equal(await access(ordinary),false);
await q("update sb_movies set tags=array['__sb_v11_owner_upload_v1','__sb_v11_private_removed_v1'] where id=$1",[video]);assert.equal(await access(o),false);assert.equal(await access(reviewer),false);
await q("update sb_movies set tags=array['__sb_v11_owner_upload_v1'] where id=$1",[video]);assert.equal(await access(reviewer),true);
await q("update sb_profiles set account_status='suspended' where id=$1",[reviewer]);assert.equal(await access(reviewer),false);
await q("update sb_profiles set account_status='active' where id=$1",[reviewer]);assert.equal(await access(reviewer),true);

assert.equal((await history(member)).siteName,'Site A');assert.equal((await history(o)).channelName,'Original channel');assert.equal(await history(other),null);
assert.equal(await decide(reviewerB,0,'approve'),false);assert.equal(await decide(reviewer,0,null),false);assert.equal(await decide(reviewer,0,'publish'),false);

await q("update sb_site_pages set title='Renamed site' where id=$1",[siteA]);await q("update sb_channels set name='Renamed channel' where id=$1",[channel]);assert.equal((await history(member)).siteName,'Site A');assert.equal((await history(o)).channelName,'Original channel');await assert.rejects(q("update review_intake_rehearsal.receipts set site_id=$1 where id=$2",[siteB,receipt]),/immutable/);
await q('update review_intake_rehearsal.reviewers set enabled=false where reviewer_id=$1 and site_id=$2',[reviewer,siteA]);assert.equal(await access(reviewer),false);assert.equal(await access(o),true);
await q('update review_intake_rehearsal.members set enabled=false where member_id=$1 and site_id=$2',[member,siteA]);assert.equal(await access(o),false);assert.equal((await history(member)).status,'Pending');
await q('update review_intake_rehearsal.members set enabled=true where member_id=$1 and site_id=$2',[member,siteA]);await q("select public.sb_v11_review_site_binding($1,$2,$3,'save',1,false)",[o,channel,siteA]);assert.equal(await access(o),false);
assert.equal(await submit(),receipt);assert.equal((await history(member)).siteName,'Site A');
// Restore only fictional activation and reviewer grant, then approve. Approval never grants further review playback.
await q("select public.sb_v11_review_site_binding($1,$2,$3,'save',2,true)",[o,channel,siteA]);
await q('update review_intake_rehearsal.reviewers set enabled=true where reviewer_id=$1 and site_id=$2',[reviewer,siteA]);
assert.equal(await access(reviewer),true);
assert.equal(await decide(reviewer,0,'approve'),true);assert.equal(await decide(o,0,'decline'),false);assert.equal((await history(member)).status,'Approved');assert.equal((await q('select status from sb_movies where id=$1',[video]))[0].status,'draft');
assert.equal(await access(o),false);assert.equal(await access(reviewer),false);

assert.equal(await decide(o,1,'withdraw'),false);assert.equal(await decide(member,1,'withdraw'),true);assert.equal(await access(o),false);assert.equal((await history(o)).status,'Withdrawn');
assert.equal((await q('select count(*) n from review_intake_rehearsal.receipts'))[0].n,1);
assert.equal((await q('select status from sb_movies where id=$1',[video]))[0].status,'draft');
for(const role of ['anon','authenticated','service_role'])assert.equal((await q("select has_table_privilege($1,'review_intake_rehearsal.receipts','select') ok",[role]))[0].ok,false);
for(const role of ['anon','authenticated'])assert.equal((await q("select has_function_privilege($1,'review_intake_rehearsal.can_review(uuid,uuid)','execute') ok",[role]))[0].ok,false);
console.log('PASS separate live activation/membership and draft settings; owner + exact site/channel reviewer only; rights and consent; duplicate/retry; historical immutable receipt; approve never publish; revocation, withdrawal, no fresh or renewed access; no real media.');await db.close();
