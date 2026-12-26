import pg from '../../shared-group-native-races-20261226/node_modules/pg/lib/index.js';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
const db=new pg.Client({host:'127.0.0.1',port:55441,user:'buddy_fixture',database:'postgres',password:(await readFile('fixture-pw','utf8')).trim()});await db.connect();
const q=async(s,p=[])=> (await db.query(s,p)).rows,exec=s=>db.query(s),id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),a=id(1),b=id(2),c=id(3),d=id(4),e=id(5),f=id(6),s=id(10),t=id(11);
try{
 await exec(`create role anon;create role authenticated;create role service_role;create schema auth;
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.actor',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',coalesce(nullif(current_setting('test.anon',true),'')::boolean,true))$$;
 grant usage on schema auth to authenticated,anon,service_role;
 create table public.sb_profiles(id uuid primary key,account_status text,owner boolean,username text,private_note text);
 create function public.sb_is_owner() returns boolean language sql stable as $$select coalesce((select owner from public.sb_profiles where id=auth.uid()),false)$$;
 create table public.sb_site_pages(id uuid primary key,owner_id uuid,page_type text,status text,slug text unique);
 create table public.sb_v11_creator_memberships(id uuid primary key,owner_id uuid,site_id uuid,member_id uuid,draft_status text,revision bigint,unique(site_id,member_id));
 alter table public.sb_profiles enable row level security;alter table public.sb_site_pages enable row level security;alter table public.sb_v11_creator_memberships enable row level security;
 revoke all on public.sb_profiles,public.sb_site_pages,public.sb_v11_creator_memberships from public,anon,authenticated,service_role;`);
 await q("insert into public.sb_profiles values($1,'active',true,'owner-a','private'),($2,'active',true,'owner-b','private'),($3,'active',false,'fictional','private'),($4,'inactive',false,'inactive','private'),($5,'active',false,'duplicate','private'),($6,'active',false,'DUPLICATE','private')",[a,b,c,d,e,f]);
 await q("insert into public.sb_site_pages values($1,$2,'v11_account_draft','draft','v11-account-draft-'||$2::uuid::text),($3,$4,'v11_account_draft','draft','v11-account-draft-'||$4::uuid::text)",[s,a,t,b]);

 await exec("create table public.sb_policy_documents(slug text primary key,body text);insert into public.sb_policy_documents values('terms','Platform original untouched')");
 await exec(await readFile('held-site-policy-drafts.sql','utf8'));
 const claim=async(who,anon=false)=>{await exec('reset role');await q("select set_config('test.actor',$1,false),set_config('test.anon',$2,false)",[who,String(anon)]);await exec('set role authenticated');};
 const list=async(site)=>(await q('select sb_v11_own_site_policy_drafts($1) v',[site]))[0].v;
 const change=async(site,slug,action,revision,body=null,version=null,confirm=false)=>(await q('select sb_v11_own_site_policy_change($1,$2,$3,$4,$5,$6,$7) v',[site,slug,action,revision,body,version,confirm]))[0].v;
 await claim(a);assert.deepEqual(await list(s),[]);assert.equal(await list(t),null);
 assert.equal(await change(s,'unknown','save',0,'Text','V1'),null);assert.equal(await change(s,'terms','save',0,'  ','V1'),null);assert.equal(await change(s,'terms','save',0,'x'.repeat(12001),'V1'),null);
 const first=await change(s,'terms','save',0,'Exact fictional wording\n  Keep spaces.','Draft 1');assert.equal(first.body,'Exact fictional wording\n  Keep spaces.');assert.equal(first.revision,1);assert.equal(first.legalReviewRequired,true);
 assert.equal(await change(s,'terms','save',0,'Duplicate','V1'),null);assert.equal(await change(t,'terms','save',0,'Cross','V1'),null);
 await claim(b);assert.deepEqual(await list(t),[]);const other=await change(t,'terms','save',0,'Other site','Draft');assert.equal(other.revision,1);assert.equal(await list(s),null);assert.equal(await change(s,'terms','withdraw',1,null,null,true),null);
 await claim(a);const second=await change(s,'terms','save',1,'Edited exact','Draft 2');assert.equal(second.revision,2);assert.equal(await change(s,'terms','save',1,'Stale','Draft 2'),null);assert.equal(await change(s,'terms','withdraw',2),null);
 const withdrawn=await change(s,'terms','withdraw',2,null,null,true);assert.equal(withdrawn.status,'withdrawn');assert.equal(await change(s,'terms','save',3,'No overwrite','Draft'),null);assert.equal(await change(s,'terms','reopen',2,null,null,true),null);
 const reopened=await change(s,'terms','reopen',3,null,null,true);assert.equal(reopened.revision,4);assert.equal(reopened.body,'Edited exact');
 const privacy=await change(s,'privacy','save',0,'Fictional private policy','Draft');assert.equal(privacy.revision,1);assert.equal((await list(s)).length,2);
 await claim(c);assert.equal(await list(s),null);await claim(a,true);assert.equal(await list(s),null);
 await exec('reset role');assert.equal((await q("select body from public.sb_policy_documents where slug='terms'"))[0].body,'Platform original untouched');assert.equal((await q('select count(*)::int n from public.sb_v11_creator_site_policy_drafts'))[0].n,3);
 await exec('set role anon');await assert.rejects(list(s),/permission denied/);await exec('reset role');await exec('set role service_role');await assert.rejects(list(s),/permission denied/);await exec('reset role');await claim(a);await assert.rejects(q('select * from public.sb_v11_creator_site_policy_drafts'),/permission denied/);
 console.log('PASS independent exact website policy drafts, create/edit/withdraw/reopen, stale and foreign denied, original platform policy untouched; legal review always required');
}finally{await db.end();}
