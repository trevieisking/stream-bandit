# Snapshot 226 — exact displayed playback readiness

Private preview source `54fb15a334fdb86e626da7f0957a2c4fc81d972d`, rollback 225. Browser fictional 3-title group: 2 verified/1 unavailable kept all 3 visible, individual Play links only for 1 and 3, explicit Play All unavailable; full retry returned all 3 and Play All (3) exact order; reordered result rejected with reopen message and no stale play links. No media clock or real account exercised. 221/221 worker checks; 45 route variants, 44 byte-identical, only private saved visitor route changed, CSP correct, 33 unsigned denials. No backend/real records/billing/domain changes.

```diff
diff --git a/dist/server/private-studio-playback-edit018.mjs b/dist/server/private-studio-playback-edit018.mjs
index 96db8a7..369e086 100644
--- a/dist/server/private-studio-playback-edit018.mjs
+++ b/dist/server/private-studio-playback-edit018.mjs
@@ -55,5 +55,20 @@ script=replace(script,"   try{\n    const r=await call({action:'playback-check',
     if(count>100){target.textContent=count+' distinct titles. Play All is unavailable because the complete queue exceeds the 100-title limit. All listed titles remain in your saved page.';return;}
     const r=await call({action:'playback-check',pageId:page.id,revision:page.revision,blockId:id==='all'?null:id});
     if(active()&&r?.queueTooLarge){target.textContent='The current complete queue exceeds the 100-title limit. Reopen this saved page to see its current titles. No partial queue was started.';return;}`);
+// Check the actual currently displayed order; a same-revision group change
+// must not turn a stale view into a new queue. Partial matches retain singles.
+export function matchLegacyDisplayedQueue(current,result){
+ if(!Array.isArray(current)||!Array.isArray(result?.queue)||!Array.isArray(result.blocks)||current.length!==result.blocks.length||!Number.isInteger(result.unchecked)||result.unchecked<0)return false;
+ const distinct=new Map(current.flatMap(b=>b.items??[]).map(m=>[m.id,m.title])),ids=new Set(result.queue.map(m=>m.id));
+ if(ids.size!==result.queue.length||distinct.size!==ids.size+result.unchecked)return false;
+ const expected=[...distinct].filter(([id])=>ids.has(id));
+ if(expected.some(([id,title],i)=>id!==result.queue[i]?.id||title!==result.queue[i]?.title))return false;
+ return current.every((b,i)=>{const actual=result.blocks[i],items=(b.items??[]).filter(m=>ids.has(m.id));return actual?.blockId===b.blockId&&Array.isArray(actual.items)&&actual.items.length===items.length&&items.every((m,j)=>m.id===actual.items[j]?.id&&m.title===actual.items[j]?.title);});
+}
+script=replace(script,"  function drawPlayback(target,items,omitted,summary=false){",matchLegacyDisplayedQueue.toString()+'\n  function drawPlayback(target,items,omitted,summary=false){');
+script=replace(script,"(omitted?' · '+omitted+' not verified':'')+'. The player rechecks access before playback.'","(omitted?' · '+omitted+' not verified. Play All is unavailable until every title can be checked':'')+'. The player rechecks access before playback.'");
+script=replace(script,"(items.length>=2?'<a class=\"button primary\" href=\"'+escape(player(items.map(m=>m.id)))+'\">Play All ('+items.length+')", "(items.length>=2&&!omitted?'<a class=\"button primary\" href=\"'+escape(player(items.map(m=>m.id)))+'\">Play All ('+items.length+')");
+script=replace(script,"items.length&&(!summary||items.length===1)?","items.length&&(!summary||items.length===1||omitted)?");
+script=replace(script,"    drawPlayback(target,r.queue,r.unchecked,id==='all');\n    if(id==='all')", "    if(!matchLegacyDisplayedQueue(current,r)){target.textContent='The saved media list or order changed. Reopen the saved page before playing.';return;}\n    drawPlayback(target,r.queue,r.unchecked,id==='all');\n    if(id==='all')");
 export const accountVisitorPlaybackScript=script;
-export const accountVisitorPlaybackHash="'sha256-AzXVdbTpOzSk1clsfO4gbW/roLZj7I2a4R5YJBMPoRE='";
+export const accountVisitorPlaybackHash="'sha256-vdFQfW7K2rSIXxyAFygyuUy6WznSfFnbfad6SSgskTs='";
diff --git a/tests/private-studio-playback018.test.mjs b/tests/private-studio-playback018.test.mjs
index fc314ab..a0fec48 100644
--- a/tests/private-studio-playback018.test.mjs
+++ b/tests/private-studio-playback018.test.mjs
@@ -76,3 +76,15 @@ test('100 distinct ordered titles pass; 101 refuses before a provider call, also
  assert.match(accountVisitorPlaybackScript,/distinct titles\. Play All is unavailable/);
  assert.match(accountVisitorPlaybackScript,/queueTooLarge:true/);
 });
+
+test('visible legacy queue must match saved order; incomplete groups retain singles but never offer partial Play All',async()=>{
+ const {matchLegacyDisplayedQueue}=await import('../dist/server/private-studio-playback-edit018.mjs');
+ const [a,b,c]=items,group=[{blockId:id(95),items:[a,b,c]},{blockId:id(96),items:[b,c]}];
+ const good={queue:[a,b,c],unchecked:0,blocks:group};
+ assert.equal(matchLegacyDisplayedQueue(group,good),true);
+ const partial={queue:[a,c],unchecked:1,blocks:[{blockId:id(95),items:[a,c]},{blockId:id(96),items:[c]}]};
+ assert.equal(matchLegacyDisplayedQueue(group,partial),true);
+ for(const bad of [{...good,queue:[b,a,c]},{...good,queue:[a,b,{...c,title:'changed'}]},{...good,blocks:[...group].reverse()},{...partial,unchecked:0},{...partial,blocks:group}])assert.equal(matchLegacyDisplayedQueue(group,bad),false);
+ assert.match(accountVisitorPlaybackScript,/items.length>=2&&!omitted/);
+ assert.match(accountVisitorPlaybackScript,/Play All is unavailable until every title can be checked/);
+});

```
