import worker from '../.sites-checkout/dist/server/index.js';import {writeFile} from 'node:fs/promises';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',id=n=>n.repeat(8)+'-'+n.repeat(4)+'-4111-8111-'+n.repeat(12),p=id('4'),group=id('5'),block=id('6'),ids=['1','2','3'].map(id),items=ids.map((id,i)=>({id,title:'Fictional title '+String.fromCharCode(65+i),privateUpload:i===1}));
const base='/v11/connected/stream-bandit-',suf='-v11.0.001-build-018-test.html',visitor='site-preview'+suf,player='player'+suf;
const req=async (name,q)=>{let r=await worker.fetch(new Request(o+base+name+q,{headers:{'oai-authenticated-user-id':'fictional'}}),{V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}});if(r.status!==200)throw Error(r.status);return r.text();};
const shared=`<script>
sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));
const p=${JSON.stringify(p)},blockId=${JSON.stringify(block)},groupId=${JSON.stringify(group)},items=${JSON.stringify(items)};
const block={id:blockId,type:'draft-channel',sourceId:groupId},media={blockId,type:'draft-channel',id:groupId,title:'Fictional private channel',items};
const fixtureMode=()=>sessionStorage.getItem('fixture220-mode')||'normal';
let activeId=null;window.fetch=async function(u,o={}){let v;try{v=JSON.parse(o.body)}catch{};const path=new URL(u,location.href).pathname;if(path.endsWith('/private-studio-sites')){
 if(v.action==='page-view')return Response.json({ok:true,page:{id:p,title:'Fictional saved page',revision:2,mode:'video',forms:[],blocks:[block],media:[media]}});
 if(v.action==='playback-check'&&v.pageId===p&&v.blockId===blockId&&v.revision===2)return Response.json({ok:true,groupType:'draft-channel',expectedCount:3,blocks:[{blockId,items}],queue:items,unchecked:0});
 }
 if(path.endsWith('/sb-v11-owner-upload')||path.endsWith('/sb-v11-title-playback')){
  const item=items.find(m=>m.id===v?.id);if(!item||item.privateUpload!==path.endsWith('/sb-v11-owner-upload'))return Response.json({ok:false},{status:403});
  if(v.action==='info')return Response.json({ok:true,id:item.id,title:item.title,duration:4,rehearsal:false,privateUpload:item.privateUpload});
  if(v.action==='play'){if(fixtureMode()==='deny'&&item.id===items[1].id)return Response.json({ok:false},{status:403});activeId=item.id;return Response.json({ok:true,id:item.id,title:item.title,duration:4,rehearsal:false,privateUpload:item.privateUpload,stream:'https://stream.mux.com/fixture-'+(items.indexOf(item)+1)+'.m3u8?token=a.b.c',expires:Math.floor(Date.now()/1000)+120});}
 }
 return Response.json({ok:false},{status:404});};
</script>`;
const modes=`<script>document.addEventListener('DOMContentLoaded',()=>{const box=document.createElement('section');box.setAttribute('aria-label','Fictional QA controls');for(const mode of ['normal','block','deny']){const b=document.createElement('button');b.type='button';b.textContent='Fixture mode: '+mode;b.onclick=()=>{sessionStorage.setItem('fixture220-mode',mode);sessionStorage.removeItem('fixture220-events');b.textContent='Selected '+mode;};box.append(b);}document.body.append(box);});</script>`;
const mockHls=`<script>
// Intercept fixture-only grants. No real Mux request. Actual native video element and clock.
const nativePlay=HTMLMediaElement.prototype.play;let blocked=false;
HTMLMediaElement.prototype.play=function(){if(fixtureMode()==='block'&&activeId===items[1].id&&!blocked){blocked=true;return Promise.reject(new DOMException('Fixture autoplay policy','NotAllowedError'));}return nativePlay.call(this);};
class FixtureHls{static version='1.7.5';static isSupported(){return true;}static DefaultConfig={loader:class{}};static Events={MEDIA_ATTACHED:'attached',MANIFEST_PARSED:'manifest',ERROR:'error'};
 constructor(){this.handlers={};this.levels=[];}on(e,fn){this.handlers[e]=fn;}attachMedia(media){this.media=media;this.handlers.attached?.();}
 loadSource(url){const n=Number(new URL(url).pathname.match(/fixture-([123])/)?.[1]);if(!n||activeId!==items[n-1].id)throw Error('fictional source mismatch');const m=this.media;
 m.addEventListener('timeupdate',()=>{if(m.currentTime>=.35){let events=JSON.parse(sessionStorage.getItem('fixture220-events')||'{}');events[n]=Math.max(events[n]||0,m.currentTime);sessionStorage.setItem('fixture220-events',JSON.stringify(events));const out=document.getElementById('fixtureClock');if(out)out.textContent='Real decoded clock seconds: '+JSON.stringify(events);}});
 m.src='/'+['a','b','c'][n-1]+'.mp4';}
 destroy(){this.handlers={};}}
window.Hls=FixtureHls;
document.addEventListener('DOMContentLoaded',()=>{const out=document.createElement('p');out.id='fixtureClock';out.setAttribute('role','status');out.textContent='Real decoded clock seconds: '+(sessionStorage.getItem('fixture220-events')||'{}');document.body.append(out);});
</script>`;
const q='?mode=account-pages&page='+p,playerQ='?'+new URLSearchParams({source:'studio-group',id:ids[0],studioPage:p,studioBlock:block,studioRevision:'2',list:ids.join(','),play:'1'});
const vist=(await req('site-preview'+suf,q)).replace('<head>','<head>'+shared+modes);
const play=(await req('player'+suf,playerQ)).replace('<head>','<head>'+shared).replace(/<script src="stream-bandit-hls-1.7.5.min.js"[^>]*><\/script>/,()=>mockHls);
await writeFile('fixture/dist/index.html',vist);await writeFile('fixture/dist/'+visitor,vist);await writeFile('fixture/dist/'+player,play);
