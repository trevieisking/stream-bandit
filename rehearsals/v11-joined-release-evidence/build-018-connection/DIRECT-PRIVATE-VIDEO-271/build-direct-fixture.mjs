import worker from './candidate/dist/server/index.js';import {writeFile} from 'node:fs/promises';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',base='/v11/connected/stream-bandit-',suffix='-v11.0.001-build-018-test.html',page='66666666-6666-4666-8666-666666666666';
const mock=`<script>
sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));
const site='55555555-5555-4555-8555-555555555555',page='66666666-6666-4666-8666-666666666666',items=[{id:'33333333-3333-4333-8333-333333333333',title:'Fictional private first',privateUpload:true},{id:'22222222-2222-4222-8222-222222222222',title:'Fictional private second',privateUpload:true}];
const key='fictional-direct-placement271';function record(){return JSON.parse(localStorage.getItem(key)||'null')||{ok:true,siteId:site,revision:1,state:{design:{title:'Fictional film website',description:'Local fixture',nav:'top',theme:{background:'#ffffff',menu:'#123456',menuText:'#ffffff',text:'#111111'},brand:{header:'',footer:'',logo:''}},forms:[],pages:[{id:page,createdByRequest:'88888888-8888-4888-8888-888888888888',title:'Fictional draft',mode:'video',placed:[],blocks:[]}]}};}
function media(p){return p.blocks.filter(b=>b.type==='draft-video'&&items.some(t=>t.id===b.sourceId)).map(b=>{const t=items.find(x=>x.id===b.sourceId);return {blockId:b.id,type:b.type,id:t.id,title:t.title,items:[t]};});}
window.fetch=async function(u,o={}){const path=new URL(u,location.href).pathname;let v;try{v=JSON.parse(o.body)}catch{};if(path.endsWith('/private-studio-sites')){
 const r=record(),p=r.state.pages.find(x=>x.id===v.pageId);
 if(v.action==='read')return Response.json(r);
 if(v.action==='media-candidates')return Response.json({ok:true,choices:v.kind==='draft-video'?items.map(t=>({type:'draft-video',id:t.id,title:t.title,items:[t]})):[]});
 if(v.action==='save-blocks'&&p&&v.expectedRevision===r.revision){p.blocks=v.blocks;r.revision++;localStorage.setItem(key,JSON.stringify(r));return Response.json(r);}
 if(v.action==='compose-page'&&v.expectedRevision===r.revision&&v.mode==='video'){const newPage={id:crypto.randomUUID(),createdByRequest:v.requestId,title:v.title,mode:v.mode,inMenu:v.inMenu,placed:[],blocks:v.blocks};r.state.pages.push(newPage);r.revision++;localStorage.setItem(key,JSON.stringify(r));return Response.json({...r,selectedPageId:newPage.id});}
 if(v.action==='page-view'&&p)return Response.json({ok:true,page:{id:p.id,title:p.title,revision:r.revision,forms:[],blocks:p.blocks,media:media(p),design:r.state.design,menuPages:r.state.pages.map(x=>({id:x.id,title:x.title}))}});
 }if(path.endsWith('/studio-release-candidates')&&v.action==='list'){const r=record();return Response.json({ok:true,siteId:r.siteId,revision:r.revision,candidates:[]});}return Response.json({ok:false},{status:404});};
</script>`;
for(const [name,q,out] of [['studio','?mode=account-tool&tool=pages','index.html'],['site-preview','?mode=account-pages&page='+page,'stream-bandit-site-preview'+suffix],['studio','','stream-bandit-studio'+suffix]]){const path=base+name+suffix,r=await worker.fetch(new Request(o+path+q,{headers:{'oai-authenticated-user-id':'fictional'}}),{V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}});if(r.status!==200)throw Error(r.status);await writeFile('fixture/dist/'+out,(await r.text()).replace('<head>','<head>'+mock));}
