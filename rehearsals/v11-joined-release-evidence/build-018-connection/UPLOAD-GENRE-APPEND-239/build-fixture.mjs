import worker from '../.sites-checkout/dist/server/index.js';import {writeFile} from 'node:fs/promises';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html';
const r=await worker.fetch(new Request(o+route,{headers:{'oai-authenticated-user-id':'fictional'}}),{V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}});
if(r.status!==200)throw Error(r.status);
const mock=`<script>
sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));
const fixtureId='00000000-0000-4000-8000-000000000005';
let intent=sessionStorage.getItem('fixtureAudience')||'private', revision='2026-12-24T12:00:00.000Z';
const groups=JSON.parse(sessionStorage.getItem('fixtureActualGroups')||'null')||[{id:'11111111-1111-4111-8111-111111111111',kind:'channel',name:'Fictional channel',count:2,linked:false,canAdd:true},{id:'22222222-2222-4222-8222-222222222222',kind:'collection',name:'Fictional collection',count:1,linked:false,canAdd:true}];
const genreRows=JSON.parse(sessionStorage.getItem('fixtureActualGenres')||'null')||[{id:'33333333-3333-4333-8333-333333333333',kind:'genre',name:'Fictional custom genre',count:4,linked:false,canAdd:true}];
const item=()=>({id:fixtureId,title:'Fictional sample upload',description:'Local test only',year:'2026',genres:[],state:'saved',duration:6,visibilityIntent:intent,revision,director:'',cast:'',ageRating:'',cover:null});
window.fetch=async function(u,o={}){const path=new URL(u,location.href).pathname;let body;try{body=JSON.parse(o.body)}catch{};let d={ok:true};if(path.endsWith('sb-v11-browse-read'))d.movies=[];else if(path.endsWith('sb-v11-owner-upload')){
 if(body.action==='check')d.ready=true;else if(body.action==='list-private-cards')d.items=[item()];else if(body.action==='read-private')d.item=item();else if(body.action==='edit-private'){if(body.revision!==revision)return Response.json({ok:false},{status:409});intent=body.visibilityIntent;sessionStorage.setItem('fixtureAudience',intent);revision='2026-12-24T12:01:00.000Z';d.item=item();}else return Response.json({ok:false},{status:400});
 }else if(path.endsWith('private-upload-genre-append')){if(body.movieId!==fixtureId)return Response.json({ok:false},{status:403});if(body.action==='append'){const g=genreRows.find(x=>x.id===body.groupId&&x.kind===body.kind&&x.name===body.expectedName);if(!g)return Response.json({ok:false},{status:409});if(!g.linked){g.linked=true;g.count++;sessionStorage.setItem('fixtureActualGenres',JSON.stringify(genreRows));}}d.movieId=fixtureId;d.groups=genreRows;
 }else if(path.endsWith('private-upload-group-append')){if(body.movieId!==fixtureId)return Response.json({ok:false},{status:403});if(body.action==='append'){const g=groups.find(x=>x.id===body.groupId&&x.kind===body.kind&&x.name===body.expectedName);if(!g)return Response.json({ok:false},{status:409});if(!g.linked){g.linked=true;g.count++;sessionStorage.setItem('fixtureActualGroups',JSON.stringify(groups));}}d.movieId=fixtureId;d.groups=groups;
 }else if(path.endsWith('sb-v11-saves'))d.saved={watchlist:[],favourites:[],likes:[]};else if(path.includes('group-membership')||path.includes('private-group-drafts'))d={ok:true,revision:0,groups:[],choices:[]};else return Response.json({ok:false},{status:404});
 return Response.json(d);};
</script>`;
await writeFile('fixture/dist/index.html',(await r.text()).replace('<head>','<head>'+mock));
