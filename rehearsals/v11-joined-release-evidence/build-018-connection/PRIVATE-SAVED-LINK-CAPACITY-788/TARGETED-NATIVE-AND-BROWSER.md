# SB788 LOCAL ONLY, no actual migration yet
Existing SB466 source d30b5d5c85091229bc37daca8fc683c45131ed09. Current external/direct source commands enforce independent active/retained caps (100/200,20/60); actual exact command digests verified. Existing raw tables RLS true no anon/auth/service SELECT. New read-only scope returns four own aggregate counts only from one snapshot, no new table, row, old grants or command changes. Exact SQL a0f832f1e22b5cfd05ab8dc93fd43ae877641160bb9a8219f77b705066a23823, durable 4bc5adb8e1dd0bf6e2148fe8f2455286305187b7. Native six groups, target2, 61 route variants 58 unchanged/3 intended/104 unsigned, three genuine Chromium widths synthetic APIs, all stderr zero. Full cumulative pending; no actual deployment, bill/storage/media/provider or account action. Index changes only named beforeSavedLinkCapacity788 wrapper plus new import/default; module24037544b652d1b1837a13542f4ec94f1a8f24c366e625d433c112c826f5633a; index63fbcc7d5f16e2ada96558d27ba9befc53e60a7b431f5d9adbf4c21863a2c2fc.

