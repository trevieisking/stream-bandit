import worker from './base/dist/server/index.js';import{writeFile}from'node:fs/promises';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html';const r=await worker.fetch(new Request(origin+path,{headers:{'oai-authenticated-user-id':'fictional'}}),{V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}});if(r.status!==200)throw Error(r.status);
const mock=`<script>
sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));
let count=2;
window.fetch=async function(u,o={}){const p=new URL(u,location.href).pathname;if(p.endsWith('/studio-notifications'))return Response.json({ok:true,formResponses:1,contactNotes:3,pendingReview:4,pendingWebsiteReview:count});return Response.json({ok:false},{status:404});};
document.addEventListener('DOMContentLoaded',()=>{const b=document.createElement('button');b.textContent='Fictional QA: withdraw one own receipt';b.onclick=()=>{count=1;b.textContent='Fictional receipt withdrawn';};document.body.append(b);});
</script>`;
await writeFile('fixture/dist/index.html',(await r.text()).replace('<head>','<head>'+mock));
