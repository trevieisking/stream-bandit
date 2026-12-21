import test from 'node:test';import assert from 'node:assert/strict';import {makePlayback} from './playback.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',uid='11111111-1111-1111-1111-111111111111';
const tag='sb-v11-wild-zone-3-private-20261221';
function mock({owner=true,production=false,duplicate=false,existingNonTest=false}={}){
 let uploads=duplicate?[{id:'fictionalA'},{id:'fictionalB'}]:existingNonTest?[{id:'fictionalA',test:false}]:[],create=0;
 const req=async(u,o)=>{const x=new URL(u);if(x.origin===projectUrl){if(x.pathname.endsWith('/user'))return Response.json({id:uid,is_anonymous:false});if(x.pathname.endsWith('/sb_is_owner'))return Response.json(owner);return Response.json([{id:uid,account_status:'active'}]);}
  if(x.pathname.endsWith('whoami'))return Response.json({data:{environment_type:production?'production':'development',environment_id:'q24tn7',organization_id:'j976ql',permissions:['video:read','video:write']}});
  if(x.pathname.endsWith('/uploads')){
   if(o.method==='GET')return Response.json({data:uploads});
   create++;const data=JSON.parse(o.body);assert.equal(data.test,true);assert.equal(data.new_asset_settings.test,true);assert.deepEqual(data.new_asset_settings.playback_policies,['signed']);assert.equal(data.new_asset_settings.passthrough,tag);assert.equal(data.cors_origin,origin);assert.equal(data.new_asset_settings.video_quality,'basic');
   uploads=[{id:'fictionalUpload',...data,status:'waiting',url:'https://storage.googleapis.com/fictional-upload?signature=fixture'}];return Response.json({data:uploads[0]},{status:201});
  }
  if(x.pathname.includes('/uploads/'))return Response.json({data:uploads[0]});
  throw Error('unexpected');
 };
 const h=makePlayback({projectUrl,anonKey:'fixture',enabled:true,setupMode:true,tokenId:'fictionalToken',tokenSecret:'fictionalSecret',keyId:'fictionalKey',privateKey:'fixture',fetcher:req});
 return {call:action=>h(new Request(projectUrl+'/functions/v1/sb-v11-playback',{method:'POST',headers:{origin,authorization:'Bearer fake.test.token','content-type':'application/json'},body:JSON.stringify({action,id:'pilot'})})),created:()=>create}
}
test('setup requires actual owner, Development and clean inventory',async()=>{for(const o of [{owner:false},{production:true},{duplicate:true},{existingNonTest:true}]){const f=mock(o);assert.notEqual((await f.call('create-upload')).status,200);assert.equal(f.created(),0);}});
test('one exact free signed grant, returned only for owner; retry reuses the grant',async()=>{const f=mock();const a=await(await f.call('setup')).json();assert.equal(a.status,'needs-upload');const b=await(await f.call('create-upload')).json();assert.equal(b.status,'waiting');assert(b.uploadUrl);const c=await(await f.call('create-upload')).json();assert.equal(c.uploadUrl,b.uploadUrl);assert.equal(f.created(),1);});
