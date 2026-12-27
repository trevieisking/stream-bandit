import {createHash} from 'node:crypto';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-creator-admin-v11.0.001-build-018-test.html',cutoff=Date.UTC(2027,0,24);
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'",once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Invitation filter anchor changed');return s.replace(a,()=>b);};
export function validInvitationFilterRow(r){
 return r&&Object.keys(r).sort().join(',')==='eligible,id,invitationEnabled,revision,status,updatedAt,username'&&typeof r.id==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(r.id)&&typeof r.username==='string'&&/^[a-zA-Z0-9_.-]{2,80}$/.test(r.username)&&['draft','withdrawn'].includes(r.status)&&Number.isSafeInteger(r.revision)&&r.revision>=1&&typeof r.updatedAt==='string'&&Number.isFinite(Date.parse(r.updatedAt))&&r.invitationEnabled===false&&typeof r.eligible==='boolean'&&!(r.status==='withdrawn'&&r.eligible);
}
export function matchInvitationDraft(r,f){
 const q=f.username.trim().toLowerCase(),n=r.username.toLowerCase();
 if(q&&(f.mode==='exact'?n!==q:!n.includes(q)))return false;
 return f.state==='all'||(f.state==='draft'&&r.status==='draft')||(f.state==='withdrawn'&&r.status==='withdrawn')||(f.state==='eligible'&&r.status==='draft'&&r.eligible)||(f.state==='changed'&&r.status==='draft'&&!r.eligible);
}
const anchor=' let draftGeneration=0,draftCtrl=null,draftPending=null,draftEligible=null;';
const code=String.raw`
 const validInvitationFilterRow=`+validInvitationFilterRow.toString()+String.raw`;
 const matchInvitationDraft=`+matchInvitationDraft.toString()+String.raw`;
 let draftRows=[],draftFilter={username:'',mode:'contains',state:'all'},draftFilterScope=null;
 const filterNode=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text});
 const draftFilterOpen=filterNode('button','Filter invitation drafts'),draftFilterClear=filterNode('button','Clear invitation filters');draftFilterOpen.type=draftFilterClear.type='button';draftFilterOpen.className=draftFilterClear.className='button';draftFilterOpen.id='invitationFilterOpen';draftFilterClear.id='invitationFilterClear';draftFilterOpen.disabled=true;draftFilterClear.hidden=true;draftLoad.after(draftFilterOpen,draftFilterClear);
 const filterDialog=filterNode('dialog');filterDialog.id='invitationFilterDialog';filterDialog.setAttribute('aria-labelledby','invitationFilterTitle');filterDialog.style.cssText='position:fixed!important;inset:0!important;width:100vw!important;height:100dvh!important;max-width:none!important;max-height:none!important;margin:0!important;border:0;box-sizing:border-box;overflow:auto;background:white;padding:0;';
 const filterForm=filterNode('form');filterForm.className='sidefield';filterForm.style.cssText='max-width:760px;margin:auto;padding:clamp(1rem,3vw,2rem);display:grid;gap:.75rem';
 const filterHeading=filterNode('h2','Filter invitation drafts');filterHeading.id='invitationFilterTitle';
 const filterUser=filterNode('input');filterUser.type='search';filterUser.maxLength=80;filterUser.setAttribute('aria-label','Username filter');
 const filterMode=filterNode('select');filterMode.setAttribute('aria-label','Username match');filterMode.append(new Option('Contains','contains'),new Option('Exact username','exact'));
 const filterState=filterNode('select');filterState.setAttribute('aria-label','Draft status');for(const [k,v] of [['all','All statuses'],['draft','Saved drafts'],['withdrawn','Withdrawn'],['eligible','Currently eligible'],['changed','Eligibility changed']])filterState.append(new Option(v,k));
 const filterLabel=(t,e)=>{const l=filterNode('label',t);l.append(e);return l;};const filterNote=filterNode('p','');filterNote.setAttribute('role','status');const apply=filterNode('button','Apply filters'),cancel=filterNode('button','Cancel');apply.type='submit';cancel.type='button';apply.className='primary';const filterActions=filterNode('div');filterActions.className='actions';filterActions.append(apply,cancel);
 filterForm.append(filterHeading,filterNode('p','Only your website’s saved invitation drafts are searched. No invitation is sent and no access is granted.'),filterLabel('Username',filterUser),filterLabel('Match',filterMode),filterLabel('Draft status',filterState),filterNote,filterActions);filterDialog.append(filterForm);document.body.append(filterDialog);
 function scopeFilter(){return draftFilterScope&&draftStill(draftFilterScope.account,draftFilterScope.siteId,draftFilterScope.seq);}
 function resetInvitationFilter(){draftRows=[];draftFilterScope=null;draftFilter={username:'',mode:'contains',state:'all'};filterUser.value='';filterMode.value='contains';filterState.value='all';filterNote.textContent='';draftFilterOpen.disabled=true;draftFilterClear.hidden=true;if(filterDialog.open)filterDialog.close();}
 function setInvitationFilterControls(){draftFilterOpen.disabled=busy||!scopeFilter();draftFilterClear.disabled=draftFilterOpen.disabled;draftFilterClear.hidden=draftFilter.username===''&&draftFilter.mode==='contains'&&draftFilter.state==='all';}
 draftFilterOpen.onclick=()=>{if(!scopeFilter()||busy||filterDialog.open||draftDialog.open)return;filterUser.value=draftFilter.username;filterMode.value=draftFilter.mode;filterState.value=draftFilter.state;filterNote.textContent='';filterDialog.showModal();filterUser.focus();};
 filterDialog.addEventListener('close',()=>{filterUser.value='';filterMode.value='contains';filterState.value='all';filterNote.textContent='';});
 cancel.onclick=()=>filterDialog.close();
 filterForm.onsubmit=e=>{e.preventDefault();if(!scopeFilter()||busy||!filterDialog.open)return;const q=filterUser.value.trim();if(q&&!/^[a-zA-Z0-9_.-]{1,80}$/.test(q)){filterNote.textContent='Enter a username or part of a username.';filterUser.focus();return;}draftFilter={username:q,mode:filterMode.value,state:filterState.value};filterDialog.close();void draftRefresh();};
 draftFilterClear.onclick=()=>{if(!scopeFilter()||busy)return;draftFilter={username:'',mode:'contains',state:'all'};void draftRefresh();};
 function paintInvitationDrafts(){
  if(!scopeFilter())return;draftOutput.replaceChildren();const found=draftRows.filter(r=>matchInvitationDraft(r,draftFilter));
  for(const row of found){const article=draftNode('article','');article.className='invitation-draft-row';article.append(draftNode('strong',row.username),draftNode('p',row.status==='withdrawn'?'Withdrawn':row.eligible?'Saved draft · eligible':'Saved draft · eligibility changed'));const b=draftNode('button',row.status==='withdrawn'?'Reopen':'Withdraw');b.type='button';b.onclick=()=>{if(scopeFilter())draftShow(row.status==='withdrawn'?'reopen':'withdraw',row);};article.append(b);draftOutput.append(article);}
  if(!found.length)draftOutput.append(draftNode('p',draftRows.length?'No saved invitation drafts match your filters.':'No saved invitation drafts.'));
  draftStatus.textContent=found.length+' of '+draftRows.length+' saved invitation drafts shown. None have been sent.';setInvitationFilterControls();
 }
`;
export function enhanceInvitationFilter(s){
 s=once(s,anchor,anchor+code);
 s=once(s,"function draftReset(){draftGeneration++;","function draftReset(){resetInvitationFilter();draftGeneration++;");
 s=once(s,"draftOpen.disabled=draftLoad.disabled||!draftEligible;}","draftOpen.disabled=draftLoad.disabled||!draftEligible;setInvitationFilterControls();}");
 const start=s.indexOf("  for(const row of d.drafts){if(!row||!['draft','withdrawn']"),end=s.indexOf(" }catch{if(draftStill(a,siteId,n))",start);
 if(start<0||end<0)throw Error('Invitation list renderer changed');
 s=s.slice(0,start)+String.raw`  if(!d.drafts.every(validInvitationFilterRow)||new Set(d.drafts.map(x=>x.id)).size!==d.drafts.length)throw Error('Unavailable');
  draftRows=d.drafts;draftFilterScope={account:a,siteId,seq:n};paintInvitationDrafts();
`+s.slice(end);
 s=once(s,"draftStatus.textContent='Loading saved invitation drafts…';draftLoad.disabled=true;","draftStatus.textContent='Loading saved invitation drafts…';draftLoad.disabled=true;draftFilterScope=null;draftRows=[];setInvitationFilterControls();");
 s=once(s,"draftOutput.replaceChildren();draftStatus.textContent='Could not load your saved drafts.';","draftRows=[];draftFilterScope=null;draftOutput.replaceChildren();draftStatus.textContent='Could not load your saved drafts.';");
 return s;
}
export function mountInvitationFilter(next){return {async fetch(req,env,ctx){
 const r=await next.fetch(req,env,ctx),u=new URL(req.url);if(r.status!==200||req.method!=='GET'||u.origin!==origin||u.pathname!==path||u.searchParams.has('mode')||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff)return r;
 const html=await r.text(),h=new Headers(r.headers);let csp=h.get('content-security-policy')||'',count=0;
 const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{if(!s.includes(anchor)||!s.includes('/v11/api/creator-invitation-drafts')||!csp.includes(hash(s)))return full;const t=enhanceInvitationFilter(s);csp=csp.replace(hash(s),hash(t));count++;return '<script>'+t+'</script>'});if(count!==1)return new Response(html,r);h.set('content-security-policy',csp);h.delete('content-length');h.delete('etag');return new Response(out,{status:r.status,headers:h});
}}}
