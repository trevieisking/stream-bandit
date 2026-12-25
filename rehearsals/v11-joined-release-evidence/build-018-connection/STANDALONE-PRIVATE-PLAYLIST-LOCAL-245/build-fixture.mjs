import worker from './base/dist/server/index.js';import {writeFile} from 'node:fs/promises';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',prefix='/v11/connected/stream-bandit-',suffix='-v11.0.001-build-018-test.html',page='66666666-6666-4666-8666-666666666666';
const mock=`<script>
sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));
const storage='fictional-standalone-245',pageKey='fictional-standalone-page-245',episode='33333333-3333-4333-8333-333333333333',page='66666666-6666-4666-8666-666666666666',site='55555555-5555-4555-8555-555555555555';
const get=()=>JSON.parse(localStorage.getItem(storage)||'null'),put=d=>localStorage.setItem(storage,JSON.stringify(d)),title={id:episode,title:'Fictional first episode',privateUpload:true};
const projection=d=>({ok:true,legacyId:null,draftId:d.id,revision:d.revision,base:[],ordered:d.order,state:'private-draft'});
function record(){return JSON.parse(localStorage.getItem(pageKey)||'null')||{ok:true,siteId:site,revision:1,state:{forms:[],pages:[{id:page,createdByRequest:'88888888-8888-4888-8888-888888888888',title:'Fictional website',mode:'video',placed:[],blocks:[]}]}};}
const item=()=>({id:episode,title:title.title,description:'Fictional saved upload',year:'2026',genres:[],state:'saved',duration:6,visibilityIntent:'private',revision:'2026-12-24T12:00:00.000Z',director:'',cast:'',ageRating:'',cover:null});
window.fetch=async function(u,o={}){const path=new URL(u,location.href).pathname;let v;try{v=JSON.parse(o.body)}catch{};let d=get();
 if(path.endsWith('/private-mixed-playlist-draft')){
  if(v.action==='choices')return Response.json({ok:true,parents:[],drafts:d?[{id:d.id,legacyId:null,revision:d.revision,name:d.name,parentAvailable:true,placementCount:0}]:[],titles:[title],moreParents:false,moreTitles:false});
  if(v.action==='standalone-create'){if(d&&d.id!==v.draftId)return Response.json({ok:false},{status:409});if(!d){d={id:v.draftId,name:v.name,revision:1,order:[]};put(d);}return Response.json(projection(d));}
  if(v.action==='standalone-read'&&d?.id===v.draftId)return Response.json(projection(d));
  if(v.action==='standalone-save'&&d?.id===v.draftId&&d.revision===v.revision){d.order=v.order;d.revision++;put(d);return Response.json(projection(d));}
 }
 if(path.endsWith('/private-upload-playlist-append')&&v.movieId===episode){if(v.action==='append'&&d?.id===v.draftId&&d.revision===v.revision&&!d.order.includes(episode)){d.order.push(episode);d.revision++;put(d);}return Response.json({ok:true,movieId:episode,groups:d?[{id:d.id,name:d.name,revision:d.revision,count:d.order.length,linked:d.order.includes(episode),canAdd:true}]:[]});}
 if(path.endsWith('/private-studio-sites')){const r=record(),p=r.state.pages.find(x=>x.id===v.pageId);
  if(v.action==='read')return Response.json(r);
  if(v.action==='media-candidates'&&v.kind==='draft-playlist')return Response.json({ok:true,choices:d?[{type:'draft-playlist',id:d.id,title:d.name,titleCount:d.order.length,items:[]}]:[]});
  if(v.action==='save-blocks'&&p&&v.expectedRevision===r.revision){p.blocks=v.blocks;r.revision++;localStorage.setItem(pageKey,JSON.stringify(r));return Response.json(r);}
  if(v.action==='page-view'&&p)return Response.json({ok:true,page:{id:p.id,title:p.title,revision:r.revision,forms:[],blocks:p.blocks,media:p.blocks.filter(b=>b.type==='draft-playlist'&&b.sourceId===d?.id).map(b=>({blockId:b.id,type:b.type,id:d.id,title:d.name,items:d.order.map(()=>title)}))}});
 }
 if(path.endsWith('sb-v11-browse-read'))return Response.json({ok:true,movies:[],playlists:[]});
 if(path.endsWith('sb-v11-owner-upload')){if(v.action==='check')return Response.json({ok:true,ready:true});if(v.action==='list-private-cards')return Response.json({ok:true,items:[item()]});if(v.action==='read-private')return Response.json({ok:true,item:item()});}
 if(path.endsWith('sb-v11-saves'))return Response.json({ok:true,saved:{watchlist:[],favourites:[],likes:[]}});
 if(path.includes('group-membership')||path.includes('private-group-drafts'))return Response.json({ok:true,revision:0,groups:[],choices:[]});
 return Response.json({ok:false},{status:404});
};
</script>`;
for(const [name,q] of [['playlists',''],['media-library',''],['studio','?mode=account-tool&tool=pages'],['site-preview','?mode=account-pages&page='+page]]){
 const path=prefix+name+suffix,r=await worker.fetch(new Request(o+path+q,{headers:{'oai-authenticated-user-id':'fictional'}}),{V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}});if(r.status!==200)throw Error(r.status);
 const html=(await r.text()).replace('<head>','<head>'+mock);await writeFile('fixture/dist/'+path.split('/').pop(),html);if(name==='playlists')await writeFile('fixture/dist/index.html',html);
}
