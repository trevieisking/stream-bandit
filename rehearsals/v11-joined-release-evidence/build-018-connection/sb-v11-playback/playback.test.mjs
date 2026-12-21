import test from 'node:test';import assert from 'node:assert/strict';import {generateKeyPairSync,verify} from 'node:crypto';import {makePlayback,signVideo} from './playback.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',uid='11111111-1111-1111-1111-111111111111',assetId='fictionalasset',playbackId='fictionalplayback',keyId='fictionalkey';
const pair=generateKeyPairSync('rsa',{modulusLength:2048}),pem=pair.privateKey.export({type:'pkcs1',format:'pem'}),now=1797800000000;
function fixture(opts={}){
 let calls=[],checks=0;
 const fetcher=async(u,o)=>{const x=new URL(u);calls.push({host:x.host,path:x.pathname,method:o.method??'GET'});const n=x.pathname.split('/').at(-1);
 if(x.origin===projectUrl){assert.equal(o.headers.authorization,'Bearer fake.test.token');if(n==='user')return Response.json({id:uid,is_anonymous:false});if(n==='sb_is_owner')return Response.json(opts.owner!==false&&(!opts.revoke||++checks<2));return Response.json([{id:uid,account_status:opts.blocked?'blocked':'active'}]);}
 if(x.origin==='https://stream.mux.com'){
  assert.equal(o.headers.authorization,undefined);
  if(!x.searchParams.has('token'))return new Response('Denied',{status:opts.unsignedAllowed?200:403});
  return new Response(opts.wrongKey?'Denied':'#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=700000\nvideo.m3u8\n',{status:opts.wrongKey?403:200});
 }
 assert.equal(x.origin,'https://api.mux.com');assert.equal(o.method??'GET','GET');assert(!o.headers.authorization.includes('fake.test.token'));
 if(n==='whoami')return Response.json({data:{environment_type:opts.production?'production':'development',environment_id:'q24tn7',organization_id:'j976ql',permissions:['video:read','video:write']}});
 if(n===assetId)return Response.json({data:{id:assetId,status:'ready',test:opts.paid!==true,duration:4,playback_ids:[{id:playbackId,policy:opts.public?'public':'signed'}]}});
 throw Error('Unexpected Mux management endpoint, only Video and whoami allowed');
 };
 const h=makePlayback({projectUrl,anonKey:'fixture',enabled:opts.enabled!==false,tokenId:'fictionaltoken',tokenSecret:'fictionalsecret',keyId,privateKey:opts.badKey?'not a key':Buffer.from(pem).toString('base64'),assetId,playbackId,title:'Authorized fictional clip',fetcher,clock:()=>now});
 const call=(action='play',headers={},id='pilot')=>h(new Request(projectUrl+'/functions/v1/sb-v11-playback',{method:'POST',headers:{origin,authorization:'Bearer fake.test.token','content-type':'application/json',...headers},body:JSON.stringify({action,id})}));
 return {call,calls};
}
test('reject arbitrary asset, wrong origin, no auth before provider access',async()=>{const f=fixture();assert.equal((await f.call('play',{},'other')).status,400);assert.equal((await f.call('play',{origin:'https://other.example'})).status,403);assert.equal((await f.call('play',{authorization:''})).status,401);assert.equal(f.calls.length,0);});
test('non-owner or blocked profile cannot reach Mux; missing credentials return safe stage',async()=>{for(const opt of [{owner:false},{blocked:true},{enabled:false}]){const f=fixture(opt);const r=await f.call();assert.equal(r.status,opt.enabled===false?503:403);assert(!f.calls.some(x=>x.host==='api.mux.com'));}});
test('non-free, public, production, wrong or unusable key fail closed; never issue URL',async()=>{for(const opt of [{production:true},{paid:true},{public:true},{wrongKey:true},{badKey:true},{unsignedAllowed:true}]){const f=fixture(opt);const r=await f.call();assert.equal(r.status,503);assert(!('stream' in await r.json()));}});
test('confirmed signed-only fixture returns short-lived token, info does not reveal URL',async()=>{const f=fixture(),info=await(await f.call('info')).json();assert.deepEqual(info,{ok:true,id:'pilot',title:'Authorized fictional clip',duration:4});assert(!f.calls.some(c=>c.host==='stream.mux.com'));const r=await f.call(),d=await r.json();assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'private, no-store');const u=new URL(d.stream);assert.equal(u.origin,'https://stream.mux.com');assert.equal(u.pathname,'/'+playbackId+'.m3u8');const [a,b,c]=u.searchParams.get('token').split('.');assert.deepEqual(JSON.parse(Buffer.from(a,'base64url')),{alg:'RS256',typ:'JWT',kid:keyId});assert.deepEqual(JSON.parse(Buffer.from(b,'base64url')),{sub:playbackId,aud:'v',exp:now/1000+60});assert(verify('RSA-SHA256',Buffer.from(a+'.'+b),pair.publicKey,Buffer.from(c,'base64url')));});
test('revoked owner after provider check never receives media URL',async()=>{const r=await fixture({revoke:true}).call();assert.equal(r.status,403);assert.deepEqual(await r.json(),{ok:false});});
