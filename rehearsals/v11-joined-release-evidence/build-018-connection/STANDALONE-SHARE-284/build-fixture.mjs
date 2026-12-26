import worker from './candidate/dist/server/index.js';import {writeFile} from 'node:fs/promises';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-playlists-v11.0.001-build-018-test.html',p='66666666-6666-4666-8666-666666666666';
const r=await worker.fetch(new Request(o+path+'?privateDraft='+p,{headers:{'oai-authenticated-user-id':'fictional'}}),{V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}});if(r.status!==200)throw Error(r.status);
const mock=`<script>
sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));
const p='66666666-6666-4666-8666-666666666666',items=[{id:'33333333-3333-4333-8333-333333333333',title:'First fictional upload',privateUpload:true},{id:'22222222-2222-4222-8222-222222222222',title:'Second fictional published title',privateUpload:false}],order=items.map(x=>x.id);let checks=0,name='Fictional private series',rev=7,description='A fictional series description',descriptionReads=0;
window.fetch=async(u,o={})=>{let v;try{v=JSON.parse(o.body)}catch{};const path=new URL(u,location.href).pathname;
 if(path.endsWith('/private-mixed-playlist-draft')){
  if(v.action==='choices')return Response.json({ok:true,parents:[],drafts:[{id:p,legacyId:null,revision:rev,name,parentAvailable:true,placementCount:0}],titles:items,moreParents:false,moreTitles:false});
  if(v.action==='standalone-read'&&v.draftId===p)return Response.json({ok:true,legacyId:null,draftId:p,revision:rev,base:[],ordered:order,state:'private-draft'});
  if(v.action==='standalone-save'&&v.draftId===p&&v.revision===rev){order.splice(0,order.length,...v.order);rev++;return Response.json({ok:true,legacyId:null,draftId:p,revision:rev,base:[],ordered:order,state:'private-draft'});}
  if(v.action==='standalone-rename'&&v.draftId===p&&v.revision===rev&&v.expectedName===name&&JSON.stringify(v.order)===JSON.stringify(order)){name=v.name;rev++;return Response.json({ok:true,draftId:p,revision:rev,name,ordered:order});}
  if(v.action==='standalone-description-read'&&v.draftId===p&&v.revision===rev&&v.name===name&&JSON.stringify(v.order)===JSON.stringify(order)){descriptionReads++;if(descriptionReads>1&&new URLSearchParams(location.search).has('stale'))return Response.json({}, {status:409});return Response.json({ok:true,draftId:p,revision:rev,name,ordered:order,description});}
  if(v.action==='standalone-description-save'&&v.draftId===p&&v.revision===rev&&v.name===name&&v.expectedDescription===description&&JSON.stringify(v.order)===JSON.stringify(order)){description=v.description;rev++;return Response.json({ok:true,draftId:p,revision:rev,name,ordered:order,description});}
  if(v.action==='playback-check'&&v.draftId===p&&v.legacyId===null&&v.revision===rev&&JSON.stringify(v.order)===JSON.stringify(order)){checks++;const queue=checks===1?items:[];return Response.json({ok:true,draftId:p,revision:rev,groupType:'draft-playlist',expectedCount:2,blocks:[{blockId:p,items:queue}],queue,unchecked:checks===1?0:1});}
 }
 if(path.endsWith('sb-v11-browse-read'))return Response.json({ok:true,movies:[],playlists:[]});
 if(path.includes('group-membership')||path.includes('private-group-drafts'))return Response.json({ok:true,revision:0,groups:[],choices:[]});
 return Response.json({ok:false},{status:404});
};</script>`;
await writeFile('fixture/dist/index.html',(await r.text()).replace('<head>','<head>'+mock));
