 function mountOwnerUploader(host){
  const session=readSession(),gen=generation,signal=controller.signal,active=()=>!signal.aborted&&gen===generation&&!document.hidden&&readSession()?.token===session?.token;
  const call=async body=>{
   if(!active())throw Error('session');
   const r=await fetch(project+'/functions/v1/sb-v11-owner-upload',{method:'POST',headers:{apikey:key,authorization:'Bearer '+session.token,'content-type':'application/json'},body:JSON.stringify(body),credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.any([signal,AbortSignal.timeout(45000)])});
   const d=await r.json();if(!active())throw Error('session');return d;
  };
  const status=make('p','Checking Mux and your owner permissions…','muted');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const progress=make('progress');progress.max=100;progress.value=0;progress.style.width='100%';progress.hidden=true;progress.setAttribute('aria-label','Upload progress');
  const field=(name,tag='input')=>{const label=make('label',name),input=make(tag);label.append(input);return [label,input];};
  const [fileLabel,file]=field('Video file');file.type='file';file.accept='video/*,.mp4,.mov,.mkv,.webm,.m4v,.avi';
  const [titleLabel,title]=field('Title');title.maxLength=120;
  const [descriptionLabel,description]=field('Description','textarea');description.maxLength=3000;
  const [yearLabel,year]=field('Year (optional)');year.inputMode='numeric';year.maxLength=4;
  const [genreLabel,genres]=field('Genres (comma separated)');
  const check=(label)=>{const l=make('label'),i=make('input');i.type='checkbox';i.style.width='auto';l.append(i,document.createTextNode(' '+label));return [l,i];};
  const [rightsLabel,rights]=check('I own this video or have permission to upload it.');
  const [costLabel,cost]=check('Use my existing Mux plan. New storage and viewing may use credits or incur charges.');
  const pendingList=make('div','','sidefield'), edit=make('div','','sidefield');
  let ready=false,busy=false,selected=null;
  const report=t=>{if(active())status.textContent=t;};
  const meta=()=>({title:title.value.trim(),description:description.value,year:year.value.trim(),genres:[...new Set(genres.value.split(',').map(x=>x.trim()).filter(Boolean))]});
  const validMeta=m=>m.title.length>0&&m.title.length<=120&&/^\d{0,4}$/.test(m.year)&&m.genres.length<=12&&m.genres.every(g=>g.length<=60);
  const loading=v=>{busy=v;start.disabled=resume.disabled=!ready||busy;review.disabled=busy||!selected;save.disabled=busy||selected?.state!=='ready';};
  const idPattern=/^[\w-]{5,128}$/;
  const uploadTarget=(raw,id)=>{const u=new URL(raw);if(u.href!==raw||u.protocol!=='https:'||u.hash||u.username||u.password||u.port||u.pathname==='/'||!idPattern.test(id))throw Error('target');if(u.hostname.endsWith('.mux.com')&&u.hostname.length>8)return u.href;if(u.origin!=='https://storage.googleapis.com')throw Error('target');const p=u.pathname.split('/');if(p.length!==3||!/^video-storage-[a-z0-9-]+-uploads$/.test(p[1])||p[2]!==id||!(u.searchParams.has('Signature')||u.searchParams.has('X-Goog-Signature')))throw Error('target');return u.href;};
  const fingerprint=async f=>{const n=1024*1024,head=await f.slice(0,n).arrayBuffer(),tail=await f.slice(Math.max(n,f.size-n)).arrayBuffer(),size=new TextEncoder().encode(String(f.size)+'\0'),bytes=new Uint8Array(size.length+head.byteLength+tail.byteLength);bytes.set(size);bytes.set(new Uint8Array(head),size.length);bytes.set(new Uint8Array(tail),size.length+head.byteLength);return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');};
  const put=(url,range,blob,base,total)=>new Promise((resolve,reject)=>{
   if(!active()){reject(Error('session'));return;}const x=new XMLHttpRequest();const abort=()=>x.abort();const clean=()=>signal.removeEventListener('abort',abort);
   x.open('PUT',url,true);x.withCredentials=false;x.timeout=180000;x.setRequestHeader('Content-Range',range);x.setRequestHeader('Content-Type','application/octet-stream');
   x.upload.onprogress=e=>{if(active()&&total)progress.value=Math.min(100,100*(base+e.loaded)/total);};x.onload=()=>{clean();resolve({status:x.status,range:x.getResponseHeader('Range')});};x.onerror=x.ontimeout=x.onabort=()=>{clean();reject(Error('transfer'));};signal.addEventListener('abort',abort,{once:true});x.send(blob);
  });
  async function transfer(f,d,recover){
   if(!d.ok||!uuid.test(d.id||'')||d.state!=='waiting')throw Error(d.stage||'receipt');
   const url=uploadTarget(d.uploadUrl,d.uploadId);selected={id:d.id,uploadId:d.uploadId,state:'waiting'};progress.hidden=false;let offset=0;
   if(recover){offset=d.offset;if(!Number.isSafeInteger(offset)||offset<0||offset>f.size)throw Error('resume-offset');progress.value=100*offset/f.size;report(offset===0?'Continuing the existing upload from the beginning.':'Resuming from '+Math.floor(progress.value)+'%');}
   while(offset<f.size){if(!active())throw Error('session');const end=Math.min(offset+5*1024*1024,f.size),p=await put(url,'bytes '+offset+'-'+(end-1)+'/'+f.size,f.slice(offset,end),offset,f.size);
    if(end===f.size){if(![200,201].includes(p.status))throw Error('final-chunk');}else if(p.status!==308||(p.range&&p.range!=='bytes=0-'+(end-1)))throw Error('chunk');
    offset=end;progress.value=100*offset/f.size;report('Uploading to Mux · '+Math.floor(progress.value)+'%');
   }
   progress.value=100;report('File transferred. Mux is processing the signed video. Check processing when ready.');await inspect(selected.id,selected.uploadId);
  }
  const failure=d=>d?.stage==='upload-target'?'The reserved Mux upload address was not accepted. No duplicate was created.':d?.stage==='resume-offset'?'Mux could not report the saved file position. The original reservation is preserved.':d?.stage==='already-reserved'?'This file already has a Library reservation. Check processing or resume the same file; do not create a duplicate.':d?.stage==='receipt-unresolved'?'The Mux receipt is not available yet. The reserved Library row is preserved; do not start a second upload.':'Unable to complete that step. The existing reservation is preserved. Check processing or retry the same file.';
  async function inspect(id,hint){
   const d=await call({action:'status',id,...(hint?{uploadId:hint}:{})});if(!d.ok){report(failure(d));return;}
   selected={id,uploadId:d.uploadId||hint,state:d.state};const labels={waiting:'Waiting for the video file. Reselect the same file to resume.',asset_created:'Mux has received the file. Processing is still underway.',processing:'Mux is encoding your video. Check processing again shortly.',ready:'Mux video ready. Review its details and save to your private Library.',saved:'Saved to your private Library.',errored:'Mux reported a processing error.',cancelled:'Mux cancelled this upload.',timed_out:'The original upload slot expired. No duplicate was created.'};
   if(d.item){title.value=d.item.title||'';description.value=d.item.description||'';year.value=d.item.year||'';genres.value=(d.item.genres||[]).join(', ');}
   report(labels[d.state]||'Processing status unavailable.');drawSelected();
  }
  function drawSelected(){edit.replaceChildren();if(selected?.state==='saved'){edit.append(link('Play my uploaded video',page('player',{id:selected.id,source:'owner-upload',play:'1'}),'button primary'),link('Open my Library',page('library')));}else if(selected)edit.append(make('p',selected.state==='ready'?'Ready to save to your private Library.':'Upload status: '+selected.state,'muted'));loading(busy);}
  async function list(){
   const d=await call({action:'list'});if(!d.ok||!Array.isArray(d.items))throw Error('list');if(!active())return;pendingList.replaceChildren(make('h3','My uploads'));
   if(!d.items.length)pendingList.append(make('p','No V11 uploads yet.','muted'));
   for(const item of d.items){if(!uuid.test(item.id||'')||typeof item.title!=='string')continue;const section=panel(make('strong',item.title),make('p',item.state==='saved'?'Saved · private':'Pending upload / processing','muted small'));
    if(item.state==='saved')section.append(link('Play',page('player',{id:item.id,source:'owner-upload',play:'1'}),'button primary'));
    else section.append(button('Check processing',()=>void run(async()=>{selected={id:item.id,state:'pending'};await inspect(item.id);}), 'button'));
    pendingList.append(section);}
  }
  async function run(fn){if(busy||!active())return;loading(true);try{await fn();}catch(e){if(active())report(e.message==='resume-offset'?'Cannot safely identify the resume offset. The original reservation is preserved; no duplicate was created.':'Upload step interrupted. The original reservation is preserved. Check processing before trying again.');}finally{if(active())loading(false);}}
  async function begin(recover){const f=file.files?.[0];if(!f||f.size<1||f.size>16*1024**3){report('Choose a video file up to 16 GiB.');return;}if(!rights.checked||!cost.checked){report('Confirm video rights and use of your existing Mux plan.');return;}const m=meta();if(!recover&&!validMeta(m)){report('Enter a title and valid optional year and genres.');return;}report('Preparing your selected file…');const digest=await fingerprint(f);let d=await call(recover?{action:'resume',fingerprint:digest,size:f.size}:{action:'create',fingerprint:digest,size:f.size,...m,rights:true,consent:true});if(!recover&&d.stage==='already-reserved'&&d.state!=='saved'){report('Found your existing reservation. Resuming the same file…');recover=true;d=await call({action:'resume',fingerprint:digest,size:f.size});}if(!d.ok){report(failure(d));await list();return;}await transfer(f,d,recover);await list();}
  const start=button('Start signed Mux upload',()=>void run(()=>begin(false)),'button primary'),resume=button('Resume same file',()=>void run(()=>begin(true)),'button'),review=button('Check processing',()=>void run(async()=>{if(selected)await inspect(selected.id,selected.uploadId);await list();}),'button'),save=button('Save to my private Library',()=>void run(async()=>{const m=meta();if(selected?.state!=='ready'||!validMeta(m)){report('Check the ready video and its title before saving.');return;}const d=await call({action:'save',id:selected.id,uploadId:selected.uploadId,...m});if(!d.ok){report(failure(d));return;}selected.state='saved';report('Saved to your private Library. Your video has not been publicly published.');drawSelected();await list();}),'button primary');
  file.addEventListener('change',()=>{if(!title.value&&file.files?.[0])title.value=file.files[0].name.replace(/\.[^.]+$/,'').slice(0,120);});
  host.append(make('h3','Upload video to Mux'),make('p','Signed private playback · Basic 1080p · upload, process, then save to your Library.','muted'),fileLabel,titleLabel,descriptionLabel,yearLabel,genreLabel,rightsLabel,costLabel,row(start,resume),progress,status,row(review,save),edit,pendingList);
  loading(false);void (async()=>{try{const d=await call({action:'check'});if(!active())return;ready=d.ok&&d.ready===true;report(ready?'Mux ready. Choose your video and start the upload.':'Mux owner connection is unavailable. No upload has been started.');loading(false);await list();}catch{report('Unable to verify the owner uploader. No upload has been started.');}})();
 }
