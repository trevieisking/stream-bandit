import assert from 'node:assert/strict';import {test} from 'node:test';import {createHash} from 'node:crypto';
import {artworkSize,byteLabel,artworkEstimate,artworkFilename} from './logic.mjs';import {script,html,route} from './page.mjs';
import base from '../v11-tool-tabs/candidate/dist/server/index.js';
import next from './candidate/dist/server/index.js';import assets from './candidate/dist/server/preview018-assets.mjs';
test('poster, logo and banner fit without crop, distortion, or upscaling',()=>{
 assert.deepEqual(artworkSize(1600,2400,'poster'),[1000,1500]);
 assert.deepEqual(artworkSize(4000,1200,'banner'),[1600,480]);
 assert.deepEqual(artworkSize(400,100,'logo'),[400,100]);assert.deepEqual(artworkSize(1,10000,'poster'),[1,1500]);
 assert.throws(()=>artworkSize(9000,9000,'poster'));assert.throws(()=>artworkSize(100,100,'toString'));
});
test('estimates actual byte differences, including larger copies and invalid batch size',()=>{
 assert.deepEqual(artworkEstimate(102400,20480,30),{before:3072000,after:614400,change:2457600});
 assert.equal(byteLabel(1048576),'1.00 MiB');assert.equal(artworkEstimate(100,120,2).change,-40);
 for(const n of [0,1.5,1001])assert.throws(()=>artworkEstimate(100,90,n));
});
test('output extensions match real format and download names have no slash or traversal',()=>{
 assert.equal(artworkFilename('Café Poster.png','image/webp'),'Cafe-Poster-stream-bandit.webp');
 assert.equal(artworkFilename('logo.webp','image/png'),'logo-stream-bandit.png');
 assert.doesNotMatch(artworkFilename('../../cover.png','image/jpeg'),/\//);
 assert.throws(()=>artworkFilename('test','image/svg+xml'));
});
const root='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/';
const req=(p,a=true,method='GET')=>new Request(root+p,{method,headers:a?{'oai-authenticated-user-id':'fixture'}:{}});
test('Artwork Prep is owner-gated, offline and read-only on server',async()=>{
 const b=await next.fetch(req(route));assert.equal(b.status,200);assert.equal(await b.text(),html);
 assert.equal((await next.fetch(req(route,false))).status,401);assert.equal((await next.fetch(req(route,true,'POST'))).status,405);
 const csp=b.headers.get('content-security-policy');assert.match(csp,/connect-src 'none'; base-uri 'none'; form-action 'none'/);
 assert(csp.includes("'sha256-"+createHash('sha256').update(script).digest('base64')+"'"));
 assert.doesNotMatch(script,/fetch\(|localStorage|sessionStorage/);assert.doesNotMatch(html,/\sonclick=/);
});
test('Only About adds one link; Tools, Studio, pricing and every other connected route stay identical',async()=>{
 for(const n of [...Object.keys(assets).filter(x=>x.endsWith('.html')),'stream-bandit-future-pricing-v11.0.001-build-018-test.html','stream-bandit-tools-v11.0.001-build-018-test.html']){
  const p=await base.fetch(req(n)),q=await next.fetch(req(n));const a=await p.text(),b=await q.text();assert.deepEqual([...p.headers],[...q.headers],n);
  if(n.startsWith('stream-bandit-about-'))assert.equal(b.replace('<p><a class="button" href="'+route+'">Artwork Prep</a></p>',''),a);else assert.equal(a,b,n);
 }
});
