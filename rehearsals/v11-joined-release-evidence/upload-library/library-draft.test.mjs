import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
const schema=await readFile(new URL('./library-draft.sql',import.meta.url),'utf8');
const a='10000000-0000-4000-8000-000000000001';
const b='10000000-0000-4000-8000-000000000002';
const env='FictionalDevelopment1', asset='FictionalAsset1';
async function fixture(t){
 const db=new PGlite();
 t.after(()=>db.close());
 await db.exec(schema);
 const row=async(owner=a,feature=env,id=asset,ready=true,signed=true)=>db.query(
  'INSERT INTO v11_library_rehearsal.receipts(environment,asset,owner_id,ready,signed_only) VALUES($1,$2,$3,$4,$5)',[feature,id,owner,ready,signed]);
 const save=async(owner=a,feature=env,id=asset,title='Generated clip')=>(await db.query(
  'SELECT v11_library_rehearsal.save_verified_draft($1,$2,$3,$4) AS id',[owner,feature,id,title])).rows[0].id;
 const drafts=async()=>(await db.query('SELECT * FROM v11_library_rehearsal.drafts')).rows;
 return {db,row,save,drafts};
}
test('processing, unsigned, missing, foreign-owner or mismatched environment cannot create a draft',async t=>{
 const s=await fixture(t);
 await s.row(a,env,asset,false,true);
 await s.row(a,env,'FictionalPublicAsset',true,false);
 await s.row(a,env,'FictionalVerifiedPrivate');
 assert.equal(await s.save(),null);
 assert.equal(await s.save(a,env,'FictionalPublicAsset'),null);
 assert.equal(await s.save(a,env,'MissingAsset'),null);
 assert.equal(await s.save(b,env,'FictionalVerifiedPrivate'),null);
 assert.equal(await s.save(a,'FictionalWrongEnv','FictionalVerifiedPrivate'),null);
 assert.equal((await s.drafts()).length,0);
});
test('the same provider asset always returns one private draft UUID without overwriting edits',async t=>{
 const s=await fixture(t);await s.row();
 await s.db.exec('SET ROLE v11_fixture_worker');
 const values=await Promise.all([s.save(),s.save(),s.save()]);
 assert.equal(new Set(values).size,1);assert.ok(values[0]);
 assert.equal(await s.save(a,env,asset,'Edited later'),values[0]);
 await s.db.exec('RESET ROLE');
 const rows=await s.drafts();
 assert.equal(rows.length,1);assert.equal(rows[0].title,'Generated clip');assert.equal(rows[0].status,'draft');
 await assert.rejects(()=>s.row(b),/duplicate key/);
});
test('browser actor cannot inspect receipt mappings or call the save operation',async t=>{
 const s=await fixture(t);await s.row();await s.save();
 await s.db.exec('SET ROLE v11_fixture_browser');
 await assert.rejects(()=>s.db.query('SELECT * FROM v11_library_rehearsal.receipts'),/permission denied/);
 await assert.rejects(()=>s.save(),/permission denied/);
});
test('a failed draft cannot be set to published by the rehearsal operation',async t=>{
 const s=await fixture(t);await s.row();
 assert.equal(await s.save(a,env,asset,'   '),null);
 assert.ok(await s.save());
 await assert.rejects(()=>s.db.query("UPDATE v11_library_rehearsal.drafts SET status='published'"),/check constraint/);
 assert.equal((await s.drafts())[0].status,'draft');
});
