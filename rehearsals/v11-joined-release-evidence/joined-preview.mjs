import {guardNativeTabs,guardLibraryTabs} from './joined-tab-session.mjs';
import {connectNativeResume} from './joined-native-resume.mjs';
import {connectWatchHtml,connectWatchScript} from './joined-watch-bridge.mjs';
import {setupJoinedWrites} from './joined-account-writes.mjs';
import {makeJoinedPlayback} from './joined-playback.mjs';
import {randomUUID} from 'node:crypto';
import {createServer} from 'node:http';
import {readFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const shellPattern=/^stream-bandit-(?:[a-z-]+-)?v11\.0\.001-build-018(?:-[a-z]+)?\.(?:html|css|js)$/;
const provider='https://fixture.supabase.co', key='sb_publishable_fixture';
const id='75186ccc-6494-4eb1-a97a-f30cbd68fed1', titleId='ddbda0b5-34fb-4cf7-b26c-5a49df2accf7';
const sampleTitle='Generated preview title';
const types={html:'text/html',css:'text/css',js:'text/javascript'};
const send=(res,code,body,type='text/plain')=>{
 res.writeHead(code,{'content-type':type+'; charset=utf-8','cache-control':'private, no-store',
  'x-content-type-options':'nosniff','referrer-policy':'no-referrer','x-robots-tag':'noindex, nofollow',
  'x-frame-options':'DENY'});
 res.end(body);
};
export async function launchJoinedFixture({visualDir,accountDir,playbackDir,hlsFile,writesDir,pgliteModule,connectVisualSaves=false,connectPlayerResume=false,guardTabs=false}){
 const shelfTitle={id:titleId,title:sampleTitle,owner_id:id,status:'published',year:'2026',genres:['Fixture']};
 const {makeLibrary}=await import(pathToFileURL(resolve(accountDir,'server.mjs')).href);
 let active=true;
 const sessions=new Set();
 const contexts=new Map();
 const cookieName='sb_v11_rehearsal';
 const getSession=req=>req.headers.cookie?.split(';').map(x=>x.trim()).find(x=>x.startsWith(cookieName+'='))?.slice(cookieName.length+1);
 const writes=writesDir?await setupJoinedWrites({writesDir,pgliteModule,id,titleId,getSession,send,duration:connectPlayerResume?8:92,seedSeconds:connectPlayerResume?1.25:42,authContext:connectPlayerResume?(token=>contexts.get(token)):null,canWrite:token=>active&&sessions.has(token)}):null;
 if(guardTabs&&!connectPlayerResume)throw Error('Tab guard requires the joined native rehearsal.');
 if(connectPlayerResume&&(!writes||!connectVisualSaves))throw Error('Native resume requires the connected disposable Watch rehearsal.');
 if(connectVisualSaves&&!writes)throw Error('Connected Watch rehearsal requires the disposable database.');
 const playback=playbackDir&&hlsFile?makeJoinedPlayback({playbackDir,hlsFile,send,getSession,canPlay:id=>active&&sessions.has(id)}):null;
 const transport=async(u,options)=>{
  if(u.origin!==provider||!sessions.has(options.headers.authorization?.slice(7)))return Response.json({}, {status:401});
  switch(u.pathname){
   case '/auth/v1/user': return Response.json({id});
   case '/rest/v1/sb_profiles': return Response.json([{id,account_status:active?'active':'suspended'}]);
   case '/rest/v1/rpc/sb_is_owner': return Response.json(true);
   case '/rest/v1/sb_movies': return Response.json([shelfTitle]);
   case '/rest/v1/sb_watch_progress': {
    const rows=writes?await writes.read(options.headers.authorization.slice(7),'sb_watch_progress'):[{user_id:id,movie_id:titleId,progress_seconds:42}];
    return rows?Response.json(rows.filter(r=>!r.finished)):Response.json({}, {status:403});
   }
   case '/rest/v1/sb_likes':
   case '/rest/v1/sb_favourites':
   case '/rest/v1/sb_watchlist': {
    const rows=writes?await writes.read(options.headers.authorization.slice(7),u.pathname.split('/').at(-1)):[{user_id:id,movie_id:titleId}];
    return rows?Response.json(rows):Response.json({}, {status:403});
   }
   case '/rest/v1/sb_playlists':
   case '/rest/v1/sb_collections': return Response.json([]);
   default: return Response.json({}, {status:404});
  }
 };
 const account=makeLibrary({provider,key,transport});
 const files=new Set((await readdir(visualDir,{withFileTypes:true})).filter(x=>x.isFile()&&shellPattern.test(x.name)).map(x=>x.name));
 const entry='stream-bandit-watch-v11.0.001-build-018-test.html';
 if(!files.has(entry))throw Error('The pinned V11 visual files are missing.');
 const server=createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,'http://localhost');
   const path=url.pathname;
   if(guardTabs&&path==='/session/check'){
    const token=getSession(req), header=req.headers.authorization;
    const allowed=req.method==='GET'&&!url.search&&active&&sessions.has(token)&&(!header||header==='Bearer '+token);
    return send(res,allowed?200:403,allowed?JSON.stringify({context:contexts.get(token)}):'{}','application/json');
   }
   if(playback&&(path==='/playback'||path.startsWith('/playback/')))return await playback.route(req,res,url,origin);
   if(writes&&(path==='/save-check'||path.startsWith('/save-check/')||path==='/api/account/action'))return await writes.route(req,res,url,origin);
   if(req.method!=='GET')return send(res,405,'Read-only fixture');
   if(path==='/'&&!url.search)return send(res,200,'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Stream Bandit V11 rehearsal</title><main><h1>Stream Bandit V11 rehearsal</h1><p>Local fictional data only. No live accounts, real writes or Mux access.</p><ul><li><a href="/ui/'+entry+'">Open V11 Watch</a></li><li><a href="/library">Open fictional Library</a></li>'+(playback?'<li><a href="/playback">Open generated playback test</a></li>':'')+(writes?'<li><a href="/save-check">Open fictional save controls</a></li>':'')+(connectVisualSaves?'<li><a href="/watch-check/'+entry+'">Open Watch with sample account saves</a></li>':'')+'</ul></main>','text/html');
   const connected=connectVisualSaves&&path.startsWith('/watch-check/');
   if(connected||path.startsWith('/ui/')){
    const name=path.slice(connected?13:4);
    if(!files.has(name))return send(res,404,'Not available');
    const ext=name.split('.').at(-1);
    let bytes=await readFile(resolve(visualDir,name));
    if(connected&&ext==='html')bytes=connectWatchHtml(bytes.toString());
    if(connected&&name==='stream-bandit-v11.0.001-build-018.js'){
     bytes=connectWatchScript(bytes.toString());
     if(connectPlayerResume)bytes=connectNativeResume(bytes);
     if(guardTabs)bytes=guardNativeTabs(bytes);
    }
    return send(res,200,bytes,types[ext]);
   }
   if(path==='/library'&&!url.search){
    const source=await readFile(resolve(accountDir,'index.html'),'utf8');
    const fictional=source.replace('Owner-only connection test','Fictional owner test')
     .replace(/<h1>Private Library<\/h1><p>[^<]+<\/p>/,'<h1>Fictional Private Library</h1><p>Automated fixture only. Do not enter your real sign-in details.</p>');
    const demo=fictional.replace(/<form id="login">[\s\S]*?<\/form>/,
    '<form id="login"><input type="hidden" id="email" value="owner@example.test"><input type="hidden" id="password" value="fictional-only"><button id="enter" type="submit">Use sample sign-in</button></form>');
    res.setHeader('content-security-policy', "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' blob:; connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'");
    return send(res,200,demo,'text/html');
   }
   if(path==='/config'&&!url.search){
    // Only the sign-in page's fixture variant may consume this same-origin configuration.
    return send(res,200,JSON.stringify({provider:'',key}),'application/json');
   }
   if(path==='/app.js'&&!url.search){
    let source=await readFile(resolve(accountDir,'app.js'),'utf8');
    if(guardTabs)source=guardLibraryTabs(source);
    const expr="!/^https:\\/\\/[a-z0-9]+\\.supabase\\.co$/.test(x.provider)";
    if(source.split(expr).length!==2)throw Error('Unexpected auth configuration contract');
    return send(res,200,source.replace(expr,"x.provider!==''").replaceAll("credentials:'omit'","credentials:'same-origin'").replace("let password=by('password').value;","let password='fictional-only';").replace('Checking your existing Stream Bandit sign-in…','Checking the fictional owner…'),'text/javascript');
   }
   if(path==='/style.css'||path==='/api/library'||path==='/api/continue'||path.startsWith('/api/account/')||path.startsWith('/api/poster/'))return await account(req,res);
   return send(res,404,'Not available');
  }catch{if(!res.headersSent)return send(res,500,'Rehearsal unavailable');res.end();}
 });
 // A permanent offline fixture: an exact same-origin POST with fictional credentials only.
 server.prependListener('checkContinue',(_req,res)=>res.writeHead(417).end());
 const handle=server.listeners('request')[0];
 server.removeListener('request',handle);
 let origin;
 server.on('request',async(req,res)=>{
  if(req.headers.host!==new URL(origin).host)return send(res,421,'Local rehearsal only');
  const u=new URL(req.url,origin);
  if(u.pathname!=='/auth/v1/token'&&u.pathname!=='/auth/v1/logout')return handle(req,res);
  if(req.method!=='POST'||req.headers.origin!==origin||req.headers.apikey!==key)return send(res,403,'Not available');
  if(u.pathname==='/auth/v1/logout'){
   const bearer=req.headers.authorization?.slice(7);sessions.delete(bearer);contexts.delete(bearer);
   if(bearer&&getSession(req)===bearer)res.setHeader('set-cookie',cookieName+'=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0');
   return send(res,204,'');
  }
  let body='';
  try{
   for await(const p of req){body+=p;if(body.length>256)return send(res,400,'Invalid fixture request');}
   const x=JSON.parse(body);
   if(!active||x.email!=='owner@example.test'||x.password!=='fictional-only')return send(res,401,'Fictional account only');
   const token=randomUUID();sessions.add(token);if(connectPlayerResume)contexts.set(token,randomUUID());
   if(playback||writes)res.setHeader('set-cookie',cookieName+'='+token+'; Path=/; HttpOnly; SameSite=Strict');
   return send(res,200,JSON.stringify({access_token:token}),'application/json');
  }catch{return send(res,400,'Invalid fixture request');}
 });
 await new Promise((ok,reject)=>server.listen(0,'127.0.0.1',ok).once('error',reject));
 origin='http://127.0.0.1:'+server.address().port;
 return {origin,advance(){playback?.advance();},revoke(){active=false;},fixtureSentinel(){return writes?.sentinel();},async close(){server.closeAllConnections();await new Promise(ok=>server.close(ok));await writes?.close();}};
}
