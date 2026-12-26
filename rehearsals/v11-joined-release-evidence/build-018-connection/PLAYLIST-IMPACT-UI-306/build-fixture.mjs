import worker from './candidate/dist/server/index.js';import {writeFile} from 'node:fs/promises';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-playlists-v11.0.001-build-018-test.html';
const r=await worker.fetch(new Request(o+path,{headers:{'oai-authenticated-user-id':'fictional'}}),{V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}});if(r.status!==200)throw Error(r.status);
const mock=`<script>
sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));
const p='66666666-6666-4666-8666-666666666666',c='77777777-7777-4777-8777-777777777777',u='88888888-8888-4888-8888-888888888888',lp='99999999-9999-4999-8999-999999999999',old='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',items=[{id:'33333333-3333-4333-8333-333333333333',title:'Fictional upload',privateUpload:true},{id:'22222222-2222-4222-8222-222222222222',title:'Fictional published title',privateUpload:false}],order=items.map(x=>x.id);
let drafts=[{id:p,legacyId:null,revision:7,name:'Fictional standalone',parentAvailable:true,placementCount:0},{id:c,legacyId:lp,revision:3,name:'Fictional copied',parentAvailable:true,placementCount:2},{id:u,legacyId:old,revision:5,name:'Unavailable original playlist',parentAvailable:false,placementCount:1}];window.calls=[];window.impactMode='good';window.fixtureItems=items;window.fixtureDrafts=()=>drafts;
window.fetch=async(url,o={})=>{let v;try{v=JSON.parse(o.body)}catch{};const path=new URL(url,location.href).pathname;window.calls.push({path,v});
 if(path.endsWith('/private-mixed-playlist-draft')){
  if(v.action==='choices')return Response.json({ok:true,parents:[{id:lp,name:'Fictional copied original'}],drafts,titles:items,moreParents:false,moreTitles:false});
  if(v.action==='standalone-read'&&v.draftId===p)return Response.json({ok:true,legacyId:null,draftId:p,revision:7,base:[],ordered:order,state:'private-draft'});
  if(v.action==='read'&&v.legacyId===lp)return Response.json({ok:true,legacyId:lp,draftId:c,revision:3,base:[items[1].id],ordered:order,state:'private-draft'});
  if(v.action==='discard'&&v.draftId===p&&v.revision===7&&v.confirm===true){drafts=drafts.filter(x=>x.id!==p);return Response.json({ok:true,id:p,discarded:true});}
 }
 if(path.endsWith('/private-playlist-impact')&&v.action==='read'){
  const d=drafts.find(x=>x.id===v.draftId&&x.revision===v.revision);if(!d)return Response.json({ok:false},{status:403});
  const mode=window.impactMode;if(mode==='hold')await new Promise(resolve=>window.releaseImpact=resolve);
  if(mode==='denied')return Response.json({ok:false},{status:403});if(mode==='error')return Response.json({ok:false},{status:503});
  return Response.json({ok:true,draftId:d.id,revision:mode==='stale'?d.revision+1:d.revision,isCopy:d.legacyId!==null,titleLinks:mode==='malformed'?'2':2,draftWebsites:d.id===c?1:mode==='changed'?1:0,savedReleaseCopies:d.id===c||d.id===u?1:0});
 }
 if(path.endsWith('sb-v11-browse-read'))return Response.json({ok:true,movies:[],playlists:[]});
 if(path.includes('group-membership')||path.includes('private-group-drafts'))return Response.json({ok:true,revision:0,groups:[],choices:[]});
 return Response.json({ok:false},{status:404});
};</script>`;
await writeFile('fixture/dist/index.html',(await r.text()).replace('<head>','<head>'+mock));
