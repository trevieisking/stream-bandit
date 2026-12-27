import {createHash} from 'node:crypto';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-site-inbox-v11.0.001-build-018-test.html',cutoff=Date.UTC(2027,0,24);
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Contact export anchor changed');return s.replace(a,()=>b);};
export function privateContactExport(r){
 if(!r||r.kind!=='contact'||!['bug','rating','praise','concern','idea','other'].includes(r.topic)||typeof r.body!=='string'||typeof r.senderName!=='string'||typeof r.replyEmail!=='string'||typeof r.feedbackDate!=='string'||!/^\d{4}-\d\d-\d\d$/.test(r.feedbackDate)||!Number.isFinite(Date.parse(r.feedbackDate))||typeof r.submittedAt!=='string'||!Number.isFinite(Date.parse(r.submittedAt))||!(r.rating===null||Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5)||typeof r.screenshot!=='string')return null;
 return {format:'stream-bandit-private-contact-test-receipt',version:1,private:true,topic:r.topic,rating:r.rating,message:r.body,feedbackDate:r.feedbackDate,submittedAt:r.submittedAt,senderName:r.senderName,replyDetails:r.replyEmail,attachment:r.screenshot?'Screenshot omitted from this download':'No screenshot'};
}
const anchor="  const topics={bug:'Bug report',rating:'Site rating',praise:'Praise',concern:'Concern',idea:'Suggestion',other:'Other'};";
const code=String.raw`
  const privateContactExport=`+privateContactExport.toString()+String.raw`;
  async function downloadContactNote(b){
   if(contactBusy||!live()||!contactLoaded||!contactSite?.pageId||!b.isConnected)return;const a=account,site=contactSite.pageId,old=contactRows.find(r=>r.id===b.dataset.downloadContact),projection=privateContactExport(old);if(!projection)return;
   const n=++contactSeq;contactBusy=true;b.disabled=true;noteStatus.textContent='Checking the saved contact note…';
   const still=()=>live()&&account===a&&n===contactSeq&&contactSite?.pageId===site&&b.isConnected;
   try{const result=await contactCall({action:'inbox'},n);if(!still())return;const fresh=result?.site?.pageId===site&&Array.isArray(result.receipts)?result.receipts.find(r=>r.id===old.id):null,verified=privateContactExport(fresh);
    if(!verified||JSON.stringify(verified)!==JSON.stringify(projection)){noteStatus.textContent='The saved contact note could not be verified. Check your contact notes again.';return;}
    const url=URL.createObjectURL(new Blob([JSON.stringify(verified,null,2)+'\n'],{type:'application/json;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='stream-bandit-private-contact-note-'+new Date(verified.submittedAt).toISOString().slice(0,10)+'.json';a.hidden=true;document.body.append(a);try{a.click();}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
    noteStatus.textContent='Private contact note downloaded. Keep the file private.';
   }catch{if(still())noteStatus.textContent='The saved contact note could not be verified. Nothing was downloaded.';}finally{contactBusy=false;if(still())b.disabled=false;}
  }
`;
function patch(s){
 s=once(s,anchor,anchor+code);
 const a="data-delete-contact=\"'+escape(r.id)+'\">Remove test note…</button>";
 s=once(s,a,a+"<button type=\"button\" class=\"action\" data-download-contact=\"'+escape(r.id)+'\">Download private contact note</button>");
 return once(s,"   for(const b of noteList.querySelectorAll('[data-delete-contact]'))","   for(const b of noteList.querySelectorAll('[data-download-contact]'))b.onclick=()=>downloadContactNote(b);\n   for(const b of noteList.querySelectorAll('[data-delete-contact]'))");
}
export function mountCreatorContactExport(worker){return{async fetch(req,env,ctx){const u=new URL(req.url),r=await worker.fetch(req,env,ctx);
 if(req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.get('mode')!=='account-pages'||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff||!r.headers.get('content-type')?.includes('text/html'))return r;
 const html=await r.text(),h=new Headers(r.headers);let csp=h.get('content-security-policy')??'',changed=0;
 const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{if(!s.includes(anchor)||!s.includes('data-delete-contact')||!csp.includes(hash(s)))return full;const next=patch(s);csp=csp.replace(hash(s),hash(next));changed++;return '<script>'+next+'</script>';});
 if(changed!==1)return new Response(html,r);h.delete('content-length');h.delete('etag');h.set('content-security-policy',csp);return new Response(out,{status:r.status,headers:h});}};}
