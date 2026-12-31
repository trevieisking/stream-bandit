import worker from '../.sites-checkout/dist/server/index.js';import {mountMixedPlaylist} from './editor.mjs';import {writeFile} from 'node:fs/promises';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-playlists-v11.0.001-build-018-test.html',r=await mountMixedPlaylist(worker).fetch(new Request(o+route,{headers:{'oai-authenticated-user-id':'fictional'}}),{V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}});
if(r.status!==200)throw Error(r.status);
const mock=`<script>
sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));
const legacy='11111111-1111-4111-8111-111111111111',a='22222222-2222-4222-8222-222222222222',b='33333333-3333-4333-8333-333333333333',p='44444444-4444-4444-8444-444444444444',base=[a,b],titles=[{id:a,title:'Fictional A',privateUpload:false},{id:b,title:'Fictional B',privateUpload:false},{id:p,title:'Fictional private upload',privateUpload:true}];
let draft=JSON.parse(sessionStorage.getItem('mixedDraftFixture')||'null');
window.fetch=async (u,o={})=>{const path=new URL(u,location.href).pathname;let v;try{v=JSON.parse(o.body)}catch{};if(path.endsWith('/private-mixed-playlist-draft')){
 if(v.action==='choices')return Response.json({ok:true,parents:[{id:legacy,name:'Fictional series'}],drafts:draft?[{id:draft.draftId,legacyId:legacy,revision:draft.revision,name:'Fictional series',parentAvailable:true,placementCount:0}]:[],titles,moreParents:false,moreTitles:false});
 if(v.action==='discard'){if(v.confirm!==true||v.draftId!==draft?.draftId||v.revision!==draft?.revision)return Response.json({ok:false},{status:409});draft=null;sessionStorage.removeItem('mixedDraftFixture');return Response.json({ok:true,id:v.draftId,discarded:true});}
 if(v.legacyId!==legacy)return Response.json({ok:false},{status:403});
 if(v.action==='start'){draft={ok:true,legacyId:legacy,draftId:v.draftId,revision:1,base,ordered:base.slice(),state:'private-draft'};sessionStorage.setItem('mixedDraftFixture',JSON.stringify(draft));}
 if(v.action==='save'){if(v.revision!==draft?.revision||v.draftId!==draft?.draftId)return Response.json({ok:false},{status:409});draft={...draft,ordered:v.order,revision:draft.revision+1};sessionStorage.setItem('mixedDraftFixture',JSON.stringify(draft));}
 return Response.json(draft||{ok:true,legacyId:legacy,draftId:null,revision:0,base,ordered:base,state:'not-started'});
 }if(path.endsWith('sb-v11-browse-read'))return Response.json({ok:true,movies:[],playlists:[],channels:[],collections:[]});if(path.endsWith('sb-v11-saves'))return Response.json({ok:true,saved:{watchlist:[],favourites:[],likes:[]}});return Response.json({ok:false},{status:404});};
</script>`;
await writeFile('fixture/dist/index.html',(await r.text()).replace('<head>','<head>'+mock));
