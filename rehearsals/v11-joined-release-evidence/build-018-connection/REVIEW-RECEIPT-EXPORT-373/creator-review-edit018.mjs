import {submissionFixture,submissionCsp} from './submission-approved018.mjs';
// Reuse the approved submission/review markup, CSS, dialogs, routes and controls.
// No fictional role selector in the isolated connected variant.
export function mountCreatorReview(){
 const $=id=>document.getElementById(id), make=(tag,text='',cls)=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e;};
 const session=()=>{try{const s=JSON.parse(sessionStorage.getItem('sb-v11-build018-tab-session-v1')||'null');return typeof s?.token==='string'&&s.token.length<=8185&&/^[\w-]+\.[\w-]+\.[\w-]+$/.test(s.token)&&Number.isFinite(s.until)&&s.until>Date.now()?s:null;}catch{return null;}};
 const status=t=>{$('status').textContent=t;}, uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
 const route=()=>location.hash==='#review'?'review':'submit';
 const btn=(label,fn,cls)=>{const b=make('button',label,cls);b.type='button';b.onclick=fn;return b;};
 let data=null,identity=null,request,sequence=0,timer,busy=false,selected=null,pending=null,filter='Active',q='';
 const same=s=>{const a=session();return !document.hidden&&s&&a?.token===s.token&&a.until===s.until;};
 const isRow=r=>r&&uuid.test(r.id)&&uuid.test(r.channelId)&&['Pending','Approved','Declined','Published'].includes(r.status)&&typeof r.archived==='boolean'&&Number.isSafeInteger(r.revision)&&r.revision>=0&&[null,'creator','reviewer'].includes(r.role)&&['title','channelTitle','videoTitle','genre','rating','description','note','reviewNote'].every(k=>typeof r[k]==='string')&&typeof r.kids==='boolean';
 const choices=rows=>Array.isArray(rows)&&rows.length<=200&&rows.every(x=>uuid.test(x?.id)&&typeof x.title==='string');
 function valid(d){return d?.ok===true&&choices(d.channels)&&choices(d.videos)&&choices(d.reviewChannels)&&d.reviewChannels.every(c=>['creator','reviewer'].includes(c.role))&&['mine','review'].every(k=>Array.isArray(d[k])&&d[k].length<=200&&d[k].every(isRow))&&d.review.every(r=>d.reviewChannels.some(c=>c.id===r.channelId&&c.role===r.role))&&choices(d.published)&&d.published.every(r=>d.reviewChannels.some(c=>c.id===r.channelId));}
 function closeDialogs(){for(const id of ['submitDialog','reviewDialog','publishDialog'])if($(id).open)$(id).close();selected=null;$('details').replaceChildren();$('reviewActions').replaceChildren();$('reviewNote').value='';$('publishText').textContent='';$('submitForm').reset();for(const id of ['channel','video'])$(id).replaceChildren();}
 function clear(msg='Check the current account to load submissions.'){
  sequence++;request?.abort();clearTimeout(timer);busy=false;data=identity=pending=null;filter='Active';q='';closeDialogs();$('page').replaceChildren();status(msg);$('refreshReview').disabled=false;
 }
 async function call(v,s){
  const op=++sequence;request?.abort();request=new AbortController();busy=true;$('refreshReview').disabled=true;
  try{
   const response=await fetch('/v11/api/creator-review',{method:'POST',headers:{authorization:'Bearer '+s.token,'content-type':'application/json'},body:JSON.stringify(v),credentials:'same-origin',redirect:'error',cache:'no-store',signal:AbortSignal.any([request.signal,AbortSignal.timeout(15000)])});
   if(op!==sequence)return null;if(!same(s)){clear();return null;}
   if([401,403,404].includes(response.status)){clear('Access could not be confirmed. Check your account and reopen the queue.');return null;}
   if(response.status===409){pending=null;status('This request conflicts with saved state. Refresh the queue before retrying.');return null;}
   if(!response.ok)throw Error('unconfirmed');const result=await response.json();
   if(op!==sequence)return null;if(!same(s)){clear();return null;}if(result?.ok!==true)throw Error('unconfirmed');return result;
  }catch{if(op===sequence)status('Request not confirmed. Refresh or retry the same request; do not submit a duplicate.');return null;}
  finally{if(op===sequence){busy=false;$('refreshReview').disabled=false;}}
 }
 async function refresh(){
  if(busy)return;const s=session();if(!same(s)){clear('Sign in through Library, then check your submissions.');return;}
  if(identity&&!same(identity))clear();
  identity=s;closeDialogs();data=null;$('page').replaceChildren();clearTimeout(timer);
  timer=setTimeout(()=>clear('Session needs rechecking.'),Math.max(0,Math.min(s.until-Date.now(),60000)));
  status('Checking scoped submissions…');const d=await call({action:'overview'},s);
  if(!d)return;if(!valid(d)){clear('Could not verify the queue response.');return;}data=d;render();status('Current saved submissions loaded.');
 }
 function select(id,rows){const el=$(id);el.replaceChildren();const blank=make('option','Choose…');blank.value='';el.append(blank);for(const r of rows){const o=make('option',r.title);o.value=r.id;el.append(o);}el.value='';}
 function cards(host,rows,review){const box=make('div','','cards');host.append(box);if(!rows.length)box.append(make('p',review?'No submissions in this view.':'You haven’t submitted a video yet.'));
  for(const r of rows){const a=make('article');a.append(make('span',r.archived?'Archived · '+r.status:r.status,'pill'),make('h3',r.title),make('p',r.channelTitle,'sub'));if(review)a.append(btn('Open review',()=>openReview(r)));else if(r.reviewNote)a.append(make('p','Reviewer feedback: '+r.reviewNote));box.append(a);}}
 const fold=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 function render(){
  const review=route()==='review',host=$('page');host.replaceChildren();$('submitNav').setAttribute('aria-current',review?'false':'page');$('reviewNav').setAttribute('aria-current',review?'page':'false');if(!data)return;
  const sec=make('section');host.append(sec);sec.append(make('h2',review?'Creator Review Queue':'Submit Video'));
  if(!review){
   sec.append(make('p','Choose a creator that accepts submissions. Track your own requests here.'));
   const add=btn('New submission',()=>{if(!same(identity)||busy)return clear();$('submitForm').reset();select('channel',data.channels);select('video',data.videos);$('submitDialog').showModal();},'primary');add.disabled=!data.channels.length||!data.videos.length;sec.append(add,make('h3','My submissions'));cards(sec,data.mine,false);return;
  }
  if(!data.reviewChannels.length){sec.append(make('p','This queue is available only to its creator and invited reviewers.','notice'));return;}
  sec.append(make('p',data.reviewChannels.map(c=>c.title+' · '+(c.role==='creator'?'creator':'delegated reviewer')).join(' / '),'notice'),make('p','Approval does not publish. Only the creator can explicitly publish an approved submission to the isolated catalogue.'));
  const f=make('select'),label=make('label','Show submissions'),field=make('label','Find by video title'),search=make('input'),count=make('p'),rows=make('div');
  for(const name of ['Active','Archived','All']){const o=make('option',name);o.value=name;f.append(o);}f.value=filter;label.append(f);search.type='search';search.maxLength=100;search.value=q;field.append(search);
  const reset=btn('Clear filters',()=>{filter='Active';q='';f.value=filter;search.value='';draw();});const draw=()=>{const words=fold(q).split(/\s+/).filter(Boolean),visible=data.review.filter(r=>(filter==='All'||(filter==='Archived'?r.archived:!r.archived))&&words.every(w=>fold(r.title).includes(w)));count.textContent=visible.length+' of '+data.review.length+' submissions shown';rows.replaceChildren();cards(rows,visible,true);};
  f.onchange=()=>{filter=f.value;draw();};search.oninput=()=>{q=search.value.slice(0,100);draw();};count.setAttribute('role','status');sec.append(label,field,reset,count,rows);draw();
  const pub=make('section');pub.append(make('h3','Published in the isolated test catalogue'));if(!data.published.length)pub.append(make('p','Nothing published.'));for(const r of data.published)pub.append(make('p',r.title));host.append(pub);
 }
 function openReview(r){
  if(!same(identity)||busy)return clear();selected=r;$('details').replaceChildren(make('h3',r.title));for(const [k,v] of [['Video',r.videoTitle],['Channel',r.channelTitle],['Status',r.status],['Genre',r.genre],['Age rating',r.rating],['Suitable for children',r.kids?'Yes':'No'],['Description',r.description],['Submitter note',r.note]])if(v)$('details').append(make('p',k+': '+v));
  $('reviewNote').value=r.reviewNote;const a=$('reviewActions');a.replaceChildren();
  if(!r.archived&&r.status==='Pending')a.append(btn('Approve only',()=>change('approve'),'primary'),btn('Decline',()=>change('decline'),'danger'));
  if(!r.archived&&r.status==='Approved'&&r.role==='creator')a.append(btn('Publish to '+r.channelTitle,()=>{$('publishText').textContent=r.title+' will be published only in the isolated test catalogue.';$('publishDialog').showModal();},'primary'));
  if(!r.archived)a.append(btn('Archive from queue',()=>change('archive')));
  $('reviewDialog').showModal();
 }
 async function write(input,confirmed){
  if(busy||!same(identity))return clear();const signature=JSON.stringify(input);
  if(pending&&pending.signature!==signature){status('An earlier request is unconfirmed. Refresh, check its saved state, then retry.');return;}
  pending=pending||{signature,requestId:crypto.randomUUID()};const result=await call({...input,requestId:pending.requestId},identity);
  if(!result)return;if(!isRow(result.submission)){clear('Could not confirm saved result. Reopen the queue.');return;}pending=null;await refresh();if(data)status(confirmed);
 }
 function change(action){if(!selected||!same(identity)||busy)return;return write({action,submissionId:selected.id,expectedRevision:selected.revision,note:$('reviewNote').value.trim()},action==='approve'?'Approved. Not published.':action==='archive'?'Archived. Existing publication unchanged.':action==='publish'?'Published in the isolated test catalogue.':'Declined.');}
 $('confirmPublish').onclick=()=>change('publish');
 $('submitForm').onsubmit=e=>{e.preventDefault();const channelId=$('channel').value,videoId=$('video').value;if(!uuid.test(channelId)||!uuid.test(videoId)||!$('rights').checked||!$('title').value.trim()){status('Choose an eligible channel and video, add a title and confirm permission.');return;}
  return write({action:'submit',channelId,videoId,rights:true,metadata:{title:$('title').value.trim(),genre:$('genre').value.trim(),rating:$('rating').value,kids:$('kids').value==='Yes',description:$('description').value.trim(),note:$('note').value.trim()}},'Sent for review. Not published.');
 };
 $('refreshReview').onclick=()=>{pending=null;return refresh();};
 document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());
 if(!location.hash&&location.pathname.includes('11.002.002'))history.replaceState(null,'','#review');
 window.addEventListener('hashchange',()=>{clear();void refresh();});
 window.addEventListener('pagehide',()=>clear());window.addEventListener('pageshow',e=>{if(e.persisted)clear();});document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
 void refresh();
}
const script='('+mountCreatorReview.toString()+')();';
function once(text,needle,replacement){if(text.split(needle).length!==2)throw Error('Approved review anchor moved: '+needle.slice(0,40));return text.replace(needle,()=>replacement);}
const a='<div class="bar"><label for="role">Test as</label><select id="role"><option value="member">Morgan · member</option><option value="other">Robin · another member</option><option value="north">Northlight · creator</option><option value="delegate">Alex · Northlight reviewer</option><option value="harbour">Harbour · creator</option></select><small>Fictional accounts and media. Resets on refresh. No services connected.</small></div>';
const top='<div class="bar"><button type="button" id="refreshReview">Refresh my submissions</button><a class="tab" href="stream-bandit-library-v11.0.001-build-018-test.html">Library / Account</a><small>Isolated local candidate. No live publishing.</small></div>';
let html=once(submissionFixture,a,top);
html=once(html,'Stream Bandit · V11 offline rehearsal','Stream Bandit · V11 isolated review');
html=once(html,'Existing demo video','Existing owned video');
html=once(html,'<select id="channel" required><option value="">Choose a channel</option><option value="n">Northlight Cinema</option><option value="h">Harbour Films</option><option value="c" disabled>Hilltop Studio · submissions closed</option></select>','<select id="channel" required><option value="">Choose a channel</option></select>');
html=once(html,'<select id="video" required><option value="">Choose a video</option><option value="shore">Morning Shore</option><option value="trail">Woodland Trail</option></select>','<select id="video" required><option value="">Choose an owned video</option></select>');
html=once(html,'<label>Trailer <select id="trailer"><option value="">None</option><option>Teaser clip</option></select></label>','');
html=once(html,'<label>Poster <select id="poster"><option>None</option><option>Sample poster</option></select></label>','');
if((html.match(/<script>/g)||[]).length!==1||(html.match(/<\/script>/g)||[]).length!==1)throw Error('Review script changed');
export const isolatedReviewHtml=html.replace(/<script>[\s\S]*?<\/script>/,()=>'<script>'+script+'</script>');
export const isolatedReviewScript=script;
export const isolatedReviewCsp=submissionCsp.replace(/'sha256-[^']+'/,"'sha256-/MB8M6Zp2LNV8xW+U+SCrM/WnZ63cD9Igc8CZ0l4rbU='").replace("connect-src 'none'","connect-src 'self'");

