import {creatorGroupToolbar,creatorGroupDialog,creatorGroupScript,creatorGroupStyle} from '../.sites-checkout/dist/server/private-creator-groups018.mjs';
import {writeFile} from 'node:fs/promises';
for(const kind of ['channel','collection']){
const mock=`<script>
sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));
const kind='${kind}',id=kind==='channel'?'11111111-1111-4111-8111-111111111111':'22222222-2222-4222-8222-222222222222',title='33333333-3333-4333-8333-333333333333';
let row=JSON.parse(sessionStorage.getItem('group-details-'+kind)||'null')||{id,kind,name:'Fictional '+kind,description:'',titleCount:1,placementCount:2};
window.fetch=async(url,o)=>{if(url!=='/v11/api/private-creator-groups')return Response.json({},{status:404});let v=JSON.parse(o.body);if(v.kind!==kind)return Response.json({},{status:403});if(v.action==='read')return Response.json({ok:true,groups:[row]});if(v.action==='titles'&&v.id===id)return Response.json({ok:true,id,kind,name:row.name,ordered:[title],titles:[{id:title,title:'Fictional title',year:'2026',privateUpload:false}]});if(v.action==='edit'&&v.id===id){if(v.expectedName!==row.name||v.expectedDescription!==row.description)return Response.json({},{status:409});row.name=v.name;row.description=v.description;sessionStorage.setItem('group-details-'+kind,JSON.stringify(row));return Response.json({ok:true,id,kind,name:row.name,description:row.description,changed:true});}return Response.json({},{status:400});}
</script>`;
await writeFile('fixture/dist/'+(kind==='channel'?'index.html':'collection.html'),'<!doctype html><html><head><meta charset="UTF-8"><title>Fictional '+kind+' details</title>'+creatorGroupStyle+mock+'</head><body>'+creatorGroupToolbar(kind)+creatorGroupDialog+'<script>'+creatorGroupScript+'</script></body></html>');
}
