import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {PGlite} from '../v11-durable-studio/node_modules/@electric-sql/pglite/dist/index.js';
const make=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const uid=make(1),other=make(2),member=make(3),a=make(10),lookalike=make(11),foreign=make(12),published=make(13),removed=make(14),bad=make(15),p=make(20),publicList=make(21),otherList=make(22);
const db=new PGlite();const mark='__sb_v11_owner_upload_v1';
await db.exec(`
create role anon;create role authenticated;create role service_role;
create schema auth;grant usage on schema auth,public to anon,authenticated,service_role;
create function auth.jwt() returns jsonb language sql stable as 'select coalesce(nullif(current_setting(''request.jwt.claims'',true),''''),''{}'')::jsonb';
create function auth.uid() returns uuid language sql stable as 'select (auth.jwt()->>''sub'')::uuid';
create table auth.users(id uuid primary key);
create table public.sb_profiles(id uuid primary key,account_status text,owner boolean);
create function public.sb_is_owner() returns boolean language sql stable as 'select coalesce((select owner from public.sb_profiles where id=auth.uid()),false)';
insert into auth.users values ('${uid}'),('${other}'),('${member}');
insert into public.sb_profiles values('${uid}','active',true),('${other}','active',true),('${member}','active',false);
create table public.sb_movies(id uuid primary key,owner_id uuid,status text,source_type text,tags text[],mux_playback_url text,video_url text,title text);
create table public.sb_playlists(id uuid primary key,owner_id uuid,name text,is_public boolean);
create table public.sb_playlist_movies(playlist_id uuid,movie_id uuid,sort_order int);
insert into public.sb_playlists values('${p}','${uid}','Owner private',false),('${publicList}','${uid}','Public',true),('${otherList}','${other}','Other private',false);
`);
const insert=async(id,owner,status='draft',tags=[mark],url='https://stream.mux.com/sameMedia123.m3u8')=>db.query('insert into public.sb_movies values ($1,$2,$3,$4,$5,$6,$6,$7)',[id,owner,status,'mux',tags,url,'Identical title']);
await insert(a,uid);await insert(lookalike,uid);await insert(foreign,other);await insert(published,uid,'published');await insert(removed,uid,'draft',[mark,'__sb_v11_private_removed_v1']);await insert(bad,uid,'draft',[mark],'https://example.invalid/abc.m3u8');
await db.query('insert into public.sb_playlist_movies values ($1,$2,4)',[p,published]);
const baseline=async()=> (await db.query('select (select jsonb_agg(m order by id) from public.sb_movies m) movies,(select jsonb_agg(p order by id) from public.sb_playlists p) lists,(select jsonb_agg(j) from public.sb_playlist_movies j) joins')).rows[0];
const original=await baseline();
await db.exec(readFileSync(new URL('./candidate.sql',import.meta.url),'utf8'));
async function actor(id=uid,role='authenticated',anon=false){await db.exec('reset role');await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify(id?{sub:id,is_anonymous:anon}:{})]);await db.exec('set role '+role);}
const get=async (sql,args)=>(await db.query(sql,args)).rows[0].v;
const list=(id=null)=>get('select public.sb_v11_private_playlist_options($1) v',[id]);
const set=(mov,play,added=true)=>get('select public.sb_v11_private_playlist_set($1,$2,$3) v',[mov,play,added]);
const read=playlist=>get('select public.sb_v11_private_playlist_items($1) v',[playlist]);
const denied=e=>e.code==='42501';
test('upload form can discover only owned private options without writing',async()=>{await actor();assert.deepEqual(await list(),{playlists:[{id:p,name:'Owner private',added:false}]});assert.deepEqual(await read(p),{items:[]});});
test('same-media lookalikes remain distinct, insertion order is stable and retry creates no duplicate',async()=>{
 await actor();assert.equal((await set(lookalike,p)).added,true);await set(a,p);await set(a,p);
 assert.deepEqual(await read(p),{items:[{id:lookalike,title:'Identical title'},{id:a,title:'Identical title'}]});
 assert.equal((await list(a)).playlists[0].added,true);
 await set(lookalike,p,false);assert.deepEqual(await read(p),{items:[{id:a,title:'Identical title'}]});
});
test('public and other-owned destinations, shared published rows, removed uploads, wrong provider, and other-owned movies fail closed',async()=>{
 await actor();for(const [mov,pl] of [[a,publicList],[a,otherList],[published,p],[removed,p],[foreign,p],[bad,p]])await assert.rejects(set(mov,pl),denied);
 assert.deepEqual(await read(publicList),{items:[]});assert.deepEqual(await read(otherList),{items:[]});
 await actor(other);assert.deepEqual(await read(p),{items:[]});await assert.rejects(list(a),denied);await assert.rejects(set(foreign,p),denied);
});
test('destination made public and removed media expose neither titles, IDs, counts, nor grants',async()=>{
 await db.exec('reset role');await db.query('update public.sb_playlists set is_public=true where id=$1',[p]);
 await actor();assert.deepEqual(await list(a),{playlists:[]});assert.deepEqual(await read(p),{items:[]});await assert.rejects(set(a,p),denied);
 await db.exec('reset role');await db.query('update public.sb_playlists set is_public=false where id=$1',[p]);
 await db.query('update public.sb_movies set tags=array_append(tags,$1) where id=$2',['__sb_v11_private_removed_v1',a]);await actor();
 assert.deepEqual(await read(p),{items:[]});
 await db.exec('reset role');await db.query('update public.sb_movies set tags=array[$1] where id=$2',[mark,a]);
});
test('guest, anonymous, disabled, nonowner, direct storage reads denied',async()=>{
 for(const [id,role,anon] of [[null,'anon',false],[uid,'authenticated',true],[member,'authenticated',false],[uid,'service_role',false]]){
  await actor(id,role,anon);await assert.rejects(read(p),denied);await assert.rejects(set(a,p),denied);
 }
 await actor();await assert.rejects(db.query('select * from sb_v11_placement_private.playlist_video'),denied);
 await db.exec('reset role');await db.query("update public.sb_profiles set account_status='suspended' where id=$1",[uid]);await actor();await assert.rejects(read(p),denied);
 await db.exec('reset role');await db.query("update public.sb_profiles set account_status='active' where id=$1",[uid]);
});
test('after placement the entire shared V7 catalogue, destination data and join rows remain identical',async()=>{await db.exec('reset role');assert.deepEqual(await baseline(),original);});
test('pause removes both public and internal calls without deleting stored membership',async()=>{
 await db.exec('reset role');const q='select count(*)::int n from sb_v11_placement_private.playlist_video';
 const before=(await db.query(q)).rows[0].n;
 await db.exec(readFileSync(new URL('./pause.sql',import.meta.url),'utf8'));
 await actor();await assert.rejects(read(p),denied);await assert.rejects(db.query('select sb_v11_placement_private.read_own($1)',[p]),denied);
 await db.exec('reset role');assert(before>0);assert.equal((await db.query(q)).rows[0].n,before);
});
test.after(async()=>db.close());
