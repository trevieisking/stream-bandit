import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync} from 'node:crypto';
import {makeOwnerUpload,reservationId,validUploadURL} from './owner-upload.mjs';
const PROJ='https://xzxqfrvqdgkzwujbkdbk.supabase.co',ORIGIN='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';
const uid='ab123456-1234-1234-1234-123456789012',fingerprint='a'.repeat(64),size=100, id=reservationId(uid,fingerprint,size),uploadId='mock-upload-123',assetId='mock-asset-123',signed='mock-signed-123';
const url='https://storage.googleapis.com/video-storage-us-central1-uploads/'+uploadId+'?Signature=mock&Expires=9999999999';
const metadata={title:'Owned fixture',description:'Local test only',year:'2026',genres:['Documentary']};
const create={action:'create',fingerprint,size,...metadata,rights:true,consent:true};
const save={action:'save',id,uploadId,...metadata};
const marker='stream-bandit-v11-owner-upload:'+id;
const privateKey=generateKeyPairSync('rsa',{modulusLength:2048}).privateKey.export({format:'pem',type:'pkcs8'});
function fixture(){
 let row,upload,asset,muxPosts=0,inserts=0,patches=0;const controls={owner:true,active:true,scope:true,auth:true,publicManifest:false,signedManifest:true,uncertain:false,publicPolicy:false,foreign:false,alienAsset:false,modern:false,offset:0,probeFailure:false};
 const json=(x,status=200)=>Response.json(x,{status});
 const fetcher=async(raw,opt={})=>{
  const u=new URL(raw),path=u.pathname,method=opt.method||'GET';
  if(u.origin===PROJ){
    if(path==='/auth/v1/user')return controls.auth?json({id:uid,is_anonymous:false}):json({},401);
    if(path.endsWith('/rpc/sb_is_owner'))return json(controls.owner);
    if(path.endsWith('/sb_profiles'))return json([{id:uid,account_status:controls.active?'active':'disabled'}]);
    if(path.endsWith('/sb_movies')){
     if(method==='POST'){if(row)return json({},409);row=JSON.parse(opt.body);inserts++;return json([row],201);}
     if(method==='PATCH'){if(!row||u.searchParams.get('status')!=='eq.'+row.status||(u.searchParams.has('updated_at')&&u.searchParams.get('updated_at')!=='eq.'+row.updated_at))return json([]);row={updated_at:'2026-12-21T20:42:04.000Z',...row,...JSON.parse(opt.body)};patches++;return json([row]);}
     const matches=row&&(!u.searchParams.has('id')||u.searchParams.get('id')==='eq.'+row.id);
     return json(matches?[controls.foreign?{...row,owner_id:'11111111-1111-1111-1111-111111111111'}:row]:[]);
    }
  }
  if(u.origin==='https://api.mux.com'){
   if(path.endsWith('whoami'))return json({data:{environment_type:controls.scope?'production':'development',environment_id:'mock-env',organization_id:'mock-org',permissions:['video:read','video:write']}});
   if(path==='/video/v1/uploads'&&method==='POST'){
    muxPosts++;const body=JSON.parse(opt.body);assert.equal(body.cors_origin,ORIGIN);assert.equal(body.test,false);assert.deepEqual(body.new_asset_settings.playback_policies,['signed']);assert.equal(body.new_asset_settings.video_quality,'basic');assert.equal(body.new_asset_settings.max_resolution_tier,'1080p');
    upload={id:uploadId,url:controls.modern?'https://direct-upload.mux.com/fixture/'+uploadId+'?token=synthetic':url,cors_origin:ORIGIN,test:false,new_asset_settings:{...body.new_asset_settings,playback_policies:[controls.publicPolicy?'public':'signed']},status:'waiting'};
    if(controls.uncertain)throw Error('lost response');return json({data:upload});
   }
   if(path==='/video/v1/uploads')return json({data:upload?[upload]:[]});
   if(path==='/video/v1/uploads/'+uploadId)return json({data:upload});
   if(path==='/video/v1/assets/'+assetId)return json({data:controls.alienAsset?{...asset,passthrough:'different'}:asset});
   if(path==='/video/v1/playback-ids/'+signed)return json({data:{id:signed,policy:'signed',object:{type:'asset',id:assetId}}});
  }
  if(u.hostname==='storage.googleapis.com'||u.hostname==='direct-upload.mux.com'){
   assert.equal(method,'PUT');assert.equal(opt.headers['content-range'],'bytes */'+size);assert.equal(opt.body.byteLength,0);assert.equal(opt.headers.authorization,undefined);assert.equal(opt.redirect,'manual');
   return new Response(null,{status:controls.probeFailure?503:controls.offset===size?200:308,headers:controls.offset>0&&controls.offset<size?{range:'bytes=0-'+(controls.offset-1)}:{}});
  }
  if(u.hostname==='stream.mux.com'){
   if(!u.searchParams.has('token'))return new Response('denied',{status:controls.publicManifest?200:403});
   return new Response(controls.signedManifest?'#EXTM3U\n#EXT-X-STREAM-INF:...':'error',{status:200});
  }
  throw Error('Unexpected fixture request '+path);
 };
 const func=makeOwnerUpload({projectUrl:PROJ,anonKey:'mock',enabled:true,environmentId:'mock-env',organizationId:'mock-org',tokenId:'mock-tok',tokenSecret:'mock-secret-only',keyId:'mock-key',privateKey,fetcher});
 const call=async(body,headers={})=>{const r=await func(new Request(PROJ+'/functions/v1/sb-v11-owner-upload',{method:'POST',headers:{origin:ORIGIN,authorization:'Bearer fixture.fixture.fixture','content-type':'application/json',...headers},body:JSON.stringify(body)}));return {status:r.status,...await r.json()};};
 const process=(state='ready',policy='signed')=>{upload={...upload,status:'asset_created',asset_id:assetId};asset={id:assetId,status:state,passthrough:marker,test:false,duration:9.5,playback_ids:[{id:signed,policy}]};};
 return {call,controls,process,get row(){return row},get counts(){return {muxPosts,inserts,patches}}};
}
test('owner preflight is read-only',async()=>{const f=fixture();assert.equal((await f.call({action:'check'})).ready,true);assert.deepEqual(f.counts,{muxPosts:0,inserts:0,patches:0})});
test('wrong origin, signed out, nonowner and disabled owner denied before creating',async()=>{const f=fixture();assert.equal((await f.call(create,{origin:'https://elsewhere.invalid'})).status,403);assert.equal((await f.call(create,{authorization:''})).status,401);f.controls.owner=false;assert.equal((await f.call(create)).status,403);f.controls.owner=true;f.controls.active=false;assert.equal((await f.call(create)).status,403);assert.equal(f.counts.muxPosts,0)});
test('development or wrong production environment blocked',async()=>{const f=fixture();f.controls.scope=false;assert.equal((await f.call(create)).stage,'production-scope');assert.equal(f.counts.inserts,0)});
test('rights, cost consent and shape required',async()=>{const f=fixture();for(const b of [{...create,rights:false},{...create,consent:false},{...create,status:'published'},{...create,size:0}])assert.equal((await f.call(b)).status,400);assert.equal(f.counts.muxPosts,0)});
test('one pending reservation, signed-only slot, duplicate prevented',async()=>{const f=fixture();const a=await f.call(create);assert.equal(a.ok,true);assert.equal(a.id,id);assert.equal(a.uploadUrl,url);assert.equal(f.row.status,'pending');assert.equal(f.row.video_url,null);assert.equal((await f.call(create)).status,409);assert.equal(f.counts.muxPosts,1)});
test('concurrent same file reserves at most one Mux slot',async()=>{const f=fixture();const d=await Promise.all([f.call(create),f.call(create)]);assert.deepEqual(d.map(x=>x.status).sort(),[200,409]);assert.equal(f.counts.muxPosts,1)});
test('uncertain provider response recovered without a second POST',async()=>{const f=fixture();f.controls.uncertain=true;assert.equal((await f.call(create)).stage,'provider-create');assert.equal((await f.call(create)).status,409);assert.equal((await f.call({action:'resume',fingerprint,size})).uploadUrl,url);assert.equal(f.counts.muxPosts,1)});
test('public playback policy cannot return upload capability',async()=>{const f=fixture();f.controls.publicPolicy=true;assert.equal((await f.call(create)).stage,'provider-create');assert.equal((await f.call({action:'resume',fingerprint,size})).stage,'receipt-unresolved')});
test('pending cannot save or play; processing state is read only',async()=>{const f=fixture();await f.call(create);assert.equal((await f.call(save)).status,409);assert.equal((await f.call({action:'play',id})).status,404);f.process('preparing');assert.equal((await f.call({action:'status',id})).state,'processing');assert.equal(f.counts.patches,0)});
test('wrong or public asset denied',async()=>{const f=fixture();await f.call(create);f.process('ready','public');assert.equal((await f.call(save)).status,503);f.process();f.controls.alienAsset=true;assert.equal((await f.call(save)).status,503);assert.equal(f.counts.patches,0)});
test('ready status does not publish. Explicit save modifies same row once',async()=>{const f=fixture();await f.call(create);f.process();assert.equal((await f.call({action:'status',id})).state,'ready');assert.equal(f.row.status,'pending');assert.equal((await f.call(save)).state,'saved');assert.equal(f.row.status,'draft');assert.equal(f.row.video_url,'https://stream.mux.com/'+signed+'.m3u8');assert.equal((await f.call(save)).state,'saved');assert.deepEqual(f.counts,{muxPosts:1,inserts:1,patches:1});const list=await f.call({action:'list'});assert.equal(list.items[0].state,'saved');assert.ok(!('video_url' in list.items[0]));});
test('signed playback uses expiring token and insists unsigned denial',async()=>{const f=fixture();await f.call(create);f.process();await f.call(save);assert.equal((await f.call({action:'info',id})).privateUpload,true);const p=await f.call({action:'play',id});assert.ok(p.stream.startsWith('https://stream.mux.com/'+signed+'.m3u8?token='));assert.equal(JSON.parse(Buffer.from(new URL(p.stream).searchParams.get('token').split('.')[1],'base64url')).aud,'v');f.controls.publicManifest=true;assert.equal((await f.call({action:'play',id})).stage,'unsigned-denial');f.controls.publicManifest=false;f.controls.signedManifest=false;assert.equal((await f.call({action:'play',id})).stage,'signed-manifest')});
test('foreign record and non-owner cannot get saved playback',async()=>{const f=fixture();await f.call(create);f.process();await f.call(save);f.controls.foreign=true;assert.equal((await f.call({action:'play',id})).status,404);f.controls.foreign=false;f.controls.owner=false;assert.equal((await f.call({action:'play',id})).status,403)});
test('upload URL restricted to exact authorized storage slot',()=>{assert.equal(validUploadURL(url,uploadId),url);for(const u of [url.replace('storage.googleapis.com','example.com'),url.replace(uploadId,'another-upload'),url.replace('https:', 'http:'),url+'#foo',url.split('?')[0]])assert.equal(validUploadURL(u,uploadId),null)});

