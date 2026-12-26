import fs from 'node:fs/promises';import assert from 'node:assert/strict';import vm from 'node:vm';import pg from '../shared-group-native-races-20261226/node_modules/pg/lib/index.js';import {profileExcerpt,friendsExcerpt} from './legacy-client-excerpts.mjs';
const pw=(await fs.readFile(new URL('./fixture-pw',import.meta.url),'utf8')).trim(),cfg={host:'127.0.0.1',port:55441,user:'buddy_fixture',database:'postgres',password:pw};
const open=async name=>{const c=new pg.Client({...cfg,application_name:name});await c.connect();return c;};
const db=await open('fixture-observer'),user=await open('fixture-member');
const q=(c,s,a=[])=>c.query(s,a),scalar=async(c,s,a=[])=>(await q(c,s,a)).rows[0]?.v;
const load=p=>fs.readFile(new URL(p,import.meta.url),'utf8').then(s=>q(db,s));
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),A=id(1),B=id(2),C=id(3),D=id(4);
let count=0;async function test(n,fn){await fn();console.log('PASS '+n);count++;}
async function claim(actor,role='authenticated'){await q(user,'reset role');await q(user,"select set_config('request.jwt.claim.sub',$1,false)",[actor??'']);await q(user,'set role '+role);}
const directory=async()=> (await q(user,"select * from public.tcg_search_public_players(null,25,0)")).rows;
const profileClient=async result=>{const context=vm.createContext({profile:{id:B},settings:{},client:async()=>({from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>result})})})}),parseObj:x=>x??{},arr:x=>x??[]});return await vm.runInContext(profileExcerpt+'\nloadSettings().then(()=>settings.profile_visibility)',context);};
const friendClient=async result=>{const context=vm.createContext({settingsByUser:{},user:{id:A},friendRows:[{requester_id:A,addressee_id:B,status:'accepted'}],blockRows:[],isAccepted:s=>s==='accepted',isActiveProfile:()=>true,getClient:async()=>({from:()=>({select:()=>({in:async()=>result})})})});return await vm.runInContext(friendsExcerpt+'\nloadSocialSettings(["'+B+'"]).then(()=>({discover:profileAccess("'+B+'").allowed,activity:canViewActivity("'+B+'")}))',context);};
try{
 const ver=(await q(db,'select version(),inet_server_addr()::text address')).rows[0];assert.match(ver.version,/PostgreSQL 16\.16/);assert.equal(ver.address,'127.0.0.1/32');
 await load('./legacy-fixture.sql');
 for(const [x,v,active,discover,stats] of [[A,'public','active',true,true],[B,'private','active',true,true],[C,'public','active',true,false],[D,'public','banned',true,true]]){
  await q(db,'insert into public.sb_profiles values($1,$2,$3,$4,$5)',[x,'fixture-'+x.slice(-2),'fictional '+x.slice(-2),null,active]);
  await q(db,'insert into public.tcg_player_profiles values($1,101,10,7,3,2,3)',[x]);
  await q(db,'insert into public.tcg_player_directory_preferences values($1,$2,$3)',[x,discover,stats]);
  await q(db,"insert into public.sb_profile_social_settings(user_id,profile_visibility,activity_visibility,profile_questions,profile_location) values($1,$2,'private','{\"fictional\":\"answer\"}','fictional location')",[x,v]);
 }
 await q(db,"insert into public.sb_user_friends values($1,$2,$3,'accepted')",[id(9),A,B]);
 await test('Exact legacy RLS admits all synthetic settings to signed-out role, including private-labelled fields',async()=>{
  await claim(null,'anon');assert.equal(await scalar(user,'select count(*)::int v from public.sb_profile_social_settings'),4);
  assert.equal(await scalar(user,'select profile_visibility v from public.sb_profile_social_settings where user_id=$1',[B]),'private');
 });
 await claim(A);const before=await directory();assert.deepEqual(before.map(r=>r.player_id),[A,C]);assert.equal(before[0].player_xp,'101');assert.equal(before[1].player_xp,null);
 const galleryBefore=await scalar(user,"select public.sb_profile_gallery_can_view($1,'public',$2) v",[B,A]);assert.equal(galleryBefore,false);
 await test('Owner-only restrictive candidate keeps existing rules and denies signed-out and foreign settings, own read works',async()=>{
  await load('./held-owner-only-select.sql');await claim(null,'anon');assert.equal(await scalar(user,'select count(*)::int v from public.sb_profile_social_settings'),0);
  await claim(A);assert.equal(await scalar(user,'select count(*)::int v from public.sb_profile_social_settings'),1);assert.equal(await scalar(user,'select user_id v from public.sb_profile_social_settings'),A);
  assert.equal(await scalar(user,'select count(*)::int v from public.sb_profile_social_settings where user_id=$1',[B]),0);
  assert.equal(await scalar(db,"select count(*)::int v from pg_policies where schemaname='public' and tablename='sb_profile_social_settings'"),5);
 });
 await test('Exact TCG projection/search and gallery visibility helper are unchanged by read guard',async()=>{
  assert.deepEqual(await directory(),before);
  assert.equal(await scalar(user,"select public.sb_profile_gallery_can_view($1,'public',$2) v",[B,A]),galleryBefore);
  assert.equal((await q(user,'select * from public.tcg_get_public_player($1)',[C])).rows[0].player_xp,null);
 });
 await test('Exact security-definer TCG refresh trigger preserves own settings changes and withdraws private profile immediately',async()=>{
  await q(user,"update public.sb_profile_social_settings set profile_visibility='private' where user_id=$1",[A]);assert.equal(await scalar(user,'select profile_visibility v from public.sb_profile_social_settings where user_id=$1',[A]),'private');
  assert.deepEqual((await directory()).map(r=>r.player_id),[C]);
  await claim(B);await q(user,"update public.sb_profile_social_settings set profile_visibility='public' where user_id=$1",[B]);assert.deepEqual((await directory()).map(r=>r.player_id),[B,C]);
  assert.equal((await q(user,'select * from public.tcg_get_public_player($1)',[A])).rows.length,0);
 });
 await test('Existing V7 Profile loader on missing/error row falls back to public, not safe for direct guard deployment',async()=>{
  assert.equal(await profileClient({data:{profile_visibility:'private'}}),'private');
  assert.equal(await profileClient({data:null,error:null}),'public');assert.equal(await profileClient({error:new Error('fictional failed read')}),'public');
 });
 await test('Existing V7 Friends loader on missing/error row falls back to discovery allowed and accepted activity allowed',async()=>{
  const confirmed=await friendClient({data:[{user_id:B,profile_visibility:'private',activity_visibility:'private'}]});assert.equal(confirmed.discover,false);assert.equal(confirmed.activity,false);
  for(const result of [{data:[]},{error:new Error('fictional denied')}]){const missing=await friendClient(result);assert.equal(missing.discover,true);assert.equal(missing.activity,true);}
 });
 await test('Rollback exact restrictive policy restores prior synthetic behavior without changing any other policy',async()=>{
  await q(db,'drop policy sb_legacy_social_settings_owner_read_guard on public.sb_profile_social_settings');
  await claim(null,'anon');assert.equal(await scalar(user,'select count(*)::int v from public.sb_profile_social_settings'),4);
  assert.equal(await scalar(db,"select count(*)::int v from pg_policies where schemaname='public' and tablename='sb_profile_social_settings'"),4);
  await claim(B);assert.deepEqual((await directory()).map(r=>r.player_id),[B,C]);
 });
 console.log('PASS '+count+' native database and exact legacy client checks (synthetic only); owner-only candidate must not deploy while old fallbacks remain.');
}finally{await db.end();await user.end();}
