import assert from 'node:assert/strict';
import {makeLibrary} from './server.mjs';
const provider='https://fixture.supabase.co',key='sb_publishable_fixture',id='75186ccc-6494-4eb1-a97a-f30cbd68fed1';
const token='fictional.session.token.42',posterId='ddbda0b5-34fb-4cf7-b26c-5a49df2accf7';
const secondId='25307e29-2574-4da1-87c9-09ea39a3c933', groupId='3ca13f0c-7517-4871-9166-c3343ab96a49';
const asset='/storage/v1/object/public/stream-bandit-images/fixture.png';
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l3sAAAAASUVORK5CYII=','base64');
const itemsForPaging=Array.from({length:121},(_,i)=>({movie_id:'f11b0000-0000-4000-9000-'+String(i+1).padStart(12,'0'),sort_order:Math.floor(i/3)}));
const calls=[];
let mode='good';
const service=makeLibrary({provider,key,transport:async (u,opts)=>{
 calls.push({path:u.pathname,params:u.searchParams,opts});
 if(u.pathname===asset){
   assert.equal(opts.headers.authorization,undefined);assert.equal(opts.redirect,'error');
   return new Response(mode==='bad-image'?'<svg>unsafe</svg>':png,{headers:{'content-type':mode==='bad-image'?'image/svg+xml':'image/png'}});
 }
 assert.equal(opts.headers.authorization,'Bearer '+token);
 assert.equal(opts.headers.apikey,key);
 if(u.pathname==='/auth/v1/user')return Response.json(mode==='expired'?{}:{id},{status:mode==='expired'?401:200});
 if(u.pathname==='/rest/v1/sb_profiles')return Response.json([{id,account_status:mode==='inactive'?'suspended':'active'}]);
 if(u.pathname==='/rest/v1/rpc/sb_is_owner')return Response.json(mode!=='ordinary');
 if(/^\/rest\/v1\/sb_(watchlist|favourites|likes)$/.test(u.pathname)){
   assert.equal(u.searchParams.get('user_id'),'eq.'+id);
   return Response.json([{user_id:mode==='foreign-saved'?secondId:id,movie_id:posterId}]);
 }
 if(u.pathname==='/rest/v1/sb_playlists'||u.pathname==='/rest/v1/sb_collections'){
   const k=u.pathname.endsWith('playlists')?'owner_id':'created_by';
   assert.equal(u.searchParams.get(k),'eq.'+id);
   return Response.json([{id:groupId,name:'Sample list',[k]:mode==='foreign-list'?secondId:id}]);
 }
 if(u.pathname==='/rest/v1/sb_playlist_movies'||u.pathname==='/rest/v1/sb_collection_movies'){
   const k=u.pathname.endsWith('playlist_movies')?'playlist_id':'collection_id';
   assert.equal(u.searchParams.get(k),'eq.'+groupId);assert.match(u.searchParams.get('order'),/^sort_order.asc/);
   if(mode==='paged')return Response.json(itemsForPaging.slice(Number(u.searchParams.get('offset')),Number(u.searchParams.get('offset'))+Number(u.searchParams.get('limit'))).map(x=>({...x,[k]:groupId})));
   return Response.json([{[k]:mode==='foreign-link'?secondId:groupId,movie_id:secondId,sort_order:1},{[k]:groupId,movie_id:posterId,sort_order:2}]);
 }
 if(u.pathname==='/rest/v1/sb_watch_progress'){
   assert.equal(u.searchParams.get('user_id'),'eq.'+id);
   assert.equal(u.searchParams.get('finished'),'eq.false');
   assert.equal(u.searchParams.get('progress_seconds'),'gt.0');
   const other='82220fa2-fd03-404c-8fcf-44bf1770d35c';
   return Response.json(mode==='no-progress'?[]:[{user_id:mode==='foreign-progress'?other:id,movie_id:posterId,progress_seconds:'104.25'},
      {user_id:id,movie_id:other,progress_seconds:99}]);
 }
 if(u.pathname==='/rest/v1/sb_movies'&&u.searchParams.get('id')?.startsWith('in.')){
   assert.equal(u.searchParams.get('owner_id'),'eq.'+id);
   assert.equal(u.searchParams.get('status'),'eq.published');
   if(mode==='paged'&&u.searchParams.get('id').includes('f11b0000')){
    const ids=u.searchParams.get('id').slice(4,-1).split(',');
    return Response.json(ids.map(k=>({id:k,title:'Paged Title '+Number(k.slice(-12)),owner_id:id,status:'published'})).reverse());
   }
   const rows=[{id:posterId,title:'Resume sample',owner_id:id,status:mode==='draft-progress'?'draft':'published',mux_url:'DO_NOT_EXPOSE'}];
   if(u.searchParams.get('id').includes(secondId)&&!u.searchParams.get('id').includes('82220fa2'))rows.push({id:secondId,title:'First in list',owner_id:id,status:'published'});
   return Response.json(rows);
 }
 if(u.pathname==='/rest/v1/sb_movies'&&u.searchParams.has('id')){
   return Response.json([{id:posterId,owner_id:mode==='other'?'82220fa2-fd03-404c-8fcf-44bf1770d35c':id,
     status:mode==='draft'?'draft':'published',thumbnail_url:mode==='foreign-url'?'https://external.test/a.png':provider+asset}]);
 }
 if(u.pathname==='/rest/v1/sb_movies')return Response.json(Array.from({length:51},(_,i)=>({
   id:posterId,thumbnail_url:i===0?provider+asset:null,
   title:i===0?'<img src=x onerror=alert(1)>':'Fictional sample '+i,
   owner_id:mode==='other'?'82220fa2-fd03-404c-8fcf-44bf1770d35c':id,
   status:mode==='draft'?'draft':'published',
   year:'2026',genres:['Drama'],mux_playback_url:'https://stream.mux.com/DO_NOT_EXPOSE'
 })));
 throw Error('Unexpected request');
}});
async function invoke(url,method='GET',bearer){
 let status,headers,body;
 await service({url,method,headers:bearer?{authorization:'Bearer '+bearer}:{}},{writeHead(s,h){status=s;headers=h},end(b){body=headers['content-type'].startsWith('image/')?Buffer.from(b):Buffer.from(b).toString()}});
 return {status,headers,body};
}
assert.equal((await invoke('/api/library')).status,401);assert.equal(calls.length,0);
assert.equal((await invoke('/api/library?owner=someone','GET',token)).status,404);assert.equal(calls.length,0);
assert.equal((await invoke('/api/library','POST',token)).status,405);assert.equal(calls.length,0);
for(const [mock,code,backendReads] of [['expired',401,1],['inactive',403,2],['ordinary',403,3],['other',502,4],['draft',502,4]]){
 mode=mock;calls.length=0;assert.equal((await invoke('/api/library','GET',token)).status,code);assert.equal(calls.length,backendReads);
}
mode='good';calls.length=0;const result=await invoke('/api/library?page=2','GET',token);
assert.equal(result.status,200);assert.match(result.headers['cache-control'],/no-store/);
assert.equal(result.headers.vary,'Authorization');
assert.equal(JSON.parse(result.body).items.length,50);
assert.equal(JSON.parse(result.body).hasNext,true);assert.doesNotMatch(result.body,/DO_NOT_EXPOSE|owner_id/);
const request=calls.at(-1);assert.equal(request.params.get('owner_id'),'eq.'+id);
assert.equal(request.params.get('status'),'eq.published');assert.equal(request.params.get('offset'),'100');
assert.deepEqual(calls.map(c=>[c.path,c.opts.method]),[['/auth/v1/user','GET'],['/rest/v1/sb_profiles','GET'],['/rest/v1/rpc/sb_is_owner','POST'],['/rest/v1/sb_movies','GET']]);
calls.length=0;assert.equal((await invoke('/api/poster/'+posterId)).status,401);
assert.equal((await invoke('/api/poster/'+posterId+'?url=elsewhere','GET',token)).status,404);
assert.equal(calls.length,0);
for(const [state,status,count] of [['ordinary',403,3],['other',404,4],['draft',404,4],['foreign-url',404,4],['bad-image',404,5],['good',200,5]]){
 mode=state;calls.length=0;const art=await invoke('/api/poster/'+posterId,'GET',token);
 assert.equal(art.status,status);assert.equal(calls.length,count);
 if(status===200){assert.deepEqual(art.body,png);assert.equal(art.headers['content-type'],'image/png');assert.match(art.headers['cache-control'],/no-store/)}
}
console.log('PASS: posters require the same active owner, cannot use supplied or other-host URLs, reject SVG, and do not expose media links.');
for(const [mock,code] of [['good',200],['no-progress',200],['foreign-progress',502],['draft-progress',502],['ordinary',403],['inactive',403]]){
  mode=mock; const response=await invoke('/api/continue','GET',token);
  assert.equal(response.status,code);assert.match(response.headers['cache-control'],/no-store/);
  if(mock==='good')assert.deepEqual(JSON.parse(response.body),{items:[{title:'Resume sample',seconds:104.25}]});
  if(mock==='no-progress')assert.deepEqual(JSON.parse(response.body),{items:[]});
}
assert.equal((await invoke('/api/continue','GET')).status,401);
assert.equal((await invoke('/api/continue?user_id='+id,'GET',token)).status,404);
mode='good';
for(const section of ['watchlist','favourites','likes','playlists','collections']){
 mode='good';
 assert.equal((await invoke('/api/account/'+section)).status,401);
 const r=await invoke('/api/account/'+section+'?page=0','GET',token);assert.equal(r.status,200);
 const items=JSON.parse(r.body).items;
 if(['playlists','collections'].includes(section))assert.deepEqual(items,[{title:'Sample list',titles:['First in list','Resume sample'],truncated:false}]);
 else assert.deepEqual(items,[{title:'Resume sample'}]);
 assert.doesNotMatch(r.body,/owner_id|DO_NOT_EXPOSE/);
}
for(const [state,section,code] of [['foreign-list','playlists',502],['foreign-link','collections',502],['foreign-saved','likes',502],['ordinary','watchlist',403],['inactive','playlists',403]]){
 mode=state;assert.equal((await invoke('/api/account/'+section,'GET',token)).status,code);
}
mode='good';
for(const suffix of ['likes?owner=other','playlists?page=0&page=1','app_metadata','__proto__'])assert.equal((await invoke('/api/account/'+suffix,'GET',token)).status,404);
console.log('PASS: account previews read own saves and preserve playlist/collection order; other accounts, draft media and extra URL parameters are denied.');
const html=await invoke('/library');assert.match(html.body,/Private Library/);
for(const x of ['/server.mjs','/.env','/test.mjs'])assert.equal((await invoke(x)).status,404);
console.log('PASS: owner and active checks precede the scoped read; unpublished or foreign rows rejected; no media URLs, mutations or sensitive files served.');

