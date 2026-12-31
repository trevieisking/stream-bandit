import pg from '../../shared-group-native-races-20261226/node_modules/pg/lib/index.js';
import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
const client=new pg.Client({host:'127.0.0.1',port:55441,user:'buddy_fixture',database:'postgres',password:(await readFile('fixture-pw','utf8')).trim()});await client.connect();
const q=async(s,p=[])=> (await client.query(s,p)).rows;const exec=s=>client.query(s);const u=n=>n.repeat(8)+'-'+n.repeat(4)+'-4111-8111-'+n.repeat(12),a=u('1'),b=u('2'),id=u('3'),pub=u('4'),other=u('5'),privateC=u('6'),privateP=u('7'),privateK=u('8');
assert.match((await q('select version()'))[0].version,/PostgreSQL 16.16/);
await exec(`create role anon;create role authenticated;create role service_role;create schema auth;
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.actor',true),'')::uuid$$;
create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',coalesce(nullif(current_setting('test.anonymous',true),''),'false')::boolean)$$;
grant usage on schema auth to authenticated,anon,service_role;
create table public.sb_profiles(id uuid primary key,account_status text,owner boolean);
create function public.sb_is_owner() returns boolean language sql stable as $$select coalesce((select owner from public.sb_profiles where id=auth.uid()),false)$$;
create table public.sb_playlists(id uuid primary key,owner_id uuid,is_public boolean,image_url text);
create table public.sb_channels(id uuid primary key,owner_id uuid,image_url text);
create table public.sb_collections(id uuid primary key,created_by uuid,image_url text);
create table public.sb_v11_creator_groups(id uuid primary key,owner_id uuid,kind text);
create table public.sb_v11_private_playlist_drafts(id uuid primary key,owner_id uuid);
insert into sb_profiles values('${a}','active',true),('${b}','active',true);
insert into sb_playlists values('${id}','${a}',false,'legacy-image'),('${pub}','${a}',true,'public-image'),('${other}','${b}',false,'other-image');
insert into sb_channels values('${id}','${a}','legacy-channel-image');
insert into sb_collections values('${id}','${a}','legacy-collection-image');
insert into sb_v11_creator_groups values('${privateC}','${a}','channel'),('${privateK}','${a}','collection');
insert into sb_v11_private_playlist_drafts values('${privateP}','${a}');`);
await exec(await readFile('held-group-covers.sql','utf8'));
await exec(await readFile('held-cover-usage.sql','utf8'));
const img=(await readFile('red.webp')).toString('base64'),blue=(await readFile('blue.webp')).toString('base64');
const rpc=async(actor,act,kind,group,rev=null,webp=null)=>{await q("select set_config('test.actor',$1,false)",[actor]);await exec('set role authenticated');try{return (await q('select public.sb_v11_own_group_cover($1,$2,$3,$4,$5) result',[act,kind,group,rev,webp]))[0].result;}finally{await exec('reset role');}};
let n=0;const check=async(label,fn)=>{await fn();console.log('PASS '+label);n++};
await check('exact six target scopes separated even when legacy UUID matches across kinds',async()=>{for(const [kind,group,c] of [['playlist',id,img],['channel',id,blue],['collection',id,img],['private-playlist',privateP,blue],['private-channel',privateC,img],['private-collection',privateK,blue]]){assert.deepEqual(await rpc(a,'read',kind,group),{ok:true,kind,id:group,revision:0,webp:null,changed:false});const r=await rpc(a,'save',kind,group,0,c);assert.equal(r.revision,1);assert.equal(r.webp,c);assert.equal(r.changed,true);assert.equal((await rpc(a,'read',kind,group)).webp,c);}assert.equal((await q('select count(*)::int c from sb_v11_group_covers'))[0].c,6);});
await check('replace, reopen, stale conflict, idempotent exact-revision save; removal leaves no ABA',async()=>{let r=await rpc(a,'save','playlist',id,1,blue);assert.equal(r.revision,2);await assert.rejects(rpc(a,'save','playlist',id,1,img),/Cover changed/);r=await rpc(a,'save','playlist',id,2,blue);assert.equal(r.changed,false);r=await rpc(a,'remove','playlist',id,2);assert.equal(r.revision,3);assert.equal(r.webp,null);await assert.rejects(rpc(a,'save','playlist',id,0,img),/Cover changed/);assert.equal((await rpc(a,'read','playlist',id)).revision,3);assert.equal((await rpc(a,'save','playlist',id,3,img)).revision,4);});
await check('foreign owner, wrong kind, public and missing target denied',async()=>{for(const [actor,kind,group] of [[b,'playlist',id],[a,'playlist',pub],[a,'playlist',other],[a,'private-collection',privateC],[a,'private-channel',privateK],[a,'channel',privateC],[b,'private-playlist',privateP]]){await assert.rejects(rpc(actor,'read',kind,group),/Denied/);await assert.rejects(rpc(actor,'save',kind,group,0,img),/Denied/);}});
await check('inactive, anonymous and nonowner credential refused; no direct table access',async()=>{await q("select set_config('test.anonymous','true',false)");await assert.rejects(rpc(a,'read','playlist',id),/Denied/);await q("select set_config('test.anonymous','false',false)");await q("update sb_profiles set account_status='suspended' where id=$1",[a]);await assert.rejects(rpc(a,'read','playlist',id),/Denied/);await q("update sb_profiles set account_status='active',owner=false where id=$1",[a]);await assert.rejects(rpc(a,'read','playlist',id),/Denied/);await q("update sb_profiles set owner=true where id=$1",[a]);await exec('set role authenticated');await assert.rejects(q('select * from sb_v11_group_covers'),/permission denied/);await exec('reset role');});
await check('malformed and oversize image denied without changing previous image',async()=>{for(const v of ['data:image/webp;base64,'+img,'abc','AAAA','A'.repeat(174765),Buffer.from('<svg/>').toString('base64'),img.replace(/^./,'A')])await assert.rejects(rpc(a,'save','playlist',id,4,v),/Invalid/);assert.equal((await rpc(a,'read','playlist',id)).webp,img);});
await check('legacy image and private grouping unaffected; parent deletion cascades only exact cover',async()=>{assert.equal((await q('select image_url from sb_playlists where id=$1',[id]))[0].image_url,'legacy-image');assert.equal((await q('select image_url from sb_channels where id=$1',[id]))[0].image_url,'legacy-channel-image');assert.equal((await q('select image_url from sb_collections where id=$1',[id]))[0].image_url,'legacy-collection-image');await q('delete from sb_v11_creator_groups where id=$1',[privateC]);assert.equal((await q('select count(*)::int c from sb_v11_group_covers where group_id=$1',[privateC]))[0].c,0);assert.equal((await rpc(a,'read','private-collection',privateK)).webp,blue);});
await check('RLS on, exact function authenticated-only with empty path, all five FK constraints',async()=>{const f=(await q("select prosecdef,proconfig,has_function_privilege('authenticated',oid,'execute') auth,has_function_privilege('anon',oid,'execute') anon,has_function_privilege('service_role',oid,'execute') svc from pg_proc where proname='sb_v11_own_group_cover'"))[0];assert.deepEqual(f,{prosecdef:true,proconfig:['search_path=""'],auth:true,anon:false,svc:false});assert.equal((await q("select relrowsecurity from pg_class where oid='public.sb_v11_group_covers'::regclass"))[0].relrowsecurity,true);assert.equal((await q("select count(*)::int c from pg_constraint where conrelid='public.sb_v11_group_covers'::regclass and contype='f'"))[0].c,6);});
await check('typed FK cannot be mismatched even by privileged accidental insertion',async()=>{await assert.rejects(q("insert into sb_v11_group_covers(owner_id,kind,group_id,legacy_channel_id,revision) values($1,'playlist',$2,$3,1)",[a,other,id]),/check constraint/);});
await check('two same-revision concurrent writes serialize, one succeeds and one stale fails',async()=>{
 const c2=new pg.Client({host:'127.0.0.1',port:55441,user:'buddy_fixture',database:'postgres',password:(await readFile('fixture-pw','utf8')).trim()});await c2.connect();
 try{
  await c2.query("select set_config('test.actor',$1,false)",[a]);await c2.query('set role authenticated');
  const pair=await Promise.allSettled([rpc(a,'save','collection',id,1,blue),c2.query("select public.sb_v11_own_group_cover('remove','collection',$1,1,null)",[id])]);
  assert.equal(pair.filter(x=>x.status==='fulfilled').length,1);assert.match(String(pair.find(x=>x.status==='rejected').reason),/Cover changed/);
  const after=await rpc(a,'read','collection',id);assert.equal(after.revision,2);assert.ok(after.webp===blue||after.webp===null);
 }finally{await c2.end();}
});
const usage=async(actor,role='authenticated',anonymous='false')=>{await q("select set_config('test.actor',$1,false),set_config('test.anonymous',$2,false)",[actor??'',anonymous]);await exec('set role '+role);try{return (await q('select public.sb_v11_own_group_cover_usage() result'))[0].result;}finally{await exec('reset role')}};
const actual=async(actor)=>{const row=(await q('select count(webp)::int covers,coalesce(sum(octet_length(webp)),0)::int "usedBytes" from sb_v11_group_covers where owner_id=$1',[actor]))[0];return {...row,capBytes:33554432,remainingBytes:Math.max(0,33554432-row.usedBytes)}};
await check('Exact cap aggregate matches six typed covers, tombstone excluded, independent owner zero',async()=>{
 assert.deepEqual(await usage(a),await actual(a));assert.deepEqual(await usage(b),{covers:0,usedBytes:0,capBytes:33554432,remainingBytes:33554432});
 await rpc(b,'save','playlist',other,0,img);assert.deepEqual(await usage(b),{covers:1,usedBytes:Buffer.from(img,'base64').length,capBytes:33554432,remainingBytes:33554432-Buffer.from(img,'base64').length});assert.deepEqual(await usage(a),await actual(a));
});
await check('Replacement and removal reflect exact byte difference, no tombstone counted; no row data returned',async()=>{
 await usage(a);const before=await usage(a);const old=(await rpc(a,'read','playlist',id));await rpc(a,'save','playlist',id,old.revision,blue);const after=await usage(a);
 assert.equal(after.covers,before.covers);assert.equal(after.usedBytes,before.usedBytes-Buffer.from(img,'base64').length+Buffer.from(blue,'base64').length);assert.deepEqual(Object.keys(after).sort(),['capBytes','covers','remainingBytes','usedBytes']);
 const r=await rpc(a,'read','playlist',id);await rpc(a,'remove','playlist',id,r.revision);const removed=await usage(a);assert.equal(removed.covers,after.covers-1);assert.equal(removed.usedBytes,after.usedBytes-Buffer.from(blue,'base64').length);assert.deepEqual(removed,await actual(a));
});
await check('Nonowner, suspended, anonymous and absent claims denied; anon/service direct execution rejected',async()=>{
 assert.equal(await usage(null),null);assert.equal(await usage(a,'authenticated','true'),null);await q("update sb_profiles set owner=false where id=$1",[a]);assert.equal(await usage(a),null);await q("update sb_profiles set owner=true,account_status='suspended' where id=$1",[a]);assert.equal(await usage(a),null);await q("update sb_profiles set account_status='active' where id=$1",[a]);await assert.rejects(usage(a,'anon'),/permission denied/);await assert.rejects(usage(a,'service_role'),/permission denied/);
});
await check('Existing cover cap write function unchanged, exact authenticated-only read and table protections',async()=>{
 const f=(await q("select provolatile,prosecdef,proconfig,has_function_privilege('authenticated',oid,'execute') auth,has_function_privilege('anon',oid,'execute') anon,has_function_privilege('service_role',oid,'execute') svc from pg_proc where proname='sb_v11_own_group_cover_usage'"))[0];
 assert.deepEqual(f,{provolatile:'s',prosecdef:true,proconfig:['search_path=""'],auth:true,anon:false,svc:false});assert.equal((await q("select md5(prosrc) hash from pg_proc where proname='sb_v11_own_group_cover'"))[0].hash,'7a92f2858ecd41347a56fda1babec88a');assert.deepEqual(await usage(a),await actual(a));
});
console.log(n+' checks passed');await client.end();
