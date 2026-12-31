import http from 'node:http';import {spawn} from 'node:child_process';import worker from '../v11-header-work/cover-navigation-preview776/dist/server/index.js';import fs from 'node:fs';import assert from 'node:assert/strict';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',id='00000000-0000-4000-8000-000000000030',kind='private-channel',webp=fs.readFileSync('cover.webp').toString('base64');let controls=null,revision=0,navReads=0,writes=0,stale=false;
const reply=()=>({ok:true,changed:false,id,kind,hasCover:true,coverRevision:1,revision,controls});
const server=http.createServer(async(req,res)=>{try{const u=new URL(req.url,'http://127.0.0.1'),chunks=[];for await(const b of req)chunks.push(b);const body=Buffer.concat(chunks);const auth=req.headers.authorization??'';
 const send=(v,c=200)=>{res.writeHead(c,{'content-type':'application/json','cache-control':'private, no-store'});res.end(JSON.stringify(v));};
 if(u.pathname==='/fixture/reset'){controls=null;revision=navReads=writes=0;stale=false;return send({ok:true});}
 if(u.pathname==='/fixture/stale'){stale=true;navReads=0;return send({ok:true});}
 if(u.pathname==='/fixture/normal'){stale=false;navReads=0;return send({ok:true});}
 if(u.pathname==='/fixture/state')return send({ok:true,controls,revision,writes,navReads});
 if(u.pathname==='/v11/api/private-creator-groups'){
  const v=JSON.parse(body);if(v.action!=='read'||v.kind!=='channel'||auth!=='Bearer a.b.c')return send({ok:false},403);return send({ok:true,groups:[{id,name:'Own channel',description:'Fictional group',titleCount:0,placementCount:0}]});
 }
 if(u.pathname==='/v11/api/private-group-cover'){
  if(auth!=='Bearer a.b.c')return send({ok:false},403);const v=JSON.parse(body);if(v.action!=='read'||v.id!==id||v.kind!==kind)throw Error('Unexpected cover request');return send({ok:true,changed:false,id,kind,revision:1,webp});
 }
 if(u.pathname==='/v11/api/private-group-cover-navigation'){
  if(auth!=='Bearer a.b.c')return send({ok:false},403);const v=JSON.parse(body);if(v.id!==id||v.kind!==kind)throw Error('Unexpected nav scope');if(v.action==='read'){navReads++;const result=reply();if(stale&&navReads>=2)result.revision=revision+1;return send(result);}
  if(v.action==='save'&&v.confirm===true&&v.coverRevision===1&&v.revision===revision){writes++;revision++;controls=v.controls;return send({...reply(),changed:true});}
  throw Error('Unexpected nav write');
 }
 if(u.pathname==='/functions/v1/sb-v11-browse-read')return send({ok:true,groups:[],channels:[],movies:[],playlists:[],profile:{},owner:{},saved:{watchlist:[],likes:[],favourites:[]}});
 if(req.method!=='GET')return send({ok:false},403);
 const response=await worker.fetch(new Request(origin+u.pathname+u.search,{headers:{'oai-authenticated-user-id':'fixture'}}),{V11_PLAYLIST_DB:{prepare(){throw Error('No DB')}}});res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
}catch(e){console.error(e.message);res.writeHead(500);res.end('fixture error');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));try{await new Promise((resolve,reject)=>{const c=spawn('python',['-u','browser776.py',String(server.address().port)],{stdio:'inherit'});c.on('exit',v=>v===0?resolve():reject(Error('browser failed '+v)));c.on('error',reject);});}finally{await new Promise(r=>server.close(r));}
