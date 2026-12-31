import { PGlite } from '@electric-sql/pglite';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const db=new PGlite();
const a='00000000-0000-4000-8000-000000000001',s='00000000-0000-4000-8000-000000000002',c='00000000-0000-4000-8000-000000000003',d='00000000-0000-4000-8000-000000000004';
await db.exec(`create role anon;create role authenticated;create role service_role;
create table sb_profiles(id uuid primary key,account_status text,role text,admin_level text);
create table sb_site_pages(id uuid primary key,owner_id uuid,status text,page_type text,slug text,settings_json jsonb,v11_revision bigint);
create table sb_v11_release_candidates(id uuid primary key,owner_id uuid,site_id uuid,revision bigint,snapshot jsonb not null);
insert into sb_profiles values ('${a}','active','admin','owner');
insert into sb_site_pages values ('${s}','${a}','draft','v11_account_draft','v11-account-draft-${a}','{"design":{},"pages":[{"blocks":[{"type":"video"}]}]}',1);
insert into sb_v11_release_candidates values ('${c}','${a}','${s}',1,'{"design":{},"pages":[{"blocks":[{"type":"video"}]}]}');
`);
await db.exec(await readFile(new URL('./release-group-order-hold.sql',import.meta.url),'utf8'));
const call=async (revision,owner=a)=> (await db.query('select sb_v11_capture_release_candidate($1,$2,$3,$4) as n',[owner,s,revision,d])).rows[0].n;
const draft=async (type,rev)=>db.query('update sb_site_pages set settings_json=$1,v11_revision=$2 where id=$3',[JSON.stringify({design:{},pages:[{blocks:[{type}]}]}),rev,s]);
const count=async()=>Number((await db.query('select count(*) as n from sb_v11_release_candidates')).rows[0].n);
assert.equal(await count(),1); assert.equal(await call(1),1);
for(const type of ['draft-channel','draft-collection']){
 await draft(type,2); assert.equal(await call(2),0); assert.equal(await count(),1);
 await assert.rejects(db.query('insert into sb_v11_release_candidates values($1,$2,$3,2,$4)',[d,a,s,JSON.stringify({pages:[{blocks:[{type}]}]})]),/check constraint/);
 await assert.rejects(db.query('update sb_v11_release_candidates set snapshot=$1 where id=$2',[JSON.stringify({pages:[{blocks:[{type}]}]}),c]),/check constraint/);
}
await draft('playlist',2);assert.equal(await call(1),0);assert.equal(await call(2,'00000000-0000-4000-8000-000000000005'),0);
assert.equal(await call(2),1);assert.equal(await call(2),1);assert.equal(await count(),2);
const rights=(await db.query("select has_function_privilege('anon','public.sb_v11_capture_release_candidate(uuid,uuid,bigint,uuid)','execute') as anon,has_function_privilege('authenticated','public.sb_v11_capture_release_candidate(uuid,uuid,bigint,uuid)','execute') as auth,has_function_privilege('service_role','public.sb_v11_capture_release_candidate(uuid,uuid,bigint,uuid)','execute') as service")).rows[0];assert.deepEqual(rights,{anon:false,auth:false,service:true});
console.log('Release hold: 16 assertions passed; legacy candidate and private draft editing retained, typed snapshot insert/update and capture blocked, exact service-only grants.');
await db.close();
