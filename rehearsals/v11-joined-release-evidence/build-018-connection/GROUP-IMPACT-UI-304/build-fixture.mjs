import worker from './candidate/dist/server/index.js';import {writeFile} from 'node:fs/promises';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',g='66666666-6666-4666-8666-666666666666',h='77777777-7777-4777-8777-777777777777';
for(const kind of ['channel','collection']){
 const path='/v11/connected/stream-bandit-'+kind+'s-v11.0.001-build-018-test.html';
 const r=await worker.fetch(new Request(o+path,{headers:{'oai-authenticated-user-id':'fictional'}}),{V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}});if(r.status!==200)throw Error(r.status);
 const mock=`<script>
sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));
const kind=${JSON.stringify(kind)},g=${JSON.stringify(g)},h=${JSON.stringify(h)},groups=[{id:g,kind,name:'Used fictional '+kind,titleCount:2,description:'Local only',placementCount:3},{id:h,kind,name:'Empty fictional '+kind,titleCount:0,description:'Local only',placementCount:0}];window.calls=[];window.impactMode='good';
window.fetch=async(u,o={})=>{let v;try{v=JSON.parse(o.body)}catch{};const path=new URL(u,location.href).pathname;window.calls.push({path,v});
 if(path.endsWith('/private-creator-groups')&&v.kind===kind&&v.action==='read')return Response.json({ok:true,groups});
 if(path.endsWith('/private-group-impact')&&v.kind===kind&&v.action==='read'&&[g,h].includes(v.groupId)){
  const mode=window.impactMode;if(mode==='hold')await new Promise(resolve=>window.releaseImpact=resolve);
  if(mode==='denied')return Response.json({ok:false},{status:403});
  if(mode==='error')return Response.json({ok:false},{status:503});
  if(mode==='malformed')return Response.json({ok:true,groupId:v.groupId,kind,titleLinks:'2',draftWebsites:1,savedReleaseCopies:2});
  const used=v.groupId===g;return Response.json({ok:true,groupId:v.groupId,kind,titleLinks:used?2:mode==='changed'?1:0,draftWebsites:used?1:0,savedReleaseCopies:used?2:0});
 }
 if(path.endsWith('sb-v11-browse-read'))return Response.json({ok:true,movies:[],channels:[],collections:[]});
 if(path.includes('group-membership')||path.includes('private-group-drafts'))return Response.json({ok:true,revision:0,groups:[],choices:[]});
 return Response.json({ok:false},{status:404});
};</script>`;
 await writeFile('fixture/dist/'+kind+'s.html',(await r.text()).replace('<head>','<head>'+mock));
}