## dist/server/account-saved-link-capacity788.mjs
```
import {createHash} from 'node:crypto';
import {parseGroupRequest,GroupError,groupFailure,jsonResponse,isUuid} from './group-membership018.mjs';
import {actorFor} from './private-accessibility018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-settings-v11.0.001-build-018-test.html',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',publishableKey='sb_publishable_1wHhSq2xo0XBwsKXO_64HQ_xyVY9xRN',cutoff=Date.UTC(2027,0,24);
export const savedLinkCapacity788Path='/v11/api/account-saved-link-capacity-788';
export function validSavedLinkCapacity788(d){
 return !!d&&Object.keys(d).sort().join(',')==='directActive,directTotal,externalActive,externalTotal'&&['directActive','directTotal','externalActive','externalTotal'].every(k=>Number.isSafeInteger(d[k])&&d[k]>=0)&&d.externalActive<=100&&d.externalActive<=d.externalTotal&&d.externalTotal<=200&&d.directActive<=20&&d.directActive<=d.directTotal&&d.directTotal<=60;
}
export function makeSavedLinkCapacity788Handler({fetcher=fetch,verifyActor=actorFor,isVisitor=r=>!!r.headers.get('oai-authenticated-user-id'),now=Date.now}={}){
 return async request=>{try{
  const {auth,value}=await parseGroupRequest(request,{origin,path:savedLinkCapacity788Path,isVisitor,maxBytes:256});
  if(now()>=cutoff)throw new GroupError(403);
  if(value.action!=='read'||Object.keys(value).length!==1)throw new GroupError(400);
  const opts={projectUrl,publishableKey,fetcher},actor=await verifyActor(auth,opts);if(!isUuid(actor))throw new GroupError(403);
  const r=await fetcher(projectUrl+'/rest/v1/rpc/sb_v11_own_saved_link_capacity_788',{method:'POST',headers:{authorization:auth,apikey:publishableKey,accept:'application/json','content-type':'application/json'},body:'{}',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)});
  if(!r.ok)throw new GroupError([401,403,429].includes(r.status)?r.status:503);
  const d=await r.json();if(!validSavedLinkCapacity788(d))throw new GroupError(d===null?403:503);
  if(await verifyActor(auth,opts)!==actor||now()>=cutoff)throw new GroupError(403);
  return jsonResponse(200,{ok:true,...d});
 }catch(e){return groupFailure(e);}};
}
function savedLinkCapacity788Client(validate){
 const box=document.getElementById('v11-real-account-status'),actions=box?.querySelector('.actions');if(!actions||document.getElementById('v11SavedLinkCapacity788'))return;
 const button=document.createElement('button');button.type='button';button.className='button';button.id='v11SavedLinkCapacity788';button.textContent='Check saved video link capacity';actions.append(button);
 const result=document.createElement('p');result.id='v11SavedLinkCapacity788Result';result.setAttribute('role','status');result.className='muted';box.append(result);
 let seq=0,controller,timer,watch;
 const session=()=>{try{const s=JSON.parse(sessionStorage.getItem('sb-v11-build018-tab-session-v1')||'null');return typeof s?.token==='string'&&s.token.length<=8185&&/^[\w-]+\.[\w-]+\.[\w-]+$/.test(s.token)&&Number.isFinite(s.until)&&s.until>Date.now()?s:null;}catch{return null;}};
 const clear=()=>{seq++;controller?.abort();clearTimeout(timer);clearInterval(watch);result.textContent='';button.disabled=false;};
 const same=(s,n)=>{const a=session();return n===seq&&!document.hidden&&a?.token===s.token&&a.until===s.until;};

 button.onclick=async()=>{clear();const s=session();if(!s||document.hidden){result.textContent='Sign in through Library to check saved video link capacity.';return;}const n=seq;controller=new AbortController();button.disabled=true;result.textContent='Checking your current saved video link counts…';
 timer=setTimeout(clear,Math.max(0,Math.min(60000,s.until-Date.now())));watch=setInterval(()=>{if(!same(s,n))clear();},500);
 try{const r=await fetch('/v11/api/account-saved-link-capacity-788',{method:'POST',headers:{authorization:'Bearer '+s.token,'content-type':'application/json'},body:'{"action":"read"}',credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(15000)])});if(!r.ok||!same(s,n))throw Error('unavailable');const d=await r.json();if(!same(s,n)||d?.ok!==true)throw Error('unverified');const {ok,...v}=d;if(!validate(v))throw Error('unverified');
 const externalRoom=Math.min(100-v.externalActive,200-v.externalTotal),directRoom=Math.min(20-v.directActive,60-v.directTotal);
 result.textContent='YouTube/Vimeo: '+v.externalActive+' of 100 active · '+(v.externalTotal-v.externalActive)+' removed · '+v.externalTotal+' of 200 retained records · room for up to '+externalRoom+' more distinct links. MP4/WebM/HLS: '+v.directActive+' of 20 active · '+(v.directTotal-v.directActive)+' removed · '+v.directTotal+' of 60 retained records · room for up to '+directRoom+' more distinct links. Removed entries retain only a technical record and count towards the retained limit. These are current private preview safeguards, not your paid plan, storage bytes, Mux minutes or billing. Each new save must still pass current checks.';
 }catch{if(same(s,n))result.textContent='Saved link capacity could not be verified. No capacity assumed.';}finally{if(n===seq)button.disabled=false;}
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});window.addEventListener('pagehide',clear);window.addEventListener('pageshow',e=>{if(e.persisted)clear();});window.addEventListener('storage',()=>{if(result.textContent)clear();});
}
export const savedLinkCapacity788Script='('+savedLinkCapacity788Client.toString()+')('+validSavedLinkCapacity788.toString()+');';
export const savedLinkCapacity788Hash="'sha256-"+createHash('sha256').update(savedLinkCapacity788Script).digest('base64')+"'";
export function mountSavedLinkCapacity788(worker,opts={}){const handler=makeSavedLinkCapacity788Handler(opts);return{async fetch(req,env,ctx){
 const u=new URL(req.url);if(u.pathname===savedLinkCapacity788Path)return env?.V11_PLAYLIST_DB?handler(req):jsonResponse(404,{ok:false});
 const r=await worker.fetch(req,env,ctx);
 if(req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.has('mode')||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff||!r.headers.get('content-type')?.includes('text/html'))return r;
 const html=await r.text(),h=new Headers(r.headers),csp=h.get('content-security-policy')??'';
 if(!html.includes('id="v11-real-account-status"')||!csp.includes("connect-src 'self'")||!csp.includes('; style-src'))return new Response(html,r);
 h.set('content-security-policy',csp.replace('; style-src',' '+savedLinkCapacity788Hash+'; style-src'));h.delete('content-length');h.delete('etag');
 return new Response(html.replace('</body>',()=>'<script>'+savedLinkCapacity788Script+'</script></body>'),{status:r.status,headers:h});
}};}

```

