import {createHash} from 'node:crypto';
import {screenshotOk} from './site-receipts018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-site-inbox-v11.0.001-build-018-test.html',cutoff=Date.UTC(2027,0,24);
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'",once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Contact screenshot anchor changed');return s.replace(a,()=>b);};
export function screenshotProjection(r){
 const id=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(x);
 const bounded=(x,n)=>typeof x==='string'&&x.length<=n;
 if(!r||r.kind!=='contact'||!id(r.id)||!bounded(r.body,250)||!bounded(r.senderName,80)||!bounded(r.replyEmail,254)||!['bug','rating','praise','concern','idea','other'].includes(r.topic)||!bounded(r.feedbackDate,10)||!/^\d{4}-\d\d-\d\d$/.test(r.feedbackDate)||!Number.isFinite(Date.parse(r.feedbackDate))||!bounded(r.submittedAt,64)||!Number.isFinite(Date.parse(r.submittedAt))||!(r.rating===null||Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5)||typeof r.screenshot!=='string'||!r.screenshot||!screenshotOk(r.screenshot))return null;
 try{const b64=r.screenshot.slice(23);if(btoa(atob(b64))!==b64)return null;}catch{return null;}
 return {id:r.id,body:r.body,senderName:r.senderName,replyEmail:r.replyEmail,topic:r.topic,feedbackDate:r.feedbackDate,submittedAt:r.submittedAt,rating:r.rating,screenshot:r.screenshot};
}
const anchor="  const topics={bug:'Bug report',rating:'Site rating',praise:'Praise',concern:'Concern',idea:'Suggestion',other:'Other'};";
const code=String.raw`
  const screenshotOk=`+screenshotOk.toString()+String.raw`;
  const screenshotProjection=`+screenshotProjection.toString()+String.raw`;
  async function downloadContactScreenshot(b){
   if(contactBusy||!live()||!contactLoaded||!contactSite?.pageId||!b.isConnected)return;
   const a=account,site=contactSite.pageId,rows=contactRows.filter(r=>r.id===b.dataset.downloadScreenshot),p=rows.length===1?screenshotProjection(rows[0]):null;
   if(!p)return;const n=++contactSeq;contactBusy=true;b.disabled=true;noteStatus.textContent='Checking the saved private screenshot…';
   const still=()=>live()&&account===a&&n===contactSeq&&contactSite?.pageId===site&&b.isConnected;
   try{const result=await contactCall({action:'inbox'},n);if(!still())return;const found=result?.site?.pageId===site&&Array.isArray(result.receipts)&&result.receipts.length<=20?result.receipts.filter(r=>r?.id===p.id):[],fresh=found.length===1?screenshotProjection(found[0]):null;
    if(!fresh||JSON.stringify(fresh)!==JSON.stringify(p)){noteStatus.textContent='The screenshot or saved contact note changed or is unavailable. Nothing was downloaded.';return;}
    const bytes=Uint8Array.from(atob(fresh.screenshot.slice(23)),ch=>ch.charCodeAt(0)),url=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'})),link=document.createElement('a');link.href=url;link.download='stream-bandit-private-screenshot-'+new Date(fresh.submittedAt).toISOString().slice(0,10)+'.jpg';link.hidden=true;document.body.append(link);try{if(still())link.click();}finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
    if(still())noteStatus.textContent='Private screenshot downloaded. Keep the image private.';
   }catch{if(still())noteStatus.textContent='Could not verify the screenshot. Nothing was downloaded.';}finally{contactBusy=false;if(still())b.disabled=false;}
  }
`;
export function enhanceScreenshot(s){
 s=once(s,anchor,anchor+code);
 const a="data-download-contact=\"'+escape(r.id)+'\">Download private contact note</button>";
 s=once(s,a,a+"'+(screenshotProjection(r)?'<button type=\"button\" class=\"action\" data-download-screenshot=\"'+escape(r.id)+'\">Download private screenshot</button>':'')+'");
 return once(s,"   for(const b of noteList.querySelectorAll('[data-download-contact]'))","   for(const b of noteList.querySelectorAll('[data-download-screenshot]'))b.onclick=()=>void downloadContactScreenshot(b);\n   for(const b of noteList.querySelectorAll('[data-download-contact]'))");
}
export function mountContactScreenshot(next){return {async fetch(req,env,ctx){
 const r=await next.fetch(req,env,ctx),u=new URL(req.url);if(r.status!==200||req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.get('mode')!=='account-pages'||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff)return r;
 const html=await r.text(),h=new Headers(r.headers);let csp=h.get('content-security-policy')||'',count=0;
 const out=html.replace(/<script>([\s\S]*?)<\/script>/g,(full,s)=>{if(!s.includes(anchor)||!s.includes('data-download-contact')||!csp.includes(hash(s)))return full;const t=enhanceScreenshot(s);csp=csp.replace(hash(s),hash(t));count++;return '<script>'+t+'</script>'});if(count!==1)return new Response(html,r);h.set('content-security-policy',csp);h.delete('content-length');h.delete('etag');return new Response(out,{status:r.status,headers:h});
}}}
