# 101-title private-copy regression

Fictional PGlite only. Exact snapshot 223 migration chain replayed. All original cases passed; a 101-title private copy retained all 101 IDs in order. Removing one item then saving at the same revision created a distinct 100-title copy; old 101-title immutable record remained exactly unchanged. No hosted writes. Append the following after original snapshot 223 test assertions, before `await db.close()`.

```js
await q('update sb_movies set channel_id=$1 where id=$2',[ch,removed]);assert.equal(await cap(fourth,5),0);await q('update sb_movies set channel_id=null where id=$1',[removed]);
await q('insert into sb_collection_movies values($1,$2,2)',[co,v2]);assert.equal(await cap(fourth,5),0);await q('delete from sb_collection_movies where movie_id=$1',[v2]);
await q('update sb_channels set owner_id=null,is_official=true where id=$1',[ch]);assert.equal(await cap(fourth,5),0);await q('update sb_channels set owner_id=$1 where id=$2',[a,ch]);
await q('update sb_collections set created_by=$1 where id=$2',[b,co]);assert.equal(await cap(fourth,5),0);await q('update sb_collections set created_by=$1 where id=$2',[a,co]);
assert.equal(await cap(fourth,5),1);assert.equal((await get(fourth)).group_manifest.groups[0].official,true);assert.equal(await cap(fifth,5),1);assert.equal(await count(),5);
await q('delete from sb_v11_release_candidates where id=$1',[old]);await q('update sb_site_pages set settings_json=$1,v11_revision=6 where id=$2',[JSON.stringify(allKinds),site]);assert.equal(await cap(fifth,6),1);assert.deepEqual((await get(fifth)).group_manifest.groups.map(x=>x.kind),['video','playlist','channel','existing-channel','existing-collection']);assert.deepEqual(await get(first),groups);assert.equal((await inspect(fifth)).comparison,'matches');assert.equal(await cap(old,6,b),0);
assert.equal((await q("select has_function_privilege('authenticated','sb_v11_group_guard.build_release_manifest(uuid,jsonb)','execute') as ok"))[0].ok,false);assert.equal((await q("select has_function_privilege('service_role','public.sb_v11_capture_release_candidate(uuid,uuid,bigint,uuid)','execute') as ok"))[0].ok,true);
console.log('PASS all prior cases and exact existing channel/collection owner, order, public-only channel scope, old immutable copy, invalid/foreign/retired refusal, mixed-kind identities, cap and privileges.');
// Verify immutable capture is not subject to the smaller Player 2 queue limit.
await q('delete from sb_v11_release_candidates');
const largeGroup='55556666-7777-4777-8777-555566667777',largeBlock='66667777-8888-4888-8888-666677778888';
await q('insert into sb_playlists values($1,$2,$3,false)',[largeGroup,a,'Large fictional playlist']);
const ids=Array.from({length:101},(_,i)=>(1000+i).toString(16).padStart(8,'0')+'-1111-4111-8111-111111111111');
for(const [i,id] of ids.entries()){
 await q("insert into sb_movies(id,owner_id,status,title,year,source_type,tags,v11_visibility_intent) values($1,$2,'published',$3,'2026','mux','{}','private')",[id,a,'Fictional item '+(i+1)]);
 await q("insert into sb_playlist_movies values($1,$2,$3)",[largeGroup,id,i]);
}
const large={...base,pages:[{id:p,mode:'video',blocks:[{id:largeBlock,type:'playlist',sourceId:largeGroup}]}]};
await q('update sb_site_pages set settings_json=$1,v11_revision=7 where id=$2',[JSON.stringify(large),site]);
assert.equal(await cap(first,7),1);
const frozenLarge=await get(first);assert.deepEqual(frozenLarge.group_manifest.groups[0].titles.map(x=>x.titleId),ids);assert.equal((await inspect(first)).comparison,'matches');
await q('delete from sb_playlist_movies where playlist_id=$1 and movie_id=$2',[largeGroup,ids[100]]);
assert.equal((await inspect(first)).comparison,'mismatch');assert.equal(await cap(second,7),1);assert.deepEqual((await get(second)).group_manifest.groups[0].titles.map(x=>x.titleId),ids.slice(0,100));assert.deepEqual(await get(first),frozenLarge);assert.equal(await count(),2);
console.log('PASS 101-title immutable capture retains all IDs (even though Player 2 cap is 100); later 100-title capture distinct, older immutable copy unchanged.');await db.close();

```
