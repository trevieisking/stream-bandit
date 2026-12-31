# Snapshot 224 — complete Studio queue boundary

Source 4ab251a4a50d684620562ad73e7769dc5b139eaf, rollback snapshot 223. Existing private deployment succeeded, one owner, no groups/external viewers. No database, Edge Function, real account, film, provider, public domain or public release changes.

- Worker: 219/219 checks, 45 route variants, 44 byte-identical (only account-backed saved visitor preview), CSP matching, 33 unsigned route denials.
- Exact playback metadata helper test: 100 IDs ordered through two Library pages; duplicate same-label titles remain distinct, overlapping group IDs deduped; 101 single and mixed distinct IDs refused before provider calls.
- Fictional browser: saved 100-title group showed Play All (100); 101-title group showed explicit full-queue limit and retained item 101; whole-page overlapping groups showed 101 distinct titles rather than 201; a later server 413 reported changed current queue and no partial launch. No real media played. Actual 101-title database capture, hosted signed-in playback, and scoped Player 2 clock/auto-next/Back remain separate checks. The existing metadata cap was not changed, and the held Player 2 patch was not deployed.

## Exact patch
```diff
diff --git a/dist/server/private-studio-playback-edit018.mjs b/dist/server/private-studio-playback-edit018.mjs
index 2cce079..96db8a7 100644
--- a/dist/server/private-studio-playback-edit018.mjs
+++ b/dist/server/private-studio-playback-edit018.mjs
@@ -45,5 +45,15 @@ script=replace(script,"    drawPlayback(target,r.queue,r.unchecked,id==='all');"
      return;
     }
     drawPlayback(target,r.queue,r.unchecked,id==='all');`);
+// Keep oversized saved lists browseable. Never imply that the first 100 are
+// the complete group and never start a partial queue. The server independently
+// enforces this same cap for the current eligible metadata.
+script=replace(script,"   if(!active()||n!==seq||!r.ok)return null;const d=await r.json();", "   if(!active()||n!==seq)return null;if(value.action==='playback-check'&&r.status===413)return {queueTooLarge:true};if(!r.ok)return null;const d=await r.json();");
+script=replace(script,"   try{\n    const r=await call({action:'playback-check',pageId:page.id,revision:page.revision,blockId:id==='all'?null:id});",String.raw`   try{
+    const current=(page.media??[]).filter(m=>id==='all'?!['draft-channel','draft-collection'].includes(m.type):m.blockId===id);
+    const count=new Set(current.flatMap(m=>m.items??[]).map(m=>m.id)).size;
+    if(count>100){target.textContent=count+' distinct titles. Play All is unavailable because the complete queue exceeds the 100-title limit. All listed titles remain in your saved page.';return;}
+    const r=await call({action:'playback-check',pageId:page.id,revision:page.revision,blockId:id==='all'?null:id});
+    if(active()&&r?.queueTooLarge){target.textContent='The current complete queue exceeds the 100-title limit. Reopen this saved page to see its current titles. No partial queue was started.';return;}`);
 export const accountVisitorPlaybackScript=script;
-export const accountVisitorPlaybackHash="'sha256-hoymOK2ZC+diPXbnSbcj8Z+HbeGVqjmijUXer8HErCg='";
+export const accountVisitorPlaybackHash="'sha256-AzXVdbTpOzSk1clsfO4gbW/roLZj7I2a4R5YJBMPoRE='";
diff --git a/tests/private-studio-playback018.test.mjs b/tests/private-studio-playback018.test.mjs
index 8706e3b..fc314ab 100644
--- a/tests/private-studio-playback018.test.mjs
+++ b/tests/private-studio-playback018.test.mjs
@@ -60,3 +60,19 @@ test('typed mixed group checks owner upload info and published metadata, preserv
  allowed=false;r=await checkTypedStudioPlayback('Bearer a.b.c',opts,media);assert.deepEqual(r.queue,[]);assert.equal(r.unchecked,1);
  await assert.rejects(checkTypedStudioPlayback('Bearer a.b.c',opts,{...media,items:[priv,priv]}),e=>e.status===503);
 });
+
+test('100 distinct ordered titles pass; 101 refuses before a provider call, also across overlapping placements',async()=>{
+ const full=Array.from({length:101},(_,i)=>({id:id(i+1000),title:i===25||i===50?'Same label':'Title '+i}));
+ const {opts,calls}=fixture(full);
+ const block=(key,items)=>({blockId:id(key),items});
+ const a=await checkStudioPlayback('Bearer a.b.c',opts,[block(900,full.slice(0,100))]);
+ assert.deepEqual(a.queue,full.slice(0,100));assert.equal(a.unchecked,0);assert.equal(a.queue[49].id,full[49].id);assert.equal(a.queue[99].id,full[99].id);
+ const b=await checkStudioPlayback('Bearer a.b.c',opts,[block(900,full.slice(0,60)),block(901,full.slice(59,100))]);
+ assert.deepEqual(b.queue,a.queue);assert.deepEqual(b.blocks[1].items,full.slice(59,100));
+ const n=calls.length;
+ await assert.rejects(checkStudioPlayback('Bearer a.b.c',opts,[block(900,full)]),e=>e.status===413);
+ await assert.rejects(checkStudioPlayback('Bearer a.b.c',opts,[block(900,full.slice(0,60)),block(901,full.slice(59))]),e=>e.status===413);
+ assert.equal(calls.length,n);
+ assert.match(accountVisitorPlaybackScript,/distinct titles\. Play All is unavailable/);
+ assert.match(accountVisitorPlaybackScript,/queueTooLarge:true/);
+});

```
