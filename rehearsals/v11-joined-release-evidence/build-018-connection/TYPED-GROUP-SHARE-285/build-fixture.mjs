import worker from './candidate/dist/server/index.js';import {writeFile} from 'node:fs/promises';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',g='66666666-6666-4666-8666-666666666666',title='33333333-3333-4333-8333-333333333333';
for(const kind of ['channel','collection']){
 const path='/v11/connected/stream-bandit-'+kind+'s-v11.0.001-build-018-test.html',r=await worker.fetch(new Request(o+path+'?privateGroup='+g,{headers:{'oai-authenticated-user-id':'fixture'}}),{V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}});if(r.status!==200)throw Error(r.status);
 const mock=`<script>sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));
 const kind=${JSON.stringify(kind)},g=${JSON.stringify(g)},title=${JSON.stringify(title)},row={id:g,kind,name:'Fictional '+kind,description:'Saved fictional '+kind+' description',titleCount:1,placementCount:0};let shareReads=0;
 window.fetch=async(u,o={})=>{let v;try{v=JSON.parse(o.body)}catch{};const path=new URL(u,location.href).pathname;
 if(path.endsWith('/private-creator-groups')&&v.kind===kind){
 if(v.action==='read')return Response.json({ok:true,groups:[row]});
 if(v.action==='titles'&&v.id===g)return Response.json({ok:true,id:g,kind,name:row.name,ordered:[title],titles:[{id:title,title:'Fictional title',year:'2026',privateUpload:true}]});
 if(v.action==='share-read'&&v.id===g){shareReads++;if(shareReads>1&&new URLSearchParams(location.search).has('stale'))return Response.json({ok:true,id:g,kind,name:row.name,description:'Changed remotely',titleCount:1});return Response.json({ok:true,id:g,kind,name:row.name,description:row.description,titleCount:row.titleCount});}
 }
 if(path.endsWith('sb-v11-browse-read'))return Response.json({ok:true,movies:[],channels:[],collections:[]});return Response.json({ok:false},{status:404});};
 </script>`;
 await writeFile('fixture/dist/'+kind+'.html',(await r.text()).replace('<head>','<head>'+mock));
}
