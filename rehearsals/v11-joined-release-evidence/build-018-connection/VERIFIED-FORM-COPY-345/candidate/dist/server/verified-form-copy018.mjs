import {createHash} from 'node:crypto';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html',cutoff=Date.UTC(2027,0,24);
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Duplicate form anchor changed');return s.replace(a,()=>b);};
export function formCopyCanonical(v){return Array.isArray(v)?v.map(formCopyCanonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,formCopyCanonical(v[k])])):v;}
export function exactFormCopySource(record,site,revision,source,displayed){if(!record||record.siteId!==site||record.revision!==revision||!site||!Number.isSafeInteger(revision)||revision<1||!Array.isArray(record.state?.forms)||record.state.forms.length>=10||!Array.isArray(record.state.pages))return false;const equal=(a,b)=>JSON.stringify(formCopyCanonical(a))===JSON.stringify(formCopyCanonical(b));return equal(record.state.forms.find(f=>f.id===source.id),source)&&equal(record.state.forms,displayed.forms)&&equal(record.state.pages,displayed.pages);}
export function exactFormCopyResult(record,site,revision,expectedForms,expectedPages){const equal=(a,b)=>JSON.stringify(formCopyCanonical(a))===JSON.stringify(formCopyCanonical(b));return !!record&&record.siteId===site&&record.revision===revision+1&&equal(record.state?.forms,expectedForms)&&equal(record.state?.pages,expectedPages);}
function patch(s){
 s=once(s," let active='',fields=[];"," let active='',fields=[],copyDraft=null,copyLocked=false,copyBusy=false;\n const formCopyCanonical="+formCopyCanonical.toString()+";const exactFormCopySource="+exactFormCopySource.toString()+";const exactFormCopyResult="+exactFormCopyResult.toString()+";\n const copySave=q(root,'#formDefinition button:not([type=button])');\n function resetCopy(){copyDraft=null;copyLocked=false;copySave.disabled=false;}\n dialog.addEventListener('close',resetCopy);dialog.addEventListener('cancel',e=>{if(copyBusy)e.preventDefault();});");
 s=once(s," function open(f,copy=false){\n  if(!own(s.id))return;"," function open(f,copy=false){\n  if(!own(s.id))return;if(!copy)resetCopy();");
 s=once(s," for(const b of root.querySelectorAll('[data-copy-form]'))b.onclick=()=>{const original=d.forms.find(f=>f.id===b.dataset.copyForm);if(original)open(original,true);};",String.raw`
 for(const b of root.querySelectorAll('[data-copy-form]'))b.onclick=async()=>{
  if(busy||copyBusy||dialog.open||!own(s.id)||document.hidden)return;const source=all.forms.find(f=>f.id===b.dataset.copyForm),site=siteIdentity,expected=rev,scope=selected,accountAt=account,displayed=structuredClone(all);
  if(!source||all.forms.length>=10||!site){q(root,'#formDesignerStatus').textContent='This private site holds up to ten forms, or the saved form could not be checked.';return;}
  const status=q(root,'#formDesignerStatus');b.disabled=true;busy=true;status.textContent='Checking the current saved form…';
  try{const r=await call({action:'read'});if(!own(s.id)||account!==accountAt||!b.isConnected||document.hidden)return;
   if(siteIdentity!==site||rev!==expected||selected!==scope||!exactFormCopySource(r,site,expected,source,displayed)){status.textContent='The form or draft changed. Reopen Forms before duplicating.';return;}
   resetCopy();copyDraft={source:structuredClone(source),site,expected,scope,accountAt,displayed};open(source,true);status.textContent='';fail.textContent='This creates a separate form. Page placements and previous responses are not copied.';
  }finally{busy=false;if(b.isConnected)b.disabled=false;}
 };`);
 s=once(s," q(root,'#cancelFormDefinition').onclick=()=>dialog.close();"," q(root,'#cancelFormDefinition').onclick=()=>{if(!copyBusy)dialog.close();};");
 const a="  const forms=active?latest.forms.map(f=>f.id===active?form:f):[...latest.forms,form];";
 s=once(s,a,a+String.raw`
  if(copyDraft){
   const c=copyDraft;if(copyBusy||copyLocked||busy||!dialog.open||!own(s.id)||document.hidden)return;
   const still=()=>dialog.isConnected&&dialog.open&&own(s.id)&&account===c.accountAt&&copyDraft===c&&!document.hidden;
   copyBusy=true;busy=true;copySave.disabled=true;fail.textContent='Checking the saved source before duplicating…';
   try{
    const fresh=await call({action:'read'});if(!still())return;
    if(siteIdentity!==c.site||rev!==c.expected||selected!==c.scope||!exactFormCopySource(fresh,c.site,c.expected,c.source,c.displayed)||fresh.state.forms.some(f=>f.id===form.id)){copyLocked=true;fail.textContent='Nothing copied. The source or saved draft changed. Cancel and reopen Forms.';return;}
    const nextForms=[...fresh.state.forms,{id:form.id,title:form.title,fields:form.fields}];
    const response=await call({action:'save-forms',pageId:c.scope,expectedRevision:c.expected,state:{forms:nextForms,placed:[...state.placed]}});
    if(!still())return;
    if(!exactFormCopyResult(response,c.site,c.expected,nextForms,fresh.state.pages)||!accepted(response)){copyLocked=true;fail.textContent='Copy not confirmed. Cancel and reopen Forms to verify the saved draft before retrying.';return;}
    dialog.close();beforeChange('Independent form saved to My Forms. No pages or previous responses were copied.');return;
   }catch{if(still()){copyLocked=true;fail.textContent='Copy not confirmed. Cancel and reopen Forms before retrying.';}}finally{copyBusy=false;busy=false;if(still()&&!copyLocked)copySave.disabled=false;}
   return;
  }`);
 return s;
}
export function mountVerifiedFormCopy(worker){return{async fetch(req,env,ctx){const u=new URL(req.url),r=await worker.fetch(req,env,ctx);
 if(req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.get('mode')!=='account-tool'||u.searchParams.get('tool')!=='forms'||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff||!r.headers.get('content-type')?.includes('text/html'))return r;
 const html=await r.text(),h=new Headers(r.headers);let csp=h.get('content-security-policy')??'',changed=0;
 const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{if(!s.includes("function open(f,copy=false)")||!s.includes('data-copy-form')||!csp.includes(hash(s)))return full;const next=patch(s);csp=csp.replace(hash(s),hash(next));changed++;return '<script>'+next+'</script>';});
 if(changed!==1)return new Response(html,r);h.delete('content-length');h.delete('etag');h.set('content-security-policy',csp);return new Response(out,{status:r.status,headers:h});}};}
