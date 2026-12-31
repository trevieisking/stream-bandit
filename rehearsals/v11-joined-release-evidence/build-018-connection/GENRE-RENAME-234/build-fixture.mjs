import {creatorGenreToolbar,creatorGenreDialog,creatorGenreScript,creatorGenreStyle} from '../.sites-checkout/dist/server/private-creator-genres018.mjs';import {writeFile} from 'node:fs/promises';
const mock=`<script>
sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));
const id='11111111-1111-4111-8111-111111111111',title='33333333-3333-4333-8333-333333333333';
let row=JSON.parse(sessionStorage.getItem('genre-rename')||'null')||{id,name:'Fictional genre',assignedCount:1};
window.fetch=async(url,o)=>{if(url!=='/v11/api/private-creator-genres')return Response.json({},{status:404});const v=JSON.parse(o.body);if(v.action==='read')return Response.json({ok:true,genres:[row]});if(v.action==='titles'&&v.id===id)return Response.json({ok:true,id,name:row.name,assigned:[title],titles:[{id:title,title:'Fictional title',year:'2026',privateUpload:true}]});if(v.action==='rename'&&v.id===id){if(v.expectedName!==row.name)return Response.json({},{status:409});row.name=v.name;sessionStorage.setItem('genre-rename',JSON.stringify(row));return Response.json({ok:true,id,name:row.name,changed:true});}return Response.json({},{status:400});};
</script>`;
await writeFile('fixture/dist/index.html','<!doctype html><html><head><meta charset="UTF-8"><title>Fictional genre rename</title>'+creatorGenreStyle+mock+'</head><body>'+creatorGenreToolbar+creatorGenreDialog+'<script>'+creatorGenreScript+'</script></body></html>');
