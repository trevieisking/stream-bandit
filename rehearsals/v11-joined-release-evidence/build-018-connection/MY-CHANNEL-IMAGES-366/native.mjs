import pg from '../../shared-group-native-races-20261226/node_modules/pg/lib/index.js';import fs from 'node:fs/promises';import assert from 'node:assert/strict';import {validCoverWebp} from './candidate/dist/server/group-cover018.mjs';
const pw=(await fs.readFile('fixture-pw','utf8')).trim(),cfg={host:'127.0.0.1',port:55442,user:'buddy_fixture',database:'postgres',password:pw};
const db=new pg.Client(cfg),a=new pg.Client(cfg),b=new pg.Client(cfg);await Promise.all([db.connect(),a.connect(),b.connect()]);
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),q=(c,s,v=[])=>c.query(s,v);
const rpc=async(c,action,kind,revision=null,webp=null,confirm=null)=>(await q(c,'select public.sb_v11_own_channel_image($1,$2,$3,$4,$5) v',[action,kind,revision,webp,confirm])).rows[0].v;
async function actor(c,n,anon='false'){await q(c,'reset role');await q(c,"select set_config('fixture.actor',$1,false),set_config('fixture.anonymous',$2,false)",[id(n),anon]);await q(c,'set role authenticated')}
const red=(await fs.readFile('red.webp')).toString('base64'),blue=(await fs.readFile('blue.webp')).toString('base64'),large=(await fs.readFile('large.webp')).toString('base64');assert(validCoverWebp(red)&&validCoverWebp(blue));
try{
 for(const f of ['fixture.sql','held-channel-images.sql'])await q(db,await fs.readFile(f,'utf8'));
 await q(a,'set role anon');await assert.rejects(rpc(a,'read','avatar'),/permission denied/);await actor(a,3);assert.equal(await rpc(a,'read','avatar'),null);await actor(a,1,'true');assert.equal(await rpc(a,'read','avatar'),null);await actor(a,1);await actor(b,2);
 const result=(kind,revision,webp,changed)=>({ok:true,kind,revision,webp,changed});assert.deepEqual(await rpc(a,'read','avatar'),result('avatar',0,null,false));await assert.rejects(q(a,'select * from sb_v11_channel_images_private.images'),/permission denied/);
 console.log('PASS existing active owner, anonymous/nonowner denied, no raw table');
 const bad=Buffer.from(red,'base64');bad.write('EXIF',12);for(const x of [bad.toString('base64'),red.slice(0,-4),'AAAA',large])if(!validCoverWebp(x))assert.equal(await rpc(a,'save','avatar',0,x),null);
 assert.equal(await rpc(a,'save','playlist',0,red),null);assert.deepEqual(await rpc(a,'save','avatar',0,red),result('avatar',1,red,true));assert.deepEqual(await rpc(a,'save','banner',0,blue),result('banner',1,blue,true));assert.deepEqual(await rpc(b,'read','avatar'),result('avatar',0,null,false));assert.equal((await q(db,'select avatar_url,banner_url from public.sb_profiles where id=$1',[id(1)])).rows[0].avatar_url,'a');
 console.log('PASS strict normalized image, exact avatar/banner and other owner isolation');
 assert.deepEqual(await rpc(a,'save','avatar',1,red),result('avatar',1,red,false));assert.equal(await rpc(a,'save','avatar',0,blue),null);await actor(b,1);
 const [x,y]=await Promise.all([rpc(a,'save','avatar',1,blue),rpc(b,'remove','avatar',1,null,true)]);assert.equal([x,y].filter(Boolean).length,1);let d=await rpc(a,'read','avatar');assert.equal(d.revision,2);
 if(d.webp===null)d=await rpc(a,'save','avatar',2,red);
 assert.equal(await rpc(a,'remove','avatar',d.revision,null,false),null);assert.deepEqual(await rpc(a,'remove','avatar',d.revision,null,true),result('avatar',d.revision+1,null,true));assert.equal(await rpc(a,'save','avatar',d.revision,red),null);assert.deepEqual(await rpc(a,'read','banner'),result('banner',1,blue,false));
 console.log('PASS concurrent CAS, explicit remove, retained revision and untouched other image');
 await q(db,"update public.sb_profiles set account_status='suspended' where id=$1",[id(1)]);assert.equal(await rpc(a,'read','banner'),null);assert.equal(await rpc(a,'save','banner',1,red),null);
 console.log('PASS loss of current account access denies metadata and write');
}finally{await Promise.all([db.end(),a.end(),b.end()])}
