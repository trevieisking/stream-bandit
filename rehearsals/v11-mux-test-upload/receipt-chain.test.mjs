import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {makeFixtureFlow} from './fixture-flow.mjs';
import {makeIsolatedMuxTransport} from './provider-transport.mjs';
import {makeMuxRehearsal} from './mux-guard.mjs';
const origin='https://fixture.invalid';
const expectedOwner='75186ccc-6494-4eb1-a97a-f30cbd68fed1';
const fixtureSlot='ddbda0b5-34fb-4cf7-b26c-5a49df2accf7';
const uploadBucket='video-storage-fixture-uploads';
const uploadId='FixtureUpload11',assetId='FixtureAsset22',playId='FixturePlayback33';
const uploadOrigin='https://v11-rehearsal-upload-fixture.mux.com';
const uploadURL=uploadOrigin+'/'+uploadBucket+'/'+uploadId+'?Signature=fixture&Expires=60';
const fixture=await readFile(process.env.TEST_CLIP);
const digest=createHash('sha256').update(fixture).digest('hex');
function makeRun(kind){
 let claims=0,created=0,transferred=0,signed=0,record=null,owner=true,stage='waiting';
 const slots={claim:async()=>claims++===0?{fixtureSlot}:null,complete:async(_x,v)=>{record=v;return true},hold:async()=>true,readIssued:async()=>record};
 const provider=makeIsolatedMuxTransport({enabled:true,isolatedUseReviewed:true,expectedEnvironmentId:'FixtureEnv',expectedOrganizationId:'FixtureOrg',
  blockedEnvironmentIds:['OtherEnv'],expectedPermissions:['video:read','video:write'],origin,fixtureSlot,uploadBucket,approvedMuxUploadOrigin:uploadOrigin,
  approvedClipDigest:digest,tokenId:'fictional_token_only',tokenSecret:'fictional_secret_only',
  signing:{environmentId:'FixtureEnv',signPlaybackId:async(id)=>{assert.equal(id,playId);signed++;return 'fixture-playback-only';}},
  fetcher:async(url,req)=>{
   const data=x=>Response.json({data:x});
   if(url.endsWith('/whoami'))return data({environment_type:'development',organization_id:'FixtureOrg',environment_id:'FixtureEnv',permissions:['video:read','video:write']});
   if(req.method==='POST'){
    created++;
    const settings=JSON.parse(req.body);assert.equal(settings.test,true);assert.equal(settings.new_asset_settings.test,true);
    if(kind==='unconfirmed'){delete settings.test;delete settings.new_asset_settings.test;}
    return data({id:uploadId,url:uploadURL,status:'waiting',...settings});
   }
   if(req.method==='PUT'&&url===uploadURL){transferred++;assert.deepEqual(req.body,fixture);assert(!req.headers.authorization);return new Response(null,{status:200});}
   if(url.endsWith('/uploads/'+uploadId))return data({id:uploadId,test:true,status:stage==='ready'?'asset_created':'waiting',asset_id:assetId,new_asset_settings:{test:true,playback_policies:['signed'],passthrough:fixtureSlot}});
   if(url.endsWith('/assets/'+assetId))return data({id:assetId,test:true,status:'ready',duration:4,upload_id:uploadId,passthrough:fixtureSlot,playback_ids:[{id:playId,policy:'signed'}]});
   throw new Error('Unexpected fixture call');
  }});
 const run=makeFixtureFlow({enabled:true,origin,expectedOwner,fixtureSlot,uploadBucket,approvedMuxUploadOrigin:uploadOrigin,fixture,approvedDigest:digest,
  verifyOwner:async()=>({id:expectedOwner,active:owner,role:'owner'}),provider,slots,makePlaybackGuard:makeMuxRehearsal});
 const call=action=>run({path:'/api/fixture-'+action,method:'POST',requestOrigin:origin,body:'{}',bearer:'Bearer FictionalOnlyOwnerBearer777'});
 return {call,ready:()=>stage='ready',revoke:()=>owner=false,counts:()=>({created,transferred,signed})};
}
test('exact draft chain uploads only the generated clip and plays after ready',async()=>{
 const r=makeRun('confirmed');const submit=await r.call('transfer');
 assert.equal(submit.status,202);assert.deepEqual(submit.body,{state:'processing'});
 assert.equal((await r.call('playback')).status,202);r.ready();
 const play=await r.call('playback');assert.equal(play.status,200);
 assert.equal(new URL(play.body.url).origin,'https://stream.mux.com');
 assert.equal((await r.call('transfer')).status,409);r.revoke();
 assert.equal((await r.call('playback')).status,403);
 assert.deepEqual(r.counts(),{created:1,transferred:1,signed:1});
});
test('missing confirmation closes the slot without sending bytes or re-allocating',async()=>{
 const r=makeRun('unconfirmed');assert.equal((await r.call('transfer')).status,502);
 assert.equal((await r.call('transfer')).status,409);
 assert.equal((await r.call('playback')).status,409);
 assert.deepEqual(r.counts(),{created:1,transferred:0,signed:0});
});
