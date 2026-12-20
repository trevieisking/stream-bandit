import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir,userInfo} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {createServer} from 'node:net';
import {setTimeout as sleep} from 'node:timers/promises';

const pg=await import(process.env.PG_MODULE??'pg');
const Client=pg.Client??pg.default.Client;
const bin=process.env.PG_BIN_DIR;
assert(bin,'Set PG_BIN_DIR to a verified local PostgreSQL distribution.');
const sql=await readFile(new URL('./atomic-write-fixture.sql',import.meta.url),'utf8');
const argsEnv={PATH:process.env.PATH,HOME:process.env.HOME,LANG:'C',LC_ALL:'C'};
const A='75186ccc-6494-4eb1-a97a-f30cbd68fed1', B='ddbda0b5-34fb-4cf7-b26c-5a49df2accf7';
const M='25307e29-2574-4da1-87c9-09ea39a3c933', N='aa87d83a-b263-4f22-b15a-272d279c9663';
const T='f8a7f70d-1eca-44a0-91c8-d9a82dbe8ad4', V='5776d9db-c7cc-41c5-a06b-c108eff4f472', W='c2f7895a-e0c1-43d7-bdbe-41157ecbcd38';
async function loopbackPort(){
 const probe=createServer();
 try{
  await new Promise((ok,fail)=>probe.listen(0,'127.0.0.1',ok).once('error',fail));
  return probe.address().port;
 }finally{await new Promise(ok=>probe.close(ok));}
}
const fn='select sb_atomic_fixture.write_action($1,$2,$3,$4,$5,$6,$7) as result';
const outcome=async(c,opts={})=>(await c.query(fn,[opts.ticket??T,opts.movie??M,opts.kind??'like',
 opts.kind==='progress'?null:opts.on??true,opts.expected??null,opts.seconds??null,opts.finished??null])).rows[0].result;

function binary(name,args){return spawnSync(join(bin,name),args,{encoding:'utf8',env:argsEnv,timeout:30000});}
function checked(name,args){
 const result=binary(name,args);
 if(result.status!==0)throw Error(name+' failed: '+(result.stderr||result.error||result.status));
 return result.stdout;
}
async function waitBlocked(monitor,waiter,blocker){
 const until=Date.now()+5000;
 while(Date.now()<until){
  const r=await monitor.query('select $2::int=any(pg_blocking_pids($1::int)) as waiting',[waiter.processID,blocker.processID]);
  if(r.rows[0].waiting)return;
  await sleep(25);
 }
 assert.fail('PostgreSQL did not report the expected blocking lock.');
}

