import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import {makeD1SlotLedger} from './d1-slot-ledger.mjs';
const fixture={id:'20000000-0000-4000-8000-000000000001',ownerId:'20000000-0000-4000-8000-000000000002'};
const other='20000000-0000-4000-8000-000000000003';
const record={uploadId:'fixtureOnly123',started:1700000000000};
const schema=readFileSync(new URL('./d1-slot-schema.sql',import.meta.url),'utf8');
// Uses real SQLite with the prepare/bind/first D1 calling shape. Not a hosted D1 test.
function store(t){
 const dir=mkdtempSync(join(tmpdir(),'v11-sqlite-'));
 const file=join(dir,'slot.sqlite');
 const open=()=>new DatabaseSync(file);
 const one=open();
 one.exec(schema);
 one.prepare('INSERT INTO v11_fixture_slot(slot_id,owner_id) VALUES (?,?)').run(fixture.id,fixture.ownerId);
 const handles=new Set([one]);
 t.after(()=>{for(const handle of handles) handle.close();rmSync(dir,{recursive:true,force:true});});
 const another=()=>{const db=open();handles.add(db);return db;};
 const close=db=>{db.close();handles.delete(db);};
 return {one,another,close};
}
function binding(db,after=()=>{}){
 return {prepare(sql){return {bind(...args){return {async first(){
  const row=db.prepare(sql).get(...args)??null;after(sql);return row;
 }}}}}};
}
test('only one of two independent connections can claim the slot',async t=>{
 const s=store(t), a=makeD1SlotLedger({db:binding(s.one)}), b=makeD1SlotLedger({db:binding(s.another())});
 const [x,y]=await Promise.all([a.claim(fixture),b.claim(fixture)]);
 assert.equal([x,y].filter(Boolean).length,1);
 const pass=x??y;
 assert.equal(await b.complete(pass,record),true);
 assert.deepEqual(await a.readIssued(fixture),{uploadId:record.uploadId});
 assert.equal(await a.claim(fixture),null);
});
test('lost response after a committed claim never re-arms the slot',async t=>{
 const s=store(t);
 const first=makeD1SlotLedger({db:binding(s.one,sql=>{if(sql.includes("state='claimed'"))throw Error('lost response');})});
 await assert.rejects(()=>first.claim(fixture),/lost response/);
 s.close(s.one);
 const resumed=makeD1SlotLedger({db:binding(s.another())});
 assert.equal(await resumed.claim(fixture),null);
 assert.equal(await resumed.readIssued(fixture),null);
});
test('held, wrong-owner, wrong-fence and malformed receipts stay closed',async t=>{
 const s=store(t);const led=makeD1SlotLedger({db:binding(s.one)});
 assert.equal(await led.claim({...fixture,ownerId:other}),null);
 const claim=await led.claim(fixture);
 assert.equal(await led.complete({...claim,fence:other},record),false);
 assert.equal(await led.complete(claim,{...record,started:1e30}),false);
 assert.equal(await led.hold(claim,'unknown-result'),true);
 assert.equal(await led.complete(claim,record),false);
 assert.equal(await led.claim(fixture),null);
 assert.equal(await led.readIssued(fixture),null);
});
test('schema prevents a second slot or invalid issued state',t=>{
 const {one}=store(t);
 assert.throws(()=>one.prepare('INSERT INTO v11_fixture_slot(slot_id,owner_id) VALUES (?,?)').run(other,fixture.ownerId),/UNIQUE/);
 assert.throws(()=>one.exec("UPDATE v11_fixture_slot SET state='issued'"),/CHECK/);
});

const {makeTestUpload}=await import('./upload-test-gate.mjs');
test('one-shot gate blocks a retry after a committed allocation loses its response',async t=>{
 const s=store(t), bucket='video-storage-fixture-uploads', origin='https://fixture.invalid';
 let allocations=0;
 const provider={verifiedTestMode:async()=>true,create:async options=>{
   allocations++;
   return {...options,id:record.uploadId,status:'waiting',
    url:'https://storage.googleapis.com/'+bucket+'/'+record.uploadId+'?Signature=fictional&Expires=99999'};
 }};
 const wire=db=>makeTestUpload({
   enabled:true,origin,provider,slots:makeD1SlotLedger({db}),expectedOwner:fixture.ownerId,
   fixtureSlot:fixture.id,uploadBucket:bucket,
   verifyOwner:async()=>({id:fixture.ownerId,active:true,role:'owner'}),now:()=>record.started
 });
 const action={method:'POST',path:'/api/test-upload',requestOrigin:origin,
   bearer:'Bearer FictionalApplicationOwnerToken',body:'{}'};
 const loss=binding(s.one,sql=>{if(sql.includes("state='issued'")&&sql.startsWith('UPDATE'))throw Error('lost completion reply');});
 const initial=await wire(loss)(action);
 assert.equal(initial.status,502);
 assert.equal(JSON.stringify(initial).includes('Signature'),false);
 s.close(s.one);
 assert.equal((await wire(binding(s.another()))(action)).status,409);
 assert.equal(allocations,1);
});
