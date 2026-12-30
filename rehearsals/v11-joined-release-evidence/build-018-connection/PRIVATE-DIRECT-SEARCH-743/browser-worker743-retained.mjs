import http from 'node:http';import {spawn} from 'node:child_process';import assert from 'node:assert/strict';
import worker from './dist/server/index.js';
import {makeCreatorGroups,creatorGroupsPath} from './dist/server/private-creator-groups018.mjs';
import {makeCreatorGenres,creatorGenresPath} from './dist/server/private-creator-genres018.mjs';
import {makeMixedHandler,mixedPath} from './dist/server/private-mixed-playlist-editor018.mjs';
import {makeExternalDraftHandler,externalDraftPath} from './dist/server/private-external-draft713.mjs';
import {makeDirectDraftHandler,directDraftPath} from './dist/server/private-direct-draft739.mjs';
import {GroupError} from './dist/server/group-membership018.mjs';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),A=id(1),B=id(2);
let changed=false,removed=false,denied=false,loads=[];
const actor=t=>t==='Bearer a.b.c'&&!denied?A:t==='Bearer d.e.f'?B:null;
const json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{'content-type':'application/json'}});
const group=(a,k)=>({id:id(a===A?(k==='channel'?20:21):(k==='channel'?30:31)),name:a===A?(k==='channel'?(changed?'Renamed private channel':'Fictional private channel'):'Fictional private collection'):'Separate '+k,description:a===A?'Rare '+k+' note':'Separate metadata',kind:k,titleCount:0,placementCount:0});
const genre=a=>({id:id(a===A?22:32),name:a===A?'Fictional private genre':'Separate genre',assignedCount:0});
const draft=a=>({id:id(a===A?23:33),name:a===A?'Fictional private playlist':'Separate playlist',legacyId:null,parentAvailable:true,placementCount:0,revision:1});
const fetcher=async(url,opts)=>{const a=actor(opts.headers.authorization),p=JSON.parse(opts.body),c=new URL(url).pathname.split('/').at(-1);if(!a)return json({},403);loads.push([a,c,p]);if(c==='sb_v11_creator_group_editor'&&p.p_action==='read')return json({ok:true,groups:removed&&a===A&&p.p_kind==='channel'?[]:[group(a,p.p_kind)]});if(c==='sb_v11_creator_group_title_editor'&&p.p_action==='read'){const g=group(a,p.p_kind);if(g.id!==p.p_group_id||removed&&a===A&&p.p_kind==='channel')return json({},403);return json({ok:true,id:g.id,kind:g.kind,name:g.name,ordered:[],titles:[]});}
if(c==='sb_v11_creator_genre_editor'&&p.p_action==='read')return json({ok:true,genres:[genre(a)]});
if(c==='sb_v11_creator_genre_titles'&&p.p_action==='read'){const g=genre(a);return g.id===p.p_genre_id?json({ok:true,id:g.id,name:g.name,assigned:[],titles:[]}):json({},403);}
if(c==='sb_v11_private_playlist_draft_choices')return json({ok:true,moreParents:false,moreTitles:false,parents:[],drafts:[draft(a)],titles:[]});
if(c==='sb_v11_standalone_playlist_draft'&&p.p_action==='read'){const d=draft(a);return p.p_draft===d.id?json({ok:true,base:[],draftId:d.id,legacyId:null,ordered:[],revision:d.revision,state:'private-draft'}):json({},403);}
if(c==='sb_v11_standalone_playlist_description'&&p.p_action==='read'){const d=draft(a);return p.p_draft===d.id?json({ok:true,description:'',draftId:d.id,name:d.name,ordered:[],revision:d.revision}):json({},403);}
if(c==='sb_v11_private_direct_source_draft'&&p.p_action==='list')return json({ok:true,drafts:[]});
if(c==='sb_v11_private_external_source_draft'&&p.p_action==='list')return json({ok:true,drafts:[{id:id(a===A?24:34),revision:1,provider:'youtube',title:a===A?'Fictional river link':'Separate external link',description:'Quiet valley',updatedAt:'2026-12-29T00:00:00Z'}]});
return json({},403);
};
const verifyActor=async(t)=>{const a=actor(t);if(!a)throw new GroupError(403);return a;};const opts={fetcher,verifyActor,isVisitor:()=>true};
const handlers={[creatorGroupsPath]:makeCreatorGroups(opts),[creatorGenresPath]:makeCreatorGenres(opts),[mixedPath]:makeMixedHandler(opts),[externalDraftPath]:makeExternalDraftHandler(opts),[directDraftPath]:makeDirectDraftHandler(opts)};
const env={V11_PLAYLIST_DB:{prepare(){throw Error('No production DB access')}}};globalThis.fetch=async()=>{throw Error('No network from fixture')};
const server=http.createServer(async(req,res)=>{try{const u=new URL(req.url,o);if(u.pathname==='/reset'){changed=removed=denied=false;loads=[];res.end('ok');return;}if(u.pathname==='/change'){changed=true;res.end('ok');return;}if(u.pathname==='/remove'){removed=true;res.end('ok');return;}if(u.pathname==='/deny'){denied=true;res.end('ok');return;}if(u.pathname==='/stats'){res.end(JSON.stringify(loads));return;}const chunks=[];for await(const c of req)chunks.push(c);const h={'oai-authenticated-user-id':'fixture',origin:o,authorization:req.headers.authorization??'','content-type':'application/json'};const request=new Request(u,{method:req.method,headers:h,...(req.method==='POST'?{body:Buffer.concat(chunks)}:{})});const r=handlers[u.pathname]?await handlers[u.pathname](request):await worker.fetch(request,env);res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));}catch(e){console.error(e.message);res.statusCode=500;res.end('fixture error');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));try{await new Promise((resolve,reject)=>{const c=spawn('python',['-u','browser743-retained.py',String(server.address().port)],{stdio:'inherit'});c.on('exit',x=>x===0?resolve():reject(Error('browser failed '+x)));c.on('error',reject);});}finally{await new Promise(r=>server.close(r));}
