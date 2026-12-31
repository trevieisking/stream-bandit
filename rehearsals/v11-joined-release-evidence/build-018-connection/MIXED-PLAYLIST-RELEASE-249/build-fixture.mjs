import worker from './base/dist/server/index.js';import {writeFile} from 'node:fs/promises';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html';
const r=await worker.fetch(new Request(o+path,{headers:{'oai-authenticated-user-id':'fictional'}}),{V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}});if(r.status!==200)throw Error(r.status);
const mock=`<script>
sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));
const siteId='55555555-5555-4555-8555-555555555555',page='66666666-6666-4666-8666-666666666666',gid='11111111-1111-4111-8111-111111111111',block='77777777-7777-4777-8777-777777777777',record={ok:true,siteId,revision:2,state:{design:{title:'Fictional garden site',description:'Local test only',nav:'top',theme:{background:'#ffffff',menu:'#123456',menuText:'#ffffff',text:'#111111'},brand:{header:'',footer:'',logo:''}},forms:[],pages:[{id:page,title:'Home',mode:'video',placed:[],blocks:[{id:block,type:'draft-playlist',sourceId:gid}]}]}};
let order=0,candidates=[];
window.fetch=async function(u,o={}){const path=new URL(u,location.href).pathname;let v;try{v=JSON.parse(o.body)}catch{};if(path.endsWith('/private-studio-sites')&&v.action==='read')return Response.json(record);
 if(path.endsWith('/studio-release-candidates')){
  if(v.action==='capture'&&!candidates.some(c=>c.order===order))candidates.push({id:order===0?'aaaaaaaa-aaaa-4111-8111-aaaaaaaaaaaa':'bbbbbbbb-bbbb-4111-8111-bbbbbbbbbbbb',revision:2,createdAt:new Date(Date.now()+order*1000).toISOString(),order});
  let evidence,frozenMedia,frozenAudience,releaseDeclarations;if(v.action==='inspect'){const c=candidates.find(x=>x.id===v.id);if(!c)return Response.json({ok:false},{status:404});evidence={revision:2,currentRevision:2,pageCount:1,formCount:0,hasDesign:true,comparison:c.order===order?'matches':'mismatch'};frozenMedia={revision:2,captured:true,groups:[{kind:'private-playlist',name:'Fictional private series',titles:c.order===0?['Fictional A','Fictional B']:['Fictional B','Fictional A']}]};frozenAudience={revision:2,captured:true,groups:[{kind:'private-playlist',groupIntent:'private',titles:c.order===0?['private','unspecified']:['unspecified','private']}]};releaseDeclarations={revision:2,captured:true,groups:[{kind:'private-playlist',titles:c.order===0?['private-plan','audience-unrecorded']:['audience-unrecorded','private-plan']}]};}
  if(v.action==='discard')candidates=candidates.filter(x=>x.id!==v.id);
  return Response.json({ok:true,siteId,revision:2,candidates:candidates.map(({id,revision,createdAt})=>({id,revision,createdAt})),...(evidence?{evidence,frozenMedia,frozenAudience,releaseDeclarations}:{})});
 }return Response.json({ok:false},{status:404});};
document.addEventListener('DOMContentLoaded',()=>{const b=document.createElement('button');b.textContent='Fictional QA: reorder list';b.onclick=()=>{order=1;b.textContent='Fictional order changed';};document.body.append(b);});
</script>`;
await writeFile('fixture/dist/index.html',(await r.text()).replace('<head>','<head>'+mock));
