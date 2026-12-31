# Snapshot 221 — Release preparation clarity, 25 December 2026

Private source c8b1f398a6be342f5dd5c9f06259a1f41d49dc59; rollback 220. 218/218 tests, 45 route variants, 44 byte-identical; only Studio changed, matching executable CSP, 33 unsigned API denials. Isolated browser using synthetic mixed typed-channel and legacy-playlist: new save refused at five, authoritative list refreshed automatically, same five identifiers retained; exact selected ID/time in discard confirmation, removed only selected copy and captured replacement; publish disabled. Existing backend unchanged. Legacy placements explicitly not frozen by current manifest; current media must be independently verified before release. No owner record or provider changes.

```diff
diff --git a/dist/server/studio-release-readiness018.mjs b/dist/server/studio-release-readiness018.mjs
index e210cce..e448050 100644
--- a/dist/server/studio-release-readiness018.mjs
+++ b/dist/server/studio-release-readiness018.mjs
@@ -12,7 +12,9 @@ export function assessStudioRelease(record){
  add('Page content',pages.length&&!empty.length?'Checked':'Needs attention',pages.length?empty.length?empty.length+' empty saved page(s). Add content or remove the unused page(s).':'Every saved page has content.':'No pages saved yet.');
  add('Visitor forms',forms.length?'Public wiring pending':'Not used',forms.length?forms.length+' placed form blocks. Private receipts work; public visitor delivery and abuse controls still need verification.':'No placed forms.');
  add('Videos and groups',media.length?'Public access pending':'Not used',media.length?media.length+' video or group blocks. Public viewer access and actual playback must be verified separately.':'No placed media.');
- if(media.some(b=>b.type==='draft-channel'||b.type==='draft-collection'))add('Private group release copy','Capture available','Save a private candidate to freeze the exact current group order and audience choices. Any later change requires a new candidate; playback and publishing remain separately checked.');
+ if(media.some(b=>b.type==='draft-channel'||b.type==='draft-collection'))add('Private group release copy','Capture available','Save a private candidate to freeze the exact current private channel and collection order and audience choices. Any later change requires a new candidate; playback and publishing remain separately checked.');
+ const legacy=media.filter(b=>['video','playlist','channel','collection'].includes(b.type));
+ if(legacy.length)add('Existing library placements','Connection verification pending',legacy.length+' existing video or group '+(legacy.length===1?'placement is':'placements are')+' saved by reference. Current media and group order are not frozen by this copy; verify the exact sources separately before release.');
  if(state.address?.kind&&state.address.kind!=='later')add('Requested website address','Verification pending',state.address.value+' · '+(state.address.kind==='subdomain'?'Requested subdomain label':'Requested custom domain')+'. No reservation or DNS/HTTPS verification.');
  add('Release, address and rollback','Blocked','Public release needs verified permissions, plan limits, address, HTTPS and rollback. Nothing has been published.');
  return {revision:record.revision,rows};
diff --git a/dist/server/studio-unified018.mjs b/dist/server/studio-unified018.mjs
index 9d0799d..2d3da35 100644
--- a/dist/server/studio-unified018.mjs
+++ b/dist/server/studio-unified018.mjs
@@ -185,16 +185,18 @@ s=once(s," root.addEventListener('studio-account-refresh',refreshAccountDesign);
  async function showCandidates(payload={action:'list'}){
   const out=candidatePanel();if(!out||!releasePane()?.open)return;
   const n=++candidateRun;out.textContent='Checking private candidates…';
-  const r=await candidateCall(payload);if(!candidateCurrent(n))return;
+  let r=await candidateCall(payload);if(!candidateCurrent(n))return;
+  let unconfirmed=false;if(!r&&payload.action==='capture'){unconfirmed=true;r=await candidateCall({action:'list'});if(!candidateCurrent(n))return;if(r&&r.siteId!==payload.siteId)r=null;}
   if(!r){out.textContent='Not confirmed. Reopen and check the candidate list before retrying.';return;}
   out.replaceChildren();
+  if(unconfirmed){const note=document.createElement('p');note.setAttribute('role','status');note.textContent='New copy not confirmed. The saved list below was refreshed; your website draft was not changed by this action.'+(r.candidates.length===5?' All five slots are occupied. Review a saved copy before deciding whether to discard it.':' Review the saved draft and retry when ready.');out.append(note);}
   const caption=document.createElement('p');caption.textContent=r.candidates.length+' of 5 private candidates saved. None are published.';out.append(caption);
   if(!r.siteId){const note=document.createElement('p');note.textContent='Save a website draft first.';out.append(note);}
   for(const item of [...r.candidates].sort((a,b)=>b.revision-a.revision||Date.parse(b.createdAt)-Date.parse(a.createdAt)||a.id.localeCompare(b.id))){
    const card=document.createElement('section');card.className='panel sidefield';const title=document.createElement('strong');title.textContent='Revision '+item.revision+(item.revision===r.revision?' · same page revision':' · earlier draft');
    const note=document.createElement('p');note.textContent='Saved '+new Date(item.createdAt).toLocaleString()+' · Candidate '+item.id.slice(0,8)+' · Private copy';
-   const remove=document.createElement('button');remove.className='action';remove.type='button';remove.textContent='Discard candidate';remove.onclick=()=>{if(candidateCurrent(n)&&confirm('Discard only this private candidate? Your saved website will not change.'))void showCandidates({action:'discard',id:item.id,siteId:r.siteId});};const inspect=document.createElement('button');inspect.className='action';inspect.type='button';inspect.textContent='Check saved copy';const result=document.createElement('p');result.setAttribute('role','status');
-   inspect.onclick=async()=>{if(!candidateCurrent(n))return;inspect.disabled=true;result.textContent='Checking saved copy…';const checked=await candidateCall({action:'inspect',id:item.id,siteId:r.siteId});if(!candidateCurrent(n))return;inspect.disabled=false;const e=checked?.evidence;if(!e||e.revision!==item.revision){result.textContent='Saved copy could not be verified. Nothing changed.';return;}result.textContent=e.pageCount+' pages · '+e.formCount+' forms · '+(e.hasDesign?'Design present':'Design missing')+'. '+(e.comparison==='matches'?'Matches current saved draft and fixed group order.':e.comparison==='earlier'?'Earlier saved revision; current draft has changed.':'Saved content, group order or audience changed; capture a new candidate before release.')+' No publication or restore performed.';};
+   const remove=document.createElement('button');remove.className='action';remove.type='button';remove.textContent='Discard candidate';remove.onclick=()=>{if(candidateCurrent(n)&&confirm('Discard only candidate '+item.id.slice(0,8)+' saved '+new Date(item.createdAt).toLocaleString()+'? Your saved website will not change.'))void showCandidates({action:'discard',id:item.id,siteId:r.siteId});};const inspect=document.createElement('button');inspect.className='action';inspect.type='button';inspect.textContent='Check saved copy';const result=document.createElement('p');result.setAttribute('role','status');
+   inspect.onclick=async()=>{if(!candidateCurrent(n))return;inspect.disabled=true;result.textContent='Checking saved copy…';const checked=await candidateCall({action:'inspect',id:item.id,siteId:r.siteId});if(!candidateCurrent(n))return;inspect.disabled=false;const e=checked?.evidence;if(!e||e.revision!==item.revision){result.textContent='Saved copy could not be verified. Nothing changed.';return;}result.textContent=e.pageCount+' pages · '+e.formCount+' forms · '+(e.hasDesign?'Design present':'Design missing')+'. '+(e.comparison==='matches'?'Matches current saved draft and any frozen private group order. Existing library references still need separate release verification.':e.comparison==='earlier'?'Earlier saved revision; current draft has changed.':'Saved content, group order or audience changed; capture a new candidate before release.')+' No publication or restore performed.';};
    card.append(title,note,inspect,remove,result);out.append(card);
   }
  }
@@ -258,7 +260,7 @@ s=once(s," root.addEventListener('studio-account-refresh',refreshAccountDesign);
      await showCandidates({action:'capture',siteId:before.siteId,revision:before.revision});
      if(current())save.disabled=false;
     };out.append(save);
-    const explain=document.createElement('p');explain.textContent='Freeze this saved revision and private group order for later review. It does not publish, restore or change your website.';out.append(explain);
+    const explain=document.createElement('p');explain.textContent='Save this revision and freeze any private channel and collection order for later review. Existing library references are not frozen. This action does not publish, restore or change your website.';out.append(explain);
    }
   }finally{if(run===releaseRun&&pane.isConnected)button.disabled=false;}
  });
@@ -317,7 +319,7 @@ s=once(s,"  for(const e of [...m.querySelectorAll(':scope > .detail')])",String.
   const hostingDialog=dialog('hosting',[hosting,registration,host]);local.set('hosting',hostingDialog);m.append(hostingDialog);
   for(const e of [...m.querySelectorAll(':scope > .detail')])`);
 export const unifiedStudioScript=s;
