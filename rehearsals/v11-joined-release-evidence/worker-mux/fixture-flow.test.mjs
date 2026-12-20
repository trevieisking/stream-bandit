import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {makeFixtureFlow} from './fixture-flow.mjs';
const {makeMuxRehearsal}=await import(process.env.GUARD_MODULE??'../v11-mux-private-playback/mux-guard.mjs');
const origin='https://fixture.invalid',expectedOwner='75186ccc-6494-4eb1-a97a-f30cbd68fed1',
 fixtureSlot='ddbda0b5-34fb-4cf7-b26c-5a49df2accf7',uploadBucket='video-storage-test1-uploads',uploadId='FictionalUpload23',assetId='FictionalAsset43',playId='FictionalPlayback92';
const bytes=new Uint8Array(await readFile(process.env.TEST_CLIP??new URL('generated-fixture.mp4',import.meta.url)));
const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
function rig(settings={}){
 let phase='waiting',owner=true,mutex=false,receipt=null,submits=0,signs=0,upReads=0;
 const options={enabled:true,origin,expectedOwner,fixtureSlot,uploadBucket,fixture:bytes,approvedDigest:settings.badDigest?'f'.repeat(64):digest,
 now:()=>1000,makePlaybackGuard:makeMuxRehearsal,
 verifyOwner:async()=>({id:expectedOwner,role:'owner',active:owner}),
 slots:{claim:async()=>{if(mutex)return null;mutex=true;return {};},
  complete:async(_ticket,data)=>{receipt=data;return true;},hold:async()=>true,
  readIssued:async x=>x.ownerId===expectedOwner&&x.id===fixtureSlot?receipt:null},
 provider:{verifiedTestMode:async()=>!settings.wrongEnvironment,
  create:async x=>{submits++;return {id:uploadId,url:'https://storage.googleapis.com/'+uploadBucket+'/'+uploadId+'?Signature=stub&Expires=10000',status:'waiting',...x};},
  transfer:async x=>{assert.deepEqual(x.body,bytes);assert.equal(x.redirect,'error');return !settings.putLost;},
  readUpload:async r=>{upReads++;assert.equal(r,uploadId);return {id:uploadId,test:true,status:phase==='waiting'?'waiting':'asset_created',asset_id:assetId,
    new_asset_settings:{test:true,playback_policies:['signed'],passthrough:settings.wrongUploadSlot?assetId:fixtureSlot}};},
  readAsset:async r=>{assert.equal(r,assetId);return {id:assetId,upload_id:settings.foreignAsset?'OtherReceipt42':uploadId,test:!settings.liveAsset,
    duration:settings.long?11:4,status:phase==='preparing'?'preparing':'ready',passthrough:fixtureSlot,
    playback_ids:[{id:playId,policy:settings.public?'public':'signed'}]};},
  sign:async (id,opts)=>{signs++;assert.equal(id,playId);assert.deepEqual(opts,{type:'video',expiration:'60s'});return 'fictional-provider-token-no-network';}}};
 const run=makeFixtureFlow(options);
 const call=(mode,changes={})=>run({method:'POST',path:'/api/fixture-'+mode,body:'{}',requestOrigin:origin,bearer:'Bearer FictionalOwnerFixtureOnly777',...changes});
 return {call,to:s=>{phase=s;},revoke:()=>{owner=false},counts:()=>({submits,signs,upReads})};
}
test('single generated clip passes transfer, processing and signed-ready checks',async()=>{
 const x=rig();
 assert.equal((await x.call('playback')).status,409);
 const submitted=await x.call('transfer');assert.equal(submitted.status,202);assert.deepEqual(submitted.body,{state:'processing'});
 assert.equal((await x.call('transfer')).status,409);
 assert.equal((await x.call('playback')).status,202);
 x.to('preparing');assert.equal((await x.call('playback')).status,202);
 x.to('ready');const r=await x.call('playback');assert.equal(r.status,200);assert.equal(new URL(r.body.url).origin,'https://stream.mux.com');
 assert.equal(r.body.expiresAt,61000);assert.equal(x.counts().signs,1);
 x.revoke();assert.equal((await x.call('playback')).status,403);assert.equal(x.counts().signs,1);
});
test('foreign, long, public, live and wrong-slot assets remain unsigned',async()=>{
 for(const settings of [{foreignAsset:true},{long:true},{public:true},{liveAsset:true},{wrongUploadSlot:true}]){
  const x=rig(settings);await x.call('transfer');x.to('ready');
  assert.equal((await x.call('playback')).status,409);assert.equal(x.counts().signs,0);
 }
});
test('changed fixture or unverified environment cannot upload',async()=>{
 for(const settings of [{wrongEnvironment:true},{badDigest:true}]){const x=rig(settings);assert.equal((await x.call('transfer')).status,503);assert.equal(x.counts().submits,0);}
 const x=rig({putLost:true});assert.equal((await x.call('transfer')).status,502);assert.equal((await x.call('transfer')).status,409);assert.equal(x.counts().submits,1);
});
