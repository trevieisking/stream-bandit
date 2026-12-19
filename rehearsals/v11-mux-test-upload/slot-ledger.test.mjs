import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {makeTestUpload} from './upload-test-gate.mjs';
import {makeSlotLedger} from './slot-ledger.mjs';
const {PGlite}=await import(process.env.PGLITE_MODULE??'@electric-sql/pglite');
const owner='75186ccc-6494-4eb1-a97a-f30cbd68fed1',s1='ddbda0b5-34fb-4cf7-b26c-5a49df2accf7';
const s2='3ca13f0c-7517-4871-9166-c3343ab96a49',foreign='25307e29-2574-4da1-87c9-09ea39a3c933';
const origin='https://upload-test.invalid',uploadBucket='video-storage-test1-uploads';
const schema=()=>readFile(new URL('disposable-slot-schema.sql',import.meta.url),'utf8');
const create=async db=>{await db.exec(await schema());for(const slot of [s1,s2])await db.query('insert into v11_upload_fixture.slots(slot_id,owner_id) values ($1,$2)',[slot,owner]);};
const actor=async db=>{await db.exec('set role v11_fixture_worker');return makeSlotLedger({query:(...a)=>db.query(...a)});};
test('only the designated server can claim, and a stale fence cannot complete',async()=>{
 const db=new PGlite();try{
  await create(db);
  await db.exec('set role v11_fixture_browser');
  await assert.rejects(db.query('select * from v11_upload_fixture.slots'),/permission denied/);
  await db.exec('reset role');
  const ledger=await actor(db);
  assert.equal(await ledger.claim({id:s1,ownerId:foreign}),null);
  assert.equal(await ledger.claim({id:foreign,ownerId:owner}),null);
  const [a,b]=await Promise.all([ledger.claim({id:s1,ownerId:owner}),ledger.claim({id:s1,ownerId:owner})]);
  assert.equal([a,b].filter(Boolean).length,1);
  const claim=a??b;
  assert.equal(await ledger.complete({...claim,fence:s2},{uploadId:'FictionalUpload',started:1000}),false);
  assert.equal(await ledger.complete(claim,{uploadId:'FictionalUpload',started:1000}),true);
  assert.equal(await ledger.hold(claim,'unknown-result'),false);
  assert.equal(await ledger.claim({id:s1,ownerId:owner}),null);
  const independent=await ledger.claim({id:s2,ownerId:owner});
  await assert.rejects(ledger.complete(independent,{uploadId:'FictionalUpload',started:1000}),/unique constraint/);
  assert.equal(await ledger.hold(independent,'unknown-result'),true);
  assert.equal(await ledger.claim({id:s2,ownerId:owner}),null);
 }finally{await db.close();}
});
test('lost provider response survives a DB reopen and is not retried',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'v11-slot-ledger-'));let db=new PGlite(dir),calls=0;
 async function serve(bad){
  const slots=await actor(db);
  return makeTestUpload({enabled:true,origin,expectedOwner:owner,fixtureSlot:s1,uploadBucket,
    verifyOwner:async()=>({id:owner,role:'owner',active:true}),slots,
    provider:{verifiedTestMode:async()=>true,create:async()=>{calls++;if(bad)throw Error('Response lost');throw Error('Must not retry');}}});
 }
 const req={method:'POST',path:'/api/test-upload',requestOrigin:origin,bearer:'Bearer FictionalTestOwnerFixture777',body:'{}'};
 try{
  await create(db);
  const post=await serve(true);
  assert.equal((await post(req)).status,502);assert.equal(calls,1);
  const rows=await db.query('select state,hold_reason,upload_id from v11_upload_fixture.slots where slot_id=$1',[s1]);
  assert.deepEqual(rows.rows,[{state:'held',hold_reason:'unknown-result',upload_id:null}]);
  await db.close();db=new PGlite(dir);
  const again=await serve(false);assert.equal((await again(req)).status,409);assert.equal(calls,1);
 }finally{await db.close();await rm(dir,{recursive:true,force:true});}
});
