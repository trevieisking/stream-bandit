import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeTestUpload} from './upload-test-gate.mjs';
const origin='https://upload-test.invalid',expectedOwner='75186ccc-6494-4eb1-a97a-f30cbd68fed1',
 fixtureSlot='ddbda0b5-34fb-4cf7-b26c-5a49df2accf7',uploadBucket='video-storage-test1-uploads';
const id='FictionalUpload123',url='https://storage.googleapis.com/'+uploadBucket+'/'+id+'?Signature=fixture&Expires=999';
function rig(input={}){
 const log=[];let occupy=false,checks=0,calls=0,getTime=1000;
 const gate=makeTestUpload({enabled:true,origin,expectedOwner,fixtureSlot,uploadBucket,
   now:()=>getTime,verifyOwner:async()=>{checks++;return {id:input.foreign?fixtureSlot:expectedOwner,role:input.planOnly?'member':'owner',active:!(input.revoked&&checks>=3),plan_key:'platform_owner'};},
   slots:{claim:async x=>{log.push(['claim',x]);if(occupy)return null;occupy=true;return x;},
    complete:async(_claim,receipt)=>{log.push(['complete',receipt]);return input.lostReceipt!==true;},
    hold:async(_claim,reason)=>{log.push(['hold',reason]);}},
   provider:{verifiedTestMode:async()=>!input.wrongEnvironment,create:async settings=>{
     calls++;log.push(['settings',settings]);getTime+=input.slow?11000:0;
     if(input.lost)throw Error('Connection dropped after provider may have accepted it');
     return {id,url:input.wrongHost?'https://unapproved.test/upload':url,timeout:60,status:'waiting',cors_origin:origin,
       ...(input.withoutTest?{}:{test:true}),new_asset_settings:{passthrough:fixtureSlot,playback_policies:input.public?['public']:['signed']}};
   }},...input.config});
 const go=(x={})=>gate({method:'POST',path:'/api/test-upload',requestOrigin:origin,bearer:'Bearer FictionalTestOwnerFixture000',body:'{}',...x});
 return {go,log,calls:()=>calls};
}
test('disabled, wrong environment, ordinary and foreign users cannot allocate upload',async()=>{
 for(const [args,status] of [[{config:{enabled:false}},503],[{wrongEnvironment:true},503],[{planOnly:true},403],[{foreign:true},403]]){
  const x=rig(args);assert.equal((await x.go()).status,status);assert.equal(x.calls(),0);assert.equal(x.log.length,0);
 }
});
test('malformed calls and settings cannot be chosen in browser',async()=>{
 const x=rig();
 for(const v of [{method:'GET'},{path:'/api/publish'},{requestOrigin:'https://other.test'},{body:'{"test":false}'},{body:'{"url":"other"}'}])assert.equal((await x.go(v)).status,400);
 assert.equal((await x.go({bearer:''})).status,401);assert.equal(x.calls(),0);
});
test('two simultaneous requests allocate once; issued URL is never persisted',async()=>{
 const x=rig();const [a,b]=await Promise.all([x.go(),x.go()]);
 assert.deepEqual([a.status,b.status].sort(),[201,409]);assert.equal(x.calls(),1);
 const s=x.log.find(r=>r[0]==='settings')[1];
 assert.deepEqual(s,{timeout:60,cors_origin:origin,test:true,new_asset_settings:{test:true,playback_policies:['signed'],video_quality:'basic',passthrough:fixtureSlot}});
 assert.deepEqual(x.log.find(r=>r[0]==='complete')[1],{uploadId:id,started:1000});
 assert.equal(a.body.url??b.body.url,url);assert.match((a.status===201?a:b).headers['cache-control'],/no-store/);
});
test('insecure or unknown provider outcomes cannot show a link or retry automatically',async()=>{
 for(const args of [{public:true},{wrongHost:true},{withoutTest:true},{lost:true},{lostReceipt:true},{revoked:true},{slow:true}]){
  const x=rig(args);const first=await x.go();
  assert.equal('url' in first.body,false);
  const second=await x.go();
  assert.equal('url' in second.body,false);assert.equal(x.calls(),1);
 }
});