export function ownReviewReceiptExport(r){
 const keyset='archived,channelTitle,decidedAt,id,reviewNote,revision,siteTitle,status,videoTitle';
 const label=x=>typeof x==='string'&&x.trim().length>0&&x.length<=240&&!/[\u0000-\u001f\u007f]/.test(x);
 if(!r||typeof r!=='object'||Array.isArray(r)||Object.keys(r).sort().join(',')!==keyset||typeof r.id!=='string'||!/^([0-9a-f]{8})(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(r.id)||!Number.isSafeInteger(r.revision)||r.revision<1||!['Pending','Withdrawn','Approved','Declined'].includes(r.status)||typeof r.archived!=='boolean'||r.archived&&r.status==='Pending'||![r.siteTitle,r.channelTitle,r.videoTitle].every(label)||typeof r.reviewNote!=='string'||r.reviewNote.length>300)return null;
 const decided=['Approved','Declined'].includes(r.status);
 if(decided?(r.revision<2||typeof r.decidedAt!=='string'||!Number.isFinite(Date.parse(r.decidedAt))):(r.decidedAt!==null||r.reviewNote!==''))return null;
 return {format:'stream-bandit-private-website-review-receipt',version:1,private:true,receiptId:r.id,revision:r.revision,website:r.siteTitle,channel:r.channelTitle,video:r.videoTitle,status:r.status,archived:r.archived,reviewNote:r.reviewNote,decidedAt:r.decidedAt,published:false};
}
const originalPrivateReviewScript=isolatedReviewScript
 .replace('Choose a creator that accepts submissions. Track your own requests here.','Test your own existing private video draft against one of your own channels. No other creator is contacted.')
 .replace('Approval does not publish. Only the creator can explicitly publish an approved submission to the isolated catalogue.','This is your private review queue. Approve, decline or archive a test submission; publication is disabled.')
 .replace("if(!r.archived&&r.status==='Approved'&&r.role==='creator')a.append(btn('Publish to '+r.channelTitle,()=>{$('publishText').textContent=r.title+' will be published only in the isolated test catalogue.';$('publishDialog').showModal();},'primary'));","")
 .replace("const pub=make('section');pub.append(make('h3','Published in the isolated test catalogue'));if(!data.published.length)pub.append(make('p','Nothing published.'));for(const r of data.published)pub.append(make('p',r.title));host.append(pub);","")
 .replace("$('confirmPublish').onclick=()=>change('publish');","$('confirmPublish').disabled=true;")
 .replace("let data=null,identity=null,request,sequence=0,timer,busy=false,selected=null,pending=null,filter='Active',q='';","let data=null,identity=null,request,sequence=0,timer,busy=false,selected=null,pending=null,filter='Active',q='',destinationDialog=null;")
 .replace("function closeDialogs(){for(const id","function closeDialogs(){if(destinationDialog){if(destinationDialog.open)destinationDialog.close();destinationDialog.remove();destinationDialog=null;}for(const id")
 .replace("  const f=make('select'),label=make('label','Show submissions')","  if(data.reviewChannels.some(c=>c.role==='creator'))sec.append(btn('Submission settings',openDestination),btn('Website destination',openSiteDestination));\n  const f=make('select'),label=make('label','Show submissions')")
 .replace(" function openReview(r){",String.raw` function openDestination(){
  if(!same(identity)||busy)return;
  if(destinationDialog){destinationDialog.remove();destinationDialog=null;}
  const dlg=make('dialog');destinationDialog=dlg;dlg.className='v11-destination-settings';dlg.setAttribute('aria-labelledby','destinationTitle');
  const heading=make('h2','Submission settings');heading.id='destinationTitle';
  const detail=make('p','Prepare acceptance of private video submissions for one named channel. Member intake and reviewer access stay locked until separately connected.');
  const label=make('label','Your channel'),picker=make('select');label.append(picker);const blank=make('option','Choose a channel');blank.value='';picker.append(blank);
  for(const c of data.reviewChannels.filter(c=>c.role==='creator')){const opt=make('option',c.title);opt.value=c.id;picker.append(opt);}
  const field=make('label'),box=make('input');box.type='checkbox';box.disabled=true;field.append(box,make('span',' Accept private submission requests after activation'));
  const note=make('p','Choose a channel to load its draft.');note.setAttribute('role','status');let current=null;
  const actions=make('div','','actions'),save=btn('Save draft',saveDraft,'primary'),done=btn('Done',()=>{dlg.close();dlg.remove();if(destinationDialog===dlg)destinationDialog=null;});save.disabled=true;actions.append(save,done);
  dlg.append(heading,detail,label,field,note,actions);document.body.append(dlg);
  const still=()=>destinationDialog===dlg&&dlg.open&&same(identity);
  const validDraft=(d,id)=>d?.ok===true&&d.channelId===id&&typeof d.channelTitle==='string'&&d.channelTitle.length>0&&d.channelTitle.length<=240&&Number.isSafeInteger(d.revision)&&d.revision>=0&&typeof d.acceptIntent==='boolean'&&d.intakeEnabled===false;
  function show(d){current=d;box.checked=d.acceptIntent;box.disabled=false;save.disabled=false;note.textContent=d.channelTitle+' · '+(d.acceptIntent?'Ready to request private intake':'Private intake closed')+' · saved draft only. Actual submissions remain locked.';}
  async function loadDraft(){current=null;box.disabled=save.disabled=true;const id=picker.value;if(!uuid.test(id)){note.textContent='Choose a channel to load its draft.';return;}picker.disabled=true;note.textContent='Checking the selected channel…';const d=await call({action:'destination-read',channelId:id},identity);if(!still())return;picker.disabled=false;if(!validDraft(d,id)){note.textContent='Draft could not be verified. Choose the channel again.';return;}show(d);}
  async function saveDraft(){if(!still()||busy||!current||current.channelId!==picker.value)return;const id=picker.value,wanted=box.checked,expected=current.revision;picker.disabled=box.disabled=save.disabled=true;note.textContent='Saving private draft…';
   const d=await call({action:'destination-save',channelId:id,expectedRevision:expected,acceptIntent:wanted},identity);if(!still())return;
   const read=validDraft(d,id)&&d.acceptIntent===wanted?await call({action:'destination-read',channelId:id},identity):null;if(!still())return;
   picker.disabled=false;if(!validDraft(read,id)||read.acceptIntent!==wanted||d.revision!==read.revision){current=null;note.textContent='Save not confirmed. Select this channel again to check its saved draft.';return;}show(read);note.textContent+=' Saved and rechecked.';
  }
  picker.onchange=()=>void loadDraft();dlg.addEventListener('cancel',()=>{dlg.remove();if(destinationDialog===dlg)destinationDialog=null;});dlg.showModal();
 }
 function openSiteDestination(){
  if(!same(identity)||busy)return;
  if(destinationDialog){destinationDialog.remove();destinationDialog=null;}
  const dlg=make('dialog');destinationDialog=dlg;dlg.className='v11-destination-settings';dlg.setAttribute('aria-labelledby','siteDestinationTitle');
  const heading=make('h2','Website submission destination');heading.id='siteDestinationTitle';
  const detail=make('p','Choose a specific channel and saved website for future private submissions. Merely displaying a channel on a website does not accept submissions. Actual intake and access remain locked.');
  const channelLabel=make('label','Your channel'),channelPicker=make('select');channelLabel.append(channelPicker);
  const siteLabel=make('label','Your saved website'),sitePicker=make('select');siteLabel.append(sitePicker);sitePicker.disabled=true;
  const populate=(select,rows,placeholder)=>{select.replaceChildren();const blank=make('option',placeholder);blank.value='';select.append(blank);for(const row of rows){const opt=make('option',row.title);opt.value=row.id;select.append(opt);}select.value='';};
  populate(channelPicker,data.reviewChannels.filter(c=>c.role==='creator'),'Choose a channel');populate(sitePicker,[],'Choose a website');
  const field=make('label'),box=make('input');box.type='checkbox';box.disabled=true;field.append(box,make('span',' Prepare this website as a private submission destination'));
  const note=make('p','Choose a channel to find your saved websites.');note.setAttribute('role','status');let current=null;
  const actions=make('div','','actions'),save=btn('Save website draft',saveDraft,'primary'),done=btn('Done',()=>{dlg.close();dlg.remove();if(destinationDialog===dlg)destinationDialog=null;}),check=btn('Check membership readiness',checkReadiness);save.disabled=check.disabled=true;actions.append(save,check,done);
  const readiness=make('p','Membership readiness is separate from the draft binding.');readiness.setAttribute('role','status');
  dlg.append(heading,detail,channelLabel,siteLabel,field,note,readiness,actions);document.body.append(dlg);
  const still=()=>destinationDialog===dlg&&dlg.open&&same(identity);
  const common=(d,channel)=>d?.ok===true&&d.channelId===channel&&typeof d.channelIntent==='boolean'&&d.intakeEnabled===false;
  const validDraft=(d,channel,site)=>common(d,channel)&&d.siteId===site&&typeof d.siteTitle==='string'&&d.siteTitle.length>0&&Number.isSafeInteger(d.revision)&&d.revision>=0&&typeof d.bindIntent==='boolean';
  function lock(){current=null;box.checked=false;box.disabled=save.disabled=check.disabled=true;readiness.textContent='Membership readiness is separate from the draft binding.';}
  async function loadSites(){lock();populate(sitePicker,[],'Choose a website');sitePicker.disabled=true;const channel=channelPicker.value;if(!uuid.test(channel))return;channelPicker.disabled=true;note.textContent='Loading your saved websites…';const d=await call({action:'site-destination-list',channelId:channel},identity);if(!still())return;channelPicker.disabled=false;if(!common(d,channel)||!choices(d.sites)){note.textContent='Could not verify your saved websites. Choose the channel again.';return;}populate(sitePicker,d.sites,'Choose a website');sitePicker.disabled=!d.sites.length;note.textContent=d.sites.length?'Choose the exact saved website.':'No saved website yet. Create and save a site in Creator Studio first.';}
  function show(d){current=d;box.checked=d.bindIntent;box.disabled=false;save.disabled=check.disabled=false;readiness.textContent='Check membership readiness for this exact website.';note.textContent=d.siteTitle+' · '+(d.bindIntent?'Website destination prepared':'Website destination closed')+' · '+(d.channelIntent?'Channel intent prepared':'Channel intent closed')+'. Draft only; actual intake remains locked.';}
  async function loadSite(){lock();const channel=channelPicker.value,site=sitePicker.value;if(!uuid.test(channel)||!uuid.test(site))return;channelPicker.disabled=sitePicker.disabled=true;note.textContent='Checking the exact website…';const d=await call({action:'site-destination-read',channelId:channel,siteId:site},identity);if(!still())return;channelPicker.disabled=sitePicker.disabled=false;if(!validDraft(d,channel,site)){note.textContent='Could not verify the saved destination. Choose the website again.';return;}show(d);}
  async function saveDraft(){if(!still()||busy||!current||current.channelId!==channelPicker.value||current.siteId!==sitePicker.value)return;const channel=current.channelId,site=current.siteId,wanted=box.checked,expected=current.revision;channelPicker.disabled=sitePicker.disabled=box.disabled=save.disabled=check.disabled=true;note.textContent='Saving exact website destination…';
   const d=await call({action:'site-destination-save',channelId:channel,siteId:site,expectedRevision:expected,bindIntent:wanted},identity);if(!still())return;
   const read=validDraft(d,channel,site)&&d.bindIntent===wanted?await call({action:'site-destination-read',channelId:channel,siteId:site},identity):null;if(!still())return;
   channelPicker.disabled=sitePicker.disabled=false;if(!validDraft(read,channel,site)||read.bindIntent!==wanted||d.revision!==read.revision){current=null;note.textContent='Save not confirmed. Choose the website again to check its saved draft.';return;}show(read);note.textContent+=' Saved and rechecked.';
  }
  async function checkReadiness(){
   if(!still()||busy||!current||current.siteId!==sitePicker.value||current.channelId!==channelPicker.value)return;
   const channel=current.channelId,site=current.siteId;channelPicker.disabled=sitePicker.disabled=box.disabled=save.disabled=check.disabled=true;readiness.textContent='Checking current saved membership drafts…';
   const d=await call({action:'site-destination-readiness',channelId:channel,siteId:site},identity);if(!still())return;
   channelPicker.disabled=sitePicker.disabled=box.disabled=save.disabled=check.disabled=false;
   const c=d?.draftCounts,fields=['totalDraftMembers','activeDraftMembers','pendingDraftMembers','suspendedDraftMembers','activeDraftWithActiveAccount','activeDraftWithSubmissionFlag'];
   if(d?.ok!==true||d.channelId!==channel||d.siteId!==site||d.memberIntakeEnabled!==false||d.reviewerAccessEnabled!==false||!c||fields.some(k=>!Number.isSafeInteger(c[k])||c[k]<0)||c.totalDraftMembers!==c.activeDraftMembers+c.pendingDraftMembers+c.suspendedDraftMembers||c.activeDraftWithSubmissionFlag>c.activeDraftWithActiveAccount||c.activeDraftWithActiveAccount>c.activeDraftMembers){readiness.textContent='Could not confirm membership readiness. Retry.';return;}
   readiness.textContent=c.totalDraftMembers+' saved member drafts · '+c.activeDraftMembers+' active · '+c.pendingDraftMembers+' pending · '+c.suspendedDraftMembers+' suspended. '+c.activeDraftWithActiveAccount+' active drafts with an active account; '+c.activeDraftWithSubmissionFlag+' also have the account submission flag. Draft counts only. Member intake and reviewer access are locked.';
  }
  channelPicker.onchange=()=>void loadSites();sitePicker.onchange=()=>void loadSite();dlg.addEventListener('cancel',()=>{dlg.remove();if(destinationDialog===dlg)destinationDialog=null;});dlg.showModal();
 }
 function openReview(r){`)
 .replace("cards(sec,data.mine,false);return;","cards(sec,data.mine,false);mountOwnSiteReceipts(host);return;")
 .replace("sec.append(label,field,reset,count,rows);draw();","sec.append(label,field,reset,count,rows);draw();mountOwnSiteReceipts(host);")
 .replace(" function openReview(r){",String.raw` function mountOwnSiteReceipts(host){
  const panel=make('section');host.append(panel);panel.append(make('h3','Own website review receipts'),make('p','Send an owned private upload to your own prepared website and channel. Other members, other creators, delegated review and publication remain locked.'));
  const list=make('div','','cards'),message=make('p');message.setAttribute('role','status');
  let records=null;const load=btn('Load website review receipts',read),add=btn('New website review',open,'primary');add.disabled=!data?.channels.length||!data?.videos.length;
  const filterLabel=make('label','Show website receipts'),view=make('select'),findLabel=make('label','Find website receipts'),find=make('input');find.type='search';find.maxLength=100;for(const name of ['Active','Archived','All']){const opt=make('option',name);opt.value=name;view.append(opt);}view.value='Active';filterLabel.append(view);findLabel.append(find);view.onchange=draw;find.oninput=draw;
  panel.append(load,add,filterLabel,findLabel,message,list);
  const attached=()=>panel.isConnected&&same(identity);
  const receipt=r=>r&&uuid.test(r.id)&&['Pending','Withdrawn','Approved','Declined'].includes(r.status)&&(r.archived===undefined||typeof r.archived==='boolean'&&(!r.archived||r.status!=='Pending'))&&Number.isSafeInteger(r.revision)&&r.revision>0&&['channelTitle','siteTitle','videoTitle'].every(k=>typeof r[k]==='string'&&r[k].length>0&&r[k].length<=240);
  function close(dlg){if(dlg.open)dlg.close();dlg.remove();if(destinationDialog===dlg)destinationDialog=null;}
  function dialog(title){if(destinationDialog)close(destinationDialog);const d=make('dialog');d.className='v11-destination-settings';destinationDialog=d;const h=make('h2',title);h.id='ownReviewTitle';d.setAttribute('aria-labelledby',h.id);d.append(h);document.body.append(d);d.addEventListener('cancel',()=>close(d));return d;}
  async function read(){if(!attached()||busy)return;records=null;list.replaceChildren();message.textContent='Loading saved website review receipts…';const r=await call({action:'own-site-review-list'},identity);if(!attached())return;if(r?.memberIntakeEnabled!==false||!Array.isArray(r.receipts)||r.receipts.length>50||!r.receipts.every(receipt)){message.textContent='Could not verify website review receipts. Retry.';return;}records=r.receipts;draw();}
  function draw(){if(!records||!attached())return;const words=fold(find.value).split(/\s+/).filter(Boolean),visible=records.filter(r=>(view.value==='All'||(view.value==='Archived'?r.archived===true:r.archived!==true))&&words.every(w=>fold(r.videoTitle+' '+r.siteTitle+' '+r.channelTitle).includes(w)));
   list.replaceChildren();message.textContent=visible.length+' of '+records.length+' saved private receipts · '+records.filter(r=>r.archived===true).length+' archived. Archives retain the history.';if(!visible.length)list.append(make('p','No website review receipts in this view.'));
   for(const row of visible){const card=make('article');card.append(make('span',(row.archived?'Archived · ':'')+row.status,'pill'),make('h3',row.videoTitle),make('p',row.siteTitle+' · '+row.channelTitle),make('p','Owner-only receipt. No new playback or publication granted.'));if(row.reviewNote)card.append(make('p','Review note: '+row.reviewNote));if(['Approved','Declined'].includes(row.status))card.append(make('p','Private decision recorded. Not published.'));if(row.status==='Pending'){card.append(btn('Withdraw receipt',()=>withdraw(row)));if(route()==='review')card.append(btn('Review website receipt',()=>openDecision(row),'primary'));}else if(typeof row.archived==='boolean'){card.append(btn(row.archived?'Restore receipt':'Archive receipt',()=>archive(row)));if(row.archived){const later=btn('Permanently remove receipt',()=>{});later.disabled=true;later.title='Permanent removal connection pending';card.append(later,make('p','Permanent removal is not connected yet.'));}}if(reviewExport(row)){const download=btn('Download private receipt',()=>downloadOwnReceipt(row,download));card.append(download);}list.append(card);}
  }
  const reviewExport=`+ownReviewReceiptExport.toString()+String.raw`;
  async function downloadOwnReceipt(row,button){
   if(!attached()||busy||!button.isConnected)return;const a=identity,p=reviewExport(row);if(!p)return;
   button.disabled=true;message.textContent='Checking the current saved receipt…';
   const still=()=>attached()&&identity===a&&button.isConnected&&list.isConnected;
   try{
    const r=await call({action:'own-site-review-list'},a);if(!still())return;
    if(r?.ok!==true||r.memberIntakeEnabled!==false||!Array.isArray(r.receipts)||r.receipts.length>50){message.textContent='The receipt could not be verified. Nothing was downloaded.';return;}
    const found=r.receipts.filter(x=>x?.id===row.id),fresh=found.length===1?reviewExport(found[0]):null;
    if(!fresh||JSON.stringify(fresh)!==JSON.stringify(p)){message.textContent='The receipt changed or is unavailable. Reload before downloading.';return;}
    const url=URL.createObjectURL(new Blob([JSON.stringify(fresh,null,2)+'\n'],{type:'application/json;charset=utf-8'})),link=make('a');link.href=url;link.download='stream-bandit-private-review-receipt.json';link.hidden=true;document.body.append(link);
    try{link.click();}finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}message.textContent='Private review receipt downloaded. Keep this record private.';
   }catch{if(still())message.textContent='The receipt could not be verified. Nothing was downloaded.';}finally{if(still())button.disabled=false;}
  }
  function archive(row){if(!attached()||busy||row.status==='Pending'||typeof row.archived!=='boolean')return;const restoring=row.archived,dlg=dialog(restoring?'Restore website review receipt':'Archive website review receipt'),requestId=crypto.randomUUID(),actions=make('div','','actions'),note=make('p',(restoring?'Restore ':'Archive ')+row.videoTitle+' · '+row.siteTitle+' · '+row.channelTitle+'? The saved status, review note, source and video will not change.');const yes=btn(restoring?'Confirm restore':'Confirm archive',async()=>{if(!attached()||busy||destinationDialog!==dlg)return;yes.disabled=true;const r=await call({action:restoring?'own-site-review-restore':'own-site-review-archive',receiptId:row.id,expectedRevision:row.revision,requestId,confirm:true},identity);if(!attached()||destinationDialog!==dlg)return;if(!receipt(r?.receipt)||r.memberIntakeEnabled!==false||r.receipt.id!==row.id||r.receipt.status!==row.status||r.receipt.archived===restoring){yes.disabled=false;note.textContent='Change not confirmed. Retry this exact request or close and reload.';return;}close(dlg);view.value=restoring?'Active':'Archived';await read();},'primary'),done=btn('Cancel',()=>close(dlg));actions.append(yes,done);dlg.append(note,actions);dlg.showModal();}
  async function openDecision(row){if(!attached()||busy)return;const dlg=dialog('Review own website receipt'),summary=make('p',row.videoTitle+' · '+row.siteTitle+' · '+row.channelTitle),detail=make('p','Checking current destination and stored source…'),field=make('label','Private review note (optional)'),note=make('textarea'),actions=make('div','','actions');note.maxLength=300;field.append(note);detail.setAttribute('role','status');
   let current=null,attempt=null;const approve=btn('Approve only',()=>decide('approve'),'primary'),decline=btn('Decline privately',()=>decide('decline'),'danger'),done=btn('Cancel',()=>close(dlg));approve.disabled=decline.disabled=note.disabled=true;actions.append(approve,decline,done);dlg.append(summary,make('p','A review decision records private metadata only. It does not publish, give anyone access or start playback.'),detail,field,actions);dlg.showModal();
   const still=()=>destinationDialog===dlg&&dlg.open&&attached();
   const d=await call({action:'own-site-review-decision-check',receiptId:row.id},identity);if(!still())return;
   const messages={ready:'Current saved source metadata and prepared destination match. This is not provider playback or rights verification.', 'source-unavailable':'Current private source is unavailable. Approval locked; you may decline or withdraw.', 'source-changed':'Stored source changed. Approval locked; submit a fresh named receipt.', 'destination-changed':'Prepared destination changed or closed. Approval locked; prepare and submit a fresh named receipt.'};
   if(d?.memberIntakeEnabled!==false||d.publicAccessEnabled!==false||!receipt(d.receipt)||d.receipt.id!==row.id||d.receipt.revision!==row.revision||d.receipt.status!=='Pending'||!Object.hasOwn(messages,d.readiness)){detail.textContent='Decision readiness could not be verified. Close and load saved receipts again.';return;}
   current=d;detail.textContent=messages[d.readiness];approve.disabled=d.readiness!=='ready';decline.disabled=note.disabled=false;
   async function decide(action){if(!still()||busy||!current||action==='approve'&&current.readiness!=='ready')return;
    if(!attempt)attempt={action,requestId:crypto.randomUUID(),note:note.value.trim()};if(attempt.action!==action)return;approve.disabled=decline.disabled=note.disabled=true;detail.textContent='Saving private decision…';
    const r=await call({action:'own-site-review-'+action,receiptId:row.id,expectedRevision:row.revision,requestId:attempt.requestId,note:attempt.note,confirm:true},identity);if(!still())return;if(!receipt(r?.receipt)||r.receipt.id!==row.id||r.receipt.status!==(action==='approve'?'Approved':'Declined')||r.memberIntakeEnabled!==false||r.publicAccessEnabled!==false){(action==='approve'?approve:decline).disabled=false;detail.textContent='Decision not confirmed. Retry this exact request or close and reload saved receipts.';return;}close(dlg);await read();
   }
  }
  function withdraw(row){if(!attached()||busy)return;const dlg=dialog('Withdraw website review receipt'),requestId=crypto.randomUUID();const note=make('p','Withdraw '+row.videoTitle+' from '+row.siteTitle+' · '+row.channelTitle+'? This keeps the historical receipt and does not remove your uploaded video.'),actions=make('div','','actions'),yes=btn('Confirm withdrawal',async()=>{if(!attached()||busy||destinationDialog!==dlg)return;yes.disabled=true;const r=await call({action:'own-site-review-withdraw',receiptId:row.id,expectedRevision:row.revision,requestId,confirm:true},identity);if(destinationDialog!==dlg||!attached())return;if(!receipt(r?.receipt)||r.receipt.status!=='Withdrawn'||r.memberIntakeEnabled!==false){yes.disabled=false;note.textContent='Withdrawal unconfirmed. Retry the same request or close and check saved receipts.';return;}close(dlg);await read();},'danger'),done=btn('Cancel',()=>close(dlg));actions.append(yes,done);dlg.append(note,actions);dlg.showModal();}
  function open(){if(!attached()||busy)return;const dlg=dialog('New own website review');const note=make('p','Select your channel, its prepared website, and your private video. This does not share or publish the video.'),statusLine=make('p','Choose a channel.'),channel=make('select'),site=make('select'),video=make('select'),check=make('input'),label=make('label');check.type='checkbox';statusLine.setAttribute('role','status');label.append(check,make('span',' I confirm this is my own permitted video and I want to submit it privately to the named website and channel.'));
   const populate=(el,values,hint)=>{el.replaceChildren();const blank=make('option',hint);blank.value='';el.append(blank);for(const x of values){const o=make('option',x.title);o.value=x.id;el.append(o);}el.value='';};
   const field=(text,el)=>{const l=make('label',text);l.append(el);return l;};
   populate(channel,data.channels,'Choose a channel');populate(site,[],'Choose a website');populate(video,data.videos,'Choose a private upload');site.disabled=check.disabled=true;
   let dest=null,requestId=null;const actions=make('div','','actions'),send=btn('Submit privately to my website',submit,'primary'),done=btn('Cancel',()=>close(dlg));send.disabled=true;actions.append(send,done);dlg.append(note,field('Your channel',channel),field('Your saved website',site),field('Your private video',video),label,statusLine,actions);dlg.showModal();
   const still=()=>destinationDialog===dlg&&dlg.open&&attached();
   const ready=()=>{const chosen=data?.videos.find(x=>x.id===video.value);check.disabled=!dest||!chosen;send.disabled=!dest||!chosen||!check.checked;if(dest&&chosen)statusLine.textContent='Named destination: '+dest.siteTitle+' · '+dest.channelTitle+' · '+chosen.title+'.';};
   const reset=()=>{dest=null;check.checked=false;check.disabled=true;send.disabled=true;};
   channel.onchange=async()=>{reset();populate(site,[],'Choose a website');site.disabled=true;if(!uuid.test(channel.value))return;const ch=channel.value;channel.disabled=true;statusLine.textContent='Loading your saved websites…';const r=await call({action:'site-destination-list',channelId:ch},identity);if(!still())return;channel.disabled=false;if(r?.channelId!==ch||r.intakeEnabled!==false||!choices(r.sites)){statusLine.textContent='Could not verify websites. Select the channel again.';return;}populate(site,r.sites,'Choose a website');site.disabled=!r.sites.length;statusLine.textContent='Choose the prepared website.';};
   site.onchange=async()=>{reset();if(!uuid.test(site.value)||!uuid.test(channel.value))return;const ch=channel.value,st=site.value;channel.disabled=site.disabled=true;statusLine.textContent='Checking both prepared destinations…';const c=await call({action:'destination-read',channelId:ch},identity);if(!still())return;const r=await call({action:'site-destination-read',channelId:ch,siteId:st},identity);if(!still())return;channel.disabled=site.disabled=false;if(c?.channelId!==ch||c.acceptIntent!==true||c.intakeEnabled!==false||!Number.isSafeInteger(c.revision)||c.revision<1||r?.siteId!==st||r.channelId!==ch||r.bindIntent!==true||r.channelIntent!==true||r.intakeEnabled!==false||!Number.isSafeInteger(r.revision)||r.revision<1||typeof r.siteTitle!=='string'||typeof c.channelTitle!=='string'){statusLine.textContent='Prepare this exact channel and website in Submission settings and Website destination first.';return;}dest={channelId:ch,siteId:st,channelTitle:c.channelTitle,siteTitle:r.siteTitle,channelRevision:c.revision,siteRevision:r.revision};ready();};
   video.onchange=()=>{check.checked=false;ready();};check.onchange=ready;
   async function submit(){if(!still()||busy||!dest||!check.checked)return;const chosen=data.videos.find(x=>x.id===video.value);if(!chosen)return;requestId=requestId||crypto.randomUUID();channel.disabled=site.disabled=video.disabled=check.disabled=send.disabled=true;statusLine.textContent='Saving your named private receipt…';const r=await call({action:'own-site-review-submit',requestId,...dest,videoId:chosen.id,videoTitle:chosen.title,confirm:true},identity);if(!still())return;if(!receipt(r?.receipt)||r.memberIntakeEnabled!==false||r.receipt.siteTitle!==dest.siteTitle||r.receipt.channelTitle!==dest.channelTitle||r.receipt.videoTitle!==chosen.title){send.disabled=false;statusLine.textContent='Save not confirmed. Retry this exact request or close and load saved receipts.';return;}close(dlg);await read();}
  }
 }
 function openReview(r){`);
export const privateReviewScript=originalPrivateReviewScript
 .replace("q='',destinationDialog=null;","q='',destinationDialog=null,queueStatus='',queueChannel='';")
 .replace("filter='Active';q='';closeDialogs();","filter='Active';q='';queueStatus=queueChannel='';closeDialogs();")
 .replace(/  const f=make\('select'\),label=make\('label','Show submissions'\)[\s\S]*?draw\(\);mountOwnSiteReceipts\(host\);/,String.raw`  const count=make('p'),rows=make('div');count.setAttribute('role','status');
  const draw=()=>{const words=fold(q).split(/\s+/).filter(Boolean),visible=data.review.filter(r=>(filter==='All'||(filter==='Archived'?r.archived:!r.archived))&&(!queueStatus||r.status===queueStatus)&&(!queueChannel||r.channelId===queueChannel)&&words.every(w=>fold(r.title).includes(w)));count.textContent=visible.length+' of '+data.review.length+' submissions shown · '+filter+(queueStatus?' · '+queueStatus:'');rows.replaceChildren();cards(rows,visible,true);};
  const reset=btn('Clear filters',()=>{if(!same(identity)||busy)return;filter='Active';q=queueStatus=queueChannel='';draw();});
  sec.append(btn('Filter submissions',()=>reviewFilter('Filter submissions','Show submissions','Find by video title',{view:filter,query:q,status:queueStatus,channel:queueChannel},['Pending','Approved','Declined','Published'],data.reviewChannels,values=>{filter=values.view;q=values.query;queueStatus=values.status;queueChannel=values.channel;draw();})),reset,count,rows);draw();mountOwnSiteReceipts(host);`)
 .replace(" function mountOwnSiteReceipts(host){",String.raw` function reviewFilter(title,viewLabel,searchLabel,initial,statuses,channels,apply){
  if(!same(identity)||busy||destinationDialog)return;const dlg=make('dialog');destinationDialog=dlg;dlg.className='v11-destination-settings';const heading=make('h2',title);heading.id='reviewFilterTitle';dlg.setAttribute('aria-labelledby',heading.id);
  const field=(name,control)=>{const l=make('label',name);control.setAttribute('aria-label',name);l.append(control);return l;};
  const select=(values,selected)=>{const el=make('select');for(const [id,name] of values){const o=make('option',name);o.value=id;el.append(o);}el.value=values.some(x=>x[0]===selected)?selected:'';return el;};
  const view=select(['Active','Archived','All'].map(x=>[x,x]),initial.view),status=select([['','All statuses'],...statuses.map(x=>[x,x])],initial.status),search=make('input');search.type='search';search.maxLength=100;search.value=initial.query;
  const channel=channels?select([['','All channels'],...channels.map(x=>[x.id,x.title])],initial.channel):null;
  const close=()=>{if(dlg.open)dlg.close();dlg.remove();if(destinationDialog===dlg)destinationDialog=null;};
  const actions=make('div','','actions');actions.append(btn('Apply filters',()=>{if(destinationDialog!==dlg||!dlg.open||!same(identity)||busy)return;const v={view:view.value,query:search.value.slice(0,100),status:status.value,channel:channel?.value||''};close();apply(v);},'primary'),btn('Cancel',close));
  dlg.append(heading,field(viewLabel,view),field(searchLabel,search),field('Review status',status));if(channel)dlg.append(field('Channel',channel));dlg.append(actions);document.body.append(dlg);dlg.addEventListener('cancel',close);dlg.showModal();
 }
 function mountOwnSiteReceipts(host){`)
 .replace(/  const filterLabel=make\('label','Show website receipts'\)[\s\S]*?panel.append\(load,add,filterLabel,findLabel,message,list\);/,String.raw`  let receiptFilter={view:'Active',query:'',status:'',channel:''};
  panel.append(load,add,btn('Filter website receipts',()=>{if(records&&attached())reviewFilter('Filter website receipts','Show website receipts','Find website receipts',receiptFilter,['Pending','Withdrawn','Approved','Declined'],null,v=>{receiptFilter=v;draw();});}),btn('Clear website filters',()=>{if(attached()&&!busy){receiptFilter={view:'Active',query:'',status:'',channel:''};draw();}}),message,list);`)
 .replace("fold(find.value).split(/\\s+/).filter(Boolean),visible=records.filter(r=>(view.value==='All'||(view.value==='Archived'?r.archived===true:r.archived!==true))&&words.every","fold(receiptFilter.query).split(/\\s+/).filter(Boolean),visible=records.filter(r=>(receiptFilter.view==='All'||(receiptFilter.view==='Archived'?r.archived===true:r.archived!==true))&&(!receiptFilter.status||r.status===receiptFilter.status)&&words.every")
 .replace("view.value=restoring?'Active':'Archived';await read();","receiptFilter.view=restoring?'Active':'Archived';await read();");
export const privateReviewHtml=isolatedReviewHtml.replace('<script>'+isolatedReviewScript+'</script>',()=>'<script>'+privateReviewScript+'</script>').replace('Isolated local candidate. No live publishing.','Private account test queue. No publishing or other creator access.').replace('</style>','dialog.v11-destination-settings{width:calc(100vw - 24px);max-width:none;height:calc(100dvh - 24px);max-height:none;background:#fff}dialog.v11-destination-settings::backdrop{background:#142d64}dialog.v11-destination-settings label{display:flex;align-items:center;gap:.7rem;flex-wrap:wrap}dialog.v11-destination-settings .actions{margin-top:2rem}</style>');
export const privateReviewCsp=isolatedReviewCsp.replace(/'sha256-[^']+'/, "'sha256-NnMR6T/N66BNrxRgz464Lw517Dt9HmjTsqH3x2tXfOU='" );
