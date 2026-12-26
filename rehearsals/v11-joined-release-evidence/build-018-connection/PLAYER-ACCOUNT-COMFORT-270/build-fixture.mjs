import worker from './candidate/dist/server/index.js';import {writeFile,readFile} from 'node:fs/promises';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',id='11111111-1111-4111-8111-111111111111';
const r=await worker.fetch(new Request(origin+'/v11/connected/stream-bandit-player-v11.0.001-build-018-test.html?id='+id,{headers:{'oai-authenticated-user-id':'fixture'}}),{V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}});if(r.status!==200)throw Error(r.status);
const silent=(await readFile('silent-for-comfort.webm')).toString('base64');
const mock=`<script>
const id='11111111-1111-4111-8111-111111111111',token='a.b.c';sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token,until:Date.now()+600000}));
const fixtureVideo=URL.createObjectURL(new Blob([Uint8Array.from(atob('${silent}'),c=>c.charCodeAt(0))],{type:'video/webm'}));
window.Hls=class {static version='1.7.5';static isSupported(){return true;}static DefaultConfig={loader:class{}};static Events={ERROR:'error',MEDIA_ATTACHED:'attached',MANIFEST_PARSED:'parsed'};constructor(){this.events={};this.levels=[];}on(k,fn){this.events[k]=fn;}attachMedia(m){this.m=m;this.events.attached?.();}loadSource(){this.m.src=fixtureVideo;this.events.parsed?.();}destroy(){}};
let reads=0;
window.fetch=async (u,o={})=>{const path=new URL(u,location.href).pathname;let b;try{b=JSON.parse(o.body)}catch{};
 if(path.endsWith('accessibility-preferences')){reads++;return Response.json({ok:true,revision:4,preferences:{font:124,contrast:2,motion:true,sound:350}});}
 if(path.endsWith('sb-v11-title-playback')){if(b.action==='info')return Response.json({ok:true,id,title:'Fictional silent movie',duration:25,rehearsal:false});if(b.action==='play')return Response.json({ok:true,id,title:'Fictional silent movie',duration:25,rehearsal:false,expires:Math.floor(Date.now()/1000)+100,stream:'https://stream.mux.com/localfixture.m3u8?token=a.b.c'});}
 return Response.json({ok:false},{status:404});};
</script>`;
const html=(await r.text()).replace(/<script src="stream-bandit-hls-1\.7\.5\.min\.js"[^>]*><\/script>/,'').replace('<head>','<head>'+mock);
await writeFile('fixture/dist/index.html',html);