## tests/account-saved-link-capacity788.test.mjs
```
import test from 'node:test';import assert from 'node:assert/strict';import {beforeSavedLinkCapacity788 as prior,default as w} from '../dist/server/index.js';
import {makeSavedLinkCapacity788Handler,validSavedLinkCapacity788,savedLinkCapacity788Path,savedLinkCapacity788Script,savedLinkCapacity788Hash} from '../dist/server/account-saved-link-capacity788.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',A='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',B='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',env={V11_PLAYLIST_DB:{prepare(){throw Error('fixture')}}},data={externalActive:4,externalTotal:200,directActive:20,directTotal:21},req=(value={action:'read'},signed=true,o=origin)=>new Request(origin+savedLinkCapacity788Path,{method:'POST',headers:{origin:o,authorization:'Bearer a.b.c','content-type':'application/json',...(signed?{'oai-authenticated-user-id':'fixture'}:{})},body:JSON.stringify(value)}),p=n=>'/v11/connected/stream-bandit-'+n+'-v11.0.001-build-018-test.html',get=(path,signed=true)=>new Request(origin+path,{headers:signed?{'oai-authenticated-user-id':'fixture'}:{}});
test('Exact aggregate only, signed caller, invalid and wrong actor denied',async()=>{assert(validSavedLinkCapacity788(data));assert(validSavedLinkCapacity788({externalActive:0,externalTotal:0,directActive:0,directTotal:0}));for(const v of [null,{...data,externalActive:101},{...data,externalTotal:201},{...data,directActive:21},{...data,directTotal:61},{...data,directTotal:19},{...data,owner:A},{...data,externalActive:-1},{...data,externalTotal:'200'}])assert(!validSavedLinkCapacity788(v));let calls=0,actor=A;
 const h=makeSavedLinkCapacity788Handler({verifyActor:async()=>actor,fetcher:async(u,x)=>{calls++;assert(u.endsWith('/rpc/sb_v11_own_saved_link_capacity_788'));assert.equal(x.headers.authorization,'Bearer a.b.c');assert.equal(x.body,'{}');assert.equal(x.method,'POST');return Response.json(data);}});
 assert.equal((await h(req({action:'read'},false))).status,401);assert.equal((await h(req({action:'read',owner:B}))).status,400);assert.equal((await h(req({action:'read'},true,'https://example.invalid'))).status,403);assert.equal(calls,0);assert.deepEqual(await(await h(req())).json(),{ok:true,...data});const changed=makeSavedLinkCapacity788Handler({verifyActor:async()=>actor,fetcher:async()=>{actor=B;return Response.json(data)}});assert.equal((await changed(req())).status,403);assert.equal((await makeSavedLinkCapacity788Handler({verifyActor:async()=>A,fetcher:async()=>Response.json(null)})(req())).status,403);
 const expired=makeSavedLinkCapacity788Handler({now:()=>Date.UTC(2027,0,24),verifyActor:async()=>A,fetcher:async()=>{throw Error()}});assert.equal((await expired(req())).status,403);
});
test('Only exact Settings family adds capacity check and CSP, no other route changes',async()=>{
 for(const suffix of ['','?tab=privacy','?tab=accessibility']){const path=p('settings')+suffix,a=await w.fetch(get(path),env),b=await prior.fetch(get(path),env);assert.equal(a.status,200);assert.equal((await a.text()).replace('<script>'+savedLinkCapacity788Script+'</script>',''),await b.text());assert.equal(a.headers.get('content-security-policy'),b.headers.get('content-security-policy').replace('; style-src',' '+savedLinkCapacity788Hash+'; style-src'));assert.equal((await w.fetch(get(path,false),env)).status,401);}
 for(const path of [p('settings')+'?mode=sample',p('library'),p('studio'),p('media-library'),p('creator-pricing')])assert.equal(await(await w.fetch(get(path),env)).text(),await(await prior.fetch(get(path),env)).text(),path);
 assert.equal((await w.fetch(req({action:'read'},false),env)).status,401);
});

```

