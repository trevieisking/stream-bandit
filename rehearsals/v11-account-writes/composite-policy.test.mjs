import {test} from 'node:test';
import assert from 'node:assert/strict';
const {PGlite}=await import(process.env.PGLITE_MODULE??'@electric-sql/pglite');
const a='75186ccc-6494-4eb1-a97a-f30cbd68fed1',b='ddbda0b5-34fb-4cf7-b26c-5a49df2accf7',m='25307e29-2574-4da1-87c9-09ea39a3c933';
const names=['sb_likes','sb_favourites','sb_watchlist','sb_watch_progress'];
test('disposable PostgreSQL: production-shaped composite keys and owner policies',async()=>{
 const db=new PGlite();try{
 await db.exec(`create role authenticated; create schema auth;
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('app.fixture_uid',true),'')::uuid$$;
 grant usage on schema auth to authenticated;`);
 for(const name of names){
  const extra=name==='sb_watch_progress'?', progress_seconds numeric not null default 0, finished boolean not null default false, last_watched_at timestamptz default now()':', created_at timestamptz default now()';
  await db.exec(`create table ${name}(user_id uuid not null,movie_id uuid not null${extra},primary key(user_id,movie_id));
  alter table ${name} enable row level security;
  create policy own on ${name} for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
  grant select,insert,update,delete on ${name} to authenticated;`);
 }
 await db.exec('set role authenticated');
 const as=async x=>db.query("select set_config('app.fixture_uid',$1,false)",[x]);
 await as(a);
 for(const name of names.slice(0,3)){
  for(let i=0;i<2;i++)await db.query(`insert into ${name}(user_id,movie_id) values ($1,$2) on conflict do nothing`,[a,m]);
  assert.equal((await db.query(`select * from ${name}`)).rows.length,1);
  await assert.rejects(db.query(`insert into ${name}(user_id,movie_id) values ($1,$2) on conflict do nothing`,[b,m]),/row-level security/);
 }
 const position=(user,secs,finished)=>db.query("insert into sb_watch_progress(user_id,movie_id,progress_seconds,finished) values($1,$2,$3,$4) on conflict(user_id,movie_id) do update set progress_seconds=excluded.progress_seconds,finished=excluded.finished",[user,m,secs,finished]);
 await position(a,4.13,false);
 await as(b);assert.equal((await db.query('select * from sb_watch_progress')).rows.length,0);
 await assert.rejects(position(a,0,false),/row-level security/);
 await position(b,17,false);
 assert.equal((await db.query('delete from sb_likes where user_id=$1 and movie_id=$2 returning *',[a,m])).rows.length,0);
 await as(a);assert.equal(Number((await db.query('select progress_seconds from sb_watch_progress')).rows[0].progress_seconds),4.13);
 await position(a,92,true);
 await as(b);assert.equal(Number((await db.query('select progress_seconds from sb_watch_progress')).rows[0].progress_seconds),17);
 }finally{await db.close();}
});
