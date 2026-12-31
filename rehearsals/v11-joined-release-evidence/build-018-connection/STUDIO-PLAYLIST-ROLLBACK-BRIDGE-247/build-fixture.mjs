import worker from './base/dist/server/index.js';import {writeFile} from 'node:fs/promises';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',base='/v11/connected/stream-bandit-',suffix='-v11.0.001-build-018-test.html',page='66666666-6666-4666-8666-666666666666';
const mock=`<script>
sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));
const id='55555555-5555-4555-8555-555555555555',page='66666666-6666-4666-8666-666666666666',gid='11111111-1111-4111-8111-111111111111',items=[{id:'33333333-3333-4333-8333-333333333333',title:'First fictional upload',privateUpload:true},{id:'22222222-2222-4222-8222-222222222222',title:'Second fictional published title',privateUpload:false}];
const key='fictional-studio-bridge247';function record(){return JSON.parse(localStorage.getItem(key)||'null')||{ok:true,siteId:id,revision:1,state:{forms:[],pages:[{id:page,createdByRequest:'88888888-8888-4888-8888-888888888888',title:'Fictional draft',mode:'video',placed:[],blocks:[{id:'77777777-7777-4777-8777-777777777777',type:'draft-playlist',sourceId:gid},{id:'88888888-8888-4888-8888-888888888888',type:'heading',text:'Keep this heading'}]},{id:'99999999-9999-4999-8999-999999999999',createdByRequest:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',title:'Other saved page',mode:'video',placed:[],blocks:[{id:'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',type:'draft-playlist',sourceId:gid}]}]}};}
function media(p){return p.blocks.filter(b=>b.type==='draft-playlist'&&b.sourceId===gid).map(b=>({blockId:b.id,type:b.type,id:gid,title:'Fictional private playlist',items}));}
window.fetch=async function(u,o={}){const path=new URL(u,location.href).pathname;let v;try{v=JSON.parse(o.body)}catch{};if(path.endsWith('/private-studio-sites')){
 const r=record(),p=r.state.pages.find(x=>x.id===v.pageId);
 if(v.action==='read')return Response.json(r);
 if(v.action==='media-candidates'&&v.kind==='draft-playlist')return Response.json({ok:false},{status:403});
 if(v.action==='save-blocks'&&p&&v.expectedRevision===r.revision){p.blocks=v.blocks;r.revision++;localStorage.setItem(key,JSON.stringify(r));return Response.json(r);}
 if(v.action==='page-view'&&p)return Response.json({ok:true,page:{id:p.id,title:p.title,revision:r.revision,forms:[],blocks:p.blocks,media:[]}});
 }return Response.json({ok:false},{status:404});};
</script>`;
for(const [name,q] of [['studio','?mode=account-tool&tool=pages'],['site-preview','?mode=account-pages&page='+page]]){
 const path=base+name+suffix;const r=await worker.fetch(new Request(o+path+q,{headers:{'oai-authenticated-user-id':'fictional'}}),{V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}});if(r.status!==200)throw Error(r.status);
 const html=(await r.text()).replace('<head>','<head>'+mock);await writeFile('fixture/dist/'+path.split('/').pop(),html);if(name==='studio')await writeFile('fixture/dist/index.html',html);
}
