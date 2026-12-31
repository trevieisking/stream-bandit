import {createHash} from 'node:crypto';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-site-inbox-v11.0.001-build-018-test.html',cutoff=Date.UTC(2027,0,24);
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Contact reply anchor changed');return s.replace(a,()=>b)};
export function replyProjection(r){
 const id=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(x);
 const email=x=>typeof x==='string'&&x===x.trim()&&x.length<=254&&/^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,63}$/.test(x)&&!x.includes('..');
 if(!r||r.kind!=='contact'||!id(r.id)||!email(r.replyEmail)||typeof r.senderName!=='string'||r.senderName.length>80||/[\u0000-\u001f\u007f]/.test(r.senderName)||typeof r.body!=='string'||r.body.length>250||!['bug','rating','praise','concern','idea','other'].includes(r.topic)||typeof r.feedbackDate!=='string'||!/^\d{4}-\d\d-\d\d$/.test(r.feedbackDate)||typeof r.submittedAt!=='string'||!Number.isFinite(Date.parse(r.submittedAt))||typeof r.screenshot!=='string'||!(r.rating===null||Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5))return null;
 return {id:r.id,replyEmail:r.replyEmail,senderName:r.senderName,body:r.body,topic:r.topic,feedbackDate:r.feedbackDate,submittedAt:r.submittedAt,rating:r.rating,attachment:!!r.screenshot};
}
export function validDraft(subject,body){return typeof subject==='string'&&subject.trim()===subject&&subject.length>0&&subject.length<=160&&!/[\u0000-\u001f\u007f]/.test(subject)&&typeof body==='string'&&body.trim().length>0&&body.length<=3000&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(body)}
const anchor="  const topics={bug:'Bug report',rating:'Site rating',praise:'Praise',concern:'Concern',idea:'Suggestion',other:'Other'};";
const code=String.raw`
  const replyProjection=`+replyProjection.toString()+String.raw`;
  const validDraft=`+validDraft.toString()+String.raw`;
  let replyDraft=null;
  const replyDialog=document.createElement('dialog');replyDialog.id='v11ContactReplyDialog';replyDialog.setAttribute('aria-labelledby','v11ContactReplyTitle');
  replyDialog.style.cssText='position:fixed!important;inset:0!important;width:100vw!important;height:100dvh!important;max-width:none!important;max-height:none!important;margin:0!important;border:0;box-sizing:border-box;overflow:auto;background:var(--paper,#fff);color:var(--ink,#17213b);padding:0;';
  const replyMake=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text});
  const replyBody=replyMake('div');replyBody.className='sidefield';replyBody.style.cssText='max-width:760px;margin:auto;padding:clamp(1rem,3vw,2rem);display:grid;gap:.75rem';
  const replyTitle=replyMake('h2','Draft a reply');replyTitle.id='v11ContactReplyTitle';const explanation=replyMake('p','This prepares a private draft for you to copy. No email is sent, and nothing is saved.');
  const replyAddress=replyMake('input');replyAddress.readOnly=true;replyAddress.type='text';replyAddress.setAttribute('aria-label','Reply address');const subject=replyMake('input');subject.maxLength=160;subject.setAttribute('aria-label','Subject');const message=replyMake('textarea');message.maxLength=3000;message.rows=9;message.setAttribute('aria-label','Reply message');
  const replyLabel=(title,input)=>{const l=replyMake('label',title);l.append(input);return l;};
  const replyBtn=(title)=>{const b=replyMake('button',title);b.type='button';b.className='action';return b;};
  const copyAddress=replyBtn('Copy reply address'),copyDraft=replyBtn('Copy response draft'),replyClose=replyBtn('Close draft'),replyStatus=replyMake('p');replyStatus.setAttribute('role','status');const copyFallback=replyMake('textarea');copyFallback.readOnly=true;copyFallback.hidden=true;copyFallback.setAttribute('aria-label','Text ready to copy');const actions=replyMake('div');actions.className='actions';actions.append(copyAddress,copyDraft,replyClose);replyBody.append(replyTitle,explanation,replyLabel('Reply address',replyAddress),replyLabel('Subject',subject),replyLabel('Reply message',message),replyStatus,copyFallback,actions);replyDialog.append(replyBody);section.append(replyDialog);
  function wipeReply(){replyDraft=null;replyAddress.value=subject.value=message.value=copyFallback.value='';copyFallback.hidden=true;replyStatus.textContent='';copyAddress.disabled=copyDraft.disabled=subject.disabled=message.disabled=false;if(replyDialog.open)replyDialog.close();}
  replyClose.onclick=wipeReply;replyDialog.addEventListener('close',wipeReply);
  const onReplyHidden=()=>{if(document.hidden)wipeReply();};document.addEventListener('visibilitychange',onReplyHidden);window.addEventListener('pagehide',wipeReply,{once:true});
  const replyObserver=new MutationObserver(()=>{if(!section.isConnected){wipeReply();document.removeEventListener('visibilitychange',onReplyHidden);window.removeEventListener('pagehide',wipeReply);replyObserver.disconnect();}});replyObserver.observe(root,{childList:true,subtree:true});
  function sameReply(r,d){const p=replyProjection(r);return !!p&&JSON.stringify(p)===JSON.stringify(d);}
  function exactReply(result,d){if(result?.site?.pageId!==d.site||!Array.isArray(result.receipts)||result.receipts.length>20)return false;const matches=result.receipts.filter(x=>x?.id===d.receipt.id);return matches.length===1&&sameReply(matches[0],d.receipt);}
  async function openReply(b){
   if(contactBusy||!live()||!contactLoaded||!contactSite?.pageId||!b.isConnected||replyDialog.open)return;
   const found=contactRows.filter(r=>r.id===b.dataset.replyContact);if(found.length!==1)return;const receipt=replyProjection(found[0]);if(!receipt)return;
   const a=account,site=contactSite.pageId,n=++contactSeq;contactBusy=true;b.disabled=true;noteStatus.textContent='Checking the saved reply address…';
   const still=()=>live()&&a===account&&n===contactSeq&&contactSite?.pageId===site&&b.isConnected;
   try{const response=await contactCall({action:'inbox'},n);if(!still())return;if(!exactReply(response,{site,receipt})){noteStatus.textContent='The saved contact note or reply address could not be verified. Check contact notes again.';return;}
    replyDraft={account:a,site,receipt,button:b};replyAddress.value=receipt.replyEmail;subject.value='Re: '+topics[receipt.topic];message.value=(receipt.senderName.trim()?'Hi '+receipt.senderName.trim()+',':'Hello,')+'\n\nThanks for getting in touch.\n\n';replyStatus.textContent='Address verified. You can edit this unsent draft.';copyFallback.hidden=true;replyDialog.showModal();message.focus();
   }catch{if(still())noteStatus.textContent='The reply address could not be verified.';}finally{contactBusy=false;if(still())b.disabled=false;}
  }
  async function copyReply(addressOnly){
   const d=replyDraft;if(!d||!replyDialog.open||contactBusy||!live()||account!==d.account||contactSite?.pageId!==d.site)return wipeReply();
   const title=subject.value.trim(),body=message.value;if(!addressOnly&&!validDraft(title,body)){replyStatus.textContent='Enter a subject and reply message.';return;}
   const text=addressOnly?d.receipt.replyEmail:'Subject: '+title+'\n\n'+body;const n=++contactSeq;contactBusy=true;copyAddress.disabled=copyDraft.disabled=subject.disabled=message.disabled=true;copyFallback.hidden=true;copyFallback.value='';replyStatus.textContent='Rechecking the contact note before copying…';
   const still=()=>live()&&replyDraft===d&&replyDialog.open&&account===d.account&&contactSite?.pageId===d.site&&n===contactSeq&&d.button.isConnected;
   try{const response=await contactCall({action:'inbox'},n);if(!still()){wipeReply();return;}if(!exactReply(response,d)){wipeReply();noteStatus.textContent='The saved contact note or reply address changed. No text was copied.';return;}
    try{await navigator.clipboard.writeText(text);if(!still())return;replyStatus.textContent=addressOnly?'Reply address copied. No email sent.':'Response draft copied. No email sent.';}
    catch{if(still()){copyFallback.value=text;copyFallback.hidden=false;copyFallback.focus();copyFallback.select();replyStatus.textContent='Select and copy the verified text. No email sent.';}}
   }catch{if(still()){wipeReply();noteStatus.textContent='The contact note could not be verified. No text was copied.';}}
   finally{contactBusy=false;if(still())copyAddress.disabled=copyDraft.disabled=subject.disabled=message.disabled=false;}
  }
  copyAddress.onclick=()=>void copyReply(true);copyDraft.onclick=()=>void copyReply(false);
`;
export function patchContactReply(s){
 s=once(s,anchor,anchor+code);
 const a="data-download-contact=\"'+escape(r.id)+'\">Download private contact note</button>";
 s=once(s,a,a+"'+(replyProjection(r)?'<button type=\"button\" class=\"action\" data-reply-contact=\"'+escape(r.id)+'\">Draft reply</button>':'<span class=\"muted\">No usable reply address</span>')+'");
 return once(s,"   for(const b of noteList.querySelectorAll('[data-download-contact]'))","   for(const b of noteList.querySelectorAll('[data-reply-contact]'))b.onclick=()=>void openReply(b);\n   for(const b of noteList.querySelectorAll('[data-download-contact]'))");
}
export function mountContactReplyDraft(next){return {async fetch(req,env,ctx){
 const r=await next.fetch(req,env,ctx),u=new URL(req.url);if(r.status!==200||req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.get('mode')!=='account-pages'||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff)return r;
 const html=await r.text(),h=new Headers(r.headers);let csp=h.get('content-security-policy')||'',count=0;
 const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{if(!s.includes(anchor)||!s.includes('data-download-contact')||!csp.includes(hash(s)))return full;const t=patchContactReply(s);csp=csp.replace(hash(s),hash(t));count++;return '<script>'+t+'</script>'});if(count!==1)return new Response(html,r);h.set('content-security-policy',csp);h.delete('content-length');h.delete('etag');return new Response(out,{status:r.status,headers:h});
}}}
