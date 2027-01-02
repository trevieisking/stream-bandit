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
for (const file of ['../account-drafts-candidate.sql','./owned-page-list.fixture.sql']) {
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
const list = async () => (await db.query(
  'select sb_v11_draft_private.list_owned_pages_fixture() as result'
)).rows[0].result;
const returns = row => ({id:row[0],title:row[1],status:row[2]});
const denied = error => error.code === '42501';

test('lists own canonical pages only with fixed metadata and stable duplicate-title order', async () => {
  await as(owner);
  assert.equal((await db.query('select count(*)::integer as n from public.sb_site_pages')).rows[0].n,9);
  assert.deepEqual(await list(),{pages:[
    [one,'Episodes','published'],[two,'Episodes','hidden'],[fallback,'Untitled page','unknown']
  ].map(returns)});
  await as(other);
  assert.deepEqual(await list(),{pages:[[foreign,'Other owner page','draft']].map(returns)});
  await as(empty);
  assert.deepEqual(await list(),{pages:[]});
});

test('reuses the active owner gate and accepts no caller-selected owner UUID', async () => {
  await as(null,'anon'); await assert.rejects(list(),denied);
  await as(null); await assert.rejects(list(),denied);
  await as(owner,'authenticated',true); await assert.rejects(list(),denied);
  await as(member); await assert.rejects(list(),denied);
  await as(paused); await assert.rejects(list(),denied);
  await as(owner,'service_role'); await assert.rejects(list(),denied);
  await as(owner);
  await assert.rejects(db.query('select sb_v11_draft_private.list_owned_pages_fixture($1::uuid)',[other]),
    error => error.code === '42883');
});

test('a fresh read follows reassignment and never changes pages or the account scratch draft', async () => {
  await as(owner);
  await db.query("select public.sb_v11_save_video_page_draft(0,'Keep the scratch draft',array[]::uuid[])");
  const viewSaved = async () => (await db.query('select public.sb_v11_get_video_page_draft() as result')).rows[0].result;
  const snapshot = async () => (await db.query('select * from public.sb_site_pages order by id')).rows;
  const before = await snapshot(), scratch = await viewSaved();
  await db.exec('begin read only');
  try {
    assert.equal((await list()).pages.length,3);
    assert.deepEqual(await viewSaved(),scratch);
    assert.deepEqual(await snapshot(),before);
  } finally {
    await db.exec('rollback');
  }
  await db.exec('reset role');
  await db.query('update public.sb_site_pages set owner_id=$1 where id=$2',[other,one]);
  await as(owner);
  assert.ok(!(await list()).pages.some(page => page.id === one));
  assert.deepEqual(await viewSaved(),scratch);
  await as(other);
  assert.ok((await list()).pages.some(page => page.id === one));
});

test('bounds the result to the first 120 eligible pages in the same stable order', async () => {
  await db.exec('reset role');
  await db.query(`insert into public.sb_site_pages(id,owner_id,slug,title,status)
    select ('10000000-0000-4000-8000-'||pg_catalog.lpad(i::text,12,'0'))::uuid,
      $1::uuid,'extra-'||i,'Alpha','draft'
    from pg_catalog.generate_series(100,224) i`,[empty]);
  await as(empty);
  const {pages} = await list();
  assert.equal(pages.length,120);
  assert.deepEqual(pages.map(page => page.id),Array.from({length:120},(_,i) => id(100+i)));
});

test.after(() => db.close());
