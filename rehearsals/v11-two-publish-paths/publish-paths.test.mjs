import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {PGlite}=await import(process.env.PGLITE_MODULE??'@electric-sql/pglite');
const db=new PGlite();
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'), owner=id(1), staff=id(2), ordinary=id(3);
const rows=async(sql,args=[]) =>(await db.query(sql,args)).rows;
const total=async()=> (await rows('select count(*)::int n from sb_v11_publish_rehearsal.catalogue'))[0].n;
const library=async(actor,request,draft)=>(await rows('select sb_v11_publish_rehearsal.publish_library($1,$2,$3,1) r',[actor,id(request),id(draft)]))[0].r;
const review=async(actor,request,item,choice)=>(await rows('select sb_v11_publish_rehearsal.review_decide($1,$2,$3,1,$4) r',[actor,id(request),id(item),choice]))[0].r;
const intake=(draft,owner,origin,ingestion,source,title)=>rows(`insert into sb_v11_publish_rehearsal.draft
 (id,editor,revision,origin,ingestion_ref,verified_source,source_ready,title,release_year)
 values($1,$2,1,$3,$4,$5,true,$6,2026)`,[id(draft),owner,origin,ingestion,source,title]);
const queue=(item,draft)=>rows('insert into sb_v11_publish_rehearsal.review_item(id,draft_id,reviewer_id) values($1,$2,$3)',[id(item),id(draft),staff]);
try {
 for(const file of ['publisher.sql','entry-points.sql'])await db.exec(await readFile(new URL(file,import.meta.url),'utf8'));
 await rows('insert into sb_v11_publish_rehearsal.publishers(id) values($1),($2)',[owner,staff]);
 await rows('insert into sb_v11_publish_rehearsal.reviewer(id) values($1)',[staff]);
 await intake(11,owner,'mux-upload','sample-ingestion','mux:one','Fictional Coast');
 await intake(12,staff,'review-queue',id(21),'mux:one','Fictional Coast');
 await queue(21,12);
 await assert.rejects(()=>library(staff,101,12),/Unavailable Media Library draft/);
 await assert.rejects(()=>review(ordinary,102,21,'approve-only'),/unavailable/);
 await assert.rejects(()=>review(owner,103,21,'approve-only'),/unavailable/);
 await assert.rejects(()=>review(staff,104,21,null),/Unknown review decision/);
 assert.deepEqual(await review(staff,104,21,'approve-only'),{status:'approved_only'});
 assert.equal(await total(),0);
 const results=await Promise.all([library(owner,105,11),review(staff,106,21,'approve-publish')]);
 assert.deepEqual(results.map(x=>x.status).sort(),['existing','published']);
 assert.equal(results[0].movie_id,results[1].movie_id);
 assert.equal(await total(),1);
 assert.deepEqual(await review(staff,106,21,'approve-publish'),results[1]);
 assert.deepEqual(await review(staff,107,21,'approve-only'),{status:'already_published',movie_id:results[0].movie_id});
 const visible=await rows('select review_state,catalogue_id::int from sb_v11_publish_rehearsal.review_item where id=$1',[id(21)]);
 assert.deepEqual(visible,[{review_state:'published',catalogue_id:results[0].movie_id}]);
 await intake(13,staff,'review-queue',id(22),'mux:different','Fictional-Coast');
 await queue(22,13);
 const collision=await review(staff,108,22,'approve-publish');
 assert.equal(collision.status,'review_required');assert.equal(await total(),1);
 assert.deepEqual(await rows('select review_state,catalogue_id from sb_v11_publish_rehearsal.review_item where id=$1',[id(22)]),[{review_state:'pending',catalogue_id:null}]);

 // Roll back the entire write if marking the submission published fails.
 await intake(14,staff,'review-queue',id(23),'mux:new','Fictional Waterfront');
 await queue(23,14);
 await db.exec(`create function sb_v11_publish_rehearsal.fail_review_update() returns trigger language plpgsql as $$
 begin raise exception 'fictional review write failed'; end $$;
 create trigger fail_test before update on sb_v11_publish_rehearsal.review_item
 for each row execute function sb_v11_publish_rehearsal.fail_review_update();`);
 await assert.rejects(()=>review(staff,109,23,'approve-publish'),/fictional review write failed/);
 assert.equal(await total(),1);
 assert.equal((await rows('select count(*)::int n from sb_v11_publish_rehearsal.publication_receipt'))[0].n,1);
 await db.exec('drop trigger fail_test on sb_v11_publish_rehearsal.review_item;');
 assert.equal((await review(staff,109,23,'approve-publish')).status,'published');
 assert.equal(await total(),2);
 assert.equal((await rows("select source_origin from sb_v11_publish_rehearsal.publication_receipt where draft_id=$1",[id(14)]))[0].source_origin,'review-queue');
 assert.equal((await rows('select count(*)::int n from sb_v11_publish_rehearsal.publication_receipt'))[0].n,2);
 console.log('PASS: approve-only, two entry points/one exact catalogue ID, retry, different asset review, role denial and rollback of a failed queue write.');
}finally{await db.close()}
