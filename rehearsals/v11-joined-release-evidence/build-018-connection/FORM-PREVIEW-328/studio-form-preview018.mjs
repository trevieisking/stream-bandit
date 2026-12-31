import {createHash} from 'node:crypto';
import {formUsageScript,formUsageHash} from './form-usage-review018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html';
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Exact Forms tool anchor changed');return s.replace(a,()=>b);};
let script=formUsageScript;
// Preserve the established form editor and Duplicate action. Add a non-submitting preview of the current unsaved fields.
script=once(script," q(root,'#newSiteForm').onclick=()=>open(null);",String.raw`
 const previewButton=document.createElement('button');previewButton.type='button';previewButton.className='action';previewButton.textContent='Preview form';q(root,'#addFormField').after(previewButton);
 const peek=document.createElement('dialog');peek.id='unsavedFormPreview';peek.setAttribute('aria-labelledby','unsavedFormPreviewHeading');
 const peekHead=document.createElement('h3');peekHead.id='unsavedFormPreviewHeading';peekHead.textContent='Unsaved form preview';
 const peekBody=document.createElement('div');peekBody.className='v11-dialog-scroll';
 const peekFooter=document.createElement('div');peekFooter.className='v11-dialog-footer';const back=document.createElement('button');back.type='button';back.className='action primary';back.textContent='Back to form editor';peekFooter.append(back);
 peek.append(peekHead,peekBody,peekFooter);root.append(peek);
 let peekWatch=null;
 const clearPeek=()=>{clearInterval(peekWatch);peekWatch=null;peekBody.replaceChildren();if(peek.open)peek.close();};
 back.onclick=clearPeek;peek.addEventListener('cancel',e=>{e.preventDefault();clearPeek();});peek.addEventListener('close',()=>{clearInterval(peekWatch);peekWatch=null;peekBody.replaceChildren();if(dialog.open&&previewButton.isConnected)previewButton.focus();});
 previewButton.onclick=()=>{
  if(!dialog.open||peek.open||!own(s.id)||document.hidden)return;
  const name=title.value.trim()||'Untitled form',candidate=siteForms([{id:'form-0',title:name,pages:[],fields}])[0];
  // siteForms may omit invalid rows; never imply an incomplete field was included.
  if(!candidate||candidate.fields.length!==fields.length||fields.some(f=>!text(f.label,120)||(f.type==='link'&&!safeHref(f.url))||choiceTypes.has(f.type)&&optionsOf(f.options).length<2)){
   fail.textContent='Add a question or text to every field and at least two choices where needed before previewing.';return;
  }
  fail.textContent='';peekBody.replaceChildren();
  const note=document.createElement('p');note.textContent='This shows how the current unsaved questions look to a visitor. Nothing is saved, submitted or added to a page.';
  const frame=document.createElement('fieldset');frame.disabled=true;frame.className='sidefield';frame.innerHTML=placedForms({forms:[candidate]},'preview',false,candidate.id);
  for(const p of frame.querySelectorAll('section.site-custom-form > p.muted'))p.remove();
  for(const a of frame.querySelectorAll('a')){a.removeAttribute('href');a.removeAttribute('target');a.setAttribute('aria-disabled','true');a.tabIndex=-1;}
  for(const submit of frame.querySelectorAll('button[type=submit]')){submit.disabled=true;submit.textContent='Submit (preview only)';}
  for(const f of frame.querySelectorAll('form'))f.onsubmit=e=>e.preventDefault();
  peekBody.append(note,frame);peek.showModal();back.focus();
  peekWatch=setInterval(()=>{if(!peek.isConnected||!peek.open){clearInterval(peekWatch);peekWatch=null;return;}if(!own(s.id)||document.hidden){clearPeek();safeUnavailable(root,'studio');}},250);
 };
 q(root,'#newSiteForm').onclick=()=>open(null);
`);
export const formPreviewScript=script,formPreviewHash="'sha256-"+createHash('sha256').update(script).digest('base64')+"'";
const style='<style>#unsavedFormPreview[open]{box-sizing:border-box;position:fixed;inset:0;width:calc(100% - .5rem);height:calc(100dvh - .5rem);max-width:none;max-height:none;margin:auto;overflow:hidden;display:flex;flex-direction:column;background:var(--surface,#fff);color:var(--ink,#15234d);padding:clamp(.65rem,1.25vw,1.25rem)}#unsavedFormPreview fieldset{min-width:0;max-width:100%;overflow-wrap:anywhere}#unsavedFormPreview input:not([type=checkbox]):not([type=radio]),#unsavedFormPreview select,#unsavedFormPreview textarea{width:100%;box-sizing:border-box}</style>';
export function mountFormPreview(worker){return{async fetch(req,env,ctx){const r=await worker.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.get('mode')!=='account-tool'||u.searchParams.get('tool')!=='forms'||r.status!==200)return r;
 const html=await r.text(),h=new Headers(r.headers),csp=h.get('content-security-policy')??'';if(!html.includes('<script>'+formUsageScript+'</script>')||!csp.includes(formUsageHash))return new Response(html,r);
 h.set('content-security-policy',csp.replace(formUsageHash,formPreviewHash));h.delete('content-length');h.delete('etag');return new Response(html.replace('</head>',style+'</head>').replace(formUsageScript,()=>formPreviewScript),{status:r.status,headers:h});
}};}
