import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {openAccessibilityPreviewStore} from './accessibility-preview-store.mjs';
const app=process.env.SB_SITE_CHECKOUT;
if(!app)throw Error('Set SB_SITE_CHECKOUT to the exact private preview source');
const {GroupError,isUuid,revisionOk}=await import(app+'/dist/server/group-membership018.mjs');
const {validPreferences,defaults,makeAccessibilityHandler,accessibilityPath}=await import(app+'/dist/server/accessibility-preferences018.mjs');
const a='11111111-1111-4111-8111-111111111111',b='22222222-2222-4222-8222-222222222222';
const p={font:124,contrast:2,motion:true,sound:300},q={...p,font:128};
function setup(t){
 const database=new DatabaseSync(':memory:');t.after(()=>database.close());
 database.exec(readFileSync(new URL('./accessibility-preview.sql',import.meta.url),'utf8'));
 const db={prepare:s=>({bind:(...args)=>({first:async()=>database.prepare(s).get(...args),run:async()=>({success:true,meta:{changes:Number(database.prepare(s).run(...args).changes)}})})})};
 const open=()=>openAccessibilityPreviewStore(db,{GroupError,isUuid,revisionOk,validPreferences,defaults});
 return {db:database,open};
}
test('one durable settings row per verified actor, safe retry and reset',async t=>{
 const {db,open}=setup(t),s=open();
 assert.deepEqual(await s.read(a),{revision:0,preferences:defaults});
 assert.deepEqual(await s.save(a,0,p),{revision:1,preferences:p});
 assert.deepEqual(await open().read(a),{revision:1,preferences:p});
 assert.deepEqual(await s.save(a,0,p),{revision:1,preferences:p});
 assert.deepEqual(await s.read(b),{revision:0,preferences:defaults});
 assert.deepEqual(await s.save(a,1,defaults),{revision:2,preferences:defaults});
 assert.equal(db.prepare('SELECT count(*) AS n FROM v11_preview_accessibility').get().n,1);
});
test('concurrent writes cannot silently overwrite; corrupted input fails closed',async t=>{
 const {open}=setup(t),s=open();
 await s.save(a,0,p);
 const results=await Promise.allSettled([s.save(a,1,q),s.save(a,1,defaults)]);
 assert.equal(results.filter(x=>x.status==='fulfilled').length,1);
 assert.equal(results.filter(x=>x.status==='rejected').length,1);
 assert.equal((await s.read(a)).revision,2);
 await assert.rejects(s.save(a,2,{...p,role:'owner'}));
 await assert.rejects(s.read('fake actor'));
});

test('exact V11 request handler saves through isolated adapter, denies revocation, and separates accounts',async t=>{
 const {db,open}=setup(t);const origin='https://preview.test';const enabled=new Set([a,b]);
 const handler=makeAccessibilityHandler({origin,isVisitor:req=>req.headers.get('x-test-visitor')==='yes',isolated:{
  mode:'disposable-local',enableAccessibility:true,store:open(),verifyActor:async authorization=>{
   const actor=authorization.split('.')[1];
   return enabled.has(actor)?{id:actor,active:true}:null;
  }
 }});
 const send=(actor,value,visitor='yes')=>handler(new Request(origin+accessibilityPath,{method:'POST',headers:{origin,authorization:'Bearer fixture.'+actor+'.local','content-type':'application/json','x-test-visitor':visitor},body:JSON.stringify(value)}));
 assert.equal((await send(a,{action:'save',expectedRevision:0,preferences:p})).status,200);
 const accountB=await send(b,{action:'read'});assert.equal(accountB.status,200);assert.deepEqual((await accountB.json()).preferences,defaults);
 assert.equal((await send(a,{action:'read',actor:b})).status,400);
 assert.equal((await send(a,{action:'read'},'no')).status,401);
 enabled.delete(a);assert.equal((await send(a,{action:'read'})).status,403);
 assert.equal(db.prepare('SELECT count(*) AS n FROM v11_preview_accessibility').get().n,1);
});
