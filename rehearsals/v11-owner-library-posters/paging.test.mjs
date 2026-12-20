import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readAccount} from './read-account.mjs';
const owner='75186ccc-6494-4eb1-a97a-f30cbd68fed1', other='75186ccc-6494-4eb1-a97a-f30cbd68fed2';
const uuid=n=>'f11b0000-0000-4000-9000-'+String(n).padStart(12,'0');
const listId=uuid(500);
function rig(section,{removedAtEnd=false,foreignList=false,hide=false}={}){
 const isPlaylist=section==='playlists';
 const prefix=isPlaylist?'playlist':'collection', field=isPlaylist?'owner_id':'created_by', fk=prefix+'_id';
 const ordered=Array.from({length:121},(_,i)=>({[fk]:listId,movie_id:uuid(i+1),sort_order:Math.floor(i/3)}));
 let count=0;const calls=[];
 const get=async(path,p)=>{
  calls.push(path);
  if(path==='/rest/v1/sb_'+section){count++;return {ok:true,data:removedAtEnd&&count>1?[]:[{id:listId,[field]:foreignList?other:owner,name:'My picks'}]};}
  if(path==='/rest/v1/sb_'+prefix+'_movies'){
   assert.equal(p[fk],'eq.'+listId);assert.equal(p.order,'sort_order.asc.nullslast,movie_id.asc');assert.equal(p.limit,51);
   return {ok:true,data:ordered.slice(p.offset,p.offset+p.limit)};
  }
  if(path==='/rest/v1/sb_movies'){
   assert.equal(p.status,'eq.published');assert.equal(p.owner_id,'eq.'+owner);
   const movies=p.id.slice(4,-1).split(',').map(x=>Number(x.slice(-12)));
   return {ok:true,data:movies.filter(n=>!hide||n!==51).reverse().map(n=>({id:uuid(n),title:'Title '+n,owner_id:owner,status:'published'}))};
  }
  throw Error('Unexpected call');
 };
 return {get,calls};
}
for(const section of ['playlists','collections']){
 test(section+' preserves 121 ordered entries across page boundaries and sort ties',async()=>{
  const {get}=rig(section);
  const shelf=await readAccount(get,owner,section);
  assert.equal(shelf.items[0].listId,listId);assert.equal(shelf.items[0].titles.length,50);
  const pages=await Promise.all([0,1,2,3].map(page=>readAccount(get,owner,section,page,listId)));
  assert.deepEqual(pages.map(p=>[p.titles.length,p.hasNext]),[[50,true],[50,true],[21,false],[0,false]]);
  assert.deepEqual(pages.flatMap(p=>p.titles),Array.from({length:121},(_,i)=>'Title '+(i+1)));
 });
 test(section+' fails closed before transfer when no longer owned',async()=>{
  const started=rig(section,{foreignList:true});
  await assert.rejects(readAccount(started.get,owner,section,1,listId),/unavailable/);
  assert.equal(started.calls.length,1);
  const revoked=rig(section,{removedAtEnd:true});
  await assert.rejects(readAccount(revoked.get,owner,section,1,listId),/unavailable/);
  assert.equal(revoked.calls.length,4);
 });
}
test('unpublished title is not filled from another list and paging may continue',async()=>{
 const {get}=rig('playlists',{hide:true});
 const p=await readAccount(get,owner,'playlists',1,listId);
 assert.equal(p.titles[0],'Title 52');assert.equal(p.titles.length,49);assert.equal(p.hasNext,true);
});
test('invalid section and page do not query the provider',async()=>{
 const {get,calls}=rig('playlists');
 for(const [s,p,sel] of [['likes',1,listId],['playlists',100,listId],['collections',-1,listId],['playlists',1,'not-a-uuid']]){
  await assert.rejects(readAccount(get,owner,s,p,sel),/Invalid/);
 }
 assert.equal(calls.length,0);
});
