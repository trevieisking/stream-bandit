import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
const id=n=>'10000000-0000-4000-8000-'+String(n).padStart(12,'0');
const [owner,other,viewer,pageA,pageB,pageOther,pagePlatform,a,b,c]=Array.from({length:10},(_,i)=>id(i+1));
const db=new PGlite();
await db.exec(`
 create role anon; create role authenticated; create role service_role;
 create schema auth; grant usage on schema auth,public to anon,authenticated,service_role;
 create function auth.jwt() returns jsonb language sql stable as 'select coalesce(nullif(current_setting(''request.jwt.claims'',true),''''),''{}'')::jsonb';
 create function auth.uid() returns uuid language sql stable as 'select (auth.jwt()->>''sub'')::uuid';
 create table auth.users(id uuid primary key);
 create table public.sb_profiles(id uuid primary key,account_status text,owner boolean);
 create table public.sb_movies(id uuid primary key,owner_id uuid,status text);
 create table public.sb_site_pages(id uuid primary key,owner_id uuid,slug text unique,html text not null);
 create function public.sb_is_owner() returns boolean language sql stable as 'select coalesce((select owner from public.sb_profiles where id=auth.uid()),false)';
 insert into auth.users values ('${owner}'),('${other}'),('${viewer}');
 insert into public.sb_profiles values ('${owner}','active',true),('${other}','active',true),('${viewer}','active',false);
 insert into public.sb_movies values ('${a}','${owner}','published'),('${b}','${owner}','published'),('${c}','${other}','published');
 insert into public.sb_site_pages values ('${pageA}','${owner}','episodes','existing A'),('${pageB}','${owner}','extras','existing B'),
  ('${pageOther}','${other}','other','existing C'),('${pagePlatform}','${owner}','home','platform');
`);
for(const file of ['../account-drafts-candidate.sql','./page-drafts.sql']) await db.exec(readFileSync(new URL(file,import.meta.url),'utf8'));
async function as(id,role='authenticated'){
 await db.exec('reset role');
 await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({sub:id,is_anonymous:false})]);
 await db.exec('set role '+role);
}
const get=async(sql,args)=>(await db.query(sql,args)).rows[0].data;
const read=id=>get('select sb_v11_draft_private.read_existing($1) as data',[id]);
const save=(id,rev,ids)=>get('select sb_v11_draft_private.save_existing($1,$2,$3) as data',[id,rev,ids]);
const pages=async()=> (await db.query('select * from public.sb_site_pages order by id')).rows;
test('equal-length page drafts reopen independently; one stale edit leaves both saved copies and visitor pages intact',async()=>{
  const before=await pages();
  await as(owner);
  const scratch=await get("select public.sb_v11_save_video_page_draft(0,'Private scratch', $1) as data",[[a]]);
  const x=await save(pageA,0,[a,b]); const y=await save(pageB,0,[b,a]);
  await as(owner);
  assert.deepEqual(await read(pageB),y); assert.deepEqual(await read(pageA),x);
  const newer=await save(pageA,1,[b,a]);
  const unsaved=Object.freeze([a,b]);
  assert.deepEqual(await save(pageA,1,unsaved),{conflict:true});
  assert.deepEqual(unsaved,[a,b]); assert.deepEqual(await read(pageA),newer); assert.deepEqual(await read(pageB),y);
  assert.deepEqual(await get('select public.sb_v11_get_video_page_draft() as data'),scratch);
  await db.exec('reset role'); assert.deepEqual(await pages(),before);
});
test('withdrawn media identifies the affected block without overwriting the stored order; replacement is deliberate',async()=>{
  await db.query("update public.sb_movies set status='draft' where id=$1",[b]); await as(owner);
  const draft=(await read(pageB)).draft;
  assert.deepEqual(draft.movieIds,[b,a]); assert.deepEqual(draft.availableMovieIds,[a]);
  assert.deepEqual(await save(pageB,1,[b,a]),{unavailableMovieIds:[b]});
  assert.deepEqual((await read(pageB)).draft,draft);
  assert.deepEqual((await save(pageB,1,[a])).draft.movieIds,[a]);
});
test('owner boundary, reserved route, ownership changes and blocked profile leave page writes unavailable',async()=>{
  const denied=e=>e.code==='42501';
  await as(owner);
  for(const i of [pageOther,pagePlatform,id(99)]){await assert.rejects(read(i),denied);await assert.rejects(save(i,0,[]),denied);}
  await assert.rejects(db.query('select * from sb_v11_draft_private.existing_page_draft'),denied);
  await as(other); await assert.rejects(read(pageA),denied);
  await as(viewer); await assert.rejects(read(pageA),denied);
  await as(null,'anon'); await assert.rejects(read(pageA),denied);
  await db.exec('reset role'); await db.query('update public.sb_site_pages set owner_id=$1 where id=$2',[other,pageA]);
  await as(owner); await assert.rejects(read(pageA),denied);
  await as(other); assert.deepEqual(await read(pageA),{draft:null});
  await db.exec('reset role'); await db.query("update public.sb_profiles set account_status='suspended' where id=$1",[owner]);
  await as(owner); await assert.rejects(save(pageB,2,[]),denied);
});
test.after(()=>db.close());
