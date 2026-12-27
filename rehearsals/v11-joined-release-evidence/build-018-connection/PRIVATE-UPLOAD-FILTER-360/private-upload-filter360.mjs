import {createHash} from 'node:crypto';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html',known="'sha256-lhkI34r0qdFotjqd5i7ELsXZO1WMzeIU3HkDhYH0YIA='";
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'",once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Private upload filter anchor changed');return s.replace(a,()=>b);};
export function matchPrivateUpload(row,filter){
 return (!filter.state||row.state===filter.state)&&typeof row.title==='string'&&row.title.toLocaleLowerCase().includes(filter.title.trim().toLocaleLowerCase());
}
export function enhance(s){
 s=once(s,"  const pendingList=make('div','','sidefield'), edit=make('div','','sidefield');",`  const pendingList=make('div','','sidefield'), edit=make('div','','sidefield');
  const matchPrivateUpload=(${matchPrivateUpload.toString()});let verifiedUploads=[],savedUploads=[],uploadFilter={title:'',state:''},filterReady=false;`);
 const a=s.indexOf('  async function list(){'),b=s.indexOf('  async function run(fn)',a);if(a<0||b<0)throw Error('List changed');const old=s.slice(a,b);if(!old.includes("action:'list-private-cards'")||!old.includes("Check processing")||!old.includes("Removed uploads"))throw Error('List changed');
 const replacement=String.raw`  function paintUploadFilter(){
   if(!active()||!filterReady)return;
   const found=verifiedUploads.filter(m=>matchPrivateUpload(m,uploadFilter)),pending=found.filter(m=>m.state==='pending'),removed=found.filter(m=>m.state==='removed');
   uploadFilterSummary.textContent=(!verifiedUploads.length?'No private uploads yet':!found.length?'No private uploads match your filters':found.length+' of '+verifiedUploads.length+' private uploads · '+found.filter(x=>x.state==='saved').length+' saved, '+pending.length+' processing, '+removed.length+' removed')+'. Published videos are unaffected.';
   clearUploadFilter.hidden=!uploadFilter.title&&!uploadFilter.state;
   pendingList.replaceChildren(make('h3','Upload processing and removed uploads'));
   for(const item of pending){const section=panel(make('strong',item.title),make('p','Pending upload / processing','muted small'));section.append(button('Check processing',()=>void run(async()=>{selected={id:item.id,state:'pending'};await inspect(item.id);}), 'button'));pendingList.append(section);}
   if(removed.length){const removedList=make('details');removedList.append(make('summary','Removed uploads'));for(const item of removed)removedList.append(panel(make('strong',item.title),button('Restore…',()=>void run(()=>manage(item.id)),'button')));if(uploadFilter.state==='removed'||uploadFilter.title)removedList.open=true;pendingList.append(removedList);}
   pendingList.hidden=!pending.length&&!removed.length;
   if(onPrivate)onPrivate(savedUploads,id=>void run(()=>manage(id)),{...uploadFilter});
  }
  async function list(){
   const d=await call({action:'list-private-cards'});if(!d.ok||!Array.isArray(d.items)||d.items.length>100)throw Error('list');if(!active())return;
   const rows=privateCardRows(d.items),ids=rows.map(m=>m.id);
   if(ids.length){try{const sr=await saveCall({action:'read',movieIds:ids},session.token,AbortSignal.timeout(10000));if(sr.ok){const st=parseSaved(await sr.json(),ids);for(const m of rows)setMovieState(m,st);}}catch{}}
   if(!active())return;
   verifiedUploads=d.items.filter(m=>m&&uuid.test(m.id||'')&&typeof m.title==='string'&&m.title.length<=120&&['saved','pending','removed'].includes(m.state)).map(({id,title,state})=>({id,title,state}));savedUploads=rows;filterReady=true;openUploadFilter.disabled=busy;paintUploadFilter();
  }
`;
 s=s.replace(old,()=>replacement);
 s=once(s,"  entryCopy.append(make('h3','Private uploads'),sub,pageStatus);entry.append(entryCopy,openUpload);",String.raw`  const filterDialog=make('dialog','','v11-upload-dialog'),filterForm=make('form','','sidefield'),filterHeading=make('h3','Filter private uploads');filterHeading.id='privateUploadFilterTitle';filterDialog.setAttribute('aria-labelledby',filterHeading.id);const [filterLabel,filterTitle]=field('Upload title');filterTitle.type='search';filterTitle.maxLength=120;const [stateLabel,filterState]=field('Upload status','select');for(const [v,t]of [['','All statuses'],['saved','Saved private uploads'],['pending','Pending / processing'],['removed','Removed uploads']]){const o=make('option',t);o.value=v;filterState.append(o);}
  const uploadFilterSummary=make('p','Waiting for your verified private uploads.','muted small');uploadFilterSummary.id='privateUploadFilterSummary';uploadFilterSummary.setAttribute('role','status');
  const openUploadFilter=button('Filter private uploads',()=>{if(!active()||busy||!filterReady||filterDialog.open)return;filterTitle.value=uploadFilter.title;filterState.value=uploadFilter.state;filterDialog.showModal();filterTitle.focus();},'button');openUploadFilter.disabled=true;openUploadFilter.id='openPrivateUploadFilter';
  const clearUploadFilter=button('Clear upload filters',()=>{if(!active()||busy||!filterReady)return;uploadFilter={title:'',state:''};paintUploadFilter();},'button');clearUploadFilter.hidden=true;clearUploadFilter.id='clearPrivateUploadFilter';
  const applyFilter=make('button','Apply filters','button primary');applyFilter.type='submit';const cancelFilter=button('Cancel',()=>filterDialog.close(),'button');
  filterForm.append(filterHeading,make('p','Filter your saved private, processing or removed uploads only. Existing published titles and any upload progress are unaffected.'),filterLabel,stateLabel,row(applyFilter,cancelFilter));filterDialog.append(filterForm);filterForm.onsubmit=e=>{e.preventDefault();if(!active()||busy||!filterReady)return;uploadFilter={title:filterTitle.value.trim(),state:filterState.value};filterDialog.close();paintUploadFilter();};filterDialog.onclose=()=>{filterTitle.value=filterState.value='';if(active()&&openUploadFilter.isConnected)openUploadFilter.focus({preventScroll:true});};
  const watchFilter=setInterval(()=>{if(!host.isConnected){clearInterval(watchFilter);return;}if(!active()){clearInterval(watchFilter);verifiedUploads=[];savedUploads=[];conceal();}},350);signal.addEventListener('abort',()=>clearInterval(watchFilter),{once:true});
  entryCopy.append(make('h3','Private uploads'),sub,pageStatus,row(openUploadFilter,clearUploadFilter),uploadFilterSummary);entry.append(entryCopy,openUpload);`);
 s=once(s,"save.disabled=busy||selected?.state!=='ready';};","save.disabled=busy||selected?.state!=='ready';openUploadFilter.disabled=busy||!filterReady;clearUploadFilter.disabled=busy;};");
 s=once(s,"host.append(entry,progress,row(review,save),edit,result,pendingList,dialog,editor);","host.append(entry,progress,row(review,save),edit,result,pendingList,dialog,editor,filterDialog);");
 s=once(s,"let term='', owned=[], edit=null, available=false;","let term='', owned=[], edit=null, available=false,privateUploadFilter={title:'',state:''};");
 s=once(s,"const uploads=owned.filter(m=>[m.title,m.description,m.year,...m.genres].join(' ').toLowerCase().includes(needle));","const uploads=owned.filter(m=>(!privateUploadFilter.state||privateUploadFilter.state==='saved')&&m.title.toLocaleLowerCase().includes(privateUploadFilter.title.toLocaleLowerCase())&&[m.title,m.description,m.year,...m.genres].join(' ').toLowerCase().includes(needle));");
 s=once(s,"mountOwnerUploader(uploader,(results,handler)=>{clearTimeout(fallback);owned=results;edit=handler;available=true;paint();});","mountOwnerUploader(uploader,(results,handler,criteria={title:'',state:''})=>{clearTimeout(fallback);owned=results;edit=handler;privateUploadFilter=criteria;available=true;paint();});");
 return s;
}
export function mountPrivateUploadFilter(inner){return{async fetch(req,env,ctx){const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(r.status!==200||req.method!=='GET'||u.origin!==origin||u.pathname!==path)return r;const h=new Headers(r.headers),csp=h.get('content-security-policy')||'',html=await r.text(),m=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(x=>hash(x[1])===known&&csp.includes(known));if(!m)return new Response(html,r);const s=enhance(m[1]);h.set('content-security-policy',csp.replace(known,hash(s)));h.delete('content-length');h.delete('etag');return new Response(html.replace(m[0],()=>'<script>'+s+'</script>'),{status:r.status,headers:h});}};}
