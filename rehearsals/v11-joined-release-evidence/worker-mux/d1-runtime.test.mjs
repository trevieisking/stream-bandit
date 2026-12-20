import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import {makeD1SlotLedger} from './d1-slot-ledger.mjs';
const schema=await readFile(new URL('./d1-slot-schema.sql',import.meta.url),'utf8');
const fixture={id:'20000000-0000-4000-8000-000000000001',ownerId:'20000000-0000-4000-8000-000000000002'};
const clock=1700000000000;
test('local D1 executes the schema, arbitrates claims and preserves consumption across restarts',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'v11-d1-real-'));
 const start=()=>new Miniflare({...convertV4MiniflareOptions({
  modules:true,script:'export default { fetch() { return new Response(null,{status:404}); } };',
  d1Databases:{SLOT:'draft-v11-fixture'}, compatibilityDate:'2026-12-16'
 }),resourcePersistencePath:dir,telemetry:{enabled:false}});
 let mf;
 try {
  mf=start();
  const db=await mf.getD1Database('SLOT');
  // Send the single reviewed schema statement through the migration interface shape.
  await db.prepare(schema.replace(/^--.*\n/,'').trim()).run();
  await db.prepare('INSERT INTO v11_fixture_slot(slot_id,owner_id) VALUES (?,?)').bind(fixture.id,fixture.ownerId).run();
  const a=makeD1SlotLedger({db}),b=makeD1SlotLedger({db});
  const claims=(await Promise.all([a.claim(fixture),b.claim(fixture)])).filter(Boolean);
  assert.equal(claims.length,1);
  assert.equal(await a.complete(claims[0],{uploadId:'fixtureUpload123',started:clock}),true);
  await mf.dispose();mf=undefined;
  mf=start();
  const reopened=makeD1SlotLedger({db:await mf.getD1Database('SLOT')});
  assert.equal(await reopened.claim(fixture),null);
  assert.deepEqual(await reopened.readIssued(fixture),{uploadId:'fixtureUpload123'});
 }finally{
  if(mf)await mf.dispose();
  await rm(dir,{force:true,recursive:true});
 }
});
