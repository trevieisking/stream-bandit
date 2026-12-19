import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createServer} from 'node:http';
const {PGlite}=await import(process.env.PGLITE_MODULE??'@electric-sql/pglite');
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
test('a retained old tab cannot save across cutover or rollback',async()=>{
 const d=new PGlite();
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-background-networking']});
 await d.exec(`create role fixture_direct_browser;
 create table release_pointer (singleton boolean primary key default true check (singleton),
 active text not null check(active in ('v7','v11')), epoch int not null);
 insert into release_pointer values(true,'v7',1);
 create table progress (actor text primary key, seconds numeric not null, revision integer not null);
 insert into progress values('fixture-owner',3,1),('other-fixture',25,1);
 revoke all on progress from public;`);
 const permits=new Map();
 const html=(label,token,revision,seconds)=>`<!doctype html><meta charset="UTF-8">
 <h1>${label} fixture</h1><label>Watch position <input id="seconds" type="number" value="${seconds}"></label><button id="save">Save progress</button><p id="result" role="status"></p>
 <script>let revision=${revision};const ticket=${JSON.stringify(token)};
 document.querySelector('#save').onclick=async()=>{
  const r=await fetch('/progress',{method:'POST',cache:'no-store',headers:{'content-type':'application/json',authorization:'Bearer '+ticket},body:JSON.stringify({revision,seconds:Number(document.getElementById('seconds').value)})});
  const data=await r.json();if(r.ok)revision=data.revision;document.getElementById('result').textContent=data.message;
 };</script>`;
 let origin;
 const server=createServer(async(req,res)=>{
  const send=(code,body,type='application/json')=>{res.writeHead(code,{'cache-control':'no-store, private','content-type':type});res.end(type==='application/json'?JSON.stringify(body):body);};
  try{
   const path=new URL(req.url,origin).pathname;
   if(req.method==='GET'&&['/v7','/v11'].includes(path)){
    const gate=(await d.query('select active,epoch from release_pointer where singleton')).rows[0];
    if(path.slice(1)!==gate.active)return send(410,{message:'Inactive version'});
    const token=randomUUID(),actor='fixture-owner';permits.set(token,{...gate,actor});
    const row=(await d.query('select seconds,revision from progress where actor=$1',[actor])).rows[0];
    return send(200,html(gate.active,token,row.revision,row.seconds),'text/html; charset=utf-8');
   }
   if(path!=='/progress'||req.method!=='POST'||req.headers.origin!==origin)return send(404,{message:'Unavailable'});
   const cap=permits.get(req.headers.authorization?.slice(7));
   if(!cap)return send(403,{message:'Unavailable'});
   let body='';for await(const data of req){body+=data;if(body.length>300)return send(400,{message:'Invalid'});}
   const x=JSON.parse(body);
   if(Object.keys(x).sort().join(',')!=='revision,seconds'||!Number.isSafeInteger(x.revision)||
     !Number.isFinite(x.seconds)||x.seconds<0||x.seconds>100)return send(400,{message:'Invalid'});
   // Database version and epoch fence, independent of anything the page can send.
   // The selector row lock makes a save and a selector change serialize.
   const r=await d.query(`with permit as (
    select epoch from release_pointer where singleton and active=$1 and epoch=$2 for share
   )
   update progress set seconds=$5,revision=revision+1
   where actor=$3 and revision=$4 and exists(select 1 from permit) returning revision`,
   [cap.active,cap.epoch,cap.actor,x.revision,x.seconds]);
   if(!r.rows.length)return send(409,{message:'This tab is out of date. Reopen before saving.'});
   return send(200,{message:'Saved',revision:r.rows[0].revision});
  }catch{return send(500,{message:'Not saved'});}
 });
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));origin='http://127.0.0.1:'+server.address().port;
  const ctx=await browser.newContext({serviceWorkers:'block'});
  const flip=target=>d.query('update release_pointer set active=$1,epoch=epoch+1 where singleton',[target]);
  const open=async version=>{const p=await ctx.newPage();await p.goto(origin+'/'+version);return p;};
  const write=async(p,n,expected)=>{
    await p.getByLabel('Watch position').fill(String(n));
    const x=p.waitForResponse(r=>new URL(r.url()).pathname==='/progress');await p.getByRole('button',{name:'Save progress'}).click();
    const response=await x;assert.equal(response.status(),expected);
    await p.getByText(expected===200?'Saved':'This tab is out of date. Reopen before saving.',{exact:true}).waitFor();
  };
  const read=async()=>Number((await d.query("select seconds from progress where actor='fixture-owner'")).rows[0].seconds);
  const old7=await open('v7');await write(old7,12,200);
  await flip('v11');
  const active11=await open('v11');await write(active11,45,200);
  await write(old7,5,409);assert.equal(await read(),45);
  await write(active11,20,200);assert.equal(await read(),20); // intentional rewind
  await flip('v7');
  const current7=await open('v7');await write(current7,55,200);
  await write(active11,8,409);await write(old7,9,409);assert.equal(await read(),55);
  await write(current7,4,200);assert.equal(await read(),4);
  assert.equal(Number((await d.query("select seconds from progress where actor='other-fixture'")).rows[0].seconds),25);
  await d.exec('set role fixture_direct_browser');
  await assert.rejects(d.query("update progress set seconds=0 where actor='fixture-owner'"),/permission denied/);
  await d.exec('reset role');
  await ctx.close();
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r));await browser.close();await d.close();}
});
