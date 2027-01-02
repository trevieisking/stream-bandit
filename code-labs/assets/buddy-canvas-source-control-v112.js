/* Code Labs Buddy Canvas V126 - GitHub / Supabase / Code Labs read switch + Packet Builder preview receiver
   Purpose: preview a trusted source copy before a repair pass.
   Safety: read-only by default. Load writes local Code Labs browser state only.
*/
(function(){
'use strict';

var KEY='codeLabsV1State';
var PENDING='codeLabsSourceControlPendingReadV126';
var selected=null;
var lastPendingId='';
var readSequence=0;

function q(s,r){return(r||document).querySelector(s);}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function read(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){return{};}}
function write(s){try{localStorage.setItem(KEY,JSON.stringify(s||{}));return true;}catch(e){return false;}}
function val(sel){var el=q(sel);return el?String(el.value||''):'';}
function setVal(sel,v){var el=q(sel);if(el)el.value=String(v||'');}
function text(sel,v){var el=q(sel);if(el)el.textContent=String(v||'');}
function toast(msg){var t=q('#toast');if(t){t.textContent=msg;t.classList.add('show');setTimeout(function(){t.classList.remove('show');},2400);}else{console.log(msg);}}
function lines(t){var v=String(t||'');return v?v.split(/\r?\n/).length:0;}
function chars(t){return String(t||'').length;}
function basename(path){var p=String(path||'').split(/[?#]/)[0].replace(/^\/+|\/+$/g,'');var a=p.split('/');return a[a.length-1]||p||'';}
function cleanPath(path){return String(path||'').trim().replace(/^https?:\/\/[^/]+\//,'').replace(/^\/+/, '');}
function encodePath(path){return cleanPath(path).split('/').map(function(x){return encodeURIComponent(x);}).join('/');}
function splitRepo(value){var pair=String(value||'').trim().match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);return pair?{owner:pair[1],repo:pair[2]}:null;}
function safePath(value){return !!value&&!/[\\?#%:\x00-\x1f]/.test(value)&&value.split('/').every(function(part){return part&&part!=='.'&&part!=='..';});}
function stateInfo(){
  var s=read(),f=s.file||{},g=f.githubSource||{},p=s.project||{},current=f.path||g.path||f.filename||'';
  var storedRepo=(g.owner&&g.repo&&g.path===current)?g.owner+'/'+g.repo:'';
  var path=String(val('#clSourcePath')||current).trim();
  var repo=val('#clSourceRepo').trim()||p.repo||storedRepo;
  var branch=val('#clSourceBranch').trim()||(storedRepo===repo?g.branch||'':'');
  return{state:s,file:f,github:g,project:p,path:path,repo:repo,branch:branch};
}
function rawUrl(repo,branch,path){
  var r=splitRepo(repo);
  return 'https://raw.githubusercontent.com/'+encodeURIComponent(r.owner)+'/'+encodeURIComponent(r.repo)+'/'+encodeURIComponent(branch)+'/'+encodePath(path);
}
function sourceLooksFull(code,path){code=String(code||'');if(!code.trim())return false;if(/\.html?$/i.test(path||''))return /<!doctype\s+html/i.test(code)||/<html[\s>]/i.test(code);return true;}
function setStatus(msg,kind){var e=q('#clSourceControlStatus');if(e){e.className='badge '+(kind||'warn');e.textContent=msg;}}
function currentCanvasCode(){return val('#loadedCode')||String(((read().file||{}).currentCode)||'');}
function clearPending(){try{localStorage.removeItem(PENDING);}catch(e){}}
function pendingExpired(payload){var t=Date.parse(payload&&payload.created_at||'');return !!(t&&Date.now()-t>10*60*1000);}
function renderCompare(){
  var cur=currentCanvasCode(), code=selected?selected.code:'';
  var out=q('#clSourceCompare');
  if(!out)return;
  if(!selected){out.innerHTML='<b>Compare:</b> no selected source yet.';return;}
  var same=cur===code;
  out.innerHTML='<b>Compare:</b> '+esc(selected.label)+' · '+chars(code)+' chars · '+lines(code)+' lines · canvas '+chars(cur)+' chars · '+lines(cur)+' lines · '+(same?'same as canvas':'different from canvas');
}
function choose(kind,label,code,meta){
  meta=meta||{};
  selected={kind:kind,label:label,code:String(code||''),path:cleanPath(meta.path||stateInfo().path),repo:meta.repo||stateInfo().repo,branch:Object.prototype.hasOwnProperty.call(meta,'branch')?meta.branch:stateInfo().branch,loadedAt:new Date().toISOString(),meta:meta};
  setVal('#clSourcePreview',selected.code);
  text('#clSourceMeta',label+' · '+selected.path+' · '+chars(selected.code)+' chars · '+lines(selected.code)+' lines');
  setStatus(kind+' ready',sourceLooksFull(selected.code,selected.path)?'good':'warn');
  renderCompare();
  toast(label+' loaded into Source Control preview.');
}
function ensureUi(){
  var main=q('.main');
  if(!main||q('#clSourceControlPanel'))return;
  var panel=document.createElement('section');
  panel.id='clSourceControlPanel';
  panel.className='panel';
  panel.style.border='3px solid rgba(65,232,255,.35)';
  panel.innerHTML='\
    <h2>Buddy Canvas Source Control</h2>\
    <p class="muted"><b>Read switch:</b> choose GitHub Read, Supabase Read, or Code Labs Read. The result loads into the preview box below. The main Buddy Canvas source is only changed if you deliberately press Load Into Buddy Canvas Source.</p>\
    <div class="actions" style="align-items:center">\
      <span id="clSourceControlStatus" class="badge warn">Source switch ready</span>\
      <input id="clSourcePath" type="text" placeholder="path or filename" style="min-width:280px;flex:1;border-radius:999px;border:1px solid #ffffff24;padding:10px 12px;background:#0005;color:inherit">\
      <button class="btn ghost" id="clReadGithub" type="button">GitHub Read</button>\
      <button class="btn ghost" id="clReadSupabase" type="button">Supabase Read</button>\
      <button class="btn ghost" id="clReadCodeLabs" type="button">Code Labs Read</button>\
      <button class="btn primary" id="clLoadSourcePreview" type="button">Load Into Buddy Canvas Source</button>\
      <button class="btn ghost" id="clCopySourcePreview" type="button">Copy Preview</button>\
    </div>\
    <p id="clSourceMeta" class="readonlyNote">No source preview yet.</p>\
    <p id="clSourceCompare" class="readonlyNote"><b>Compare:</b> no selected source yet.</p>\
    <textarea id="clSourcePreview" class="bigReport" readonly placeholder="Selected source preview appears here"></textarea>';
  var fields=panel.querySelector('.actions'),pathInput=panel.querySelector('#clSourcePath');
  [['clSourceRepo','GitHub repository (owner/name)'],['clSourceBranch','Source branch or commit']].forEach(function(pair){
    var label=document.createElement('label'),input=document.createElement('input');
    label.textContent=pair[1];input.id=pair[0];input.type='text';input.autocomplete='off';input.spellcheck=false;
    label.appendChild(input);fields.insertBefore(label,pathInput);
  });
  pathInput.setAttribute('aria-label','Repository-relative file path');pathInput.style.minWidth='min(100%, 225px)';
  var after=q('.stickyApply')||q('.hero')||q('.topbar');
  if(after&&after.parentNode)after.parentNode.insertBefore(panel,after.nextSibling);else main.insertBefore(panel,main.firstChild);
  var i=stateInfo();
  setVal('#clSourcePath',i.path);
  setVal('#clSourceRepo',i.repo);
  setVal('#clSourceBranch',i.branch);
  ['#clSourceRepo','#clSourceBranch','#clSourcePath'].forEach(function(sel){q(sel).addEventListener('input',function(){
    readSequence++;selected=null;setVal('#clSourcePreview','');text('#clSourceMeta','Identity changed. Read the file again.');renderCompare();
  });});
  q('#clReadGithub').onclick=readGitHub;
  q('#clReadSupabase').onclick=readSupabase;
  q('#clReadCodeLabs').onclick=readCodeLabs;
  q('#clLoadSourcePreview').onclick=loadSelected;
  q('#clCopySourcePreview').onclick=function(){var code=val('#clSourcePreview');navigator.clipboard.writeText(code).then(function(){toast('Source preview copied.');}).catch(function(){var e=q('#clSourcePreview');if(e){e.focus();e.select();document.execCommand('copy');toast('Source preview selected/copied.');}});};
}
async function readGitHub(){
  try{
    var i=stateInfo();
    if(!splitRepo(i.repo)||!i.branch||!safePath(i.path))throw new Error('Enter the GitHub repository, source ref and exact relative file path.');
    var attempt=++readSequence;selected=null;
    setStatus('Reading GitHub','warn');
    var url=rawUrl(i.repo,i.branch,i.path)+'?v='+Date.now();
    var r=await fetch(url,{cache:'no-store',credentials:'omit',redirect:'error'});
    if(!r.ok)throw new Error('GitHub read failed '+r.status+' for '+i.path);
    var code=await r.text();
    if(attempt!==readSequence)return;
    if(code.length>1000000||code.indexOf('\u0000')!==-1)throw new Error('The file is binary or exceeds the editor limit.');
    choose('github','GitHub Read',code,{path:i.path,repo:i.repo,branch:i.branch,raw:url.replace(/\?v=.*/, '')});
  }catch(err){console.error(err);setStatus('GitHub read failed','bad');toast(err.message||String(err));}
}
function ensureHistoryHelper(){return new Promise(function(resolve){
  if(window.CodeLabsRepairHistory&&window.CodeLabsRepairHistory.currentUser)return resolve(true);
  if(q('script[data-cl-source-history-helper]')){setTimeout(function(){resolve(!!(window.CodeLabsRepairHistory&&window.CodeLabsRepairHistory.currentUser));},800);return;}
  var sc=document.createElement('script');
  sc.src='assets/code-labs-v1-2-history.js?v=source-control-v126';
  sc.setAttribute('data-cl-source-history-helper','yes');
  sc.onload=function(){setTimeout(function(){resolve(!!(window.CodeLabsRepairHistory&&window.CodeLabsRepairHistory.currentUser));},400);};
  sc.onerror=function(){resolve(false);};
  document.head.appendChild(sc);
});}
async function readSupabase(){
  try{
    var i=stateInfo();
    var attempt=++readSequence;selected=null;
    var saved=i.file.supabaseSource||{};
    var id=saved.rowId, projectId=saved.projectId;
    if(!id||!projectId)throw new Error('Open Saved Files and deliberately choose a saved record before refreshing it here.');
    setStatus('Reading the selected Supabase record','warn');
    if(!await ensureHistoryHelper())throw new Error('Code Labs Supabase helper unavailable.');
    var cu=await window.CodeLabsRepairHistory.currentUser();
    if(!cu||!cu.user||!cu.sb)throw new Error('Connect the Code Labs Supabase account first.');
    var fields='id,project_id,filename,current_code,current_hash,metadata,updated_at';
    var result=await cu.sb.from('code_labs_files').select(fields).eq('owner_id',cu.user.id).eq('id',id).eq('project_id',projectId).maybeSingle();
    if(attempt!==readSequence)return;
    if(result.error)throw result.error;
    var row=result.data;
    if(!row||!row.current_code||!row.filename)throw new Error('The selected saved record is unavailable.');
    choose('supabase','Saved Supabase file',row.current_code,{path:row.filename,repo:i.project.repo||'',branch:'',row_id:row.id,project_id:row.project_id,updated_at:row.updated_at,hash:row.current_hash});
  }catch(err){console.error(err);setStatus('Supabase read failed','bad');toast(err.message||String(err));}
}
function readCodeLabs(){
  try{
    var i=stateInfo();
    readSequence++;
    var code=String(i.file.currentCode||'');
    if(!code.trim())throw new Error('No Code Labs local source found. Load File Lab or read GitHub/Supabase first.');
    choose('code_labs','Code Labs Read',code,{path:i.file.path||i.github.path||i.file.filename||'',repo:i.project.repo||'',branch:i.github.branch||'',loaded_at:(i.github&&i.github.loadedAt)||i.file.codeSearchSavedAt||null});
  }catch(err){console.error(err);setStatus('Code Labs read failed','bad');toast(err.message||String(err));}
}
function loadSelected(){
  try{
    if(!selected||!safePath(selected.path)||!sourceLooksFull(selected.code,selected.path)||selected.code.length>1000000)throw new Error('Read a complete, valid text source first.');
    var s=read();
    s.file=s.file||{};
    s.project=s.project||{};
    var old=s.file, oldPath=old.path||(old.githubSource||{}).path||old.filename||'';
    if(oldPath!==selected.path||old.currentCode!==selected.code||
       (old.githubSource||{}).branch!==(selected.kind==='github'?selected.branch:(selected.kind==='code_labs'?(old.githubSource||{}).branch:undefined))||
       (selected.repo&&s.project.repo!==selected.repo)){
      delete old.fixedCode;delete old.fixedPath;delete old.buddyCanvas;
    }
    s.file.currentCode=selected.code;
    s.file.filename=selected.path||s.file.filename||'file.html';
    s.file.path=selected.path||s.file.path||s.file.filename;
    s.file.sourceSwitch={version:'V126',source:selected.kind,label:selected.label,loadedAt:selected.loadedAt,characters:chars(selected.code),lines:lines(selected.code),meta:selected.meta||{}};
    if(selected.kind==='github'){
      var r=splitRepo(selected.repo);
      s.file.githubSource={owner:r.owner,repo:r.repo,path:selected.path,branch:selected.branch,raw:selected.meta&&selected.meta.raw||rawUrl(selected.repo,selected.branch,selected.path),loadedAt:selected.loadedAt,loadedBy:'buddy-canvas-source-control-v126'};
    }
    if(selected.kind==='supabase'){
      delete s.file.githubSource;
      s.file.supabaseSource={rowId:selected.meta.row_id||'',projectId:selected.meta.project_id||'',updatedAt:selected.meta.updated_at||'',loadedAt:selected.loadedAt,loadedBy:'buddy-canvas-source-control-v126'};
    }
    s.project.repo=selected.repo||s.project.repo||'';
    s.project.siteName=s.project.siteName||'stream-bandit';
    s.project.siteUrl=selected.path||s.project.siteUrl||'';
    s.log=s.log||[];
    s.log.unshift({id:'cl_source_'+Date.now(),date:new Date().toLocaleString(),msg:'Buddy Canvas Source Control loaded '+selected.label+' for '+(selected.path||'file')});
    s.log=s.log.slice(0,80);
    if(!write(s))throw new Error('Could not write Code Labs local state.');
    setVal('#loadedCode',selected.code);
    text('#statFile',s.file.filename);
    text('#statPath',s.file.path);
    text('#statRepo',s.project.repo);
    text('#statBranch',(s.file.githubSource&&s.file.githubSource.branch)||selected.branch||'Not verified');
    text('#statLines',String(lines(selected.code)));
    text('#statChars',String(chars(selected.code)));
    try{if(window.CodeLabsCurrentFileBridge&&window.CodeLabsCurrentFileBridge.hydrate)window.CodeLabsCurrentFileBridge.hydrate();}catch(e){}
    try{document.dispatchEvent(new CustomEvent('code-labs-source-control-loaded',{detail:{source:selected.kind,path:selected.path,characters:chars(selected.code),lines:lines(selected.code)}}));}catch(e){}
    setStatus('Loaded into canvas','good');
    renderCompare();
    toast('Loaded into Buddy Canvas source. Drafts are kept only when they match this source.');
  }catch(err){console.error(err);setStatus('Load failed','bad');toast(err.message||String(err));}
}
function applyPending(payload){
  try{
    if(!payload||payload.version!=='V126')return;
    if(pendingExpired(payload)){
      clearPending();
      setStatus('Packet Builder target expired','warn');
      return;
    }
    var id=[payload.created_at,payload.target,payload.path,payload.current_code_hash32].join('|');
    if(id===lastPendingId)return;
    lastPendingId=id;
    clearPending();
    ensureUi();
    if(payload.path)setVal('#clSourcePath',payload.path);
    var kind=payload.read_kind||payload.target||'code_labs';
    if(kind==='github'){readGitHub();return;}
    if(kind==='supabase'){readSupabase();return;}
    if(payload.code&&String(payload.code).trim()){
      choose('packet_builder',payload.label||'Packet Builder Target',payload.code,{path:payload.path,repo:payload.repo,branch:payload.branch,packet_type:payload.packet_type,target:payload.target,preview_only:true});
      setStatus('Packet Builder preview ready','good');
      return;
    }
    readCodeLabs();
  }catch(err){console.error(err);clearPending();setStatus('Packet target failed','bad');toast(err.message||String(err));}
}
function checkPending(){
  try{var raw=localStorage.getItem(PENDING);if(raw)applyPending(JSON.parse(raw));}catch(e){}
}
function listenPending(){
  window.addEventListener('storage',function(e){if(e&&e.key===PENDING&&e.newValue){try{applyPending(JSON.parse(e.newValue));}catch(_){}}});
  window.addEventListener('code-labs-source-control-pending-read',function(e){applyPending(e.detail);});
  setTimeout(checkPending,300);
  setTimeout(checkPending,1200);
}
function expose(){
  window.CodeLabsBuddyCanvasSourceControl={
    version:'V126',
    current:function(){return selected;},
    readGitHub:readGitHub,
    readSupabase:readSupabase,
    readCodeLabs:readCodeLabs,
    loadSelected:loadSelected,
    applyPending:applyPending,
    safety:function(){return{read_only_by_default:true,github_write:false,supabase_write:false,delete:false,preview_only_for_packet_builder:true,local_write_only_on_manual_load:true,pending_expires_minutes:10,pending_cleared_on_consume:true};}
  };
}
function boot(){ensureUi();expose();listenPending();setInterval(function(){if(q('#clSourceControlPanel'))renderCompare();},2000);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