## native788.mjs
```
import fs from 'node:fs';import pg from '../../shared-group-native-races-20261226/node_modules/pg/lib/index.js';import assert from 'node:assert/strict';
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),A=id(1),B=id(2),SA=id(11),SB=id(12),owner='fictional-owner@example.invalid',other='fictional-other@example.invalid';
const pool=new pg.Pool({host:'127.0.0.1',port:55472,user:'buddy_fixture',database:'postgres',password:fs.readFileSync('fixture-pw','utf8').trim()});const q=(s,v=[])=>pool.query(s,v);
async function rpc(a,session,n,params=[],role='authenticated',anonymous=false,email=a===A?owner:other){const c=await pool.connect();try{await c.query('begin');await c.query("select set_config('request.jwt.claims',$1,true)",[JSON.stringify({sub:a,session_id:session,is_anonymous:anonymous,role,email})]);await c.query('set local role '+role);const d=(await c.query('select '+n+'('+params.map((_,i)=>'$'+(i+1)).join(',')+') v',params)).rows[0].v;await c.query('commit');return d;}catch(e){await c.query('rollback');throw e;}finally{c.release();}}
const cap=(a=A,s=SA,role='authenticated',anonymous=false,email)=>rpc(a,s,'public.sb_v11_own_saved_link_capacity_788',[],role,anonymous,email);
const source=(k,...x)=>rpc(A,SA,'public.sb_v11_private_'+k+'_source_draft',x);
const expected=(externalActive,externalTotal,directActive,directTotal)=>({externalActive,externalTotal,directActive,directTotal});
const deny=p=>assert.rejects(p,e=>e.code==='42501');
try{
 for(const f of ['fixture786.sql','external.sql','direct.sql','saved-link-capacity788.sql'])await q(fs.readFileSync(f,'utf8'));
 for(const [a,s,email] of [[A,SA,owner],[B,SB,other]]){await q('insert into auth.users values($1,$2,null,false,now(),null)',[a,email]);await q("insert into public.sb_profiles values($1,'active','admin','owner')",[a]);await q('insert into auth.sessions values($1,$2,null)',[s,a]);}
 assert.deepEqual(await cap(),expected(0,0,0,0));
 await source('external','create',id(20),0,id(120),'youtube','abcdefghijk','Fixture A','',true,true);
 await source('direct','create',id(21),0,id(121),'mp4','https://fictional.example.com/clip.mp4','Fixture A','',true,true);
 assert.deepEqual(await cap(),expected(1,1,1,1));
 await source('external','remove',id(20),1,id(122),null,null,null,null,false,true);
 await source('direct','remove',id(21),1,id(123),null,null,null,null,false,true);
 assert.deepEqual(await cap(),expected(0,1,0,1));console.log('PASS exact owner active and retained removed counts with genuine prior create/remove commands');
 await q("insert into sb_v11_external_private.drafts values($1,$2,1,true,'youtube','lmnopqrstuv','Foreign fixture','',now(),now(),now(),$3,$3,repeat('a',64))",[id(24),B,id(124)]);
 await q("insert into sb_v11_direct_private.drafts values($1,$2,1,true,'mp4','https://fictional.example.com/foreign.mp4','Foreign fixture','',now(),now(),now(),$3,$3,repeat('a',64))",[id(25),B,id(125)]);
 assert.deepEqual(await cap(),expected(0,1,0,1));await deny(cap(B,SB));await deny(cap(A,SB));await deny(cap(A,SA,'authenticated',true));await deny(cap(A,SA,'authenticated',false,other));await deny(cap(A,SA,'anon'));await deny(cap(A,SA,'service_role'));console.log('PASS no foreign rows, foreign owner, wrong session/email, anonymous and raw roles denied');
 await q("update auth.sessions set not_after=now()-interval '1 sec' where id=$1",[SA]);await deny(cap());await q('update auth.sessions set not_after=null where id=$1',[SA]);await q("update public.sb_profiles set account_status='suspended' where id=$1",[A]);await deny(cap());await q("update public.sb_profiles set account_status='active' where id=$1",[A]);await q("update auth.users set banned_until=now()+interval '1 day' where id=$1",[A]);await deny(cap());await q('update auth.users set banned_until=null where id=$1',[A]);console.log('PASS expired session, suspended and banned owner fail closed');
 await q("insert into sb_v11_external_private.drafts select gen_random_uuid(),$1,2,false,null,null,null,null,null,now(),now(),gen_random_uuid(),gen_random_uuid(),repeat('b',64) from generate_series(1,199)",[A]);
 await q("insert into sb_v11_direct_private.drafts select gen_random_uuid(),$1,2,false,null,null,null,null,null,now(),now(),gen_random_uuid(),gen_random_uuid(),repeat('c',64) from generate_series(1,59)",[A]);
 assert.deepEqual(await cap(),expected(0,200,0,60));
 await assert.rejects(source('external','create',id(26),0,id(126),'youtube','zzzzzzzzzzz','Blocked fixture','',true,true),e=>e.code==='22023');
 await assert.rejects(source('direct','create',id(27),0,id(127),'mp4','https://fictional.example.com/blocked.mp4','Blocked fixture','',true,true),e=>e.code==='22023');console.log('PASS lifetime safeguards can be full even when no active links; counts match actual prior commands');
 // Reset isolated owner fixture only, exercise active limits independently with valid synthetic sources.
 await q('delete from sb_v11_external_private.drafts where owner_id=$1',[A]);await q('delete from sb_v11_direct_private.drafts where owner_id=$1',[A]);
 await q("insert into sb_v11_external_private.drafts select gen_random_uuid(),$1,1,true,'vimeo',g::text,'Fixture','',now(),now(),now(),gen_random_uuid(),gen_random_uuid(),repeat('b',64) from generate_series(1,100) g",[A]);
 await q("insert into sb_v11_direct_private.drafts select gen_random_uuid(),$1,1,true,'mp4','https://fictional.example.com/'||g||'.mp4','Fixture','',now(),now(),now(),gen_random_uuid(),gen_random_uuid(),repeat('c',64) from generate_series(1,20) g",[A]);
 assert.deepEqual(await cap(),expected(100,100,20,20));
 await assert.rejects(source('external','create',id(28),0,id(128),'youtube','zzzzzzzzzzz','Blocked fixture','',true,true),e=>e.code==='22023');
 await assert.rejects(source('direct','create',id(29),0,id(129),'mp4','https://fictional.example.com/blocked.mp4','Blocked fixture','',true,true),e=>e.code==='22023');console.log('PASS current active safeguards at 100 and 20 match actual prior create commands');
 const f=await q("select n.nspname,p.proname,md5(pg_get_functiondef(p.oid)) digest,has_function_privilege('anon',p.oid,'EXECUTE') anon,has_function_privilege('authenticated',p.oid,'EXECUTE') auth,has_function_privilege('service_role',p.oid,'EXECUTE') service from pg_proc p join pg_namespace n on n.oid=p.pronamespace where (n.nspname='sb_v11_external_private' and p.proname='command') or (n.nspname='sb_v11_direct_private' and p.proname in('command','link_capacity788')) or (n.nspname='public' and p.proname='sb_v11_own_saved_link_capacity_788') order by n.nspname,p.proname");
 assert.equal(f.rows.length,4);assert(f.rows.every(x=>!x.anon&&x.auth&&!x.service));assert.equal(f.rows.find(x=>x.nspname==='sb_v11_external_private').digest,'d1bfaf1288b58db28ff7a978338c2f12');assert.equal(f.rows.find(x=>x.nspname==='sb_v11_direct_private'&&x.proname==='command').digest,'0b64a6fe4a180451b579fd95fff50473');fs.writeFileSync('native788-digests.json',JSON.stringify(f.rows,null,2));console.log('PASS exact previous command digests unchanged and only scoped authenticated new grants');
}finally{await pool.end();}

```

