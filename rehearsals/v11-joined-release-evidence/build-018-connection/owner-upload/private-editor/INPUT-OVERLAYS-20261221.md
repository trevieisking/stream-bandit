# V11 media library: inputs in overlays, outputs on page

Exact snapshot 54 baseline. Full details and artwork are available during upload/review and edit; save-details updates the pending reservation once. Two DOM fixtures, 22 endpoint fixtures and 21 unaffected routes checked. No real media modification or new traffic testing.

```diff
--- a/owner-uploader-ui.js
+++ b/owner-uploader-ui.js
@@ -5,7 +5,6 @@
    const r=await fetch(project+'/functions/v1/sb-v11-owner-upload',{method:'POST',headers:{apikey:key,authorization:'Bearer '+session.token,'content-type':'application/json'},body:JSON.stringify(body),credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.any([signal,AbortSignal.timeout(45000)])});
    const d=await r.json();if(!active())throw Error('session');return d;
   };
-  const status=make('p','Checking Mux and your owner permissions…','muted');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
   const progress=make('progress');progress.max=100;progress.value=0;progress.style.width='100%';progress.hidden=true;progress.setAttribute('aria-label','Upload progress');
   const field=(name,tag='input')=>{const label=make('label',name),input=make(tag);label.append(input);return [label,input];};
   const [fileLabel,file]=field('Video file');file.type='file';file.accept='video/*,.mp4,.mov,.mkv,.webm,.m4v,.avi';
@@ -14,12 +13,19 @@
   const [yearLabel,year]=field('Year (optional)');year.inputMode='numeric';year.maxLength=4;
   const [genreLabel,genres]=field('Genres (comma separated)');
   const check=(label)=>{const l=make('label'),i=make('input');i.type='checkbox';i.style.width='auto';l.append(i,document.createTextNode(' '+label));return [l,i];};
+  const [directorLabel,director]=field('Director');director.maxLength=160;
+  const [castLabel,cast]=field('Cast');cast.maxLength=2400;
+  const [ageLabel,age]=field('Age rating');age.maxLength=32;
+  const [newCoverLabel,newCoverPicker]=field('Cover image (optional)');
+  newCoverPicker.type='file';newCoverPicker.accept='image/jpeg,image/png,image/webp';
+  let uploadCover=null,uploadCoverVersion=0,detailsFor=null;
+  function clearRich(){uploadCoverVersion++;uploadCover=null;director.value=cast.value=age.value=newCoverPicker.value='';}
   const [rightsLabel,rights]=check('I own this video or have permission to upload it.');
   const [costLabel,cost]=check('Use my existing Mux plan. New storage and viewing may use credits or incur charges.');
   const pendingList=make('div','','sidefield'), edit=make('div','','sidefield');
   let ready=false,busy=false,selected=null;
-  const dialog=make('dialog','','v11-upload-dialog'), pageStatus=make('p','','muted small');
-  const report=t=>{if(active()){status.textContent=t;pageStatus.textContent=t;}};
+  const dialog=make('dialog','','v11-upload-dialog'), pageStatus=make('p','Checking Mux and your owner permissions…','muted small');pageStatus.setAttribute('role','status');
+  const report=t=>{if(active())pageStatus.textContent=t;};
   const meta=()=>({title:title.value.trim(),description:description.value,year:year.value.trim(),genres:[...new Set(genres.value.split(',').map(x=>x.trim()).filter(Boolean))]});
   const validMeta=m=>m.title.length>0&&m.title.length<=120&&/^\d{0,4}$/.test(m.year)&&m.genres.length<=12&&m.genres.every(g=>g.length<=60);
   const loading=v=>{busy=v;start.disabled=resume.disabled=!ready||busy;review.disabled=busy||!selected;save.disabled=busy||selected?.state!=='ready';};
@@ -33,7 +39,7 @@
   });
   async function transfer(f,d,recover){
    if(!d.ok||!uuid.test(d.id||'')||d.state!=='waiting')throw Error(d.stage||'receipt');
-   const url=uploadTarget(d.uploadUrl,d.uploadId);selected={id:d.id,uploadId:d.uploadId,state:'waiting'};progress.hidden=false;let offset=0;
+   const url=uploadTarget(d.uploadUrl,d.uploadId);selected={id:d.id,uploadId:d.uploadId,state:'waiting'};if(detailsFor&&detailsFor!==d.id)clearRich();detailsFor=d.id;progress.hidden=false;let offset=0;
    if(recover){offset=d.offset;if(!Number.isSafeInteger(offset)||offset<0||offset>f.size)throw Error('resume-offset');progress.value=100*offset/f.size;report(offset===0?'Continuing the existing upload from the beginning.':'Resuming from '+Math.floor(progress.value)+'%');}
    while(offset<f.size){if(!active())throw Error('session');const end=Math.min(offset+5*1024*1024,f.size),p=await put(url,'bytes '+offset+'-'+(end-1)+'/'+f.size,f.slice(offset,end),offset,f.size);
     if(end===f.size){if(![200,201].includes(p.status))throw Error('final-chunk');}else if(p.status!==308||(p.range&&p.range!=='bytes=0-'+(end-1)))throw Error('chunk');
@@ -44,70 +50,79 @@
   const failure=d=>d?.stage==='upload-target'?'The reserved Mux upload address was not accepted. No duplicate was created.':d?.stage==='resume-offset'?'Mux could not report the saved file position. The original reservation is preserved.':d?.stage==='already-reserved'?'This file already has a Library reservation. Check processing or resume the same file; do not create a duplicate.':d?.stage==='receipt-unresolved'?'The Mux receipt is not available yet. The reserved Library row is preserved; do not start a second upload.':'Unable to complete that step. The existing reservation is preserved. Check processing or retry the same file.';
   async function inspect(id,hint){
    const d=await call({action:'status',id,...(hint?{uploadId:hint}:{})});if(!d.ok){report(failure(d));return;}
-   selected={id,uploadId:d.uploadId||hint,state:d.state};const labels={waiting:'Waiting for the video file. Reselect the same file to resume.',asset_created:'Mux has received the file. Processing is still underway.',processing:'Mux is encoding your video. Check processing again shortly.',ready:'Mux video ready. Review its details and save to your private Library.',saved:'Saved to your private Library.',errored:'Mux reported a processing error.',cancelled:'Mux cancelled this upload.',timed_out:'The original upload slot expired. No duplicate was created.'};
+   if(detailsFor!==id)clearRich();detailsFor=id;selected={id,uploadId:d.uploadId||hint,state:d.state};const labels={waiting:'Waiting for the video file. Reselect the same file to resume.',asset_created:'Mux has received the file. Processing is still underway.',processing:'Mux is encoding your video. Check processing again shortly.',ready:'Mux video ready. Review its details and save to your private Library.',saved:'Saved to your private Library.',errored:'Mux reported a processing error.',cancelled:'Mux cancelled this upload.',timed_out:'The original upload slot expired. No duplicate was created.'};
    if(d.item){title.value=d.item.title||'';description.value=d.item.description||'';year.value=d.item.year||'';genres.value=(d.item.genres||[]).join(', ');}
    report(labels[d.state]||'Processing status unavailable.');drawSelected();
   }
   function drawSelected(){edit.replaceChildren();if(selected?.state==='saved'){edit.append(link('Play my uploaded video',page('player',{id:selected.id,source:'owner-upload',play:'1'}),'button primary'),link('Open my Library',page('library')));}else if(selected)edit.append(make('p',selected.state==='ready'?'Ready to save to your private Library.':'Upload status: '+selected.state,'muted'));loading(busy);}
-  const manager=make('section','','sidefield');manager.hidden=true;
-  let managerGeneration=0;
+  const editor=make('dialog','','v11-upload-dialog'),result=make('section','','sidefield');result.hidden=true;
+  editor.setAttribute('aria-label','Manage private upload');
+  const capture=async f=>{
+   if(!f||f.size>10*1024*1024||!['image/jpeg','image/png','image/webp'].includes(f.type))throw Error('cover');
+   const bmp=await createImageBitmap(f);
+   try{
+    if(bmp.width*bmp.height>32000000)throw Error('dimensions');
+    const canvas=document.createElement('canvas'),ratio=Math.min(1,640/Math.max(bmp.width,bmp.height));
+    canvas.width=Math.max(1,Math.round(bmp.width*ratio));canvas.height=Math.max(1,Math.round(bmp.height*ratio));
+    const ctx=canvas.getContext('2d',{alpha:false});ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bmp,0,0,canvas.width,canvas.height);
+    for(const quality of [.8,.6,.4,.25]){const out=canvas.toDataURL('image/jpeg',quality);if(out.startsWith('data:image/jpeg;base64,')&&out.length<=98000)return out;}
+    throw Error('size');
+   }finally{bmp.close();}
+  };
+  function showResult(m){
+   if(!m||m.state!=='saved')return;
+   result.hidden=false;const title=make('h3',m.title), note=make('p','Saved privately','muted');
+   result.replaceChildren(title,note);
+   if(m.cover){const image=make('img');image.src=m.cover;image.alt='Saved cover for '+m.title;image.style.cssText='display:block;max-height:180px;max-width:100%;object-fit:contain';result.append(image);}
+   result.append(link('Play',page('player',{id:m.id,source:'owner-upload',play:'1'}),'button primary'));
+  }
+  const showEditor=(title,parts)=>{
+   const header=make('header','','v11-upload-heading');const close=button('Close',()=>editor.close(),'button');
+   header.append(make('h2',title),close);const body=make('div','','v11-upload-body');body.append(...parts);
+   editor.replaceChildren(header,body);if(!editor.open)editor.showModal();return close;
+  };
   async function manage(id){
-   const epoch=++managerGeneration;
-   const d=await call({action:'read-private',id});if(!d.ok||epoch!==managerGeneration){if(!d.ok)report('Could not open this private upload.');return;}
-   const m=d.item;manager.hidden=false;
-   const close=button('Close editor',()=>{managerGeneration++;manager.hidden=true;manager.replaceChildren();},'button');
+   const d=await call({action:'read-private',id});
+   if(!d.ok){report('Could not open this private upload.');return;}
+   const m=d.item;
    if(m.state==='removed'){
-    manager.replaceChildren(make('h3',m.title),make('p','Removed from My uploads. The video file has been kept so you can restore it.'),button('Restore to My uploads',()=>void run(async()=>{
-     const r=await call({action:'restore-private',id,revision:m.revision});if(!r.ok){report('Could not restore. Reopen to get the latest version.');return;}
-     close.click();await list();report('Restored to My uploads.');
-    }),'button primary'),close);return;
+    showEditor('Restore private upload',[make('p',m.title),button('Restore to My uploads',()=>void run(async()=>{
+     editor.close();const r=await call({action:'restore-private',id,revision:m.revision});if(!r.ok){report('Could not restore. Reopen to get the latest version.');return;}
+     await list();report('Restored to My uploads.');
+    }),'button primary')]);return;
    }
-   const fields=[
+   showResult(m);
+   const inputs=[
     ['Title','input',m.title,120],['Description','textarea',m.description,3000],['Year','input',m.year,4],['Genres (comma separated)','input',(m.genres||[]).join(', '),731],
     ['Director','input',m.director,160],['Cast','textarea',m.cast,2400],['Age rating','input',m.ageRating,32]
    ].map(([name,tag,value,max])=>{const [label,input]=field(name,tag);input.value=value??'';input.maxLength=max;return [label,input];});
-   const image=make('img');image.alt='Cover preview';image.style.cssText='display:block;max-height:180px;max-width:100%;object-fit:contain';
-   const show=s=>{image.hidden=!s;if(s)image.src=s;else image.removeAttribute('src');};show(m.cover);
-   let newCover='keep';
-   const [coverLabel,picker]=field('Choose a cover image');picker.type='file';picker.accept='image/jpeg,image/png,image/webp';
-   const mark=make('p','JPEG, PNG or WebP, up to 10 MB. The cover is saved privately with this upload.','muted');
+   let coverChoice='keep',coverVersion=0;
+   const [pickerLabel,picker]=field('Choose a cover image');picker.type='file';picker.accept='image/jpeg,image/png,image/webp';
    const saveChange=button('Save changes',()=>void run(async()=>{
-    if(epoch!==managerGeneration)return;
-    const [title,description,year,genres,director,cast,ageRating]=fields.map(x=>x[1].value.trim());
+    const [title,description,year,genres,director,cast,ageRating]=inputs.map(x=>x[1].value.trim());
     const meta={title,description,year,genres:genres.split(',').map(x=>x.trim()).filter(Boolean)};
-    if(!validMeta(meta)){mark.textContent='Check the title, year and genres.';return;}
-    const r=await call({action:'edit-private',id,revision:m.revision,...meta,director,cast,ageRating,cover:newCover});
-    if(!r.ok){mark.textContent='Changes were not confirmed. Reopen the editor to check the saved version.';return;}
-    await list();await manage(id);report('Private details and cover saved. Nothing was published.');
+    if(!validMeta(meta)){inputs[0][1].setCustomValidity('Check the title, year and genres.');inputs[0][1].reportValidity();inputs[0][1].setCustomValidity('');return;}
+    editor.close();
+    const r=await call({action:'edit-private',id,revision:m.revision,...meta,director,cast,ageRating,cover:coverChoice});
+    if(!r.ok){report('Changes were not confirmed. Reopen the editor to check the saved version.');return;}
+    await list();showResult(r.item);report('Private details saved. Nothing was published.');
    }),'button primary');
-   let selection=0;
    picker.addEventListener('change',async()=>{
-    const pick=++selection;const f=picker.files?.[0];if(!f)return;
-    if(f.size>10*1024*1024||!['image/jpeg','image/png','image/webp'].includes(f.type)){mark.textContent='Choose a JPEG, PNG or WebP under 10 MB.';return;}
-    let bmp;const original=newCover;saveChange.disabled=true;
-    try{
-     bmp=await createImageBitmap(f);
-     if(bmp.width*bmp.height>32000000)throw Error('dimensions');
-     const canvas=document.createElement('canvas'),ratio=Math.min(1,640/Math.max(bmp.width,bmp.height));
-     canvas.width=Math.max(1,Math.round(bmp.width*ratio));canvas.height=Math.max(1,Math.round(bmp.height*ratio));
-     const ctx=canvas.getContext('2d',{alpha:false});ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bmp,0,0,canvas.width,canvas.height);
-     let out;for(const quality of [.8,.6,.4,.25]){out=canvas.toDataURL('image/jpeg',quality);if(out.length<=98000)break;}
-     if(!out.startsWith('data:image/jpeg;base64,')||out.length>98000)throw Error('size');
-     if(!active()||epoch!==managerGeneration||pick!==selection)return;newCover=out;show(out);mark.textContent='Cover ready. Select Save changes.';
-    }catch{if(active()&&pick===selection){newCover=original;mark.textContent='That image could not be prepared. Your saved cover is unchanged.';}}
-    finally{bmp?.close();if(pick===selection)saveChange.disabled=false;}
+    const next=++coverVersion, f=picker.files?.[0];if(!f)return;saveChange.disabled=true;
+    try{const value=await capture(f);if(editor.open&&active()&&next===coverVersion)coverChoice=value;}
+    catch{if(editor.open&&next===coverVersion){picker.setCustomValidity('Choose a JPEG, PNG or WebP under 10 MB.');picker.reportValidity();picker.setCustomValidity('');}}
+    finally{if(next===coverVersion)saveChange.disabled=false;}
    });
-   const clearCover=button('Remove cover',()=>{selection++;saveChange.disabled=false;newCover=null;picker.value='';show(null);mark.textContent='Cover will be removed when you save.';},'button');
-   const confirm=make('div');const remove=button('Remove from My uploads…',()=>{
-    const doRemove=button('Yes, remove from My uploads',()=>void run(async()=>{
-     const r=await call({action:'remove-private',id,revision:m.revision});
+   const clearCover=button('Remove cover on save',()=>{coverVersion++;saveChange.disabled=false;coverChoice=null;picker.value='';clearCover.disabled=true;},'button');
+   const remove=button('Remove from My uploads…',()=>{
+    showEditor('Remove private upload?', [make('p','This hides the upload and stops new playback links. You can restore it later.'),button('Yes, remove from My uploads',()=>void run(async()=>{
+     editor.close();const r=await call({action:'remove-private',id,revision:m.revision});
      if(!r.ok){report('Removal was not confirmed. Reopen to check this upload.');return;}
-     close.click();await list();report('Removed from My uploads. You can restore it from Removed uploads.');
-    }),'button');
-    confirm.replaceChildren(make('p','This hides the upload and stops new playback links. It keeps the Mux file so you can restore it.'),doRemove,button('Cancel',()=>confirm.replaceChildren(),'button'));
+     result.hidden=true;result.replaceChildren();await list();report('Removed from My uploads. You can restore it from Removed uploads.');
+    }),'button'),button('Back to edit',()=>void run(()=>manage(id)),'button')]);
    },'button');
-   manager.replaceChildren(make('h3','Edit private upload'),...fields.map(x=>x[0]),coverLabel,image,mark,row(clearCover,saveChange,close),remove,confirm);
-   fields[0][1].focus();
+   const grid=make('div','','v11-upload-fields');grid.append(...inputs.map(x=>x[0]),pickerLabel);
+   showEditor('Edit private upload',[grid,row(clearCover,saveChange),remove]);inputs[0][1].focus();
   }
   async function list(){
    const d=await call({action:'list'});if(!d.ok||!Array.isArray(d.items))throw Error('list');if(!active())return;pendingList.replaceChildren(make('h3','My uploads'));
@@ -121,24 +136,44 @@
    if(removedCount)pendingList.append(removedList);
   }
   async function run(fn){if(busy||!active())return;loading(true);try{await fn();}catch(e){if(active())report(e.message==='resume-offset'?'Cannot safely identify the resume offset. The original reservation is preserved; no duplicate was created.':'Upload step interrupted. The original reservation is preserved. Check processing before trying again.');}finally{if(active())loading(false);}}
-  async function begin(recover){const f=file.files?.[0];if(!f||f.size<1||f.size>16*1024**3){report('Choose a video file up to 16 GiB.');return;}if(!rights.checked||!cost.checked){report('Confirm video rights and use of your existing Mux plan.');return;}const m=meta();if(!recover&&!validMeta(m)){report('Enter a title and valid optional year and genres.');return;}report('Preparing your selected file…');const digest=await fingerprint(f);let d=await call(recover?{action:'resume',fingerprint:digest,size:f.size}:{action:'create',fingerprint:digest,size:f.size,...m,rights:true,consent:true});if(!recover&&d.stage==='already-reserved'&&d.state!=='saved'){report('Found your existing reservation. Resuming the same file…');recover=true;d=await call({action:'resume',fingerprint:digest,size:f.size});}if(!d.ok){report(failure(d));await list();return;}await transfer(f,d,recover);await list();}
-  const start=button('Start signed Mux upload',()=>void run(()=>begin(false)),'button primary'),resume=button('Resume same file',()=>void run(()=>begin(true)),'button'),review=button('Check processing',()=>void run(async()=>{if(selected)await inspect(selected.id,selected.uploadId);await list();}),'button'),save=button('Save to my private Library',()=>void run(async()=>{const m=meta();if(selected?.state!=='ready'||!validMeta(m)){report('Check the ready video and its title before saving.');return;}const d=await call({action:'save',id:selected.id,uploadId:selected.uploadId,...m});if(!d.ok){report(failure(d));return;}selected.state='saved';report('Saved to your private Library. Your video has not been publicly published.');drawSelected();await list();}),'button primary');
+  async function begin(recover){dialog.close();const f=file.files?.[0];if(!f||f.size<1||f.size>16*1024**3){report('Choose a video file up to 16 GiB.');return;}if(!rights.checked||!cost.checked){report('Confirm video rights and use of your existing Mux plan.');return;}const m=meta();if(!recover&&!validMeta(m)){report('Enter a title and valid optional year and genres.');return;}report('Preparing your selected file…');const digest=await fingerprint(f);let d=await call(recover?{action:'resume',fingerprint:digest,size:f.size}:{action:'create',fingerprint:digest,size:f.size,...m,rights:true,consent:true});if(!recover&&d.stage==='already-reserved'&&d.state!=='saved'){report('Found your existing reservation. Resuming the same file…');recover=true;d=await call({action:'resume',fingerprint:digest,size:f.size});}if(!d.ok){report(failure(d));await list();return;}await transfer(f,d,recover);await list();}
+  const start=button('Start signed Mux upload',()=>void run(()=>begin(false)),'button primary'),resume=button('Resume same file',()=>void run(()=>begin(true)),'button'),review=button('Check processing',()=>void run(async()=>{if(selected)await inspect(selected.id,selected.uploadId);await list();}),'button'),
+   save=button('Review details and save',()=>openForm(true),'button primary');
+  const confirmSave=button('Save to my private Library',()=>void run(async()=>{
+   const m=meta();if(selected?.state!=='ready'||!validMeta(m)){title.setCustomValidity('Check the title, year and genres.');title.reportValidity();title.setCustomValidity('');return;}
+   dialog.close();
+   const d=await call({action:'save-details',id:selected.id,uploadId:selected.uploadId,...m,director:director.value.trim(),cast:cast.value.trim(),ageRating:age.value.trim(),cover:uploadCover});
+   if(!d.ok){report(failure(d));return;}
+   selected.state='saved';report('Saved to your private Library. Your video has not been publicly published.');drawSelected();await list();showResult(d.item);clearRich();detailsFor=null;
+  }),'button primary');
   file.addEventListener('change',()=>{if(!title.value&&file.files?.[0])title.value=file.files[0].name.replace(/\.[^.]+$/,'').slice(0,120);});
+  newCoverPicker.addEventListener('change',async()=>{
+   const k=++uploadCoverVersion,f=newCoverPicker.files?.[0];if(!f){uploadCover=null;return;}start.disabled=confirmSave.disabled=true;
+   try{const v=await capture(f);if(active()&&k===uploadCoverVersion)uploadCover=v;}
+   catch{if(k===uploadCoverVersion){uploadCover=null;newCoverPicker.setCustomValidity('Choose a JPEG, PNG or WebP under 10 MB.');newCoverPicker.reportValidity();newCoverPicker.setCustomValidity('');}}
+   finally{if(k===uploadCoverVersion){start.disabled=!ready||busy;confirmSave.disabled=false;}}
+  });
   const sub=make('p','Upload to Mux, then save to your private Library after processing.','muted');
   const heading=make('h2','Upload a video');heading.id='v11-upload-dialog-title';
   const desc=make('p','Choose a file or resume an existing upload. Your video stays private.','muted');desc.id='v11-upload-dialog-description';
   dialog.setAttribute('aria-labelledby',heading.id);dialog.setAttribute('aria-describedby',desc.id);
-  const openUpload=button('Upload video',()=>{if(!dialog.open){dialog.showModal();file.focus();}},'button primary');
+  const openUpload=button('Upload video',()=>openForm(false),'button primary');
   const dismiss=button('Close upload',()=>dialog.close(),'button');dismiss.setAttribute('aria-label','Close upload overlay');
   dialog.addEventListener('close',()=>{if(openUpload.isConnected&&active())openUpload.focus();});
   const uploadHeading=make('header','','v11-upload-heading'), uploadTitle=make('div');
   uploadTitle.append(make('p','MEDIA LIBRARY','eyebrow'),heading,desc);uploadHeading.append(uploadTitle,dismiss);
-  const uploadFields=make('div','','v11-upload-fields');uploadFields.append(fileLabel,titleLabel,descriptionLabel,yearLabel,genreLabel);
+  const uploadFields=make('div','','v11-upload-fields');uploadFields.append(fileLabel,titleLabel,descriptionLabel,yearLabel,genreLabel,directorLabel,castLabel,ageLabel,newCoverLabel);
   const confirmation=make('div','','v11-upload-confirm');confirmation.append(rightsLabel,costLabel);
-  const uploadBody=make('div','','v11-upload-body');uploadBody.append(uploadFields,confirmation,row(start,resume),progress,status);
+  const uploadControls=row(start,resume),saveControls=row(confirmSave);
+  function openForm(isReview){
+   heading.textContent=isReview?'Review and save':'Upload a video';desc.textContent=isReview?'Check the full details before saving privately.':'Choose a file or resume an existing upload. Your video stays private.';
+   fileLabel.hidden=confirmation.hidden=uploadControls.hidden=isReview;saveControls.hidden=!isReview;
+   if(!dialog.open)dialog.showModal();(isReview?title:file).focus();
+  }
+  const uploadBody=make('div','','v11-upload-body');uploadBody.append(uploadFields,confirmation,uploadControls,saveControls);
   dialog.append(uploadHeading,uploadBody);
   const entry=make('section','','v11-upload-entry panel'),entryCopy=make('div');
   entryCopy.append(make('h3','Private uploads'),sub,pageStatus);entry.append(entryCopy,openUpload);
-  host.append(entry,row(review,save),edit,pendingList,manager,dialog);
+  host.append(entry,progress,row(review,save),edit,result,pendingList,dialog,editor);
   loading(false);void (async()=>{try{const d=await call({action:'check'});if(!active())return;ready=d.ok&&d.ready===true;report(ready?'Mux ready. Choose your video and start the upload.':'Mux owner connection is unavailable. No upload has been started.');loading(false);await list();}catch{report('Unable to verify the owner uploader. No upload has been started.');}})();
  }
--- a/owner-upload.mjs
+++ b/owner-upload.mjs
@@ -86,14 +86,14 @@
   const auth=req.headers.get('authorization')??'';
   if(auth.length>8192||!/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/.test(auth))return reject(401,'authorization');
   if(projectUrl!==PROJECT||!anonKey||!enabled)return reject(503,'configuration');
-  let b;try{if(new URL(req.url).search||!/^application\/json(?:;|$)/.test(req.headers.get('content-type')??''))return reject(400,'request');const raw=await req.text();if(raw.length>110000||(raw.length>6500&&!/^\s*\{\s*"action"\s*:\s*"edit-private"/.test(raw)))return reject(400,'request');b=JSON.parse(raw);}catch{return reject(400,'request');}
+  let b;try{if(new URL(req.url).search||!/^application\/json(?:;|$)/.test(req.headers.get('content-type')??''))return reject(400,'request');const raw=await req.text();if(raw.length>110000)return reject(400,'request');b=JSON.parse(raw);if(raw.length>6500&&!['edit-private','save-details'].includes(b?.action))return reject(400,'request');}catch{return reject(400,'request');}
   if(!b||typeof b!=='object'||Array.isArray(b))return reject(400,'request');
-  const a=b.action,manage=['edit-private','read-private','remove-private','restore-private'].includes(a), simple=['check','list'].includes(a), byId=['status','info','play'].includes(a), fileAction=['create','resume'].includes(a),saving=a==='save';
+  const a=b.action,manage=['edit-private','read-private','remove-private','restore-private'].includes(a), simple=['check','list'].includes(a), byId=['status','info','play'].includes(a), fileAction=['create','resume'].includes(a),saving=a==='save'||a==='save-details';
   if(!(simple||byId||fileAction||saving||manage))return reject(400,'request');
   if(simple&&!sameFields(b,'action')||byId&&(!UUID.test(b.id??'')||!sameFields(b,a==='status'&&Object.hasOwn(b,'uploadId')?'action,id,uploadId':'action,id'))||
    a==='status'&&Object.hasOwn(b,'uploadId')&&!validUploadId(b.uploadId)||
    fileAction&&(!validFile(b)||!sameFields(b,a==='create'?'action,fingerprint,size,title,description,year,genres,rights,consent':'action,fingerprint,size')||a==='create'&&(!metadata(b)||b.rights!==true||b.consent!==true))||
-   saving&&(!UUID.test(b.id??'')||!validUploadId(b.uploadId)||!sameFields(b,'action,id,uploadId,title,description,year,genres')||!metadata(b)))return reject(400,'request');
+   saving&&(!UUID.test(b.id??'')||!validUploadId(b.uploadId)||!sameFields(b,a==='save-details'?'action,id,uploadId,title,description,year,genres,director,cast,ageRating,cover':'action,id,uploadId,title,description,year,genres')||!metadata(b)||a==='save-details'&&(!detailText(b.director,160)||!detailText(b.cast,2400)||!detailText(b.ageRating,32)||!cover(b.cover))))return reject(400,'request');
   if(manage&&(!UUID.test(b.id??'')||
     (a==='read-private'?!sameFields(b,'action,id'):!revision(b.revision))||
     (a==='edit-private'?(!sameFields(b,'action,id,revision,title,description,year,genres,director,cast,ageRating,cover')||!metadata(b)||!detailText(b.director,160)||!detailText(b.cast,2400)||!detailText(b.ageRating,32)||!(b.cover==='keep'||cover(b.cover))):a!=='read-private'&&!sameFields(b,'action,id,revision'))))return reject(400,'request');
@@ -229,13 +229,13 @@
    }
    stage='processing';const v=await readAsset(upload,id);
    if(a==='status'){const last=await recheck();if(last!==200)return reject(last,'authorization');if(upload.status==='waiting'){try{const u=new URL(upload.url);console.info('sb-v11-owner-upload waiting target',JSON.stringify({host:u.hostname,valid:!!validUploadURL(upload.url,upload.id),idInPath:u.pathname.split('/').includes(upload.id)}));}catch{console.info('sb-v11-owner-upload waiting target: invalid URL');}}return reply(200,{ok:true,id,uploadId:upload.id,state:v.state,duration:v.asset?.duration??0,item:summary(m)});}
-   if(a!=='save'||v.state!=='ready'||!v.signed)return reject(409,'not-ready');
+   if(!saving||v.state!=='ready'||!v.signed)return reject(409,'not-ready');
    const last=await recheck();if(last!==200)return reject(last,'authorization');
    const bare='https://stream.mux.com/'+v.signed+'.m3u8';
-   stage='save-private-library';const q=new URLSearchParams({id:'eq.'+id,owner_id:'eq.'+uid,status:'eq.pending',source_type:'eq.mux',tags:'cs.{'+MARK+'}',video_url:'is.null',mux_playback_url:'is.null',select:fields});
-   const r=await sb('/rest/v1/sb_movies?'+q,{method:'PATCH',headers:{...headers,'content-type':'application/json',prefer:'return=representation'},body:JSON.stringify({...metadata(b),status:'draft',video_url:bare,mux_playback_url:bare,duration_seconds:v.asset.duration})});
+   stage='save-private-library';const q=new URLSearchParams({id:'eq.'+id,owner_id:'eq.'+uid,status:'eq.pending',source_type:'eq.mux',tags:'cs.{'+MARK+'}',video_url:'is.null',mux_playback_url:'is.null',select:a==='save-details'?fields+',thumbnail_url':fields});
+   const r=await sb('/rest/v1/sb_movies?'+q,{method:'PATCH',headers:{...headers,'content-type':'application/json',prefer:'return=representation'},body:JSON.stringify({...metadata(b),...(a==='save-details'?{director:b.director,cast_text:b.cast,age_rating:b.ageRating,thumbnail_url:b.cover}:{}),status:'draft',video_url:bare,mux_playback_url:bare,duration_seconds:v.asset.duration})});
    if(!r.ok)throw Error('save');const rows=await r.json();if(!Array.isArray(rows)||rows.length!==1||!ownRow(rows[0],id,uid)||playbackId(rows[0])!==v.signed)return reject(409,'reservation-changed');
-   return reply(200,{ok:true,id,state:'saved',item:summary(rows[0])});
+   return reply(200,{ok:true,id,state:'saved',item:{...summary(rows[0]),...(a==='save-details'?{cover:rows[0].thumbnail_url??null}:{})}});
   }catch{return reject(503,stage);}
  };
 }

```
