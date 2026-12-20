import assert from 'node:assert/strict';
import {test} from 'node:test';
import {randomUUID} from 'node:crypto';
import {makeInvitedViewerRead} from './viewer-read-fixture.mjs';
const A='75186ccc-6494-4eb1-a97a-f30cbd68fed1',B='ddbda0b5-34fb-4cf7-b26c-5a49df2accf7',ownerId='25307e29-2574-4da1-87c9-09ea39a3c933';
const title='f8a7f70d-1eca-44a0-91c8-d9a82dbe8ad4',release='fixture-v11-read';
const tokens={team:'fictional-viewer-a-session',family:'fictional-viewer-b-session',owner:'fictional-owner-session-not-viewer'};
const buyer='Fictional paid tier';
function rig(){
 let tick=10;
 const profiles=new Map([[tokens.team,{id:A,active:true,role:'viewer',binding:randomUUID(),tier:buyer}],
                          [tokens.family,{id:B,active:true,role:'viewer',binding:randomUUID()}],
                          [tokens.owner,{id:ownerId,active:true,role:'owner',binding:randomUUID()}]]);
 const entitlements=new Map([A,B].map(actor=>[actor,{actor,revision:randomUUID(),release,title,state:'allowed',expiresAt:1000}]));
 let override=null,readHook=null;
 const args={fixtureMode:true,release,approvedTitleId:title,ownerId,now:()=>tick,
  verifySession:async token=>profiles.get(token),
  readGrant:async x=>x.release===release&&x.title===title?entitlements.get(x.actor):null,
  readSample:async()=>({id:title,label:'Generated viewer sample',state:'approved-fixture',playbackURL:'DO_NOT_SEND',ownerId}),
  readShelf:async({actor,kind,title})=>{
   if(readHook)await readHook();
   if(override)return override;
   return actor===A&&kind==='likes'?[{actor,title,opaque:'PRIVATE'}]:
    actor===B&&kind==='continue'?[{actor,title,seconds:3.25,finished:false}]:[];
  }
 };
 const req=(kind,token=tokens.team,method='GET',fn=makeInvitedViewerRead(args))=>fn({method,path:'/viewer/'+kind,bearer:token?'Bearer '+token:null});
 return {req,setOverride:r=>override=r,setReadHook:f=>readHook=f,profiles,entitlements,tick:n=>tick=n,args};
}
test('separate owner gate and explicit invite; ordinary paid status grants nothing',async()=>{
 const x=rig();
 assert.equal((await x.req('library',tokens.owner)).status,403);
 assert.equal((await x.req('library','')).status,401);
 assert.equal((await x.req('library',tokens.team,'POST')).status,405);
 for(const path of ['library?owner=other','account','upload','admin','playlist','playback','..'])assert.equal((await x.req(path)).status,404);
 assert.equal((await x.req('library',tokens.team,'GET',makeInvitedViewerRead({...x.args,fixtureMode:false}))).status,503);
 x.entitlements.delete(A);
 assert.equal((await x.req('library')).status,403);
 assert.deepEqual((await x.req('library',tokens.family)).body,{items:[{title:'Generated viewer sample'}]});
});
test('two viewers read only their granted generated title and their own markers',async()=>{
 const x=rig();
 assert.deepEqual((await x.req('likes')).body,{items:[{title:'Generated viewer sample'}]});
 assert.deepEqual((await x.req('likes',tokens.family)).body,{items:[]});
 assert.deepEqual((await x.req('continue',tokens.family)).body,{items:[{title:'Generated viewer sample',seconds:3.25}]});
 assert.deepEqual((await x.req('continue')).body,{items:[]});
 assert.match((await x.req('library')).headers['cache-control'],/no-store/);
 assert.doesNotMatch(JSON.stringify((await x.req('library')).body),/DO_NOT_SEND|ownerId/);
 x.setOverride([{actor:B,title}]);
 assert.equal((await x.req('likes')).status,502);
 x.setOverride([{actor:A,title:randomUUID()}]);
 assert.equal((await x.req('likes')).status,502);
});
test('expiry, suspension and removal during a read fail closed before response delivery',async()=>{
 const x=rig();
 x.setReadHook(()=>{x.entitlements.delete(A);});
 const revoked=await x.req('likes');
 assert.equal(revoked.status,403);assert.deepEqual(revoked.body,{});
 assert.equal((await x.req('library',tokens.family)).status,200);
 x.profiles.get(tokens.family).active=false;assert.equal((await x.req('library',tokens.family)).status,403);
 x.profiles.get(tokens.family).active=true;x.tick(1000);assert.equal((await x.req('library',tokens.family)).status,403);
});
test('a grant reissue or sign-in replacement cannot reuse a response from the old scope',async()=>{
 const x=rig();
 x.setReadHook(()=>{x.entitlements.get(A).revision=randomUUID();});
 assert.equal((await x.req('likes')).status,403);
 x.setReadHook(()=>{x.profiles.get(tokens.team).binding=randomUUID();});
 assert.equal((await x.req('likes')).status,403);
 x.setReadHook(null);
 assert.equal((await x.req('likes')).status,200);
});
