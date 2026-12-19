import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const tables=['sb_likes','sb_favourites','sb_watchlist'];
const progress='sb_watch_progress';
const sections={Likes:'like',Favourites:'favourite',Watchlist:'watchlist'};
const view=(movie)=>`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Stream Bandit V11 test saves</title><h1>Fictional save controls</h1><p>These settings write only to a disposable test database.</p>
<fieldset id="inputs" disabled data-movie="${movie}"><legend>Test on the generated title</legend>
${Object.entries(sections).map(([label,kind])=>'<button data-kind="'+kind+'">Add '+label+'</button> <button data-kind="'+kind+'" data-remove>Remove '+label+'</button><br>').join('')}
<label>Watch position <input id="position" type="number" min="0" max="92" step="0.01"></label>
<button id="progress">Save position</button></fieldset><p role="status"></p>
<a href="/library">Return to fictional Library</a><script type="module" src="/save-check/controller.mjs"></script></html>`;
const client=`
const q=s=>document.querySelector(s);
const status=q('[role=status]'), inputs=q('#inputs'), movieId=inputs.dataset.movie;
let revision=null,busy=false,context;
async function send(body){
 if(busy)return;busy=true;inputs.disabled=true;
 try{
  const r=await fetch('/api/account/action',{method:'POST',headers:{'content-type':'application/json',...(context?{'x-v11-fixture-context':context}:{})},cache:'no-store',body:JSON.stringify({movieId,...body})});
  if(r.status===409){status.textContent='Position changed in another tab. Reload this test.';return;}
  if([401,403].includes(r.status)){status.textContent='Your fictional access ended.';return;}
  if(!r.ok){status.textContent='Not saved.';return;}
  const data=await r.json();if(body.kind==='progress')revision=data.revision;
  status.textContent=body.kind==='progress'?'Position saved.':body.on?'Added.':'Removed.';
  inputs.disabled=false;
 }catch{status.textContent='Not saved.';}finally{busy=false;}
}
for(const b of q('#inputs').querySelectorAll('[data-kind]'))b.onclick=()=>void send({kind:b.dataset.kind,on:!b.hasAttribute('data-remove')});
q('#progress').onclick=()=>void send({kind:'progress',expected:revision,seconds:q('#position').valueAsNumber,finished:false});
try{
 const r=await fetch('/save-check/state',{cache:'no-store'});
 if(!r.ok)throw Error();
 const x=await r.json();revision=x.revision;context=x.context;q('#position').value=x.seconds;inputs.disabled=false;
}catch{status.textContent='Sign in to the fictional Library first.';}
`;