test('native PostgreSQL: concurrent release, suspension, title retirement, and revision races are serialized',async t=>{
 const base=await mkdtemp(join(tmpdir(),'sb-atomic-native-'));
 const data=join(base,'data'), adminName=userInfo().username,cred=join(base,'bootstrap');
 const password=randomUUID(),port=await loopbackPort();
 let started=false;
 const sockets=[];
 try{
  await writeFile(cred,password+'\n',{mode:0o600,flag:'wx'});
  checked('initdb',['-D',data,'-U',adminName,'-A','scram-sha-256','--pwfile='+cred,'--no-locale','--no-sync']);
  await rm(cred);
  checked('pg_ctl',['-D',data,'-l',join(base,'log'),'-w','-o','-p '+port+" -c listen_addresses=127.0.0.1 -c unix_socket_directories='' -c log_min_messages=WARNING",'start']);
  started=true;
  async function connect(){
   const client=new Client({host:'127.0.0.1',port,user:adminName,password,database:'postgres',ssl:false,application_name:'v11-atomic-fixture',
    connectionTimeoutMillis:5000,statement_timeout:8000});
   await client.connect();sockets.push(client);return client;
  }
  const admin=await connect(), first=await connect(), second=await connect(), revoker=await connect();
  await admin.query(sql);
  await admin.query('insert into sb_atomic_fixture.release_pointer values(true,true,1)');
  await admin.query('insert into sb_atomic_fixture.profiles values ($1,true,true),($2,true,true)',[A,B]);
  await admin.query('insert into sb_atomic_fixture.titles values ($1,$2,true,92),($3,$4,true,92)',[M,A,N,B]);
  await admin.query("insert into sb_atomic_fixture.sessions values ($1,$2,1,clock_timestamp()+interval '50 minutes',false),($3,$2,1,clock_timestamp()+interval '50 minutes',false),($4,$5,1,clock_timestamp()+interval '50 minutes',false)",[T,A,V,W,B]);
  assert.equal((await admin.query('show listen_addresses')).rows[0].listen_addresses,'127.0.0.1');
  assert.equal((await admin.query('show data_directory')).rows[0].data_directory,data);
  for(const c of [first,second])await c.query('set role sb_fixture_gateway');
  // Gate-changing transaction acquires its row first, then the waiting writer
  // must see the committed denied state, not the snapshot it started with.
  const gates=[
   ['release pointer','update sb_atomic_fixture.release_pointer set live=false',[],'update sb_atomic_fixture.release_pointer set live=true'],
   ['sign-out','update sb_atomic_fixture.sessions set revoked=true where id=$1',[T],'update sb_atomic_fixture.sessions set revoked=false where id=$1'],
   ['suspension','update sb_atomic_fixture.profiles set active=false where actor=$1',[A],'update sb_atomic_fixture.profiles set active=true where actor=$1'],
   ['retired title','update sb_atomic_fixture.titles set published=false where id=$1',[M],'update sb_atomic_fixture.titles set published=true where id=$1']
  ];
  for(const [label,change,params,undo] of gates)await t.test(label+' blocks an already waiting write',async()=>{
   await revoker.query('begin');await revoker.query(change,params);
   const pending=outcome(first);pending.catch(()=>{});
   await waitBlocked(admin,first,revoker);
   await revoker.query('commit');
   assert.equal((await pending).status,403);
   assert.equal((await admin.query('select count(*)::int n from sb_atomic_fixture.saves')).rows[0].n,0);
   await admin.query(undo,params);
  });
  await t.test('a completed authorized write is ordered before logout and no later write is allowed',async()=>{
   await first.query('begin');
   assert.equal((await outcome(first,{kind:'favourite'})).status,200);
   const pending=revoker.query('update sb_atomic_fixture.sessions set revoked=true where id=$1',[T]);pending.catch(()=>{});
   await waitBlocked(admin,revoker,first);
   await first.query('commit');await pending;
   assert.equal((await outcome(first,{kind:'favourite',on:false})).status,403);
   assert.deepEqual((await admin.query('select actor,kind from sb_atomic_fixture.saves')).rows,[{actor:A,kind:'favourite'}]);
   assert.equal((await outcome(first,{ticket:W,movie:N,kind:'watchlist'})).status,200);
   await admin.query('update sb_atomic_fixture.sessions set revoked=false where id=$1',[T]);
  });
  await t.test('two sessions editing one position preserve the committed new revision',async()=>{
   const seed=await outcome(first,{kind:'progress',seconds:3,finished:false});
   assert.equal(seed.status,200);
   await first.query('begin');
   const a=await outcome(first,{kind:'progress',expected:seed.revision,seconds:45,finished:false});
   const b=outcome(second,{kind:'progress',ticket:V,expected:seed.revision,seconds:8,finished:false});b.catch(()=>{});
   await waitBlocked(admin,second,first);
   await first.query('commit');
   assert.equal(a.status,200);assert.equal((await b).status,409);
   assert.equal((await outcome(second,{kind:'progress',ticket:V,expected:a.revision,seconds:19,finished:false})).status,200);
   assert.equal(Number((await admin.query('select seconds from sb_atomic_fixture.progress where actor=$1',[A])).rows[0].seconds),19);
  });
 }finally{
  await Promise.allSettled(sockets.map(c=>c.end()));
  if(started)checked('pg_ctl',['-D',data,'-w','-m','immediate','stop']);
  await rm(base,{recursive:true,force:true});
 }
});
