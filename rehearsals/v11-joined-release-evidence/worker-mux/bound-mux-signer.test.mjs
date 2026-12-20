import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync,verify} from 'node:crypto';
import {makeBoundMuxSigner} from './bound-mux-signer.mjs';

const environmentId='DevelopmentFixture1',keyId='FictionalKeyId1',playback='FictionalClip1';
const keys=generateKeyPairSync('rsa',{modulusLength:2048});
const b64pkcs1=Buffer.from(keys.privateKey.export({type:'pkcs1',format:'pem'})).toString('base64');
const pkcs8=keys.privateKey.export({type:'pkcs8',format:'pem'});
const opts={type:'video',expiration:'60s'};
function make(overrides={}){
 return makeBoundMuxSigner({
  enabled:true,environmentId,keyId,privateKey:b64pkcs1,
  verifyDevelopmentScope:async v=>v===environmentId,
  readSigningKey:async v=>v===keyId?{id:v}:null,
  verifyCurrentTestPlayback:async v=>v===playback,...overrides
 });
}
for(const [label,privateKey] of [['Mux dashboard base64 PEM',b64pkcs1],['PKCS8 PEM',pkcs8]]){
 test('official SDK issues a verifiable one-minute token with '+label,async()=>{
  const begin=Math.floor(Date.now()/1000);
  const token=await make({privateKey}).signPlaybackId(playback,opts);
  const [head,body,sig]=token.split('.');
  const parse=s=>JSON.parse(Buffer.from(s,'base64url').toString('utf8'));
  assert.equal(verify('RSA-SHA256',Buffer.from(head+'.'+body),keys.publicKey,Buffer.from(sig,'base64url')),true);
  assert.equal(parse(head).alg,'RS256');assert.equal(parse(body).kid,keyId);
  assert.equal(parse(body).aud,'v');assert.equal(parse(body).sub,playback);
  assert.ok(parse(body).exp-begin>=59&&parse(body).exp-begin<=62);
 });
}
test('wrong or missing environment and key bindings stay closed',async()=>{
 for(const patch of [{enabled:false},{verifyDevelopmentScope:async()=>false},{readSigningKey:async()=>null},{readSigningKey:async()=>({id:'OtherKey123'})}]){
  const signer=make(patch);assert.equal(await signer.verifyBinding(),false);
  await assert.rejects(()=>signer.signPlaybackId(playback,opts),/^Error: V11 playback signer unavailable\.$/);
 }
});
test('will not issue a token for another clip, lifetime, type, revoked access or invalid key',async()=>{
 for(const [id,config] of [['OtherClip123',opts],[playback,{...opts,expiration:'10m'}],[playback,{...opts,type:'thumbnail'}]]){
   await assert.rejects(()=>make().signPlaybackId(id,config),/signer unavailable/);
 }
 let checks=0;
 await assert.rejects(()=>make({verifyCurrentTestPlayback:async()=>++checks===1}).signPlaybackId(playback,opts),/signer unavailable/);
 await assert.rejects(()=>make({privateKey:'invalid_key'.repeat(100)}).signPlaybackId(playback,opts),/signer unavailable/);
});
const {makeSignerCheckedTransport}=await import('./bound-mux-signer.mjs');
test('no allocation or transfer without the exact development signer',async()=>{
 let alloc=0,put=0,good=false;
 const transport={verifiedTestMode:async()=>true,create:async()=>++alloc,transfer:async()=>++put};
 const bound=makeSignerCheckedTransport({transport,signer:make({readSigningKey:async()=>good?{id:keyId}:null})});
 assert.equal(await bound.verifiedTestMode(),false);
 await assert.rejects(()=>bound.create({}),/signer unavailable/);
 await assert.rejects(()=>bound.transfer({}),/signer unavailable/);
 assert.equal(alloc+put,0);
 good=true;
 assert.equal(await bound.verifiedTestMode(),true);
 assert.equal(await bound.create({}),1);
 good=false;
 await assert.rejects(()=>bound.transfer({}),/signer unavailable/);
 assert.equal(put,0);
});
const {makeBoundPilotMux}=await import('./connect-bound-mux.mjs');
test('real transport shape checks the exact signing key with the scoped Mux environment token',async()=>{
 let actions=[], development=true, metadataId=keyId;
 const pilot=makeBoundPilotMux({
  transportOptions:{
   enabled:true,isolatedUseReviewed:true,origin:'https://stub.invalid',
   fixtureSlot:'20000000-0000-4000-8000-000000000001',uploadBucket:'video-storage-fixture-uploads',
   approvedClipDigest:'a'.repeat(64),expectedEnvironmentId:environmentId,expectedOrganizationId:'FictionalOrg',
   expectedPermissions:['video:read','video:write'],blockedEnvironmentIds:['FixtureProduction'],
   tokenId:'fixture_token_id',tokenSecret:'fixture_token_secret',
   fetcher:async (url,request)=>{
    actions.push(url);
    assert.equal(request.method,'GET');
    assert.match(request.headers.authorization,/^Basic /);
    return Response.json({data:url.endsWith('/whoami')?{
     environment_type:development?'development':'production',
     environment_id:environmentId,organization_id:'FictionalOrg',permissions:['video:write','video:read']
    }:{id:metadataId,extra:'not returned by adapter'}});
   }
  },
  signingOptions:{keyId,privateKey:b64pkcs1},verifyCurrentTestPlayback:async id=>id===playback
 });
 assert.equal(await pilot.verifiedTestMode(),true);
 assert(actions.includes('https://api.mux.com/system/v1/signing-keys/'+keyId));
 metadataId='NotTheConfiguredId';
 assert.equal(await pilot.verifiedTestMode(),false);
 actions=[];development=false;
 assert.equal(await pilot.verifiedTestMode(),false);
 assert(actions.every(x=>x.endsWith('/whoami')));
});