test('current Mux HTTPS host is accepted and zero-byte probe resumes from byte zero',async()=>{const f=fixture();f.controls.modern=true;const a=await f.call(create);assert.equal(a.ok,true);assert.ok(a.uploadUrl.startsWith('https://direct-upload.mux.com/'));const d=await f.call({action:'resume',fingerprint,size});assert.equal(d.offset,0);assert.equal(f.counts.muxPosts,1);});
test('resume uses server-confirmed committed offset only; no second slot',async()=>{const f=fixture();await f.call(create);f.controls.offset=23;assert.equal((await f.call({action:'resume',fingerprint,size})).offset,23);f.controls.offset=size;assert.equal((await f.call({action:'resume',fingerprint,size})).offset,size);f.controls.probeFailure=true;assert.equal((await f.call({action:'resume',fingerprint,size})).stage,'resume-offset');assert.equal(f.counts.muxPosts,1);});
test('current provider domain is strict HTTPS and rejects deceptive hosts and credentials',()=>{const target='https://direct-upload.mux.com/upload/opaque?token=mock';assert.equal(validUploadURL(target,uploadId),target);for(const u of ['https://direct-upload.mux.com.evil.test/upload','https://evilmux.com/upload','https://mux.com/upload','https://user@direct-upload.mux.com/upload','https://direct-upload.mux.com:444/upload','http://direct-upload.mux.com/upload','https://direct-upload.mux.com/upload#token','https://direct-upload.mux.com/'])assert.equal(validUploadURL(u,uploadId),null)});
const ready=async()=>{const f=fixture();await f.call(create);f.process();assert.equal((await f.call(save)).ok,true);return f;};
const editing=(r,t='Updated private title',cover='keep')=>({action:'edit-private',id,revision:r.updated_at,title:t,description:'New description',year:'2026',genres:['Drama'],director:'Director',cast:'Actor as Character',ageRating:'PG',cover});
const image='data:image/jpeg;base64,'+Buffer.from([255,216,255,192,0,11,8,0,2,0,2,1,1,17,0,255,217]).toString('base64');
test('edit and cover save on the same private row; no provider creation',async()=>{
 const f=await ready();assert.equal((await f.call(editing(f.row,'Changed',image))).ok,true);
 const read=await f.call({action:'read-private',id});assert.equal(read.item.cover,image);assert.equal(read.item.title,'Changed');assert.equal(read.item.cast,'Actor as Character');
 assert.equal(f.row.id,id);assert.equal(f.row.status,'draft');assert.equal(f.counts.muxPosts,1);assert.equal(f.counts.inserts,1);
 assert.equal((await f.call(editing(f.row,'Changed again',null))).ok,true);assert.equal(f.row.thumbnail_url,null);
});
test('remove and restore the same item; no playback grant while removed',async()=>{
 const f=await ready();assert.equal((await f.call({action:'remove-private',id,revision:f.row.updated_at})).item.state,'removed');
 assert.equal((await f.call({action:'list'})).items[0].state,'removed');assert.equal((await f.call({action:'play',id})).status,404);
 assert.equal((await f.call(create)).status,409);
 assert.equal((await f.call({action:'restore-private',id,revision:f.row.updated_at})).item.state,'saved');
 assert.equal((await f.call({action:'play',id})).status,200);assert.equal(f.counts.muxPosts,1);
});
test('reject stale edits, external covers, payload markup and missing authorization',async()=>{
 const f=await ready();const old=editing(f.row);
 assert.equal((await f.call(old)).ok,true);assert.equal((await f.call(old)).status,409);
 for(const v of ['https://elsewhere.invalid/poster.jpg','data:image/svg+xml,<svg/>','data:image/jpeg;base64,AAAA'])assert.equal((await f.call(editing(f.row,'Valid',v))).status,400);
 f.controls.owner=false;assert.equal((await f.call(editing(f.row))).status,403);
 f.controls.owner=true;f.controls.foreign=true;assert.equal((await f.call({action:'remove-private',id,revision:f.row.updated_at})).status,404);
});
test('processing upload is not editable or removable',async()=>{
 const f=fixture();await f.call(create);f.process('preparing');
 assert.equal((await f.call({action:'read-private',id})).status,404);
 assert.equal((await f.call({action:'remove-private',id,revision:'2026-12-21T20:42:04Z'})).status,404);
 assert.equal(f.counts.patches,0);
});
