import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';

const id = n => '10000000-0000-4000-8000-'+String(n).padStart(12,'0');
const [owner, other, member, paused, empty] = [1,2,3,4,5].map(id);
const [one, two, fallback, foreign, reservedA, reservedB, reservedC, alias, unsafe] =
  [11,12,13,14,16,17,18,19,20].map(id);
const db = new PGlite();
await db.exec(`
 create role anon; create role authenticated; create role service_role;
 create schema auth; grant usage on schema auth, public to anon, authenticated, service_role;
 create function auth.jwt() returns jsonb language sql stable
   as 'select coalesce(nullif(current_setting(''request.jwt.claims'',true),''''),''{}'')::jsonb';
 create function auth.uid() returns uuid language sql stable as 'select (auth.jwt()->>''sub'')::uuid';
 create table auth.users(id uuid primary key);
 create table public.sb_profiles(id uuid primary key, account_status text, owner boolean);
 create table public.sb_movies(id uuid primary key, owner_id uuid, status text);
 create table public.sb_site_pages(
   id uuid primary key, owner_id uuid, slug text unique, title text, status text, layout_json jsonb, settings_json jsonb
 );
 alter table public.sb_site_pages enable row level security;
 grant select on public.sb_site_pages to authenticated;
 create policy legacy_authenticated_read on public.sb_site_pages for select to authenticated using (true);
 create function public.sb_is_owner() returns boolean language sql stable
   as 'select coalesce((select owner from public.sb_profiles where id=auth.uid()),false)';
 insert into auth.users values ('${owner}'),('${other}'),('${member}'),('${paused}'),('${empty}');
 insert into public.sb_profiles values
  ('${owner}','active',true),('${other}','active',true),('${member}','active',false),
  ('${paused}','suspended',true),('${empty}','active',true);
 insert into public.sb_site_pages values
  ('${two}','${owner}','episode-b','Episodes',' Hidden ','{"layout":"fixture-only"}','{"settings":"fixture-only"}'),
  ('${one}','${owner}','episode-a','Episodes',' PUBLISHED ','{}','{}'),
  ('${fallback}','${owner}','unknown-label',null,'garbage','{}','{}'),
  ('${foreign}','${other}','other-episode','Other owner page','draft','{}','{}'),
  ('${reservedA}','${owner}','home','Homepage','published','{}','{}'),
  ('${reservedB}','${owner}','landing','Landing page','published','{}','{}'),
  ('${reservedC}','${owner}','home-page','Alternate home','draft','{}','{}'),
  ('${alias}','${owner}',' HOME ','Legacy reserved alias','draft','{}','{}'),
  ('${unsafe}','${owner}','not/canonical','Invalid destination','draft','{}','{}');
`);
for (const file of ['../account-drafts-candidate.sql','./owned-preview.sql']) {
  await db.exec(readFileSync(new URL(file,import.meta.url),'utf8'));
}
async function as(actor, role = 'authenticated', anonymous = false) {
  assert.ok(['anon','authenticated','service_role'].includes(role));
  await db.exec('reset role');
  await db.query("select set_config('request.jwt.claims',$1,false)", [
    JSON.stringify({sub: actor, is_anonymous: anonymous})
  ]);
  await db.exec('set role '+role);
}
const read=async p=>(await db.query('select public.sb_v11_preview_owned_page($1::uuid) as data',[p])).rows[0].data;
test('actual owned page text, order and safe form labels; no HTML code, sources, settings or destinations',async()=>{
  const sample=[
    {type:'hero',title:'Opening',text:'Welcome to the studio',buttonUrl:'https://do-not-read.example'},
    {type:'faq',items:[{question:'Can I watch?',answer:'Yes'}]},
    {type:'video',title:'Library item',videoUrl:'https://secret-video.example'},
    {type:'form',title:'Contact',items:{invalid:true},fields:[{label:'Name',value:'private-answer'}],ownerEmail:'hidden-email'},
    {type:'code',title:'Unsafe',text:'hidden-code',code:'<script>hidden-code</script>'}
  ];
  await db.query('update public.sb_site_pages set layout_json=$1 where id=$2',[JSON.stringify(sample),one]);
  await as(owner);
  const got=(await read(one)).page;assert.equal(got.id,one);
  assert.deepEqual(got.blocks.map(b=>b.kind),['hero','faq','video','form','code']);
  assert.deepEqual(got.blocks[1].items,[{label:'Can I watch?',copy:'Yes'}]);
  assert.deepEqual(got.blocks[3].items,[{label:'Name',copy:''}]);
  assert.doesNotMatch(JSON.stringify(got),/hidden-code|hidden-email|secret-video|private-answer|do-not-read/);
  assert.equal(got.limited,false);
});
test('guest and ordinary accounts cannot preview; foreign or reserved page is never returned',async()=>{
  await as(owner);assert.deepEqual(await read(reservedA),{page:null});assert.deepEqual(await read(foreign),{page:null});
  await as(other);assert.deepEqual(await read(one),{page:null});
  await as(member);await assert.rejects(read(one),e=>e.code==='42501');
  await as(paused);await assert.rejects(read(one),e=>e.code==='42501');
  await as(null,'anon');await assert.rejects(read(one),e=>e.code==='42501');
});
test('block cap and read-only transaction; reassignment is reflected on the next read',async()=>{
  await db.exec('reset role');
  await db.query('update public.sb_site_pages set layout_json=$1 where id=$2',[JSON.stringify(Array(55).fill({type:'text',text:'A'})),one]);
  await as(owner);await db.exec('begin read only');
  try{const x=(await read(one)).page;assert.equal(x.blocks.length,40);assert.equal(x.limited,true);}
  finally{await db.exec('rollback');}
  await db.exec('reset role');await db.query('update public.sb_site_pages set owner_id=$1 where id=$2',[other,one]);
  await as(owner);assert.deepEqual(await read(one),{page:null});
  await as(other);assert.equal((await read(one)).page.id,one);
});
test.after(()=>db.close());