const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-background-networking']});
try{for(const width of [320,390,1366]){
 const c=await b.newContext({viewport:{width,height:800},serviceWorkers:'block'});
 try{
  const p=await c.newPage();p.setDefaultTimeout(6500);
  const home='https://library-fixture.test',network=[];
  await c.route('**/*',async route=>{
   const req=route.request(),u=new URL(req.url());
   if(u.origin===provider){
    network.push(u.pathname+u.search);
    if(u.pathname.endsWith('/token'))return route.fulfill({status:200,json:{access_token:token,refresh_token:'fixture-do-not-store'},headers:{'access-control-allow-origin':home,'access-control-allow-headers':'*'}});
    if(u.pathname.endsWith('/logout'))return route.fulfill({status:204,headers:{'access-control-allow-origin':home,'access-control-allow-headers':'*'}});
    return route.abort();
   }
   assert.equal(u.origin,home);
   const v=await invoke(u.pathname+u.search,req.method(),(await req.allHeaders()).authorization?.replace(/^Bearer /,''));
   return route.fulfill(v);
  });
  await p.goto(home+'/library');await p.getByLabel('Email',{exact:true}).fill('owner@example.test');
  await p.getByLabel('Password',{exact:true}).fill('fictional');
  await p.getByRole('button',{name:'Sign in',exact:true}).click();
  await p.getByRole('heading',{name:'Your titles',exact:true}).waitFor();
  await p.getByRole('heading',{name:'Continue Watching',exact:true}).waitFor();
  await p.getByText('Resume sample · 1:44',{exact:true}).waitFor();
  for(const name of ['Playlists','Collections','Watchlist','Favourites','Likes']){
   await p.getByRole('button',{name,exact:true}).click();
   const expected=['Playlists','Collections'].includes(name)?'First in list':'Resume sample';
   await p.locator('#account-list').getByText(expected,{exact:true}).waitFor();
  }
  assert.equal(await p.locator('#items h3 img').count(),0);
  await p.locator('#items img').first().waitFor({state:'visible'});
  assert.match(await p.locator('#items img').first().getAttribute('src'),/^blob:/);
  assert.ok(await p.getByText('No artwork').count()>0);
  assert.equal(await p.evaluate(()=>localStorage.length+sessionStorage.length),0);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.getByRole('button',{name:'Next',exact:true}).click();
  await p.getByText(/Page 2 · 50 titles/).waitFor();
  mode='paged';
  for(const name of ['Playlists','Collections']){
   await p.getByRole('button',{name,exact:true}).click();
   await p.getByText('Paged Title 1',{exact:true}).waitFor();
   await p.getByRole('button',{name:'Next list entries',exact:true}).click();
   await p.getByText('Paged Title 51',{exact:true}).waitFor();
   assert.equal(await p.getByText('Paged Title 1',{exact:true}).count(),0);
   await p.getByRole('button',{name:'Next list entries',exact:true}).click();
   await p.getByText('Paged Title 121',{exact:true}).waitFor();
   assert.equal(await p.getByRole('button',{name:'Next list entries',exact:true}).isEnabled(),false);
   await p.getByRole('button',{name:'Previous list entries',exact:true}).click();
   await p.getByText('Paged Title 51',{exact:true}).waitFor();
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  mode='good';
  await p.getByRole('button',{name:'Sign out of this test'}).click();
  assert.equal(await p.getByText('Paged Title 51',{exact:true}).count(),0);
  await p.getByText('Signed out of this test.',{exact:true}).waitFor();
  assert.equal(await p.locator('#items article').count(),0);
  assert.deepEqual(network,['/auth/v1/token?grant_type=password','/auth/v1/logout?scope=local']);
  await p.reload();assert.equal(await p.getByRole('heading',{name:'Your titles'}).isVisible(),false);
  console.log('PASS '+width+'px: sign-in, owner-only titles, safe text rendering, paging, no browser-stored session, local sign-out clears titles and artwork and reload stays signed out.');
 }finally{await c.close();}
}}finally{await b.close();}
