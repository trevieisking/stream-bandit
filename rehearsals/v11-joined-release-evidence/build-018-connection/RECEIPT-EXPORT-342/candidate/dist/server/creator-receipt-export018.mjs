import {createHash} from 'node:crypto';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-site-inbox-v11.0.001-build-018-test.html',cutoff=Date.UTC(2027,0,24);
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Receipt export anchor changed');return s.replace(a,()=>b);};
export function privateReceiptExport(r){
 if(!r||typeof r.form!=='string'||typeof r.pageTitle!=='string'||typeof r.submittedAt!=='string'||!Number.isFinite(Date.parse(r.submittedAt))||!Number.isSafeInteger(r.revision)||r.revision<0||!Array.isArray(r.answers)||r.answers.length>12||r.answers.some(a=>typeof a.label!=='string'||typeof a.value!=='string'||typeof a.type!=='string'))return null;
 return {format:'stream-bandit-private-form-test-receipt',version:1,private:true,form:r.form,page:r.pageTitle,submittedAt:r.submittedAt,formRevision:r.revision,answers:r.answers.map(a=>({label:a.label,type:a.type,value:a.value}))};
}
const anchor="  let selectedReceipt=null;";
const code=String.raw`
  const privateReceiptExport=`+privateReceiptExport.toString()+String.raw`;
  async function downloadPrivateReceipt(button){
   if(busy||!active()||!button.isConnected)return;const a=account,original=receipts.find(x=>x.id===button.dataset.downloadTestReceipt),projection=privateReceiptExport(original);if(!projection)return;
   busy=true;button.disabled=true;status.textContent='Checking the saved response…';
   const still=()=>active()&&account===a&&button.isConnected&&list.isConnected;
   try{
    const d=await call({action:'inbox'});if(!still())return;
    const fresh=Array.isArray(d?.receipts)?d.receipts.find(x=>x.id===original.id&&x.pageId===original.pageId&&x.formId===original.formId):null,verified=privateReceiptExport(fresh);
    if(!verified||JSON.stringify(verified)!==JSON.stringify(projection)){status.textContent='The saved response could not be verified. Reopen the inbox before downloading.';return;}
    const url=URL.createObjectURL(new Blob([JSON.stringify(verified,null,2)+'\n'],{type:'application/json;charset=utf-8'})),link=document.createElement('a');link.href=url;link.download='stream-bandit-private-form-response-'+new Date(verified.submittedAt).toISOString().slice(0,10)+'.json';link.hidden=true;document.body.append(link);try{link.click();}finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
    status.textContent='Private test response downloaded. Keep the file private.';
   }catch{if(still())status.textContent='The saved response could not be verified. Nothing was downloaded.';}finally{busy=false;if(still())button.disabled=false;}
  }
`;
function patch(s){
 s=once(s,anchor,anchor+code);
 const a="aria-label=\"Remove test response from '+escape(r.form)+'\">Remove test response</button>";
 s=once(s,a,a+"<button type=\"button\" class=\"action\" data-download-test-receipt=\"'+escape(r.id)+'\">Download private response</button>");
 return once(s,"   for(const button of list.querySelectorAll('[data-remove-test-receipt]'))","   for(const b of list.querySelectorAll('[data-download-test-receipt]'))b.onclick=()=>downloadPrivateReceipt(b);\n   for(const button of list.querySelectorAll('[data-remove-test-receipt]'))");
}
export function mountCreatorReceiptExport(worker){return{async fetch(req,env,ctx){const u=new URL(req.url),r=await worker.fetch(req,env,ctx);
 if(req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.get('mode')!=='account-pages'||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff||!r.headers.get('content-type')?.includes('text/html'))return r;
 const html=await r.text(),h=new Headers(r.headers);let csp=h.get('content-security-policy')??'',changed=0;
 const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{if(!s.includes(anchor)||!s.includes('data-remove-test-receipt')||!csp.includes(hash(s)))return full;const next=patch(s);csp=csp.replace(hash(s),hash(next));changed++;return '<script>'+next+'</script>';});
 if(changed!==1)return new Response(html,r);h.delete('content-length');h.delete('etag');h.set('content-security-policy',csp);return new Response(out,{status:r.status,headers:h});}};}