## native788.txt
```
waiting for server to start.... done
server started
PASS exact owner active and retained removed counts with genuine prior create/remove commands
PASS no foreign rows, foreign owner, wrong session/email, anonymous and raw roles denied
PASS expired session, suspended and banned owner fail closed
PASS lifetime safeguards can be full even when no active links; counts match actual prior commands
PASS current active safeguards at 100 and 20 match actual prior create commands
PASS exact previous command digests unchanged and only scoped authenticated new grants

```

## native788-digests.json
```
[
  {
    "nspname": "public",
    "proname": "sb_v11_own_saved_link_capacity_788",
    "digest": "89f8483953d1dca6fae9f5dd1a6e38d7",
    "anon": false,
    "auth": true,
    "service": false
  },
  {
    "nspname": "sb_v11_direct_private",
    "proname": "command",
    "digest": "0b64a6fe4a180451b579fd95fff50473",
    "anon": false,
    "auth": true,
    "service": false
  },
  {
    "nspname": "sb_v11_direct_private",
    "proname": "link_capacity788",
    "digest": "3eaabf3fcd47dec218b9c44b100bbe7e",
    "anon": false,
    "auth": true,
    "service": false
  },
  {
    "nspname": "sb_v11_external_private",
    "proname": "command",
    "digest": "d1bfaf1288b58db28ff7a978338c2f12",
    "anon": false,
    "auth": true,
    "service": false
  }
]
```

