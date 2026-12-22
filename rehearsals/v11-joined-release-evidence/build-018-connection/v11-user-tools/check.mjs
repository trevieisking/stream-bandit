import {test} from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {utilities} from './logic.mjs';import {toolsRoute,aboutRoute,toolsHtml,toolScript} from './page.mjs';
import base from '../v11-studio-publish-review/candidate/dist/server/index.js';
import next from './candidate/dist/server/index.js';import assets from './candidate/dist/server/preview018-assets.mjs';
const u=utilities();
test('Rating: mixed scales, no blank source impact, decimals, and invalid bounds',()=>{
 assert.equal(u.rating([['IMDb','7.5',10],['Empty','',100],['Other','85%',100]]).score,80);
 assert.equal(u.rating([['Letterboxd','3,8',5]]).score,76);assert.throws(()=>u.rating([['IMDb','11',10]]));assert.throws(()=>u.rating([['IMDb','',10]]));
});
test('Runtime: equivalent seconds, minutes, text and clock; reject malformed time',()=>{
 for(const [mode,v] of [['seconds','5520'],['minutes','92'],['time','1:32:00'],['time','1h 32m']])assert.deepEqual(u.runtime(mode,v),{seconds:5520,minutes:'92.00',clock:'01:32:00',friendly:'1h 32m'});
 assert.throws(()=>u.runtime('time','1:60'));assert.throws(()=>u.runtime('seconds','-1'));
});
test('Filename, version, cast, metadata list and text formats',()=>{
 assert.deepEqual(u.naming('Café & Movies','11.002.001'),{slug:'cafe-and-movies',file:'cafe-and-movies-test.html',next:'V11.002.002'});
 assert.throws(()=>u.naming('','11.002.999'));
 assert.equal(u.cast('Full cast\nActor One\nActor One\nHero\nActor Two as Captain'),'Actor One As Hero\nActor Two As Captain');
 assert.deepEqual(u.list('Adventure,Comedy\nAdventure'),['Adventure','Comedy']);
 assert.equal(u.tidy('Test \n test \nNext','bullets'),'• Test\n• Next');
 assert.deepEqual(u.extract('Old tools.html and https://example.org/list?q=1.'),['tools.html','https://example.org/list?q=1']);
});
test('Media helpers only use genuine public hosts and never strip signed Mux credentials',()=>{
 assert.equal(u.mux('https://stream.mux.com/fixtureId1.m3u8'),'fixtureId1');
 assert.equal(u.mux('https://player.mux.com/fixtureId1'),'fixtureId1');
 assert.throws(()=>u.mux('https://stream.mux.com/fixtureId1.m3u8?token=private'));
 assert.throws(()=>u.mux('https://stream.mux.com.evil.invalid/fixtureId1.m3u8'));
 assert.equal(u.maestro('<iframe src="https://maestro.tv/creator/v/sample?embed=false"></iframe>'),'https://maestro.tv/creator/v/sample?embed=true');
 for(const x of ['https://wrongmaestro.tv/creator','https://maestro.tv.evil.invalid/creator','https://maestro.tv/creator?token=private','javascript:alert(1)','http://maestro.tv/creator'])assert.throws(()=>u.maestro(x));
});
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/';
const req=(p,auth=true,method='GET')=>new Request(origin+p,{method,headers:auth?{'oai-authenticated-user-id':'fixture'}:{}});
test('Toolbox route stays private and validates network boundary',async()=>{
 const r=await next.fetch(req(toolsRoute));assert.equal(r.status,200);assert.equal(await r.text(),toolsHtml);
 const c=r.headers.get('content-security-policy');assert(c.includes("'sha256-"+createHash('sha256').update(toolScript).digest('base64')+"'"));assert.match(c,/connect-src 'self'; frame-src https:\/\/maestro.tv https:\/\/www.maestro.tv/);
 const ids=[...toolsHtml.matchAll(/\sid="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(ids).size,ids.length);
 for(const [,route] of toolsHtml.matchAll(/href="(stream-bandit-[^"]+\.html)"/g)){assert.equal((await next.fetch(req(route,true,'HEAD'))).status,200,route);}
 assert.doesNotMatch(toolScript,/localStorage|sessionStorage|innerHTML|method:'POST'/);
 assert.equal((await next.fetch(req(toolsRoute,false))).status,401);assert.equal((await next.fetch(req(toolsRoute,true,'POST'))).status,405);
 assert.equal(await (await next.fetch(req(toolsRoute,true,'HEAD'))).text(),'');
});
test('Only About gains a link; all other connected HTML including Studio and Future Pricing is identical',async()=>{
 let count=0;
 for(const p of [...Object.keys(assets).filter(k=>k.endsWith('.html')),'stream-bandit-future-pricing-v11.0.001-build-018-test.html']){
  const a=await base.fetch(req(p)),b=await next.fetch(req(p)),x=await a.text(),y=await b.text();
  assert.equal(a.status,b.status,p);assert.deepEqual([...a.headers],[...b.headers],p);
  if(p===aboutRoute)assert.equal(y.replace('<p><a class="button" href="'+toolsRoute+'">Tools</a></p>',''),x,p);
  else{assert.equal(x,y,p);count++;}
 }
 assert.equal(count,22);
});
