import {createHash} from 'node:crypto';
import {validDraft} from './contact-reply-draft370.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-site-inbox-v11.0.001-build-018-test.html',cutoff=Date.UTC(2027,0,24);
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Form reply anchor changed');return s.replace(a,()=>b)};
export function formReplyProjection(r){
 const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(x);
 const email=x=>typeof x==='string'&&x===x.trim()&&x.length<=254&&/^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,63}$/.test(x)&&!x.includes('..');
 const string=(x,n)=>typeof x==='string'&&x.length<=n;
 if(!r||!uuid(r.id)||!uuid(r.pageId)||!string(r.formId,120)||!r.formId||!string(r.form,160)||!string(r.pageTitle,160)||!string(r.submittedAt,64)||!Number.isFinite(Date.parse(r.submittedAt))||!Number.isSafeInteger(r.revision)||r.revision<0||!Array.isArray(r.answers)||r.answers.length>12||r.answers.some(x=>!x||!string(x.id,120)||!x.id||!string(x.type,32)||!string(x.label,160)||!string(x.value,8192))||new Set(r.answers.map(a=>a.id)).size!==r.answers.length)return null;
 const answers=r.answers.map(({id,type,label,value})=>({id,type,label,value})),choices=answers.filter(a=>a.type==='email'&&email(a.value));
 if(!choices.length)return null;
 return {id:r.id,pageId:r.pageId,formId:r.formId,form:r.form,pageTitle:r.pageTitle,submittedAt:r.submittedAt,revision:r.revision,answers,choices};
}
const anchor='  let selectedReceipt=null;';
const code=String.raw`
  const formReplyProjection=`+formReplyProjection.toString()+String.raw`;
  const formReplyValid=`+validDraft.toString()+String.raw`;
  let formReply=null;
  const frMake=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text});
  const frDialog=frMake('dialog');frDialog.id='v11FormReplyDialog';frDialog.setAttribute('aria-labelledby','v11FormReplyTitle');frDialog.style.cssText='position:fixed!important;inset:0!important;width:100vw!important;height:100dvh!important;max-width:none!important;max-height:none!important;margin:0!important;border:0;box-sizing:border-box;overflow:auto;background:var(--paper,#fff);color:var(--ink,#17213b);padding:0;';
  const frBody=frMake('div');frBody.className='sidefield';frBody.style.cssText='max-width:760px;margin:auto;padding:clamp(1rem,3vw,2rem);display:grid;gap:.75rem';
  const frTitle=frMake('h2','Draft a form response');frTitle.id='v11FormReplyTitle';const frChoice=frMake('select');frChoice.setAttribute('aria-label','Choose reply email field');
  const frSubject=frMake('input');frSubject.maxLength=160;frSubject.setAttribute('aria-label','Subject');const frMessage=frMake('textarea');frMessage.maxLength=3000;frMessage.rows=9;frMessage.setAttribute('aria-label','Reply message');
  const frLabel=(title,input)=>{const l=frMake('label',title);l.append(input);return l;};
  const frBtn=t=>{const b=frMake('button',t);b.type='button';b.className='action';return b;};
  const frCopyAddress=frBtn('Copy reply address'),frCopyDraft=frBtn('Copy response draft'),frClose=frBtn('Close draft'),frStatus=frMake('p');frStatus.setAttribute('role','status');const frFallback=frMake('textarea');frFallback.readOnly=true;frFallback.hidden=true;frFallback.setAttribute('aria-label','Text ready to copy');
  const frActions=frMake('div');frActions.className='actions';frActions.append(frCopyAddress,frCopyDraft,frClose);frBody.append(frTitle,frMake('p','Choose the exact email field supplied in this saved form response. This is an unsent draft; no email is sent and nothing is saved.'),frLabel('Reply email field',frChoice),frLabel('Subject',frSubject),frLabel('Reply message',frMessage),frStatus,frFallback,frActions);frDialog.append(frBody);root.append(frDialog);
  function frButtons(){const ok=!!formReply&&!!frChoice.value&&!busy;frCopyAddress.disabled=frCopyDraft.disabled=!ok;}
  function frWipe(){formReply=null;frChoice.replaceChildren();frSubject.value=frMessage.value=frFallback.value='';frFallback.hidden=true;frStatus.textContent='';frChoice.disabled=frSubject.disabled=frMessage.disabled=false;frButtons();if(frDialog.open)frDialog.close();}
  frClose.onclick=frWipe;frDialog.addEventListener('close',frWipe);frChoice.onchange=()=>{frFallback.hidden=true;frFallback.value='';frStatus.textContent=frChoice.value?'Email field selected. Nothing has been sent.':'Choose a reply email field.';frButtons();};
  const frHidden=()=>{if(document.hidden)frWipe()};document.addEventListener('visibilitychange',frHidden);window.addEventListener('pagehide',frWipe,{once:true});const frObs=new MutationObserver(()=>{if(!frDialog.isConnected){frWipe();document.removeEventListener('visibilitychange',frHidden);window.removeEventListener('pagehide',frWipe);frObs.disconnect();}});frObs.observe(root,{childList:true,subtree:true});
  function frExact(result,p){if(!Array.isArray(result?.receipts)||result.receipts.length>100)return false;const m=result.receipts.filter(r=>r?.id===p.id);return m.length===1&&JSON.stringify(formReplyProjection(m[0]))===JSON.stringify(p);}
  async function frOpen(b){
   if(busy||!active()||!b.isConnected||frDialog.open)return;
   const m=receipts.filter(r=>r.id===b.dataset.replyForm);if(m.length!==1)return;const p=formReplyProjection(m[0]);if(!p)return;
   const a=account;busy=true;b.disabled=true;status.textContent='Checking the saved form response…';const still=()=>active()&&a===account&&b.isConnected;
   try{const result=await call({action:'inbox'});if(!still())return;if(!frExact(result,p)){status.textContent='The saved form response could not be verified. Reopen the inbox.';return;}
    formReply={account:a,projection:p,button:b};frChoice.replaceChildren(new Option('Choose a reply email field',''));for(const [i,e] of p.choices.entries())frChoice.append(new Option(e.label+' ('+(i+1)+') · '+e.value,e.id));
    frSubject.value='Re: '+p.form;frMessage.value='Hello,\n\nThanks for your response.\n\n';frStatus.textContent='Choose a reply email field.';frDialog.showModal();frChoice.focus();
   }catch{if(still())status.textContent='The saved form response could not be verified.';}finally{busy=false;if(still())b.disabled=false;frButtons();}
  }
  async function frCopy(addressOnly){
   const d=formReply;if(!d||!frDialog.open||busy||!active()||account!==d.account)return frWipe();
   const field=d.projection.choices.find(e=>e.id===frChoice.value);if(!field)return;
   const title=frSubject.value.trim(),body=frMessage.value;if(!addressOnly&&!formReplyValid(title,body)){frStatus.textContent='Enter a subject and reply message.';return;}
   const value=addressOnly?field.value:'Subject: '+title+'\n\n'+body;busy=true;frChoice.disabled=frSubject.disabled=frMessage.disabled=true;frButtons();frFallback.hidden=true;frFallback.value='';const still=()=>active()&&formReply===d&&frDialog.open&&account===d.account&&d.button.isConnected&&frChoice.value===field.id;
   try{const result=await call({action:'inbox'});if(!still())return frWipe();if(!frExact(result,d.projection)){frWipe();status.textContent='The saved response or email field changed. No text was copied.';return;}
    try{await navigator.clipboard.writeText(value);if(still())frStatus.textContent=addressOnly?'Reply address copied. No email sent.':'Response draft copied. No email sent.';}
    catch{if(still()){frFallback.value=value;frFallback.hidden=false;frFallback.focus();frFallback.select();frStatus.textContent='Select and copy the verified text. No email sent.';}}
   }catch{if(still()){frWipe();status.textContent='The saved response could not be verified. No text was copied.';}}finally{busy=false;if(still())frChoice.disabled=frSubject.disabled=frMessage.disabled=false;frButtons();}
  }
  frCopyAddress.onclick=()=>void frCopy(true);frCopyDraft.onclick=()=>void frCopy(false);
`;
export function patchFormReply(s){
 s=once(s,anchor,anchor+code);
 const a='data-download-test-receipt="'+ "'+escape(r.id)+'"+'">Download private response</button>';
 s=once(s,a,a+"'+(formReplyProjection(r)?'<button type=\"button\" class=\"action\" data-reply-form=\"'+escape(r.id)+'\">Draft form reply</button>':'')+'");
 return once(s,"   for(const b of list.querySelectorAll('[data-download-test-receipt]'))","   for(const b of list.querySelectorAll('[data-reply-form]'))b.onclick=()=>void frOpen(b);\n   for(const b of list.querySelectorAll('[data-download-test-receipt]'))");
}
export function mountFormReplyDraft(next){return {async fetch(req,env,ctx){
 const r=await next.fetch(req,env,ctx),u=new URL(req.url);if(r.status!==200||req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.get('mode')!=='account-pages'||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff)return r;
 const html=await r.text(),h=new Headers(r.headers);let csp=h.get('content-security-policy')||'',count=0;
 const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{if(!s.includes(anchor)||!s.includes('data-download-test-receipt')||!csp.includes(hash(s)))return full;const t=patchFormReply(s);csp=csp.replace(hash(s),hash(t));count++;return '<script>'+t+'</script>'});if(count!==1)return new Response(html,r);h.set('content-security-policy',csp);h.delete('content-length');h.delete('etag');return new Response(out,{status:r.status,headers:h});
}}}