## browser788.py
```
from playwright.sync_api import sync_playwright,expect
from pathlib import Path
from urllib.parse import urlsplit
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';U=O+'/v11/connected/stream-bandit-settings-v11.0.001-build-018-test.html'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w in (320,390,1366):
  c=b.new_context(viewport={'width':w,'height':900},service_workers='block');c.add_init_script("if(window.top===window&&!sessionStorage.getItem('sb-v11-build018-tab-session-v1'))sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));")
  page=c.new_page();outside=[];errors=[];calls=[];mode='normal'
  def route(r):
   q=r.request;path=urlsplit(q.url).path
   if q.url==U and q.is_navigation_request():r.fulfill(status=200,path='settings.fixture.html',headers={'content-type':'text/html','content-security-policy':Path('settings.fixture.csp').read_text()});return
   if q.method=='OPTIONS':r.fulfill(status=204,headers={'access-control-allow-origin':O,'access-control-allow-headers':'apikey,authorization,content-type','access-control-allow-methods':'POST,GET,OPTIONS'},body='');return
   if path=='/v11/api/account-saved-link-capacity-788':
    assert q.post_data_json=={'action':'read'} and q.headers['authorization']=='Bearer a.b.c';calls.append(mode)
    data={'ok':True,'externalActive':4,'externalTotal':200,'directActive':5,'directTotal':59} if mode=='normal' else {'ok':True,'externalActive':100,'externalTotal':100,'directActive':20,'directTotal':20} if mode=='active' else {'ok':True,'externalActive':0,'externalTotal':201,'directActive':0,'directTotal':0}
    if mode=='deny':r.fulfill(status=403,json={'ok':False});return
    r.fulfill(status=200,json=data);return
   if not q.url.startswith(O+'/') and not q.url.startswith('https://xzxqfrvqdgkzwujbkdbk.supabase.co/'):outside.append(q.url)
   r.fulfill(status=404,json={'ok':False})
  c.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(U)
  button=page.get_by_role('button',name='Check saved video link capacity');result=page.locator('#v11SavedLinkCapacity788Result');expect(button).to_be_visible(timeout=10000);assert not calls
  button.click();expect(result.get_by_text('YouTube/Vimeo: 4 of 100 active',exact=False)).to_be_visible();s=result.inner_text()
  assert '196 removed' in s and '200 of 200 retained records · room for up to 0 more distinct links' in s and '54 removed' in s and '59 of 60 retained records · room for up to 1 more distinct links' in s and 'not your paid plan' in s
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  mode='active';button.click();expect(result.get_by_text('YouTube/Vimeo: 100 of 100 active',exact=False)).to_be_visible();assert result.inner_text().count('room for up to 0 more distinct links')==2
  mode='bad';button.click();expect(result.get_by_text('Saved link capacity could not be verified.',exact=False)).to_be_visible();assert '201' not in result.inner_text()
  mode='deny';button.click();expect(result.get_by_text('Saved link capacity could not be verified.',exact=False)).to_be_visible()
  mode='normal';button.click();expect(result.get_by_text('YouTube/Vimeo: 4 of 100 active',exact=False)).to_be_visible();page.evaluate("sessionStorage.removeItem('sb-v11-build018-tab-session-v1')");expect(result).to_have_text('',timeout=3000)
  assert calls==['normal','active','bad','deny','normal'];assert not outside,outside;assert not errors,errors
  print('PASS exact private capacity active/retained, room at each limit, malformed/denied, session clearance, width',w,flush=True);c.close()
 b.close()

```