export async function setupJoinedWrites({writesDir,pgliteModule,id,titleId,getSession,canWrite,send,duration=92,seedSeconds=42,authContext=null}){
 const at=f=>pathToFileURL(resolve(writesDir,f)).href;
 const {makeAccountWrites,makePostgrestWrite}=await import(at('account-writes.mjs'));
 const {makeFence}=await import(at('progress-fence.mjs'));
 const {PGlite}=await import(pgliteModule??'@electric-sql/pglite');
 const db=new PGlite(), other='0f2f5c26-684d-4e75-818a-4678d6a6973a';
 await db.exec(`create role authenticated;create schema auth;
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('app.fixture_uid',true),'')::uuid$$;
 grant usage on schema auth to authenticated;`);
 for(const table of [...tables,progress]){
  await db.exec(`create table ${table}(user_id uuid not null,movie_id uuid not null${table===progress?',progress_seconds numeric not null,finished boolean not null,last_watched_at timestamptz not null':',created_at timestamptz not null default now()'}, primary key(user_id,movie_id));
  alter table ${table} enable row level security;
  create policy own on ${table} for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
  grant select,insert,update,delete on ${table} to authenticated;`);
  if(table!==progress)await db.query(`insert into ${table}(user_id,movie_id) values ($1,$2)`,[other,titleId]);
 }
 const seed='2026-12-19T22:00:00.000Z';
 await db.query('insert into sb_watch_progress values ($1,$3,$5,false,$4),($2,$3,17,false,$4)',[id,other,titleId,seed,seedSeconds]);
 const actor=async(token,run)=>db.transaction(async tx=>{
  // Check session inside the serialized transaction before running reads or writes.
  if(!canWrite(token))return null;
  await tx.exec('set local role authenticated');
  await tx.query("select set_config('app.fixture_uid',$1,true)",[id]);
  return run(tx);
 });
 const read=(token,table)=>actor(token,async tx=>(await tx.query(`select * from ${table} where user_id=$1 and movie_id=$2`,[id,titleId])).rows);
 const request=({method,path,query,body,token})=>actor(token,async tx=>{
  const table=path.slice('/rest/v1/'.length);
  if(![...tables,progress].includes(table))return {ok:false,status:404};
  const writing=method==='POST';
  const opUser=writing?body.user_id:query.user_id?.slice(3);
  const opTitle=writing?body.movie_id:query.movie_id?.slice(3);
  if(opUser!==id||opTitle!==titleId)return {ok:false,status:403};
  if(table!==progress){
   if(method==='POST')await tx.query(`insert into ${table}(user_id,movie_id) values($1,$2) on conflict(user_id,movie_id) do nothing`,[id,titleId]);
   else if(method==='DELETE')await tx.query(`delete from ${table} where user_id=$1 and movie_id=$2`,[id,titleId]);
   else return {ok:false,status:400};
   return {ok:true,status:204};
  }
  const fields='user_id,movie_id,last_watched_at';
  let r;
  if(method==='POST')r=await tx.query(`insert into ${progress} values($1,$2,$3,$4,$5) on conflict do nothing returning ${fields}`,
   [id,titleId,body.progress_seconds,body.finished,body.last_watched_at]);
  else if(method==='PATCH')r=await tx.query(`update ${progress} set progress_seconds=$3,finished=$4,last_watched_at=$5
   where user_id=$1 and movie_id=$2 and last_watched_at=$6 returning ${fields}`,
   [id,titleId,body.progress_seconds,body.finished,body.last_watched_at,query.last_watched_at.slice(3)]);
  else return {ok:false,status:400};
  return {ok:true,data:r.rows.map(row=>({...row,last_watched_at:new Date(row.last_watched_at).toISOString()}))};
 }).then(r=>r??{ok:false,status:403});
 const json=(res,status,data)=>send(res,status,JSON.stringify(data),'application/json');
 return {
  read,
  async sentinel(){
   const n=await db.query('select progress_seconds from sb_watch_progress where user_id=$1',[other]);
   const counts=[];for(const t of tables)counts.push((await db.query(`select count(*)::int as n from ${t} where user_id=$1`,[other])).rows[0].n);
   return {seconds:Number(n.rows[0].progress_seconds),counts};
  },
  close:()=>db.close(),
  async route(req,res,u,origin){
   const path=u.pathname,token=getSession(req);
   if(u.search)return json(res,404,{});
   if(path==='/save-check'&&req.method==='GET'){
    res.setHeader('content-security-policy',"default-src 'none';script-src 'self';connect-src 'self';frame-ancestors 'none';base-uri 'none'");
    return send(res,200,view(titleId),'text/html');
   }
   if(path==='/save-check/controller.mjs'&&req.method==='GET')return send(res,200,client,'text/javascript');
   if(path==='/save-check/watch-state'&&req.method==='GET'){
    const states={};
    for(const [table,kind] of tables.map((t,i)=>[t,['like','favourite','watchlist'][i]])){
     const rows=await read(token,table);if(!rows)return json(res,403,{});
     states[kind]=rows.length===1;
    }
    return json(res,200,{movieId:titleId,states});
   }
   if(path==='/save-check/state'&&req.method==='GET'){
    const row=(await read(token,progress))?.[0];if(!row)return json(res,403,{});
    return json(res,200,{seconds:Number(row.progress_seconds),revision:new Date(row.last_watched_at).toISOString(),finished:row.finished,movieId:titleId,...(authContext?{context:authContext(token)}:{})});
   }
   if(path!=='/api/account/action')return json(res,404,{});
   if(req.method!=='POST')return json(res,405,{});
   let body='';
   for await(const bytes of req){body+=bytes;if(body.length>512)return json(res,400,{});}
   if(authContext){
    let action;
    try{action=JSON.parse(body);}catch{return json(res,400,{});}
    if(action?.kind==='progress'&&token&&(!authContext(token)||req.headers['x-v11-fixture-context']!==authContext(token)))return json(res,403,{});
   }
   const guard=makeAccountWrites({enabled:true,origin,
    authorize:async(access,movieId)=>canWrite(access)&&movieId===titleId?{id,active:true,canUseTitle:true,duration}:null,
    perform:makePostgrestWrite({request}),progressFence:makeFence({request})});
   const result=await guard({method:req.method,path,requestOrigin:req.headers.origin,bearer:token?'Bearer '+token:undefined,body});
   return json(res,result.status,result.body);
  }
 };
}
