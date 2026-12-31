import pg from '../../shared-group-native-races-20261226/node_modules/pg/lib/index.js';import fs from 'node:fs/promises';import assert from 'node:assert/strict';
const pw=(await fs.readFile('fixture-pw','utf8')).trim(),cfg={host:'127.0.0.1',port:55442,user:'buddy_fixture',database:'postgres',password:pw};
const db=new pg.Client(cfg),a=new pg.Client(cfg),b=new pg.Client(cfg);await Promise.all([db.connect(),a.connect(),b.connect()]);
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),q=(c,s,v=[])=>c.query(s,v),read=async c=>(await q(c,'select public.sb_v11_my_channel_identity_read() v')).rows[0].v,save=async(c,r,n,d)=>(await q(c,'select public.sb_v11_my_channel_identity_save($1,$2,$3) v',[r,n,d])).rows[0].v;
async function actor(c,n){await q(c,'reset role');await q(c,"select set_config('fixture.actor',$1,false)",[id(n)]);await q(c,'set role authenticated')}
try{
 for(const f of ['fixture.sql','held-channel-identity.sql'])await q(db,await fs.readFile(f,'utf8'));
 await q(a,'set role anon');await assert.rejects(read(a),/permission denied/);await actor(a,1);await actor(b,2);
 assert.deepEqual(await read(a),{name:'Original channel',about:'Original about',revision:0,custom:false});assert.equal((await read(b)).name,'Second');
 console.log('PASS source fallback and other owner isolation, unsigned deny');
 assert.equal(await save(a,0,'','About'),null);assert.equal(await save(a,0,' Name ','About'),null);assert.equal(await save(a,0,'x'.repeat(201),''),null);assert.equal(await save(a,0,'Name','x'.repeat(3001)),null);await assert.rejects(q(a,'select * from sb_v11_channel_private.identity'),/permission denied/);
 console.log('PASS validation and raw table denied');
 assert.deepEqual(await save(a,0,'V11 Channel','V11 about'),{name:'V11 Channel',about:'V11 about',revision:1,custom:true});assert.equal(await save(a,0,'Old',''),null);assert.equal((await read(b)).name,'Second');assert.equal((await q(db,'select channel_name from public.sb_profiles where id=$1',[id(1)])).rows[0].channel_name,'Original channel');
 console.log('PASS compare-and-swap persistence, V7 source untouched');
 await actor(b,3);assert.equal(await read(b),null);assert.equal(await save(b,0,'Denied',''),null);await actor(b,1);
 const [x,y]=await Promise.all([save(a,1,'First',''),save(b,1,'Second','')]);assert.equal([x,y].filter(Boolean).length,1);assert.equal((await read(a)).revision,2);
 console.log('PASS non-owner denial and simultaneous stale save rejection');
 const reset=async(r,confirm)=>(await q(a,'select public.sb_v11_my_channel_identity_reset($1,$2) v',[r,confirm])).rows[0].v;assert.equal(await reset(2,false),null);assert.equal(await reset(1,true),null);assert.deepEqual(await reset(2,true),{name:'Original channel',about:'Original about',revision:3,custom:false});assert.equal(await save(a,2,'Stale',''),null);assert.equal(await reset(3,true),null);assert.equal((await save(a,3,'New name','')).revision,4);console.log('PASS explicit reset, revision retained and stale saves rejected');
 await q(db,"update public.sb_profiles set account_status='suspended' where id=$1",[id(1)]);assert.equal(await read(a),null);assert.equal(await save(a,2,'Denied',''),null);
 console.log('PASS suspended account denied, no actual account or deployment');
}finally{await Promise.all([db.end(),a.end(),b.end()])}
