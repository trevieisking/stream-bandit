import pg from 'pg';import fs from 'node:fs';import assert from 'node:assert/strict';
const socket=process.env.PGSOCKET;if(!socket||!socket.startsWith('/')||!socket.includes('sb913-'))throw Error('Fresh disposable local socket only');
const connect=async()=>{const c=new pg.Client({host:socket,port:57913,user:'fixture_admin',database:'postgres',statement_timeout:10000});await c.connect();return c;};
const db=await connect(),one=await connect(),two=await connect(),admin=await connect();
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),[A,B,SA,SB,V,R1,R2,R3]=[1,2,11,12,21,101,102,103].map(id),rev='2027-01-02T00:00:00.123456Z';
async function begin(c,a=A,s=SA,email='owner@example.invalid'){await c.query('begin');await c.query("select set_config('request.jwt.claims',$1,true)",[JSON.stringify({sub:a,session_id:s,email,role:'authenticated',is_anonymous:false})]);await c.query('set local role authenticated');}
const call=(c,args)=>c.query('select public.sb_v11_private_subscriber_audience913($1,$2,$3,$4,$5,$6,$7) data',args).then(r=>r.rows[0].data);
const read=(version=rev)=>['read',V,version,null,null,null,false],save=(expected,req,requested,version=rev)=>['save',V,version,expected,req,requested,true];
async function waitBlocked(p,label){let settled=false;const observed=p.then(value=>{settled=true;return {value};},error=>{settled=true;return {error};});await new Promise(r=>setTimeout(r,250));assert.equal(settled,false,label);return {observed};}
try{
 const pids=await Promise.all([db,one,two,admin].map(c=>c.query('select pg_backend_pid() pid').then(r=>r.rows[0].pid)));assert.equal(new Set(pids).size,4);
 for(const f of ['fixture913.sql','base799.sql','SB913-subscriber-audience-local.sql'])await db.query(fs.readFileSync(f,'utf8'));
 for(const [a,s,email,role,level] of [[A,SA,'owner@example.invalid','admin','owner'],[B,SB,'member@example.invalid','member','none']]){await db.query('insert into auth.users(id,email,email_confirmed_at) values($1,$2,now())',[a,email]);await db.query("insert into auth.sessions values($1,$2,now()+interval '1 day')",[s,a]);await db.query("insert into sb_profiles values($1,'active',$2,$3)",[a,role,level]);}
 await db.query("insert into sb_movies values($1,$2,'draft','mux',array['__sb_v11_owner_upload_v1'],'https://stream.mux.com/fixture123.m3u8','https://stream.mux.com/fixture123.m3u8',$3,'private')",[V,A,rev]);
 await begin(one);const a=await call(one,save(0,R1,true));assert.equal(a.subscriberOnlyRequested,true);assert.equal(a.actualAudience,'private');assert.equal(a.subscriberAccessEnabled,false);
 await begin(two);const retry=await waitBlocked(call(two,save(0,R1,true)),'same request serialized');await one.query('commit');const reused=(await retry.observed).value;assert.equal(reused.revision,1);assert.equal(reused.changed,false);await two.query('commit');
 await begin(one);assert.ok(await call(one,save(1,R2,false)));await begin(two);const conflict=await waitBlocked(call(two,save(1,R3,true)),'competing revision serialized');await one.query('commit');assert.equal((await conflict.observed).error.code,'23505');await two.query('rollback');
 await begin(one);assert.equal((await call(one,read())).subscriberOnlyRequested,false);await one.query('commit');
 await begin(two,B,SB,'member@example.invalid');await assert.rejects(call(two,read()));await two.query('rollback');
 await begin(one);assert.ok(await call(one,save(2,R3,true)));await admin.query('begin');const change=await waitBlocked(admin.query("update sb_movies set v11_visibility_intent='public',updated_at='2027-01-02T01:00:00.123456Z' where id=$1",[V]),'movie source/visibility update waits for private intent verification');await one.query('commit');assert.ok((await change.observed).value);await admin.query('commit');
 await begin(two);await assert.rejects(call(two,read()));await two.query('rollback');
 await begin(two);const after=await call(two,read('2027-01-02T01:00:00.123456Z'));assert.equal(after.eligible,false);assert.equal(after.subscriberOnlyRequested,false);assert.equal(after.actualAudience,'private');await two.query('commit');
 assert.equal((await db.query('select count(*)::int n from sb_v11_video_privacy799.intent')).rows[0].n,0);assert.equal((await db.query('select count(*)::int n from sb_movies')).rows[0].n,1);
 const digests=(await db.query("select p.proname,md5(pg_get_functiondef(p.oid)) digest from pg_proc p join pg_namespace n on n.oid=p.pronamespace where (n.nspname,p.proname) in (('public','sb_v11_private_upload_permissions799'),('sb_v11_video_privacy799','command')) order by p.proname")).rows;console.log(JSON.stringify(digests));console.log('PASS four independent native PG backends '+pids.join(',')+' exact replay, stale CAS, owner-only, underlying video update serialized, no actual access or grant');
}finally{await Promise.allSettled([one,two,admin].map(c=>c.query('rollback')));await Promise.allSettled([db,one,two,admin].map(c=>c.end()));}
