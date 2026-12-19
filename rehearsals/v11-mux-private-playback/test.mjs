import assert from 'node:assert/strict';
import {makeMuxRehearsal} from './mux-guard.mjs';
const allowedOrigin='https://owner-preview.example.test', assetId='fixtureasset123',expectedPlaybackId='fixturesigned123';
const request={method:'POST',requestOrigin:allowedOrigin,bearer:'Bearer fictional.owner.session.token.1',path:'/api/test-playback',body:'{}'};
let roles=[],calls=[],asset,badProvider=false;
const ready=()=>({id:assetId,test:true,status:'ready',duration:4,playback_ids:[{id:expectedPlaybackId,policy:'signed'}]});
const config={assetId,expectedPlaybackId,enabled:true,origin:allowedOrigin,now:()=>1000,
 verifyActiveOwner:async token=>{assert.equal(token,'fictional.owner.session.token.1');calls.push('role');return roles.shift();},
 mux:{video:{assets:{async retrieve(id){calls.push('asset');assert.equal(id,assetId);if(badProvider)throw Error('provider detail is not returned');return asset;}}},
 jwt:{async signPlaybackId(id,options){assert.equal(id,expectedPlaybackId);assert.deepEqual(options,{type:'video',expiration:'60s'});calls.push('lease');return 'fictional.lease.only';}}}};
const run=opts=>makeMuxRehearsal({...config,...opts});
const reset=()=>{roles=[true,true];calls=[];asset=ready();badProvider=false;};
const cases=[
 ['flag disabled',503,{}, {enabled:false}, []],
 ['invalid host',503,{}, {origin:'http://owner-preview.example.test'}, []],
 ['wrong origin',400,{requestOrigin:'https://other.example.test'},{},[]],
 ['arbitrary catalogue ID',400,{body:'{"playbackId":"anything"}'},{},[]],
 ['no login',401,{bearer:null},{},[]]
];
for(const [name,code,req,opts,expected] of cases){
 reset();assert.equal((await run(opts)({...request,...req})).status,code,name);assert.deepEqual(calls,expected);
}
for(const [label,modify] of [
 ['normal paid asset',a=>({...a,test:false})],['not ready',a=>({...a,status:'preparing'})],
 ['too long',a=>({...a,duration:11})],['different asset',a=>({...a,id:'somethingdifferent'})],
 ['public only',a=>({...a,playback_ids:[{id:expectedPlaybackId,policy:'public'}]})],
 ['mixed public and signed',a=>({...a,playback_ids:[...a.playback_ids,{id:'samplepublic123',policy:'public'}]})],
 ['different playback id',a=>({...a,playback_ids:[{id:'otherfixture123',policy:'signed'}]})]
]){
 reset();asset=modify(asset);assert.equal((await run({})(request)).status,409,label);assert.deepEqual(calls,['role','asset']);
}
reset();roles=[false];assert.equal((await run({})(request)).status,403);assert.deepEqual(calls,['role']);
reset();roles=[true,false];assert.equal((await run({})(request)).status,403);assert.deepEqual(calls,['role','asset','role']);
reset();badProvider=true;let r=await run({})(request);assert.equal(r.status,502);assert.doesNotMatch(JSON.stringify(r),/provider detail/);
reset();r=await run({})(request);assert.equal(r.status,200);assert.deepEqual(calls,['role','asset','role','lease']);assert.equal(r.body.expiresAt,61000);
assert.match(r.body.url,/^https:\/\/stream\.mux\.com\/fixturesigned123\.m3u8\?token=/);
assert.match(r.headers['cache-control'],/no-store/);
console.log('PASS: disabled, malformed, signed-out, ordinary/revoked, stale, wrong-ID, long, public and not-ready cases fail closed; only exact signed test assets get a short uncached playback lease. Provider/SDK mocked.');
