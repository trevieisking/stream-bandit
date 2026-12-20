import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {PGlite}=await import(process.env.PGLITE_MODULE??'@electric-sql/pglite');
const sql=await readFile(new URL('./atomic-write-fixture.sql',import.meta.url),'utf8');
const A='75186ccc-6494-4eb1-a97a-f30cbd68fed1', B='ddbda0b5-34fb-4cf7-b26c-5a49df2accf7';
const M='25307e29-2574-4da1-87c9-09ea39a3c933', N='aa87d83a-b263-4f22-b15a-272d279c9663';
const T='f8a7f70d-1eca-44a0-91c8-d9a82dbe8ad4', U='c2f7895a-e0c1-43d7-bdbe-41157ecbcd38', V='5776d9db-c7cc-41c5-a06b-c108eff4f472';
const gateQuery='select sb_atomic_fixture.write_action($1,$2,$3,$4,$5,$6,$7) as result';
async function fixture(){
 const db=new PGlite();
 await db.exec(sql);
 await db.exec('insert into sb_atomic_fixture.release_pointer values(true,true,1)');
 await db.query('insert into sb_atomic_fixture.profiles values ($1,true,true),($2,true,true)',[A,B]);
 await db.query('insert into sb_atomic_fixture.titles values ($1,$2,true,92),($3,$4,true,60)',[M,A,N,B]);
 await db.query("insert into sb_atomic_fixture.sessions values ($1,$2,1,clock_timestamp()+interval '50 minutes',false),($3,$4,1,clock_timestamp()+interval '50 minutes',false),($5,$2,1,clock_timestamp()+interval '50 minutes',false)",[T,A,U,B,V]);
 return db;
}
async function act(db,{session=T,title=M,kind='like',on=true,expected=null,seconds=null,finished=null}={}){
 return db.transaction(async tx=>{
  await tx.exec('set local role sb_fixture_gateway');
  return (await tx.query(gateQuery,[session,title,kind,on,expected,seconds,finished])).rows[0].result;
 });
}
const save=options=>({kind:'progress',on:null,seconds:5,finished:false,...options});
test('released gateway can save its own rows but neither browser nor gateway has direct table writes',async()=>{
 const db=await fixture();
 try{
  await assert.rejects(db.transaction(async tx=>{
   await tx.exec('set local role sb_fixture_browser');
   await tx.query(gateQuery,[T,M,'like',true,null,null,null]);
  }),/permission denied/);
  await assert.rejects(db.transaction(async tx=>{
   await tx.exec('set local role sb_fixture_gateway');
   await tx.query('delete from sb_atomic_fixture.saves');
  }),/permission denied/);
  for(const kind of ['watchlist','favourite','like']){
   assert.equal((await act(db,{kind})).status,200);assert.equal((await act(db,{kind})).status,200);
  }
  assert.equal((await db.query('select count(*)::int n from sb_atomic_fixture.saves')).rows[0].n,3);
  assert.equal((await act(db,{session:U,title:M})).status,403);
  assert.equal((await act(db,{on:false})).status,200);
  assert.equal((await db.query('select count(*)::int n from sb_atomic_fixture.saves')).rows[0].n,2);
 }finally{await db.close();}
});
test('each committed gate change blocks the next protected write in the same transaction path',async()=>{
 const db=await fixture();
 try{
  assert.equal((await act(db)).status,200);
  const states=[
   ["update sb_atomic_fixture.sessions set revoked=true where id=$1",T,"update sb_atomic_fixture.sessions set revoked=false where id=$1"],
   ["update sb_atomic_fixture.sessions set expires=clock_timestamp()-interval '1 second' where id=$1",T,"update sb_atomic_fixture.sessions set expires=clock_timestamp()+interval '10 seconds' where id=$1"],
   ["update sb_atomic_fixture.profiles set active=false where actor=$1",A,"update sb_atomic_fixture.profiles set active=true where actor=$1"],
   ["update sb_atomic_fixture.profiles set trusted_owner=false where actor=$1",A,"update sb_atomic_fixture.profiles set trusted_owner=true where actor=$1"],
   ["update sb_atomic_fixture.titles set published=false where id=$1",M,"update sb_atomic_fixture.titles set published=true where id=$1"]
  ];
  for(const [cut,key,undo] of states){
   await db.query(cut,[key]);
   assert.equal((await act(db,{kind:'favourite'})).status,403);
   await db.query(undo,[key]);
  }
  await db.exec('update sb_atomic_fixture.release_pointer set live=false');
  assert.equal((await act(db,{kind:'favourite'})).status,403);
  await db.exec('update sb_atomic_fixture.release_pointer set live=true,generation=2');
  assert.equal((await act(db,{kind:'favourite'})).status,403);
  await db.query('update sb_atomic_fixture.sessions set generation=2 where id=$1',[V]);
  assert.equal((await act(db,{session:V,kind:'favourite'})).status,200);
  assert.deepEqual((await db.query('select kind from sb_atomic_fixture.saves order by kind')).rows,[{kind:'favourite'},{kind:'like'}]);
 }finally{await db.close();}
});
test('one guarded progress write, exact revision and own scope; no retry arm',async()=>{
 const db=await fixture();
 try{
  const first=await act(db,save({}));assert.equal(first.status,200);
  assert.equal((await act(db,save({seconds:7}))).status,409);
  const next=await act(db,save({session:V,expected:first.revision,seconds:22}));assert.equal(next.status,200);
  assert.equal((await act(db,save({expected:first.revision,seconds:8}))).status,409);
  assert.equal((await act(db,save({expected:next.revision,seconds:7}))).status,200);
  assert.equal((await act(db,save({session:U,title:N,seconds:103}))).status,400);
  assert.equal((await act(db,save({session:U,title:N,seconds:12,finished:true}))).status,400);
  assert.equal((await act(db,save({session:U,title:N,seconds:17}))).status,200);
  const values=(await db.query('select actor,seconds from sb_atomic_fixture.progress order by actor')).rows;
  assert.deepEqual(values,[{actor:A,seconds:'7.00'},{actor:B,seconds:'17.00'}]);
 }finally{await db.close();}
});
