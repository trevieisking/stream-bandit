import{privateReviewHtml}from './base/dist/server/creator-review-edit018.mjs';import{writeFile}from'node:fs/promises';
const mock=`<script>
sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));
const channels=[{id:'11111111-1111-4111-8111-111111111111',title:'Fictional channel',role:'creator'}],sites=[{id:'22222222-2222-4222-8222-222222222222',title:'Fictional site A'},{id:'33333333-3333-4333-8333-333333333333',title:'Fictional site B'}],videos=[{id:'44444444-4444-4444-8444-444444444444',title:'Fictional upload'}];
const read=()=>JSON.parse(sessionStorage.getItem('fixture-own-receipts')||'[]'),save=rows=>sessionStorage.setItem('fixture-own-receipts',JSON.stringify(rows));
if(!sessionStorage.getItem('fixture-own-receipts'))save([{id:'55555555-5555-4555-8555-555555555555',siteTitle:'Fictional site A',channelTitle:'Fictional channel',videoTitle:'Fictional ready upload',status:'Pending',revision:1,reviewNote:'',decidedAt:null},{id:'66666666-6666-4666-8666-666666666666',siteTitle:'Fictional site B',channelTitle:'Fictional channel',videoTitle:'Fictional changed upload',status:'Pending',revision:1,reviewNote:'',decidedAt:null}]);
window.fetch=async(u,o={})=>{let v;try{v=JSON.parse(o.body)}catch{};if(new URL(u,location.href).pathname.endsWith('/creator-review')){
if(v.action==='overview')return Response.json({ok:true,channels,videos,reviewChannels:channels,mine:[],review:[],published:[]});
if(v.action==='own-site-review-list')return Response.json({ok:true,memberIntakeEnabled:false,receipts:read()});
if(v.action==='own-site-review-decision-check'){const r=read().find(x=>x.id===v.receiptId);return Response.json({ok:true,receipt:r,readiness:r.status!=='Pending'?'not-pending':r.videoTitle.includes('changed')?'source-changed':'ready',memberIntakeEnabled:false,publicAccessEnabled:false});}
if(['own-site-review-approve','own-site-review-decline'].includes(v.action)){const rows=read(),r=rows.find(x=>x.id===v.receiptId);if(!r||r.status!=='Pending'||v.confirm!==true||v.expectedRevision!==r.revision||v.action==='own-site-review-approve'&&r.videoTitle.includes('changed'))return Response.json({}, {status:409});r.status=v.action==='own-site-review-approve'?'Approved':'Declined';r.revision++;r.reviewNote=v.note;r.decidedAt=new Date().toISOString();save(rows);return Response.json({ok:true,receipt:r,memberIntakeEnabled:false,publicAccessEnabled:false});}
if(v.action==='own-site-review-withdraw'){const rows=read(),r=rows.find(x=>x.id===v.receiptId);if(!r||v.confirm!==true)return Response.json({}, {status:409});r.status='Withdrawn';r.revision=2;save(rows);return Response.json({ok:true,memberIntakeEnabled:false,receipt:r});}
const c=channels.find(c=>c.id===v.channelId);if(!c)return Response.json({}, {status:403});
if(v.action==='destination-read')return Response.json({ok:true,channelId:c.id,channelTitle:c.title,configured:true,revision:1,acceptIntent:true,intakeEnabled:false});
if(v.action==='site-destination-list')return Response.json({ok:true,channelId:c.id,sites,channelIntent:true,intakeEnabled:false});
const site=sites.find(s=>s.id===v.siteId);if(!site)return Response.json({}, {status:403});
if(v.action==='site-destination-read')return Response.json({ok:true,channelId:c.id,siteId:site.id,siteTitle:site.title,channelIntent:true,bindIntent:site.id===sites[0].id,revision:1,intakeEnabled:false});
if(v.action==='own-site-review-submit'&&site.id===sites[0].id&&v.confirm===true){const rows=read(),r={id:'55555555-5555-4555-8555-555555555555',siteTitle:site.title,channelTitle:c.title,videoTitle:videos[0].title,status:'Pending',revision:1};if(!rows.length)save([r]);return Response.json({ok:true,memberIntakeEnabled:false,receipt:read()[0]});}
}return Response.json({ok:false},{status:404});};
</script>`;
await writeFile('fixture/dist/index.html',privateReviewHtml.replace('<head>','<head>'+mock));
