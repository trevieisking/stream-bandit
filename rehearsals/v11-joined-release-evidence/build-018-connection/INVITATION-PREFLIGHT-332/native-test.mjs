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
 await exec(await readFile('held-invite-preflight.sql','utf8'));
 const claim=async(who,anon=false)=>{await exec('reset role');await q("select set_config('test.actor',$1,false),set_config('test.anon',$2,false)",[who,String(anon)]);await exec('set role authenticated');};
 const check=async(site,name)=>(await q('select sb_v11_own_invitation_preflight($1,$2) v',[site,name]))[0].v;
 await claim(a);assert.deepEqual(await check(s,'fictional'),{ok:true,siteId:s,username:'fictional',eligible:true,existingDraft:false,invitationEnabled:false});
 assert.equal((await check(s,'Fictional')).eligible,true);assert.equal((await check(s,'inactive')).eligible,false);assert.equal((await check(s,'duplicate')).eligible,false);assert.equal((await check(s,'owner-a')).eligible,false);assert.equal(await check(s,'x@y.com'),null);assert.equal(await check(t,'fictional'),null);
 await claim(c);assert.equal(await check(s,'fictional'),null);await claim(a,true);assert.equal(await check(s,'fictional'),null);
 await exec('reset role');await q("insert into public.sb_v11_creator_memberships values($1,$2,$3,$4,'Pending',1)",[id(20),a,s,c]);await claim(a);assert.equal((await check(s,'fictional')).existingDraft,true);assert.equal((await check(s,'fictional')).eligible,false);
 await claim(b);assert.equal((await check(t,'fictional')).eligible,true);await exec('reset role');assert.equal((await q('select count(*)::int n from public.sb_v11_creator_memberships'))[0].n,1);
 await exec('set role anon');await assert.rejects(check(s,'fictional'),/permission denied/);await exec('reset role');await exec('set role service_role');await assert.rejects(check(s,'fictional'),/permission denied/);
 console.log('PASS exact existing username, ambiguous/inactive/self denied, creator site and anon isolated, existing draft detected, no real invitation or membership write');
}finally{await db.end();}
