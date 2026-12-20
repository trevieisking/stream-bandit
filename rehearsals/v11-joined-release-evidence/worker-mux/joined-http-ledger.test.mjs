import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {makeSlotLedger} from './slot-ledger.mjs';
import {makeFixtureFlow} from './fixture-flow.mjs';
import {makeFixtureHttp} from './fixture-http.mjs';
const {PGlite}=await import(process.env.PGLITE_MODULE??'@electric-sql/pglite');
if(!process.env.GUARD_MODULE||!process.env.TEST_CLIP)throw Error('Use pinned external guard and generated test clip.');
const {makeMuxRehearsal}=await import(process.env.GUARD_MODULE);
const bytes=new Uint8Array(await readFile(process.env.TEST_CLIP));
const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
const owner='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',slot='bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
const origin='https://fixture.invalid', siteOwner='fictional-preview-owner', token='FictionalStreamBanditOwnerSession';
const up='FictionalUpload123', asset='FictionalAsset123', pid='FictionalPlayback123', bucket='video-storage-demo-uploads';
const target='https://storage.googleapis.com/'+bucket+'/'+up+'?Signature=fixture&Expires=9999';
const schema=await readFile(new URL('disposable-slot-schema.sql',import.meta.url),'utf8');
async function check({unknown=false}={}){
 let database,active=true,ready=false, puts=0,allocations=0,signed=0,host=siteOwner;
 const dir=await mkdtemp(join(tmpdir(),'v11-joined-slot-')),data=join(dir,'db');
 const provider={
  async verifiedTestMode(){return true;},
  async create(options){allocations++;return {...options,id:up,url:target,status:'waiting'};},
  async transfer(x){puts++;assert.deepEqual(x.body,bytes);return !unknown;},
  async readUpload(requested){assert.equal(requested,up);return {id:up,test:true,status:ready?'asset_created':'waiting',asset_id:asset,
   new_asset_settings:{test:true,playback_policies:['signed'],passthrough:slot}};},
  async readAsset(requested){assert.equal(requested,asset);return {id:asset,upload_id:up,test:true,duration:4,status:'ready',passthrough:slot,playback_ids:[{id:pid,policy:'signed'}]};},
  async sign(id,options){assert.equal(id,pid);assert.equal(options.expiration,'60s');signed++;return 'fictional-signed-token';}
 };
 const open=async()=>{database=new PGlite(data);await database.waitReady;};
 function wire(){
  const slots=makeSlotLedger({query:(sql,args)=>database.query(sql,args)});
  const flow=makeFixtureFlow({enabled:true,origin,provider,fixture:bytes,approvedDigest:digest,expectedOwner:owner,fixtureSlot:slot,uploadBucket:bucket,slots,now:()=>1000,
   makePlaybackGuard:makeMuxRehearsal,verifyOwner:async actual=>actual===token?{id:owner,role:'owner',active}:null});
  const api=makeFixtureHttp({enabled:true,origin,expectedVisitor:siteOwner,getHostVisitor:async()=>host,flow});
  return (mode,access=token)=>api.fetch(new Request(origin+'/v11/api/fixture-'+mode,{method:'POST',body:'{}',
   headers:{'Content-Type':'application/json',Origin:origin,Authorization:'Bearer '+access}}));
 }
 try{
  await open();await database.exec(schema);
  await database.query('insert into v11_upload_fixture.slots(slot_id,owner_id) values ($1,$2)',[slot,owner]);
  await database.exec('set role v11_fixture_worker');
  let req=wire();
  assert.equal((await req('transfer','FictionalWrongAppIdentity')).status,403);assert.equal(allocations,0);
  const races=await Promise.all([req('transfer'),req('transfer')]);
  assert.deepEqual(races.map(x=>x.status).sort(),[409,unknown?502:202].sort());
  assert.equal(allocations,1);assert.equal(puts,1);
  await database.close();database=null;
  await open();await database.exec('set role v11_fixture_worker');req=wire();
  assert.equal((await req('transfer')).status,409);assert.equal(allocations,1);assert.equal(puts,1);
  if(unknown){assert.equal(signed,0);return;}
  const wait=await req('playback');assert.equal(wait.status,202);assert.deepEqual(await wait.json(),{state:'processing'});
  ready=true;const result=await req('playback');assert.equal(result.status,200);
  assert.deepEqual(await result.json(),{url:'https://stream.mux.com/'+pid+'.m3u8?token=fictional-signed-token',expiresAt:61000});
  active=false;assert.equal((await req('playback')).status,403);assert.equal(signed,1);
  host=null;assert.equal((await req('playback')).status,404);assert.equal(signed,1);
 }finally{if(database)await database.close();await rm(dir,{recursive:true,force:true});}
}
test('joined private HTTP, durable one-slot transfer, ready lease and both locks',()=>check());
test('joined HTTP lost transfer stays consumed after service restart',()=>check({unknown:true}));
