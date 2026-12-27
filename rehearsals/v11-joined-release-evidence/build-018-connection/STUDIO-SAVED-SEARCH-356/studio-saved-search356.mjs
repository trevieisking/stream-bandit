import {createHash} from 'node:crypto';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html';
const sha=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const known={pages:"'sha256-Tzu4CX74H7jVW/dgkLJ4HwPgn37Ml4c4+ElmaAzv2pc='",forms:"'sha256-yXEe4IYQKRRxg4ES2+njUhZR1Sv7tBju8mIcNMFrPhg='"};
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Studio saved object search anchor changed');return s.replace(a,()=>b)};
export function bindSavedSearch(root,queries,active,onLost,selected){
 const node=(tag,txt='')=>{const x=document.createElement(tag);x.textContent=txt;return x};
 const text=x=>x.trim().toLocaleLowerCase();
 const button=(txt)=>{const x=node('button',txt);x.type='button';x.className='action';return x};
 const page=root.querySelector('#newAccountPage'),form=root.querySelector('#newSiteForm');
 for(const [kind,anchor,selector,title] of [
  ['pages',page,'[data-account-page]',x=>x.textContent],
  ['forms',form,'#myForms .safe-list > li:has([data-edit-form])',x=>x.querySelector('strong')?.textContent??'']
 ]){
  if(!anchor||!anchor.isConnected||!anchor.checkVisibility())continue;
  const rows=[...root.querySelectorAll(selector)];
  const singular=kind==='pages'?'page':'form',open=button('Find saved '+kind),clear=button('Clear '+singular+' search'),status=node('p');status.setAttribute('role','status');
  open.id='findSaved-'+kind;clear.id='clearSaved-'+kind;status.id='savedSearchCount-'+kind;
  anchor.after(open,clear,status);
  const dlg=node('dialog');dlg.id='savedSearchDialog-'+kind;dlg.setAttribute('aria-labelledby','savedSearchTitle-'+kind);
  const f=node('form');f.className='sidefield';const top=node('div');top.className='v11-dialog-scroll';
  const heading=node('h3','Find saved '+kind);heading.id='savedSearchTitle-'+kind;
  const label=node('label','Search by '+singular+' name'),input=node('input');input.type='search';input.maxLength=120;input.autocomplete='off';label.append(input);
  top.append(heading,label);const foot=node('div');foot.className='v11-dialog-footer';const actions=node('div');actions.className='actions';
  const apply=node('button','Apply filter');apply.type='submit';apply.className='action primary';const cancel=button('Cancel');actions.append(apply,cancel);foot.append(actions);f.append(top,foot);dlg.append(f);root.append(dlg);
  const paint=()=>{if(!active())return onLost();let n=0;const term=text(queries[kind]);for(const row of rows){const hit=text(title(row)).includes(term);row.hidden=!hit;if(hit)n++;}
   clear.hidden=!term;open.disabled=!rows.length;const selectedHidden=kind==='pages'&&rows.some(x=>x.dataset.accountPage===selected&&x.hidden);
   status.textContent=!rows.length?'No saved '+kind+' yet.':!n?'No saved '+kind+' match your search.':n+' of '+rows.length+' saved '+kind; if(selectedHidden)status.textContent+=' · Current page remains selected.';
  };
  open.onclick=()=>{if(!active())return onLost();input.value=queries[kind];dlg.showModal();input.focus()};
  clear.onclick=()=>{queries[kind]='';paint()};
  cancel.onclick=()=>dlg.close();dlg.onclose=()=>{input.value='';if(open.isConnected&&active())open.focus({preventScroll:true})};
  f.onsubmit=e=>{e.preventDefault();if(!active())return onLost();queries[kind]=input.value.trim();dlg.close();paint()};
  paint();
 }
 const token=setInterval(()=>{if(!root.querySelector('#findSaved-pages,#findSaved-forms')||!page?.isConnected){clearInterval(token);return;}if(!active()){clearInterval(token);onLost();}},350);
}
export function bindPlacementSearch(dlg,select,active,onLost){
 const options=[...select.options].map(o=>({id:o.value,title:o.textContent})).filter(o=>o.id);
 const lab=document.createElement('label'),input=document.createElement('input'),count=document.createElement('span');lab.textContent='Find saved forms';input.type='search';input.maxLength=120;input.autocomplete='off';count.setAttribute('role','status');lab.append(input,count);select.closest('label').before(lab);
 const allowed=()=>options.filter(o=>o.title.toLocaleLowerCase().includes(input.value.trim().toLocaleLowerCase()));
 const paint=()=>{if(!active())return onLost();const list=allowed(),old=select.value;select.replaceChildren(new Option('Choose a saved form',''));for(const x of list)select.append(new Option(x.title,x.id));select.value=list.some(x=>x.id===old)?old:'';count.textContent=!options.length?'No available saved forms.':!list.length?'No forms match your search.':list.length+' of '+options.length+' available forms';};
 input.oninput=paint;input.onkeydown=e=>{if(e.key==='Enter')e.preventDefault()};
 dlg.addEventListener('close',()=>{input.value='';if(dlg.isConnected&&active())paint()});return {paint,allows:id=>allowed().some(x=>x.id===id)};
}
export function enhance(s){
 s=once(s,' const active=()=>account', " const savedSearchQueries={pages:'',forms:''};\n const active=()=>account");
 s=once(s,'function clear(msg){seq++;','function clear(msg){savedSearchQueries.pages=savedSearchQueries.forms=\'\';seq++;');
 s=once(s,"  bindDesigner(root,{id:'private-account-site'},draft(),show);","  bindDesigner(root,{id:'private-account-site'},draft(),show);\n  ("+bindSavedSearch.toString()+")(root,savedSearchQueries,active,safeUnavailable,selected);");
 s=once(s,"const place=q(root,'#accountPlaceDialog');q(root,'#privateAddForm').onclick=()=>place.showModal();","const place=q(root,'#accountPlaceDialog'),placementSearch=("+bindPlacementSearch.toString()+")(place,q(root,'#privatePlaceForm'),active,safeUnavailable);q(root,'#privateAddForm').onclick=()=>{if(!active())return safeUnavailable();placementSearch.paint();place.showModal();};");
 s=once(s,"const id=q(root,'#privatePlaceForm').value;if(!id)return;","const id=q(root,'#privatePlaceForm').value;if(!id||!active()||!placementSearch.allows(id))return;");
 // Reuse the already mounted in-overlay filter for the composer's current verified forms.
 const marker="label.textContent='Search available titles or groups'";
 if(s.split(marker).length!==3)throw Error('Composer search label changed');
 s=s.replace(marker,"label.textContent='Find available titles, groups or forms'");
 s=s.replace("input.setAttribute('aria-label','Search available titles or groups')","input.setAttribute('aria-label','Find available titles, groups or forms')");
 s=once(s,'const t=kind.value,all=available.filter(x=>x.type===t&&!blocks.some(b=>b.type===t&&b.sourceId===x.id)),items=mediaSearch.matches(all)',"const t=kind.value,all=t==='form'?forms().filter(f=>!blocks.some(b=>b.type==='form'&&b.id===f.id)):available.filter(x=>x.type===t&&!blocks.some(b=>b.type===t&&b.sourceId===x.id)),items=mediaSearch.matches(all)");
 s=once(s,"if(t==='form'){for(const f of forms().filter(f=>!blocks.some(b=>b.type==='form'&&b.id===f.id)))choices.append(new Option(f.title,f.id));}","if(t==='form'){mediaSearch.show();renderChoices();error.textContent='';}");
 s=once(s,"if(!forms().some(f=>f.id===choices.value)||blocks.some(b=>b.type==='form'&&b.id===choices.value))","if(!mediaSearch.matches(forms()).some(f=>f.id===choices.value)||blocks.some(b=>b.type==='form'&&b.id===choices.value))");
 return s;
}
export function mountStudioSavedSearch(inner){return{async fetch(req,env,ctx){
 const r=await inner.fetch(req,env,ctx),u=new URL(req.url),t=u.searchParams.get('tool');
 if(r.status!==200||req.method!=='GET'||u.origin!==origin||u.pathname!==path||u.searchParams.get('mode')!=='account-tool'||!Object.hasOwn(known,t))return r;
 const h=new Headers(r.headers),csp=h.get('content-security-policy')||'',html=await r.text(),m=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(x=>sha(x[1])===known[t]&&csp.includes(known[t]));if(!m)return new Response(html,r);
 const s=enhance(m[1]);h.set('content-security-policy',csp.replace(known[t],sha(s)));h.delete('content-length');h.delete('etag');return new Response(html.replace(m[0],()=>'<script>'+s+'</script>'),{status:r.status,headers:h});
}}}