-export const unifiedStudioHash="'sha256-+rlq/5KrMcgsxLpfSKuVerjRCOn5+llJGiGf32oI2T0='";
+export const unifiedStudioHash="'sha256-0UzQEGQ/tLvOhnFoRmWdMUVmlejVRHGdxyMn+Pg60G4='";
 export const unifiedStudioCss=String.raw`<style data-unified-studio>.studio-account-tool-frame{display:block;width:100%;height:min(65dvh,48rem);min-height:18rem;border:0;border-radius:12px;background:var(--paper)}.studio-tool-body>[hidden]{display:none!important}@media(max-width:440px){.studio-account-tool-frame{height:69dvh;min-height:0}}
 #studio-tool-pages[open]{display:flex;flex-direction:column;width:calc(100vw - 1rem);max-width:none;height:calc(100dvh - 1rem);max-height:none;box-sizing:border-box;overflow:hidden}
 #studio-tool-pages .studio-tool-head{flex:0 0 auto}
diff --git a/tests/studio-release-readiness018.test.mjs b/tests/studio-release-readiness018.test.mjs
index 843a285..aa6519b 100644
--- a/tests/studio-release-readiness018.test.mjs
+++ b/tests/studio-release-readiness018.test.mjs
@@ -40,3 +40,9 @@ test('private typed groups can capture a frozen private manifest but cannot publ
  const record={siteId:'fictional-site',revision:1,state:{design:{},pages:[{title:'Private group page',blocks:[{type:'draft-channel',sourceId:'fictional'}],placed:[]}],forms:[]}};
  const result=assessStudioRelease(record);assert.ok(result.rows.some(x=>x.name==='Private group release copy'&&x.status==='Capture available'));assert.ok(result.rows.some(x=>x.name==='Videos and groups'&&x.status==='Public access pending'));assert.equal(check(record,'Release, address and rollback'),'Blocked');assert.match(unifiedStudioScript,/Candidate '\+item.id.slice/);assert.match(unifiedStudioScript,/Saved content, group order or audience changed/);
 });
+test('legacy placements are identified separately; capture failure refreshes saved list without inferring reason',()=>{
+ const record={siteId:'fixture',revision:2,state:{design:{},forms:[],pages:[{title:'Mixed',blocks:[{type:'draft-channel'},{type:'playlist'},{type:'video'}]}]}};
+ const r=assessStudioRelease(record);assert.equal(r.rows.find(x=>x.name==='Existing library placements').status,'Connection verification pending');assert.match(r.rows.find(x=>x.name==='Existing library placements').detail,/2 existing.*not frozen/);assert.equal(check(record,'Private group release copy'),'Capture available');assert.equal(check(record,'Release, address and rollback'),'Blocked');
+ assert.match(unifiedStudioScript,/unconfirmed=true;r=await candidateCall\(\{action:'list'\}\)/);assert.match(unifiedStudioScript,/r.siteId!==payload.siteId/);assert.match(unifiedStudioScript,/All five slots are occupied/);assert.match(unifiedStudioScript,/Discard only candidate/);
+ record.state.pages[0].blocks=[{type:'draft-collection'}];assert.equal(assessStudioRelease(record).rows.some(x=>x.name==='Existing library placements'),false);
+});

```
