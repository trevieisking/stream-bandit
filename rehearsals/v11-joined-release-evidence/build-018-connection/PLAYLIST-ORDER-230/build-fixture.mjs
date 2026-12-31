import {playlistEditorToolbar,playlistEditorDialog,playlistEditorScript,playlistEditorStyle} from '../.sites-checkout/dist/server/private-playlist-editor018.mjs';
import {writeFile} from 'node:fs/promises';
const mock=`<script>
sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));
const ids=['11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222','33333333-3333-4333-8333-333333333333'],titles=ids.map((id,i)=>({id,title:'Fictional '+(i+1),year:'2026'}));
let lists=JSON.parse(sessionStorage.getItem('playlistOrderFixture')||'null')||[{id:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',name:'Fictional playlist',description:'',items:[...ids]},{id:'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',name:'Unavailable playlist',description:'',items:[ids[0],'99999999-9999-4999-8999-999999999999']}];
window.fetch=async(url,o)=>{if(url!=='/v11/api/private-playlist-editor')return Response.json({},{status:404});let v=JSON.parse(o.body);if(v.action==='read')return Response.json({ok:true,playlists:lists,titles,privateUploadCount:0});if(v.action==='reorder'){const row=lists.find(x=>x.id===v.id);if(!row||JSON.stringify(row.items)!==JSON.stringify(v.expectedIds))return Response.json({},{status:409});row.items=[...v.movieIds];sessionStorage.setItem('playlistOrderFixture',JSON.stringify(lists));return Response.json({ok:true,id:row.id,items:row.items,reordered:true});}return Response.json({},{status:400});};
</script>`;
await writeFile('fixture/dist/index.html','<!doctype html><html><head><meta charset="UTF-8"><title>Fictional playlist reorder</title>'+playlistEditorStyle+mock+'</head><body>'+playlistEditorToolbar+playlistEditorDialog+'<script>'+playlistEditorScript+'</script></body></html>');
