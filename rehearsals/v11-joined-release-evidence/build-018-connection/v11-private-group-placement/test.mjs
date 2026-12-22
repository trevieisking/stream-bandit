import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createPlacementClient,placementField,savePlacementAfterVideo,showPrivateGroup} from './client.mjs';
import {readFileSync} from 'node:fs';
import {PGlite} from '../v11-durable-studio/node_modules/@electric-sql/pglite/dist/index.js';
const make=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const uid=make(1),other=make(2),member=make(3),a=make(10),lookalike=make(11),foreign=make(12),published=make(13),removed=make(14),bad=make(15),p=make(20),publicList=make(21),otherList=make(22);
const collection=make(30),channel=make(31),wrongCollection=make(32);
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
create table public.sb_collections(id uuid primary key,created_by uuid,name text);
create table public.sb_channels(id uuid primary key,owner_id uuid,name text);
insert into public.sb_collections values('${collection}','${uid}','Box'),('${wrongCollection}','${other}','Other box');
insert into public.sb_channels values('${channel}','${uid}','Sports');
create table public.sb_playlist_movies(playlist_id uuid,movie_id uuid,sort_order int);
insert into public.sb_playlists values('${p}','${uid}','Owner private',false),('${publicList}','${uid}','Public',true),('${otherList}','${other}','Other private',false);
`);
const insert=async(id,owner,status='draft',tags=[mark],url='https://stream.mux.com/sameMedia123.m3u8')=>db.query('insert into public.sb_movies values ($1,$2,$3,$4,$5,$6,$6,$7)',[id,owner,status,'mux',tags,url,'Identical title']);
await insert(a,uid);await insert(lookalike,uid);await insert(foreign,other);await insert(published,uid,'published');await insert(removed,uid,'draft',[mark,'__sb_v11_private_removed_v1']);await insert(bad,uid,'draft',[mark],'https://example.invalid/abc.m3u8');
await db.query('insert into public.sb_playlist_movies values ($1,$2,4)',[p,published]);
const baseline=async()=> (await db.query('select (select jsonb_agg(m order by id) from public.sb_movies m) movies,(select jsonb_agg(p order by id) from public.sb_playlists p) lists,(select jsonb_agg(c order by id) from public.sb_collections c) collections,(select jsonb_agg(c order by id) from public.sb_channels c) channels,(select jsonb_agg(j) from public.sb_playlist_movies j) joins')).rows[0];
const original=await baseline();
await db.exec(readFileSync(new URL('./candidate.sql',import.meta.url),'utf8'));
async function actor(id=uid,role='authenticated',anon=false){await db.exec('reset role');await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify(id?{sub:id,is_anonymous:anon}:{})]);await db.exec('set role '+role);}
const get=async (sql,args)=>(await db.query(sql,args)).rows[0].v;
const change=(kind,id,added=true)=>({kind,id,added});
const all=[change('playlists',p),change('collections',collection),change('channels',channel),change('my-channel',uid)];
const list=(id=null)=>get('select public.sb_v11_private_group_options($1) v',[id]);
const set=(mov,changes)=>get('select public.sb_v11_private_group_set($1,$2) v',[mov,JSON.stringify(changes)]);
const read=(kind,id=null)=>get('select public.sb_v11_private_group_items($1,$2) v',[kind,id]);
const denied=e=>e.code==='42501';
const restore=()=>db.exec('reset role');
test('Upload loads real destination categories without writing; no foreign or public playlists',async()=>{
 await actor();const {groups}=await list();assert.deepEqual(groups.map(g=>g.kind+g.id).sort(),all.map(g=>g.kind+g.id).sort());
 assert(groups.every(g=>!g.added));assert.deepEqual(await read('my-channel'),{items:[]});
});
test('a save can place the exact video in all four destinations, idempotently; Edit reopens checked',async()=>{
 await actor();assert.deepEqual(await set(a,all),{movieId:a,applied:4});await set(a,all);
 for(const g of all)assert.deepEqual(await read(g.kind,g.kind==='my-channel'?null:g.id),{items:[{id:a,title:'Identical title'}]});
 assert((await list(a)).groups.every(g=>g.added));assert((await list(lookalike)).groups.every(g=>!g.added));
});
test('editing removes only the explicit association and distinct same-media rows retain insertion order',async()=>{
 await actor();await set(lookalike,[all[0]]);assert.deepEqual((await read('playlists',p)).items.map(x=>x.id),[a,lookalike]);
 await set(a,[change('collections',collection,false)]);assert.deepEqual(await read('collections',collection),{items:[]});assert.equal((await read('channels',channel)).items.length,1);
});
test('mixed invalid ownership batches are atomic; public playlist, duplicate choice and bad rows rejected',async()=>{
 await actor();const before=await list(lookalike);
 await assert.rejects(set(lookalike,[all[2],change('collections',wrongCollection)]),denied);
 assert.deepEqual(await list(lookalike),before);
 for(const g of [change('playlists',publicList),change('channels',collection),change('my-channel',other)])await assert.rejects(set(a,[g]),denied);
 await assert.rejects(set(a,[all[0],all[0]]),e=>e.code==='22023');
 for(const m of [foreign,published,removed,bad])await assert.rejects(set(m,all),denied);
});
test('a foreign owner, guest, anonymous and nonowner cannot read or change these private placements',async()=>{
 await actor(other);assert.deepEqual(await read('channels',channel),{items:[]});await assert.rejects(set(a,all),denied);
 for(const [id,role,anon] of [[null,'anon',false],[uid,'authenticated',true],[member,'authenticated',false],[uid,'service_role',false]]){
  await actor(id,role,anon);await assert.rejects(read('my-channel'),denied);await assert.rejects(set(a,all),denied);
 }
 await actor();await assert.rejects(db.query('select * from sb_v11_placement_private.group_video'),denied);
});
test('owner or visibility loss, upload removal and account suspension hide private rows',async()=>{
 await restore();await db.query('update public.sb_channels set owner_id=$1 where id=$2',[other,channel]);
 await db.query('update public.sb_playlists set is_public=true where id=$1',[p]);
 await actor();assert.deepEqual(await read('channels',channel),{items:[]});assert.deepEqual(await read('playlists',p),{items:[]});
 await restore();await db.query('update public.sb_channels set owner_id=$1 where id=$2',[uid,channel]);
 await db.query('update public.sb_playlists set is_public=false where id=$1',[p]);
 await db.query('update public.sb_movies set tags=array_append(tags,$1) where id=$2',['__sb_v11_private_removed_v1',a]);await actor();assert.deepEqual(await read('my-channel'),{items:[]});
 await restore();await db.query('update public.sb_movies set tags=array[$1] where id=$2',[mark,a]);
 await db.exec("update public.sb_profiles set account_status='suspended' where owner");await actor();await assert.rejects(read('my-channel'),denied);
 await restore();await db.exec("update public.sb_profiles set account_status='active' where owner");
});
test('legacy catalogue, destination and existing playlist join tables remain unchanged',async()=>{await restore();assert.deepEqual(await baseline(),original);});
test('Upload and Edit controls exercise real SQL through the fixture transport, then render the exact placements',async()=>{
 await actor();let session={token:'fixture-owner'};
 const fetcher=async(url,req)=>{
  const act=url.split('_').at(-1),d=JSON.parse(req.body);
  try{
   const result=act==='set'?await set(d.movie_id,d.changes):act==='options'?await list(d.movie_id):await read(d.group_kind,d.group_id);
   return Response.json(result);
  }catch{return Response.json({}, {status:403});}
 };
 const client=createPlacementClient({project:'https://fixture.invalid',key:'fixture',readSession:()=>session,active:()=>!!session,fetcher});
 const make=(tag,text='')=>({tag,text,children:[],append(...x){this.children.push(...x);},replaceChildren(){this.children=[];},setAttribute(){}});
 const checks=field=>field.label.children.at(-1).children.flatMap(s=>s.children.slice(1).map(label=>label.children[0]));
 const form=placementField({client,make});await form.fill();assert.equal(checks(form).length,4);
 for(const input of checks(form))input.checked=true;
 const changes=form.selected();assert.equal(changes.length,4);
 assert.equal(await savePlacementAfterVideo({saved:{ok:false,item:{id:lookalike}},changes,client}),'skipped');
 assert.equal((await list(lookalike)).groups.filter(g=>g.added).length,1);
 assert.equal(await savePlacementAfterVideo({saved:{ok:true,item:{id:lookalike}},changes,client}),'saved');
 const edit=placementField({movieId:lookalike,client,make});await edit.fill();
 assert(checks(edit).every(input=>input.checked));assert.deepEqual(edit.selected(),[]);
 const target=make('section');target.hidden=true;
 await showPrivateGroup({client,kind:'collections',id:collection,active:()=>!!session,make,link:(t,href)=>({t,href}),page:(s,p)=>({s,p}),target});
 assert.equal(target.hidden,false);assert.equal(target.children[2].children[0].children[1].href.p.id,lookalike);
 checks(edit)[0].checked=false;
 assert.equal(await savePlacementAfterVideo({saved:{ok:true,item:{id:lookalike}},changes:edit.selected(),client}),'saved');
 assert.equal((await list(lookalike)).groups.filter(g=>g.added).length,3);
 session=null;assert.equal(await client.items('my-channel'),null);
});
test('response from a previous session cannot show private titles',async()=>{
 let session={token:'before'},release;
 const client=createPlacementClient({project:'https://fixture.invalid',key:'fixture',readSession:()=>session,active:()=>true,fetcher:()=>new Promise(r=>{release=r;})});
 const pending=client.items('channels',channel);session={token:'after'};
 release(Response.json({items:[{id:a,title:'Do not display'}]}));assert.equal(await pending,null);
});
test('pause disables all endpoints without dropping assignments',async()=>{
 await restore();const cnt=()=>db.query('select count(*)::int n from sb_v11_placement_private.group_video').then(x=>x.rows[0].n);
 const before=await cnt();assert(before>0);
 await db.exec(readFileSync(new URL('./pause.sql',import.meta.url),'utf8'));
 await actor();await assert.rejects(read('my-channel'),denied);await assert.rejects(list(a),denied);await assert.rejects(set(a,all),denied);
 await assert.rejects(db.query("select sb_v11_placement_private.read_own('my-channel',null)"),denied);
 await restore();assert.equal(await cnt(),before);
});
test.after(async()=>db.close());
