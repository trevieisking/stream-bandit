import worker from '../.sites-checkout/dist/server/index.js';import{writeFile}from'node:fs/promises';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html';const r=await worker.fetch(new Request(origin+path,{headers:{'oai-authenticated-user-id':'fictional'}}),{V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}});if(r.status!==200)throw Error(r.status);
const mock=`<script>
sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));
const ID=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const saved={ok:true,siteId:ID(1),revision:7,state:{design:{title:'Fictional Garden',description:'Private example',nav:'top',theme:{background:'#ffffff',menu:'#e4eeff',text:'#18243d',menuText:'#18243d'},brand:{header:'Garden',footer:'Private',logo:''}},forms:[{id:'form-a',title:'Contact',fields:[{id:'answer-0',type:'short',label:'Name',help:'',required:false,url:'',options:[]}]}],pages:[{id:ID(2),createdByRequest:ID(3),title:'Home',inMenu:true,placed:['form-a'],blocks:[{id:ID(4),type:'heading',text:'Hi'},{id:'form-a',type:'form'}]}]}};
const item={id:ID(8),revision:3,createdAt:'2026-12-24T10:00:00Z'};
const backup={format:'stream-bandit-private-studio-draft',version:1,revision:3,design:{...saved.state.design,title:'Earlier Fictional Garden'},pages:[{id:ID(2),title:'Earlier home'}],forms:[],media:'references-only',restore:'not-enabled',candidate:{id:item.id,createdAt:item.createdAt,frozenMedia:{revision:3,captured:true,groups:[{kind:'video',name:'Fictional',titles:['First']}]}}};
let drift=0;window.fetch=async function(u,o={}){const p=new URL(u,location.href).pathname;
if(p.endsWith('/studio-release-candidates')){const action=JSON.parse(o.body);if(action.action==='list')return Response.json({ok:true,siteId:ID(1),revision:7,candidates:[item]});if(action.action==='download'&&action.id===item.id)return Response.json({ok:true,siteId:ID(1),revision:7,candidates:[item],backup:drift?{...backup,revision:999}:backup});}
if(p.endsWith('/private-studio-sites')&&JSON.parse(o.body).action==='read'){const copy=structuredClone(saved);if(drift>0){copy.revision+=drift;drift++;}return Response.json(copy);}return Response.json({ok:false},{status:404})};
let result='';
const create=URL.createObjectURL.bind(URL);URL.createObjectURL=function(blob){blob.text().then(t=>{result=t;document.getElementById('fixture-download').textContent=t;});return create(blob);};
document.addEventListener('DOMContentLoaded',()=>{const b=document.createElement('button');b.textContent='Fictional QA: enable revision drift';b.onclick=()=>{drift=1;b.textContent='Revision drift enabled'};const p=document.createElement('pre');p.id='fixture-download';document.body.append(b,p);});
</script>`;
await writeFile('fixture/dist/index.html',(await r.text()).replace('<head>','<head>'+mock));
