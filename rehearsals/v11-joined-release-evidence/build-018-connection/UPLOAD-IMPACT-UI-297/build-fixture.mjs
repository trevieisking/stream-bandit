import worker from './candidate/dist/server/index.js';import {writeFile} from 'node:fs/promises';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html';
const r=await worker.fetch(new Request(o+route,{headers:{'oai-authenticated-user-id':'fictional'}}),{V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}});if(r.status!==200)throw Error(r.status);
const mock=`<script>
sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));
const fixtureId='00000000-0000-4000-8000-000000000005';
let mode='ok',state='saved',revision='2026-12-24T12:00:00.000Z';window.fixtureRequests=[];
window.fixtureMode=x=>{mode=x;};
const counts={customGenres:1,directWebsitePlacements:2,groupWebsitePlacements:3,legacyChannels:0,legacyCollections:0,legacyPlaylists:1,ownFavourites:1,ownLikes:1,ownWatchProgress:1,ownWatchlist:1,privateChannels:1,privateCollections:2,privatePlaylists:1,savedReleaseCopies:2};
const item=()=>({id:fixtureId,title:'Fictional sample upload',description:'Local test only',year:'2026',genres:[],state,duration:6,visibilityIntent:'private',revision,director:'',cast:'',ageRating:'',cover:null});
window.fetch=async function(u,o={}){const path=new URL(u,location.href).pathname;let body;try{body=JSON.parse(o.body)}catch{};window.fixtureRequests.push({path,body});let d={ok:true};
 if(path.endsWith('sb-v11-browse-read'))d.movies=[];
 else if(path.endsWith('sb-v11-owner-upload')){
  if(body.action==='check')d.ready=true;else if(body.action==='list-private-cards')d.items=[item()];else if(body.action==='read-private')d.item=item();
  else if(body.action==='remove-private'){if(body.id!==fixtureId||body.revision!==revision||state!=='saved')return Response.json({ok:false},{status:409});state='removed';revision='2026-12-24T12:01:00.000Z';}
  else if(body.action==='restore-private'){if(body.id!==fixtureId||body.revision!==revision||state!=='removed')return Response.json({ok:false},{status:409});state='saved';revision='2026-12-24T12:02:00.000Z';}
  else return Response.json({ok:false},{status:400});
 }else if(path==='/v11/api/private-upload-impact'){
  if(body.action!=='read'||body.movieId!==fixtureId)return Response.json({ok:false},{status:403});
  if(mode==='denied')return Response.json({ok:false},{status:403});
  if(mode==='failure')return Response.json({ok:false},{status:503});
  if(mode==='slow')await new Promise(resolve=>setTimeout(resolve,600));
  d={ok:true,movieId:fixtureId,...counts,...(mode==='extra'?{source:'fictional secret'}:{})};
 }else if(path.endsWith('sb-v11-saves'))d.saved={watchlist:[],favourites:[],likes:[]};
 else if(path.includes('group-membership')||path.includes('private-group-drafts'))d={ok:true,revision:0,groups:[],choices:[]};
 else if(path.includes('private-upload-group-append')||path.includes('private-upload-playlist-append')||path.includes('private-upload-genre-append'))d={ok:true,movieId:fixtureId,groups:[]};
 else return Response.json({ok:false},{status:404});
 return Response.json(d);};
</script>`;
await writeFile('fixture/dist/index.html',(await r.text()).replace('<head>','<head>'+mock));
