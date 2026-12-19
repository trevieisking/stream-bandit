import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {PGlite}=await import(process.env.PGLITE_MODULE??'@electric-sql/pglite');
const db=new PGlite();
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const librarian=id(1), ordinary=id(2), otherEditor=id(3);
const rows=async(sql,args=[]) => (await db.query(sql,args)).rows;
const pub=async(actor,req,draft,revision=1)=>
 (await rows('select sb_v11_publish_rehearsal.publish($1,$2,$3,$4) receipt',[actor,id(req),id(draft),revision]))[0].receipt;
const totals=async()=> (await rows(`select (select count(*)::int from sb_v11_publish_rehearsal.catalogue) movies,
 (select count(*)::int from sb_v11_publish_rehearsal.publication_receipt) receipts`))[0];
const sql=await readFile(new URL('./publisher.sql',import.meta.url),'utf8');
try {
 await db.exec(sql);
 await rows('insert into sb_v11_publish_rehearsal.publishers (id) values($1),($2)',[librarian,otherEditor]);
 const draft=(n,editor,origin,source,ready,title,rev=1)=>rows(
  `insert into sb_v11_publish_rehearsal.draft(id,editor,origin,ingestion_ref,verified_source,source_ready,title,release_year,revision)
   values($1,$2,$3,$4,$5,$6,$7,2026,$8)`,[id(n),editor,origin,'proof-'+n,source,ready,title,rev]);
 await draft(11,librarian,'mux-upload','mux-asset:fixture-a',true,'Harbour Documentary');
 await draft(12,librarian,'existing-source','mux-asset:fixture-a',true,'Harbour Documentary recut name');
 await draft(13,librarian,'review-queue','mux-asset:fixture-b',true,'Harbour-documentary');
 await draft(14,librarian,'review-queue','mux-asset:fixture-c',true,'Spring Preview');
 await draft(15,librarian,'mux-upload','mux-asset:fixture-d',false,'Waiting for Processing');
 await draft(16,otherEditor,'mux-upload','mux-asset:fixture-e',true,'Somebody Else’s Draft');
 await draft(17,librarian,'existing-source','mux-asset:fixture-f',true,'New Fixture',2);
 const first=await pub(librarian,21,11);assert.equal(first.status,'published');
 assert.deepEqual(await pub(librarian,21,11),first);
 await assert.rejects(()=>pub(librarian,21,12),/already used/);
 const repeat=await pub(librarian,22,12);
 assert.deepEqual(repeat,{status:'existing',movie_id:first.movie_id});
 const collision=await pub(librarian,23,13);
 assert.deepEqual(collision,{status:'review_required',matching_movie_ids:[first.movie_id]});
 assert.deepEqual(await totals(),{movies:1,receipts:1});
 assert.equal((await rows('select title from sb_v11_publish_rehearsal.catalogue'))[0].title,'Harbour Documentary');
 await assert.rejects(()=>pub(ordinary,24,11),/unavailable to this actor/);
 await assert.rejects(()=>pub(librarian,25,16),/Draft is unavailable/);
 await assert.rejects(()=>pub(librarian,26,15),/not ready/);
 await assert.rejects(()=>pub(librarian,27,17),/updated draft/);
 await rows('update sb_v11_publish_rehearsal.draft set editor=$1 where id=$2',[otherEditor,id(11)]);
 await assert.rejects(()=>pub(librarian,21,11),/Draft is unavailable/);
 await rows('update sb_v11_publish_rehearsal.draft set editor=$1 where id=$2',[librarian,id(11)]);
 await rows('update sb_v11_publish_rehearsal.publishers set active=false where id=$1',[librarian]);
 await assert.rejects(()=>pub(librarian,21,11),/unavailable to this actor/);
 await rows('update sb_v11_publish_rehearsal.publishers set active=true where id=$1',[librarian]);

 // Test a failure between the catalogue insertion and its audit receipt.
 await db.exec(`create function sb_v11_publish_rehearsal.simulate_receipt_failure() returns trigger language plpgsql as $$
 begin raise exception 'fictional receipt error'; end
 $$; create trigger simulate_failure before insert on sb_v11_publish_rehearsal.publication_receipt
 for each row execute function sb_v11_publish_rehearsal.simulate_receipt_failure();`);
 await assert.rejects(()=>pub(librarian,28,14),/fictional receipt error/);
 assert.deepEqual(await totals(),{movies:1,receipts:1});
 assert.equal((await rows('select count(*)::int n from sb_v11_publish_rehearsal.request_outcome where request_id=$1',[id(28)]))[0].n,0);
 await db.exec('drop trigger simulate_failure on sb_v11_publish_rehearsal.publication_receipt;');
 const after=await pub(librarian,28,14);assert.equal(after.status,'published');
 const receipt=(await rows('select source_origin,ingestion_ref,draft_id,verified_actor,request_id from sb_v11_publish_rehearsal.publication_receipt where catalogue_id=$1',[after.movie_id]))[0];
 assert.deepEqual(receipt,{source_origin:'review-queue',ingestion_ref:'proof-14',draft_id:id(14),verified_actor:librarian,request_id:id(28)});
 assert.deepEqual(await totals(),{movies:2,receipts:2});

 // Submit two candidate requests together. The embedded database uses one
 // session, so this checks retry ordering, not independent DB transactions.
 await draft(18,librarian,'mux-upload','mux-asset:fixture-g',true,'Afternoon Matinee');
 await draft(19,otherEditor,'review-queue','mux-asset:fixture-h',true,'Afternoon-Matinee');
 const pair=await Promise.all([pub(librarian,30,18),pub(otherEditor,31,19)]);
 assert.deepEqual(pair.map(p=>p.status).sort(),['published','review_required']);
 assert.deepEqual(await totals(),{movies:3,receipts:3});

 // Direct duplicate insert is rejected independently of the function.
 await assert.rejects(()=>rows(`insert into sb_v11_publish_rehearsal.catalogue(verified_source,title,title_key,release_year)
 values ('mux-asset:fixture-a','Different title','differenttitle',2025)`),/duplicate key/);
 await db.exec('create role v11_fixture_public; set role v11_fixture_public;');
 await assert.rejects(()=>pub(librarian,29,11),/permission denied/);
 await db.exec('reset role;');
 assert.deepEqual(await totals(),{movies:3,receipts:3});
 console.log('PASS: stable request replay, exact-source reuse with changed title, differing source held for review, row uniqueness, permission/readiness/revision denial, atomic receipt rollback and retry, role blocked.');
}finally{await db.close()}
