import {createHash} from 'node:crypto';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-site-inbox-v11.0.001-build-018-test.html',known="'sha256-FE0DDt5KaSbCV4p0W2qMKkqMstP9DTSg6qRB/pqkpb0='";
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Inbox filter anchor changed');return s.replace(a,()=>b)};
export function receiptDateMatch(row,criteria){
 const time=Date.parse(row.submittedAt);
 if((criteria.from||criteria.to)&&!Number.isFinite(time))return false;
 const day=Number.isFinite(time)?new Date(time).toISOString().slice(0,10):'';
 return (!criteria.from||day>=criteria.from)&&(!criteria.to||day<=criteria.to);
}
export function receiptChoices(rows,key,title){
 const groups=new Map();
 for(const row of rows){if(typeof row[key]!=='string'||!row[key]||typeof row[title]!=='string')continue;const prior=groups.get(row[key]);if(prior){if(!prior.includes(row[title]))prior.push(row[title]);}else groups.set(row[key],[row[title]]);}
 const values=[...groups].map(([id,labels])=>({id,label:labels.join(' / ')}));
 return values.map((x,i)=>({...x,label:values.some(y=>y.id!==x.id&&y.label===x.label)?x.label+' ('+(i+1)+')':x.label}));
}
export function formReceiptMatch(row,c){return (!c.page||row.pageId===c.page)&&(!c.form||row.formId===c.form);}
export function contactReceiptMatch(row,c){return (!c.topic||row.topic===c.topic)&&(!c.feedback||row.feedbackDate===c.feedback);}
export function bindInboxFilters(root,search,rows,active,onLost,onApply,canApply){
 const node=(tag,text='')=>{const x=document.createElement(tag);x.textContent=text;return x;};
 const btn=(text)=>{const x=node('button',text);x.type='button';x.className='action';return x;};
 const empty=()=>({query:'',page:'',form:'',from:'',to:'',topic:'',feedback:''});
 let criteria=empty();
 const open=btn('Filter inbox'),clear=btn('Clear filters'),summary=node('p','All saved responses and contact notes');open.id='openInboxFilter';clear.id='clearInboxFilter';summary.id='inboxFilterSummary';summary.setAttribute('role','status');
 const label=search.closest('label');label.before(open,clear,summary);
 const dlg=node('dialog');dlg.id='inboxFilterDialog';dlg.setAttribute('aria-labelledby','inboxFilterTitle');const f=node('form');f.className='sidefield';const top=node('div');top.className='v11-dialog-scroll';const h=node('h3','Filter inbox');h.id='inboxFilterTitle';top.append(h,label,node('p','Search and received UTC dates apply to both lists. Page and form apply to saved form responses only; contact reason and feedback date apply only to contact notes.'));
 const field=(name,element)=>{const l=node('label',name);element.setAttribute('aria-label',name);l.append(element);top.append(l);return element;};
 const page=field('Saved page',node('select')),form=field('Saved form',node('select')),from=field('Received from (UTC)',node('input')),to=field('Received through (UTC)',node('input')),topic=field('Contact reason',node('select')),feedback=field('Feedback date (contact only)',node('input'));from.type=to.type=feedback.type='date';
 for(const [k,v] of [['','All contact reasons'],['bug','Bug report'],['rating','Site rating'],['praise','Praise'],['concern','Concern'],['idea','Suggestion'],['other','Other']])topic.append(new Option(v,k));
 const foot=node('div');foot.className='v11-dialog-footer';const error=node('p');error.setAttribute('role','alert');const actions=node('div');actions.className='actions';const apply=node('button','Apply filters');apply.className='action primary';apply.type='submit';const cancel=btn('Cancel');actions.append(apply,cancel);foot.append(error,actions);f.append(top,foot);dlg.append(f);root.append(dlg);
 const options=(el,items,selected,all)=>{el.replaceChildren(new Option(all,''));for(const x of items)el.append(new Option(x.label,x.id));if(selected&&!items.some(x=>x.id===selected))el.append(new Option('Previously selected (no remaining receipts)',selected));el.value=selected;};
 const paintSummary=()=>{clear.hidden=!Object.values(criteria).some(Boolean);summary.textContent=clear.hidden?'All saved responses and contact notes':Object.values(criteria).filter(Boolean).length+' active filters · Change or clear filters';};
 const sync=()=>{search.value=criteria.query;options(page,receiptChoices(rows(),'pageId','pageTitle'),criteria.page,'All saved pages');options(form,receiptChoices(rows(),'formId','form'),criteria.form,'All saved forms');from.value=criteria.from;to.value=criteria.to;topic.value=criteria.topic;feedback.value=criteria.feedback;};
 open.onclick=()=>{if(!active())return onLost();if(!canApply())return;sync();error.textContent='';dlg.showModal();search.focus();};
 clear.onclick=()=>{if(!active())return onLost();if(!canApply())return;criteria=empty();paintSummary();onApply();};
 cancel.onclick=()=>dlg.close();dlg.onclose=()=>{search.value='';page.replaceChildren();form.replaceChildren();from.value=to.value=topic.value=feedback.value='';error.textContent='';if(open.isConnected&&active())open.focus({preventScroll:true});};
 f.onsubmit=e=>{e.preventDefault();if(!active())return onLost();if(!canApply())return;if(from.value&&to.value&&from.value>to.value){error.textContent='Choose a received-through date on or after the received-from date.';return;}criteria={query:search.value.trim(),page:page.value,form:form.value,from:from.value,to:to.value,topic:topic.value,feedback:feedback.value};dlg.close();paintSummary();onApply();};
 paintSummary();return {criteria:()=>criteria,focus:()=>open.focus()};
}
export function enhance(s){
 s=once(s,'  let selectedReceipt=null;',`  let selectedReceipt=null;
  const receiptDateMatch=(${receiptDateMatch.toString()}),receiptChoices=(${receiptChoices.toString()}),formReceiptMatch=(${formReceiptMatch.toString()}),contactReceiptMatch=(${contactReceiptMatch.toString()});
  let inboxFilters;`);
 s=once(s,"const filter=search.value.toLowerCase().trim(),found=receipts.filter(r=>[r.form,r.pageTitle,r.submittedAt,...r.answers.flatMap(x=>[x.label,x.value])].join(' ').toLowerCase().includes(filter));","if(!active())return safeUnavailable();const criteria=inboxFilters.criteria(),filter=criteria.query.toLowerCase(),found=receipts.filter(r=>receiptDateMatch(r,criteria)&&formReceiptMatch(r,criteria)&&[r.form,r.pageTitle,r.submittedAt,...r.answers.flatMap(x=>[x.label,x.value])].join(' ').toLowerCase().includes(filter));");
 s=once(s,"||'<p>No matching responses.</p>';","||'<p>'+(receipts.length?'No matching responses.':'No saved responses yet.')+'</p>';"); 
 s=once(s,"paint();search.focus();","paint();inboxFilters.focus();");
 s=once(s,'  search.oninput=paint;paint(); ','');
 s=once(s,'const found=filterNotes(contactRows,search.value);','const criteria=inboxFilters.criteria(),found=filterNotes(contactRows,criteria.query).filter(r=>receiptDateMatch(r,criteria)&&contactReceiptMatch(r,criteria));');
 s=once(s,"  search.addEventListener('input',paintContact);",`  inboxFilters=(${bindInboxFilters.toString()})(root,search,()=>receipts,active,safeUnavailable,()=>{paint();paintContact();},()=>!busy&&!contactBusy);paint();`);
 return s;
}
export function mountInboxReceiptFilter(inner){return{async fetch(req,env,ctx){const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(r.status!==200||req.method!=='GET'||u.origin!==origin||u.pathname!==path||u.searchParams.get('mode')!=='account-pages')return r;const h=new Headers(r.headers),csp=h.get('content-security-policy')||'',html=await r.text(),m=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(x=>hash(x[1])===known&&csp.includes(known));if(!m)return new Response(html,r);const s=enhance(m[1]);h.set('content-security-policy',csp.replace(known,hash(s)));h.delete('content-length');h.delete('etag');return new Response(html.replace(m[0],()=>'<script>'+s+'</script>'),{status:r.status,headers:h});}};}
