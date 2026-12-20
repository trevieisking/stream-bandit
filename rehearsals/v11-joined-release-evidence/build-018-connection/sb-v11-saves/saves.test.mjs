import test from 'node:test';import assert from 'node:assert/strict';import {makeSaves} from './saves.mjs';
const projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',uid='11111111-1111-1111-1111-111111111111',other='22222222-2222-2222-2222-222222222222',movie='33333333-3333-3333-3333-333333333333',otherMovie='44444444-4444-4444-4444-444444444444';
function fixture({owner=true,active=true,anonymous=false,unpublished=false,revokeAt=0,failWrite=false}={}){
 const rows={sb_watchlist:new Set([other+'|'+movie,uid+'|'+otherMovie]),sb_favourites:new Set(),sb_likes:new Set()};let calls=[],checks=0;
 const fetcher=async(u,o)=>{const x=new URL(u),n=x.pathname.split('/').at(-1);calls.push({x,o});
 if(n==='user')return Response.json({id:uid,is_anonymous:anonymous});
 if(n==='sb_is_owner')return Response.json(owner&&(!revokeAt||++checks<revokeAt));
 if(n==='sb_profiles')return Response.json([{id:uid,account_status:active?'active':'blocked'}]);
 if(n==='sb_movies')return Response.json(unpublished?[]:[{id:movie}]);
 assert(rows[n],n);assert.equal(o.headers.authorization,'Bearer test.fake.token');assert.equal(o.headers.apikey,'fixture');
 if(o.method==='POST'){assert.equal(x.searchParams.get('on_conflict'),'user_id,movie_id');assert.equal(o.headers.prefer,'resolution=ignore-duplicates,return=minimal');const b=JSON.parse(o.body);assert.deepEqual(b,{user_id:uid,movie_id:movie});if(failWrite)return new Response(null,{status:503});rows[n].add(b.user_id+'|'+b.movie_id);return new Response(null,{status:201});}
 assert.equal(x.searchParams.get('user_id'),'eq.'+uid);
 if(o.method==='DELETE'){assert.equal(x.searchParams.get('movie_id'),'eq.'+movie);rows[n].delete(uid+'|'+movie);return new Response(null,{status:204});}
 const ids=x.searchParams.get('movie_id').slice(4,-1).split(',');return Response.json([...rows[n]].map(r=>r.split('|')).filter(([u,m])=>u===uid&&ids.includes(m)).map(([,m])=>({movie_id:m})));
 };
 const h=makeSaves({projectUrl,anonKey:'fixture',fetcher});
 const call=(body,headers={},method='POST')=>h(new Request(projectUrl+'/functions/v1/sb-v11-saves',{method,headers:{origin,authorization:'Bearer test.fake.token','content-type':'application/json',...headers},...(method==='POST'?{body:JSON.stringify(body)}:{})}));
 return {call,rows,calls};
}
const save=(kind,selected=true)=>({action:'set',kind,movieId:movie,selected});
test('wrong origin, token, supplied identity, unsupported table and malformed input refused before any provider call',async()=>{const f=fixture();assert.equal((await f.call({}, {},'OPTIONS')).status,204);assert.equal((await f.call(save('likes'),{origin:'https://other.example'})).status,403);assert.equal((await f.call(save('likes'),{authorization:''})).status,401);for(const b of [{...save('likes'),userId:other},save('sb_profiles'),save('__proto__'),{...save('likes'),selected:'true'},{action:'read',movieIds:[movie,movie]}])assert.equal((await f.call(b)).status,400);assert.equal(f.calls.length,0)});
test('only active authenticated owner can read or mutate published titles',async()=>{for(const [o,status] of [[{owner:false},403],[{active:false},403],[{anonymous:true},401],[{unpublished:true},404],[{revokeAt:2},403]]){const f=fixture(o);assert.equal((await f.call(save('likes'))).status,status);assert(!f.calls.some(({x,o})=>x.pathname.endsWith('sb_likes')&&o.method==='POST'));}});
test('read returns own status, never another member or unrelated title',async()=>{const f=fixture();const r=await f.call({action:'read',movieIds:[movie]});assert.equal(r.status,200);assert.deepEqual((await r.json()).saved,{watchlist:[],favourites:[],likes:[]});assert.equal(r.headers.get('cache-control'),'private, no-store');});
test('all three additions and removals are idempotent and cannot alter other users or unrelated titles',async()=>{for(const k of ['watchlist','favourites','likes']){const f=fixture();for(let i=0;i<2;i++){const r=await f.call(save(k));assert.equal(r.status,200);assert.deepEqual((await r.json()).saved[k],[movie]);}for(let i=0;i<2;i++){const r=await f.call(save(k,false));assert.equal(r.status,200);assert.deepEqual((await r.json()).saved[k],[]);}assert(f.rows.sb_watchlist.has(other+'|'+movie));assert(f.rows.sb_watchlist.has(uid+'|'+otherMovie));}});
test('failed write and revoked after write return no saved data and require refresh',async()=>{for(const o of [{failWrite:true},{revokeAt:3}]){const f=fixture(o);const r=await f.call(save('likes'));assert.equal(r.status,o.failWrite?503:403);assert.deepEqual(await r.json(),{ok:false,refresh:true});}});
