import {readFileSync} from 'node:fs';import assert from 'node:assert/strict';import pg from '../../../shared-group-native-races-20261226/node_modules/pg/lib/index.js';
const {Client}=pg;const c=new Client({host:'127.0.0.1',port:55441,database:'postgres',user:'buddy_fixture',password:readFileSync('fixture-pw','utf8').trim()});await c.connect();
const a='11111111-1111-4111-8111-111111111111',b='22222222-2222-4222-8222-222222222222',s='33333333-3333-4333-8333-333333333333',other='44444444-4444-4444-8444-444444444444',legacy='55555555-5555-4555-8555-555555555555',release='66666666-6666-4666-8666-666666666666';
const tables=['sb_v11_release_candidates','sb_v11_creator_memberships','sb_v11_creator_prices','sb_v11_creator_subscription_drafts','sb_v11_creator_member_plan_drafts','sb_v11_creator_reviewer_proposals','sb_v11_review_site_bindings','sb_v11_site_contact_receipts','sb_v11_own_site_review_receipts'];
try{
 await c.query(`create role anon;create role authenticated;create role service_role;create schema auth;create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('fixture.actor',true),'')::uuid $$;create function auth.jwt() returns jsonb language sql stable as $$ select jsonb_build_object('is_anonymous',current_setting('fixture.anon',true)) $$;create table sb_profiles(id uuid primary key,account_status text,is_owner boolean);create function public.sb_is_owner() returns boolean language sql stable security definer set search_path='' as $$select is_owner from public.sb_profiles where id=auth.uid()$$;create table sb_site_pages(id uuid primary key, owner_id uuid, slug text unique, page_type text,status text,v11_revision bigint,settings_json jsonb);insert into sb_profiles values('${a}','active',true),('${b}','active',true);`);
 for(const t of tables)await c.query('create table '+t+'(owner_id uuid,site_id uuid '+(t==='sb_v11_own_site_review_receipts'?'':'references sb_site_pages(id) on delete cascade')+',data text);alter table '+t+' enable row level security;');
 await c.query(`create table sb_form_submissions(v11_recipient_id uuid,v11_site_id uuid,v11_request_id uuid,answers_json jsonb);create table sb_v11_group_placements(owner_id uuid,scope text,reference_id uuid);create table sb_v11_private_playlist_placements(owner_id uuid,scope text,reference_id uuid);alter table sb_site_pages enable row level security;alter table sb_form_submissions enable row level security;alter table sb_v11_group_placements enable row level security;alter table sb_v11_private_playlist_placements enable row level security;`);
 const state={forms:[{secret:'fictional form'}],pages:[{blocks:[{type:'draft-video'},{type:'draft-playlist'},{type:'form'},{type:'text'}]},{blocks:[{type:'channel'}]}],address:{kind:'custom',value:'private.example.invalid'}};
 await c.query('insert into sb_site_pages values ($1,$2,$3,$4,$5,7,$6),($7,$8,$9,$4,$5,7,$6),($10,$2,$11,$12,$5,null,$6)',[s,a,'v11-account-draft-'+a,'v11_account_draft','draft',JSON.stringify(state),other,b,'v11-account-draft-'+b,legacy,'legacy','website']);
 for(const t of tables)await c.query('insert into '+t+' values ($1,$2,$3),($4,$5,$3)',[a,s,'fictional secret',b,other]);
 await c.query('insert into sb_form_submissions values($1,$2,$3,$4),($1,$2,null,$4),($5,$6,$3,$4)',[a,s,release,'{"secret":"fixture"}',b,other]);
 for(const t of ['sb_v11_group_placements','sb_v11_private_playlist_placements'])await c.query('insert into '+t+" values($1,'draft',$2),($1,'release',$3),($4,'draft',$5)",[a,s,release,b,other]);

 await c.query("alter table sb_profiles add column username text;alter table sb_v11_creator_memberships add column member_id uuid;create schema storage;create table storage.objects(bucket_id text,owner_id text)");
 for(const t of ['sb_movies','sb_playlists','sb_channels','sb_v11_private_playlist_drafts','sb_v11_creator_groups','sb_v11_creator_genres'])await c.query('create table '+t+'(owner_id uuid)');
 for(const t of ['sb_likes','sb_favourites','sb_watchlist','sb_watch_progress'])await c.query('create table '+t+'(user_id uuid)');
 await c.query("create table sb_collections(created_by uuid);create table sb_account_deletion_requests(profile_id uuid);");
 for(const filename of ['prior-site.sql','prior-closure.sql','held-site-policy-drafts.sql','held-invitation-drafts.sql','dependency-impact-v2.sql','policy-readiness.sql'])await c.query(readFileSync(filename,'utf8'));
 await c.query("insert into sb_v11_creator_site_policy_drafts(site_id,owner_id,slug,body) values($1,$2,'terms','Private A'),($1,$2,'privacy','Private A2'),($3,$4,'terms','Private B')",[s,a,other,b]);
 await c.query("insert into sb_v11_invitation_drafts(owner_id,site_id,recipient_id,username) values($1,$2,$3,'fictional-b'),($3,$4,$1,'fictional-a')",[a,s,b,other]);
 const context=async(actor,anon='false',role='authenticated')=>{await c.query('reset role');await c.query("select set_config('fixture.actor',$1,false),set_config('fixture.anon',$2,false)",[actor,anon]);await c.query('set role '+role);};
 const read=async(fn,id=s,rev=7)=>(await c.query('select public.'+fn+'($1,$2) report',[id,rev])).rows[0].report;
 const closure=async(fn)=>(await c.query('select public.'+fn+'() report')).rows[0].report;
 await c.query("update sb_v11_creator_site_policy_drafts set status='withdrawn',revision=2 where site_id=$1 and slug='privacy'",[s]);
 await context(a);const pr=await read('sb_v11_own_site_policy_readiness');
 assert.equal(pr.siteId,s);assert.equal(pr.revision,7);assert.equal(pr.legalReviewRequired,true);assert.equal(pr.publishEnabled,false);assert.equal(pr.policies.length,7);
 assert.deepEqual(pr.policies.slice(0,3),[{slug:'terms',status:'draft',revision:1},{slug:'privacy',status:'withdrawn',revision:2},{slug:'cookies',status:'missing',revision:0}]);
 assert(!JSON.stringify(pr).includes('Private A'));assert.equal(await read('sb_v11_own_site_policy_readiness',other),null);assert.equal(await read('sb_v11_own_site_policy_readiness',s,6),null);
 await context(b);assert.equal(await read('sb_v11_own_site_policy_readiness'),null);assert.equal((await read('sb_v11_own_site_policy_readiness',other)).policies[1].status,'missing');
 await context(a,'true');assert.equal(await read('sb_v11_own_site_policy_readiness'),null);
 for(const role of ['anon','service_role']){await context(a,'false',role);await assert.rejects(read('sb_v11_own_site_policy_readiness'),{code:'42501'});}
 await c.query('reset role');await c.query("update sb_profiles set account_status='suspended' where id=$1",[a]);await context(a);assert.equal(await read('sb_v11_own_site_policy_readiness'),null);await c.query('reset role');await c.query("update sb_profiles set account_status='active' where id=$1",[a]);
 console.log('PASS seven exact saved policy statuses, no text, foreign/stale/anon/suspended denied, publish locked');
 await context(a);const old=await read('sb_v11_own_private_site_impact'),current=await read('sb_v11_own_private_site_impact_v2');assert.deepEqual(current,{...old,websitePolicyDrafts:2,invitationDrafts:1});assert.equal(current.removalEnabled,false);assert.ok(!JSON.stringify(current).includes('Private A'));
 const oldC=await closure('sb_v11_own_closure_impact'),nowC=await closure('sb_v11_own_closure_impact_v2');assert.deepEqual(nowC,{...oldC,websitePolicyDrafts:2,ownedInvitationDrafts:1,invitationAccountReferences:1});assert(!JSON.stringify(nowC).includes('fictional'));
 assert.equal(await read('sb_v11_own_private_site_impact_v2',other),null);assert.equal(await read('sb_v11_own_private_site_impact_v2',s,6),null);
 await context(b);assert.equal(await read('sb_v11_own_private_site_impact_v2',s),null);assert.equal((await read('sb_v11_own_private_site_impact_v2',other)).websitePolicyDrafts,1);assert.equal((await closure('sb_v11_own_closure_impact_v2')).websitePolicyDrafts,1);
 await context(a,'true');assert.equal(await closure('sb_v11_own_closure_impact_v2'),null);assert.equal(await read('sb_v11_own_private_site_impact_v2'),null);
 for(const role of ['anon','service_role']){await context(a,'false',role);await assert.rejects(closure('sb_v11_own_closure_impact_v2'),{code:'42501'});}
 await c.query('reset role');await c.query("update sb_profiles set account_status='suspended' where id=$1",[a]);await context(a);assert.equal(await closure('sb_v11_own_closure_impact_v2'),null);
 await c.query('reset role');assert.equal(Number((await c.query('select count(*) from sb_v11_creator_site_policy_drafts')).rows[0].count),3);assert.equal(Number((await c.query('select count(*) from sb_v11_invitation_drafts')).rows[0].count),2);
 console.log('PASS versioned exact site/account dependency counts, original contracts intact, other-owner/anonymous/stale/suspended denied, no private texts or owner identity exposed, no deletion');
}finally{await c.end()}