## browser788.txt
```
PASS exact private capacity active/retained, room at each limit, malformed/denied, session clearance, width 320
PASS exact private capacity active/retained, room at each limit, malformed/denied, session clearance, width 390
PASS exact private capacity active/retained, room at each limit, malformed/denied, session clearance, width 1366

```

## audit788.mjs
```
import base from '../recover-20261231-0512/.sites-checkout/dist/server/index.js';import worker from './dist/server/index.js';import assets from '../recover-20261231-0512/.sites-checkout/dist/server/preview018-assets.mjs';import {createHash} from 'node:crypto';import fs from 'node:fs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',prefix='/v11/connected/',p=x=>'stream-bandit-'+x+'-v11.0.001-build-018-test.html',id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const env={V11_PLAYLIST_DB:{prepare(){throw Error('No database access in audit')}}};globalThis.fetch=async()=>{throw Error('No network access in audit')};
const names=[...Object.keys(assets).filter(x=>x.endsWith('.html')),...['creator-pricing','creator-admin','platform-owner-admin','platform-moderation','policy-centre','future-pricing','tools','artwork-prep'].map(p),'stream-bandit-creator-review-11.002.002-test.html','stream-bandit-submit-video-11.002.001-test.html'];
const variants=[...names,...["playlists","channels","collections"].map(k=>p(k)+"?"+(k==="playlists"?"privateDraft":"privateGroup")+"="+id),p('search')+'?q=fictional&type=external&order=best',p('media-library')+'?savedLink='+id+'&revision=1',p('media-library')+'?savedLink='+id+'&revision=1&revision=1',...['privacy','accessibility'].map(t=>p('settings')+'?tab='+t),p('studio')+'?mode=legacy',p('studio')+'?mode=sample',p('studio')+'?mode=account-pages',...['pages','forms','groups','library'].map(t=>p('studio')+'?mode=account-tool&tool='+t),p('site-preview')+'?mode=account-pages&page='+id,p('site-contact')+'?mode=account-contact',p('site-inbox')+'?mode=account-pages',p('player')+'?id='+id+'&studioPage='+id+'&play=1',p('player')+'?source=private-playlist-draft&id='+id+'&draft='+id+'&legacy=none&draftRevision=1&list='+id,p('player')+'?source=private-creator-group&id='+id+'&group='+id+'&kind=channel&stamp='+('a'.repeat(64))+'&list='+id,p('player')+'?source=private-mixed-group&id='+id+'&group='+id+'&kind=channel&scope='+('a'.repeat(64))+'&revision=1&index=0',p('studio')+'?alerts=1',p('library')+'?utm_source=chatgpt.com',p('library')+'?genre=fictional',p('library')+'?mode=sample',p('library')+'?utm_source=other',p('library')+'?utm_source=chatgpt.com&utm_source=chatgpt.com',p('player')+'?source=private-studio-mixed-group&id='+id+'&group='+id+'&kind=channel&scope='+('a'.repeat(64))+'&revision=1&index=0&studioSite='+id+'&studioPage='+id+'&studioBlock='+id+'&studioRevision=1&studioStamp='+('b'.repeat(64))+'&bindingRevision=1'];
let unchanged=[],changed=[],fail=[],hashIssues=[];
for(const route of [...new Set(variants)]){
 const req=(signed=true)=>new Request(origin+prefix+route,{headers:signed?{'oai-authenticated-user-id':'fictional'}:{}});
 const a=await worker.fetch(req(),env),b=await base.fetch(req(),env);const x=await a.text(),y=await b.text(),csp=a.headers.get('content-security-policy')??'';
 if(a.status===200&&b.status===200)(x===y?unchanged:changed).push(route);else if(a.status===302&&b.status===302&&a.headers.get('location')===b.headers.get('location'))unchanged.push(route);else if(a.status!==b.status||a.status!==200)fail.push({route,current:a.status,baseline:b.status});
 if(a.status===200){const scripts=[...x.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m=>!(/\bsrc\s*=/i.test(m[1])||/type\s*=\s*["'](?:application\/json|application\/ld\+json)/i.test(m[1])));const bad=scripts.map(m=>"'sha256-"+createHash('sha256').update(m[2]).digest('base64')+"'").filter(h=>!csp.includes(h));if(bad.length)hashIssues.push({route,missing:bad.length});}
 if((await worker.fetch(req(false),env)).status!==401)fail.push({route,unsigned:true});
}
const modules=fs.readdirSync('./dist/server').filter(n=>n.endsWith('.mjs'));const endpoints=[...new Set(modules.flatMap(n=>[...fs.readFileSync('./dist/server/'+n,'utf8').matchAll(/export const \w+Path(?:\d+)?\s*=\s*['"](\/v11\/api\/[^'"]+)['"]/g)].map(x=>x[1])))].sort();
endpoints.push('/v11/api/private-creator-group-creation');const denials=[];for(const path of endpoints){const r=await worker.fetch(new Request(origin+path,{method:path.endsWith('policy-original')?'GET':'POST',headers:{origin,'content-type':'application/json'},...(path.endsWith('policy-original')?{}:{body:'{"action":"read"}'})}),env);denials.push([path,r.status]);}
console.log(JSON.stringify({routes:variants.length,unchanged,changed,fail,hashIssues,denials},null,2));

if(fail.length||hashIssues.length||changed.length!==3||changed.some(x=>x.split('?')[0]!==p('settings'))||denials.some(x=>![401,404].includes(x[1])))process.exitCode=1;

```

## render788.mjs
```
import w from './dist/server/index.js';import fs from 'node:fs';const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',url=origin+'/v11/connected/stream-bandit-settings-v11.0.001-build-018-test.html',r=await w.fetch(new Request(url,{headers:{'oai-authenticated-user-id':'fictional'}}),{V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}});if(r.status!==200)throw Error('route unavailable');fs.writeFileSync('settings.fixture.html',await r.text());fs.writeFileSync('settings.fixture.csp',r.headers.get('content-security-policy'));

```
