import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {PGlite}=await import(process.env.PGLITE_MODULE??'@electric-sql/pglite');
const dir=new URL('.',import.meta.url);
const base=await readFile(new URL('media-privacy-baseline.fixture.sql',dir),'utf8');
const safe=await readFile(new URL('media-privacy-target.fixture.sql',dir),'utf8');
const A='75186ccc-6494-4eb1-a97a-f30cbd68fed1',B='ddbda0b5-34fb-4cf7-b26c-5a49df2accf7';
const C='623e8a0a-b981-4a4e-aa16-298cbca2902a';
const M='25307e29-2574-4da1-87c9-09ea39a3c933',P='aa87d83a-b263-4f22-b15a-272d279c9663',D='5776d9db-c7cc-41c5-a06b-c108eff4f472';
const ref='fictional source reference not a URL';
const t='media_privacy_fixture';
const as=(db,role,actor,stmt,args=[])=>db.transaction(async tx=>{
 await tx.exec('set local role '+role);
 await tx.query("select set_config('app.test_actor',$1,true)",[actor??'']);
 return (await tx.query(stmt,args)).rows;
});
const member=(db,id,stmt,args)=>as(db,'catalogue_member',id,stmt,args);
const guest=(db,stmt,args)=>as(db,'catalogue_guest',null,stmt,args);
const names=x=>x.map(row=>row.title).sort();
async function setup(){
 const db=new PGlite();
 await db.exec(base);
 await db.query(`insert into ${t}.catalogue(id,owner_id,title,year,published,public_metadata_approved,source_reference,poster_source)
  values ($1,$4,'Private movie',2026,true,false,$5,$5),($2,$4,'Public sample',2026,true,true,$5,$5),($3,$4,'Unpublished draft',2026,false,false,$5,$5)`,[M,P,D,A,ref]);
 await db.query(`insert into ${t}.member_allow values($1,$2,true)`,[B,M]);
 await db.query(`insert into ${t}.resume values($1,$4,3),($2,$4,7),($3,$4,6)`,[A,B,C,M]);
 return db;
}
test('staged compatible public metadata and invited catalogue never return stored sources',async()=>{
 const db=await setup();
 try{
  // Confirms the old fixture would disclose a stored reference without
  // loading any real record or attempting playback.
  assert.deepEqual(await guest(db,`select source_reference from ${t}.catalogue where id=$1`,[M]),[{source_reference:ref}]);
  await db.transaction(tx=>tx.exec(safe));
  assert.deepEqual(names(await guest(db,`select * from ${t}.public_cards`)),['Public sample']);
  assert.deepEqual(await guest(db,`select id,title from ${t}.catalogue where id=$1`,[M]),[]);
  for(const role of ['catalogue_guest','catalogue_member']){
   await assert.rejects(as(db,role,A,`select source_reference from ${t}.catalogue`),/permission denied/);
   await assert.rejects(as(db,role,A,`select poster_source from ${t}.catalogue`),/permission denied/);
   await assert.rejects(as(db,role,A,`select * from ${t}.catalogue`),/permission denied/); // legacy client needs revision first
  }
  assert.deepEqual(names(await member(db,A,`select * from ${t}.account_cards`)),['Private movie','Public sample']);
  assert.deepEqual(names(await member(db,B,`select * from ${t}.account_cards`)),['Private movie','Public sample']);
  assert.deepEqual(names(await member(db,C,`select * from ${t}.account_cards`)),['Public sample']);
  assert.deepEqual(await member(db,A,`select title,seconds from ${t}.resume_cards`),[{title:'Private movie',seconds:'3'}]);
  assert.deepEqual(await member(db,B,`select title,seconds from ${t}.resume_cards`),[{title:'Private movie',seconds:'7'}]);
  assert.deepEqual(await member(db,C,`select title,seconds from ${t}.resume_cards`),[]);
  await db.query(`update ${t}.member_allow set active=false where actor=$1`,[B]);
  assert.deepEqual(names(await member(db,B,`select * from ${t}.account_cards`)),['Public sample']);
  assert.deepEqual(await member(db,B,`select title,seconds from ${t}.resume_cards`),[]);
  assert.deepEqual((await db.query(`select count(*)::int n from ${t}.resume`)).rows,[{n:3}]);
 }finally{await db.close();}
});
test('failure before commit leaves schema and permissions at the prior snapshot',async()=>{
 const db=await setup();
 try{
  await assert.rejects(db.transaction(async tx=>{
   await tx.exec(safe);
   await tx.exec('select nonexistent_rehearsal_canary()');
  }),/does not exist/);
  assert.deepEqual(await guest(db,`select source_reference from ${t}.catalogue where id=$1`,[M]),[{source_reference:ref}]);
  assert.equal((await db.query("select to_regclass('media_privacy_fixture.account_cards') as n")).rows[0].n,null);
  // This deliberately proves why reopening the previous grants is not an
  // acceptable live fallback once containment has been activated.
 }finally{await db.close();}
});
