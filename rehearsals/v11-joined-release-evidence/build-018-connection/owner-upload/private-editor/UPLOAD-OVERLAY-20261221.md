# Private V11 upload overlay

Reviewable uploader diff and scoped CSS. Snapshot 53 remains the rollback. DOM fixture exercised focus and same-file preservation across Close/reopen without any upload call; 21 other pages are byte-identical. Does not modify the existing Mux requests or Edge Function.

```diff
--- uploader-before.js
+++ uploader-overlay.js
@@ -18,7 +18,8 @@
   const [costLabel,cost]=check('Use my existing Mux plan. New storage and viewing may use credits or incur charges.');
   const pendingList=make('div','','sidefield'), edit=make('div','','sidefield');
   let ready=false,busy=false,selected=null;
-  const report=t=>{if(active())status.textContent=t;};
+  const dialog=make('dialog','','v11-upload-dialog'), pageStatus=make('p','','muted small');
+  const report=t=>{if(active()){status.textContent=t;pageStatus.textContent=t;}};
   const meta=()=>({title:title.value.trim(),description:description.value,year:year.value.trim(),genres:[...new Set(genres.value.split(',').map(x=>x.trim()).filter(Boolean))]});
   const validMeta=m=>m.title.length>0&&m.title.length<=120&&/^\d{0,4}$/.test(m.year)&&m.genres.length<=12&&m.genres.every(g=>g.length<=60);
   const loading=v=>{busy=v;start.disabled=resume.disabled=!ready||busy;review.disabled=busy||!selected;save.disabled=busy||selected?.state!=='ready';};
@@ -123,6 +124,21 @@
   async function begin(recover){const f=file.files?.[0];if(!f||f.size<1||f.size>16*1024**3){report('Choose a video file up to 16 GiB.');return;}if(!rights.checked||!cost.checked){report('Confirm video rights and use of your existing Mux plan.');return;}const m=meta();if(!recover&&!validMeta(m)){report('Enter a title and valid optional year and genres.');return;}report('Preparing your selected file…');const digest=await fingerprint(f);let d=await call(recover?{action:'resume',fingerprint:digest,size:f.size}:{action:'create',fingerprint:digest,size:f.size,...m,rights:true,consent:true});if(!recover&&d.stage==='already-reserved'&&d.state!=='saved'){report('Found your existing reservation. Resuming the same file…');recover=true;d=await call({action:'resume',fingerprint:digest,size:f.size});}if(!d.ok){report(failure(d));await list();return;}await transfer(f,d,recover);await list();}
   const start=button('Start signed Mux upload',()=>void run(()=>begin(false)),'button primary'),resume=button('Resume same file',()=>void run(()=>begin(true)),'button'),review=button('Check processing',()=>void run(async()=>{if(selected)await inspect(selected.id,selected.uploadId);await list();}),'button'),save=button('Save to my private Library',()=>void run(async()=>{const m=meta();if(selected?.state!=='ready'||!validMeta(m)){report('Check the ready video and its title before saving.');return;}const d=await call({action:'save',id:selected.id,uploadId:selected.uploadId,...m});if(!d.ok){report(failure(d));return;}selected.state='saved';report('Saved to your private Library. Your video has not been publicly published.');drawSelected();await list();}),'button primary');
   file.addEventListener('change',()=>{if(!title.value&&file.files?.[0])title.value=file.files[0].name.replace(/\.[^.]+$/,'').slice(0,120);});
-  host.append(make('h3','Upload video to Mux'),make('p','Signed private playback · Basic 1080p · upload, process, then save to your Library.','muted'),fileLabel,titleLabel,descriptionLabel,yearLabel,genreLabel,rightsLabel,costLabel,row(start,resume),progress,status,row(review,save),edit,pendingList,manager);
+  const sub=make('p','Upload to Mux, then save to your private Library after processing.','muted');
+  const heading=make('h2','Upload a video');heading.id='v11-upload-dialog-title';
+  const desc=make('p','Choose a file or resume an existing upload. Your video stays private.','muted');desc.id='v11-upload-dialog-description';
+  dialog.setAttribute('aria-labelledby',heading.id);dialog.setAttribute('aria-describedby',desc.id);
+  const openUpload=button('Upload video',()=>{if(!dialog.open){dialog.showModal();file.focus();}},'button primary');
+  const dismiss=button('Close upload',()=>dialog.close(),'button');dismiss.setAttribute('aria-label','Close upload overlay');
+  dialog.addEventListener('close',()=>{if(openUpload.isConnected&&active())openUpload.focus();});
+  const uploadHeading=make('header','','v11-upload-heading'), uploadTitle=make('div');
+  uploadTitle.append(make('p','MEDIA LIBRARY','eyebrow'),heading,desc);uploadHeading.append(uploadTitle,dismiss);
+  const uploadFields=make('div','','v11-upload-fields');uploadFields.append(fileLabel,titleLabel,descriptionLabel,yearLabel,genreLabel);
+  const confirmation=make('div','','v11-upload-confirm');confirmation.append(rightsLabel,costLabel);
+  const uploadBody=make('div','','v11-upload-body');uploadBody.append(uploadFields,confirmation,row(start,resume),progress,status);
+  dialog.append(uploadHeading,uploadBody);
+  const entry=make('section','','v11-upload-entry panel'),entryCopy=make('div');
+  entryCopy.append(make('h3','Private uploads'),sub,pageStatus);entry.append(entryCopy,openUpload);
+  host.append(entry,row(review,save),edit,pendingList,manager,dialog);
   loading(false);void (async()=>{try{const d=await call({action:'check'});if(!active())return;ready=d.ok&&d.ready===true;report(ready?'Mux ready. Choose your video and start the upload.':'Mux owner connection is unavailable. No upload has been started.');loading(false);await list();}catch{report('Unable to verify the owner uploader. No upload has been started.');}})();
  }
.v11-upload-entry{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;margin:0 0 .85rem;background:linear-gradient(110deg,var(--surface),#edf2ff);border:1px solid var(--line);border-radius:var(--radius);padding:clamp(1rem,3vw,1.5rem)}
.v11-upload-entry p{margin-top:.35rem}
.v11-upload-dialog{width:min(42rem,calc(100% - 1.5rem));max-width:none;max-height:calc(100dvh - 1.5rem);margin:auto;padding:0;overflow:auto;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:0 24px 80px #192c5860;overscroll-behavior:contain}
.v11-upload-dialog::backdrop{background:#121e3e77}
.v11-upload-heading{display:flex;gap:1rem;align-items:flex-start;justify-content:space-between;padding:clamp(1rem,4vw,1.6rem);border-bottom:1px solid var(--line);background:linear-gradient(110deg,#e9f0ff,#f2edff)}
.v11-upload-heading h2{font-size:clamp(1.45rem,4vw,2rem);margin:0 0 .35rem}
.v11-upload-heading .button{flex:none}
.v11-upload-body{display:grid;gap:1rem;padding:clamp(1rem,4vw,1.6rem)}
.v11-upload-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.85rem}
.v11-upload-fields label{display:grid;gap:.3rem;min-width:0;font-weight:700}
.v11-upload-fields label:nth-child(-n+3){grid-column:1/-1}
.v11-upload-fields input,.v11-upload-fields textarea{max-width:100%;width:100%;min-width:0;font:inherit;border:1px solid var(--line);border-radius:10px;background:var(--surface);padding:.6rem .7rem}
.v11-upload-fields textarea{min-height:5rem;resize:vertical}
.v11-upload-confirm{display:grid;gap:.5rem;background:var(--paper);padding:.75rem;border:1px solid var(--line);border-radius:14px}
.v11-upload-confirm label{display:flex;align-items:flex-start;gap:.5rem}
.v11-upload-dialog :focus-visible{outline:3px solid #bf5404;outline-offset:3px}
.v11-upload-dialog progress{accent-color:var(--accent)}
@media(max-width:460px){.v11-upload-fields{grid-template-columns:minmax(0,1fr)}.v11-upload-heading{flex-wrap:wrap;gap:.65rem}.v11-upload-entry>.button{width:100%}}

```
