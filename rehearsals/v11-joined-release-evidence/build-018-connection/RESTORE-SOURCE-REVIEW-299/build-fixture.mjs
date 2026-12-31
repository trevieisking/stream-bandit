import worker from './candidate/dist/server/index.js';import {readFile,writeFile} from 'node:fs/promises';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html';
const r=await worker.fetch(new Request(o+path,{headers:{'oai-authenticated-user-id':'fictional'}}),{V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}});if(r.status!==200)throw Error(r.status);
const fixture=await readFile('native-browser-responses.json','utf8');
const mock=`<script>
sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));
const fixture=${fixture};window.fixtureReads=[];
window.fetch=async function(u,o={}){const path=new URL(u,location.href).pathname;let v;try{v=JSON.parse(o.body)}catch{};window.fixtureReads.push({path,v});if(path.endsWith('/private-studio-sites')&&v.action==='read')return Response.json(fixture.record);
 if(path.endsWith('/studio-release-candidates')){
 if(v.action==='list'||v.action==='capture')return Response.json(fixture.list);
 let data=fixture.byCopy[v.id]?.[v.action];if(v.action==='inspect' && window.fixtureMode==='denied')return Response.json({ok:false},{status:403});if(v.action==='inspect' && window.fixtureMode==='stale')data={...data,revision:4};if(data&&v.siteId===fixture.record.siteId)return Response.json(data);
 }return Response.json({ok:false},{status:404});};
const create=URL.createObjectURL.bind(URL);URL.createObjectURL=function(blob){blob.text().then(t=>{window.lastDownload=JSON.parse(t);});return create(blob);};
</script>`;
await writeFile('fixture/dist/index.html',(await r.text()).replace('<head>','<head>'+mock));
